# Kala Ka Kissa — Website Planning

> Status: planning only. Nothing in this document is built yet unless marked ✅.
> Last updated: 2026-11-13

---

## 1. Client Requirements (summary)

| Ref | Module | What it needs |
|---|---|---|
| 2.1 | **Paintings & Art Gallery** | Original handmade paintings & artworks · details, images, pricing, artist info · Add to Cart & Buy Now · categories & search filters |
| 2.2 | **Art & Crafts Marketplace** | Paintings, handmade crafts, other art products · categories, pricing, descriptions, stock management · future: art prints & new categories |
| 2.3 | **Stories of Artists** | Interviews, biographies, journeys, struggles, creative process · articles with images & videos · managed from Admin Dashboard |
| 2.4 | **Art News** | Industry news, announcements, developments · category-wise publishing · individual article pages |
| 2.5 | **Exhibitions & Events** | Exhibitions, workshops, art fairs, competitions, cultural events · dates, venues, descriptions · registration / enquiry links |
| 2.6 | **Street Podcasts** | Artist interviews, street conversations, video podcasts · embedded YouTube · descriptions & categories |
| 2.7 | **Artist Opportunities** | For visual artists, painters, craft artists, musicians, dancers, theatre artists, actors, photographers, filmmakers, poets, etc. · exhibitions, auditions, open calls, competitions, performances, workshops, collaborations · details, eligibility, deadlines, application instructions |
| 2.8 | **Submit Your Work / Opportunity** | Submission forms for artists & event organisers · admin review & approval before publishing · submission status in Admin Dashboard |
| 2.9 | **Artist Profiles** | Name, bio, location, portfolio · artwork showcase, achievements, social links |

---

## 2. Homepage Flow

**Story arc:** Brand → Commerce → People → Community → Action.
Each section is a *teaser* with a **"View all →"** link to its full page.

| # | Section | Req. | Content | Background | Status |
|---|---|---|---|---|---|
| 1 | **Hero** | — | Brand intro | Image | ✅ Done |
| 2 | **Marquee Strips** | — | Brand energy | White | ✅ Done |
| 3 | **Story Statement** | — | Brand belief, scroll-darkening text | Canvas | ✅ Done |
| 4 | **Six Kisse (Crafts)** | 2.2 | Art forms, pinned horizontal scroll | Canvas | ✅ Done — *cards should link to category pages* |
| 5 | **The Gallery / Bazaar** | 2.1 + 2.2 | Tabs: Paintings · Crafts · Prints (coming soon) · 6–8 artwork cards (image, title, artist, price, hover → Add to Cart / Buy Now) | White | ✅ Done (`Bazaar.jsx`, placeholder data) |
| 6 | **Artist Spotlight** | 2.3 + 2.9 | 1 large feature (portrait, quote, short journey, "Read story" + "View profile") + 3 smaller story cards | Canvas | ✅ Done (`ArtistSpotlight.jsx`, placeholder data) |
| 7 | **Street Podcasts** | 2.6 | Featured episode (thumbnail → YouTube loads on click) + 3 episodes with category tags | Warm white | ✅ Done (`StreetPodcasts.jsx`, placeholder data — add real `youtubeId`s) |
| 8 | **Exhibitions & Events** | 2.5 | 3–4 upcoming events: big date block, type tag, venue, Register / Enquire | Canvas | ✅ Done (`ExhibitionsEvents.jsx`, ticket cards, placeholder data) |
| 9 | **Artist Opportunities** | 2.7 | 4–5 listings: discipline tag, type, deadline countdown ("Closes in 5 days"), Apply | White | ✅ Done (`ArtistOpportunities.jsx`, placeholder data) |
| 10 | **Submit Your Work CTA** | 2.8 | Split CTA: *"I'm an artist"* → submit work · *"I'm an organiser"* → post opportunity | Canvas | ✅ Done (`SubmitWork.jsx`, expanding panels + animated steps) |
| 11 | **Art News** | 2.4 | 3 latest articles with category tags | Warm white | ✅ Done (`ArtNews.jsx` — ticker + lead story + headlines) |
| 12 | **Newsletter + Footer** | — | Email signup, links, socials | Light (canvas) | ✅ Done (`Footer.jsx`, on every page — newsletter removed at client request) |

### Why this order
- **Commerce right after brand intro (5)** — sales are the revenue driver.
- **People before calendar (6–7)** — artist stories & podcasts build trust and emotion before listings.
- **Opportunities → Submit (9 → 10)** — artists who read opportunities can act immediately.
- **Motion rhythm** — only the Crafts section is pinned. All other sections use lighter reveal animations so the page doesn't feel heavy.
- **Background rhythm** — alternate canvas / white / dark / terracotta so sections feel distinct.

