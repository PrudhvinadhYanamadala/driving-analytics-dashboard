# DriveLens

A driving analytics dashboard for reviewing autonomy-assisted trips, safety events, and model-quality signals.

DriveLens is built as a focused web tool for turning raw drive sessions into a reviewable workflow: scrub through a trip, inspect telemetry, filter events, and prioritize clips that should go to model QA or labeling.

## Why this project

Autonomy teams need fast ways to understand where a drive went well, where the driver intervened, and which moments are worth deeper review. This dashboard explores that workflow with realistic sample data and a product-style interface.

## Features

- Trip selector with multiple sample drives
- Replay timeline that updates current speed, risk, confidence, and route marker
- Assist overlay toggle for comparing planned vs. driven route behavior
- Event filters for brake, lane, lead vehicle, acceleration, and assist events
- Clip review queue with severity, action, and confidence-gap prioritization
- Fleet summary metrics across all included drives
- Responsive dashboard layout for desktop and mobile preview

## Tech stack

- React
- TypeScript
- Vite
- lucide-react icons
- CSS modules through standard app styles

## Run locally

```bash
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173/
```

## Build and lint

```bash
npm run build
npm run lint
```

## Future improvements

- Import real route or telemetry JSON instead of using built-in sample drives
- Persist reviewer decisions for each clip
- Add frame/video preview for flagged timestamps
- Compare two model versions on the same route
- Add backend endpoints for storing sessions, clips, and labels

## Project goal

The goal is to show practical product and engineering judgment: useful data modeling, interactive review flows, clean UI, and a clear path from prototype to real driving-data tooling.
