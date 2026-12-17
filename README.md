# personal-website

My personal website. One page with my experience, projects and awards, plus a 404 page.

## Tech Stack

- **Astro** builds the site to static HTML. Only the theme button, the phone menu and the live stats use JavaScript in the browser.
- **Vitest** with happy-dom runs the unit tests.
- **ESLint** checks the code, including accessibility rules for the Astro components.
- **Fraunces** and **Inter** are served from the site itself through Fontsource.

## Project Layout

- `src/data/` holds all the content as JSON. Edit these files to change the text, links, roles, awards or projects.
- `src/assets/projects/` holds the project images. `src/data/projects.json` refers to them by file name.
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

The numbers on the page are built in from `src/data/live-stats.json`. When the page loads it fetches the newest numbers from the `live-stats` branch and swaps them in. While the tab is open and visible it fetches them again every 5 minutes, and again when you come back to the tab. Numbers show in short form with at most two decimals, such as 14.2K, and each stat takes only the width it needs. When a number changes, each digit rolls to its new value like a mechanical meter: forward when the number goes up and backward when it goes down. With reduced motion the new value shows at once. `src/lib/meter.js` draws the digits and works out each roll, and `src/scripts/live-stats.js` applies them to every stat on the page. The `live-stats` workflow updates that branch by running `scripts/update-live-stats.mjs`. The script stops without publishing if a source is missing or looks wrong. Each run updates the numbers, waits 15 minutes and starts the next run. The wait is a timer on the `live-stats` environment in the repo settings.

GitHub skips many scheduled runs, so the schedule is only a backup that restarts the chain if it stops. To update the numbers right away, run `gh workflow run live-stats`. To stop the updates, run `gh workflow disable live-stats`. To start them again, run `gh workflow enable live-stats` and then `gh workflow run live-stats`.

## Git Hooks

`npm install` points Git at the hooks in `.github/hooks/`. The pre-commit hook then runs on every commit. It lints, runs the tests and builds the site from the staged files only, then stages the rebuilt `docs/` folder. The commit always carries the built site, and edits you have not staged stay out of it.

To bypass the hook temporarily, use `git commit --no-verify`. Both the hook and a GitHub Actions check run `npm run check`. The Actions check runs on every pull request and on `master`, and fails if `docs/` does not match the build.

## Deployment

The site is hosted on [GitHub Pages](https://pages.github.com) from the `docs/` folder on `master`. To deploy, commit your change and merge it into `master`. The pre-commit hook rebuilds `docs/` for you.
