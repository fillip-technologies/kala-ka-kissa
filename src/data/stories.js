// ⚠️ PLACEHOLDER DATA — replace with real stories (managed via Admin Dashboard later).
// Shape follows PLANNING.md → "Draft data shapes" (Story).
import paintingImg from '../assets/home/painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'
import musicImg from '../assets/home/music.jpg'
import krishnaImg from '../assets/home/krishna-art-painting.jpg'
import { ARTIST_DIRECTORY, getArtistBySlug } from './artistProfiles'
import { fromApi } from '../api/contentStore'

const DEMO_STORIES = [
  {
    id: 's-000',
    slug: 'walls-that-travel',
    kind: 'Process',
    title: 'Walls that travel',
    excerpt:
      'Turmeric, indigo and soot — inside the courtyard studio where every pigment is ground by hand.',
    cover: paintingImg,
    artistId: 'a-001',
    hasVideo: true,
    readTime: '7 min read',
    publishedAt: '2026-11-04',
  },
  {
    id: 's-001',
    slug: 'the-wheel-never-stops',
    kind: 'Journey',
    title: 'The wheel never stops',
    excerpt:
      'Four generations, one wheel. How a Khurja potter kept his family craft alive through the plastic years.',
    cover: potteryImg,
    artistId: 'a-002',
    hasVideo: false,
    readTime: '6 min read',
    publishedAt: '2026-10-28',
  },
  {
    id: 's-002',
    slug: 'twelve-years-for-one-step',
    kind: 'Interview',
    title: 'Twelve years for one step',
    excerpt:
      'On discipline, doubt and the single adavu that took a lifetime to perfect.',
    cover: danceImg,
    artistId: 'a-003',
    hasVideo: true,
    readTime: '8 min watch',
    publishedAt: '2026-10-14',
  },
  {
    id: 's-003',
    slug: 'a-voice-on-park-street',
    kind: 'Struggle',
    title: 'A voice on Park Street',
    excerpt:
      'From singing for coins outside cafés to a sold-out show — the long road of a street vocalist.',
    cover: singingImg,
    artistId: 'a-004',
    hasVideo: true,
    readTime: '5 min read',
    publishedAt: '2026-09-30',
  },

  // ---- Demo entries for the /stories page (reuse images) ----
  {
    id: 's-004',
    slug: 'seven-strings-one-city',
    kind: 'Journey',
    title: 'Seven strings, one city',
    excerpt:
      'A sitar inherited at fourteen, a gharana nearly forgotten, and the evenings that brought it back to life.',
    cover: musicImg,
    artistId: 'a-005',
    hasVideo: true,
    readTime: '9 min watch',
    publishedAt: '2026-11-18',
  },
  {
    id: 's-005',
    slug: 'krishna-in-new-colours',
    kind: 'Process',
    title: 'Krishna in new colours',
    excerpt: 'Acrylic, gold leaf and a thousand old miniatures — how a Jaipur painter remixes the gods.',
    cover: krishnaImg,
    artistId: 'a-006',
    hasVideo: false,
    readTime: '6 min read',
    publishedAt: '2026-11-11',
  },
  {
    id: 's-006',
    slug: 'the-last-workshop-on-the-lane',
    kind: 'Struggle',
    title: 'The last workshop on the lane',
    excerpt:
      'Twenty painters once worked on this lane in Nathdwara. Now there is one, and he refuses to close.',
    cover: krishnaImg,
    artistId: 'a-007',
    hasVideo: false,
    readTime: '7 min read',
    publishedAt: '2026-10-21',
  },
  {
    id: 's-007',
    slug: 'from-mud-walls-to-white-walls',
    kind: 'Interview',
    title: 'From mud walls to white walls',
    excerpt:
      'Meera Kumari on her first gallery show, and why she still paints the courtyard every Diwali.',
    cover: paintingImg,
    artistId: 'a-008',
    hasVideo: true,
    readTime: '6 min watch',
    publishedAt: '2026-10-07',
  },
  {
    id: 's-008',
    slug: 'a-pen-made-of-bamboo',
    kind: 'Process',
    title: 'A pen made of bamboo',
    excerpt:
      'Kalamkari literally means pen-work. Padma Reddy shows how hers is cut, dipped and trusted.',
    cover: paintingImg,
    artistId: 'a-009',
    hasVideo: false,
    readTime: '5 min read',
    publishedAt: '2026-09-22',
  },
  {
    id: 's-009',
    slug: 'clay-and-the-desert',
    kind: 'Journey',
    title: 'Clay and the desert',
    excerpt:
      'After the earthquake took her kiln, Kamla Bai rebuilt it by hand — and taught her village to do the same.',
    cover: potteryImg,
    artistId: 'a-011',
    hasVideo: false,
    readTime: '8 min read',
    publishedAt: '2026-09-12',
  },
  {
    id: 's-010',
    slug: 'odissi-after-office-hours',
    kind: 'Interview',
    title: 'Odissi after office hours',
    excerpt: 'A bank clerk by day and a dancer by night — Riya Das on keeping two lives in rhythm.',
    cover: danceImg,
    artistId: 'a-012',
    hasVideo: true,
    readTime: '7 min watch',
    publishedAt: '2026-08-29',
  },
]

// Live stories (GET /api/stories, managed in Admin → Stories of Artists); demo list is the fallback.
export const stories = fromApi('stories', DEMO_STORIES)

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

