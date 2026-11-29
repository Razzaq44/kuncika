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

Content width at most 1200px, page margins 16 (phone), 24 (tablet), 32 (desktop). Catalog: filters in a 320px column beside the results from 960px up; below that one outline button opens a bottom sheet. Car page: gallery and facts on the left, the booking summary on the right, sticky from 1024px. Controls are at least 44x44px (A-02).

### Color (C-01 to C-23, P-01)

Blue-tinted neutrals, one accent, status colors. About 60% of a screen is `bg`, about 30% is `surface` (cards, rows, the search card, the filter panel), about 10% or less is the accent, and the accent is only the primary action (C-08, C-09). The neutrals are tinted toward the accent's blue (C-10). Measured contrast is the WCAG ratio of the color on `bg` / on `surface` (`scripts/contrast.js`).

| Role | Value | Used for | On bg / on surface |
|---|---|---|---|
| `bg` | `#EEF6FD` | page (about 60% of a screen) | - |
| `wash` | `#EEF6FD` | same value as `bg`; empty photo boxes, so a missing photo reads as a box on a white card | - |
| `surface` | `#FFFFFF` | cards, rows, inputs, dialogs | - |
| `text` | `#162631` | body, headings, prices, links, the focus ring | 14.19 / 15.49 |
| `muted` | `#425460` | secondary text | 7.21 / 7.87 |
| `line` | `#808D96` | input and chip borders | 3.12 / 3.40 |
| `rule` | `#DCE6EE` | card edges, row dividers (decorative) | - |
| `cta` | `#0275AC` | the one primary button per screen | - |
| `on-cta` | `#FFFFFF` | text on the primary button | 5.07 on cta |
| `cta-border` | `#025884` | edge of the primary button | 7.04 / 7.69 |
| `ink` | `#00243A` | the promotion banner and the footer | - |
| `on-ink` | `#EEF6FD` | text on `ink` | 14.65 on ink |
| `success` | `#016035` | confirmed, paid, completed | - |
| `warning` | `#6C4701` | waiting for payment | - |
| `danger` | `#892A24` | errors, destructive confirmation | - |

Dark theme values (measured with the same script): `bg` `#0B1014`, `wash` `#0B1014`, `surface` `#13191D`, `text` `#E5ECF1` (16.02 / 14.86), `muted` `#ACB9C3` (9.54 / 8.85), `line` `#5C6871` (3.34 / 3.10), `rule` `#223039`, `cta` `#00A6F2` with `on-cta` `#090E12` (7.14), `cta-border` `#81C8F9` (10.53 on bg), `ink` `#02080E`, `on-ink` `#E5ECF1` (16.86), `success` `#72D699` (9.96), `warning` `#E7B369` (9.33), `danger` `#FFA194` (9.10); shadows use `rgb(3 7 18)` at 30 to 50%.

