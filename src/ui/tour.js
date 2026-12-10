import { tour, profile } from '../data/profile.js';
import { gsap, ScrollTrigger, addFrameListener, getScrollVelocity } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';
import { lockDetection } from '../fx/interactions.js';

export function initTour() {
  const section = document.getElementById('tour');
  const listEl = document.getElementById('tour-dates');
  const titleEl = document.getElementById('tour-heading');
  const lanyardEl = document.getElementById('tour-lanyard');
  const lanyardPlate = lanyardEl?.querySelector('.halftone__plate');
  if (!listEl) return;

  const reduced = prefersReducedMotion();
  const finePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  listEl.innerHTML = '';
  const rows = [];

  tour.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'tour-row';
    li.innerHTML = `
      <span class="led tour-row__date">${item.date}</span>
      <span class="tour-row__event">${item.event}</span>
      <span class="mono tour-row__host">${item.host}</span>
      <span class="tour-row__stamp">ATTENDED</span>
    `;
    listEl.appendChild(li);
    rows.push(li);
  });

  // Detection bbox on lanyard
  if (lanyardPlate && profile.detect?.lanyard) {
    if (reduced) {
      lockDetection(lanyardPlate, profile.detect.lanyard, { instant: true });
    } else {
      ScrollTrigger.create({
        trigger: lanyardEl,
        start: 'top 84%',
        once: true,
        onEnter: () => lockDetection(lanyardPlate, profile.detect.lanyard)
      });
    }
  }

  if (reduced) return;

  // Staggered rows + ATTENDED stamp thunk (scale 1.5 -> 1, rotate -8 -> -3)
  ScrollTrigger.create({
    trigger: listEl,
    start: 'top 82%',
    once: true,
    onEnter: () => {
      gsap.from(rows, {
        y: 22,
        opacity: 0,
        duration: 0.45,
        stagger: 0.055,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });

      const stamps = rows.map((r) => r.querySelector('.tour-row__stamp')).filter(Boolean);
      gsap.fromTo(
        stamps,
        { scale: 1.5, rotate: -8, opacity: 0 },
        {
          scale: 1,
          rotate: -3,
          opacity: 1,
          duration: 0.34,
          delay: 0.16,
          stagger: 0.055,
          ease: 'back.out(2.2)',
          clearProps: 'transform,opacity'
        }
      );
    }
  });

  // Poster title letterpress char jitter on hover (fine pointer)
  if (titleEl && finePointer) {
    titleEl.addEventListener('pointerenter', () => {
      const chars = titleEl.querySelectorAll('.split-line-mask div, .split-line-mask span');
      if (!chars.length) return;
      chars.forEach((ch) => {
        const dy = ((Math.random() - 0.5) * 6).toFixed(1);
        const rot = ((Math.random() - 0.5) * 4).toFixed(1);
        gsap.to(ch, {
          y: Number(dy),
          rotate: Number(rot),
          duration: 0.22,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });
    });
    titleEl.addEventListener('pointerleave', () => {
      const chars = titleEl.querySelectorAll('.split-line-mask div, .split-line-mask span');
      if (!chars.length) return;
      gsap.to(chars, { y: 0, rotate: 0, duration: 0.32, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
    });
  }

  // Lanyard swings with scroll velocity + hover pendulum from top-center
  if (lanyardEl && section) {
    let visible = false;
    let angle = 3;
    let hoverSwing = 0;

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
        },
        { rootMargin: '100px' }
      );
      io.observe(section);
    }

    if (finePointer) {
      lanyardEl.addEventListener('pointerenter', () => {
        hoverSwing = 8;
        gsap.to(
          { v: 8 },
          {
            v: 0,
            duration: 0.9,
            ease: 'elastic.out(1, 0.35)',
            onUpdate() {
              hoverSwing = this.targets()[0].v;
            }
          }
        );
      });
    }

    addFrameListener(() => {
      if (!visible) return;
      const vel = getScrollVelocity();
      const target = 3 + Math.max(-10, Math.min(10, vel * 0.14)) + hoverSwing;
      angle += (target - angle) * 0.12;
      lanyardEl.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    });
  }
}
