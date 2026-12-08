import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../animations'
import danceImg from '../../assets/home/dance.jpg'
import potteryImg from '../../assets/home/pottery.jpg'
import musicImg from '../../assets/home/music.jpg'
import paintingImg from '../../assets/home/painting.jpg'
import singingImg from '../../assets/home/singhing.jpg'
import krishnaArtImg from '../../assets/home/krishna-art-painting.jpg'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import { useSection } from '../../context/useSiteContent'
import { fromApi } from '../../api/contentStore'

// Card order matching reference: 01 Nritya, 02 Mitti, 03 Sangeet, 04 Chitrakala
const DEMO_CARDS = [
  {
    id: '01',
    category: 'DANCE',
    title: 'Nritya',
    subtitle: 'The rhythm of expressions & movement',
    image: danceImg,
  },
  {
    id: '02',
    category: 'POTTERY',
    title: 'Mitti',
    subtitle: 'Earth moulded by patient hands',
    image: potteryImg,
  },
  {
    id: '03',
    category: 'MUSIC',
    title: 'Sangeet',
    subtitle: 'Echoes of wood, brass & strings',
    image: musicImg,
  },
  {
    id: '04',
    category: 'PAINTING',
    title: 'Chitrakala',
    subtitle: 'Pigments born from stone & flora',
    image: paintingImg,
  },
  {
    id: '05',
    category: 'SINGING',
    title: 'Swar',
    subtitle: 'Voices that carry a thousand stories',
    image: singingImg,
  },
  {
    id: '06',
    category: 'DIVINE ART',
    title: 'Leela',
    subtitle: 'Tales of Krishna in colour & line',
    image: krishnaArtImg,
  },
]

// Live cards: Admin → Homepage Management → Homepage Crafts (GET /api/homepage/crafts)
const craftCards = fromApi('homeCrafts', DEMO_CARDS, (c, i) => ({ ...c, id: String(i + 1).padStart(2, '0') }), { keepFallbackWhenEmpty: true })
const craftCount = String(craftCards.length).padStart(2, '0')
const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const craftCountWord = NUMBER_WORDS[craftCards.length] ?? String(craftCards.length)

