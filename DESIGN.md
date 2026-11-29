# Design

The customer storefront and, later, the back office share one style so they read as one product. This file lives in the web repository; the API repository has no UI.

- **Style:** Corporate Functional (family Clean and functional), chosen by the owner on 2026-11-29 after a look at how Traveloka, Tiket.com and Turo lay out car booking. Roots: Material Design and enterprise product systems [MAT]. The first build of this style on 2026-11-29 used two hues, a blue band and orange blocks, 24 accent-colored elements on the catalog, system fonts and single-layer shadows; it was rebuilt the same day against the updated ui-ux-rules (C-08 to C-11, T-05 to T-09, D-01, G-02, I-07).
- **Subject:** a car-rental partner's storefront. A customer picks dates, compares the cars that are free, books one, pays through Midtrans and manages the booking. Each partner runs its own deployment, so the brand name and the API address are configuration, not design.
- **Language:** English interface text. Money is shown in rupiah with Indonesian grouping (`Rp 350.000`), dates as `20 Dec 2026`, times in WIB because the business runs on WIB.
- **Theme:** light and dark from the same tokens. The light theme is a pale blue-white page with white cards and a bright blue accent (the owner first asked for a pure white page; cards on white left no second zone, so C-08 was not met, and the owner chose a `bg` tinted `#F2F6FC` with white cards on 2026-11-29); the dark theme overrides the color tokens under `:root[data-theme='dark']`. A script in the document head sets `data-theme` before first paint from the saved choice or `prefers-color-scheme`, and the header button switches and saves it (C-06). The button is a sun or moon icon with the accessible name and tooltip "Switch to dark theme" or "Switch to light theme" and a 44px target, because the sun and moon are the conventional theme icon and a word there made the narrow header wrap [M-04, CONV]. Both themes are checked against C-03 below.
- **Rule precedence:** the STD rules of the ui-ux-rules skill (contrast, target size, focus, reflow) win over any value here. Every value in code comes from this file (S-03); a new value is added here first, with its reason.

## What the research showed

Patterns that Traveloka, Tiket.com and Turo share, and that this design follows (observed on 2026-11-29; conventions, not tested laws [CONV]):

1. A search card comes first and holds only what decides availability: dates (one partner has one location, so no location field).
2. Results are rows with a large photo, a short spec line with icons, and the price as "per day" with one action. Tiket.com's one horizontal row per car is the easiest to compare.
3. Filters sit beside the results on a wide screen and collapse on a phone.
4. The price a customer pays for the whole rental is the number that matters, so it is shown beside the daily rate once dates are chosen.

What this design does not copy: their several brand colors, promo blocks and illustrations. One accent and real data carry the page (C-09, C-11, W-04).

## Tokens

### Type (T-01, T-05 to T-09)

- **Sans: Barlow**, weights 400 and 600, self-hosted from the `@fontsource/barlow` package (latin subset, `font-display: swap`). Reason (C-11, T-09): Barlow is a low-contrast, slightly rounded grotesque drawn from California road and street signage, which fits a product about driving and reads as sturdy and friendly rather than as the default stack. Fallback if the file does not load: `system-ui, "Segoe UI", Roboto, Arial, sans-serif`; the fallback was looked at with the font blocked.
- **Mono: the system mono stack** (`ui-monospace, "Cascadia Code", Menlo, Consolas, monospace`), used only for booking codes. Reason: a code is short and a second web font for one string costs more than it gives (R-03).
- **Scale, one ratio of 1.25 from 16px:** **14** (badge and tag text only, T-05), **16** body, helper and table text, **20** card titles and prices, **25** section headings, **31** page headings. Five sizes, no others.
- **Weights:** 400 and 600 (T-07). Line height 1.5 for text, 1.2 for headings (T-06). No all-caps, text is flush left and never justified (T-10). Text blocks are capped at 65ch on the paragraph (T-08).

### Spacing (V-03, V-08)

4, 8, 16, 24, 32, 48, 64 px. Gaps inside a group use 4 to 16, between groups 24 or more (V-04).

### Shape and elevation (the style overrides P-02 and P-03)

