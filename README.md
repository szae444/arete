# Arete

A local-first fitness PWA for workouts, nutrition, hydration and progress. The name comes from Ancient Greek *aretē*: excellence or virtue.

## Run locally

Use Node.js 22.12+ (Node 24 was used here).

```sh
npm ci
npm run dev
```

Open http://localhost:3000 on the computer running the command. For offline/install testing, run the production build:

```sh
npm run build
npm run preview
```

The server binds to port 3000 on all interfaces. Production deployment needs HTTPS; deploy the contents of `dist/` to a static host with a navigation fallback to `index.html`. The current configuration assumes the app is at the root of its origin. Vite preview is a development/test server, not the recommended production host.

## Save under D:\projects

This project was built in a Linux Cloud workspace, which cannot access your Windows D: drive. Download `arete-project.zip`, extract the included `arete` folder into `D:\projects`, then run in PowerShell:

```powershell
Set-Location D:\projects\arete
npm ci
npm run dev
```

The archive excludes `node_modules` and includes the lockfile and a production `dist/` build. Dependencies are installed per machine; do not copy Linux `node_modules` to Windows.

## What works

- Today: next workout, completed workouts this week, volume, time, nutrition and hydration.
- Training: upper/lower/full-body routines; editable loads and reps; add sets; completion toggles; automatic 90-second rest timer with pause/skip; resumable workout draft; finish/delete sessions.
- Nutrition: date-specific meal diary, calories/macros, manual entry, deletion, water increments and editable targets.
- Progress: four-week volume, heaviest completed sets, workout detail/history and dated body-weight entries.
- Settings: profile and targets, versioned/validated JSON export and restore, reset confirmation, isolated demo.
- PWA: manifest, standard/maskable/Apple touch icons, service-worker app-shell precache, offline reload and update prompt, installation instructions.

## Data and limitations

No backend, account, analytics, paid service or API key is needed. Entries are stored in `localStorage` on the current origin. This is not encrypted application storage or cloud sync. Export backups regularly; browser clearing, storage quotas and private browsing can affect persistence. Do not use simultaneous tabs to edit the same journal: cross-tab conflict resolution is not implemented. Browser and standalone PWA storage may differ; export before moving. Demo data is held in memory and never replaces the personal journal.

Rest timers are visual only and stay active while the workout modal is open. Closing or reloading keeps the workout draft but resets the rest timer. Workout duration measures elapsed time from the start, including time spent away. There is no calorie-burn estimate, health-service sync, food scanning, medical recovery model, social feed or custom routine editor in this version. All weights are kilograms; dumbbell weights are per dumbbell. Default routines/targets should be adjusted to the individual.

Desktop Chromium workflow, responsive, axe and offline tests are included. Real iPhone/Android hardware and native installation still require a release check. The product name has a sourced meaning but has not undergone trademark/domain clearance.

## Verification

```sh
npm run check
npm run build
# Keep npm run preview running in another terminal
npx playwright install chromium
npm test
npm run format:check
```

Tests use `/usr/bin/chromium` when present, otherwise Playwright's browser. Set `CHROMIUM_PATH` for an alternative installed Chromium binary. See `docs/VALIDATION.md` for the actual results from this environment.

## Structure

```text
src/
  App.tsx          navigation, daily journal, nutrition and entry forms
  Workout.tsx      focused workout flow
  Progress.tsx     actual history, records and weight tracking
  Settings.tsx     preferences and validated backup/restore
  components.tsx   accessible modal and shared primitives
  data.ts          data schema, storage, routines and demo generator
  styles.css       responsive design system
public/            original vector artwork and generated app icons
tests/             Playwright workflows and axe accessibility checks
docs/              plan, reference analysis, provenance and validation
.agents/skills/    reviewed frontend design skill and its license
```

The project plan was written before implementation in `docs/PLAN.md`. Design/reference analysis is in `docs/RESEARCH.md`. Third-party dependencies and the installed design skill are documented in `docs/THIRD_PARTY.md`.