export default function FourKisse() {
  const t = useSection('home-four-kisse')
  const sectionRef = useRef(null)
  const trackRef = useRef(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!section || !track) return

      // Headline entrance (all screen sizes): lines rise out of a mask
      gsap.from('.fk-line', {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: { trigger: section, start: 'top 70%' },
      })
      gsap.from('.fk-fade', {
        y: 20,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.35,
        scrollTrigger: { trigger: section, start: 'top 70%' },
      })

      // Looping "scroll" cue arrow
      gsap.to('.fk-cue-arrow', {
        x: 10,
        duration: 0.9,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })

      const mm = gsap.matchMedia()

      // Desktop & tablet: pin the section and slide the WHOLE strip
      // (headline + cards) to the left as the user scrolls down.
      mm.add('(min-width: 768px)', () => {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth)

        const horizontalTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none', // must be linear for containerAnimation
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        // Headline drifts a little slower + fades as it leaves (depth effect)
        gsap.to('.fk-intro', {
          xPercent: 25,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: '.fk-intro',
            containerAnimation: horizontalTween,
            start: 'left 10%',
            end: 'right left',
            scrub: true,
          },
        })

        gsap.utils.toArray('.craft-card').forEach((card) => {
          const imgWrap = card.querySelector('.craft-img')
          const content = card.querySelector('.craft-content')

          // Card entrance: tilts / scales into place as it enters from the right
          gsap.fromTo(
            card,
            { rotate: 4, scale: 0.88, opacity: 0.6 },
            {
              rotate: 0,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: 'left right',
                // Finish while the card's left edge is still at 80% of the
                // viewport so even the LAST card fully settles before the pin ends.
                end: 'left 80%',
                scrub: true,
              },
            }
          )

          // Image parallax: image slides inside the card opposite to scroll
          gsap.fromTo(
            imgWrap,
            { xPercent: -10 },
            {
              xPercent: 10,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          )

          // Card text slides in slightly after the card
          gsap.fromTo(
            content,
            { x: 60, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: 'left 95%',
                end: 'left 75%',
                scrub: true,
              },
            }
          )
        })
      })

      // Re-measure after mount (also fixes stale distances after hot-reload /
      // when cards are added), after fonts load, and after images load.
      const onLoad = () => ScrollTrigger.refresh()
      requestAnimationFrame(onLoad)
      document.fonts?.ready.then(onLoad)
      window.addEventListener('load', onLoad)

      return () => {
        window.removeEventListener('load', onLoad)
        mm.revert()
      }
    },
    { scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      className="relative w-full text-[#221C19] py-16 sm:py-20 md:py-0 md:h-screen overflow-hidden select-none"
      style={canvasTextureStyle}
    >
      {/* Horizontal strip: headline + cards move together on desktop */}
      <div
        ref={trackRef}
        className="flex flex-col md:flex-row md:items-center md:h-full md:w-max gap-10 md:gap-20 lg:gap-24 px-6 sm:px-10 md:pl-[max(2.5rem,calc((100vw-80rem)/2+4rem))] md:pr-[12vw] will-change-transform"
      >
        {/* ========================================================
            INTRO: Editorial headline (scrolls left with the cards)
           ======================================================== */}
        <div className="fk-intro relative w-full md:w-[38vw] lg:w-[34vw] max-w-[520px] shrink-0 flex flex-col items-start text-left">
          {/* Eyebrow: accent line + label + count */}
          <div className="fk-fade flex items-center gap-4 mb-6 sm:mb-8">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
              {t('text01', "The Crafts")}
            </span>
            <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">
              — {craftCount}
            </span>
          </div>

          {/* Headline: masked lines, staggered editorial indent */}
          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3.25rem] sm:text-7xl md:text-[clamp(3.75rem,5.6vw,6rem)]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="fk-line block">
                {craftCountWord} <span className="italic font-medium text-[#904528]">{t('text02', "kisse,")}</span>
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
              <span className="fk-line block">
                {t('text03', "one ")}<span className="italic">{t('text04', "soul")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h2>

          {/* Subtitle */}
          <p className="fk-fade mt-6 sm:mt-8 max-w-[22rem] text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">
            {t('text05', "Walk through the studios, stages and courtyards where every art form is born.")}
          </p>

          {/* Scroll cue (desktop) / swipe cue (mobile) */}
          <div className="fk-fade mt-8 sm:mt-10 flex items-center gap-3 text-[#221C19]">
            <span className="font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase">
              <span className="hidden md:inline">{t('text06', "Scroll to explore")}</span>
              <span className="md:hidden">{t('text07', "Swipe to explore")}</span>
            </span>
            <span className="fk-cue-arrow flex items-center text-[#904528]">
              <span className="w-8 h-px bg-current" />
              <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                <path d="M0 0l8 5-8 5z" />
              </svg>
            </span>
          </div>
        </div>

        {/* ========================================================
            CARDS: native swipe on mobile, scroll-driven on desktop
           ======================================================== */}
        <div
          className="flex items-start gap-6 sm:gap-8 md:gap-10 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pt-4 pb-14 sm:pb-18 md:pb-16 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {craftCards.map((card, idx) => (
            // Outer wrapper holds the static staggered offset (01 high, 02 low...)
            <div
              key={card.id}
              className={`shrink-0 snap-center ${
                idx % 2 === 1 ? 'translate-y-10 sm:translate-y-14 md:translate-y-16' : ''
              }`}
            >
              {/* Inner card is animated by GSAP (no transform transitions here) */}
              <div className="craft-card relative w-[270px] sm:w-[310px] md:w-[340px] lg:w-[360px] h-[380px] sm:h-[420px] md:h-[450px] lg:h-[470px] rounded-[26px] sm:rounded-[30px] overflow-hidden group cursor-pointer shadow-[0_20px_45px_-10px_rgba(0,0,0,0.2)] border border-[#E8E5DD] hover:border-[#904528]/50 hover:shadow-[0_25px_50px_-8px_rgba(144,69,40,0.25)] transition-[border-color,box-shadow] duration-500">
                {/* Parallax wrapper (wider than card so it can slide) */}
                <div className="craft-img absolute inset-y-0 -left-[15%] w-[130%]">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                </div>

                {/* Cinematic vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20 pointer-events-none" />

                {/* Top right number */}
                <div className="absolute top-5 right-6 sm:top-6 sm:right-7 z-10">
                  <span className="font-master-heading text-4xl sm:text-5xl font-light text-[#D48D3B] tracking-widest drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
                    {card.id}
                  </span>
                </div>

                {/* Bottom left: category & title */}
                <div className="craft-content absolute bottom-6 left-6 right-6 sm:bottom-7 sm:left-7 sm:right-7 z-10 flex flex-col items-start text-left">
                  <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-[#D48D3B] uppercase mb-1 drop-shadow-sm">
                    {card.category}
                  </span>
                  <h3 className="font-master-heading italic text-3xl sm:text-4xl md:text-5xl text-white font-normal leading-tight group-hover:text-[#FAF7F2] transition-colors duration-300">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#D9D0C7] font-master-body line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
