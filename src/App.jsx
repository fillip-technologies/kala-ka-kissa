import { CartPage, CheckoutPage, CustomerOrdersPage, CustomerOrderPage } from './pages/Commerce.jsx';
import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { Preloader } from './components/common'
import { Navbar } from './shared/navbar'
import { Footer } from './shared/footer'
import { HomePage } from './pages/home'
import { AboutPage } from './pages/about'
import { EnquirePage } from './pages/enquire'
import { LoginPage, SignupPage } from './pages/auth'
import { ArtistsPage, ArtistDetailPage } from './pages/artists'
import { CraftsPage, CraftDetailPage } from './pages/crafts'
import { OpportunitiesPage, OpportunityDetailPage, SubmitOpportunityPage } from './pages/opportunities'
import { PaintingsPage, PaintingDetailPage } from './pages/paintings'
import { StoriesPage, StoryDetailPage } from './pages/stories'
import { EventsPage } from './pages/events'
import { PodcastsPage } from './pages/podcasts'
import ContentDetailPage from './pages/ContentDetailPage.jsx'
import { ArtNews } from './components/home'
import { ScrollTrigger } from './animations'
import useScrollToHash from './hooks/useScrollToHash'

// Preloader plays only on the first visit in a browser session
// (not on refresh or when coming back to the homepage).
const PRELOADER_KEY = 'kkk-preloader-seen'

const hasSeenPreloader = () => {
  try {
    return sessionStorage.getItem(PRELOADER_KEY) === '1'
  } catch {
    return false
  }
}

const markPreloaderSeen = () => {
  try {
    sessionStorage.setItem(PRELOADER_KEY, '1')
  } catch {
    /* storage unavailable — preloader may show again, which is harmless */
  }
}

// The Paintings page used to live at /gallery — keep old links (incl. ?style= and #hash) working
function LegacyGalleryRedirect() {
  const { slug } = useParams()
  const { search, hash } = useLocation()
  return <Navigate to={`/paintings${slug ? `/${slug}` : ''}${search}${hash}`} replace />
}

export default function App() {
  const [showPreloader, setShowPreloader] = useState(() => !hasSeenPreloader())
  // If the preloader is skipped, the hero animates in immediately
  const [isHeroReady, setIsHeroReady] = useState(() => !showPreloader)

  // Menu links like "/#events" scroll to their homepage section
  useScrollToHash()

  // Keep the existing intro, but never trap visitors if a browser suspends its
  // animation completion callback (for example while a tab is in the background).
  useEffect(() => {
    if (!showPreloader) return
    const timer = setTimeout(() => {
      markPreloaderSeen()
      setIsHeroReady(true)
      setShowPreloader(false)
      setTimeout(() => ScrollTrigger.refresh(), 120)
    }, 4000)
    return () => clearTimeout(timer)
  }, [showPreloader])

  // Lock page scroll while the preloader covers the screen
  useEffect(() => {
    if (!showPreloader) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [showPreloader])

  const handlePreloaderStartExit = () => setIsHeroReady(true)

  const handlePreloaderComplete = () => {
    markPreloaderSeen()
    setShowPreloader(false)
    // Re-measure scroll animations once the preloader is gone
    setTimeout(() => ScrollTrigger.refresh(), 120)
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#221C19] flex flex-col font-master-body relative overflow-x-clip">
      {showPreloader && (
        <Preloader onStartExit={handlePreloaderStartExit} onComplete={handlePreloaderComplete} />
      )}

      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage isHeroReady={isHeroReady} />} />
        <Route path="/about" element={<AboutPage isHeroReady={isHeroReady} />} />
        <Route path="/paintings" element={<PaintingsPage isHeroReady={isHeroReady} />} />
        <Route path="/paintings/:slug" element={<PaintingDetailPage />} />
        {/* Old /gallery links → /paintings */}
        <Route path="/gallery" element={<LegacyGalleryRedirect />} />
        <Route path="/gallery/:slug" element={<LegacyGalleryRedirect />} />
        <Route path="/crafts" element={<CraftsPage isHeroReady={isHeroReady} />} />
        <Route path="/crafts/:slug" element={<CraftDetailPage />} />
        <Route path="/artists" element={<ArtistsPage isHeroReady={isHeroReady} />} />
        <Route path="/artists/:slug" element={<ArtistDetailPage />} />
        <Route path="/stories" element={<StoriesPage isHeroReady={isHeroReady} />} />
        <Route path="/stories/:slug" element={<StoryDetailPage />} />
        <Route path="/events" element={<EventsPage isHeroReady={isHeroReady} />} />
        <Route path="/events/:slug" element={<ContentDetailPage kind="events" />} />
        <Route path="/news" element={<main className="w-full pt-20"><ArtNews /></main>} />
        <Route path="/news/:slug" element={<ContentDetailPage kind="news" />} />
        <Route path="/podcasts" element={<PodcastsPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities" element={<OpportunitiesPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities/submit" element={<SubmitOpportunityPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities/:slug" element={<OpportunityDetailPage />} />
        <Route path="/enquire" element={<EnquirePage isHeroReady={isHeroReady} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<CustomerOrdersPage />} />
        <Route path="/orders/:id" element={<CustomerOrderPage />} />
        <Route path="/submit" element={<Navigate to="/enquire?topic=Collaboration#enquiry-form" replace />} />
      </Routes>

      <Footer />
    </div>
  )
}
