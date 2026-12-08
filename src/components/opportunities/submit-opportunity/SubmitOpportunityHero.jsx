import { useSection } from '../../../context/usePublicData.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'


const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** One artist bubble — arch or circle photo with a label pill. */
function ArtistChip({ artist, className = '', style }) {
  const arch = artist.shape === 'arch'
  return (
    <figure className={`relative shrink-0 ${className}`} style={{ width: artist.size, ...style }}>
      <div
        className={`overflow-hidden bg-[#EFE6D8] ring-[5px] ring-white shadow-[0_22px_40px_-18px_rgba(60,30,15,0.55)] ${arch ? 'rounded-t-full rounded-b-[18px] aspect-[3/4]' : 'rounded-full aspect-square'}`}
      >
        <img src={artist.image} alt="" className="w-full h-full object-cover" draggable="false" />
      </div>
      <figcaption className="absolute left-1/2 -bottom-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#221C19] shadow-[0_6px_14px_-6px_rgba(34,28,25,0.45)]">
        {artist.label}
      </figcaption>
    </figure>
  )
}

/**
 * Submit an Opportunity page — hero ("the broadcast").
 * The headline + CTA sit at the centre like a signal source; artists of every
 * discipline orbit around it on a tilted ellipse while ripples pulse outwards.
 * A "just applied" toast cycles below the CTA. Mobile: two drifting rows of artists.
 */
