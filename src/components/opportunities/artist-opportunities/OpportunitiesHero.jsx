import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { OPPORTUNITY_TYPES, daysLeft } from '../../../data/opportunities'

const STAGE = '#FFF9F0'

// Velvet folds: repeating light/dark terracotta bands + depth shading
const VELVET = [
  'linear-gradient(180deg, rgba(40,14,6,0.45) 0%, rgba(40,14,6,0) 18%, rgba(40,14,6,0) 80%, rgba(40,14,6,0.35) 100%)',
  'repeating-linear-gradient(90deg, #6E2815 0px, #8E3A20 18px, #A9492A 30px, #8E3A20 42px, #6E2815 60px)',
].join(', ')

const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** One curtain panel. `side` = 'left' | 'right'. Opens by bunching towards its edge. */
function Curtain({ side }) {
  const left = side === 'left'
  return (
    <div className={`oh-curtain oh-curtain-${side} absolute top-0 bottom-0 ${left ? 'left-0' : 'right-0'} w-1/2 z-20 pointer-events-none`} style={{ transformOrigin: left ? 'left center' : 'right center' }} aria-hidden="true">
      <div className="oh-sway absolute inset-0" style={{ transformOrigin: left ? 'left top' : 'right top' }}>
        <div className="absolute inset-0" style={{ background: VELVET }} />
        {/* Inner edge shadow + soft highlight */}
        <div
          className="absolute inset-y-0 w-10"
          style={{
            [left ? 'right' : 'left']: 0,
            background: `linear-gradient(${left ? '90deg' : '270deg'}, rgba(0,0,0,0) 0%, rgba(30,10,4,0.35) 100%)`,
          }}
        />
        {/* Gold tie-back */}
        <div className="absolute top-[58%] h-3 rounded-full bg-gradient-to-r from-[#B8893A] via-[#E6C27A] to-[#A47528] shadow" style={{ [left ? 'right' : 'left']: '-6px', width: '70%' }} />
      </div>
    </div>
  )
}

/**
 * Artist Opportunities page — hero ("the stage").
 * Terracotta velvet curtains draw open on load to reveal a spotlit stage with the headline;
 * a wooden stage floor carries a scrolling "Now casting" ticker of open calls.
 * Curtains sway gently with the mouse.
 */
