import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { CONTACT } from '../../constants/contact'
import { ENQUIRE_HERO_IMAGES, ENQUIRE_PATHS } from '../../data/enquire'
import { useSection } from '../../context/useSiteContent'

const BG = '#FFFDF9'

const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const topicHref = (topic) => `/enquire?topic=${encodeURIComponent(topic)}#enquiry-form`

/**
 * Enquire page — hero.
 * Left: eyebrow + masked headline + copy. Right: three arched image frames that rise in.
 * Below: four image cards; each preselects its topic in the form and scrolls to it.
 * (An alternative slideshow hero lives in EnquireHeroSlideshow.jsx.)
 */
export default function EnquireHero({ isReady = true }) {
  const t = useSection('page-enquire-enquire-hero')
  const sectionRef = useRef(null)

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.eh-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.eh-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.eh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.eh-copy', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.7')
        .fromTo(
          '.eh-arch',
          { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 24px 24px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)', duration: 1.3, ease: 'expo.out', stagger: 0.14 },
          '-=1.1'
        )
        .from('.eh-arch img', { scale: 1.3, duration: 1.6, ease: 'power3.out', stagger: 0.14 }, '<')

      // Topic cards rise on scroll
      gsap.from('.eh-card', {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.eh-cards', start: 'top 88%' },
      })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      id="enquire-hero"
      className="relative w-full overflow-x-clip pt-32 sm:pt-40 md:pt-44 pb-20 sm:pb-24 md:pb-28"
      style={{ backgroundColor: BG }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
          {/* ============ Copy ============ */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-5 sm:mb-7">
              <span className="eh-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
              <span className="eh-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
                {t('text01', "Enquire")}
                <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">
                  {t('text02', "— let's talk")}
                </span>
              </span>
            </div>

            <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl md:text-7xl lg:text-6xl xl:text-[4.75rem]">
              <span className="block overflow-hidden pb-2">
                <span className="eh-line inline-block">{t('text03', "Every kissa")}</span>
              </span>
              <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
                <span className="eh-line inline-block">
                  {t('text04', "starts with a ")}<em className="italic font-bold text-[#904528]">{t('text05', "hello")}</em>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h1>

            <p className="eh-copy mt-7 max-w-lg text-[15px] sm:text-base leading-relaxed text-[#6B615B]">
              {t('text06', "Want to buy a painting, commission a piece, host a workshop or work with us? Pick what you need below, or write to us directly — a real person from our team will reply.")}
            </p>

            <div className="eh-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to="/enquire#enquiry-form"
                className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
              >
                {t('text07', "Write to us")}
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  <Arrow size={16} />
                </span>
              </Link>
              <a
                href={`mailto:${CONTACT.email}`}
                className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
              >
                {CONTACT.email}
              </a>
            </div>
          </div>

          {/* ============ Arched image trio ============ */}
          <div className="lg:col-span-7 relative">
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:gap-5 items-end max-w-xl mx-auto lg:mx-0 lg:max-w-none lg:w-[110%] 2xl:w-[120%]">
              {ENQUIRE_HERO_IMAGES.map((img, i) => (
                <div
                  key={img.alt}
                  className={`eh-arch relative overflow-hidden rounded-t-full rounded-b-3xl bg-[#EFE7DB] shadow-[0_30px_60px_-35px_rgba(34,28,25,0.6)] ${
                    i === 1 ? 'aspect-[3/5]' : 'aspect-[3/4] mb-8 sm:mb-12'
                  }`}
                >
                  <img src={img.src} alt={img.alt} className="absolute inset-0 w-full h-full object-cover" draggable="false" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ============ Topic cards ============ */}
        <div className="mt-20 sm:mt-24">
          <div className="flex items-end justify-between gap-6 mb-8">
            <h2 className="font-master-heading text-2xl sm:text-3xl text-[#1C1613]">
              {t('text08', "What can we ")}<em className="italic text-[#904528]">{t('text09', "help")}</em>{t('text10', " with")}<span className="text-[#D48D3B]">?</span>
            </h2>
            <span className="hidden sm:block text-[11px] font-semibold tracking-[0.24em] uppercase text-[#9E948D]">
              {t('text11', "Pick one to begin")}
            </span>
          </div>

          <ul className="eh-cards grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {ENQUIRE_PATHS.map((p, i) => (
              <li key={p.topic} className="eh-card">
                <Link
                  to={topicHref(p.topic)}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-[26px] bg-[#EFE7DB]"
                >
                  <img
                    src={p.image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                    draggable="false"
                  />
                  {/* Legibility gradient (inside the media frame only) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/85 via-[#1C1613]/20 to-transparent" />

                  <span className="absolute top-4 left-4 grid place-items-center w-9 h-9 rounded-full bg-[#FFFDF9]/90 font-master-heading italic text-sm text-[#904528]">
                    0{i + 1}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
                    <h3 className="font-master-heading text-lg sm:text-2xl leading-tight">{p.title}</h3>
                    <p className="hidden sm:block mt-2 text-[13px] leading-relaxed text-white/80 max-w-[26ch] transition-all duration-500 sm:max-h-0 sm:opacity-0 sm:group-hover:max-h-24 sm:group-hover:opacity-100">
                      {p.desc}
                    </p>
                    <span className="mt-3 sm:mt-4 inline-flex items-center gap-2 text-[9px] sm:text-[11px] font-semibold tracking-[0.2em] sm:tracking-[0.22em] uppercase">
                      {t('text12', "Start enquiry")}
                      <span className="grid place-items-center w-7 h-7 rounded-full border border-white/40 transition-all duration-300 group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:translate-x-1">
                        <Arrow size={12} />
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
