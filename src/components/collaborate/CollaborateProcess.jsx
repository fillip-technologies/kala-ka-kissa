import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { useAuth } from '../../context/useAuth'
import { useSection } from '../../context/useSiteContent'
import { CONTACT } from '../../constants/contact'
import { COLLAB_FORM_URL, COLLAB_ENQUIRY_URL } from './collabLinks'

/**
 * How a collaboration works (4 steps, matching Account → Submit a Request → "Brand collaboration":
 * brand/organisation, proposal, optional website and artist) + closing call to action.
 * Text is admin-editable as page section "page-collaborate-process".
 */
export default function CollaborateProcess() {
  const t = useSection('page-collaborate-process')
  const { isLoggedIn } = useAuth()
  const sectionRef = useRef(null)

  const steps = [
    [t('text04', 'Send your proposal'), t('text05', 'Log in, open Submit a Request → Brand collaboration and tell us your brand or organisation, the idea and your website. You can name an artist you’d love to work with.')],
    [t('text06', 'We read every pitch'), t('text07', 'A person from our team reviews it and may reach out with questions. Track its status under My Requests.')],
    [t('text08', 'We match the artists'), t('text09', 'We bring in the right painters, craftspeople or performers and agree on scope, timeline and fees with everyone.')],
    [t('text10', 'Create & launch together'), t('text11', 'The work gets made — and every piece is credited to the artist, with their kissa told alongside it.')],
  ]

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.cp-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.cp-step', { y: 36, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.cp-steps', start: 'top 85%' } })
      gsap.from('.cp-cta', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.cp-cta', start: 'top 90%' } })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="how-it-works" className="relative w-full overflow-hidden font-master-body bg-[#221C19] text-white py-20 sm:py-28 scroll-mt-24">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 55% 60% at 90% 0%, rgba(212,141,59,0.22), rgba(212,141,59,0) 70%), radial-gradient(ellipse 45% 55% at 0% 100%, rgba(144,69,40,0.35), rgba(144,69,40,0) 70%)' }}
        aria-hidden="true"
      />
      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex items-center gap-4 mb-6">
          <span className="w-10 sm:w-14 h-[1.5px] bg-[#D48D3B]" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#E6C27A]">{t('text01', 'How it works')}</span>
        </div>
        <h2 className="font-master-heading font-normal tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="cp-line block">{t('text02', 'From first idea')}</span>
          </span>
          <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
            <span className="cp-line block">
              {t('text03', 'to ')}<span className="italic font-medium text-[#E6A15A]">{t('text12', 'finished work')}</span>
              <span className="text-[#D48D3B]">.</span>
            </span>
          </span>
        </h2>

        <ol className="cp-steps mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map(([title, body], i) => (
            <li key={i} className="cp-step rounded-[22px] bg-white/[0.04] border border-white/10 p-7 hover:bg-white/[0.07] hover:border-[#D48D3B]/40 transition-colors">
              <span className="font-master-heading italic text-5xl text-[#D48D3B]/80 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 font-master-heading text-xl text-white">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/65">{body}</p>
            </li>
          ))}
        </ol>

        {/* ============ Closing CTA ============ */}
        <div className="cp-cta mt-16 rounded-[28px] bg-[#FFFDF9] text-[#221C19] px-7 sm:px-12 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h3 className="font-master-heading text-3xl sm:text-4xl leading-tight text-[#1C1613]">
              {t('text13', 'Have an idea? We’d love to hear it.')}
            </h3>
            <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-[#5C534D]">
              {isLoggedIn
                ? t('text14', 'The proposal form opens with “Brand collaboration” already selected.')
                : t('text15', 'Proposals are sent from your account — you’ll log in first and come straight back to the form. Prefer email? Write to us below.')}
            </p>
            <p className="mt-4 text-[14px] text-[#5C534D]">
              <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Collaboration with Kala Ka Kissa')}`} className="font-semibold text-[#904528] hover:underline underline-offset-4">
                {CONTACT.email}
              </a>
              <span className="mx-2 text-[#C9BBAA]">·</span>
              <a href={`tel:${CONTACT.phoneHref}`} className="font-semibold text-[#221C19] hover:text-[#904528]">{CONTACT.phone}</a>
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-x-6 gap-y-3">
            <Link to={COLLAB_FORM_URL} className="inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
              {isLoggedIn ? t('text16', 'Send a proposal') : t('text17', 'Log in to send a proposal')}
            </Link>
            <Link to={COLLAB_ENQUIRY_URL} className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528]">
              {t('text18', 'Quick enquiry, no login')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
