# Kage — ThreeUI landing page (exact upstream files)

The exact Kage landing page from [ThreeUI](https://threeui.com/landing-pages/kage-landing-page),
using the original source files — not a remake.

![Hero](docs/screenshots/1440-hero.jpg)

## Source and credit

- Upstream: [MengTo/threeui](https://github.com/MengTo/threeui) (ThreeUI Community edition)
- Upstream commit: `68802d5428071ada5c20db8094b1649e6bb770ed`
- Files copied verbatim, zero edits:
  - `public/landing-pages/kage.html` → `index.html` (byte-identical, sha256 `c8e06b90397ac246baf0ab6f32f5f6b570acc6fe03c7009f711b579fb72d9f49`)
  - `public/landing-pages/secret-pathways-assets/` → `secret-pathways-assets/` (16 files: fonts, Three.js runtime, foreground cutouts, generated stills)
- Author: Meng To / Design+Code. This repository does not claim authorship of the page, code, or assets.

## Licence

MIT — see [LICENSE](LICENSE) (Copyright (c) 2026 Meng To). Included asset and
font terms are in [ASSET-LICENSES.md](ASSET-LICENSES.md),
[FONT-LICENSES.md](FONT-LICENSES.md) (Onest: SIL OFL 1.1) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) (Three.js: MIT), copied from upstream.

## Run it

Static files, no build step:

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## Live

https://kage-landing-page.pages.dev/ (Cloudflare Pages)

## Screenshots

| | |
| --- | --- |
| ![Hero 1920](docs/screenshots/1920-hero.jpg) | ![Still Gardens](docs/screenshots/1920-gardens.jpg) |
| ![Sacred Craft](docs/screenshots/1440-craft.jpg) | ![Phone hero](docs/screenshots/390-hero.jpg) |
