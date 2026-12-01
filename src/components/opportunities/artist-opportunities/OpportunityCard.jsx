import { Link } from 'react-router-dom'
import { DISCIPLINES, OPPORTUNITY_TYPES, coverFor, formatDeadline } from '../../../data/opportunities'
import DisciplineIcon from '../DisciplineIcon'

const disciplineLabel = (key) => DISCIPLINES.find((d) => d.key === key)?.label ?? key

/**
 * Opportunity listing card: photo (type + days left), art form, title, organiser · place · format,
 * reward, deadline and Apply. Expects `opp.left` (days left; negative = closed).
 */
export default function OpportunityCard({ opp }) {
  const closed = opp.left < 0
  const urgent = !closed && opp.left <= 7
  const url = `/opportunities/${opp.slug}`

  return (
    <article className={`ol-card group h-full flex flex-col rounded-[22px] bg-[#FFFDF9] border border-[#E8DDCF] overflow-hidden transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_50px_-34px_rgba(34,28,25,0.6)] ${closed ? 'opacity-70' : ''}`}>
      <Link to={url} className="relative block aspect-[16/10] overflow-hidden bg-[#EDE7DC]" tabIndex={-1} aria-hidden="true">
        <img
          src={coverFor(opp)}
          alt=""
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${closed ? 'grayscale' : ''}`}
          draggable="false"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FFFDF9]/92 text-[10px] font-bold tracking-[0.16em] uppercase text-[#221C19]">
          {OPPORTUNITY_TYPES[opp.type]}
        </span>
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10.5px] font-semibold ${
            closed ? 'bg-[#221C19] text-white' : urgent ? 'bg-[#904528] text-white' : 'bg-[#1C1613]/70 text-white backdrop-blur'
          }`}
        >
          {closed ? 'Closed' : opp.left === 0 ? 'Closes today' : `${opp.left} ${opp.left === 1 ? 'day' : 'days'} left`}
        </span>
      </Link>

      <div className="flex-1 flex flex-col p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#904528]">
          <DisciplineIcon discipline={opp.disciplines[0]} size={15} />
          {disciplineLabel(opp.disciplines[0])}
        </p>
        <h3 className="mt-2 font-master-heading text-[1.4rem] leading-snug text-[#1C1613]">
          <Link to={url} className="hover:text-[#904528] transition-colors">
            {opp.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-[13px] text-[#6B615B]">
          {opp.organiser} · {opp.location} · {opp.mode}
        </p>
        {opp.reward && (
          <p className="mt-3 flex items-center gap-2 text-[13.5px] font-medium text-[#221C19]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D48D3B]" />
            {opp.reward}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="pt-4 border-t border-[#EDE6DA] flex items-center justify-between gap-3">
            <span className="text-[12.5px] text-[#8C7F76]">
              {closed ? 'Closed on' : 'Apply by'} <span className="font-semibold text-[#221C19]">{formatDeadline(opp.deadline)}</span>
            </span>
            <Link to={url} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#221C19] hover:text-[#904528] transition-colors">
              {closed ? 'Details' : 'Apply'}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
