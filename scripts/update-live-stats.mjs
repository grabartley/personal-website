import { writeFileSync } from 'node:fs';
import { dogsUnleashedStats } from './dogs-unleashed-stats.mjs';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const OUT_PATH = process.argv[2] || 'live-stats.json';
const GITHUB_USER = 'grabartley';
const PROJECT_REPOS = [
  'runelite-voiced-dialogue',
  'minecraft-loot-lock',
  'minecraft-dogs-unleashed',
  'personal-website',
];

async function getJson(url, headers = {}) {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function githubHeaders() {
  const headers = { Accept: 'application/vnd.github+json' };
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }
  return headers;
}

async function getMergedPrCount(repo) {
  const query = encodeURIComponent(`repo:${GITHUB_USER}/${repo} type:pr is:merged`);
  const result = await getJson(`https://api.github.com/search/issues?q=${query}`, githubHeaders());
  return result.total_count;
}

async function getLatestReleaseTag(repo) {
  const releases = await getJson(
    `https://api.github.com/repos/${GITHUB_USER}/${repo}/releases?per_page=1`,
    githubHeaders(),
  );
  if (!releases.length) {
    throw new Error(`No releases found for ${repo}`);
  }
  return releases[0].tag_name;
}

async function getContributionsLastYear() {
  if (!GITHUB_TOKEN) {
    return null;
  }
  const query = `{ user(login: "${GITHUB_USER}") { contributionsCollection { contributionCalendar { totalContributions } } } }`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL failed: ${response.status}`);
  }
  const result = await response.json();
  return result.data.user.contributionsCollection.contributionCalendar.totalContributions;
}

async function getDogsUnleashedRelease() {
  const repo = 'minecraft-dogs-unleashed';
  const latestVersion = await getLatestReleaseTag(repo);
  const assets = 'resources/assets/dogs-unleashed';
  const [rigProfiles, translations] = await Promise.all([
    getJson(
      `https://api.github.com/repos/${GITHUB_USER}/${repo}/contents/src/client/${assets}/rig_profiles?ref=${latestVersion}`,
      githubHeaders(),
    ),
    getJson(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo}/${latestVersion}/src/main/${assets}/lang/en_us.json`),
  ]);
  return { latestVersion, rigProfiles, translations };
}

const MODRINTH_USER = 'grahambartley';

const [
  pluginHub,
  modrinthProjects,
  githubUser,
  npcVoices,
  profiles,
  contributionsLastYear,
  dogsUnleashedRelease,
  vdMergedPrs,
  llMergedPrs,
  duMergedPrs,
  pwMergedPrs,
  vdLatestRelease,
] = await Promise.all([
  getJson('https://api.runelite.net/pluginhub'),
  getJson(`https://api.modrinth.com/v2/user/${MODRINTH_USER}/projects`),
  getJson(`https://api.github.com/users/${GITHUB_USER}`, githubHeaders()),
  getJson('https://raw.githubusercontent.com/grabartley/runelite-voiced-dialogue/main/src/main/resources/npc-voices.json'),
  getJson('https://raw.githubusercontent.com/grabartley/runelite-voiced-dialogue/main/tools/profiles.json'),
  getContributionsLastYear(),
  getDogsUnleashedRelease(),
  ...PROJECT_REPOS.map(getMergedPrCount),
  getLatestReleaseTag('runelite-voiced-dialogue'),
]);

const activeInstalls = pluginHub['voiced-dialogue'];
if (!Number.isInteger(activeInstalls) || activeInstalls < 0) {
  throw new Error(`Unexpected plugin hub value: ${activeInstalls}`);
}

const accountAgeMs = Date.now() - new Date(githubUser.created_at).getTime();
const yearsOnGitHub = Math.floor(accountAgeMs / (365.25 * 24 * 60 * 60 * 1000));

const characterProfiles = Object.keys(profiles.byId).filter(key => key !== '_comment').length;

const totalModDownloads = modrinthProjects.reduce((sum, project) => sum + project.downloads, 0);

const stats = {
  voicedDialogue: {
    activeInstalls,
    latestVersion: vdLatestRelease,
    npcsVoiced: Object.keys(npcVoices.npcs).length,
    characterProfiles,
  },
  dogsUnleashed: dogsUnleashedStats({ modrinthProjects, ...dogsUnleashedRelease }),
  modrinth: {
    totalDownloads: totalModDownloads,
    projectCount: modrinthProjects.length,
  },
  github: {
    yearsOnGitHub,
    contributionsLastYear,
    mergedPrsAllProjects: vdMergedPrs + llMergedPrs + duMergedPrs + pwMergedPrs,
  },
};

writeFileSync(OUT_PATH, `${JSON.stringify(stats, null, 2)}\n`);
console.log(`Wrote ${OUT_PATH}`);
console.log(JSON.stringify(stats, null, 2));
