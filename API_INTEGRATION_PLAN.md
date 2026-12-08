# Kala Ka Kissa — API Integration Status & Plan

> Audit date: **2026-12-08** · Backend: `kala-ka-kissa-backend` (Express + Prisma, port 3000) · Website: `kalakakissa` (Vite, port 5173, proxies `/api` → 3000)
> Method: every endpoint was called against the running backend. Write endpoints were only sent empty/invalid
> requests (no records created). Website code was checked for where each page gets its data.

**Legend** — Backend: ✅ works · ⚠️ works but needs config/data · ❌ broken
Website: 🟢 integrated · 🟡 partly integrated · 🔴 not integrated (hard-coded / simulated) · ⚪ not needed / no UI

---

## 1. Summary

| Area | Backend | Website |
|---|---|---|
| Public content APIs (16 GET) | ✅ all return 200 + correct 404s | 🟡 only `/site` + `/homepage/banners` used (Home page text + hero) |
| Public forms (3 POST) | ✅ validation live | 🔴 **all 3 forms are simulated — submissions are lost** |
| Website auth (4) | ✅ | 🟢 done 2026-12-08 (login, signup, me, logout) |
| Commerce: cart/checkout/orders/payment (9) | ✅ routes live · ⚠️ **0 payment gateways enabled, no delivery pincodes configured** | 🔴 cart is localStorage only; no cart / checkout / orders pages exist |
| Admin panel APIs (88) | ✅ 35 GET screens tested, all 200 (auth enforced) | 🟢 admin UI uses them (but code exists in **two copies**, see §6) |

**Biggest risks, in order**
1. Enquiry, opportunity-application and opportunity-submission forms show “success” but send nothing → real enquiries are being lost.
2. Everything an admin adds/edits (paintings, crafts, artists, stories, events, podcasts, news, opportunities) never appears on the website.
3. Shop cannot take an order: no checkout UI, and backend has no gateway / pincode configured.

---

## 2. Public API — endpoint by endpoint

### 2.1 Content (read)

| Endpoint | Backend | Data | Website | Used by (currently hard-coded source) |
|---|---|---|---|---|
| `GET /api/site` | ✅ | 71 page sections | 🟡 | Home page sections ✅ · all other pages, navbar, footer 🔴 |
| `GET /api/homepage/banners` | ✅ | 1 banner | 🟢 | Home hero |
| `GET /api/homepage/crafts` | ✅ | 6 items | 🔴 | Home “Four Kisse” cards (list inline in `FourKisse.jsx`) |
| `GET /api/paintings` | ✅ | 12 | 🔴 | Paintings page, Home Bazaar, Artist detail (`data/paintings.js`) |
| `GET /api/paintings/:slug` | ✅ | — | 🔴 | Painting detail (`getPaintingBySlug`) |
| `GET /api/crafts` | ✅ | 14 | 🔴 | Crafts page, Home Bazaar (`data/crafts.js`) |
| `GET /api/crafts/:slug` | ✅ | — | 🔴 | Craft detail (`getCraftBySlug`) |
| `GET /api/artists` | ✅ | 15 (site shows 8) | 🔴 | Artists directory/hero (`data/artistProfiles.js`) |
| `GET /api/artists/:slug` | ✅ | — | 🔴 | Artist detail |
| `GET /api/stories` | ✅ | 11 | 🔴 | Stories page, Home Artist Spotlight (`data/stories.js`) |
| `GET /api/stories/:slug` | ✅ | — | 🔴 | Story detail |
| `GET /api/events` | ✅ | 6 | 🔴 | Events page, Home Events (`data/events.js`) |
| `GET /api/events/:slug` | ✅ | — | ⚪ | no event detail page on website |
| `GET /api/podcasts` | ✅ | 8 | 🔴 | Podcasts page, Home Podcasts (`data/podcasts.js`) |
| `GET /api/podcasts/:slug` | ✅ | — | ⚪ | no podcast detail page |
| `GET /api/opportunities` | ✅ | 7 | 🔴 | Opportunities page, Home Opportunities (`data/opportunities.js`) |
| `GET /api/opportunities/:slug` | ✅ | — | 🔴 | Opportunity detail |
| `GET /api/news` | ✅ | 6 | 🔴 | Home Art News (`data/news.js`) |
| `GET /api/news/:slug` | ✅ | — | ⚪ | no news detail page (“Read the full story” has nowhere to go) |
| `GET /api/delivery/pincodes/:pincode` | ⚠️ | 110001 → “not available” | 🔴 | product detail pincode check (not built) |
| `GET /api/payment-gateways` | ⚠️ | `[]` — none enabled | 🔴 | checkout (not built) |

