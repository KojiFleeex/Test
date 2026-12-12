// "Pocket Change" (Big Ben pennies) - 62 s, one continuous camera. Place changes = flights THROUGH the south dial
// (flash at the glass) between the clock room (inside the tower at y 46) and London outside.
// Voice frames: shorts/bigben/words.json. Tower at the origin, south dial faces +Z (river side).
import * as THREE from "three";
import { makeTerrain, scatterGrass, scatterTrees, makeRidges } from "../terrain.js";
import * as P from "../props.js";
import { Puppet } from "../cast3d.js";
import { ease } from "../camera.js";
import { LOOKS } from "../look.js";
import { clockTower, clockRoom, STAIR_A0, gothicPanelTexture } from "../clock.js";
import { bridge, parliament, bus, lampStandard, swingSet, embankment } from "../city.js";
import { snowfall, fireworks, flock, flash, water, label } from "../fx.js";
import { giantHand } from "../hand.js";
import { buildTabletop, dioramaLook, tiltShift, makePenny, pennyDrop, dollhouse } from "../tabletop.js";

// v6: PRE frames of pre-roll before the voice (whole board from high above, the board builds itself, slow dive).
// All story code below runs in VOICE time (f = engine frame - PRE, negative during the pre-roll).
export const PRE = 3;   /* v8 (user: "Narrator soll direkt anfangen") */
export const END = 1892;
export const frames = END + PRE, fps = 30, preset = "golden";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const IY = 46;                                   // clock-room floor (world y)
const I = (x, y, z) => [x, y + IY, z];           // room-local -> world
const IV = (x, y, z) => V(x, y + IY, z);

let TALK = [];
const talkAt = (f) => TALK[Math.max(0, Math.min(TALK.length - 1, f))] || 0;

// ----------------------------------------------------------------- dial fly-throughs (swap frame = camera passes the glass)
const SWAPS = [80, 978, 1260, 1366, 1468, 1786];
const insideAt = (f) => (f >= 80 && f < 978) || (f >= 1260 && f < 1366) || (f >= 1468 && f < 1786);
// DIO transitions (2026-12-12 v4): ENTER = the dial swings open like a watch lid (warm glow + gears behind), EXIT = focus
// pull (everything melts into tilt-shift bokeh, the outside comes into focus), POP-UP = buildings spring up from the board.
const ENTERS = [80, 1260, 1468], EXITS = [978, 1366, 1786];
const spring = (u) => (u <= 0 ? 0 : u >= 1.6 ? 1 : 1 - Math.exp(-4.2 * u) * Math.cos(7.5 * u));      // 0 -> 1 with overshoot
const DOOR0 = { 80: 30, 1260: 1236, 1468: 1444 };   /* v7: unlatch -> slow swing */   // v6: first lid opens on "hiding" (44), camera is inside on "pennies" (77)   // door starts opening when the camera is close enough to see it
/* v7 (user: "Übergang mit der Uhr ist schäbig"): the lid first UNLATCHES (pops forward a hair, light leaks out of the seam),
   then swings open slowly with a smootherstep (no rubbery spring), and settles with a 1.5 % creak. */
const DOORL = (s) => (s === 80 ? [6, 40] : [4, 20]);
const doorAt = (f) => { let k = 0; for (const s of ENTERS) { const d = DOOR0[s], [la, L] = DOORL(s); if (f >= d && f < s + 30) { const u = Math.min(1, Math.max(0, (f - d - la) / L)), q = u * u * u * (u * (u * 6 - 15) + 10);
  const settle = f > d + la + L ? 0.015 * Math.sin(Math.min(1, (f - d - la - L) / 10) * Math.PI) : 0; k = Math.max(k, q - settle + 0.02 * sm(d, d + la, f) * (1 - q)); } }
  for (const s of EXITS) { const [c0, L] = CLOSE(s); if (f >= s && f < c0 + L + 1) { const u = cl((f - c0) / L), q = u * u * u * (u * (u * 6 - 15) + 10); k = Math.max(k, 1 - q); } }   /* v8: lid closes behind the camera */
  return k; };
const latchAt = (f) => { let k = 0; for (const s of ENTERS) { const d = DOOR0[s], [la, L] = DOORL(s); if (f >= d && f < d + la + L) k = Math.max(k, sm(d, d + la * 0.7, f) * (1 - sm(d + la, d + la + L * 0.5, f))); } return k; };
const pullAt0 = (f) => { let k = 0; for (const s of EXITS) { if (f >= s - 12 && f < s) k = Math.max(k, Math.pow((f - (s - 12)) / 12, 1.5)); if (f >= s && f < s + 16) k = Math.max(k, Math.pow(1 - (f - s) / 16, 1.3)); } return k; };
const pullAt = () => 0;   /* v8: no focus-pull blur on exits (user: "alles geblurrt") */
const CLOSE = (s) => [s + 6, 26];   /* v8: exit lid closes s+6 .. s+32 */
const flashAt = (f) => (globalThis.__DIO ? (EXITS.some((s) => Math.abs(f - s) < 10) ? 0 : 0) : 1) * flashAt0(f);   // v5: enters are continuous (open lid), no flash
// v5: dollhouse cut walls slide DOWN after each entry (room stands complete inside the tower first). [in, out, cut from, to]
const CUTS = [[80, 978, 112, 146], [1260, 1366, 1272, 1300], [1468, 1786, 1480, 1510]];
const cutK = (f) => { for (const [a, b, c, d] of CUTS) if (f >= a && f < b) return sm(c, d, f) * (1 - sm(b - 30, b - 6, f)); return 0; };   /* v8: walls rise again before the exit (room complete inside the tower) */
const flashAt0 = (f) => { let k = 0; for (const s of SWAPS) { if (f >= s - 6 && f < s) k = Math.max(k, Math.pow((f - (s - 6)) / 6, 1.6)); if (f >= s && f < s + 9) k = Math.max(k, 1 - (f - s) / 9); } return k; };

// ----------------------------------------------------------------- camera (keyed segments, slerped look direction, drone drift)
const burst = (() => { const n = 400, tab = new Float32Array(n + 1); let acc = 0; const v = (t) => (t < 0.1 ? t / 0.1 : Math.exp(-(t - 0.1) * 5.5));
  for (let i = 0; i <= n; i++) { tab[i] = acc; acc += v(i / n) / n; } for (let i = 0; i <= n; i++) tab[i] /= acc; return (t) => tab[Math.round(cl(t) * n)]; })();
function camTrack(keys) {
  const st = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  const dA = new THREE.Vector3(), dB = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();
  return (f) => {
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1]; let s;
    if (!b) s = { ...st(a, f) };
    else {
      const en = b[2] || "inOutSine", e = en === "outExpo" ? ease.outCubic : ease[en] || en;   // v6: calmer (user: "Kamerabewegungen etwas rasch")
      const t = e(cl((f - a[0]) / (b[0] - a[0]))), A = st(a, f), B = st(b, f), p = L3(A.pos, B.pos, t);
      p[1] += Math.sin(Math.PI * t) * (b[3] || 0);
      dA.set(A.look[0] - A.pos[0], A.look[1] - A.pos[1], A.look[2] - A.pos[2]); dB.set(B.look[0] - B.pos[0], B.look[1] - B.pos[1], B.look[2] - B.pos[2]);
      const la = dA.length(), lb = dB.length(); dA.normalize(); dB.normalize();
      if (dA.dot(dB) < -0.999) dB.x += 0.02;
      qa.setFromUnitVectors(dA, dB.normalize()); q.identity().slerp(qa, t); const d = dA.clone().applyQuaternion(q).multiplyScalar(lerp(la, lb, t));
      s = { pos: p, look: [p[0] + d.x, p[1] + d.y, p[2] + d.z], fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) };
    }
    // hold arc: every "linear" hold segment orbits steadily around its look point; the next move absorbs the offset
    { let arc = 0, push = 0; const n = b ? b[0] - a[0] : 0, tt = b ? cl((f - a[0]) / n) : 0;
      if (b && (b[2] === "linear") && n >= 12) { arc += ARC(i) * n * tt; push += PUSH * tt; }
      const p0 = keys[i - 1]; if (b && p0 && a[2] === "linear" && a[0] - p0[0] >= 12) { const e2 = b[2] === "outExpo" ? ease.outCubic : ease[b[2] || "inOutSine"] || ease.inOutSine; arc += ARC(i - 1) * (a[0] - p0[0]) * (1 - e2(tt)); push += PUSH * (1 - e2(tt)); }
      if (push) s.pos = L3(s.pos, s.look, push);   /* v8: every hold creeps in (user: "Kamera darf nicht langweilig werden") */
      if (arc) { const ox = s.pos[0] - s.look[0], oz = s.pos[2] - s.look[2], c = Math.cos(arc), sn = Math.sin(arc); s.pos = [s.look[0] + ox * c - oz * sn, s.pos[1], s.look[2] + ox * sn + oz * c]; } }
    // drift: tiny inside the room (walls are close), bigger outside
    const dr = insideAt(f) ? 0.8 : 1, th = dr * (2.2 * Math.sin(f / 53) + 0.5 * Math.sin(f / 19.7 + 1.3)) * Math.PI / 180;
    const nearGlass = SWAPS.some((sw) => Math.abs(f - sw) < 10);
    if (!nearGlass) { const ox = s.pos[0] - s.look[0], oz = s.pos[2] - s.look[2], c = Math.cos(th), sn = Math.sin(th);
      s.pos = [s.look[0] + ox * c - oz * sn, s.pos[1] + dr * 0.05 * Math.sin(f / 23 + 0.7), s.look[2] + ox * sn + oz * c]; }
    return s;
  };
}
const ARC = (i) => (i % 2 ? 1 : -1) * 0.2 * Math.PI / 180;   /* v8: .09 -> .2 deg/f */
const PUSH = 0.12;   // rad per frame during holds
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
const creep = (s, f0, push = 0.2, drift = [0, 0, 0]) => (f) => { const k = (f - f0) * push / 100; const p = L3(s.pos, s.look, k); return { ...s, pos: [p[0] + drift[0] * (f - f0), p[1] + drift[1] * (f - f0), p[2] + drift[2] * (f - f0)] }; };

// ----------------------------------------------------------------- pendulum angle (pure function of f; rate + amplitude keyed)
const PERIOD = (f) => (f < 1578 ? 4.0 : lerp(4.0, 3.1, sm(1578, 1612, f)) + (f >= 1690 ? lerp(0, 0.9, sm(1735, 1775, f)) : 0) - (f >= 1690 ? 0 : 0));
const AMP = (f) => (f >= 1468 && f < 1700 ? lerp(0.05, 0.13, sm(1468, 1500, f)) : 0.045);
const PHASE = (() => { const tab = new Float64Array(frames + 2); let ph = 0; for (let f = 0; f <= frames + 1; f++) { tab[f] = ph; ph += (2 * Math.PI) / (PERIOD(f) * 30); } return tab; })();
const pendAngle = (f) => AMP(f) * Math.sin(PHASE[Math.max(0, Math.min(frames + 1, f))]);

