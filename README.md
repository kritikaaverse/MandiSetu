# MandiSetu — Transparent Markets for Farmers

MandiSetu is a multilingual agricultural fintech and market transparency platform designed for Indian farmers. It enables farmers to explore crop-wise mandi prices, compare up to four markets side-by-side with transport and deduction estimates, analyze multi-week price trends, discover nearby markets, save preferred watchlists, and inspect real-time test & audit reports—available instantaneously in **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)**.

> **Sample Data Notice:** MandiSetu currently operates on a structured, locally bundled sample dataset (`src/data/mock/`) for demonstration and evaluation. Indicative prices, arrivals, and APMC fees must not be treated as live government or AGMARKNET exchange feeds.

---

## Core Modules Implemented

| Module | Route | Description |
|---|---|---|
| **Landing Page** | `/` | Problem-solution overview, net-profit preview, language switcher, and data honesty statement |
| **Farmer Dashboard** | `/dashboard` | Region & crop selector, KPI cards, 14-day modal trend, recommended net-ranked mandis, and quick actions |
| **Mandi Price Explorer** | `/explorer` | Search by crop/grade or mandi/district; filter by state, district, crop, date; sort by modal price or arrivals |
| **Mandi Comparison** | `/comparison` | Compare 2–4 mandis side-by-side with explicit "Highest Modal Price" vs. "Best Estimated Net" insights |
| **Smart Profit Calculator** | `/calculator` | Interactive revenue, transport, loading/unloading, and deduction breakdown + two-mandi comparison |
| **Price Trends & Insights** | `/insights` | Daily (14d), Weekly (4w), and Monthly (3m) charts + arrivals volume derived directly from sample records |
| **Nearby Mandis** | `/nearby` | Filterable directory with manual state/district fallback and optional, non-stored browser geolocation |
| **Saved Markets / Watchlist** | `/watchlist` | LocalStorage-persisted favorite mandis and crops with empty states and one-click comparison |
| **Market Guide & Help** | `/help` | Farmer-friendly glossary explaining APMC mandis, min/modal/max prices, arrivals, grading, and deductions |
| **Settings & Privacy** | `/settings` | Language, default region/crop, dashboard alert toggles, privacy transparency, and local data reset |
| **Testing & Quality Lab** | `/testing-lab` | Live in-browser executable test runner + genuine CLI toolchain audit report & weighted score breakdown |

---

## Technology Stack

- **Frontend:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router v7
- **Visualizations & Icons:** Recharts, Lucide React
- **Testing & Quality:** Vitest v5, React Testing Library, `axe-core`, ESLint, Prettier
- **Persistence:** Browser `localStorage` (no login, no personal data collection, no external paid APIs)

---

## Architecture

```text
src/
├── components/
│   ├── charts/          # Recharts visualizations (PriceTrendChart, ArrivalsChart)
│   ├── common/          # BrandLogo, Card, StatCard, EmptyState, ErrorBoundary, LanguageSwitcher, SampleDataBanner
│   ├── layout/          # Navbar, Footer, AppLayout
│   └── mandi/           # PriceChangePill
├── config/              # Centralized appConfig.ts
├── context/             # LanguageContext & PreferencesContext
├── data/
│   ├── mock/            # Structured sample crops, mandis, prices, and trend records
│   └── generated/       # Real CLI-generated audit-report.json
├── hooks/               # useTranslation, usePreferences
├── locales/             # Complete EN, HI, MR translation dictionaries (en.json, hi.json, mr.json)
├── pages/               # 11 route-level modules (lazy-loaded secondary routes)
├── services/
│   ├── api/             # Replaceable MarketDataProvider abstraction
│   ├── calculator/      # Profit calculation & mandi fee defaults
│   ├── mandi/           # Filtering, trend bucketing, and Haversine estimation
│   ├── storage/         # Safe LocalStorage persistence helpers
│   └── testing/         # Live in-browser executable test runner
├── tests/               # Vitest unit, i18n, UI workflow, and axe-core accessibility tests
├── types/               # Shared TypeScript interfaces
└── utils/               # INR/date formatters, validation, and input sanitization
```

---

## Getting Started

### Prerequisites
- Node.js 20+ (tested on Node v26.13.1)
- npm 10+

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server (Frontend + Backend API)
```bash
# Run frontend + Express API together (Vite on :5173, API on :4000)
npm run dev:all

# Or run separately:
npm run dev:api   # Express REST API on http://localhost:4000
npm run dev       # Vite frontend on http://localhost:5173 (proxies /api -> :4000)
```

### 3. Run Automated Tests (Vitest + RTL + axe-core)
```bash
npm test
```

### 4. Run Code Quality Checks
```bash
npm run typecheck
npm run lint
npm run format:check
```

### 5. Run Full Six-Pillar Audit & Generate Report
```bash
npm run audit:run
```

### 6. Build for Production
```bash
npm run build
npm run preview
```

---

## Deploying to Vercel (Frontend + Serverless API)

MandiSetu includes a Vercel Serverless Function entrypoint at `api/index.ts` alongside the Vite SPA (`dist/`).

- **Required Environment Variables:** **None** (runs immediately with structured sample data and local/server validation).
- **Optional Environment Variables (Vercel → Settings → Environment Variables):**
  - `VITE_DATA_MODE=sample` (public UI mode indicator; defaults to `sample`)
  - `DATA_MODE=auto` (server mode: uses live AGMARKNET when `DATA_GOV_API_KEY` is set, otherwise sample dataset)
  - `DATA_GOV_API_KEY=<your-data-gov-in-key>` *(server-only secret, never prefix with `VITE_`)* — enables live Maharashtra AGMARKNET mandi price fetching with 5-minute caching and automatic fallback
  - `ALLOWED_ORIGINS=https://your-domain.vercel.app` (custom domain CORS allowlist; `*.vercel.app` previews are already allowed)
- **Routing & Security Headers:** Configured in `vercel.json` (`/api/*` routes to `/api/index`; SPA routes rewrite to `/index.html`).

---

## GitHub Actions CI Testing Environment

Every push and pull request targeting `main` automatically runs `.github/workflows/ci.yml`:
1. `npm ci`
2. `npm run format:check` (Prettier)
3. `npm run typecheck` (TypeScript strict)
4. `npm run lint` (ESLint)
5. `npm test` (Vitest + React Testing Library + `axe-core`)
6. `npm audit --audit-level=high`
7. `npm run build`

---

## Testing & Quality Lab (`/testing-lab`)

Open `/testing-lab` in the running application to:
- Execute **9 live browser runtime tests** on demand (translation key parity, filtering, net-vs-modal logic, calculator validation, trend consistency, XSS sanitization, LocalStorage persistence, dataset integrity, and active DOM landmarks).
- Inspect **genuine CLI audit results** from `tsc --noEmit`, `eslint`, `prettier`, `vitest`, `npm audit`, and `vite build`, alongside the recorded **initial baseline score** vs. **final score** and honest frontend-only limitations.

---

## Frontend-Only Limitations

- Client-side validation improves user safety and prevents invalid calculations, but must be paired with server-side validation once a backend API is connected.
- Market prices, arrivals, and mandi fees use illustrative sample datasets rather than live statutory APMC feeds.
- Optional geolocation distance estimates use straight-line Haversine distance rather than live road routing.
