import { projects } from '../data/profile.js';
import { gsap, stopScroll, startScroll } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { pixelReveal } from '../fx/pixelReveal.js';
import { lockDetection, enhanceButtonRolls, bindMagnetic } from '../fx/interactions.js';
import { renderProjectChart } from './works/charts.js';
import { bindTooltip, hideTooltip } from './tooltips.js';

export function initCaseFile() {
  const overlay = document.getElementById('casefile');
  const body = document.getElementById('casefile-body');
  const gridEl = overlay?.querySelector('.casefile__grid');
  const codeEl = document.getElementById('casefile-code');
  const closeBtn = document.getElementById('casefile-close');
  const artPlate = document.getElementById('casefile-art-plate');
  const artCanvas = document.getElementById('casefile-canvas');
  const creditsEl = document.getElementById('casefile-credits');
  const linksEl = document.getElementById('casefile-links');
  const aliasEl = document.getElementById('casefile-alias');
  const titleEl = document.getElementById('casefile-title');
  const taglineEl = document.getElementById('casefile-tagline');
  const roleEl = document.getElementById('casefile-role');
  const yearEl = document.getElementById('casefile-year');
  const problemEl = document.getElementById('casefile-problem');
  const summaryEl = document.getElementById('casefile-summary');
  const archEl = document.getElementById('casefile-arch');
  const stackEl = document.getElementById('casefile-stack');
  const chartTitleEl = document.getElementById('casefile-chart-title');
  const badgeEl = document.getElementById('casefile-badge');
  const chartCanvas = document.getElementById('casefile-chart');
  const prevBtn = document.getElementById('casefile-prev');
  const nextBtn = document.getElementById('casefile-next');

  if (!overlay) return { open() {}, close() {} };

  const reduced = prefersReducedMotion();
  let activeIndex = 0;
  let activeChart = null;
  let isOpen = false;
  let returnFocusEl = null;
  let cancelReveal = null;

  function destroyChart() {
    if (activeChart) {
      activeChart.destroy();
      activeChart = null;
    }
  }

  function animateContentEnter() {
    if (reduced) return;
    const blocks = overlay.querySelectorAll('.casefile__right > *');
    gsap.fromTo(
      blocks,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.055,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      }
    );

    // Count up architecture Doto numbers 00 -> 0N
    const archNums = overlay.querySelectorAll('.casefile__arch-num');
    archNums.forEach((el, i) => {
      const target = i + 1;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 0.45,
        delay: 0.25 + i * 0.06,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = String(Math.round(obj.v)).padStart(2, '0');
        },
        onComplete: () => {
          el.textContent = String(target).padStart(2, '0');
        }
      });
    });
  }

  async function populate(idx, isSwitch = false) {
    activeIndex = (idx + projects.length) % projects.length;
    const proj = projects[activeIndex];

    if (isSwitch && !reduced && gridEl) {
      await new Promise((resolve) => {
        gsap.to(gridEl, {
          opacity: 0.35,
          filter: 'blur(2px)',
          duration: 0.12,
          ease: 'power2.in',
          onComplete: resolve
        });
      });
    }

    destroyChart();
    hideTooltip();

    codeEl.textContent = `CASE FILE · ${proj.ckpt.toUpperCase()}`;

    if (cancelReveal) cancelReveal();
    if (artCanvas) {
      artCanvas.setAttribute('aria-label', `${proj.title} studio prop`);
      cancelReveal = pixelReveal(artCanvas, proj.image, { instant: reduced });
    }
    if (artPlate && proj.detect) {
      lockDetection(artPlate, proj.detect, { instant: reduced });
    }

    if (proj.credits) {
      creditsEl.textContent = `ATTRIBUTION: ${proj.credits}`;
      creditsEl.hidden = false;
    } else {
      creditsEl.hidden = true;
    }

    aliasEl.textContent = proj.alias || proj.kind;
    titleEl.textContent = proj.title;
    taglineEl.textContent = proj.tagline;
    roleEl.textContent = proj.role;
    yearEl.textContent = `${proj.year} · ${proj.kind}`;
    problemEl.textContent = proj.problem;
    summaryEl.textContent = proj.summary;

    archEl.innerHTML = '';
    proj.architecture.forEach((line, i) => {
      const li = document.createElement('li');
      const numLabel = reduced ? `0${i + 1}` : '00';
      li.innerHTML = `<span class="led casefile__arch-num">${numLabel}</span><span>${line}</span>`;
      archEl.appendChild(li);
    });

    stackEl.innerHTML = '';
    proj.stack.forEach((node) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'stack-chip';
      chip.textContent = node.name;
      bindTooltip(chip, node.note);
      stackEl.appendChild(chip);
    });

    linksEl.innerHTML = '';
    if (proj.links?.live) {
      const a = document.createElement('a');
      a.href = proj.links.live;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn--amber btn--sm';
      a.textContent = 'LIVE DEMO ↗';
      linksEl.appendChild(a);
    }
    if (proj.links?.repo) {
      const a = document.createElement('a');
      a.href = proj.links.repo;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn btn--ink btn--sm';
      a.textContent = `${(proj.links.repoLabel || 'GITHUB REPO').toUpperCase()} ↗`;
      linksEl.appendChild(a);
    }
    if (!proj.links?.live && !proj.links?.repo) {
      const span = document.createElement('span');
      span.className = 'mono';
      span.style.color = 'var(--muted-on-paper)';
      span.textContent = 'PRIVATE / RESEARCH BUILD · WALKTHROUGH ON REQUEST';
      linksEl.appendChild(span);
    }

    enhanceButtonRolls(linksEl);
    linksEl.querySelectorAll('.btn').forEach((b) => bindMagnetic(b));

    chartTitleEl.textContent = proj.chart?.title || '';
    badgeEl.hidden = !proj.chart?.illustrative;

    if (body) body.scrollTop = 0;

    if (isSwitch && !reduced && gridEl) {
      gsap.to(gridEl, {
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.2,
        ease: 'power2.out',
        clearProps: 'filter,opacity'
      });
    }

    animateContentEnter();

    if (proj.chart) {
      activeChart = await renderProjectChart(chartCanvas, proj.chart);
    }
  }

  function open(indexOrId, triggerEl = null) {
    const idx =
      typeof indexOrId === 'number'
        ? indexOrId
        : Math.max(0, projects.findIndex((p) => p.id === indexOrId));

    returnFocusEl = triggerEl || document.activeElement;
    overlay.hidden = false;
    overlay.classList.remove('is-closing');
    isOpen = true;
    stopScroll();
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    populate(idx, false);
    closeBtn?.focus();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    hideTooltip();
    overlay.classList.add('is-closing');
    overlay.classList.remove('is-open');
    startScroll();

    window.setTimeout(() => {
      if (!isOpen) {
        overlay.hidden = true;
        overlay.classList.remove('is-closing');
        destroyChart();
      }
    }, 480);

    if (returnFocusEl && typeof returnFocusEl.focus === 'function') {
      returnFocusEl.focus();
    }
  }

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => populate(activeIndex - 1, true));
  nextBtn?.addEventListener('click', () => populate(activeIndex + 1, true));

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      const focusables = overlay.querySelectorAll('button:not([disabled]), a[href]');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { open, close };
}
