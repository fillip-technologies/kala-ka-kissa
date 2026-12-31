import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useChat } from '../context/useChat'
import { formatLastSeen } from './formatLastSeen'

function formatTime(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export default function ChatDrawer() {
  const { user } = useAuth()
  const {
    threads,
    activeThread,
    messages,
    drawerOpen,
    loading,
    error,
    toast,
    typingUser,
    openThread,
    sendMessage,
    sendTyping,
    closeDrawer,
    dismissToast,
    backToList,
  } = useChat() || {}

  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const stopTypingRef = useRef(null)

  useEffect(() => {
    if (drawerOpen) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, drawerOpen, activeThread, typingUser])

  useEffect(() => () => clearTimeout(stopTypingRef.current), [])

  function handleDraftChange(val) {
    setDraft(val)
    sendTyping?.(Boolean(val.trim()))
    clearTimeout(stopTypingRef.current)
    stopTypingRef.current = setTimeout(() => sendTyping?.(false), 1800)
  }

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, closeDrawer])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!draft.trim() || sending) return
    setSending(true)
    sendTyping?.(false)
    clearTimeout(stopTypingRef.current)
    const ok = await sendMessage(draft)
    if (ok) setDraft('')
    setSending(false)
  }

  return (
    <>
      {/* Live toast alert when a new message arrives */}
      {toast && !drawerOpen && (
        <div
          role="alert"
          className="fixed top-24 right-4 sm:right-6 z-[90] w-[300px] sm:w-[340px] rounded-2xl bg-[#221C19] text-white shadow-2xl border border-white/10 p-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                dismissToast()
                openThread(toast.threadId)
              }}
              className="text-left min-w-0 flex-1 cursor-pointer"
            >
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#D48D3B] font-semibold">New message</p>
              <p className="text-[13.5px] font-semibold truncate mt-0.5">
                {toast.senderName}
                {toast.productTitle ? ` · ${toast.productTitle}` : ''}
              </p>
              <p className="text-[12.5px] text-white/75 truncate mt-0.5">{toast.text}</p>
            </button>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-white/60 hover:text-white text-sm px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {!drawerOpen ? null : (
        <div className="fixed inset-0 z-[95] flex justify-end">
          <button type="button" aria-label="Close chat" onClick={closeDrawer} className="flex-1 bg-black/35 backdrop-blur-[1px]" />
          <aside className="relative w-full max-w-md bg-[#FFFDF9] h-full shadow-2xl flex flex-col border-l border-[#E8DDCF] font-master-body">
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E8DDCF] flex items-center justify-between gap-3 bg-[#F7F2EA]">
              <div className="flex items-center gap-3 min-w-0">
                {activeThread && (
                  <button
                    type="button"
                    onClick={backToList}
                    aria-label="Back to chats"
                    className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#221C19] cursor-pointer"
                  >
                    ←
                  </button>
                )}
                <div className="min-w-0">
                  <h2 className="font-master-heading text-xl text-[#1C1613] leading-tight truncate">
                    {activeThread ? activeThread.productTitle || 'Chat with Seller' : 'Your Messages'}
                  </h2>
                  <p className="text-[11.5px] text-[#6B615B] truncate flex items-center gap-1.5">
                    {activeThread ? (
                      <>
                        <span className="relative inline-flex w-2.5 h-2.5 items-center justify-center" aria-hidden="true">
                          {activeThread.sellerOnline && (
                            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                          )}
                          <span
                            className={`relative inline-flex w-2 h-2 rounded-full ${activeThread.sellerOnline ? 'bg-emerald-500' : 'bg-[#B9AEA4]'}`}
                          />
                        </span>
                        <span>
                          {activeThread.sellerName || 'Kala Ka Kissa'} ·{' '}
                          {activeThread.sellerOnline
                            ? 'Online'
                            : formatLastSeen(activeThread.sellerLastSeen || activeThread.lastMessageAt)}
                        </span>
                      </>
                    ) : (
                      'Buyer ↔ Seller live chat'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close chat drawer"
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#5C534D] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            {!user ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <h3 className="font-master-heading text-2xl text-[#1C1613]">Sign in to chat</h3>
                <p className="mt-2 text-[14px] text-[#6B615B]">Log in to message the seller directly about this artwork and get real-time replies.</p>
                <Link
                  to="/login"
                  onClick={closeDrawer}
                  className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-full bg-[#904528] text-white text-[13.5px] font-semibold hover:bg-[#7b381e]"
                >
                  Log in
                </Link>
              </div>
            ) : !activeThread ? (
              <div className="flex-1 overflow-y-auto divide-y divide-[#EFE7DB]">
                {threads.length === 0 ? (
                  <div className="p-8 text-center text-[14px] text-[#6B615B]">
                    No conversations yet. Open any painting or craft and click <strong>Chat with Seller</strong> to start.
                  </div>
                ) : (
                  threads.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openThread(t.id)}
                      className="w-full px-5 py-4 flex items-center gap-3 hover:bg-[#F7F2EA]/70 text-left transition-colors cursor-pointer"
                    >
                      {t.productImage ? (
                        <img src={t.productImage} alt="" className="w-12 h-12 rounded-lg object-cover border border-[#E8DDCF] shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-[#EDE5D9] shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[14px] text-[#1C1613] truncate">{t.productTitle || 'Artwork Chat'}</span>
                          {t.unreadCount > 0 && (
                            <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-[#904528] text-white text-[11px] font-bold flex items-center justify-center">
                              {t.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#6B615B] truncate">Seller: {t.sellerName || 'Kala Ka Kissa'}</p>
                        <p className="text-[12.5px] text-[#4F4640] truncate mt-0.5">{t.lastMessageText || 'No messages yet'}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <>
                {/* Product context card with image & details */}
                {(activeThread.productMeta || activeThread.productImage) && (
                  <div className="px-4 py-3 border-b border-[#E8DDCF] bg-white flex items-center gap-3">
                    {(activeThread.productMeta?.image || activeThread.productImage) && (
                      <img
                        src={activeThread.productMeta?.image || activeThread.productImage}
                        alt={activeThread.productTitle || ''}
                        className="w-14 h-14 rounded-xl object-cover border border-[#E8DDCF] shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#1C1613] truncate">
                        {activeThread.productMeta?.title || activeThread.productTitle}
                      </p>
                      <p className="text-[12px] text-[#6B615B] truncate">
                        {activeThread.productMeta?.price != null && (
                          <span className="font-semibold text-[#904528]">
                            ₹{Number(activeThread.productMeta.price).toLocaleString('en-IN')}
                          </span>
                        )}
                        {activeThread.productMeta?.size ? ` · ${activeThread.productMeta.size}` : ''}
                        {activeThread.productMeta?.category ? ` · ${activeThread.productMeta.category}` : ''}
                      </p>
                      {activeThread.productMeta?.artist && (
                        <p className="text-[11px] text-[#8C7F76] truncate">by {activeThread.productMeta.artist}</p>
                      )}
                    </div>
                    {activeThread.productMeta?.url && (
                      <Link
                        to={activeThread.productMeta.url}
                        onClick={closeDrawer}
                        className="shrink-0 text-[11.5px] font-semibold text-[#904528] hover:underline"
                      >
                        View →
                      </Link>
                    )}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF6F0]">
                  {loading && <p className="text-center text-[13px] text-[#8C7F76]">Loading messages…</p>}
                  {error && <p className="text-center text-[13px] text-red-700 bg-red-50 rounded-xl p-2.5">{error}</p>}
                  {!loading && messages.length === 0 && (
                    <p className="text-center text-[13px] text-[#8C7F76] py-8">Ask the seller about framing, size, shipping, or availability.</p>
                  )}
                  {messages.map((m) => {
                    const mine = m.senderType === 'USER'
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-sm ${
                            mine ? 'bg-[#904528] text-white rounded-br-sm' : 'bg-white text-[#1C1613] border border-[#E8DDCF] rounded-bl-sm'
                          }`}
                        >
                          {!mine && (
                            <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#904528] mb-0.5">
                              {m.senderName === 'Kala Ka Kissa AI'
                                ? 'Kala Ka Kissa AI'
                                : m.senderType === 'ADMIN'
                                  ? 'Kala Ka Kissa'
                                  : `${m.senderName} (Seller)`}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                          <div className={`mt-1 flex items-center justify-end gap-1.5 text-[10.5px] ${mine ? 'text-white/75' : 'text-[#8C7F76]'}`}>
                            <span>{formatTime(m.createdAt)}</span>
                            {mine && (
                              <span
                                title={m.isRead ? `Read ${formatTime(m.readAt)}` : 'Sent'}
                                className={m.isRead ? 'text-[#9BE8D8] font-bold tracking-tighter' : 'opacity-75'}
                              >
                                {m.isRead ? '✓✓' : '✓'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  {typingUser && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl rounded-bl-sm bg-white border border-[#E8DDCF] px-3.5 py-2 text-[12px] text-[#6B615B] shadow-sm inline-flex items-center gap-2">
                        <span>{typingUser} is typing</span>
                        <span className="inline-flex gap-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#904528] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#904528] animate-bounce [animation-delay:120ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#904528] animate-bounce [animation-delay:240ms]" />
                        </span>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Quick reply suggestion chips — wrap neatly to fit drawer width */}
                <div className="px-3 pt-2.5 pb-1 border-t border-[#EFE7DB] bg-[#FFFDF9] flex flex-wrap gap-1.5">
                  {[
                    'Tradition & history?',
                    'Framing & size?',
                    'Shipping & certificate?',
                    'Available hai?',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessage(chip)}
                      className="px-2.5 py-1 rounded-full bg-[#F7F2EA] hover:bg-[#904528] hover:text-white border border-[#E8DDCF] text-[11px] font-medium text-[#4F4640] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="p-3 pt-2 bg-[#FFFDF9] flex items-center gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    placeholder="Type a message…"
                    className="flex-1 h-11 px-4 rounded-full bg-[#F7F2EA] text-[13.5px] text-[#1C1613] placeholder:text-[#9E948D] outline-none focus:bg-white focus:ring-2 focus:ring-[#904528]/25"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="h-11 px-5 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] disabled:opacity-50 cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
