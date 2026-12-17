const MODRINTH_SLUG = 'dogs-unleashed';
const COAT_KEY = /^coat\.dogs-unleashed\.([^.]+)\./;

export function dogsUnleashedStats({ modrinthProjects, rigProfiles, translations, latestVersion }) {
  const downloads = modrinthProjects.find((project) => project.slug === MODRINTH_SLUG)?.downloads;
  if (!Number.isInteger(downloads) || downloads < 0) {
    throw new Error(`Unexpected Modrinth downloads for ${MODRINTH_SLUG}: ${downloads}`);
  }

  const breeds = rigProfiles
    .filter((file) => file.name.endsWith('.json'))
    .map((file) => file.name.replace('.json', ''));
  if (!breeds.length) {
    throw new Error('No Dogs Unleashed breeds found');
  }

  const namedCoats = Object.keys(translations).flatMap((key) => key.match(COAT_KEY)?.[1] ?? []);
  if (!namedCoats.length || namedCoats.some((breed) => !breeds.includes(breed))) {
    throw new Error('Dogs Unleashed coats do not match its breeds');
  }
  const singleCoatBreeds = breeds.filter((breed) => !namedCoats.includes(breed));

  return {
    downloads,
    latestVersion,
    breeds: breeds.length,
    coats: namedCoats.length + singleCoatBreeds.length,
  };
}
