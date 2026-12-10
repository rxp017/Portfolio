/**
 * Rolling 90-frame FPS monitor that steps quality down when sustained framerate drops.
 * Never upgrades back during a session to prevent oscillation.
 */
export class PerfMonitor {
  constructor({ onTierLow, onDisableNodes }) {
    this.onTierLow = onTierLow;
    this.onDisableNodes = onDisableNodes;
    this.samples = [];
    this.maxSamples = 90;
    this.lastTime = performance.now();
    this.lowSince = null;
    this.veryLowSince = null;
    this.tier = 'high';
    this.nodesDisabled = false;
  }

  tick(nowMs) {
    const dt = nowMs - this.lastTime;
    this.lastTime = nowMs;
    if (dt <= 0 || dt > 250) return;

    const fps = 1000 / dt;
    this.samples.push(fps);
    if (this.samples.length > this.maxSamples) this.samples.shift();
    if (this.samples.length < 45) return;

    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;

    if (this.tier === 'high') {
      if (avg < 50) {
        if (this.lowSince === null) this.lowSince = nowMs;
        if (nowMs - this.lowSince >= 2000) {
          this.tier = 'low';
          this.lowSince = null;
          this.samples.length = 0;
          this.onTierLow?.();
        }
      } else {
        this.lowSince = null;
      }
    } else if (!this.nodesDisabled) {
      if (avg < 40) {
        if (this.veryLowSince === null) this.veryLowSince = nowMs;
        if (nowMs - this.veryLowSince >= 2000) {
          this.nodesDisabled = true;
          this.veryLowSince = null;
          this.onDisableNodes?.();
        }
      } else {
        this.veryLowSince = null;
      }
    }
  }
}
