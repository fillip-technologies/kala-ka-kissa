import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { sidebarMenu } from '../config/sidebarMenu.js';

const STORAGE_KEY = 'kkk-admin-menu';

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

const readOpen = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

// Sidebar with category dropdowns. The group holding the current page is open by default;
// what the admin opens or closes is remembered in this browser.
export default function SidebarMenu({ role, onNavigate }) {
  const { pathname } = useLocation();
  const entries = sidebarMenu.filter((entry) => !entry.superadmin || role === 'superadmin');
  const activeKey = entries.find((entry) => entry.items?.some(([, url]) => matches(pathname, url)))?.key;

  const [saved, setSaved] = useState(readOpen);
  // Moving to a page in another group opens that group, even if it was closed earlier
  const [override, setOverride] = useState({ path: pathname, closed: false });
  const closedHere = override.path === pathname && override.closed;

  const isOpen = (key) => (key === activeKey ? !closedHere : Boolean(saved[key]));

  const toggle = (key) => {
    const next = !isOpen(key);
    if (key === activeKey) setOverride({ path: pathname, closed: !next });
    const updated = { ...saved, [key]: next };
    setSaved(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      /* storage unavailable — menu still works */
    }
  };

  return (
    <ul className="nav sidebar-menu flex-column" role="list">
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
                  <NavLink to={url} className="nav-link" onClick={onNavigate}>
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
