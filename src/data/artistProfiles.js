// Artist Profiles data (/artists). Artists come from the backend (GET /api/artists, managed in
// Admin → Artist Profiles); the demo entries below are only a fallback if the API is unreachable.
import { artists } from './artists'
import { fromApi } from '../api/contentStore'
import musicImg from '../assets/home/music.jpg'
import krishnaImg from '../assets/home/krishna-art-painting.jpg'
import paintingImg from '../assets/home/painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'

const pick = ({ id, slug, name, discipline, location, portrait }) => ({ id, slug, name, discipline, location, portrait })

const DEMO_PROFILES = [
  ...artists.map(pick),
  { id: 'a-005', slug: 'imran-qureshi', name: 'Imran Qureshi', discipline: 'Sitar Player', location: 'Lucknow, Uttar Pradesh', portrait: musicImg },
  { id: 'a-006', slug: 'aarav-mehta', name: 'Aarav Mehta', discipline: 'Contemporary Painter', location: 'Jaipur, Rajasthan', portrait: krishnaImg },
  { id: 'a-007', slug: 'lalit-sharma', name: 'Lalit Sharma', discipline: 'Pichwai Painter', location: 'Nathdwara, Rajasthan', portrait: artists[0]?.portrait ?? paintingImg },
  { id: 'a-008', slug: 'meera-kumari', name: 'Meera Kumari', discipline: 'Folk Artist', location: 'Darbhanga, Bihar', portrait: artists[2]?.portrait ?? paintingImg },
]


export const ARTISTS_STATS = [
  { value: '40+', label: 'Artists' },
  { value: '12', label: 'States' },
  { value: '9', label: 'Art forms' },
]

// ---------------------------------------------------------------------------
// Directory (#directory on /artists). ⚠️ PLACEHOLDER — reuses demo images.
// artForm groups disciplines for the filter; region groups states.
// ---------------------------------------------------------------------------

const DIRECTORY_EXTRA = [
  { id: 'a-009', slug: 'padma-reddy', name: 'Padma Reddy', discipline: 'Kalamkari Artist', location: 'Srikalahasti, Andhra Pradesh', portrait: paintingImg },
  { id: 'a-010', slug: 'ramkali-dhurve', name: 'Ramkali Dhurve', discipline: 'Gond Painter', location: 'Patangarh, Madhya Pradesh', portrait: krishnaImg },
  { id: 'a-011', slug: 'kamla-bai', name: 'Kamla Bai', discipline: 'Potter', location: 'Kutch, Gujarat', portrait: potteryImg },
  { id: 'a-012', slug: 'riya-das', name: 'Riya Das', discipline: 'Odissi Dancer', location: 'Bhubaneswar, Odisha', portrait: danceImg },
]

// slug → directory details
const DETAILS = {
  'sunita-devi': { artForm: 'Painting', region: 'East', works: 140, years: 32, commissions: true, cover: paintingImg, work: [paintingImg, krishnaImg, paintingImg] },
  'ramesh-prajapati': { artForm: 'Pottery', region: 'North', works: 320, years: 25, commissions: true, cover: potteryImg, work: [potteryImg, potteryImg, potteryImg] },
  'ananya-iyer': { artForm: 'Dance', region: 'South', works: 48, years: 12, commissions: false, cover: danceImg, work: [danceImg, danceImg, singingImg] },
  'kabir-sen': { artForm: 'Music', region: 'East', works: 26, years: 9, commissions: true, cover: singingImg, work: [singingImg, musicImg, singingImg] },
  'imran-qureshi': { artForm: 'Music', region: 'North', works: 60, years: 21, commissions: true, cover: musicImg, work: [musicImg, singingImg, musicImg] },
  'aarav-mehta': { artForm: 'Painting', region: 'West', works: 85, years: 11, commissions: true, cover: krishnaImg, work: [krishnaImg, krishnaImg, paintingImg] },
  'lalit-sharma': { artForm: 'Painting', region: 'West', works: 64, years: 28, commissions: false, cover: krishnaImg, work: [krishnaImg, paintingImg, krishnaImg] },
  'meera-kumari': { artForm: 'Folk art', region: 'East', works: 110, years: 19, commissions: true, cover: paintingImg, work: [paintingImg, paintingImg, krishnaImg] },
  'padma-reddy': { artForm: 'Folk art', region: 'South', works: 72, years: 23, commissions: true, cover: paintingImg, work: [paintingImg, krishnaImg, paintingImg] },
  'ramkali-dhurve': { artForm: 'Folk art', region: 'Central', works: 95, years: 17, commissions: false, cover: krishnaImg, work: [krishnaImg, paintingImg, krishnaImg] },
  'kamla-bai': { artForm: 'Pottery', region: 'West', works: 210, years: 30, commissions: true, cover: potteryImg, work: [potteryImg, potteryImg, potteryImg] },
  'riya-das': { artForm: 'Dance', region: 'East', works: 31, years: 8, commissions: false, cover: danceImg, work: [danceImg, danceImg, danceImg] },
}

