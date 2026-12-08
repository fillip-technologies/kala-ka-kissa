// ⚠️ PLACEHOLDER DATA — replace with real opportunities (managed via Admin Dashboard later).
// Shape follows PLANNING.md → "Draft data shapes" (Opportunity).
import paintingImg from '../assets/home/painting.jpg'
import musicImg from '../assets/home/music.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'
import krishnaArtImg from '../assets/home/krishna-art-painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'

// Placeholder cover per discipline (an opportunity can override with its own `cover`).
export const DISCIPLINE_COVERS = {
  visual: paintingImg,
  music: musicImg,
  dance: danceImg,
  theatre: singingImg,
  film: danceImg,
  writing: krishnaArtImg,
  craft: potteryImg,
}

export const coverFor = (opp) => opp.cover ?? DISCIPLINE_COVERS[opp.disciplines[0]] ?? paintingImg

export const DISCIPLINES = [
  { key: 'all', label: 'All' },
  { key: 'visual', label: 'Visual Arts' },
  { key: 'music', label: 'Music' },
  { key: 'dance', label: 'Dance' },
  { key: 'theatre', label: 'Theatre & Acting' },
  { key: 'film', label: 'Film & Photography' },
  { key: 'writing', label: 'Writing & Poetry' },
  { key: 'craft', label: 'Crafts' },
]

export const OPPORTUNITY_TYPES = {
  'open-call': 'Open Call',
  audition: 'Audition',
  competition: 'Competition',
  exhibition: 'Exhibition',
  performance: 'Performance',
  workshop: 'Workshop',
  collaboration: 'Collaboration',
}

import { fromApi } from '../api/contentStore'

const DEMO_OPPORTUNITIES = [
  {
    id: 'o-001',
    slug: 'young-painters-open-call-2026',
    type: 'open-call',
    title: 'Young Painters Open Call 2026',
    organiser: 'Kala Ka Kissa × Jaipur Art Collective',
    disciplines: ['visual'],
    description: 'Twenty selected painters will show their work at a group exhibition in Jaipur this winter.',
    eligibility: 'Painters aged 18–30, any medium',
    reward: 'Exhibition + ₹15,000 grant',
    location: 'Jaipur',
    mode: 'On-site',
    deadline: '2026-11-18',
  },
  {
    id: 'o-002',
    slug: 'street-theatre-auditions',
    type: 'audition',
    title: 'Auditions — Nukkad Natak Ensemble',
    organiser: 'Rangmanch Collective',
    disciplines: ['theatre'],
    description: 'Casting six actors for a travelling street-theatre production touring twelve cities.',
    eligibility: 'Actors 20+, Hindi fluency',
    reward: 'Paid — ₹30,000 / month',
    location: 'Delhi NCR',
    mode: 'On-site',
    deadline: '2026-11-25',
  },
  {
    id: 'o-003',
    slug: 'folk-music-recording-residency',
    type: 'collaboration',
    title: 'Folk Music Recording Residency',
    organiser: 'Sur Sangam Studios',
    disciplines: ['music'],
    description: 'A two-week residency to record, mix and release an EP with a professional producer.',
    eligibility: 'Folk & independent musicians',
    reward: 'Fully funded residency',
    location: 'Goa',
    mode: 'On-site',
    deadline: '2026-12-02',
  },
  {
    id: 'o-004',
    slug: 'poetry-in-the-margins',
    type: 'competition',
    title: 'Poetry in the Margins',
    organiser: 'Likhit Literary Trust',
    disciplines: ['writing'],
    description: 'Unpublished poems in Hindi, Urdu or English on the theme of home. Winners published in print.',
    eligibility: 'Open to all, up to 3 poems',
    reward: '₹50,000 prize pool',
    location: 'Anywhere',
    mode: 'Remote',
    deadline: '2026-12-10',
  },
  {
    id: 'o-005',
    slug: 'documentary-shorts-fellowship',
    type: 'open-call',
    title: 'Documentary Shorts Fellowship',
    organiser: 'Frame by Frame Foundation',
    disciplines: ['film'],
    description: 'Make a 10-minute documentary on a living craft tradition, with mentorship throughout.',
    eligibility: 'Filmmakers & photographers',
    reward: '₹1,00,000 production grant',
    location: 'Anywhere in India',
    mode: 'Hybrid',
    deadline: '2026-12-20',
  },
  {
    id: 'o-006',
    slug: 'kathak-performance-showcase',
    type: 'performance',
    title: 'Kathak Performance Showcase',
    organiser: 'Nritya Sangam',
    disciplines: ['dance'],
    description: 'Solo and duet slots at a classical dance festival, performed before a live jury.',
    eligibility: 'Trained Kathak dancers, 16+',
    reward: 'Paid performance + travel',
    location: 'Lucknow',
    mode: 'On-site',
    deadline: '2027-01-15',
  },
  {
    id: 'o-007',
    slug: 'artisan-craft-collaboration',
    type: 'collaboration',
    title: 'Artisan × Designer Collaboration',
    organiser: 'Haath Se Studio',
    disciplines: ['craft'],
    description: 'Potters and weavers paired with designers to co-create a limited home collection.',
    eligibility: 'Practising craft artisans',
    reward: 'Royalty on every sale',
    location: 'Ahmedabad',
    mode: 'Hybrid',
    deadline: '2026-12-28',
  },
]

