# Customer Account Dashboard (`/account`) — Implementation Note

Date: 14 December 2026. Targets: `kala-ka-kissa` (frontend) and `kala-ka-kissa-backend` (API/database/models/controllers/routes).

## Changed & Added Files

| File | Purpose |
| --- | --- |
| `src/api/requests.js` | Customer requests API wrapper (`getRequestTypes`, `getRequestOptions`, `uploadRequestImages`, `submitRequest`, `listMyRequests`, `getMyRequest`, `cancelMyRequest`, `updateMyRequestListing`, `toRelativeUploadPath`) |
| `src/pages/account/requestHelpers.js` | Status/kind/condition labels, India-timezone date helpers, client-side validators matching backend `utils/requestValidation.js`, payload builder, and readable detail formatter |
| `src/pages/account/RequestFormSection.jsx`, `requestHelpers.js` | Dynamic request type selector (`GET /api/request-types`), kind-specific forms (`SELL`, `SECOND_HAND`, `BOOK_ARTIST`, `COLLABORATION`, `OTHER`), `BOOK_ARTIST` filtered by `Category group *` + live artist search (no redundant `Category (optional)`), `COLLABORATION` without category dropdowns (auto-submitting `categoryKind: 'other'`), 1–6 artwork image uploader (`POST /api/requests/images`), duplicate-submit guard, and `Idempotency-Key` retry support |
| `src/pages/account/AccountDashboardPage.jsx`, `src/pages/shop/shopShared.jsx` | `/account` dashboard with 3×2 summary cards, tabs (`Overview`, `Submit New Request`, `My Requests`, `My Orders`, `My Event Bookings`, `Account Details`), recent requests/orders/event bookings, collaboration shortcut, non-wrapping status badges, and expired-session recovery |
| `src/pages/account/MyRequestsSection.jsx` | Owner-scoped request list, filters, detail view with full-width snapshot layout (`Proposal`, `Ownership note`), admin review notes/history, pending cancellation, and approved `SELL`/`SECOND_HAND` listing editor (`PUT /api/requests/:id/listing`) + `Visit product page →` link |
| `src/pages/account/EventBookingsSection.jsx` | User's booked events list (`GET /api/events/bookings`) with event dates, venue, ticket count, payment status, and direct payment/pass links (`/orders/:id`) |
| `src/components/common/SellingPricePreview.jsx`, `src/admin/pages/CommercePricing.jsx`, `kala-ka-kissa-backend/utils/commercePricing.js` | Live server-backed price breakdown & exact payout/GST split (e.g., `₹1,000` vendor + `₹100` commission + `₹55` GST on ₹1,100 + `₹100` delivery = `₹1,255` customer total) |
| `src/components/discover/events/EventsHero.jsx`, `EventsListing.jsx` | Syncs live events from `GET /api/events` on mount (so newly created admin events and booking updates appear immediately) and handles empty event lists safely |
| `src/admin/config/sidebarMenu.js`, `src/admin/AdminApp.jsx` | Removed `Sections & navbar` and raw JSON `Website Pages` section modules from the admin sidebar (`15` developer JSON modules) and redirected legacy `/site/sections` & `/pages/:page` routes cleanly |
| `src/admin/components/JsonFieldsEditor.jsx`, `ArtProductForm.jsx`, `CraftProductForm.jsx`, `ArtistProfileForm.jsx` | Replaced raw `JSON object`/`JSON array` textareas (`additional_information`, `achievements`, `socials`) with structured production key-value, list, and URL inputs |
| `src/admin/pages/EventForm.jsx`, `CommerceSettings.jsx` | Polished event labels, enabled on-site booking by default on new events, and added one-click `(Price + Commission) + GST` preset toggle in Commerce Settings |
| `src/admin/pages/RequestManagement.jsx` | Shows published Shop link, price, and stock when an approved sale request has a live listing |
| `kala-ka-kissa-backend/models/userRequestModel.js`, `artProductModel.js`, `craftProductModel.js`, `orderModel.js` | Auto-publishes approved `SELL`/`SECOND_HAND` requests to `ArtProduct`/`CraftProduct` (`vender_id: 1`, `sku: REQ-<id>`, `additional_information.ownerUserId`), stores link in `UserRequest.payload`, attaches live `listing` snapshot, allows checkout & public listing, and enforces owner + `reserved_stock` locks on listing updates without requiring a schema migration |
| `kala-ka-kissa-backend/controllers/userRequestController.js`, `routes/userRequestRoutes.js`, `utils/requestValidation.js`, `shared/apiEndpoints.js` | Added `PUT /api/requests/:id/listing` (`PUBLIC_ENDPOINTS.REQUEST_LISTING`) and `requestListingInput` validation |
| `src/pages/account/index.js` | Page export barrel |
| `src/context/AuthProvider.jsx` | Added `clearSession()` so expired (`401`) sessions can cleanly re-authenticate on `/login` |
| `src/App.jsx` | Added `/account` route, `/dashboard` → `/account`, and `/orders` → `/account?tab=orders` redirect |
| `src/pages/shop/OrderDetailPage.jsx` | Updated back-link to `/account?tab=orders` |
| `src/shared/navbar/AccountMenu.jsx` | Added `My Account`, `Submit a request`, `My requests`, and `My orders` (`/account?tab=orders`) links + `Log out` |
| `src/shared/navbar/Navbar.jsx` | Consolidated logged-in mobile link to `My Account` (`/account`) |
| `src/shared/navbar/DesktopDrawer.jsx` | Added `My Account` button in scrolled desktop drawer when logged in |
| `kala-ka-kissa-backend/server.js` | Removed compiled `dist/` admin SPA serving at `/admin` and `/` → `/admin/` redirect; `/api/admin/*` API routes remain active |

