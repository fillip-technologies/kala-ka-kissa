import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import { useSection } from '../../context/useSiteContent'
import { COLLAB_FORM_URL, COLLAB_ENQUIRY_URL } from './collabLinks'
import musicImg from '../../assets/home/music.jpg'
import potteryImg from '../../assets/home/pottery.jpg'
import paintingImg from '../../assets/home/painting.jpg'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Collaborate page hero (/collaborate): headline, two ways in (send a proposal from the
 * account, or a quick enquiry without logging in) and a three-image collage.
 * Text and the main image (`image`) are admin-editable as page section "page-collaborate-hero".
 */
export default function CollaborateHero({ isReady = true }) {
  const t = useSection('page-collaborate-hero')
  const sectionRef = useRef(null)

  const stats = [
    [t('text09', 'Brands'), t('text10', 'Products, packaging & campaigns')],
    [t('text11', 'Venues'), t('text12', 'Shows, workshops & live art')],
    [t('text13', 'Schools & CSR'), t('text14', 'Learning programmes')],
  ]

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.ch-eyebrow > *', { y: 14, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from('.ch-line', { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.14 }, '-=0.4')
        .from('.ch-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
        .from('.ch-img', { y: 50, opacity: 0, duration: 1.1, stagger: 0.15 }, 0.25)
        .from('.ch-badge', { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 1.1)
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="collaborate-hero" className="relative w-full overflow-hidden pt-32 sm:pt-36 pb-16 sm:pb-24" style={canvasTextureStyle}>
      <div
        className="absolute inset-x-0 top-0 h-[70%] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 30% 0%, rgba(255,250,240,0.85), rgba(255,250,240,0) 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
        {/* ============ Copy ============ */}
        <div className="lg:col-span-6">
          <div className="ch-eyebrow flex items-center gap-3 mb-6">
            <span className="block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
              {t('text01', 'Collaborate')}
              <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{t('text02', '— with Kala Ka Kissa')}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl xl:text-[4.6rem]">
            <span className="block overflow-hidden pb-2">
              <span className="ch-line inline-block">{t('text03', 'Let’s make')}</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="ch-line inline-block">
                {t('text04', 'something')} <em className="italic font-bold text-[#904528]">{t('text05', 'together')}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="ch-copy mt-6 max-w-lg text-[15px] sm:text-base leading-relaxed text-[#5C534D]">
            {t('text06', 'Brands, galleries, hotels, schools and media — partner with India’s artists on products, spaces, events and stories that carry a real kissa.')}
          </p>

          <div className="ch-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              to={COLLAB_FORM_URL}
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >
              {t('text07', 'Send a proposal')}
              <span className="transition-transform group-hover:translate-x-1"><Arrow /></span>
            </Link>
            <Link to={COLLAB_ENQUIRY_URL} className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors">
              {t('text08', 'Ask us a question first')}
            </Link>
          </div>

          <dl className="ch-copy mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 border-t border-[#221C19]/12 pt-7">
            {stats.map(([title, body]) => (
              <div key={title}>
                <dt className="font-master-heading text-lg text-[#1C1613]">{title}</dt>
                <dd className="mt-1 text-[13px] leading-snug text-[#6B615B]">{body}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Collage ============ */}
        <div className="lg:col-span-6 relative w-full max-w-[560px] mx-auto aspect-[1/1.02]" aria-hidden="true">
          <div className="ch-img absolute left-[16%] top-0 w-[62%] h-[78%] rounded-[28px] overflow-hidden shadow-[0_40px_80px_-35px_rgba(34,28,25,0.8)]">
            <img src={t('image', musicImg)} alt="" className="w-full h-full object-cover" draggable="false" />
          </div>
          <div className="ch-img absolute left-0 bottom-0 w-[40%] h-[44%] rounded-[22px] overflow-hidden border-[6px] border-[#FFFDF9] shadow-[0_30px_60px_-28px_rgba(34,28,25,0.8)] -rotate-[4deg]">
            <img src={potteryImg} alt="" className="w-full h-full object-cover" draggable="false" />
          </div>
          <div className="ch-img absolute right-0 bottom-[6%] w-[38%] h-[42%] rounded-[22px] overflow-hidden border-[6px] border-[#FFFDF9] shadow-[0_30px_60px_-28px_rgba(34,28,25,0.8)] rotate-[4deg]">
            <img src={paintingImg} alt="" className="w-full h-full object-cover object-[30%_30%]" draggable="false" />
          </div>
          <span className="ch-badge absolute top-[8%] -right-1 sm:right-0 grid place-items-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#2F5D50] text-white text-center shadow-xl rotate-[8deg]">
            <span className="font-master-heading italic text-[15px] sm:text-[17px] leading-tight px-3">{t('text15', 'Artists × You')}</span>
          </span>
        </div>
      </div>
    </section>
  )
}
