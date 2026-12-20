# Masroof | مصروف

Personal expense tracker with Arabic and English dashboards, category breakdowns and spending trends in ILS.

![Dashboard](docs/screenshots/main.png)

## Run locally

Tested with Node.js 24.18 and npm 11.16. In the project directory run

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Open [Masroof](http://127.0.0.1:3001). On Windows use npm.cmd if PowerShell blocks npm.ps1.

- `npm run lint` checks the source.
- `npm test` runs Vitest once. `npm run test:watch` watches for changes.
- `npm run build` compiles the production app. Stop the dev server before running `npm start -- --hostname 127.0.0.1 --port 3001`.

## Stack and routes

Next.js 16 App Router with Node.js, React 19, JavaScript, Tailwind CSS 4, local shadcn/ui-style Button and Card components, Recharts, Lucide icons, Vitest, React Testing Library and jsdom. Inter and IBM Plex Sans Arabic are self-hosted through Fontsource. See [font licenses](licenses/).

| Route | Current scope |
| --- | --- |
| / | Summary cards, reporting periods, three charts and recent spending |
| /expenses | Table and cards, search, filters, sorting and expense dialogs |
| /categories | Default and custom categories, totals and category dialogs |
| /analytics | Spending trends and category breakdown |
| /settings | Language, theme, view, density and sidebar preferences |

PreferencesProvider uses React Context and stores display preferences under masroof.preferences.* for this browser origin. The finance provider uses useReducer and stores the validated financial snapshot at masroof.finance.v1. If storage fails, changes remain in memory and a warning explains the limitation. Currency utilities format ILS to two decimals using en-IL and ar-PS; financial records store integer agorot.

## Limitations

Production starts with zero expenses and eight protected default categories. Expense and category operations are persisted in browser Local Storage. Corrupted snapshots are preserved and loaded records are blocked until storage is retried successfully. Local Storage is browser-specific and is not an encrypted backup.

Webpack and the Windows SWC WASM fallback support machines that block native SWC. Recheck the internal WASM setting when upgrading Next.js. ESLint 9 matches the current plugin peer ranges but is out of support.