const DEMO_DIRECTORY = [...DEMO_PROFILES, ...DIRECTORY_EXTRA].map((a) => ({ ...a, ...DETAILS[a.slug] }))

export const ARTIST_DIRECTORY = fromApi('artists', DEMO_DIRECTORY, (a) => ({
  ...a,
  work: Array.isArray(a.work) && a.work.length ? a.work : [a.cover || a.portrait].filter(Boolean),
}))
export const ARTIST_PROFILES = ARTIST_DIRECTORY

// Art-form filter: known forms first, then any new form used in admin
const KNOWN_FORMS = ['Painting', 'Folk art', 'Pottery', 'Music', 'Dance']
export const ART_FORMS = [
  ...KNOWN_FORMS,
  ...[...new Set(ARTIST_DIRECTORY.map((a) => a.artForm).filter(Boolean))].filter((f) => !KNOWN_FORMS.includes(f)),
]

// Hero ring: one portrait per slot (max 8), with an image focus point for the circular crop.
const HERO_RING_SLOTS = 8
export const ARTISTS_HERO_RING = ARTIST_PROFILES.slice(0, HERO_RING_SLOTS).map((a, i) => ({
  ...a,
  position: ['50% 35%', '50% 40%', '50% 30%', '55% 35%', '40% 40%', '50% 30%', '60% 40%', '45% 45%'][i % 8],
}))

// ---------------------------------------------------------------------------
// Artist profile page (/artists/:slug). ⚠️ PLACEHOLDER copy — real bios come from the CMS.
// Uses the homepage data (quote, bio, achievements, socials) when it exists.
// ---------------------------------------------------------------------------
export const getArtistBySlug = (slug) => {
  const a = ARTIST_DIRECTORY.find((x) => x.slug === slug)
  if (!a) return null
  const home = artists.find((x) => x.slug === slug) ?? {}
  const first = a.name.split(' ')[0]
  return {
    ...a,
    // Backend values first; generated copy only for demo artists
    quote: a.quote || home.quote || 'Every piece I make carries a little of the place I come from.',
    bio:
      a.bio ||
      home.bio ||
      `${a.name} is a ${a.discipline.toLowerCase()} from ${a.location}, with ${a.years} years of practice behind them. ${first} learned the craft at home and now works with collectors, schools and festivals across India — always by hand, always in the traditional way.`,
    achievements: a.achievements?.length ? a.achievements : home.achievements ?? [`Featured artist, Kala Ka Kissa — 2026`, `Regional craft fair, first prize — 2023`, `Workshop leader, state art academy — 2021`],
    socials: a.socials && Object.keys(a.socials).length ? a.socials : home.socials ?? {},
    // Portfolio: from the backend, else cover + work pieces + crops of them
    portfolio: a.portfolio?.length ? a.portfolio : [a.cover, ...a.work, a.portrait].map((src, i) => ({
      src,
      position: ['50% 50%', '25% 30%', '65% 55%', '80% 80%', '40% 40%', '70% 30%'][i % 6],
      zoom: [1, 1.3, 1.5, 1.4, 1.2, 1.6][i % 6],
    })),
  }
}

// Other artists: same art form first, then the rest
export const getRelatedArtists = (artist, limit = 4) =>
  ARTIST_DIRECTORY.filter((a) => a.id !== artist.id)
    .sort((x, y) => Number(y.artForm === artist.artForm) - Number(x.artForm === artist.artForm))
    .slice(0, limit)
