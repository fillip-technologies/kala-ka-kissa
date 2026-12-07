import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'

const SOCIAL_ICONS = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
      <path d="m10 9.5 4.5 2.5-4.5 2.5z" fill="currentColor" />
    </>
  ),
  website: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
}

/**
 * Artist profile — intro.
 * Left: large portrait. Right: breadcrumb, designation, name, place, quote, bio, stats,
 * Commission button and social links.
 */
export default function ArtistIntro({ artist }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artist-intro')


  const sectionRef = useRef(null)
  const first = artist.name.split(' ')[0]

  useGSAP(
    () => {
      gsap.from('.ai-photo', { opacity: 0, y: 30, duration: 1, ease: 'power3.out' })
      gsap.from('.ai-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', delay: 0.15 })
      gsap.from('.ai-in', { opacity: 0, y: 20, duration: 0.7, stagger: 0.06, delay: 0.25, ease: 'power3.out' })
    },
    { scope: sectionRef }
  )

  const stats = [
    { value: `${artist.works}+`, label: 'Works' },
    { value: artist.years, label: 'Years' },
    { value: artist.artForm, label: 'Art form' },
  ]

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 lg:pt-44 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Portrait */}
        <div className="lg:col-span-5">
          <div className="ai-photo aspect-[4/5] rounded-3xl overflow-hidden bg-[#EDE7DC]">
            <img src={artist.portrait} alt={artist.name} className="w-full h-full object-cover" style={{ objectPosition: artist.position ?? '50% 35%' }} draggable="false" />
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-7">
          <nav aria-label="Breadcrumb" className="ai-in text-[12px] text-[#8C7F76]">
            <Link to="/" className="hover:text-[#904528]">{pageCopy('text01', "Home")}</Link>
            <span className="mx-2">/</span>
            <Link to="/artists" className="hover:text-[#904528]">{pageCopy('text02', "Artists")}</Link>
            <span className="mx-2">/</span>
            <span className="text-[#221C19]">{artist.name}</span>
          </nav>

          <p className="ai-in mt-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">
            <span className="w-10 h-px bg-[#904528]" />
            {artist.discipline}
          </p>

          <h1 className="mt-4 font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.8rem] sm:text-6xl xl:text-[4.5rem]">
            <span className="block overflow-hidden pb-2">
              <span className="ai-line inline-block">
                {artist.name}
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="ai-in mt-2 flex items-center gap-2 text-[15px] text-[#6B615B]">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            {artist.location}
          </p>

          <blockquote className="ai-in mt-8 pl-5 border-l-2 border-[#D48D3B] font-master-heading italic text-xl sm:text-2xl leading-snug text-[#1C1613]">
            “{artist.quote}”
          </blockquote>

          <p className="ai-in mt-6 max-w-xl text-[15px] sm:text-base leading-relaxed text-[#5C534D]">{artist.bio}</p>

          <dl className="ai-in mt-8 flex flex-wrap items-center divide-x divide-[#221C19]/15">
            {stats.map((s, i) => (
              <div key={s.label} className={i === 0 ? 'pr-6' : 'px-6'}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-2xl sm:text-3xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>

          <div className="ai-in mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/enquire?topic=Commission%20a%20piece#enquiry-form"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text03', "Commission ")}{first}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            {artist.commissions && (
              <span className="inline-flex items-center gap-2 text-[13px] text-[#2F7A47]">
                <span className="w-2 h-2 rounded-full bg-[#3E9B5B]" />{pageCopy('text04', "Taking commissions")}</span>
            )}
            <ul className="flex items-center gap-2 sm:ml-auto">
              {Object.entries(artist.socials).map(([k, href]) => (
                <li key={k}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${artist.name} on ${k}`}
                    className="grid place-items-center w-10 h-10 rounded-full border border-[#221C19]/15 text-[#4F4640] hover:bg-[#221C19] hover:text-white transition-colors"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {SOCIAL_ICONS[k] ?? SOCIAL_ICONS.website}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