Status badges are a 12% tint of their hue over `surface` with the full hue as text: success 6.37, warning 6.83, danger 7.06, neutral (`muted`) 6.52 in the light theme, and 7.79, 7.46, 7.32 and 7.07 in the dark theme (G-02). The accent's reason and derivation (C-11, C-16, C-22): the owner asked for white and bright blue for a product about driving. The subject's own color is the blue of Indonesian road information signs, a color customers already read as "where to go next". The start is the "Transport, rental, navigation" row of `ui-ux-rules` `references/color.md` (oklch hue 250, accent chroma 0.17, accent `#0271C2`), and the hue was shifted by 10 degrees to 240 (C-22), which puts it 23 degrees from Tailwind blue-600 (oklch hue 263) and 20 from Bootstrap blue (260); the accent is `#0275AC` at chroma 0.16 after clamping to the display gamut, and white text on it reaches 5.07:1. A correction: the previous accent `#0868CC` was recorded as moved about 10 degrees off the library default, but that was measured in HSL; in oklch its hue was 256, only 7 degrees from Tailwind blue-600, so it was closer to a default than the record said. The neutrals carry the same hue at chroma 0.012 to 0.03 (C-10, C-19). The dark theme uses the same hue with the accent lightened to `#00A6F2` and dark text on it. The semantic colors are the fixed set of `color.md` section 4. The product has exactly one accent action per screen (C-09). Links are `text` with an underline, and the current nav item is marked by weight and an underline, so the accent stays rare.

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
- The car count sits in the same row as the type chips, pushed to the right, instead of on a line of its own: it is a status about the list, not a heading, and the extra line only added blank space. With more than one page it reads "13–24 of 37 cars", so a visitor knows where they are in the list [V-04, I-12, N-02].
- Pagination (owner preference, 2026-11-29, temporary [P-05, N-14]): the page-size choice (12, 24, 48, 96; default 12, kept in the address as `per_page`) sits above the list in the results header beside the count ("1–12 of 37 cars"), so a visitor can choose from the start; below the list, aligned right, are clickable page numbers. Previous is hidden on the first page and Next on the last, and their empty slots keep the numbers in place. With many pages the numbers are windowed to seven slots (first, last, current and neighbours, with gaps), so 1,000 pages still show seven numbers. On a phone the numbers give way to Previous, "Page 2 of 4" and Next. The page is in the address (`?page=2`), the view moves to the top of the results after a page change, and a filter or page change no longer jumps the window to the top of the document. The earlier Previous/Next-only pager sat at the left only because a flex row starts there; that was not a decision.
- Hover on navigation links, chips, plain-text buttons and cards is a background tint, a border change or a shadow lift, never an underline (owner preference, temporary [P-04]); a link inside a sentence stays underlined at rest, and the current nav item keeps its underline.
- A select draws its own chevron (a bordered pseudo-element in `currentColor`, 20px from the edge) over `appearance: none`, because the native arrow sat against the border [F-11].
- The catalog filters are one row of four fields with "Apply filters" and "Clear filters" at the end, stacked on a phone, instead of a tall 280px column that left the list narrow and the page full of empty space [F-01 exception, F-06].
- A car without a photo has no image column at all (a compact row) instead of an empty box with "No photo yet" on every row; the detail page keeps its one note. Cars with photos show the photo on the card and a gallery of several views on the detail page [M-11, M-12].
- Two buttons side by side never look alike: where an action and its undo sit together, the main one is the outline `btn` and the quiet one is plain text (`btn-plain`: no border, underlined), as with "Apply filters" and "Clear filters". The catalog keeps one filled button, "Search cars", so "Apply filters" stays an outline [B-03, V-02, V-01]. The two had the same look before, which was a miss.
- Sign out is a secondary button at the end of the account page, not in the header: the header row holds destinations only, and a command that ends the session sits next to "Account" where a stray tap would hit it [N-08, N-05, V-07, PRA].
- The booking panel ends in a bar with the total and the one primary button; below 1024px the bar sticks to the bottom of the screen while the panel is in view, and the full breakdown stays in the panel above it [I-17, I-11, PRA, CONV].
- Not done, on purpose: the booking pages keep the full header, because the shared layout holds "My bookings" and "Sign out", which a customer waiting to pay may need (I-16 is met by the strip and no promotion near the pay button, not by a stripped header). No "fees not included" block (W-08), because the API has no fuel, deposit or meal amounts and the design never invents them (W-04).

## Catalog content (M-08, W-04)

Everything on the catalog is either data from the API or a statement about how this system works. Promotions appear only when the API returns one (see Promotions below). There are no ratings, "best seller" labels or free-cancellation badges, because the API has none.

- **Type chips** with a count per type (one API call per type with `per_page=1`, counted from `meta.total`, made on the server) filter in one click and keep the chosen dates. Types with no car are hidden unless selected [CONV].
- **"From" price and car count** come from the cheapest car in the same results. The highlight tile shows only the lowest daily rate, because "newest car" changes nothing the customer does next [U-04].
- **Before you book** shows the product instead of adjectives [M-10]: the real price sum for the cheapest car and the chosen dates (labelled "Example" with 3 days when no dates are chosen; the return day is not charged), beside the three real booking statuses with their own labels (Waiting for payment, Confirmed, Cancelled). The hold length is a partner setting, so no number is printed, and a refund is described only as depending on the days left before pickup.

