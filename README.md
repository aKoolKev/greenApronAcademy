# App shell

The starting point for every new app. It's doneable with doneable's features taken out: the look,
sign-in, hosting and rules are done, so a new app is only its idea.

Features built before (push, teams, profile pictures, outside APIs, scheduled jobs...) aren't in
the shell. They're **recipe cards** in [`docs/RECIPES.md`](docs/RECIPES.md), each pointing at the
files where that feature already works.

## What's in it

- **Look:** Skeleton themes (Signature + Classic), light/dark with no flash, header tabs on desktop
  and a bottom bar on phones, toasts, loading bar, button roles, inputs with a ✕, a Welcome page.
- **Accounts:** Neon Auth sign-in and sign-up with a username, a profile page, delete account,
  privacy and terms pages.
- **Data:** Neon Postgres through Drizzle, with a `profiles` table.
- **Hosting:** Netlify, built and deployed by GitHub Actions (`deploy.yml`), so Netlify build
  minutes aren't used. PRs run lint, type-check, tests and build (`ci.yml`).
- **Safety:** Content-Security-Policy and security headers, a safe post-sign-in redirect.
- **Rules for Claude:** `CLAUDE.md`, `docs/FEATURES.md`, the `refactoring-ui` skill, and a lint
  step that rejects raw Tailwind colours.

## Start a new app

The `/new-app` skill does all of this from an idea (see [`tools/new-app/`](tools/new-app/)). By hand:

```sh
gh repo create my-app --template aKoolKev/sveltekit-starter --private --clone
cd my-app
npm install
npm run setup
```

`npm run setup` names the app, creates the Neon project with Neon Auth on, fills in `.env`,
creates the tables, creates the Netlify site with its env variables, sets the GitHub deploy
secrets and starts the first deploy. It needs `gh`, `neon` and the Netlify CLI signed in, and
it's safe to run again.

Then `npm run dev` and open http://localhost:5173.

### If something goes wrong

| What you see                                                 | What to do                                                                                                                                                               |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL is not set` on every page                      | `.env` is missing or empty: run `npm run setup`                                                                                                                          |
| 500 after signing up, `Failed query: insert into "profiles"` | Run `npm run db:migrate`, then reload. The account already exists                                                                                                        |
| 500 after signing up, but `db:migrate` changes nothing       | Another app's `NEON_AUTH_*` or `DATABASE_URL` is set in your shell and beats `.env`: `unset` them or open a new terminal, restart `npm run dev`, clear localhost cookies |
| Safari sends you back to `/login` on localhost, Chrome works | Expected: Neon Auth's cookie is HTTPS-only and Safari won't keep it on `http://localhost`. Use Chrome locally                                                            |
| The Deploy action fails with an auth error                   | `gh secret list` should show `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`; run `npm run setup` again                                                                       |
| Sign-in works locally but not on the live site               | Add the site to Neon Auth's trusted domains: `neon neon-auth domain add https://<site>.netlify.app`                                                                      |

## Build the app

- **Pages** go in `src/routes/`. Anything under `/app` is sign-in only; add other paths to
  `PROTECTED` in `src/hooks.server.js`.
- **Tables** go in `src/lib/server/db/schema.js`: `npm run db:generate`, review the SQL in
  `drizzle/`, then `npm run db:migrate`.
- **Nav tabs** are in `src/lib/nav.ts`.
- **A feature built before?** Read its card in `docs/RECIPES.md` first.
- Keep `docs/FEATURES.md` and the Welcome page in step with what the app does (`CLAUDE.md`).

## Scripts

| Command                   | What it does                                       |
| ------------------------- | -------------------------------------------------- |
| `npm run setup`           | Neon, Netlify and GitHub setup for a new app       |
| `npm run dev`             | Dev server with hot reload                         |
| `npm run check`           | Type-check Svelte + JS                             |
| `npm run lint` / `format` | Prettier, ESLint, theme and colour checks          |
| `npm test`                | Unit tests (Vitest)                                |
| `npm run db:generate`     | Write a migration after editing `schema.js`        |
| `npm run db:migrate`      | Apply pending migrations to the database in `.env` |
| `npm run db:studio`       | Browse the database                                |
| `npm run themes:custom`   | Rebuild the Signature themes                       |
| `npm run themes:contrast` | Rebuild `theme-contrast.css` after changing themes |

`DATABASE_URL` decides which database a migration changes. If `.env` points at production,
consider a Neon branch for local work (`neon.ts` makes new branches expire after 7 days).

## Deploying

- Every push to `main` runs `.github/workflows/deploy.yml`: build on GitHub Actions, upload with
  the Netlify CLI. The app's own secrets live in Netlify's environment variables.
- Netlify also needs `NEON_API_KEY` and `NEON_PROJECT_ID` (`npm run setup` sets both), or deleting
  an account fails: Neon Auth's own delete is switched off, so the server deletes through Neon's
  API.
- Run `npm run db:migrate` against production before merging a change that adds a table or
  column the app reads.
- On Netlify, never name a variable `AWS_*`: functions run on AWS Lambda, which reserves it.

## Keeping the shell current

When an app gets something every app should have, port it back here. When an app builds a
feature worth reusing, add or update its recipe card here.
