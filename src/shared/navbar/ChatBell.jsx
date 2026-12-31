import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/useAuth'
import { useChat } from '../../context/useChat'
import { isSoundMuted, setSoundMuted } from '../chatSound'

export default function ChatBell() {
  const { user } = useAuth()
  const chat = useChat()
  const [open, setOpen] = useState(false)
  const [muted, setMuted] = useState(() => isSoundMuted())
  const wrapRef = useRef(null)

  function toggleMute() {
    setMuted((m) => setSoundMuted(!m))
  }

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  if (!user || !chat) return null
  const { unreadCount, threads, bellRing, openList, openThread } = chat

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Chat notifications (${unreadCount} unread)`}
        className="relative flex items-center justify-center w-9 h-9 rounded-full text-[#3D3531] hover:text-[#904528] hover:bg-black/5 transition-colors cursor-pointer"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={bellRing ? 'animate-bounce text-[#904528]' : ''}
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#904528] text-white text-[10px] font-bold flex items-center justify-center shadow">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#FFFDF9] border border-[#E8DDCF] shadow-2xl overflow-hidden z-50">
          <div className="px-4 py-3 bg-[#F7F2EA] border-b border-[#E8DDCF] flex items-center justify-between gap-2">
            <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#221C19]">Messages</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                title={muted ? 'Unmute chat sound' : 'Mute chat sound'}
                aria-label={muted ? 'Unmute chat sound' : 'Mute chat sound'}
                className="text-[12px] text-[#5C534D] hover:text-[#904528] cursor-pointer"
              >
                {muted ? 'Muted' : 'Sound on'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openList()
                }}
                className="text-[12px] font-semibold text-[#904528] hover:underline cursor-pointer"
              >
                Open all
              </button>
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#EFE7DB]">
            {threads.length === 0 ? (
              <p className="p-4 text-[13px] text-[#6B615B] text-center">No messages yet.</p>
            ) : (
              threads.slice(0, 6).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    openThread(t.id)
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-[#F7F2EA]/60 flex items-start justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#1C1613] truncate">{t.productTitle || 'Artwork Chat'}</p>
                    <p className="text-[12px] text-[#6B615B] truncate">{t.lastMessageText || 'Start conversation'}</p>
                  </div>
                  {t.unreadCount > 0 && (
                    <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-[#904528] text-white text-[10.5px] font-bold flex items-center justify-center">
                      {t.unreadCount}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
