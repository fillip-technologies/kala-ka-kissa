/**
 * Master Color and Typography Tokens for "Kala Ka Kissa"
 * 
 * - Brand Terracotta: #904528 (from logo.png)
 * - Canvas Background: #FAFAF7
 * - Heading & Editorial Serif: 'Playfair Display'
 * - Body & Interface Sans: 'Plus Jakarta Sans'
 */

export const MASTER_COLORS = {
  // Brand Terracotta (exact from logo.png)
  primary: '#904528',
  primaryHover: '#7b381e',
  primaryLight: '#ab5635',
  primaryMuted: 'rgba(144, 69, 40, 0.12)',

  // Secondary Warm Ochre / Sandalwood
  secondary: '#c97b2b',
  secondaryHover: '#b36b22',

  // Canvas Backgrounds
  canvasLight: '#FAFAF7',
  surface: '#FFFFFF',
  surfaceHover: '#F5F4EF',
  border: '#E8E5DD',
  borderLight: '#D9D4C7',

  // Text Tokens
  textMain: '#221C19',
  textMuted: '#6B615B',
  textDim: '#9E948D',
}

export const MASTER_FONTS = {
  heading: "var(--font-master-heading), 'Playfair Display', Georgia, serif",
  serif: "var(--font-master-serif), 'Playfair Display', Georgia, serif",
  body: "var(--font-master-body), 'Plus Jakarta Sans', sans-serif",
  mono: "var(--font-master-mono), 'Space Mono', monospace",
}