- **Radius:** 4px controls and tags, 8px cards, the search card and dialogs. Nested radius (D-02) is waived: the only shapes near a container corner are photos, which the card clips with `overflow: hidden`, and the 4px controls sit 16px or more from any corner.
- **Border:** 1px `--line` on inputs and chips (they identify a control, 3:1); 1px `--rule` (decorative) on cards, rows and the header.
- **Elevation, two levels, each two layers tinted with the ink color (D-01):** `shadow-1` resting (a card or row that can be opened, the search card) `0 1px 2px rgb(27 42 65 / 0.08), 0 2px 8px rgb(27 42 65 / 0.06)`; `shadow-2` raised (a card under the pointer, the sticky booking summary, a dialog) `0 1px 2px rgb(27 42 65 / 0.10), 0 8px 24px rgb(27 42 65 / 0.12)`. Light comes from above: x is 0 and y is positive. There is no third level; the dialog uses `shadow-2` and its scrim.
- **Motion:** a shadow or background change of at most 150 ms on state changes; none under `prefers-reduced-motion`. The only loop is the spinner inside a busy button, replaced by a static ring under reduced motion (I-06, A-06).

### Layout

Content width at most 1200px, page margins 16 (phone), 24 (tablet), 32 (desktop). Catalog: filters in a 280px column beside the results from 960px up; below that the filters collapse behind one button. Car page: gallery and facts on the left, the booking summary on the right, sticky from 1024px. Controls are at least 44x44px (A-02).

### Color (C-01 to C-11, P-01)

Blue-tinted neutrals, one accent, status colors. About 60% of a screen is `bg`, about 30% is `surface` (cards, rows, the search card, the filter panel), about 10% or less is the accent, and the accent is only the primary action (C-08, C-09). The neutrals are tinted toward the accent's blue (C-10). Measured contrast is the WCAG ratio of the color on `bg` / on `surface` (`scripts/contrast.js`).

| Role | Value | Used for | On bg / on surface |
|---|---|---|---|
| `bg` | `#F2F6FC` | page (about 60% of a screen) | - |
| `wash` | `#F2F6FC` | same value as `bg`; empty photo boxes, so a missing photo reads as a box on a white card | - |
| `surface` | `#FFFFFF` | cards, rows, inputs, dialogs | - |
| `text` | `#1B2A41` | body, headings, prices, links, the focus ring | 13.32 / 14.44 |
| `muted` | `#46536A` | secondary text | 7.16 / 7.76 |
| `line` | `#7388A3` | input and chip borders | 3.35 / 3.63 |
| `rule` | `#DCE4EF` | card edges, row dividers (decorative) | - |
| `cta` | `#0868CC` | the one primary button per screen | - |
| `on-cta` | `#FFFFFF` | text on the primary button | 5.44 on cta |
| `cta-border` | `#064F9E` | edge of the primary button | 7.39 / 8.02 |
| `ink` | `#12213F` | the promotion banner and the footer | - |
| `on-ink` | `#F2F6FC` | text on `ink` | 14.72 on ink |
| `success` | `#05603A` | confirmed, paid, completed | - |
| `warning` | `#7A4204` | waiting for payment | - |
| `danger` | `#9B2316` | errors, destructive confirmation | - |

Dark theme values (measured with the same script): `bg` `#0D1424`, `wash` `#0D1424`, `surface` `#141D31`, `text` `#E6ECF7` (15.50 / 14.17), `muted` `#A8B5CB` (8.87 / 8.11), `line` `#7B8CA8` (5.39 / 4.93), `rule` `#27344D`, `cta` `#4BA3F5` with `on-cta` `#0A1020` (7.09), `cta-border` `#9CCBFA` (10.80 on bg), `ink` `#070C18`, `on-ink` `#E6ECF7` (16.47), `success` `#4ADE9A` (9.77), `warning` `#F2B056` (8.90), `danger` `#FF8F80` (7.60); shadows use `rgb(3 7 18)` at 30 to 50%.

