// ⚠️ PLACEHOLDER DATA — replace with real artist profiles from the client.
// Shape follows PLANNING.md → "Draft data shapes" (Artist).
import paintingImg from '../assets/home/painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'

import { fromApi } from '../api/contentStore'

const DEMO_ARTISTS = [
  {
    id: 'a-001',
    slug: 'sunita-devi',
    name: 'Sunita Devi',
    discipline: 'Madhubani Painter',
    location: 'Madhubani, Bihar',
    portrait: paintingImg,
    quote:
      'My grandmother painted on mud walls for weddings. I paint on paper so the walls can travel.',
    bio: 'Self-taught from the age of nine, Sunita works only with pigments she grinds herself — turmeric, indigo, soot and flowers.',
    stats: [
      { value: 32, suffix: '', label: 'Years practising' },
      { value: 140, suffix: '+', label: 'Original works' },
      { value: 60, suffix: '', label: 'Women trained' },
    ],
    achievements: ['State Award for Folk Art, 2019', 'India Art Fair, 2023'],
    socials: { instagram: '#', youtube: '#' },
    featured: true,
    spotlight: { month: 'Nov', label: 'November 2026' },
  },
  {
    id: 'a-002',
    slug: 'ramesh-prajapati',
    name: 'Ramesh Prajapati',
    discipline: 'Potter',
    location: 'Khurja, Uttar Pradesh',
    portrait: potteryImg,
    quote: 'Clay remembers every mistake. That is why I trust it more than people.',
  },
  {
    id: 'a-003',
    slug: 'ananya-iyer',
    name: 'Ananya Iyer',
    discipline: 'Bharatanatyam Dancer',
    location: 'Chennai, Tamil Nadu',
    portrait: danceImg,
    quote: 'The audience sees ninety seconds. My feet remember twelve years.',
  },
  {
    id: 'a-004',
    slug: 'kabir-sen',
    name: 'Kabir Sen',
    discipline: 'Street Vocalist',
    location: 'Kolkata, West Bengal',
    portrait: singingImg,
    quote: 'Park Street taught me to sing louder than the traffic — and softer than a secret.',
  },
]

// Live artists (GET /api/artists) for the homepage "Stories of Artists" spotlight.
// Artists with a published story come first (newest story first); the first one is "Artist of the month".
const now = new Date()
const MONTH = now.toLocaleDateString('en-IN', { month: 'short' })
const MONTH_LABEL = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
const storyRank = new Map(
  [...fromApi('stories', [])]
    .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
    .map((s, i) => [String(s.artistId), i])
    .reverse() // keep each artist's newest story
)
const LIVE_ARTISTS = fromApi('artists', null)
export const artists = LIVE_ARTISTS
  ? [...LIVE_ARTISTS]
      .sort((a, b) => (storyRank.get(String(a.id)) ?? Infinity) - (storyRank.get(String(b.id)) ?? Infinity))
      .map((a, i) => ({ ...a, featured: i === 0, spotlight: i === 0 ? { month: MONTH, label: MONTH_LABEL } : undefined }))
  : DEMO_ARTISTS

export const getArtist = (id) => artists.find((a) => a.id === id)
