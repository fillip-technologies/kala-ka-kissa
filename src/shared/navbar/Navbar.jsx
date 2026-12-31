import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import logoImg from '../../assets/logo.png'
import { NAV_ITEMS, NAV_CTA } from './navConfig'
import AccountMenu from './AccountMenu'
import CartLink from './CartLink'
import ChatBell from './ChatBell'
import DesktopDrawer from './DesktopDrawer'
import { useAuth } from '../../context/useAuth'

const Chevron = ({ open }) => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const hashOf = (to) => to.split('#')[1] ?? ''

/** Desktop dropdown — opens on hover or click, closes on leave / Escape / outside click. */
function DesktopMenu({ item, open, onOpen, onClose, active }) {
  const closeTimer = useRef(null)
  const btnRef = useRef(null)
  const menuId = `nav-menu-${item.label.toLowerCase()}`

  const enter = () => {
    clearTimeout(closeTimer.current)
    onOpen()
  }
  const leave = () => {
    closeTimer.current = setTimeout(onClose, 140)
  }
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <div
      className="relative"
      onMouseEnter={enter}
      onMouseLeave={leave}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onClose()
          btnRef.current?.focus()
        }
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? onClose() : onOpen())}
        className={`flex items-center gap-1.5 py-1 text-sm lg:text-base font-medium tracking-wide uppercase transition-colors duration-200 cursor-pointer relative ${
          active || open ? 'text-[#904528]' : 'text-[#3D3531] hover:text-[#904528]'
        } ${active ? 'font-bold after:absolute after:bottom-0 after:left-0 after:right-5 after:h-[2px] after:bg-[#904528]' : ''}`}
      >
        {item.label}
        <Chevron open={open} />
      </button>

      {/* Panel (Clean title-only dropdown, no icon, no paragraph) */}
      <div
        id={menuId}
        className={`absolute left-1/2 top-full -translate-x-1/2 pt-3 z-50 transition-all duration-300 ease-out ${
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="w-[230px] sm:w-[250px] p-2 rounded-[20px] bg-[#FFFDF9]/98 backdrop-blur-xl border border-[#E8DDCF] shadow-[0_25px_50px_-20px_rgba(34,28,25,0.35)]">
          {/* little arrow */}
          <span className="absolute left-1/2 top-[7px] -translate-x-1/2 w-3 h-3 rotate-45 bg-[#FFFDF9] border-l border-t border-[#E8DDCF]" />
          <ul className="relative py-1">
            {item.items.map((sub) => (
              <li key={sub.to}>
                <Link
                  to={sub.to}
                  onClick={onClose}
                  tabIndex={open ? 0 : -1}
                  className="group/item block px-4 py-2.5 rounded-xl hover:bg-[#F5EFE6] focus-visible:bg-[#F5EFE6] outline-none transition-colors"
                >
                  <span className="block font-master-body text-[14px] font-medium text-[#221C19] group-hover/item:text-[#904528] group-hover/item:font-semibold transition-all">
                    {sub.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileGroup, setMobileGroup] = useState(null)
  const [openMenu, setOpenMenu] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const burgerRef = useRef(null)
  const navRef = useRef(null)
  const location = useLocation()
  const { user, isLoggedIn, logOut } = useAuth()
  const currentHash = location.hash.replace('#', '')

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 35
      setIsScrolled(scrolled)
      // Inline links collapse into the hamburger on scroll — drop any open dropdown
      if (scrolled) setOpenMenu(null)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close desktop dropdown on outside click
  useEffect(() => {
    if (!openMenu) return
    const onDown = (e) => {
      if (!navRef.current?.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [openMenu])

  const closeMobile = () => {
    setMobileMenuOpen(false)
    setMobileGroup(null)
  }

  const isActive = (item) =>
    item.type === 'link'
      ? item.to.includes('#')
        ? currentHash !== '' && hashOf(item.to) === currentHash
        : location.pathname === item.to
      : item.items.some((s) => {
          const [path] = s.to.split('#')
          const hash = hashOf(s.to)
          if (hash) return currentHash !== '' && hash === currentHash
          return path !== '/' && (location.pathname === path || location.pathname.startsWith(`${path}/`))
        })

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full px-6 sm:px-10 transition-all duration-300 pointer-events-none ${
        isScrolled ? 'pt-2 pb-2' : 'pt-3 sm:pt-4 pb-4'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
        {/* LEFT: logo (shrinks on scroll) */}
        <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center group translate-x-0 sm:translate-x-6 md:translate-x-14" aria-label="Kala Ka Kissa — home">
          <div
            className={`flex items-center justify-center transition-all duration-300 ease-out group-hover:scale-105 ${
              isScrolled
                ? 'w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-26 lg:h-26 scale-90'
                : 'w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 scale-100'
            }`}
          >
            <img
              src={logoImg}
              alt="Kala Ka Kissa Logo"
              className="w-full h-full object-contain select-none filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.7)]"
            />
          </div>
        </Link>

        {/* RIGHT: desktop navigation — inline links at the top, hamburger once scrolled */}
        <div className="relative hidden lg:block">
        <div
          ref={navRef}
          inert={isScrolled}
          className={`flex items-center gap-6 xl:gap-8 transition-all duration-300 ease-out ${
            isScrolled ? 'opacity-0 -translate-y-6 pointer-events-none' : 'opacity-100 -translate-y-3'
          }`}
        >
          <nav aria-label="Main" className="flex items-center gap-6 xl:gap-8">
            {NAV_ITEMS.map((item) =>
              item.type === 'link' ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-sm lg:text-base font-medium tracking-wide uppercase transition-colors duration-200 relative py-1 ${
                    isActive(item)
                      ? 'text-[#904528] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#904528]'
                      : 'text-[#3D3531] hover:text-[#904528]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <DesktopMenu
                  key={item.label}
                  item={item}
                  open={openMenu === item.label}
                  active={isActive(item)}
                  onOpen={() => setOpenMenu(item.label)}
                  onClose={() => setOpenMenu((m) => (m === item.label ? null : m))}
                />
              )
            )}
          </nav>

          <Link
            to={NAV_CTA.to}
            className={`text-sm lg:text-base font-medium tracking-wide uppercase transition-colors duration-200 relative py-1 ${
              location.pathname === NAV_CTA.to
                ? 'text-[#904528] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#904528]'
                : 'text-[#3D3531] hover:text-[#904528]'
            }`}
          >
            {NAV_CTA.label}
          </Link>

          <ChatBell />
          <CartLink />
          <AccountMenu />
        </div>

          {/* Laptop hamburger (appears on scroll) */}
          <button
            ref={burgerRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            inert={!isScrolled}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-haspopup="dialog"
            className={`group absolute right-0 top-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-[#FFFDF9]/95 backdrop-blur-md border border-[#E8DDCF] shadow-[0_14px_30px_-18px_rgba(34,28,25,0.45)] text-[#221C19] hover:border-[#904528]/60 transition-all duration-300 ease-out cursor-pointer ${
              isScrolled ? 'opacity-100 -translate-y-1/2 scale-100' : 'opacity-0 -translate-y-1/2 scale-90 pointer-events-none'
            }`}
          >
            <span className="flex flex-col items-end gap-[5px] w-6" aria-hidden="true">
              <span className="block h-[2px] w-6 rounded-full bg-current group-hover:bg-[#904528] transition-colors" />
              <span className="block h-[2px] w-4 rounded-full bg-current group-hover:w-6 group-hover:bg-[#904528] transition-all duration-300" />
              <span className="block h-[2px] w-5 rounded-full bg-current group-hover:w-6 group-hover:bg-[#904528] transition-all duration-300" />
            </span>
          </button>
        </div>

        {/* Mobile / tablet hamburger */}
        <button
          type="button"
          onClick={() => (mobileMenuOpen ? closeMobile() : setMobileMenuOpen(true))}
          className="lg:hidden p-2 text-[#221C19] hover:text-[#904528] transition-colors focus:outline-none"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile / tablet menu: accordion groups */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-4 max-h-[calc(100svh-7rem)] overflow-y-auto bg-[#FFFDF9]/98 backdrop-blur-md border border-[#E8DDCF] rounded-3xl p-4 shadow-xl pointer-events-auto">
          <nav aria-label="Main" className="flex flex-col">
            {NAV_ITEMS.map((item) =>
              item.type === 'link' ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={closeMobile}
                  className={`px-3 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive(item) ? 'text-[#904528] bg-[#904528]/10' : 'text-[#221C19] hover:bg-black/5'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <div key={item.label} className="border-t border-[#EDE6DA] first:border-t-0">
                  <button
                    type="button"
                    onClick={() => setMobileGroup((g) => (g === item.label ? null : item.label))}
                    aria-expanded={mobileGroup === item.label}
                    className={`w-full flex items-center justify-between px-3 py-3 text-base font-semibold transition-colors cursor-pointer ${
                      isActive(item) || mobileGroup === item.label ? 'text-[#904528]' : 'text-[#221C19]'
                    }`}
                  >
                    {item.label}
                    <Chevron open={mobileGroup === item.label} />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      mobileGroup === item.label ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <ul className="overflow-hidden">
                      {item.items.map((sub) => (
                        <li key={sub.to}>
                          <Link
                            to={sub.to}
                            onClick={closeMobile}
                            tabIndex={mobileGroup === item.label ? 0 : -1}
                            className="block mx-1 mb-1 px-3 py-2 rounded-xl text-[14px] font-medium text-[#221C19] hover:text-[#904528] hover:bg-[#F5EFE6] transition-colors"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )
            )}
          </nav>

          <div className="pt-3 mt-2 border-t border-[#EDE6DA]">
            <Link
              to={NAV_CTA.to}
              onClick={closeMobile}
              className="block px-3 py-3 rounded-xl text-base font-semibold text-[#221C19] hover:bg-black/5 transition-colors"
            >
              {NAV_CTA.label}
            </Link>
            <Link
              to="/cart"
              onClick={closeMobile}
              className="block px-3 py-3 rounded-xl text-base font-semibold text-[#221C19] hover:bg-black/5 transition-colors"
            >
              Your bag
            </Link>
            {isLoggedIn && (
              <>
                <Link
                  to="/account"
                  onClick={closeMobile}
                  className="block px-3 py-3 rounded-xl text-base font-semibold text-[#904528] hover:bg-black/5 transition-colors"
                >
                  My Account
                </Link>
                <Link
                  to="/account?tab=events"
                  onClick={closeMobile}
                  className="block px-3 py-2.5 rounded-xl text-[15px] font-medium text-[#221C19] hover:bg-black/5 transition-colors"
                >
                  My event bookings
                </Link>
              </>
            )}
          </div>

          {/* Account */}
          <div className="pt-3 mt-3 border-t border-[#EDE6DA]">
            {isLoggedIn ? (
              <div className="flex items-center justify-between gap-3 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#221C19] truncate">{user.name}</p>
                  <p className="text-[12.5px] text-[#8C7F76] truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeMobile()
                    logOut()
                  }}
                  className="shrink-0 h-9 px-4 rounded-full border border-[#221C19]/15 text-[13px] font-semibold text-[#B4362F] cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  state={{ from: location.pathname + location.search }}
                  onClick={closeMobile}
                  className="text-center px-4 py-3 rounded-full bg-[#904528] hover:bg-[#7b381e] text-sm font-semibold uppercase tracking-wide text-white"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  state={{ from: location.pathname + location.search }}
                  onClick={closeMobile}
                  className="text-center px-4 py-3 rounded-full border border-[#221C19]/15 text-sm font-semibold uppercase tracking-wide text-[#221C19]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <DesktopDrawer open={drawerOpen} onClose={closeDrawer} isActive={isActive} returnFocusRef={burgerRef} />
    </header>
  )
}
