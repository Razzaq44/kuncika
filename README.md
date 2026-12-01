# go-rent-web

The customer storefront of the rent-car product: browse and filter cars, pick dates, book, pay through Midtrans, and manage bookings and the account. It is a Next.js (App Router) app in TypeScript. The API lives in its own repository, [go-rent](https://github.com/Razzaq44/go-rent); this repository has no backend code.

The look is written down in [`DESIGN.md`](DESIGN.md) (Corporate Functional, white and bright blue, light and dark theme) and every value in the CSS comes from it. The rules behind it are the `ui-ux-rules` skill.

## Run it

Requirements: Node 22 and a running API (by default `http://localhost:8080`).

```bash
npm ci
npm run dev        # http://localhost:3000, forwards /api to API_URL
npm test           # Vitest + Testing Library against a stubbed fetch
npm run build      # type-check, then the production build (no API needed)
npm run api:types  # regenerate src/api/schema.d.ts from the API contract
```

## Settings (read when the server runs, so one image serves every partner)

| Variable | Default | What it does |
|---|---|---|
| `API_URL` | `http://localhost:8080` | where the server reaches the API; the browser always calls `/api/...` on the same origin and Next forwards it |
| `SITE_URL` | `http://localhost:3000` | the public address, used in canonical links and the sitemap |
| `BRAND_NAME` | `Kuncika` | the fallback name in the header and the page titles. The name normally comes from the API (`GET /business`, the Business name under General settings in the back office), cached for 30 seconds; this variable and then the product name are used when it is empty |

The destination of the `/api` forward is fixed when the image is built (`--build-arg API_URL=...`, default `http://api:8080`, the service name in the API repository's compose files).

## The API contract

`src/api/schema.d.ts` is generated from the API's `openapi.yaml`, and CI fails when the committed file differs from what the pinned API version produces.

- **Pinned version:** `.api-version` holds the commit or tag of the API repository this app is built against. CI fetches `api/docs/openapi.yaml` at that ref with a read-only token stored in the repository secret `API_REPO_TOKEN` (needed because the API repository is private).
- **Locally:** the script reads `../go-rent/api/docs/openapi.yaml`, so clone the API repository next to this one, or set `OPENAPI_PATH` to the file.
- **When the API changes:** run `npm run api:types`, commit the new `schema.d.ts`, and update `.api-version` to the API tag or commit that includes the change. Forgetting the last step makes CI regenerate the types from the old contract and fail.

## Code layout

- `app/` holds the routes (thin files that load data on the server and render a view); `src/views/` holds the pages, `src/components/` the shared parts, `src/lib/` the helpers, `src/i18n/` the English and Indonesian messages and `src/api/` the client and the generated types.
- **Styles are plain CSS.** `src/styles/tokens.css` and `base.css` are global; the component rules live in one file per area under `src/styles/components/` (shell, buttons, forms, feedback, catalog, filter, catalog-info, car-card, pager, detail, promo, faq), imported in a fixed order by `src/styles/components.css` so the cascade is predictable. A new rule goes into the file of its area. The decision not to use Tailwind or shadcn, and when to revisit it, is in `DESIGN.md`.
- **Catalog filters** live in the URL (`?category=&transmission=&seats_min=&price_min=&price_max=&sort=&per_page=&page=`). Below 960px the filter button opens a modal sheet (the native `dialog` element) whose button shows the live count.
- **API calls are kept few.** A catalog render makes one call for the list and two for the summary (`GET /cars` for the cheapest car and `GET /cars/category-counts` for the chip counts); the summary and the storefront banner are cached in server memory for 30 and 60 seconds (`src/lib/ttlCache.ts`), so paging, sorting or changing the page size costs one call.

## What is server-rendered

The catalog (`/`) and each car (`/cars/<slug>`) are rendered on the server from the API, so the HTML already holds the cars, the title, the description, Open Graph tags, a canonical link and `schema.org/Product` data. An unknown car answers a real 404. `/sitemap.xml` lists every car and `/robots.txt` keeps the account, booking and sign-in pages out of the index. A filtered catalog is `noindex`. Sign-in, bookings and the account are client pages because they need the customer's token.

## Sessions

The access token stays in memory. The single-use refresh token is kept in `localStorage` so a reload keeps the customer signed in; the cost is that a script injected into the page could read it. Serve the app with a strict `Content-Security-Policy` and no third-party scripts. A refresh that fails with 429, a server error or no network keeps the session; only a rejected token ends it.

## Release

A tag `vX.Y.Z` builds the image `ghcr.io/<owner>/rentcar-web:vX.Y.Z` (see `.github/workflows/release.yml`). The release workflow requires a green CI on the commit, never overwrites a published version, and starts the image once to check that it serves the login page. A manual run with publishing off builds and checks the image without pushing it.

## Known limits

- **The release workflow and the image build have not run on GitHub yet.** Docker is not installed on the machine this was written on.
- **There is no end-to-end browser test.** The page and component tests run against a stubbed API.
- **The back office and superadmin screens are not built.** The API already exposes what they need (admin, reports, settings, commission).
- **Promotions** (vouchers and automatic discounts such as flash sales) are shown and priced by the API, but nothing in the storefront or the API can create or edit one yet; they are managed in the database until the back office exists.
- **Car photos** come from the API; a car without one keeps a neutral "No photo yet" block of the same size so the grid rows stay level. The sample photos in the development database are from Wikimedia Commons and show the model, not the listed car.
