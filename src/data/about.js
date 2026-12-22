// About page content (placeholder copy — replace with the client's final text).
import painting from '../assets/home/painting.jpg'
import pottery from '../assets/home/pottery.jpg'
import dance from '../assets/home/dance.jpg'
import krishnaArt from '../assets/home/krishna-art-painting.jpg'
import music from '../assets/home/music.jpg'
import singing from '../assets/home/singhing.jpg'
import aboutHero from '../assets/about/about-hero.png'
import founderPortrait from '../assets/about/founder-image-2.png'
import founderPainting from '../assets/about/founder-image.jpeg'
import { fromSite } from '../api/contentStore'

// "Our Story" — three chapters, each paired with an image
const DEMO_storyChapters = [
  {
    id: 'began',
    number: '01',
    label: 'Why we began',
    title: 'The work travelled. The story stayed behind.',
    body: 'A painting reaches a living room, a song reaches a playlist — but the person who made it rarely comes along. We started Kala Ka Kissa to carry the maker with the work: their village, their teacher, their struggle, their joy.',
    image: painting,
    alt: 'An artist painting on canvas',
  },
  {
    id: 'do',
    number: '02',
    label: 'What we do',
    title: 'A bazaar, a stage and a notice board in one place.',
    body: 'We sell original paintings and handmade crafts directly from artists, publish their stories and street podcasts, and gather the exhibitions, open calls and auditions that keep them creating.',
    image: pottery,
    alt: 'A potter shaping clay on the wheel',
  },
  {
    id: 'for',
    number: '03',
    label: 'Who it is for',
    title: 'For every hand that makes, and every heart that listens.',
    body: 'Painters, dancers, musicians, potters, poets, photographers, theatre artists — and everyone who wants to know the hands behind the art they love.',
    image: dance,
    alt: 'A classical dancer mid-performance',
  },
]

// "What we believe" — the four values, each paired with an image

const DEMO_values = [
  {
    id: 'artist-first',
    number: '01',
    title: 'Artist first',
    hindi: 'कलाकार पहले',
    body: 'Artists set their own price and keep the larger share. Every sale goes straight back to the hands that made the work.',
    image: krishnaArt,
    position: 'center',
    alt: 'A detailed painting of Krishna',
  },
  {
    id: 'every-form',
    number: '02',
    title: 'Every form counts',
    hindi: 'हर कला अनमोल',
    body: 'A thumri singer and an oil painter, a potter and a poet — no art is too small or too local to belong here.',
    image: music,
    position: 'center',
    alt: 'A musician playing an instrument',
  },
  {
    id: 'stories',
    number: '03',
    title: 'Stories over sales',
    hindi: 'कहानी पहले',
    body: 'We would rather you know the maker than simply buy the piece. Every listing comes with the person behind it.',
    image: singing,
    position: '70% center',
    alt: 'A singer performing on stage',
  },
  {
    id: 'rooted',
    number: '04',
    title: 'Rooted, not frozen',
    hindi: 'जड़ों से जुड़े',
    body: 'We honour tradition without boxing it in — folk forms, street performers and brand-new voices share the same stage.',
    image: aboutHero,
    position: '88% center',
    alt: 'A photographer and singer among Indian artists',
  },
]

// "Mission & Vision" — two arched cards
const DEMO_missionVision = [
  {
    id: 'mission',
    label: 'Our Mission',
    hindi: 'हमारा लक्ष्य',
    statement: 'To give every Indian artist a fair stage — a place to sell their work, tell their story and find their next opportunity.',
    points: [
      'Sell original art directly, at a fair price',
      'Publish the stories behind the makers',
      'Gather opportunities in one open board',
    ],
    image: pottery,
    position: 'center',
    alt: 'Hands shaping a clay pot on the wheel',
  },
  {
    id: 'vision',
    label: 'Our Vision',
    hindi: 'हमारी दृष्टि',
    statement: 'An India where art is a living, a legacy and a conversation — and no kissa is lost because no one was listening.',
    points: [
      'Artists who can live from their craft',
      'Traditions passed on, not packed away',
      'A public that knows the hands behind the art',
    ],
    image: aboutHero,
    position: '44% 30%',
    alt: 'A classical dancer and musicians in front of a rising sun',
  },
]