## Endpoints Used (from `src/admin/shared/apiEndpoints.js`)

- `GET /api/auth/me` & `POST /api/auth/logout` (existing `kkk_user` HTTP-only cookie session)
- `GET /api/request-types` — active request types only (dynamic IDs, `code`, `name`, `kind`, `description`)
- `GET /api/requests/options` — active painting/craft categories and active artists (`id`, `artist_name`, `work_type`)
- `POST /api/requests/images` — multipart `FormData` field `images` (1–6 JPEG/PNG/WebP files, max 5 MB each) → `{ images: ["/uploads/<uuid>.<ext>"] }`
- `POST /api/requests` — JSON submission with `Idempotency-Key` header → `201` (or `200` on identical key retry) `{ message, existing, row }`
- `GET /api/requests` — owner-scoped paginated history (`status`, `typeId`, `categoryKind`, `categoryId`, `period`, `from`, `to`, `page`) → `{ rows, total, page, limit: 10 }`
- `GET /api/requests/:id` — owner-scoped detail + `reviews` history
- `POST /api/requests/:id/cancel` — owner-only pending cancellation with `{ version }`
- `PUT /api/requests/:id/listing` — owner-only update for approved `SELL` / `SECOND_HAND` listings (`price`, `stock`, optional `title`, `about`, `size`, `material`, `condition`, `ownershipNote`, `images`, `active`; blocked for `BOOK_ARTIST`, `COLLABORATION`, `OTHER`, and rejects `stock < reserved_stock` with `409`)
- `GET /api/orders?page=...` — owner-scoped order history (links to `/orders/:id`)

## Request Payloads

All submissions include `typeId`, `title` (3–191), `message` (10–5000), `consent: true`, and `categoryKind` (`painting` | `craft` | `other`), plus optional/required `categoryId`:

- **`SELL`**: `categoryKind` (`painting` | `craft`), `categoryId`, `price` (`0.01`–`999999.99`, max 2 decimals), `quantity` (`1`–`1000`), `condition` (`NEW` | `HANDMADE`), optional `material`/`size`, `images` (1–6 uploaded `/uploads/<uuid>.(jpg|png|webp)` paths).
- **`SECOND_HAND`**: same sale fields + `condition` (`USED_GOOD` | `USED_FAIR` | `RESTORED`) + required `ownershipNote` (10–2000).
- **`BOOK_ARTIST`**: `artistId`, `scheduledDate` (`YYYY-MM-DD`, today or later in IST), `location` (2–500), `duration` (2–191), optional `categoryKind`/`categoryId`.
- **`COLLABORATION`**: `brandName` (2–191), `proposal` (10–5000), optional `website` (`http://` or `https://`), optional `artistId`, optional `categoryKind`/`categoryId`.
- **`OTHER`**: common fields + optional `categoryKind`/`categoryId`.

## Run & Verification Commands

In `kala-ka-kissa-backend`:
```powershell
Remove-Item -Recurse -Force .\dist, .\database\migrations\20261214140000_user_request_listings -ErrorAction SilentlyContinue
npm run test:unit
npm run test:requests
npm run dev
```

In `kala-ka-kissa`:
```powershell
npx eslint src/api/requests.js src/pages/account src/components/common/SellingPricePreview.jsx src/components/discover/events/EventsHero.jsx src/components/discover/events/EventsListing.jsx src/admin/AdminApp.jsx src/admin/config/sidebarMenu.js src/admin/components/JsonFieldsEditor.jsx src/admin/pages/ArtProductForm.jsx src/admin/pages/CraftProductForm.jsx src/admin/pages/ArtistProfileForm.jsx src/admin/pages/CommerceSettings.jsx src/admin/pages/EventForm.jsx src/admin/pages/RequestManagement.jsx src/admin/components/SidebarMenu.jsx src/pages/shop/OrderDetailPage.jsx src/App.jsx src/context/AuthProvider.jsx src/shared/navbar/AccountMenu.jsx src/shared/navbar/Navbar.jsx src/shared/navbar/DesktopDrawer.jsx
npm run build
npm run dev
```

## Remaining Limitations & Scope Notes

- **Account editing**: The backend exposes `GET /api/auth/me` only (read-only safe user fields `id`, `name`, `email`, `role`, `status`); there is no profile/password update endpoint, so `Account Details` displays the verified profile as read-only and directs users to `/enquire`.
- **Approval semantics**: Approving `SELL` / `SECOND_HAND` requests publishes the artwork to `ArtProduct` / `CraftProduct` under platform management (`vender_id: 1`, `owner_user_id: userId`) and enables owner price/stock updates without creating an admin/vendor account; `BOOK_ARTIST` and `COLLABORATION` approvals remain review records handled separately (no calendar slot reservation or payout automation).
- **Orders summary**: `GET /api/orders` returns overall `total` without per-status query filtering, so the dashboard displays the exact overall `totalOrders` count rather than extrapolating per-status order counts from page 1.
- **Verification status in this session**: Code was written and statically inspected against ESLint rules and backend contracts; shell build/lint/browser runtime checks could not execute in this session because the session's configured Command Working Directory (`c:\Users\Admin\Desktop\Exam Campus`) does not exist on disk.
