// ⚠️ PLACEHOLDER content for the Enquire page — swap images/copy when the client sends real assets.
import painting from '../assets/home/painting.jpg'
import krishna from '../assets/home/krishna-art-painting.jpg'
import dance from '../assets/home/dance.jpg'
import music from '../assets/home/music.jpg'
import pottery from '../assets/home/pottery.jpg'
import singing from '../assets/home/singhing.jpg'

// Hero collage (three arched frames)
export const ENQUIRE_HERO_IMAGES = [
  { src: krishna, alt: 'A hand-painted Krishna artwork in rich colours' },
  { src: pottery, alt: 'A potter shaping clay on the wheel' },
  { src: dance, alt: 'A classical dancer mid-performance' },
]

// "What can we help with?" cards. `topic` must match a value in ENQUIRY_TOPICS
// (src/constants/contact.js) — clicking a card preselects it in the form.
export const ENQUIRE_PATHS = [
  {
    topic: 'Buying artwork',
    title: 'Buy an artwork',
    desc: 'Availability, shipping, framing or a closer look at a piece.',
    cta: 'Ask about an artwork',
    image: painting,
  },
  {
    topic: 'Commission a piece',
    title: 'Commission a piece',
    desc: 'A painting or craft made for your home, gift or space.',
    cta: 'Start a commission',
    image: krishna,
  },
  {
    topic: 'Events & workshops',
    title: 'Events & workshops',
    desc: 'Book a seat, host a workshop or bring an artist to your venue.',
    cta: 'Ask about events',
    image: dance,
  },
  {
    topic: 'Collaboration',
    title: 'Collaborate with us',
    desc: 'Brands, galleries, schools and media — let’s make something.',
    cta: 'Pitch a collaboration',
    image: music,
  },
]

export const ENQUIRE_FAQ_IMAGE = { src: singing, alt: 'A singer performing with eyes closed' }

export const ENQUIRE_FAQS = [
  {
    q: 'How soon will I hear back?',
    a: 'Within 1–2 working days. Commission and collaboration enquiries may take a little longer while we speak with the artist.',
  },
  {
    q: 'Can I see an artwork in person before buying?',
    a: 'Yes. For many pieces we can arrange a studio visit or a live video call with the artist. Mention the artwork in your message.',
  },
  {
    q: 'Do you ship across India and abroad?',
    a: 'We ship across India with insured, artwork-safe packing. International shipping is available for most pieces — we will share a quote.',
  },
  {
    q: 'How does a commission work?',
    a: 'Tell us the size, style, budget and timeline. We match you with an artist, share sketches for approval, and keep you updated until delivery.',
  },
  {
    q: 'I am an artist — should I use this form?',
    a: 'For general questions, yes. To submit your work or list an opportunity, use the Submit section so our team can review it properly.',
  },
]
