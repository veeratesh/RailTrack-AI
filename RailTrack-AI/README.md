# RailTrack-AI

**AI Based Laser Marking on Indian Railway** — final-year Mechanical Engineering project,
Dept. of Mechanical Engineering, Arunai Engineering College, Tiruvannamalai (Team Techtonix).

One project, two halves, already wired together:

```
RailTrack-AI/
├── backend/     Node.js + Express + SQLite API (auth, assets, QR, scans, users, analytics)
├── frontend/    React + Vite + Tailwind CSS single-page app that calls the backend over HTTP
├── package.json convenience scripts to install/seed/run both at once
└── .env.example
```

The frontend is a **real Vite/React app** (not a standalone HTML file) — `frontend/src/api/client.js`
makes `fetch()` calls with a JWT bearer token to the Express API in `backend/`. Nothing here runs
from local/browser storage; every page reads and writes through the API.

---

## ⚠️ Verification status — read this first

I built and statically checked every file in this project, but **I could not run `npm install` or
start either server myself** — the environment I built this in has no outbound network access
(`npm install` fails immediately with a registry connection error). So, against your checklist:

| # | Requirement | Status |
|---|---|---|
| 1 | Frontend starts successfully | **Not run.** Syntax-checked (esbuild) and import/export-checked, but never launched with `npm run dev`. |
| 2 | Backend starts successfully | **Not run.** Syntax-checked (`node --check` on every file), but `npm install` / `npm start` never executed. |
| 3 | Frontend communicates with backend | **Not run end-to-end.** I manually cross-checked every API call in `frontend/src/api/client.js` against every route in `backend/routes/*.js` — paths, HTTP methods, and request-body field names all match — but this was static comparison, not a live request/response test. |
| 4 | All PPT pages work | **Not run.** All 8 pages exist as React components (Landing, Login, Dashboard, Generate QR, Scanner, Inventory, Analytics, User Management) and pass syntax checks; not rendered in a browser. |
| 5 | QR generation works | **Not run.** `POST /api/qr/generate` (simulated AI detection + simulated laser engraving) is implemented and wired to the `qrcode` package on the frontend; never executed. |
| 6 | QR scanning works | **Not run**, and camera scanning specifically **cannot be verified without a real browser + camera**, which this environment doesn't have. A "Simulate Scan" fallback (no camera needed) is also implemented, same caveat. |
| 7 | Inventory / Analytics / User Management work | **Not run.** CRUD routes exist and match on both ends (see #3); not exercised live. |
| 8 | Simulated laser marking works | **Not run**, though the animation logic and the backend's `laser_status` field are implemented and syntax-checked. |

**What I'm confident in:** the code is internally consistent — every import resolves, every route
called by the frontend exists on the backend with matching field names, every file parses as valid
JS/JSX, and the logic mirrors an earlier version I *did* get to run in a real browser (as a
single-file prototype), so the business logic itself has been exercised, just not this exact
file layout. **What I'm not confident in:** dependency-version compatibility issues that only
surface at `npm install` / bundle time (e.g. a peer-dependency conflict) — those are impossible
to catch without actually installing.

Please run the steps below and tell me what breaks, if anything — I'd rather fix a real error
than have you discover I glossed over one.

---

## Setup

Requires **Node.js 18+** and **npm**.

### Option A — one command from the root

```bash
cd RailTrack-AI
npm run install:all   # installs backend/ and frontend/ dependencies
npm run seed           # creates and seeds the SQLite database
npm run dev             # requires `npm install` at the root first (for `concurrently`)
```

If `npm run dev` complains that `concurrently` isn't found, run `npm install` in the
`RailTrack-AI/` root folder first, then retry — or just use Option B below, which needs
no root-level install at all.

### Option B — two terminals (most reliable)

**Terminal 1 — backend:**
```bash
cd RailTrack-AI/backend
npm install
cp .env.example .env
npm run seed      # creates database/backend/db/railtrack.db and inserts sample data
npm start         # → http://localhost:4000
```

**Terminal 2 — frontend:**
```bash
cd RailTrack-AI/frontend
npm install
cp .env.example .env
npm run dev        # → http://localhost:5173
```

Open **http://localhost:5173** in your browser. Click **Admin Login** and sign in with:

| Email | Password | Role |
|---|---|---|
| `admin@railtrack.com` | `railtrack123` | Admin |
| `engineer@railtrack.com` | `railtrack123` | Engineer |
| `inspector@railtrack.com` | `railtrack123` | Inspector |
| `viewer@railtrack.com` | `railtrack123` | Viewer |

### Quick backend sanity check (optional, before opening the frontend)

```bash
curl http://localhost:4000/api/health
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@railtrack.com","password":"railtrack123"}'
```

If the first command doesn't return `{"status":"ok",...}`, the frontend won't be able to reach
the API either — fix the backend first.

---

## What each page does (matches the PPT 1:1)

| Page | Route (in-app) | Backed by |
|---|---|---|
| Landing | `landing` | static content |
| Admin Login | `login` | `POST /api/auth/login` |
| Dashboard / Overview | `dashboard` | `GET /api/analytics/summary`, `/api/activity`, `/api/scans` |
| Product QR Code Generator | `generate` | `POST /api/assets` then `POST /api/qr/generate` (simulated AI detection + laser engraving) |
| QR Code Scanner | `scan` | `POST /api/scans` (real camera via `html5-qrcode`, or "Simulate Scan") |
| Inventory Management | `inventory` | `GET/POST/PUT/DELETE /api/assets`, `GET /api/assets/export/csv` |
| Analytics Dashboard | `analytics` | `GET /api/analytics/summary` (all charts are live DB aggregates — see note below) |
| User Management | `users` | `GET/POST/PUT/DELETE /api/users` |

### A note on the Analytics charts

Every chart on the Analytics page is computed from a real `GROUP BY`/`COUNT`/`AVG` query
against the live database (asset distribution by division, stock-status breakdown, QR codes
generated per month, maintenance-record status, inspection pass rate) — nothing is invented
client-side. Because the schema doesn't track fine-grained time series like "defect rate per
vendor per month," I deliberately left those specific illustrative charts out rather than
faking numbers that would look real but aren't backed by anything — see
`backend/routes/analytics.js` for exactly what's computed.

## AI detection & laser marking — how they're simulated

Real fiber-laser hardware and a trained vision model aren't available, so both are simulated
server-side in `backend/routes/qr.js` (`simulateAiDetection`): it returns the fitting's component
type, a randomized confidence score, and a placement recommendation. The frontend
(`frontend/src/pages/GenerateQR.jsx`) calls this once, then reveals the AI result and a laser
engraving animation on a short delay purely for the on-screen demo pacing — the data itself
comes from that one real API call, not from a second simulation on the frontend.

## Database schema

See `backend/database/schema.sql` — tables: `users`, `assets`, `qr_codes`, `scans`,
`inspections`, `maintenance_records`, `activity_log`. Written in SQLite syntax; swap
`backend/db/index.js` for a Supabase/Postgres client to move to a hosted database (the PPT
names Supabase/Firebase — SQLite is used here so the project runs immediately with zero
cloud accounts or API keys).

## Tech stack (matches the PPT)

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion (page transitions), Lucide React (icons), Chart.js via `react-chartjs-2`
- **Backend:** Node.js, Express.js
- **Database:** SQLite via `better-sqlite3` (schema designed to port to Supabase/Postgres)
- **QR generation:** `qrcode`
- **QR scanning:** `html5-qrcode`

## Troubleshooting

- **"Could not reach the RailTrack API..." toast in the frontend** → the backend isn't running,
  or `frontend/.env`'s `VITE_API_URL` doesn't match where it's listening. Confirm with the
  `curl http://localhost:4000/api/health` check above.
- **CORS errors in the browser console** → the backend uses `cors()` with no restrictions, so
  this shouldn't happen; if it does, confirm the backend actually restarted after any `.env` change.
- **QR camera scan doesn't start** → browsers only allow camera access on `localhost` or HTTPS,
  and will prompt for permission — use the "Simulate Scan" buttons on that page if you don't have
  a camera or deny the permission prompt.
- **`npm run seed` fails with a `SQLITE_CONSTRAINT` error** → the database already has data in it
  (you ran seed twice). Delete `backend/db/railtrack.db` and run `npm run seed` again.
