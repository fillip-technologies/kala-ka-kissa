import { APP_CONFIG } from '../shared/apiEndpoints.js';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import SidebarMenu from './SidebarMenu.jsx';

export default function Layout({ account, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');
  async function logout() {
    try {
      await onLogout();
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <div
      className={
        'app-wrapper layout-fixed sidebar-expand-lg' + (menuOpen ? ' admin-menu-open' : '')
      }
    >
      <nav className="app-header navbar navbar-expand bg-body">
        <div className="container-fluid">
          <button
            className="btn btn-outline-secondary d-lg-none"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <a href={APP_CONFIG.websiteOrigin} className="navbar-brand ms-2">
            View website
          </a>
          <div className="ms-auto d-flex align-items-center gap-2">
            <button className="btn btn-outline-danger btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </nav>
      <aside className="app-sidebar shadow" data-bs-theme="dark">
        <div className="sidebar-brand">
          <NavLink to="/" className="brand-link">
            Kala Ka Kissa
          </NavLink>
        </div>
        <div className="sidebar-wrapper">
          <nav className="mt-2">
            <SidebarMenu role={account.role} onNavigate={() => setMenuOpen(false)} />
          </nav>
        </div>
      </aside>
      {menuOpen && (
        <button
          className="admin-menu-backdrop d-lg-none"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <main className="app-main">
        <div className="app-content py-4">
          <div className="container-fluid">
            {error && <div className="alert alert-danger">{error}</div>}
            <Outlet context={{ account }} />
          </div>
        </div>
      </main>
      <footer className="app-footer">
        <strong>Kala Ka Kissa</strong> · Administration
      </footer>
    </div>
  );
}
