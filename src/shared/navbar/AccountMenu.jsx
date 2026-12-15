import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

const ROLE_LABEL = { buyer: 'Art lover', artist: 'Artist', organiser: 'Organiser' }

const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0].toUpperCase())
    .slice(0, 2)
    .join('')

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
)

/**
 * Desktop navbar account control.
 * Logged out → "Log in" link (returns to the current page afterwards).
 * Logged in  → initials avatar with a small menu (name, email, role, Log out).
 */
export default function AccountMenu() {
  const { user, isLoggedIn, logOut } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!isLoggedIn) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname + location.search }}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide uppercase text-white bg-[#904528] hover:bg-[#7b381e] active:scale-95 transition-all duration-200 shadow-md shadow-[#904528]/20"
      >
        <UserIcon />
        Log in
      </Link>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className="grid place-items-center w-10 h-10 rounded-full bg-[#221C19] text-white text-[13px] font-semibold ring-4 ring-[#904528]/10 hover:bg-[#904528] transition-colors cursor-pointer"
      >
        {initialsOf(user.name)}
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full mt-3 w-64 rounded-2xl bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_24px_50px_-24px_rgba(34,28,25,0.45)] p-2">
          <div className="px-3 py-3 border-b border-[#EDE6DA]">
            <p className="text-[14px] font-semibold text-[#221C19] truncate">{user.name}</p>
            <p className="text-[12.5px] text-[#8C7F76] truncate">{user.email}</p>
            <p className="mt-2 inline-block px-2 py-0.5 rounded-full bg-[#904528]/10 text-[11px] font-semibold text-[#904528]">{ROLE_LABEL[user.role] ?? 'Member'}</p>
          </div>
          <Link
            role="menuitem"
            to="/account"
            onClick={() => setOpen(false)}
            className="block px-3 py-2.5 mt-1 rounded-xl text-[14px] font-semibold text-[#221C19] hover:bg-[#F5EFE6] transition-colors"
          >
            My Account
          </Link>
          <Link
            role="menuitem"
            to="/account?tab=submit"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 rounded-xl text-[14px] text-[#221C19] hover:bg-[#F5EFE6] transition-colors"
          >
            Submit a request
          </Link>
          <Link
            role="menuitem"
            to="/account?tab=requests"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 rounded-xl text-[14px] text-[#221C19] hover:bg-[#F5EFE6] transition-colors"
          >
            My requests
          </Link>
          <Link
            role="menuitem"
            to="/account?tab=orders"
            onClick={() => setOpen(false)}
            className="block px-3 py-2 rounded-xl text-[14px] text-[#221C19] hover:bg-[#F5EFE6] transition-colors"
          >
            My orders
          </Link>
          <Link role="menuitem" to="/account?tab=events" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-[14px] text-[#221C19] hover:bg-[#F5EFE6]">My event bookings</Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false)
              logOut()
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl text-[14px] text-[#B4362F] hover:bg-[#FDF3F1] transition-colors cursor-pointer"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
