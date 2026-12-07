import { useSection } from '../../context/usePublicData.js'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'


/** Small eight-petal ornament used as the centre divider */
const Ornament = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      {[0, 45, 90, 135].map((r) => (
        <ellipse key={r} cx="32" cy="32" rx="8" ry="26" transform={`rotate(${r} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="6" />
    </g>
    <circle cx="32" cy="32" r="2.4" fill="currentColor" />
  </svg>
)

/**
 * About Section 4 — Mission & Vision
 * Two arched "jharokha" image cards (vision offset lower on desktop) joined by a
 * dotted thread with a spinning ornament. Statements darken word by word on scroll.
 */
export default function MissionVision() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-about-mission-vision')
  const { missionVision } = useSection('about-content').content


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.mv-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.mv-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      gsap.utils.toArray('.mv-card').forEach((card) => {
        const arch = card.querySelector('.mv-arch')
        const img = card.querySelector('.mv-img')

        // Arch window opens from the bottom up
        gsap.fromTo(
          arch,
          { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0px 0px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0px 0px)',
            duration: 1.5,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: card, start: 'top 80%' },
          }
        )

        // Image drifts inside the arch while scrolling
        gsap.fromTo(
          img,
          { yPercent: -8, scale: 1.18 },
          {
            yPercent: 8,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        )

        // Label + points
        gsap.from(card.querySelectorAll('.mv-item'), {
          y: 30,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 65%' },
        })

        // Statement darkens word by word
        gsap.fromTo(
          card.querySelectorAll('.mv-word'),
          { color: '#C6BBAE' },
          {
            color: '#1C1613',
            stagger: 0.06,
            ease: 'none',
            scrollTrigger: { trigger: card.querySelector('.mv-statement'), start: 'top 85%', end: 'bottom 50%', scrub: 0.5 },
          }
        )
      })

      // Centre thread draws down, ornament spins with scroll
      gsap.from('.mv-thread', {
        scaleY: 0,
        transformOrigin: 'top center',
        ease: 'none',
        scrollTrigger: { trigger: '.mv-grid', start: 'top 70%', end: 'bottom 70%', scrub: 0.6 },
      })
      gsap.to('.mv-ornament', {
        rotate: 360,
        ease: 'none',
        scrollTrigger: { trigger: '.mv-grid', start: 'top bottom', end: 'bottom top', scrub: 1 },
      })
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="mission-vision"
      ref={sectionRef}
      className="relative w-full overflow-hidden py-20 sm:py-28 md:py-32 text-[#221C19]"
      style={canvasTextureStyle}
    >
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 sm:-top-4 left-[-2vw] font-master-heading italic text-[24vw] md:text-[16vw] leading-none text-[#904528]/[0.05]"
      >{pageCopy('text01', "Drishti")}</span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-16 mb-14 sm:mb-20">
          <div className="max-w-2xl">
            <div className="mv-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text02', "Mission & Vision")}</span>
              <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">{pageCopy('text03', "— why we exist")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.55rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="mv-line block">{pageCopy('text04', "What we do today,")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="mv-line block">{pageCopy('text05', "what we ")}<span className="italic font-medium text-[#904528]">{pageCopy('text06', "dream")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <p className="mv-fade max-w-sm text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">{pageCopy('text07', "Our mission is the work we show up for every day. Our vision is the India we are building it towards.")}</p>
        </div>

        {/* ================= Cards ================= */}
        <div className="mv-grid relative grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-12 lg:gap-24">
          {/* Centre thread + ornament (desktop) */}
          <div className="hidden md:flex absolute inset-y-0 left-1/2 -translate-x-1/2 flex-col items-center pointer-events-none" aria-hidden="true">
            <span className="mv-thread flex-1 w-px border-l border-dashed border-[#904528]/35" />
            <span className="absolute top-[38%] -translate-y-1/2 p-2 rounded-full" style={{ backgroundColor: '#F4EFE6' }}>
              <Ornament className="mv-ornament w-12 h-12 text-[#D48D3B]" />
            </span>
          </div>

          {missionVision.map((item, idx) => (
            <article key={item.id} className={`mv-card relative ${idx === 1 ? 'md:mt-40 lg:mt-56' : ''}`}>
              {/* Arched image window */}
              <div className="relative isolate">
                <div
                  className="mv-arch relative w-full aspect-[4/5] overflow-hidden bg-[#E9E1D4] shadow-[0_40px_80px_-40px_rgba(34,28,25,0.45)]"
                  style={{ borderRadius: '999px 999px 0 0' }}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    draggable="false"
                    className="mv-img absolute inset-0 w-full h-full object-cover will-change-transform"
                    style={{ objectPosition: item.position }}
                  />
                </div>
                {/* Thin gold outline offset behind the arch */}
                <span
                  aria-hidden="true"
                  className="absolute -inset-3 sm:-inset-4 -z-10 border border-[#D48D3B]/50"
                  style={{ borderRadius: '999px 999px 0 0', borderBottom: 'none' }}
                />
                {/* Label badge */}
                <span className="mv-item absolute -bottom-5 left-6 sm:left-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#904528] text-white font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase shadow-[0_12px_24px_-10px_rgba(144,69,40,0.6)]">
                  {item.label}
                </span>
              </div>

              {/* Text */}
              <div className="pt-12 sm:pt-14">
                <span className="mv-item block font-devanagari text-sm sm:text-base font-semibold text-[#904528] mb-3">{item.hindi}</span>

                <p className="mv-statement font-master-heading text-[1.6rem] sm:text-[2rem] lg:text-[2.3rem] leading-[1.2] tracking-[-0.01em]">
                  {item.statement.split(' ').map((w, i) => (
                    <span key={i} className="mv-word">
                      {w}{' '}
                    </span>
                  ))}
                </p>

                <ul className="mt-8 border-t border-[#904528]/15">
                  {item.points.map((p, i) => (
                    <li
                      key={p}
                      className="mv-item flex items-baseline gap-4 py-4 border-b border-[#904528]/15 font-master-body text-[15px] sm:text-base text-[#3D3531]"
                    >
                      <span className="font-master-heading italic text-[#D48D3B] text-lg w-6 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
