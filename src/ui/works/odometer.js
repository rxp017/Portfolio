import { gsap } from '../../core/loop.js';
import { prefersReducedMotion } from '../../core/motion.js';

/**
 * Rolling odometer counter for 2-digit numbers (00..99).
 */
export function createOdometer(el, initialValue = 1, digits = 2) {
  if (!el) return { set() {} };
  const reduced = prefersReducedMotion();
  let current = initialValue;

  function format(val) {
    return String(Math.max(0, Math.floor(val))).padStart(digits, '0');
  }

  if (reduced) {
    el.textContent = format(initialValue);
    return {
      set(val) {
        current = val;
        el.textContent = format(val);
      }
    };
  }

  el.innerHTML = '';
  el.classList.add('odo-digits');
  const strips = [];

  for (let i = 0; i < digits; i++) {
    const col = document.createElement('span');
    col.className = 'odo-col';
    const strip = document.createElement('span');
    strip.className = 'odo-strip';
    for (let d = 0; d <= 9; d++) {
      const span = document.createElement('span');
      span.textContent = String(d);
      strip.appendChild(span);
    }
    col.appendChild(strip);
    el.appendChild(col);
    strips.push(strip);
  }

  function apply(val, instant = false) {
    const str = format(val);
    for (let i = 0; i < strips.length; i++) {
      const digit = Number(str[i] || 0);
      const yPercent = -digit * 10;
      if (instant) {
        gsap.set(strips[i], { yPercent });
      } else {
        gsap.to(strips[i], {
          yPercent,
          duration: 0.48,
          ease: 'power3.out',
          overwrite: true
        });
      }
    }
  }

  apply(initialValue, true);

  return {
    set(val, instant = false) {
      if (val === current && !instant) return;
      current = val;
      apply(val, instant);
    }
  };
}