**Data shape check:** the API returns the **same field names** the website already uses for all 8 content types
(only `crafts.isNew` is missing). Integration is mostly “swap the import for a fetch”, not a rewrite.

**Slug difference (must decide):** paintings, crafts, artists and stories use **numeric slugs** in the API
(`/paintings/12`) — deliberate in `backend/utils/catalogPresentation.js`. Website URLs today are text
(`/paintings/kohbar-ghar`). After integration URLs become numeric; craft → maker links come back with an empty `maker.slug`.
Events, podcasts, opportunities and news already use text slugs.

### 2.2 Forms (write)

| Endpoint | Backend | Website | Website file |
|---|---|---|---|
| `POST /api/enquiries` | ✅ (422 on bad input) | 🔴 simulated (`setTimeout`) | `components/enquire/EnquiryForm.jsx` |
| `POST /api/opportunities/:slug/applications` (multipart, sample file) | ✅ (rejects closed deadlines) | 🔴 simulated | `components/opportunities/artist-opportunities/detail/ApplyForm.jsx` |
| `POST /api/opportunity-submissions` (multipart, cover image) | ✅ | 🔴 simulated | `components/opportunities/submit-opportunity/SubmitOpportunityForm.jsx` |

Note: 3 of 7 seeded opportunities have deadlines already past (2026-11-18, 11-25, 12-02) → their Apply form will be rejected by the backend.

### 2.3 Website accounts

| Endpoint | Backend | Website |
|---|---|---|
| `POST /api/auth/signup` | ✅ | 🟢 |
| `POST /api/auth/login` | ✅ | 🟢 |
| `GET /api/auth/me` | ✅ | 🟢 |
| `POST /api/auth/logout` | ✅ | 🟢 |
| password reset | ❌ **no endpoint exists** | 🔴 UI simulated |

### 2.4 Commerce (logged-in buyer)

| Endpoint | Backend | Website |
|---|---|---|
| `POST /api/checkout/quote` | ✅ | 🔴 no cart page |
| `POST /api/orders` (needs `Idempotency-Key` header) | ✅ | 🔴 no checkout |
| `GET /api/orders` · `GET /api/orders/:id` | ✅ | 🔴 no “My orders” page |
| `POST /api/orders/:id/cancel` | ✅ | 🔴 |
| `POST /api/orders/:id/payment` | ✅ · ⚠️ no gateway enabled | 🔴 |
| `POST /api/payments/:reference/verify` | ✅ | 🔴 |
| `POST /api/payments/callback/*` (gateway → server) | ✅ route mounted | ⚪ |

Cart today: `context/CartProvider.jsx` stores item ids in localStorage; Add-to-cart buttons work, nothing else.

---

## 3. Admin API

All 35 admin GET screens returned 200 with a superadmin cookie and 401 without one:
dashboard, art/craft categories & products, artist profiles & stories, commerce (orders, inventory, reports,
history, payments, settings), events, podcasts, opportunities, news, banners, homepage crafts, inbox
(enquiries / submissions / applications), media, pages, site sections, users.
`/commerce/preview` is POST-only (works from the admin UI; a GET returns 404 — expected).

---

## 4. Website pages — integration status

| Page / part | Status | Pending APIs |
|---|---|---|
| Home — hero | 🟢 | — |
| Home — section texts (10 sections) | 🟢 | — |
| Home — item lists (Bazaar, Spotlight, Podcasts, Events, Opportunities, News, Four Kisse cards) | 🔴 | paintings, crafts, stories, artists, podcasts, events, opportunities, news, homepage/crafts |
| Navbar & footer | 🔴 | `/site` → `navigation`, `footer` |
| About | 🔴 | `/site` → `page-about-*`, `about-content`, `contact-content` |
| Paintings list + detail | 🔴 | `/paintings`, `/paintings/:slug`, `/site` → `page-paintings-*` |
| Crafts list + detail | 🔴 | `/crafts`, `/crafts/:slug`, `/site` → `page-crafts-*` |
| Artists list + detail | 🔴 | `/artists`, `/artists/:slug`, `/paintings`, `/site` → `page-artists-*` |
| Stories list + detail | 🔴 | `/stories`, `/stories/:slug`, `/site` → `page-stories-*` |
| Events | 🔴 | `/events`, `/site` → `page-events-*` |
| Podcasts | 🔴 | `/podcasts`, `/site` → `page-podcasts-*` |
| Opportunities list + detail + Apply | 🔴 | `/opportunities`, `/opportunities/:slug`, applications POST, `/site` → `page-opportunities-*` |
| Submit an opportunity | 🔴 | `opportunity-submissions` POST, `/site` → `page-submit-opportunity-*` |
| Enquire | 🔴 | `enquiries` POST, `/site` → `page-enquire-*`, `enquire-content` |
| Login / Signup | 🟢 | (texts: `page-login-*`, `page-signup-*` 🔴) |
| Cart / Checkout / My orders | 🔴 not built | commerce endpoints §2.4 |

