import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { formatLastSeen } from '../../shared/formatLastSeen.js';

function wsUrl() {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws/chat?scope=admin`;
}

function formatTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function formatShortDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return formatTime(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function formatDayHeading(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function sortThreads(list) {
  return [...list].sort((a, b) => {
    const aUnread = Number(a.unreadCount) > 0 ? 1 : 0;
    const bUnread = Number(b.unreadCount) > 0 ? 1 : 0;
    if (aUnread !== bUnread) return bUnread - aUnread;
    return new Date(b.lastMessageAt || b.createdAt || 0).getTime() - new Date(a.lastMessageAt || a.createdAt || 0).getTime();
  });
}

function initials(name = '') {
  return String(name || 'C').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'C';
}

const C = {
  bg: '#FFFDF9',
  cream: '#FAF6F0',
  soft: '#F4EDE2',
  border: '#E8DDCF',
  ink: '#1C1613',
  muted: '#6B615B',
  faint: '#9A8F87',
  accent: '#904528',
  accentDark: '#75361E',
  accentSoft: '#FDF2EC',
  teal: '#1F6F5E',
  readBlue: '#2563EB',
  readOnDark: '#9BE8D8',
};

export default function ChatInbox() {
  const { account, refreshChatUnread } = useOutletContext() || {};
  const isSuperadmin = account?.role === 'superadmin';
  const myType = isSuperadmin ? 'ADMIN' : 'VENDOR';
  const [searchParams] = useSearchParams();
  const initialThreadId = Number(searchParams.get('thread')) || null;

  const [filterKind, setFilterKind] = useState('all');
  const [search, setSearch] = useState('');
  const [threads, setThreads] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const bottomRef = useRef(null);
  const activeIdRef = useRef(null);
  const wsRef = useRef(null);
  const typingTimerRef = useRef(null);
  const stopTypingRef = useRef(null);

  useEffect(() => {
    activeIdRef.current = activeThread?.id || null;
  }, [activeThread]);

  const loadThreads = useCallback(async () => {
    try {
      const apiKind = filterKind === 'unread' ? 'all' : filterKind;
      const data = await api(`/chat/threads?kind=${encodeURIComponent(apiKind)}`);
      setThreads(sortThreads(Array.isArray(data?.threads) ? data.threads : []));
      refreshChatUnread?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterKind, refreshChatUnread]);

  const markRead = useCallback(async (threadId) => {
    if (!threadId) return;
    try {
      await api(`/chat/threads/${threadId}/read`, 'POST');
      refreshChatUnread?.();
    } catch {
      // ignore transient error
    }
  }, [refreshChatUnread]);

  const openThread = useCallback(async (threadId) => {
    setError('');
    setMsgLoading(true);
    try {
      const data = await api(`/chat/threads/${threadId}/messages`);
      setActiveThread(data.thread);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      await markRead(threadId);
      setThreads((prev) =>
        sortThreads(prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))),
      );
      loadThreads();
    } catch (err) {
      setError(err.message);
    } finally {
      setMsgLoading(false);
    }
  }, [markRead, loadThreads]);

  async function startAdminChat() {
    setError('');
    setMsgLoading(true);
    try {
      const data = await api('/chat/vendor-thread', 'POST', {});
      setActiveThread(data.thread);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      await markRead(data.thread.id);
      loadThreads();
    } catch (err) {
      setError(err.message);
    } finally {
      setMsgLoading(false);
    }
  }

  useEffect(() => {
    let alive = true;
    const apiKind = filterKind === 'unread' ? 'all' : filterKind;
    api(`/chat/threads?kind=${encodeURIComponent(apiKind)}`)
      .then((data) => {
        if (!alive) return;
        setThreads(sortThreads(Array.isArray(data?.threads) ? data.threads : []));
        refreshChatUnread?.();
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [filterKind, refreshChatUnread]);

  useEffect(() => {
    if (!initialThreadId || activeIdRef.current) return;
    let alive = true;
    api(`/chat/threads/${initialThreadId}/messages`)
      .then((data) => {
        if (!alive) return;
        setActiveThread(data.thread);
        setMessages(Array.isArray(data.messages) ? data.messages : []);
        return markRead(initialThreadId);
      })
      .then(() => { if (alive) loadThreads(); })
      .catch((err) => { if (alive) setError(err.message); });
    return () => { alive = false; };
  }, [initialThreadId, markRead, loadThreads]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeThread, typingUser]);

  useEffect(() => () => clearTimeout(stopTypingRef.current), []);

  function emitTyping(isTyping) {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || !activeIdRef.current) return;
    ws.send(JSON.stringify({ type: 'chat:typing', threadId: activeIdRef.current, isTyping: Boolean(isTyping) }));
  }

  function handleDraftChange(val) {
    setDraft(val);
    emitTyping(Boolean(val.trim()));
    clearTimeout(stopTypingRef.current);
    stopTypingRef.current = setTimeout(() => emitTyping(false), 1800);
  }

  // Live WebSocket updates: new messages bubble straight to the top + instant read receipts
  useEffect(() => {
    let ws;
    let closed = false;
    let retryTimer;

    const connect = () => {
      if (closed) return;
      ws = new WebSocket(wsUrl());
      wsRef.current = ws;
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'chat:typing') {
            if (activeIdRef.current === payload.threadId && payload.senderType !== myType) {
              clearTimeout(typingTimerRef.current);
              if (payload.isTyping) {
                setTypingUser(`${payload.senderName || 'User'} (${payload.senderType})`);
                typingTimerRef.current = setTimeout(() => setTypingUser(null), 3000);
              } else {
                setTypingUser(null);
              }
            }
          } else if (payload.type === 'chat:message') {
            const incoming = payload.message;
            if (activeIdRef.current === payload.threadId) {
              setTypingUser(null);
              setMessages((prev) => (prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]));
              if (incoming.senderType !== myType) markRead(payload.threadId);
            }
            // Immediately move updated thread to top with fresh unread count
            setThreads((prev) => {
              const exists = prev.some((t) => t.id === payload.threadId);
              if (!exists) return prev;
              return sortThreads(
                prev.map((t) => {
                  if (t.id !== payload.threadId) return t;
                  const addUnread = activeIdRef.current !== payload.threadId && incoming.senderType !== myType ? 1 : 0;
                  return {
                    ...t,
                    lastMessageText: incoming.body.slice(0, 180),
                    lastMessageAt: incoming.createdAt,
                    unreadCount: (Number(t.unreadCount) || 0) + addUnread,
                  };
                }),
              );
            });
            loadThreads();
          } else if (payload.type === 'chat:presence') {
            setThreads((prev) =>
              prev.map((t) => {
                if (payload.kind === 'user' && t.buyerUserId === payload.id) {
                  return {
                    ...t,
                    buyerOnline: payload.online,
                    buyerLastSeen: payload.online ? null : payload.lastSeen || t.buyerLastSeen,
                  };
                }
                if (payload.kind === 'admin' && t.vendorAdminId === payload.id) {
                  return {
                    ...t,
                    vendorOnline: payload.online,
                    vendorLastSeen: payload.online ? null : payload.lastSeen || t.vendorLastSeen,
                  };
                }
                return t;
              }),
            );
            setActiveThread((prev) => {
              if (!prev) return prev;
              if (payload.kind === 'user' && prev.buyerUserId === payload.id) {
                return {
                  ...prev,
                  buyerOnline: payload.online,
                  buyerLastSeen: payload.online ? null : payload.lastSeen || prev.buyerLastSeen,
                };
              }
              if (payload.kind === 'admin' && prev.vendorAdminId === payload.id) {
                return {
                  ...prev,
                  vendorOnline: payload.online,
                  vendorLastSeen: payload.online ? null : payload.lastSeen || prev.vendorLastSeen,
                };
              }
              return prev;
            });
          } else if (payload.type === 'chat:read') {
            const ids = new Set(payload.messageIds || []);
            if (activeIdRef.current === payload.threadId && ids.size) {
              setMessages((prev) => prev.map((m) => (ids.has(m.id) ? { ...m, isRead: true, readAt: payload.readAt } : m)));
            }
            loadThreads();
          }
        } catch {
          // ignore malformed frames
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
      clearTimeout(typingTimerRef.current);
      wsRef.current = null;
      ws?.close();
    };
  }, [myType, loadThreads, markRead]);

  async function toggleThreadAi() {
    if (!activeThread || activeThread.kind !== 'PRODUCT') return;
    const nextPaused = !activeThread.aiPaused;
    try {
      const data = await api(`/chat/threads/${activeThread.id}/ai-toggle`, 'POST', { paused: nextPaused });
      setActiveThread((prev) => (prev ? { ...prev, aiPaused: data.aiPaused } : prev));
      setThreads((prev) => prev.map((t) => (t.id === activeThread.id ? { ...t, aiPaused: data.aiPaused } : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!activeThread || !draft.trim() || sending) return;
    setSending(true);
    emitTyping(false);
    clearTimeout(stopTypingRef.current);
    setError('');
    try {
      const data = await api(`/chat/threads/${activeThread.id}/messages`, 'POST', { body: draft.trim() });
      setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]));
      if (data.aiPaused !== undefined) {
        setActiveThread((prev) => (prev ? { ...prev, aiPaused: data.aiPaused } : prev));
      }
      setDraft('');
      loadThreads();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const totalUnread = useMemo(() => threads.reduce((sum, t) => sum + (Number(t.unreadCount) || 0), 0), [threads]);

  const visibleThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = threads.filter((t) => {
      if (filterKind === 'unread' && !(Number(t.unreadCount) > 0)) return false;
      if (!q) return true;
      return [t.productTitle, t.buyerName, t.sellerName, t.vendorName, t.lastMessageText]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
    return sortThreads(filtered);
  }, [threads, filterKind, search]);

  return (
    <div style={{ fontFamily: 'inherit' }}>
      <style>{`
        @keyframes kkkOnlinePing {
          0% { transform: scale(1); opacity: 0.75; }
          75%, 100% { transform: scale(2.4); opacity: 0; }
        }
        .kkk-dot-wrap {
          position: relative;
          display: inline-flex;
          width: 8px;
          height: 8px;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .kkk-dot-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: #10B981;
          animation: kkkOnlinePing 1.6s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .kkk-dot-core {
          position: relative;
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }
      `}</style>
      {/* Top heading bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 className="admin-title mb-0" style={{ color: C.ink, letterSpacing: '-0.02em' }}>
            Live Chat &amp; History
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: 13.5, color: C.muted }}>
            {isSuperadmin
              ? 'Real-time Buyer ↔ Seller conversations & Vendor ↔ Admin support — newest & unread always on top.'
              : 'Chat live with buyers on your artworks and reach Superadmin directly.'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {totalUnread > 0 && (
            <span
              style={{
                background: C.accentSoft,
                color: C.accent,
                border: `1px solid ${C.accent}33`,
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              {totalUnread} unread
            </span>
          )}
          {!isSuperadmin && (
            <button
              type="button"
              onClick={startAdminChat}
              style={{
                background: C.accent,
                color: '#fff',
                border: 'none',
                borderRadius: 999,
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              + Message Admin
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            background: '#FEF2F2',
            color: '#991B1B',
            border: '1px solid #FECACA',
            borderRadius: 12,
            padding: '10px 14px',
            marginBottom: 14,
            fontSize: 13.5,
          }}
        >
          {error}
        </div>
      )}

      {/* Main split-pane chat workspace */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(290px, 350px) minmax(0, 1fr)',
          height: 'calc(100vh - 190px)',
          minHeight: 540,
          background: C.bg,
          border: `1px solid ${C.border}`,
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: '0 20px 50px -32px rgba(28, 22, 19, 0.28)',
        }}
      >
        {/* LEFT SIDEBAR: Conversations */}
        <aside
          style={{
            display: 'flex',
            flexDirection: 'column',
            borderRight: `1px solid ${C.border}`,
            background: C.bg,
            minHeight: 0,
          }}
        >
          {/* Search + Filter tabs */}
          <div style={{ padding: 14, borderBottom: `1px solid ${C.border}`, background: C.cream }}>
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke={C.faint}
                strokeWidth="2"
                strokeLinecap="round"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search buyer, product, seller…"
                style={{
                  width: '100%',
                  height: 36,
                  padding: '0 12px 0 34px',
                  borderRadius: 999,
                  border: `1px solid ${C.border}`,
                  background: '#fff',
                  fontSize: 12.5,
                  color: C.ink,
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { key: 'all', label: 'All' },
                { key: 'unread', label: totalUnread > 0 ? `Unread (${totalUnread})` : 'Unread' },
                { key: 'product', label: isSuperadmin ? 'Buyer ↔ Seller' : 'Customers' },
                { key: 'vendor_admin', label: 'Vendor ↔ Admin' },
              ].map((tab) => {
                const active = filterKind === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterKind(tab.key)}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 999,
                      border: `1px solid ${active ? C.accent : C.border}`,
                      background: active ? C.accent : '#fff',
                      color: active ? '#fff' : C.muted,
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thread list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading && <div style={{ padding: 20, fontSize: 13, color: C.muted }}>Loading conversations…</div>}
            {!loading && visibleThreads.length === 0 && (
              <div style={{ padding: 28, textAlign: 'center', fontSize: 13, color: C.muted }}>
                No conversations match this filter.
              </div>
            )}
            {visibleThreads.map((t) => {
              const selected = activeThread?.id === t.id;
              const unread = Number(t.unreadCount) || 0;
              const isVendorAdmin = t.kind === 'VENDOR_ADMIN';
              const title = isVendorAdmin ? `Vendor: ${t.vendorName}` : t.productMeta?.title || t.productTitle || 'Product Chat';
              const thumb = t.productMeta?.image || t.productImage;

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openThread(t.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 11,
                    padding: '13px 14px',
                    textAlign: 'left',
                    border: 'none',
                    borderBottom: `1px solid ${C.soft}`,
                    borderLeft: `3px solid ${selected ? C.accent : unread > 0 ? '#D48D3B' : 'transparent'}`,
                    background: selected ? C.accentSoft : unread > 0 ? '#FFF9F2' : '#fff',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                  }}
                >
                  {/* Thumbnail or initials */}
                  {thumb ? (
                    <img
                      src={thumb}
                      alt=""
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 10,
                        objectFit: 'cover',
                        border: `1px solid ${C.border}`,
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 10,
                        background: isVendorAdmin ? '#E6F1EE' : C.soft,
                        color: isVendorAdmin ? C.teal : C.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 14,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {initials(isVendorAdmin ? t.vendorName : t.buyerName)}
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          fontSize: 13.5,
                          fontWeight: unread > 0 || selected ? 700 : 600,
                          color: C.ink,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {title}
                      </span>
                      <span style={{ fontSize: 10.5, color: unread > 0 ? C.accent : C.faint, fontWeight: unread > 0 ? 700 : 500, flexShrink: 0 }}>
                        {formatShortDate(t.lastMessageAt)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          padding: '2px 6px',
                          borderRadius: 6,
                          background: isVendorAdmin ? '#E6F1EE' : '#FEF3C7',
                          color: isVendorAdmin ? C.teal : '#92400E',
                          flexShrink: 0,
                        }}
                      >
                        {isVendorAdmin ? 'Vendor ↔ Admin' : 'Buyer ↔ Seller'}
                      </span>
                      {!isVendorAdmin && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: C.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <span
                            className="kkk-dot-wrap"
                            title={t.buyerOnline ? 'Online' : formatLastSeen(t.buyerLastSeen || t.lastMessageAt)}
                          >
                            {t.buyerOnline && <span className="kkk-dot-ring" />}
                            <span className="kkk-dot-core" style={{ background: t.buyerOnline ? '#10B981' : '#D1C7BC' }} />
                          </span>
                          {t.buyerName}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <span
                        style={{
                          fontSize: 12.2,
                          color: unread > 0 ? C.ink : C.muted,
                          fontWeight: unread > 0 ? 600 : 400,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {t.lastMessageText || 'No messages yet'}
                      </span>
                      {unread > 0 && (
                        <span
                          style={{
                            minWidth: 20,
                            height: 20,
                            padding: '0 6px',
                            borderRadius: 999,
                            background: C.accent,
                            color: '#fff',
                            fontSize: 10.5,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            boxShadow: '0 2px 6px rgba(144,69,40,0.35)',
                          }}
                        >
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT PANE: Conversation view */}
        <section style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: C.cream }}>
          {!activeThread ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 36,
                textAlign: 'center',
                background: 'radial-gradient(circle at top, #FFFDF9 0%, #FAF6F0 100%)',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: C.accentSoft,
                  border: `1px solid ${C.accent}22`,
                  color: C.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.ink }}>Select a conversation</h2>
              <p style={{ margin: '6px 0 18px', fontSize: 13.5, color: C.muted, maxWidth: 340 }}>
                Open any chat on the left to inspect full message history, see product details, read receipts, and reply in real time.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <span style={{ padding: '6px 14px', borderRadius: 999, background: '#fff', border: `1px solid ${C.border}`, fontSize: 12, color: C.muted }}>
                  <strong style={{ color: C.ink }}>{threads.length}</strong> total chats
                </span>
                <span style={{ padding: '6px 14px', borderRadius: 999, background: totalUnread > 0 ? C.accentSoft : '#fff', border: `1px solid ${totalUnread > 0 ? `${C.accent}33` : C.border}`, fontSize: 12, color: totalUnread > 0 ? C.accent : C.muted }}>
                  <strong>{totalUnread}</strong> unread
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* Conversation + Product header */}
              <div
                style={{
                  padding: '14px 20px',
                  borderBottom: `1px solid ${C.border}`,
                  background: '#fff',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  {(activeThread.productMeta?.image || activeThread.productImage) && (
                    <img
                      src={activeThread.productMeta?.image || activeThread.productImage}
                      alt={activeThread.productTitle || ''}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: 12,
                        objectFit: 'cover',
                        border: `1px solid ${C.border}`,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15.5, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>
                      {activeThread.kind === 'VENDOR_ADMIN'
                        ? `Vendor ↔ Admin: ${activeThread.vendorName}`
                        : activeThread.productMeta?.title || activeThread.productTitle || 'Product Conversation'}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {activeThread.kind === 'VENDOR_ADMIN'
                        ? <>
                            <span className="kkk-dot-wrap">
                              {activeThread.vendorOnline && <span className="kkk-dot-ring" />}
                              <span className="kkk-dot-core" style={{ background: activeThread.vendorOnline ? '#10B981' : '#D1C7BC' }} />
                            </span>
                            <span>
                              Direct support thread: {activeThread.vendorName} ↔ Superadmin ·{' '}
                              {activeThread.vendorOnline
                                ? 'Online'
                                : formatLastSeen(activeThread.vendorLastSeen || activeThread.lastMessageAt)}
                            </span>
                          </>
                        : <>
                            <span className="kkk-dot-wrap">
                              {activeThread.buyerOnline && <span className="kkk-dot-ring" />}
                              <span className="kkk-dot-core" style={{ background: activeThread.buyerOnline ? '#10B981' : '#D1C7BC' }} />
                            </span>
                            <span>
                              Buyer: <strong style={{ color: C.ink }}>{activeThread.buyerName}</strong>{' '}
                              ({activeThread.buyerOnline
                                ? 'Online'
                                : formatLastSeen(activeThread.buyerLastSeen || activeThread.lastMessageAt)})
                              {' '}↔ Seller: <strong style={{ color: C.ink }}>{activeThread.sellerName}</strong>
                            </span>
                          </>}
                    </div>
                    {activeThread.productMeta && (
                      <div style={{ fontSize: 12, marginTop: 3, color: C.muted }}>
                        <span style={{ fontWeight: 700, color: C.accent }}>
                          ₹{Number(activeThread.productMeta.price).toLocaleString('en-IN')}
                        </span>
                        {activeThread.productMeta.size ? ` · ${activeThread.productMeta.size}` : ''}
                        {activeThread.productMeta.category ? ` · ${activeThread.productMeta.category}` : ''}
                        {activeThread.productMeta.medium ? ` · ${activeThread.productMeta.medium}` : ''}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {activeThread.kind === 'PRODUCT' && (
                    <button
                      type="button"
                      onClick={toggleThreadAi}
                      title={activeThread.aiPaused ? 'AI is paused for this chat (human takeover active). Click to resume.' : 'AI auto-reply is active for this chat. Click to pause.'}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 999,
                        border: `1px solid ${activeThread.aiPaused ? '#F59E0B' : '#10B981'}55`,
                        background: activeThread.aiPaused ? '#FFFBEB' : '#ECFDF5',
                        color: activeThread.aiPaused ? '#92400E' : '#065F46',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {activeThread.aiPaused ? 'AI Paused · Resume' : '● AI Active · Pause'}
                    </button>
                  )}
                  {activeThread.productMeta?.url && (
                    <a
                      href={activeThread.productMeta.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: '7px 14px',
                        borderRadius: 999,
                        border: `1px solid ${C.border}`,
                        background: C.cream,
                        color: C.ink,
                        fontSize: 12.5,
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      View Product →
                    </a>
                  )}
                </div>
              </div>

              {/* Scrollable messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {msgLoading && <div style={{ textAlign: 'center', fontSize: 13, color: C.muted, padding: 20 }}>Loading messages…</div>}
                {!msgLoading && messages.length === 0 && (
                  <div style={{ textAlign: 'center', fontSize: 13, color: C.muted, padding: '40px 20px' }}>
                    No messages yet. Start the conversation below.
                  </div>
                )}
                {messages.map((m, idx) => {
                  const mine = m.senderType === myType;
                  const prev = messages[idx - 1];
                  const dayLabel = formatDayHeading(m.createdAt);
                  const showDay = !prev || formatDayHeading(prev.createdAt) !== dayLabel;

                  return (
                    <div key={m.id}>
                      {showDay && (
                        <div style={{ textAlign: 'center', margin: '10px 0 12px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '3px 12px',
                              borderRadius: 999,
                              background: '#fff',
                              border: `1px solid ${C.border}`,
                              fontSize: 11,
                              color: C.muted,
                              fontWeight: 600,
                            }}
                          >
                            {dayLabel}
                          </span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                        <div
                          style={{
                            maxWidth: '72%',
                            padding: '10px 14px',
                            borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            background: mine ? C.accent : '#fff',
                            color: mine ? '#fff' : C.ink,
                            border: mine ? 'none' : `1px solid ${C.border}`,
                            boxShadow: mine ? '0 6px 16px -8px rgba(144,69,40,0.45)' : '0 4px 12px -8px rgba(28,22,19,0.12)',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              letterSpacing: '0.02em',
                              color: mine ? 'rgba(255,255,255,0.82)' : C.accent,
                              marginBottom: 3,
                            }}
                          >
                            {m.senderName} · {m.senderType === 'ADMIN' ? 'Admin' : m.senderType === 'VENDOR' ? 'Seller' : 'Buyer'}
                          </div>
                          <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: 13.5, lineHeight: 1.48 }}>
                            {m.body}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'flex-end',
                              alignItems: 'center',
                              gap: 5,
                              marginTop: 4,
                              fontSize: 10.5,
                              color: mine ? 'rgba(255,255,255,0.75)' : C.faint,
                            }}
                          >
                            <span>{formatTime(m.createdAt)}</span>
                            <span
                              title={m.isRead ? `Read ${formatTime(m.readAt)}` : 'Sent'}
                              style={{
                                color: m.isRead ? (mine ? C.readOnDark : C.readBlue) : 'inherit',
                                fontWeight: m.isRead ? 700 : 400,
                                letterSpacing: -1,
                              }}
                            >
                              {m.isRead ? '✓✓' : '✓'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {typingUser && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div
                      style={{
                        padding: '7px 14px',
                        borderRadius: 999,
                        background: '#fff',
                        border: `1px solid ${C.border}`,
                        fontSize: 12,
                        color: C.muted,
                        boxShadow: '0 2px 8px -4px rgba(0,0,0,0.08)',
                      }}
                    >
                      {typingUser} is typing…
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={sendMessage}
                style={{
                  padding: '12px 16px',
                  borderTop: `1px solid ${C.border}`,
                  background: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder={isSuperadmin ? 'Reply as Admin…' : 'Write a reply…'}
                  style={{
                    flex: 1,
                    height: 44,
                    padding: '0 18px',
                    borderRadius: 999,
                    border: `1px solid ${C.border}`,
                    background: C.cream,
                    fontSize: 13.5,
                    color: C.ink,
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  style={{
                    height: 44,
                    padding: '0 22px',
                    borderRadius: 999,
                    border: 'none',
                    background: sending || !draft.trim() ? '#C9B8AD' : C.accent,
                    color: '#fff',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: sending || !draft.trim() ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'background 0.15s ease',
                  }}
                >
                  <span>Send</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
