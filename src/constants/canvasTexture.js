// Procedural canvas texture: fibre grain (SVG noise) + fine linen weave.
// Shared by sections that sit on the "canvas" background (StoryStatement, FourKisse).
export const canvasGrain = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
    <filter id='n'>
      <feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/>
      <feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.28  0 0 0 0.55 0'/>
    </filter>
    <rect width='100%' height='100%' filter='url(#n)'/>
  </svg>`
)}")`

export const canvasTextureStyle = {
  backgroundColor: '#F4EFE6',
  backgroundImage: [
    canvasGrain,
    // horizontal threads
    'repeating-linear-gradient(0deg, rgba(120,95,70,0.07) 0px, rgba(120,95,70,0.07) 1px, transparent 1px, transparent 3px)',
    // vertical threads
    'repeating-linear-gradient(90deg, rgba(120,95,70,0.06) 0px, rgba(120,95,70,0.06) 1px, transparent 1px, transparent 3px)',
    // soft light falloff for depth
    'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)',
  ].join(', '),
  backgroundSize: '240px 240px, auto, auto, 100% 100%',
}
