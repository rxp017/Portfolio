import { layers, profile, projects, lab, tour, receipts } from '../data/profile.js';
import { gsap, ScrollTrigger, addFrameListener, getScrollVelocity, scrollTo } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { createDither } from '../fx/dither.js';
import { scramble } from '../fx/scramble.js';
import { createProximityType, lockDetection } from '../fx/interactions.js';

let helixBoostFn = null;

export function boostHelix() {
  helixBoostFn?.();
}

function buildHelixItems(count) {
  const tokens = [
    'LOCAL-FIRST',
    'RTX 3070 · 8GB',
    'ZERO CLOUD',
    'SILERO VAD',
    'FASTER-WHISPER',
    'PIPER TTS',
    'LEAN 4 KERNEL',
    'MCTS SEARCH',
    'RAG VERIFY',
    'TERMUX · GO',
    'FASTAPI LAN',
    'HYDERABAD',
    'HITAM 2028',
    'QUANTIZED GGUF',
    'LLAMA-SERVER',
    'DETERMINISTIC FSM',
    'BYOK ROUTER',
    'TREESHAP'
  ];

  const proofs = [
    `${projects.length} CHECKPOINTS`,
    `${tour.length} HACKATHONS`,
    `${receipts.length} RECEIPTS`,
    `${lab.length} LAB REPOS`,
    '2 INTERNSHIPS + LOR',
    'EN · HI · TE VOICE',
    '0 HALLUCINATIONS',
    '4 EPOCHS TO SHIP',
    'GOLDMAN SACHS APAC',
    'ANTHROPIC PARTNER',
    'NASA SPACE APPS',
    'ISRO TEAM LEAD',
    'AMD ACT II AGENT',
    'H2O.AI 90% SCORE',
    'ELEVANCESKILLS LOR',
    'CODEALPHA LOR',
    'GCSP PROPOSAL',
    '$0 API BILL SPEC'
  ];

  const items = [];
  for (let i = 0; i < count; i++) {
    const isProof = i % 2 === 1;
    const text = isProof
      ? proofs[Math.floor(i / 2) % proofs.length]
      : tokens[Math.floor(i / 2) % tokens.length];
    const conf = (0.91 + ((i * 7) % 9) * 0.01).toFixed(2);
    items.push({
      text,
      kind: isProof ? 'proof' : 'token',
      cursor: isProof ? 'PROOF' : `TOKEN .${conf.slice(2)}`
    });
  }
  return items;
}

