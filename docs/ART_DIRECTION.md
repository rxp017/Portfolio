# Art Direction & Engineering Spec — Rajashekar Reddy Portfolio (v3: Forward Pass)

## 1. Core Concept: The Forward Pass
An original, AI-engineering-native spatial portfolio built for **Rajashekar Reddy Danda** (`RAJASHEKAR REDDY`, AI/ML Systems Engineer & Creative Developer, B.Tech CSE AI & ML at HITAM Hyderabad, Class of 2028).

Rather than generic templates or borrowed studio signatures, every visual metaphor and motion mechanic comes directly from how local-first ML systems actually run:
- **Tokenizer BPE Loader**: Types `> load rajashekar-reddy`, splits into BPE boxes (`RA|JAS|HEK|AR|RED|DY`) with Doto token IDs and a 40-cell amber context bar tied to `document.fonts.ready` + hero prop preload.
- **Context-Window Navigation**: Always-visible top rail replacing `%` with `CTX 000/128` and a live 64-cell (32 mobile) token strip with clickable chapter boundary markers and blinking active head cell.
- **01 · Forward Pass (3D Neural Tunnel + Spiraling Helix)**: Scrolling flies the camera through 7 hollow neural-network layer frames (`TOKENIZER`, `EMBEDDING`, `ATTENTION ×12`, `MLP`, `RESIDUAL`, `LAYERNORM`, `LOGITS`) while a 3D helix of 36 alternating stack tokens and real-count proof cards (22 on mobile) continuously spirals around the viewer with scroll rotation, idle drift, and Lenis velocity inertia. Arrives at a level `OUTPUT · 14 TOKENS · 0.41 S` plane with word-by-word scrubbed reveal and an object-detection bounding box over the desktop GPU prop.
- **02 · Model Card**: Punched-card paper spec sheet (`::before`/`::after` radial punch perforations) featuring a scroll-scrubbed token-stream reading head, per-row `ATTN` chips, version scramble (`v2026 → v2027 → v2028`), stamp thunk, meta strip typing, subtle 3D pointer tilt, and a live scrubbed Eval Results test-run table (`0/4 → 4/4 CHECKS · 4 PASSED IN 0.41S`).
- **03 · Checkpoints**: Pinned 3-column stage with diffusion-style pixel-block denoising (`[48, 32, 20, 12, 6, 3, 1]` on the shared GSAP ticker), computer-vision bounding-box lock-on (`lockDetection`), rolling odometer counter, full amber `clip-path` sweeps on Experimental Branches, and a full-screen Case File drawer with lazy-loaded Chart.js benchmarks and Floating UI tooltips.
- **04 · Training Run**: Pinned 4-epoch engineering process paired with a lazy-loaded Three.js 3D 4-Gaussian loss landscape, instanced 201-sphere amber gradient-descent bead trail, smooth progress easing, continuous `±0.002` validation loss jitter, live SVG sparkline, `CONVERGED` slam + panel shake, mobile scroll progress driver (`<= 820px`), and an animated SVG fallback (`?no3d`, context loss, or reduced motion).
- **05 · The Tour**: Punched-paper hackathon gig poster with `ATTENDED` stamp thunks, ink-invert row clip-path sweeps, letterpress title jitter, and a velocity-swinging lanyard prop with detection bbox.
- **06 · Receipts**: 2-column layout with a sticky left tally column (giant Doto `17` + proportional trackless amber bars) and a thermal receipt printer with blinking status LED, stepped line-by-line print-in, smooth category filtering, and a pure CSS `conic-gradient` zigzag bottom edge.
- **07 · Send a Prompt**: 6-field contact prompt with live `PROMPT 0/6 · N TOK` odometer + token estimate, focus underline/shift, spring-punched radio cards with checkmarks, 700ms `RUNNING... N TOK` submit fill, ringing handset bbox (`handset · 0.97` → `ringing · 0.99`), and rotating SVG-mask neuron glyph.
- **08 · `<EOS>` Footer**: Variable-font proximity `RAJASHEKAR REDDY` wordmark (sinusoidal wave on touch) + `RUN AGAIN ↺` smooth return-to-top replay.

---

## 2. Locked Palette & Shape System
| Token | Value | Role |
|---|---|---|
| `--ink` | `#0E0E0C` | Primary dark canvas & ink text on paper |
| `--ink-2` | `#1A1A17` | Secondary dark card / recessed surface |
| `--paper` | `#EDEBE4` | Warm tactile paper sections & primary text on ink |
| `--paper-2` | `#E4E1D8` | Secondary paper surface (chart cards) |
| `--amber` | `#FFB21A` | Single accent (Turmeric Amber) — LEDs, highlights, active states, `::selection` |
| `--dot` | `#262622` | Unlit context cells & halftone activation grid base |
| `--muted-on-ink` / `--muted-on-paper` | `color-mix` 66% / 64% | WCAG AA legible secondary copy |

**Hard bans**: Zero blue/purple/cyan gradients, zero `backdrop-filter` glass blur, zero serif fonts, zero border-radius (strictly `0` except true circles like status LEDs), zero em/en dashes (`—`/`–`) in visible copy, zero personal photography (10 studio halftone object props in `public/img/`).

---

## 3. Typography (Self-Hosted Variable Fonts)
- **Display**: `Archivo Variable` (`standard.css` + `standard-italic.css`, full `wdth` 62–125% + `wght` axes) — drives kinetic stretch reveals and cursor-proximity variable typography.
- **Body**: `Geist Variable` — clean editorial legibility.
- **Technical Mono**: `Geist Mono Variable` — metadata, coordinates, prompts, labels.
- **LED Telemetry**: `Doto Variable` (`font-variant-numeric: tabular-nums`) — `CTX 000/128`, `LAYER 01/07`, `VAL LOSS`, `ATTN 0.97`, token IDs.

---

## 4. Motion Architecture & Performance Rules
- **Single animation loop**: `src/core/loop.js` drives Lenis (`autoRaf: false`) and every registered `addFrameListener` inside one `gsap.ticker` callback. Zero stray `requestAnimationFrame` or `window.addEventListener('scroll')` calls anywhere in `src/`.
- **Offscreen sleeping**: Dither canvases, Forward Pass 3D tunnel/helix, proximity variable typography, Three.js loss landscape, and scroll-velocity skew all gate work via `IntersectionObserver` / `ScrollTrigger.onToggle`.
- **Fine-pointer & reduced-motion gating**: All hover/magnetic/tilt/cursor-badge behaviors require `(hover: hover) and (pointer: fine)`; `prefers-reduced-motion: reduce` disables the preloader, tunnel motion, scrambles, and animations cleanly in favor of static readable layouts.
- **Code splitting**: Three.js (`~534 kB`), Chart.js (`~201 kB`), and SweetAlert2 (`~78 kB`) load strictly on demand via dynamic `import()`.
