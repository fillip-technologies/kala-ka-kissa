// Shop Crafts data (/crafts). Products come from the backend (GET /api/crafts, managed in
// Admin → Craft Products); the demo products below are only a fallback if the API is unreachable.
// Crafts only: original paintings live on /paintings (data/paintings.js).
import potteryImg from '../assets/home/pottery.jpg'
import panoramaImg from '../assets/about/about-hero.png'
import { fromApi, fromSite } from '../api/contentStore'

const DEMO_CRAFTS_HERO_IMAGE = { src: potteryImg, alt: 'A potter shaping a clay pot on the wheel' }

// Categories (also the hero price tags). `from` = starting price in ₹.
// `pos` places each tag around the hero image on desktop (% of the image area).
const DEMO_CATEGORIES = [
  { key: 'pottery', label: 'Pottery', from: 299, pos: { left: '-6%', top: '10%' }, rot: -8 },
  { key: 'textiles', label: 'Textiles', from: 899, pos: { right: '-8%', top: '4%' }, rot: 7 },
  { key: 'wood', label: 'Wood & toys', from: 449, pos: { left: '-12%', top: '52%' }, rot: 6 },
  { key: 'brass', label: 'Brass & metal', from: 1199, pos: { right: '-12%', top: '44%' }, rot: -6 },
  { key: 'jewellery', label: 'Jewellery', from: 599, pos: { left: '8%', top: '84%' }, rot: -4 },
  { key: 'decor', label: 'Home décor', from: 349, pos: { right: '4%', top: '86%' }, rot: 5 },
]

// Shown later as "Coming soon" (art prints, per the client brief)
export const CRAFT_COMING_SOON = [{ key: 'prints', label: 'Art prints' }]

export const CRAFTS_STATS = [
  { value: '500+', label: 'Handmade pieces' },
  { value: '18', label: 'Craft traditions' },
  { value: '14', label: 'States' },
]

// ---------------------------------------------------------------------------
// Products (#products grid). ⚠️ PLACEHOLDER products — photos are crops of the
// About panorama (painted elephant, pots, carved head, jewellery, textile…) until real
// product photography arrives. `crop` = { position, origin, zoom } applied to the image.
// ---------------------------------------------------------------------------
const pano = (x, y, zoom) => ({ position: `${x}% 50%`, origin: `50% ${y}%`, zoom })