export async function build({ scene, look, camera }) {
  try { TALK = await (await fetch("/shorts_bigben_talk.json")).json(); } catch { TALK = []; }

  // ================================================================ OUTSIDE (world group: hidden while inside the tower)
  const world = new THREE.Group(); scene.add(world);
  const flats = [{ x: 0, z: -40, r: 150, y: 0, blend: 20 }, { x: 0, z: 330, r: 160, y: 0, blend: 20 }];
  for (let x = -760; x <= 760; x += 40) flats.push({ x, z: 110, r: 84, y: -7, blend: 4 });
  const ter = makeTerrain({ biome: "meadow", seed: 5, height: 3, size: 1600, seg: 420, flat: flats,
    palette: { ground: ["#3f7a1c", "#62a82a", "#a8cf48"], verge: "#6fb03a" },
    paths: [{ points: [[-420, 16], [-100, 16], [100, 16], [420, 16]], width: 9, kind: "road" },
            { points: [[40, 12], [40, -80], [44, -200], [52, -380]], width: 12, kind: "road" },
            { points: [[-420, 205], [420, 205]], width: 9, kind: "road" }] });
  world.add(ter.group);
  const river = water({ w: 1600, d: 184, color: "#3e6c74", amp: 0.1 }); river.position.set(0, -3.6, 110); world.add(river);
  world.add(embankment({ z: 24, dir: 1, x0: -500, x1: 500 }), embankment({ z: 196, dir: -1, x0: -500, x1: 500 }));
  const T = clockTower({}); scene.add(T);
  // dial door (DIO): disc + ring + hands of the south dial hinge on the left edge; behind it a warm lit hole with gears
  // v5 (user 12.12.: "die komplette Uhr öffnet sich und drinnen steht schon das Setting"): the WHOLE front of the clock
  // stage (stone face + dial) is one lid hinged on its left edge. The stage behind it is hollowed with a clip box
  // (clipIntersection) so the real clock room already stands inside the tower and the camera flies straight in.
  const DOOR = (() => { if (!globalThis.__DIO) return null;
    const ZF = T.userData.cw / 2 + 0.02, X0 = 5.85, Y0 = 45.55, Y1 = 59.45, d = T.userData.dials[0];
    const cut = [new THREE.Plane(V(-1, 0, 0), -5.62), new THREE.Plane(V(1, 0, 0), -5.62), new THREE.Plane(V(0, -1, 0), 45.6), new THREE.Plane(V(0, 1, 0), -57.3), new THREE.Plane(V(0, 0, -1), -5.5)];
    const inDial = new Set(); d.traverse((o) => inDial.add(o)); const mc = new Map();
    T.traverse((o) => { if (!o.isMesh || !o.material || inDial.has(o)) return;
      const one = (m) => { let c = mc.get(m); if (!c) { c = m.clone(); c.clippingPlanes = cut; c.clipIntersection = true; c.clipShadows = true; mc.set(m, c); } return c; };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
    const piv = new THREE.Group(); piv.position.set(-X0, 0, ZF); T.add(piv);
    const slab = new THREE.Mesh(P.rbox(2 * X0, Y1 - Y0, 1.0, 0.05), P.M("#d8c49a", 0.88).clone()); slab.position.set(X0, (Y0 + Y1) / 2, -0.5); piv.add(slab);
    { /* v7: carved front so the lid is not a plain beige block: blind tracery, raised border mouldings, corner bosses */
      const tx = gothicPanelTexture("#d8c49a").clone(); tx.needsUpdate = true; tx.repeat.set(2 * X0 / 2, (Y1 - Y0) / 5.5);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(2 * X0 - 0.3, Y1 - Y0 - 0.3), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); fr.position.set(X0, (Y0 + Y1) / 2, 0.012); fr.receiveShadow = true; piv.add(fr);
      const mo = P.M("#cdb88c", 0.85).clone(), gd = P.M("#d9a84a", 0.3, 1.0).clone();
      for (const [x, y, w, h] of [[X0, Y0 + 0.25, 2 * X0, 0.5], [X0, Y1 - 0.25, 2 * X0, 0.5], [0.25, (Y0 + Y1) / 2, 0.5, Y1 - Y0], [2 * X0 - 0.25, (Y0 + Y1) / 2, 0.5, Y1 - Y0]]) { const m = new THREE.Mesh(P.rbox(w, h, 0.35, 0.08), mo); m.position.set(x, y, 0.12); piv.add(m); }
      for (const [x, y, w, h] of [[X0, Y0 + 0.75, 2 * X0 - 1.2, 0.16], [X0, Y1 - 0.75, 2 * X0 - 1.2, 0.16], [0.75, (Y0 + Y1) / 2, 0.16, Y1 - Y0 - 1.2], [2 * X0 - 0.75, (Y0 + Y1) / 2, 0.16, Y1 - Y0 - 1.2]]) { const m = new THREE.Mesh(P.rbox(w, h, 0.2, 0.04), mo); m.position.set(x, y, 0.08); piv.add(m); }
      for (const x of [0.75, 2 * X0 - 0.75]) for (const y of [Y0 + 0.75, Y1 - 0.75]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 10), gd); b.position.set(x, y, 0.2); piv.add(b); }
      const latch = new THREE.Mesh(P.rbox(0.3, 1.1, 0.3, 0.06), gd); latch.position.set(2 * X0 - 0.1, (Y0 + Y1) / 2, 0.25); piv.add(latch); }
    // inside of the lid = like the back of a pocket-watch case: dark wood panel, engraved brass plate, gold hinges
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(2 * X0 - 0.5, Y1 - Y0 - 0.5), P.M("#5a3c26", 0.6).clone()); inner.position.set(X0, (Y0 + Y1) / 2, -1.01); inner.rotation.y = Math.PI; piv.add(inner);
    const brass = P.M("#d9a84a", 0.3, 1.0).clone();
    const plate = new THREE.Mesh(new THREE.CircleGeometry(3.9, 64), brass); plate.position.set(X0, 52.5, -1.03); plate.rotation.y = Math.PI; piv.add(plate);
    for (const [r, w] of [[3.75, 0.08], [3.1, 0.05], [1.6, 0.05]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 64), P.M("#a87a2a", 0.35, 1.0).clone()); t.position.set(X0, 52.5, -1.06); piv.add(t); }
    for (const y of [48.6, 52.9, 57.2]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 16), brass); h.position.set(0, y, 0.05); piv.add(h); }
    P.shadowAll(piv); T.updateMatrixWorld(true); piv.updateMatrixWorld(true); piv.attach(d);
    const pl = new THREE.PointLight("#ffc888", 0, 18, 1.4); pl.position.set(0, 52.5, 3.0); scene.add(pl);
    // v7: a puff of old dust from the seam when the lid unlatches (lit warm from inside), drifts and settles
    const dust = (() => { const n = 90, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshStandardMaterial({ color: "#d8c4a0", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false }), n);
      im.castShadow = false; im.frustumCulled = false; T.add(im); const R = Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12543.1 % 1, Math.sin(i * 39.42) * 9431.7 % 1].map(Math.abs)), m4 = new THREE.Matrix4();
      return { update(f, outside) { let a = -1; for (const s of ENTERS) if (f >= DOOR0[s] && f < DOOR0[s] + 70) a = f - DOOR0[s]; im.visible = outside && a >= 0; if (!im.visible) return;
        for (let i = 0; i < n; i++) { const [p, q, w] = R[i], side = i % 3, t = Math.max(0, a - 3 * w) / 30, e = 1 - Math.exp(-2.4 * t);
          const x0 = side === 0 ? X0 : side === 1 ? -X0 + 2 * X0 * p : -X0 + 2 * X0 * p, y0 = side === 0 ? Y0 + (Y1 - Y0) * p : side === 1 ? Y1 : Y0;
          const sc = (0.5 + q) * (1 - Math.min(1, t / 2.2)) * (t > 0 ? 1 : 0);
          m4.makeScale(sc, sc, sc).setPosition(x0 + (side === 0 ? 1.6 : (p - 0.5) * 1.2) * e, y0 + (side === 1 ? 0.9 : -0.4) * e - 0.5 * t * t * 0.3 + (q - 0.5) * e, ZF + 0.2 + (0.8 + 2.2 * w) * e); im.setMatrixAt(i, m4); }
        im.instanceMatrix.needsUpdate = true; } }; })();
    return { piv, pl, update(f, outside) { const k = doorAt(f), lk = latchAt(f); piv.rotation.y = -1.95 * k; piv.position.z = ZF + 0.35 * lk; pl.intensity = outside ? 70 * Math.min(1, k) + 25 * lk : 0; dust.update(f, outside); } }; })();
  const parl = parliament({ x0: -12, L: 170, z: -4 }); world.add(parl);
  const br = bridge({ z0: 18, z1: 200, width: 16, deckY: 1.0 }); br.position.x = 40; world.add(br);
  { const ramp = new THREE.Mesh(P.rbox(16, 1.0, 14, 0.05), P.M("#3a3b40", 0.92)); ramp.position.set(40, 0.0, 11); ramp.rotation.x = -0.07; ramp.receiveShadow = true; world.add(ramp); }
  const buses = [bus({}), bus({ seed: 4 })]; buses.forEach((b) => world.add(b));
  // v6 (user: "auf dem Miniaturbrett soll es lebendiger wirken"): boats in the arches, cars on the embankment roads,
  // tiny walkers on the pavements, a flock circling the tower. All pure functions of f (see LIFE.update).
  const LIFE = (() => {
    const g = new THREE.Group(); world.add(g); const R = P.rng(77);
    const boats = [[57, 1, 0.22, "#c0392b"], [109, -1, 0.18, "#2f5a7a"], [161, 1, 0.26, "#e9dcc0"], [83, -1, 0.2, "#3f6a3a"]].map(([z, dir, v, col], i) => {
      const b = new THREE.Group(); g.add(b);
      const hull = new THREE.Mesh(P.rbox(10, 1.3, 3.4, 0.5), P.M("#2a2d33", 0.5)); hull.position.y = 0.3; b.add(hull);
      const deck = new THREE.Mesh(P.rbox(9.4, 0.3, 3.0, 0.1), P.M("#9a6a3a", 0.6)); deck.position.y = 1.0; b.add(deck);
      const cab = new THREE.Mesh(P.rbox(3.6, 1.3, 2.4, 0.15), P.M(col, 0.5)); cab.position.set(-1.2, 1.8, 0); b.add(cab);
      const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.2, 12), P.M("#e8c040", 0.4)); fun.position.set(0.9, 2.1, 0); b.add(fun);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.6, 4), P.M("#2a2d33", 0.5)); bow.rotation.set(0, Math.PI / 4, -Math.PI / 2); bow.scale.set(1, 1, 0.7); bow.position.set(6.1, 0.3, 0); b.add(bow);
      const wake = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.2), new THREE.MeshBasicMaterial({ color: "#e8f2f4", transparent: true, opacity: 0.45, depthWrite: false })); wake.rotation.x = -Math.PI / 2; wake.position.set(-12, -0.15, 0); b.add(wake);
      const puffs = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), new THREE.MeshStandardMaterial({ color: "#f2efe8", transparent: true, opacity: 0.8, roughness: 1 })); b.add(m); return m; });
      return { b, z, dir, v, ph: i * 61, puffs }; });
    const cars = []; const carCols = ["#c0392b", "#2f6aa8", "#f2b632", "#e9e2d2", "#3f6a3a", "#1f2024", "#8a3a8a", "#e8672a"];
    for (let i = 0; i < 14; i++) { const c = new THREE.Group(); g.add(c); const col = carCols[i % carCols.length];
      const body = new THREE.Mesh(P.rbox(4.2, 1.1, 1.9, 0.35), P.M(col, 0.35, 0.2)); body.position.y = 0.75; c.add(body);
      const top = new THREE.Mesh(P.rbox(2.3, 0.85, 1.7, 0.3), P.M(col, 0.35, 0.2)); top.position.set(-0.2, 1.65, 0); c.add(top);
      const win = new THREE.Mesh(P.rbox(2.35, 0.5, 1.75, 0.2), P.M("#26303a", 0.2, 0.5)); win.position.set(-0.2, 1.7, 0); c.add(win);
      for (const [x, z] of [[1.3, 0.95], [-1.3, 0.95], [1.3, -0.95], [-1.3, -0.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12), P.M("#151517", 0.6)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z); c.add(w); }
      const lane = [[14, 1, "x"], [18, -1, "x"], [203, 1, "x"], [207, -1, "x"], [38, -1, "z"], [42, 1, "z"]][i % 6];
      cars.push({ c, lane, v: 0.3 + R() * 0.18, ph: R() * 400 }); }
    const walkers = []; const coats = ["#c0392b", "#2f6aa8", "#f2b632", "#3f6a3a", "#e9dcc0", "#6a4a7a", "#1f2024", "#e8672a"];
    for (let i = 0; i < 30; i++) { const w = new THREE.Group(); g.add(w);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.15, 10), P.M(coats[i % coats.length], 0.6)); bd.position.y = 0.95; w.add(bd);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 8), P.M("#f6f2ea", 0.5)); hd.position.y = 1.8; w.add(hd);
      for (const sd of [-1, 1]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), P.M("#151517", 0.5)); lg.position.set(0, 0.25, sd * 0.12); w.add(lg); }
      const side = i % 3 === 2 ? 198.8 : 21.6;
      walkers.push({ w, z: side + (R() - 0.5) * 1.4, dir: R() < 0.5 ? 1 : -1, v: 0.045 + R() * 0.03, x0: -100 + R() * 220, ph: R() * 6 }); }
    const birdsI = []; for (let i = 0; i < 9; i++) { const bg = new THREE.Group(); g.add(bg);
      const wm = P.M("#2a2a30", 0.6); const wl = new THREE.Mesh(P.rbox(1.6, 0.08, 0.6, 0.03), wm), wr = wl.clone(); wl.position.x = -0.75; wr.position.x = 0.75; const pl = new THREE.Group(), pr = new THREE.Group(); pl.add(wl); pr.add(wr); bg.add(pl, pr);
      bg.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), wm)); birdsI.push({ bg, pl, pr, r: 26 + R() * 26, y: 82 + R() * 22, sp: 0.012 + R() * 0.008, ph: R() * 6.3 }); }
    P.shadowAll(g); boats.forEach((o) => { o.b.children.forEach((m) => { if (m.material?.transparent) m.castShadow = false; }); });
    return { update(f, night) {
      for (const o of boats) { const span = 290, x = -150 + ((o.ph * 7 + f * o.v) % span); o.b.position.set(o.dir > 0 ? x : -x - 10, -3.5 + 0.06 * Math.sin(f * 0.11 + o.ph), o.z); o.b.rotation.set(0.012 * Math.sin(f * 0.09 + o.ph), o.dir > 0 ? 0 : Math.PI, 0.015 * Math.sin(f * 0.13 + o.ph));
        o.puffs.forEach((m, k) => { const u = ((f * 0.03 + k / 3 + o.ph) % 1); m.position.set(0.9 - u * 3, 2.8 + u * 3.2, 0); m.scale.setScalar(0.5 + u * 1.4); m.material.opacity = 0.75 * (1 - u); }); }
      for (const o of cars) { const [l, dir, ax] = o.lane; const L = ax === "x" ? 260 : 120, u = ((o.ph + f * o.v) % L);
        if (ax === "x") { o.c.position.set(dir > 0 ? -130 + u : 130 - u, 0.05, l); o.c.rotation.y = dir > 0 ? 0 : Math.PI; }
        else { o.c.position.set(l, 0.05, dir > 0 ? -95 + u : 10 - u); o.c.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; } o.c.visible = !night || ax === "x"; }
      for (const o of walkers) { const t = f / 30, x = ((o.x0 + 130 + o.dir * f * o.v) % 260 + 260) % 260 - 130; o.w.position.set(x, 0.05 + 0.08 * Math.abs(Math.sin(t * 7 + o.ph)), o.z); o.w.rotation.set(0, o.dir > 0 ? 0 : Math.PI, 0.06 * Math.sin(t * 7 + o.ph)); o.w.visible = !night; }
      for (const o of birdsI) { const a = o.ph + f * o.sp; o.bg.position.set(Math.cos(a) * o.r, o.y + 2 * Math.sin(a * 3), Math.sin(a) * o.r); o.bg.rotation.y = -a; const fl = 0.6 * Math.sin(f * 0.7 + o.ph * 5); o.pl.rotation.z = fl; o.pr.rotation.z = -fl; o.bg.visible = f < 300 || f > 1780; }
    } };
  })();
  // London terraces: far bank + north of the bridge road
  const houses = [];
  { const R = P.rng(44), walls = ["#a65a3f", "#b8735a", "#efe0c2", "#d9c7a3", "#9a5a44", "#e8d7b8"];
    for (let x = -260; x < 280; x += 11) { if (Math.abs(x - 40) < 14) continue; for (const [z, ry] of [[222, Math.PI], [246, Math.PI]]) {
      const h = P.house({ style: R() < 0.5 ? "brick" : "plaster", floors: 3 + (R() < 0.3 ? 1 : 0), w: 9 + R() * 1.5, d: 8, roofColor: ["#4a4f5a", "#6a4a3a", "#3f4652"][Math.floor(R() * 3)], seed: 100 + houses.length, wall: walls[Math.floor(R() * walls.length)], lit: 0 });
      h.position.set(x, ter.heightAt(x, z), z + R.s(1)); h.rotation.y = ry; world.add(h); houses.push(h); } }
    for (let z = -30; z > -240; z -= 12) for (const x of [58, 72, 22]) { if (x === 22 && z > -60) continue;
      const h = P.house({ style: R() < 0.6 ? "brick" : "plaster", floors: 3, w: 10, d: 8, roofColor: "#4a4f5a", seed: 300 + houses.length, wall: walls[Math.floor(R() * walls.length)] });
      h.position.set(x, 0, z); h.rotation.y = x > 40 ? -Math.PI / 2 : Math.PI / 2; world.add(h); houses.push(h); } }
  // plane trees along both embankments + park trees
  const treePts = [];
  for (let x = -190; x < 200; x += 13) { if (Math.abs(x - 40) < 12 || (x > -10 && x < 8)) continue; treePts.push([x, 20.5, 1.1 + ((x * 7) % 3) * 0.08]); treePts.push([x + 6, 200, 1.05]); }
  for (const p of [[13, -2, 1.0], [34, 8, 1.15], [38, -20, 1.2], [8, -22, 1.1]]) treePts.push(p);
  const treesG = scatterTrees(ter, { kind: "broadleaf", points: treePts, avoidFlat: false, seed: 8 }); world.add(treesG);
  const ridges = makeRidges({ look, layers: 2, distance: 820, height: 70, color: "#7d90a8", color2: "#a9b8cc", snowLine: 9, round: true, hazeNear: 0.35, hazeFar: 0.6, baseHaze: 0.5 }); world.add(ridges);
  const grass = [scatterGrass(ter, { area: { x: 24, z: 2, r: 12 }, count: 70000, seed: 3 }), scatterGrass(ter, { area: { x: 6, z: 14, r: 9 }, count: 30000, seed: 4 })];
  grass.forEach((g) => world.add(g));
  // playground: two swing sets (long + short chains), bench, fence, lamp posts
  const swLong = swingSet({ h: 3.4, color: "#d8432f", seat: "#2f6aa8" }); swLong.position.set(25.6, 0, 3.5); world.add(swLong);
  const swShort = swingSet({ h: 1.9, color: "#f2b632", seat: "#c0392b" }); swShort.position.set(23.0, 0, 3.5); world.add(swShort);
  { const b = P.bench({}); b.position.set(24.3, 0, 7.4); b.rotation.y = Math.PI; world.add(b);
    const fn = P.fence({ length: 12, color: "#2f5a3e" }); fn.position.set(24.3, 0, 9.4); world.add(fn); }
  const parkLamps = [[20.4, 1.2], [28.4, 1.2]].map(([x, z]) => { const l = lampStandard({ h: 3.6, n: 1 }); l.position.set(x, 0, z); world.add(l); return l; });
  const parkLights = parkLamps.map((l) => { const pl = new THREE.PointLight("#ffbf70", 0, 14, 1.6); pl.position.copy(l.position).add(V(0, 3.7, 0)); world.add(pl); return pl; });
  const bridgeLights = [[33.8, 1.0 + 5.6, 30], [33.8, 1.0 + 5.6, 44]].map(([x, y, z]) => { const pl = new THREE.PointLight("#ffbf70", 0, 18, 1.5); pl.position.set(x, y, z); world.add(pl); return pl; });
  // story fx outside
  const snow = snowfall(3200, { box: 30, size: 0.035 });   /* v7: less confetti-snow */ scene.add(snow);
  const fw = fireworks([{ f: 1189, pos: [30, 48, 108], color: "#ff5a4a", r: 15 }, { f: 1195, pos: [48, 58, 122], color: "#ffd45a", r: 17 }, { f: 1203, pos: [22, 40, 98], color: "#5ad2ff", r: 12 },
    { f: 1212, pos: [44, 52, 112], color: "#c86bff", r: 16 }, { f: 1222, pos: [36, 62, 130], color: "#7dff8a", r: 18 }]);
  world.add(fw); fw.userData.lights.forEach((l) => world.add(l));
  const birds = flock(7, { size: 0.6, start: [-30, 70, 40], spread: 16, seed: 9 }); scene.add(birds);
  const snowCaps = new THREE.Group(); { const sm_ = P.MAT.snow(); for (const [x, y, z, w, d] of [[0, 56.6, 7.0, 9.2, 0.6], [0, 48.6, 7.0, 9.2, 0.6], [0, 60.3, 7.0, 13.5, 1.0], [0, 70.9, 0, 12.8, 12.8]]) { const m = new THREE.Mesh(P.rbox(w, 0.18, d, 0.06), sm_); m.position.set(x, y, z); snowCaps.add(m); }
    for (const s of [-1, 1]) { const m = new THREE.Mesh(P.rbox(0.3, 0.1, 182, 0.04), sm_); m.position.set(40 + s * 7.9, 2.16, 109); snowCaps.add(m); } P.shadowAll(snowCaps); } scene.add(snowCaps);

  // ================================================================ DIORAMA (?dio=1): London is a tabletop model
  // Plinth = clip box around the action; sides show the terrain profile as earth strata (river channel filled with
  // resin), the model stands on a workshop table; everything beyond is a dim workshop (no sky).
  const DIO = !!globalThis.__DIO, DX0 = -105, DX1 = 125, DZ0 = -75, DZ1 = 255, DT = -22;   // v6: table lower -> tall gilded frame
  let TT = null;
  if (DIO) { ridges.visible = false;
    TT = buildTabletop(scene, { clipRoot: world, heightAt: ter.heightAt, bounds: [DX0, DX1, DZ0, DZ1], tableY: DT,
      resin: [DX0, DX1].map((x) => ({ axis: "x", at: x, from: DZ0, to: DZ1, y0: -7.7, y1: -3.5 })), frame: { topY: 4, T: 12 }, pencil: [232, 230], pots: [[200, 60, "#c0392b"], [222, 20, "#2f6aa8"], [190, 110, "#f2b632"]] }); }   // v6: gilded frame (user reference)
  // ending gag ("kept by pocket change"): a real-size penny drops onto the table next to the model. The maker's hand
  // that lays it down is optional (?hand=1) - the user preferred the short WITHOUT the hand (2026-12-12).
  const HS = 1.05, HAND = DIO && new URLSearchParams(globalThis.location?.search || "").get("hand") === "1";
  const hand = HAND ? giantHand({ sleeve: "#3f5f8a" }) : null, penny = DIO ? makePenny() : new THREE.Group();
  if (HAND) { hand.scale.setScalar(HS); hand.visible = false; scene.add(hand); }
  if (DIO) scene.add(penny);

  // pop-up book (DIO): houses spring up from the board in a wave out from the tower at the start; the playground pops
  // up when the camera lands there. Each entry: [object, start frame, base scale]
  const POPS = [], PT = (x) => -3 + (x + 50) * 0.42;   /* v8: old pre-roll pop times -> f -3..+12 */
  if (globalThis.__DIO) {
    for (const h of houses) POPS.push([h, PT(-46 + Math.hypot(h.position.x, h.position.z) * 0.1), h.scale.clone()]);   // v6: board builds itself in the pre-roll
    // intro: the board builds itself around Big Ben (tower stays): parliament, trees, bridge, embankment lamps
    POPS.push([parl, PT(-50), parl.scale.clone()], [treesG, PT(-40), treesG.scale.clone()], [br, PT(-33), br.scale.clone()]);
    buses.forEach((b, i) => POPS.push([b, PT(-24 + i * 3), b.scale.clone()]));
    const pg = [swLong, swShort, ...parkLamps]; world.children.forEach((o) => { if (Math.hypot(o.position.x - 24.3, o.position.z - 5) < 6 && !pg.includes(o) && o.type === "Group") pg.push(o); });
    pg.forEach((o, i) => POPS.push([o, 1376 + i * 3, o.scale.clone()]));
  }
  const popUpdate = (f) => { for (const [o, f0, sc] of POPS) { if (f0 > 1000 && (f < 1360 || f > 1470)) { o.scale.copy(sc); continue; }
    const u = (f - f0) / 11, k = spring(u); o.scale.set(sc.x * (1 + 0.15 * (1 - Math.min(1, k))), sc.y * Math.max(0.001, k), sc.z * (1 + 0.15 * (1 - Math.min(1, k)))); } };

  // ================================================================ INSIDE (clock room at dial height)
  const room = clockRoom({ look }); room.position.set(0, IY, 0); scene.add(room);
  const RU = room.userData, pend = RU.pendulum.userData;
  // diorama: the clock room is a DOLLHOUSE cut-away (slanted cut, foam edges, giant workshop over the cut)
  const DH = DIO ? dollhouse(room, { keep: [RU.movement, RU.pendulum], open: [0],   // front (+Z, behind the camera) open
    hide: (o) => (o.geometry?.type === "CylinderGeometry" && o.geometry.parameters.radiusTop === 0.008) || (o.geometry?.type === "ConeGeometry" && o.geometry.parameters.radius === 0.28) }) : null;
  const DH_NL = Math.hypot(0.3, 1, 0.55);   // |(-ax, -1, az)| of the dollhouse cut (defaults y0 5.2, ax .3, az -.55)
  pend.setCoins(5);
  const plusLabels = [0, 1, 2].map((i) => { const l = label("+0.4 s / day", { h: 0.13 }); room.add(l); l.visible = false; return l; });
  const qLabel = label("?", { h: 0.36, color: "#ffffff" }); room.add(qLabel); qLabel.visible = false;
  const lampFill = new THREE.HemisphereLight("#ffe1bc", "#6a4a30", 0); room.add(lampFill);
  // shadow key: a high work lamp over the movement throws hard scaffold / gear / figure shadows onto the planks
  const keySpot = new THREE.SpotLight("#ffe2b8", 260, 0, 0.78, 0.55, 2); keySpot.position.set(1.6, IY + 8.6, 3.2); keySpot.target.position.set(-0.4, IY, -0.6);
  keySpot.castShadow = true; keySpot.shadow.mapSize.set(2048, 2048); keySpot.shadow.camera.near = 2; keySpot.shadow.camera.far = 16; keySpot.shadow.bias = -0.0004; keySpot.shadow.normalBias = 0.025; keySpot.shadow.radius = 3;
  room.add(keySpot); room.add(keySpot.target);
  const moonFill = new THREE.HemisphereLight("#8fa8ff", "#2a2a3a", 0); room.add(moonFill);
  // v3: camera-relative studio key (warm, front-3/4 from screen right) + cool rim from behind-left, like the refs'
  // sunlit figures. No shadows (the dial sun + AO ground everything); only inside the room.
  const keyL = new THREE.DirectionalLight("#ffe4c4", 0), rimL = new THREE.DirectionalLight("#cfe0ff", 0);
  room.add(keyL, keyL.target, rimL, rimL.target);
  const camRel = (L, cm, relAz, el, d = 8) => { const fw = cm.getWorldDirection(V()); const yaw = Math.atan2(fw.x, fw.z) + Math.PI - relAz * Math.PI / 180, e = el * Math.PI / 180;
    const tg = cm.position.clone().addScaledVector(fw, 3); L.target.position.copy(tg); L.position.copy(tg).add(V(Math.sin(yaw) * Math.cos(e), Math.sin(e), Math.cos(yaw) * Math.cos(e)).multiplyScalar(d)); };
  // DIO: cool window light from the workshop (behind the model, -Z, high) as a big soft rim; walls a cleaner, cooler brick
  const winL = new THREE.DirectionalLight("#d6e6ff", 0); winL.position.set(-3, 14, -16); winL.target.position.set(0, 1.5, 1);   // room-local (room sits at IY) room.add(winL, winL.target);
  if (DIO) { winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); Object.assign(winL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); winL.shadow.bias = -0.0005; winL.shadow.normalBias = 0.03; winL.shadow.radius = 4; }
  if (DIO) room.traverse((o) => { if (o.isMesh && o.material?.map && o.geometry?.type === "ExtrudeGeometry") o.material.color.multiply(new THREE.Color(0.9, 0.95, 1.06)); });
  const fl = flash(DIO ? "#ffd49a" : undefined); scene.add(fl);

  // ================================================================ cast
  const tom = new Puppet({ outfit: { kind: "suit", color: "#2c3e5c", shirt: "#e8e2d6", pants: "#2a2d36" }, hat: { kind: "cap", color: "#5a4a3a" }, facial: "mustache", height: 1.72, seed: 61, accent: "#d8a640" });
  const appr = new Puppet({ outfit: { kind: "jacket", color: "#c0392b", shirt: "#f2e8d2", pants: "#2b3a55" }, hair: { kind: "short", color: "#6a3a22" }, height: 1.84, seed: 62, accent: "#f2c230" });
  const kids = [new Puppet({ outfit: { kind: "jacket", color: "#2f8fd8", pants: "#3a3a44" }, hat: { kind: "beanie", color: "#f2b632" }, height: 1.25, seed: 63, accent: "#f2b632" }),
    new Puppet({ outfit: { kind: "jacket", color: "#f28a2a", pants: "#2f3f5a" }, hair: { kind: "long", color: "#5a3a22" }, height: 1.2, seed: 64, accent: "#5fb04a" })];
  const crowd = [["#3a5f8a", "beanie", "#c0392b"], ["#8a3a3a", null, null], ["#4f6a3a", "beanie", "#f2b632"], ["#6a4a7a", "cap", "#2f3f5a"], ["#2f4f5f", "beanie", "#e9dcc0"], ["#9a6a3a", null, null]]
    .map(([c, hat, hc], i) => new Puppet({ outfit: { kind: "jacket", color: c, pants: "#2a2d36" }, ...(hat ? { hat: { kind: hat, color: hc } } : { hair: { kind: i % 2 ? "long" : "short", color: "#4a2a1a" } }), height: 1.6 + 0.07 * (i % 4), seed: 71 + i, accent: hc || "#e9dcc0" }));
  const cast = [tom, appr, ...crowd];
  for (const p of cast) { scene.add(p.object); p.object.visible = false; }
  // kids ride inside the swing pivots
  kids[0].object.visible = kids[1].object.visible = false;
  swLong.userData.swings[0].piv.add(kids[0].object); swShort.userData.swings[0].piv.add(kids[1].object);
  // hand props
  const watch = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 24), P.MAT.brass()); c.rotation.x = Math.PI / 2; watch.add(c); const fc = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), P.M("#f6f1e2", 0.4)); fc.position.z = 0.0095; watch.add(fc); P.shadowAll(watch); } scene.add(watch); watch.visible = false;
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 24), P.M("#c0743e", 0.28, 0.95, { emissive: "#7a3a12", ei: 0 })); coin.castShadow = true; scene.add(coin); coin.visible = false;
  const dropCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 24), P.M("#c0743e", 0.28, 0.95)); RU.pendulum.userData.tray.add(dropCoin); dropCoin.visible = false;
  const toCam = V(), camP = V();
  const holdIn = (o, p, hand = "handA", cam, lift = 0, face = true) => {
    o.visible = true; p.anchor(hand, o.position); cam.getWorldPosition(camP); toCam.copy(camP).sub(o.position).normalize();
    o.position.addScaledVector(toCam, 0.05); o.position.y += lift; if (face) o.lookAt(camP); if (o === coin) o.rotateX(Math.PI / 2);
  };

  // ---------------- character blocking (room-local)
  const stairAt = (u) => { // u 0 = step 9 (below floor) .. 1 = top step; beyond 1: walk out to (3.0, 2.6)
    const st = RU.stair;
    if (u <= 1) { const i = 9 * (1 - u), a = STAIR_A0 + 0.42 * i; return { x: st.x + Math.cos(a) * 0.55, y: -0.22 * (i + 1) + 0.22, z: st.z + Math.sin(a) * 0.55, h: Math.atan2(Math.sin(a - 0.4) - Math.sin(a), Math.cos(a - 0.4) - Math.cos(a)) * 0 + (-a + Math.PI) }; }
    const k = cl(u - 1), a0 = STAIR_A0, x0 = st.x + Math.cos(a0) * 0.55, z0 = st.z + Math.sin(a0) * 0.55;
    return { x: lerp(x0, 3.0, k), y: 0, z: lerp(z0, 2.6, k), h: Math.atan2(3.0 - x0, 2.6 - z0) };
  };
  const TOM_BOB = [0.85, 0.95], BENCH = [-3.75, 1.55], WATCHSPOT = [1.55, 2.05];
  const tomWalk = (f) => {  // returns room-local [x, z, heading, walking, dist]
    if (f < 242) return null;
    if (f < 268) { const k = sm(242, 268, f), s = stairAt(2); return [lerp(s.x, WATCHSPOT[0], k), lerp(s.z, WATCHSPOT[1], k), Math.atan2(WATCHSPOT[0] - s.x, WATCHSPOT[1] - s.z), k < 1, (f - 242) * 0.05]; }
    if (f < 586) return [...WATCHSPOT, null, false, 0];
    if (f < 612) { const k = sm(586, 612, f); return [lerp(WATCHSPOT[0], TOM_BOB[0], k), lerp(WATCHSPOT[1], TOM_BOB[1], k), Math.atan2(TOM_BOB[0] - WATCHSPOT[0], TOM_BOB[1] - WATCHSPOT[1]), k < 1, (f - 586) * 0.05]; }
    if (f < 656) return [...TOM_BOB, null, false, 0];
    if (f < 698) { const k = sm(656, 698, f); return [lerp(TOM_BOB[0], BENCH[0], k), lerp(TOM_BOB[1], BENCH[1], k), Math.atan2(BENCH[0] - TOM_BOB[0], BENCH[1] - TOM_BOB[1]), k < 1, (f - 656) * 0.11]; }
    if (f < 1468) return [...BENCH, null, false, 0];
    return [...TOM_BOB, null, false, 0];
  };

  // ---------------- camera plan (frames from words.json)
  const DIAL_OUT = [1.0, 51.4, 6.95], DIAL_IN = I(1.0, 5.45, 5.15);
  const cam = camTrack([
    [0, S([26, 7, 72], [2, 31, 0], 56)],
    [40, S([3.5, 50.2, 36], [1.0, 51.6, 6.5], 44), "inOutSine"],   // v6: settle in front of the clock ("hiding": the lid opens)
    [80, S(DIAL_IN, I(1.0, 5.2, 0), 46), "inOutSine"],            // slow push through the open lid ("pennies")
    [104, S(I(0.6, 2.65, 1.35), I(0, 2.16, 0.15), 44), "outCubic"],
    [124, S(I(1.0, 2.3, 2.3), I(0, 1.75, 0.15), 46), "inOutSine"],
    [146, S(I(5.0, 12.5, 23), I(0.2, 3.0, -1.0), 42), "inOutSine"],   // DIO: pull out of the open front = dollhouse wide
    [166, S(I(4.3, 12.0, 21.8), I(0.2, 3.0, -1.0), 41), "linear"],
    [204, S(I(0.9, 1.5, 8.0), I(3.8, 0.9, 3.7), 44), "inOutSine"],   // DIO: Tom climbs up, seen through the open front
    [242, S(I(1.2, 1.3, 7.4), I(3.8, 0.9, 3.7), 43), "linear"],
    [262, S(I(2.7, 0.55, 4.5), I(0.6, 3.4, -1.0), 50), "outExpo"],
    [305, S(I(2.6, 0.62, 4.3), I(0.8, 3.1, -1.0), 50), "linear"],
    [314, S(I(2.85, 1.65, 4.35), I(1.55, 1.45, 2.05), 46), "outExpo"],
    [337, S(I(2.75, 1.65, 4.2), I(1.55, 1.45, 2.05), 45), "linear"],
    [356, S(I(2.95, 1.6, 4.4), I(1.55, 1.4, 2.05), 42, -9), "inOutSine"],   // dolly-zoom-ish push + dutch on "gasps"
    [387, S(I(2.9, 1.6, 4.3), I(1.55, 1.4, 2.05), 41, -10), "linear"],
    [440, S(I(2.4, 7.2, 2.4), I(0, 4.4, -1.6), 48), "inOutSine", 0.5],
    [462, S(I(-0.9, 4.25, 0.75), I(-1.2, 4.02, -0.65), 40), "outExpo", 0.8],
    [487, S(I(-0.95, 4.2, 0.6), I(-1.2, 4.02, -0.65), 38), "linear"],
    [505, S(I(6.0, 12.8, 22), I(0, 3.2, -1.4), 42), "outExpo"],
    [568, S(I(4.8, 12.2, 20.6), I(0, 3.2, -1.4), 40), "linear"],
    [600, S(I(1.9, 3.4, 3.0), I(0, 3.6, 0.15), 48), "inOutSine"],
    [630, S(I(1.9, 1.9, 3.2), I(0, 1.4, 0.15), 48), "inOutSine"],
    [650, S(I(3.2, 0.85, 2.5), I(0.2, 1.25, 0.15), 50), "outExpo"],
    [684, S(I(3.1, 0.8, 2.35), I(0.2, 1.25, 0.15), 49), "linear"],
    [702, S(I(-3.2, 1.6, 4.3), I(-4.1, 1.05, 1.5), 46), "outExpo"],
    [760, S(I(-3.3, 1.6, 4.0), I(-3.9, 1.2, 1.5), 42), "linear"],
    [790, S(I(-0.55, 1.75, 4.6), I(-3.05, 1.3, 1.65), 48), "outCubic"],
    [864, S(I(-0.7, 1.75, 4.45), I(-3.05, 1.3, 1.65), 47), "linear"],
    [880, S(I(-2.6, 1.6, 3.5), I(-3.6, 1.3, 1.55), 46), "outExpo"],
    [935, S(I(-2.75, 1.55, 3.25), I(-3.6, 1.3, 1.55), 43), "linear"],
    [950, S(I(-1.4, 2.6, 4.4), I(-1.6, 1.6, 0.8), 46), "inOutSine"],
    [972, S(DIAL_IN, I(1.0, 5.0, 0), 46), "inOutSine"],          // v8: back up to the open front, looking INTO the room
    [978, S(I(1.0, 5.4, 6.4), I(1.0, 5.0, 0), 46), "linear"],      // swap: out through the open lid (backwards)
    [992, S([2.0, 51.3, 17], [1.0, 51.8, 3], 45), "outCubic"],      // lid swings shut in front of us
    [1004, S([6.0, 50.6, 19.5], [0.9, 52.5, 6.55], 44), "inOutSine"],
    [1080, S([5.4, 50.8, 17.5], [1.0, 52.6, 6.55], 42), "linear"],
    [1100, S([4.6, 51.7, 15.0], [2.0, 52.45, 6.6], 42), "outExpo"],
    [1150, S([4.3, 51.75, 14.2], [2.0, 52.45, 6.6], 40), "linear"],
    [1180, S([2.0, 51.0, 17.0], [0.2, 52.2, 6.6], 46), "inOutSine"],
    [1206, S([36, 2.5, 22.5], [37, 5.4, 36], 48), "outExpo", 6],
    [1238, S([35.6, 2.4, 23.6], [37, 5.8, 36], 47), "linear"],
    [1258, S(DIAL_OUT.map((v, i) => (i === 2 ? 7.4 : v)), [1.0, 51.4, 0], 46), "outCubic", 5],
    [1260, S(DIAL_IN, I(1.0, 5.45, 0), 46), "linear"],
    [1288, S(I(1.3, 2.5, 2.2), I(0, 1.85, 0.15), 50), "outCubic"],
    [1344, S(I(1.05, 2.4, 1.75), I(0, 1.85, 0.15), 47), "linear"],
    [1361, S(DIAL_IN, I(1.0, 5.0, 0), 46), "inOutSine"],
    [1366, S(I(1.0, 5.4, 6.4), I(1.0, 5.0, 0), 46), "linear"],
    [1380, S([2.2, 51.3, 18], [1.0, 51.6, 3], 46), "outCubic"],
    [1400, S([21.0, 2.6, -4.6], [24.3, 1.5, 3.5], 46), "outExpo", 4],
    [1452, S([21.6, 2.45, -3.9], [24.3, 1.5, 3.5], 44), "linear"],
    [1467, S(DIAL_OUT.map((v, i) => (i === 2 ? 7.4 : v)), [1.0, 51.4, 0], 46), "inCubic", 4],
    [1468, S(DIAL_IN, I(1.0, 5.45, 0), 46), "linear"],
    [1492, S(I(0.25, 3.0, 4.95), I(0, 3.05, 0.15), 56), "outCubic"],
    [1560, S(I(0.25, 2.9, 4.6), I(0, 3.0, 0.15), 54), "linear"],
    [1600, S(I(-2.1, 3.4, 3.8), I(0, 2.7, 0.15), 52), "inOutSine"],   // v8: orbit across the pendulum
    [1690, S(I(1.5, 2.3, 3.3), I(0, 2.5, 0.15), 50), "inOutSine"],
    [1712, S(I(3.3, 1.9, 4.7), I(1.6, 1.35, 1.0), 52), "outCubic"],
    [1748, S(I(3.15, 1.85, 4.5), I(1.6, 1.35, 1.0), 50), "linear"],
    [1764, S(I(2.3, 1.65, 3.7), I(2.2, 1.45, 1.6), 44), "inOutSine"],
    [1781, S(DIAL_IN, I(1.0, 5.0, 0), 46), "inOutSine"],        // v8 (user): end = back out THROUGH the open clock, it closes again
    [1786, S(I(1.0, 5.4, 6.4), I(1.0, 5.0, 0), 46), "linear"],
    [1802, S([1.8, 51.4, 19], [1.0, 51.4, 2], 45), "outCubic"],
    [1814, S([2.3, 51.7, 25], [1.0, 51.9, 5], 43), "inOutSine"],
  ]);
  const kicks = [{ f: 652, amp: 0.018 }, { f: 1189, amp: 0.025 }];
  const rigF = (f) => { const s = cam(f); let dy = 0, dr = 0; for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const a = k.amp * Math.pow(1 - d / 7, 2) * (d % 2 ? -1 : 1); dy += a; dr += a * 20; } } return { ...s, pos: [s.pos[0], s.pos[1] + dy, s.pos[2]], roll: s.roll + dr }; };

  // ---------------- light per beat (cross-faded; switches at the dial glass hide under the flash)
  const MORN = { relAz: undefined, sunAz: 72, sunEl: 16, sunI: 4.6, exposure: 1.15, fog: "#e8d4ba", fogDensity: 0.0042, skyHor: "#ffe0b8", skyMid: "#a9c4e6", skyTop: "#3c6cc0", cloudLit: "#ffe6c8", cloudShade: "#b09a90", envI: 0.8, shadowSoft: 3, bloom: { threshold: 0.95, intensity: 0.5 }, godrays: 0.4,
    grade: { sat: 1.12, contrast: 1.08, lift: [0.0, 0.0, 0.02], gain: [1.06, 1.0, 0.92], warmHi: 0.08, coolLo: 0.12 } };
  const INDAY = { relAz: undefined, sunAz: 90, sunEl: 30, sunI: 7.5, sunColor: "#fff4e6", exposure: 1.52, envI: 0.45, fogDensity: 0.0, shadowSoft: 2.2, ao: { radius: 0.9, intensity: 3.2 }, bloom: { threshold: 1.0, intensity: 0.5 },
    grade: { sat: 0.84, contrast: 1.12, lift: [0.0, 0.0, 0.015], gain: [1.0, 1.0, 1.0], warmHi: 0.04, coolLo: 0.16 } };
  const DUSK = { relAz: undefined, sunAz: 28, sunEl: 7, sunI: 4.6, sunColor: "#ffc490", exposure: 1.2, skyTop: "#2a4fa8", skyMid: "#8f86c0", skyHor: "#ffb47a", cloudLit: "#ffc89a", cloudShade: "#8a6a8a", fog: "#c9a4b0", fogDensity: 0.0018, envI: 0.7, shadowSoft: 3, bloom: { threshold: 0.9, intensity: 0.6 }, godrays: 0.5,
    grade: { sat: 1.16, contrast: 1.1, lift: [0.0, 0.0, 0.025], gain: [1.0, 0.98, 0.98], warmHi: 0.06, coolLo: 0.13 } };
  const SNOWN = { relAz: undefined, sunAz: 200, sunEl: 40, sunI: 0.8, sunColor: "#a8bcff", exposure: 1.4, fog: "#2c3c68", fogDensity: 0.0055, skyTop: "#070d22", skyMid: "#16244a", skyHor: "#36487a", envI: 0.9, shadowSoft: 4, bloom: { threshold: 0.7, intensity: 0.9 } };
  const INNIGHT = { relAz: undefined, sunAz: 90, sunEl: 30, sunI: 1.6, sunColor: "#9fb6ff", exposure: 1.45, envI: 0.5, fogDensity: 0.0, shadowSoft: 3, ao: { radius: 0.9, intensity: 3.0 }, bloom: { threshold: 0.75, intensity: 0.9 } };
  const PARK = { ...SNOWN, fogDensity: 0.004, exposure: 1.75, sunI: 1.3, skyHor: "#3e5288" };
  // v3 interior: the room is lit by the SUN through the dials (hard, bright, warm) + low cool ambient, not by a flat
  // sky env. Deeper darks, neutral whites, sharper shadows (user 12.12.: "dull, stumpf, leblos").
  if (globalThis.__V3) Object.assign(INDAY, { sunI: 14, sunColor: "#fff4e8", exposure: 1.3, envI: 0.4, shadowSoft: 0.9, ao: { radius: 0.9, intensity: 3.3 }, bloom: { threshold: 0.9, intensity: 0.6 },
    grade: { sat: 0.9, contrast: 1.1, lift: [0.0, 0.006, 0.02], gain: [0.93, 0.99, 1.08], warmHi: -0.1, coolLo: 0.18 } });
  const INDAWN = { ...INDAY, sunAz: 90, sunEl: 9, sunI: 5.2, sunColor: "#ffb36a", exposure: 1.15, grade: { sat: 1.16, contrast: 1.1, lift: [0.01, 0.0, 0.02], gain: [1.09, 0.99, 0.88], warmHi: 0.1, coolLo: 0.12 } };
  const DAWN = { relAz: undefined, sunAz: 70, sunEl: 11, sunI: 4.6, sunColor: "#ffbe7a", exposure: 1.18, fog: "#f1c9a2", fogDensity: 0.0016, skyTop: "#2f66c4", skyMid: "#9fc0e8", skyHor: "#ffd9a0", envI: 0.75, shadowSoft: 3, godrays: 0.45,
    grade: { sat: 1.16, contrast: 1.12, lift: [0.0, 0.0, 0.02], gain: [1.08, 1.0, 0.9], warmHi: 0.09, coolLo: 0.12 } };
  // v5 grading (user: "ab und zu ist das Grading anders"): measured v4 per second - dial close-ups Y 170 / sat 17 (washed),
  // bridge night Y 40, playground Y 70, interiors ~125. Exposures pulled to one target (Y ~120, deep blacks); the grade
  // itself is shared by every DIO shot (dioramaLook).
  if (globalThis.__DIO) { DUSK.exposure = 0.72; SNOWN.exposure = 1.45; PARK.exposure = 2.5; PARK.sunI = 1.6; }
  const LSEQ = [[0, "golden", MORN], [74, "interior", INDAY], [972, "golden", DUSK], [1143, "night", SNOWN], [1254, "night", INNIGHT], [1360, "night", PARK], [1462, "night", INNIGHT], [1690, "golden", INDAWN], [1780, "golden", DAWN]];
  const full = ([, n, o]) => ({ ...structuredClone(LOOKS[n]), ...structuredClone(o) });
  const mixv = (a, b, k) => {
    if (typeof a === "number" && typeof b === "number") return lerp(a, b, k);
    if (typeof a === "string" && a[0] === "#" && typeof b === "string") return "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
    if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixv(x, b[i], k));
    if (a && b && typeof a === "object") { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = mixv(a[key], b[key], k); return o; }
    return k < 0.5 ? a : b;
  };
  const XF = (i) => (LSEQ[i][0] === 1143 || LSEQ[i][0] === 1690 ? 14 : 8);
  const lookAt0 = (f) => {
    let i = 0; while (i + 1 < LSEQ.length && f >= LSEQ[i + 1][0]) i++;
    const cur = LSEQ[i], xf = XF(i);
    if (i > 0 && f < cur[0] + xf) { const k = sm(0, 1, (f - cur[0] + 1) / xf); return { preset: cur[1], over: mixv(full(LSEQ[i - 1]), full(cur), k) }; }
    return { preset: cur[1], over: cur[2] };
  };  // diorama: no aerial haze (the "air" is a workshop a few metres across), slightly stronger sun
  const lookAt = (f) => { if (!DIO) return lookAt0(f); const L = dioramaLook(lookAt0(f), insideAt(f));
    // v5: dollhouse WIDES (camera far outside the open front) read milky -> pull exposure with camera distance
    if (insideAt(f)) { const r = rigD(f), d = Math.hypot(r.pos[0], r.pos[1] - IY - 3, r.pos[2]); L.over.exposure = (L.over.exposure ?? 1.24) * lerp(1, 0.8, sm(9, 20, d)); }
    return L; };

  // v5 (user: "am Anfang und am Ende soll man das ganze Miniaturbrett von außen sehen"): intro/outro frame the WHOLE
  // board (230 x 330 m plinth + table around it). Dive / pull-out interpolate the distance in LOG space (far part fast,
  // close part slow) with a smootherstep, so the hand-over to the shot camera has matching velocity.
  const WIDE0 = { pos: [128, 480, 686], look: [10, -4, 85], fov: 40 }, WIDE1 = { pos: [331, 517, 765], look: [30, -6, 120], fov: 40 };
  const PEN = V(176, DT + 0.75, 292);
  const s5 = (k) => { k = cl(k); return k * k * k * (k * (6 * k - 15) + 10); };
  const logMix = (k, a) => (Math.exp(a * k) - 1) / (Math.exp(a) - 1);   // 0..1, slow start, fast end
  const rigD = (f) => {
    if (f < 40) {   // v6: starts HIGH above the whole board (el 62 -> 44), sinks during the pre-roll, then dives (log distance)
      const o = rigF(40), u = sm(-PRE, 8, f), el = lerp(60, 42, u) * Math.PI / 180, az = lerp(6, 14, u) * Math.PI / 180, dist = lerp(980, 800, u);
      const W = [WIDE0.look[0] + dist * Math.sin(az) * Math.cos(el), WIDE0.look[1] + dist * Math.sin(el), WIDE0.look[2] + dist * Math.cos(az) * Math.cos(el)];
      const fr = logMix(1 - s5((f + PRE) / (40 + PRE)), 4);   /* v8: full board on frame 0, dive while the voice already talks */   // 1 = at the wide, 0 = on the shot camera
      return { ...o, pos: L3(o.pos, W, fr), look: L3(o.look, WIDE0.look, Math.min(1, fr * 1.25)), fov: lerp(o.fov, WIDE0.fov, fr), roll: 0 }; }
    if (f >= 1814) { const o = rigF(1814), W = L3(WIDE1.pos, WIDE1.look, -Math.max(0, f - 1852) * 0.0016);
      const fr = logMix(s5((f - 1814) / 40), 3);
      return { ...o, pos: L3(o.pos, W, fr), look: L3(o.look, WIDE1.look, Math.min(1, fr * 1.25)), fov: lerp(o.fov, WIDE1.fov, fr), roll: 0 }; }
    return rigF(f);
  };
  const handAt = (f, cm) => {   // no hand: penny drops at 1822. ?hand=1: hand brings it down 1814-1838, lets go, leaves
    if (!DIO) return; if (!HAND) { pennyDrop(penny, f, 1826, PEN); return; }
    const on = f >= 1808; hand.visible = penny.visible = on; if (!on) return;
    const down = sm(1814, 1838, f), away = sm(1846, 1875, f), grip = 1 - sm(1839, 1845, f);
    const py = PEN.y + (1 - down) * 70;
    penny.position.set(PEN.x + (1 - down) * 25, f < 1839 ? py : PEN.y, PEN.z - (1 - down) * 30); penny.rotation.set((1 - down) * 0.5, 0, (1 - down) * 0.3);
    hand.userData.pose(0.2 + 0.8 * grip);
    const toCam = Math.atan2(cm.position.x - PEN.x, cm.position.z - PEN.z);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, toCam - Math.PI / 2, 0, "YXZ")).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0.45)));
    hand.quaternion.copy(q);
    const rim = penny.position.clone().add(V(-15.2, 0.4, 0).applyEuler(penny.rotation)); rim.y += away * 90; rim.x -= away * 10;
    hand.position.copy(rim).sub(hand.userData.pinch().multiplyScalar(HS).applyQuaternion(q));
  };
  const EMPH = [[336, 387], [460, 505], [736, 790], [1712, 1760]];
  const emphK = (f) => { let k = 0; for (const [a, b] of EMPH) k = Math.max(k, sm(a, a + 8, f) * (1 - sm(b - 8, b, f))); return k; };
  const BS = () => (globalThis.innerHeight || 1280) / 1280;   // bokeh is in pixels: keep the look when supersampling
  const nightK = (f) => Math.max(sm(1143, 1157, f) * (1 - sm(1690, 1704, f)), 0);
  const tVis = (o, v) => { if (o.visible !== v) o.visible = v; };

  const API = {
    rig: DIO ? rigD : rigF, lookAt,
    timeAt: (f) => f / 30,
    shadowFocus: (f) => {
      if (insideAt(f)) return [0, IY + 2.5, 0.5];
      if (Object.entries(DOOR0).some(([s, d]) => f >= d && f < +s) || EXITS.some((s) => f >= s && f < s + 34)) return [0, IY + 5, 3];   // v5: lid open -> tight sun shadows on the room
      if (f < -14) return [10, 0, 95]; if (f < 80) return [0, 40, 8]; if (f < 1180) return [1, 50, 6]; if (f < 1260) return [37, 1, 32]; if (f < 1468) return [24, 0, 3]; return [10, 20, 20];
    },
    shadowRadius: (f) => (insideAt(f) ? 9 : Object.entries(DOOR0).some(([s, d]) => f >= d && f < +s) || EXITS.some((s) => f >= s && f < s + 34) ? 13 : f < -14 ? 250 : f < 80 ? 60 : f < 1180 ? 14 : f < 1260 ? 16 : f < 1468 ? 12 : 90),
    dofAt: (f) => DIO ? (() => { /* v8 (user: "manche Szenen alles geblurrt - Blur nur zum Hervorheben"): gentle depth falloff by default,
      narrow tilt-shift band only on EMPH beats (gasp, 1859 plaque, the coin, pennies lifted off) */
      const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]), inside = insideAt(f), k = emphK(f), bs = BS();
      if (d > 200) return { focus: d, range: d * 0.4, bokeh: 3.5 * bs * k };   /* v8b (user: "manchmal ist der Blur noch da"): bokeh 0 = fully sharp outside EMPH */
      const base = inside ? [Math.max(1.8, d * 0.5), 0] : [Math.max(4, d * 0.28), 0], strong = inside ? [Math.max(0.35, d * 0.1), 5.0] : [Math.max(1, d * 0.09), 5.5];
      return { focus: d, range: lerp(base[0], strong[0], k), bokeh: lerp(base[1], strong[1], k) * bs }; })() : (f >= 76 && f < 112 ? { focus: 1.05, range: 0.6, bokeh: 1.3 } : f >= 880 && f < 940 ? { focus: 1.25, range: 0.6, bokeh: 1.2 } : f >= 340 && f < 387 ? { focus: 1.0, range: 0.6, bokeh: 1.0 } : f >= 1288 && f < 1352 ? { focus: 1.6, range: 0.8, bokeh: 1.0 } : { focus: 10, range: 6, bokeh: 0 }),
    mbAt: (f) => 0.05,   /* v8b: motion blur smeared fast moves */
    afterLook(f) {
      if (DOOR && !insideAt(f) && doorAt(f) > 0.002) look.sun.intensity *= 0.45;   // v6: room seen through the open lid was blown out
      // interior: beams through the sunlit dial, dial backs glow, lamps
      const t = f / fps;
      if (insideAt(f)) { const day = f < 978 ? 1 : f >= 1690 ? 1.25 : 0.4; RU.updateBeams(look.sunDir(), day, t); if (DH) RU.beams[0].visible = false; RU.beams.forEach((b) => b.material.uniforms.uC.value.set(f >= 1260 && f < 1690 ? "#9fb8ff" : f >= 1690 ? "#ffb070" : "#ffd9a0")); }
    },
    update(f, cm) {
      const t = f / fps, inside = insideAt(f), sd = look.sunDir(), nk = nightK(f);
      const roomOn = inside || (DOOR && doorAt(f) > 0.002);   // v5: room stands inside the tower while the lid is open
      handAt(f, cm); if (DOOR) DOOR.update(f, !inside); popUpdate(f);
      tVis(world, !inside); tVis(T, !inside); if (TT) tVis(TT.group, !inside); tVis(room, roomOn); if (DH) tVis(DH.shop, inside);
      if (DH) DH.plane.constant = (5.2 + 12 * (1 - cutK(f)) + IY) / DH_NL;   /* cut walls slide down after entering */ tVis(snowCaps, !inside && f >= 1143 && f < 1262); tVis(snow, !inside && f >= 1143 && f < 1262);
      fl.userData.update(cm, flashAt(f));
      // ---- outside
      if (!inside) {
        ridges.update?.(cm); for (const g of grass) g.update?.(t); river.userData.update(t);
        const hrs = f < 300 ? 7.08 + t / 3600 : f < 1143 ? 8.25 + 0.004 * sm(1057, 1075, f) * Math.sin((f - 1057) * 0.6) * (1 - sm(1075, 1100, f)) : f < 1300 ? 11.85 : 6.5 + (f - 1786) / 30 / 3600;
        T.userData.setTime(hrs);
        // starlings droop the minute hand (bounce + sag) - hand points to 3 (+X)
        const mh = T.userData.dials[0].userData.minute; if (f >= 1057 && f < 1143) mh.rotation.z = -Math.PI / 2 - 0.05 * sm(1060, 1095, f) - 0.02 * Math.sin((f - 1060) * 0.5) * Math.exp(-(f - 1060) / 12);
        T.userData.setLit(f >= 1143 && f < 1700 ? 2.2 : f >= 1000 ? 0.6 * sm(1000, 1100, f) : 0);
        for (const h of houses) h.userData.setLit?.(nk * 2.2);
        parkLights.forEach((l) => { l.intensity = 30 * nk; }); bridgeLights.forEach((l) => { l.intensity = (DIO ? 16 : 40) * nk; });
        snow.userData.update(t, cm.position, f >= 1143 && f < 1262 ? sm(1143, 1170, f) : 0);
        fw.userData.update(f);
        // buses on the bridge (one each way), visible by day
        buses[0].position.set(36.4, 1.05, ((40 + f * 0.25) % 200) + 10); buses[0].rotation.y = 0; buses[0].userData.animate(t, 7.5);
        buses[1].position.set(43.6, 1.05, 200 - ((f * 0.22 + 70) % 190)); buses[1].rotation.y = Math.PI; buses[1].userData.animate(t, 6.6);
        buses.forEach((b) => (b.visible = f < 1143 || f >= 1700)); LIFE.update(f, f >= 1143 && f < 1700);
        // flag
        const flag = parl.userData.flag; if (flag) { const pa = flag.geometry.attributes.position; for (let v = 0; v < pa.count; v++) { const x = pa.getX(v) + 2.5; pa.setZ(v, Math.sin(x * 1.2 - t * 4) * 0.18 * x); } pa.needsUpdate = true; }
        // starlings: land along the minute hand (dial 0 local +X), then perch
        const D = T.userData.dials[0]; D.updateMatrixWorld(true);
        const perch = []; for (let i = 0; i < 7; i++) perch.push(V(0.5 + i * 0.42, 0.16 + (i % 2) * 0.05, 0.36 + (i % 3) * 0.03).applyMatrix4(D.matrixWorld));
        birds.visible = f >= 1000 && f < 1180; if (birds.visible) birds.userData.update(f, perch, { f0: 1030, f1: 1068, face: Math.PI / 2 });
      }
      // ---- inside (also while the room is seen through the opened lid)
      if (roomOn) {
        const rk = inside ? 1 : 0.3; RU.beams.forEach((b) => (b.visible = inside));   // v5: seen from outside through the open lid -> room lights dimmed (outside light + exposure)
        RU.movement.userData.update(t, 1, PHASE[Math.max(0, Math.min(frames + 1, f))] / Math.PI);   /* v8b: gears step on every pendulum beat */
        pend.setAngle(pendAngle(f));
        RU.regHand.rotation.z = -Math.floor(t) * Math.PI / 30;
        const dayK = f < 978 ? 1 : f >= 1690 ? 1 : 0.15;
        RU.dialBacks.forEach((d) => { d.userData.glass.emissiveIntensity = f >= 1260 && f < 1690 ? 0.2 : 0.13; d.userData.glass.color.set("#e9dcc2"); });   /* v7: was blown-out white */
        RU.lamps.forEach((l) => { l.intensity = rk * (f >= 1260 && f < 1690 ? (globalThis.__DIO ? 22 : 30) : globalThis.__V3 ? 8 : 14); });
        winL.intensity = rk * (DIO ? (f >= 1260 && f < 1690 ? 0.9 : 1.6) : 0); keySpot.intensity = 260 * rk; if (DIO) winL.color.set(f >= 1690 ? "#ffe2c0" : "#d6e6ff");
        if (globalThis.__V3) { const nt = f >= 1260 && f < 1690; keyL.intensity = rk * (nt ? 0.9 : 2.4); keyL.color.set(nt ? "#ffc890" : "#fff0e0"); rimL.intensity = rk * (nt ? 2.2 : 1.8); camRel(keyL, cm, 40, 35); camRel(rimL, cm, 155, 25); }
        lampFill.intensity = f >= 1260 && f < 1690 ? 0.35 : 0.25; if (globalThis.__V3) { lampFill.color.set("#f4ecdf"); lampFill.groundColor.set("#5a4636"); } moonFill.intensity = f >= 1260 && f < 1690 ? 0.55 : 0;
        // tin lid + coins on the tray
        RU.tinLid.rotation.z = -1.9 * sm(700, 714, f) * (f < 1468 ? 1 : 0);
        let nCoins = 5; if (f >= 1490) nCoins = 6; if (f >= 1712) nCoins = 6 - Math.min(4, Math.floor((f - 1712) / 6));
        pend.setCoins(nCoins);
        // dropping penny (explanation)
        dropCoin.visible = f >= 1472 && f < 1490; if (dropCoin.visible) { const k = (f - 1472) / 18; dropCoin.position.set(0, 0.022 + 5 * 0.013 + 0.6 * (1 - k * k), 0); }
        // balance point marker rises, ghost (shorter) pendulum, +0.4 s labels
        const expl = f >= 1490 && f < 1696;
        const cm0 = 3.9 * 0.86, rise = 0.42 * sm(1496, 1532, f);
        pend.setMarker(cm0 - rise, expl);
        pend.setGhost(lerp(3.9, 3.25, sm(1540, 1566, f)), pendAngle(f) * 1.0, f >= 1540 && f < 1696);
        plusLabels.forEach((l, i) => { const f0 = 1640; l.visible = i === 0 && f >= f0 && f < 1696; if (l.visible) { const k = sm(f0, f0 + 8, f); { const rs = rigF(f), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), up = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(); const wp = cp.clone().addScaledVector(fw, 4.2).addScaledVector(up, 1.15 + 0.04 * k); l.position.copy(l.parent.worldToLocal(wp)); l.quaternion.copy(cm.quaternion); } l.scale.setScalar(1); l.material.opacity = k; } });
        qLabel.visible = f >= 1262 && f < 1350; if (qLabel.visible) { const k = sm(1266, 1276, f); { const rs = rigF(f), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), up = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), rt = fw.clone().cross(up).normalize(); qLabel.position.copy(qLabel.parent.worldToLocal(cp.clone().addScaledVector(fw, 2.6).addScaledVector(up, 0.55 + 0.03 * Math.sin(f * 0.15)).addScaledVector(rt, -0.42))); } qLabel.material.opacity = k; }
        { const ok = f >= 1744; RU.board.set(ok ? "0 s" : "+7 s", ok ? "#7dff8a" : "#ff6b5a", ok ? "ON TIME" : "FAST"); }
      }
      // -------- characters
      for (const p of cast) p.object.visible = false;
      watch.visible = coin.visible = false; kids.forEach((k) => (k.object.visible = false));
      const show = (p, x, y, z) => { p.object.visible = true; p.object.position.set(x, y, z); p.update(cm, sd); };
      if (inside) {
        // Tom
        let tp = null;
        if (f >= 44 && f < 242) { const u = sm(50, 232, f) * 0.96 + sm(222, 242, f) * 0.64, s = stairAt(u); tp = [s.x, s.y, s.z, s.h, true]; }   // v6: Tom is already coming up the stairs when the lid opens
        else if (f < 1260 || f >= 1600) { const w = tomWalk(f); if (w) tp = [w[0], 0, w[1], w[2], w[3], w[4]]; }
        if (tp && f >= 44 && !(f >= 1260 && f < 1692)) {
          show(tom, tp[0], tp[1] + IY, tp[2]);
          const L = (x, y, z) => IV(x, y, z);
          let act = "idle", emo = "neutral", st = 0, look_ = undefined, prev, talk = 0, head = tp[3] ?? undefined;
          if (tp[4]) { act = "walk"; st = 50 / 30; }
          else if (f < 309) { act = "hold"; emo = f < 284 ? "neutral" : "worried"; st = 268 / 30; }
          else if (f < 337) { act = "shock"; emo = "shocked"; st = 309 / 30; prev = { action: "hold", actionStart: 268 / 30 }; }
          else if (f < 387) { act = "facepalm"; emo = "worried"; st = 337 / 30; talk = talkAt(f); }
          else if (f < 440) { act = "hips"; emo = "determined"; st = 389 / 30; prev = { action: "facepalm", actionStart: 337 / 30 }; look_ = L(0, 4.4, -1.6); }   // "serious business"
          else if (f < 505) { act = "scratch"; emo = "curious"; st = 440 / 30; prev = { action: "hips", actionStart: 389 / 30 }; look_ = L(0, 4.4, -1.6); }
          else if (f < 586) { act = "hips"; emo = "proud"; st = 505 / 30; prev = { action: "scratch", actionStart: 440 / 30 }; look_ = L(0, 3.4, -1.6); }
          else if (f < 616) { act = "idle"; emo = "content"; st = 586 / 30; look_ = L(0, 1.3, 0.15); }
          else if (f < 656) { act = "tada"; emo = "happy"; st = 616 / 30; look_ = L(0, 1.3, 0.15); }   // "four metres ... 300 kilos"
          else if (f < 763) { act = f < 733 ? "idle" : "hold"; emo = f < 733 ? "neutral" : "happy"; st = f < 733 ? 700 / 30 : 733 / 30; head = lerp(-Math.PI / 2 - 0.15, 0.2, sm(726, 748, f)); }
          else if (f < 864) { act = "idle"; emo = "deadpan"; st = 763 / 30; look_ = L(-2.45, 1.75, 1.3); head = lerp(0.2, Math.atan2(1.3, -0.25), sm(763, 780, f)); }
          else if (f < 979) { act = f < 898 ? "talk" : f < 932 ? "beat" : "hold"; emo = "smug"; st = f < 898 ? 864 / 30 : f < 932 ? 898 / 30 : 932 / 30; prev = f < 898 ? undefined : f < 932 ? { action: "talk", actionStart: 864 / 30 } : { action: "beat", actionStart: 898 / 30 }; talk = f < 975 ? talkAt(f) : 0; look_ = L(-2.45, 1.75, 1.3); head = lerp(0.2, Math.atan2(1.3, -0.25), sm(763, 780, f)); }
          else if (f < 1696) { act = "think"; emo = "curious"; st = 1600 / 30; look_ = L(0, 2.2, 0.15); }
          else if (f < 1744) { act = "push"; emo = "determined"; st = 1700 / 30; look_ = L(0, 2.2, 0.15); }
          else if (f < 1762) { act = "hips"; emo = "proud"; st = 1744 / 30; prev = { action: "push", actionStart: 1700 / 30 }; look_ = L(0, 2.2, 0.15); }
          else { act = "cheer"; emo = "laugh"; st = 1766 / 30; }
          tom.pose(t, { action: act, emotion: emo, actionStart: st, prev, talk, lookAtWorld: look_, heading: head, speed: 1.3, dist: tp[5] ?? (f - 182) * 0.035 });
          if (f >= 262 && f < 340) holdIn(watch, tom, "handA", cm, 0.02);
          if (f >= 740 && f < 979) { holdIn(coin, tom, "handA", cm, 0.04); coin.material.emissiveIntensity = f >= 745 && f < 760 ? 1.5 * Math.sin((f - 745) / 15 * Math.PI) : 0; }
        }
        // apprentice
        if ((f >= 763 && f < 979) || f >= 1696) {
          const ax = f < 979 ? -2.45 : 0.05, az = f < 979 ? 1.3 : 1.9;
          show(appr, ax, IY, az);
          let act = "idle", emo = "neutral", st = 763 / 30, prev, look_;
          if (f < 805) { act = "shock"; emo = "surprised"; st = 765 / 30; }
          else if (f < 864) { act = f < 836 ? "point" : "beat"; emo = f < 836 ? "curious" : "smug"; st = f < 836 ? 808 / 30 : 836 / 30; prev = f < 836 ? { action: "shock", actionStart: 765 / 30 } : { action: "point", actionStart: 808 / 30 }; }
          else if (f < 979) { act = f < 905 ? "shrug" : f < 932 ? "idle" : "scratch"; emo = f < 905 ? "surprised" : f < 932 ? "neutral" : "worried"; st = f < 905 ? 866 / 30 : f < 932 ? 905 / 30 : 934 / 30; }
          else if (f < 1744) { act = "think"; emo = "curious"; st = 1600 / 30; look_ = IV(0, 2.2, 0.15); }
          else if (f < 1766) { act = "clap"; emo = "happy"; st = 1746 / 30; prev = { action: "think", actionStart: 1600 / 30 }; }
          else { act = "cheer"; emo = "laugh"; st = 1770 / 30; }
          appr.pose(t, { action: act, emotion: emo, actionStart: st, prev, talk: f >= 763 && f < 864 ? talkAt(f) : 0, lookAtWorld: look_ || (f < 979 ? IV(-3.75, 1.6, 1.55) : undefined), heading: f < 979 ? Math.atan2(-1.3, 0.25) : undefined });
        }
      } else {
        // New Year crowd on the bridge (snow): wait, cheer at the fireworks, check watches, shrug at the late clock
        if (f >= 1180 && f < 1262) {
          const spots = [[34.2, 33.2], [35.4, 34.6], [37.0, 33.6], [38.6, 35.2], [40.2, 34.0], [36.2, 36.4]];
          crowd.forEach((p, i) => {
            const [x, z] = spots[i]; show(p, x, 1.0, z);
            const ph = f < 1189 ? 0 : f < 1214 ? 1 : f < 1235 ? 2 : 3;
            const act = ["idle", "cheer", "hold", i % 2 ? "shrug" : "facepalm"][ph], emo = ["content", "laugh", "worried", i % 3 ? "deadpan" : "sad"][ph], st = [1180, 1190 + i * 2, 1214 + i * 2, 1235 + i][ph] / 30;
            p.pose(t, { action: act, emotion: emo, actionStart: st, heading: ph === 1 ? 0.0 + (i % 3 - 1) * 0.3 : ph === 2 ? Math.PI * 0.95 + (i % 2 ? 0.25 : -0.25) : Math.PI + (i % 3 - 1) * 0.35, lookAt: { x: 0, y: ph === 1 ? 0.9 : 0.3 } });
          });
        }
        // kids on the swings (playground)
        if (f >= 1366 && f < 1468) {
          const aL = 0.55 * Math.sin((t - 45.5) * 2 * Math.PI / 3.5), aS = 0.55 * Math.sin((t - 45.5) * 2 * Math.PI / 2.4);
          swLong.userData.setAngle(0, aL); swShort.userData.setAngle(0, aS);
          [[kids[0], swLong], [kids[1], swShort]].forEach(([k, sw]) => { k.object.visible = true; k.object.position.set(0, -(sw.userData.h - 0.45) + 0.03, 0); k.update(cm, sd); k.pose(t, { action: "swing", emotion: k === kids[0] ? "laugh" : "happy", actionStart: 45.5, swingPeriod: sw === swLong ? 3.5 : 2.4, heading: Math.PI / 2 + 0.7, lookAt: { x: 0.6, y: 0 } }); });
        }
        // morning / dawn commuters on the bridge pavement (tiny in the wides, but alive)
        if (f >= 1786) { crowd.slice(0, 4).forEach((p, i) => { const z = 40 + i * 9 + (f - 1786) * 0.04 * (i % 2 ? 1 : -1); show(p, 33.4 + (i % 2) * 0.8, 1.0, z); p.pose(t, { action: f >= 1830 && i < 2 ? "hold" : "walk", emotion: "happy", actionStart: f >= 1830 ? 1830 / 30 : 0, speed: 1.2, dist: f * 0.04, heading: i % 2 ? 0 : Math.PI }); }); }
      }
    },
  };
  // v6: engine frames -> voice time (pre-roll = negative f)
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (f, ...a) => v.call(API, f - PRE, ...a) : v;
  return out;
}
