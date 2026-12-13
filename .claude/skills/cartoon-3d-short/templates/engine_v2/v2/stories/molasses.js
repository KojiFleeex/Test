// "Why A Wave Of Syrup Hit Boston" (Great Molasses Flood, 15 Jan 1919) - DIORAMA short, one continuous camera.
// Voice frames: shorts/molasses/words.json (PRE = 3). World units = metres at model scale (real objects on the workshop
// table are 1:105, like the Big Ben penny). Tank at (-10, 0, 70), Commercial Street + elevated railway along x at z 30,
// harbour (+Z) beyond the wharf at z 114, North End brick rows north of the street (z < 17).
// Hook: the board opens with the flood FROZEN mid-wave (a model), then rewinds into the tank ("It's a mild January ...").
import * as THREE from "three";
import { makeTerrain, scatterTrees } from "../terrain.js";
import * as P from "../props.js";
import { Puppet } from "../cast3d.js";
import { ease } from "../camera.js";
import { LOOKS } from "../look.js";
import { lampStandard, embankment } from "../city.js";
import { snowfall, water, label } from "../fx.js";
import { buildTabletop, dioramaLook } from "../tabletop.js";
import * as B19 from "../buildings1919.js";
import { buildOutdoor, outdoorLook } from "../outdoor.js";
import { applyGround, buildStreetLife } from "../streetlife1919.js";

export const PRE = 3;
export const END = 1996;
export const frames = END + PRE, fps = 30, preset = "golden";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (k) => { k = cl(k); return k * k * k * (k * (6 * k - 15) + 10); };
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let TALK = [];
const talkAt = (f) => TALK[Math.max(0, Math.min(TALK.length - 1, f + PRE))] || 0;

// ----------------------------------------------------------------- the flood (pure functions of f)
const OX = -10, OZ = 70, TR = 13.7, TH = 15;       // tank centre, radius (90 ft wide), height (50 ft)
const BURST = 766, FROZEN = 3.2;
/** seconds since the burst; hook = frozen mid-wave, then rewinds into the tank */
const Tflood = (f) => (f < 108 ? FROZEN : f < 124 ? FROZEN * (1 - s5((f - 108) / 16)) - 0.001 : f < BURST ? -1 : (f - BURST) / 30);
const lobe = (a) => 1 + 0.16 * Math.cos(2 * a) + 0.07 * Math.sin(5 * a + 1.3) + 0.04 * Math.sin(11 * a + 2.1);
const Rf = (T, a) => (14 + 80 * (1 - Math.exp(-T / 4))) * lobe(a);
const Hw = (T) => 7.6 * Math.exp(-T / 3.5) + 0.55;     // 25 ft wall, decays as it spreads
const Hb = (T) => 0.75 + 2.4 * Math.exp(-T / 2);       // pool depth behind the wall
function floodH(x, z, T, t = 0) {
  if (T <= 0) return 0;
  const dx = x - OX, dz = z - OZ, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), R = Rf(T, a);
  let h;
  if (r > R) { const u = (r - R) / 4.5; h = u < 1 ? Hw(T) * Math.pow(Math.cos(u * Math.PI / 2), 1.2) : 0; }
  else { const w = Math.exp(-Math.pow((R - r) / (3.5 + 0.9 * T), 2)); h = Hb(T) + (Hw(T) - Hb(T)) * w; }
  const col = TH * Math.exp(-T * 1.3); if (r < TR + T * 9) h = Math.max(h, col * (1 - sm(TR * 0.6, TR + T * 9, r)));
  if (h > 0) h += 0.07 * Math.sin(x * 0.9 + t * 1.6) * Math.sin(z * 0.7 - t * 1.2) + 0.05 * Math.sin((x - z) * 0.35 + T * 2);
  return h;
}

