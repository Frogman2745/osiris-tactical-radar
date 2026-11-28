# OSIRIS — Wildfire Operations Simulation

[![CI](https://github.com/Frogman2745/osiris-tactical-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/Frogman2745/osiris-tactical-radar/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Problem.** During a large wildfire, aircraft status, base loading, and data-pipeline health live in separate tools, so an operator has to assemble the picture by hand. OSIRIS is a portfolio prototype that puts them on one operator-oriented screen, using synthetic data only.

![Tactical map view of the running app](docs/showcase/osiris-radar-map.jpg)

*The running app: statewide tactical map with an aircraft dossier (synthetic data).*

**Live demo:** [osiris-tactical-radar.fly.dev](https://osiris-tactical-radar.fly.dev). The SQL & Python Studio runs real, read-only SQLite queries; the test panel shows the Vitest results from the deployed build; AI answers are labeled Gemini or fallback. It scales to zero when idle, so the first visit can take a few seconds.
**Run it** (Node.js 24+): `npm ci && npm run dev`, then open the URL the server prints. Set `GEMINI_API_KEY` in `.env` to use Gemini; without it the AI features use labeled fallbacks.
**Test it:** `npm test && npm run lint && npm run build`. CI runs all three on every push and pull request.

OSIRIS is an interactive portfolio prototype that explores how wildfire aviation status views, synthetic resource-allocation scenarios, and dependency-aware data workflows can share one operator-oriented interface.

> **Provenance:** All aircraft tracks, incident details, base allocations, weather, turnaround values, pipeline throughput, compute utilization, and alerts in this repository are synthetic demo data. OSIRIS is not connected to CAL FIRE, USFS, DoD, FAA, FIRMS, CAD, AFF, IRWIN, PagerDuty, or any operational agency system.

## What is implemented

- React 19 and TypeScript interface with Canvas 2D geospatial rendering
- Ten-category vector symbology and interactive aircraft/incident dossiers
- Configurable DAG stages with dependency visualization and JSON export
- WebSocket collaboration implemented by the included Express server
- Synthetic predictive-dashboard, base-allocation, autoscaling, and failure-injection scenarios
- Vitest suites for pipeline, dashboard, and autoscaling behavior
- An in-app documentation hub plus a portable `desktop_export/` package

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open the local URL printed by the server.

## Verification

```bash
npm test
npm run lint
npm run build
```

The release notes and public portfolio copy should report results from the current commit only. Historic timings or app-builder summaries are not treated as verified evidence.

Verified from a fresh clone on November 27, 2026: 54/54 Vitest tests passed across seven files, `tsc --noEmit` completed with zero errors, and the Vite production build completed. Vite reports a bundle-size advisory for the largest generated chunk; that warning is tracked separately from correctness.

## Limitations and what's next

The simulation is synthetic end to end and is not connected to any agency system. The largest bundle chunk needs code-splitting.

## Data and policy boundaries

- The 16.5-minute baseline and 20-minute threshold are configurable **scenario parameters**, not universal CAL FIRE or NWCG airtanker-turnaround mandates.
- URLs under `example.invalid` are deliberately non-routable examples.
- `.env.example` contains placeholders only. Never commit real keys.
- This software is for demonstration and portfolio review, not dispatch, flight following, incident command, or safety-of-flight use.

## Documentation

Start with [`desktop_export/00_START_HERE_DESKTOP_INDEX.md`](desktop_export/00_START_HERE_DESKTOP_INDEX.md) and the provenance audit in [`desktop_export/10_DATA_PROVENANCE_AND_SOURCE_RECORD_AUDIT.md`](desktop_export/10_DATA_PROVENANCE_AND_SOURCE_RECORD_AUDIT.md).

## License

MIT. See [LICENSE](LICENSE).
