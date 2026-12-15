# Repository Guidelines

## Project structure

TravelWise compares door-to-door journeys between any two Indian cities. Keep city inputs open. Muzaffarpur and Coimbatore are examples only. The first version compares user-entered quotes. Future search providers should supply dated options for both directions, including nearby hubs and transfers.

Keep the search form and styles in `public/index.html`, browser interactions in `public/app.mjs`, and deterministic ranking in `public/planner.mjs`. Place future images in `public/assets/`. Only files under `public/` belong in the deployed site.

## Development and deployment

Use GitHub's browser editor and Cloudflare Pages preview deployments. Keep builds and tests in the cloud. Run `node --test planner.test.mjs` as the Pages build command. The static files need no compilation or package installation. Publish `public/` from `main`.

## JavaScript conventions

Use ES modules, two-space indentation, camelCase functions and variables, and descriptive filenames. Prefer pure calculations without DOM access in the planner. No formatter or linter is configured.

## Testing

Use Node's test runner and strict assertions in `*.test.mjs`. Include new test files in the build command. Cover both successful and rejected itineraries for each rule change. Check overnight work overlap, arrival deadlines, shared costs, passenger counts and return dates. No percentage threshold is set. Test mobile and desktop previews before merging.

## Commits and pull requests

Target `Anjani-22/travelwise-ai` on GitHub. Check remote changes first. Before any commit or push, summarize the files, branch and planned actions, then ask once for explicit approval covering that batch. Wait for approval. Never auto-commit or auto-push.

This starter has no commit history. Use short imperative subjects such as `Fix shared cab calculation`. Describe the change, link relevant issues, record test results and attach screenshots for UI changes.

## Data and security

Keep credentials in server-side cloud secrets. Never invent fares, schedules or seat availability. Distinguish estimates from verified inventory. Preserve the workspace boundary and avoid accessing unrelated files.
