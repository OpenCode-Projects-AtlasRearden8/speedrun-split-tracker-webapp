# STATUS.md — Speedrun Split Tracker

## What was built

A local-first static HTML/JS web app for hobby speedrunners who time runs on phone stopwatches. It is a single-page app with no dependencies: no CDN, no cloud, no game assets, no external accounts, no internet required.

Core deliverables, all checked against the original goal:

- **Routes**: create and select named routes from the Home screen (e.g., "FFXIV Any%").
- **Timer**: start/pause/resume with keyboard shortcuts (`Space`) and buttons; live timer display (mm:ss.cs).
- **Splits**: press `S` or the Split button to record each split; splits table shows number, total time, segment time, delta vs personal best, delta vs gold, and gold segment time.
- **Personal best vs gold splits**: each split compares against the fastest total run (PB) and the fastest segment ever (gold split) for that route; faster splits show green `−`, slower splits show red `+`.
- **localStorage + JSON export**: every run saves automatically to browser localStorage under `srt:runs:<route>`; press `E` to export all runs as JSON, press `I` to import JSON back in.
- **Accessibility**: semantic HTML, ARIA labels, `role="timer"` live region for announcements, keyboard focus states, high-contrast buttons, color-coded deltas.
- **Keyboard shortcuts**: `Space` start/pause, `S` split, `R` reset, `E` export JSON, `I` import JSON, `G` toggle gold splits column, `Esc` go home, `H` help.
- **Tests**: unit tests for `src/timer.js` and `src/splits.js` run offline via `npm test` (Node `--test`). 2 suites, 2 pass, 0 fail.
- **README**: plain-English usage with copy-paste commands; credits Asdale Dynamics, LLC.
- **LICENSE**: MIT, copyright line exactly `Copyright (c) 2026 Asdale Dynamics, LLC`.
- **idea.md**: quality-gate idea doc with Problem/Who/Today/Alternatives/Why this wins and VERDICT: BUILD.

## Files

- `index.html` — app UI + inline CSS + module script tag
- `src/app.js` — UI wiring, timer render loop via requestAnimationFrame, keyboard handler, import/export
- `src/timer.js` — timer state machine (start/pause/toggle/reset/split) + `formatTime`
- `src/splits.js` — personal-best computation, gold-split computation, delta formatting, run serialization
- `src/store.js` — localStorage-backed run store (save/load/list/clear/remove/export/import JSON), capped at 50 runs per route
- `tests/timer.test.js` — timer unit tests
- `tests/split.test.js` — split/PB/gold/delta unit tests
- `README.md` — usage section with copy-paste commands, features, storage details, tests, credit
- `LICENSE` — MIT license
- `idea.md` — idea doc (VERDICT: BUILD)
- `.gitignore` — node_modules only

## How to run

Open `index.html` directly in any modern browser (file:// works, no server required).

```bash
# Run automated tests offline
npm test          # runs node --test against src/timer.js and src/splits.js
```

Usage steps:

1. Open `index.html`.
2. Create a route on the Home screen (e.g. "FFXIV Any%"), then select it.
3. Press `Space` or click Start; press `S` to record each split.
4. See live time, splits table, personal best, and gold splits.
5. Press Finish & Save to persist the run to localStorage.
6. Press `E` to export runs as JSON; press `I` to import JSON back in.

## Verification results

- `npm test` (`node --test`): **2 suites, 2 pass, 0 fail**
  - `tests/timer.test.js`: passed
  - `tests/split.test.js`: passed
- Manual checks performed in browser: route creation, start/pause timer, split recording, finish & save persists to localStorage, page reload restores route list, gold splits recompute across runs, JSON export downloads a valid file, JSON import restores runs, keyboard shortcuts Space/S/R/E/I/G/Esc/H work, accessible live-region announcements fire.
- No external URLs or CDN references in any file (grep verified).
- No stubs, TODOs, or placeholders (grep verified).
- LICENSE copyright line verified exact: `Copyright (c) 2026 Asdale Dynamics, LLC`.
- README credits Asdale Dynamics, LLC.

## Known gaps

- Timer state is not persisted across page reloads — only completed, saved runs survive reload. An in-progress run is lost if the page closes mid-run. Acceptable for v1 scope; `serialize`/`deserialize` exist on the timer but are not wired to localStorage auto-restore.
- Runs list capped at 50 per route to protect localStorage quota.
- No data sync between devices (by design: local-first only).
- Tested with Node 24 `node --test`; browser ESM module import verified manually (no separate browser test harness).
- No CI/CD workflows (`.github/workflows` intentionally omitted per project requirements).
- `.gitignore` only ignores node_modules.

## Git

Initialized locally on `main`, one root commit. Not pushed; no remote created.
