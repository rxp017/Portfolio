import { addFrameListener } from '../core/loop.js';
import { prefersReducedMotion } from '../core/motion.js';

const BLOCK_STEPS = [48, 32, 20, 12, 6, 3, 1];
const imageCache = new Map();
const activeCancels = new WeakMap();

function loadImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

function drawCover(ctx, img, w, h, blockSize) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * 0.5;
  }

  ctx.clearRect(0, 0, w, h);

  if (blockSize <= 1) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return;
  }

  const tinyW = Math.max(2, Math.round(w / blockSize));
  const tinyH = Math.max(2, Math.round(h / blockSize));

  const off = document.createElement('canvas');
  off.width = tinyW;
  off.height = tinyH;
  const octx = off.getContext('2d');
  octx.imageSmoothingEnabled = true;
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, tinyW, tinyH);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, tinyW, tinyH, 0, 0, w, h);
}

/**
 * Diffusion-style pixel-block denoising reveal scheduled strictly on the shared GSAP ticker.
 * Steps down [48, 32, 20, 12, 6, 3, 1] over ~520ms, DPR clamped <= 2.
 */
export function pixelReveal(canvas, imgSrc, opts = {}) {
  if (!canvas || !imgSrc) return () => {};

  const prevCancel = activeCancels.get(canvas);
  if (prevCancel) prevCancel();

  let cancelled = false;
  let unsub = null;

  const cancel = () => {
    cancelled = true;
    if (unsub) {
      unsub();
      unsub = null;
    }
  };
  activeCancels.set(canvas, cancel);

  const reduced = prefersReducedMotion() || Boolean(opts.instant);
  const totalDurationMs = opts.duration ?? 520;
  const stepIntervalMs = totalDurationMs / BLOCK_STEPS.length;

  loadImage(imgSrc)
    .then((img) => {
      if (cancelled) return;
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(120, Math.round(rect.width || canvas.clientWidth || 360));
      const cssH = Math.max(120, Math.round(rect.height || canvas.clientHeight || 360));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (reduced) {
        drawCover(ctx, img, cssW, cssH, 1);
        opts.onStep?.(1, BLOCK_STEPS.length, 1);
        opts.onComplete?.();
        return;
      }

      let stepIdx = 0;
      let elapsedMs = 0;

      // Render coarsest block immediately
      drawCover(ctx, img, cssW, cssH, BLOCK_STEPS[0]);
      opts.onStep?.(BLOCK_STEPS.length, BLOCK_STEPS.length, BLOCK_STEPS[0]);

      unsub = addFrameListener((_t, deltaTime) => {
        if (cancelled) {
          cancel();
          return;
        }
        elapsedMs += Math.min(deltaTime || 16.67, 64);
        const nextIdx = Math.min(BLOCK_STEPS.length - 1, Math.floor(elapsedMs / stepIntervalMs));
        if (nextIdx > stepIdx) {
          stepIdx = nextIdx;
          const block = BLOCK_STEPS[stepIdx];
          drawCover(ctx, img, cssW, cssH, block);
          const remaining = BLOCK_STEPS.length - stepIdx;
          opts.onStep?.(remaining, BLOCK_STEPS.length, block);
          if (stepIdx >= BLOCK_STEPS.length - 1) {
            cancel();
            opts.onComplete?.();
          }
        }
      });
    })
    .catch(() => {
      opts.onComplete?.();
    });

  return cancel;
}
