# Kala Ka Kissa — API Integration Status

> Last updated: **2026-12-08** · Backend: `kala-ka-kissa-backend` (Express + Prisma, port 3000) · Website: `kalakakissa` (Vite, port 5173, proxies `/api` → 3000)

**Status** — 🟢 done · 🟡 built, needs setup or testing · 🔴 pending

---

## 1. Pending work

### 1.1 Not connected yet (code)

| # | Item | What happens now | What to do |
|---|---|---|---|
| P1 | 🔴 Password reset | “Forgot password” only pretends to send an email | Backend needs a reset endpoint + email sending; then wire `requestPasswordReset` in `context/AuthProvider.jsx`. Or remove the link |
| P2 | 🔴 Images on About (hero, Join), Login and Signup | Admin text edits show, image edits don’t | Read the `images` field of `page-about-about-hero`, `page-about-join-kissa`, `page-login-login-page`, `page-signup-signup-page` |
| P3 | 🔴 `painting-frames` and `craft-edits` admin sections | Edits don’t show on the website | Wire into `data/paintings.js` (hero frames) and `data/crafts.js` (curated edits) |
| P4 | 🔴 Two sentences on the application success message | Not editable from the admin | `text17`, `text18` of `page-opportunities-apply-form` in `ApplyForm.jsx` |

### 1.2 Built, needs setup

| # | Item | State | What to do |
|---|---|---|---|
| S1 | 🟡 Online payment | No gateway is enabled, so no order can be paid from the website. Real payment is untested | Admin → Settings & Users → Commerce settings: enable a gateway and add its keys (start with test keys) |
| S2 | 🟢 Delivery | Currently available (checked with pincode 302001) | Confirm the shipping charge and areas are what you want |

### 1.3 Built, needs testing

| # | Item |
|---|---|
| T1 | 🟡 Enquiry, opportunity application and opportunity submission forms: re-test since their texts became admin-editable |
| T2 | 🟡 Shop flow (bag → checkout → order → cancel): each step has passed, but not in one clean run |
| T3 | 🟡 Admin sidebar with a vendor account (only superadmin was tested) |

### 1.4 Housekeeping

| # | Item |
|---|---|
| H1 | **Change the secrets** that were in the `.env` file committed to GitHub earlier (database, login secret, admin password, commerce key). They are still readable in the history |
| H2 | Commit the backend changes for the Enquiries page (`controllers/enquiryController.js`, `models/enquiryModel.js`) |
| H3 | Delete test data from the local database (`e2e-…@example.com` users, enquiry, application, submission, test orders) |
| H4 | Remove unused files that came with the merge, after agreeing with the team: `src/services/`, `src/pages/Commerce.jsx`, `src/pages/commerce.css`, `src/pages/ContentDetailPage.jsx`, `src/components/common/DataSection.jsx`, `src/context/PublicDataProvider.jsx`, `public-data-context.js`, `usePublicData.js`, `tests/` |
| H5 | `README.md` and `BACKEND_SETUP.md` describe the other integration; update them |
| H6 | The admin code exists twice (`kalakakissa/src/admin` and the backend project). Keep one |

**Suggested order:** H1 → S1 → T1, T2 → P2, P3, P4 → P1 → the rest.

---

## 2. Done

| Area | Status | Where |
|---|---|---|
| Website login, signup, logout | 🟢 | `context/AuthProvider.jsx` |
| Catalogue: paintings, crafts, artists, stories | 🟢 | `data/*.js` through `api/contentStore.js` |
| Events, podcasts, news, opportunities, homepage banner and crafts | 🟢 | same |
| **News list, news article and event detail pages** (`/news`, `/news/:slug`, `/events/:slug`) | 🟢 | `pages/news/`, `pages/events/EventDetailPage.jsx` |
| Page texts, navbar, footer, About/Enquire/Submit content, contact details | 🟢 | `useSection()`, `fromSite()` |
| Enquiry, application and submission forms | 🟢 | `api/forms.js` |
| Shop: bag, stock correction, checkout, My orders, payment hand-off | 🟢 code · see S1 | `api/commerce.js`, `pages/shop/` |
| Admin: Enquiries inbox, grouped sidebar | 🟢 | `src/admin/` |

### How it works
- Content is loaded once when the website opens (`api/contentStore.js`). An admin change shows after a page refresh.
- If the backend can’t be reached, pages fall back to the built-in demo content, so they never go blank.
- Detail pages use the lists already loaded; the single-item APIs (`/paintings/:slug` etc.) are not needed.
- Product, artist and story addresses are numeric (`/paintings/12`); events, podcasts, news and opportunities use text.
- Podcasts have no detail page, and nothing links to one.

---

## 3. Progress log
- 2026-12-08 — Website login/signup/logout wired to `/api/auth/*`.
- 2026-12-08 — Home hero and section texts wired; verified by editing in the admin.
- 2026-12-08 — Forms, catalogue and content lists, all page texts, navbar and footer connected.
- 2026-12-08 — Cart, checkout and orders built.
- 2026-12-08 — Admin Enquiries page rebuilt; sidebar grouped.
- 2026-12-08 — News and event detail pages added and tested in the browser.