### Optional merge (if homepage feels too long)
Combine **Events (8)** and **News (11)** into one tabbed section: **"What's Happening"**.

---

## 3. Site Map / Routes

| Route | Page | Req. |
|---|---|---|
| `/` | Home | — |
| `/about` | About Us — ✅ Hero (`AboutHero.jsx`) · ✅ Our Story (`OurStory.jsx`, sticky image + 3 chapters) · ✅ Founder note + team (`FounderNote.jsx`, polaroids + letter + team strip, demo content) · ✅ What we believe (`OurValues.jsx`, 3D flip cards rising off a table) · ✅ Mission & Vision (`MissionVision.jsx`, arched image cards) · ✅ Join the kissa (`JoinKissa.jsx`, image-filled headline + 3 role cards); data in `data/about.js` | — |
| `/shop` | Gallery + Marketplace (categories, filters, search) | 2.1, 2.2 |
| `/shop/:id` | Artwork / product detail (images, price, artist, stock, Add to Cart, Buy Now) | 2.1, 2.2 |
| `/cart` | Cart | 2.1 |
| `/checkout` | Checkout & payment | 2.1 |
| `/crafts` | Shop Crafts (client: "Art & Crafts Marketplace", crafts only — paintings stay on `/paintings`) — ✅ Hero (`components/explore/crafts/CraftsHero.jsx`, round pottery photo + hanging kraft price tags per category); data in `data/crafts.js` · ✅ Product grid (`CraftsProducts.jsx` + `CraftCard.jsx`: category pills w/ counts + Art prints "Soon", search, price chips, in-stock, sort; `?category=` from hero tags; 14 placeholder products cropped from the About panorama) · ✅ Curated edits (`CraftsEdits.jsx`, bento of 4 gift/theme collections → `?edit=` filters the grid) · ✅ `/crafts/:slug` product page (`components/explore/crafts/detail/`: `CraftDetail` — photos + zoom, price, stock, quantity, Buy now / Add to cart, made-by link, details, care; `CraftSuggestions`; `getCraftBySlug` in `data/crafts.js`) | 2.2 |
| `/artists` | Artist Profiles — ✅ Hero (`components/explore/artists/ArtistsHero.jsx`, text + three endlessly scrolling portrait columns) · ✅ Artist grid (`ArtistsDirectory.jsx`: simple cards — photo, name, designation, View profile; 4 per row; art-form tabs + search); data in `data/artistProfiles.js` | 2.9 |
| `/artists/:slug` | ✅ Artist profile — `components/explore/artists/detail/`: `ArtistIntro` (portrait, name, quote, bio, stats, commission, socials) · `ArtistPortfolio` (work grid + achievements) · `ArtistMore` (their paintings for sale + more artists); `getArtistBySlug` in `data/artistProfiles.js` | 2.9 |
| `/stories` | Stories of Artists — ✅ Hero (`components/discover/stories/StoriesHero.jsx`, headline + stats beside a fanned stack of the 5 newest story covers that auto-shuffles every 6s with a numbered index + progress bar, arrows; pauses on hover) · ✅ All stories (`StoriesListing.jsx` + `StoryCard.jsx`, `#all-stories`: kind tabs w/ counts, Films only toggle, search; simple cards — cover, kind · length, title, excerpt, artist + date; 3 per row); data in `data/stories.js` (`STORIES_LIST`, `STORY_KINDS`, ⚠️ 7 demo stories added). Navbar Discover → Stories now links here | 2.3 |
| `/stories/:slug` | ✅ Story article — `components/discover/stories/detail/`: `StoryHeader` (magazine cover: back link + kind · No. xx, huge centred title with word-by-word rise, standfirst, wide 21:9 photo that opens out to full width + zooms out on scroll, rotating "Kala Ka Kissa story" stamp, big play button → YouTube via `youtubeId` else "Film coming soon", centred facts row) · `StoryArticle` (sticky "In this story" chapters that track the scroll + % read, artist, copy link; drop cap, numbered chapter heads, centred pull quote, parallax photo, staggered 3-photo studio strip; reading-progress bar) · `StoryArtistBand` (canvas, "Meet the artist": portrait + 2 tilted work photos, name, quote, bio, years/works, View profile + Commission) · `StoryMore` (warm white: Next story banner + 3 more, same kind first); `getStoryBySlug` / `getRelatedStories` / `getNextStory` in `data/stories.js` (⚠️ templated placeholder body) | 2.3 |
| `/news` | News listing (category filter) | 2.4 |
| `/news/:slug` | News article | 2.4 |
| `/events` | Exhibitions & Events — ✅ Hero (`components/discover/events/EventsHero.jsx`: "the calendar" (light, no dark overlays): left headline, copy, CTAs and a "Selected date" event card (photo + On now / status, type, title, dates, venue, price, Register / Enquire); right a big month calendar card — event start days filled with the event photo (day chip + short title), days a multi-day event is still running tinted terracotta, today ringed, past days faded; Nov / Dec / Jan tabs + arrows, opens on the busiest month, cells pop in; hover / tap an event day to show it on the left; legend + stats) · ✅ All events (`EventsListing.jsx`, `#all-events`, canvas: "Pick your evening." — kind tabs w/ counts, city select, Free only toggle, search; results grouped by start month with serif month headings + counts, 3-up grid of the homepage `EventCard`; empty state); helpers `EVENTS_BY_DATE`, `isOnNow`, `EVENTS_STATS` in `data/events.js`. Navbar Discover → Exhibitions & Events links here | 2.5 |
| `/events/:id` | Event detail (date, venue, register / enquire) | 2.5 |
| `/podcasts` | Street Podcasts — ✅ Hero (`components/discover/podcasts/PodcastsHero.jsx`, "the record": headline "Hear it from the street.", CTAs, series chips, stats (episodes, hours, series) | episode photo as a square sleeve with a terracotta vinyl (grooves, artwork label) that slides out and spins; "Now playing" card with sound bars, Play (YouTube if `youtubeId`, else `#episodes`), mini-sleeve switcher — switching slides the record back in and out) · ✅ All episodes (`PodcastsListing.jsx` + `EpisodeCard.jsx`, `#episodes`, canvas: "Pull up a chair." — series tabs w/ counts, sort (newest / oldest / shortest), search; simple 16:9 episode cards — Ep. no., length, play (YouTube in place if `youtubeId`, else "Video coming soon"), series · date, title, description, guest; 3 per row; ⚠️ 3 demo episodes added in `data/podcasts.js`). Navbar Discover → Street Podcasts links here | 2.6 |
| `/opportunities` | Artist Opportunities — ✅ Hero (`components/opportunities/artist-opportunities/OpportunitiesHero.jsx`, split-flap "Now open" board of open calls, soonest first) · ⏳ listings with filters | 2.7 |
| `/opportunities/:slug` | ✅ Opportunity detail — `components/opportunities/artist-opportunities/detail/`: `OpportunityOverview` (about, what you get, who can apply, steps; sticky countdown + facts + Apply now) · `ApplyForm` (#apply, on-page form, prefilled when logged in, reference no.; ⚠️ simulated submit) · `OpportunityMore` | 2.7 |
| `/paintings` | Shop Paintings (client: "Paintings & Art Gallery") — ✅ Hero (`PaintingsHero.jsx`, salon wall of hanging frames + style chips + stats); ✅ All paintings (`PaintingsCollection.jsx` + `PaintingCard.jsx`, sticky filter bar: style chips w/ counts, search, sort, available-only; masonry wall; `?style=` preselects); components live in `components/explore/paintings/`; data in `data/paintings.js` | 2.1 |
| `/gallery`, `/gallery/:slug` | Old addresses — redirect to `/paintings` | — |
| `/paintings/:slug` | ✅ Painting detail — `components/explore/paintings/detail/`: `PaintingDetail` (views + hover zoom + to-scale wall preview, sticky buy panel, specs, trust, accordions) · `PaintingStory` (artist) · `PaintingSuggestions` (ranked by style → artist → price, `getSuggestions` in `data/paintings.js`) | 2.1 |
| `/enquire` | ✅ Enquire — hero + 4 image topic cards (`EnquireHero.jsx`) · full form (`EnquiryForm.jsx`, `?topic=` preselects a chip) · FAQ accordion (`EnquireFaq.jsx`); data in `data/enquire.js`. Navbar "Enquire", footer "Contact" and event Enquire buttons link here | — |
| `/login`, `/signup` | ✅ Log in (+ forgot password) / Sign up (role: art lover · artist · organiser, password strength) — `pages/auth/`, `components/auth/`; `AuthProvider` + `useAuth` in `context/` (⚠️ simulated, no backend; navbar `AccountMenu`) | — |
| `/opportunities/submit` | Submit an Opportunity (organisers) — ✅ Hero (`components/opportunities/submit-opportunity/SubmitOpportunityHero.jsx`, "broadcast": centred headline + CTA, 10 artist chips orbit on a stadium track with depth fade + ripples, rotating "just applied" toast; mobile = two drifting chip rows) · ✅ Listing form (`SubmitOpportunityForm.jsx`, `#submit-form`: horizontal form — sticky horizontal progress bar (scroll-tracked steps with done ticks, mini live preview, completeness %) above four part cards 01 Basics → 02 Details → 03 Date & place → 04 About you whose questions are rows (numbered serif question + hint on the left, underline field / icon option cards on the right; stacks on mobile), then 05 Review & send card with the real `OpportunityCard`, part checklist, consent and error summary; validates everything on send and scrolls to the first problem, cover upload; success = reference no. + Submitted / In review / Live; ⚠️ simulated submit, contact prefilled when logged in) · ✅ Organiser stories (`SubmitOpportunityStories.jsx`, `#organiser-stories`: "Calls that found their artists" — featured image story with results + organiser quote, two image cards that reveal their quote on hover, count-up numbers strip; clip-reveal photos; ⚠️ placeholder stories & numbers); data in `data/submitOpportunity.js`. Navbar, Opportunities hero, homepage Submit panel and About organiser card link here | 2.8 |
| `/submit` | Submit your work (artists) | 2.8 |
| `/admin/*` | Admin Dashboard (content, products, stock, submission approvals) | 2.3, 2.8 |

### Navbar
**Shop · Artists · Stories · Events · Opportunities · Podcasts** + cart icon. Keep **Explore** as the main button.

---

## 4. Build Approach

1. **Mock data first** — `src/data/` (artworks, artists, stories, news, events, podcasts, opportunities), shaped like the future API response so switching to the real backend only changes the data source.
2. **Reusable cards** — `ArtworkCard`, `StoryCard`, `EventCard`, `OpportunityCard`, `PodcastCard`, `NewsCard`. Used on both homepage teasers and full pages.
3. **Cart** — React context, saved to `localStorage` for now.
4. **Shared design tokens** — canvas texture (`src/constants/canvasTexture.js`), colours (`src/constants/theme.js`), GSAP presets (`src/animations/`).
5. **Build order**
   1. Homepage sections 5 → 12
   2. Shop + product detail + cart
   3. Artist profiles + stories
   4. Events, opportunities, podcasts, news pages
   5. Submit forms
   6. Backend + Admin Dashboard + payments

### Draft data shapes

```js
// Artwork / Product
{ id, slug, title, type: 'painting' | 'craft' | 'print', category, images: [],
  price, currency: 'INR', stock, medium, size, year, description, artistId, featured }

// Artist
{ id, slug, name, discipline, location, bio, portrait, achievements: [],
  socials: { instagram, youtube, website }, artworkIds: [] }

// Story
{ id, slug, title, artistId, excerpt, cover, body, videoUrl, publishedAt, tags: [] }

// News
{ id, slug, title, category, cover, excerpt, body, publishedAt }

// Event
{ id, title, type: 'exhibition' | 'workshop' | 'fair' | 'competition' | 'cultural',
  startDate, endDate, venue, city, description, cover, registerUrl, enquiryEmail }

// Podcast
{ id, title, youtubeId, category, description, guestArtistId, publishedAt }

// Opportunity
{ id, title, disciplines: [], type: 'exhibition' | 'audition' | 'open-call' |
  'competition' | 'performance' | 'workshop' | 'collaboration',
  organiser, eligibility, deadline, location, description, howToApply, applyUrl }

// Submission
{ id, kind: 'artwork' | 'opportunity', submittedBy, payload, status: 'pending' | 'approved' | 'rejected', createdAt }
```

---

## 5. Open Questions for the Client

- [ ] **Backend & Admin Dashboard** — custom build (e.g. Node + database) or headless CMS (Sanity / Strapi)? The 2.8 approval flow depends on this.
- [ ] **Payment gateway** — Razorpay (common in India)? Cash on delivery as well?
- [ ] **Who sells** — only Kala Ka Kissa, or can artists list their own work (multi-vendor)? Affects stock management and payouts.
- [ ] **Shipping** — flat rate, by weight, or by location? Delivery regions?
- [ ] **Content** — are real artwork photos, prices, and artist bios available, or use placeholders for now?
- [ ] **Accounts** — do buyers / artists need login (order history, submission status), or guest checkout only?
- [ ] **Languages** — English only, or Hindi too?
