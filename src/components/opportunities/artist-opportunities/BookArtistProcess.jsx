import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { useAuth } from '../../../context/useAuth'
import { useSection } from '../../../context/useSiteContent'
import { ARTIST_PROFILES } from '../../../data/artistProfiles'

// Opens Account → Submit a Request with "Book an artist" already chosen.
// Logged-out visitors are sent to /login first and brought back here afterwards.
export const BOOK_ARTIST_URL = '/account?tab=submit&request=BOOK_ARTIST'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const STEP_ICONS = [
  // 1 log in
  <>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </>,
  // 2 choose "Book an artist"
  <>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M8 12.5l2.5 2.5L16 9.5" />
  </>,
  // 3 pick art form & artist
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </>,
  // 4 date, place, duration
  <>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>,
  // 5 review & confirmation
  <>
    <path d="M4 12.5 9 17.5 20 6.5" />
  </>,
]

/**
 * "Book an artist to learn" — sits between the Opportunities hero and the listings.
 * Explains the 5-step booking process that runs through the logged-in user's
 * Account → Submit a Request → "Book an artist" form, and links straight to it.
 * Text is admin-editable as page section "page-opportunities-book-artist".
 */
export default function BookArtistProcess() {
  const t = useSection('page-opportunities-book-artist')
  const { isLoggedIn } = useAuth()
  const sectionRef = useRef(null)
  const faces = ARTIST_PROFILES.filter((a) => a.portrait).slice(0, 4)

  const steps = [
    [t('text07', 'Log in or sign up'), t('text08', 'Booking runs through your Kala Ka Kissa account, so you can track every request in one place.')],
    [t('text09', 'Choose “Book an artist”'), t('text10', 'In your account, open Submit a Request and pick Book an artist.')],
    [t('text11', 'Pick an art form & artist'), t('text12', 'Choose painting, craft or any discipline, then search artists by name, art form or city.')],
    [t('text13', 'Share date, place & duration'), t('text14', 'Tell us when and where you want to learn — a single class, a weekend or a month — and what you hope to learn.')],
    [t('text15', 'We review & confirm'), t('text16', 'Our team checks each booking with the artist. Follow its status (Pending → Approved) under My Requests.')],
  ]

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.ba-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ba-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.15, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.ba-step', {
        y: 36,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ba-steps', start: 'top 85%' },
      })
      gsap.from('.ba-rail', { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: '.ba-steps', start: 'top 85%' } })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="book-an-artist" className="relative w-full overflow-hidden font-master-body bg-[#221C19] text-white py-20 sm:py-28 scroll-mt-24">
      {/* Warm glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 55% 60% at 85% 0%, rgba(212,141,59,0.22), rgba(212,141,59,0) 70%), radial-gradient(ellipse 45% 55% at 0% 100%, rgba(144,69,40,0.35), rgba(144,69,40,0) 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="ba-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#D48D3B]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#E6C27A]">
                {t('text01', 'Book an artist')}
                <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-white/60 text-sm">{t('text02', '— learn from a master')}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ba-line block">{t('text03', 'Learn the craft')}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="ba-line block">
                  {t('text04', 'from ')}<span className="italic font-medium text-[#E6A15A]">{t('text05', 'the hands')}</span>{t('text17', ' that know it')}
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-3">
            <p className="ba-fade max-w-md text-[15px] leading-relaxed text-white/75">
              {t('text06', 'Book a painter, potter or folk artist for a private class, a workshop for your group or a few weeks of lessons. Here is how a booking works.')}
            </p>
            {faces.length > 0 && (
              <div className="ba-fade mt-6 flex items-center gap-4">
                <div className="flex -space-x-3" aria-hidden="true">
                  {faces.map((a) => (
                    <img key={a.id} src={a.portrait} alt="" loading="lazy" className="w-11 h-11 rounded-full object-cover border-2 border-[#221C19]" />
                  ))}
                </div>
                <p className="text-[13px] text-white/70">
                  <span className="font-semibold text-white">{ARTIST_PROFILES.length}</span> {t('text18', 'artists you can learn from')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ============ Steps ============ */}
        <ol className="ba-steps relative mt-14 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5">
          {/* Connecting rail behind the step numbers (desktop) */}
          <span className="ba-rail hidden lg:block absolute left-[10%] right-[10%] top-[38px] h-px bg-gradient-to-r from-[#D48D3B]/0 via-[#D48D3B]/60 to-[#D48D3B]/0" aria-hidden="true" />
          {steps.map(([title, body], i) => (
            <li
              key={i}
              className="ba-step relative rounded-[22px] bg-white/[0.04] border border-white/10 p-6 hover:bg-white/[0.07] hover:border-[#D48D3B]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="relative z-10 grid place-items-center w-12 h-12 rounded-full bg-[#904528] text-white shadow-[0_10px_24px_-10px_rgba(212,141,59,0.9)]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {STEP_ICONS[i]}
                  </svg>
                </span>
                <span className="font-master-heading italic text-4xl text-white/15 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-5 font-master-heading text-xl leading-snug text-white">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/65">{body}</p>
            </li>
          ))}
        </ol>

        {/* ============ CTA ============ */}
        <div className="ba-fade mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-[22px] border border-white/10 bg-white/[0.03] px-6 sm:px-8 py-6">
          <p className="text-[14px] text-white/70 max-w-xl">
            {isLoggedIn
              ? t('text19', 'You are logged in — the booking form opens with “Book an artist” already selected.')
              : t('text20', 'You will be asked to log in first, then brought straight to the booking form.')}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 shrink-0">
            <Link
              to={BOOK_ARTIST_URL}
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#D48D3B] text-[#221C19] text-[13px] font-semibold tracking-wide hover:bg-[#E6A15A] transition-colors"
            >
              {isLoggedIn ? t('text21', 'Book an artist') : t('text22', 'Log in to book')}
              <span className="transition-transform group-hover:translate-x-1"><Arrow /></span>
            </Link>
            <Link to="/artists" className="text-[13px] font-semibold text-white underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#E6C27A] transition-colors">
              {t('text23', 'Meet the artists first')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
