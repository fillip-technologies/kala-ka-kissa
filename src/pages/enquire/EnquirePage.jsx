import { EnquireHero, EnquiryForm, EnquireFaq } from '../../components/enquire'

/**
 * Enquire page (/enquire) — hero with topic cards → full enquiry form → FAQ.
 * Topic cards and Enquire buttons elsewhere link to /enquire?topic=…#enquiry-form.
 */
export default function EnquirePage({ isHeroReady }) {
  return (
    <main className="w-full">
      <EnquireHero isReady={isHeroReady} />
      <EnquiryForm />
      <EnquireFaq />
    </main>
  )
}