function buildLayerFrameDOM(layer, idx) {
  const frame = document.createElement('div');
  frame.className = `fp-frame fp-frame--${layer.kind}`;
  frame.dataset.layerIdx = String(idx);

  let visualHTML = '';

  if (layer.kind === 'tokenizer') {
    const chips = (layer.chips || [])
      .map((c, j) => `<span class="fp-tok-chip">${c}<em>${1040 + j * 317}</em></span>`)
      .join('');
    visualHTML = `<div class="fp-vis fp-vis--top">${chips}</div>`;
  } else if (layer.kind === 'embedding') {
    const nums = [];
    for (let k = 0; k < 18; k++) {
      const v = (((k * 37 + 11) % 90) / 100 - 0.45).toFixed(2);
      nums.push(`<span class="led fp-emb-cell">${v}</span>`);
    }
    visualHTML = `
      <div class="fp-vis fp-vis--left fp-emb-grid">${nums.slice(0, 9).join('')}</div>
      <div class="fp-vis fp-vis--right fp-emb-grid">${nums.slice(9).join('')}</div>
    `;
  } else if (layer.kind === 'attention') {
    const arcs = [];
    for (let k = 0; k < 8; k++) {
      const x1 = 40 + k * 42;
      const x2 = 560 - k * 34;
      const cy = 12 + (k % 4) * 18;
      arcs.push(`<path class="fp-attn-arc" d="M ${x1} 76 Q ${(x1 + x2) / 2} ${cy} ${x2} 76" />`);
    }
    visualHTML = `
      <svg class="fp-vis fp-vis--top fp-attn-svg" viewBox="0 0 600 84" preserveAspectRatio="none" aria-hidden="true">
        ${arcs.join('')}
      </svg>
    `;
  } else if (layer.kind === 'mlp') {
    const lines = [];
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 5; b++) {
        const y1 = 60 + a * 120;
        const y2 = 24 + b * 48;
        lines.push(`<line class="fp-mlp-line" x1="8" y1="${y1}" x2="92" y2="${y2}" />`);
      }
    }
    visualHTML = `
      <svg class="fp-vis fp-vis--left fp-mlp-svg" viewBox="0 0 100 240" aria-hidden="true">${lines.join('')}</svg>
      <svg class="fp-vis fp-vis--right fp-mlp-svg" viewBox="0 0 100 240" aria-hidden="true">${lines.join('')}</svg>
    `;
  } else if (layer.kind === 'residual') {
    visualHTML = `
      <div class="fp-vis fp-vis--top fp-res-bar">
        <span class="mono">INPUT X</span>
        <span class="fp-res-wire"></span>
        <span class="led">X + F(X)</span>
        <span class="fp-res-wire"></span>
        <span class="mono">GROUNDED</span>
      </div>
    `;
  } else if (layer.kind === 'layernorm') {
    const heights = [24, 88, 36, 94, 48, 76, 30, 90, 42, 82, 28, 70];
    const barsL = heights.slice(0, 6).map((h) => `<span class="fp-ln-bar" data-init="${h}" style="--h:${h}%"></span>`).join('');
    const barsR = heights.slice(6).map((h) => `<span class="fp-ln-bar" data-init="${h}" style="--h:${h}%"></span>`).join('');
    visualHTML = `
      <div class="fp-vis fp-vis--left fp-ln-col">${barsL}</div>
      <div class="fp-vis fp-vis--right fp-ln-col">${barsR}</div>
    `;
  } else if (layer.kind === 'logits') {
    const bars = (layer.bars || [])
      .map(
        (b) => `
        <div class="fp-logit-row">
          <span class="mono">${b.label}</span>
          <span class="fp-logit-track"><span class="fp-logit-fill" style="width:${Math.round(b.p * 100)}%"></span></span>
          <span class="led">${b.p.toFixed(2)}</span>
        </div>`
      )
      .join('');
    visualHTML = `<div class="fp-vis fp-vis--bottom fp-logits">${bars}</div>`;
  }

  frame.innerHTML = `
    <span class="fp-frame__corner fp-frame__corner--tl mono">LAYER ${layer.code}/07</span>
    <span class="fp-frame__corner fp-frame__corner--tr led">${layer.name}</span>
    <span class="fp-frame__corner fp-frame__corner--bl mono">${layer.meta}</span>
    <span class="fp-frame__corner fp-frame__corner--br led">${layer.stat}</span>
    ${visualHTML}
  `;

  return frame;
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function initTunnel() {
  const section = document.getElementById('home');
  const stage = document.getElementById('fp-stage');
  const ditherCanvas = document.getElementById('fp-dither');
  const rig = document.getElementById('fp-rig');
  const cam = document.getElementById('fp-cam');
  const framesHost = document.getElementById('fp-frames');
  const streaksHost = document.getElementById('fp-streaks');
  const helixHost = document.getElementById('fp-helix');
  const outputEl = document.getElementById('fp-output');
  const outputWordsEl = document.getElementById('fp-output-words');
  const outputGpuPlate = document.getElementById('fp-gpu-plate');
  const titleCard = document.getElementById('fp-title-card');
  const heroH1 = document.getElementById('hero-h1');
  const heroPrompt = document.getElementById('fp-prompt');
  const heroSub = document.getElementById('fp-sub');
  const heroCue = document.getElementById('fp-cue');
  const hud = document.getElementById('fp-hud');
  const hudNum = document.getElementById('fp-hud-num');
  const hudLayer = document.getElementById('fp-hud-layer');
  const hudBar = document.getElementById('fp-hud-bar');
  const hudTps = document.getElementById('fp-hud-tps');
  const hudTokens = document.getElementById('fp-hud-tokens');

  if (!section || !stage) {
    return { playIntro() {}, isInHero: () => false, restoreHudLayer() {} };
  }

  const reduced = prefersReducedMotion();
  const dither = createDither(ditherCanvas, { host: stage, spacing: 12, dot: '#262622', hot: '#FFB21A' });

  // Build Output words for scrubbed token reveal (first-person)
  const OUTPUT_SENTENCE = 'I BUILD AI THAT RUNS ON YOUR OWN HARDWARE AND SHOWS ITS WORK.';
  const outputTokens = OUTPUT_SENTENCE.split(' ');
  const outputWordSpans = [];
  if (outputWordsEl) {
    outputWordsEl.innerHTML = '';
    outputTokens.forEach((word) => {
      const span = document.createElement('span');
      span.className = 'fp-out-tok';
      span.textContent = word;
      outputWordsEl.appendChild(span);
      outputWordsEl.appendChild(document.createTextNode(' '));
      outputWordSpans.push(span);
    });
    const caret = document.createElement('span');
    caret.className = 'fp-out-caret';
    caret.setAttribute('aria-hidden', 'true');
    outputWordsEl.appendChild(caret);
  }

  // Wire Output CTAs
  outputEl?.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.dataset.jump;
      const el = document.getElementById(targetId);
      if (!el) return;
      scrollTo(el, { duration: 1.0, offset: targetId === 'work' ? 0 : -76 });
    });
  });

  // Setup variable-font proximity H1
  const isNarrow = () => window.innerWidth <= 767;
  const h1Lines = isNarrow() ? ['RAJASHEKAR', 'REDDY'] : ['RAJASHEKAR REDDY'];
  const proxH1 = createProximityType(heroH1, {
    lines: h1Lines,
    breakLines: isNarrow(),
    host: stage,
    radius: 220,
    baseStretch: 64,
    hotStretch: 100,
    baseWeight: 900,
    hotWeight: 520
  });

  // Precompute deterministic suction trajectories for each H1 character
  const h1CharData = (proxH1?.chars || []).map((c, idx) => {
    const seed = Math.sin(idx * 12.9898 + 1.23) * 43758.5453;
    const rand = seed - Math.floor(seed);
    const rot = (rand - 0.5) * 60;
    const spreadY = ((idx % 5) - 2) * 28;
    const spreadX = ((idx % 7) - 3) * 32;
    return { el: c.el, rot, spreadX, spreadY };
  });

  // Reduced motion fallback: static stacked layout (no streaks)
  if (reduced) {
    section.classList.add('fp--reduced');
    if (helixHost) {
      helixHost.innerHTML = '';
      buildHelixItems(14).forEach((item) => {
        const chip = document.createElement('span');
        chip.className = `fp-chip fp-chip--${item.kind}`;
        chip.textContent = item.text;
        helixHost.appendChild(chip);
      });
    }
    outputWordSpans.forEach((s) => s.classList.add('is-shown'));
    if (outputGpuPlate) lockDetection(outputGpuPlate, profile.detect.gpu, { instant: true });
    return {
      playIntro() {},
      isInHero: () => window.scrollY < window.innerHeight,
      restoreHudLayer() {}
    };
  }

  // Build 7 Neural Layer Frames
  const frameEntries = [];
  if (framesHost) {
    framesHost.innerHTML = '';
    layers.forEach((layer, idx) => {
      const el = buildLayerFrameDOM(layer, idx);
      framesHost.appendChild(el);
      const attnArcs = Array.from(el.querySelectorAll('.fp-attn-arc'));
      const mlpLines = Array.from(el.querySelectorAll('.fp-mlp-line'));
      const lnBars = Array.from(el.querySelectorAll('.fp-ln-bar'));
      attnArcs.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 620;
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        p.dataset.len = String(len);
      });
      mlpLines.forEach((l) => {
        const len = 180;
        l.style.strokeDasharray = `${len}`;
        l.style.strokeDashoffset = `${len}`;
        l.dataset.len = String(len);
      });
      frameEntries.push({ el, idx, layer, attnArcs, mlpLines, lnBars });
    });
  }

  // Build 3D Helix Chips (48 desktop / 28 mobile) + Speed Streaks (56 desktop / 24 mobile)
  let chipCount = isNarrow() ? 28 : 48;
  let chipEntries = [];
  let streakEntries = [];

  function buildHelixDOM() {
    if (!helixHost) return;
    chipCount = isNarrow() ? 28 : 48;
    const specs = buildHelixItems(chipCount);
    helixHost.innerHTML = '';
    chipEntries = specs.map((spec, i) => {
      const el = document.createElement('div');
      el.className = `fp-chip fp-chip--${spec.kind}`;
      el.dataset.cursor = spec.cursor;
      el.innerHTML = `<span class="fp-chip__dot" aria-hidden="true"></span><span>${spec.text}</span>`;
      const entry = {
        el,
        i,
        baseAngle: i * 0.52,
        r: 0.82 + 0.36 * (((i * 37) % 10) / 10),
        hovered: false,
        zBoost: 0
      };
      el.addEventListener('pointerenter', () => {
        entry.hovered = true;
      });
      el.addEventListener('pointerleave', () => {
        entry.hovered = false;
      });
      helixHost.appendChild(el);
      return entry;
    });
  }

  function buildStreaksDOM() {
    if (!streaksHost) return;
    const count = isNarrow() ? 24 : 56;
    streaksHost.innerHTML = '';
    streakEntries = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'fp-streak';
      streaksHost.appendChild(el);
      streakEntries.push({
        el,
        i,
        a: i * 2.39996
      });
    }
  }

  buildHelixDOM();
  buildStreaksDOM();

  // Build Bottom HUD Progress Bar (64 desktop / 32 mobile)
  let hudCells = [];
  let lastHudFilled = -1;
  function buildHudBar() {
    if (!hudBar) return;
    const n = isNarrow() ? 32 : 64;
    hudBar.style.setProperty('--hud-cells', String(n));
    hudBar.innerHTML = '';
    hudCells = [];
    for (let i = 0; i < n; i++) {
      const cell = document.createElement('span');
      cell.className = 'fp-hud__cell';
      hudBar.appendChild(cell);
      hudCells.push(cell);
    }
    lastHudFilled = -1;
  }
  buildHudBar();

  // Cached geometry updated on resize (zero layout reads inside frame loop!)
  let geom = { D: 720, R: 460, vw: window.innerWidth, vh: window.innerHeight, narrow: isNarrow() };
  function updateGeom() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const narrow = vw <= 767;
    const D = narrow ? 520 : 720;
    const R = narrow ? vw * 0.46 : Math.max(vw * 0.4, vh * 0.52);
    geom = { D, R, vw, vh, narrow };

    // Position static frame depths & Output Plane depth
    frameEntries.forEach((f) => {
      f.z = -(f.idx + 1) * D;
      f.rot = f.idx * 4;
      f.el.style.transform = `translate3d(-50%, -50%, ${f.z}px) rotateZ(${f.rot}deg)`;
    });

    if (outputEl) {
      outputEl.dataset.z = String(-(7 * D + 900));
    }
  }
  updateGeom();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const targetChips = isNarrow() ? 28 : 48;
      if (targetChips !== chipCount) {
        buildHelixDOM();
        buildStreaksDOM();
        buildHudBar();
      }
      updateGeom();
    }, 180);
  });

  // Pointer tilt on .fp__rig (fine pointers only)
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && rig) {
    const rxTo = gsap.quickTo(rig, 'rotateX', { duration: 0.45, ease: 'power3.out' });
    const ryTo = gsap.quickTo(rig, 'rotateY', { duration: 0.45, ease: 'power3.out' });
    stage.addEventListener(
      'pointermove',
      (e) => {
        const nx = (e.clientX / Math.max(1, geom.vw) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, geom.vh) - 0.5) * 2;
        rxTo(-ny * 4);
        ryTo(nx * 4);
      },
      { passive: true }
    );
    stage.addEventListener('pointerleave', () => {
      rxTo(0);
      ryTo(0);
    });
  }

  // Runtime state for tunnel, helix, streaks & perspective pump
  let progress = 0;
  let isActive = true;
  let activeLayerIdx = 0;
  let idleSpin = 0;
  let spin = 0;
  let spinVel = 0;
  let inertiaOffset = 0;
  let persp = geom.narrow ? 600 : 800;
  let lastPersp = persp;
  let outputDetected = false;
  let lastShownWords = -1;
  let lastTpsStamp = 0;
  let lastHudTokenCount = -1;
  let introPlayed = false;

  helixBoostFn = () => {
    spinVel += 3.0;
    dither?.burst(0.5, 0.5);
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    refreshPriority: 3,
    onUpdate: (self) => {
      progress = self.progress;
    },
    onToggle: (self) => {
      isActive = self.isActive;
    }
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isActive = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px' }
    );
    io.observe(section);
  }

  function setLayerHUD(idx) {
    if (idx === activeLayerIdx) return;
    activeLayerIdx = idx;
    const layer = layers[idx] || layers[0];
    if (hudNum) hudNum.textContent = `LAYER ${layer.code}/07`;
    if (hudLayer) scramble(hudLayer, layer.name, { duration: 300, force: true });
    dither?.burst(0.5, 0.5);
  }

  function updateTitleSuction(p) {
    if (!titleCard) return;
    const suct = Math.max(0, Math.min(1, p / 0.12));

    proxH1?.setEnabled(suct < 0.04);

    if (suct <= 0.001) {
      titleCard.style.opacity = '1';
      titleCard.style.pointerEvents = 'auto';
      for (let i = 0; i < h1CharData.length; i++) {
        const ch = h1CharData[i];
        ch.el.style.transform = '';
        ch.el.style.opacity = '';
      }
      if (heroPrompt) heroPrompt.style.opacity = '1';
      if (heroSub) heroSub.style.opacity = '1';
      if (heroCue) heroCue.style.opacity = '1';
      return;
    }

    const eased = suct * suct;
    const txBase = geom.vw * 0.24;
    const tyBase = -geom.vh * 0.28;

    for (let i = 0; i < h1CharData.length; i++) {
      const ch = h1CharData[i];
      const dx = (txBase + ch.spreadX) * eased;
      const dy = (tyBase + ch.spreadY) * eased;
      const rot = ch.rot * eased;
      const sc = 1 - 0.7 * eased;
      const op = Math.max(0, 1 - suct * 1.15);
      ch.el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      ch.el.style.opacity = op.toFixed(3);
    }

    const metaOp = Math.max(0, 1 - suct * 2.2).toFixed(3);
    if (heroPrompt) heroPrompt.style.opacity = metaOp;
    if (heroSub) heroSub.style.opacity = metaOp;
    if (heroCue) heroCue.style.opacity = metaOp;
    titleCard.style.pointerEvents = suct > 0.5 ? 'none' : 'auto';
  }

  function computeChipOpacity(relZ, D) {
    if (relZ <= -2.8 * D || relZ >= 520) return 0;
    if (relZ <= 0) {
      if (relZ < -0.45 * D) {
        return Math.max(0, Math.min(1, (relZ + 2.8 * D) / (2.35 * D)));
      }
      return 1;
    }
    // Whoosh past the camera cleanly
    return Math.max(0, 1 - relZ / 520);
  }

  // Main shared-ticker loop (runs only while hero is visible)
  addFrameListener((time, deltaTime) => {
    if (!isActive) return;
    const dt = Math.min(0.05, (deltaTime || 16.67) / 1000);
    const { D, R, narrow } = geom;
    const vel = getScrollVelocity();
    const absVel = Math.abs(vel);

    // 0. Dynamic perspective pump (widens FOV feel while falling fast)
    const targetPersp = narrow
      ? 600 - Math.min(160, absVel * 5)
      : 800 - Math.min(240, absVel * 6);
    persp += (targetPersp - persp) * 0.1;
    if (Math.abs(persp - lastPersp) > 1) {
      lastPersp = persp;
      stage.style.perspective = `${persp.toFixed(1)}px`;
    }

    // 1. Camera fly-through Z + 120-deg immersive barrel roll
    const camT = easeInOutQuad(Math.max(0, Math.min(1, (progress - 0.05) / 0.88)));
    const camZ = camT * (7 * D + 750);
    const camRoll = progress * 120;

    if (cam) {
      cam.style.transform = `translate3d(0, 0, ${camZ.toFixed(1)}px) rotateZ(${camRoll.toFixed(2)}deg)`;
    }

    // 2. Title card suction on scroll 0 -> 0.12
    if (introPlayed) {
      updateTitleSuction(progress);
    }

    // 3. 7 Layer Frames proximity fade + crossing trigger + scrubbed SVG visuals
    let crossedIdx = 0;
    for (let i = 0; i < frameEntries.length; i++) {
      const f = frameEntries[i];
      const d = f.z + camZ;
      if (d > -0.35 * D) crossedIdx = i;

      let op = 0;
      if (d > -3.4 * D && d < 220) {
        if (d < -0.5 * D) {
          op = Math.max(0, Math.min(1, (d + 3.4 * D) / (2.9 * D)));
        } else {
          op = Math.max(0, Math.min(1, 1 - (d + 0.5 * D) / (0.5 * D + 220)));
        }
      }
      f.el.style.opacity = op.toFixed(3);
      f.el.style.visibility = op > 0.01 ? 'visible' : 'hidden';

      const localP = Math.max(0, Math.min(1, (d + 1.8 * D) / (1.7 * D)));
      if (f.attnArcs.length && op > 0.02) {
        for (let k = 0; k < f.attnArcs.length; k++) {
          const p = f.attnArcs[k];
          const len = Number(p.dataset.len || 620);
          p.style.strokeDashoffset = (len * (1 - localP)).toFixed(1);
        }
      }
      if (f.mlpLines.length && op > 0.02) {
        for (let k = 0; k < f.mlpLines.length; k++) {
          const l = f.mlpLines[k];
          const len = Number(l.dataset.len || 180);
          l.style.strokeDashoffset = (len * (1 - localP)).toFixed(1);
        }
      }
      if (f.lnBars.length && op > 0.02) {
        for (let k = 0; k < f.lnBars.length; k++) {
          const b = f.lnBars[k];
          const initH = Number(b.dataset.init || 50);
          const curH = initH + (54 - initH) * localP;
          b.style.height = `${curH.toFixed(1)}%`;
        }
      }
    }
    setLayerHUD(crossedIdx);

    // 4. 3D Falling Spiral Helix (6pi spin + idle roll + Lenis velocity inertia + per-chip radius depth)
    idleSpin += dt * 0.08;
    spinVel += vel * 0.0006;
    spinVel = Math.max(-4.5, Math.min(4.5, spinVel));
    spinVel *= 0.92;
    inertiaOffset += spinVel * dt * 60 * 0.016;

    const targetSpin = progress * Math.PI * 6 + idleSpin + inertiaOffset;
    spin += (targetSpin - spin) * 0.12;

    const endFade = progress > 0.84 ? Math.max(0, 1 - (progress - 0.84) / 0.12) : 1;
    const totalHelixDepth = 7 * D;
    const zStep = totalHelixDepth / Math.max(1, chipEntries.length);

    for (let i = 0; i < chipEntries.length; i++) {
      const c = chipEntries[i];
      const ang = c.baseAngle + spin;
      const rad = R * c.r;
      const x = rad * Math.cos(ang);
      const y = rad * Math.sin(ang) * 0.82;
      const baseZ = -260 - i * zStep;

      const targetBoost = c.hovered ? 40 : 0;
      c.zBoost += (targetBoost - c.zBoost) * 0.18;

      const z = baseZ + c.zBoost;
      const relZ = z + camZ;
      const op = computeChipOpacity(relZ, D) * endFade;

      c.el.style.opacity = op.toFixed(3);
      if (op > 0.01) {
        c.el.style.visibility = 'visible';
        c.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateZ(${(-camRoll).toFixed(2)}deg)`;
      } else {
        c.el.style.visibility = 'hidden';
      }
    }

    // 4b. Speed Streaks surrounding tunnel perimeter (stretch along Z with scroll velocity)
    if (streakEntries.length) {
      const rs = R * 1.35;
      const streakStep = (7 * D + 600) / streakEntries.length;
      const stretchK = 1 + Math.min(4, absVel * 0.08);
      const spinHalf = spin * 0.5;

      for (let i = 0; i < streakEntries.length; i++) {
        const s = streakEntries[i];
        const z = -200 - i * streakStep;
        const relZ = z + camZ;
        const op = computeChipOpacity(relZ, D) * 0.45 * endFade;
        s.el.style.opacity = op.toFixed(3);
        if (op > 0.01) {
          const ang = s.a + spinHalf;
          const x = rs * Math.cos(ang);
          const y = rs * Math.sin(ang) * 0.82;
          s.el.style.visibility = 'visible';
          s.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(90deg) scaleY(${stretchK.toFixed(2)})`;
        } else {
          s.el.style.visibility = 'hidden';
        }
      }
    }

    // 5. Output Plane at end of tunnel (counter-rotated -camRoll so it lands dead level)
    if (outputEl) {
      const outZ = -(7 * D + 900);
      const outVis = Math.max(0, Math.min(1, (progress - 0.7) / 0.16));
      outputEl.style.transform = `translate3d(-50%, -50%, ${outZ}px) rotateZ(${(-camRoll).toFixed(2)}deg)`;
      outputEl.style.opacity = outVis.toFixed(3);
      outputEl.style.visibility = outVis > 0.01 ? 'visible' : 'hidden';
      outputEl.style.pointerEvents = progress > 0.83 ? 'auto' : 'none';

      const tokP = Math.max(0, Math.min(1, (progress - 0.8) / 0.14));
      const shownCount = Math.round(tokP * outputWordSpans.length);
      if (shownCount !== lastShownWords) {
        lastShownWords = shownCount;
        for (let k = 0; k < outputWordSpans.length; k++) {
          outputWordSpans[k].classList.toggle('is-shown', k < shownCount);
        }
      }

      if (progress > 0.82 && !outputDetected && outputGpuPlate) {
        outputDetected = true;
        lockDetection(outputGpuPlate, profile.detect.gpu);
      } else if (progress < 0.72 && outputDetected) {
        outputDetected = false;
      }
    }

    // 6. Bottom 2D HUD progress bar + token counter + tok/s jitter
    if (hud) {
      const hudOp = progress > 0.88 ? Math.max(0, 1 - (progress - 0.88) / 0.08) : 1;
      hud.style.opacity = hudOp.toFixed(3);
    }

    const filledHud = Math.max(1, Math.round(progress * hudCells.length));
    if (filledHud !== lastHudFilled) {
      lastHudFilled = filledHud;
      for (let i = 0; i < hudCells.length; i++) {
        hudCells[i].classList.toggle('is-on', i < filledHud);
      }
    }

    const tokCount = Math.round(progress * 128);
    if (tokCount !== lastHudTokenCount && hudTokens) {
      lastHudTokenCount = tokCount;
      hudTokens.textContent = `TOKENS ${String(tokCount).padStart(3, '0')}`;
    }

    const nowMs = time * 1000;
    if (hudTps && nowMs - lastTpsStamp > 400) {
      lastTpsStamp = nowMs;
      const jitter = absVel > 0.4 ? Math.round((Math.random() - 0.5) * 6) : 0;
      hudTps.textContent = `${41 + jitter} TOK/S`;
    }
  });

  function playIntro() {
    introPlayed = true;
    if (!titleCard) return;

    const charEls = h1CharData.map((c) => c.el);
    gsap.killTweensOf([charEls, heroPrompt, heroSub, heroCue]);

    if (charEls.length) {
      gsap.fromTo(
        charEls,
        { yPercent: 110, opacity: 0, fontStretch: '100%' },
        {
          yPercent: 0,
          opacity: 1,
          fontStretch: '64%',
          duration: 0.72,
          stagger: 0.022,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          onComplete: () => {
            proxH1?.measure();
          }
        }
      );
    }

    gsap.fromTo(
      [heroPrompt, heroSub, heroCue].filter(Boolean),
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.16,
        ease: 'power3.out',
        clearProps: 'transform'
      }
    );
  }

  return {
    playIntro,
    isInHero: () => isActive && progress < 0.85,
    restoreHudLayer() {
      const layer = layers[activeLayerIdx] || layers[0];
      if (hudLayer) scramble(hudLayer, layer.name, { duration: 280, force: true });
    }
  };
}
