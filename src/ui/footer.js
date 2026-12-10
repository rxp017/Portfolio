import { scrollTo } from '../core/loop.js';
import { createProximityType } from '../fx/interactions.js';

export function initFooter({ onRunAgain } = {}) {
  const footer = document.getElementById('footer');
  const nameEl = document.getElementById('eos-name');
  const runAgainBtn = document.getElementById('footer-run-again');

  if (!footer) return;

  if (nameEl) {
    const narrow = window.innerWidth <= 767;
    createProximityType(nameEl, {
      lines: narrow ? ['RAJASHEKAR', 'REDDY'] : ['RAJASHEKAR REDDY'],
      breakLines: narrow,
      host: footer,
      radius: 230,
      baseStretch: 62,
      hotStretch: 100,
      baseWeight: 900,
      hotWeight: 500,
      touchWave: true
    });
  }

  runAgainBtn?.addEventListener('click', () => {
    scrollTo(0, { duration: 2.4 });
    window.setTimeout(() => {
      onRunAgain?.();
    }, 2450);
  });
}
