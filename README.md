# Kuncika Storefront (`kuncika`)

Customer-facing storefront for the Kuncika car-rental platform: browse and filter vehicles, compare **Self-drive (`24h`)** and **With a driver (`until 23:59`)** rates, apply vouchers or flash-sale promotions, book, pay via Midtrans Snap, and manage bookings and membership. Built with **Next.js (App Router)**, **React**, **TypeScript**, and plain CSS.

> **Related repositories**
> - **Backend API:** [`kuncika-api`](https://github.com/Razzaq44/kuncika-api) (Go + Gin + PostgreSQL)
> - **Back Office:** [`kuncika-admin`](https://github.com/Razzaq44/kuncika-admin) (Vite + React + TypeScript)

---

## Features

- **Server-rendered catalog & SEO:** `/` and `/cars/[slug]` render on the server with Open Graph tags, canonical URLs, `schema.org/Product` metadata, `/sitemap.xml`, and `/robots.txt`.
- **Traveloka-style daily pricing:** Supports independent **Self-drive (`24h`)** and **With a driver (`until 23:59`)** rates, reflected across catalog cards, flash sales, and the booking quote panel.
- **Search, filters & calendar:** Filter by rental type, category, transmission, minimum seats, price range, and date availability with URL-synced state (`?category=&rental=&from=&to=...`) and a responsive mobile filter sheet.
- **Promotions, flash sales & vouchers:** Automatic percentage/fixed promotions, flash-sale highlights, storefront banners, and stackable voucher code quotes.
- **Checkout & Midtrans Snap:** 15-minute booking holds, live price quotes, Snap payment flow, and booking status/history tracking (`/bookings`, `/bookings/[id]`).
- **Accounts & Membership:** Registration, sign-in, email verification, password reset, profile settings, and membership verification (`/membership`) with document uploads.
- **Bilingual (EN / ID):** Full English and Indonesian localization in `src/i18n/`.

---

## Quick Start

### Prerequisites
- **Node.js 22+**
- Running [`kuncika-api`](https://github.com/Razzaq44/kuncika-api) (default `http://localhost:8080`)

### Run locally

```bash
npm ci
npm run dev        # http://localhost:3000 (forwards /api to API_URL)
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server on port `3000` |
| `npm test` | Run Vitest + Testing Library suite against a stubbed fetch |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle |
| `npm run api:types` | Regenerate `src/api/schema.d.ts` from `../go-rent/api/docs/openapi.yaml` |

---

## Environment Variables

| Variable | Default | Purpose |
|---|---|---|
| `API_URL` | `http://localhost:8080` | Server-side API base URL; the browser calls `/api/...` on the same origin and Next proxies it |
| `SITE_URL` | `http://localhost:3000` | Public URL used for canonical links and `sitemap.xml` |
| `BRAND_NAME` | `Kuncika` | Fallback brand name when `GET /business` (`general.partner_name`) is empty |

> When building a Docker image, the `/api` proxy destination is baked at build time via `--build-arg API_URL=...` (default `http://api:8080`). For Vercel deployments, set `API_URL` and `SITE_URL` in Project Environment Variables.

---

## The API Contract

`src/api/schema.d.ts` is generated from `openapi.yaml` in `go-rent`. CI fails if committed types diverge from the pinned ref.

- **Pinned ref:** `.api-version` stores the `go-rent` commit or tag. CI fetches `api/docs/openapi.yaml` at that ref using `API_REPO_TOKEN`.
- **Locally:** `npm run api:types` reads `../go-rent/api/docs/openapi.yaml` (or `OPENAPI_PATH`).
- **After API updates:** Run `npm run api:types`, commit `src/api/schema.d.ts`, and update `.api-version`.

---

## Architecture & Layout

```text
app/            Next.js App Router routes (server data loading + views)
src/
  api/          API client, session refresh, queries, and generated OpenAPI schema
  components/   Shared UI (CarCard, FlashSale, BookingPanel, PromoPrice, Specs, calendars)
  i18n/         English (messages.en.ts) and Indonesian (messages.id.ts) dictionaries
  lib/          Pricing, promotion, date, money, photo, and TTL cache helpers
  styles/       tokens.css, base.css, and modular area CSS under components/
  views/        Page views and Vitest specs
```

- **Styling:** Plain CSS following [`DESIGN.md`](DESIGN.md) (Corporate Functional, light & dark themes, no Tailwind).
- **Performance:** Catalog summary and storefront banners use short in-memory server TTL caches (`src/lib/ttlCache.ts`) to keep paging and sorting fast.
- **Sessions:** Access tokens stay in memory; single-use refresh tokens are stored in `localStorage` so reloads preserve customer sessions. Deploy with a strict `Content-Security-Policy` and no third-party scripts.

---

## Release & Known Limits

- **Docker release:** Pushing a `vX.Y.Z` tag runs `.github/workflows/release.yml`, verifying CI and container startup before publishing `ghcr.io/<owner>/rentcar-web:vX.Y.Z`.
- **Tests:** Component and page tests run against a stubbed fetch; full end-to-end flows require a running `go-rent` API.
- **Car photos:** Cars without uploaded photos fall back to a neutral placeholder of the same dimensions to keep grid alignment consistent.
