import { gsap, ScrollTrigger, SplitText, addFrameListener, getScrollVelocity } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { scramble } from './scramble.js';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

function hasFinePointer() {
  return window.matchMedia && window.matchMedia(FINE_POINTER_QUERY).matches;
}

/**
 * Wraps simple button labels in dual-span roll track so hover glides label up -100%.
 * Skips buttons with complex nested DOM or already wrapped.
 */
export function enhanceButtonRolls(root = document) {
  if (prefersReducedMotion()) return;
  const buttons = root.querySelectorAll('.btn');
  buttons.forEach((btn) => {
    if (btn.dataset.rollInit || btn.dataset.noRoll !== undefined) return;
    // Only wrap buttons whose direct children are plain text (no sub-elements except simple icons)
    if (btn.children.length > 0) return;
    const text = btn.textContent.trim();
    if (!text) return;
    btn.dataset.rollInit = 'true';
    btn.innerHTML = `<span class="btn__roll"><span class="btn__roll-line">${text}</span><span class="btn__roll-line btn__roll-line--clone" aria-hidden="true">${text}</span></span>`;
  });
}

/**
 * Magnetic attraction for .btn, .nav__burger, and [data-magnetic] on fine pointers.
 */
export function bindMagnetic(el) {
  if (!el || el.dataset.magneticInit || prefersReducedMotion() || !hasFinePointer()) return;
  el.dataset.magneticInit = 'true';

  const maxPull = Number(el.dataset.magneticPull || 8);
  const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

  const inner = el.querySelector('.btn__roll, .nav__burger-lines');
  const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' }) : null;
  const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' }) : null;

  let active = false;

  const onMove = (e) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const rx = Math.max(rect.width * 0.7, 44);
    const ry = Math.max(rect.height * 0.7, 44);
    const nx = Math.max(-1, Math.min(1, dx / rx));
    const ny = Math.max(-1, Math.min(1, dy / ry));

    active = true;
    xTo(nx * maxPull);
    yTo(ny * maxPull);
    if (ixTo && iyTo) {
      ixTo(nx * maxPull * 0.45);
      iyTo(ny * maxPull * 0.45);
    }
  };

  const onLeave = () => {
    if (!active) return;
    active = false;
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
    if (inner) {
      gsap.to(inner, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
    }
  };

  const onDown = () => {
    gsap.to(el, { scale: 0.97, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
  };

  const onUp = () => {
    gsap.to(el, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  };

  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
}

/**
 * Floating cursor badge (native cursor stays visible) reading [data-cursor].
 */
function initCursorBadge() {
  if (prefersReducedMotion() || !hasFinePointer()) return;
  let badge = document.getElementById('cursor-badge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'cursor-badge';
    badge.className = 'cursor-badge mono';
    badge.setAttribute('aria-hidden', 'true');
    document.body.appendChild(badge);
  }

  gsap.set(badge, { x: -120, y: -120, scale: 0.9, opacity: 0 });
  const xTo = gsap.quickTo(badge, 'x', { duration: 0.25, ease: 'power3.out' });
  const yTo = gsap.quickTo(badge, 'y', { duration: 0.25, ease: 'power3.out' });
  let shown = false;
  let currentLabel = '';

  const show = (label) => {
    if (label !== currentLabel) {
      currentLabel = label;
      badge.textContent = label;
    }
    if (!shown) {
      shown = true;
      gsap.to(badge, { scale: 1, opacity: 1, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
    }
  };

  const hide = () => {
    if (!shown) return;
    shown = false;
    gsap.to(badge, { scale: 0.9, opacity: 0, duration: 0.14, ease: 'power2.in', overwrite: 'auto' });
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      xTo(e.clientX + 18);
      yTo(e.clientY + 18);
      const target = e.target?.closest?.('[data-cursor]');
      const label = target?.dataset?.cursor;
      if (label) {
        show(label);
      } else {
        hide();
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('wheel', hide, { passive: true });
  window.addEventListener('keydown', hide);
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') hide();
  });
}

/**
 * Hover text scramble for links marked [data-scramble-hover].
 */
function initHoverScrambles(root = document) {
  if (prefersReducedMotion() || !hasFinePointer()) return;
  root.querySelectorAll('[data-scramble-hover]').forEach((el) => {
    if (el.dataset.scrambleInit) return;
    el.dataset.scrambleInit = 'true';
    const original = el.textContent.trim();
    el.addEventListener('pointerenter', () => {
      scramble(el, original, { duration: 300 });
    });
  });
}

/**
 * SplitText masked kinetic heading reveals for every section h2.disp.
 */
function initHeadingReveals() {
  if (prefersReducedMotion()) return;
  const headings = Array.from(document.querySelectorAll('main h2.disp')).filter(
    (h) => !h.closest('.casefile') && h.dataset.noSplit === undefined
  );
  if (!headings.length) return;

  const splits = [];

  function build() {
    splits.forEach((entry) => {
      entry.trigger?.kill();
      entry.split?.revert();
    });
    splits.length = 0;

    headings.forEach((h2) => {
      const split = new SplitText(h2, {
        type: 'lines,chars',
        linesClass: 'split-line-mask'
      });

      const chars = split.chars || [];
      if (!chars.length) return;

      gsap.set(chars, {
        yPercent: 110,
        rotateX: -40,
        transformOrigin: '50% 100%',
        opacity: 0
      });

      const trigger = ScrollTrigger.create({
        trigger: h2,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(chars, {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.018,
            ease: 'power4.out',
            clearProps: 'transform,opacity'
          });
          gsap.fromTo(
            h2,
            { fontStretch: '100%' },
            { fontStretch: '66%', duration: 0.9, ease: 'power3.out' }
          );
        }
      });

      splits.push({ split, trigger });
    });
  }

  build();

  let resizeTimer = null;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - lastWidth) < 24) return;
    lastWidth = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      // Only re-split headings that have not yet animated, or cleanly revert already revealed ones
      splits.forEach((entry) => {
        if (entry.trigger && entry.trigger.progress === 0) {
          entry.split.revert();
        }
      });
    }, 240);
  });
}

