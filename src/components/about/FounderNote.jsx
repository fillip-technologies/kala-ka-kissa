import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
// `team` is used by "The people behind" strip below — hidden for now; restore with it.
import { founder /* , team */ } from '../../data/about'
import { useSection } from '../../context/useSiteContent'

const BG = '#F8ECE3' // soft blush paper — light, sits between the canvas and warm-white sections
const ABOUT_HERO_RATIO = 809 / 1945 // height / width of the demo artwork

/**
 * Crops a wide image to a point of interest using background positioning.
 * Used for the demo portraits cut from the about-hero artwork — once real portraits
 * arrive, pass a plain image (no `focus`) and it renders as a normal cover photo.
 */
function CropImage({ photo, alt, aspect = 1, className = '' }) {
  if (!photo.focus) {
    return (
      <img
        src={photo.image}
        alt={alt}
        draggable="false"
        className={`w-full h-full object-cover ${className}`}
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    )
  }
  const [fx, fy] = photo.focus
  const z = photo.zoom
  const r = ABOUT_HERO_RATIO
  const clamp = (n) => Math.min(1, Math.max(0, n))
  const px = clamp((fx * z - 0.5) / (z - 1))
  const py = clamp((fy * z * r - aspect / 2) / (z * r - aspect))
  return (
    <div
      role="img"
      aria-label={alt}
      className={`w-full h-full ${className}`}
      style={{
        backgroundImage: `url(${photo.image})`,
        backgroundSize: `${z * 100}% auto`,
        backgroundPosition: `${px * 100}% ${py * 100}%`,
        backgroundRepeat: 'no-repeat',
      }}
    />
  )
}

/** Washi-tape strip */
const Tape = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`absolute h-7 w-24 bg-[#D48D3B]/35 backdrop-blur-[1px] shadow-sm ${className}`}
    style={{ clipPath: 'polygon(3% 0, 97% 4%, 100% 100%, 0 96%)' }}
  />
)

/**
 * About Section — A note from our founder + The people behind
 * Left: taped polaroids that drop onto the table and tilt in 3D with the mouse.
 * Right: a letter with a self-drawing quote underline and a signature that writes itself.
 * Below: the team strip.
 */
