import { AboutHero, OurStory, FounderNote, OurValues, MissionVision, JoinKissa } from '../../components/about'

/**
 * About page — composes every About section in order.
 * `isHeroReady` is set by the preloader (when this is the first page visited)
 * so the hero intro starts exactly as the preloader exits.
 */
export default function AboutPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <AboutHero isReady={isHeroReady} />
      <OurStory />
      <FounderNote />
      <OurValues />
      <MissionVision />
      <JoinKissa />
    </main>
  )
}
