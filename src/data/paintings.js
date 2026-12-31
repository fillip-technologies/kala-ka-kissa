// Paintings shop data. The list comes from the backend (GET /api/paintings, managed in
// Admin → Art Products); the demo entries below are only a fallback if the API is unreachable.
import { artworks } from './artworks'
import { fromApi, fromSite } from '../api/contentStore'

const paintings = artworks.filter((a) => a.type === 'painting')
// Hero frames use the live paintings (demo ones if there are none yet); defined lazily below PAINTINGS.
const pick = (i) => HERO_POOL[i % HERO_POOL.length]

// Salon-wall layout for the hero (desktop). left/right/top are % of the wall,
// `w` is the frame width in vw (clamped in the component), `depth` drives mouse parallax.
// `xlOnly` frames are hidden below 1280px so they never crowd the headline.
const HERO_POOL_SIZE = 4 // frames cycle through the first few paintings
const buildHeroFrames = () => [
  { art: pick(0), pos: { left: '3%', top: '8%' }, w: 15, ratio: '4 / 5', rot: -2.5, frame: 'wood', depth: 1.2, light: true },
  { art: pick(1), pos: { left: '18%', top: '34%' }, w: 9, ratio: '1 / 1', rot: 2, frame: 'gold', depth: 0.6, xlOnly: true },
  { art: pick(2), pos: { left: '5%', top: '62%' }, w: 18, ratio: '5 / 4', rot: 1.2, frame: 'black', depth: 0.9 },
  { art: pick(3), pos: { right: '4%', top: '7%' }, w: 17, ratio: '5 / 4', rot: 2, frame: 'gold', depth: 1.1, light: true },
  { art: pick(1), pos: { right: '18%', top: '44%' }, w: 8.5, ratio: '3 / 4', rot: -2, frame: 'black', depth: 0.5, xlOnly: true },
  { art: pick(0), pos: { right: '3%', top: '56%' }, w: 15, ratio: '3 / 4', rot: -1.5, frame: 'wood', depth: 1 },
]

// Style chips / category filter: the known styles first, plus any new category added in admin.
const KNOWN_STYLES = ['Madhubani', 'Pichwai', 'Gond', 'Warli', 'Kalamkari', 'Miniature', 'Folk Art', 'Contemporary']

export const PAINTINGS_STATS = [
  { value: '120+', label: 'Original paintings' },
  { value: '40', label: 'Artists' },
  { value: '1 of 1', label: 'Every piece' },
]

// ---------------------------------------------------------------------------
// Collection (the /paintings grid). Same shape as `artworks.js` + `ratio` (frame shape)
// and `year`. ⚠️ The extra paintings below are PLACEHOLDERS that reuse demo images.
// ---------------------------------------------------------------------------
const paintingImg = paintings[0].image
const krishnaImg = paintings[1].image