// "Join the kissa" — three ways in
const DEMO_joinPaths = [
  {
    id: 'artist',
    role: "I'm an artist",
    hindi: 'कलाकार',
    text: 'Sell your work, share your story and find your next stage.',
    cta: 'Submit your work',
    to: '/submit?type=artist',
    image: painting,
    position: 'center',
    alt: 'An artist painting on canvas',
  },
  {
    id: 'lover',
    role: 'I love art',
    hindi: 'कला प्रेमी',
    text: 'Buy originals straight from the makers — and meet the hands behind them.',
    cta: 'Shop paintings',
    to: '/paintings',
    image: krishnaArt,
    position: 'center',
    alt: 'A colourful painting of Krishna',
  },
  {
    id: 'organiser',
    role: 'I organise',
    hindi: 'आयोजक',
    text: 'Post an exhibition, open call or audition and reach artists across India.',
    cta: 'Post an opportunity',
    to: '/opportunities/submit',
    image: music,
    position: 'center',
    alt: 'Musicians performing on stage',
  },
]

// "A note from our founder" + "The people behind"
// Founder letter + photos are the client's real content.
// ⚠️ The team below is still DEMO content — the real team is managed in admin: CMS → About page.
// `focus` = [x, y] point (0–1) of the about-hero artwork to centre on; `zoom` = how far to zoom in.
const DEMO_founder = {
  name: 'Vicky Kumar Soni',
  role: 'Founder, Kala Ka Kissa',
  city: 'Bihar',
  photo: { image: founderPortrait, position: '50% 30%' },
  photoAlt: 'Vicky Kumar Soni, founder of Kala Ka Kissa',
  secondPhoto: founderPainting,
  secondPosition: '35% 48%',
  secondAlt: 'Vicky Kumar Soni painting a Krishna canvas at his easel',
  secondCaption: 'at the easel ✦',
  photoCaption: 'Vicky, Bihar',
  greeting: null,
  paragraphs: [
    'I have been painting since childhood, and over the years, I have witnessed a reality that many artists share. we create artworks with passion, but too often, they remain unnoticed, stored away in our homes, waiting for an opportunity to be seen.',
    'I began to believe that every artist deserves more than just a canvas. They deserve a platform to showcase their work, share their journey, gain recognition, and earn with dignity.',
  ],
  quote: 'Behind every piece of art is a person. We just make sure you meet them.',
  closing: 'With gratitude,',
} 

const DEMO_team = [
  { id: 'kabir', name: 'Kabir Rathore', role: 'Artist Relations', city: 'Udaipur', photo: { image: aboutHero, focus: [0.29, 0.22], zoom: 6.5 } },
  { id: 'meera', name: 'Meera Iyer', role: 'Stories & Editorial', city: 'Chennai', photo: { image: aboutHero, focus: [0.44, 0.3], zoom: 6.5 } },
  { id: 'arjun', name: 'Arjun Das', role: 'Street Podcasts', city: 'Kolkata', photo: { image: aboutHero, focus: [0.57, 0.16], zoom: 6.5 } },
  { id: 'rohan', name: 'Rohan Verma', role: 'Photography & Film', city: 'Mumbai', photo: { image: aboutHero, focus: [0.86, 0.38], zoom: 6.5 } },
]

// Admin-editable (site section "about-content") — demo values above are the fallback
export const storyChapters = fromSite('about-content', 'storyChapters', DEMO_storyChapters)
export const values = fromSite('about-content', 'values', DEMO_values)
export const missionVision = fromSite('about-content', 'missionVision', DEMO_missionVision)
export const joinPaths = fromSite('about-content', 'joinPaths', DEMO_joinPaths)
export const founder = fromSite('about-content', 'founder', DEMO_founder)
export const team = fromSite('about-content', 'team', DEMO_team)
export const teamVisible = fromSite('about-content', 'teamVisible', true)
