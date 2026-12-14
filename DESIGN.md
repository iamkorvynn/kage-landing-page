# KAGE design system

Direction: hushed, cinematic, editorial. Black + cream + vermilion + amber
glow. One section idea per screen, left-aligned copy over a living 3D scene,
hairlines instead of boxes wherever possible. No generic centred-card hero,
no gradient slop, no stock imagery: every visual is procedural.

## Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#07090c` | page ground |
| `--bg-2` | `#0b0f12` | raised dark surfaces |
| `--sky` | `#16202a` | slate-teal night sky |
| `--cream` | `#edeae3` | primary text, wordmark |
| `--body` | `#c9cdcb` | body copy on scene |
| `--muted` | `#9aa0a3` | secondary text, captions |
| `--vermilion` | `#e0231c` | torii, accents, active states |
| `--vermilion-deep` | `#7a1410` | torii shadow side |
| `--rose` | `#c65a52` | blood moon body |
| `--rose-rim` | `#e8a08d` | moon rim, kanji accents |
| `--amber` | `#e8a85c` | lantern light |
| `--amber-soft` | `#f2c07a` | focus ring, highlights |
| `--foliage` | `#1c2b22` | pine green |
| `--hairline` | `rgba(237,234,227,.16)` | rules and borders |

## Type

- **Onest** (300–600) for everything Latin. Light weights at display sizes.
- **Noto Serif JP** (300–600) for kanji only: vertical section markers,
  card corners, nav roll-overs.
- H1 `clamp(44px, 5.7vw, 82px)`, weight 320, leading 1.04, sentence case.
- H2 `clamp(38px, 4.3vw, 60px)`, weight 320, leading 1.08.
- Afterlight display `clamp(56px, 7.6vw, 116px)`.
- Hero wordmark `27.5vw`, weight 560, cropped by the viewport bottom.
- Eyebrows 11.5px uppercase, `0.35em` tracking, vermilion dot.
- Nav 13px uppercase, `0.17em` tracking.
- Body 17px / 1.65, max measure ~560px.
- Stat numerals `clamp(44px, 4.6vw, 66px)` weight 300, tabular figures.
- Pill buttons 12px uppercase, `0.2em` tracking, 999px radius.

## Layout and motion

- Content edges: `--pad-x: clamp(20px, 5vw, 72px)` everywhere.
- Hero is a 200vh pinned scene; `--hero` (0–1) drives the wordmark rise and
  headline fade. The 3D camera reads whole-page progress and interpolates
  keyframed positions with smoothstep easing and lerp smoothing.
- Reveals: IntersectionObserver, 28px rise + fade, 0.95s
  `cubic-bezier(0.22, 1, 0.36, 1)`, staggered where grouped.
- Hover: garden media scales 1.045 and brightens, arrow chip appears;
  chapter cards take a vermilion gradient wash and the number turns red;
  pills lift 2px and press to 0.98; nav rolls English up to kanji.
- Custom cursor: 38px ring + dot, expands to 60px over interactive
  elements, fine pointers only, native cursor hidden only in that case.
- `prefers-reduced-motion`: reveals and entrances rest visible, grain and
  cursor off, camera jumps instead of gliding, particles and flicker stop.

## 3D scene notes

- One fixed full-viewport canvas behind all content (`src/scene.ts`),
  code-split so first paint is type, not WebGL.
- Procedural geometry only: parametric roof sheets with lifted eaves,
  lathe-free stacked lanterns, icosahedron foliage, instanced grass and
  falling leaves, canvas textures for shoji, moon, glow, mist, ground,
  stone and leaf silhouettes.
- Lighting: hemisphere + cool moonlight with soft shadows, warm lantern
  point lights with flicker, red rim from behind the hall, ACES tone
  mapping, UnrealBloom (threshold 0.82) on capable devices.
- Quality tiers: DPR capped at 1.75 (1.3 on small/low-core devices, bloom
  and shadows off there), rendering pauses when the tab is hidden, and a
  CSS gradient scene replaces the canvas if WebGL fails.

## Licence log

| Asset | Source | Licence |
| --- | --- | --- |
| three.js | npm `three` | MIT |
| React, React DOM | npm | MIT |
| Vite, TypeScript | npm (dev) | MIT / Apache-2.0 |
| Phosphor icons | npm `@phosphor-icons/react` | MIT |
| Onest | Google Fonts | SIL Open Font License 1.1 |
| Noto Serif JP | Google Fonts | SIL Open Font License 1.1 |
| All imagery (3D scene, SVG garden cards, logo) | authored in this repo | original work, no third-party assets |

Layout and mood inspired by ThreeUI's Kage landing page; no code, copy or
assets were copied from it.
