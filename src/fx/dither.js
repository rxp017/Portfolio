import { addFrameListener } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';

const instances = new Set();

function parseHex(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Cursor-reactive halftone "neural activation" dot-grid canvas.
 * Runs exclusively inside the single GSAP ticker and sleeps when inactive or offscreen.
 */
export function createDither(canvas, opts = {}) {
  if (!canvas) return null;

  const spacing = opts.spacing ?? 11;
  const baseRGB = parseHex(opts.dot ?? '#262622');
  const hotRGB = parseHex(opts.hot ?? '#FFB21A');
  const host = opts.host ?? canvas.parentElement ?? canvas;
  const reduced = prefersReducedMotion();

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let grid = new Float32Array(0);
  let dirty = true;
  let visible = true;

  function resize() {
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = w;
    height = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(w / spacing) + 1;
    rows = Math.ceil(h / spacing) + 1;
    grid = new Float32Array(cols * rows);
    dirty = true;
    draw(true);
  }

  function splatLocal(lx, ly, radius = 74, amount = 0.9) {
    if (reduced || !cols || !rows) return;
    const rCells = Math.ceil(radius / spacing);
    const cx = Math.floor(lx / spacing);
    const cy = Math.floor(ly / spacing);
    const invTwoSigmaSq = 1 / (2 * (radius * 0.48) * (radius * 0.48));

    const x0 = Math.max(0, cx - rCells);
    const x1 = Math.min(cols - 1, cx + rCells);
    const y0 = Math.max(0, cy - rCells);
    const y1 = Math.min(rows - 1, cy + rCells);

    for (let gy = y0; gy <= y1; gy++) {
      const dy = gy * spacing - ly;
      const rowOffset = gy * cols;
      for (let gx = x0; gx <= x1; gx++) {
        const dx = gx * spacing - lx;
        const d2 = dx * dx + dy * dy;
        if (d2 > radius * radius) continue;
        const gain = amount * Math.exp(-d2 * invTwoSigmaSq);
        const idx = rowOffset + gx;
        const next = grid[idx] + gain;
        grid[idx] = next > 1 ? 1 : next;
      }
    }
    dirty = true;
  }

  function draw(forceStatic = false) {
    ctx.clearRect(0, 0, width, height);
    let maxVal = 0;

    for (let gy = 0; gy < rows; gy++) {
      const py = gy * spacing + spacing * 0.5;
      const rowOffset = gy * cols;
      for (let gx = 0; gx < cols; gx++) {
        const idx = rowOffset + gx;
        let a = grid[idx];
        if (!forceStatic && a > 0.001) {
          a *= 0.93;
          if (a < 0.006) a = 0;
          grid[idx] = a;
        }
        if (a > maxVal) maxVal = a;

        const r = 0.85 + a * 2.45;
        if (a <= 0.01) {
          ctx.fillStyle = `rgb(${baseRGB[0]},${baseRGB[1]},${baseRGB[2]})`;
        } else {
          const cr = Math.round(baseRGB[0] + (hotRGB[0] - baseRGB[0]) * a);
          const cg = Math.round(baseRGB[1] + (hotRGB[1] - baseRGB[1]) * a);
          const cb = Math.round(baseRGB[2] + (hotRGB[2] - baseRGB[2]) * a);
          ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        }

        const px = gx * spacing + spacing * 0.5;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
    }

    dirty = maxVal > 0.01;
  }

  function onPointerMove(e) {
    if (!visible || reduced) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Map viewport client coords proportionally into canvas local space (handles 3D scaled host!)
    const lx = ((e.clientX - rect.left) / rect.width) * width;
    const ly = ((e.clientY - rect.top) / rect.height) * height;
    if (lx < -80 || lx > width + 80 || ly < -80 || ly > height + 80) return;
    splatLocal(lx, ly, 76, 0.85);
  }

  host.addEventListener('pointermove', onPointerMove, { passive: true });

  const ro = new ResizeObserver(() => resize());
  ro.observe(host);

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px' }
    );
    io.observe(host);
  }

  const unsub = addFrameListener(() => {
    if (reduced || !visible || !dirty) return;
    draw(false);
  });

  resize();

  const api = {
    burst(normX = 0.5, normY = 0.5) {
      if (!visible) return;
      splatLocal(normX * width, normY * height, 125, 1.0);
    },
    destroy() {
      unsub();
      ro.disconnect();
      io?.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      instances.delete(api);
    }
  };

  instances.add(api);
  return api;
}

export function burstVisibleDithers(normX = 0.5, normY = 0.5) {
  for (const inst of instances) {
    inst.burst(normX, normY);
  }
}
