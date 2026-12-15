import { fromSite } from '../api/contentStore'
const DEMO_CONTACT = {
  email: 'kalakakissa@gmail.com',
  phone: '+91 77599 01777',
  phoneHref: '+917759901777',
  whatsappNumber: '917759901777',
  location: 'Pushp Vanam, Gali No. 1, Road No. 1, Subhash Nagar, Khemnichak, Patna, Bihar – 800027, India',
  youtube: 'https://www.youtube.com/@kalakakissa',
  youtubeLabel: 'youtube.com/@kalakakissa',
  instagram: 'https://www.instagram.com/kalakakissa/',
  instagramLabel: '@kalakakissa',
  facebook: 'https://www.facebook.com/profile.php?id=61596844951411',
  facebookLabel: 'Kala Ka Kissa',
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
const baseContact = fromSite('contact-content', 'CONTACT', DEMO_CONTACT)
const socialHref = (label, fallback) => {
  const saved = fromSite('footer', 'socials', []).find((x) => x.label?.toLowerCase() === label.toLowerCase())
  const href = saved?.href?.trim()
  return href && href !== '#' ? href : fallback
}

export const CONTACT = {
  ...baseContact,
  youtube: socialHref('YouTube', baseContact.youtube),
  instagram: socialHref('Instagram', baseContact.instagram),
  facebook: socialHref('Facebook', baseContact.facebook),
}
