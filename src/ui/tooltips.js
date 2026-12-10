import { computePosition, offset, flip, shift, arrow, autoUpdate } from '@floating-ui/dom';

let tooltipEl = null;
let textEl = null;
let arrowEl = null;
let cleanupAuto = null;
let activeRef = null;

function ensureElements() {
  if (!tooltipEl) {
    tooltipEl = document.getElementById('floating-tooltip');
    textEl = document.getElementById('floating-tooltip-text');
    arrowEl = document.getElementById('floating-tooltip-arrow');
  }
}

export function showTooltip(ref, content) {
  ensureElements();
  if (!tooltipEl || !textEl || !content) return;

  if (cleanupAuto) {
    cleanupAuto();
    cleanupAuto = null;
  }

  activeRef = ref;
  textEl.textContent = content;
  tooltipEl.hidden = false;
  ref.setAttribute('aria-describedby', 'floating-tooltip');

  const update = () => {
    computePosition(ref, tooltipEl, {
      placement: 'top',
      strategy: 'fixed',
      middleware: [
        offset(10),
        flip(),
        shift({ padding: 10 }),
        arrow({ element: arrowEl, padding: 6 })
      ]
    }).then(({ x, y, placement, middlewareData }) => {
      Object.assign(tooltipEl.style, {
        left: `${Math.round(x)}px`,
        top: `${Math.round(y)}px`
      });

      const { x: arrowX, y: arrowY } = middlewareData.arrow || {};
      const side = placement.split('-')[0];
      const staticSide = {
        top: 'bottom',
        right: 'left',
        bottom: 'top',
        left: 'right'
      }[side];

      Object.assign(arrowEl.style, {
        left: arrowX != null ? `${arrowX}px` : '',
        top: arrowY != null ? `${arrowY}px` : '',
        right: '',
        bottom: '',
        [staticSide]: '-5px'
      });
    });
  };

  cleanupAuto = autoUpdate(ref, tooltipEl, update);
}

export function hideTooltip() {
  ensureElements();
  if (cleanupAuto) {
    cleanupAuto();
    cleanupAuto = null;
  }
  if (activeRef) {
    activeRef.removeAttribute('aria-describedby');
    activeRef = null;
  }
  if (tooltipEl) {
    tooltipEl.hidden = true;
  }
}

export function bindTooltip(el, text) {
  if (!el || !text) return;
  el.addEventListener('mouseenter', () => showTooltip(el, text));
  el.addEventListener('mouseleave', hideTooltip);
  el.addEventListener('focus', () => showTooltip(el, text));
  el.addEventListener('blur', hideTooltip);
}

export function initTooltipsGlobal() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTooltip();
  });
}
