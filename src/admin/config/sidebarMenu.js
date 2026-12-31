// Admin navigation: each section is a dropdown in the sidebar (a plain link when it has one page).
//   { label, pages: [{ label, url, superadmin?, count? }], superadmin? }
// `superadmin: true` hides a section or page from vendor accounts.
// `count` names the field in the dashboard's `pending` totals that is waiting on the admin.
export const sidebarMenu = [
  { label: 'Overview', pages: [{ label: 'Overview', url: '/' }] },
  { label: 'Live Chat', pages: [{ label: 'Live Chat', url: '/chat', count: 'chatUnread' }] },
  {
    label: 'Orders',
    pages: [
      { label: 'Orders', url: '/commerce/orders?queue=fulfillment', count: 'fulfillment' },
      { label: 'Payments', url: '/commerce/payments' },
      { label: 'Event bookings', url: '/event-bookings', superadmin: true },
    ],
  },
  {
    label: 'Approvals',
    superadmin: true,
    pages: [
      { label: 'Customer requests', url: '/requests', count: 'requests' },
      { label: 'Users & KYC', url: '/users', count: ['kyc', 'profile'] },
      { label: 'Artist content', url: '/creator-submissions', count: 'content' },
    ],
  },
  {
    label: 'Opportunities',
    superadmin: true,
    pages: [
      { label: 'All opportunities', url: '/site/opportunities' },
      { label: 'Artists applying', url: '/site/inbox/applications', count: 'applications' },
      { label: 'To publish', url: '/site/inbox/submissions', count: 'submissions' },
    ],
  },
  {
    label: 'Messages',
    superadmin: true,
    pages: [
      { label: 'Enquiries', url: '/site/inbox/enquiries' },
      { label: 'Feedback', url: '/site/inbox/feedback' },
    ],
  },
  {
    label: 'Products',
    pages: [
      { label: 'Paintings', url: '/art_products' },
      { label: 'Crafts', url: '/craft_products' },
      { label: 'Stock', url: '/commerce/inventory' },
      { label: 'Painting categories', url: '/art_category' },
      { label: 'Craft categories', url: '/craft_categories' },
    ],
  },
  {
    label: 'Artists',
    pages: [
      { label: 'Profiles', url: '/artist_profiles' },
      { label: 'Stories', url: '/artist_stories' },
    ],
  },
  {
    label: 'Events & news',
    pages: [
      { label: 'Exhibitions & events', url: '/site/events' },
      { label: 'Street podcasts', url: '/site/podcasts' },
      { label: 'Art news', url: '/site/news', superadmin: true },
    ],
  },
  {
    label: 'Website',
    superadmin: true,
    pages: [
      { label: 'Homepage banners', url: '/content/banners' },
      { label: 'Homepage crafts', url: '/content/crafts' },
      { label: 'About page', url: '/cms/about' },
      { label: 'Media library', url: '/media' },
    ],
  },
  {
    label: 'Accounts',
    pages: [
      { label: 'Reports', url: '/commerce/reports' },
      { label: 'Price calculator', url: '/commerce/preview' },
      { label: 'Audit history', url: '/commerce/history' },
    ],
  },
  {
    label: 'Settings',
    superadmin: true,
    pages: [
      { label: 'AI Auto-Reply', url: '/ai-settings' },
      { label: 'Commerce settings', url: '/commerce/settings' },
      { label: 'Request types', url: '/request-types' },
    ],
  },
];

const pathOf = (url) => url.split('?')[0];
const matches = (pathname, url) => pathname === pathOf(url) || (pathOf(url) !== '/' && pathname.startsWith(pathOf(url) + '/'));

export function menuFor(role) {
  const allowed = (entry) => !entry.superadmin || role === 'superadmin';
  return sidebarMenu
    .filter(allowed)
    .map((section) => ({ ...section, pages: section.pages.filter(allowed) }));
}

export function findPage(menu, pathname) {
  for (const section of menu) {
    const page = section.pages.find((item) => matches(pathname, item.url));
    if (page) return { section, page };
  }
  return {};
}

export function pendingCount(page, pending) {
  return [page.count || []].flat().reduce((sum, key) => sum + (Number(pending?.[key]) || 0), 0);
}
