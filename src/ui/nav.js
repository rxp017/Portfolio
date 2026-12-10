import { DateTime } from 'luxon';
import { chapters, profile } from '../data/profile.js';
import { gsap, ScrollTrigger, addFrameListener, scrollTo, stopScroll, startScroll } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { scramble } from '../fx/scramble.js';
import { toastCopied } from './alerts.js';

const MAX_CTX = 128;

export function initNav() {
  const nav = document.getElementById('site-nav');
  const indexEl = document.getElementById('nav-index');
  const chapterEl = document.getElementById('nav-chapter');
  const ctxEl = document.getElementById('nav-ctx');
  const stripEl = document.getElementById('nav-ctx-strip');
  const burger = document.getElementById('nav-burger');
  const menu = document.getElementById('nav-menu');
  const menuList = document.getElementById('nav-menu-list');
  const menuIst = document.getElementById('menu-ist');
  const menuAvail = document.getElementById('menu-avail');
  const menuCopyBtn = document.getElementById('menu-copy-email');

  if (!nav) return { setActiveChapter() {} };

  const reduced = prefersReducedMotion();
  let menuOpen = false;
  let activeCode = '01';
  let cellCount = window.innerWidth <= 700 ? 32 : 64;
  let cellNodes = [];
  let lastFilled = -1;
  let lastCtxVal = -1;

  if (menuAvail) menuAvail.textContent = profile.availability.label;

  function jumpToChapter(id) {
    const target = document.getElementById(id);
    if (!target) return;
    if (id === 'home') {
      scrollTo(0, { duration: 1.05 });
    } else if (id === 'work' || id === 'training') {
      scrollTo(target, { duration: 1.05, offset: 0 });
    } else {
      scrollTo(target, { duration: 1.05, offset: -76 });
    }
  }

  function buildStrip() {
    if (!stripEl) return;
    cellCount = window.innerWidth <= 700 ? 32 : 64;
    stripEl.style.setProperty('--cells', String(cellCount));
    stripEl.innerHTML = '';
    cellNodes = [];

    // Compute boundary indices evenly spaced for 7 chapters
    const boundaryMap = new Map();
    chapters.forEach((ch, idx) => {
      const pos = Math.min(
        cellCount - 1,
        Math.round((idx / chapters.length) * cellCount)
      );
      boundaryMap.set(pos, ch);
    });

    for (let i = 0; i < cellCount; i++) {
      const boundary = boundaryMap.get(i);
      if (boundary) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctx-cell ctx-cell--mark';
        btn.title = `${boundary.code} · ${boundary.title}`;
        btn.setAttribute('aria-label', `Jump to ${boundary.code} ${boundary.title}`);
        btn.dataset.cursor = `${boundary.code} ${boundary.title}`;
        btn.addEventListener('click', () => jumpToChapter(boundary.id));
        stripEl.appendChild(btn);
        cellNodes.push(btn);
      } else {
        const span = document.createElement('span');
        span.className = 'ctx-cell';
        span.setAttribute('aria-hidden', 'true');
        stripEl.appendChild(span);
        cellNodes.push(span);
      }
    }

    lastFilled = -1;
  }

  buildStrip();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nextCount = window.innerWidth <= 700 ? 32 : 64;
      if (nextCount !== cellCount) buildStrip();
    }, 180);
  });

  // Build full-screen chapter menu with masked inner row wraps + hover amber clip sweep
  const menuRows = [];
  if (menuList) {
    menuList.innerHTML = '';
    chapters.forEach((ch) => {
      const li = document.createElement('li');
      li.className = 'nav-menu__item';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-menu__link';
      btn.dataset.target = ch.id;
      btn.innerHTML = `
        <span class="nav-menu__row-inner">
          <span class="led nav-menu__code">${ch.code}</span>
          <span class="nav-menu__title">${ch.title}</span>
          <span class="mono nav-menu__meta">${ch.meta}</span>
        </span>
      `;
      const metaEl = btn.querySelector('.nav-menu__meta');
      btn.addEventListener('pointerenter', () => {
        if (!reduced && metaEl) scramble(metaEl, ch.meta, { duration: 280 });
      });
      btn.addEventListener('click', () => {
        closeMenu();
        jumpToChapter(ch.id);
      });
      li.appendChild(btn);
      menuList.appendChild(li);
      menuRows.push(btn.querySelector('.nav-menu__row-inner'));
    });
  }

  // Brand return-to-top
  nav.querySelectorAll('[data-scroll-to]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (menuOpen) closeMenu();
      scrollTo(0, { duration: 1.0 });
    });
  });

  // Copy email from menu
  menuCopyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
    } catch {
      /* fallback ignored */
    }
    toastCopied(profile.links.email);
  });

  function openMenu() {
    if (!menu || menuOpen) return;
    menuOpen = true;
    menu.hidden = false;
    nav.classList.add('menu-open');
    burger?.setAttribute('aria-expanded', 'true');
    burger?.setAttribute('aria-label', 'Close chapter menu');
    stopScroll();
    void menu.offsetWidth;
    menu.classList.add('is-open');

    if (!reduced && menuRows.length) {
      gsap.fromTo(
        menuRows,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.06,
          delay: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        }
      );
    }

    const firstBtn = menu.querySelector('button');
    firstBtn?.focus();
  }

  function closeMenu() {
    if (!menu || !menuOpen) return;
    menuOpen = false;
    nav.classList.remove('menu-open');
    menu.classList.remove('is-open');
    burger?.setAttribute('aria-expanded', 'false');
    burger?.setAttribute('aria-label', 'Open chapter menu');
    startScroll();
    window.setTimeout(() => {
      if (!menuOpen) menu.hidden = true;
    }, 520);
    burger?.focus();
  }

  burger?.addEventListener('click', () => {
    if (menuOpen) closeMenu();
    else openMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (menuOpen && e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
    }
  });

  function setActiveChapter(code, title) {
    if (code === activeCode) return;
    activeCode = code;
    if (indexEl) indexEl.textContent = code;
    if (chapterEl) scramble(chapterEl, title, { duration: 320, force: true });
  }

  // Track active section via ScrollTrigger
  chapters.forEach((ch) => {
    const el = document.getElementById(ch.id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 46%',
      end: 'bottom 46%',
      onEnter: () => setActiveChapter(ch.code, ch.title),
      onEnterBack: () => setActiveChapter(ch.code, ch.title)
    });
  });

  // Update context-window cell strip inside single ticker; only mutate classes when filled count changes
  addFrameListener(() => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));

    const ctxVal = Math.round(p * MAX_CTX);
    if (ctxVal !== lastCtxVal && ctxEl) {
      lastCtxVal = ctxVal;
      ctxEl.textContent = `CTX ${String(ctxVal).padStart(3, '0')}/${MAX_CTX}`;
    }

    const filled = Math.max(1, Math.round(p * cellCount));
    if (filled !== lastFilled && cellNodes.length) {
      lastFilled = filled;
      const headIdx = Math.min(cellCount - 1, filled - 1);
      for (let i = 0; i < cellCount; i++) {
        const node = cellNodes[i];
        node.classList.toggle('is-filled', i < filled);
        node.classList.toggle('is-head', i === headIdx);
      }
    }
  });

  // Live Hyderabad IST clock via Luxon
  function tickClock() {
    if (!menuIst) return;
    const now = DateTime.now().setZone(profile.timezone);
    menuIst.textContent = `HYDERABAD ${now.toFormat('HH:mm:ss')} IST`;
  }
  tickClock();
  window.setInterval(tickClock, 1000);

  return { setActiveChapter };
}
