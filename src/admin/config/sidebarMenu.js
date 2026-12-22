// Admin sidebar structure.
//   { label, url, icon }          → a single link
//   { key, label, icon, items }   → a dropdown group; items are [label, url]
// `superadmin: true` hides the entry (or group) from vendor accounts.
export const sidebarMenu = [
  { label: 'Dashboard', url: '/', icon: 'home' },
  { label: 'Enquiries', url: '/site/inbox/enquiries', icon: 'mail', superadmin: true },
  { label: 'Feedback', url: '/site/inbox/feedback', icon: 'star', superadmin: true },
  {
    key: 'orders',
    label: 'Orders & Sales',
    icon: 'cart',
    items: [
      ['Orders & history', '/commerce/orders'],
      ['Payment history', '/commerce/payments'],
      ['Reports & accounting', '/commerce/reports'],
      ['GST & commission preview', '/commerce/preview'],
      ['Audit history', '/commerce/history'],
    ],
  },
  {
    key: 'products',
    label: 'Products',
    icon: 'box',
    items: [
      ['Paintings', '/art_products'],
      ['Painting categories', '/art_category'],
      ['Craft products', '/craft_products'],
      ['Craft categories', '/craft_categories'],
      ['Inventory', '/commerce/inventory'],
    ],
  },
  {
    key: 'artists',
    label: 'Artists',
    icon: 'brush',
    items: [
      ['Artist profiles', '/artist_profiles'],
      ['Stories of artists', '/artist_stories'],
    ],
  },
  { label: 'Content Approvals', url: '/creator-submissions', icon: 'star', superadmin: true },
  {
    key: 'opportunities',
    label: 'Opportunities',
    icon: 'star',
    superadmin: true,
    items: [
      ['Artist opportunities', '/site/opportunities'],
      ['Submissions', '/site/inbox/submissions'],
      ['Applications', '/site/inbox/applications'],
    ],
  },
  {
    key: 'content',
    label: 'Events & News',
    icon: 'calendar',
    items: [
      ['Exhibitions & events', '/site/events'],
      ['Event bookings & payments', '/event-bookings', true],
      ['Street podcasts', '/site/podcasts'],
      ['Art news', '/site/news', true],
    ],
  },
  {
    key: 'homepage',
    label: 'Homepage',
    icon: 'image',
    superadmin: true,
    items: [
      ['Banners', '/content/banners'],
      ['Craft strip', '/content/crafts'],
    ],
  },
  {
    key: 'cms',
    label: 'CMS',
    icon: 'pages',
    superadmin: true,
    items: [['About page', '/cms/about']],
  },
  {
    key: 'requests', label: 'Customer Requests', icon: 'mail', superadmin: true,
    items: [['All requests', '/requests']],
  },
  {
    key: 'request-types', label: 'Request Types', icon: 'pages', superadmin: true,
    items: [['Manage request types', '/request-types'], ['Create request type', '/request-types/create']],
  },
  {
    key: 'settings',
    label: 'Settings & Users',
    icon: 'gear',
    superadmin: true,
    items: [
      ['Users & KYC approval', '/users'],
      ['Commerce settings', '/commerce/settings'],
      ['Media library', '/media'],
    ],
  },
];
