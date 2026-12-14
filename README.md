# KAGE — The Hidden Gate

A cinematic landing page for a fictional ninety-two minute night walk through a
Kyoto mountain temple, told in five chapters. One fixed three.js canvas sits
behind the whole page: a vermilion torii, a three-tier hall with glowing shoji,
stone lanterns, pines and maples, a dusty-rose blood moon, drifting mist and
falling maple leaves. Scrolling dollies the camera toward the gate, under its
beams, and finally low at the temple steps.

![Hero](docs/screenshots/1440-hero.jpg)

## Inspiration and originality

The layout, mood and interaction ideas were inspired by the
[ThreeUI "Kage" landing page](https://threeui.com/landing-pages/kage-landing-page).
Everything here is an original remake: all code was written from scratch, all
copy was written for this page, and every visual is procedural. No assets,
images, source code or text were copied from the reference. The temple, torii,
moon, lanterns, trees and particles are three.js geometry and canvas textures
generated in code; the garden-card scenes are hand-authored inline SVG.

## Stack

- Vite + React + TypeScript
- three.js (procedural scene, UnrealBloom, quality tiers, WebGL fallback)
- Onest + Noto Serif JP (Google Fonts)
- Phosphor icons (`@phosphor-icons/react`)

No external images or hotlinks anywhere.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

## Highlights

- **Scroll film camera** — keyframed dolly (hero wide, approach, under the
  torii, low at the steps, recede for the colophon) with frame-rate
  independent smoothing and pointer parallax. Native scroll is never hijacked.
- **Pinned hero** — a 200vh scene where the giant KAGE wordmark rises over the
  headline as you scroll.
- **Procedural everything** — roof sheets with lifted eaves, canvas-drawn
  shoji lattice, blood-moon maria, leaf alpha maps, mist sprites, embers.
- **Details** — nav links that roll from English to kanji, a working mobile
  menu, chapter ticks, custom ring cursor (fine pointers only), film grain
  and vignette, count-up stats, mask/fade reveals.
- **Accessibility** — semantic landmarks, skip link, visible focus states,
  aria labels on every control, `prefers-reduced-motion` respected in CSS,
  DOM and the 3D scene, and a CSS-gradient fallback if WebGL is unavailable.

## Screenshots

| | |
| --- | --- |
| ![Hero, mid-scroll](docs/screenshots/1440-hero-mid.jpg) | ![Still Gardens](docs/screenshots/1440-gardens.jpg) |
| ![Sacred Craft](docs/screenshots/1440-craft.jpg) | ![Phone hero](docs/screenshots/390-hero.jpg) |

Design tokens, type scale and the licence log live in [DESIGN.md](DESIGN.md).
