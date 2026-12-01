// ⚠️ PLACEHOLDER DATA — replace with real artworks / products from the client.
// Shape matches the planned API (see PLANNING.md → "Draft data shapes"),
// so switching to the backend later only changes where this comes from.
import paintingImg from '../assets/home/painting.jpg'
import krishnaArtImg from '../assets/home/krishna-art-painting.jpg'

export const SHOP_TABS = [
  { key: 'painting', label: 'Paintings' },
  { key: 'craft', label: 'Crafts' },
  { key: 'print', label: 'Art Prints', comingSoon: true },
]

export const artworks = [
  // ---------- Paintings ----------
  {
    id: 'p-001',
    slug: 'the-peacock-bride',
    type: 'painting',
    category: 'Madhubani',
    title: 'The Peacock Bride',
    artist: { name: 'Sunita Devi', location: 'Madhubani, Bihar' },
    medium: 'Natural pigments on handmade paper',
    size: '24 × 36 in',
    price: 18500,
    stock: 1,
    image: paintingImg,
    imagePosition: 'center',
    featured: true,
  },
  {
    id: 'p-002',
    slug: 'murlidhar',
    type: 'painting',
    category: 'Contemporary',
    title: 'Murlidhar',
    artist: { name: 'Aarav Mehta', location: 'Jaipur, Rajasthan' },
    medium: 'Acrylic on canvas',
    size: '30 × 40 in',
    price: 24000,
    stock: 1,
    image: krishnaArtImg,
    imagePosition: 'center',
    featured: true,
  },
  {
    id: 'p-003',
    slug: 'golden-courtyard',
    type: 'painting',
    category: 'Folk Art',
    title: 'Golden Courtyard',
    artist: { name: 'Meera Kumari', location: 'Darbhanga, Bihar' },
    medium: 'Gold leaf & mineral colours',
    size: '18 × 24 in',
    price: 12800,
    stock: 2,
    image: paintingImg,
    imagePosition: '20% 60%',
    featured: true,
  },
  {
    id: 'p-004',
    slug: 'blue-reverie',
    type: 'painting',
    category: 'Contemporary',
    title: 'Blue Reverie',
    artist: { name: 'Ishaan Rao', location: 'Pune, Maharashtra' },
    medium: 'Acrylic on canvas',
    size: '24 × 24 in',
    price: 15500,
    stock: 0,
    image: krishnaArtImg,
    imagePosition: '30% 35%',
    featured: true,
  }
]

export const formatPrice = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