Status badges are a 12% tint of their hue over `surface` with the full hue as text: success 6.33, warning 6.63, danger 6.47, neutral (`muted`) 6.45 (G-02). The accent's reason and derivation (C-11): the owner asked for white and bright blue. The starting point is the blue of Indonesian road information signs, a color this product's customers already read as "where to go next", at about hue 208. It was then moved off the library default (Tailwind blue-600 `#2563EB`, hue 221) by about 10 degrees of hue to `#0868CC` (hue 211) and checked for 5.44:1 under white button text. The product has exactly one such action per screen. The dark theme uses the same hue lightened to `#4BA3F5` with dark text. Links are `text` with an underline, and the current nav item is marked by weight and an underline, so the accent stays rare.

## Signature (M-06)

**One search card is both the question and the summary.** The catalog opens on a single search card (pickup and return date, one blue "Search cars"). After a search the headline reads the answer back (`20 Dec → 23 Dec`), a line under it states what was found (`5 cars from Rp 300.000 / day`, counted from the API), every row prices the whole rental next to the daily rate, and type chips with counts sit above the results. Reason: availability depends on the dates, so the dates are the one decision on that screen (U-01, U-03) [MAT]. Not logged for Corporate Functional before (M-09).

## Three details from the subject (M-07)

1. **The price is shown as the sum it is**: `3 days × Rp 350.000 + driver Rp 150.000 × 3 = Rp 1.500.000`. A rental price is days times a daily rate, and the API's half-open dates mean the return day is not charged; the interface says so.
2. **The hold has a clock**: an unpaid booking is held for a limited time, so the booking page says `Held for you until 14:32 WIB` and counts down. That is the booking's real deadline, not a marketing countdown (W-05).
3. **The booking code is a reference slip**: `RC-20261128-ABMLHR` in the mono family with the pickup and return dates beside it, the way a rental voucher is read out at a counter.

## Decisions with reasons (Z-01)

