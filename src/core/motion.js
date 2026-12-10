export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 900,
  xl: 1200
};

export function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchDevice() {
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

export function isDesktopViewport(min = BREAKPOINTS.lg) {
  return window.innerWidth >= min;
}

/**
 * Converts *italic* markers into <em class="em">...</em> (same display family, amber accent).
 */
export function renderEmText(raw) {
  const escaped = String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(/\*([^*]+)\*/g, '<em class="em">$1</em>');
}