const EXTRA_PAINTINGS = [
  { id: 'p-005', slug: 'kohbar-ghar', category: 'Madhubani', title: 'Kohbar Ghar', artist: { name: 'Sunita Devi', location: 'Madhubani, Bihar' }, medium: 'Natural pigments on handmade paper', size: '22 × 30 in', price: 16500, stock: 1, image: paintingImg, imagePosition: '60% 40%', featured: false, year: 2025 },
  { id: 'p-006', slug: 'shrinathji-at-dawn', category: 'Pichwai', title: 'Shrinathji at Dawn', artist: { name: 'Lalit Sharma', location: 'Nathdwara, Rajasthan' }, medium: 'Stone colours & gold on cloth', size: '36 × 48 in', price: 42000, stock: 1, image: krishnaImg, imagePosition: '40% 30%', featured: true, year: 2026 },
  { id: 'p-007', slug: 'tree-of-birds', category: 'Gond', title: 'Tree of Birds', artist: { name: 'Ramkali Dhurve', location: 'Patangarh, Madhya Pradesh' }, medium: 'Acrylic on canvas', size: '24 × 24 in', price: 14200, stock: 2, image: paintingImg, imagePosition: '30% 70%', featured: false, year: 2026 },
  { id: 'p-008', slug: 'harvest-dance', category: 'Warli', title: 'Harvest Dance', artist: { name: 'Sakharam Dhangda', location: 'Dahanu, Maharashtra' }, medium: 'Rice paste on cow-dung wash', size: '30 × 20 in', price: 9800, stock: 3, image: paintingImg, imagePosition: '80% 50%', featured: false, year: 2025 },
  { id: 'p-009', slug: 'kalpavriksha', category: 'Kalamkari', title: 'Kalpavriksha', artist: { name: 'Padma Reddy', location: 'Srikalahasti, Andhra Pradesh' }, medium: 'Vegetable dyes on cotton', size: '28 × 40 in', price: 21000, stock: 1, image: paintingImg, imagePosition: '50% 20%', featured: true, year: 2026 },
  { id: 'p-010', slug: 'radha-in-the-garden', category: 'Miniature', title: 'Radha in the Garden', artist: { name: 'Govind Soni', location: 'Kishangarh, Rajasthan' }, medium: 'Gouache & gold on wasli paper', size: '10 × 14 in', price: 27500, stock: 1, image: krishnaImg, imagePosition: '55% 45%', featured: false, year: 2024 },
  { id: 'p-011', slug: 'village-fair', category: 'Folk Art', title: 'Village Fair', artist: { name: 'Meera Kumari', location: 'Darbhanga, Bihar' }, medium: 'Mineral colours on paper', size: '20 × 26 in', price: 11200, stock: 0, image: paintingImg, imagePosition: '10% 30%', featured: false, year: 2024 },
  { id: 'p-012', slug: 'monsoon-raga', category: 'Contemporary', title: 'Monsoon Raga', artist: { name: 'Aarav Mehta', location: 'Jaipur, Rajasthan' }, medium: 'Oil on canvas', size: '36 × 36 in', price: 36000, stock: 1, image: krishnaImg, imagePosition: '70% 60%', featured: false, year: 2026 },
].map((p) => ({ ...p, type: 'painting' }))

// Frame shapes cycle so the masonry wall has varied heights
const RATIOS = ['4 / 5', '1 / 1', '3 / 4', '5 / 4', '4 / 5', '3 / 4']

const DEMO_PAINTINGS = [...paintings, ...EXTRA_PAINTINGS].map((p, i) => ({
  year: 2025,
  ...p,
  ratio: RATIOS[i % RATIOS.length],
}))

// Pre-owned (secondhand) conditions — set on approved "Sell a secondhand artwork" requests,
// or by the admin in Admin → Art Products → Condition.
const PRE_OWNED = ['USED_GOOD', 'USED_FAIR', 'RESTORED']
export const CONDITION_LABELS = {
  USED_GOOD: 'Good condition',
  USED_FAIR: 'Fair condition',
  RESTORED: 'Restored',
}

