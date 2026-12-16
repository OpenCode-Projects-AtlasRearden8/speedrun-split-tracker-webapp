# Speedrun Split Tracker

A **local-first** static HTML/JS web app for hobby speedrunners who time their runs on a phone stopwatch. It records every run, creates named routes, tracks splits (checkpoints), shows personal-best comparisons, displays gold splits, saves everything to `localStorage` as JSON, and lets you compare against your own personal bests — all offline, no CDN, no cloud, no game assets.

Built by **Asdale Dynamics, LLC** (Indiana, formed Oct 2026) for beginner-friendly AI education and practical tools. Plain English explanations, step-by-step, never condescending.

## Features

- Run timers with **start / pause / reset** via keyboard shortcuts.
- Create and name **routes**; record **splits** (segment times between checkpoints).
- Compare each split against your **personal best** and against **gold splits** (best segment across runs).
- Show **gold splits**, PB comparison, and total run time.
- Save runs to **localStorage** as JSON; import/export JSON files.
- Accessible layout: semantic HTML, ARIA labels, focusable controls, high contrast.
- Keyboard shortcuts: `Space` start/pause, `S` add split, `R` reset, `E` export JSON, `I` import file, `G` toggle gold view, `Esc` back home.
- Unit tests for timer and split logic (`npm test` → `node --test`).
- MIT license; credit Asdale Dynamics, LLC.

## Quick Start

```bash
# Install nothing required — just open index.html locally
# Or serve for development:
npx http-server . -p 3000   # optional, for local dev only
```

Then open **`index.html`** in any browser (no CDN needed).

### Usage

1. Open `index.html`.
2. Use the **Home** page to create a route (e.g., "FFXIV Any%") and select it.
3. Click **Start** to begin the timer; press **Space** to pause/resume.
4. When done, click **Split** to log current elapsed time as a new checkpoint.
5. The **Timer** screen shows live time, splits table, personal best, and gold splits.
6. Press **E** to download the run as JSON, or **I** to import from a file.
7. Runs are saved automatically to `localStorage`. Reload the page to see them.

## Routes & Splits

- Each run has a **route name** (unique per session).
- Splits are numbered sequentially and show how long each segment took.
- Personal best = fastest total run for that route.
- Gold splits = fastest segment time seen across *all* runs for that route.

## Data & Storage

All data lives in your browser's `localStorage` under keys like `srt:runs:<route>`. Nothing goes to a server or cloud.

## Tests

Run unit tests offline:

```bash
npm test          # runs node --test against src/timer.js, src/splits.js
```

## License

See [LICENSE](LICENSE) — MIT, © 2026 Asdale Dynamics, LLC.

---

**Credit:** Asdale Dynamics, LLC — dylanasdale.github.io, book *The Massive AI Manual*.
