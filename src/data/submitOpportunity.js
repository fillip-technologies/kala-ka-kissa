// ⚠️ PLACEHOLDER CONTENT — Submit an Opportunity page (/opportunities/submit).
import paintingImg from '../assets/home/painting.jpg'
import musicImg from '../assets/home/music.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'
import krishnaArtImg from '../assets/home/krishna-art-painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import { fromSite } from '../api/contentStore'

// Hero: artists orbiting the centre — "your call reaches all of them".
// `shape`: 'arch' (tall, rounded top) or 'circle'.
const DEMO_ORBIT_ARTISTS = [
  { label: 'Painters', image: paintingImg, size: 118, shape: 'arch' },
  { label: 'Musicians', image: musicImg, size: 100, shape: 'circle' },
  { label: 'Dancers', image: danceImg, size: 124, shape: 'arch' },
  { label: 'Potters', image: potteryImg, size: 96, shape: 'circle' },
  { label: 'Singers', image: singingImg, size: 112, shape: 'arch' },
  { label: 'Folk artists', image: krishnaArtImg, size: 100, shape: 'circle' },
  { label: 'Craftspeople', image: potteryImg, size: 116, shape: 'arch' },
  { label: 'Actors', image: singingImg, size: 96, shape: 'circle' },
  { label: 'Filmmakers', image: danceImg, size: 110, shape: 'arch' },
  { label: 'Poets', image: krishnaArtImg, size: 98, shape: 'circle' },
]

// Hero: rotating "just applied" notification
const DEMO_RECENT_APPLICANTS = [
  { name: 'Ritika', art: 'Kathak dancer', city: 'Lucknow', image: danceImg },
  { name: 'Arjun', art: 'Folk singer', city: 'Jodhpur', image: musicImg },
  { name: 'Meera', art: 'Madhubani painter', city: 'Darbhanga', image: krishnaArtImg },
  { name: 'Kabir', art: 'Potter', city: 'Khurja', image: potteryImg },
  { name: 'Sana', art: 'Theatre actor', city: 'Delhi', image: singingImg },
]


// Submission form (#submit-form)
export const FORM_STEPS = [
  { key: 'basics', label: 'Basics', hint: 'What is it?' },
  { key: 'details', label: 'Details', hint: 'Who & what' },
  { key: 'when', label: 'Date & place', hint: 'When & where' },
  { key: 'you', label: 'About you', hint: 'Who to contact' },
]

export const MODES = ['On-site', 'Online', 'Hybrid']

export const APPLY_VIA = [
  { key: 'kkk', label: 'Through Kala Ka Kissa', desc: 'Artists apply with our form — you get every application by email.' },
  { key: 'external', label: 'On our own website', desc: 'We send artists to your form or page.' },
]

// One tip per form step, shown under the live preview
export const STEP_TIPS = [
  'A clear, specific title — “Call for Kathak soloists” beats “Dance opportunity” — gets far more applicants.',
  'Say plainly who can apply and what they get. Artists decide in seconds.',
  'Give artists at least two weeks before the deadline so they can prepare good work.',
  'We only use your contact details to verify the listing and send you applications.',
]

// "Calls that found their artists" — past listings and how they went (⚠️ placeholder stories & numbers)
const DEMO_SUCCESS_STORIES = [
  {
    type: 'Performance',
    title: 'Kathak Performance Showcase',
    organiser: 'Nritya Sangam',
    city: 'Lucknow',
    image: danceImg,
    applications: 164,
    selected: 12,
    cities: 21,
    quote: 'We usually hear from the same twenty dancers. This time half our lineup came from towns we had never reached before.',
    person: 'Ira Mishra',
    role: 'Festival director, Nritya Sangam',
  },
  {
    type: 'Open Call',
    title: 'Young Painters Open Call',
    organiser: 'Jaipur Art Collective',
    city: 'Jaipur',
    image: paintingImg,
    applications: 238,
    selected: 20,
    quote: 'The applications were serious and well prepared — the review step made a real difference.',
    person: 'Devansh Rathore',
    role: 'Curator',
  },
  {
    type: 'Collaboration',
    title: 'Folk Music Recording Residency',
    organiser: 'Sur Sangam Studios',
    city: 'Goa',
    image: musicImg,
    applications: 97,
    selected: 6,
    quote: 'We found a Manganiyar singer and a Baul duo in the same week.',
    person: 'Leela Fernandes',
    role: 'Producer',
  },
]

const DEMO_ORGANISER_STATS = [
  { value: 1200, suffix: '+', label: 'Artists applied last season' },
  { value: 86, label: 'Opportunities listed' },
  { value: 24, label: 'Cities & towns reached' },
  { value: 48, suffix: ' hrs', label: 'Average review time' },
]

// Admin-editable (site section "submit-opportunity-content") — demo values above are the fallback
export const ORBIT_ARTISTS = fromSite('submit-opportunity-content', 'ORBIT_ARTISTS', DEMO_ORBIT_ARTISTS)
export const RECENT_APPLICANTS = fromSite('submit-opportunity-content', 'RECENT_APPLICANTS', DEMO_RECENT_APPLICANTS)
export const SUCCESS_STORIES = fromSite('submit-opportunity-content', 'SUCCESS_STORIES', DEMO_SUCCESS_STORIES)
export const ORGANISER_STATS = fromSite('submit-opportunity-content', 'ORGANISER_STATS', DEMO_ORGANISER_STATS)
