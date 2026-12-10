import { scramble } from '../fx/scramble.js';

/**
 * Subtle personality details:
 * 1. Tab visibility title swap ("Cache is warm. Come back.")
 * 2. 25s idle in hero scrambles HUD layer label to "STILL THERE? MODEL IS WARM."
 */
export function initDelight({ getTunnelCtrl } = {}) {
  const originalTitle = document.title;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.title = 'Cache is warm. Come back.';
    } else {
      document.title = originalTitle;
    }
  });

  let idleTimer = null;
  let nudged = false;

  const resetIdle = () => {
    if (nudged) {
      nudged = false;
      getTunnelCtrl?.()?.restoreHudLayer?.();
    }
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      const ctrl = getTunnelCtrl?.();
      if (!ctrl || !ctrl.isInHero?.()) return;
      const hudLabel = document.getElementById('fp-hud-layer');
      if (hudLabel) {
        nudged = true;
        scramble(hudLabel, 'STILL THERE? MODEL IS WARM.', { duration: 420, force: true });
      }
    }, 25000);
  };

  ['pointermove', 'keydown', 'wheel', 'touchstart', 'click'].forEach((ev) => {
    window.addEventListener(ev, resetIdle, { passive: true });
  });

  resetIdle();
}
