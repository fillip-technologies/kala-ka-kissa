import { ADMIN_ENDPOINTS, APP_CONFIG } from '../shared/apiEndpoints.js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import SidebarMenu from './SidebarMenu.jsx';
import { api } from '../api.js';
import { findPage, menuFor } from '../config/sidebarMenu.js';
import { isSoundMuted, playChatSound, setSoundMuted } from '../../shared/chatSound.js';
import logo from '../../assets/logo-light.png';

export default function Layout({ account, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [chatUnread, setChatUnread] = useState(0);
  const [chatAlert, setChatAlert] = useState(null);
  const [bellRing, setBellRing] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const { pathname } = useLocation();
  const menu = useMemo(() => menuFor(account.role), [account.role]);
  const { section, page } = findPage(menu, pathname);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const refreshChatUnread = useCallback(() => {
    api('/chat/unread')
      .then((data) => setChatUnread(Number(data?.count) || 0))
      .catch(() => { /* ignore */ });
  }, []);

  // What is waiting, for the counts on the tabs. Checked on each page change and every minute.
  useEffect(() => {
    let live = true;
    const load = () => {
      api(ADMIN_ENDPOINTS.ROOT + '?period=today')
        .then((data) => { if (live) setPending(data.pending); })
        .catch(() => { /* Counts are a hint; each page reports its own errors. */ });
      refreshChatUnread();
    };
    load();
    const timer = setInterval(load, 60000);
    return () => { live = false; clearInterval(timer); };
  }, [pathname, refreshChatUnread]);

  // Live WebSocket alert & unread badge count in the admin/vendor shell
  useEffect(() => {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let ws;
    let closed = false;
    let retryTimer;
    let alertTimer;
    let ringTimer;

    const connect = () => {
      if (closed) return;
      ws = new WebSocket(`${proto}//${window.location.host}/ws/chat?scope=admin`);
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'chat:unread') {
            setChatUnread(Number(payload.count) || 0);
          } else if (payload.type === 'chat:message') {
            const myType = account.role === 'superadmin' ? 'ADMIN' : 'VENDOR';
            if (payload.message?.senderType !== myType) {
              playChatSound();
              setBellRing(true);
              clearTimeout(ringTimer);
              ringTimer = setTimeout(() => setBellRing(false), 1600);
              if (!pathname.startsWith('/chat')) {
                clearTimeout(alertTimer);
                setChatAlert({
                  threadId: payload.threadId,
                  senderName: payload.message.senderName,
                  text: payload.message.body,
                });
                alertTimer = setTimeout(() => setChatAlert(null), 5000);
              }
            }
          }
        } catch {
          // ignore
        }
      };
      ws.onclose = () => {
        if (!closed) retryTimer = setTimeout(connect, 3000);
      };
    };

    connect();
    return () => {
      closed = true;
      clearTimeout(retryTimer);
      clearTimeout(alertTimer);
      clearTimeout(ringTimer);
      ws?.close();
    };
  }, [account.role, pathname]);

  const mergedPending = useMemo(() => ({ ...(pending || {}), chatUnread }), [pending, chatUnread]);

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
          <SidebarMenu menu={menu} current={section} currentPage={page} pending={mergedPending} onNavigate={() => setMenuOpen(false)} />
        </nav>
        <div className="cover-foot">
          {account.username && <span>{account.username}</span>}
          <a href={APP_CONFIG.websiteOrigin}>View website</a>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </aside>
      {menuOpen && <button type="button" className="ledger-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="sheet" id="sheet" tabIndex={-1}>
        <div className="d-flex justify-content-end align-items-center px-3 pt-2 pb-1 gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => setSoundMuted(!m))}
            className="btn btn-sm btn-outline-secondary"
            title={muted ? 'Unmute chat sound' : 'Mute chat sound'}
            aria-label={muted ? 'Unmute chat sound' : 'Mute chat sound'}
          >
            {muted ? 'Sound off' : 'Sound on'}
          </button>
          <Link
            to="/chat"
            className={`btn btn-sm position-relative d-inline-flex align-items-center gap-2 ${bellRing ? 'btn-danger' : 'btn-outline-secondary'}`}
            aria-label={`Chat notifications (${chatUnread} unread)`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span>Chat</span>
            {chatUnread > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {chatUnread > 99 ? '99+' : chatUnread}
              </span>
            )}
          </Link>
        </div>
        {chatAlert && (
          <div
            role="alert"
            className="position-fixed top-0 end-0 m-3 p-3 rounded shadow bg-dark text-white"
            style={{ zIndex: 1080, width: 320 }}
          >
            <div className="d-flex justify-content-between align-items-start gap-2">
              <Link
                to={`/chat?thread=${chatAlert.threadId}`}
                onClick={() => setChatAlert(null)}
                className="text-white text-decoration-none min-w-0"
              >
                <div className="small text-warning fw-semibold">New chat message</div>
                <div className="fw-bold text-truncate">{chatAlert.senderName}</div>
                <div className="small text-light text-truncate">{chatAlert.text}</div>
              </Link>
              <button type="button" className="btn btn-sm btn-link text-white p-0" onClick={() => setChatAlert(null)}>✕</button>
            </div>
          </div>
        )}
        <div className="sheet-body">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
          <Outlet context={{ account, refreshChatUnread }} />
        </div>
      </main>
    </div>
  );
}
