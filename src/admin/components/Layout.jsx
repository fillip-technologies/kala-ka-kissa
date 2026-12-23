import { ADMIN_ENDPOINTS, APP_CONFIG } from '../shared/apiEndpoints.js';
import { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import SidebarMenu from './SidebarMenu.jsx';
import { api } from '../api.js';
import { findPage, menuFor } from '../config/sidebarMenu.js';
import logo from '../../assets/logo-light.png';

export default function Layout({ account, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const { pathname } = useLocation();
  const menu = useMemo(() => menuFor(account.role), [account.role]);
  const { section, page } = findPage(menu, pathname);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  // What is waiting, for the counts on the tabs. Checked on each page change and every minute.
  useEffect(() => {
    let live = true;
    const load = () => api(ADMIN_ENDPOINTS.ROOT + '?period=today')
      .then((data) => { if (live) setPending(data.pending); })
      .catch(() => { /* Counts are a hint; each page reports its own errors. */ });
    load();
    const timer = setInterval(load, 60000);
    return () => { live = false; clearInterval(timer); };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  async function logout() {
    try {
      await onLogout();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={'ledger' + (menuOpen ? ' is-menu-open' : '')}>
      <a className="skip-link" href="#sheet">Skip to page</a>
      <header className="ledger-bar">
        <button type="button" aria-expanded={menuOpen} aria-controls="cover" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <span>{page?.label || 'Kala Ka Kissa'}</span>
      </header>
      <aside className="cover" id="cover">
        <Link to="/" className="cover-logo" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="" width="52" height="52" />
          <span>Kala Ka Kissa</span>
        </Link>
        <nav aria-label="Sections">
          <SidebarMenu menu={menu} current={section} currentPage={page} pending={pending} onNavigate={() => setMenuOpen(false)} />
        </nav>
        <div className="cover-foot">
          {account.username && <span>{account.username}</span>}
          <a href={APP_CONFIG.websiteOrigin}>View website</a>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </aside>
      {menuOpen && <button type="button" className="ledger-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="sheet" id="sheet" tabIndex={-1}>
        <div className="sheet-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <Outlet context={{ account }} />
        </div>
      </main>
    </div>
  );
}
