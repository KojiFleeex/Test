// W01 test: Zed on a night rooftop, 3 s. 2D card (zedcast.js) in a real 3D toon world (three.js).
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import { zedSVG } from './zedcast.js';
const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M, card, missingCards } = core;
const PI = Math.PI;
export const TL = window.TL; const DUR = TL.duration;

// ---------- lights ----------
scene.add(new THREE.HemisphereLight('#8a7bd8', '#2a1a48', 1.0));
const moonL = new THREE.DirectionalLight('#a9bcff', 1.8); moonL.position.set(8, 14, 6); moonL.castShadow = true;
Object.assign(moonL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); moonL.shadow.mapSize.set(2048, 2048); scene.add(moonL);
const magenta = new THREE.PointLight('#ff4f9a', 40, 14, 1.6); magenta.position.set(-4, 2.4, 3); scene.add(magenta);
const teal = new THREE.PointLight('#27e0d0', 30, 14, 1.6); teal.position.set(4.5, 2.0, 2.5); scene.add(teal);

// ---------- sky ----------
const skyTex = core.canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a38'); gr.addColorStop(.5, '#4a2a78'); gr.addColorStop(.78, '#b2506f'); gr.addColorStop(1, '#f08a72'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })); sky.userData.noOutline = true; scene.add(sky);
const starG = new THREE.BufferGeometry(), sp = [];
for (let i = 0; i < 500; i++) { const a = hash(i) * PI * 2, e = .12 + hash(i + 9) * 1.2, r = 170; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.abs(Math.sin(a) * Math.cos(e)) * r - 10); }
starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); stars.userData.noOutline = true; scene.add(stars);
const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: '#fbf0cc', fog: false, toneMapped: false })); moon.position.set(26, 38, -120); moon.userData.noOutline = true; scene.add(moon);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffe9b0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, opacity: .6 })); halo.scale.set(60, 60, 1); halo.position.copy(moon.position); scene.add(halo);

