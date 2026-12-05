# Design

The customer storefront and, later, the back office share one style so they read as one product. This file lives in the web repository; the API repository has no UI.

- **Style:** Playful, tempered (family Bold and expressive), chosen by the owner on 2026-11-30 because Corporate Functional read as rigid and dashboard-like. Roots: Memphis color energy softened by friendly consumer-app design and large radii; tempered here by keeping measured contrast, 44px targets and a restrained two-hue palette so the product still reads as trustworthy. History: Corporate Functional (family Clean and functional), chosen by the owner on 2026-11-29 after a look at how Traveloka, Tiket.com and Turo lay out car booking. Roots: Material Design and enterprise product systems [MAT]. The first build of this style on 2026-11-29 used two hues, a blue band and orange blocks, 24 accent-colored elements on the catalog, system fonts and single-layer shadows; it was rebuilt the same day against the updated ui-ux-rules (C-08 to C-11, T-05 to T-09, D-01, G-02, I-07).
- **Subject:** a car-rental partner's storefront. A customer picks dates, compares the cars that are free, books one, pays through Midtrans and manages the booking. Each partner runs its own deployment, so the brand name and the API address are configuration, not design.
- **Language:** English interface text. Money is shown in rupiah with Indonesian grouping (`Rp 350.000`), dates as `20 Dec 2026`, times in WIB because the business runs on WIB.
- **Theme:** light and dark from the same tokens. The light theme is a pale blue-white page with white cards, a white header, a blue search band, a navy footer and an orange action color (see Color; the palette is provisional); the dark theme overrides the color tokens under `:root[data-theme='dark']`. A script in the document head sets `data-theme` before first paint from the saved choice or `prefers-color-scheme`, and the header button switches and saves it (C-06). The button is a sun or moon icon with the accessible name and tooltip "Switch to dark theme" or "Switch to light theme" and a 44px target, because the sun and moon are the conventional theme icon and a word there made the narrow header wrap [M-04, CONV]. Both themes are checked against C-03 below.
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