const PRODUCTS = [
  // Pottery
  { id: 'c-101', slug: 'terracotta-matka', category: 'pottery', title: 'Terracotta Matka', maker: { name: 'Ramesh Prajapati', location: 'Khurja, Uttar Pradesh', slug: 'ramesh-prajapati' }, material: 'Hand-thrown terracotta', size: '12 in tall', price: 1450, stock: 8, image: potteryImg, crop: { position: '50% 50%', origin: '50% 50%', zoom: 1 }, isNew: false },
  { id: 'c-102', slug: 'hand-painted-kalash', category: 'pottery', title: 'Hand-painted Kalash', maker: { name: 'Kamla Bai', location: 'Kutch, Gujarat', slug: 'kamla-bai' }, material: 'Terracotta, natural pigments', size: '9 in tall', price: 1890, stock: 2, image: panoramaImg, crop: pano(49.4, 90, 3.1), isNew: true },
  { id: 'c-103', slug: 'wheel-thrown-water-pot', category: 'pottery', title: 'Wheel-thrown Water Pot', maker: { name: 'Ramesh Prajapati', location: 'Khurja, Uttar Pradesh', slug: 'ramesh-prajapati' }, material: 'Red clay', size: '10 in tall', price: 990, stock: 12, image: panoramaImg, crop: pano(92, 74, 2.8), isNew: false },
  { id: 'c-104', slug: 'clay-diya-set', category: 'pottery', title: 'Clay Diya Set of 6', maker: { name: 'Kamla Bai', location: 'Kutch, Gujarat', slug: 'kamla-bai' }, material: 'Terracotta', size: '3 in each', price: 299, stock: 40, image: potteryImg, crop: { position: '55% 70%', origin: '55% 70%', zoom: 1.6 }, isNew: false },
  // Wood & toys
  { id: 'c-201', slug: 'painted-wooden-elephant', category: 'wood', title: 'Painted Wooden Elephant', maker: { name: 'Meera Kumari', location: 'Darbhanga, Bihar', slug: 'meera-kumari' }, material: 'Mango wood, lacquer paint', size: '8 × 6 in', price: 2400, stock: 3, image: panoramaImg, crop: pano(15.5, 74, 2.4), isNew: true },
  { id: 'c-202', slug: 'elephant-head-wall-hook', category: 'wood', title: 'Elephant Wall Hook', maker: { name: 'Meera Kumari', location: 'Darbhanga, Bihar', slug: 'meera-kumari' }, material: 'Carved wood', size: '5 in', price: 449, stock: 15, image: panoramaImg, crop: pano(11, 66, 3.6), isNew: false },
  // Brass & metal
  { id: 'c-301', slug: 'carved-buddha-head', category: 'brass', title: 'Carved Bronze-finish Head', maker: { name: 'Padma Reddy', location: 'Srikalahasti, Andhra Pradesh', slug: 'padma-reddy' }, material: 'Cast metal, bronze finish', size: '7 in tall', price: 3200, stock: 1, image: panoramaImg, crop: pano(69, 86, 3), isNew: false },
  { id: 'c-302', slug: 'brass-temple-vessel', category: 'brass', title: 'Brass Temple Vessel', maker: { name: 'Lalit Sharma', location: 'Nathdwara, Rajasthan', slug: 'lalit-sharma' }, material: 'Hand-beaten brass', size: '9 in tall', price: 2650, stock: 0, image: panoramaImg, crop: pano(60, 79, 3), isNew: false },
  // Jewellery
  { id: 'c-401', slug: 'temple-necklace', category: 'jewellery', title: 'Temple Coin Necklace', maker: { name: 'Riya Das', location: 'Bhubaneswar, Odisha', slug: 'riya-das' }, material: 'Gold-plated brass', size: '18 in', price: 2950, stock: 4, image: panoramaImg, crop: pano(37.5, 58, 3.2), isNew: true },
  { id: 'c-402', slug: 'kamarbandh-waist-belt', category: 'jewellery', title: 'Kamarbandh Waist Belt', maker: { name: 'Riya Das', location: 'Bhubaneswar, Odisha', slug: 'riya-das' }, material: 'Gold-plated brass', size: 'Adjustable', price: 3400, stock: 2, image: panoramaImg, crop: pano(36.5, 73, 3.4), isNew: false },
  { id: 'c-403', slug: 'jhumka-earrings', category: 'jewellery', title: 'Jhumka Earrings', maker: { name: 'Ananya Iyer', location: 'Chennai, Tamil Nadu', slug: 'ananya-iyer' }, material: 'Silver, gold plating', size: '2.5 in drop', price: 599, stock: 20, image: panoramaImg, crop: pano(99, 18, 4), isNew: false },
  // Textiles
  { id: 'c-501', slug: 'kalamkari-table-throw', category: 'textiles', title: 'Kalamkari Table Throw', maker: { name: 'Padma Reddy', location: 'Srikalahasti, Andhra Pradesh', slug: 'padma-reddy' }, material: 'Cotton, vegetable dyes', size: '60 × 90 in', price: 1850, stock: 6, image: panoramaImg, crop: pano(96.4, 94, 2.6), isNew: false },
  { id: 'c-502', slug: 'block-print-stole', category: 'textiles', title: 'Block-print Stole', maker: { name: 'Kamla Bai', location: 'Kutch, Gujarat', slug: 'kamla-bai' }, material: 'Mulmul cotton', size: '28 × 80 in', price: 899, stock: 9, image: panoramaImg, crop: pano(88, 96, 3.4), isNew: true },
  // Home décor
  { id: 'c-601', slug: 'painted-brush-holder', category: 'decor', title: 'Painted Brush Holder', maker: { name: 'Sunita Devi', location: 'Madhubani, Bihar', slug: 'sunita-devi' }, material: 'Terracotta, Madhubani art', size: '6 in tall', price: 349, stock: 14, image: panoramaImg, crop: { position: '100% 50%', origin: '63% 79%', zoom: 3 }, isNew: false },
]

