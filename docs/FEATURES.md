# Features and how they work

A map of everything the app does, then a short section on each feature. The shell's own features
come first; add the app's below them. Mermaid charts render on GitHub (on a phone, open this file
in the browser if the app shows code).

## Feature map

```mermaid
flowchart TD
    V([Visitor]) --> HOME{Signed in?}
    HOME -- No --> WEL[Welcome page]
    WEL --> LOGIN[Sign in / Sign up]
    WEL --> LEGAL[Terms + Privacy]
    LOGIN --> DASH
    HOME -- Yes --> DASH[Home]
    DASH --> APP[App]
    DASH --> PROF[Profile]
    PROF --> P1[Name + username]
    PROF --> P2[Delete account]
    DASH --> THEME[Themes + light/dark]
```

## Sign in and accounts

- Email and password through Neon Auth. Sign-up asks for a name and a username.
- `hooks.server.js` reads the session on every request, sends signed-out visitors away from
  `PROTECTED` paths, and makes the `profiles` row on the first visit (`ensureProfile`).
- After signing in, people go back to where they were headed (`$lib/server/destination.js`, which
  only allows paths on this site).

## Home and Welcome

- Signed out: `Welcome.svelte` pitches the app. Keep it in step with the features.
- Signed in: a short greeting with a way into `/app`.

## Profile

- Change name (stored by Neon Auth) and username (unique, in `profiles`).
- Delete account: password plus typing DELETE. Neon Auth's own delete-user is switched off for
  managed auth (it answers "User not found"), so the server checks the password by signing in
  with it, then deletes the user through Neon's API (`$lib/server/neonAdmin.js`, needs
  `NEON_API_KEY` and `NEON_PROJECT_ID`). The database deletes everything tied to the user
  (`on delete cascade`) and the session cookies are cleared.

## Themes and layout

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
