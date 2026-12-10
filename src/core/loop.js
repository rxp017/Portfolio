import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { prefersReducedMotion } from './motion.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;
let tickerBound = false;
let lastVelocity = 0;
const frameListeners = new Set();

export function initLoop() {
  const reduced = prefersReducedMotion();

  if (!reduced) {
    lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      smoothWheel: true,
      touchMultiplier: 1.1,
      respectReducedMotion: false
    });
    lenis.on('scroll', (e) => {
      lastVelocity = e?.velocity ?? 0;
      ScrollTrigger.update();
    });
  }

  if (!tickerBound) {
    tickerBound = true;
    gsap.ticker.add((time, deltaTime) => {
      const ms = time * 1000;
      if (lenis) lenis.raf(ms);
      for (const fn of frameListeners) fn(time, deltaTime);
    });
    gsap.ticker.lagSmoothing(0);
  }

  return { lenis, reduced };
}

export function addFrameListener(fn) {
  frameListeners.add(fn);
  return () => frameListeners.delete(fn);
}

export function getScrollY() {
  if (lenis) return lenis.scroll;
  return window.scrollY || window.pageYOffset || 0;
}

export function getScrollVelocity() {
  return lenis ? lenis.velocity ?? lastVelocity : 0;
}

export function scrollTo(target, options = {}) {
  if (lenis) {
    lenis.scrollTo(target, {
      duration: options.immediate ? 0 : (options.duration ?? 1.05),
      immediate: Boolean(options.immediate),
      offset: options.offset ?? 0
    });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'auto' });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (el) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}

export function stopScroll() {
  if (lenis) lenis.stop();
  document.documentElement.style.overflow = 'hidden';
}

export function startScroll() {
  document.documentElement.style.overflow = '';
  if (lenis) lenis.start();
}

export { gsap, ScrollTrigger, SplitText };
