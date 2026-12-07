// W02 test: Zed on a night rooftop, 3 s. 2D card (zedcast.js) in a real 3D toon world (three.js).
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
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


// ---------- Zed 3D (toon, rigged) ----------
const grad = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const T = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const FL = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const SKIN = '#f6f4ee', TEAL = '#0f8f93', TEALD = '#0a6a70', PANT = '#3b3466';
const Y = V(0, 1, 0);
const root = new THREE.Group(); root.scale.setScalar(.85); scene.add(root);
const hips = new THREE.Group(); hips.position.y = .7; root.add(hips);
const upper = new THREE.Group(); hips.add(upper);
const mesh = (g, m, p = [0, 0, 0], s = [1, 1, 1], par = upper) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; par.add(o); return o; };
// legs + shoes
const legM = T(PANT), shoeM = T('#eeeae0');
for (const sx of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.075, .5, 6, 12), legM, [sx * .11, -.32, 0], [1, 1, 1], hips); mesh(new THREE.SphereGeometry(.13, 16, 12), shoeM, [sx * .11, -.66, .06], [1, .6, 1.5], hips); }
// torso (hoodie)
mesh(new THREE.CapsuleGeometry(.2, .3, 8, 16), T(TEAL), [0, .24, 0], [1.05, 1, .85]);
mesh(new THREE.BoxGeometry(.24, .13, .06), T(TEALD), [0, .1, .17]);
mesh(new THREE.TorusGeometry(.17, .06, 10, 24), T(TEALD), [0, .56, .0], [1, 1, .8]).rotation.x = PI / 2;
for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(.012, .2, .01), FL('#e8f6f4'), [sx * .045, .33, .185]);
// head
const head = new THREE.Group(); head.position.set(0, .93, .0); upper.add(head);
const HR = [.36, .4, .34];
const skull = mesh(new THREE.SphereGeometry(1, 40, 28), T(SKIN), [0, 0, 0], HR, head);
const surfZ = (x, y) => HR[2] * Math.sqrt(Math.max(0, 1 - (x / HR[0]) ** 2 - (y / HR[1]) ** 2));
// tuft (lightning bolt)
const bs = new THREE.Shape(); [[-.07, 0], [-.02, .17], [.0, .1], [.05, .26], [.06, .1], [.11, .14], [.06, 0]].forEach(([x, y], i) => i ? bs.lineTo(x, y) : bs.moveTo(x, y));
const tuft = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: .05, bevelEnabled: false }), T('#ffd21f')); tuft.position.set(0, .34, -.03); tuft.scale.setScalar(1.25); tuft.castShadow = true; head.add(tuft);
// eyes
function onHead(o, x, y, off) { const z = surfZ(x, y), n = V(x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2).normalize(); o.position.set(x, y, z).addScaledVector(n, off); o.lookAt(o.position.clone().add(n)); }
const mk2 = (g, m, p, par) => { const o = new THREE.Mesh(g, m); o.position.set(...p); par.add(o); return o; };
const eyes = [-1, 1].map(sx => {
  const g = new THREE.Group(); const ex = sx * .15, ey = .03; onHead(g, ex, ey, .012); head.add(g);
  const bag = mk2(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#5a3c8c', transparent: true, opacity: .6, toneMapped: false }), [0, -.105, -.002], g); bag.scale.set(.1, .035, 1);
  const eg = new THREE.Group(); g.add(eg);
  const ring = mk2(new THREE.CircleGeometry(1, 32), FL('#241726'), [0, 0, .0], eg); ring.scale.set(.108, .13, 1);
  const wh = mk2(new THREE.CircleGeometry(1, 32), FL('#ffffff'), [0, 0, .002], eg); wh.scale.set(.094, .116, 1);
  const iris = mk2(new THREE.CircleGeometry(1, 24), FL('#e0262b'), [0, 0, .004], eg); iris.scale.set(.058, .058, 1);
  const pup = mk2(new THREE.CircleGeometry(1, 16), FL('#241726'), [0, 0, .006], iris); pup.scale.set(.33, .33, 1);
  const lid = mk2(new THREE.PlaneGeometry(1, 1), FL('#241726'), [0, 0, .008], g); lid.scale.set(.2, .012, 1); lid.visible = false; // closed-eye line
  const brow = mk2(new THREE.BoxGeometry(.2, .022, .01), FL('#241726'), [0, .17, .004], g);
  return { g, eg, iris, lid, brow, sx };
});
// mouths
const mouthTex = (kind) => core.canvasTex(256, 160, (g, w, h) => { g.lineWidth = 12; g.strokeStyle = '#241726'; g.lineCap = 'round'; g.fillStyle = '#5b1a2c';
  if (kind === 'X') { g.beginPath(); g.moveTo(60, 100); g.quadraticCurveTo(128, 70, 196, 104); g.stroke(); }
  if (kind === 'S') { g.beginPath(); g.moveTo(70, 80); g.quadraticCurveTo(128, 120, 186, 80); g.stroke(); }
  if (kind === 'O') { g.beginPath(); g.ellipse(128, 80, 36, 46, 0, 0, 7); g.fill(); g.stroke(); }
  if (kind === 'W') { g.beginPath(); g.ellipse(128, 82, 62, 26, 0, 0, 7); g.fill(); g.stroke(); }
  if (kind === 'L') { g.beginPath(); g.moveTo(40, 50); g.quadraticCurveTo(128, 190, 216, 50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(58, 54, 140, 22); } });
const MT = {}; ['X', 'S', 'O', 'W', 'L'].forEach(k => MT[k] = mouthTex(k));
const mouth = mk2(new THREE.PlaneGeometry(.26, .16), new THREE.MeshBasicMaterial({ map: MT.X, transparent: true, toneMapped: false }), [0, 0, 0], head); onHead(mouth, 0, -.19, .014);
// arms with 2-bone IK
const ARM_R = .042, L1 = .27, L2 = .27;
const limbG = (len) => { const g = new THREE.CapsuleGeometry(ARM_R, len - 2 * ARM_R, 6, 10); g.translate(0, len / 2, 0); return g; };
const arms = [-1, 1].map(sx => {
  const up = new THREE.Mesh(limbG(L1), T(TEAL)), lo = new THREE.Mesh(limbG(L2), T(TEAL)); up.castShadow = lo.castShadow = true;
  const hand = new THREE.Mesh(new THREE.SphereGeometry(.058, 14, 10), T(SKIN)); hand.position.y = L2; lo.add(hand);
  upper.add(up); upper.add(lo); return { up, lo, sx, hand };
});
const can = new THREE.Group(); mesh(new THREE.CylinderGeometry(.04, .04, .14, 14), T('#39d46a'), [0, 0, 0], [1, 1, 1], can); mesh(new THREE.CylinderGeometry(.0415, .0415, .035, 14), FL('#10351c'), [0, .02, 0], [1, 1, 1], can); mesh(new THREE.BoxGeometry(.02, .05, .085), FL('#ffd21f'), [0, 0, .0], [1, 1, 1], can).position.z = .04;
arms[1].lo.add(can); can.position.set(0, L2 + .02, .03);
function ik(a, tgt, pole) {
  const s = V(a.sx * .22, .5, 0), d0 = tgt.clone().sub(s), d = clamp(d0.length(), .05, L1 + L2 - .002), u = d0.normalize();
  const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const perp = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  const e = s.clone().add(u.clone().multiplyScalar(L1 * ca)).add(perp.multiplyScalar(L1 * sa)), h = s.clone().add(u.clone().multiplyScalar(d));
  a.up.position.copy(s); a.up.quaternion.setFromUnitVectors(Y, e.clone().sub(s).normalize());
  a.lo.position.copy(e); a.lo.quaternion.setFromUnitVectors(Y, h.clone().sub(e).normalize());
}
// shadow blob + fx
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.5, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .8 })); blob.rotation.x = -PI / 2; blob.position.y = .01; blob.scale.set(1.1, .6, 1); blob.userData.noOutline = true; scene.add(blob);
const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffd21f', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(burst);
const sparks = []; for (let i = 0; i < 28; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: i % 3 ? '#ffe45a' : '#7ff6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(s); sparks.push(s); }
export function neededCards() { return []; }

// ---------- animation (character posed on twos = 12 fps) ----------
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function pose(t) {
  const q = Math.floor(t * 12 + 1e-6) / 12;            // twos
  const slump = q < 1 ? sm((q - .3) / .4) * (1 - sm((q - .9) / .1)) : 0;
  const jolt = q >= 1 ? Math.exp(-(q - 1) * 7) : 0, jc = Math.cos((q - 1) * 38);
  const drinkIn = sm((q - 1.1) / .25) * (1 - sm((q - 1.95) / .2));
  const buzz = q >= 2 ? 1 : 0, bz = Math.sin(t * 95);
  let mo = 'X', eo = 1, ex = 0, brow = 0, brow2 = 0;
  if (q < .3) eo = .55; else if (q < .92) eo = 0; else if (q < 1.0) eo = .5; else eo = 1.28;
  if (q < 1) { mo = slump > .5 ? 'O' : 'X'; brow = -.25; }
  if (q >= 1) { mo = 'O'; brow = .9; }
  if (q >= 1.15) mo = 'W';
  if (q >= 1.55 && q < 1.95) { mo = (Math.floor((q - 1.55) * 12) % 2) ? 'S' : 'O'; eo = .1; }
  if (q >= 2) { mo = (Math.floor(q * 12) % 2) ? 'L' : 'W'; ex = (Math.floor(q * 12) % 2) ? -.02 : .02; brow = 1; brow2 = .45; eo = 1.3; }
  // body
  hips.position.y = .7 + (buzz ? Math.abs(Math.sin(t * 14)) * .05 : 0) - slump * .05 - jolt * jc * .03;
  hips.position.x = buzz ? bz * .012 : jolt * Math.sin(t * 90) * .02;
  upper.rotation.set(slump * .38 - jolt * .22 * Math.cos((q - 1) * 20) + Math.sin(t * 2.2) * .02 * (1 - slump), 0, -slump * .08 + (buzz ? bz * .03 : 0));
  head.rotation.set(slump * .45 - jolt * .25 + (drinkIn > .2 ? -.3 * drinkIn : 0) + (q >= 1.55 && q < 1.95 ? -.08 * Math.sin((q - 1.55) * 40) : 0), 0, -slump * .2 + (buzz ? Math.sin(t * 11) * .05 : 0));
  head.scale.set(1 + jolt * .06 * jc, 1 - jolt * .06 * jc, 1);
  tuft.rotation.z = Math.sin(t * 3) * .05 + jolt * .3 + (buzz ? Math.sin(t * 60) * .25 : 0);
  // face
  eyes.forEach((e, i) => { const k = eo; e.eg.scale.y = Math.max(.08, k); e.eg.visible = eo > .12; e.lid.visible = eo <= .12; e.iris.position.x = ex * (i ? 1 : 1) + (buzz ? (i ? 1 : -1) * .01 : 0); e.iris.position.y = eo < .7 ? -.03 : 0;
    e.brow.rotation.z = e.sx * (-.35 * (brow < 0 ? 1 : -1) * Math.abs(brow) * .7) + (brow2 ? -e.sx * .3 : 0); e.brow.position.y = .15 + .07 * clamp(brow, 0, 1) + .04 * Math.max(0, -brow); e.brow.scale.x = 1; if (brow > .5 && !brow2) e.brow.rotation.z = e.sx * .12; });
  mouth.material.map = MT[mo]; mouth.material.needsUpdate = true;
  // arms (targets in upper-local)
  const idle = (sx) => V(sx * .3 + Math.sin(t * 2.2 + sx) * .01, -.15 + slump * .0, .02 + slump * .08);
  const poleOut = (sx) => V(sx * .6, -.3, -.4);
  ik(arms[0], buzz ? V(-.45 + bz * .015, 1.42 + Math.abs(Math.sin(t * 14)) * .08, .15) : idle(-1), buzz ? V(-.7, .2, -.2) : poleOut(-1));
  const tgtD = V(.075, .63 + (q >= 1.55 && q < 1.95 ? Math.sin((q - 1.55) * 40) * .01 : 0), .42);
  const hr = buzz ? V(.45 + bz * .015, 1.42 + Math.abs(Math.sin(t * 14 + 1)) * .08, .15) : idle(1).lerp(tgtD, drinkIn);
  ik(arms[1], hr, buzz ? V(.7, .2, -.2) : V(.6, -.2, -.3));
  can.rotation.set(-1.1 * drinkIn - (buzz ? .3 : 0), 0, -.25 * drinkIn); can.visible = true;
  root.updateMatrixWorld(true);
  return { hyper: buzz > 0 };
}
const BASE = { exposure: 1.05 };
function setLook() { renderer.toneMappingExposure = BASE.exposure; const u = grade.uniforms; u.contrast.value = 1.16; u.sat.value = 1.3; u.gain.value = 1.0; u.gamma.value = .95; u.lift.value = .06; u.vignette.value = .3; u.tint.value.set(.95, .97, 1.08); }
function reset(t) {
  setLook(); bloom.strength = .3; bloom.threshold = 1.15; bloom.radius = .6;
  redL.material.opacity = (Math.floor(t * 2) % 2) ? 1 : .15; redL.scale.set(.7, .7, 1);
  const st = pose(t); const hw = head.getWorldPosition(V(0, 0, 0));
  burst.position.set(0, hw.y, -.5); const bp = st.hyper ? .9 + .25 * Math.sin(t * 30) : 0; burst.scale.set(bp * 3.2, bp * 3.2, 1); burst.material.opacity = st.hyper ? .45 : 0;
  sparks.forEach((s, i) => { if (!st.hyper) { s.visible = false; return; } s.visible = true; const ph = ((t * 1.8 + hash(i) * 3) % 1), a = hash(i + 4) * PI * 2, r = .5 + ph * 1.5; s.position.set(Math.cos(a) * r, hw.y + Math.sin(a) * r * .8 + .2, -.2 + hash(i + 8) * .3); const sc = (1 - ph) * (.1 + .12 * hash(i + 2)); s.scale.set(sc, sc, 1); s.material.opacity = 1 - ph; });
  blob.position.x = hips.position.x;
}
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, fx: 'night', name: o.name || '' }); }
const flash = (t, hits) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak: .22 })); renderer.toneMappingExposure = BASE.exposure * (1 + 2.2 * f); };
const HP = [0, 1.25, 0];
const fa = (o) => R.frameAt(HP, { fov: 40, ...o });
// 1) slump: low 3/4 view, slow push-in, microsleep
{ const rig = R.flyTo(fa({ size: .6, frac: .3, yaw: .6, dy: -.35, screen: [.5, .4] }), fa({ size: .6, frac: .5, yaw: .25, dy: -.15, screen: [.5, .4] }), { dur: 1.05, ease: R.ease.inOutSine, drift: .02 });
  shot(0, (T, t) => { reset(t); R.run(cam, rig, T, R.handheld(t, .004)); flash(t, []); return { focus: V(0, 1.25, 0) }; }, { name: 'slump' }); }
// 2) jolt: ECU, shake + flash, drink
{ const rig = R.flyTo(fa({ size: .6, frac: .85, yaw: -.3, dy: .02, screen: [.5, .42] }), fa({ size: .6, frac: .6, yaw: .15, dy: -.05, screen: [.5, .42] }), { dur: 1.0, ease: R.ease.inOutSine, drift: .02 });
  shot(1.0, (T, t) => { reset(t); R.run(cam, rig, T, R.shake(t, 1.0, .05, 9)); flash(t, [1.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'jolt', cut: true }); }
// 3) buzz: dutch orbit around Zed (real 3D turn)
{ const rig = R.orbit({ center: [0, 1.15, 0], radius: 3.0, radius1: 2.0, height: .15, height1: .0, a0: .9, a1: -.25, fov: 44, dur: 1.05, ease: R.ease.inOutSine, roll: .12 });
  shot(2.0, (T, t) => { reset(t); R.run(cam, rig, T, R.shake(t, 2.0, .06, 9), R.shake(t, 2.5, .01, 4)); flash(t, [2.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'buzz', cut: true }); }
shots.sort((a, b) => a.start - b.start);
export const SHOTS = shots;
