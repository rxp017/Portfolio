import { projects, lab } from '../data/profile.js';
import { gsap, ScrollTrigger, scrollTo } from '../core/loop.js';
import { prefersReducedMotion, isDesktopViewport } from '../core/motion.js';
import { createDither } from '../fx/dither.js';
import { scramble } from '../fx/scramble.js';
import { pixelReveal } from '../fx/pixelReveal.js';
import { lockDetection } from '../fx/interactions.js';
import { createOdometer } from './works/odometer.js';

export function initWork({ onOpenCase }) {
  const stage = document.getElementById('work-stage');
  const ditherCanvas = document.getElementById('work-dither');
  const odoEl = document.getElementById('work-odo');
  const segEl = document.getElementById('work-segments');
  const ckptList = document.getElementById('ckpt-list');
  const grid = document.getElementById('work-grid');
  const vfBtn = document.getElementById('work-viewfinder');
  const plateEl = document.getElementById('work-plate');
  const workCanvas = document.getElementById('work-canvas');
  const denoiseCaption = document.getElementById('work-denoise');
  const filenameEl = document.getElementById('work-filename');
  const titleEl = document.getElementById('work-title');
  const kindEl = document.getElementById('work-kind');
  const yearEl = document.getElementById('work-year');
  const creditEl = document.getElementById('work-credit');
  const openBtn = document.getElementById('work-open-btn');
  const chartTypeEl = document.getElementById('work-chart-type');
  const stackPreviewEl = document.getElementById('work-stack-preview');
  const taglineEl = document.getElementById('work-tagline');
  const prevBtn = document.getElementById('work-prev');
  const nextBtn = document.getElementById('work-next');
  const mobileStack = document.getElementById('work-mobile-stack');
  const branchesList = document.getElementById('branches-list');

  if (!stage) return;

  const reduced = prefersReducedMotion();
  createDither(ditherCanvas, { host: stage, spacing: 12, dot: '#262622', hot: '#FFB21A' });

  const odo = createOdometer(odoEl, 1, 2);
  let activeIdx = 0;
  let pinTrigger = null;
  let cancelReveal = null;

  // Build 8-segment progress meter
  const segments = [];
  if (segEl) {
    segEl.innerHTML = '';
    projects.forEach(() => {
      const s = document.createElement('span');
      s.className = 'work__seg';
      segEl.appendChild(s);
      segments.push(s);
    });
  }

  // Build left checkpoint list
  const ckptButtons = [];
  if (ckptList) {
    ckptList.innerHTML = '';
    projects.forEach((p, idx) => {
      const li = document.createElement('li');
      li.className = 'ckpt-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ckpt-btn';
      btn.dataset.cursor = 'SELECT';
      btn.innerHTML = `<span>${p.ckpt}</span><span>${p.shortTag}</span>`;
      btn.addEventListener('click', () => goTo(idx));
      li.appendChild(btn);
      ckptList.appendChild(li);
      ckptButtons.push(btn);
    });
  }

  // Build mobile / reduced motion stacked cards
  if (mobileStack) {
    mobileStack.innerHTML = '';
    projects.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'm-ckpt';
      card.innerHTML = `
        <div class="m-ckpt__top mono">
          <span>${p.ckpt}</span>
          <span>${p.year}</span>
        </div>
        <div class="halftone m-ckpt__img">
          <div class="halftone__plate">
            <img src="${p.image}" alt="${p.title} studio prop" loading="lazy" />
          </div>
        </div>
        <h3 class="disp m-ckpt__title">${p.title}</h3>
        ${p.credits ? `<span class="mono work__credit-line">${p.credits}</span>` : ''}
        <p class="m-ckpt__tagline">${p.tagline}</p>
        <button type="button" class="btn btn--amber btn--sm" data-open-idx="${idx}">OPEN CASE FILE ↗</button>
      `;
      card.querySelector('[data-open-idx]')?.addEventListener('click', (e) => {
        onOpenCase?.(idx, e.currentTarget);
      });
      mobileStack.appendChild(card);
    });
  }

  // Build Experimental Branches (GitHub Lab) below
  if (branchesList) {
    branchesList.innerHTML = '';
    lab.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'branch-row';
      li.setAttribute('data-aos', 'fade-up');
      li.setAttribute('data-aos-delay', String((idx % 3) * 45));
      const liveLink = item.live
        ? `<a href="${item.live}" target="_blank" rel="noopener noreferrer" class="btn btn--amber btn--sm">LIVE ↗</a>`
        : '';
      const repoLink = item.repo
        ? `<a href="${item.repo}" target="_blank" rel="noopener noreferrer" class="btn btn--sm">REPO ↗</a>`
        : '';
      li.innerHTML = `
        <span class="branch-row__name">${item.title}</span>
        <p class="branch-row__line">${item.line}</p>
        <div class="branch-row__links">${liveLink}${repoLink}</div>
      `;
      branchesList.appendChild(li);
    });
  }

  function renderActive(idx, animate = true) {
    const clamped = Math.max(0, Math.min(projects.length - 1, idx));
    const changed = clamped !== activeIdx;
    activeIdx = clamped;
    const proj = projects[activeIdx];

    odo.set(activeIdx + 1);
    segments.forEach((s, i) => {
      const lit = i <= activeIdx;
      s.classList.toggle('is-lit', lit);
      if (animate && changed && i === activeIdx && !reduced) {
        s.classList.remove('is-flash');
        void s.offsetWidth;
        s.classList.add('is-flash');
      }
    });

    ckptButtons.forEach((b, i) => {
      b.classList.toggle('is-active', i === activeIdx);
      b.setAttribute('aria-current', i === activeIdx ? 'true' : 'false');
    });

    // Diffusion pixel-block denoising reveal + detection bounding box lock-on
    if (cancelReveal) cancelReveal();
    if (workCanvas) {
      workCanvas.setAttribute('aria-label', `${proj.title} studio prop`);
      cancelReveal = pixelReveal(workCanvas, proj.image, {
        instant: !animate || reduced,
        onStep: (remaining) => {
          if (!denoiseCaption) return;
          denoiseCaption.textContent =
            remaining <= 1 ? 'DENOISED 01/07 · LOCKED' : `DENOISING 0${remaining}/07`;
        }
      });
    }

    if (plateEl && proj.detect) {
      lockDetection(plateEl, proj.detect, { instant: !animate || reduced });
    }

    if (filenameEl) {
      if (animate && changed && !reduced) {
        scramble(filenameEl, proj.ckpt.toUpperCase(), { duration: 300, force: true });
      } else {
        filenameEl.textContent = proj.ckpt.toUpperCase();
      }
    }

    if (titleEl) {
      if (animate && changed && !reduced) {
        scramble(titleEl, proj.title.toUpperCase(), { duration: 320, force: true });
        gsap.fromTo(
          titleEl,
          { fontStretch: '62%' },
          { fontStretch: '72%', duration: 0.45, ease: 'power3.out', overwrite: true }
        );
      } else {
        titleEl.textContent = proj.title.toUpperCase();
      }
    }

    if (kindEl) kindEl.textContent = proj.kind.toUpperCase();
    if (yearEl) yearEl.textContent = proj.year;
    if (creditEl) {
      creditEl.textContent = proj.credits ? proj.credits.toUpperCase() : '';
      creditEl.hidden = !proj.credits;
    }
    if (chartTypeEl) chartTypeEl.textContent = proj.chart?.label || 'METRIC';
    if (taglineEl) taglineEl.textContent = proj.tagline;

    if (stackPreviewEl) {
      stackPreviewEl.innerHTML = '';
      proj.stack.slice(0, 3).forEach((s, i) => {
        const li = document.createElement('li');
        const nameSpan = document.createElement('span');
        nameSpan.textContent = s.name;
        const idxSpan = document.createElement('span');
        idxSpan.style.color = 'var(--amber)';
        idxSpan.textContent = `0${i + 1}`;
        li.append(nameSpan, idxSpan);
        stackPreviewEl.appendChild(li);

        if (animate && changed && !reduced) {
          gsap.delayedCall(i * 0.04, () => scramble(nameSpan, s.name, { duration: 280, force: true }));
        }
      });
    }
  }

  function goTo(idx) {
    const clamped = Math.max(0, Math.min(projects.length - 1, idx));
    if (pinTrigger && !reduced && isDesktopViewport(900)) {
      const total = Math.max(1, projects.length - 1);
      const y = pinTrigger.start + (clamped / total) * (pinTrigger.end - pinTrigger.start);
      scrollTo(y, { duration: 0.65 });
    } else {
      renderActive(clamped, true);
    }
  }

  vfBtn?.addEventListener('click', () => onOpenCase?.(activeIdx, vfBtn));
  openBtn?.addEventListener('click', () => onOpenCase?.(activeIdx, openBtn));
  prevBtn?.addEventListener('click', () => goTo(activeIdx - 1));
  nextBtn?.addEventListener('click', () => goTo(activeIdx + 1));

  grid?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      goTo(activeIdx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goTo(activeIdx - 1);
    } else if (e.key === 'Enter' && e.target === grid) {
      e.preventDefault();
      onOpenCase?.(activeIdx, openBtn);
    }
  });

  renderActive(0, false);

  if (reduced) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const total = projects.length - 1;
    pinTrigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top top',
      end: () => `+=${projects.length * 70}%`,
      pin: true,
      pinSpacing: true,
      refreshPriority: 2,
      scrub: 0.35,
      anticipatePin: 1,
      snap: {
        snapTo: 1 / total,
        duration: { min: 0.18, max: 0.42 },
        delay: 0.08,
        ease: 'power2.out'
      },
      onUpdate: (self) => {
        const idx = Math.round(self.progress * total);
        if (idx !== activeIdx) renderActive(idx, true);
      }
    });

    return () => {
      pinTrigger?.kill();
      pinTrigger = null;
    };
  });
}
