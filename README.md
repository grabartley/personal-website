# personal-website

My personal website. One page with my experience, projects and awards, plus a 404 page.

## Tech Stack

- **Astro** builds the site to static HTML. Only the theme button, the phone menu and the live stats use JavaScript in the browser.
- **Vitest** with happy-dom runs the unit tests.
- **ESLint** checks the code, including accessibility rules for the Astro components.
- **Fraunces** and **Inter** are served from the site itself through Fontsource.

## Project Layout

- `src/data/` holds all the content as JSON. Edit these files to change the text, links, roles, awards or projects.
- `src/lib/` holds the logic that turns that data into what the pages show.
- `src/scripts/` holds the small browser scripts.
- `src/components/`, `src/layouts/` and `src/pages/` hold the Astro templates and their styles.
- `src/pages/social-card.png.js` draws the link preview image at build time from the name in `site.json` and the portrait.
- `src/data/palette.json` holds the light and dark colours. `src/styles/global.css` holds the fonts and shared styles.
- `docs/` is the built site that GitHub Pages serves.

## Dev Setup

``` bash
# install dependencies
npm install

# start dev server with hot reload
npm run dev

# lint and fix files
npm run lint

# run the unit tests
npm test

# build for production
npm run build

# preview production build
npm run preview
```

Node 22.23.4 or newer is needed.

## Live Stats

The numbers on the page are built in from `src/data/live-stats.json`. When the page loads it fetches the newest numbers from the `live-stats` branch, and swaps them in. The `live-stats` workflow updates that branch. It is scheduled every 15 minutes, but GitHub skips many scheduled runs, so the numbers can be several hours old. To update them right away, run `gh workflow run live-stats`.

## Git Hooks

`npm install` points Git at the hooks in `.github/hooks/`. The pre-commit hook then runs on every commit. It lints, runs the tests and builds the site from the staged files only, then stages the rebuilt `docs/` folder. The commit always carries the built site, and edits you have not staged stay out of it.

To bypass the hook temporarily, use `git commit --no-verify`. Both the hook and a GitHub Actions check run `npm run check`. The Actions check runs on every pull request and on `master`, and fails if `docs/` does not match the build.

## Deployment

The site is hosted on [GitHub Pages](https://pages.github.com) from the `docs/` folder on `master`. To deploy, commit your change and merge it into `master`. The pre-commit hook rebuilds `docs/` for you.
