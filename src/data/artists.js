// ⚠️ PLACEHOLDER DATA — replace with real artist profiles from the client.
// Shape follows PLANNING.md → "Draft data shapes" (Artist).
import paintingImg from '../assets/home/painting.jpg'
import potteryImg from '../assets/home/pottery.jpg'
import danceImg from '../assets/home/dance.jpg'
import singingImg from '../assets/home/singhing.jpg'

export const artists = [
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

export const getArtist = (id) => artists.find((a) => a.id === id)
