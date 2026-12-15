import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { useSection } from '../../context/useSiteContent'
import { collabFormUrl } from './collabLinks'

const ICONS = {
  brand: (
    <>
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  space: (
    <>
      <path d="M4 20V9l8-5 8 5v11" />
      <rect x="9" y="12" width="6" height="8" rx="1" />
    </>
  ),
  event: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  gift: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z" />
    </>
  ),
  media: (
    <>
      <rect x="3" y="6" width="13" height="12" rx="2" />
      <path d="m16 10 5-3v10l-5-3" />
    </>
  ),
  school: (
    <>
      <path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z" />
      <path d="M6.5 11v5c3 2.5 8 2.5 11 0v-5" />
    </>
  ),
}

/**
 * "Ways to collaborate" — six partnership types. Each card opens the proposal form with
 * "Brand collaboration" preselected and a matching title filled in.
 * Text is admin-editable as page section "page-collaborate-ways".
 */
export default function CollaborateWays() {
  const t = useSection('page-collaborate-ways')
  const sectionRef = useRef(null)

  const ways = [
    ['brand', t('text05', 'Brand partnerships'), t('text06', 'Artist-designed products, packaging, prints and limited editions that carry a real maker’s story.'), t('text07', 'Brand partnership proposal')],
    ['space', t('text08', 'Art for spaces'), t('text09', 'Murals, commissioned paintings and installations for hotels, cafés, offices and homes.'), t('text10', 'Art for a space')],
    ['event', t('text11', 'Exhibitions & events'), t('text12', 'Co-host a show, a live-art evening or a festival stage with artists from our community.'), t('text13', 'Exhibition / event collaboration')],
    ['gift', t('text14', 'Corporate gifting'), t('text15', 'Handmade gifts and team workshops — painting, pottery or folk art — for your people and clients.'), t('text16', 'Corporate gifting / workshop')],
    ['media', t('text17', 'Content & media'), t('text18', 'Films, podcasts, features and campaigns told with and about the artists behind the work.'), t('text19', 'Content / media collaboration')],
    ['school', t('text20', 'Schools, NGOs & CSR'), t('text21', 'Learning programmes and community projects that bring traditional art to more hands.'), t('text22', 'Education / CSR programme')],
  ]

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.cw-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.cw-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.15, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.cw-card', { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.cw-grid', start: 'top 85%' } })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="ways" className="relative w-full font-master-body bg-[#FFFDF9] py-20 sm:py-28 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="cw-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{t('text01', 'Ways to collaborate')}</span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="cw-line block">{t('text02', 'Pick a starting')}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="cw-line block">
                  <span className="italic font-medium text-[#904528]">{t('text03', 'point')}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="cw-fade lg:col-span-5 lg:pb-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">
            {t('text04', 'Not sure which fits? Choose the closest one — every proposal is read by a person, and we shape the details together.')}
          </p>
        </div>

        <ul className="cw-grid mt-12 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ways.map(([icon, title, body, formTitle]) => (
            <li key={icon} className="cw-card">
              <Link
                to={collabFormUrl(formTitle)}
                className="group relative flex flex-col h-full rounded-[24px] border border-[#E8DDCF] bg-white p-7 hover:border-[#904528]/40 hover:shadow-[0_28px_50px_-34px_rgba(34,28,25,0.6)] hover:-translate-y-1 transition-all duration-300"
              >
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-[#904528]/10 text-[#904528] transition-colors duration-300 group-hover:bg-[#904528] group-hover:text-white">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICONS[icon]}
                  </svg>
                </span>
                <h3 className="mt-6 font-master-heading text-2xl text-[#1C1613]">{title}</h3>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[#6B615B]">{body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[#904528]">
                  {t('text23', 'Propose this')}
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
