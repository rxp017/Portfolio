import * as THREE from 'three';
import { addFrameListener } from '../core/loop.js';

/**
 * Sum of 4 Gaussians (1 deep global minimum, 2 local minima, 1 ridge) + gentle sine.
 */
function lossSurface(x, z) {
  const globalMin = -2.35 * Math.exp(-((x - 1.15) ** 2 + (z - 0.85) ** 2) / 3.4);
  const localA = -1.15 * Math.exp(-((x + 2.2) ** 2 + (z - 1.5) ** 2) / 2.2);
  const localB = -0.95 * Math.exp(-((x - 1.8) ** 2 + (z + 2.1) ** 2) / 2.4);
  const ridge = 1.25 * Math.exp(-((x + 0.6) ** 2 + (z + 0.7) ** 2) / 2.8);
  const wave = 0.12 * Math.sin(x * 0.9) * Math.cos(z * 0.9);
  return 1.85 + globalMin + localA + localB + ridge + wave;
}

function gradLoss(x, z) {
  const eps = 0.01;
  const dx = (lossSurface(x + eps, z) - lossSurface(x - eps, z)) / (2 * eps);
  const dz = (lossSurface(x, z + eps) - lossSurface(x, z - eps)) / (2 * eps);
  return [dx, dz];
}

function computeDescentPath(steps = 200) {
  const pts = [];
  let x = -3.3;
  let z = -3.1;
  let vx = 0;
  let vz = 0;
  const lr = 0.055;
  const beta = 0.86;

  for (let i = 0; i <= steps; i++) {
    const y = lossSurface(x, z);
    pts.push({ x, y, z });
    const [gx, gz] = gradLoss(x, z);
    // Slight nudge toward global basin past ridge
    const guideX = (1.15 - x) * 0.04;
    const guideZ = (0.85 - z) * 0.04;
    vx = beta * vx - lr * (gx - guideX);
    vz = beta * vz - lr * (gz - guideZ);
    x = Math.max(-4.4, Math.min(4.4, x + vx));
    z = Math.max(-4.4, Math.min(4.4, z + vz));
  }
  return pts;
}

