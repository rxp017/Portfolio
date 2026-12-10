import { receipts, tour } from '../data/profile.js';
import { gsap, ScrollTrigger } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';

export function initReceipts() {
  const tallyEl = document.getElementById('receipts-tally');
  const feedEl = document.getElementById('printer-feed');
  const ledEl = document.getElementById('printer-led');
  const statusEl = document.getElementById('printer-status');
  const filtersEl = document.getElementById('receipt-filters');
  const itemsEl = document.getElementById('thermal-items');
  const subtotalEl = document.getElementById('thermal-subtotal');
  const totalEl = document.getElementById('thermal-total');

  if (!itemsEl) return;

  const reduced = prefersReducedMotion();

  const counts = {
    INTERNSHIP: receipts.filter((r) => r.type === 'INTERNSHIP').length,
    PROGRAM: receipts.filter((r) => r.type === 'PROGRAM').length,
    HACKATHON: tour.length,
    CERT: receipts.filter((r) => r.type === 'CERT').length,
    TOTAL: receipts.length
  };

  const maxCat = Math.max(counts.INTERNSHIP, counts.PROGRAM, counts.HACKATHON, counts.CERT, 1);

  if (tallyEl) {
    const minis = [
      { label: 'INTERNSHIPS', val: counts.INTERNSHIP },
      { label: 'PROGRAMS', val: counts.PROGRAM },
      { label: 'HACKATHONS', val: counts.HACKATHON },
      { label: 'CERTIFICATES', val: counts.CERT }
    ];

    tallyEl.innerHTML = `
      <span class="mono tally__kicker">VERIFIED CREDENTIAL LEDGER</span>
      <div class="tally__hero">
        <span id="tally-total-num" class="led tally__giant" data-target="${counts.TOTAL}">${reduced ? String(counts.TOTAL).padStart(2, '0') : '00'}</span>
        <span class="mono tally__unit">RECEIPTS ON FILE · ZERO ADJECTIVES</span>
      </div>
      <div class="tally__bars">
        ${minis
          .map((m) => {
            const pct = Math.round((m.val / maxCat) * 100);
            return `
              <div class="tally-row">
                <div class="tally-row__head">
                  <span class="mono">${m.label}</span>
                  <span class="led tally-row__num" data-target="${m.val}">${reduced ? String(m.val).padStart(2, '0') : '00'}</span>
                </div>
                <div class="tally-row__bar" data-pct="${pct}" style="width: ${reduced ? pct : 0}%"></div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    if (!reduced) {
      ScrollTrigger.create({
        trigger: tallyEl,
        start: 'top 82%',
        once: true,
        onEnter: () => {
          const totalNum = tallyEl.querySelector('#tally-total-num');
          if (totalNum) {
            const obj = { v: 0 };
            gsap.to(obj, {
              v: counts.TOTAL,
              duration: 0.85,
              ease: 'power2.out',
              onUpdate: () => {
                totalNum.textContent = String(Math.round(obj.v)).padStart(2, '0');
              }
            });
          }

          tallyEl.querySelectorAll('.tally-row__num').forEach((el, idx) => {
            const target = Number(el.dataset.target || 0);
            const obj = { v: 0 };
            gsap.to(obj, {
              v: target,
              delay: idx * 0.08,
              duration: 0.7,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = String(Math.round(obj.v)).padStart(2, '0');
              }
            });
          });

          tallyEl.querySelectorAll('.tally-row__bar').forEach((bar, idx) => {
            const pct = Number(bar.dataset.pct || 0);
            gsap.to(bar, {
              width: `${pct}%`,
              delay: 0.08 + idx * 0.08,
              duration: 0.75,
              ease: 'power3.out'
            });
          });
        }
      });
    }
  }

  let hasPrintedInitial = false;

  function buildItemNodes(filter = 'ALL') {
    const list = filter === 'ALL' ? receipts : receipts.filter((r) => r.type === filter);
    itemsEl.innerHTML = '';

    const nodes = list.map((item) => {
      const li = document.createElement('li');
      li.className = 'thermal-item';
      li.innerHTML = `
        <div class="thermal-item__row">
          <span class="thermal-item__main">${item.date} ${item.issuer}</span>
          <span class="thermal-item__dots" aria-hidden="true"></span>
          <span class="thermal-item__badge" aria-hidden="true">PRINTED</span>
          <span class="thermal-item__qty">1x</span>
        </div>
        <div class="thermal-item__sub">${item.title}</div>
        ${item.note ? `<div class="thermal-item__sub">${item.note}</div>` : ''}
      `;
      itemsEl.appendChild(li);
      return li;
    });

    if (subtotalEl) subtotalEl.textContent = `${list.length} ITEMS`;
    if (totalEl) totalEl.textContent = `${list.length} RECEIPTS`;
    return nodes;
  }

  function animatePrintLines(nodes) {
    if (reduced || !nodes.length) return;
    ledEl?.classList.add('is-printing');
    if (statusEl) statusEl.textContent = 'PRINTING...';

    gsap.fromTo(
      nodes,
      { opacity: 0, y: -6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.22,
        stagger: 0.07,
        ease: 'steps(4)',
        clearProps: 'transform,opacity',
        onComplete: () => {
          ledEl?.classList.remove('is-printing');
          if (statusEl) statusEl.textContent = 'READY · THERMAL PAPER';
        }
      }
    );
  }

  function applyFilter(filter) {
    if (reduced) {
      buildItemNodes(filter);
      ScrollTrigger.refresh();
      return;
    }

    const oldHeight = itemsEl.offsetHeight;
    gsap.to(itemsEl, {
      opacity: 0,
      duration: 0.16,
      ease: 'power2.in',
      onComplete: () => {
        const nodes = buildItemNodes(filter);
        const newHeight = itemsEl.offsetHeight;
        gsap.fromTo(
          itemsEl,
          { height: oldHeight, opacity: 1 },
          {
            height: newHeight,
            duration: 0.34,
            ease: 'power3.out',
            clearProps: 'height,opacity',
            onComplete: () => {
              ScrollTrigger.sort();
              ScrollTrigger.refresh();
            }
          }
        );
        animatePrintLines(nodes);
      }
    });
  }

  if (filtersEl) {
    filtersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.receipt-filter');
      if (!btn || btn.classList.contains('is-active')) return;
      const filter = btn.dataset.filter || 'ALL';
      filtersEl.querySelectorAll('.receipt-filter').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyFilter(filter);
    });
  }

  const initialNodes = buildItemNodes('ALL');

  if (!reduced && feedEl) {
    gsap.set(initialNodes, { opacity: 0 });
    ScrollTrigger.create({
      trigger: feedEl,
      start: 'top 82%',
      once: true,
      onEnter: () => {
        if (hasPrintedInitial) return;
        hasPrintedInitial = true;
        animatePrintLines(initialNodes);
      }
    });
  }
}