- One accent, used for the primary action only; selected chips, step numbers and the active nav item are neutral (dark `text` fill or underline) [C-09, CONV].
- The search "band" is no longer a colored block: the page tint and white cards carry the structure, and the promotion banner and footer are the only `ink` blocks [C-08, CONV].
- Spec icons (seats, transmission, fuel, type) are inline SVG in `currentColor`, each beside its text label and hidden from screen readers [M-04, A-04].
- A car without a photo shows a plain box with the words "No photo yet", never a stock illustration [M-05, W-04]. Photos keep a 4:3 ratio [R-02].
- Each result row has one visible action, "View car", styled as the secondary button; the only filled button on the catalog is "Search cars" [V-01, B-03, B-07].
- Status labels carry a tint, one icon and a state word (`Waiting for payment`, `Confirmed`, `Cancelled`) [G-01 to G-04, WCAG 1.4.1].
- A busy button keeps its width: the label stays in place (hidden), a spinner is centred, the button is disabled and `aria-busy` is set; one click sends one request [B-04, I-02].
- Focus is a 2px outline in the text color with a 2px offset on every focusable element; the text color is used because it passes 3:1 in both themes and stays distinct from the blue fill (B-05, WCAG 1.4.11).
- A disabled control is described by the text next to it (`aria-describedby`): the pager's "Previous page" points at "Page 1 of 3" [B-06].
- Lists and details load with a skeleton of the real layout; the status text stays in a live region for screen readers [I-07, A-05]. The skeleton is static, so there is no looping shimmer.
- Native `<dialog>` for confirmation so focus handling and Escape come from the platform [A-01, STD]. The dialog states the refund consequence before the confirm button [I-04, I-11].
- Native date inputs: the platform picker is keyboard accessible and localised; the API takes plain `YYYY-MM-DD` [A-05, CONV].
- Filters collapse behind a button on narrow screens with CSS only, so the server-rendered page and the first client render are identical [A-07, R-01].
- The catalog and car pages are server-rendered so search engines and link previews get real HTML; account screens are client-only [CONV, owner decision 2026-11-29].
- After a route change, focus moves to the page's `h1` and the title updates [A-01, STD].
- Native radio buttons keep the browser's round shape (the audit reports `50%`) [A-01, CONV].
- Access tokens live in memory and the single-use refresh token in `localStorage`: the API issues bearer tokens, not cookies. Mitigation: a strict `Content-Security-Policy` and no third-party scripts [CONV].
- The search asks "Rental" (self-drive or with a driver) first, because it changes the price; with a driver, every card shows the daily rate plus the car's own driver fee and says "Driver included", and the choice travels to the car page in the address (`rental=with_driver`) [U-05, PRA, CONV: seen on tiket.com car rental, 2026-11-29]. Cost: the API's `price_max` filter and price sort work on the daily rate alone, so with a driver the order and the cap can differ from the shown price. For the same reason the "N cars from Rp X" line is dropped with a driver, and the highlight tile shows the lowest-rate car's price with its driver fee, not a claimed lowest price.
- A three-step strip (Choose a car, Pay, Done) joined by a line sits on the car page (step 1), a held booking (step 2) and a confirmed one (all done); a cancelled or expired booking shows none. Marks are neutral (`ink` for the current step) and the done mark uses the success tint with a tick, so the accent stays on the one primary action [I-15, C-09, THEORY].
- The header has two groups: the destinations (Cars, My bookings, Help) sit next to the brand, and the tools and the account (language, theme, then Account or Sign in and Create account) sit at the far right, with a wider gap between the groups than inside them. The account being last is the convention on tiketux.com and tiket.com; it was in the middle before only because items were added one by one [V-04, N-03]. Account carries a person icon beside its word; below 480px the word is visually hidden (the name stays for screen readers), the link stays 52px wide, and the current page is marked with a 2px underline because an icon alone has no text to underline [M-04, A-02, N-02].
- The header sticks to the top from 1024px up (77px: the 44px control height, 16px padding above and below, and the 1px border), with the same solid `surface` and border and no transparency, because the page has no hero image to float over. The page sets `scroll-padding-top` to the same 77px so a focused element or an anchor is not hidden under it (WCAG 2.4.11). `z-index: 10` is the only stacking value in the CSS; the modal dialog is in the top layer and is not affected. On a phone the header scrolls away: it takes two rows there and would compete with the fixed total bar on the car page [N-12, I-17].
- Below 768px the destinations move into a bottom tab bar and the header shrinks to the brand, the language code and the theme icon, so it stays on one row however many destinations there are. The bar has Cars, My bookings, Help and Account for a customer, and Cars, Help and Sign in for a visitor (Create account is one link away on the sign-in page); each tab is an icon with a word at 14px, at least 44px high and a third or a quarter of the width, the current tab is heavier and has a 2px line above it, and the bar uses the safe-area inset. It shows only on the four root pages (catalog, bookings, account, help) and is left out of the car page, a booking, and the sign-in, register and password pages, which have their own back link and, on the car page, the fixed total bar. The footer gets bottom padding where the bar shows so the last line is never under it [N-13, N-10, I-17, A-02]. The bar is hidden from 768px up, where the header carries the same links, so a screen reader meets each destination once. The earlier narrow-screen rules (hiding Help and the language switch below 480px, the icon-only Account link) are removed, because the header no longer holds those links on a phone. If the destinations grow past 5, the last tab becomes "More" and opens a drawer.
- Sign out is a secondary button at the end of the account page, not in the header: the header row holds destinations only, and a command that ends the session sits next to "Account" where a stray tap would hit it [N-08, N-05, V-07, PRA].
- The booking panel ends in a bar with the total and the one primary button; below 1024px the bar sticks to the bottom of the screen while the panel is in view, and the full breakdown stays in the panel above it [I-17, I-11, PRA, CONV].
- Not done, on purpose: the booking pages keep the full header, because the shared layout holds "My bookings" and "Sign out", which a customer waiting to pay may need (I-16 is met by the strip and no promotion near the pay button, not by a stripped header). No "fees not included" block (W-08), because the API has no fuel, deposit or meal amounts and the design never invents them (W-04).

## Catalog content (M-08, W-04)

Everything on the catalog is either data from the API or a statement about how this system works. There are no promotions, ratings, "best seller" labels or free-cancellation badges, because the API has none.

- **Type chips** with a count per type (one API call per type with `per_page=1`, counted from `meta.total`, made on the server) filter in one click and keep the chosen dates. Types with no car are hidden unless selected [CONV].
- **"From" price and car count** come from the cheapest car in the same results. The highlight tile shows only the lowest daily rate, because "newest car" changes nothing the customer does next [U-04].
- **Before you book** shows the product instead of adjectives [M-10]: the real price sum for the cheapest car and the chosen dates (labelled "Example" with 3 days when no dates are chosen; the return day is not charged), beside the three real booking statuses with their own labels (Waiting for payment, Confirmed, Cancelled). The hold length is a partner setting, so no number is printed, and a refund is described only as depending on the days left before pickup.