/**
 * Object detection bounding box lock-on overlay inside a .halftone__plate or wrapper.
 * Starts at inset 4%, jitters 3 times (60ms ±6%), settles to target rect over 280ms
 * while confidence counts .00 -> spec.conf.
 */
export function lockDetection(container, spec, opts = {}) {
  if (!container || !spec) return null;

  let box = container.querySelector(':scope > .detect-box');
  if (!box) {
    box = document.createElement('div');
    box.className = 'detect-box';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = `<span class="detect-box__tag mono"></span>`;
    container.appendChild(box);
  }

  const tag = box.querySelector('.detect-box__tag');
  const { label, conf, box: rect } = spec;
  const reduced = prefersReducedMotion() || Boolean(opts.instant);

  gsap.killTweensOf(box);

  if (reduced) {
    gsap.set(box, {
      left: `${rect.x}%`,
      top: `${rect.y}%`,
      width: `${rect.w}%`,
      height: `${rect.h}%`,
      opacity: 1
    });
    if (tag) tag.textContent = `${label} · ${conf.toFixed(2)}`;
    return box;
  }

  const count = { v: 0 };
  const tl = gsap.timeline();

  tl.set(box, {
    left: '4%',
    top: '4%',
    width: '92%',
    height: '92%',
    opacity: 1
  });

  // 3 rapid detector search jitters
  const jitters = [
    { x: Math.max(2, rect.x - 5), y: Math.max(2, rect.y + 4), w: Math.min(94, rect.w + 8), h: Math.min(94, rect.h - 5) },
    { x: Math.max(2, rect.x + 4), y: Math.max(2, rect.y - 4), w: Math.min(94, rect.w - 4), h: Math.min(94, rect.h + 6) },
    { x: Math.max(2, rect.x - 2), y: Math.max(2, rect.y + 2), w: Math.min(94, rect.w + 3), h: Math.min(94, rect.h - 2) }
  ];

  jitters.forEach((j) => {
    tl.to(box, {
      left: `${j.x}%`,
      top: `${j.y}%`,
      width: `${j.w}%`,
      height: `${j.h}%`,
      duration: 0.06,
      ease: 'steps(1)'
    });
  });

  // Final crisp lock-on
  tl.to(box, {
    left: `${rect.x}%`,
    top: `${rect.y}%`,
    width: `${rect.w}%`,
    height: `${rect.h}%`,
    duration: 0.28,
    ease: 'power3.out'
  });

  gsap.to(count, {
    v: conf,
    duration: 0.46,
    ease: 'power2.out',
    onUpdate: () => {
      if (tag) tag.textContent = `${label} · ${count.v.toFixed(2)}`;
    },
    onComplete: () => {
      if (tag) tag.textContent = `${label} · ${conf.toFixed(2)}`;
    }
  });

  return box;
}