// ----------------------------------------------------------------- camera (keyed segments, slerped look, hold arcs, drift)
function camTrack(keys) {
  const st = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  const dA = new THREE.Vector3(), dB = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();
  return (f) => {
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1]; let s;
    if (!b) s = { ...st(a, f) };
    else {
      const en = b[2] || "inOutSine", e = en === "outExpo" ? ease.outCubic : en === "hold" ? ease.linear : ease[en] || en;
      const t = e(cl((f - a[0]) / (b[0] - a[0]))), A = st(a, f), B = st(b, f), p = L3(A.pos, B.pos, t);
      p[1] += Math.sin(Math.PI * t) * (b[3] || 0);
      dA.set(A.look[0] - A.pos[0], A.look[1] - A.pos[1], A.look[2] - A.pos[2]); dB.set(B.look[0] - B.pos[0], B.look[1] - B.pos[1], B.look[2] - B.pos[2]);
      const la = dA.length(), lb = dB.length(); dA.normalize(); dB.normalize();
      if (dA.dot(dB) < -0.999) dB.x += 0.02;
      qa.setFromUnitVectors(dA, dB.normalize()); q.identity().slerp(qa, t); const d = dA.clone().applyQuaternion(q).multiplyScalar(lerp(la, lb, t));
      s = { pos: p, look: [p[0] + d.x, p[1] + d.y, p[2] + d.z], fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) };
    }
    { let arc = 0, push = 0; const n = b ? b[0] - a[0] : 0, tt = b ? cl((f - a[0]) / n) : 0;
      if (b && b[2] === "linear" && n >= 12) { arc += ARC(i) * n * tt; push += PUSH * tt; }
      const p0 = keys[i - 1]; if (b && p0 && a[2] === "linear" && a[0] - p0[0] >= 12) { const e2 = b[2] === "outExpo" ? ease.outCubic : ease[b[2] || "inOutSine"] || ease.inOutSine; arc += ARC(i - 1) * (a[0] - p0[0]) * (1 - e2(tt)); push += PUSH * (1 - e2(tt)); }
      if (push) s.pos = L3(s.pos, s.look, push);
      if (arc) { const ox = s.pos[0] - s.look[0], oz = s.pos[2] - s.look[2], c = Math.cos(arc), sn = Math.sin(arc); s.pos = [s.look[0] + ox * c - oz * sn, s.pos[1], s.look[2] + ox * sn + oz * c]; } }
    // drone drift: orbit about a pivot at most 20 m ahead (a far look point would swing the camera metres sideways)
    const th = (2.2 * Math.sin(f / 53) + 0.5 * Math.sin(f / 19.7 + 1.3)) * Math.PI / 180;
    { const dx = s.look[0] - s.pos[0], dz = s.look[2] - s.pos[2], dh = Math.hypot(dx, dz) || 1, k = Math.min(dh, 20) / dh, cx = s.pos[0] + dx * k, cz = s.pos[2] + dz * k;
      const ox = s.pos[0] - cx, oz = s.pos[2] - cz, c = Math.cos(th), sn = Math.sin(th);
      s.pos = [cx + ox * c - oz * sn, s.pos[1] + 0.05 * Math.sin(f / 23 + 0.7), cz + ox * sn + oz * c]; }
    return s;
  };
}
const ARC = (i) => (i % 2 ? 1 : -1) * 0.2 * Math.PI / 180;
const PUSH = 0.12;
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// ----------------------------------------------------------------- small builders
function tankPanels(scene, N = 12) {
  // the tank = N curved steel panels, each hinged at its foot (pivot local +Z = outward) so it can peel open like a petal
  const canv = document.createElement("canvas"); canv.width = 256; canv.height = 512; const x = canv.getContext("2d"), R = P.rng(19);
  x.fillStyle = "#8f959b"; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(40,44,50,${0.25 + R() * 0.2})`; x.fillRect(0, i * 42.7, 256, 3); }      // riveted seams
  for (let i = 0; i < 9; i++) { const sx = R() * 256, w = 3 + R() * 7, L = 120 + R() * 300; const g = x.createLinearGradient(0, 512 - L, 0, 512);
    g.addColorStop(0, "rgba(70,30,8,0)"); g.addColorStop(0.3, "rgba(70,30,8,0.65)"); g.addColorStop(1, "rgba(50,20,5,0.9)"); x.fillStyle = g; x.fillRect(sx, 512 - L, w, L); }   // leak streaks
  const SK = B19.tankSkin({ N }), tex = SK.map;
  const canv2 = document.createElement("canvas"); canv2.width = 256; canv2.height = 512; const y = canv2.getContext("2d");
  y.fillStyle = "#5e3c24"; y.fillRect(0, 0, 256, 512); for (let i = 0; i < 12; i++) { y.fillStyle = "rgba(30,16,8,0.35)"; y.fillRect(0, i * 42.7, 256, 3); }
  for (let i = 0; i < 40; i++) { y.fillStyle = `rgba(${R() < 0.5 ? "90,60,35" : "40,22,10"},0.25)`; y.fillRect(R() * 256, R() * 512, 2 + R() * 10, 20 + R() * 120); }   // brush strokes
  const tex2 = new THREE.CanvasTexture(canv2); tex2.colorSpace = THREE.SRGBColorSpace;
  const paintPlane = new THREE.Plane(V(0, 1, 0), -999), greyPlane = new THREE.Plane(V(0, -1, 0), 999);
  const grey = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.0, emissive: "#3a3c40", emissiveIntensity: 0.6, side: THREE.DoubleSide, clippingPlanes: [greyPlane] });
  const brown = new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.6, metalness: 0.0, emissive: "#3a2414", emissiveIntensity: 0.5, side: THREE.DoubleSide, clippingPlanes: [paintPlane] });
  const panels = [], dth = (2 * Math.PI) / N;
  for (let i = 0; i < N; i++) {
    const th = i * dth, piv = new THREE.Group(); piv.rotation.order = "YXZ"; piv.rotation.y = th; piv.position.set(OX + TR * Math.sin(th), 0, OZ + TR * Math.cos(th)); scene.add(piv);
    const geo = new THREE.CylinderGeometry(TR, TR, TH, 6, 1, true, -dth / 2, dth); geo.translate(0, TH / 2, 0);
    for (const [m, dr] of [[grey, 0], [brown, 0.04]]) { const me = new THREE.Mesh(m === grey ? SK.remapUV(geo.clone(), i) : geo, m); me.position.set(0, 0, -TR); me.scale.setScalar(1 + dr / TR); me.castShadow = me.receiveShadow = true; piv.add(me); }
    for (const yy of [0.15, 5, 10, TH - 0.1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.08, 0.12, 6, 10, dth), P.M("#5a5f66", 0.5, 0.6)); ring.rotation.set(Math.PI / 2, 0, Math.PI / 2 - dth / 2); ring.position.set(0, yy, -TR); piv.add(ring); }
    panels.push({ piv, th, d: Math.floor(hash(i) * 4), far: i === 2 || i === 7, sp: hash(i + 9) });
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(TR + 0.3, 2.6, 36), P.M("#8a9096", 0.55, 0.05)); roof.material.side = THREE.DoubleSide; roof.material.emissive = new THREE.Color("#3a3c40"); roof.material.emissiveIntensity = 0.6; roof.position.set(OX, TH + 1.3, OZ); roof.castShadow = true; scene.add(roof);
  const ladder = new THREE.Group(); for (const s of [-0.4, 0.4]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, TH, 6), P.M("#4a4f55", 0.5, 0.6)); r.position.set(s, TH / 2, 0); ladder.add(r); }
  for (let k = 0; k < 30; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 5), P.M("#4a4f55", 0.5, 0.6)); r.rotation.z = Math.PI / 2; r.position.y = 0.4 + k * 0.5; ladder.add(r); }
  panels[3].piv.add(ladder); ladder.position.set(0, 0, 0.25);
  // rivets that pop off just before the burst
  const nR = 160, rivets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 6, 4), P.M("#3a3d42", 0.4, 0.7), nR); rivets.frustumCulled = false; scene.add(rivets);
  const m4 = new THREE.Matrix4();
  return { panels, roof, rivets, paintPlane, greyPlane, update(f, T) {
    // bulge + shiver before the burst
    const pre = T < 0 ? sm(738, BURST, f) : 0, shiver = pre * 0.06 * Math.sin(f * 2.3);
    for (const p of panels) {
      const tb = T - p.d / 30;
      let tilt = 0, out = 0, up = 0, spin = 0;
      if (tb > 0) { const u = cl(tb / 0.75); tilt = 1.52 * u * u; if (tb > 0.75) tilt = 1.52 + 0.08 * Math.exp(-(tb - 0.75) * 5) * Math.sin((tb - 0.75) * 18);
        out = 6 * (1 - Math.exp(-tb * 1.6)) + p.sp * 4 * (1 - Math.exp(-tb));
        if (p.far) { const u2 = cl(tb / 1.4); out += 30 * u2; up = 14 * 4 * u2 * (1 - u2); spin = 3.5 * u2; tilt = 1.52 * Math.min(1, u2 * 1.3); } }
      p.piv.position.set(OX + (TR + out) * Math.sin(p.th) + shiver * Math.cos(p.th), up, OZ + (TR + out) * Math.cos(p.th) - shiver * Math.sin(p.th));
      p.piv.rotation.x = tilt + 0.02 * pre * Math.sin(f * 1.7 + p.th * 3); p.piv.rotation.z = spin;
      p.piv.scale.set(1, 1, 1 + 0.03 * pre);
    }
    { const u = cl(T / 1.6); roof.position.set(OX - 14 * u, T > 0 ? TH + 1.3 + 10 * u * (1 - u) * 2 - (TH - 1.0) * u * u : TH + 1.3 + shiver * 3, OZ + 10 * u); roof.rotation.set(-0.4 * u, 0, 0.6 * u); }
    rivets.visible = f >= 744 && f < 800 && T < 1.1;
    if (rivets.visible) for (let i = 0; i < nR; i++) { const a = hash(i) * Math.PI * 2, yy = 1 + hash(i + 50) * (TH - 2), t0 = 744 + hash(i + 99) * 22, u = Math.max(0, (f - t0) / 30);
      const sc = f >= t0 ? 1 : 0, r = TR + 0.15 + u * (5 + 6 * hash(i + 7));
      m4.makeScale(sc, sc, sc).setPosition(OX + r * Math.cos(a), Math.max(0.15, yy + u * 4 - 9.8 * u * u * 2), OZ + r * Math.sin(a)); rivets.setMatrixAt(i, m4); }
    rivets.instanceMatrix.needsUpdate = true;
  } };
}

function elevatedRailway(world) {
  // Atlantic Avenue elevated along Commercial St: lattice girders on paired iron columns, sleepers + rails; split in
  // 14 m sections hinged at their +x end so the ones next to the tank can sag when the wave hits
  const g = new THREE.Group(); world.add(g); const iron = P.M("#3d5244", 0.55, 0.45), dark = P.M("#26302a", 0.6, 0.4), wood = P.M("#5d4330", 0.85);
  const Z = 30, Y = 8, SEC = 14, secs = [];
  for (let x0 = -126; x0 < 126; x0 += SEC) {
    const piv = new THREE.Group(); piv.position.set(x0 + SEC, Y, Z); g.add(piv); const s = new THREE.Group(); s.position.x = -SEC / 2; piv.add(s);
    for (const dz of [-2.6, 2.6]) { const gd = new THREE.Mesh(P.rbox(SEC, 1.5, 0.35, 0.05), iron); gd.position.set(0, -0.55, dz); s.add(gd);
      for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(P.rbox(0.12, 1.9, 0.14, 0.02), dark); b.position.set(-SEC / 2 + 1 + k * 2, -0.55, dz + Math.sign(dz) * 0.2); b.rotation.z = k % 2 ? 0.75 : -0.75; s.add(b); } }
    for (let k = 0; k < 18; k++) { const sl = new THREE.Mesh(P.rbox(0.45, 0.22, 6.0, 0.03), wood); sl.position.set(-SEC / 2 + 0.4 + k * 0.78, 0.31, 0); s.add(sl); }
    for (const dz of [-0.75, 0.75]) { const r = new THREE.Mesh(P.rbox(SEC, 0.18, 0.12, 0.02), P.MAT.steel()); r.position.set(0, 0.5, dz); s.add(r); }
    const deck = new THREE.Mesh(P.rbox(SEC, 0.25, 6.4, 0.04), dark); deck.position.y = 0.1; s.add(deck);
    for (const dz of [-3.1, 3.1]) { const rail = new THREE.Mesh(P.rbox(SEC, 0.08, 0.08, 0.02), dark); rail.position.set(0, 1.2, dz); s.add(rail);
      for (let k = 0; k < 8; k++) { const p = new THREE.Mesh(P.rbox(0.08, 1.1, 0.08, 0.02), dark); p.position.set(-SEC / 2 + k * 2, 0.65, dz); s.add(p); } }
    const col = new THREE.Group(); col.position.set(x0 + SEC, 0, Z); g.add(col);
    for (const dz of [-2.6, 2.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, Y - 1.2, 10), iron); c.position.set(0, (Y - 1.2) / 2, dz); col.add(c);
      const foot = new THREE.Mesh(P.rbox(1.1, 0.5, 1.1, 0.08), P.M("#b8ae9c", 0.9)); foot.position.set(0, 0.25, dz); col.add(foot); }
    const cap = new THREE.Mesh(P.rbox(0.6, 0.7, 6.4, 0.05), iron); cap.position.set(0, Y - 1.3, 0); col.add(cap);
    secs.push({ piv, col, x: x0 + SEC / 2, hit: Math.abs(x0 + SEC / 2 - OX) < 15 });
  }
  P.shadowAll(g); return { g, secs, Y, Z };
}

function horse(coat = "#6a4a30") {
  const g = new THREE.Group(), m = P.M(coat, 0.75), dk = P.M("#2a1c14", 0.8);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.2, 6, 12), m); body.rotation.z = Math.PI / 2; body.position.y = 1.35; g.add(body);
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.7, 4, 8), m); neck.position.set(0.85, 1.85, 0); neck.rotation.z = -0.7; g.add(neck);
  const head = new THREE.Mesh(P.rbox(0.75, 0.3, 0.28, 0.1), m); head.position.set(1.25, 2.15, 0); head.rotation.z = -0.5; g.add(head);
  const mane = new THREE.Mesh(P.rbox(0.7, 0.12, 0.1, 0.04), dk); mane.position.set(0.75, 2.05, 0); mane.rotation.z = -0.7; g.add(mane);
  for (const [x, z] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 1.1, 6), m); l.position.set(x, 0.55, z); g.add(l);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 6), dk); hf.position.set(x, 0.06, z); g.add(hf); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.8, 6), dk); tail.position.set(-1.05, 1.15, 0); tail.rotation.z = -0.4; g.add(tail);
  return P.shadowAll(g);
}

function warship() {
  // training gunboat at the wharf: grey hull, white deckhouse, two masts, one funnel
  const g = new THREE.Group(), hull = P.M("#5f666d", 0.55, 0.3);
  const h = new THREE.Mesh(P.rbox(9, 4.2, 42, 1.6), hull); h.position.y = 0.6; g.add(h);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(4.6, 9, 4), hull); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.45); bow.position.set(0, 0.6, -25); g.add(bow);
  const deck = new THREE.Mesh(P.rbox(8.4, 0.3, 41, 0.1), P.M("#a8865a", 0.7)); deck.position.y = 2.8; g.add(deck);
  const house = new THREE.Mesh(P.rbox(5, 2.6, 10, 0.3), P.M("#e9e4d8", 0.6)); house.position.set(0, 4.2, 2); g.add(house);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 5, 14), P.M("#2a2c30", 0.5)); fun.position.set(0, 7, 4); g.add(fun);
  for (const z of [-10, 14]) { const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 18, 8), P.M("#7a5a3a", 0.6)); mast.position.set(0, 11.5, z); g.add(mast);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 8, 6), P.M("#7a5a3a", 0.6)); yard.rotation.z = Math.PI / 2; yard.position.set(0, 16, z); g.add(yard); }
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), P.M("#c0392b", 0.7)); flag.material.side = THREE.DoubleSide; flag.position.set(0, 4.5, 21.5); g.add(flag);
  return P.shadowAll(g);
}

function courthouse() {
  const g = new THREE.Group(), st = P.M("#d9d0bc", 0.8);
  const base = new THREE.Mesh(P.rbox(22, 1.2, 12, 0.2), st); base.position.y = 0.6; g.add(base);
  const body = new THREE.Mesh(P.rbox(20, 9, 9, 0.2), st); body.position.set(0, 5.7, -1); g.add(body);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 8, 12), P.M("#efe8d8", 0.6)); c.position.set(-8 + i * 3.2, 5.2, 4.5); g.add(c); }
  const ped = new THREE.Mesh(new THREE.ConeGeometry(12.5, 3.5, 3), st); ped.rotation.set(0, Math.PI / 2, 0); ped.scale.set(0.45, 1, 1); ped.position.set(0, 11.6, 3.5); g.add(ped);
  const roof = new THREE.Mesh(P.rbox(21, 0.8, 11, 0.2), P.M("#5a6270", 0.6)); roof.position.set(0, 10.5, 0); g.add(roof);
  return P.shadowAll(g);
}

function giantBrush() {
  // real fine artist's brush at 1:105 - bristles ~12 m wide; handle runs 190 m up out of frame. Tip at the origin, along +Y.
  const g = new THREE.Group();
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 0.6, 22, 24), P.M("#8a5a34", 0.7)); tip.scale.z = 0.45; tip.position.y = 11; g.add(tip);
  const wet = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 0.5, 10, 24), P.M("#5e3c24", 0.25, 0.1)); wet.scale.z = 0.5; wet.position.y = 5; g.add(wet);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 5.4, 26, 32), P.M("#cfd3d6", 0.25, 1)); fer.position.y = 35; g.add(fer);
  for (const y of [26, 44]) { const r = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.5, 8, 32), P.M("#aab0b5", 0.3, 1)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const hnd = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 3.6, 180, 24), P.M("#b5482f", 0.35)); hnd.position.y = 138; g.add(hnd);
  return P.shadowAll(g);
}

export async function build({ scene, look, camera }) {
  try { TALK = await (await fetch("/shorts_molasses_talk.json")).json(); } catch { TALK = []; }
  const DIO = true; globalThis.__DIO = true;

  // ================================================================ the board (world group, clipped to the plinth)
  const world = new THREE.Group(); scene.add(world);
  const DX0 = -115, DX1 = 115, DZ0 = -110, DZ1 = 175, DT = -22;
  const flats = [{ x: 0, z: 0, r: 210, y: 0, blend: 16 }];
  for (let x = -280; x <= 280; x += 40) flats.push({ x, z: 162, r: 46, y: -7, blend: 4 });
  const ter = makeTerrain({ biome: "meadow", seed: 9, height: 2, size: 700, seg: 360, flat: flats,
    palette: { ground: ["#7d7563", "#8c8470", "#9e957d"], verge: "#857c68" },
    paths: [{ points: [[-200, 30], [200, 30]], width: 13, kind: "road" }, { points: [[-62, 30], [-62, -200]], width: 8, kind: "road" }, { points: [[48, 30], [48, -200]], width: 8, kind: "road" },
            { points: [[-200, 0], [200, 0]], width: 6, kind: "road" }, { points: [[-200, -48], [200, -48]], width: 6, kind: "road" }, { points: [[-200, 100], [200, 100]], width: 7, kind: "road" }] });
  world.add(ter.group); applyGround(ter);
  const harbor = water({ w: 600, d: 130, color: "#3e6c74", amp: 0.08 }); harbor.position.set(0, -3.6, 178); world.add(harbor);
  world.add(embankment({ z: 114, dir: 1, x0: -300, x1: 300 }));

  // North End brick rows (B19: merged tenement rows; front faces +Z on rows 12/-36/-84, -Z on -12/-60)
  const houses = [];
  for (const [z, fc, sd] of [[12, 1, 1], [-12, -1, 2], [-36, 1, 3], [-60, -1, 4], [-84, 1, 5]])
    houses.push(B19.houseRow(world, { z, facing: fc, seed: 40 + sd, x0: -114, x1: 112, gaps: [[-67, -57], [42, 54], ...(z === -84 ? [[-57, -23]] : [])],
      floors: z === 12 ? (x) => (x > -60 && x < -16 ? 3 : undefined) : undefined }));   // keep the 945 sight line (-44,15,6) over the row
  // harbour side: wooden warehouse + freight shed, engine house 31
  { const w1 = B19.warehouse({ w: 34, d: 16, h: 7, seed: 3, sign: "WHARF STORAGE CO." }); w1.position.set(-60, 0, 78); world.add(w1);
    const w2 = B19.shed({ w: 18, d: 12, h: 6.5, seed: 4, sign: "FREIGHT SHED" }); w2.position.set(-88, 0, 52); world.add(w2); }
  const fire = new THREE.Group(); fire.add(B19.firehouse({ w: 13, d: 11, name: "ENGINE 31" })); fire.position.set(36, 0, 78); fire.rotation.y = Math.PI; world.add(fire);
  const pier = new THREE.Mesh(P.rbox(16, 1.2, 46, 0.1), P.M("#8a6a48", 0.85)); pier.position.set(72, 0.2, 136); world.add(pier);
  for (let z = 116; z < 160; z += 5) for (const x of [65, 79]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 9, 8), P.M("#5a4430", 0.9)); p.position.set(x, -4, z); world.add(p); }
  const ship = warship(); ship.position.set(95, -2.2, 140); world.add(ship);
  const court = B19.courthouse(); court.position.set(-40, 0, -100); world.add(court);
  // street life: lamps, trees on the hill, wagons + horses, the train on the El
  for (let x = -100; x < 110; x += 22) for (const z of [21.5, 38.5]) { const l = lampStandard({ h: 4.4, n: 1, color: "#2a3a30" }); l.position.set(x + (z > 30 ? 11 : 0), 0, z); world.add(l); }
  world.add(scatterTrees(ter, { kind: "broadleaf", points: [[-100, -104, 1.0], [-88, -104, 0.9], [-12, -104, 1.1], [10, -102, 0.95], [70, -104, 1.05], [96, -100, 0.9], [-104, 100, 0.8], [104, 104, 0.85]], avoidFlat: false, seed: 8 }));
  const RW = elevatedRailway(world);
  const train = new THREE.Group(); for (let i = 0; i < 2; i++) { const c = P.railCar({ kind: "passenger", color: "#6a2a22", seed: 30 + i, length: 11 }); c.rotation.y = Math.PI / 2; c.position.x = i * 11.8; train.add(c); } train.position.set(0, RW.Y + 0.42, RW.Z); world.add(train);
  const wagons = [[8, 35.5, 1, "#6a4a30"], [22, 25, -1, "#3a2a22"], [-40, 35.5, 1, "#8a6a4a"]].map(([x, z, dir, coat], i) => {
    const g = new THREE.Group(); const hs = horse(coat); hs.position.x = 2.2; g.add(hs); const c = P.cart({ seed: 40 + i }); c.rotation.y = Math.PI / 2; c.position.x = -1.4; g.add(c);
    const load = new THREE.Mesh(P.rbox(1.8, 0.9, 1.2, 0.1), P.M(["#b3814b", "#7a7a68", "#9a6a3a"][i], 0.8)); load.position.set(-1.4, 1.35, 0); g.add(load);
    g.position.set(x, 0, z); g.rotation.y = dir > 0 ? 0 : Math.PI; P.shadowAll(g); world.add(g); return { g, hs, x0: x, z, dir }; });

  // ================================================================ DIORAMA: plinth, gilded frame, mahogany table, workshop
  const LIFE = buildStreetLife(world, { ter, floodH, burst: BURST, houses, scene, scatterTrees });
  const TT = buildTabletop(scene, { clipRoot: world, heightAt: ter.heightAt, bounds: [DX0, DX1, DZ0, DZ1], tableY: DT, frame: { topY: 4, T: 12 },
    pencil: [190, 250], pots: [[175, 200, "#5e3c24"], [205, 160, "#2f6aa8"], [170, -70, "#f2b632"]], outdoor: true });
  const OD = buildOutdoor(scene, look, { bounds: [DX0, DX1, DZ0, DZ1], tableY: DT, avoid: [[345, 700, 250]] });

  // ================================================================ tank (outside the clip group: own clip planes for the paint)
  const TK = tankPanels(scene);
  // the molasses sheet: a height-field over the land, glossy dark amber like poured resin
  const MW = 232, MD = 226, mgeo = new THREE.PlaneGeometry(MW, MD, 232, 226); mgeo.rotateX(-Math.PI / 2); mgeo.translate(0, 0, (DZ0 + 116) / 2);
  const mpa = mgeo.attributes.position, mbase = Float32Array.from(mpa.array);
  const molM = new THREE.MeshPhysicalMaterial({ color: "#3a2412", emissive: "#3a220e", emissiveIntensity: 1.0, roughness: 0.26, metalness: 0.0, envMapIntensity: 1.0, specularIntensity: 0.45, specularColor: new THREE.Color("#ffc890") });
  const mol = new THREE.Mesh(mgeo, molM); mol.receiveShadow = false; mol.castShadow = false; mol.frustumCulled = false; scene.add(mol);
  let lastMolKey = "";
  const molUpdate = (f, T) => {
    mol.visible = T > 0 && !(f >= 1734 && f < 1832); if (!mol.visible) return;
    const t = f / 30, key = T.toFixed(4) + "|" + (f % 1000); if (key === lastMolKey) return; lastMolKey = key;
    for (let i = 0; i < mpa.count; i++) { const x = mbase[i * 3], z = mbase[i * 3 + 2], h = floodH(x, z, T, t); mpa.setY(i, h > 0.03 ? h : -0.4); }
    mpa.needsUpdate = true; mgeo.computeVertexNormals();
    const cool = sm(1381, 1440, f); molM.roughness = lerp(0.42, 0.55, cool); molM.color.set(cool > 0 ? "#" + new THREE.Color("#3a2412").lerp(new THREE.Color("#302010"), cool).getHexString() : "#3a2412");
  };
  // spray: dark droplets thrown off the wall front
  const nS = 500, spray = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 6, 4), molM, nS); spray.frustumCulled = false; scene.add(spray);
  const sm4 = new THREE.Matrix4();
  const sprayUpdate = (f, T) => { spray.visible = T > 0.05 && T < 6; if (!spray.visible) return;
    for (let i = 0; i < nS; i++) { const a = hash(i) * Math.PI * 2, life = 0.9, t0 = hash(i + 3) * 5.5, u = (T - t0) / life;
      if (u < 0 || u > 1) { sm4.makeScale(0, 0, 0); spray.setMatrixAt(i, sm4); continue; }
      const R0 = Rf(t0, a), hw = Hw(t0), v = 6 + 8 * hash(i + 5), r = R0 + v * u * life, y = hw * (0.6 + 0.5 * hash(i + 8)) + 7 * u * life - 4.9 * Math.pow(u * life, 2) * 2;
      const sc = (0.5 + hash(i + 11)) * (1 - u * 0.5); sm4.makeScale(sc, sc, sc).setPosition(OX + r * Math.cos(a), Math.max(0, y), OZ + r * Math.sin(a)); spray.setMatrixAt(i, sm4); }
    spray.instanceMatrix.needsUpdate = true; };

  // ================================================================ workshop-scale props (1:105 real objects on the table)
  const brush = giantBrush(); scene.add(brush); brush.visible = false;
  const thermo = (() => { const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 92, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: "#e8f2ff", roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false })); glass.position.y = 46; g.add(glass);
    const back = new THREE.Mesh(P.rbox(7, 96, 1.2, 0.4), P.M("#f4efe2", 0.6)); back.position.set(0, 48, -3.2); g.add(back);
    for (let k = 0; k < 18; k++) { const t = new THREE.Mesh(P.rbox(k % 3 ? 2.2 : 3.6, 0.35, 0.2, 0.05), P.M("#2a2a2a", 0.5)); t.position.set(-1.6, 8 + k * 4.6, -2.5); g.add(t); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16), P.M("#c8201a", 0.25, 0.1)); bulb.position.y = 0; g.add(bulb);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1, 16), P.M("#d8261c", 0.25, 0.1)); col.position.y = 0; g.add(col);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), P.M("#cfd3d6", 0.3, 1)); cap.position.y = 92; g.add(cap);
    P.shadowAll(g); glass.castShadow = false; g.position.set(-62, 0, 44); g.rotation.y = 0.5; scene.add(g); return { g, col }; })();
  const lblCold = label("2°F", { h: 7, color: "#bfe0ff" }), lblWarm = label("41°F", { h: 7, color: "#ffb070" }); scene.add(lblCold, lblWarm); lblCold.visible = lblWarm.visible = false;
  // balance with two jars (explanation): beam along x, pivot at (300, DT+118, 60)
  const BX = 300, BZ = 60, bal = (() => { const g = new THREE.Group(), brass = P.M("#d9a84a", 0.3, 1.0);
    const base = new THREE.Mesh(P.rbox(44, 4, 28, 1.5), P.M("#4a2e1c", 0.5)); base.position.set(BX, DT + 2, BZ); g.add(base);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 3.0, 74, 20), brass); post.position.set(BX, DT + 39, BZ); g.add(post);
    const beam = new THREE.Group(); beam.position.set(BX, DT + 76, BZ); g.add(beam);
    const bm = new THREE.Mesh(P.rbox(86, 2.6, 2.6, 0.8), brass); beam.add(bm);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 12), brass); beam.add(knob);
    const pans = [-40, 40].map((x) => { const pan = new THREE.Group(); pan.position.set(x, 0, 0); beam.add(pan);
      for (const a of [0, 2.09, 4.19]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 46, 6), brass); r.position.set(Math.cos(a) * 9, -23, Math.sin(a) * 9); r.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); pan.add(r); }
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(19, 15, 2.6, 40), brass); dish.position.y = -47; pan.add(dish); return pan; });
    const jar = (fill) => { const j = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 32, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: "#eef6ff", roughness: 0.04, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }));
      gl.position.y = 16; j.add(gl); const fl = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 25, 40), fill); fl.position.y = 12.7; j.add(fl);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 2.4, 40), P.M("#c9a24a", 0.35, 0.9)); lid.position.y = 33; j.add(lid); return { j, fl, gl }; };
    const wj = jar(new THREE.MeshPhysicalMaterial({ color: "#6fb0e8", roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 })), mj = jar(new THREE.MeshPhysicalMaterial({ color: "#6a3a14", emissive: "#4a2a0c", emissiveIntensity: 0.5, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 }));
    wj.j.position.y = -45.6; pans[0].add(wj.j); mj.j.position.y = -45.6; pans[1].add(mj.j);
    P.shadowAll(g); return { g, beam, pans, wj, mj }; })();
  scene.add(bal.g); bal.g.visible = false;
  // honey dipper over the molasses jar: a slow thick strand (cold = thick)
  const dip = (() => { const g = new THREE.Group(), wood = P.M("#c89a5a", 0.6);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 110, 12), wood); stick.position.y = 55 + 12; g.add(stick);
    for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(5.5 - Math.abs(k - 2) * 0.9, 1.4, 8, 24), wood); r.rotation.x = Math.PI / 2; r.position.y = 2 + k * 2.6; g.add(r); }
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(5, 4, 12, 20), molM); coat.position.y = 6; g.add(coat);
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16), molM); g.add(strand);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), molM); g.add(drop);
    P.shadowAll(g); g.scale.setScalar(0.55); scene.add(g); g.visible = false; return { g, strand, drop }; })();
  const frost = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, 32, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#dff0ff", roughness: 0.9, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  frost.position.y = 16; bal.mj.j.add(frost);
  // snow cover for the deep freeze (thin white sheet + roof caps fade away on the thaw)
  const snowSheet = new THREE.Mesh(new THREE.PlaneGeometry(230, 225), new THREE.MeshStandardMaterial({ color: "#f4f6fa", roughness: 0.95, transparent: true, opacity: 0, depthWrite: false }));
  snowSheet.rotation.x = -Math.PI / 2; snowSheet.position.set(0, 0.06, 3); snowSheet.receiveShadow = true; scene.add(snowSheet);
  const snow = snowfall(2400, { box: 60, size: 0.08 }); scene.add(snow);
  // scent curls over the street (the North End smelled sweet for decades)
  const curls = [0, 1, 2, 3, 4].map((i) => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 20, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: "#c98a4a", transparent: true, opacity: 0, depthWrite: false })); scene.add(c); return c; });

  // labels (camera-relative)
  const L = (t, c = "#ffe08a", h = 0.5) => { const l = label(t, { h, color: c }); l.visible = false; scene.add(l); return l; };
  const LB = { time: L("12:30 PM"), ft: L("25 FT HIGH"), mph: L("35 MPH"), q: L("?", "#ffffff", 0.8), tests: L("TESTS: SKIPPED", "#ff8a7a"), water: L("WATER  1.0", "#9fd0ff"), mol: L("MOLASSES  1.4", "#ffb070"),
    tons: L("10,000+ TONS", "#ffe08a"), cold: L("COLD = THICK", "#bfe0ff"), day: [1, 2, 3, 4].map((d) => L("DAY " + d, "#ffe08a")), anar: L("ANARCHISTS?", "#ff8a7a"), tank: L("THE TANK", "#7dff8a"),
    gal: L("2,300,000 GALLONS", "#ffe08a") };
  const placeL = (l, f, cm, d, up, rt = 0, op = 1) => { const rs = rigD(f), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), u = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), r = fw.clone().cross(u).normalize();
    l.visible = op > 0.01; l.position.copy(cp).addScaledVector(fw, d).addScaledVector(u, up).addScaledVector(r, rt); l.material.opacity = op; };
  const win = (f, a, b, fade = 6) => sm(a, a + fade, f) * (1 - sm(b - fade, b, f));

  // ================================================================ cast (StickPuppet game pieces)
  const kid = new Puppet({ outfit: { color: "#f2b632" }, hat: { kind: "cap" }, height: 1.2, seed: 63 });
  const treas = new Puppet({ outfit: { color: "#3f6a3a" }, hat: { kind: "top" }, height: 1.75, seed: 61 });
  const judge = new Puppet({ outfit: { color: "#1f2024" }, hat: { kind: "top" }, height: 1.8, seed: 72 });
  const crowdCols = ["#c0392b", "#2f6aa8", "#e8672a", "#6a4a7a", "#3f6a3a", "#2f4f5f", "#9a6a3a", "#8a3a3a"];
  const crowd = crowdCols.map((c, i) => new Puppet({ outfit: { color: c }, ...(i % 3 === 0 ? { hat: { kind: "cap" } } : i % 3 === 1 ? { hat: { kind: "beanie" } } : {}), height: 1.62 + 0.06 * (i % 4), seed: 80 + i }));
  const sailors = [0, 1, 2].map((i) => new Puppet({ outfit: { color: "#e9eef4" }, hat: { kind: "cap" }, height: 1.75, seed: 90 + i }));
  const cast = [kid, treas, judge, ...crowd, ...sailors];
  for (const p of cast) { scene.add(p.object); p.object.visible = false; }
  const stickProp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), P.M("#8a5a30", 0.8)); scene.add(stickProp); stickProp.visible = false;
  const clip = new THREE.Mesh(P.rbox(0.32, 0.42, 0.03, 0.01), P.M("#e9dcc0", 0.7)); scene.add(clip); clip.visible = false;
  const shovels = sailors.map(() => { const s = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), P.M("#8a5a30", 0.8)); s.add(h); const b = new THREE.Mesh(P.rbox(0.28, 0.34, 0.03, 0.01), P.MAT.steel()); b.position.y = -0.65; s.add(b); scene.add(s); s.visible = false; return s; });
  const _cp = V(), _tc = V();
  const holdIn = (o, p, cm, hand = "handA", lift = 0, face = true) => { o.visible = true; p.anchor(hand, o.position); cm.getWorldPosition(_cp); _tc.copy(_cp).sub(o.position).normalize(); o.position.addScaledVector(_tc, 0.05); o.position.y += lift; if (face) o.lookAt(_cp); };

  // crowd blocking: street spots; after the burst each piece runs away from the tank until the front catches it
  const SPOTS = [[-28, 23.5], [-6, 37.5], [14, 23.0], [30, 37.0], [-44, 37.5], [6, 44], [-22, 46], [40, 23.5]];
  const runPos = (i, T) => { const [x0, z0] = SPOTS[i], dx = x0 - OX, dz = z0 - OZ, d0 = Math.hypot(dx, dz), ux = dx / d0, uz = dz / d0, a = Math.atan2(dz, dx), v = 3.2 + 0.8 * hash(i);
    if (T <= 0.25) return { x: x0, z: z0, caught: false, run: false };
    let tc = null; for (let s = 0.25; s <= T; s += 0.05) { if (Rf(s, a) >= d0 + v * (s - 0.25)) { tc = s; break; } }
    const tt = tc == null ? T : tc, dd = v * (tt - 0.25); return { x: x0 + ux * dd, z: z0 + uz * dd, caught: tc != null, run: tc == null, h: Math.atan2(ux, uz) }; };

  // ================================================================ camera plan (voice frames; words.json)
  // ---- shot builders: every shot MOVES (u runs linearly f0..f1, clamped). A key = [arrive frame, shot, ease, arc]; the same
  // shot repeated with "hold" plays it on. Transitions blend two MOVING shots, so speed carries across keys (no dead stops).
  const D2R = Math.PI / 180, lin = (x) => x;
  const dolly = ({ f0, f1, p, l, fov = [44, 44], roll = [0, 0], e = lin }) => (f) => { const u = e(cl((f - f0) / (f1 - f0)));
    return S(L3(p[0], p[1], u), L3(l[0], l[1], u), lerp(fov[0], fov[1], u), lerp(roll[0], roll[1], u)); };
  const orbit = ({ f0, f1, c, R, a, y, l, fov = [44, 44], roll = [0, 0], e = lin }) => (f) => { const u = e(cl((f - f0) / (f1 - f0))), an = lerp(a[0], a[1], u) * D2R, r = lerp(R[0], R[1], u);
    return S([c[0] + r * Math.cos(an), lerp(y[0], y[1], u), c[2] + r * Math.sin(an)], L3(l[0], l[1], u), lerp(fov[0], fov[1], u), lerp(roll[0], roll[1], u)); };
  // hook: FPV swoop down the street to the frozen wave lip (Dutch), then the rewind pulls us back as it drains into the tank
  const H = dolly({ f0: 40, f1: 104, p: [[62, 22, 22], [66, 3.4, 47]], l: [[0, 3, 46], [-10, 4, 60]], fov: [46, 50], roll: [0, -8], e: (x) => x * x * (2 - x) });
  const RWD = (f) => { const u = cl((f - 104) / 22), uy = ease.outCubic(cl(u * 1.6)), ux = ease.inOutSine(u);   // rise first, then hop over the El
    return S([lerp(66, 40, ux), lerp(3.4, 12, uy), lerp(47, 24.6, ux)], L3([-10, 4, 60], [OX, 8, OZ], u), lerp(50, 46, u), lerp(-8, 0, u)); };
  // "mild January lunchtime ... North End": fast low dolly along the El, columns whipping past 1.4 m to the right
  const ST = dolly({ f0: 126, f1: 215, p: [[44, 4.0, 25.6], [2, 3.4, 25.6]], l: [[-70, 4, 31], [-80, 4, 33]], fov: [46, 46] });
  // "fifty feet tall": crane from worm's-eye at the tank foot to above the roof, orbiting with the kid in front as the scale
  const TC = orbit({ f0: 240, f1: 375, c: [OX, 0, OZ], R: [36, 46], a: [-50, -10], y: [0.8, 32], l: [[OX, 8, OZ], [OX, 11, OZ]], fov: [56, 44] });
  // kid scrapes the drips: swoop down, slow close orbit
  const KD = orbit({ f0: 370, f1: 450, c: [1.2, 0, 60.6], R: [6.5, 5], a: [-85, 5], y: [1.5, 1.1], l: [[0.9, 1.0, 60.9], [0.9, 1.0, 60.9]], fov: [44, 40] });
  // brush paints the tank: high orbit
  const BR = orbit({ f0: 447, f1: 525, c: [OX, 0, OZ], R: [60, 55], a: [-35, -5], y: [32, 24], l: [[OX, 9, OZ], [OX, 8, OZ]], fov: [42, 42] });
  // the treasurer: low-angle push-in from medium to a close-up
  const TQ = orbit({ f0: 516, f1: 645, c: [8.6, 0, 52.1], R: [8, 3.4], a: [-15, -85], y: [0.9, 1.55], l: [[8.6, 1.3, 52.1], [8.6, 1.6, 52.1]], fov: [44, 38], roll: [0, 3] });
  // deep freeze: crane up the giant thermometer with the rising red column
  const FRZ = dolly({ f0: 640, f1: 740, p: [[-36, 14, 82], [-38, 56, 84]], l: [[-62, 14, 44], [-62, 62, 44]], fov: [44, 44] });
  // 12:30 - worm's-eye creep at the shuddering tank, tension zoom + growing Dutch
  const BU = dolly({ f0: 728, f1: 770, p: [[27, 2.8, 37], [21.5, 2.2, 42.5]], l: [[OX, 8, 68], [OX, 9, 69]], fov: [50, 40], roll: [0, -7] });
  // the wall: camera races ahead of the front at street level (the wave gains), then cranes up over it
  const AW = -0.25, DW = [Math.cos(AW), Math.sin(AW)], NW = [-DW[1], DW[0]];
  const CH = (f) => { const T = Math.max(0.3, Tflood(f)), R = Rf(T, AW), u = cl((f - 776) / (851 - 776)), gap = lerp(40, 14, u), side = lerp(14, 8, u), up = sm(851, 895, f);
    const px = OX + DW[0] * (R + gap) + NW[0] * side, pz = OZ + DW[1] * (R + gap) + NW[1] * side;
    const fx = OX + DW[0] * (R - 4), fz = OZ + DW[1] * (R - 4);
    return S([px, lerp(2.5, 5, u) + 40 * up, pz], [lerp(fx, 20, up), lerp(Hw(T) * 0.75, 0, up), lerp(fz, 55, up)], lerp(50, 46, u), lerp(-4, -8, u) * (1 - up)); };
  // "thirty-five miles an hour": rotating god view over the spreading brown
  const GV = orbit({ f0: 884, f1: 945, c: [0, 0, 40], R: [30, 30], a: [-60, 10], y: [240, 215], l: [[0, 0, 40], [0, 0, 40]], fov: [44, 44] });
  // "cracks the elevated railway": FPV dive onto the El, banking along the deck toward the sagging spans
  const EL = dolly({ f0: 928, f1: 985, p: [[52, 10.6, 30], [16, 10.2, 30]], l: [[-20, 6.5, 30], [-26, 5, 30]], fov: [54, 48], roll: [8, -6] });
  // whip-pan to the firehouse, push in while it is knocked off its foundation
  const FH = dolly({ f0: 974, f1: 1036, p: [[19, 10.3, 31], [32, 8.5, 46]], l: [[36, 5, 78], [41, 3, 83]], fov: [46, 40] });
  // horses: low street-level slide, swept wagon close in the foreground
  const HO = dolly({ f0: 1014, f1: 1058, p: [[44, 3.4, 19.4], [24, 3.1, 19.4]], l: [[18, 1.2, 23], [14, 1.0, 25]], fov: [46, 46] });
  // "Wait, how can syrup hit that hard?": crane up to the kid on the El, push in to the face
  const KQ = dolly({ f0: 1052, f1: 1130, p: [[30.4, 10.6, 24.0], [27.6, 10.3, 26.4]], l: [[24.5, 9.5, 30.3], [24.5, 9.5, 30.3]], fov: [44, 38] });
  // the balance on the table: orbit
  const BA = orbit({ f0: 1122, f1: 1305, c: [BX, 0, BZ], R: [210, 175], a: [40, 125], y: [DT + 60, DT + 50], l: [[BX, DT + 40, BZ], [BX, DT + 38, BZ]], fov: [40, 40] });
  // honey dipper: push in + crane down the strand
  const DP = dolly({ f0: 1298, f1: 1380, p: [[BX + 50, DT + 52, 170], [BX + 44, DT + 44, 128]], l: [[BX + 40, DT + 36, BZ], [BX + 41, DT + 37, BZ]], fov: [42, 38] });
  // "cools, slows ... like glue": the track itself decelerates to a crawl
  const GL = dolly({ f0: 1392, f1: 1470, p: [[-70, 3.4, 46], [-38, 2.8, 45]], l: [[-50, 1.2, 32], [-24, 1.2, 41.7]], fov: [46, 44], e: ease.outCubic });
  // sailors: track ahead of them as they wade toward us, push in on "every step is a fight"
  const sailC = (f) => { const u = cl((f - 1471) / 80); return [lerp(65.2, 57.8, u), lerp(110, 82, u)]; };
  const SA = (f) => { const [x, z] = sailC(f), k = sm(1518, 1545, f), an = lerp(-150, -95, cl((f - 1462) / 100)) * D2R, r = lerp(10, 5.2, k); return S([x + r * Math.cos(an), lerp(2.4, 1.7, k), z + r * Math.sin(an)], [x, 1.2, z], lerp(46, 40, k), lerp(0, -4, k)); };
  // four days, harbour brown: descending high orbit
  const HB = orbit({ f0: 1550, f1: 1650, c: [40, 0, 108], R: [70, 50], a: [-120, -50], y: [58, 44], l: [[40, 0, 112], [42, 0, 116]], fov: [44, 44] });
  // court: arc with Dutch on "anarchists", whip-pan + snap zoom to the judge on "the court blames the tank"
  const CT = orbit({ f0: 1640, f1: 1700, c: [-40, 0, -89], R: [9, 7], a: [72, 48], y: [2.6, 2.0], l: [[-41.5, 1.5, -88.5], [-42, 1.5, -88.5]], fov: [44, 40], roll: [0, -8] });
  const JU = dolly({ f0: 1690, f1: 1730, p: [[-35.5, 1.9, -84], [-36, 1.8, -84.8]], l: [[-37.6, 1.8, -90], [-38.4, 1.8, -90]], fov: [32, 30], roll: [6, 3] });
  // locals: low orbit + crane around the sniffing group
  const LO = orbit({ f0: 1736, f1: 1835, c: [20.3, 0, 20.8], R: [7, 5.5], a: [25, 70], y: [1.4, 2.6], l: [[19.6, 1.5, 20.6], [19.6, 1.6, 20.6]], fov: [44, 42] });
  const cam = camTrack([
    [0, H],
    [104, H, "hold"],                 // "killed twenty-one people" - swoop to the frozen wave lip
    [126, RWD, "inOutSine"],          // rewind: the wave drains back into the tank
    [146, ST, "inOutSine"],           // "mild January lunchtime ... North End": low dolly along the El
    [212, ST, "hold"],
    [240, TC, "inOutSine"],           // "beside a giant steel tank": turn through the El columns
    [370, TC, "hold"],                // "fifty feet tall ... two million gallons": crane up
    [390, KD, "outCubic"],            // "It leaks, and a kid scrapes the drips"
    [447, KD, "hold"],
    [470, BR, "inOutSine", 6],        // "paints the tank brown"
    [516, BR, "hold"],
    [536, TQ, "outCubic"],            // the treasurer
    [640, TQ, "hold"],
    [664, FRZ, "inOutSine", 25],       // deep freeze -> forty-one degrees
    [728, FRZ, "hold"],
    [748, BU, "inOutSine", 12],       // "At twelve thirty"
    [766, BU, "hold"],                // BURST
    [780, CH, "outCubic"],            // "A wall of molasses" - snap back, race ahead of the front
    [884, CH, "hold"],                // "twenty-five feet high" - crane up over it
    [900, GV, "inOutSine"],           // "thirty-five miles an hour" - god view
    [928, GV, "hold"],
    [942, EL, "inOutSine"],           // "It cracks the elevated railway" - dive onto the El
    [974, EL, "hold"],
    [983, FH, "outCubic"],            // "wrecks a firehouse" - whip-pan
    [1014, FH, "hold"],
    [1032, HO, "inOutSine", 8],       // "sweeps away horses"
    [1052, HO, "hold"],
    [1068, KQ, "inOutSine"],          // "Wait, how can syrup hit that hard?"
    [1122, KQ, "hold"],
    [1160, BA, "inOutSine", 70],      // out to the table: the balance
    [1298, BA, "hold"],
    [1326, DP, "inOutSine"],          // honey dipper
    [1370, DP, "hold"],
    [1392, S([BX - 80, DT + 150, 280], [40, 0, 60], 46), "inOutSine", 20],
    [1414, GL, "inOutSine", 10],      // "cools, slows, and grabs everything like glue"
    [1462, GL, "hold"],
    [1486, SA, "inOutSine", 24],          // sailors wade in
    [1550, SA, "hold"],
    [1572, HB, "inOutSine", 10],      // four days; the harbour turns brown
    [1638, HB, "hold"],
    [1660, CT, "inOutSine", 20],      // court: "blames anarchists"
    [1690, CT, "hold"],
    [1697, JU, "outCubic"],           // "but the court blames the tank" - whip to the judge
    [1722, JU, "hold"],
    [1738, S([14, 24, 34], [20, 1.5, 21], 44), "inOutSine", 30],
    [1752, LO, "inOutSine"],          // locals: smells sweet
    [1830, LO, "hold"],
  ]);
  // hits: camera kicks (vertical shake + roll) and snap-zoom punches (fov multiplier, fast attack, exponential release)
  const kicks = [{ f: BURST, amp: 0.06 }, { f: 944, amp: 0.04 }, { f: 986, amp: 0.04 }, { f: 1700, amp: 0.02 }];
  const punches = [{ f: 597, k: -0.16, len: 40 }, { f: BURST, k: 0.3, len: 14 }, { f: 944, k: -0.14, len: 16 }, { f: 986, k: 0.16, len: 14 }, { f: 1695, k: -0.12, len: 30 }];
  const rigF = (f) => { const s = cam(f); let dy = 0, dr = 0, pf = 0; for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 9) { const a = k.amp * Math.pow(1 - d / 9, 2) * (d % 2 ? -1 : 1); dy += a; dr += a * 20; } }
    for (const p of punches) { const d = f - p.f; if (d >= 0) pf += p.k * (d < 3 ? d / 3 : Math.exp(-(d - 3) / p.len)); }
    return { ...s, pos: [s.pos[0], s.pos[1] + dy, s.pos[2]], fov: s.fov * (1 + pf), roll: s.roll + dr }; };
  // intro: WHOLE board from high above (frame 0), log-distance dive under the first line; outro: back out to the table
  const WIDE0 = { look: [0, -4, 40], fov: 40 }, WIDE1 = { pos: [330, 230, 820], look: [40, 105, 60], fov: 40 };
  const logMix = (k, a) => (Math.exp(a * k) - 1) / (Math.exp(a) - 1);
  const OUT0 = 1830;
  const rigD = (f) => {
    if (f < 40) { const o = rigF(40), u = sm(-PRE, 8, f), el = lerp(60, 44, u) * Math.PI / 180, az = lerp(14, 20, u) * Math.PI / 180, dist = lerp(900, 760, u);
      const W = [WIDE0.look[0] + dist * Math.sin(az) * Math.cos(el), WIDE0.look[1] + dist * Math.sin(el), WIDE0.look[2] + dist * Math.cos(az) * Math.cos(el)];
      const fr = logMix(1 - s5((f + PRE) / (40 + PRE)), 4);
      return { ...o, pos: L3(o.pos, W, fr), look: L3(o.look, WIDE0.look, Math.min(1, fr * 1.25)), fov: lerp(o.fov, WIDE0.fov, fr), roll: 0 }; }
    if (f >= OUT0) { const o = rigF(OUT0), W = L3(WIDE1.pos, WIDE1.look, Math.max(0, f - 1880) * 0.0032), fr = logMix(s5((f - OUT0) / 46), 3);
      return { ...o, pos: L3(o.pos, W, fr), look: L3(o.look, WIDE1.look, Math.min(1, fr * 1.25)), fov: lerp(o.fov, WIDE1.fov, fr), roll: 0 }; }
    return rigF(f);
  };

  // ================================================================ light (winter noon; colder during the freeze)
  const NOON = { relAz: undefined, sunAz: 205, sunEl: 36, sunI: 5.6, sunColor: "#fff1de", exposure: 1.38, envI: 1.05, shadowSoft: 3, ao: { radius: 1.6, intensity: 3.2 } };
  const FREEZE = { ...NOON, sunI: 3.6, sunColor: "#dce8ff", exposure: 1.08 };
  const LSEQ = [[0, "golden", NOON], [650, "golden", FREEZE], [700, "golden", NOON]];
  const full = ([, n, o]) => ({ ...structuredClone(LOOKS[n]), ...structuredClone(o) });
  const mixv = (a, b, k) => { if (typeof a === "number" && typeof b === "number") return lerp(a, b, k);
    if (typeof a === "string" && a[0] === "#" && typeof b === "string") return "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
    if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixv(x, b[i], k));
    if (a && b && typeof a === "object") { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = mixv(a[key], b[key], k); return o; }
    return k < 0.5 ? a : b; };
  const lookAt0 = (f) => { let i = 0; while (i + 1 < LSEQ.length && f >= LSEQ[i + 1][0]) i++; const cur = LSEQ[i], xf = 14;
    if (i > 0 && f < cur[0] + xf) { const k = sm(0, 1, (f - cur[0] + 1) / xf); return { preset: cur[1], over: mixv(full(LSEQ[i - 1]), full(cur), Math.round(k * 7) / 7) }; }
    return { preset: cur[1], over: cur[2] }; };
  const lookAt = (f) => { const L = outdoorLook(lookAt0(f)); if (f >= OUT0 || f < 30) { const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]); L.over.exposure = (L.over.exposure ?? 1.3) * lerp(1, 0.68, sm(200, 600, d)); L.over.exposure = Math.round(L.over.exposure * 40) / 40; } return L; };
  const EMPH = [[392, 442], [1072, 1118], [1338, 1372]];
  const emphK = (f) => { let k = 0; for (const [a, b] of EMPH) k = Math.max(k, sm(a, a + 8, f) * (1 - sm(b - 8, b, f))); return k; };
  const BS = () => (globalThis.innerHeight || 1280) / 1280;
  const tVis = (o, v) => { if (o.visible !== v) o.visible = v; };

  const API = {
    afterLook: (f) => OD.fitShadow(look, API.shadowRadius(f)),
    rig: rigD, lookAt,
    timeAt: (f) => f / 30,
    shadowFocus: (f) => { const r = rigD(f); return [r.look[0], Math.max(r.look[1] - 2, DT), r.look[2]]; },
    shadowRadius: (f) => { const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]); return cl(d * 0.9, 22, 420); },
    dofAt: (f) => { const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]), k = emphK(f);
      return { focus: d, range: lerp(Math.max(4, d * 0.3), Math.max(0.8, d * 0.1), k), bokeh: lerp(0, 5.0, k) * BS() }; },
    mbAt: () => 0.05,
    update(f, cm) {
      const t = f / fps, T = Tflood(f), sd = look.sunDir();
      // ---- board life
      ter.group.children.forEach(() => {}); harbor.userData.update(t);
      { const k = sm(1566, 1600, f) * (f < 1830 ? 1 : 0); harbor.material.metalness = 0.25 * (1 - k); harbor.material.roughness = 0.12 + 0.2 * k; } harbor.material.color.set("#" + new THREE.Color("#3e6c74").lerp(new THREE.Color("#3e3426"), sm(1566, 1600, f) * (f < 1830 ? 1 : 0)).getHexString());
      const stopT = T > 0 ? T : 0;
      train.position.x = f < BURST ? -140 + ((f * 0.35) % 280) : -140 + ((BURST * 0.35) % 280) + 10 * (1 - Math.exp(-stopT));
      train.position.x = f < 108 ? -140 + ((BURST * 0.35) % 280) + 10 * (1 - Math.exp(-FROZEN)) : train.position.x;
      // El sections near the tank sag when the wave hits (942 "cracks")
      const sag = f >= 940 ? sm(941, 958, f) : f < 108 ? 0 : 0;
      for (const s of RW.secs) { if (!s.hit) continue; const k = sag * (s.x < OX ? 1 : 0.6); s.piv.rotation.z = (s.x < OX ? -0.16 : 0.1) * k; s.col.rotation.x = 0.35 * k * (s.x < OX ? 1 : 0); s.col.position.y = -1.2 * k; }
      // firehouse knocked off its foundation (981 "wrecks a firehouse")
      { const k = f >= 980 ? sm(982, 1004, f) : 0; fire.position.set(36 + 6 * k, -1.4 * k, 78 + 5 * k); fire.rotation.set(0.12 * k, Math.PI - 0.22 * k, -0.08 * k); }
      // wagons: trot along before the burst, swept + sunk after
      for (const w of wagons) { const swept = T > 0 ? cl((Rf(T, Math.atan2(w.z - OZ, w.x0 - OX)) - Math.hypot(w.x0 - OX, w.z - OZ)) / 12) : 0;
        const trot = f >= 124 ? (Math.min(f, BURST) - 124) * 0.06 * w.dir : 0;
        const ux = (w.x0 - OX), uz = (w.z - OZ), n = Math.hypot(ux, uz);
        w.g.position.set(w.x0 + trot + swept * 10 * ux / n, -1.0 * swept, w.z + swept * 10 * uz / n); w.g.rotation.z = 0.35 * swept * w.dir; w.g.rotation.x = 0.2 * swept;
        w.hs.position.y = f < BURST ? 0.05 * Math.abs(Math.sin(f * 0.35)) : 0; }
      // ---- the tank: paint (brush 462-520), burst + flood
      const paintY = f < 108 ? -1 : f < 470 ? 99 : f < 520 ? lerp(TH + 2.5, -0.5, sm(470, 518, f)) : -1;
      TK.paintPlane.constant = -paintY; TK.greyPlane.constant = paintY;
      TK.update(f, T); molUpdate(f, T); sprayUpdate(f, T); LIFE.update(f, T, cm, sd);
      // brush: tip rides the paint line, sweeping across the side facing the camera
      tVis(brush, f >= 452 && f < 532);
      if (brush.visible) { const enter = 1 - sm(452, 470, f), leave = sm(518, 532, f), sweep = Math.sin((f - 470) * 0.45), a = 0.15 + 0.25 * sweep;
        const out = V(Math.cos(a), 0, Math.sin(a)), dir = out.clone().multiplyScalar(0.55).add(V(0, 0.8, 0)).add(V(-out.z, 0, out.x).multiplyScalar(0.35 + 0.12 * sweep)).normalize();
        brush.quaternion.setFromUnitVectors(V(0, 1, 0), dir); 
        brush.position.set(OX + (TR + 0.4) * Math.cos(a), Math.max(paintY, 0.5) + 1.5, OZ + (TR + 0.4) * Math.sin(a)).addScaledVector(dir, 120 * (enter + leave)); }
      // thermometer: pushed into the board for the freeze, column jumps on "forty-one"
      tVis(thermo.g, f >= 640 && f < 748);
      if (thermo.g.visible) { const k = sm(640, 656, f) * (1 - sm(732, 748, f)); thermo.g.position.y = (1 - k) * 120; const lv = lerp(14, 64, sm(690, 716, f)); thermo.col.scale.y = lv; thermo.col.position.y = lv / 2; }
      { const cool = win(f, 650, 736, 8), warm = win(f, 704, 738, 6); placeL(lblCold, f, cm, 70, 18, -9, cool * (1 - sm(696, 704, f))); placeL(lblWarm, f, cm, 70, 18, -9, warm); }
      { const k = f >= 640 && f < 760 ? sm(640, 660, f) * (1 - sm(696, 728, f)) : 0; snowSheet.material.opacity = 0.75 * k; snowSheet.visible = k > 0.01; snow.visible = k > 0.05; if (snow.visible) snow.userData.update(t, cm.position, k); }
      // table props
      tVis(bal.g, f >= 1100 && f < 1420);
      if (bal.g.visible) { const tip = 0.26 * sm(1180, 1200, f) + 0.012 * Math.sin(f * 0.2) * sm(1206, 1220, f); bal.beam.rotation.z = -tip; bal.pans.forEach((p) => (p.rotation.z = tip));
        frost.material.opacity = 0.14 * sm(1338, 1356, f); }
      tVis(dip.g, f >= 1290 && f < 1420);
      if (dip.g.visible) { const bp = bal.pans[1].getWorldPosition(V()); const lift = sm(1290, 1316, f); dip.g.position.set(bp.x + 2, bp.y - 45.6 + 36 + 16 * lift, bp.z + 1);
        const cold = sm(1338, 1360, f), len = lerp(8, 26, sm(1300, 1340, f)) * (1 - 0.3 * cold) + 6 * Math.sin(f * 0.05) * (1 - cold), rad = lerp(1.2, 2.6, cold);
        dip.strand.scale.set(rad, len, rad); dip.strand.position.y = -len / 2; dip.drop.position.y = -len - 1.4; dip.drop.scale.setScalar(lerp(0.8, 1.25, cold)); }
      // scent curls
      curls.forEach((c, i) => { const u = ((f - 1742) / 45 + i / 5) % 1, on = f >= 1742 && f < 1830; c.visible = on; if (!on) return; c.position.set(17.5 + i * 0.6 + 0.3 * Math.sin(f * 0.1 + i), 0.6 + u * 2.4, 19.6 + 0.2 * Math.sin(f * 0.13 + i)); c.lookAt(cm.position); c.rotation.z += f * 0.02; c.material.opacity = 0.75 * Math.sin(u * Math.PI); });
      { const r = rigD(f); OD.update(f, cm, Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2])); }
      // ---- labels
      placeL(LB.gal, f, cm, 6, 2.3, 0, win(f, 320, 372));
      placeL(LB.tests, f, cm, 8.5, 1.5, 0, win(f, 600, 646));
      placeL(LB.time, f, cm, 6, 2.4, 0, win(f, 736, 764));
      placeL(LB.ft, f, cm, 9, 3.2, 0, win(f, 816, 870));
      placeL(LB.mph, f, cm, 12, 4.2, 0, win(f, 890, 936));
      placeL(LB.q, f, cm, 4, 0.75, 0.55, win(f, 1070, 1124) * (0.9 + 0.1 * Math.sin(f * 0.2)));
      placeL(LB.water, f, cm, 260, 46, -30, win(f, 1150, 1222)); placeL(LB.mol, f, cm, 260, 34, 28, win(f, 1150, 1222));
      placeL(LB.tons, f, cm, 280, 58, 0, win(f, 1228, 1296));
      placeL(LB.cold, f, cm, 120, 30, 0, win(f, 1340, 1372));
      LB.day.forEach((l, i) => placeL(l, f, cm, 70, 24, 0, f >= 1562 + i * 9 && f < (i === 3 ? 1640 : 1571 + i * 9) ? 1 : 0));
      placeL(LB.anar, f, cm, 6, 1.5, 0, win(f, 1660, 1694, 4)); placeL(LB.tank, f, cm, 6, 1.5, 0, win(f, 1700, 1726, 3));
      [LB.water, LB.mol].forEach((l) => l.scale.set(l.scale.x / l.scale.y * 8, 8, 1)); LB.tons.scale.set(LB.tons.scale.x / LB.tons.scale.y * 12, 12, 1); LB.cold.scale.set(LB.cold.scale.x / LB.cold.scale.y * 7, 7, 1);
      LB.day.forEach((l) => l.scale.set(l.scale.x / l.scale.y * 7, 7, 1)); LB.ft.scale.set(LB.ft.scale.x / LB.ft.scale.y * 0.8, 0.8, 1); LB.mph.scale.set(LB.mph.scale.x / LB.mph.scale.y * 1.0, 1.0, 1);
      { const rs = rigD(f), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), u = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), r = fw.clone().cross(u).normalize(), th = Math.tan((rs.fov || 45) * Math.PI / 360);
        for (const l of [...Object.values(LB).flat(), lblCold, lblWarm]) { if (!l.visible) continue; const v = l.position.clone().sub(cp), d = v.dot(fw), hh = d * th, hw = hh * 9 / 16; let w = l.scale.x, h = l.scale.y;
          if (w > 1.64 * hw) { const k = 1.64 * hw / w; w *= k; h *= k; l.scale.set(w, h, 1); }
          const x = v.dot(r), y = v.dot(u), nx = Math.sign(x) * Math.min(Math.abs(x), 0.9 * hw - w / 2), ny = Math.min(y, 0.86 * hh - h / 2);
          l.position.addScaledVector(r, nx - x).addScaledVector(u, ny - y); } }
      // ---- outro: the giant brush drops onto the table next to the board ("they painted over the leak")
      if (f >= 1850) { brush.visible = true; const u = cl((f - 1856) / 14), fall = (1 - u * u) * 160, b = f >= 1870 ? 3 * Math.exp(-(f - 1870) / 5) * Math.abs(Math.sin((f - 1870) * 0.6)) : 0;
        brush.position.set(150, DT + 6.5 + fall + b, 235); brush.rotation.set(0, 0.25, Math.PI / 2 - 0.04 + 0.6 * (1 - u)); }

      // ---- characters
      for (const p of cast) p.object.visible = false; stickProp.visible = clip.visible = false; shovels.forEach((s) => (s.visible = false));
      const show = (p, x, y, z) => { p.object.visible = true; p.object.position.set(x, y, z); p.update(cm, sd); };
      const frozenT = f < 124 ? 40 : t;     // the hook is a frozen model: pieces hold their panic poses
      const inMol = (x, z) => Math.max(0, floodH(x, z, T > 0 ? T : 0) - 0.95);
      // crowd
      if (f < 1150 || (f >= 1375 && f < 1560)) crowd.forEach((p, i) => {
        const rp = runPos(i, T > 0 ? T : 0), panicked = T > 0 || f < 124;
        const y = rp.caught ? inMol(rp.x, rp.z) : 0; show(p, rp.x, y, rp.z);
        let act = "walk", emo = "content", st = 0, head, prev;
        if (!panicked) { const tw = (f % 200) / 200; act = i % 3 === 2 ? "talk" : i % 2 ? "idle" : "walk"; head = act === "walk" ? (i % 4 < 2 ? Math.PI / 2 : -Math.PI / 2) : undefined;
          if (act === "walk") { const dir = i % 4 < 2 ? 1 : -1; p.object.position.x = SPOTS[i][0] + dir * ((f * 0.035 + i * 3) % 6 - 3); }
          if (f >= 742 && f < BURST) { act = "shock"; emo = "worried"; st = (744 + i * 2) / 30; head = Math.atan2(OX - rp.x, OZ - rp.z); } }
        else if (rp.run) { act = "run"; emo = "scared"; st = (BURST + 8) / 30; head = rp.h; }
        else { act = f >= 1375 && f < 1470 ? "push" : "shock"; emo = f >= 1375 ? "worried" : "shocked"; st = f >= 1375 ? 1376 / 30 : (BURST + 30) / 30; head = rp.h + Math.PI; }
        p.pose(f < 124 ? frozenT + i * 0.13 : t, { action: act, emotion: emo, actionStart: f < 124 ? 39.5 : st, prev, heading: head, speed: 1.6, dist: t * 1.8, talk: act === "talk" ? 0.4 * (0.5 + 0.5 * Math.sin(t * 9 + i)) : 0 });
        if (f >= 1375 && f < 1470) { p.object.position.x += 0.04 * Math.sin(t * 17 + i); p.object.rotation.z = 0.05 * Math.sin(t * 13 + i); } });
      // the kid: near the tank (126-460), scraping (373-447), watches the brush, on the El after the burst
      if (f >= 126 && f < 760) { const kx = 1.6, kz = 60.3; show(kid, kx, 0, kz);
        let act = "idle", emo = "happy", st = 126 / 30, prev, look_;
        const toTank = Math.atan2(OX - kx, OZ - kz);
        if (f < 373) { act = f < 300 ? "idle" : "point"; emo = "curious"; st = f < 300 ? 126 / 30 : 300 / 30; look_ = V(OX, 8, OZ); }
        else if (f < 447) { act = "push"; emo = "happy"; st = 380 / 30; }
        else if (f < 530) { act = f < 486 ? "shock" : "laugh" in {} ? "cheer" : "cheer"; emo = f < 486 ? "surprised" : "laugh"; st = f < 486 ? 466 / 30 : 488 / 30; look_ = V(OX + 10, 25, OZ - 12); }
        else { act = "idle"; emo = "content"; st = 530 / 30; }
        kid.pose(t, { action: act, emotion: emo, actionStart: st, prev, lookAtWorld: look_, heading: f >= 373 && f < 447 ? toTank + 0.5 : undefined });
        if (f >= 373 && f < 447) { holdIn(stickProp, kid, cm, "handA", 0, false); stickProp.rotation.set(0.9 + 0.35 * Math.sin(f * 0.5), toTank, 0); } }
      if (f >= 1040 && f < 1150) { show(kid, 24.5, RW.Y + 0.42, 30.4); kid.pose(t, { action: f < 1066 ? "shock" : f < 1100 ? "scratch" : "shrug", emotion: f < 1066 ? "shocked" : "curious", actionStart: f < 1066 ? 1042 / 30 : f < 1100 ? 1066 / 30 : 1100 / 30, prev: f >= 1066 ? { action: f < 1100 ? "shock" : "scratch", actionStart: f < 1100 ? 1042 / 30 : 1066 / 30 } : undefined, talk: talkAt(f) * 0 }); }
      if (f >= 1742 && f < OUT0 + 20) { show(kid, 18.2, 0, 21.2); kid.pose(t, { action: f < 1790 ? "idle" : "cheer", emotion: f < 1790 ? "happy" : "laugh", actionStart: f < 1790 ? 1742 / 30 : 1790 / 30, lookAtWorld: V(18, 3, 20) }); }
      // the treasurer: clipboard, waves off the tests (521-643); court (1643-1726)
      if (f >= 521 && f < 646) { show(treas, 8.6, 0, 52.1);
        const act = f < 594 ? "talk" : f < 612 ? "shrug" : "hips", st = f < 594 ? 523 / 30 : f < 612 ? 596 / 30 : 612 / 30;
        treas.pose(t, { action: act, emotion: f < 594 ? "smug" : "proud", actionStart: st, prev: f >= 594 ? { action: f < 612 ? "talk" : "shrug", actionStart: f < 612 ? 523 / 30 : 596 / 30 } : undefined, talk: f < 594 ? 0.5 + 0.5 * Math.sin(t * 8) : 0, lookAtWorld: V(OX, 6, OZ) });
        if (f < 600) { holdIn(clip, treas, cm, "handB", 0.1); } else { clip.visible = true; const u = cl((f - 600) / 14); clip.position.set(8.6 + 1.2 * u, Math.max(0.05, 1.2 + 1.6 * u - 3.2 * u * u), 52.1 + 1.5 * u); clip.rotation.set(-Math.PI / 2 * u, u * 4, 0); } }
      if (f >= 1640 && f < 1730) { show(treas, -42, 0, -88.5); show(judge, -37.6, 0, -90);
        treas.pose(t, { action: f < 1696 ? "point" : "facepalm", emotion: f < 1696 ? "angry" : "sad", actionStart: f < 1696 ? 1658 / 30 : 1698 / 30, heading: f < 1696 ? 0.6 : undefined, talk: f < 1690 ? 0.4 : 0 });
        judge.pose(t, { action: f < 1696 ? "think" : "beat", emotion: f < 1696 ? "deadpan" : "determined", actionStart: f < 1696 ? 1642 / 30 : 1700 / 30, lookAtWorld: V(-42, 1.4, -88.5) }); }
      // sailors wade in (sunk to the knees), then dig (1471-1640)
      if (f >= 1471 && f < 1640) sailors.forEach((p, i) => { const u = cl((f - 1471) / 80), x = lerp(67 - i * 1.8, 60 - i * 2.2, u), z = lerp(110, 80 + i * 2.0, u), dig = f >= 1553;
        show(p, x, Math.max(0, floodH(x, z, T > 0 ? T : 0) - 0.4), z);
        p.pose(t, { action: dig ? "push" : "walk", emotion: dig ? "determined" : "worried", actionStart: dig ? (1556 + i * 4) / 30 : 1471 / 30, speed: 0.6, dist: u * 18, heading: dig ? undefined : Math.atan2(-7, -30) });
        if (dig) { const s = shovels[i]; p.anchor("handA", s.position); s.visible = true; s.rotation.set(0.5 + 0.4 * Math.sin(t * 5 + i), 0, 0.2); } });
      // locals in summer (1742-1830): two pieces sniff the air
      if (f >= 1742 && f < OUT0 + 20) [crowd[1], crowd[4]].forEach((p, i) => { show(p, 20.6 + i * 2.2, 0, 21.0 - i * 0.6); p.pose(t, { action: i ? "think" : "idle", emotion: "happy", actionStart: (1744 + i * 10) / 30, lookAtWorld: V(19, 3.5, 20) }); });
    },
  };
  // engine frames -> voice time (pre-roll = negative f)
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (f, ...a) => v.call(API, f - PRE, ...a) : v;
  return out;
}