export default function FounderNote() {
  const t = useSection('page-about-founder-note')
  const sectionRef = useRef(null)
  const stackRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.fn-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.fn-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      // Polaroids drop onto the table
      const dropST = { trigger: stackRef.current, start: 'top 78%' }
      gsap.from('.fn-photo-main', { y: -160, rotate: -16, opacity: 0, duration: 1.3, ease: 'back.out(1.4)', scrollTrigger: dropST })
      gsap.from('.fn-photo-second', { y: -200, x: 60, rotate: 22, opacity: 0, duration: 1.3, delay: 0.25, ease: 'back.out(1.4)', scrollTrigger: dropST })
      gsap.from('.fn-tape', { scaleX: 0, opacity: 0, duration: 0.5, delay: 1, stagger: 0.12, ease: 'power2.out', scrollTrigger: dropST })
      gsap.from('.fn-caption', { opacity: 0, x: -12, duration: 0.8, delay: 1.2, ease: 'power2.out', scrollTrigger: dropST })

      // Letter paragraphs
      gsap.from('.fn-para', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.fn-letter', start: 'top 75%' },
      })

      // Quote underline draws in
      gsap.fromTo(
        '.fn-underline path',
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.fn-quote', start: 'top 80%' } }
      )

      // Signature writes itself (left → right reveal)
      gsap.fromTo(
        '.fn-signature',
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power1.inOut', scrollTrigger: { trigger: '.fn-sign', start: 'top 88%' } }
      )

      // Team strip — hidden for now (see "The people behind" below)
      // gsap.from('.fn-member', {
      //   y: 50,
      //   opacity: 0,
      //   duration: 0.9,
      //   stagger: 0.1,
      //   ease: 'power3.out',
      //   scrollTrigger: { trigger: '.fn-team', start: 'top 85%' },
      // })

      // 3D mouse tilt on the photo stack (mouse devices only)
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
      const stack = stackRef.current
      const tilt = stack.querySelector('.fn-tilt')
      const rx = gsap.quickTo(tilt, 'rotateX', { duration: 0.7, ease: 'power3.out' })
      const ry = gsap.quickTo(tilt, 'rotateY', { duration: 0.7, ease: 'power3.out' })
      const onMove = contextSafe((e) => {
        const r = stack.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 18)
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14)
      })
      const onLeave = contextSafe(() => {
        rx(0)
        ry(0)
      })
      stack.addEventListener('mousemove', onMove)
      stack.addEventListener('mouseleave', onLeave)
      return () => {
        stack.removeEventListener('mousemove', onMove)
        stack.removeEventListener('mouseleave', onLeave)
      }
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="founder"
      ref={sectionRef}
      className="relative w-full overflow-hidden text-[#221C19] py-20 sm:py-28 md:py-32"
      style={{
        backgroundColor: BG,
        backgroundImage: 'radial-gradient(ellipse at 20% 30%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 60%)',
      }}
    >
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 sm:-top-10 right-[-2vw] font-master-heading italic text-[22vw] md:text-[16vw] leading-none text-[#904528]/[0.05]"
      >
        {t('text01', "Chitthi")}
      </span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* ================= Photo stack ================= */}
          <div ref={stackRef} className="lg:col-span-5 relative" style={{ perspective: '1200px' }}>
            <div className="fn-tilt relative mx-auto max-w-[400px] lg:max-w-none pt-4 pb-24 sm:pb-28" style={{ transformStyle: 'preserve-3d' }}>
              {/* Main polaroid */}
              <figure
                className="fn-photo-main relative m-0 bg-white p-3 sm:p-4 pb-16 sm:pb-20 shadow-[0_30px_60px_-25px_rgba(34,28,25,0.45)] rotate-[-3deg] w-[86%]"
                style={{ transform: 'translateZ(30px)' }}
              >
                <Tape className="fn-tape -top-3 left-1/2 -translate-x-1/2 -rotate-3 origin-center" />
                <div className="aspect-[4/5] overflow-hidden bg-[#E9E1D4]">
                  <CropImage photo={founder.photo} alt={founder.photoAlt} aspect={5 / 4} />
                </div>
                <figcaption className="fn-caption absolute left-5 right-5 bottom-4 sm:bottom-5 font-master-hand text-2xl sm:text-[1.7rem] text-[#5A4A40]">
                  {founder.photoCaption}
                </figcaption>
              </figure>

              {/* Second polaroid */}
              <figure
                className="fn-photo-second absolute right-0 bottom-0 m-0 w-[52%] bg-white p-2.5 sm:p-3 pb-10 sm:pb-12 shadow-[0_30px_50px_-20px_rgba(34,28,25,0.5)] rotate-[5deg]"
                style={{ transform: 'translateZ(80px)' }}
              >
                <Tape className="fn-tape -top-3 -right-4 rotate-[38deg] w-20" />
                <div className="aspect-square overflow-hidden bg-[#E9E1D4]">
                  <img
                    src={founder.secondPhoto}
                    alt={founder.secondAlt}
                    loading="lazy"
                    draggable="false"
                    className="w-full h-full object-cover"
                    style={founder.secondPosition ? { objectPosition: founder.secondPosition } : undefined}
                  />
                </div>
                <span className="absolute left-3 bottom-2 sm:bottom-3 font-master-hand text-lg sm:text-xl text-[#5A4A40]">{founder.secondCaption}</span>
              </figure>
            </div>
          </div>

          {/* ================= Letter ================= */}
          <div className="lg:col-span-7 fn-letter">
            <div className="fn-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text02', "From our founder")}
              </span>
              <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">{t('text03', "— a letter")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.55rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="fn-line block">{t('text04', "Why I started")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="fn-line block">
                  {t('text05', "this ")}<span className="italic font-medium text-[#904528]">{t('text06', "kissa")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>

            <div className="mt-10 sm:mt-12 max-w-2xl">
              {founder.greeting && <p className="fn-para mb-5 font-master-hand text-3xl sm:text-4xl text-[#904528]">{founder.greeting}</p>}

              {founder.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={`fn-para ${i === 0 ? '' : 'mt-5'} text-[#4A403A] leading-relaxed font-master-body ${
                    i === 0
                      ? 'text-[1.05rem] sm:text-lg first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-master-heading first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-[#904528]'
                      : 'text-[15px] sm:text-base text-[#6B615B]'
                  }`}
                >
                  {p}
                </p>
              ))}

              {/* Pull quote with a hand-drawn underline */}
              <blockquote className="fn-para fn-quote relative mt-9 pl-6 border-l-2 border-[#D48D3B]">
                <p className="font-master-heading italic text-[1.6rem] sm:text-[2rem] leading-[1.25] text-[#1C1613]">
                  “{founder.quote}”
                </p>
                <svg className="fn-underline mt-2 w-56 sm:w-72 h-4 text-[#904528]" viewBox="0 0 300 16" fill="none" aria-hidden="true">
                  <path
                    d="M2 10 C 60 2, 120 14, 180 7 S 270 4, 298 9"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                </svg>
              </blockquote>

              {/* Sign-off */}
              <div className="fn-sign mt-10 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="fn-para font-master-body text-sm text-[#6B615B]">{founder.closing}</p>
                  <p className="fn-signature font-master-signature font-bold text-5xl sm:text-6xl leading-[1.15] text-[#1C1613] -rotate-2 mt-2 pb-2 pr-4">
                    {founder.name}
                  </p>
                  <p className="fn-para mt-2 font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
                    {founder.role} · {founder.city}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= The people behind — HIDDEN FOR NOW =================
            To show it again: remove this comment wrapper (down to "END people behind"),
            restore `team` in the import at the top and the "Team strip" animation.
        <div className="fn-team mt-20 sm:mt-28">
          <div className="fn-fade flex items-center gap-4 mb-10 sm:mb-12">
            <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528] shrink-0">
              {t('text07', "The people behind")}
            </span>
            <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86] shrink-0">{t('text08', "— the hands that help")}</span>
            <span className="flex-1 h-px bg-[#904528]/20" />
          </div>

          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {team.map((m, i) => (
              <li key={m.id} className="fn-member group flex flex-col items-center text-center">
                <div
                  className={`relative w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1.5 bg-white shadow-[0_20px_40px_-20px_rgba(34,28,25,0.5)] transition-transform duration-500 group-hover:-translate-y-2 ${
                    i % 2 ? 'rotate-3' : '-rotate-3'
                  }`}
                >
                  <div className="w-full h-full rounded-full overflow-hidden ring-2 ring-transparent group-hover:ring-[#D48D3B] transition-all duration-500">
                    <CropImage photo={m.photo} alt={`Portrait of ${m.name}`} aspect={1} className="transition-transform duration-700 group-hover:scale-110" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex items-center justify-center w-9 h-9 rounded-full bg-[#904528] text-white font-master-heading italic text-sm shadow-md">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 font-master-heading text-xl sm:text-2xl text-[#1C1613]">{m.name}</h3>
                <p className="mt-1 font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.24em] uppercase text-[#904528]">{m.role}</p>
                <p className="mt-1 font-master-hand text-xl text-[#6B615B]">{m.city}</p>
              </li>
            ))}
          </ul>
        </div>
        ================= END people behind ================= */}
      </div>
    </section>
  )
}
