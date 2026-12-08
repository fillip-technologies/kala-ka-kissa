import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import paintingImg from '../../assets/home/painting.jpg'
import danceImg from '../../assets/home/dance.jpg'
import { useSection } from '../../context/useSiteContent'

const ArrowIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

const PANELS = [
  {
    key: 'artist',
    eyebrow: 'For artists',
    title: ['Submit your', 'work'],
    text: 'Paintings, crafts, performances, films, poems — share what you make and let it find its people.',
    points: ['Artwork', 'Your story', 'Portfolio'],
    image: paintingImg,
    cta: 'Submit your work',
    to: '/submit?type=artist',
    tint: '#FFFDF9',
    button: 'bg-[#221C19] hover:bg-[#904528]',
  },
  {
    key: 'organiser',
    eyebrow: 'For organisers',
    title: ['Post an', 'opportunity'],
    text: 'Exhibitions, workshops, auditions and open calls — put them in front of artists across every discipline.',
    points: ['Events', 'Open calls', 'Auditions', 'Competitions'],
    image: danceImg,
    cta: 'Post a listing',
    to: '/opportunities/submit',
    tint: '#F7ECE0',
    button: 'bg-[#904528] hover:bg-[#7b381e]',
  },
]

const STEPS = [
  {
    title: 'Submit',
    text: 'Fill a short form with your work, event or opportunity.',
    icon: (
      <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
    ),
  },
  {
    title: 'Review',
    text: 'Our team reviews every submission before it is published.',
    icon: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2" />
      </>
    ),
  },
  {
    title: 'Go live',
    text: 'Once approved, it goes live — track its status any time.',
    icon: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7L12 3Z" />,
  },
]

/**
 * Homepage Section 10 — Submit Your Work / Opportunity (Req. 2.8)
 * Two expanding panels (artists / organisers) + an animated 3-step
 * "how it works" timeline (submit → review → go live).
 */
