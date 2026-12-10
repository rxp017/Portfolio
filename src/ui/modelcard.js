import { evalStatements } from '../data/profile.js';
import { gsap, ScrollTrigger } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { scramble } from '../fx/scramble.js';

const ROW_ATTN = [0.91, 0.84, 0.97, 0.62, 0.78, 0.88];

export function initModelCard() {
  const section = document.getElementById('model-card');
  const wrap = section?.querySelector('.mc__wrap');
  const heading = document.getElementById('mc-heading');
  const verEl = document.getElementById('mc-ver');
  const stampEl = document.getElementById('mc-stamp');
  const metaEl = document.getElementById('mc-meta');
  const dlEl = section?.querySelector('.mc__dl');
  const checksEl = document.getElementById('mc-checks');
  const tbody = document.getElementById('mc-eval-body');
  if (!section || !tbody) return;

  const reduced = prefersReducedMotion();
  const finePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Build Eval Results table as live test-run rows
  tbody.innerHTML = '';
  const evalRows = [];
  evalStatements.forEach((row) => {
    const tr = document.createElement('tr');
    if (reduced) tr.classList.add('is-pass');
    tr.innerHTML = `
      <td><span class="mc__principle">${row.principle}</span></td>
      <td>
        <div class="mc__score-cell">
          <span class="mc__run" aria-hidden="true">
            <span class="mc__run-fill" style="transform: scaleX(${reduced ? 1 : 0})"></span>
          </span>
          <span class="led mc__score" data-target="${row.score}">${reduced ? row.score : '----'}</span>
        </div>
      </td>
      <td class="mc__note">${row.note}</td>
    `;
    tbody.appendChild(tr);
    evalRows.push({
      tr,
      fill: tr.querySelector('.mc__run-fill'),
      score: tr.querySelector('.mc__score'),
      passed: reduced
    });
  });

  if (checksEl) {
    if (reduced) {
      checksEl.textContent = '4 / 4 CHECKS · 4 PASSED IN 0.41S';
      checksEl.classList.add('is-done');
    } else {
      checksEl.textContent = '0 / 4 CHECKS';
    }
  }

  // 2. Tokenize <dl> rows + append ATTN readout badges
  const dlRows = Array.from(section.querySelectorAll('.mc__row'));
  const allTokens = [];
  const rowRanges = [];

  dlRows.forEach((row, idx) => {
    const dd = row.querySelector('dd');
    const dt = row.querySelector('dt');
    const attnVal = ROW_ATTN[idx % ROW_ATTN.length].toFixed(2);

    const attnSpan = document.createElement('span');
    attnSpan.className = 'led mc__attn';
    attnSpan.textContent = `ATTN ${attnVal}`;
    row.appendChild(attnSpan);

    const startIdx = allTokens.length;
    if (dd) {
      const words = dd.textContent.trim().split(/\s+/);
      dd.textContent = '';
      words.forEach((w, wIdx) => {
        const span = document.createElement('span');
        span.className = reduced ? 'mc-tok is-on' : 'mc-tok';
        span.textContent = w;
        dd.appendChild(span);
        if (wIdx < words.length - 1) {
          dd.appendChild(document.createTextNode(' '));
        }
        allTokens.push(span);
      });
    }
    const endIdx = allTokens.length - 1;
    rowRanges.push({ row, startIdx, endIdx });

    if (reduced) {
      row.classList.add('is-read');
    } else if (finePointer && dt) {
      const origDt = dt.textContent.trim();
      row.addEventListener('pointerenter', () => {
        scramble(dt, origDt, { duration: 280 });
      });
    }
  });

  if (reduced) return;

  // Arm heading clip-path and stamp hidden state only when motion is enabled
  section.classList.add('mc--armed');

  // Store & prepare meta strip text for typing reveal
  const fullMeta = metaEl ? metaEl.textContent.trim() : '';
  let metaTextSpan = null;
  if (metaEl) {
    metaEl.innerHTML = `<span class="mc__meta-text"></span><span class="mc__caret" aria-hidden="true"></span>`;
    metaTextSpan = metaEl.querySelector('.mc__meta-text');
  }

  // Scrubbed paper sheet entrance (scale 0.965 -> 1, rotate -0.6deg -> 0)
  if (wrap) {
    gsap.fromTo(
      wrap,
      { scale: 0.965, rotate: -0.6, transformOrigin: '50% 20%' },
      {
        scale: 1,
        rotate: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 92%',
          end: 'top 35%',
          scrub: 0.4
        }
      }
    );

    // Subtle 3D card pointer tilt (fine pointer only; uses rotationX/rotationY, distinct from scale/rotate)
    if (finePointer) {
      gsap.set(wrap, { transformPerspective: 1400 });
      const ryTo = gsap.quickTo(wrap, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      const rxTo = gsap.quickTo(wrap, 'rotationX', { duration: 0.6, ease: 'power3.out' });

      section.addEventListener(
        'pointermove',
        (e) => {
          const rect = section.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          ryTo(nx * 2.2);
          rxTo(-ny * 1.6);
        },
        { passive: true }
      );

      section.addEventListener('pointerleave', () => {
        ryTo(0);
        rxTo(0);
      });
    }
  }

  // Title clip-path + fontStretch reveal, version scramble (v2026 -> v2027 -> v2028), stamp thunk, meta typing
  ScrollTrigger.create({
    trigger: heading || section,
    start: 'top 80%',
    once: true,
    onEnter: () => {
      if (heading) {
        gsap.fromTo(
          heading,
          { clipPath: 'inset(0 0 100% 0)', fontStretch: '100%' },
          {
            clipPath: 'inset(0 0 0% 0)',
            fontStretch: '66%',
            duration: 0.8,
            ease: 'power4.out'
          }
        );
      }

      if (verEl) {
        gsap.delayedCall(0.5, () => scramble(verEl, 'v2026', { duration: 240, force: true }));
        gsap.delayedCall(0.85, () => scramble(verEl, 'v2027', { duration: 240, force: true }));
        gsap.delayedCall(1.2, () => scramble(verEl, 'v2028', { duration: 280, force: true }));
      }

      if (stampEl) {
        gsap.fromTo(
          stampEl,
          { scale: 1.8, rotate: -18, opacity: 0 },
          {
            scale: 1,
            rotate: -6,
            opacity: 1,
            duration: 0.4,
            delay: 0.9,
            ease: 'back.out(2.5)',
            clearProps: 'transform'
          }
        );
      }

      if (metaTextSpan && fullMeta) {
        const counter = { c: 0 };
        gsap.to(counter, {
          c: fullMeta.length,
          duration: 0.9,
          delay: 0.25,
          ease: 'none',
          onUpdate: () => {
            metaTextSpan.textContent = fullMeta.slice(0, Math.round(counter.c));
          },
          onComplete: () => {
            metaTextSpan.textContent = fullMeta;
          }
        });
      }
    }
  });

  // Gentle vertical lift stagger on rows (no opacity fade so token stream owns reveal)
  if (dlRows.length && dlEl) {
    gsap.from(dlRows, {
      y: 14,
      duration: 0.45,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: dlEl,
        start: 'top 84%',
        once: true
      }
    });
  }

  // Signature Token-Stream Reading Head over <dl> rows
  let lastShown = -1;
  if (dlEl && allTokens.length) {
    ScrollTrigger.create({
      trigger: dlEl,
      start: 'top 78%',
      end: 'bottom 50%',
      scrub: 0.3,
      onUpdate: (self) => {
        const shown = Math.round(self.progress * allTokens.length);
        if (shown === lastShown) return;
        lastShown = shown;

        for (let i = 0; i < allTokens.length; i++) {
          allTokens[i].classList.toggle('is-on', i < shown);
        }

        const headIdx = shown - 1;
        for (let r = 0; r < rowRanges.length; r++) {
          const { row, startIdx, endIdx } = rowRanges[r];
          const isReading = headIdx >= startIdx && headIdx <= endIdx;
          const isRead = headIdx > endIdx;
          row.classList.toggle('is-reading', isReading);
          row.classList.toggle('is-read', isRead);
        }
      }
    });
  }

  // Eval Table as Live Scrubbed Test Run (never reverts once passed)
  let passedCount = 0;
  ScrollTrigger.create({
    trigger: tbody,
    start: 'top 82%',
    end: 'bottom 55%',
    scrub: 0.3,
    onUpdate: (self) => {
      const p = self.progress;
      evalRows.forEach((item, i) => {
        const local = Math.max(0, Math.min(1, p * evalRows.length - i));
        const scaleVal = item.passed ? 1 : local;
        if (item.fill) {
          item.fill.style.transform = `scaleX(${scaleVal.toFixed(3)})`;
        }
        if (!item.passed && local >= 0.999) {
          item.passed = true;
          passedCount++;
          item.tr.classList.add('is-pass');
          if (item.score) {
            scramble(item.score, item.score.dataset.target || 'PASS', {
              duration: 300,
              force: true
            });
            gsap.fromTo(
              item.score,
              { scale: 1.5 },
              { scale: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'transform' }
            );
          }
          if (checksEl) {
            if (passedCount >= evalRows.length) {
              checksEl.textContent = '4 / 4 CHECKS · 4 PASSED IN 0.41S';
              checksEl.classList.add('is-done');
            } else {
              checksEl.textContent = `${passedCount} / 4 CHECKS`;
            }
          }
        }
      });
    }
  });
}
