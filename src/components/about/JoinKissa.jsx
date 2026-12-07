import { useSection } from '../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'




const Arrow = ({ className = '' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
)

/**
 * About Section 5 — Join the kissa (closing call to action)
 * A giant headline filled with the hero artwork (the image pans inside the letters
 * on scroll), followed by three image cards — artist, art lover, organiser.
 */
export default function JoinKissa() {
  // Editable page content; markup, classes and animation stay below.
  const { content: pageContent, copy: pageCopy } = useSection('page-about-join-kissa')
  const { joinPaths } = useSection('about-content').content
  const { CONTACT } = useSection('contact-content').content
  const aboutHero = pageContent.images.aboutHero


  const sectionRef = useRef(null)
  const wordRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.jk-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, scrollTrigger: st })

      // Image-filled word: scales up into place, artwork pans inside the letters
      gsap.fromTo(
        wordRef.current,
        { scale: 0.72, opacity: 0.2, letterSpacing: '0.06em' },
        {
          scale: 1,
          opacity: 1,
          letterSpacing: '-0.03em',
          ease: 'none',
          scrollTrigger: { trigger: wordRef.current, start: 'top 95%', end: 'top 40%', scrub: 0.8 },
        }
      )
      gsap.fromTo(
        wordRef.current,
        { backgroundPosition: '0% 40%' },
        {
          backgroundPosition: '100% 60%',
          ease: 'none',
          scrollTrigger: { trigger: wordRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      )

      // Cards rise with a slight 3D tip
      gsap.fromTo(
        '.jk-card',
        { y: 90, rotateX: 22, opacity: 0, transformOrigin: 'center bottom' },
        {
          y: 0,
          rotateX: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: { trigger: '.jk-cards', start: 'top 85%' },
        }
      )
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="join"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#FFFDF9] text-[#221C19] pt-20 sm:pt-28 md:pt-32 pb-24 sm:pb-32"
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* Eyebrow */}
        <div className="jk-fade flex items-center justify-center gap-4">
          <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
          <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Join us")}</span>
          <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">{pageCopy('text02', "— your chapter")}</span>
          <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
        </div>

        {/* Image-filled headline */}
        <h2 className="mt-6 sm:mt-8 text-center font-master-heading leading-[0.9]">
          <span className="block jk-fade font-normal text-[#1C1613] text-3xl sm:text-5xl md:text-6xl tracking-[-0.02em]">{pageCopy('text03', "Every artist deserves")}</span>
          <span
            ref={wordRef}
            className="block mt-2 font-bold italic text-transparent bg-clip-text text-[21vw] sm:text-[19vw] lg:text-[15rem] xl:text-[17rem] pb-[0.08em] will-change-transform"
            style={{
              backgroundImage: `url(${aboutHero})`,
              backgroundSize: '160% auto',
              backgroundPosition: '0% 40%',
              WebkitBackgroundClip: 'text',
            }}
          >{pageCopy('text04', "a kissa")}</span>
        </h2>

        <p className="jk-fade mt-4 sm:mt-6 text-center font-devanagari text-base sm:text-lg font-semibold text-[#904528]">{pageCopy('text05', "आपकी कहानी, हमारा मंच")}</p>
        <p className="jk-fade mt-3 mx-auto max-w-xl text-center text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">{pageCopy('text06', "Whether you make art, love it or create stages for it — there is a chapter here with your name on it.")}</p>

        {/* Three ways in */}
        <div className="jk-cards mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7" style={{ perspective: '1400px' }}>
          {joinPaths.map((p) => (
            <Link
              key={p.id}
              to={p.to}
              className="jk-card group relative block h-[420px] lg:h-[480px] rounded-[26px] overflow-hidden bg-[#2A211C] shadow-[0_35px_60px_-30px_rgba(34,28,25,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-[#904528] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFFDF9]"
            >
              <img
                src={p.image}
                alt={p.alt}
                loading="lazy"
                draggable="false"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                style={{ objectPosition: p.position }}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/95 via-[#1C1613]/50 via-45% to-transparent transition-opacity duration-500 group-hover:opacity-90" />

              {/* Role tag */}
              <span className="absolute top-5 left-5 inline-flex items-center px-4 py-2 rounded-full bg-[#FFFDF9]/90 backdrop-blur-md font-devanagari text-sm font-semibold text-[#904528]">
                {p.hindi}
              </span>

              <div className="absolute inset-x-0 bottom-0 p-6 lg:p-7">
                <h3 className="font-master-heading text-white text-[2rem] lg:text-[2.4rem] leading-[1.05]">
                  {p.role}
                  <span className="text-[#D48D3B]">.</span>
                </h3>
                <p className="mt-3 text-white/80 text-[15px] leading-relaxed font-master-body max-w-xs">{p.text}</p>

                {/* CTA row — slides open on hover */}
                <div className="mt-6 flex items-center justify-between gap-4 pt-5 border-t border-white/20">
                  <span className="font-master-body text-xs font-semibold tracking-[0.24em] uppercase text-white">{p.cta}</span>
                  <span className="flex items-center justify-center w-11 h-11 rounded-full bg-[#904528] text-white transition-all duration-500 group-hover:w-16 group-hover:bg-[#D48D3B]">
                    <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Contact line */}
        <p className="jk-fade mt-12 sm:mt-14 text-center font-master-body text-sm sm:text-base text-[#6B615B]">{pageCopy('text07', "Something else in mind? Write to us at")}{' '}
          <a href={`mailto:${CONTACT.email}`} className="font-semibold text-[#221C19] hover:text-[#904528]">
            {CONTACT.email}
          </a>
        </p>
      </div>
    </section>
  )
}