## Promotions (W-04, W-05, I-11, F-10)

Discounts come from the API only and the storefront never invents one. A running automatic promotion arrives on the car (`promotion`); a voucher is typed by the customer. The rules the interface follows:

- **One promotion per booking, the largest discount wins.** The booking panel asks the API for a quote (`GET /cars/{slug}/quote`) whenever the dates, the rental type or the code change, so the discount line and the total are the server's numbers; the client estimate (same rounding) is only used while there is no quote. When the code is not the better offer, the panel says so in words ("Code X was not used: <name> already gives a bigger discount") instead of silently ignoring it.
- **The voucher field is optional and quiet.** A labelled field with an "Apply code" button under the rental type, never a prompt or a pop-up before the customer has chosen dates (I-18). Enter applies the code and does not book. A bad code shows the server's reason under the field and the price falls back to the full price (F-10).
- **The price shows the discount as its own line before the total** (`Discount: <name>  −Rp 105.000`, with a minus sign and a success-coloured text, not colour alone, G-07), on the car page, in the booking panel and on the booking page. The pay button and the booking list show the amount to pay.
- **Cards show what the promotion is worth.** A percentage discount shows the regular daily price struck out (with the words "Regular price" for screen readers) next to the discounted one; a fixed discount, which is taken off the whole rental, shows only the tag. The tag is a tinted success badge with the value (`−15%`, `−Rp 50.000`), the name and, when there is one, `Until <date, time> WIB` and the minimum number of days. With dates chosen, the total on the card already includes the discount.
- **No countdown clock.** A flash sale shows its real end as a date and time, not a ticking timer, so it cannot reset on reload or pressure the customer (W-05). The "regular price" is the car's own daily rate, which the API does not inflate.
- **Every price shown as "lowest" or "from", the price order and the price filters use the daily price after a percentage promotion that applies** (the API computes the order and the filters; the tile and the "from" line apply the same rule). A promotion with a minimum number of days counts only once the dates are long enough, and a fixed or voucher discount, which comes off the whole rental, never changes a daily price. The tile and the cards show the regular price struck out only when the percentage applies.
- **Commission** is taken by the API on the discounted amount; nothing in the storefront depends on it.

## Promotion banner (M-08, W-04)

The only promotional content is a banner the partner writes: the superadmin sets a headline, an optional text and an optional button in settings (`storefront.banner_*`), the API serves it at `GET /storefront`, and the catalog shows it above the search card. With no headline there is no banner. It is an `ink` block with `on-ink` text (11.29:1) and an outlined button, so it adds no accent. The link accepts a path on the site or an `https` address only. The design never invents the promotion text. Decision (owner, 2026-11-29): the banner stays at the very top of the page, above the search, because a promotion is the first thing a visitor should see [P-06]; it costs about 130px of the first screen on desktop, accepted.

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

