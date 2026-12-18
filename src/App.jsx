import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { Preloader } from './components/common'
import { Navbar } from './shared/navbar'
import { Footer } from './shared/footer'
import CartToast from './shared/CartToast'
import WhatsAppButton from './shared/WhatsAppButton'
import FeedbackButton from './shared/FeedbackButton'
import ComingSoonModal from './shared/ComingSoonModal'
import LaunchGate from './shared/LaunchGate'
import { showsLaunchScreen } from './shared/launch'
import { HomePage } from './pages/home'
import { AboutPage } from './pages/about'
import { EnquirePage } from './pages/enquire'
import { CollaboratePage } from './pages/collaborate'
import { LoginPage, SignupPage } from './pages/auth'
import PhonePromptModal from './components/auth/PhonePromptModal'
import { ArtistsPage, ArtistDetailPage } from './pages/artists'
import { CraftsPage, CraftDetailPage } from './pages/crafts'
import { OpportunitiesPage, OpportunityDetailPage, SubmitOpportunityPage } from './pages/opportunities'
import { PaintingsPage, PaintingDetailPage, SecondhandPaintingsPage } from './pages/paintings'
import { StoriesPage, StoryDetailPage } from './pages/stories'
import { EventsPage, EventDetailPage } from './pages/events'
import { NewsPage, NewsDetailPage } from './pages/news'
import { PodcastsPage } from './pages/podcasts'
import { CartPage, CheckoutPage, OrderDetailPage } from './pages/shop'
import { AccountDashboardPage } from './pages/account'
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

// At the launch moment the page reloads, so the home page starts with its content
// freshly downloaded (main.jsx skips that download while the launch screen shows).
const reloadPage = () => window.location.reload()

// Until the launch (19 Dec 2026, 1:00 PM IST — see src/shared/launch.js) the home page shows only
// the launch screen. Other pages (e.g. /about) open normally when their URL is opened directly.
export default function App() {
  const { pathname } = useLocation()
  if (showsLaunchScreen(pathname)) return <BeforeLaunch />
  return <Website />
}

// The usual preloader (first visit in a browser session) plays first; the launch screen
// comes in as its curtain lifts, just as the website used to.
function BeforeLaunch() {
  const [showPreloader, setShowPreloader] = useState(() => !hasSeenPreloader())
  const [showGate, setShowGate] = useState(() => !showPreloader)
  // After the preloader, hold the launch screen's entry animation until the curtain has lifted
  const [entryDelay] = useState(() => (showPreloader ? 450 : 0))

  const handlePreloaderComplete = () => {
    markPreloaderSeen()
    setShowPreloader(false)
  }

  return (
    <>
      {showPreloader && <Preloader onStartExit={() => setShowGate(true)} onComplete={handlePreloaderComplete} />}
      {showGate && <LaunchGate onLaunch={reloadPage} entryDelay={entryDelay} />}
    </>
  )
}

function Website() {
  const [showPreloader, setShowPreloader] = useState(() => !hasSeenPreloader())
  // If the preloader is skipped, the hero animates in immediately
  const [isHeroReady, setIsHeroReady] = useState(() => !showPreloader)

  // Menu links like "/#events" scroll to their homepage section
  useScrollToHash()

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
        <Route path="/paintings/pre-loved" element={<SecondhandPaintingsPage isHeroReady={isHeroReady} />} />
        <Route path="/paintings/secondhand" element={<Navigate to="/paintings/pre-loved" replace />} />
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
        <Route path="/events/:slug" element={<EventDetailPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:slug" element={<NewsDetailPage />} />
        <Route path="/podcasts" element={<PodcastsPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities" element={<OpportunitiesPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities/submit" element={<SubmitOpportunityPage isHeroReady={isHeroReady} />} />
        <Route path="/opportunities/:slug" element={<OpportunityDetailPage />} />
        <Route path="/enquire" element={<EnquirePage isHeroReady={isHeroReady} />} />
        <Route path="/collaborate" element={<CollaboratePage isHeroReady={isHeroReady} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<Navigate to="/account?tab=orders" replace />} />
        <Route path="/orders/:id" element={<OrderDetailPage />} />
        <Route path="/account" element={<AccountDashboardPage />} />
        <Route path="/dashboard" element={<Navigate to="/account" replace />} />
      </Routes>

      <Footer />
      <WhatsAppButton />
      <FeedbackButton />
      <ComingSoonModal />
      <CartToast />
      <PhonePromptModal />
    </div>
  )
}
