import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { sidebarMenu } from '../config/sidebarMenu.js';
import { api } from '../api.js';
import { ADMIN_ENDPOINTS } from '../shared/apiEndpoints.js';

const ICONS = {
  home: 'M3 11 12 4l9 7M5 10v10h14V10',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  cart: 'M3 4h2l2.4 11h10.2L20 7H6M9 19.5h.01M17 19.5h.01',
  box: 'M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10',
  brush: 'M20 4 10 14M9 13c-3 0-3 3-5 6 3 1 8 0 7-4',
  star: 'm12 4 2.4 5 5.6.7-4 3.9 1 5.4-5-2.7-5 2.7 1-5.4-4-3.9 5.6-.7z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  image: 'M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M9 9h.01',
  pages: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
};

function Icon({ name }) {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const matches = (pathname, url) => pathname === url || pathname.startsWith(url + '/');

// Sidebar with single-open accordion dropdowns and auto-scroll to the selected item.
export default function SidebarMenu({ role, onNavigate }) {
  const { pathname, search, key: locationKey } = useLocation();
  const routeKey = pathname + search;
  const navKey = locationKey || routeKey;
  const menuRef = useRef(null);
  const [requestTypes, setRequestTypes] = useState([]);
  // Read names from the existing API, so newly created request types appear here too.
  useEffect(() => {
    if (role !== 'superadmin') return;
    let live = true;
    const load = () => api(ADMIN_ENDPOINTS.REQUEST_TYPES)
      .then(data => { if (live) setRequestTypes(data.rows); })
      .catch(() => { /* The request page displays API errors; other menu links still work. */ });
    load();
    window.addEventListener('kkk-request-types-updated', load);
    return () => {
      live = false;
      window.removeEventListener('kkk-request-types-updated', load);
    };
  }, [role]);
  const entries = sidebarMenu
    .filter((entry) => !entry.superadmin || role === 'superadmin')
    .map((entry) => {
      if (entry.key === 'requests') {
        return {
          ...entry,
          items: [...entry.items, ...requestTypes.map((type) => [type.name, '/requests?typeId=' + type.id])],
        };
      }
      if (entry.items) {
        return {
          ...entry,
          items: entry.items.filter(([, , superadminOnly]) => !superadminOnly || role === 'superadmin'),
        };
      }
      return entry;
    });
  const activeKey = entries.find((entry) => entry.items?.some(([, url]) => matches(pathname, url.split('?')[0])))?.key ?? null;

  // Keep only one group open at a time; each navigation focuses the active item's group.
  const [manual, setManual] = useState({ navKey, openKey: activeKey });
  const openKey = manual.navKey === navKey ? manual.openKey : activeKey;

  const isOpen = (key) => openKey === key;

  const toggle = (key) => {
    setManual({ navKey, openKey: openKey === key ? null : key });
  };

  // Auto-scroll the sidebar so the selected link (or opened group) stays visible.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const container = menuRef.current;
      if (!container) return;
      const activeLink = Array.from(container.querySelectorAll('.nav-link.active')).find(
        (el) => !el.closest('[hidden]')
      );
      const target =
        activeLink ||
        container.querySelector('.sidebar-group[aria-expanded="true"]')?.closest('.nav-item') ||
        container.querySelector('.sidebar-group.has-active');
      target?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(id);
  }, [navKey, routeKey, openKey, requestTypes.length]);

  return (
    <ul ref={menuRef} className="nav sidebar-menu flex-column" role="list">
      {entries.map((entry) => {
        if (!entry.items) {
          return (
            <li className="nav-item" key={entry.url}>
              <NavLink end={entry.url === '/'} to={entry.url} className="nav-link" onClick={onNavigate}>
                <Icon name={entry.icon} />
                <span>{entry.label}</span>
              </NavLink>
            </li>
          );
        }
        const open = isOpen(entry.key);
        return (
          <li className="nav-item" key={entry.key}>
            <button
              type="button"
              className={`nav-link sidebar-group${entry.key === activeKey ? ' has-active' : ''}`}
              aria-expanded={open}
              aria-controls={`menu-${entry.key}`}
              onClick={() => toggle(entry.key)}
            >
              <Icon name={entry.icon} />
              <span>{entry.label}</span>
              <span className={`sidebar-caret${open ? ' open' : ''}`} aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3.5 10.5 8 6 12.5" />
                </svg>
              </span>
            </button>
            <ul id={`menu-${entry.key}`} className="sidebar-sub" hidden={!open}>
              {entry.items.map(([label, url]) => (
                <li key={url}>
                  <NavLink to={url} className={() => 'nav-link' + (pathname + search === url ? ' active' : '')} onClick={onNavigate}>
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
