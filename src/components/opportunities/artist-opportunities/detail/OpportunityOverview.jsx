import { useSection } from '../../../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { DISCIPLINES, OPPORTUNITY_TYPES, coverFor, formatDeadline } from '../../../../data/opportunities'
import DisciplineIcon from '../../DisciplineIcon'

const disciplineLabel = (key) => DISCIPLINES.find((d) => d.key === key)?.label ?? key

const Block = ({ title, children }) => (
  <div className="od-in mt-12">
    <h2 className="font-master-heading text-2xl sm:text-[1.75rem] text-[#1C1613]">
      {title}
      <span className="text-[#D48D3B]">.</span>
    </h2>
    <div className="mt-4">{children}</div>
  </div>
)

const Tick = () => (
  <span className="mt-0.5 shrink-0 grid place-items-center w-5 h-5 rounded-full bg-[#904528]/10 text-[#904528]">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  </span>
)

/**
 * Opportunity detail — overview.
 * Left: breadcrumb, type, title, organiser, cover, About / What you get / Who can apply / How to apply.
 * Right (sticky): countdown, key facts, Apply now (scrolls to #apply), Save.
 */
export default function OpportunityOverview({ opp }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-opportunities-opportunity-overview')


  const sectionRef = useRef(null)
  const [saved, setSaved] = useState(false)
  const closed = opp.left < 0
  const urgent = !closed && opp.left <= 7

  useGSAP(
    () => {
      gsap.from('.od-in', { y: 22, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' })
      gsap.from('.od-cover', { clipPath: 'inset(0% 0% 100% 0% round 24px)', duration: 1.2, ease: 'expo.out', delay: 0.2 })
      gsap.from('.od-side', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.3 })
    },
    { scope: sectionRef }
  )

  const facts = [
    ['Organiser', opp.organiser],
    ['Location', opp.location],
    ['Format', opp.mode],
    ['Art form', disciplineLabel(opp.disciplines[0])],
    ['Reward', opp.reward],
    [closed ? 'Closed on' : 'Deadline', formatDeadline(opp.deadline)],
  ].filter(([, v]) => v)

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 lg:pt-44 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* ================= Main ================= */}
        <div className="lg:col-span-8">
          <nav aria-label="Breadcrumb" className="od-in text-[12px] text-[#8C7F76]">
            <Link to="/" className="hover:text-[#904528]">{pageCopy('text01', "Home")}</Link>
            <span className="mx-2">/</span>
            <Link to="/opportunities" className="hover:text-[#904528]">{pageCopy('text02', "Opportunities")}</Link>
            <span className="mx-2">/</span>
            <span className="text-[#221C19]">{OPPORTUNITY_TYPES[opp.type]}</span>
          </nav>

          <p className="od-in mt-6 flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#221C19] text-white text-[10.5px] font-bold tracking-[0.18em] uppercase">{OPPORTUNITY_TYPES[opp.type]}</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E3D7C6] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#904528]">
              <DisciplineIcon discipline={opp.disciplines[0]} size={14} />
              {disciplineLabel(opp.disciplines[0])}
            </span>
          </p>

          <h1 className="od-in mt-5 font-master-heading font-semibold text-[2.5rem] sm:text-5xl xl:text-[3.6rem] leading-[1.04] tracking-tight text-[#1C1613]">
            {opp.title}
            <span className="text-[#D48D3B]">.</span>
          </h1>
          <p className="od-in mt-3 text-[15px] text-[#5C534D]">{pageCopy('text03', "by ")}<span className="font-semibold text-[#221C19]">{opp.organiser}</span> · {opp.location} · {opp.mode}
          </p>

          {/* Quick apply on phones (the sidebar sits below the details there) */}
          {!closed && (
            <a
              href="#apply"
              className="od-in lg:hidden mt-6 flex items-center justify-between gap-3 h-14 pl-6 pr-2 rounded-full bg-[#904528] text-white text-[14px] font-semibold"
            >{pageCopy('text04', "Apply now")}<span className="px-3 py-1.5 rounded-full bg-white/15 text-[12px]">{opp.left === 0 ? 'Closes today' : `${opp.left} days left`}</span>
            </a>
          )}

          <div className="od-cover mt-8 aspect-[16/9] rounded-3xl overflow-hidden bg-[#EDE7DC]">
            <img src={coverFor(opp)} alt="" className={`w-full h-full object-cover ${closed ? 'grayscale' : ''}`} draggable="false" />
          </div>

          <Block title="About">
            <p className="text-[15.5px] leading-relaxed text-[#4F4640] max-w-2xl">{opp.about}</p>
          </Block>

          <Block title="What you get">
            <ul className="space-y-3">
              {opp.whatYouGet.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] text-[#221C19]">
                  <Tick />
                  {t}
                </li>
              ))}
            </ul>
          </Block>

          <Block title="Who can apply">
            <ul className="space-y-3">
              {opp.whoCanApply.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] text-[#221C19]">
                  <Tick />
                  {t}
                </li>
              ))}
            </ul>
          </Block>

          <Block title="How to apply">
            <ol className="space-y-4">
              {opp.steps.map((t, i) => (
                <li key={t} className="flex items-start gap-4">
                  <span className="shrink-0 grid place-items-center w-9 h-9 rounded-full border border-[#904528]/30 font-master-heading italic text-[#904528]">{i + 1}</span>
                  <span className="pt-1.5 text-[15px] text-[#221C19]">{t}</span>
                </li>
              ))}
            </ol>
          </Block>
        </div>

        {/* ================= Sidebar ================= */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="od-side rounded-3xl border border-[#E8DDCF] bg-[#FAF6F0] p-6 sm:p-7">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#8C7F76]">{closed ? 'Applications' : 'Closes in'}</p>
            <p className={`mt-1 font-master-heading text-5xl leading-none ${closed ? 'text-[#9E948D]' : urgent ? 'text-[#904528]' : 'text-[#1C1613]'}`}>
              {closed ? 'Closed' : opp.left === 0 ? 'Today' : opp.left}
              {!closed && opp.left > 0 && <span className="ml-2 font-master-body text-base font-semibold text-[#6B615B]">{opp.left === 1 ? 'day' : 'days'}</span>}
            </p>

            <dl className="mt-6 divide-y divide-[#E6DED2] border-y border-[#E6DED2]">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3 text-[14px]">
                  <dt className="text-[#8C7F76]">{k}</dt>
                  <dd className="text-right text-[#221C19] font-medium">{v}</dd>
                </div>
              ))}
            </dl>

            {closed ? (
              <p className="mt-6 text-[14px] text-[#6B615B]">{pageCopy('text05', "This call has closed. Browse other open calls below.")}</p>
            ) : (
              <a
                href="#apply"
                className="group mt-6 flex items-center justify-center gap-3 h-14 rounded-full bg-[#904528] text-white text-[14px] font-semibold shadow-[0_16px_32px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
              >{pageCopy('text06', "Apply now")}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            )}
            <button
              type="button"
              onClick={() => setSaved((s) => !s)}
              aria-pressed={saved}
              className={`mt-3 w-full h-12 rounded-full border text-[14px] font-semibold transition-colors cursor-pointer ${
                saved ? 'border-[#904528] text-[#904528] bg-[#904528]/5' : 'border-[#221C19]/15 text-[#221C19] hover:border-[#221C19]'
              }`}
            >
              {saved ? 'Saved ✓' : 'Save for later'}
            </button>
            <p className="mt-4 text-center text-[12px] text-[#8C7F76]">{pageCopy('text07', "Free to apply · Checked by Kala Ka Kissa")}</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
