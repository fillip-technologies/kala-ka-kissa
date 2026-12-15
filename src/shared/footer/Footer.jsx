import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import logoImg from '../../assets/logo.png'
import { fromSite } from '../../api/contentStore'
import { CONTACT } from '../../constants/contact'

const DEMO_COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Shop Paintings', to: '/paintings' },
      { label: 'Shop Crafts', to: '/crafts' },
      { label: 'Stories of Artists', to: '/stories' },
      { label: 'Street Podcasts', to: '/podcasts' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Exhibitions & Events', to: '/events' },
      { label: 'Artist Opportunities', to: '/opportunities' },
      { label: 'Artists', to: '/artists' },
      { label: 'Collaborate', to: '/collaborate' },
    ],
  },
  {
    title: 'Kala Ka Kissa',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Log in / Sign up', to: '/login' },
      { label: 'Contact', to: '/enquire' },
    ],
  },
]

const DEMO_SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/kalakakissa/',
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@kalakakissa',
    icon: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10.5 9.5 4 2.5-4 2.5v-5Z" fill="currentColor" />
      </>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61596844951411',
    icon: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V9a.5.5 0 0 1 .5-.5Z" />,
  },
  {
    label: 'X',
    href: '#',
    icon: <path d="M4 4l16 16M20 4 4 20" />,
  },
]

// Admin-editable (site section "footer") — the values above are the fallback
const COLUMNS = fromSite('footer', 'columns', DEMO_COLUMNS)
// Icons stay in code; the admin sets each network's link (matched by label)
const SOCIALS = DEMO_SOCIALS.map((s) => {
  const saved = fromSite('footer', 'socials', []).find((x) => x.label?.toLowerCase() === s.label.toLowerCase())
  const href = saved?.href?.trim()
  return href && href !== '#' ? { ...s, href } : s
}).filter((s) => s.href && s.href !== '#')
const WORDMARK = fromSite('footer', 'wordmark', 'Kala Ka Kissa')
const DESCRIPTION = fromSite('footer', 'description', "A home for India's artists — their work, their stories and the stages waiting for them.")
const COPYRIGHT = fromSite('footer', 'copyright', 'Kala Ka Kissa. All rights reserved.')
const CREDIT = fromSite('footer', 'credit', 'Fillip Technologies')

// Shares the admin-editable "contact-content" section with the Enquire page
const CONTACT_ITEMS = [
  { label: 'Visit us', value: CONTACT.location, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.location)}`, external: true, span: 'sm:col-span-2 lg:col-span-4' },
  { label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}`, span: 'lg:col-span-3' },
  { label: 'Call', value: CONTACT.phone, href: `tel:${CONTACT.phoneHref}`, span: 'lg:col-span-2' },
  { label: 'YouTube', value: CONTACT.youtubeLabel, href: CONTACT.youtube, external: true, span: 'lg:col-span-3' },
]

export default function Footer() {
  const footerRef = useRef(null)
  const { pathname } = useLocation()

  // The footer stays mounted while pages swap above it, so its ScrollTrigger
  // start points go stale whenever the page height changes (new route, pinned
  // sections removed, lazy images loading). Stale points can sit below the
  // page's max scroll → the reveal never fires and the text stays invisible.
  // Re-measure after every route change and whenever the document resizes.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [pathname])

  useEffect(() => {
    let timer
    let lastHeight = document.documentElement.scrollHeight
    const ro = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight
      if (h === lastHeight) return
      lastHeight = h
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    ro.observe(document.body)
    return () => {
      ro.disconnect()
      clearTimeout(timer)
    }
  }, [])

  useGSAP(
    () => {
      // `once`: after the footer has been revealed it never hides again
      gsap.from('.ft-col', {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ft-cols', start: 'top 90%', once: true },
      })
      // Giant wordmark: letters rise out of a mask one by one
      gsap.from('.ft-char', {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.04,
        ease: 'power4.out',
        scrollTrigger: { trigger: '.ft-wordmark', start: 'top 95%', once: true },
      })
    },
    { scope: footerRef }
  )

  return (
    <footer ref={footerRef} className="relative w-full overflow-hidden text-[#221C19] mt-auto" style={canvasTextureStyle}>
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-20 sm:pt-24">
        {/* ================= Brand + link columns ================= */}
        <div className="ft-cols grid grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 pb-12">
          <div className="ft-col col-span-2 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-4" aria-label="Kala Ka Kissa — home">
              <img src={logoImg} alt="" className="w-16 h-16 object-contain" />
              <span>
                <span className="block font-master-heading text-2xl text-[#1C1613]">Kala Ka Kissa</span>
                <span className="block font-devanagari text-sm text-[#904528]">हर कलाकार का हिस्सा</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs font-master-body text-sm leading-relaxed text-[#5C534D]">
              {DESCRIPTION}
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  {...(s.href && s.href !== '#' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  aria-label={s.label}
                  className="grid place-items-center w-11 h-11 rounded-full border border-[#221C19]/15 text-[#221C19] hover:bg-[#904528] hover:border-[#904528] hover:text-white hover:-translate-y-1 transition-all duration-300"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {s.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col, i) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className={`ft-col ${i === 2 ? 'col-span-2 sm:col-span-1' : ''} lg:col-span-2 ${i === 0 ? 'lg:col-start-6' : ''}`}
            >
              <p className="font-master-body text-[11px] font-bold tracking-[0.26em] uppercase text-[#904528]">{col.title}</p>
              <ul className="mt-5 flex flex-col gap-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="group/fl inline-flex items-center font-master-body text-[15px] text-[#3A302B] hover:text-[#904528] transition-colors"
                    >
                      <span className="w-0 mr-0 h-px bg-[#904528] transition-all duration-300 group-hover/fl:w-3 group-hover/fl:mr-2" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* ================= Contact details ================= */}
        <address className="ft-col not-italic grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-6 py-8 border-t border-[#221C19]/12">
          {CONTACT_ITEMS.map((c) => (
            <div key={c.label} className={c.span}>
              <p className="font-master-body text-[11px] font-bold tracking-[0.26em] uppercase text-[#904528]">{c.label}</p>
              <a
                href={c.href}
                {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="mt-2 block font-master-body text-[15px] leading-relaxed text-[#3A302B] hover:text-[#904528] transition-colors break-words"
              >
                {c.value}
              </a>
            </div>
          ))}
        </address>
      </div>

      {/* ================= Giant wordmark ================= */}
      <div className="ft-wordmark relative w-full px-4 select-none" aria-hidden="true">
        <p className="text-center font-master-heading italic leading-[0.85] tracking-[-0.03em] text-[#904528]/90 text-[15.5vw] whitespace-nowrap">
          {WORDMARK.split('').map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.06em]">
              <span className="ft-char inline-block">{ch === ' ' ? ' ' : ch}</span>
            </span>
          ))}
        </p>
      </div>

      {/* ================= Bottom bar ================= */}
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-7 border-t border-[#221C19]/12">
          <p className="font-master-body text-xs text-[#8C7F76]">
            &copy; {new Date().getFullYear()} {COPYRIGHT}
          </p>
          <p className="font-master-body text-xs text-[#8C7F76]">
            Designed &amp; developed by <span className="font-semibold text-[#904528]">{CREDIT}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
