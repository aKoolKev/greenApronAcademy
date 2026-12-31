# App rules

This app started from the shell template (aKoolKev/sveltekit-starter). The stack and the look are
already decided: build the app's own features, don't re-decide these.

## The stack

- SvelteKit (Svelte 5 runes), JavaScript with JSDoc on the server, TypeScript in `$lib` helpers.
- Neon Postgres through Drizzle (`src/lib/server/db/schema.js`), Neon Auth for accounts.
- Tailwind 4 + Skeleton (`@skeletonlabs/skeleton-svelte`) for every component; Lucide icons.
- Hosted on Netlify, which builds each push to `main` (`netlify.toml`); docs-only pushes and pull
  requests are skipped to save build minutes. `deploy.yml` is a spare, started by hand.
  PRs run `ci.yml`: lint, check, test, build.

## Before building a feature

1. Check `docs/RECIPES.md`. If the feature (or part of it) was built before, read that card and
   only the files it lists, then adapt them. Don't search old repos wholesale.
2. New tables go in `schema.js`, keyed off the user (`authUser.id`, `on delete cascade`).
   `npm run db:generate`, review the SQL, then the user runs `npm run db:migrate`.
3. Pages that need a signed-in user go under `/app` or get added to `PROTECTED` in
   `hooks.server.js`. Always filter queries by `locals.user.id` on the server.

## Keep docs/FEATURES.md up to date

Any change that adds, removes or changes a feature updates `docs/FEATURES.md` in the same PR: the
flowchart and a short section. Concise bullets, plain words first, then the file or function.
Small Mermaid diagrams only when a flow is easier to see than read. Pure refactors need no change.

## The home page is the quiz

Anyone can practice without an account: `/` is the quiz (`src/routes/+page.svelte`, logic in
`$lib/quiz.ts`), `/menu` lists every drink. Only the owner signs in (`OWNER_EMAIL`, footer link)
to add, edit or retire drinks. Drinks are shared content, so the `drinks` table isn't keyed off a
user.

## Inputs get a clear button

Every text input and textarea gets a ✕ to clear it: use `ClearableInput` / `ClearableTextarea`
(`src/lib/components/`), not a bare `<input>`.

## UI: Skeleton, theme colours, Refactoring UI

- Use Skeleton's components (Dialog, Switch, Tabs, SegmentedControl, Menu, Popover...) before
  hand-rolling one; copy the usage style from an existing component.
- Colours come from the theme utilities (`text-accent`, `preset-accent`, `text-muted`,
  `btn-primary`...), never raw Tailwind colours like `red-600`
  (`scripts/check-theme-colors.js` enforces this).
- Any UI change loads the `refactoring-ui` skill (`.claude/skills/refactoring-ui/`) and runs its
  Design Audit Checklist on the changed screens before the PR. Where it clashes with this repo,
  the repo wins.
- No AI-looking defaults ("slop"), in UI and in copy:
  - No motion that loops for show: breathing glows, shine sweeps, floating or spinning icons,
    `hover:scale`. Loop only what's live (a spinner, a recording dot).
  - No glows, gradient text or colored shadows on chrome. Rich color and material belong to the
    app's own objects (a poster, a chart), not to buttons and cards.
  - No Sparkles or emoji as decoration. Each icon says what its feature is.
  - Copy: no greeting headlines ("Welcome back", "Good morning, Sam"), no exclamation marks, no
    stock headings ("What you can do", "Ready when you are", "How it works"). Say what this app
    does with its own nouns and real numbers; promise only what it does.
  - Sentence case labels, not uppercase with wide tracking. Placeholders are short ("Task name").

## Pull requests

- Work on a branch, run `npm run lint`, `npm run check` and `npm test`, then open a concise PR.
- When a feature here would help every app, port it back to the shell template, or add or update
  its recipe card there.
