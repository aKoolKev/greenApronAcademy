# Green Apron Academy

A drink trainer for new baristas, live at https://greenapronacademy.netlify.app. Pick up a random
holiday drink in a random size and get one step of its build right: which sauce, how many pumps
for a Grande, whipped cream or not. Mistakes cost nothing, and no account is needed.

- **Practice** (`/`): the quiz, with a score for the visit.
- **Menu** (`/menu`): every drink's full build, step by step, with amounts for each size.
- **Editing drinks**: the owner signs in from the footer to add, edit or retire drinks when the
  menu changes. Drinks live in Neon Postgres.

Built on the shell template ([aKoolKev/sveltekit-starter](https://github.com/aKoolKev/sveltekit-starter)):
SvelteKit, Skeleton, Neon Postgres and Neon Auth, on Netlify. `CLAUDE.md` has the rules,
`docs/FEATURES.md` the map of every feature.

## Run it

```sh
npm install
npm run setup   # safe to rerun: Neon, .env, tables, Netlify env vars, deploy secrets
npm run dev
```

`.env` also needs `OWNER_EMAIL`, the account that can edit drinks (`.env.example`). Set it on
Netlify too: `npx netlify-cli env:set OWNER_EMAIL <email>`.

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

- Netlify builds and publishes every push to `main` (`netlify.toml`). The app's secrets live in
  Netlify's environment variables.
- Out of Netlify build minutes? Run the Deploy workflow by hand from GitHub's Actions tab
  (`.github/workflows/deploy.yml`): it builds there and uploads the result.
- Netlify also needs `NEON_API_KEY` and `NEON_PROJECT_ID` (`npm run setup` sets both), or deleting
  an account fails: Neon Auth's own delete is switched off, so the server deletes through Neon's
  API.
- Run `npm run db:migrate` against production before merging a change that adds a table or
  column the app reads.
- On Netlify, never name a variable `AWS_*`: functions run on AWS Lambda, which reserves it.
