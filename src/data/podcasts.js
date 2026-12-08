// ⚠️ PLACEHOLDER DATA — replace with real episodes (managed via Admin Dashboard later).
// `youtubeId` is the part after "watch?v=" in a YouTube link, e.g.
//   https://www.youtube.com/watch?v=AbC123xYz  →  youtubeId: 'AbC123xYz'
// Leave it empty until the real video is uploaded; the play button then links to /podcasts.
import singingImg from '../assets/home/singhing.jpg'
import danceImg from '../assets/home/dance.jpg'
import musicImg from '../assets/home/music.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import paintingImg from '../assets/home/painting.jpg'
import krishnaImg from '../assets/home/krishna-art-painting.jpg'

export const PODCAST_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'interview', label: 'Artist Interviews' },
  { key: 'street', label: 'Street Conversations' },
  { key: 'studio', label: 'Studio Sessions' },
]

import { fromApi } from '../api/contentStore'

const DEMO_PODCASTS = [
  {
    id: 'ep-012',
    number: 12,
    title: 'Singing louder than the traffic',
    category: 'street',
    description:
      'We follow a street vocalist through one long night on Park Street — the regulars, the coins, the one song that always stops people walking.',
    guest: { name: 'Kabir Sen', discipline: 'Street Vocalist' },
    duration: '24 min',
    publishedAt: '2026-11-08',
    thumbnail: singingImg,
    youtubeId: '',
  },
  {
    id: 'ep-011',
    number: 11,
    title: 'Twelve years for one step',
    category: 'interview',
    description:
      'A Bharatanatyam dancer on discipline, doubt and the single adavu that took a lifetime to perfect.',
    guest: { name: 'Ananya Iyer', discipline: 'Bharatanatyam Dancer' },
    duration: '31 min',
    publishedAt: '2026-10-25',
    thumbnail: danceImg,
    youtubeId: '',
  },
  {
    id: 'ep-010',
    number: 10,
    title: 'Wood, brass & strings',
    category: 'studio',
    description:
      'Inside an instrument maker’s workshop in Varanasi, where a sitar takes four months and a lifetime of listening.',
    guest: { name: 'Ustad Rafiq', discipline: 'Instrument Maker' },
    duration: '19 min',
    publishedAt: '2026-10-11',
    thumbnail: musicImg,
    youtubeId: '',
  },
  {
    id: 'ep-009',
    number: 9,
    title: 'The wheel never stops',
    category: 'studio',
    description:
      'Four generations, one wheel — a Khurja potter on keeping a family craft alive through the plastic years.',
    guest: { name: 'Ramesh Prajapati', discipline: 'Potter' },
    duration: '22 min',
    publishedAt: '2026-09-27',
    thumbnail: potteryImg,
    youtubeId: '',
  },
  {
    id: 'ep-008',
    number: 8,
    title: 'Walls that travel',
    category: 'interview',
    description:
      'Turmeric, indigo and soot — a Madhubani painter on grinding every pigment by hand.',
    guest: { name: 'Sunita Devi', discipline: 'Madhubani Painter' },
    duration: '27 min',
    publishedAt: '2026-09-13',
    thumbnail: paintingImg,
    youtubeId: '',
  },

  // ---- Demo episodes for the /podcasts page (reuse images) ----
  {
    id: 'ep-007',
    number: 7,
    title: 'Gods in neon colours',
    category: 'interview',
    description: 'A Jaipur painter on remixing old miniatures with acrylic and gold leaf — and the critics who hated it.',
    guest: { name: 'Aarav Mehta', discipline: 'Contemporary Painter' },
    duration: '26 min',
    publishedAt: '2026-08-30',
    thumbnail: krishnaImg,
    youtubeId: '',
  },
  {
    id: 'ep-006',
    number: 6,
    title: 'Ghungroos at the bus stand',
    category: 'street',
    description: 'Folk dancers who perform at bus stands and railway platforms on the way to every wedding season.',
    guest: { name: 'Riya Das', discipline: 'Odissi Dancer' },
    duration: '18 min',
    publishedAt: '2026-08-16',
    thumbnail: danceImg,
    youtubeId: '',
  },
  {
    id: 'ep-005',
    number: 5,
    title: 'A sitar in the old city',
    category: 'studio',
    description: 'An evening baithak in a Lucknow courtyard — ragas, tea and stories of a gharana that nearly went quiet.',
    guest: { name: 'Imran Qureshi', discipline: 'Sitar Player' },
    duration: '34 min',
    publishedAt: '2026-08-02',
    thumbnail: musicImg,
    youtubeId: '',
  },
]

// Live episodes (GET /api/podcasts, managed in Admin → Street Podcasts); demo list is the fallback.
export const podcasts = fromApi('podcasts', DEMO_PODCASTS)

export const categoryLabel = (key) =>
  PODCAST_CATEGORIES.find((c) => c.key === key)?.label ?? key
