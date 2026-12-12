// Camera grammar v2 (from the Blender pipeline + Zack-D reference analysis):
// every move is an ease-out burst (fast start, soft landing), cuts land mid-move, camera never fully still
// (handheld micro-sway), DOF focus follows the look-at point. Pure functions of the frame.
import * as THREE from 'three';

export type V3 = [number, number, number];
export type CamKey = {
  f: number;              // local frame
  pos: V3;
  look: V3;
  fov?: number;           // vertical fov in degrees (default 35)
  ease?: Ease;            // easing INTO this key (default 'out')
};
export type Ease = 'out' | 'inout' | 'linear' | 'outExpo' | 'snap';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const ease = (e: Ease | undefined, x: number) => {
  x = clamp01(x);
  switch (e ?? 'out') {
    case 'linear': return x;
    case 'inout': return easeInOut(x);
    case 'outExpo': return outExpo(x);
    case 'snap': return outExpo(clamp01(x * 2.2));
    default: return easeOut(x);
  }
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Interpolated camera state at local frame f. Holds before the first and after the last key. */
export function camAt(keys: CamKey[], f: number) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    if (f >= keys[i].f) { a = keys[i]; b = keys[i + 1]; }
  }
  if (f >= keys[keys.length - 1].f) a = b = keys[keys.length - 1];
  const t = a === b ? 1 : ease(b.ease, (f - a.f) / (b.f - a.f));
  return { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov ?? 35, b.fov ?? 35, t) };
}

/** handheld micro sway: sum of incommensurate sines (deterministic), amplitude in metres / radians */
export function sway(f: number, amp = 1, seed = 0) {
  const t = f / 24;
  const s = (fr: number, ph: number) => Math.sin(t * fr + ph + seed * 1.7);
  return {
    x: amp * 0.0025 * (s(1.3, 0) + 0.5 * s(3.1, 1.2)),
    y: amp * 0.0020 * (s(1.7, 2.1) + 0.4 * s(2.9, 0.3)),
    roll: amp * 0.004 * (s(0.9, 0.7) + 0.5 * s(2.3, 1.9)),
  };
}

/** apply to a three camera; returns the look target (for DOF) */
export function applyCam(cam: THREE.PerspectiveCamera, keys: CamKey[], f: number, swayAmp = 1, seed = 0) {
  const c = camAt(keys, f);
  const sw = sway(f, swayAmp, seed);
  const dist = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const k = Math.max(0.15, dist); // sway scales with distance so close-ups do not shake wildly
  cam.position.set(c.pos[0] + sw.x * k, c.pos[1] + sw.y * k, c.pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(c.look[0], c.look[1], c.look[2]);
  cam.rotateZ(sw.roll);
  cam.fov = c.fov;
  cam.near = Math.max(0.002, dist * 0.02);
  cam.far = 60;
  cam.updateProjectionMatrix();
  return new THREE.Vector3(...c.look);
}

/** keyframed scalar helper: kf(f, [[0,0],[10,1,'out'],[20,0.5,'inout']]) */
export function kf(f: number, keys: [number, number, Ease?][]) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i], [f1, v1, e] = keys[i + 1];
    if (f <= f1) return lerp(v0, v1, ease(e ?? 'inout', (f - f0) / (f1 - f0)));
  }
  return keys[keys.length - 1][1];
}

/** deterministic PRNG (Remotion renders frames out of order: never use Math.random) */
export function rng(seed: number) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