// Live products. The API has no "new" flag, so the 3 most recently added are badged "New".
const idNumber = (p) => Number(String(p.id).replace(/\D/g, '')) // "c-14" → 14
const NEWEST = new Set(
  fromApi('crafts', [])
    .map(idNumber)
    .sort((a, b) => b - a)
    .slice(0, 3)
)
const LIVE_PRODUCTS = fromApi('crafts', PRODUCTS, (p) => ({
  ...p,
  crop: p.crop ?? { position: '50% 50%', origin: '50% 50%', zoom: 1 },
  isNew: p.isNew ?? NEWEST.has(idNumber(p)),
}))
export const CRAFT_PRODUCTS = LIVE_PRODUCTS

// Categories: known ones keep their hero tag placement; "from" price is the cheapest live product.
// Categories added in admin that are not listed here still appear in the filters.
const cheapest = (key, fallback) => {
  const prices = LIVE_PRODUCTS.filter((p) => p.category === key).map((p) => Number(p.price)).filter(Number.isFinite)
  return prices.length ? Math.min(...prices) : fallback
}
export const CRAFT_CATEGORIES = [
  ...DEMO_CATEGORIES,
  ...[...new Map(LIVE_PRODUCTS.map((p) => [p.category, p.categoryLabel || p.category])).entries()]
    .filter(([key]) => key && !DEMO_CATEGORIES.some((c) => c.key === key))
    .map(([key, label]) => ({ key, label, from: 0 })),
].map((c) => ({ ...c, from: cheapest(c.key, c.from) }))

export const CRAFT_PRICE_RANGES = [
  { key: 'under-500', label: 'Under ₹500', test: (p) => p < 500 },
  { key: '500-1500', label: '₹500 – 1,500', test: (p) => p >= 500 && p <= 1500 },
  { key: 'over-1500', label: 'Above ₹1,500', test: (p) => p > 1500 },
]

export const CRAFT_SORTS = [
  { key: 'featured', label: 'Featured' },
  { key: 'new', label: 'New arrivals' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
]

// ---------------------------------------------------------------------------
// Craft product page (/crafts/:slug). ⚠️ PLACEHOLDER copy — real descriptions come from the CMS.
// ---------------------------------------------------------------------------
const CATEGORY_NOTES = {
  pottery: 'Shaped by hand on the wheel and fired in a wood kiln, so the colour and shape vary slightly from piece to piece.',
  textiles: 'Printed or dyed by hand with natural colours. Small irregularities in the pattern are the mark of handwork, not flaws.',
  wood: 'Carved from a single piece of wood and finished with lacquer by hand. Every grain and brushstroke is unique.',
  brass: 'Cast and finished by hand using techniques passed down for generations. It will slowly develop a warm patina with time.',
  jewellery: 'Handmade by artisan jewellers. Each piece is checked by hand before it is packed.',
  decor: 'A small, handmade piece to bring a bit of craft into everyday life.',
}

const CATEGORY_CARE = {
  pottery: ['Wipe with a dry or slightly damp cloth.', 'Not dishwasher or microwave safe.', 'Keep away from sudden heat or cold.'],
  textiles: ['Hand wash cold, separately, the first few times.', 'Dry in shade to protect the colours.', 'Iron on the reverse side.'],
  wood: ['Dust with a soft, dry cloth.', 'Keep away from water and direct sunlight.', 'Not suitable for children under 3 (small parts).'],
  brass: ['Polish with a soft cloth.', 'For shine, use lemon and salt, then dry fully.', 'Keep dry to avoid dark spots.'],
  jewellery: ['Keep away from perfume and water.', 'Store in the pouch provided.', 'Wipe gently after wearing.'],
  decor: ['Dust gently with a soft brush.', 'Keep away from damp walls.', 'Handle with care — it is handmade.'],
}

const DEMO_CRAFT_SHIPPING = [
  'Ships in 2–4 working days, packed in plastic-free, padded packaging.',
  'Free shipping across India on orders above ₹999.',
  '7-day easy returns if the piece arrives damaged or not as described.',
]

const labelOf = (key) => CRAFT_CATEGORIES.find((c) => c.key === key)?.label ?? 'Crafts'

export const getCraftBySlug = (slug) => {
  const p = LIVE_PRODUCTS.find((x) => x.slug === slug)
  if (!p) return null
  const { crop } = p
  return {
    ...p,
    // Backend values first; generated copy only for demo products
    categoryLabel: p.categoryLabel || labelOf(p.category),
    description: p.description || `${p.title} by ${p.maker?.name}, from ${p.maker?.location}. ${CATEGORY_NOTES[p.category] ?? ''}`,
    care: p.care?.length ? p.care : CATEGORY_CARE[p.category] ?? [],
    // Image views: the product, then two closer crops of the same photo
    views: Array.isArray(p.views) && p.views.length ? p.views : [
      { label: 'Product', ...crop },
      { label: 'Close-up', ...crop, zoom: crop.zoom * 1.45 },
      { label: 'Detail', ...crop, zoom: crop.zoom * 1.9 },
    ],
  }
}

// Same category first, then in-stock, then closest price
export const getRelatedCrafts = (product, limit = 4) =>
  LIVE_PRODUCTS.filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score: (p.category === product.category ? 100 : 0) + (p.stock > 0 ? 20 : 0) - Math.abs(p.price - product.price) / 100,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p)