// Live opportunities (GET /api/opportunities, managed in Admin → Artist Opportunities); demo list is the fallback.
export const opportunities = fromApi('opportunities', DEMO_OPPORTUNITIES, (o) => ({
  ...o,
  disciplines: Array.isArray(o.disciplines) && o.disciplines.length ? o.disciplines : ['visual'],
}))

/** Whole days from `now` (ms) until the end of the deadline day. */
export const daysLeft = (deadline, now) => {
  const end = new Date(`${deadline}T23:59:59`).getTime()
  return Math.ceil((end - now) / 86400000) - 1
}

export const formatDeadline = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

// ---------------------------------------------------------------------------
// Opportunity detail page (/opportunities/:slug). ⚠️ PLACEHOLDER copy — real details come from organisers.
// ---------------------------------------------------------------------------
const TYPE_STEPS = {
  audition: ['Fill in the form below with a short note about your training.', 'Add a link to a 1–2 minute performance video.', 'Shortlisted artists are called for a live audition.'],
  'open-call': ['Fill in the form below.', 'Share a portfolio link with 5–10 recent works.', 'The jury reviews every entry and writes to selected artists.'],
  competition: ['Fill in the form below.', 'Attach or link your entry.', 'Winners are announced on Kala Ka Kissa and by email.'],
  collaboration: ['Fill in the form below and tell us about your practice.', 'Share links to past work.', 'Shortlisted artists have a short call with the organisers.'],
  performance: ['Fill in the form below.', 'Share a recent performance video.', 'Selected artists are confirmed with dates and travel details.'],
  exhibition: ['Fill in the form below.', 'Share images of the works you want to show.', 'The curators reply with a decision.'],
  workshop: ['Fill in the form below.', 'Tell us your current level.', 'Confirmed participants get the schedule by email.'],
}

export const getOpportunityBySlug = (slug) => {
  const o = opportunities.find((x) => x.slug === slug)
  if (!o) return null
  const type = (OPPORTUNITY_TYPES[o.type] ?? o.type ?? 'opportunity').toLowerCase()
  const listOr = (value, fallback) => (Array.isArray(value) && value.length ? value : fallback)
  return {
    ...o,
    // Backend values first; generated copy only for demo opportunities
    about: o.about || `${o.description} Organised by ${o.organiser}, this ${type} is ${String(o.mode ?? '').toLowerCase()} and based in ${o.location}. It has been checked by the Kala Ka Kissa team.`,
    whatYouGet: listOr(o.whatYouGet, [o.reward, 'A profile feature on Kala Ka Kissa', 'Feedback from the jury or organisers'].filter(Boolean)),
    whoCanApply: listOr(o.whoCanApply, [o.eligibility, 'Artists based in India or of Indian origin', 'No application fee']),
    steps: listOr(o.steps, TYPE_STEPS[o.type] ?? TYPE_STEPS['open-call']),
    keepReady: listOr(o.keepReady, ['A short bio (2–3 lines)', 'A link to your portfolio, reel or social profile', 'One line on why this call fits you']),
  }
}

// Other open calls: same art form first, then soonest deadline
export const getRelatedOpportunities = (opp, now, limit = 3) =>
  opportunities
    .filter((o) => o.id !== opp.id)
    .map((o) => ({ ...o, left: daysLeft(o.deadline, now) }))
    .filter((o) => o.left >= 0)
    .sort((a, b) => Number(b.disciplines[0] === opp.disciplines[0]) - Number(a.disciplines[0] === opp.disciplines[0]) || a.left - b.left)
    .slice(0, limit)
