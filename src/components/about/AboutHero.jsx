import { useSection } from '../../context/usePublicData.js'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'


const BG = '#FFFDF9'

export default function AboutHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { content: pageContent, copy: pageCopy } = useSection('page-about-about-hero')
  const aboutHeroImg = pageContent.images.aboutHeroImg


  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const imgRef = useRef(null)

  useGSAP(
    () => {
      if (!isReady) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.ah-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.ah-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.ah-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.ah-copy', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.7')
        // Panorama opens like a scroll being unrolled from the centre
        .fromTo(
          frameRef.current,
          { clipPath: 'inset(18% 32% 18% 32% round 28px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.6, ease: 'expo.inOut' },
          '-=0.9'
        )
        .fromTo(imgRef.current, { scale: 1.25 }, { scale: 1.06, duration: 1.8, ease: 'power3.out' }, '<')
        .from('.ah-tag', { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 }, '-=0.6')

      // Gentle parallax as the page scrolls away
      gsap.to(imgRef.current, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: frameRef.current,
          start: 'top 70%',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      id="about-hero"
      className="relative w-full overflow-hidden select-none pt-32 sm:pt-40 md:pt-44 lg:pt-48"
      style={{ backgroundColor: BG }}
    >
      {/* Heading block */}
      <div className="relative z-10 px-6 sm:px-12 md:px-16 lg:px-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-5 sm:mb-7">
              <span className="ah-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
              <span className="ah-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "About Us")}<span className="ml-2 normal-case tracking-normal italic font-master-serif font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— our kissa")}</span>
              </span>
            </div>

            {/* Two-line masked headline */}
            <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl md:text-7xl xl:text-[5.75rem]">
              <span className="block overflow-hidden pb-2">
                <span className="ah-line inline-block">{pageCopy('text03', "Every art carries")}</span>
              </span>
              <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
                <span className="ah-line inline-block">
                  a <em className="italic font-bold text-[#904528]">{pageCopy('text04', "kissa")}</em>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h1>
          </div>

          {/* Supporting copy */}
          <div className="lg:col-span-4 lg:pb-4">
            <p className="ah-copy font-devanagari text-sm sm:text-base font-semibold text-[#904528] mb-3">{pageCopy('text05', "हर कलाकार का हिस्सा")}</p>
            <p className="ah-copy text-[15px] sm:text-base leading-relaxed text-[#6B615B] max-w-md">{pageCopy('text06', "Kala Ka Kissa is a home for India's makers — painters, dancers, musicians, potters, photographers and craftspeople. We bring their work, and the stories behind it, to people who want to feel art, not just own it.")}</p>
          </div>
        </div>
      </div>

      {/* Panorama */}
      <div className="relative mt-12 sm:mt-16 md:mt-20">
        <div
          ref={frameRef}
          className="relative w-full overflow-hidden aspect-square sm:aspect-[16/9] lg:aspect-[1945/809]"
          style={{ willChange: 'clip-path' }}
        >
          <img
            ref={imgRef}
            src={aboutHeroImg}
            alt="Indian artists at work — a painter at the easel, a classical dancer, a sitar player, a singer, a potter at the wheel and a photographer, surrounded by handmade crafts"
            className="absolute inset-0 w-full h-full object-cover object-[42%_40%] sm:object-[50%_40%] will-change-transform"
            draggable="false"
          />

          {/* Soft paper fade into the page on every edge */}
          <div
            className="absolute inset-x-0 top-0 h-16 sm:h-24 pointer-events-none"
            style={{ background: `linear-gradient(to bottom, ${BG}, transparent)` }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-20 sm:h-32 pointer-events-none"
            style={{ background: `linear-gradient(to top, ${BG}, transparent)` }}
          />
        </div>

        {/* Discipline tags along the bottom edge */}
        <div className="relative z-10 -mt-6 sm:-mt-10 px-6 sm:px-12 md:px-16 lg:px-24 pb-16 sm:pb-20 md:pb-24">
          <ul className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 sm:gap-x-8 text-[11px] sm:text-xs font-semibold tracking-[0.24em] uppercase text-[#3D3531]">
            {['Painting', 'Dance', 'Music', 'Pottery', 'Photography', 'Crafts'].map((t, i) => (
              <li key={t} className="ah-tag flex items-center gap-4 sm:gap-8">
                {i > 0 && <span className="hidden sm:block w-1 h-1 rounded-full bg-[#D48D3B]" aria-hidden="true" />}
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
