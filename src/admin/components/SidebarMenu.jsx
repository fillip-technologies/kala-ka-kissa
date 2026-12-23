import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { pendingCount } from '../config/sidebarMenu.js';

function Waiting({ count }) {
  return count > 0 ? <span className="waiting-count" aria-label={`${count} waiting`}>{count}</span> : null;
}

// Sections with several pages are dropdowns, one open at a time.
// Opening a page always opens its own section. Edit the links in config/sidebarMenu.js.
export default function SidebarMenu({ menu, current, currentPage, pending, onNavigate }) {
  const { key: visit } = useLocation();
  const [chosen, setChosen] = useState({ visit, label: current?.label });
  const openLabel = chosen.visit === visit ? chosen.label : current?.label;

  return (
    <ul className="menu">
      {menu.map((section) => {
        const { label, pages } = section;
        const waiting = pages.reduce((sum, page) => sum + pendingCount(page, pending), 0);
        const active = section === current;
        if (pages.length === 1) {
          return (
            <li key={label}>
              <Link to={pages[0].url} className={`menu-section${active ? ' is-current' : ''}`} aria-current={active ? 'page' : undefined} onClick={onNavigate}>
                <span>{label}</span><Waiting count={waiting} />
              </Link>
            </li>
          );
        }
        const open = openLabel === label;
        const id = 'menu-' + label.toLowerCase().replace(/[^a-z]+/g, '-');
        return (
          <li key={label}>
            <button type="button" className={`menu-section${active ? ' has-current' : ''}`} aria-expanded={open} aria-controls={id}
              onClick={() => setChosen({ visit, label: open ? null : label })}>
              <span>{label}</span>
              {!open && <Waiting count={waiting} />}
              <svg className="menu-caret" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
            </button>
            <ul id={id} className="menu-pages" hidden={!open}>
              {pages.map((page) => (
                <li key={page.url}>
                  <Link to={page.url} className={page === currentPage ? 'is-current' : ''} aria-current={page === currentPage ? 'page' : undefined} onClick={onNavigate}>
                    <span>{page.label}</span><Waiting count={pendingCount(page, pending)} />
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