---

## 5. Plan for pending integration

Shared foundation (already started): `context/SiteContentProvider.jsx` + `useSection()` for page texts.
Add one more helper, `useApi(path)` — fetch + loading/error state + small in-memory cache, falling back to
the current hard-coded data while loading or if the API fails, so pages never go blank.

### Phase 1 — Stop losing submissions (highest priority)
1. Enquiry form → `POST /api/enquiries` (map fields to backend validation, show server errors).
2. Apply form → `POST /api/opportunities/:slug/applications` (multipart; handle “Applications are closed”).
3. Submit-opportunity form → `POST /api/opportunity-submissions` (multipart cover image).
4. Test each: submit on website → appears in Admin → Inbox.

### Phase 2 — Catalogue from admin (paintings, crafts, artists, stories)
1. Decide slug policy (§2.1): accept numeric URLs, or add text slugs in the backend. *Needs your decision.*
2. Paintings list + detail + suggestions; crafts list + detail + related; artists directory + detail (+ their paintings); stories list + detail + next/related.
3. Home Bazaar and Artist Spotlight lists from the same APIs.
4. Fix craft → maker link (backend returns empty `maker.slug`); add `isNew` to crafts API or drop the badge.
5. Hero stats/filters (counts, categories, styles) computed from API data instead of constants.

### Phase 3 — Discover & opportunities (events, podcasts, news, opportunities)
1. Events page + Home Events; Podcasts page + Home Podcasts; Opportunities list/detail + Home Opportunities; Home Art News.
2. Four Kisse cards from `/api/homepage/crafts`.
3. Decide whether to build news / event / podcast detail pages (APIs exist, pages don’t).

### Phase 4 — Remaining page texts
1. Wire `useSection()` into About, Paintings, Crafts, Artists, Stories, Events, Podcasts, Opportunities, Submit, Enquire, Login, Signup sections (same method as Home).
2. Navbar and footer from `navigation` / `footer` sections.

### Phase 5 — Shop / checkout (largest; needs business setup first)
Prerequisites (admin, not code): enable at least one payment gateway in Commerce Settings; add serviceable delivery pincodes.
1. Cart page using `POST /checkout/quote` (prices, GST, shipping from server).
2. Pincode check on product detail (`/delivery/pincodes/:pincode`).
3. Checkout: login required → address → `POST /orders` (with `Idempotency-Key`) → `POST /orders/:id/payment` → gateway → `verify`.
4. “My orders” page: list, detail, cancel.

### Phase 6 — Cleanup
1. Delete `src/data/*.js` content arrays once nothing imports them (keep pure helpers like `formatPrice`).
2. Admin code exists twice (`kalakakissa/src/admin` and `kala-ka-kissa-backend/react`, files have diverged) — keep one.
3. Password reset: needs a new backend endpoint + email sending, or remove the “Forgot password?” link.
4. Remove test accounts created during the audit (`e2e-buyer-1796705486371@example.com`, `e2e-artist-1796705486371@example.com`).

---

## 6. Decisions needed from you

| # | Question | Options |
|---|---|---|
| 1 | Product/artist/story URL format | numeric (`/paintings/12`, works today) · or add text slugs in backend |
| 2 | Build news / event / podcast detail pages? | yes · no (keep list-only) |
| 3 | Which payment gateway to enable? | Razorpay, PayU, Cashfree, Paytm, CCAvenue, BillDesk, Instamojo (all supported in backend) |
| 4 | Which admin copy to keep? | backend `react/` (served at :3000/admin) · website `src/admin` (served at :5173/admin) |
| 5 | Password reset | build endpoint + email · remove link for now |

---

### Progress log
- 2026-12-08 — Website login/signup/logout wired to `/api/auth/*`.
- 2026-12-08 — Home hero wired to `/api/homepage/banners`; all 10 Home section texts wired to `/api/site`. Verified by editing in admin and reloading the site.
