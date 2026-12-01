import { SubmitOpportunityHero, SubmitOpportunityForm, SubmitOpportunityStories } from '../../components/opportunities/submit-opportunity'

/**
 * Submit an Opportunity page (/opportunities/submit) — for organisers (Req. 2.8).
 * Sections are added here in order as they are built (hero → submission form → …).
 */
export default function SubmitOpportunityPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <SubmitOpportunityHero isReady={isHeroReady} />
      <SubmitOpportunityForm />
      <SubmitOpportunityStories />
    </main>
  )
}
