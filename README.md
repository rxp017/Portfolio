# Rajashekar Reddy - Portfolio ("Forward Pass")

Original AI-engineering-native personal portfolio built with Vite, vanilla ES modules, 3D perspective CSS transforms, cursor-reactive halftone activation canvas, GSAP + ScrollTrigger + SplitText + Lenis, lazy-loaded Three.js 3D loss landscape, Luxon, Floating UI, Chart.js, SweetAlert2, and AOS.

## Highlights

- **Forward Pass (01)**: Scroll-driven flight through 7 neural-network layer frames surrounded by a 48-chip (28 mobile) 3D spiraling helix of technical tokens and proof cards with velocity-based speed streaks and barrel roll, landing on a level Output card.
- **Interactive Model Card (02)**: Punched-card spec sheet featuring a scroll-scrubbed token-stream reading head, attention badges, version scramble (`v2026` to `v2028`), stamp thunk, typed metadata, and live Eval Results test-run bars.
- **Checkpoints & Case Files (03)**: Diffusion-style pixel-block denoising stage, object-detection bounding boxes, rolling odometer counter, and full-screen Case File drawer with lazy-loaded Chart.js telemetry and Floating UI tooltips.
- **Training Run (04)**: Pinned 4-epoch build process paired with a lazy-loaded Three.js 4-Gaussian wireframe loss surface, instanced amber descent trail, mobile scroll driver, and animated SVG fallback (`?no3d`, WebGL context loss, or reduced motion).
- **The Tour (05) & Receipts (06)**: Punched-paper hackathon poster with velocity-swinging lanyard plus a sticky tally ledger paired with a filterable thermal receipt printer.
- **Send a Prompt (07) & `<EOS>` Footer (08)**: Six-field interactive prompt form with live token counter (`PROMPT 0/6 · 0 TOK`), `RUNNING...` submit progress fill, ringing handset bounding box, and variable-font proximity wordmark with `RUN AGAIN`.

## Quick Start

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Single-File Configuration (`src/data/profile.js`)

All editable links, form transport settings, project case studies, illustrative benchmark charts, hackathon tour stops, and receipt ledger entries live in [`src/data/profile.js`](src/data/profile.js):

- **Links & Email**: Update `profile.links.github`, `profile.links.linkedin`, and `profile.links.email`.
- **Contact Form (`profile.form`)**:
  - **Formspree**: Set `provider: 'formspree'` and `endpoint: 'https://formspree.io/f/YOUR_ID'`.
  - **Web3Forms**: Set `provider: 'web3forms'` and `accessKey: 'YOUR_ACCESS_KEY'`.
  - **Fallback**: Leave `provider: null` to open a pre-filled `mailto:` draft automatically.
- **Studio Prop Images (`public/img/*.jpg`)**: The 10 B&W halftone prop images are studio object shots. Replace any file in `public/img/` (or update `image` and `detect` coordinates per project in `src/data/profile.js`) with real product screenshots or your own photography.
- **Benchmark Charts**: All 8 project charts are flagged with `illustrative: true` in the UI. Replace the datasets with measured benchmark numbers and set `illustrative: false`.

## Deploy

- **Cloudflare Pages (Recommended)**:
  - **Build command**: `npm run build`
  - **Build output directory**: `dist`
  - **Node version**: Pinned via `.nvmrc` (`22`) for Vite 8 compatibility (`NODE_VERSION=22` can also be set in Pages environment variables).
  - **Headers & caching**: Configured in [`public/_headers`](public/_headers) and copied automatically into `dist/_headers`.
- **Vercel / Netlify**: Build command `npm run build`, output directory `dist`.
- **GitHub Pages**: `vite.config.js` sets `base: './'` so `dist/` deploys cleanly at root or subpath URLs.