export default function OpportunitiesHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-opportunities-opportunities-hero')


  // Live API records; the visual markup below is unchanged.
  const { opportunities } = usePublicData()


  const sectionRef = useRef(null)
  const [now] = useState(() => Date.now())

  const open = useMemo(
    () =>
      opportunities
        .map((o) => ({ ...o, left: daysLeft(o.deadline, now) }))
        .filter((o) => o.left >= 0)
        .sort((a, b) => a.left - b.left),
    [now, opportunities]
  )

  useGSAP(
    () => {
      if (!isReady) return
      const mm = gsap.matchMedia()
      // How far each curtain stays visible once open (fraction of its half)
      mm.add({ desktop: '(min-width: 768px)', mobile: '(max-width: 767px)' }, (ctx) => {
        const keep = ctx.conditions.desktop ? 0.26 : 0.16
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.set('.oh-curtain', { scaleX: 1 })
          .to('.oh-curtain', { scaleX: keep, duration: 2, ease: 'expo.inOut', delay: 0.2 })
          .from('.oh-spot', { opacity: 0, duration: 1.4 }, '-=1.3')
          .from('.oh-eyebrow', { y: 16, opacity: 0, duration: 0.8 }, '-=1.1')
          .from('.oh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.9')
          .from('.oh-copy', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
          .from('.oh-floor', { yPercent: 100, duration: 1 }, '-=1.4')

        if (ctx.conditions.desktop) {
          // Curtains sway a little with the mouse
          const swayL = gsap.quickTo('.oh-curtain-left .oh-sway', 'skewX', { duration: 1.2, ease: 'power3.out' })
          const swayR = gsap.quickTo('.oh-curtain-right .oh-sway', 'skewX', { duration: 1.2, ease: 'power3.out' })
          const onMove = (e) => {
            const p = e.clientX / window.innerWidth - 0.5
            swayL(p * 3)
            swayR(p * 3)
          }
          window.addEventListener('mousemove', onMove)
          return () => window.removeEventListener('mousemove', onMove)
        }
      })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  const ticker = open.map((o) => `${OPPORTUNITY_TYPES[o.type]} · ${o.title} · ${o.left === 0 ? 'closes today' : `${o.left} days left`}`)

  return (
    <section ref={sectionRef} id="opportunities-hero" className="relative w-full font-master-body bg-[#FFFDF9] pt-28 sm:pt-36 lg:pt-40 pb-10 sm:pb-14 px-3 sm:px-6 lg:px-8">
      <div className="relative max-w-[1500px] mx-auto min-h-[640px] h-[calc(100svh-10rem)] sm:h-[calc(100svh-12rem)] max-h-[900px] rounded-[28px] overflow-hidden flex flex-col shadow-[0_40px_80px_-50px_rgba(34,28,25,0.7)]" style={{ backgroundColor: STAGE }}>
      <style>{`@keyframes oh-tick { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>

      {/* Spotlight */}
      <div
        className="oh-spot absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 38% 75% at 50% 0%, rgba(255,226,180,0.85), rgba(255,226,180,0) 72%)' }}
        aria-hidden="true"
      />

      {/* Valance (top curtain border) */}
      <div className="absolute top-0 inset-x-0 z-30 h-16 sm:h-24 pointer-events-none drop-shadow-[0_8px_10px_rgba(40,14,6,0.25)]" aria-hidden="true">
        {/* solid band */}
        <div className="absolute inset-x-0 top-0 bottom-[26px]" style={{ background: VELVET }} />
        {/* drapes hanging down in rounded swags */}
        <div
          className="absolute inset-x-0 bottom-0 h-[26px]"
          style={{
            background: VELVET,
            WebkitMask: 'radial-gradient(circle 32px at 50% 0, #000 97%, #0000 100%) 0 0 / 64px 100% repeat-x',
            mask: 'radial-gradient(circle 32px at 50% 0, #000 97%, #0000 100%) 0 0 / 64px 100% repeat-x',
          }}
        />
        {/* gold trim */}
        <div className="absolute inset-x-0 bottom-[26px] h-[3px] bg-gradient-to-r from-[#A47528] via-[#E6C27A] to-[#A47528]" />
      </div>

      <Curtain side="left" />
      <Curtain side="right" />

      {/* ============ On stage ============ */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-[18%] md:px-[16%] pt-20 sm:pt-24 pb-8">
        <div className="text-center max-w-3xl">
          <p className="oh-eyebrow inline-flex items-center gap-3 text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
            <span className="w-6 sm:w-10 h-px bg-[#904528]" />{pageCopy('text01', "Now casting")}<span className="w-6 sm:w-10 h-px bg-[#904528]" />
          </p>

          <h1 className="mt-5 sm:mt-6 font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.4rem] sm:text-6xl md:text-[4.2rem] xl:text-[5.4rem]">
            <span className="block overflow-hidden pb-2">
              <span className="oh-line inline-block">{pageCopy('text02', "Your next stage")}</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="oh-line inline-block">{pageCopy('text03', "is ")}<em className="italic font-bold text-[#904528]">{pageCopy('text04', "calling")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="oh-copy mt-5 max-w-lg mx-auto text-[14.5px] sm:text-base leading-relaxed text-[#5C534D]">{pageCopy('text05', "Auditions, open calls, residencies and competitions for every kind of artist — ")}{open.length}{pageCopy('text06', " open right now, all free to apply.")}</p>

          <div className="oh-copy mt-8 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-4">
            <a
              href="#listings"
              className="group inline-flex items-center gap-3 h-12 sm:h-14 px-7 sm:px-8 rounded-full bg-[#904528] text-white text-[13px] sm:text-sm font-semibold tracking-wide shadow-[0_16px_32px_-14px_rgba(144,69,40,0.85)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text07', "Take the stage")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/opportunities/submit"
              className="text-[13px] sm:text-sm font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text08', "Post an opportunity")}</Link>
          </div>
        </div>
      </div>

      {/* ============ Stage floor + ticker ============ */}
      <div className="oh-floor relative z-10 h-20 sm:h-24 overflow-hidden" style={{ background: 'linear-gradient(180deg, #D8B48A 0%, #C29A6E 40%, #A8805A 100%)' }}>
        {/* floorboards */}
        <div className="absolute inset-0 opacity-30" style={{ background: 'repeating-linear-gradient(90deg, rgba(90,55,30,0.35) 0 1px, transparent 1px 140px)' }} aria-hidden="true" />
        <div className="absolute top-0 inset-x-0 h-[3px] bg-[#8C6440]/60" aria-hidden="true" />
        <div className="relative h-full flex items-center" aria-label="Open calls">
          <div className="flex w-max animate-[oh-tick_45s_linear_infinite] hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {ticker.map((t, i) => (
                  <li key={`${copy}-${i}`} className="flex items-center">
                    <Link
                      to={`/opportunities/${open[i].slug}`}
                      tabIndex={copy === 1 ? -1 : 0}
                      className="px-6 font-master-heading italic text-[1.05rem] sm:text-xl text-[#2A1A10] hover:text-[#FFF9F0] transition-colors whitespace-nowrap"
                    >
                      {t}
                    </Link>
                    <span className="text-[#FFF3DC] text-sm" aria-hidden="true">✦</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