## Promotion banner (M-08, W-04)

The only promotional content is a banner the partner writes: the superadmin sets a headline, an optional text and an optional button in settings (`storefront.banner_*`), the API serves it at `GET /storefront`, and the catalog shows it above the search card. With no headline there is no banner. It is an `ink` block with `on-ink` text (11.29:1) and an outlined button, so it adds no accent. The link accepts a path on the site or an `https` address only. The design never invents the promotion text.

## Language (English and Indonesian)

The storefront speaks English and Indonesian. English is the default, by the owner's choice on 2026-11-29; this replaces the earlier rule that all client-visible text is English.

- **Catalogs:** `src/i18n/messages.en.ts` holds every key and `messages.id.ts` is typed `Record<MessageKey, Message>`, so a missing Indonesian key fails the type check. A test also checks that both catalogs have the same keys and the same `{placeholders}`, and that no message is empty. A message is a string or `{ one, other }` for plurals; `**bold**` and `[label](url)` inside a message are rendered by `Rich`.
- **Choice:** a `locale` cookie (one year). The root layout reads it on the server, sets `<html lang>` and the metadata language, and passes it to `I18nProvider`; the first paint is therefore already in the right language. The switch is a button: "ID" or "EN" in the header from 480px up, and the full name ("Bahasa Indonesia", "English") in the footer at every width, because a phone header has no room for it [N-01, A-02]. The cookie, not the address, carries the choice, so search engines and link previews see English; separate addresses per language are the later step if search traffic in Indonesian matters.
- **Dates and numbers:** month names follow the language ("Agu", "Mei", "Okt", "Des"); money stays `id-ID` rupiah in both, and times stay in WIB.
- **Wording:** the Indonesian follows the words customers already see on tiketux.com and tiket.com ("Masuk", "Daftar", "Pesanan saya", "Bantuan") and the trade terms "lepas kunci" (self-drive) and "dengan sopir" (with a driver) [W-01, N-03].
- **Not translated, on purpose:** the partner's promotion banner and car descriptions (the partner writes them), booking history notes written by the API, and an API error whose code the storefront has no text for (the server's English message is shown). Titles of private pages (account, bookings, sign-in) are set in the language after the page loads; the public pages (catalog, help) have the right title in the first response.

## Help page (M-08, W-04)

`/help` holds 12 questions in four groups, each a native `<details>` so it works without script. It is sample content for a demonstration and says so in its first paragraph, but every statement was checked before it was written (researched on 2026-11-29):

- **What the service does** comes from its API description and code (`go-rent`): the 15-minute hold, payment through Midtrans Snap, a payment after the hold re-confirms the booking only when the car is still free, cancelling until the rental starts with 100% back at 3 or more days before pickup (WIB) and 50% otherwise, refunds recorded and paid back by the team, the late fee of 1.5 times the daily price (plus the driver's fee) paid on the spot, the driver chosen automatically and shown after payment, and no deposit field anywhere.
- **General facts about renting in Indonesia** come from public pages, listed on the page itself: documents to bring (Carmudi, TRAC), examples of deposits (Grab Rp 500.000; tiket.com up to Rp 1.000.000 or the provider's rule), the fuel level at return and what regular prices leave out (tiket.com terms). They are worded as "often" or "usually", never as a rule of this service. The tiket.com FAQ page itself refused automated reading (HTTP 403), so only its car rental page, read in a browser, is cited.
- Not written because nothing was found to check it against: distance limits, insurance, and payment methods by name.

The header has a "Help" link; below 480px it is hidden so the header stays on one row, and the footer link (44px target) is the way in on a phone [A-02, N-01].

## Never

Gradients, decorative shapes, a third shadow level, pure black shadows, a second accent hue, a colored band behind the search, solid filled status pills, centered body text, justified text, stock illustrations, invented numbers, ratings, urgency, "free cancellation" badges or discounts the API does not provide, emoji as decoration.
