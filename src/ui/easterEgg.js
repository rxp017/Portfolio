import { gsap } from '../core/loop.js';
import { burstVisibleDithers } from '../fx/dither.js';
import { boostHelix } from './tunnel.js';
import { showEasterEgg } from './alerts.js';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a'
];

export function initEasterEgg() {
  let cursor = 0;

  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      document.activeElement?.isContentEditable
    ) {
      return;
    }

    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[cursor]) {
      cursor++;
      if (cursor === KONAMI.length) {
        cursor = 0;
        boostHelix();
        triggerDitherBurst();
        showEasterEgg();
      }
    } else {
      cursor = key === KONAMI[0] ? 1 : 0;
    }
  });
}

function triggerDitherBurst() {
  for (let i = 0; i < 10; i++) {
    gsap.delayedCall(i * 0.08, () => {
      burstVisibleDithers(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.7);
    });
  }
}
