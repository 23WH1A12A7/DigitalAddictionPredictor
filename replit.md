# Workspace

## Overview

AI-Based Digital Addiction Predictor — a full-stack machine learning web application that analyzes behavioral data (screen time, social media usage, sleep patterns) to assess digital addiction risk using Python ML models.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Python ML**: scikit-learn (GradientBoostingClassifier), numpy
- **Frontend**: React + Vite, Recharts, react-hook-form, framer-motion

## Application

### ML Studio (Digital Addiction Predictor)

**Artifact**: `artifacts/ml-studio` at path `/`

Three pages:
1. **Home** (`/`) — Hero landing page explaining the AI-powered digital addiction prediction system
2. **Predictor** (`/predictor`) — Input behavioral metrics form → runs GradientBoosting classifier → shows addiction level (low/moderate/high/severe), risk score, contributing factors, feature importances, personalized recommendations
3. **Trends** (`/trends`) — 14-day historical usage charts → time-series forecasting (linear regression + confidence intervals) → trend direction (improving/stable/worsening), insights

### Python ML Scripts

Located at `artifacts/api-server/src/ml/`:
- `predict.py` — GradientBoostingClassifier trained on 1000 synthetic behavioral samples. Features: screen time, social media, gaming, sleep, nighttime checks, app check frequency, late night usage, age, notifications, streaming.
- `analyze_trends.py` — Linear regression trend detection, 7-day risk score forecasting with confidence intervals, automated insight generation.

### API Endpoints

All routes under `/api`:
- `GET /api/healthz` — Health check
- `POST /api/predict` — Predict addiction level from behavioral input
- `POST /api/analyze-trends` — Time-series trend analysis + forecasting
- `GET /api/sample-data` — Demo data with 14-day behavioral history

Python binary path: `.pythonlibs/bin/python3` (resolved from workspace root)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server + Python ML scripts
│   │   └── src/ml/         # predict.py, analyze_trends.py
│   └── ml-studio/          # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── .pythonlibs/            # Python virtualenv with scikit-learn, numpy
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files during typecheck
- **Project references** — dependency order is declared via references arrays

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes call Python ML scripts via `child_process.spawn`.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- Routes: `src/routes/prediction.ts` — calls Python scripts for ML inference
- Python path resolution: `WORKSPACE_ROOT` (4 levels up from routes dir) + `.pythonlibs/bin/python3`

### `artifacts/ml-studio` (`@workspace/ml-studio`)

React + Vite frontend. Uses React Query hooks from `@workspace/api-client-react`.

### `lib/api-spec` (`@workspace/api-spec`)

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- Push schema: `pnpm --filter @workspace/db run push`
