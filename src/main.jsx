import { showsLaunchScreen } from './shared/launch'

// Load only the app needed for this URL, so AdminLTE CSS never reaches the public website.
function showStartupError(error) {
  console.error('Application startup failed:', error)
  const root = document.getElementById('root')
  if (!root) return
  const message = document.createElement('p')
  message.setAttribute('role', 'alert')
  message.textContent = 'This page could not load. Please reload the page and try again.'
  const retry = document.createElement('button')
  retry.textContent = 'Reload page'
  retry.onclick = () => window.location.reload()
  root.replaceChildren(message, retry)
}

if (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')) {
  import('./admin/main.jsx').catch(showStartupError)
} else if (showsLaunchScreen(window.location.pathname)) {
  // Home page before the launch: only the launch screen shows, which needs no website
  // content, so skip the content download and show it straight away. At the launch
  // moment the page reloads (see App.jsx) and takes the path below.
  import('./publicEntry.jsx').catch(showStartupError)
} else {
  // Admin-managed content must be in place before `src/data/*` modules are evaluated,
  // so it is fetched first (max ~6 s, then built-in data is used) and the site imported after.
  import('./api/contentStore')
    .then(({ preloadContent }) => preloadContent())
    .catch((error) => console.warn('[content] preload failed, using built-in data', error))
    .then(() => import('./publicEntry.jsx'))
    .catch(showStartupError)
}
