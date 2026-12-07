import { useSection } from '../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'


// Back-of-card tints (light, warm brand palette)
const BACK_TINTS = ['#F6E6DA', '#F4EDE3', '#F2EBDC', '#F3E4D6']

/**
 * About Section 3 — What we believe
 * 3D flip cards that rise off a "table": the row starts lying flat in perspective and
 * stands up as it scrolls in. Hover (mouse) or tap (touch) turns a card over to read
 * the value on its back. The first card flips once on its own as a hint.
 */
export default function OurValues() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-about-our-values')
  const { values } = useSection('about-content').content


  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const tableRef = useRef(null)
  const touchedRef = useRef(false)
  const lastPointer = useRef('mouse')
  const [flipped, setFlipped] = useState(() => values.map(() => false))

  const setCard = (i, on) => setFlipped((f) => f.map((v, j) => (j === i ? on : v)))

  useGSAP(
    (context, contextSafe) => {
      // Header reveal
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.ov-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ov-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      // Triggers use the untransformed stage so the tilt doesn't skew the measurements
      const stage = stageRef.current
      const slots = gsap.utils.toArray('.ov-slot')
      const mm = gsap.matchMedia()

      // Desktop: the whole row lies flat on the table, then stands up; cards lift one after another
      mm.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          tableRef.current,
          { rotateX: 62, y: 140, scale: 0.86, transformOrigin: 'center bottom' },
          {
            rotateX: 0,
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 45%', scrub: 0.8 },
          }
        )
        slots.forEach((slot, i) => {
          gsap.fromTo(
            slot,
            { z: -260 - i * 90, rotateX: 18, opacity: 0.2 },
            {
              z: 0,
              rotateX: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: stage, start: `top+=${i * 30} 95%`, end: `top+=${i * 30} 45%`, scrub: 0.8 },
            }
          )
        })
      })

      // Mobile / tablet: each card stands up on its own as it scrolls in
      mm.add('(max-width: 1023px)', () => {
        slots.forEach((slot) => {
          gsap.fromTo(
            slot,
            { rotateX: 48, y: 80, opacity: 0, transformOrigin: 'center bottom' },
            {
              rotateX: 0,
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: slot, start: 'top 98%', end: 'top 62%', scrub: 0.6 },
            }
          )
        })
      })

      // One-time hint: the first card turns over and back
      let t1
      let t2
      const hint = contextSafe(() => {
        if (touchedRef.current) return
        t1 = setTimeout(() => !touchedRef.current && setCard(0, true), 250)
        t2 = setTimeout(() => !touchedRef.current && setCard(0, false), 1900)
      })
      gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top 40%', once: true, onEnter: hint } })

      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="values"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#FFFDF9] text-[#221C19] py-20 sm:py-28 md:py-32"
    >
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 sm:-top-10 right-[-2vw] font-master-heading italic text-[22vw] md:text-[16vw] leading-none text-[#904528]/[0.04]"
      >{pageCopy('text01', "Vishwas")}</span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-16 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="ov-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text02', "What we believe")}</span>
              <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">{pageCopy('text03', "— our values")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.55rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ov-line block">{pageCopy('text04', "Four promises")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="ov-line block">{pageCopy('text05', "we ")}<span className="italic font-medium text-[#904528]">{pageCopy('text06', "keep")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <p className="ov-fade max-w-sm text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">{pageCopy('text07', "The things we will not trade away — for any sale, any trend, or any shortcut. Turn a card to read the promise.")}</p>
        </div>

        {/* ================= 3D card table ================= */}
        <div ref={stageRef} style={{ perspective: '1600px' }}>
          <div
            ref={tableRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {values.map((v, i) => {
              const isFlipped = flipped[i]
              return (
                <div key={v.id} className="ov-slot will-change-transform" style={{ transformStyle: 'preserve-3d', perspective: '1400px' }}>
                  <button
                    type="button"
                    aria-pressed={isFlipped}
                    aria-label={`${v.title} — ${isFlipped ? 'showing the promise' : 'turn card to read the promise'}`}
                    onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return
                      touchedRef.current = true
                      setCard(i, true)
                    }}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setCard(i, false)}
                    onClick={() => {
                      touchedRef.current = true
                      if (lastPointer.current !== 'mouse') setCard(i, !isFlipped)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        touchedRef.current = true
                        setCard(i, !isFlipped)
                      }
                    }}
                    className="group relative block w-full h-[440px] sm:h-[420px] lg:h-[470px] xl:h-[500px] cursor-pointer text-left outline-none rounded-[26px] focus-visible:ring-2 focus-visible:ring-[#904528] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFDF9]"
                  >
                    <div
                      className="relative w-full h-full transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: isFlipped ? 'rotateY(180deg) translateZ(1px)' : 'rotateY(0deg)',
                      }}
                    >
                      {/* ---------- Front ---------- */}
                      <div className="absolute inset-0 rounded-[26px] overflow-hidden bg-[#2A211C] shadow-[0_35px_60px_-30px_rgba(34,28,25,0.55)] [backface-visibility:hidden]">
                        <img
                          src={v.image}
                          alt={v.alt}
                          loading="lazy"
                          draggable="false"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                          style={{ objectPosition: v.position }}
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/85 via-[#1C1613]/15 to-transparent" />

                        <div className="absolute top-5 left-5 right-5 flex items-center justify-between">
                          <span className="font-master-heading italic text-4xl text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">{v.number}</span>
                          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white transition-transform duration-500 group-hover:rotate-180">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M21 12a9 9 0 1 1-3-6.7" />
                              <path d="M21 4v5h-5" />
                            </svg>
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-6">
                          <span className="block font-devanagari text-sm font-semibold text-[#E9B27A] mb-1">{v.hindi}</span>
                          <h3 className="font-master-heading text-white text-[1.9rem] lg:text-[2rem] leading-[1.05]">
                            {v.title}
                            <span className="text-[#D48D3B]">.</span>
                          </h3>
                        </div>
                      </div>

                      {/* ---------- Back ---------- */}
                      <div
                        className="absolute inset-0 rounded-[26px] overflow-hidden border border-[#904528]/15 shadow-[0_35px_60px_-30px_rgba(34,28,25,0.45)] [backface-visibility:hidden] flex flex-col p-7 lg:p-8"
                        style={{ transform: 'rotateY(180deg)', backgroundColor: BACK_TINTS[i % BACK_TINTS.length] }}
                      >
                        {/* Small image chip */}
                        <div className="flex items-center gap-3">
                          <span className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-white shadow-md shrink-0">
                            <img src={v.image} alt="" className="w-full h-full object-cover" style={{ objectPosition: v.position }} />
                          </span>
                          <span className="font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#904528]">{pageCopy('text08', "Promise ")}{v.number}
                          </span>
                        </div>

                        <span className="mt-8 block font-devanagari text-base font-semibold text-[#904528]">{v.hindi}</span>
                        <h3 className="mt-1 font-master-heading text-[#1C1613] text-[2rem] lg:text-[2.15rem] leading-[1.04] tracking-[-0.01em]">
                          {v.title}
                          <span className="text-[#D48D3B]">.</span>
                        </h3>
                        <p className="mt-4 text-[#6B615B] text-[15px] leading-relaxed font-master-body">{v.body}</p>

                        {/* Outlined number */}
                        <span
                          aria-hidden="true"
                          className="mt-auto self-end font-master-heading italic leading-none text-[6.5rem] text-transparent -mb-3"
                          style={{ WebkitTextStroke: '1.5px rgba(144,69,40,0.35)' }}
                        >
                          {v.number}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Hint */}
        <p className="ov-fade mt-8 sm:mt-10 flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#9C8F86]">
          <span className="w-8 h-px bg-[#904528]/40" />
          <span className="hidden lg:inline">{pageCopy('text09', "Hover a card to turn it over")}</span>
          <span className="lg:hidden">{pageCopy('text10', "Tap a card to turn it over")}</span>
        </p>
      </div>
    </section>
  )
}
