import { fromSite } from '../api/contentStore'
// ⚠️ PLACEHOLDER CONTACT DETAILS — replace with the client's real details before launch.
const DEMO_CONTACT = {
  email: 'hello@kalakakissa.com',
  phone: '+91 98765 43210',
  phoneHref: '+919876543210',
  location: 'Jaipur, Rajasthan, India',
  hours: 'Mon – Sat, 10 AM – 7 PM IST',
  responseTime: 'We reply within 1–2 working days',
}

export const ENQUIRY_ROLES = [
  'Art lover / Buyer',
  'Artist',
  'Event organiser',
  'Gallery / Institution',
  'Brand / Partner',
  'Press / Media',
]

export const ENQUIRY_TOPICS = [
  'Buying artwork',
  'Commission a piece',
  'Events & workshops',
  'Artist opportunities',
  'Collaboration',
  'Something else',
]

// Admin-editable (site section "contact-content") — demo values above are the fallback
export const CONTACT = fromSite('contact-content', 'CONTACT', DEMO_CONTACT)
