# Project 02 — Masroof | مصروف

| Task | Status |
| --- | --- |
| 01 — Project Setup & Architecture | DONE |
| 02 — Complete UI & Financial Dashboard | DONE |
| 03 — CRUD, Categories, Financial Calculations & Local Storage | DONE |
| 04 — Testing, Documentation & GitHub | Not Started |

Task 01 includes five routes, the shared responsive shell, financial design tokens, localized placeholders, persistent display preferences, fixed ILS formatting and settings. No expense data is stored.

Verified with npm run lint, npm test (24 passed, 0 failed) and npm run build. Isolated Chrome checks passed across all routes, including navigation, keyboard focus, preference restoration, RTL/LTR and light/dark modes at 360, 390, 768, 1024 and 1440 px. System mode followed browser color-scheme changes. No browser errors were observed.

Task 02 delivers the dashboard, Recharts donut, bar and line charts, expense table and cards, category and expense dialogs, analytics and settings previews. All financial views use 20 read-only demonstration expenses and eight categories. Actual CRUD and financial storage remain deferred to Task 03.

Vitest passed 45 tests with zero failures. ESLint and the production build passed. npm audit reported zero vulnerabilities. Chrome production checks passed on five routes at 360, 390, 768, 1024, 1440 and 1920 px in English/light and Arabic/dark. Dialogs, navigation, filters, view switches and preference restoration were checked without console errors.

Windows uses the SWC WASM fallback. See README for setup and tool limitations. Independent main branch, no commit or remote.