export function createLossLandscape(canvas, host, opts = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });

  if (!renderer.getContext()) {
    renderer.dispose();
    throw new Error('WebGL context unavailable');
  }

  renderer.setClearColor(0x000000, 0);

  const onContextLost = (e) => {
    e.preventDefault();
    opts.onLost?.();
  };
  canvas.addEventListener('webglcontextlost', onContextLost, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const baseRadius = 15.5;
  const baseElevation = 8.4;

  // 1. Displaced 72x72 loss surface wireframe in ink (#0E0E0C)
  const planeGeo = new THREE.PlaneGeometry(10, 10, 72, 72);
  planeGeo.rotateX(-Math.PI / 2);
  const pos = planeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, lossSurface(x, z));
  }
  planeGeo.computeVertexNormals();

  const wireGeo = new THREE.WireframeGeometry(planeGeo);
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x0e0e0c,
    transparent: true,
    opacity: 0.44
  });
  const wireframe = new THREE.LineSegments(wireGeo, wireMat);
  scene.add(wireframe);

  // 2. Precomputed 200-step momentum gradient-descent trajectory
  const path = computeDescentPath(200);
  const rawMin = Math.min(...path.map((p) => p.y));
  const rawMax = Math.max(...path.map((p) => p.y));

  // Thin guide line underneath the instanced bead trail
  const trailPositions = new Float32Array(path.length * 3);
  path.forEach((p, idx) => {
    trailPositions[idx * 3] = p.x;
    trailPositions[idx * 3 + 1] = p.y + 0.1;
    trailPositions[idx * 3 + 2] = p.z;
  });

  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeo.setDrawRange(0, 2);
  const trailMat = new THREE.LineBasicMaterial({
    color: 0xffb21a,
    transparent: true,
    opacity: 0.5
  });
  const trailLine = new THREE.Line(trailGeo, trailMat);
  scene.add(trailLine);

  // Instanced amber sphere beads (201 points) for bold visible trail in WebGL
  const beadGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xffb21a });
  const trailBeads = new THREE.InstancedMesh(beadGeo, beadMat, path.length);
  const dummy = new THREE.Object3D();
  path.forEach((p, idx) => {
    dummy.position.set(p.x, p.y + 0.1, p.z);
    dummy.updateMatrix();
    trailBeads.setMatrixAt(idx, dummy.matrix);
  });
  trailBeads.instanceMatrix.needsUpdate = true;
  trailBeads.count = 1;
  scene.add(trailBeads);

  // 3. Amber descent sphere + crisp ink target ring
  const ballGeo = new THREE.SphereGeometry(0.26, 20, 20);
  const ballMat = new THREE.MeshBasicMaterial({ color: 0xffb21a });
  const ball = new THREE.Mesh(ballGeo, ballMat);
  scene.add(ball);

  const ringGeo = new THREE.RingGeometry(0.32, 0.4, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x0e0e0c,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  scene.add(ring);

  let targetT = 0;
  let curT = 0;
  let ballBaseY = path[0].y + 0.24;
  let active = false;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  function resize() {
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.position.set(Math.cos(0.72) * baseRadius, baseElevation, Math.sin(0.72) * baseRadius);
    camera.lookAt(0, 0.4, 0);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(host);

  function onPointerMove(e) {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  function updateBall(t) {
    const clamped = Math.max(0, Math.min(1, t));
    const idxF = clamped * (path.length - 1);
    const i0 = Math.floor(idxF);
    const i1 = Math.min(path.length - 1, i0 + 1);
    const frac = idxF - i0;

    const p0 = path[i0];
    const p1 = path[i1];
    const bx = p0.x + (p1.x - p0.x) * frac;
    const by = p0.y + (p1.y - p0.y) * frac;
    const bz = p0.z + (p1.z - p0.z) * frac;

    ballBaseY = by + 0.24;
    ball.position.set(bx, ballBaseY, bz);
    ring.position.set(bx, by + 0.05, bz);
    trailGeo.setDrawRange(0, Math.max(2, i1 + 1));
    trailBeads.count = Math.max(1, i1 + 1);

    // Map raw height into crisp 2.314 -> 0.041 loss scale
    const norm = (by - rawMin) / Math.max(0.001, rawMax - rawMin);
    const displayLoss = 0.041 + norm * (2.314 - 0.041);
    return { loss: displayLoss, step: Math.round(idxF) };
  }

  updateBall(0);
  // Render one crisp initial frame immediately, even before active toggle
  resize();

  const unsub = addFrameListener((time) => {
    if (!active) return;

    curT += (targetT - curT) * 0.12;
    updateBall(curT);
    ball.position.y = ballBaseY + Math.sin(time * 3) * 0.04;

    smoothX += (pointerX - smoothX) * 0.06;
    smoothY += (pointerY - smoothY) * 0.06;

    const angle = 0.72 + Math.sin(time * 0.22) * 0.08 + smoothX * 0.16;
    camera.position.set(
      Math.cos(angle) * baseRadius,
      baseElevation + smoothY * 0.9,
      Math.sin(angle) * baseRadius
    );
    camera.lookAt(0, 0.4, 0);
    renderer.render(scene, camera);
  });

  return {
    setActive(flag) {
      active = flag;
      if (flag) {
        updateBall(curT);
        camera.lookAt(0, 0.4, 0);
        renderer.render(scene, camera);
      }
    },
    setProgress(t) {
      targetT = Math.max(0, Math.min(1, t));
      return updateBall(targetT);
    },
    destroy() {
      unsub();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      window.removeEventListener('pointermove', onPointerMove);
      planeGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      beadGeo.dispose();
      beadMat.dispose();
      ballGeo.dispose();
      ballMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    }
  };
}
