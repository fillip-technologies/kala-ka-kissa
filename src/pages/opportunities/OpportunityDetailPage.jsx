import { usePublicData } from '../../context/usePublicData.js'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { OpportunityOverview, ApplyForm, OpportunityMore } from '../../components/opportunities/artist-opportunities/detail'
import { daysLeft } from '../../data/opportunities'

/**
 * Opportunity detail page (/opportunities/:slug) — overview, apply form (#apply), more opportunities.
 * Sections are keyed by opportunity so the form and animations reset when another one is opened.
 */
export default function OpportunityDetailPage() {
  // Live API records; the visual markup below is unchanged.
  const { getOpportunityBySlug, getRelatedOpportunities } = usePublicData()


  const { slug } = useParams()
  const [now] = useState(() => Date.now())
  const base = getOpportunityBySlug(slug)

  if (!base) {
    return (
      <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center font-master-body">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">Opportunities</p>
        <h1 className="mt-4 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">
          We couldn&apos;t find this opportunity<span className="text-[#D48D3B]">.</span>
        </h1>
        <Link to="/opportunities#listings" className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
          See open opportunities
        </Link>
      </main>
    )
  }

  const opp = { ...base, left: daysLeft(base.deadline, now) }

  return (
    <main className="w-full">
      <OpportunityOverview key={`o-${opp.id}`} opp={opp} />
      <ApplyForm key={`a-${opp.id}`} opp={opp} />
      <OpportunityMore key={`m-${opp.id}`} opp={opp} items={getRelatedOpportunities(opp, now)} />
    </main>
  )
}
