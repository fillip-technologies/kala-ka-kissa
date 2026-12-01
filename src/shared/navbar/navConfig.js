// Navbar menu structure.
// Links point to homepage sections for now; switch `to` to real page routes
// (e.g. '/shop', '/stories') once those pages are built.
export const NAV_ITEMS = [
  { type: 'link', label: 'About Us', to: '/about' },
  {
    type: 'menu',
    label: 'Explore',
    items: [
      { label: 'Shop Paintings', desc: 'Original handmade paintings', to: '/paintings', icon: 'palette' },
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
    ],
  },
]

export const NAV_CTA = { label: 'Enquire', to: '/enquire' }
