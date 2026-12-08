// ⚠️ PLACEHOLDER DATA — replace with real news (managed via Admin Dashboard later).
// Shape follows PLANNING.md → "Draft data shapes" (News).
import paintingImg from '../assets/home/painting.jpg'
import krishnaArtImg from '../assets/home/krishna-art-painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import musicImg from '../assets/home/music.jpg'
import singingImg from '../assets/home/singhing.jpg'

export const NEWS_CATEGORIES = {
  announcement: 'Announcement',
  exhibition: 'Exhibitions',
  industry: 'Industry',
  awards: 'Awards',
  policy: 'Policy',
  craft: 'Craft',
}

import { fromApi } from '../api/contentStore'

const DEMO_NEWS = [
  {
    id: 'n-001',
    slug: 'madhubani-artists-national-gallery-2027',
    category: 'exhibition',
    title: 'Madhubani artists to headline a national gallery show in 2027',
    excerpt:
      'For the first time, a full wing will be dedicated to women folk painters from Mithila — with forty works travelling from village studios to the capital.',
    cover: paintingImg,
    publishedAt: '2026-11-12',
    readTime: '4 min read',
  },
  {
    id: 'n-002',
    slug: 'new-grant-for-folk-musicians',
    category: 'announcement',
    title: 'A new ₹2 crore fund opens for folk and street musicians',
    excerpt: 'Independent musicians can apply for recording and touring support from January.',
    cover: musicImg,
    publishedAt: '2026-11-10',
    readTime: '3 min read',
  },
  {
    id: 'n-003',
    slug: 'gi-tag-for-khurja-pottery',
    category: 'craft',
    title: 'Khurja pottery moves a step closer to a GI tag',
    excerpt: 'The application could protect the town’s glazed ceramics from mass-made copies.',
    cover: potteryImg,
    publishedAt: '2026-11-07',
    readTime: '5 min read',
  },
  {
    id: 'n-004',
    slug: 'digital-art-sales-rise',
    category: 'industry',
    title: 'Online sales of Indian folk art rose 38% this year',
    excerpt: 'Collectors are buying directly from artists — and paying more for provenance.',
    cover: krishnaArtImg,
    publishedAt: '2026-11-03',
    readTime: '6 min read',
  },
  {
    id: 'n-005',
    slug: 'young-dancers-award',
    category: 'awards',
    title: 'Three young classical dancers win the Yuva Kala Samman',
    excerpt: 'This year’s winners come from Kathak, Odissi and Bharatanatyam.',
    cover: danceImg,
    publishedAt: '2026-10-29',
    readTime: '3 min read',
  },
  {
    id: 'n-006',
    slug: 'street-performance-permits',
    category: 'policy',
    title: 'Kolkata simplifies permits for street performers',
    excerpt: 'Musicians and actors can now register online for designated public spots.',
    cover: singingImg,
    publishedAt: '2026-10-24',
    readTime: '4 min read',
  },
]

// Live articles (GET /api/news, managed in Admin → Art News); demo list is the fallback.
export const news = fromApi('news', DEMO_NEWS)

export const formatNewsDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