export default function SubmitWork() {
  const t = useSection('home-submit-work')

  // Text, links and images come from admin; layout colours stay in code.
  const savedPanels = t('PANELS', [])
  const panels = PANELS.map((panel) => {
    const saved = savedPanels.find((p) => p?.key === panel.key) || {}
    const pick = (field) => (saved[field] !== undefined && saved[field] !== '' ? saved[field] : panel[field])
    return { ...panel, eyebrow: pick('eyebrow'), title: pick('title'), text: pick('text'), points: pick('points'), image: pick('image'), cta: pick('cta'), to: pick('to') }
  })
  const savedSteps = t('STEPS', [])
  const steps = STEPS.map((step, i) => ({ ...step, title: savedSteps[i]?.title || step.title, text: savedSteps[i]?.text || step.text }))
  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.sw-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.sw-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      // Panels slide in from opposite sides
      const panelST = { trigger: '.sw-panels', start: 'top 80%' }
      gsap.from('.sw-panel-0', { x: -90, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: panelST })
      gsap.from('.sw-panel-1', { x: 90, opacity: 0, duration: 1.2, delay: 0.12, ease: 'power3.out', scrollTrigger: panelST })
      gsap.from('.sw-point', { x: -16, opacity: 0, duration: 0.6, stagger: 0.06, delay: 0.6, ease: 'power2.out', scrollTrigger: panelST })

      // Timeline: line draws with scroll, steps pop as it reaches them
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.fromTo(
          '.sw-track',
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.sw-steps', start: 'top 88%', end: 'top 60%', scrub: true } }
        )
      })
      mm.add('(max-width: 767px)', () => {
        gsap.fromTo(
          '.sw-track',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.sw-steps', start: 'top 80%', end: 'bottom 60%', scrub: true } }
        )
      })
      gsap.utils.toArray('.sw-step').forEach((step) => {
        gsap.from(step.querySelector('.sw-dot'), {
          scale: 0,
          rotate: -90,
          duration: 0.7,
          ease: 'back.out(2)',
          scrollTrigger: { trigger: step, start: 'top 90%' },
        })
        gsap.from(step.querySelector('.sw-step-text'), {
          y: 24,
          opacity: 0,
          duration: 0.8,
          delay: 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: step, start: 'top 90%' },
        })
      })
    },
    { scope: sectionRef }
  )

  return (
    <section id="submit"
      ref={sectionRef}
      className="relative w-full overflow-x-clip text-[#221C19] py-20 sm:py-28 md:py-32"
      style={canvasTextureStyle}
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 sm:mb-16">
          <div className="max-w-3xl">
            <div className="sw-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text01', "Submit Your Work")}
              </span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">{t('text02', "— join the kissa")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="sw-line block">{t('text03', "Have a kissa")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="sw-line block">
                  {t('text04', "worth ")}<span className="italic font-medium text-[#904528]">{t('text05', "sharing")}</span>
                  <span className="text-[#D48D3B]">?</span>
                </span>
              </span>
            </h2>
          </div>

          <p className="sw-fade max-w-sm lg:text-right lg:pb-3 font-master-body text-sm sm:text-[15px] leading-relaxed text-[#5C534D]">
            {t('text06', "Whether you make the art or make space for it — this is where your work begins its journey.")}
          </p>
        </div>

        {/* ================= Expanding panels ================= */}
        <div className="sw-panels flex flex-col lg:flex-row gap-6 lg:gap-7">
          {panels.map((p, i) => (
            <article
              key={p.key}
              className={`sw-panel-${i} group relative flex flex-col sm:flex-row lg:h-[330px] lg:flex-1 lg:hover:flex-[1.3] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] rounded-[26px] overflow-hidden border border-[#E8DDCF] shadow-[0_24px_50px_-32px_rgba(34,28,25,0.45)]`}
              style={{ backgroundColor: p.tint }}
            >
              {/* Image — compact side column */}
              <div className="relative shrink-0 h-36 sm:h-auto sm:w-[38%] overflow-hidden">
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent" />
                <span className="absolute bottom-3 left-4 font-master-heading italic text-5xl leading-none text-white/95 drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-col flex-1 min-w-0 p-6 sm:p-7">
                <p className="font-master-body text-[10px] font-bold tracking-[0.26em] uppercase text-[#904528]">{p.eyebrow}</p>

                <h3 className="mt-2 font-master-heading text-[1.75rem] sm:text-[1.9rem] leading-[1.05] tracking-[-0.01em] text-[#1C1613]">
                  {p.title[0]} <span className="italic font-medium text-[#904528]">{p.title[1]}</span>
                </h3>

                <p className="mt-2.5 font-master-body text-[13.5px] leading-relaxed text-[#5C534D] line-clamp-2">{p.text}</p>

                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {p.points.map((pt) => (
                    <li
                      key={pt}
                      className="sw-point inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/70 border border-[#221C19]/10 font-master-body text-[11.5px] font-medium text-[#4F4640]"
                    >
                      <span className="text-[#904528]">
                        <CheckIcon />
                      </span>
                      {pt}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-5">
                  <Link
                    to={p.to}
                    className={`inline-flex items-center gap-2.5 h-11 px-6 rounded-full text-white font-master-body text-[13px] font-semibold tracking-wide shadow-[0_12px_24px_-12px_rgba(34,28,25,0.6)] transition-colors duration-300 ${p.button}`}
                  >
                    {p.cta}
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      <ArrowIcon size={14} />
                    </span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* ================= How it works ================= */}
        <div className="mt-20 sm:mt-24">
          <div className="sw-fade flex items-center gap-6 mb-10 sm:mb-14">
            <h3 className="font-master-heading text-3xl sm:text-4xl text-[#1C1613] shrink-0">
              {t('text07', "How it ")}<span className="italic text-[#904528]">{t('text08', "works")}</span>
            </h3>
            <span className="h-px flex-1 bg-[#221C19]/15" />
          </div>

          <ol className="sw-steps relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {/* Track (horizontal on md+, vertical on mobile) */}
            <span aria-hidden="true" className="absolute md:hidden left-7 top-7 bottom-7 w-px bg-[#221C19]/12" />
            <span aria-hidden="true" className="sw-track absolute md:hidden left-7 top-7 bottom-7 w-[2px] -ml-px bg-[#904528] origin-top" />
            <span aria-hidden="true" className="absolute hidden md:block top-7 left-[calc(100%/6)] right-[calc(100%/6)] h-px bg-[#221C19]/12" />
            <span aria-hidden="true" className="sw-track absolute hidden md:block top-7 left-[calc(100%/6)] right-[calc(100%/6)] h-[2px] -mt-px bg-[#904528] origin-left" />

            {steps.map((s, i) => (
              <li key={s.title} className="sw-step relative flex md:flex-col items-start md:items-center gap-5 md:gap-6 md:text-center">
                <span className="sw-dot relative z-10 shrink-0 grid place-items-center w-14 h-14 rounded-full bg-[#904528] text-white shadow-[0_12px_28px_-10px_rgba(144,69,40,0.7)] ring-8 ring-[#F4EFE6]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {s.icon}
                  </svg>
                </span>
                <div className="sw-step-text pt-1 md:pt-0">
                  <p className="font-master-body text-[10px] font-bold tracking-[0.26em] uppercase text-[#904528]">
                    {t('text09', "Step ")}{String(i + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-1.5 font-master-heading text-2xl sm:text-[1.75rem] text-[#1C1613]">{s.title}</p>
                  <p className="mt-2 max-w-xs md:mx-auto font-master-body text-sm leading-relaxed text-[#5C534D]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
