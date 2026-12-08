// ⚠️ PLACEHOLDER DATA — replace with real events (managed via Admin Dashboard later).
// Shape follows PLANNING.md → "Draft data shapes" (Event).
// cta: 'register' → Register button (links to event page / registerUrl)
//      'enquire'  → Enquire button (links to contact / enquiry)
import paintingImg from '../assets/home/painting.jpg'
import krishnaArtImg from '../assets/home/krishna-art-painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import musicImg from '../assets/home/music.jpg'
import singingImg from '../assets/home/singhing.jpg'

export const EVENT_TYPES = [
  { key: 'all', label: 'All' },
  { key: 'exhibition', label: 'Exhibitions' },
  { key: 'workshop', label: 'Workshops' },
  { key: 'fair', label: 'Art Fairs' },
  { key: 'competition', label: 'Competitions' },
  { key: 'cultural', label: 'Cultural' },
]

import { fromApi } from '../api/contentStore'

const DEMO_EVENTS = [
  {
    id: 'e-001',
    slug: 'colours-of-mithila',
    type: 'exhibition',
    title: 'Colours of Mithila',
    description: 'Forty original Madhubani works by eleven women artists, shown together for the first time.',
    startDate: '2026-11-21',
    endDate: '2026-12-06',
    time: '11 AM – 7 PM',
    venue: 'Bikaner House',
    city: 'New Delhi',
    price: 'Free entry',
    status: 'Opening soon',
    cover: paintingImg,
    cta: 'register',
  },
  {
    id: 'e-002',
    slug: 'clay-and-wheel-weekend',
    type: 'workshop',
    title: 'Clay & Wheel — Weekend Workshop',
    description: 'Two days at the wheel with a fourth-generation potter. All materials and firing included.',
    startDate: '2026-11-27',
    endDate: '2026-11-28',
    time: '10 AM – 4 PM',
    venue: 'Kala Ka Kissa Studio',
    city: 'Jaipur',
    price: '₹2,500',
    status: 'Only 6 seats left',
    cover: potteryImg,
    cta: 'register',
  },
  {
    id: 'e-003',
    slug: 'nritya-utsav',
    type: 'cultural',
    title: 'Nritya Utsav — An Evening of Dance',
    description: 'Bharatanatyam, Kathak and Odissi under the open sky, followed by a conversation with the dancers.',
    startDate: '2026-12-06',
    endDate: null,
    time: '6:30 PM onwards',
    venue: 'Kalakshetra Amphitheatre',
    city: 'Chennai',
    price: '₹500',
    status: null,
    cover: danceImg,
    cta: 'register',
  },
  {
    id: 'e-004',
    slug: 'indie-art-fair-2026',
    type: 'fair',
    title: 'Indie Art Fair 2026',
    description: 'Sixty independent artists and craft collectives — paintings, prints, textiles and ceramics.',
    startDate: '2026-12-11',
    endDate: '2026-12-14',
    time: '10 AM – 9 PM',
    venue: 'Jawahar Kala Kendra',
    city: 'Jaipur',
    price: '₹200',
    status: null,
    cover: krishnaArtImg,
    cta: 'enquire',
  },
  {
    id: 'e-005',
    slug: 'voices-of-the-street',
    type: 'competition',
    title: 'Voices of the Street — Open Mic',
    description: 'An open singing competition for street and independent vocalists. Winners record with us.',
    startDate: '2026-12-19',
    endDate: null,
    time: '4 PM – 9 PM',
    venue: 'Park Street Social',
    city: 'Kolkata',
    price: 'Free to enter',
    status: 'Entries close 10 Dec',
    cover: singingImg,
    cta: 'register',
  },
  {
    id: 'e-006',
    slug: 'strings-and-stories',
    type: 'cultural',
    title: 'Strings & Stories',
    description: 'A sitar and sarangi baithak in an old haveli courtyard, with tales from the instrument makers.',
    startDate: '2027-01-09',
    endDate: null,
    time: '7 PM',
    venue: 'Haveli Dharampura',
    city: 'Old Delhi',
    price: '₹800',
    status: null,
    cover: musicImg,
    cta: 'enquire',
  },
]

// Live events (GET /api/events, managed in Admin → Exhibitions & Events); demo list is the fallback.
export const events = fromApi('events', DEMO_EVENTS)

export const eventTypeLabel = (key) =>
  ({ exhibition: 'Exhibition', workshop: 'Workshop', fair: 'Art Fair', competition: 'Competition', cultural: 'Cultural Event' })[key] ?? key

const d = (iso) => new Date(`${iso}T00:00:00`)

/** Date parts for date badges. */
export const dateParts = (iso) => {
  const dt = d(iso)
  return {
    day: dt.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: dt.toLocaleDateString('en-IN', { month: 'short' }),
    year: dt.getFullYear(),
    weekday: dt.toLocaleDateString('en-IN', { weekday: 'long' }),
  }
}

/** "21 Nov – 6 Dec" or "5 Dec". */
export const dateRange = (start, end) => {
  const fmt = (iso) => d(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
  return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start)
}

// ---------------------------------------------------------------------------
// Exhibitions & Events page (/events). ⚠️ PLACEHOLDER — uses the demo events above.
// ---------------------------------------------------------------------------

/** Events in date order. */
export const EVENTS_BY_DATE = [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))

/** True while an event is running (today between its start and end date). */
export const isOnNow = (event, today = new Date()) => {
  const t = today.toISOString().slice(0, 10)
  return event.startDate <= t && (event.endDate ?? event.startDate) >= t
}

export const EVENTS_STATS = [
  { value: String(events.length), label: 'Upcoming' },
  { value: String(new Set(events.map((e) => e.city)).size), label: 'Cities' },
  { value: String(new Set(events.map((e) => e.type)).size), label: 'Kinds' },
]
