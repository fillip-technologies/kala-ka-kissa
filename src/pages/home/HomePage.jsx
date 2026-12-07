import {
  Hero,
  MarqueeStrips,
  StoryStatement,
  FourKisse,
  Bazaar,
  ArtistSpotlight,
  StreetPodcasts,
  ExhibitionsEvents,
  ArtistOpportunities,
  SubmitWork,
  ArtNews,
} from '../../components/home'

/**
 * Home page — composes every homepage section in order.
 * `isHeroReady` is set by the preloader so the hero intro animation
 * starts exactly when the preloader begins to exit.
 */
export default function HomePage({ isHeroReady }) {
  return (
    <main className="w-full">
      <Hero isReady={isHeroReady} />
      <MarqueeStrips />
      <StoryStatement />
      <FourKisse />
      <Bazaar />
      <ArtistSpotlight />
      <StreetPodcasts />
      <ExhibitionsEvents />
      <ArtistOpportunities />
      <SubmitWork />
      <ArtNews />
    </main>
  )
}
