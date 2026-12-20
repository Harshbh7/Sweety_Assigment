# Sweety

A modern, friendly blood glucose tracker built with **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **Embla Carousel**, **Recharts**, **Express.js**, and **PostgreSQL**.

---

## Screenshots

### Home Page
![Sweety Home Hero](docs/screenshots/home-hero.png)

### Interactive Mobile Showcase — About Sweety
![Sweety About Mobile Preview](docs/screenshots/home-about.png)

### User Stories ("What do our users say?")
![Sweety User Stories](docs/screenshots/home-stories.png)

### Sign In & Create Account
![Sweety Auth Page](docs/screenshots/auth.png)

### Dashboard — Highlights Carousel & Daily Slots
![Sweety Dashboard Overview](docs/screenshots/dashboard.png)

### Dashboard — Time in Range & Logging Consistency
![Sweety Dashboard Insights](docs/screenshots/dashboard-insights.png)

<details>
<summary><strong>View full-page screenshots</strong></summary>

#### Full Home Page
![Sweety Full Home Page](docs/screenshots/home-full.png)

#### Full Dashboard (KPIs, Trend Chart, Range Breakdown & History Table)
![Sweety Full Dashboard](docs/screenshots/dashboard-full.png)

</details>

---

## Features

- **Home Landing Page (`/`)** — Editorial hero, feature carousel with autoplay & pause/play controls, interactive 4-slot daily preview, color-coded target reference cards, tilted live phone mockup with interactive **About us** modal, and illustrated user stories.
- **Authentication (`/login`, `/register`)** — Register/sign in with `bcryptjs` password hashing and JWT stored in an `httpOnly`, `SameSite=Lax` cookie (`Bearer` header also supported for API clients). Strict per-user data isolation on every route.
- **Blood Glucose CRUD** — Log, edit, and delete readings across four daily slots: *Morning (fasting)*, *After breakfast*, *After lunch*, and *After dinner*.
- **Strict Validation (UI + API + DB)** — Exact error messages enforced with Zod on both client and server, plus PostgreSQL `CHECK` and `UNIQUE (user_id, reading_date, slot)` constraints.
- **Dashboard & Three Report Windows (`/dashboard`)**
  - **Highlights Carousel:** Auto-playing swipeable cards showing *Time in range*, *Daily slots progress*, *Month vs prior average*, *Estimated HbA1c*, *Slot averages (MTD)*, and *Logging consistency*.
  - **Daily Slots Grid:** Four meal cards with animated glucose range meters (`40–240+ mg/dl`), status pills, and inline Edit/Delete actions.
  - **KPI Report Boxes:** *Daily report*, *Month-to-date* (with delta badge & sparkline), and *Previous month* summaries rounded to 1 decimal.
  - **Interactive Trend Chart:** Recharts Area/Line toggle across `7d`, `14d`, and `MTD` windows with shaded `70–140` fasting band and dashed reference lines.
  - **Range Breakdown & Paginated History:** Stacked distribution bar plus searchable/filterable paginated table (`GET /api/readings?page=1&limit=20`).
- **Seeded Demo Dataset** — Idempotent script generating 192 realistic readings across the entire previous calendar month and current month through today.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Embla Carousel, Recharts, Lucide React, Zod |
| **Typography & Palette** | `Nunito Sans` + `Roboto` (`tabular-nums`), `#8EB927` / `#2B380C` / `#EEF5DF` / `#1E98A6` / `#E86A0F` / `#C89D00` / `#CC463E` |
| **Backend** | Node.js, Express.js, JWT (`HS256`), `bcryptjs`, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, Zod |
| **Database** | PostgreSQL (`pg` pool with parameterized queries, SQL migrations) |
| **Testing** | Jest + Supertest (backend API & security tests), Vitest + React Testing Library (reading form tests), Node test runner (client validation tests) |

---

## Repository Structure

