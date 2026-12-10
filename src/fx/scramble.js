import { gsap } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&';
const runningTweens = new WeakMap();

/**
 * Resolves text left-to-right from technical glyphs into newText.
 * Does not re-trigger on hover spam while already running unless force=true.
 */
export function scramble(el, newText, opts = {}) {
  if (!el) return null;
  const target = String(newText ?? el.textContent ?? '');
  const duration = (opts.duration ?? 360) / 1000;
  const force = Boolean(opts.force);

  if (prefersReducedMotion()) {
    el.textContent = target;
    return null;
  }

  const active = runningTweens.get(el);
  if (active) {
    if (!force && active.target === target) return active.tween;
    active.tween.kill();
    runningTweens.delete(el);
  }

  const len = target.length;
  if (!len) {
    el.textContent = '';
    return null;
  }

  const state = { p: 0 };
  const tween = gsap.to(state, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate: () => {
      const resolved = Math.floor(state.p * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = target[i];
        if (i < resolved || ch === ' ' || ch === '·' || ch === '/' || ch === '\n') {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = target;
      runningTweens.delete(el);
      opts.onComplete?.();
    }
  });

  runningTweens.set(el, { tween, target });
  return tween;
}
