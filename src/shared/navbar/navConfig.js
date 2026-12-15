// Navbar menu structure.
// Links point to homepage sections for now; switch `to` to real page routes
// (e.g. '/shop', '/stories') once those pages are built.
import { fromSite } from '../../api/contentStore'

const DEMO_NAV_ITEMS = [
  { type: 'link', label: 'About Us', to: '/about' },
  {
    type: 'menu',
    label: 'Explore',
    items: [
      { label: 'Shop Paintings', desc: 'Original handmade paintings', to: '/paintings', icon: 'palette' },
      { label: 'Pre-loved Paintings', desc: 'Paintings ready for a second home', to: '/paintings/pre-loved', icon: 'tag' },
      { label: 'Shop Crafts', desc: 'Handmade crafts and art products', to: '/crafts', icon: 'bag' },
      { label: 'Artist Profiles', desc: 'Meet the makers behind the work', to: '/artists', icon: 'user' },
    ],
  },
  {
    type: 'menu',
    label: 'Discover',
    items: [
      { label: 'Stories of Artists', desc: 'Journeys, struggles & creative process', to: '/stories', icon: 'book' },
      { label: 'Exhibitions & Events', desc: 'Shows, workshops & art fairs', to: '/events', icon: 'calendar' },
      { label: 'Street Podcasts', desc: 'Conversations from the street', to: '/podcasts', icon: 'mic' },
    ],
  },
  {
    type: 'menu',
    label: 'Opportunities',
    items: [
      { label: 'Artist Opportunities', desc: 'Open calls, auditions & competitions', to: '/opportunities', icon: 'star' },
      { label: 'Submit an Opportunity', desc: 'List an event or open call', to: '/opportunities/submit', icon: 'plus' },
      { label: 'Collaborate with Us', desc: 'Brands, venues, schools & media', to: '/collaborate', icon: 'handshake' },
    ],
  },
]

const DEMO_NAV_CTA = { label: 'Enquire', to: '/enquire' }

// Admin-editable (site section "navigation") — the values above are the fallback
export const NAV_ITEMS = fromSite('navigation', 'items', DEMO_NAV_ITEMS)
export const NAV_CTA = fromSite('navigation', 'cta', DEMO_NAV_CTA)