- **Sans: Nunito**, weights 400 and 600, self-hosted from the `@fontsource/nunito` package (latin subset, `font-display: swap`). Reason (C-11, T-09, style Playful): a rounded sans with friendly, open letterforms that reads as cheerful without losing legibility, replacing Barlow (2026-11-30).
- **Mono: the system mono stack** (`ui-monospace, "Cascadia Code", Menlo, Consolas, monospace`), used only for booking codes. Reason: a code is short and a second web font for one string costs more than it gives (R-03).
- **Scale, one ratio of 1.25 from 17px (the style's larger base):** **14** (badge and tag text only, T-05), **17** body, helper and table text, **21** card titles and prices, **27** section headings, **33** page headings. Five sizes, no others.
- **Weights:** 400 and 600 (T-07). Line height 1.5 for text, 1.2 for headings (T-06). No all-caps, text is flush left and never justified (T-10). Text blocks are capped at 65ch on the paragraph (T-08).

### Spacing (V-03, V-08)

4, 8, 16, 24, 32, 48, 64 px. Gaps inside a group use 4 to 16, between groups 24 or more (V-04).

### Shape and elevation (the style overrides P-02 and P-03)

- **Radius (style Playful):** 12px controls, 20px cards, the search card, panels and dialogs, full (999px) only for chips, spec tags and step marks. Nested radius (D-02) is waived as before: photos are clipped by the card, and controls sit 16px or more from a container corner. Every radius is drawn as a squircle (D-04).
- **Border:** 1px `--line` on inputs (they identify a control, 3:1); 2px `--panel-line` on chips, spec tags, the thumbnails and the booking panel; the dashed 3px `--panel-line` is the road motif below. 1px `--rule` stays on rows and the header.
- **Elevation (changed 2026-11-30):** one neutral level, `--shadow` `0 2px 6px rgb(27 39 55 / 0.08), 0 8px 24px rgb(27 39 55 / 0.12)`, only for floating elements: the date calendar, the confirmation dialog, the search card laid over the banner and the sticky pay card. Resting cards, panels, the gallery and the booking cards have no shadow and are told apart by a 2px `panel-line` edge and the tints. The first Playful build gave every card a blue-tinted two-layer shadow; the owner called it AI slop and asked for it to go, and the audit's `shadowedStatic` now returns an empty list on the catalog, car and sign-in pages.
- **Motion:** a shadow or background change of at most 150 ms on state changes; none under `prefers-reduced-motion`. The only loop is the spinner inside a busy button, replaced by a static ring under reduced motion (I-06, A-06).

### Layout

Content width at most 1200px, page margins 16 (phone), 24 (tablet), 32 (desktop). Catalog: filters in a 320px column beside the results from 960px up; below that one outline button opens a bottom sheet. Car page: gallery and facts on the left, the booking summary on the right, sticky from 1024px. Controls are at least 44x44px (A-02).

### Color (C-01 to C-26, P-01), provisional since 2026-11-30

**Status: provisional.** The owner is still looking for a palette and asked to try existing car and travel booking sites as examples, and to drop the 60-30-10 quota. The first try (black and gold, from a Bandung car rental) was replaced the same day by this one, because the owner prefers a blue-and-white look that reads professional, trusted and cheerful.

**Example studied (S-05, C-22): tiketux.com, a shuttle and bus booking site, read 2026-11-30.** Observed: a white page with light gray and light blue sections, a white search card with soft shadow over a pale photo, dark slate headings and text, one royal blue for the buttons that move you on (sign in, "Pilih", "Salin Kode") and for prices, one orange for the search button, a small red discount badge, rounded buttons, the Satoshi typeface. Its blue and its orange are Tailwind defaults (blue-600, oklch hue about 263; orange-400, hue about 56). Principles taken: a white and light-blue ground reads trustworthy, blue is the color of "go on", one warm orange marks the single search action, the search form is a white card over a colored zone, light blue tints group the content. Not taken: its exact colors, logo, photos, layout, gradient headings and emoji. Seen and rejected: a notification prompt on arrival (I-18), and 15 sizes of small gray text (T-05).

**Derivation (C-11, C-22).** Blue: start hue 263, chroma 0.245; shift to hue 252 (11 degrees toward cyan) at chroma 0.19, a visibly calmer blue that is not a library default. Orange: start hue 56; shift to hue 70 (14 degrees toward gold) at chroma 0.16, lightness 0.80. Neutrals are the blue hue 255 at chroma 0.013 to 0.035 (C-10). Scheme: complementary (blue plus a warm orange), with blue for brand and orange for the one action (C-19). Light and dark share the hues.

| Role | Light | Dark | Used for |
|---|---|---|---|
| Background `bg` | `#F0F6FF` | `#091018` | page |
| `surface` | `#FFFFFF` | `#131B26` | cards, rows, inputs, dialogs |
| Text `text` | `#1B2737` (13.9 on bg) | `#E6ECF3` (16.1) | body, headings, prices, links, focus ring |
| `muted` | `#455264` (about 7.3) | `#AFB8C4` (9.5) | secondary text |
| `line` | `#76818F` (3.96 on surface) | `#748192` (4.37) | input and chip borders |
| `rule` | `#DBE2EB` | `#252F3A` | card edges, dividers (decorative) |
| Secondary `panel` / `panel-line` | `#DEEDFE` / `#A9C7EB` | `#122438` / `#224164` | filter panel |
| Accent `brand` / `on-brand` | `#B45309` / `#FFFFFF` (5.02) | `#F0A050` / `#08121F` (9.2) | small marks and states only: the pressed chip, the calendar range, the step marks (C-05) |
| `primary` / `on-primary` | `#0664B3` / `#FFFFFF` (6.03) | `#3A9BFD` / `#08121F` (6.53) | the header "Sign in" button |
| `brand-text` | `#025BA6` (6.89 on surface) | `#8EC2FC` (9.30) | text in the Primary hue, unchanged by the role swap: links, the forgot-password link (prices are plain `text` since 2026-12-02, at the owner's request) |
| `ink` / `on-ink` | `#091F3B` / `#F1F6FC` (15.21) | `#020713` / `#E9EFF7` (17.42) | footer, text-only promotion banner |
| Primary `cta` / `on-cta` | `#025BA6` / `#FFFFFF` (7.3) | `#4A90D9` / `#08121F` (5.7) | the buttons (Search cars, Apply filters, Book) and the search band when there is no banner; at most three elements per screen (C-09). Roles swapped on 2026-12-02: the button is the Primary color, the Accent only decorates |
| `cta-border` | `#02427A` | `#BCD9F5` | not used by buttons any more: the owner asked for a thin shadow instead of an outline on primary buttons |
| `success` / `warning` / `danger` | `#016035` / `#6C4701` / `#892A24` | `#72D699` / `#E7B369` / `#FFA194` | status, always with an icon and a word (C-20); the orange is close to the warning amber |

The header stays white (`surface`) so the page reads open and trustworthy; the only color in it is the blue "Sign in". Status badges are a 12% tint of their hue over `surface` with the full hue as text (G-02).

**Corners (D-04).** `corner-shape: squircle` on every element with a radius, inside `@supports (corner-shape: squircle)` in `base.css`; the 4px and 8px radii stay as the baseline. The audit's `corners` shows 0 non-squircle elements of 76.

**Measured 2026-11-30:** no text below 4.5:1 in either theme; 173 of 184 text items at 7:1 or more in light and 183 in dark; two elements in the action color; no horizontal overflow at 320 px; 333 tests pass.

**Deviation from the old "Never" list (Z-03, S-07):** a colored band behind the search and a second hue were allowed by the owner on 2026-11-30; gradients, a third shadow level and solid status pills stay out.

**Not done yet:** color-vision simulation, a check with a few users (C-16), more real car photos against the palette (C-26), and the same palette for the back office.

### Playful redesign, 2026-11-30 (plan, M-06, M-07)

**Screen jobs and decisions (U-01).** Catalog: choose the dates, then a car; the one decision is the dates. Car page: decide on this car for these dates; the one decision is "book".

**Signature (M-06): the road.** A dashed center line, drawn with a 3 to 4px dashed border (no gradient, C-07), marks a way from one step to the next: under the blue band when there is no banner and between the steps of the booking flow. It is not used on cards or panel titles: the owner found a dashed line between a card's facts and its price read as a ticket perforation, which the product is not (2026-11-30), so those use a plain 2px tinted line. One motif, one meaning: the way from search to pickup; see M-09 for the log.

**Three details from the subject (M-07).** The road center line (structure, above). The "return day is not charged" rule, shown wherever a total is shown (content). The category, seats, gearbox and fuel of the car as four spec tags on the car page (content).

**Layout changes.** The promotion banner is full-bleed and shown at its full size, flush under the header with no margin or radius, and the search card overlaps its bottom edge by 48px, about 15% of the banner's height; the banner's own dots sit above the overlap. The owner first asked for no overlap, then preferred the overlap at 10 to 20% (2026-11-30); a deeper overlap (64px on a short banner) looked like the banner was cut off. Without a banner the search card sits on a blue band with a road line under it. The catalog is three columns of 4:3 cards from 1200px (two from 600px) beside a 320px filter panel; chips are pills; prices are set in the plain text color (they were brand blue until 2026-12-02). The booking steps are round marks joined by the road, the footer has rounded top corners, and the car page shows spec tags as pills, a larger price, 72x56px thumbnails and a booking panel with a 2px edge and a plain tinted line under its title.

### Page content review, 2026-11-30

The owner asked whether every block on the catalog earns its place, since the promotion banner is now the highlight. The page is read in the order a visitor meets it; the aim is one job per screen: pick the dates, then a car.

| Block | Decision | Reason |
|---|---|---|
| Header | keep | wayfinding, language, theme, sign in |
| Promotion banner | keep, full-bleed | the one highlight of the page (P-06); flush under the header and as wide as the screen; text-only when there is no image |
| "Choose your dates" headline and lead | removed (the h1 stays, visually hidden, for screen readers and the page structure) | the card's labels already ask for the dates; two lines of copy before the form delayed the one decision (U-01) |
| "37 cars from Rp 255.000 / day" and the lowest-rate tile | removed | a second highlight competing with the banner; the count is in the results header and the price is on every card (U-03: one fact first) |
| Search card | keep, overlapping the banner's bottom edge by 10 to 20% | the one decision; after a search it reads the answer back as "12 Dec to 15 Dec" with the number of days, and the "both dates or neither" hint appears only before a search |
| Type chips, count, page size | keep | choose a type, see how many; chips wrap on desktop so none is cut off |
| Filter panel | keep | a refinement tool, beside the results from 960px, a bottom sheet below |
| Car cards, pager | keep | the content; three columns from 1200px |
| "Before you book" (price example and statuses) | removed from the catalog | explanation placed after 12 cards is rarely reached; the Help page and the booking panel carry the same facts at the moment they matter (I-19: teach in context) |
| Footer | keep | currency and time zone note, help link, language |

Result: from the top of the page a visitor meets a banner, the dates, the types and the cars, in that order. The measured effect: the page has one element in the action color (the search button) and 320 tests pass (11 tests for the removed blocks were deleted, one test was added to keep them out).

### Car card and right-aligned actions, 2026-11-30

The owner liked the banner and the filter panel and did not like the first Playful card, so only the card was redesigned. The photo is inset in the card with an 8px margin and a 12px radius (outer 20px minus 8px, D-02); the discount tag moved from the text onto the photo corner as a pill on `surface`, so the price block says only the price; the four specs sit in an aligned two-column grid instead of a wrapping line; a plain 2px tinted line separates the facts from the footer row (the dashed road was removed from cards on the owner's feedback, it read as a ticket perforation); the footer has the price at the left and the "View car" button at the right end (P-07), dropping to its own right-aligned row only when the card is too narrow. The end time of the promotion stays under the specs.

P-07, reaffirmed by the owner on 2026-11-30: every form action sits at the right end of its row. A submit button that is a direct child of a form is a block at the right edge (`form > .btn`); the booking bar pushes its last item to the right; the confirmation dialog now lists the plain "keep" button first and the danger or primary button last, at the right.

### Date calendar, 2026-11-30

The native date input opened its calendar only from a tiny icon and looked different on every system, so the pickup and return fields now open one shared range calendar when the input itself is clicked (`DateRangeFields`, built on `react-day-picker`). The native `<input type="date">` stays underneath, so typing, screen readers and the form state are unchanged.

- Click anywhere in either field (or Alt+Down) to open it; the first day click sets the pickup, the second the return, and the calendar closes. A line under the grid names the choice ("12 Dec 2026 to 19 Dec 2026, 7 days") or says what to pick next.
- Days before today (in Jakarta time) are disabled; after a pickup is chosen, days up to and including it are disabled for the return. On the car page, days a booking or a maintenance block already covers are disabled (the API ranges are start inclusive, end exclusive, so a return day that is the next block's start stays free), and the return cannot run past the next block.
- Two months side by side in the catalog search, one month in the booking panel. It opens on the next month when fewer than a week is left in this one. Weeks start on Monday, and the month and weekday names follow the language.
- Look: 44px day cells with the 12px squircle radius, the range tinted with `panel`, its two ends filled with `brand`, today in `brand-text`, a 2px `panel-line` edge, the same shadow as the search card. On a window narrower than 760px with a mouse it is a bottom sheet over a scrim (I-14).
- On a touch screen (`pointer: coarse`) it does not open; the phone's own date picker is used, which is better there.
- Escape and a click outside close it. The dependency adds about 30 KB.

### Banner controls, 2026-11-30

The owner asked for the banner to show only its dots: the pause, previous and next buttons are removed, and the banner is shown at its full size. Deviation from A-06 (WCAG 2.2.2, pause, stop or hide for moving content over five seconds), decided by the owner (Z-03, S-07): to keep the cost small the rotation stops while the pointer or the keyboard is on the banner, stops for good as soon as a dot is clicked, and does not run at all under `prefers-reduced-motion`. A visitor who wants it still has no visible pause button; if an accessibility review asks for one, the dots row is the place to add it back.

### Booking pages, 2026-11-30

**Jobs and decisions (U-01).** Booking page: know that the car is held and pay before the time runs out (one decision: pay). My bookings: find a booking and see what needs action (one decision: open the one waiting for payment).

**Content review (U-07).** Kept: status, code, car, dates, hold time left, amount, payment state, price breakdown, history, cancel. Changed: the page had no photo, so the car looked anonymous; the booking page now opens with the car's photo, status and code, name and dates in one card. The pay card moved from a full-width block above the details to a sticky card beside the car (desktop) or directly under the car card (phone), so the action and the time left are in view without scrolling; "Cancel this booking" moved into the same card, with the plain danger button first and "Pay Rp ..." last at the right end (P-07). A confirmed booking shows its message and the cancel button at the right in the same column.

**Look.** The photo card uses the 2px `panel-line` edge, an inset 16:9 photo with the 12px radius, the status pill and the code on one row, and the dates under the name. The time left is set at the lead size. In My bookings the cards take the same 2px edge, a plain tinted line above the total, and the total in the brand blue; the pay button stays at the right end of the row. No dashed line is used on these pages (see the car card note).

### Shadows, 2026-11-30

The sign-in redesign tried a brand panel and a strong shadow on the form card; the owner preferred the previous page and named the blue shadow glow as the template look. It was reverted, and the shadow was then removed from every static card (car cards, panels, the gallery, the booking hero and rows, the filter panel, the form card), keeping it only for floating elements. Hover on a car card is now an edge in `brand-text` and a 2px lift instead of a bigger shadow.

**Never (style Playful, this product):** thin hairlines on controls, cold gray surfaces, a third accent hue, gradients, decorative shapes that carry no meaning (the road is the only one), emoji as decoration.

**Measured 2026-11-30:** no text below 4.5:1 in either theme (26 text items at 4.5 to 7:1 and 158 at 7:1 or more in light; 183 of 184 at 7:1 or more in dark); two elements in the action color; five type sizes and two weights; no off-grid spacing; 0 of 60 radius elements outside the squircle; no horizontal scrolling at 320, 375 and 1280 px (the root clips the full-bleed road line with `overflow-x: clip`, which the audit reports as `rootClipsX`); 333 tests pass.

**Not done yet:** the other pages (booking, bookings, account, sign-in) only follow the tokens; no check with a few users (C-16); the signature is not yet in the skill's log (M-09) until the owner accepts it.

## Signature (M-06)

**One search card is both the question and the summary.** The catalog opens on a single search card (pickup and return date, one orange "Search cars"). After a search the headline reads the answer back (`20 Dec → 23 Dec`), a line under it states what was found (`5 cars from Rp 300.000 / day`, counted from the API), every row prices the whole rental next to the daily rate, and type chips with counts sit above the results. Reason: availability depends on the dates, so the dates are the one decision on that screen (U-01, U-03) [MAT]. Not logged for Corporate Functional before (M-09).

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
- A disabled primary button keeps its fill and is faded to 45% (solid border, not dashed), so it still reads as the section's primary action; a plain button that is disabled keeps the muted text and dashed border.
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
- The header sticks to the top from 1024px up (77px: the 44px control height, 16px padding above and below, and the 1px border), with the same solid `surface` and border and no transparency, because the page has no hero image to float over. The page sets `scroll-padding-top` to the same 77px so a focused element or an anchor is not hidden under it (WCAG 2.4.11). `z-index: 10` is the only stacking value in the CSS; the modal dialog is in the top layer and is not affected. On a phone (below 768px) the header is the brand, the language short code and the theme switch, and scrolls away; the footer is not shown (the owner, 2026-12-02: a phone needs no footer, and a footer is for company information, not settings). The sticky header stays from 1024px up [N-12, I-17].

The phone's bottom bar (owner, 2026-12-03, from a sketch) has five items, the same for a visitor and a customer: Help, Bookings, Cars, Promo and Settings. Cars is the heart of the product, so it is a round button in the middle that stands above the bar, filled with the action color; the bar has rounded top corners. Bookings is always shown and sends a visitor who is not signed in to the sign-in page. Promo (`/promo`) lists the cars on a flash sale, with an empty state when none runs. Settings (`/settings`) replaces the account icon. It opens with a profile block (owner's sketch, 2026-12-03): a placeholder person in a circle, a divider, the name and the member status (Verified member, or Email not verified yet, from the account's own data: there are no membership tiers), the whole block leading to the account; a visitor reads Guest and Sign in or create an account and is led to the sign-in page. Under a line come the other settings, today only Help. The bar's label is "Bookings", not "My bookings", because five labels must each fit on one line at 375px [N-13].
- **Floating Liquid Glass bottom bar (owner, 2026-12-05):** Below 768px, `.tabbar` is styled as an iOS-inspired floating capsule (`border-radius: 999px`, `12px` + safe-area inset from the bottom, `58%`/`56%` translucent surface with `backdrop-filter: blur(18px) saturate(210%)`, layered specular rim highlights, and a glossy active droplet pill on `[aria-current='page']`); all five tabs align cleanly inside the capsule without the protruding center circle.
- Below 768px the destinations move into a bottom tab bar and the header shrinks to the brand, the language code and the theme icon, so it stays on one row however many destinations there are. The bar has Cars, My bookings and Account for a customer (Help moved into the account page, owner preference 2026-11-30, so a customer's bar stays at three tabs), and Cars, Help and Sign in for a visitor (Create account is one link away on the sign-in page); each tab is an icon with a word at 14px, at least 44px high and a third or a quarter of the width, the current tab is heavier and has a 2px line above it, and the bar uses the safe-area inset. It shows only on the four root pages (catalog, bookings, account, help) and is left out of the car page, a booking, and the sign-in, register and password pages, which have their own back link and, on the car page, the fixed total bar. The footer gets bottom padding where the bar shows so the last line is never under it [N-13, N-10, I-17, A-02]. The bar is hidden from 768px up, where the header carries the same links, so a screen reader meets each destination once. The earlier narrow-screen rules (hiding Help and the language switch below 480px, the icon-only Account link) are removed, because the header no longer holds those links on a phone. If the destinations grow past 5, the last tab becomes "More" and opens a drawer.
- The car count sits in the same row as the type chips, pushed to the right, instead of on a line of its own: it is a status about the list, not a heading, and the extra line only added blank space. With more than one page it reads "13–24 of 37 cars", so a visitor knows where they are in the list [V-04, I-12, N-02].
- Pagination (owner preference, 2026-11-29, temporary [P-05, N-14]): the page-size choice (12, 24, 48, 96; default 12, kept in the address as `per_page`) sits above the list in the results header beside the count ("1–12 of 37 cars"), so a visitor can choose from the start; below the list, aligned right, are clickable page numbers. Previous and Next are chevron icons (44px squares, with an accessible name and a tooltip, M-04), not words: the words ("Halaman berikutnya") reserved 9rem on each side, so in a narrow column the Next button dropped under the numbers. Previous is hidden on the first page and Next on the last, and their empty 44px slots keep the numbers in place (on a phone the empty slot is dropped, so the last number sits at the right edge when Next is hidden, changed on 2026-12-02). With many pages the numbers are windowed to seven slots (first, last, current and neighbours, with gaps), so 1,000 pages still show seven numbers. Below 960px, where the filters are a toggle that opens a sheet, the page-size choice sits in the same row as the Filters button, at the right, so it stays in one place instead of on a row of its own above it (2026-12-02); from 960px it stays in the results header. On a phone the numbers stay in a shorter window (1 2 3 … 12 ›; five pages or fewer show every number; the status "Page 2 of 4" is for assistive technology only), changed from the earlier "Page 2 of 4" text on 2026-12-02 so the boxes look the same on every screen [P-05]. The page is in the address (`?page=2`), the view moves to the top of the results after a page change, and a filter or page change no longer jumps the window to the top of the document. The earlier Previous/Next-only pager sat at the left only because a flex row starts there; that was not a decision.
- Hover on navigation links, chips, plain-text buttons and cards is a background tint, a border change or a shadow lift, never an underline (owner preference, temporary [P-04]); a link inside a sentence stays underlined at rest, and the current nav item keeps its underline.
- A select draws its own chevron (a bordered pseudo-element in `currentColor`, 20px from the edge) over `appearance: none`, because the native arrow sat against the border [F-11].
- The catalog filters are one row of four fields with "Apply filters" and "Clear filters" at the end, stacked on a phone, instead of a tall 280px column that left the list narrow and the page full of empty space [F-01 exception, F-06].
- A car without a photo has no image column at all (a compact row) instead of an empty box with "No photo yet" on every row; the detail page keeps its one note. Cars with photos show the photo on the card and a gallery of several views on the detail page [M-11, M-12].
- My bookings filters by status with a row of chips (one tap, all choices visible, the same pattern as the car types) instead of a select in a card, which hid the choices and took a whole block for one field. Each row shows the car's first photo (`car.thumbnail_url`), 168px wide from 600px and 96px on a phone, so a customer recognises the booking by the car; a booking whose car has no photo keeps the column as a quiet skeleton block (neutral fill, no animation, no text) so the rows stay level and the title does not jump sideways (owner preference, 2026-11-30; M-11 would collapse the column in a list of rows) [M-12, M-11, F-01, PRA]. The card reads top to bottom: the status and the booking code, the car name, the dates, the pay-before note for a held booking, then a footer line with the total on the left and View booking on the right. On a phone the photo sits above the text at 2:1 and the text takes the full width; from 600px it is a 168px column at 4:3 beside the text [U-03, U-04, V-04, PRA]. The footer action is an outline "View booking" on most cards, because a list of many cards must not carry many filled primaries [V-01, C-09, B-07]; a booking waiting for payment instead gets the one filled primary, "Pay Rp X", which opens the booking page where the pay panel and the review come first, so the list never starts a payment itself [I-12, I-20, U-03].
- On a catalog card the promotion note (the -N% tag and the end date, without the promotion's name, which the car page shows) sits in the card body under the specs, and the footer holds only the price and the button, always stacked. With the note inside the footer, a card with a promotion had a taller footer, so in a row the dividers, prices and buttons sat at different heights and the card without a promotion showed a large empty gap above its price; now every footer has the same height and the same position in a row. The cards of one row share their row heights through CSS subgrid (photo, body, footer), so a longer price or a wrapped spec list in one card can never move the divider of its neighbour; and the struck-out regular price sits above the current price in a smaller size, as on Shopee, with the button beside the price and aligned to the bottom (owner preference, 2026-11-30), so the footer stays two lines at most. Where the card is too narrow for both (about 276px, the two-column layout at 600px), the button drops below the price and the row stays level because of the subgrid; "Rp 255.000 / day" never splits [V-04, V-07, U-04, PRA].
- The focus ring of a catalog card is drawn on the card (`:has(.car-card-link:focus-visible)`), not on the link inside it: the card has `overflow: hidden` for its rounded corners, and the link's own 2px ring with a 2px offset sat outside that box and was clipped, so a keyboard user could not see which card was focused. Measured with real Tab presses on 2026-11-30: My bookings, Account, the filter sheet and the cards all show a 2px ring at a 2px offset, 12.59:1 or more against their background in the dark theme [A-01, B-05, STD].
- The sign-in, register, forgot-password, reset-password and verify-email pages share one layout (`AuthLayout`): from 800px the form (420px) sits beside a short block that says what the site does ("Pick your dates, choose a car, pay online" and three things that are true of the booking flow: cars free on your dates, the car held while you pay, cancelling from My bookings with the refund depending on the days left), centered, so the page is no longer a narrow card in an empty screen; below 800px the block is hidden and only the form shows, so it is in view at once. The block repeats facts the site already states (`panel.hold`, the catalog lead, the cancellation note), never a claim that is not already true [V-06, M-08, M-10, W-04, PRA]. The admin sign-in uses the same model.
- Banners come from promotions (the partner sets them in the back office, not in the API settings): `GET /storefront` returns every banner of a live promotion whose banner is on, in the order the partner gave. One banner is shown as before. Two or more become a carousel on the same dark panel: one slide in view at a time (the others hidden from the screen and from assistive technology, stacked in the same grid cell so the panel keeps the height of the tallest), dots that name each banner ("Banner 2 of 3"), previous and next buttons, and a pause button. It advances every 6 seconds, stops while the pointer or the keyboard is on it, can be paused for good, and does not move at all (and has no pause button, since there is nothing to pause) when the visitor asked for less motion; a live region announces a slide only while it is not rotating by itself. Controls are 44px targets with a name and a tooltip [A-06, A-02, I-06, M-04, WCAG 2.2.2]. A banner may carry an image (the partner uploads a JPG or PNG up to 5 MB) and then the image is the whole block, with the headline, the text and the button floating on it (owner, 2026-11-30). So the image has a standard size, enforced by the API and the back office: 16:5 (within 3%), 1200 to 4000 px wide, 1600 x 500 px as the standard. On a screen of 720px or more the block is exactly 16:5 (the image is shown whole, not cropped); on a phone the block grows with its text and the image is cropped at the sides, so what matters belongs in the middle. The text sits on a flat 60% black layer over the image, which keeps the light text at 5:1 or more even over a pure white pixel (C-15); it is not a decorative gradient (C-07). The image is decoration (empty alt text, hidden from assistive technology) because the headline says what the banner is about; it is not lazy-loaded because the banner is at the top of the page. A slide with no image keeps the dark panel, and a carousel with at least one image takes the 16:5 shape for all its slides [C-15, C-07, M-05, A-06].
- Two buttons side by side never look alike: where an action and its undo sit together, the main one is the outline `btn` and the quiet one is plain text (`btn-plain`: no border, underlined), as with "Apply filters" and "Clear filters". The catalog keeps one filled button, "Search cars", so "Apply filters" stays an outline [B-03, V-02, V-01]. The two had the same look before, which was a miss.
- The account page is two panels side by side from 768px (details with the email status, and the password), one column on a phone, the two panels stretch to the same height with the buttons on one line, and the whole page follows the content width, so no side is left empty at any screen size; then a full-width row with a Help link and Sign out; it replaces one narrow 480px card with four headed sections and 48px gaps, which left most of the screen empty and the page long. Email verification is a status line inside the details panel, not a section of its own [V-04, V-06, M-02, PRA].
- Sign out is a secondary button at the end of the account page, not in the header: the header row holds destinations only, and a command that ends the session sits next to "Account" where a stray tap would hit it [N-08, N-05, V-07, PRA].
- The booking panel ends in a bar with the total and the one primary button; below 1024px the bar sticks to the bottom of the screen while the panel is in view, and the full breakdown stays in the panel above it [I-17, I-11, PRA, CONV].
- Not done, on purpose: the booking pages keep the full header, because the shared layout holds "My bookings" and "Sign out", which a customer waiting to pay may need (I-16 is met by the strip and no promotion near the pay button, not by a stripped header). No "fees not included" block (W-08), because the API has no fuel, deposit or meal amounts and the design never invents them (W-04).

## Catalog content (M-08, W-04)

Everything on the catalog is either data from the API or a statement about how this system works. Promotions appear only when the API returns one (see Promotions below). There are no ratings, "best seller" labels or free-cancellation badges, because the API has none.

- **Type chips** with a count per type (one API call per type with `per_page=1`, counted from `meta.total`, made on the server) filter in one click and keep the chosen dates. Types with no car are hidden unless selected [CONV].
- **"From" price and car count (superseded 2026-11-30).** The "from Rp" line and the lowest-rate tile were removed from the catalog (see Page content review); the results header still says how many cars there are. The summary the server loads now feeds only the type chips with their counts.
- **Before you book (removed 2026-11-30).** The block (a price example and the three booking statuses) was removed from the catalog; the same facts are in the Help page (how booking works, what the price includes, cancelling) and in the booking panel (the hold, the free return day).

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

Gradients, decorative shapes, a third shadow level, pure black shadows, solid filled status pills, centered body text, justified text, stock illustrations, invented numbers, ratings, urgency, "free cancellation" badges or discounts the API does not provide, emoji as decoration.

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
- Page head on task pages (owner, 2026-11-30): the car page and the booking page open with one row. The way back is at the left, drawn as a plain chevron and the name of the place it goes to ("‹ Cars", "‹ My bookings"), 44px high, bold, with a tint on hover and no underline; its accessible name stays the full sentence ("Back to the cars"), which contains the visible text. The steps sit at the right end of the same row and wrap under the link on a phone. The back link keeps the search in its address, so the dates are still chosen on the way back [N-02, N-13, I-15, P-04].
- Sign-in, create-account, forgot-password, reset-password and verify-email pages (owner, 2026-11-30: too much white space): one card, 420px wide at most, centered in the page, with 24px padding (16px on a phone) and 16px between its parts instead of 24px. "Forgot your password?" sits at the right end just above the Sign in button instead of in a block of its own below the card, and the "New here? Create an account" / "Already have an account? Sign in" / "Back to sign in" line is the last row inside the card, under a hairline. The card is centered only because it is one isolated task, which V-05 allows; its text stays left-aligned. The forgot link is accent text with no underline (a standalone link, not running text), so the accent count on the page is one fill and two texts [V-04, V-05, C-09, P-04].

## Site colors set by the superadmin (C-22, Z-01)
- The back office saves five base colors; the API stores the 16 derived tokens per theme and serves them at `GET /theme` (null means the built-in look in `tokens.css`).
- `app/layout.tsx` reads them on the server for every request and writes one `<style id="site-theme">` that overrides the same custom properties for light and `:root[data-theme='dark']`, so there is no flash of the old colors. Every value must be a plain `#rrggbb`, otherwise the built-in look is used.
- `--wash` follows `--panel`; `--primary` follows `--brand` (light) and `--brand-text` (dark), because the storefront has these two and the palette does not.
- Success, warning and danger stay fixed (C-02); they are not part of the editable set.

## Dropdown arrow (P-09)
The arrow of every select sits 16px from the right edge, the same distance as the text from the left edge (`.select-wrap::after`).

## Car cards are seamless (2026-11-30)
Car cards have no border, no blue border on hover and no lift: the white card sits on the tinted page and the photo zooms a little on hover. The owner dislikes the blue outline.

## Sign-in card, banner inset, promo line (2026-11-30)
- The narrow form card (sign-in, register, reset) has no border, like the car cards (P-11).
- Banner text keeps at least 24px from the banner's edge on a phone (P-12); on a wide screen it stays 24px inside the content column.
- Cards and prices no longer show when a promotion ends (P-13); the tag, the name and the minimum days stay.

## Back link underline, cards have a thin shadow (2026-11-30)
- Only the back link is underlined on hover (P-04); every other hover keeps its tint or border change (menu, chips, account links, buttons).
- Car cards, the sign-in card, panels, booking rows and the filter panel have no border; one thin shadow (`--shadow-card`) lifts them (P-11). A card's hover is the photo zoom only. This replaces the 2px blue outline.

## Result count (2026-11-30)
The count of cars is no longer shown above the list: the owner did not want it, and with it the page-size choice dropped to a row of its own under the type chips. The count stays in the page as a visually hidden live region ("37 cars", "37 mobil"), so a screen reader still hears it change after a filter, and the page size sits at the right end of the chips row. The admin lists keep their short count ("6 bookings").

## A voucher together with a promotion (2026-12-01)
When the best promotion and the voucher are both marked as combinable, the price summary shows two discount lines (the promotion, then "Voucher CODE") and the note under the code field says the code was applied together with the promotion. A booking that used both shows the same two lines.

## Field errors

A failed submit, client or server, scrolls the first invalid field to the middle of the screen and focuses it (`useForm`, F-17).

## Dark cards

In the dark theme a card is `#203538` on the `#081215` page, a dark teal (1.47:1), a panel `#2e4a4f`, hairlines `#34494d`, and `--shadow-card` adds an 8% white top edge, since a dark shadow does not show on a near-black page (D-05).

## Sign in and create account cards

The card has 32px of padding (24px on a phone) and opens with the title and one line that says what the account is for, instead of a line that only says every field is required: sign in says what it unlocks, create account says it takes about a minute, and only the optional phone number is marked (F-02). On sign in the "Forgot your password?" link sits on the label row of the password field, where people look for it, rather than on a row of its own. A password field has a show and hide toggle (a 44px target inside the field, `aria-pressed`, named in both languages). The primary button fills the card's width, and the link to the other form sits under a hairline, centred.

## Partner name

The name in the header, the page titles and the structured data is the Business name a partner enters under General settings (`GET /business`, cached for 30 seconds on the server). Without it the storefront uses `BRAND_NAME`, then the product name Kuncika. The footer says "Powered by Kuncika" only when the header carries a partner name, so the product name is never shown twice.

## Outlines

Information chips (the specs of a car), dialogs and skeleton rows have no outline: the specs sit on the panel tint, and a dialog and a skeleton are lifted by a shadow like every other card (P-11). Outlines stay where they carry meaning: fields, buttons and filter chips (3:1 against the surface), the colored edge of an alert, and the marks of the booking steps.

## Brand color in the dark theme

The dark brand fill is `#4a90d9` with `#08121f` text on it (5.6:1), not the light theme's `#002e59`, which was 1.06:1 against a card and so vanished on selected days, the current step and the hero band. The new fill is 3.9:1 against a card and 5.7:1 against the page; `brand-text` stays `#8ec2fc` for links and chips.

## Flash sale label

A promotion that is a flash sale carries a bolt and the words "Flash sale" in its tag on the card and on the car page. Since 2026-12-02 neither the card nor the car page says when the sale ends or how many places are left (owner: a visitor who can see "20 left" or "3 days" guesses the pace and does not book now, and the point of a promotion is that the visitor feels the offer may go); the end is told at the checkout and in the booking [P-13]. The API still sends `ends_at` and `left`, and the server still enforces both.

## Flash sale block

The catalog page has its own block for the cars on a flash sale (`GET /cars?flash_sale=true`, cached 30 s on the server). Since 2026-12-03 it shows only the four cheapest of them (by the price shown) with a View all link to `/promo`, and the row's scrollbar is hidden (the peeking card and the swipe remain). It sits between the search card and the list, because it is a campaign and P-06 puts campaigns above the list. It is a row of borderless cards with the card shadow (P-11) that scrolls sideways and snaps, with the next card peeking so the scroll is visible (L-06). Each card shows the photo with the flash tag, the car, the discounted daily price, and links to the car. It is hidden when no car is on a flash sale, once dates are chosen (the list below is then narrowed to those dates and a second list would contradict it) and when a category is chosen.

The row is its own containing block (`position: relative`) so the visually hidden helper text inside the cards is clipped with the row instead of widening the page on a phone.

## Promo page

`/promo` lists every car with a running promotion (`GET /cars?on_promo=true`, up to 100): a Flash sale section first, then Other promotions, each shown only when it has cars. Filters (type chips, transmission, order, cheapest first by default) are kept in the address. With nothing running it says so and links to all cars; with filters that match nothing it offers to clear them.

## Membership (2026-12-03)

- `/membership` (signed-in only) has one job at a time. Before an application is sent, and after a rejection or revocation, it is one form: details, then documents, then one primary button, Send application. A rejection shows the reason first, as a warning next to the form. Once sent it is a status panel: what is happening now, the four stages (Submitted, Survey, Verification, Member) drawn with the booking step marks, and the details as sent; the history is under it.
- A document row is its name, its state in words ("Uploaded" with a tick, never colour alone) and one outline button, Choose photo or Replace; the photo uploads as soon as it is picked. The proof of residence is asked only when the address lived at differs from the KTP address.
- The deposit is told in the booking panel before the button, for self-drive only, as plain text with a link to the membership page; a member reads that no deposit is due, and nothing shows when the deposit is set to 0. The amount comes from the API.
- The page is reached from Settings (phone) and from the account page (desktop). The settings profile line reads Member, Membership being checked or Not a member yet; it replaces "Verified member", which meant only a verified email.
- The membership steps use a 4px gap and 8px joins so four stages fit one row at 375px.
- Membership: the photo pickers stay at the right end even when they wrap to their own line, and so does "Send link" inside the verify notice (P-07).
- A photo over 5 MB is made smaller in the browser (longest side 2000px, JPEG) instead of being refused; a photo under the limit is sent untouched so its text stays as sharp as taken.