export function resolveOrientation(p) {
  const explicit = String(p?.orientation || p?.additional_information?.orientation || '').trim().toLowerCase()
  if (explicit === 'portrait' || explicit === 'landscape') return explicit
  const rm = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(String(p?.ratio || ''))
  if (rm) {
    const rw = Number(rm[1])
    const rh = Number(rm[2])
    if (rw > rh) return 'landscape'
    if (rh > rw) return 'portrait'
  }
  const sm = /(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i.exec(String(p?.size || ''))
  if (sm) {
    const sw = Number(sm[1])
    const sh = Number(sm[2])
    if (sw > sh) return 'landscape'
    if (sh > sw) return 'portrait'
  }
  return 'portrait'
}

export const PAINTINGS = fromApi('paintings', DEMO_PAINTINGS, (p, i) => ({
  ...p,
  ratio: p.ratio || RATIOS[i % RATIOS.length],
  orientation: resolveOrientation(p),
  secondHand: p.secondHand ?? PRE_OWNED.includes(p.condition),
}))

// /paintings shows originals from artists; /paintings/pre-loved shows pre-owned pieces
export const ORIGINAL_PAINTINGS = PAINTINGS.filter((p) => !p.secondHand)
export const SECONDHAND_PAINTINGS = PAINTINGS.filter((p) => p.secondHand)

const HERO_POOL = (ORIGINAL_PAINTINGS.length ? ORIGINAL_PAINTINGS : DEMO_PAINTINGS).slice(0, HERO_POOL_SIZE)
export const PAINTINGS_HERO_FRAMES = buildHeroFrames()

export const PAINTING_STYLES = [
  ...KNOWN_STYLES,
  ...[...new Set(PAINTINGS.map((p) => p.category).filter(Boolean))].filter((c) => !KNOWN_STYLES.includes(c)),
]

export const PAINTING_ORIENTATIONS = [
  { key: 'All', label: 'All angles' },
  { key: 'portrait', label: 'Portrait' },
  { key: 'landscape', label: 'Landscape' },
]

export const PAINTING_SORTS = [
  { key: 'featured', label: 'Featured' },
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
]

// ---------------------------------------------------------------------------
// Painting detail page (/paintings/:slug)
// ⚠️ PLACEHOLDER copy — real descriptions/stories come from the CMS later.
// ---------------------------------------------------------------------------
const STYLE_NOTES = {
  Madhubani: 'Madhubani paintings come from the Mithila region of Bihar. Every line is drawn freehand with a nib or twig and filled with natural colours — no space on the paper is left empty.',
  Pichwai: 'Pichwai paintings were made to hang behind the deity at the Shrinathji temple in Nathdwara. They are painted on cloth with stone colours and real gold, often over many weeks.',
  Gond: 'Gond art, from the forests of central India, builds every form from dots and dashes. Trees, birds and animals are painted as living, breathing patterns.',
  Warli: 'Warli painting uses just circles, triangles and lines in white rice paste to tell stories of village life, harvests and dance.',
  Kalamkari: 'Kalamkari — "pen work" — is drawn with a bamboo pen and coloured with vegetable dyes, then washed and sun-dried in many stages.',
  Miniature: 'Rajasthani miniatures are painted with squirrel-hair brushes, sometimes a single hair, using mineral pigments and gold on wasli paper.',
  'Folk Art': 'Folk painting traditions pass from parent to child. Colours are often ground at home from stones, flowers and soot.',
  Contemporary: 'A contemporary take on Indian themes — rooted in tradition, painted with a modern hand and palette.',
}

const DEMO_PAINTING_SHIPPING = [
  'Ships in 3–5 working days, rolled in a tube or crated if framed.',
  'Free insured shipping across India. International shipping on request.',
  '7-day easy returns if the painting arrives damaged or not as described.',
]

const DEMO_PAINTING_CARE = [
  'Hang away from direct sunlight and damp walls.',
  'Dust lightly with a soft, dry brush — never use water or cleaners.',
  'Frame behind glass or acrylic for natural-pigment and paper works.',
]

export const getPaintingBySlug = (slug) => {
  const p = PAINTINGS.find((x) => x.slug === slug)
  if (!p) return null
  return {
    ...p,
    description:
      p.description ??
      `“${p.title}” is an original ${p.category} painting by ${p.artist.name} from ${p.artist.location}. ${STYLE_NOTES[p.category] ?? ''}`,
    story:
      p.story ??
      `${p.artist.name} learned to paint by watching elders at home, and has spent years refining the craft. Each piece takes weeks of patient work — this one is signed on the back and comes with a certificate of authenticity.`,
    framed: p.framed ?? p.price > 20000,
    // Image views: from the backend when present, otherwise full painting, close-ups and room preview
    views: Array.isArray(p.views) && p.views.length ? p.views : [
      { type: 'image', label: 'Full view', position: p.imagePosition, zoom: 1 },
      { type: 'image', label: 'Close-up', position: '45% 40%', zoom: 1.9 },
      { type: 'image', label: 'Detail', position: '70% 75%', zoom: 2.4 },
      { type: 'room', label: 'On a wall' },
    ],
  }
}

// "You may also like": same kind (original / secondhand) first, then same style, same artist, closest price.
export const getSuggestions = (painting, limit = 4) =>
  PAINTINGS.filter((p) => p.id !== painting.id)
    .map((p) => ({
      p,
      score:
        (Boolean(p.secondHand) === Boolean(painting.secondHand) ? 200 : 0) +
        (p.category === painting.category ? 100 : 0) +
        (p.artist.name === painting.artist.name ? 60 : 0) +
        (p.stock > 0 ? 20 : 0) -
        Math.abs(p.price - painting.price) / 1000,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => ({ ...p, ratio: '4 / 5' }))

// Size string "24 × 36 in" → { w: 24, h: 36 } (used for the room preview scale)
export const parseSize = (size) => {
  const m = /(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)/.exec(size || '')
  return m ? { w: Number(m[1]), h: Number(m[2]) } : { w: 24, h: 30 }
}

// Admin-editable (site section "paintings-content") — demo values above are the fallback
export const PAINTING_SHIPPING = fromSite('paintings-content', 'PAINTING_SHIPPING', DEMO_PAINTING_SHIPPING)
export const PAINTING_CARE = fromSite('paintings-content', 'PAINTING_CARE', DEMO_PAINTING_CARE)