// ---------- city ----------
function winTex(seed, base) {
  return core.canvasTex(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const lit = hash(seed * 100 + y * 7 + x) > .5; g.fillStyle = lit ? (hash(seed + x * y) > .8 ? '#8fe8ff' : '#ffd27a') : '#1a1236'; g.fillRect(14 + x * 40, 14 + y * 30, 24, 18); } });
}
const wins = [winTex(1, '#2a1c52'), winTex(2, '#33225e'), winTex(3, '#241848')];
for (let i = 0; i < 60; i++) {
  const side = hash(i) - .5, x = side * 130, z = -22 - hash(i + 3) * 80, wd = 7 + hash(i + 5) * 10, ht = 12 + hash(i + 7) * 46, t = wins[i % 3].clone(); t.needsUpdate = true; t.repeat.set(wd / 10, ht / 24); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: .9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(wd, ht, wd), m); b.position.set(x, ht / 2 - 26, z); scene.add(b);
}
// ---------- roof ----------
const concrete = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4b3f6e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},.05)`; g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 3 + hash(i + 3) * 8, 2 + hash(i + 4) * 6); } g.strokeStyle = 'rgba(20,10,40,.6)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [3, 2]);
const roof = new THREE.Mesh(new THREE.BoxGeometry(16, .5, 12), new THREE.MeshStandardMaterial({ map: concrete, roughness: .95 })); roof.position.set(0, -.25, -1); roof.receiveShadow = true; scene.add(roof);
const par = M('#5d4f86');
for (const [w, h, d, x, y, z] of [[16, 1.0, .5, 0, .5, -6.75], [.5, 1.0, 12, -8.25, .5, -1], [.5, 1.0, 12, 8.25, .5, -1]]) core.box(w, h, d, par, x, y, z);
core.box(2.6, 1.5, 1.8, M('#6b5c96'), -4.6, .75, -4.2); core.cyl(.7, .7, .08, M('#3a3060'), -4.6, 1.52, -4.2);       // AC unit
core.cyl(1.6, 1.6, 2.2, M('#7a5a8e'), 5.2, 3.6, -4.8, 20); for (const sx of [-1, 1]) for (const sz of [-1, 1]) core.cyl(.09, .09, 2.5, M('#2e2548'), 5.2 + sx * 1.1, 1.25, -4.8 + sz * 1.1, 8);
core.cyl(.06, .06, 6, M('#2e2548'), -6.6, 3, -5.4, 8);
const redL = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ff3040', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); redL.position.set(-6.6, 6.1, -5.4); scene.add(redL);
core.box(.9, .7, .9, M('#8a5a3a'), 3.2, .35, -1.0); core.box(.7, .5, .7, M('#9a6a46'), 3.3, .95, -1.0);                         // crates

// ---------- Zed ----------
const H = 1.7; const Z = card(H); Z.hgt = H; Z.visible = true; Z.position.set(0, 0, 0);
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.5, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .8 })); blob.rotation.x = -PI / 2; blob.position.y = .01; blob.scale.set(1.0, .5, 1); blob.userData.noOutline = true; scene.add(blob);
const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffd21f', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(burst);
const sparks = []; for (let i = 0; i < 28; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: i % 3 ? '#ffe45a' : '#7ff6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(s); sparks.push(s); }
const keyOf = (expr, pose, mouth = '', eyes = '') => `zed|${expr}|${pose}|${mouth}|${eyes}`;
export function neededCards() {
  const set = new Set(); for (let f = 0; f < DUR * 30; f++) { Z.setLook = Z.setLook; } // keys are collected by the dry pass via setLook
  return [...missingCards].map(k => [k, zedSVG(k)]);
}

// ---------- animation (character on twos = 12 fps) ----------
function zedAt(t) {
  const tq = Math.floor(t * 12 + 1e-6) / 12;
  let expr = 'tired', pose = 'idle', mouth = '', eyes = '', rz = 0, sy = 1, sx = 1, dx = 0, dy = 0;
  const slump = tq < 1 ? ease(clamp((tq - .35) / .35)) * (1 - ease(clamp((tq - .9) / .1))) : 0;
  rz += -.16 * slump + Math.sin(t * 2.2) * .012 * (1 - slump); sy *= 1 - .03 * slump + Math.sin(t * 5) * .006;
  if (tq < .35) eyes = 'half'; else if (tq < .92) eyes = 'closed'; else if (tq < 1.0) eyes = 'half';
  if (tq < 1.0) mouth = slump > .5 ? 'O' : '';
  if (tq >= 1.0) { expr = 'shock'; eyes = 'wide'; mouth = 'O'; const u = t - 1.0; const a = Math.exp(-u * 9) * Math.cos(u * 40); sy *= 1 + .12 * a; sx *= 1 - .08 * a; dy += .08 * Math.exp(-u * 8); rz += .1 * Math.exp(-u * 7) * (Math.floor(t * 30) % 2 ? 1 : -1); }
  if (tq >= 1.15) { pose = 'drink'; expr = 'shock'; mouth = 'W'; }
  if (tq >= 1.55 && tq < 1.95) { mouth = (Math.floor((tq - 1.55) * 12) % 2) ? 'S' : 'O'; eyes = 'closed'; }
  if (tq >= 1.95 && tq < 2.0) { eyes = 'wide'; mouth = 'W'; }
  if (tq >= 2.0) { expr = 'hyper'; pose = 'cheer'; mouth = (Math.floor(tq * 12) % 2) ? 'L' : 'W'; eyes = (Math.floor(tq * 12) % 2) ? 'L' : 'R'; const buzz = Math.sin(t * 90); dx += buzz * .012; dy += Math.abs(Math.sin(t * 14)) * .05; rz += buzz * .02; }
  Z.setLook(keyOf(expr, pose, mouth, eyes));
  Z.position.set(dx, dy, 0); Z.rotation.z = rz; Z.scale.set(sx, sy, 1);
  return { hyper: tq >= 2.0 };
}
// ---------- grade ----------
const BASE = { exposure: 1.05 };
function setLook() { renderer.toneMappingExposure = BASE.exposure; const u = grade.uniforms; u.contrast.value = 1.16; u.sat.value = 1.3; u.gain.value = 1.0; u.gamma.value = .95; u.lift.value = .06; u.vignette.value = .3; u.tint.value.set(.95, .97, 1.08); }
function reset(t) {
  setLook(); bloom.strength = .3; bloom.threshold = 1.15; Z.tint(.74); bloom.radius = .6;
  redL.material.opacity = (Math.floor(t * 2) % 2) ? 1 : .15; redL.scale.set(.7, .7, 1);
  const st = zedAt(t);
  const hy = Z.position.y + H * .744; burst.position.set(0, hy, -.4); const bp = st.hyper ? .9 + .25 * Math.sin(t * 30) : 0; burst.scale.set(bp * 3.2, bp * 3.2, 1); burst.material.opacity = st.hyper ? .5 : 0;
  sparks.forEach((s, i) => { if (!st.hyper) { s.visible = false; return; } s.visible = true; const ph = ((t * 1.8 + hash(i) * 3) % 1), a = hash(i + 4) * PI * 2, r = .5 + ph * 1.5; s.position.set(Math.cos(a) * r, hy + Math.sin(a) * r * .8 + .2, -.2 + hash(i + 8) * .3); const sc = (1 - ph) * (.1 + .12 * hash(i + 2)); s.scale.set(sc, sc, 1); s.material.opacity = 1 - ph; });
  blob.position.x = Z.position.x; blob.scale.set(1.0 * Z.scale.x, .5, 1);
  Z.rotation.y = Math.atan2(cam.position.x - Z.position.x, cam.position.z - Z.position.z);
}
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, fx: 'night', name: o.name || '' }); }
const flash = (t, hits) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak: .22 })); renderer.toneMappingExposure = BASE.exposure * (1 + 2.2 * f); };
const fc = (o) => R.frameChar({ pos: [0, 0, 0], height: H }, o);
const aim = () => { Z.rotation.y = Math.atan2(cam.position.x - Z.position.x, cam.position.z - Z.position.z); blob.rotation.set(-PI / 2, 0, Z.rotation.y); };
// 1) slump: wide-ish push-in, microsleep
{ const rig = R.flyTo(fc({ size: 'ms', yaw: .35, height: 'low' }), fc({ size: 'mcu', yaw: .12 }), { dur: 1.05, ease: R.ease.inOutSine, drift: .02 });
  shot(0, (T, t) => { reset(t); R.run(cam, rig, T, R.handheld(t, .004)); aim(); flash(t, []); return { focus: V(0, 1.25, 0) }; }, { name: 'slump' }); }
// 2) jolt: cut to ECU, shake + flash, drink
{ const rig = R.flyTo(fc({ size: 'ecu', yaw: -.2 }), fc({ size: 'cu', yaw: .12 }), { dur: 1.0, ease: R.ease.inOutSine, drift: .02 });
  shot(1.0, (T, t) => { reset(t); R.run(cam, rig, T, R.shake(t, 1.0, .05, 9)); aim(); flash(t, [1.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'jolt', cut: true }); }
// 3) buzz: dutch angle, punch-in with orbit
{ const rig = R.orbit({ center: [0, 1.15, 0], radius: 3.2, radius1: 2.1, height: .1, height1: .0, a0: .55, a1: -.15, fov: 44, dur: 1.05, ease: R.ease.inOutSine, roll: .12 });
  shot(2.0, (T, t) => { reset(t); R.run(cam, rig, T, R.shake(t, 2.0, .06, 9), R.shake(t, 2.5, .01, 4)); aim(); flash(t, [2.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'buzz', cut: true }); }
shots.sort((a, b) => a.start - b.start);
export const SHOTS = shots;
