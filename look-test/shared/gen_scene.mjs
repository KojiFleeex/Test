// Erzeugt identische Szenendaten (Koordinaten im three.js-System: Y oben, Kamera fährt Richtung -Z)
import { writeFileSync } from 'node:fs';
let s = 1337;
const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const unit = () => { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };
const cells = [];
// Hero-Zelle: hier liegt der Fokus
cells.push({ pos: [0.55, 0.15, -0.2], normal: [0.3, 0.9, 0.3], axis: [1, 0, 0.2], spin: 0.35, speed: 0.2, scale: 0.55 });
while (cells.length < 80) {
  const r = 2.05 * Math.sqrt(rnd()), a = rnd() * Math.PI * 2, z = -32 + rnd() * 40;
  const x = r * Math.cos(a), y = r * Math.sin(a);
  if (z > -6 && Math.hypot(x, y) < 0.9) continue;              // Kamerapfad frei halten
  if (Math.hypot(x - 0.55, y - 0.15, z + 0.2) < 1.2) continue; // Hero nicht verdecken
  cells.push({ pos: [x, y, z], normal: unit(), axis: unit(), spin: 0.3 + rnd() * 0.9,
    speed: 0.5 + rnd() * 0.9, scale: 0.45 + rnd() * 0.15 });
}
const scene = {
  fps: 30, frames: 150, width: 1080, height: 1920,
  tube: { radius: 2.6, zStart: 9, zEnd: -45 },
  camera: { z0: 6, z1: 2.2, fovY: 40, swayX: 0.15, roll: 0.05 },
  // Bikonkaves Profil (Evans-Fung), normiert auf Radius 1
  rbc: { c0: 0.207, c2: 2.003, c4: -1.123 },
  colors: { cell: '#c8202a', wall: '#2a0204', fog: '#1a0103', key: '#ffb592', back: '#ff4a1c' },
  cells,
};
writeFileSync(new URL('./scene.json', import.meta.url), JSON.stringify(scene, null, 1));
console.log('cells', cells.length);
