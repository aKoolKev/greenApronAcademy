# Features and how they work

A map of everything the app does, then a short section on each feature. The shell's own features
come first; add the app's below them. Mermaid charts render on GitHub (on a phone, open this file
in the browser if the app shows code).

## Feature map

```mermaid
flowchart TD
    V([Barista]) --> Q[Practice quiz]
    V --> M[Menu: every build by size]
    O([Owner]) --> LOGIN[Owner sign in, footer]
    LOGIN --> EDIT[Add / edit / retire drinks]
    EDIT --> DB[(drinks table)]
    DB --> Q
    DB --> M
```

## Practice quiz

- `/`, no account needed: a random drink in a random size, and one random step of its build. A
  step asks which one (Which sauce?) and/or how much (How many pumps for a Grande?)
  (`questionsFor` / `newRound` in `$lib/quiz.ts`).
- Wrong answers are crossed out with "try again"; the score counts drinks made this visit and how
  many on the first try. Never the same drink twice in a row.
- Choices come from the menu lists in `$lib/drinks.ts`, plus anything a drink uses that's not on
  them, so a new syrup on one drink still shows up as an option.

## Menu and editing drinks

- `/menu`: every drink in the quiz, hot then iced, as a table of steps by size (`DrinkCard`).
- `drinks` table: name, hot or iced, active, and `steps` (`Step[]`: kind, choice, per-size
  amounts or one amount). `parseDrink` checks every save: known step kinds, a choice where one is
  needed, one whole amount per size within the step's range.
- Owner only (`isOwner`, `OWNER_EMAIL`): Add drink and a pencil per card open `DrinkDialog`
  (reorder, add, remove steps; switching hot/iced adds or drops the Short size). Turning off
  "In the quiz" retires a drink; retired ones show only to the owner. Others get a 403.

## Sign in and accounts

- Email and password through Neon Auth. Sign-up asks for a name and a username.
- Password fields have an eye button that shows what was typed (`ClearableInput`).
- `hooks.server.js` reads the session on every request, sends signed-out visitors away from
  `PROTECTED` paths, and makes the `profiles` row on the first visit (`ensureProfile`).
- After signing in, people go back to where they were headed (`$lib/server/destination.js`, which
  only allows paths on this site).

## Profile

- Change name (stored by Neon Auth) and username (unique, in `profiles`). Each is a compact row,
  the value and a pencil, that opens its form in place (`EditableField.svelte`, from doneable).
  `/profile#username` opens the username's form.
- Sections are listed beside the page on wide screens, lighting the one in view, and as a row of links
  on phones (`SectionNav.svelte`, `$lib/sectionSpy.ts`, from doneable). A new section needs an `id`
  and a line in `sections`.
- Delete account: password plus typing DELETE. Neon Auth's own delete-user is switched off for
  managed auth (it answers "User not found"), so the server checks the password by signing in
  with it, then deletes the user through Neon's API (`$lib/server/neonAdmin.js`, needs
  `NEON_API_KEY` and `NEON_PROJECT_ID`). The database deletes everything tied to the user
  (`on delete cascade`) and the session cookies are cleared.

## Themes and layout

- Default theme: Apron (`apron` recipe in `scripts/custom-themes.js`): deep apron green for
  actions, warm gold second color, mint-and-cream by day and green-black by night. The favicon is a
  cup on the same green.
- Retro look: a switch in the footer brings back the app's first look (solid green page, brown
  drink cards, light-green answer buttons). It's the `retro` theme, saved in a `retro` cookie for a
  year so it works without an account; `pageTheme` ($lib/themes.js) has the server draw it from
  the first byte. Off goes back to the saved or default theme (`RetroSwitch.svelte`).

- Light, dark or system, picked in the header (`ThemePicker`), drawn before the page paints
  (`app.html`), so nothing flashes.
- Signature themes (`src/lib/custom-themes/`) and a short pick of Skeleton's; the choice is saved
  to the profile.
- Header tabs on wider screens, a bottom bar on phones (`$lib/nav.ts`), toasts (`$lib/toaster`).
- Theme-safe colour utilities (`text-accent`, `text-muted`, ...) with contrast checked for every
  theme; `npm run lint` fails on raw Tailwind colours.

## Security

- Content-Security-Policy in `vite.config.ts`, plus frame, sniffing, referrer and HTTPS headers in
  `hooks.server.js`.
