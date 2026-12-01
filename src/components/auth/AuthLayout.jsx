import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'

const TABS = [
  { key: 'login', label: 'Log in', to: '/login' },
  { key: 'signup', label: 'Sign up', to: '/signup' },
]

/**
 * Shared editorial layout for /login and /signup (same language as the Enquire page).
 * Left: eyebrow → masked two-line headline → copy → benefits → three arched paintings.
 * Right: Log in / Sign up text tabs and the form, sitting directly on the page (no card).
 *
 * title: { top: 'Welcome back', em: 'kissa', before: 'to your ' }  →  "Welcome back / to your *kissa*."
 */
export default function AuthLayout({ active, from = '/', eyebrow, eyebrowNote, title, copy, points = [], images = [], children }) {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.au-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.au-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.au-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.au-copy', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
        .fromTo(
          '.au-arch',
          { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 18px 18px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 18px 18px)', duration: 1.2, ease: 'expo.out', stagger: 0.12, clearProps: 'clipPath' },
          '-=0.8'
        )
        .from('.au-arch img', { scale: 1.3, duration: 1.5, stagger: 0.12 }, '<')
      gsap.from('.au-in', { y: 18, opacity: 0, duration: 0.7, stagger: 0.05, delay: 0.35, ease: 'power3.out' })
    },
    { scope: rootRef }
  )

  return (
    <main ref={rootRef} className="w-full font-master-body bg-[#FFFDF9] overflow-x-clip pt-32 sm:pt-40 lg:pt-44 pb-20 sm:pb-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12">
        {/* ============ Editorial side ============ */}
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="au-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="au-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
              {eyebrow}
              {eyebrowNote && (
                <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {eyebrowNote}</span>
              )}
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.6rem] sm:text-6xl xl:text-[4.6rem]">
            <span className="block overflow-hidden pb-2">
              <span className="au-line inline-block">{title.top}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="au-line inline-block">
                {title.before}
                <em className="italic font-bold text-[#904528]">{title.em}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="au-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#6B615B]">{copy}</p>

          {points.length > 0 && (
            <ul className="au-copy mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[13.5px] text-[#4F4640]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D48D3B]" />
                  {p}
                </li>
              ))}
            </ul>
          )}

          {images.length > 0 && (
            <div className="hidden lg:grid mt-12 grid-cols-3 gap-4 items-end max-w-md">
              {images.map((img, i) => (
                <div
                  key={i}
                  className={`au-arch relative overflow-hidden rounded-t-full rounded-b-2xl bg-[#EFE7DB] ${i === 1 ? 'aspect-[3/5]' : 'aspect-[3/4] mb-8'}`}
                >
                  <img src={img.src} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: img.position ?? 'center' }} draggable="false" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ============ Form side ============ */}
        <div className="lg:col-span-5 lg:col-start-8 lg:pt-4">
          <nav aria-label="Account" className="au-in flex gap-8 border-b border-[#E6DED2]">
            {TABS.map((t) => (
              <Link
                key={t.key}
                to={t.to}
                state={{ from }}
                replace
                aria-current={active === t.key ? 'page' : undefined}
                className={`relative -mb-px pb-3 text-[12px] font-semibold tracking-[0.24em] uppercase transition-colors ${
                  active === t.key ? 'text-[#904528] border-b-2 border-[#904528]' : 'text-[#9E948D] hover:text-[#221C19] border-b-2 border-transparent'
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="mt-10">{children}</div>
        </div>
      </div>
    </main>
  )
}