```
Sweety/
├── .env.example                    # Root environment reference
├── .gitignore                      # Ignores node_modules, dist, .env, logs
├── docker-compose.yml              # Local PostgreSQL 16 (bound to 127.0.0.1)
├── package.json                    # Convenience workspace scripts
├── README.md
├── docs/
│   └── screenshots/                # Live UI screenshots embedded in README
│       ├── home-hero.png
│       ├── home-about.png
│       ├── home-stories.png
│       ├── home-full.png
│       ├── auth.png
│       ├── dashboard.png
│       ├── dashboard-insights.png
│       └── dashboard-full.png
├── server/                         # Express.js + PostgreSQL API
│   ├── .env.example
│   ├── package.json
│   ├── app.js                      # Express app, Helmet, CORS, CSRF Origin check, rate limit
│   ├── server.js                   # Boot entrypoint with fail-fast JWT config check
│   ├── controllers/
│   │   ├── authController.js       # register, login, logout, me
│   │   ├── readingController.js    # paginated list, get, create, update, delete
│   │   └── reportController.js     # daily, month-to-date, previous month stats + series
│   ├── db/
│   │   ├── pool.js                 # Parameterized pg pool (fail-secure DB config)
│   │   ├── schema.sql              # users & readings tables + CHECK/UNIQUE constraints
│   │   ├── migrate.js              # Applies schema.sql
│   │   └── seed.js                 # Idempotent dev demo seed (blocked in production)
│   ├── middleware/
│   │   ├── auth.js                 # JWT signing/verification (HS256) & cookie helpers
│   │   └── errorHandler.js         # Generic 404 and safe error handler
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth (+ strict auth rate limiter)
│   │   ├── readingRoutes.js        # /api/readings
│   │   └── reportRoutes.js         # /api/reports
│   ├── utils/
│   │   ├── dates.js                # Timezone-safe YYYY-MM-DD helpers
│   │   └── validation.js           # Zod schemas & exact validation error messages
│   └── tests/
│       ├── setupEnv.js             # Test-only JWT_SECRET setup
│       ├── auth.test.js            # Auth, fail-closed JWT & cookie clear tests
│       ├── readings.test.js        # CRUD, pagination, isolation & exact errors
│       ├── reports.test.js         # Report windows & rounding tests
│       └── validation.test.js      # Zod & date utility tests
└── client/                         # React + Vite + Tailwind CSS app
    ├── .env.example
    ├── index.html                  # Google Fonts (Nunito Sans & Roboto)
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js          # Custom color tokens & font stack
    ├── vite.config.js              # Dev server & /api proxy
    ├── public/
    │   └── images/
    │       ├── hero-morning.jpg
    │       ├── character-yellow.jpg
    │       ├── character-green.jpg
    │       └── character-orange.jpg
    └── src/
        ├── main.jsx
        ├── index.css               # Global theme tokens & utility classes
        ├── App.jsx                 # MotionConfig + URL-synced routing (/, /login, /register, /dashboard)
        ├── context/
        │   └── AuthContext.jsx     # Cookie-based session state
        ├── lib/
        │   ├── api.js              # Fetch wrapper (credentials: 'include')
        │   ├── dates.js            # Local YYYY-MM-DD formatting helpers
        │   ├── glucose.js          # Slot metadata & range classification
        │   ├── validation.js       # Client-side Zod validation
        │   └── validation.test.js  # Frontend validation tests
        ├── pages/
        │   ├── HomePage.jsx        # Landing page, carousels, phone mockup, user stories
        │   ├── AuthPage.jsx        # Split-screen Sign in / Create account page
        │   └── DashboardPage.jsx   # Main glucose tracking dashboard
        ├── test/
        │   └── setup.js            # Vitest + jest-dom setup
        └── components/
            ├── AnimatedNumber.jsx
            ├── BrandMark.jsx
            ├── DistributionBar.jsx
            ├── EmptyState.jsx
            ├── HistoryTable.jsx
            ├── InsightsCarousel.jsx
            ├── KpiCardBox.jsx
            ├── ReadingFormModal.jsx
            ├── ReadingFormModal.test.jsx  # React Testing Library form tests
            ├── SlotCardsGrid.jsx
            ├── StatusBadge.jsx
            ├── TopBar.jsx
            └── TrendChart.jsx
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 13+ (local install or Docker Desktop)

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment variables

Copy the example files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Generate a strong `JWT_SECRET` (at least 32 characters) and update `server/.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Start PostgreSQL & run migrations

**Option A — Docker Compose** (export `PGPASSWORD` first):

```bash
export PGPASSWORD="choose-a-local-password"
docker compose up -d
```

**Option B — Local PostgreSQL**: Create the `sweety` role & database matching `DATABASE_URL` in `server/.env`, then run:

```bash
npm run db:migrate
```

### 4. Seed sample data (development only)

```bash
npm run db:seed
```

