import { useSection } from '../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'



const BG = '#FFFDF9'
const SLIDE_SECONDS = 6

const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const topicHref = (topic) => `/enquire?topic=${encodeURIComponent(topic)}#enquiry-form`
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Enquire page — cinematic hero.
 * Big headline row, then a wide image frame that plays the four enquiry topics as a slideshow:
 * images wipe in with a slow zoom, the topic title/CTA rises in, and story-style progress
 * tabs run along the bottom. Hover pauses; clicking a tab jumps to it. Each CTA preselects
 * its topic in the form below (/enquire?topic=…#enquiry-form).
 */
export default function EnquireHeroSlideshow({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-enquire-enquire-hero-slideshow')
  const { CONTACT } = useSection('contact-content').content
  const { ENQUIRE_PATHS } = useSection('enquire-content').content


  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const layerRefs = useRef([])
  const barRefs = useRef([])
  const progressRef = useRef(null)
  const prevRef = useRef(0)
  const hoverRef = useRef(false)
  const [active, setActive] = useState(0)

  // ---- Intro ----
  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.eh-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.eh-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.eh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.eh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .fromTo(
          frameRef.current,
          { clipPath: 'inset(16% 9% 0% 9% round 28px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.5, ease: 'expo.inOut' },
          '-=0.9'
        )
        .from(layerRefs.current[0]?.querySelector('img'), { scale: 1.35, duration: 1.8 }, '<')
        .from('.eh-tab', { y: 20, opacity: 0, duration: 0.6, stagger: 0.07 }, '-=0.7')
        .from('.eh-badge', { scale: 0, rotate: -60, duration: 0.8, ease: 'back.out(1.8)' }, '-=0.6')

      gsap.to('.eh-badge-ring', { rotate: 360, duration: 22, ease: 'none', repeat: -1 })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  // ---- Slide change: image wipe, text rise, progress bar ----
  useGSAP(
    () => {
      if (!isReady) return
      const prev = prevRef.current
      const layers = layerRefs.current

      if (prev !== active) {
        layers.forEach((el, i) => gsap.set(el, { zIndex: i === active ? 2 : i === prev ? 1 : 0 }))
        const forward = active > prev || (prev === ENQUIRE_PATHS.length - 1 && active === 0)
        gsap.fromTo(
          layers[active],
          { clipPath: forward ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' }
        )
        gsap.fromTo(layers[active].querySelector('img'), { scale: 1.22 }, { scale: 1.04, duration: SLIDE_SECONDS + 1.2, ease: 'power2.out' })
        gsap.to(layers[prev].querySelector('img'), { xPercent: forward ? -6 : 6, duration: 1.2, ease: 'expo.inOut' })
        gsap.set(layers[active].querySelector('img'), { xPercent: 0 })
        prevRef.current = active
      }

      // Text for the active topic
      gsap.from('.eh-slide-line', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.08, delay: prev !== active ? 0.35 : 0.9 })
      gsap.from('.eh-slide-fade', { y: 18, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: prev !== active ? 0.55 : 1.1 })

      // Story-style progress bars
      progressRef.current?.kill()
      barRefs.current.forEach((bar, i) => gsap.set(bar, { scaleX: i < active ? 1 : 0 }))
      if (prefersReducedMotion()) {
        gsap.set(barRefs.current[active], { scaleX: 1 })
        return
      }
      progressRef.current = gsap.fromTo(
        barRefs.current[active],
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: SLIDE_SECONDS,
          ease: 'none',
          delay: prev === active ? 1.2 : 0,
          paused: hoverRef.current,
          onComplete: () => setActive((a) => (a + 1) % ENQUIRE_PATHS.length),
        }
      )
    },
    { dependencies: [active, isReady], scope: sectionRef }
  )

  const pause = () => {
    hoverRef.current = true
    progressRef.current?.pause()
  }
  const resume = () => {
    hoverRef.current = false
    progressRef.current?.resume()
  }

  const current = ENQUIRE_PATHS[active]

  return (
    <section
      ref={sectionRef}
      id="enquire-hero"
      className="relative w-full overflow-x-clip pt-32 sm:pt-40 md:pt-44 pb-16 sm:pb-20"
      style={{ backgroundColor: BG }}
    >
      {/* ============ Heading row ============ */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-8">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="eh-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="eh-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Enquire")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— let's talk")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl md:text-7xl xl:text-[5.75rem]">
            <span className="block overflow-hidden pb-2">
              <span className="eh-line inline-block">{pageCopy('text03', "Let's talk about")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="eh-line inline-block">{pageCopy('text04', "your ")}<em className="italic font-bold text-[#904528]">{pageCopy('text05', "kissa")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>
        </div>

        <div className="lg:col-span-4 lg:pb-4">
          <p className="eh-copy text-[15px] sm:text-base leading-relaxed text-[#6B615B] max-w-md">{pageCopy('text06', "Buying, commissioning, hosting or collaborating — choose what brings you here and a real person from our team will write back.")}</p>
          <div className="eh-copy mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold">
            <a href={`mailto:${CONTACT.email}`} className="text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors">
              {CONTACT.email}
            </a>
            <a href={`tel:${CONTACT.phoneHref}`} className="text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors">
              {CONTACT.phone}
            </a>
          </div>
        </div>
      </div>

      {/* ============ Cinematic frame ============ */}
      <div className="relative mt-12 sm:mt-14 lg:mt-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={frameRef}
          onMouseEnter={pause}
          onMouseLeave={resume}
          className="relative w-full h-[76svh] min-h-[540px] max-h-[820px] lg:h-[78vh] lg:min-h-[600px] overflow-hidden rounded-[28px] bg-[#2A211C]"
          style={{ willChange: 'clip-path' }}
        >
          {/* Image layers */}
          {ENQUIRE_PATHS.map((p, i) => (
            <div
              key={p.topic}
              ref={(el) => { layerRefs.current[i] = el }}
              className="absolute inset-0 overflow-hidden"
              style={{ zIndex: i === 0 ? 2 : 0 }}
              aria-hidden={i !== active}
            >
              <img src={p.image} alt="" className="absolute inset-0 w-full h-full object-cover scale-[1.04] will-change-transform" draggable="false" />
            </div>
          ))}

          {/* Legibility shades (inside the media frame only) */}
          <div className="absolute inset-0 z-[3] pointer-events-none bg-gradient-to-t from-[#120d0a]/90 via-[#120d0a]/30 to-[#120d0a]/10" />
          <div className="absolute inset-0 z-[3] pointer-events-none bg-gradient-to-r from-[#120d0a]/45 via-transparent to-transparent" />

          {/* Top bar */}
          <div className="absolute z-[4] top-0 inset-x-0 flex items-center justify-between p-5 sm:p-8 text-white">
            <span className="eh-tab inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D48D3B]" />{pageCopy('text07', "What brings you here?")}</span>
          </div>

          {/* Bottom: active topic + tabs */}
          <div className="absolute z-[4] inset-x-0 bottom-0 text-white">
            <div key={active} className="px-5 sm:px-10 lg:px-14 pb-7 sm:pb-10 max-w-3xl">
              <p className="overflow-hidden">
                <span className="eh-slide-line block text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#F0B877]">{pageCopy('text08', "Enquiry · No. 0")}{active + 1}
                </span>
              </p>
              <h2 className="mt-3 font-master-heading font-semibold leading-[1] tracking-tight text-[2.6rem] sm:text-6xl lg:text-[5.25rem]">
                <span className="block overflow-hidden pb-[0.1em]">
                  <span className="eh-slide-line block">
                    {current.title}
                    <span className="text-[#D48D3B]">.</span>
                  </span>
                </span>
              </h2>
              <p className="eh-slide-fade mt-3 sm:mt-4 max-w-md text-[15px] sm:text-base leading-relaxed text-white/80">{current.desc}</p>
              <Link
                to={topicHref(current.topic)}
                className="eh-slide-fade group mt-6 sm:mt-7 inline-flex items-center gap-3 h-12 sm:h-14 pl-6 sm:pl-7 pr-2 rounded-full bg-[#FFFDF9] text-[#1C1613] text-[13px] sm:text-sm font-semibold shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] hover:bg-[#904528] hover:text-white transition-colors duration-300"
              >
                {current.cta}
                <span className="grid place-items-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#904528] text-white transition-all duration-300 group-hover:bg-white group-hover:text-[#904528] group-hover:translate-x-0.5">
                  <Arrow size={15} />
                </span>
              </Link>
            </div>

            {/* Story-style tabs */}
            <div role="tablist" aria-label="Enquiry topics" className="grid grid-cols-4 gap-3 sm:gap-6 px-5 sm:px-10 lg:px-14 pb-5 sm:pb-8">
              {ENQUIRE_PATHS.map((p, i) => (
                <button
                  key={p.topic}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  onClick={() => setActive(i)}
                  className="eh-tab group text-left cursor-pointer"
                >
                  <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-white/25">
                    <span ref={(el) => { barRefs.current[i] = el }} className="absolute inset-0 origin-left bg-white" style={{ transform: 'scaleX(0)' }} />
                  </span>
                  <span
                    className={`mt-3 flex items-baseline gap-2 transition-colors duration-300 ${
                      i === active ? 'text-white' : 'text-white/50 group-hover:text-white/85'
                    }`}
                  >
                    <span className="font-master-heading italic text-sm tabular-nums">0{i + 1}</span>
                    <span className="hidden sm:block text-[12px] lg:text-[13px] font-semibold tracking-wide truncate">{p.title}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rotating reply badge on the frame's top edge */}
        <div className="eh-badge absolute z-10 -top-11 right-8 sm:right-14 lg:right-20 w-[88px] h-[88px] sm:w-28 sm:h-28 rounded-full bg-[#FFFDF9] shadow-[0_18px_40px_-20px_rgba(34,28,25,0.6)] grid place-items-center">
          <svg className="eh-badge-ring absolute inset-0 w-full h-full" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="eh-circle" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
            </defs>
            <text className="fill-[#904528]" style={{ fontSize: 9.5, letterSpacing: 2.4, fontWeight: 700 }}>
              <textPath href="#eh-circle">{pageCopy('text09', "REPLY IN 1–2 DAYS • REPLY IN 1–2 DAYS •")}</textPath>
            </text>
          </svg>
          <span className="relative font-devanagari font-semibold text-sm sm:text-lg text-[#D48D3B]">{pageCopy('text10', "नमस्ते")}</span>
        </div>
      </div>
    </section>
  )
}