// ---------------------------------------------------------------------------
// Stories page (/stories). ⚠️ PLACEHOLDER — demo stories reuse homepage images.
// ---------------------------------------------------------------------------
export const STORY_KINDS = ['Journey', 'Process', 'Interview', 'Struggle']

/** Stories newest first, each joined with its artist (name, slug, discipline, location, portrait). */
export const STORIES_LIST = [...stories]
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .map((s) => ({ ...s, artist: s.artist ?? ARTIST_DIRECTORY.find((a) => a.id === s.artistId) }))

export const STORIES_STATS = [
  { value: String(stories.length), label: 'Stories' },
  { value: String(new Set(stories.map((s) => s.artistId)).size), label: 'Artists' },
  { value: String(stories.filter((s) => s.hasVideo).length), label: 'Films' },
]

// ---------------------------------------------------------------------------
// Story article (/stories/:slug). ⚠️ PLACEHOLDER body — real articles come from the Admin Dashboard.
// body = list of blocks: { type: 'p' | 'h' | 'quote' | 'image', text?, src?, caption? }
// youtubeId: set it on a story to play its film in the page (none yet → "film coming soon").
// ---------------------------------------------------------------------------
const KIND_INTRO = {
  Journey: 'Some journeys are measured in kilometres. This one is measured in years, in doubts, and in the small decisions to keep going.',
  Process: 'Most people only ever see the finished piece. This story is about everything that happens before it — the tools, the rituals and the patience.',
  Interview: 'We sat down for a long, unhurried conversation — about beginnings, about teachers, and about what the work asks in return.',
  Struggle: 'Not every story about art is a happy one. This is a story about holding on when it would have been easier to let go.',
}

export const getStoryBySlug = (slug) => {
  const s = STORIES_LIST.find((x) => x.slug === slug)
  if (!s) return null
  const profile = s.artistProfile ?? getArtistBySlug(s.artist?.slug) ?? {}
  const name = s.artist?.name ?? 'The artist'
  const first = name.split(' ')[0]
  const craft = (s.artist?.discipline ?? 'artist').toLowerCase()
  const inline = profile.cover ?? s.cover // artist's own cover image (matches their art form)
  const studio = [...(profile.work ?? []), profile.cover, s.cover].filter(Boolean).slice(0, 3)
  return {
    ...s,
    artistProfile: profile,
    // Issue number: oldest story = No. 01
    number: s.number ?? String(STORIES_LIST.length - STORIES_LIST.indexOf(s)).padStart(2, '0'),
    body: Array.isArray(s.body) && s.body.length ? s.body : [
      { type: 'p', text: `${KIND_INTRO[s.kind]} ${s.excerpt}` },
      { type: 'p', text: `${name} is a ${craft} from ${s.artist?.location ?? 'India'}. ${first} learned the work at home, by watching first and asking questions later. “Nobody sat me down to teach me,” ${first} says. “You sit near the work long enough and one day your hands start to understand it.”` },
      { type: 'h', id: 'where-it-began', text: 'Where it began' },
      { type: 'p', text: `The early years were slow. There was little money and even less certainty that the work would ever be enough to live on. ${first} took other jobs, practised at night, and kept every piece — even the ones that went wrong — as a record of what to do differently.` },
      { type: 'quote', text: profile.quote ?? 'Every piece I make carries a little of the place I come from.', by: name },
      { type: 'p', text: `What changed was not one big break but many small ones: a teacher who saw something early, a fair where a stranger bought the first piece, a family that slowly stopped asking when ${first} would get a “real” job.` },
      { type: 'image', src: inline, caption: `${name} at work. Photo: Kala Ka Kissa` },
      { type: 'h', id: 'from-the-studio', text: 'From the studio' },
      { type: 'p', text: `Ask ${first} about a favourite piece and the answer is always the next one. Still, a few works mark the turns in the road — the first one sold, the one that took a whole season, the one ${first} refuses to part with.` },
      { type: 'gallery', images: studio.map((src, i) => ({ src, caption: ['The first piece sold', 'A whole season of work', 'Not for sale'][i] })) },
      { type: 'h', id: 'the-work-today', text: 'The work today' },
      { type: 'p', text: `Today ${first} works with the same care, but with more confidence about what the work is for. Each piece still takes days, sometimes weeks, and none of it is rushed. “If you hurry,” ${first} says, “the work knows. And then the people who see it know too.”` },
      { type: 'p', text: `${first} now also teaches younger artists, and hopes that more of them can earn a living from this ${craft.includes('dancer') || craft.includes('vocalist') || craft.includes('player') ? 'art' : 'craft'} without leaving home. “The tradition is not in a museum,” ${first} says. “It is in whoever is doing it today.”` },
    ],
  }
}

/** Other stories for the end of an article: same kind first, then newest. */
export const getRelatedStories = (story, limit = 3, exclude = []) =>
  STORIES_LIST.filter((s) => s.id !== story.id && !exclude.includes(s.id))
    .sort((a, b) => Number(b.kind === story.kind) - Number(a.kind === story.kind))
    .slice(0, limit)

/** The next-newest story after this one (wraps round). */
export const getNextStory = (story) => {
  const i = STORIES_LIST.findIndex((s) => s.id === story.id)
  return STORIES_LIST[(i + 1) % STORIES_LIST.length]
}