export default function SubmitOpportunityHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-submit-opportunity-submit-opportunity-hero')
  const { ORBIT_ARTISTS, RECENT_APPLICANTS } = useSection('submit-opportunity-content').content


  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const [toast, setToast] = useState(0)
  const applicant = RECENT_APPLICANTS[toast]

  // Rotate the "just applied" toast
  useEffect(() => {
    if (!isReady) return
    const id = setInterval(() => setToast((t) => (t + 1) % RECENT_APPLICANTS.length), 3400)
    return () => clearInterval(id)
  }, [isReady, RECENT_APPLICANTS.length])

  useGSAP(
    () => {
      if (!isReady) return
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.sh-eyebrow', { y: 16, opacity: 0, duration: 0.8 })
        .from('.sh-line', { yPercent: 115, rotateZ: 1.5, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.sh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
        .from('.sh-ripples', { opacity: 0, duration: 1.2 }, 0.4)
        .from('.sh-row', { opacity: 0, y: 30, duration: 1, stagger: 0.12 }, 0.6)

      // ---- Desktop orbit ----
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const stage = stageRef.current
        const chips = gsap.utils.toArray('.sh-chip', stage)
        const n = chips.length
        // Even spacing around the ellipse
        const state = chips.map((el, i) => ({ a: -Math.PI * 0.62 + (i / n) * Math.PI * 2, r: 0 }))
        const xs = chips.map((el) => gsap.quickSetter(el, 'x', 'px'))
        const ys = chips.map((el) => gsap.quickSetter(el, 'y', 'px'))
        const ss = chips.map((el) => gsap.quickSetter(el, 'scale'))

        let w = stage.clientWidth
        let h = stage.clientHeight
        const measure = () => {
          w = stage.clientWidth
          h = stage.clientHeight
        }
        window.addEventListener('resize', measure)

        gsap.set(chips, { xPercent: -50, yPercent: -50 })

        // Rounded "stadium" track (superellipse) keeps chips clear of the centre copy
        const curve = (v) => Math.sign(v) * Math.abs(v) ** (2 / 3)
        const tick = (time, dt) => {
          const rx = w * 0.44
          const ry = h * 0.44
          state.forEach((s, i) => {
            if (!reduced) s.a += (dt / 1000) * 0.045
            const sin = Math.sin(s.a)
            xs[i](w / 2 + curve(Math.cos(s.a)) * rx * s.r)
            ys[i](h / 2 + curve(sin) * ry * s.r)
            // Depth: chips passing the top / bottom shrink and fade, as if going behind the copy
            const depth = Math.abs(sin) ** 3
            ss[i]((1 - 0.42 * depth) * (0.4 + 0.6 * s.r))
            chips[i].style.opacity = String(s.r > 0.01 ? Math.min(1, s.r * 2) * (1 - 0.7 * depth) : 0)
            chips[i].style.zIndex = String(Math.round((1 - depth) * 20))
          })
        }
        gsap.ticker.add(tick)

        // Chips burst out from the centre
        gsap.to(state, { r: 1, duration: 1.8, ease: 'expo.out', stagger: 0.07, delay: 0.5 })

        return () => {
          gsap.ticker.remove(tick)
          window.removeEventListener('resize', measure)
        }
      })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  const half = Math.ceil(ORBIT_ARTISTS.length / 2)
  const rows = [ORBIT_ARTISTS.slice(0, half), ORBIT_ARTISTS.slice(half)]

  return (
    <section
      ref={sectionRef}
      id="submit-opportunity-hero"
      className="relative w-full overflow-hidden font-master-body text-[#221C19] bg-[#FFFDF9] pt-32 sm:pt-36 lg:pt-0 lg:pb-20"
    >
      <style>{`
        @keyframes sh-ripple { 0% { transform: translate(-50%,-50%) scale(0.18); opacity: .55 } 100% { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
        @keyframes sh-drift { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes sh-up { from { transform: translateY(14px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .sh-anim { animation: none !important } }
      `}</style>

      {/* Warm glow behind the centre */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 55% 50% at 50% 55%, rgba(244,226,204,0.9), rgba(255,253,249,0) 70%)' }}
        aria-hidden="true"
      />

      {/* ============ Orbit stage (desktop) ============ */}
      <div ref={stageRef} className="hidden lg:block absolute inset-x-0 top-36 h-[calc(max(100svh,820px)-9rem)]" aria-hidden="true">
        <div className="sh-ripples absolute inset-0 pointer-events-none">
          {/* orbit track */}
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] h-[90%] rounded-[50%] border border-dashed border-[#904528]/25" />
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="sh-anim absolute left-1/2 top-1/2 w-[100%] h-[92%] rounded-[50%] border-[1.5px] border-[#904528]/40"
              style={{ animation: `sh-ripple 5.4s ${i * 1.8}s cubic-bezier(0.2,0.6,0.3,1) infinite`, transform: 'translate(-50%,-50%) scale(0.18)', opacity: 0 }}
            />
          ))}
        </div>
        {ORBIT_ARTISTS.map((a) => (
          <ArtistChip key={a.label} artist={a} className="sh-chip !absolute left-0 top-0 will-change-transform" style={{ opacity: 0 }} />
        ))}
      </div>

      {/* ============ Centre copy ============ */}
      <div className="relative z-30 flex flex-col items-center text-center px-6 lg:min-h-[max(100svh,820px)] lg:pt-28 lg:justify-center pointer-events-none">
        <div className="max-w-[560px] xl:max-w-[640px] pointer-events-auto">
          <div className="sh-eyebrow flex items-center justify-center gap-3 sm:gap-4 mb-6">
            <span className="w-8 sm:w-12 h-[1.5px] bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "For organisers")}</span>
            <span className="w-8 sm:w-12 h-[1.5px] bg-[#904528]" />
          </div>

          <h1 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[1] text-[2.7rem] sm:text-6xl lg:text-[3.7rem] xl:text-[4.5rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="sh-line block">{pageCopy('text02', "Put your call")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="sh-line block">{pageCopy('text03', "before every ")}<span className="italic font-medium text-[#904528]">{pageCopy('text04', "artist")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="sh-copy mt-5 sm:mt-6 max-w-md mx-auto text-[15px] sm:text-base leading-relaxed text-[#5C534D]">{pageCopy('text05', "Exhibitions, auditions, workshops, open calls — list yours for free and it reaches painters, dancers, musicians and makers across India.")}</p>

          <div className="sh-copy mt-8 flex flex-col sm:flex-row items-center justify-center gap-x-7 gap-y-4">
            <a
              href="#submit-form"
              className="group relative inline-flex items-center gap-3 h-14 px-8 rounded-full bg-[#904528] text-white text-sm font-semibold tracking-wide shadow-[0_18px_34px_-14px_rgba(144,69,40,0.85)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text06', "Start your listing")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/opportunities"
              className="text-sm font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text07', "See live opportunities")}</Link>
          </div>

          {/* "Just applied" toast */}
          <div className="sh-copy mt-8 flex justify-center" aria-live="polite">
            <div
              key={toast}
              className="sh-anim inline-flex items-center gap-3 rounded-full bg-white pl-1.5 pr-5 py-1.5 shadow-[0_14px_30px_-16px_rgba(34,28,25,0.5)] border border-[#221C19]/[0.06] animate-[sh-up_0.6s_cubic-bezier(0.22,1,0.36,1)]"
            >
              <img src={applicant.image} alt="" className="w-9 h-9 rounded-full object-cover" />
              <span className="text-left leading-tight">
                <span className="block text-[12.5px] font-semibold text-[#221C19]">
                  {applicant.name}, {applicant.art.toLowerCase()}{pageCopy('text08', " from ")}{applicant.city}
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-[#2F7A4B] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F7A4B]" />{pageCopy('text09', "just applied to an open call")}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============ Drifting artist rows (mobile / tablet) ============ */}
      <div className="lg:hidden relative mt-14 pb-16 sm:pb-20 space-y-8 overflow-hidden" aria-hidden="true">
        {rows.map((row, r) => (
          <div key={r} className="sh-row flex w-max">
            <div
              className="sh-anim flex gap-6 sm:gap-8 pr-6 sm:pr-8 pb-4"
              style={{ animation: `sh-drift ${r ? 34 : 28}s linear infinite ${r ? 'reverse' : ''}` }}
            >
              {[...row, ...row, ...row, ...row].map((a, i) => (
                <ArtistChip key={`${a.label}-${i}`} artist={{ ...a, size: Math.round(a.size * 0.82) }} className="self-end" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
