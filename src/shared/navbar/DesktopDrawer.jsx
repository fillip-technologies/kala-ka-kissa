import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import logoImg from '../../assets/logo.png'
import { NAV_ITEMS, NAV_CTA } from './navConfig'
import NavIcon from './NavIcon'
import { useAuth } from '../../context/useAuth'

/**
 * Laptop / desktop side menu — opened from the hamburger that replaces the
 * inline links once the page is scrolled. Slides in from the right with all
 * links stacked vertically. Closes on overlay click, Escape, link click,
 * route change, or when the window drops below the lg breakpoint.
 */
export default function DesktopDrawer({ open, onClose, isActive, returnFocusRef }) {
  const location = useLocation()
  const { user, isLoggedIn, logOut } = useAuth()
  const closeRef = useRef(null)

  // Escape to close
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Lock page scroll (compensating for the scrollbar so the page doesn't jump)
  useEffect(() => {
    if (!open) return
    const { overflow, paddingRight } = document.body.style
    const gap = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (gap > 0) document.body.style.paddingRight = `${gap}px`
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [open])

  // Focus the close button on open; give focus back to the hamburger on close
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) closeRef.current?.focus()
    else if (wasOpen.current) returnFocusRef?.current?.focus()
    wasOpen.current = open
  }, [open, returnFocusRef])

  // Close when the route changes
  const firstPath = useRef(location.pathname)
  useEffect(() => {
    if (firstPath.current !== location.pathname) onClose()
    firstPath.current = location.pathname
  }, [location.pathname, onClose])

  // Drawer is laptop-only — close it if the window shrinks to tablet/mobile
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => !e.matches && onClose()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [open, onClose])

  const linkCls = (active) =>
    `block font-master-heading text-[1.45rem] leading-tight transition-colors ${
      active ? 'text-[#904528] italic' : 'text-[#1C1613] hover:text-[#904528]'
    }`

  return createPortal(
    <div className="hidden lg:block" inert={!open}>
      {/* Overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-[#221C19]/30 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`fixed top-0 right-0 bottom-0 z-[61] w-[400px] max-w-[90vw] flex flex-col bg-[#FFFDF9] border-l border-[#E8DDCF] shadow-[-30px_0_60px_-30px_rgba(34,28,25,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] font-master-body ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top bar */}
        <div className="shrink-0 flex items-center justify-between px-8 pt-4 pb-2">
          <Link to="/" onClick={onClose} aria-label="Kala Ka Kissa — home" className="w-12 h-12">
            <img src={logoImg} alt="" className="w-full h-full object-contain select-none" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid place-items-center w-10 h-10 rounded-full border border-[#E3D7C6] text-[#221C19] hover:border-[#904528] hover:text-[#904528] hover:rotate-90 transition-all duration-300 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {/* Links */}
        {/* Fits in one screen on laptops; scrolls only as a fallback on very short windows */}
        <nav aria-label="Main" className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-8 flex flex-col justify-center">
          {NAV_ITEMS.map((item, i) =>
            item.type === 'link' ? (
              <div key={item.label} className="py-2.5 border-b border-[#EDE6DA]">
                <Link to={item.to} onClick={onClose} className={linkCls(isActive(item))}>
                  {item.label}
                </Link>
              </div>
            ) : (
              <div key={item.label} className={`py-2.5 ${i < NAV_ITEMS.length - 1 ? 'border-b border-[#EDE6DA]' : ''}`}>
                <p className="flex items-center gap-3 mb-1.5 text-[10.5px] font-semibold tracking-[0.28em] uppercase text-[#904528]">
                  <span className="w-6 h-[1.5px] bg-[#904528]" />
                  {item.label}
                </p>
                <ul>
                  {item.items.map((sub) => {
                    const [path] = sub.to.split('#')
                    const active = location.pathname === path
                    return (
                      <li key={sub.to}>
                        <Link
                          to={sub.to}
                          onClick={onClose}
                          className={`group flex items-center gap-3 -mx-3 px-3 py-1 rounded-xl transition-colors ${
                            active ? 'bg-[#904528]/8' : 'hover:bg-[#F5EFE6]'
                          }`}
                        >
                          <span
                            className={`grid place-items-center w-7 h-7 shrink-0 rounded-full transition-colors ${
                              active ? 'bg-[#904528] text-white' : 'bg-[#F4EFE6] text-[#904528] group-hover:bg-[#904528] group-hover:text-white'
                            }`}
                          >
                            <NavIcon name={sub.icon} size={14} />
                          </span>
                          <span className={`min-w-0 text-[15px] font-semibold ${active ? 'text-[#904528]' : 'text-[#221C19]'}`}>{sub.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          )}
        </nav>

        {/* Footer: CTA + account */}
        <div className="shrink-0 px-8 py-3.5 border-t border-[#EDE6DA]">
          {isLoggedIn ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 text-[14px] font-semibold text-[#221C19] truncate">{user.name}</p>
              <Link
                to="/account"
                onClick={onClose}
                className="shrink-0 inline-flex items-center h-9 px-4 rounded-full border border-[#904528]/35 text-[13px] font-semibold text-[#904528] hover:bg-[#904528]/10 transition-colors"
              >
                My Account
              </Link>
              <Link
                to="/account?tab=events"
                onClick={onClose}
                className="shrink-0 inline-flex items-center h-9 px-4 rounded-full border border-[#221C19]/15 text-[13px] font-semibold text-[#221C19] hover:border-[#904528] hover:text-[#904528] transition-colors"
              >
                Event bookings
              </Link>
              <Link
                to={NAV_CTA.to}
                onClick={onClose}
                className="shrink-0 inline-flex items-center h-9 px-4 rounded-full bg-[#904528] hover:bg-[#7b381e] text-white text-[13px] font-semibold uppercase tracking-wide transition-colors"
              >
                {NAV_CTA.label}
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  logOut()
                }}
                className="shrink-0 h-9 px-4 rounded-full border border-[#221C19]/15 text-[13px] font-semibold text-[#B4362F] cursor-pointer"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <Link
                to={NAV_CTA.to}
                onClick={onClose}
                className="flex items-center justify-center h-10 rounded-full bg-[#904528] hover:bg-[#7b381e] text-white text-[13px] font-semibold uppercase tracking-wide transition-colors"
              >
                {NAV_CTA.label}
              </Link>
              <Link
                to="/login"
                state={{ from: location.pathname + location.search }}
                onClick={onClose}
                className="flex items-center justify-center h-10 rounded-full border border-[#221C19]/15 text-[13px] font-semibold uppercase tracking-wide text-[#221C19] hover:border-[#904528] hover:text-[#904528] transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                state={{ from: location.pathname + location.search }}
                onClick={onClose}
                className="flex items-center justify-center h-10 rounded-full border border-[#221C19]/15 text-[13px] font-semibold uppercase tracking-wide text-[#221C19] hover:border-[#904528] hover:text-[#904528] transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body
  )
}
