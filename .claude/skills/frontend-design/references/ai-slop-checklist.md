# AI-slop checklist

Researched December 2026. These are designers' and vendors' opinions, not standards. Use it as a
subtraction pass after building, not as a style to design towards: banning one default tends to
produce the next one.

## Colour
- Indigo/violet accents and purple-to-blue gradients, glowing blobs
- Cream background with terracotta and an "editorial" serif on a functional tool
- Dark mode, neon and grids by default
- A coloured left stripe on cards that carries no meaning
- Status colours used as decoration; an accent colour used for more than one job

## Type
- Inter (or another default sans) at one weight everywhere
- One italic or coloured word in a heading
- All-caps, letter-spaced labels; monospace for ordinary data

## Layout and components
- A row of equal stat tiles at the top of a dashboard
- Everything in a card, cards inside cards, same radius, border and shadow on all of them
- Three identical feature cards, bento grids, everything centred
- Pills, chips, dot separators and eyebrow labels with no job
- Arrows on buttons and links; emoji or sparkle icons; icons that repeat or say nothing

## Status and data
- A green "live" dot that never changes
- Badges on things that are always normal
- Invented numbers

## Copy
- Implementation notes shown to users ("Auto refresh 30 sec", "keep the JSON structure")
- A description under a heading that explains itself
- Elevate / unleash / seamless; "It's not X, it's Y"; em dashes everywhere
- Vague buttons: Submit, OK

## Motion
- Fade-up on scroll, hover lift on every card, bouncing or glowing buttons

## Do instead
- Lead with what the person must decide or do next
- Group with space and headings first. If removing the border, shadow and background does not hurt
  understanding, remove the card
- Give each colour one meaning, and reserve badges for exceptions
- Every animation or ornament needs a reason: a state change or a guided action
- If cutting 30% of the copy improves the screen, cut it

Sources: supercharge.design "60 signs of AI slop in UI design"; yage.ai "LLM UI smells: two-step
audit"; referodesign/refero_skill anti-ai-slop.md; saasui.design "SaaS UI looks AI generated".
