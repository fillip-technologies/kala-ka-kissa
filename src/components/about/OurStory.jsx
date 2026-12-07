import { useSection } from '../../context/usePublicData.js'
import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'


/**
 * About Section 2 — Our Story
 * Desktop: sticky image frame on the left that wipes to a new image as each
 * chapter on the right scrolls through the centre of the screen.
 * Mobile: each chapter shows its own image above the text.
 */
export default function OurStory() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-about-our-story')
  const { storyChapters } = useSection('about-content').content


  const sectionRef = useRef(null)
  const imageRefs = useRef([])
  const prevActive = useRef(0)
  const [active, setActive] = useState(0)

  // Heading reveal + chapter tracking
  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.os-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.os-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      // Sticky frame rises in
      gsap.from('.os-frame', {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.os-body', start: 'top 80%' },
      })

      // Mobile chapter images: clip reveal on scroll
      gsap.utils.toArray('.os-mobile-img').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.2,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 85%' },
          }
        )
      })

      // Chapter text fades in
      gsap.utils.toArray('.os-chapter').forEach((el, i) => {
        gsap.from(el.querySelectorAll('.os-ch-item'), {
          y: 40,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 75%' },
        })

        // Which chapter is crossing the middle of the screen
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        })
      })
    },
    { scope: sectionRef }
  )

  // Wipe the newly active image over the previous one
  useEffect(() => {
    const prev = prevActive.current
    if (prev === active) return
    const goingDown = active > prev
    const next = imageRefs.current[active]
    imageRefs.current.forEach((img, i) => {
      if (img) img.style.zIndex = i === active ? 3 : i === prev ? 2 : 1
    })
    gsap.fromTo(
      next,
      { clipPath: goingDown ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', overwrite: true }
    )
    gsap.fromTo(next.querySelector('img'), { scale: 1.2 }, { scale: 1, duration: 1.4, ease: 'power3.out', overwrite: true })
    prevActive.current = active
  }, [active])

  return (
    <section
      id="our-story"
      ref={sectionRef}
      className="relative w-full overflow-x-clip py-20 sm:py-28 md:py-32 text-[#221C19]"
      style={canvasTextureStyle}
    >
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 sm:-top-4 left-[-2vw] font-master-heading italic text-[24vw] md:text-[16vw] leading-none text-[#904528]/[0.05]"
      >{pageCopy('text01', "Kissa")}</span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-16 mb-14 sm:mb-20">
          <div className="max-w-2xl">
            <div className="os-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text02', "Our Story")}</span>
              <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">{pageCopy('text03', "— how it began")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.55rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="os-line block">{pageCopy('text04', "Born from stories")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="os-line block">{pageCopy('text05', "left ")}<span className="italic font-medium text-[#904528]">{pageCopy('text06', "untold")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <p className="os-fade max-w-sm text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">{pageCopy('text07', "Every artwork has two lives — the one you see, and the one it took to make it. We exist for the second one.")}</p>
        </div>

        {/* ================= Body ================= */}
        <div className="os-body grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Sticky image frame (desktop) */}
          <div className="hidden lg:block lg:col-span-6">
            <div className="os-frame sticky top-28 xl:top-32">
              <div className="relative w-full aspect-[4/5] max-h-[calc(100vh-10rem)] rounded-[28px] overflow-hidden bg-[#E9E1D4] shadow-[0_40px_80px_-40px_rgba(34,28,25,0.45)]">
                {storyChapters.map((ch, i) => (
                  <div
                    key={ch.id}
                    ref={(el) => (imageRefs.current[i] = el)}
                    className="absolute inset-0 overflow-hidden"
                    style={{ zIndex: i === 0 ? 3 : 1 }}
                  >
                    <img src={ch.image} alt={ch.alt} className="w-full h-full object-cover will-change-transform" draggable="false" />
                  </div>
                ))}

                {/* Bottom caption bar */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-6 xl:p-8 bg-gradient-to-t from-[#1C1613]/70 via-[#1C1613]/25 to-transparent">
                  <div className="flex items-end justify-between gap-6 text-white">
                    <div>
                      <span className="block font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-white/75">{pageCopy('text08', "Chapter")}</span>
                      <span key={active} className="block font-master-heading italic text-6xl xl:text-7xl leading-none animate-[osNum_0.7s_ease-out]">
                        {storyChapters[active].number}
                      </span>
                    </div>
                    <span className="font-master-body text-xs font-semibold tracking-[0.24em] uppercase text-white/85 pb-2">
                      {storyChapters[active].label}
                    </span>
                  </div>

                  {/* Progress */}
                  <div className="mt-5 flex gap-2">
                    {storyChapters.map((ch, i) => (
                      <span key={ch.id} className="relative h-[3px] flex-1 rounded-full bg-white/25 overflow-hidden">
                        <span
                          className="absolute inset-0 rounded-full bg-[#D48D3B] origin-left transition-transform duration-700 ease-out"
                          style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
                        />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chapters */}
          <div className="lg:col-span-6 flex flex-col">
            {storyChapters.map((ch, i) => (
              <article
                key={ch.id}
                className={`os-chapter relative flex flex-col justify-center py-8 sm:py-10 lg:py-0 lg:min-h-[75vh] transition-opacity duration-500 ${
                  i === active ? 'lg:opacity-100' : 'lg:opacity-35'
                } ${i > 0 ? 'border-t border-[#904528]/15 lg:border-0' : ''}`}
              >
                {/* Mobile image */}
                <div className="os-ch-item lg:hidden mb-7">
                  <div className="os-mobile-img relative w-full aspect-[4/3] rounded-[22px] overflow-hidden bg-[#E9E1D4]">
                    <img src={ch.image} alt={ch.alt} className="w-full h-full object-cover" loading="lazy" draggable="false" />
                    <span className="absolute left-4 bottom-3 font-master-heading italic text-5xl leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                      {ch.number}
                    </span>
                  </div>
                </div>

                <div className="os-ch-item flex items-center gap-4 mb-5">
                  <span className="hidden lg:inline font-master-heading italic text-2xl text-[#904528]">{ch.number}</span>
                  <span className="hidden lg:block w-10 h-px bg-[#904528]/40" />
                  <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.3em] uppercase text-[#904528]">
                    {ch.label}
                  </span>
                </div>

                <h3 className="os-ch-item font-master-heading text-[#1C1613] text-[1.9rem] sm:text-4xl xl:text-[2.75rem] leading-[1.12] tracking-[-0.01em] max-w-xl">
                  {ch.title}
                </h3>

                <p className="os-ch-item mt-5 sm:mt-6 max-w-lg text-[#6B615B] text-[15px] sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">
                  {ch.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
