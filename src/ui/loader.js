import { gsap } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { profile } from '../data/profile.js';

const PROMPT_TEXT = '> load rajashekar-reddy';
const BPE_TOKENS = [
  { text: 'RA', id: '4821' },
  { text: 'JAS', id: '912' },
  { text: 'HEK', id: '30177' },
  { text: 'AR', id: '283' },
  { text: 'RED', id: '11202', gap: true },
  { text: 'DY', id: '7741' }
];
const BAR_CELLS = 40;

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function runLoader({ onComplete } = {}) {
  const loader = document.getElementById('tok-loader');
  const promptEl = document.getElementById('tok-loader-prompt');
  const boxesEl = document.getElementById('tok-loader-boxes');
  const pctEl = document.getElementById('tok-loader-pct');
  const barEl = document.getElementById('tok-loader-bar');

  const finish = () => {
    document.documentElement.removeAttribute('data-loading');
    if (loader) loader.remove();
    onComplete?.();
  };

  if (!loader || prefersReducedMotion()) {
    finish();
    return;
  }

  // Build BPE boxes + 40-cell progress bar
  const boxNodes = [];
  if (boxesEl) {
    boxesEl.innerHTML = '';
    BPE_TOKENS.forEach((tok) => {
      const el = document.createElement('div');
      el.className = tok.gap ? 'tok-box tok-box--gap' : 'tok-box';
      el.innerHTML = `<span class="tok-box__text">${tok.text}</span><span class="led tok-box__id">${tok.id}</span>`;
      boxesEl.appendChild(el);
      boxNodes.push(el);
    });
  }

  const barCells = [];
  if (barEl) {
    barEl.innerHTML = '';
    for (let i = 0; i < BAR_CELLS; i++) {
      const c = document.createElement('span');
      c.className = 'tok-bar__cell';
      barEl.appendChild(c);
      barCells.push(c);
    }
  }

  let lastFilled = -1;
  const setProgress = (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    const pct = Math.round(clamped * 100);
    if (pctEl) pctEl.textContent = `LOADING WEIGHTS ${String(pct).padStart(3, '0')}%`;
    const filled = Math.round(clamped * BAR_CELLS);
    if (filled !== lastFilled) {
      lastFilled = filled;
      for (let i = 0; i < BAR_CELLS; i++) {
        barCells[i].classList.toggle('is-on', i < filled);
      }
    }
  };

  // Phase 1: Type prompt + pop in BPE boxes
  const typeState = { chars: 0 };
  if (promptEl) promptEl.textContent = '';

  gsap.to(typeState, {
    chars: PROMPT_TEXT.length,
    duration: 0.35,
    ease: 'none',
    onUpdate: () => {
      if (promptEl) promptEl.textContent = PROMPT_TEXT.slice(0, Math.round(typeState.chars));
    }
  });

  gsap.fromTo(
    boxNodes,
    { scale: 0.9, opacity: 0, y: 10 },
    {
      scale: 1,
      opacity: 1,
      y: 0,
      duration: 0.22,
      delay: 0.2,
      stagger: 0.06,
      ease: 'power3.out'
    }
  );

  // Progress bar tracks up to 88% during initial load, finishes to 100% once fonts + hero GPU image ready
  const prog = { v: 0 };
  const climb = gsap.to(prog, {
    v: 0.88,
    duration: 0.95,
    ease: 'power2.out',
    onUpdate: () => setProgress(prog.v)
  });

  const minWait = new Promise((r) => window.setTimeout(r, 900));
  const maxWait = new Promise((r) => window.setTimeout(r, 2400));
  const assetsReady = Promise.all([
    document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
    preloadImage(profile.images.hero)
  ]);

  let exited = false;
  const triggerExit = () => {
    if (exited) return;
    exited = true;
    climb.kill();

    const tl = gsap.timeline({
      onComplete: finish
    });

    tl.to(prog, {
      v: 1,
      duration: 0.2,
      ease: 'power2.out',
      onUpdate: () => setProgress(prog.v)
    })
      .to(
        boxNodes,
        {
          y: -40,
          opacity: 0,
          duration: 0.38,
          stagger: 0.03,
          ease: 'power3.in'
        },
        '+=0.05'
      )
      .to(
        loader,
        {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.7,
          ease: 'power4.inOut'
        },
        '-=0.18'
      );
  };

  Promise.race([Promise.all([minWait, assetsReady]), maxWait]).then(triggerExit);
}