Creates demo account **`demo@sweety.app`** (password: `Password123!`) with **192 readings** across the entire previous calendar month and current month through today (leaving today's *After dinner* slot open to try logging immediately).

### 5. Run the application

In two terminals:

```bash
# Terminal 1 — Express API (http://localhost:4000)
npm run dev:server

# Terminal 2 — Vite React client (http://localhost:5173)
npm run dev:client
```

### 6. Build for production

```bash
npm run build
```

---

## Running Tests

Run both backend (Jest + Supertest) and client validation tests:

```bash
npm test
```

Or individually:

```bash
npm --prefix server test   # 4 suites, 23 Jest + Supertest tests
npm --prefix client test   # 7 validation tests + 6 React Testing Library tests
```

Backend API tests mock `server/db/pool.js` so they run reliably without a live database.

---

## API Summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Service health check |
| `POST` | `/api/auth/register` | No | Register account (rate limited) |
| `POST` | `/api/auth/login` | No | Sign in, sets `httpOnly` cookie & returns JWT (rate limited) |
| `POST` | `/api/auth/logout` | No | Clears auth cookie with matching attributes |
| `GET` | `/api/auth/me` | Yes | Current authenticated user |
| `GET` | `/api/readings?page=1&limit=20` | Yes | Paginated readings (supports `date`, `startDate`, `endDate`) |
| `GET` | `/api/readings/:id` | Yes | Single reading owned by user |
| `POST` | `/api/readings` | Yes | Create reading |
| `PUT` / `PATCH` | `/api/readings/:id` | Yes | Update reading |
| `DELETE` | `/api/readings/:id` | Yes | Delete reading |
| `GET` | `/api/reports?date=YYYY-MM-DD` | Yes | Daily, month-to-date (with chart series), and previous month reports |

---

## Validation Rules

| Rule | Exact error message | HTTP status |
| --- | --- | --- |
| Missing glucose value | `Please enter a glucose value.` | `400` |
| Non-integer or outside 40–600 | `Value must be between 40 and 600 mg/dl.` | `400` |
| Duplicate slot for the same date | `You already have a/an [Slot Name] reading for this date.` | `409` |
| More than 4 readings for one date | `You can add only 4 readings per day.` | `409` |
| Future date | `Date cannot be in the future.` | `400` |

---

## Security Highlights

- **Fail-secure configuration:** Server refuses to start without a `JWT_SECRET` ≥ 32 characters; DB pool requires `DATABASE_URL` or `PGPASSWORD` with no hardcoded fallback; `docker-compose.yml` requires `PGPASSWORD` and binds Postgres exclusively to `127.0.0.1`.
- **Cookie-only browser auth:** The React client sends `credentials: 'include'` using an `httpOnly`, `SameSite=Lax` cookie (zero JWTs in `localStorage`).
- **Algorithm pinning & logout hygiene:** `jwt.sign` / `jwt.verify` pin `HS256`; `logout` clears the cookie with matching attributes.
- **Rate limiting & CSRF defense:** `express-rate-limit` throttles `/api/auth/login` & `/api/auth/register` (`15 req / 15 min`) and `/api` (`200 req / 15 min`); cookie-authenticated state-changing routes verify the `Origin` header against `CLIENT_ORIGIN`.
- **Production seed guard & safe errors:** `server/db/seed.js` refuses to run when `NODE_ENV === 'production'` and never logs plaintext passwords; 404 responses return a generic message.
- **Parameterized SQL & headers:** Every query uses `$1, $2` bindings scoped by `req.user.id`, paired with `helmet()` and a `100kb` JSON body limit.

---

## Notes

### Design assumptions
- **Timezone-safe dates:** Readings use PostgreSQL `DATE` columns returned via `TO_CHAR(reading_date, 'YYYY-MM-DD')` to prevent UTC shift bugs.
- **Range labels:** `< 70 mg/dl` → **Low**, `> 180 mg/dl` → **High**, `70–140` fasting / `70–180` post-meal → **In range**, and `141–180` fasting → **Above target**.
- **Duplicate vs daily cap:** When adding or moving a reading onto a day with 4 existing readings, the API checks the 4-per-day cap first so users receive the daily limit message cleanly; `UNIQUE (user_id, reading_date, slot)` enforces uniqueness at the database layer.

### Future improvements
- CSV / PDF clinician visit exports.
- Per-user customizable target ranges and `mg/dl` ↔ `mmol/L` unit toggle.
- Upgrade `zod` to `4.x` (breaking major bump) to clear advisory `GHSA-mrhx-c7xc-m3w5` (currently mitigated by flat schemas and the `100kb` body limit).
- CI pipeline running integration tests against a live ephemeral PostgreSQL container.
