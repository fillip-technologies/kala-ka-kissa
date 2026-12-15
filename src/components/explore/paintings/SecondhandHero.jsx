import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { Link } from 'react-router-dom'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { SECONDHAND_PAINTINGS } from '../../../data/paintings'
import { useSection } from '../../../context/useSiteContent'
import heroPaintingImg from '../../../assets/home/painting.jpg'
import krishnaImg from '../../../assets/home/krishna-art-painting.jpg'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Pre-loved Paintings hero (/paintings/pre-loved): title, short promise, two CTAs
 * (browse / sell your own) and a framed hero image with a smaller frame beside it.
 * Text and the main image (`image`, a /path or https URL) are admin-editable as
 * page section "page-paintings-secondhand-hero". The small frame shows the newest
 * pre-loved painting once there is one.
 */
export default function SecondhandHero({ isReady = true }) {
  const t = useSection('page-paintings-secondhand-hero')
  const sectionRef = useRef(null)
  const heroImage = t('image', heroPaintingImg)
  const latest = SECONDHAND_PAINTINGS[0]

  const points = [
    [t('text07', 'Reviewed before listing'), t('text08', 'Every piece is checked by our team first')],
    [t('text09', 'Condition stated'), t('text10', 'Good, fair or restored — clearly marked')],
    [t('text11', 'A second home'), t('text12', 'Art kept in circulation, at a fairer price')],
  ]

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.sh-eyebrow > *', { y: 14, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from('.sh-line', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.14 }, '-=0.4')
        .from('.sh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
        .from('.sh-main', { y: 40, opacity: 0, scale: 0.96, duration: 1.2 }, 0.2)
        .from('.sh-small', { y: -70, opacity: 0, rotation: -12, duration: 1.6, ease: 'elastic.out(1, 0.55)' }, 0.6)
        .from('.sh-tag', { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 1.1)
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="pre-loved-hero" className="relative w-full overflow-hidden pt-32 sm:pt-36 pb-16 sm:pb-20" style={canvasTextureStyle}>
      {/* Soft lighting from above */}
      <div
        className="absolute inset-x-0 top-0 h-[70%] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 70% 0%, rgba(255,250,240,0.85), rgba(255,250,240,0) 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
        {/* ============ Copy ============ */}
        <div className="lg:col-span-6">
          <div className="sh-eyebrow flex items-center gap-3 mb-6">
            <span className="block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
              {t('text01', 'Explore')}
              <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{t('text02', '— pre-loved paintings')}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl xl:text-[4.4rem]">
            <span className="block overflow-hidden pb-2">
              <span className="sh-line inline-block">{t('text03', 'Every painting')}</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="sh-line inline-block">
                {t('text04', 'deserves a')} <em className="italic font-bold text-[#904528]">{t('text05', 'second kissa')}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="sh-copy mt-6 max-w-lg text-[15px] sm:text-base leading-relaxed text-[#5C534D]">
            {t('text06', 'Pre-loved paintings from collectors and art lovers, each one reviewed by our team before it is listed. Find a piece with a past — or pass one of yours on.')}
          </p>

          <div className="sh-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#collection"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >
              {t('text13', 'Browse pre-loved')}
              <span className="transition-transform group-hover:translate-x-1"><Arrow /></span>
            </a>
            <Link to="/account?tab=submit" className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors">
              {t('text14', 'Sell your painting')}
            </Link>
          </div>

          <dl className="sh-copy mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 border-t border-[#221C19]/12 pt-7">
            {points.map(([title, body]) => (
              <div key={title}>
                <dt className="font-master-heading text-lg text-[#1C1613]">{title}</dt>
                <dd className="mt-1 text-[13px] leading-snug text-[#6B615B]">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Hero image ============ */}
        <div className="lg:col-span-6 relative w-full max-w-[540px] mx-auto lg:ml-auto lg:mr-0 pb-10 sm:pb-12 pl-8 sm:pl-14" aria-hidden="true">
          {/* Main framed image (wood moulding + cream mat) */}
          <div className="sh-main relative rotate-[1.5deg] p-2.5 sm:p-3 shadow-[0_40px_80px_-35px_rgba(34,28,25,0.75)]" style={{ background: 'linear-gradient(135deg, #6B4226 0%, #9A6B43 45%, #5A361E 100%)' }}>
            <div className="bg-[#FFFDF9] p-3 sm:p-4">
              <div className="relative overflow-hidden bg-[#EDE7DC] aspect-[4/5]">
                <img src={heroImage} alt="" className="w-full h-full object-cover" draggable="false" />
              </div>
            </div>
          </div>

          {/* Small leaning frame: newest pre-loved painting, or a demo piece */}
          <div className="sh-small absolute left-0 bottom-0 w-[42%] -rotate-[6deg] p-1.5 sm:p-2 shadow-[0_30px_60px_-25px_rgba(34,28,25,0.8)]" style={{ background: 'linear-gradient(135deg, #B8893A 0%, #E6C27A 40%, #A47528 75%, #D9B15F 100%)' }}>
            <div className="bg-[#FFFDF9] p-2 sm:p-2.5">
              <div className="relative overflow-hidden bg-[#EDE7DC] aspect-square">
                <img
                  src={latest?.image || krishnaImg}
                  alt=""
                  style={latest ? { objectPosition: latest.imagePosition } : { objectPosition: '50% 25%' }}
                  className="w-full h-full object-cover"
                  draggable="false"
                />
              </div>
            </div>
          </div>

          {/* Price-tag style label */}
          <span className="sh-tag absolute top-6 -right-2 sm:-right-4 inline-flex items-center gap-2 px-4 py-2 bg-[#2F5D50] text-white text-[11px] font-bold tracking-[0.2em] uppercase shadow-xl rotate-[4deg]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E6C27A]" />
            {t('text15', 'Pre-loved')}
          </span>
        </div>
      </div>
    </section>
  )
}
