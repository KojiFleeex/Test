// Procedural textures on canvases (deterministic). Cached per key so every frame reuses them.
import * as THREE from 'three';
import { rng } from './cam';

const cache = new Map<string, THREE.Texture>();
export function canvasTex(key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void,
  opts: { srgb?: boolean; repeat?: [number, number] } = {}) {
  const k = key + size;
  if (cache.has(k)) return cache.get(k)!;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  t.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  cache.set(k, t);
  return t;
}

/** tileable value-noise fBm, returns Float32Array size*size in 0..1 */
export function fbm(size: number, seed = 1, cells = 8, octaves = 5) {
  const r = rng(seed);
  const out = new Float32Array(size * size);
  let amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = cells << o;
    const grid = new Float32Array(n * n).map(() => r());
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * n, fy = (y / size) * n;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const g = (i: number, j: number) => grid[((j % n) * n) + (i % n)];
      const v = g(x0, y0) * (1 - sx) * (1 - sy) + g(x0 + 1, y0) * sx * (1 - sy) + g(x0, y0 + 1) * (1 - sx) * sy + g(x0 + 1, y0 + 1) * sx * sy;
      out[y * size + x] += v * amp;
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

/** grey noise texture (for bump/roughness maps) */
export function noiseTex(key: string, size = 512, seed = 1, cells = 8, repeat: [number, number] = [1, 1], contrast = 1) {
  return canvasTex('noise' + key, size, (g, s) => {
    const d = fbm(s, seed, cells);
    const img = g.createImageData(s, s);
    for (let i = 0; i < d.length; i++) {
      const v = Math.max(0, Math.min(255, ((d[i] - 0.5) * contrast + 0.5) * 255));
      img.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(img, 0, 0);
  }, { repeat });
}

/** linen weave bump (fine crossing threads + slub noise) */
export function linenTex(repeat: [number, number] = [8, 8]) {
  return canvasTex('linen', 512, (g, s) => {
    const d = fbm(s, 11, 16, 3);
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const wx = 0.5 + 0.5 * Math.sin((x / s) * Math.PI * 2 * 64);
      const wy = 0.5 + 0.5 * Math.sin((y / s) * Math.PI * 2 * 64);
      const v = 255 * Math.min(1, 0.35 + 0.35 * ((x + y) % 2 ? wx : wy) + 0.4 * d[y * s + x]);
      img.data.set([v, v, v, 255], (y * s + x) * 4);
    }
    g.putImageData(img, 0, 0);
  }, { repeat });
}

/** text label on a card (badge, signs). Returns sRGB texture. */
export function labelTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const k = 'label' + key;
  if (cache.has(k)) return cache.get(k)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(k, t);
  return t;
}

/** Blender linear RGB triple -> THREE.Color (three works in linear internally) */
export const lin = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