export function setDetectionTag(container, label, conf) {
  const tag = container?.querySelector?.(':scope > .detect-box .detect-box__tag');
  if (tag) tag.textContent = `${label} · ${Number(conf).toFixed(2)}`;
}

/**
 * Halftone studio photo 3D tilt (±6deg), opposite amber block parallax (<=10px), dot size lift.
 */
export function bindHalftoneHover(el) {
  if (!el || el.dataset.htHoverInit || prefersReducedMotion() || !hasFinePointer()) return;
  el.dataset.htHoverInit = 'true';

  const plate = el.querySelector('.halftone__plate');
  if (!plate) return;

  const rxTo = gsap.quickTo(plate, 'rotateX', { duration: 0.35, ease: 'power3.out' });
  const ryTo = gsap.quickTo(plate, 'rotateY', { duration: 0.35, ease: 'power3.out' });

  el.addEventListener(
    'pointermove',
    (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      rxTo(-ny * 6);
      ryTo(nx * 6);
      el.style.setProperty('--ht-bx', `${(-nx * 10).toFixed(1)}px`);
      el.style.setProperty('--ht-by', `${(-ny * 10).toFixed(1)}px`);
    },
    { passive: true }
  );

  el.addEventListener('pointerleave', () => {
    rxTo(0);
    ryTo(0);
    el.style.setProperty('--ht-bx', '0px');
    el.style.setProperty('--ht-by', '0px');
  });
}

/**
 * Shared scroll-velocity skewY strictly for [data-skew] elements currently inside viewport.
 */
function initScrollSkew() {
  if (prefersReducedMotion()) return;
  const targets = Array.from(document.querySelectorAll('[data-skew]'));
  if (!targets.length) return;

  const visible = new Set();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target);
          } else {
            visible.delete(entry.target);
            entry.target.style.transform = '';
          }
        });
      },
      { rootMargin: '80px' }
    );
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => visible.add(t));
  }

  let currentSkew = 0;
  addFrameListener(() => {
    if (!visible.size) return;
    const vel = getScrollVelocity();
    const targetSkew = Math.max(-4, Math.min(4, vel * 0.04));
    currentSkew += (targetSkew - currentSkew) * 0.14;
    if (Math.abs(currentSkew) < 0.03 && Math.abs(targetSkew) < 0.03) {
      if (currentSkew !== 0) {
        currentSkew = 0;
        visible.forEach((el) => {
          el.style.transform = '';
        });
      }
      return;
    }
    const val = `skewY(${currentSkew.toFixed(2)}deg)`;
    visible.forEach((el) => {
      el.style.transform = val;
    });
  });
}

/**
 * Variable-font proximity effect shared by Hero H1 and Footer <EOS> name.
 * Per-char font-stretch (62% -> 100%) and inverse font-weight (900 -> 500) lerped
 * by cursor distance (radius 220px), active ONLY while visible & pointer moved recently.
 * Optional gentle sine wave on touch devices (opts.touchWave).
 */
