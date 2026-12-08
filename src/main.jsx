// Load only the app needed for this URL, so AdminLTE CSS never reaches the public website.
if (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')) {
  import('./admin/main.jsx')
} else {
  // Admin-managed content must be in place before `src/data/*` modules are evaluated,
  // so it is fetched first (max ~6 s, then built-in data is used) and the site imported after.
  import('./api/contentStore')
    .then(({ preloadContent }) => preloadContent())
    .catch((error) => console.warn('[content] preload failed, using built-in data', error))
    .finally(() => import('./publicEntry.jsx'))
}