// ---------------------------------------------------------------------------
// Curated edits (gift / theme collections). Each opens the grid as /crafts?edit=<key>#products.
// `match` decides which products belong; `crop` frames the tile image (About panorama / pottery).
// ---------------------------------------------------------------------------
export const CRAFT_EDITS = [
  {
    key: 'festive',
    title: 'Festive & puja',
    blurb: 'Diyas, kalash and brass for the season of lights.',
    match: (p) => /diya|kalash|brass|puja|lamp|temple/i.test(p.title),
    image: panoramaImg,
    crop: { position: '58% 50%', origin: '50% 84%', zoom: 1.9 },
  },
  {
    key: 'under-999',
    title: 'Gifts under ₹999',
    blurb: 'Small handmade things that say a lot.',
    match: (p) => p.price < 1000,
    image: panoramaImg,
    crop: { position: '100% 50%', origin: '63% 79%', zoom: 2.6 },
  },
  {
    key: 'home',
    title: 'For the home',
    blurb: 'Pots, throws and pieces that make a house feel lived in.',
    match: (p) => ['pottery', 'textiles', 'decor'].includes(p.category),
    image: potteryImg,
    crop: { position: '50% 50%', origin: '50% 50%', zoom: 1 },
  },
  {
    key: 'wear',
    title: 'Wear the craft',
    blurb: 'Temple jewellery and hand-printed stoles.',
    match: (p) => p.category === 'jewellery' || /stole|scarf|dupatta|saree/i.test(p.title),
    image: panoramaImg,
    crop: { position: '37% 50%', origin: '50% 55%', zoom: 1.8 },
  },
]
  .map((e) => {
    const items = LIVE_PRODUCTS.filter(e.match)
    return { ...e, count: items.length, from: items.length ? Math.min(...items.map((p) => p.price)) : 0 }
  })
  .filter((e) => e.count > 0) // hide collections with no matching products

// Admin-editable (site section "crafts-content") — demo values above are the fallback
export const CRAFTS_HERO_IMAGE = fromSite('crafts-content', 'CRAFTS_HERO_IMAGE', DEMO_CRAFTS_HERO_IMAGE)
export const CRAFT_SHIPPING = fromSite('crafts-content', 'CRAFT_SHIPPING', DEMO_CRAFT_SHIPPING)
