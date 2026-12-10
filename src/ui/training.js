import { pipeline } from '../data/profile.js';
import { gsap, ScrollTrigger, addFrameListener, scrollTo } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { scramble } from '../fx/scramble.js';

const THRESHOLDS = [0.2, 0.4, 0.6, 0.8];

function hasWebGL2() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

export function initTraining() {
  const section = document.getElementById('training');
  const pinEl = document.getElementById('training-pin');
  const listEl = document.getElementById('training-list');
  const statusEl = document.getElementById('training-status');
  const epochEl = document.getElementById('training-epoch');
  const lossEl = document.getElementById('training-loss');
  const stepEl = document.getElementById('training-step');
  const hintEl = document.getElementById('training-hint');
  const sparkPath = document.getElementById('training-spark-path');
  const convergedEl = document.getElementById('training-converged');
  const rightHost = document.getElementById('training-right');
  const scanlineEl = document.getElementById('training-scanline');
  const canvas = document.getElementById('loss-canvas');
  const svgFallback = document.getElementById('loss-svg-fallback');
  const svgPath = document.getElementById('loss-svg-path');
  const svgBall = document.getElementById('loss-svg-ball');

  if (!section || !listEl) return;

  const reduced = prefersReducedMotion();
  const forceNo3D =
    typeof window !== 'undefined' && window.location.search.includes('no3d');
  const canUse3D = !reduced && hasWebGL2() && !forceNo3D;

  let svgLen = 360;
  if (svgPath) {
    svgLen = svgPath.getTotalLength ? svgPath.getTotalLength() : 360;
    svgPath.style.strokeDasharray = `${svgLen}`;
    svgPath.style.strokeDashoffset = `${reduced ? 0 : svgLen}`;
  }

  function showFallback() {
    if (canvas) canvas.hidden = true;
    if (svgFallback) svgFallback.removeAttribute('hidden');
    landscape = null;
    updateSvgFallback(currentProgress);
  }

  function updateSvgFallback(p) {
    if (!svgPath) return;
    const clamped = Math.max(0, Math.min(1, p));
    svgPath.style.strokeDashoffset = (svgLen * (1 - clamped)).toFixed(1);
    if (svgBall && svgPath.getPointAtLength) {
      const pt = svgPath.getPointAtLength(svgLen * clamped);
      svgBall.setAttribute('cx', pt.x.toFixed(1));
      svgBall.setAttribute('cy', pt.y.toFixed(1));
    }
  }

  let landscape = null;
  let loading3D = false;
  let isActiveSection = false;
  let pinTrigger = null;
  let mobileTrigger = null;
  let currentProgress = 0;
  let baseLoss = 2.314;
  let lastStageIdx = -1;
  let didSlam = false;
  const states = [false, false, false, false];

  if (!canUse3D) {
    if (canvas) canvas.hidden = true;
    if (svgFallback) svgFallback.removeAttribute('hidden');
  }

  let sparkLen = 220;
  if (sparkPath) {
    sparkLen = sparkPath.getTotalLength ? sparkPath.getTotalLength() : 220;
    sparkPath.style.strokeDasharray = `${sparkLen}`;
    sparkPath.style.strokeDashoffset = `${reduced ? 0 : sparkLen}`;
  }

  listEl.innerHTML = '';
  const rows = [];

  pipeline.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'epoch-row';
    btn.dataset.cursor = `EPOCH 0${idx + 1}`;
    btn.innerHTML = `
      <span class="led epoch-row__code">${item.code}</span>
      <div>
        <h3 class="epoch-row__title">${item.title}</h3>
        <p class="epoch-row__body">${item.body}</p>
      </div>
      <span class="epoch-pill">WAIT</span>
    `;

    btn.addEventListener('click', () => {
      if (pinTrigger) {
        const targetP = Math.min(1, THRESHOLDS[idx] + 0.05);
        const y = pinTrigger.start + targetP * (pinTrigger.end - pinTrigger.start);
        scrollTo(y, { duration: 0.65 });
      } else if (mobileTrigger) {
        const targetP = Math.min(1, THRESHOLDS[idx] + 0.05);
        const y = mobileTrigger.start + targetP * (mobileTrigger.end - mobileTrigger.start);
        scrollTo(y, { duration: 0.65 });
      } else {
        const nextP = (idx + 1) / pipeline.length;
        applyProgress(nextP);
      }
    });

    listEl.appendChild(btn);
    rows.push(btn);
  });

  function triggerConvergedSlam() {
    if (!convergedEl || didSlam) return;
    didSlam = true;
    convergedEl.classList.add('is-visible');

    if (reduced) return;

    gsap.fromTo(
      convergedEl,
      { scale: 1.6, opacity: 0, rotate: -12 },
      { scale: 1, opacity: 1, rotate: -7, duration: 0.42, ease: 'back.out(2)', overwrite: true }
    );

    if (rightHost) {
      const shake = gsap.timeline();
      shake
        .to(rightHost, { x: 4, duration: 0.04, ease: 'none' })
        .to(rightHost, { x: -4, duration: 0.04, ease: 'none' })
        .to(rightHost, { x: 3, duration: 0.04, ease: 'none' })
        .to(rightHost, { x: 0, duration: 0.05, ease: 'power2.out' });
    }
  }

  function applyProgress(p) {
    currentProgress = Math.max(0, Math.min(1, p));
    let goCount = 0;

    THRESHOLDS.forEach((th, i) => {
      const go = currentProgress >= th;
      const changed = go !== states[i];
      states[i] = go;
      if (go) goCount++;
      rows[i].classList.toggle('is-go', go);
      const pill = rows[i].querySelector('.epoch-pill');
      if (pill) {
        pill.textContent = go ? 'GO' : 'WAIT';
        if (changed && !reduced) {
          gsap.fromTo(
            pill,
            { rotateX: 90 },
            { rotateX: 0, duration: 0.28, ease: 'power3.out', overwrite: true }
          );
        }
      }
    });

    // Highlight the leading active row
    const activeRowIdx = Math.min(rows.length - 1, goCount);
    rows.forEach((r, i) => r.classList.toggle('is-current', i === activeRowIdx && goCount < 4));

    const stageIdx = Math.max(0, goCount - 1);
    if (epochEl) epochEl.textContent = `EPOCH 0${Math.max(1, goCount)}/04`;
    if (statusEl && stageIdx !== lastStageIdx) {
      lastStageIdx = stageIdx;
      scramble(statusEl, pipeline[stageIdx].status, { duration: 280, force: true });
    }

    if (hintEl) {
      if (currentProgress <= 0.005) {
        hintEl.textContent = 'SCROLL TO TRAIN ↓';
      } else if (currentProgress >= 0.995) {
        hintEl.textContent = 'CONVERGED ✓';
      } else {
        const pct = String(Math.round(currentProgress * 100)).padStart(3, '0');
        hintEl.textContent = `TRAINING… ${pct}%`;
      }
    }

    if (goCount === 4) {
      triggerConvergedSlam();
    } else if (didSlam && currentProgress < 0.72) {
      didSlam = false;
      convergedEl?.classList.remove('is-visible');
      if (convergedEl && !reduced) gsap.set(convergedEl, { opacity: 0 });
    }

    if (sparkPath) {
      sparkPath.style.strokeDashoffset = (sparkLen * (1 - currentProgress)).toFixed(1);
    }

    if (landscape) {
      const { loss, step } = landscape.setProgress(currentProgress);
      baseLoss = loss;
      if (lossEl) lossEl.textContent = loss.toFixed(3);
      if (stepEl) stepEl.textContent = `${String(step).padStart(3, '0')}/200`;
    } else {
      updateSvgFallback(currentProgress);
      const fallbackLoss = Math.max(0.041, 2.314 * Math.pow(0.018, currentProgress));
      baseLoss = fallbackLoss;
      if (lossEl) lossEl.textContent = fallbackLoss.toFixed(3);
      if (stepEl) stepEl.textContent = `${String(Math.round(currentProgress * 200)).padStart(3, '0')}/200`;
    }
  }

  // Continuous live +-0.002 loss jitter while section is active
  let lastJitterMs = 0;
  if (!reduced) {
    addFrameListener((time) => {
      if (!isActiveSection || !lossEl) return;
      const ms = time * 1000;
      if (ms - lastJitterMs < 110) return;
      lastJitterMs = ms;
      const noise = (Math.random() - 0.5) * 0.004;
      const shown = Math.max(0.039, baseLoss + noise);
      lossEl.textContent = shown.toFixed(3);
    });
  }

  async function ensure3DLoaded() {
    if (!canUse3D || landscape || loading3D || !canvas || !rightHost) return;
    loading3D = true;
    try {
      const { createLossLandscape } = await import('../three/lossLandscape.js');
      landscape = createLossLandscape(canvas, rightHost, {
        onLost: () => showFallback()
      });
      landscape.setProgress(currentProgress);
      landscape.setActive(isActiveSection);
    } catch {
      showFallback();
    }
  }

  // Amber scanline sweep down right panel once on enter
  if (!reduced && scanlineEl && rightHost) {
    ScrollTrigger.create({
      trigger: rightHost,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          scanlineEl,
          { yPercent: -100, opacity: 0.9 },
          { yPercent: 1200, opacity: 0, duration: 0.95, ease: 'power2.inOut' }
        );
      }
    });
  }

  if (canUse3D) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom+=100%',
      once: true,
      onEnter: () => ensure3DLoaded()
    });
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      isActiveSection = self.isActive;
      landscape?.setActive(isActiveSection);
    }
  });

  applyProgress(reduced ? 1 : 0);

  if (reduced) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    pinTrigger = ScrollTrigger.create({
      trigger: pinEl,
      start: 'top top',
      end: '+=210%',
      pin: true,
      pinSpacing: true,
      refreshPriority: 1,
      scrub: 0.4,
      anticipatePin: 1,
      onUpdate: (self) => {
        applyProgress(self.progress);
      }
    });

    return () => {
      pinTrigger?.kill();
      pinTrigger = null;
    };
  });

  mm.add('(max-width: 820px)', () => {
    mobileTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 75%',
      end: 'bottom 60%',
      scrub: 0.4,
      onUpdate: (self) => {
        applyProgress(self.progress);
      }
    });

    return () => {
      mobileTrigger?.kill();
      mobileTrigger = null;
    };
  });
}