- Page sizes are multiples of the card grid's column counts (the grid has 1, 2 or 3 columns by width), so every page but the last fills its rows; the owner asked for this on 2026-11-29 and 12, 24, 48, 96 replaced 10, 25, 50, 100 [P-05].
- Filters are a vertical panel to the left of the results from 960px (not sticky), a collapsible panel above them on smaller screens: transmission, seats, a min and a max price side by side, and the order. The type chips, the count and the page size sit in one row above both, spanning the full width, so the filter panel starts level with the first card. The card grid has 2 columns from 600px. Transmission and order apply on choosing; the numbers apply with Apply filters or Enter. The native number spinners are hidden because they add noise and no value on a price.
- Underline effects are gone (owner, 2026-11-29): "Apply filters" is the filled primary of the filter panel (B-03: one per section; the search card has its own) and "Clear filters" is a plain text button with a tint on hover, not outlined or underlined, and the current navigation item is marked by weight and a tint instead of an underline. Links inside running text and the footer keep their underline at rest (WCAG 1.4.1) [P-04, B-03]. On a phone the closed filter panel is only its toggle button, without a card around it, and the count and page size share one row below the chips.
- Form and panel actions sit at the right end of the row with the primary last (rightmost) and the plain secondary before it, for example "Clear filters" then "Apply filters" (owner choice, applying the dialog convention in B-08; P-07).
- The type chips, the count and the page size share one row from 720px: the chips scroll sideways inside their own area (the next chip peeks, L-06) and the count with the page size stay pinned at the right, so the row never wraps; below 720px the count and page size move to a row of their own. The page-size label is the short "Per page" (owner asked for the control to stay level with the chips, 2026-11-29).
- M-11, grid case (owner, 2026-11-29): in the card grid a car without a photo keeps the photo block at the same 16:10 ratio, with a neutral fill, an image icon and "No photo yet", so every card has the same height and the rows stay level. The detail page keeps its single honest note.
- CSS structure: `tokens.css` and `base.css` are global; the component rules live in one file per area under `src/styles/components/` (shell, buttons, forms, feedback, catalog, filter, catalog-info, car-card, pager, detail, promo, faq), pulled in by `components.css` with `@import` in a fixed order so the cascade is the same as the old single file. Class names did not change, so tests and the audit still apply. A new rule goes into the file of its area, and a selector is never declared twice in one file except for a deliberate override placed right after the rule it overrides.
- Decision (owner, 2026-11-29): the storefront stays on plain CSS with custom properties and does not use Tailwind or shadcn. Reasons: the tokens in `tokens.css` are already the single source for every value, the audit measures computed styles so it does not care how they are written, and a migration would risk the measured contrast and layout. Maintainability is handled by the per-area files in `src/styles/components/`. Revisit if the team grows and knows Tailwind, or if the component count outgrows one file per area; Radix primitives, styled with these tokens, are the route for hard widgets such as a filter sheet.
- Active filters (owner, 2026-11-29): the panel filters that are set (transmission, seats, price range) appear as removable chips in their own row above the panel and the cards, so the panel and the first card stay level; removing a chip removes only that filter. The order is not a filter and has no chip. Each chip's accessible name is "Remove filter: <value>" [P-08, I-20].
- Filter sheet on a phone (below 960px): the toggle opens a modal bottom sheet built on the native `dialog` element (focus is kept inside, Esc closes, the page behind is dimmed, the footer adds the safe-area inset). Choices are a draft and nothing changes behind the sheet until the primary button is pressed; that button names the figure it commits, "Show 13 cars", and the count follows the draft after a 300 ms pause with one API call of `per_page=1`. When no car matches the button is disabled and says so [I-20, B-06, R-04, I-14].
- The category counts come from one call to `GET /cars/category-counts`, so the catalog summary needs two API calls (the cheapest car and the counts) instead of up to eight; both are cached for 30 seconds on the server.
- The date inputs keep the native calendar icon. Measured on 2026-11-29 against the select chevron at 3x zoom: the icon sits about 20 px from the border and the chevron about 22 px, a gap too small to restyle, so no custom icon is drawn.
- Header for a visitor (owner, 2026-11-29): one "Sign in" link at the end of the header, drawn as an accent outline (accent text and a 1px accent border, a light tint on hover and on its own page) so it stands out without becoming a second filled primary [B-03, C-09]. "Create account" is no longer a header link: the sign-in page offers it ("New here? Create an account") and the register page links back to sign in. Contrast of the accent text on the surface was measured by the audit (0 failures in both themes).
- Colour proportions as measured on the catalog (1280px, both themes, 2026-11-29, with the stricter C-08 audit): background about 64%, surface about 26%, third zone 10.1% of which the accent is 0.2% and the structural `ink` blocks are 9.8% (the promotion banner and the footer). The third zone is 0.1 point over the 10% cap. Accepted, with the reason: the owner wants the promotion banner to be the page's highlight and to be tall (P-06), so it is a structural block on purpose and not the accent; the accent stays at the primary actions only [C-05, C-08, C-09]. A taller banner or a longer footer would push the third zone further over and should be weighed against C-08 first. The help page is sparse (about 84% background) and sits outside the 45 to 75% range for that reason.