export function createProximityType(el, opts = {}) {
  if (!el) return null;
  const reduced = prefersReducedMotion();
  const radius = opts.radius ?? 220;
  const baseStretch = opts.baseStretch ?? 64;
  const hotStretch = opts.hotStretch ?? 100;
  const baseWeight = opts.baseWeight ?? 900;
  const hotWeight = opts.hotWeight ?? 520;
  const touchWave = Boolean(opts.touchWave);
  const host = opts.host ?? el.closest('section, footer') ?? el;

  // Wrap text nodes into per-char spans while preserving <br> or line wrappers
  const chars = [];
  if (!el.dataset.proxSplit) {
    el.dataset.proxSplit = 'true';
    const lines = opts.lines || [el.textContent.trim()];
    el.innerHTML = '';
    lines.forEach((line, lineIdx) => {
      const lineWrap = document.createElement('span');
      lineWrap.className = 'prox-line';
      for (const ch of line) {
        const span = document.createElement('span');
        span.className = 'prox-char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        lineWrap.appendChild(span);
        if (ch !== ' ') {
          chars.push({ el: span, cx: 0, cy: 0, s: baseStretch, w: baseWeight });
        }
      }
      el.appendChild(lineWrap);
      if (lineIdx < lines.length - 1 && opts.breakLines) {
        lineWrap.classList.add('prox-line--block');
      }
    });
  } else {
    el.querySelectorAll('.prox-char').forEach((span) => {
      if (span.textContent.trim()) {
        chars.push({ el: span, cx: 0, cy: 0, s: baseStretch, w: baseWeight });
      }
    });
  }

  if (reduced || !chars.length) {
    return { chars, measure() {}, setEnabled() {}, destroy() {} };
  }

  let visible = false;
  let enabled = true;
  let pointerX = -9999;
  let pointerY = -9999;
  let lastMoveTime = 0;
  let dirty = false;
  const finePointer = hasFinePointer();

  function measure() {
    chars.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      c.cx = r.left + r.width * 0.5;
      c.cy = r.top + r.height * 0.5;
    });
  }

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) measure();
      },
      { rootMargin: '100px' }
    );
    io.observe(host);
  } else {
    visible = true;
    measure();
  }

  const onMove = (e) => {
    if (!visible || !enabled) return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    lastMoveTime = performance.now();
    dirty = true;
  };

  if (finePointer) {
    window.addEventListener('pointermove', onMove, { passive: true });
  }

  const ro = new ResizeObserver(() => {
    if (visible) measure();
  });
  ro.observe(el);

  let lastMeasureScrollY = -1;

  const unsub = addFrameListener((time) => {
    if (!visible || !enabled) return;

    if (!finePointer) {
      if (!touchWave) return;
      // Gentle sinusoidal wave across characters on touch devices
      chars.forEach((c, idx) => {
        const wave = 0.5 + 0.5 * Math.sin(time * 2.1 - idx * 0.42);
        const targetS = baseStretch + (hotStretch - baseStretch) * wave * 0.72;
        const targetW = baseWeight + (hotWeight - baseWeight) * wave * 0.65;
        c.s += (targetS - c.s) * 0.14;
        c.w += (targetW - c.w) * 0.14;
        c.el.style.fontStretch = `${c.s.toFixed(1)}%`;
        c.el.style.fontWeight = `${Math.round(c.w)}`;
      });
      return;
    }

    const now = performance.now();
    const recentlyMoved = now - lastMoveTime < 1500;
    if (!recentlyMoved && !dirty) return;

    // Re-measure char positions if scroll moved while active
    const sy = window.scrollY;
    if (Math.abs(sy - lastMeasureScrollY) > 4) {
      lastMeasureScrollY = sy;
      measure();
    }

    let maxDelta = 0;
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      let influence = 0;
      if (recentlyMoved) {
        const dx = pointerX - c.cx;
        const dy = pointerY - c.cy;
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          const t = 1 - dist / radius;
          influence = t * t;
        }
      }
      const targetS = baseStretch + (hotStretch - baseStretch) * influence;
      const targetW = baseWeight + (hotWeight - baseWeight) * influence;
      c.s += (targetS - c.s) * 0.16;
      c.w += (targetW - c.w) * 0.16;
      const ds = Math.abs(targetS - c.s);
      if (ds > maxDelta) maxDelta = ds;
      c.el.style.fontStretch = `${c.s.toFixed(1)}%`;
      c.el.style.fontWeight = `${Math.round(c.w)}`;
    }

    if (!recentlyMoved && maxDelta < 0.25) {
      dirty = false;
    }
  });

  return {
    chars,
    measure,
    setEnabled(val) {
      enabled = Boolean(val);
    },
    destroy() {
      unsub();
      io?.disconnect();
      ro.disconnect();
      if (finePointer) window.removeEventListener('pointermove', onMove);
    }
  };
}

/**
 * Single master initializer called once after all sections build their DOM.
 */
export function initInteractions() {
  enhanceButtonRolls(document);

  document.querySelectorAll('.btn, .nav__burger, [data-magnetic]').forEach((el) => {
    bindMagnetic(el);
  });

  document.querySelectorAll('.halftone').forEach((el) => {
    bindHalftoneHover(el);
  });

  initCursorBadge();
  initHoverScrambles(document);
  initHeadingReveals();
  initScrollSkew();
}
