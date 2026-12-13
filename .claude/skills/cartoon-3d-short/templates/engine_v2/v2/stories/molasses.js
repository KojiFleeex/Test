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
import { makeProps, strands, blobs } from "../charprops.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, wetGround, reflectFrame, sceneEnv, envToMetals, noReflect, NOREFL } from "../reflect.js";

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
/** seconds since the burst (of a WORLD frame). The hook does not use a special case any more: see WF (rewind world clock). */
const Tflood = (f) => (f < BURST ? -1 : (f - BURST) / 30);
// ---- REWIND (v12): the hook shows the world exactly as at story frame BURST + 30*FROZEN (frozen), then the tape rewinds.
// WF(story f) = world frame for f < REW.end. Phases: hitch (tiny forward lurch, "tape stop") -> reverse flood (T 3.2 -> 0,
// s5: accelerating, slowing into place) -> slow calm reverse 766 -> 744 while the tank reassembles (custom piece flights
// below, NOT world-time driven) -> fast eased reverse of the morning into real time (camera is away from the tank then).
const REW = { h0: 82, t0: 86, t1: 120, c1: 136, end: 162 };
const backOut = (x, c1 = 1.25) => { const c3 = c1 + 1, y = x - 1; return 1 + c3 * y * y * y + c1 * y * y; };
const Thook = (f) => { const hitch = 0.07 * Math.sin(Math.PI * cl((f - REW.h0) / 9)) ** 2, E = s5((f - REW.t0) / (REW.t1 - REW.t0)); return (FROZEN + hitch) * (1 - E); };
const WF = (f) => f < REW.t1 ? BURST + 30 * Thook(f) : f < REW.c1 ? BURST - 22 * s5((f - REW.t1) / (REW.c1 - REW.t1)) : f < REW.end ? lerp(BURST - 22, f, s5((f - REW.c1) / (REW.end - REW.c1))) : f;
// tank reassembly schedule (story frames): panels zip shut from the far side toward the camera (front last), roof caps it
const PANEL_N = 12, PANEL_ORD = [11, 0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5];   // rank -> panel index (2 + 7 = the far-flung ones)
const PANEL_T = PANEL_ORD.reduce((o, i, r) => { const far = i === 2 || i === 7, dur = far ? 18 : 13; o[i] = { s0: 96 + 2.2 * r, dur, land: 96 + 2.2 * r + dur }; return o; }, {});
const ROOF_T = { s0: 120, dur: 16, land: 136 }, PAINT_T = [138, 151];
const panelK = (i, f) => cl((f - PANEL_T[i].s0) / PANEL_T[i].dur);
const inRewind = (f) => f >= REW.t0 && f < REW.end;
// ---- SLOW MOTION (2026-12-13 cam pass): world time storyF(f). The WORLD (flood, rivets, spray, puppets, props) runs on SF(f);
// camera, DOF, labels and the voice stay on the real frame f. Rivets = bullets: ramp to 0.2x, a short FREEZE while the camera
// creeps, slow burst, ramp out. The lost frames are paid back by gentle speed-ups (sin^2 bumps) where nothing fast happens:
// before (thermometer/"At twelve thirty" reactions, <=1.3x) and after (crane up + god view of the spreading flood).
// SF(f) == f outside [SL.pre[0], SL.post[1]] (voice sync: "It cracks" 941 is identity again).
const SL = { pre: [700, 756], G1: 8, post: [828, 938],
  prof: [[756, 1], [759, 0.2], [768, 0.2], [771, 0], [786, 0], [789, 0.2], [794, 0.2], [806, 1]] };   // [real f, rate] knots, smooth between
const slowRate = (f) => { const P = SL.prof; if (f <= P[0][0] || f >= P[P.length - 1][0]) return 1;
  let i = 0; while (f >= P[i + 1][0]) i++; const [a, ra] = P[i], [b, rb] = P[i + 1]; return lerp(ra, rb, sm(a, b, f)); };
const bump = (f, [a, b]) => (f <= a || f >= b ? 0 : Math.sin(Math.PI * (f - a) / (b - a)) ** 2);
const SFT = (() => { const N0 = SL.pre[0] - 2, N1 = SL.post[1] + 2, sub = 16, integ = (A, B) => { const t = [N0]; let v = N0;
    for (let f = N0; f < N1; f++) { for (let j = 0; j < sub; j++) { const x = f + (j + 0.5) / sub; v += (slowRate(x) + A * bump(x, SL.pre) + B * bump(x, SL.post)) / sub; } t.push(v); } return t; };
  const A = SL.G1 / ((SL.pre[1] - SL.pre[0]) / 2); let B = 0, t = integ(A, 0); const def = N1 - t[t.length - 1];
  B = def / ((SL.post[1] - SL.post[0]) / 2); t = integ(A, B); const res = N1 - t[t.length - 1]; B += res / ((SL.post[1] - SL.post[0]) / 2); t = integ(A, B);
  return { N0, N1, t, A, B }; })();
/** world frame for real frame f (pure; linear between table entries) */
const SF = (f) => { if (f <= SFT.N0 || f >= SFT.N1) return f; const i = Math.floor(f - SFT.N0), k = f - SFT.N0 - i; return lerp(SFT.t[i], SFT.t[i + 1], k); };
const SLOWK = (f) => 1 - cl(slowRate(f));   // 0 = normal speed, 1 = frozen (motion blur / accents)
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
    const th = (0.8 * Math.sin(f / 53) + 0.2 * Math.sin(f / 19.7 + 1.3)) * Math.PI / 180;   // calmer (ref): 0.8 + 0.2 deg
    { const dx = s.look[0] - s.pos[0], dz = s.look[2] - s.pos[2], dh = Math.hypot(dx, dz) || 1, k = Math.min(dh, 20) / dh, cx = s.pos[0] + dx * k, cz = s.pos[2] + dz * k;
      const ox = s.pos[0] - cx, oz = s.pos[2] - cz, c = Math.cos(th), sn = Math.sin(th);
      s.pos = [cx + ox * c - oz * sn, s.pos[1] + 0.02 * Math.sin(f / 23 + 0.7), cz + ox * sn + oz * c]; }
    return s;
  };
}
const ARC = (i) => (i % 2 ? 1 : -1) * 0.1 * Math.PI / 180;
const PUSH = 0.06;
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// ----------------------------------------------------------------- small builders
function tankPanels(scene, N = 12) {
  // the tank = N curved steel panels, each hinged at its foot (pivot local +Z = outward) so it can peel open like a petal
  const canv = document.createElement("canvas"); canv.width = 256; canv.height = 512; const x = canv.getContext("2d"), R = P.rng(19);
  x.fillStyle = "#8f959b"; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(40,44,50,${0.25 + R() * 0.2})`; x.fillRect(0, i * 42.7, 256, 3); }      // riveted seams
  for (let i = 0; i < 9; i++) { const sx = R() * 256, w = 3 + R() * 7, L = 120 + R() * 300; const g = x.createLinearGradient(0, 512 - L, 0, 512);
    g.addColorStop(0, "rgba(70,30,8,0)"); g.addColorStop(0.3, "rgba(70,30,8,0.65)"); g.addColorStop(1, "rgba(50,20,5,0.9)"); x.fillStyle = g; x.fillRect(sx, 512 - L, w, L); }   // leak streaks
  const SK = B19.tankSkin({ N, wordU: 0.46 }), tex = SK.map;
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
  // burst pose of a panel tb seconds after the burst (pure)
  const burstPose = (p, tb) => { let tilt = 0, out = 0, up = 0, spin = 0;
    if (tb > 0) { const u = cl(tb / 0.75); tilt = 1.52 * u * u; if (tb > 0.75) tilt = 1.52 + 0.08 * Math.exp(-(tb - 0.75) * 5) * Math.sin((tb - 0.75) * 18);
      out = 6 * (1 - Math.exp(-tb * 1.6)) + p.sp * 4 * (1 - Math.exp(-tb));
      if (p.far) { const u2 = cl(tb / 1.4); out += 30 * u2; up = 14 * 4 * u2 * (1 - u2); spin = 3.5 * u2; tilt = 1.52 * Math.min(1, u2 * 1.3); } }
    return { tilt, out, up, spin }; };
  // REWIND reassembly (story frame fs): each panel leaves its frozen burst pose and flies home on an arc (hop + twirl that
  // unwinds), lands with a backOut overshoot (leans ~6 % past vertical, foot squeezes in) and rings out a tiny clang wobble
  const rwPose = (p, i, fs) => { const B = burstPose(p, FROZEN - p.d / 30), T0 = PANEL_T[i], k = panelK(i, fs), e = backOut(Math.pow(k, 1.35), 1.25);
    const sg = hash(i + 31) > 0.5 ? 1 : -1, d = fs - T0.land, ring = d > 0 ? 0.035 * Math.exp(-d / 3.5) * Math.sin(d * 1.3) : 0;
    return { tilt: B.tilt * (1 - e) - ring, out: B.out * (1 - e), up: (p.far ? 13 : 3.2) * 4 * k * (1 - k), spin: B.spin * (1 - e) + sg * 0.55 * Math.sin(Math.PI * k) * (1 - k * 0.3) }; };
  const rivetPanel = (a) => { const th = ((Math.PI / 2 - a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return Math.round(th / dth) % N; };
  return { panels, roof, rivets, paintPlane, greyPlane, update(f, T, fs = null) {
    // fs = story frame while the rewind reassembly runs (else null)
    // bulge + shiver before the burst
    const pre = T < 0 ? sm(738, BURST, f) : 0, shiver = pre * 0.06 * Math.sin(f * 2.3);
    panels.forEach((p, i) => {
      const { tilt, out, up, spin } = fs != null ? rwPose(p, i, fs) : burstPose(p, T - p.d / 30);
      p.piv.position.set(OX + (TR + out) * Math.sin(p.th) + shiver * Math.cos(p.th), up, OZ + (TR + out) * Math.cos(p.th) - shiver * Math.sin(p.th));
      p.piv.rotation.x = tilt + 0.02 * pre * Math.sin(f * 1.7 + p.th * 3); p.piv.rotation.z = spin;
      p.piv.scale.set(1, 1, 1 + 0.03 * pre);
    });
    if (fs != null) {   // roof: up out of the brown, a big frisbee arc with one full flip, drops onto the rim (overshoot sinks ~0.8, settles)
      const u = 1, k = cl((fs - ROOF_T.s0) / ROOF_T.dur), e = backOut(Math.pow(k, 1.25), 1.3), fl = s5(k), d = fs - ROOF_T.land, ring = d > 0 ? 0.12 * Math.exp(-d / 3) * Math.sin(d * 1.4) : 0;
      roof.position.set(lerp(OX - 14 * u, OX, e), lerp(TH + 1.3 - (TH - 1.0), TH + 1.3, e) + 7 * 4 * k * (1 - k) + ring, lerp(OZ + 10 * u, OZ, e));
      roof.rotation.set(-0.4 * (1 - e) - 2 * Math.PI * (1 - fl) * (k > 0 ? 1 : 0), 0, 0.6 * (1 - e));
    } else { const u = cl(T / 1.6); roof.position.set(OX - 14 * u, T > 0 ? TH + 1.3 + 10 * u * (1 - u) * 2 - (TH - 1.0) * u * u : TH + 1.3 + shiver * 3, OZ + 10 * u); roof.rotation.set(-0.4 * u, 0, 0.6 * u); }
    if (fs != null) {   // rivets: lie scattered round the foot, hop back into the seams right after their panel clicks in
      rivets.visible = true;
      for (let i = 0; i < nR; i++) { const a = hash(i) * Math.PI * 2, yy = 1 + hash(i + 50) * (TH - 2), L = PANEL_T[rivetPanel(a)].land + 1 + 7 * hash(i + 3), k = cl((fs - (L - 9)) / 9), e = backOut(k, 0.8);
        const a0 = a + (hash(i + 13) - 0.5) * 0.5, r0 = TR + 2.5 + 9 * hash(i + 7), r = lerp(r0, TR + 0.15, e), an = lerp(a0, a, e), sc = 1.5 * (1 - sm(L, L + 3, fs));   // pressed into the seam after landing
        m4.makeScale(sc, sc, sc).setPosition(OX + r * Math.cos(an), lerp(0.15, yy, e) + 4 * 4 * k * (1 - k), OZ + r * Math.sin(an)); rivets.setMatrixAt(i, m4); }
      rivets.instanceMatrix.needsUpdate = true; return; }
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

export async function build({ scene, look, camera, renderer, w, h, overlay }) {
  const LAY = overlay || scene;   // labels go to the overlay (after post: never blurred)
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
  const OD = buildOutdoor(scene, look, { bounds: [DX0, DX1, DZ0, DZ1], tableY: DT, table: [DX0 - 85, 380, DZ0 - 80, DZ1 + 155], avoid: [[345, 700, 250]] }); // table wide enough for the balance scene (BX 300)

  // ================================================================ tank (outside the clip group: own clip planes for the paint)
  const TK = tankPanels(scene);
  // the molasses sheet: a height-field over the land, glossy dark amber like poured resin
  const MW = 232, MD = 226, mgeo = new THREE.PlaneGeometry(MW, MD, 232, 226); mgeo.rotateX(-Math.PI / 2); mgeo.translate(0, 0, (DZ0 + 116) / 2);
  const mpa = mgeo.attributes.position, mbase = Float32Array.from(mpa.array);
  const molM = new THREE.MeshPhysicalMaterial({ color: "#423a14", emissive: "#322c0c", emissiveIntensity: 0.85, roughness: 0.26, metalness: 0.0, envMapIntensity: 0.45, specularIntensity: 0.45, specularColor: new THREE.Color("#ffc890") });
  const mol = new THREE.Mesh(mgeo, molM); mol.receiveShadow = false; mol.castShadow = false; mol.frustumCulled = false; scene.add(mol);
  let lastMolKey = "";
  const molUpdate = (f, T, fs = null) => {
    // fs (story frame) during the rewind: the sheet drains back toward the tank (outside heights fade as T -> 0) while the
    // pool inside the tank ring pulls up into a flat-topped column at LV (TH-1.2), hidden once the walls + roof are back
    const rw = fs != null && fs < ROOF_T.land + 2;
    mol.visible = (T > 0 || rw) && !(f >= 1734 && f < 1832); if (!mol.visible) return;
    const t = f / 30, key = T.toFixed(4) + "|" + (f % 1000) + "|" + (rw ? fs : ""); if (key === lastMolKey) return; lastMolKey = key;
    if (rw) { const Tc = Math.max(0, T), fade = sm(0.0, 0.9, Tc), fill = sm(1.0, 0.1, Tc), LV = TH - 1.2, rI = TR - 1.5;
      for (let i = 0; i < mpa.count; i++) { const x = mbase[i * 3], z = mbase[i * 3 + 2], r = Math.hypot(x - OX, z - OZ);
        let h = Tc > 0 ? floodH(x, z, Tc, t) : 0;
        if (r >= TR - 0.2) h *= fade;
        else { const hin = lerp(h, LV, fill); h = r < rI ? hin : lerp(hin, h * fade, (r - rI) / (TR - 0.2 - rI)); }
        mpa.setY(i, h > 0.03 ? h : -0.4); }
      mpa.needsUpdate = true; mgeo.computeVertexNormals(); return; }
    for (let i = 0; i < mpa.count; i++) { const x = mbase[i * 3], z = mbase[i * 3 + 2], h = floodH(x, z, T, t); mpa.setY(i, h > 0.03 ? h : -0.4); }
    mpa.needsUpdate = true; mgeo.computeVertexNormals();
    const cool = sm(1381, 1440, f); molM.roughness = lerp(0.24, 0.42, cool); molM.color.set(cool > 0 ? "#" + new THREE.Color("#423a14").lerp(new THREE.Color("#38300f"), cool).getHexString() : "#423a14");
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

  // burst accent (2D-ish, ref style instead of camera shake): a hot star + ring on the seam, timed in WORLD frames, so the
  // slow motion stretches it into a held impact frame
  const flash = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,250,230,1)"); g.addColorStop(0.18, "rgba(255,220,150,0.9)"); g.addColorStop(0.45, "rgba(255,170,80,0.25)"); g.addColorStop(1, "rgba(255,150,60,0)");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.fillStyle = "rgba(255,248,225,0.95)";
    for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(-5, 0); x.lineTo(0, -(i % 2 ? 70 : 124)); x.lineTo(5, 0); x.fill(); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.strokeStyle = "rgba(255,240,210,0.9)"; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); sp.visible = false; sp.renderOrder = 5; scene.add(sp); return sp; })();
  // REWIND accent (overlay scene, drawn after post: never blurred): faint cool VHS scanlines + a small "<<" glyph top-left
  const RWX = (() => { const mk = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const lines = mk(8, 64, (x) => { x.fillStyle = "rgba(150,175,255,0.35)"; x.fillRect(0, 0, 8, 64); for (let y = 0; y < 64; y += 4) { x.fillStyle = "rgba(0,0,20,0.75)"; x.fillRect(0, y, 8, 1.6); } });
    lines.wrapS = lines.wrapT = THREE.RepeatWrapping; lines.repeat.set(1, 60);
    const icon = mk(256, 128, (x) => { x.shadowColor = "rgba(0,0,0,0.6)"; x.shadowBlur = 8; x.fillStyle = "rgba(255,255,255,0.95)";
      for (const ox of [20, 112]) { x.beginPath(); x.moveTo(ox + 92, 18); x.lineTo(ox + 92, 110); x.lineTo(ox, 64); x.closePath(); x.fill(); } });
    const mat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, opacity: 0 });
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(lines)), ico = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), mat(icon));
    scan.renderOrder = 20; ico.renderOrder = 21; scan.visible = ico.visible = false; LAY.add(scan, ico); scan.frustumCulled = ico.frustumCulled = false;
    const fw = V(), up = V(), rt = V();
    return (fR, cm) => { const k = sm(REW.h0, REW.h0 + 5, fR) * (1 - sm(REW.c1 - 2, REW.c1 + 6, fR)); scan.visible = ico.visible = k > 0.005; if (!scan.visible) return;
      const d = 40, hh = d * Math.tan(cm.fov * Math.PI / 360), hw = hh * cm.aspect; cm.getWorldDirection(fw); up.set(0, 1, 0).applyQuaternion(cm.quaternion); rt.crossVectors(fw, up);
      scan.position.copy(cm.position).addScaledVector(fw, d); scan.quaternion.copy(cm.quaternion); scan.scale.set(2 * hw, 2 * hh, 1); scan.material.opacity = 0.07 * k;
      lines.offset.y = (fR * 0.013) % 1;
      const s = hw * 0.26; ico.scale.set(s, s / 2, 1); ico.quaternion.copy(cm.quaternion); ico.position.copy(scan.position).addScaledVector(rt, -hw + s * 0.7).addScaledVector(up, hh - s * 0.55 - hh * 0.06);
      ico.material.opacity = 0.8 * k * (0.82 + 0.18 * Math.sin(fR * 0.9)); }; })();
  // ================================================================ workshop-scale props (1:105 real objects on the table)
  const brush = giantBrush(); scene.add(brush); brush.visible = false;
  const thermo = (() => { const g = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 92, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: "#e8f2ff", roughness: 0.05, transparent: true, opacity: 0.12, envMapIntensity: 0.2, depthWrite: false })); glass.position.y = 46; g.add(glass);
    const back = new THREE.Mesh(P.rbox(7, 96, 1.2, 0.4), P.M("#f4efe2", 0.6)); back.position.set(0, 48, -3.2); g.add(back);
    for (let k = 0; k < 18; k++) { const t = new THREE.Mesh(P.rbox(k % 3 ? 2.2 : 3.6, 0.35, 0.2, 0.05), P.M("#2a2a2a", 0.5)); t.position.set(-1.6, 8 + k * 4.6, -2.5); g.add(t); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16), P.M("#c8201a", 0.25, 0.1)); bulb.position.y = 0; g.add(bulb);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1, 16), new THREE.MeshStandardMaterial({ color: "#d8261c", emissive: "#a01008", emissiveIntensity: 0.6, roughness: 0.3 })); col.position.y = 0; g.add(col);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), P.M("#cfd3d6", 0.3, 1)); cap.position.y = 92; g.add(cap);
    P.shadowAll(g); glass.castShadow = false; g.position.set(-62, 0, 44); g.rotation.y = 0.5; scene.add(g); return { g, col }; })();
  const lblCold = label("2°F", { h: 7, color: "#bfe0ff" }), lblWarm = label("41°F", { h: 7, color: "#ffb070" }); LAY.add(lblCold, lblWarm); lblCold.visible = lblWarm.visible = false;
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
    const jar = (fill) => { const j = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 32, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: "#eef6ff", roughness: 0.04, transparent: true, opacity: 0.1, envMapIntensity: 0.25, depthWrite: false, side: THREE.FrontSide }));
      gl.position.y = 16; j.add(gl); gl.visible = false; const fl = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 25, 40), fill); fl.position.y = 12.7; j.add(fl);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 12.4, 2.4, 40), P.M("#c9a24a", 0.35, 0.9)); lid.position.y = 33; j.add(lid); return { j, fl, gl }; };
    const wj = jar(new THREE.MeshPhysicalMaterial({ color: "#6fb0e8", roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 })), mj = jar(new THREE.MeshBasicMaterial({ color: "#3e2610" }));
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
  const L = (t, c = "#ffe08a", h = 0.5) => { const l = label(t, { h, color: c }); l.visible = false; LAY.add(l); return l; };
  const LB = { time: L("12:30 PM"), ft: L("25 FT HIGH"), mph: L("35 MPH"), q: L("?", "#ffffff", 0.8), tests: L("TESTS: SKIPPED", "#ff8a7a"), water: L("WATER  1.0", "#9fd0ff"), mol: L("MOLASSES  1.4", "#ffb070"),
    tons: L("10,000+ TONS", "#ffe08a"), cold: L("COLD = THICK", "#bfe0ff"), day: [1, 2, 3, 4].map((d) => L("DAY " + d, "#ffe08a")), anar: L("ANARCHISTS?", "#ff8a7a"), tank: L("THE TANK", "#7dff8a"),
    gal: L("2,300,000 GALLONS", "#ffe08a") };
  const placeL = (l, f, cm, d, up, rt = 0, op = 1) => { const rs = rigD(f), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), u = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), r = fw.clone().cross(u).normalize();
    l.visible = op > 0.01; l.position.copy(cp).addScaledVector(fw, d).addScaledVector(u, up).addScaledVector(r, rt); l.material.opacity = op; };
  const win = (f, a, b, fade = 6) => sm(a, a + fade, f) * (1 - sm(b - fade, b, f));

  // ================================================================ cast (StickPuppet game pieces)   [CHARS v9 BUILD - replaces the old cast block]
  const kid = new Puppet({ outfit: { color: "#f2b632" }, hat: { kind: "cap" }, height: 1.2, seed: 63 });
  const treas = new Puppet({ outfit: { color: "#3f6a3a" }, hat: { kind: "top" }, height: 1.75, seed: 61 });
  const judge = new Puppet({ outfit: { color: "#1f2024" }, hat: { kind: "top" }, height: 1.8, seed: 72 });
  const crowdCols = ["#c0392b", "#2f6aa8", "#e8672a", "#6a4a7a", "#3f6a3a", "#2f4f5f", "#9a6a3a", "#8a3a3a"];
  const crowd = crowdCols.map((c, i) => new Puppet({ outfit: { color: c }, ...(i % 3 === 0 ? { hat: { kind: "cap" } } : i % 3 === 1 ? { hat: { kind: "beanie" } } : {}), height: 1.62 + 0.06 * (i % 4), seed: 80 + i }));
  const sailors = [0, 1, 2].map((i) => new Puppet({ outfit: { color: "#e9eef4" }, hat: { kind: "cap" }, height: 1.75, seed: 90 + i }));
  // extras: one piece per job (each beat uses its own; a piece is only ever in one place per frame)
  const mk = (c, hat, h, seed) => new Puppet({ outfit: { color: c }, ...(hat ? { hat: { kind: hat } } : {}), height: h, seed });
  const X = { kid2: mk("#2f8a6a", "beanie", 1.12, 201), kid3: mk("#e05a8a", null, 1.08, 202), eater: mk("#8a6a3a", "cap", 1.7, 203), reader: mk("#2a2a40", "top", 1.75, 204),
    carter: mk("#7a4a5a", "cap", 1.68, 205), rider: mk("#c05a2a", null, 3.6, 206), painter: mk("#f2f2f2", "cap", 1.72, 207), engineer: mk("#e8b030", "hardhat", 1.75, 208),
    fire1: mk("#c0392b", "cap", 1.75, 209), fire2: mk("#c0392b", "cap", 1.72, 210), clinger: mk("#4a6a8a", "beanie", 1.65, 211), faller: mk("#6a8a3a", "cap", 1.7, 213),
    stuck1: mk("#8a3a3a", null, 1.68, 214), stuck2: mk("#2f6aa8", "beanie", 1.62, 215), victim: mk("#e8672a", null, 1.6, 216), hoser: mk("#c0392b", "cap", 1.75, 217),
    carry1: mk("#5a6a4a", "cap", 1.7, 218), carry2: mk("#7a7a5a", null, 1.7, 219), court1: mk("#2f4f5f", "top", 1.7, 220), court2: mk("#9a6a3a", "beanie", 1.65, 221),
    presenter: mk("#f2b632", "cap", 11, 222), sniff1: mk("#6a4a7a", "beanie", 1.66, 223), sniff2: mk("#2f6aa8", "cap", 1.7, 224) };
  const cast = [kid, treas, judge, ...crowd, ...sailors, ...Object.values(X)]; globalThis.__CH = { X, kid, crowd };   // (debug probe handle)
  for (const p of cast) { scene.add(p.object); p.object.visible = false; p.object.rotation.order = "YXZ"; }
  // hand props, strands, puffs (charprops.js)
  const CP = makeProps(scene), G = (n, ...a) => CP.get(n, ...a);
  const PR = { sand: [0, 1, 2, 3, 4, 5].map(() => G("sandwich")), paper: G("paper"), carts: [G("cart"), G("cart")], benches: [G("bench"), G("bench"), G("bench")], stick: G("stick"),
    cups: [G("cup"), G("cup")], brush: G("brush"), scaffold: G("scaffold"), report: G("report"), ball: G("ball"), plank: G("plank"), bucket: G("bucket"), hose: G("hose"),
    shovels: [G("shovel"), G("shovel"), G("shovel")], gavel: G("gavel"), podium: G("podium"), easel: G("easel"), shoe: G("shoe") };
  const scarfP = new Map(); const scarfOf = (p) => { if (!scarfP.has(p)) scarfP.set(p, G("scarf", p.inner.userData.accent)); return scarfP.get(p); };
  const allProps = [...Object.values(PR).flat()];
  const STR = strands(scene, molM, 20);
  const hoseLine = strands(scene, P.M("#2a2a2a", 0.6), 2);
  const PUFF = blobs(scene, new THREE.MeshStandardMaterial({ color: "#f4f8ff", transparent: true, opacity: 0.5, roughness: 1, depthWrite: false }), 220, [8, 6]);
  const SPR = blobs(scene, new THREE.MeshStandardMaterial({ color: "#d6ecff", transparent: true, opacity: 0.75, roughness: 0.1, depthWrite: false }), 260, [6, 4]);
  const GLOB = blobs(scene, molM, 140, [8, 6]);
  // table-scale presenter props: a small water jar + a small molasses jar he can (not) lift, and the spill
  const miniW = new THREE.Group(), miniM = new THREE.Group();
  miniW.add(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4, 24), new THREE.MeshPhysicalMaterial({ color: "#7fc0f0", roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 }))); miniW.children[0].position.y = 2;
  miniM.add(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.2, 24), new THREE.MeshBasicMaterial({ color: "#3e2610" }))); miniM.children[0].position.y = 2.1;
  for (const [g, y] of [[miniW, 4.1], [miniM, 4.3]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.5, 24), P.M("#c9a24a", 0.35, 0.9)); l.position.y = y; g.add(l); P.shadowAll(g); g.visible = false; scene.add(g); }
  const spill = new THREE.Mesh(new THREE.CircleGeometry(1, 48), molM); spill.rotation.x = -Math.PI / 2; spill.visible = false; scene.add(spill);
  // the lamp post the kid licks in summer (same model as the street lamps)
  { const l = lampStandard({ h: 4.4, n: 1, color: "#2a3a30" }); l.position.set(17.2, 0, 21.6); world.add(l); }
  const LAMP_A = [10, 21.5], LAMP_B = [-45, 38.5], SCAF_A = -1.35;   // lamps the clingers hold; scaffold angle on the tank
  const _cp = V(), _tc = V(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion();
  const holdIn = (o, p, cm, hand = "handA", lift = 0, face = true) => { o.visible = true; p.anchor(hand, o.position); cm.getWorldPosition(_cp); _tc.copy(_cp).sub(o.position).normalize(); o.position.addScaledVector(_tc, 0.05); o.position.y += lift; if (face) o.lookAt(_cp); };
  /** point a prop's local -Y from the hand toward a world target */
  const aimProp = (o, p, hand, tx, ty, tz) => { o.visible = true; p.anchor(hand, o.position); _a.set(tx, ty, tz).sub(o.position).normalize(); o.quaternion.setFromUnitVectors(V(0, -1, 0), _a); };
  // timeline: [[frame, action, emotion, extra], ...] -> pose options with prev blend
  const seq = (f, list) => { let i = 0; while (i + 1 < list.length && f >= list[i + 1][0]) i++; const c = list[i], p = i > 0 ? list[i - 1] : null;
    return { action: c[1], emotion: c[2], actionStart: c[0] / 30, prev: p ? { action: p[1], actionStart: p[0] / 30 } : undefined, ...(c[3] || {}) }; };
  // ACTING (polish pass): faces/beats are keyed on STORY frames (words.json) and converted to WORLD seconds, because pose(t)
  // gets world time t = SF(fR)/30 (slow motion 700-938 stretches it). W(sf) = world seconds of story frame sf.
  const W = (sf) => SF(sf) / 30, FX = (l) => l.map(([sf, e, o]) => [W(sf), e, o || {}]), BT = (...fs) => fs.map(W);
  const winR = (fR, a, b) => fR >= a && fR < b;

  // crowd blocking: street spots; after the burst each piece runs away from the tank until the front catches it, is lifted onto
  // the surface and surfs a few metres before it sinks to the waist (same catch maths as before; positions continue from there)
  const SPOTS = [[-28, 23.5], [-6, 37.5], [14, 23.0], [30, 37.0], [-44, 37.5], [6, 44], [-22, 46], [40, 23.5]];
  const flee = (x0, z0, T, v, stopAt = 99) => { const dx = x0 - OX, dz = z0 - OZ, d0 = Math.hypot(dx, dz), ux = dx / d0, uz = dz / d0, a = Math.atan2(dz, dx);
    if (T <= 0.25) return { x: x0, z: z0, caught: false, run: false, ux, uz, h: Math.atan2(ux, uz), sT: 0 };
    const ds = (s) => v * (Math.min(s, stopAt) - 0.25);
    let tc = null; for (let s = 0.25; s <= T; s += 0.05) { if (Rf(s, a) >= d0 + ds(s)) { tc = s; break; } }
    if (tc == null) { const dd = ds(T); return { x: x0 + ux * dd, z: z0 + uz * dd, caught: false, run: T < stopAt, ux, uz, h: Math.atan2(ux, uz), sT: 0 }; }
    const sT = T - tc, dd = ds(tc) + 14 * (1 - Math.exp(-sT / 1.3));
    return { x: x0 + ux * dd, z: z0 + uz * dd, caught: true, run: false, ux, uz, h: Math.atan2(ux, uz), sT }; };
  const runPos = (i, T) => flee(SPOTS[i][0], SPOTS[i][1], T, 3.2 + 0.8 * hash(i));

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
  // v12 HOOK + REWIND camera: one C1 spline (Catmull-Rom tangents, zero velocity at both ends) - swoop to the frozen lip,
  // creep through the tape stop, pull back + rise as the wall recedes, hop the El and settle on a 3/4 view of the tank
  // while it reassembles (tank ~45 % of the frame height), then the camTrack blend hands over to ST.
  const HRK = [   // [f, pos, look, fov, roll]
    [40, [62, 22, 22], [0, 3, 46], 46, 0],
    [58, [63.0, 16.8, 29.5], [-2.8, 3.3, 50], 46.8, -1.5],
    [74, [64.8, 9.6, 39.5], [-6.5, 3.6, 55.5], 48.5, -4.5],
    [86, [65.7, 4.6, 45.0], [-9, 4, 59], 50, -7.5],
    [92, [65.0, 6.6, 46.2], [-10, 3.8, 61], 49, -7],
    [101, [60.5, 15.5, 43.5], [-10, 2.5, 63], 46.5, -4],
    [111, [56, 22.5, 37], [-10, 3.5, 65], 44, -1.5],
    [123, [52, 23.5, 22], [OX, 6.5, OZ], 44, 0],
    [136, [49, 22, 14.5], [OX, 7.5, OZ], 43, 0],
    [150, [47.5, 21, 13.5], [OX, 7.5, OZ], 43, 0],
  ];
  const HR = (f) => { const K = HRK, n = K.length; if (f <= K[0][0]) f = K[0][0]; if (f >= K[n - 1][0]) f = K[n - 1][0];
    let i = 0; while (i < n - 2 && f > K[i + 1][0]) i++;
    const t0 = K[i][0], t1 = K[i + 1][0], dt = t1 - t0, u = (f - t0) / dt, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const val = (idx, c) => { const A = K[i][idx], B = K[i + 1][idx], a = typeof A === "number" ? A : A[c], b = typeof B === "number" ? B : B[c];
      const ta = (j) => { if (j === 0 || j === n - 1) return 0; const P = K[j - 1][idx], Q = K[j + 1][idx]; return ((typeof Q === "number" ? Q : Q[c]) - (typeof P === "number" ? P : P[c])) / (K[j + 1][0] - K[j - 1][0]); };
      return h00 * a + h10 * dt * ta(i) + h01 * b + h11 * dt * ta(i + 1); };
    return S([0, 1, 2].map((c) => val(1, c)), [0, 1, 2].map((c) => val(2, c)), val(3, 0), val(4, 0)); };
  // "fifty feet tall": crane from worm's-eye at the tank foot to above the roof, orbiting with the kid in front as the scale
  const TC = orbit({ f0: 240, f1: 335, c: [OX, 0, OZ], R: [36, 46], a: [-50, -10], y: [0.8, 32], l: [[OX, 8, OZ], [OX, 11, OZ]], fov: [56, 44] });
  // ---- EXPLANATORY CLOSE-UPS (CU): tight lens, shallow DOF (CUF focus windows below), slow creep; wides stay between them
  // CU1 "two million gallons of molasses ... It leaks": macro grazing the riveted seam at the tank foot, rack to the tiny kid
  const TS = dolly({ f0: 330, f1: 404, p: [[-3.3, 0.5, 56.1], [-2.7, 0.6, 56.5]], l: [[-1.27, 2.3, 59.44], [1.2, 1.0, 60.4]], fov: [36, 32], e: (x) => s5(cl((x - 0.3) / 0.45)) });
  // kid scrapes the drips: swoop down, slow close orbit
  const KD = orbit({ f0: 370, f1: 450, c: [1.2, 0, 60.6], R: [5.4, 3.9], a: [-85, 5], y: [1.4, 1.0], l: [[0.9, 0.95, 60.9], [0.9, 0.95, 60.9]], fov: [52, 50] });   // wide-and-close (was R 6.5-5, fov 44-40)
  // brush paints the tank: high orbit
  const BR = orbit({ f0: 447, f1: 525, c: [OX, 0, OZ], R: [60, 55], a: [-35, -5], y: [32, 24], l: [[OX, 9, OZ], [OX, 8, OZ]], fov: [42, 42] });
  // CU2 "It paints the tank brown": close on the bristles wiping down the wall, camera rides the paint line down
  const paintAt = (f) => Math.max(lerp(TH + 2.5, -0.5, sm(470, 518, f)), 0.5) + 1.5;
  const BRC = (f) => { const u = cl((f - 478) / 50), ac = lerp(-0.3, -0.18, u), r = TR + lerp(32, 25, u), y = Math.max(paintAt(Math.min(f, 514)), 5), al = 0.15;   // polish: wider + higher (sky, grey/brown line, the brush) - was a dark brown wall
    return S([OX + r * Math.cos(ac), y + lerp(9, 6, u), OZ + r * Math.sin(ac)], [OX + TR * Math.cos(al), y + 1.5, OZ + TR * Math.sin(al)], lerp(44, 40, u), lerp(-2, 2, u)); };
  // the treasurer: low-angle push-in from medium to a close-up
  const TQ = orbit({ f0: 516, f1: 645, c: [8.6, 0, 52.1], R: [6.6, 2.6], a: [-15, -85], y: [0.9, 1.5], l: [[8.6, 1.3, 52.1], [8.6, 1.55, 52.1]], fov: [52, 48], roll: [0, 2] });   // wide-and-close
  // CU3 "skips the basic tests": ground-level close on the tossed clipboard, tilt + rack up to the smug treasurer
  const CB = dolly({ f0: 604, f1: 652, p: [[11.1, 0.3, 55.3], [10.75, 0.42, 54.85]], l: [[9.75, 0.0, 53.5], [8.95, 1.22, 52.5]], fov: [32, 33], e: ease.inOutSine });   // polish: ends with the face mid-frame (was cut at the top)
  // deep freeze: crane up the giant thermometer with the rising red column
  const FRZ = dolly({ f0: 640, f1: 740, p: [[-36, 14, 82], [-38, 56, 84]], l: [[-62, 14, 44], [-62, 62, 44]], fov: [44, 44] });
  // CU4 "the air jumps to forty-one degrees": macro on the column top, the camera rides the red mercury up
  const TF = [Math.sin(0.5), Math.cos(0.5)], TSd = [Math.cos(0.5), -Math.sin(0.5)];
  const FZC = (f) => { const u = cl((f - 676) / 64), y = lerp(14, 64, sm(690, 716, SF(f))), d = lerp(25.7, 19.9, u), s = lerp(5.3, 2.9, u);   // follows the WORLD column (SF)
    return S([-62 + TF[0] * d + TSd[0] * s, y + 2.4, 44 + TF[1] * d + TSd[1] * s], [-62, y + 0.4, 44], lerp(44, 40, u), 0); };
  // CU5 "At twelve thirty, the tank bursts": extreme close on the bulging seam as the rivets pop out at the lens
  const RV = dolly({ f0: 728, f1: 808, p: [[9.6, 1.3, 66.8], [8.1, 1.0, 66.0]], l: [[2.2, 5.0, 63.3], [2.1, 5.6, 63.3]], fov: [48, 44], roll: [0, -5], e: (x) => 1 - (1 - x) * (1 - x) });   // keeps creeping through the slow-mo freeze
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
  const KQ = dolly({ f0: 1052, f1: 1130, p: [[29.4, 10.4, 25.1], [27.3, 10.1, 27.4]], l: [[24.5, 9.6, 30.3], [24.5, 9.75, 30.3]], fov: [48, 36] });   // polish: tighter - the kid asks US   // wide-and-close (was fov 44-38)
  // the balance on the table: orbit
  const BA = orbit({ f0: 1122, f1: 1305, c: [BX, 0, BZ], R: [210, 175], a: [40, 125], y: [DT + 60, DT + 50], l: [[BX, DT + 40, BZ], [BX, DT + 38, BZ]], fov: [40, 40] });
  // CU6 "half again as heavy as water": low close along the beam from the molasses side, the near jar sinks; rack to the water jar
  const BAC = dolly({ f0: 1166, f1: 1232, p: [[440, 44, 112], [428, 36, 104]], l: [[302, 20, 58], [302, 22, 58]], fov: [36, 34] });
  // CU7 "thickens ... like honey straight from the fridge": macro on the dipper, crane down the slow thick strand
  const DP = dolly({ f0: 1306, f1: 1384, p: [[372, 58, 112], [361, 45, 93]], l: [[340.6, 50, 61], [340.6, 41, 61]], fov: [34, 30] });
  // "cools, slows ... like glue": the track itself decelerates to a crawl
  const GL = dolly({ f0: 1392, f1: 1470, p: [[-70, 3.4, 46], [-38, 2.8, 45]], l: [[-50, 1.2, 32], [-24, 1.2, 41.7]], fov: [46, 44], e: ease.outCubic });
  // CU8 "grabs everything like glue": knee-high close on a stuck piece's legs sunk in the glossy brown
  const FT = dolly({ f0: 1426, f1: 1474, p: [[-27.6, 1.25, 43.6], [-26.7, 1.05, 43.15]], l: [[-23.85, 1.05, 42.15], [-23.85, 1.1, 42.15]], fov: [36, 32] });
  // sailors: track ahead of them as they wade toward us, push in on "every step is a fight"
  const sailC = (f) => { const u = cl((f - 1471) / 80); return [lerp(65.2, 57.8, u), lerp(110, 82, u)]; };
  const SA = (f) => { const [x, z] = sailC(f), k = sm(1518, 1545, f), an = lerp(-150, -95, cl((f - 1462) / 100)) * D2R, r = lerp(10, 5.2, k); return S([x + r * Math.cos(an), lerp(2.4, 1.7, k), z + r * Math.sin(an)], [x, 1.2, z], lerp(46, 40, k), lerp(0, -4, k)); };
  // four days, harbour brown: descending high orbit
  const HB = orbit({ f0: 1550, f1: 1650, c: [40, 0, 108], R: [70, 50], a: [-120, -50], y: [58, 44], l: [[40, 0, 112], [42, 0, 116]], fov: [44, 44] });
  // court: arc with Dutch on "anarchists", whip-pan + snap zoom to the judge on "the court blames the tank"
  const CT = orbit({ f0: 1640, f1: 1700, c: [-40, 0, -89], R: [9, 7], a: [72, 48], y: [2.6, 2.0], l: [[-41.5, 1.5, -88.5], [-42, 1.5, -88.5]], fov: [44, 40], roll: [0, -8] });
  // CU9 "the court blames the tank": whip to the judge, then a slow push down to the gavel hand on the bench
  const JU = dolly({ f0: 1690, f1: 1736, p: [[-35.5, 1.9, -84], [-36.5, 1.35, -86.0]], l: [[-37.6, 1.7, -90], [-37.7, 1.15, -90]], fov: [32, 26], roll: [6, 2] });
  // CU10 "smelled sweet on hot days": close on the sniffing face through the drifting scent curls
  const NS = dolly({ f0: 1748, f1: 1806, p: [[18.6, 1.8, 19.1], [18.95, 1.68, 19.5]], l: [[20.6, 1.42, 21.0], [20.6, 1.48, 21.0]], fov: [34, 30] });
  // locals: low orbit + crane around the sniffing group (wide before the outro)
  const LO = orbit({ f0: 1736, f1: 1835, c: [20.3, 0, 20.8], R: [7, 5.5], a: [25, 70], y: [1.4, 2.6], l: [[19.6, 1.5, 20.6], [19.6, 1.6, 20.6]], fov: [44, 42] });

  // ---- ULTRA-WIDE "0.5" shots (ref): vFOV ~100, lens 0.15-0.35 figure heights above the ground, a piece ~1 figure height
  // from the lens fills 35-50 % of the frame height, the subject towers far behind; slow creep / truck with the piece.
  // UWIN = their windows (near plane cap so the lens-close piece never clips).
  const UWIN = [[226, 352], [796, 880], [1404, 1448], [1504, 1560]];
  const nearAt = (f) => (UWIN.some(([a, b]) => f >= a && f < b) ? 0.05 : 25);
  const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // UW1 "beside a giant steel tank ... fifty feet tall": worm's-eye beside the kid, the wall towers over him, tilt up on "tall"
  const KID0 = [1.6, 60.3], KU = [0.768, -0.642], KP = [0.642, 0.768];   // kid spot, unit tank->kid, its perpendicular
  const TCU = (f) => { const u = cl((f - 236) / 112), an = lerp(-0.5, -0.85, u), d = lerp(1.5, 1.2, u), c = Math.cos(an), s = Math.sin(an);
    const dx = KU[0] * c + KP[0] * s, dz = KU[1] * c + KP[1] * s, up = sm(262, 300, f);
    return S([KID0[0] + dx * d, lerp(0.26, 0.34, u), KID0[1] + dz * d], [KID0[0] - dx * 9, lerp(3.2, 9.5, up), KID0[1] - dz * 9], 100, lerp(-2, 3, u)); };
  // UW2 "A wall of molasses": the lens runs backwards 1.5-2 m ahead of a fleeing piece; the wave (WORLD time) chases behind it
  const runner = (f) => runPos(3, Math.max(0.26, Tflood(SF(f))));
  const CHU = (f) => { const rp = runner(f), u = cl((f - 800) / 70), d = lerp(2.0, 1.55, u), sd = lerp(0.7, 0.45, u);
    return S([rp.x + rp.ux * d - rp.uz * sd, 0.42, rp.z + rp.uz * d + rp.ux * sd], [rp.x - rp.ux * 12, lerp(2.4, 3.6, u), rp.z - rp.uz * 12], 100, lerp(-3, 2, u)); };
  // UW3 "the wave cools, slows": low over the glossy surface beside the stuck piece, the street behind
  const GLU = (f) => { const u = cl((f - 1404) / 44), hs = Math.max(0, floodH(-25.4, 42.5, Tflood(SF(f)), SF(f) / 30));
    return S([lerp(-25.75, -25.4, u), hs + 0.42, lerp(42.75, 42.45, u)], [6, 2.6, 36.5], 100, 0); };
  // sailors (WORLD time): sailor 0 leads; the victim stands at VIC0
  const sail0 = (f) => { const fw = SF(f), u = cl((fw - 1471) / 80), x = lerp(67, 58.6, u), z = lerp(110, 80.9, u); return [x, Math.max(0, floodH(x, z, Math.max(0, Tflood(fw)), fw / 30)) - 0.4, z]; };
  const VIC0 = [58.3, 79.4];
  // UW4 "every step is a fight": low in front of sailor 0 wading at the lens, the others + the wharf behind
  const SAU = (f) => { const [x, y, z] = sail0(f), u = cl((f - 1504) / 52), d = lerp(1.75, 1.35, u), an = 0.55, TD = [-0.277, -0.961];
    const cx = TD[0] * Math.cos(an) - TD[1] * Math.sin(an), cz = TD[0] * Math.sin(an) + TD[1] * Math.cos(an), px = x + cx * d, pz = z + cz * d;
    const hs = Math.max(0, floodH(px, pz, Math.max(0, Tflood(SF(f))), SF(f) / 30));
    return S([px, hs + 0.45, pz], [x - TD[0] * 9, hs + 1.5, z - TD[1] * 9], 100, 0); };
  // ---- RACK-FOCUS TWO-SHOTS: foreground head ~1 m from the lens at one side, background subject 5-20x further at the other;
  // the focus jumps (11 f, s5) onto the word that names the background subject, then a 10-15 % push.
  const twoShot = (F, Bk, { dist = 1.1, sep = 14, side = 1, dy = 0.05, bias = 0.62 } = {}) => {
    const vx = F[0] - Bk[0], vz = F[2] - Bk[2], vl = Math.hypot(vx, vz) || 1, bx = vx / vl, bz = vz / vl;
    const at = (th) => { const c = Math.cos(th * side), s = Math.sin(th * side); return [F[0] + (bx * c - bz * s) * dist, F[1] + dy, F[2] + (bx * s + bz * c) * dist]; };
    const ang = (C) => { const a = [F[0] - C[0], F[1] - C[1], F[2] - C[2]], b = [Bk[0] - C[0], Bk[1] - C[1], Bk[2] - C[2]];
      return Math.acos(cl((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)), -1, 1)) / D2R; };
    let lo = 0, hi = 1.5; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (ang(at(m)) < sep) lo = m; else hi = m; }
    const C = at(lo), la = hyp3(F, C), lb = hyp3(Bk, C), dir = [0, 1, 2].map((i) => (F[i] - C[i]) / la * (1 - bias) + (Bk[i] - C[i]) / lb * bias), dl = Math.hypot(...dir);
    return { pos: C, look: dir.map((v, i) => C[i] + v / dl * lb) }; };
  const pushTo = (sh, k, max = 0.3) => { const d = hyp3(sh.pos, sh.look); return { ...sh, pos: L3(sh.pos, sh.look, Math.min(k, max / d)) }; };   // the 'push' is mostly a zoom (fov) - a real dolly would run into the foreground head
  // R1 sailors: over the stuck man's shoulder, the sailors wade in from far behind; rack from them to him on "people"
  const sailHead = (f) => { const p = sail0(f); return [p[0], p[1] + 1.5, p[2]]; };
  const vicHead = (f) => { const fw = SF(f), h = Math.max(0, floodH(VIC0[0], VIC0[1], Math.max(0, Tflood(fw)), fw / 30)); return [VIC0[0], h - 1.05 + 1.45, VIC0[1]]; };
  const SAR = (f) => { const t2 = twoShot(vicHead(f), sailHead(f), { dist: 1.7, sep: 20, side: 1, dy: 0.25, bias: 0.58 }), k = sm(1497, 1516, f); return S(pushTo(t2, k).pos, t2.look, 52 * (1 - 0.12 * k), 0); };
  // R2 court: over the lawyer's shoulder -> rack to the judge on "court", push in
  const TRH = [-42, 1.5, -88.5], JDH = [-37.6, 1.55, -90];
  const CTR = (f) => { const k = sm(1697, 1732, f), t2 = twoShot(TRH, JDH, { dist: 3.2, sep: 21, side: -1, dy: 0.1, bias: lerp(0.64, 0.8, k) }); return S(pushTo(t2, k, 0.1).pos, t2.look, 50 * (1 - 0.05 * k), lerp(2, -2, cl((f - 1680) / 56))); };
  // R3 summer: the sniffing face in the foreground -> rack to the kid licking the lamp post on "hot"
  const SNH = [20.6, 1.42, 21.0], KLH = [17.5, 0.95, 21.72];
  const NSR = (f) => { const t2 = twoShot(SNH, KLH, { dist: 1.9, sep: 21, side: 1, dy: 0.04, bias: 0.62 }), k = sm(1784, 1814, f); return S(pushTo(t2, k).pos, t2.look, 50 * (1 - 0.12 * k), 0); };
  const cam = camTrack([
    [0, HR],                          // swoop to the frozen wave lip, creep through the tape stop, pull back + rise over the El
    [140, HR, "hold"],                // ... rewind: the wave drains back, the tank reassembles (framed 118-150)
    [170, ST, "inOutSine"],           // "mild January lunchtime ... North End": low dolly along the El
    [212, ST, "hold"],
    [240, TCU, "inOutSine"],          // UW1 "beside a giant steel tank ... fifty feet tall": worm's-eye beside the kid
    [326, TCU, "hold"],
    [348, TS, "inOutSine", 2],        // CU1 "two million gallons of molasses": macro on the seam ...
    [386, TS, "hold"],                // ... "It leaks, and a kid": rack to the kid
    [404, KD, "inOutSine"],           // "scrapes the drips off with a stick"
    [447, KD, "hold"],
    [470, BR, "inOutSine", 6],        // "The company's fix is simple" (wide)
    [476, BR, "hold"],
    [490, BRC, "inOutSine"],          // CU2 "It paints the tank brown": bristles
    [510, BRC, "hold"],
    [534, TQ, "outCubic"],            // the treasurer
    [600, TQ, "hold"],
    [614, CB, "inOutSine"],           // CU3 "skips the basic tests": the clipboard lands, rack to his face
    [646, CB, "hold"],
    [664, FRZ, "inOutSine", 25],      // "a deep freeze breaks" (wide crane)
    [684, FRZ, "hold"],
    [700, FZC, "inOutSine"],          // CU4 "jumps to forty-one degrees": ride the column up
    [728, FZC, "hold"],
    [748, RV, "inOutSine", 10],       // CU5 "At twelve thirty": rivets popping at the lens - SLOW MOTION + freeze 760-806
    [800, RV, "hold"],
    [814, CHU, "outCubic"],           // UW2 "A wall of molasses ... 25 feet high": run backwards ahead of a fleeing piece
    [862, CHU, "hold"],
    [902, GV, "inOutSine", 30],       // "thirty-five miles an hour" - rise to the god view
    [928, GV, "hold"],
    [942, EL, "inOutSine"],           // "It cracks the elevated railway" - dive onto the El
    [974, EL, "hold"],
    [983, FH, "outCubic"],            // "wrecks a firehouse" - whip-pan
    [1014, FH, "hold"],
    [1032, HO, "inOutSine", 8],       // "sweeps away horses"
    [1052, HO, "hold"],
    [1068, KQ, "inOutSine"],          // "Wait, how can syrup hit that hard?"
    [1122, KQ, "hold"],
    [1160, BA, "inOutSine", 70],      // out to the table: the balance (wide)
    [1168, BA, "hold"],
    [1190, BAC, "inOutSine"],         // CU6 "as heavy as water": the molasses jar sinks, rack to water
    [1226, BAC, "hold"],
    [1252, BA, "inOutSine"],          // "over ten thousand tons" (wide)
    [1298, BA, "hold"],
    [1326, DP, "inOutSine"],          // CU7 honey dipper macro
    [1376, DP, "hold"],
    [1394, S([BX - 80, DT + 150, 280], [40, 0, 60], 46), "inOutSine", 20],
    [1416, GLU, "inOutSine", 10],     // UW3 "the wave cools, slows": low over the glossy surface beside the stuck piece
    [1430, GLU, "hold"],
    [1446, FT, "inOutSine"],          // CU8 "grabs everything like glue": stuck legs
    [1464, FT, "hold"],
    [1480, SAR, "inOutSine", 8],      // R1 "Sailors wade in to rescue people": over the shoulder, rack to the victim
    [1506, SAR, "hold"],
    [1522, SAU, "inOutSine"],         // UW4 "every step is a fight": sailor wades at the lens
    [1550, SAU, "hold"],
    [1572, HB, "inOutSine", 10],      // four days; the harbour turns brown
    [1638, HB, "hold"],
    [1660, CT, "inOutSine", 20],      // court: "blames anarchists"
    [1670, CT, "hold"],
    [1682, CTR, "inOutSine"],         // R2 over the lawyer's shoulder, rack to the judge on "court", push in
    [1728, CTR, "hold"],
    [1744, S([14, 24, 34], [20, 1.5, 21], 44), "inOutSine", 30],
    [1760, NSR, "inOutSine"],         // R3 "smelled sweet on hot days": sniffing face, rack to the kid at the lamp
    [1806, NSR, "hold"],
    [1820, LO, "inOutSine"],          // pull back to the group before the outro
    [1830, LO, "hold"],
  ]);
  // CU focus windows [a, b, focus point(f)]: the DOF focuses on this point instead of the look point (rack focus),
  // range shrinks to a macro band. Blur only inside these windows (and EMPH), sharp elsewhere.
  const rack = (A, B, r0, r1) => (f) => L3(A, B, s5(cl((f - r0) / (r1 - r0))));
  const CUF = [   // [a, b, focus(f), range k = band / focus distance, min band]
    [340, 404, rack([-1.27, 2.0, 59.44], [1.6, 0.9, 60.3], 386, 397)],               // seam -> kid (11 f, lands on "kid")
    [486, 526, (f) => { const y = paintAt(Math.min(f, 516)); return [OX + (TR + 0.6) * Math.cos(0.15), y + 0.6, OZ + (TR + 0.6) * Math.sin(0.15)]; }],
    [606, 650, rack([9.8, 0.08, 53.6], [8.6, 1.5, 52.1], 625, 636)],               // clipboard -> treasurer
    [692, 736, (f) => [-62, lerp(14, 64, sm(690, 716, SF(f))) + 0.4, 44], 0.2],          // mercury top (world time)
    [740, 806, () => [2.2, 4.8, 63.4], 0.12, 0.6],                                              // seam (slow motion)
    [1182, 1232, rack([339, 16, 60], [262, 30, 60], 1194, 1205)],                   // molasses jar -> water jar (lands on "water")
    // (1318-1384 presenter on the strand: no macro band - it blurred his face; shot stays sharp)
    [1438, 1474, () => [-23.9, 0.9, 42.1]],                                       // stuck legs
    [1474, 1514, (f) => L3(sailHead(f), vicHead(f), s5((f - 1487) / 11)), 0.12, 0.3],   // R1 sailors (far) -> stuck man (near) on "people"
    [1676, 1740, (f) => L3(TRH, JDH, s5((f - 1686) / 11)), 0.12, 0.3],                // R2 lawyer -> judge ("court")
    [1752, 1814, (f) => L3(SNH, KLH, s5((f - 1772) / 11)), 0.12, 0.3],                // R3 sniffer -> kid at the lamp ("hot")
  ];
  // CHARACTER shots (medium or closer): focus on the piece, band 12 % of the distance (>= 1.3 so the whole piece stays sharp),
  // background clearly soft but readable. [a, b, focus(f), bokeh]
  const CHR = [
    [232, 350, () => [KID0[0], 0.8, KID0[1]], 4.6],                                  // UW1 kid
    [400, 470, () => [1.6, 0.85, 60.3]],                                              // kid scrapes
    [528, 612, () => [8.6, 1.45, 52.1]],                                              // treasurer
    [808, 868, (f) => { const r = runner(f); return [r.x, 1.35, r.z]; }, 4.6],        // UW2 runner
    [1060, 1128, () => [24.5, RW.Y + 1.35, 30.4]],                                   // kid on the El
    [1408, 1448, () => [-23.95, 1.0, 41.95], 4.6],                                   // UW3 stuck piece
    [1508, 1556, (f) => sailHead(f), 4.6],                                             // UW4 sailor
    [1648, 1684, () => TRH],                                                          // court: the lawyer
    [1810, 1838, () => [20.6, 1.4, 21.0]],                                            // locals
  ];
  const cuK = (f) => { let k = 0, P = null, rk = 0.07, mn = 0.12; for (const [a, b, fn, r = 0.07, m = 0.12] of CUF) { const w = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (w > k) { k = w; P = fn(f); rk = r; mn = m; } } return { k, P, rk, mn }; };
  const chK = (f) => { let k = 0, P = null, bo = 6.8; for (const [a, b, fn, o = 6.8] of CHR) { const w = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (w > k) { k = w; P = fn(f); bo = o; } } return { k, P, bo }; };
  // hits: camera kicks (vertical shake + roll) and snap-zoom punches (fov multiplier, fast attack, exponential release)
  const kicks = [{ f: 760, amp: 0.02 }, { f: 944, amp: 0.015 }, { f: 986, amp: 0.015 }, { f: 1700, amp: 0.01 }];   // calm (ref): <= 0.02
  const punches = [{ f: 597, k: -0.16, len: 40 }, { f: 760, k: 0.12, len: 30 }, { f: 944, k: -0.14, len: 16 }, { f: 986, k: 0.16, len: 14 }, { f: 1695, k: -0.12, len: 30 }];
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
  const NOON = { relAz: undefined, sunAz: 205, sunEl: 36, sunI: 5.6, sunColor: "#fff1de", exposure: 1.2, envI: 1.05, shadowSoft: 3, ao: { radius: 1.6, intensity: 3.2 } };
  const FREEZE = { ...NOON, sunI: 3.6, sunColor: "#dce8ff", exposure: 0.95 };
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
  const EMPH = [[392, 442], [1072, 1118]];
  const emphK = (f) => { let k = 0; for (const [a, b] of EMPH) k = Math.max(k, sm(a, a + 8, f) * (1 - sm(b - 8, b, f))); return k; };
  const BS = () => (globalThis.innerHeight || 1280) / 1280;
  const tVis = (o, v) => { if (o.visible !== v) o.visible = v; };

  const API = {
    afterLook: (f) => OD.fitShadow(look, API.shadowRadius(f)),
    rig: rigD, lookAt,
    timeAt: (f) => f / 30,
    shadowFocus: (f) => { const r = rigD(f); return [r.look[0], Math.max(r.look[1] - 2, DT), r.look[2]]; },
    shadowRadius: (f) => { const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]); return cl(d * 0.9, 22, 420); },
    dofAt: (f) => { const r = rigD(f), d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]), k = emphK(f), c = cuK(f), h = chK(f);
      if (c.k > k && c.k >= h.k && c.P) { const fd = hyp3(r.pos, c.P);   // CU: rack focus + macro band
        return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(c.mn, fd * c.rk), c.k), bokeh: lerp(0, 6.5, c.k) * BS() }; }
      if (h.k > k && h.P) { const fd = hyp3(r.pos, h.P);                   // character shot: subject sharp, background soft
        return { focus: lerp(d, fd, h.k), range: lerp(Math.max(4, d * 0.3), Math.max(1.3, fd * 0.12), h.k), bokeh: lerp(0, h.bo, h.k) * BS() }; }
      return { focus: d, range: lerp(Math.max(4, d * 0.3), Math.max(0.8, d * 0.1), k), bokeh: lerp(0, 5.0, k) * BS() }; },
    mbAt: (f) => { const a = rigD(f - 1), b = rigD(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return lerp(Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)), 0.15, SLOWK(f)); },   // + streak length capped ~1.3 deg on whips   // base 0.22, fast whips/flights capped 0.38 (0.8 smeared transitions into streaks), slow-mo 0.15
    update(fR, cm) {
      const f = fR < REW.end ? WF(fR) : SF(fR);   // WORLD frame (rewind clock in the hook, slow motion later); camera / labels / DOF use the real frame fR
      const RWs = inRewind(fR) ? fR : null, live = fR >= REW.end;   // rewind: tank reassembly runs on the story frame; big props stay hidden
      const t = f / fps, T = Tflood(f), sd = look.sunDir();
      // ---- board life
      ter.group.children.forEach(() => {}); harbor.userData.update(t);
      { const k = sm(1566, 1600, f) * (f < 1830 ? 1 : 0); harbor.material.metalness = 0.25 * (1 - k); harbor.material.envMapIntensity = 1.2 * (1 - 0.85 * k); harbor.material.roughness = 0.12 + 0.2 * k; } harbor.material.color.set("#" + new THREE.Color("#3e6c74").lerp(new THREE.Color("#3e3426"), sm(1566, 1600, f) * (f < 1830 ? 1 : 0)).getHexString());
      const stopT = T > 0 ? T : 0;
      train.position.x = f < BURST ? -140 + ((f * 0.35) % 280) : -140 + ((BURST * 0.35) % 280) + 10 * (1 - Math.exp(-stopT));
      train.visible = !(fR >= REW.t1 && fR < REW.end);   // rewind: off the board in the hook/flood (x > 116); hidden while the morning fast-rewinds (would whip past the lens)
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
      const paintY = fR < REW.end ? lerp(-1, TH + 2.5, s5((fR - PAINT_T[0]) / (PAINT_T[1] - PAINT_T[0]))) : f < 470 ? 99 : f < 520 ? lerp(TH + 2.5, -0.5, sm(470, 518, f)) : -1;
      TK.paintPlane.constant = -paintY; TK.greyPlane.constant = paintY;
      { const k = f - (BURST - 0.5); flash.visible = live && k > 0 && k < 7; if (flash.visible) { flash.position.set(2.46, 5.0, 63.16); flash.scale.setScalar(lerp(0.4, 1.7, 1 - Math.exp(-k / 1.6)));
        flash.material.opacity = 0.8 * Math.min(1, k * 2.5) * Math.pow(1 - k / 7, 1.5); flash.material.rotation = 0.15 * k; } }
      RWX(fR, cm); TK.update(f, T, RWs); molUpdate(f, T, RWs); sprayUpdate(f, T); LIFE.update(f, T, cm, sd, { f: fR, add: fR < REW.t0 ? fR / 30 : (REW.t0 / 30) * (1 - s5(cl((fR - REW.t0) / 38))) });   // birds fly in real time through the frozen hook, then rewind home with the flood
      // brush: tip rides the paint line, sweeping across the side facing the camera
      tVis(brush, live && f >= 452 && f < 532);
      if (brush.visible) { const enter = 1 - sm(452, 470, f), leave = sm(518, 532, f), sweep = Math.sin((f - 470) * 0.45), a = 0.15 + 0.25 * sweep;
        const out = V(Math.cos(a), 0, Math.sin(a)), dir = out.clone().multiplyScalar(0.55).add(V(0, 0.8, 0)).add(V(-out.z, 0, out.x).multiplyScalar(0.35 + 0.12 * sweep)).normalize();
        brush.quaternion.setFromUnitVectors(V(0, 1, 0), dir); 
        brush.position.set(OX + (TR + 0.4) * Math.cos(a), Math.max(paintY, 0.5) + 1.5, OZ + (TR + 0.4) * Math.sin(a)).addScaledVector(dir, 120 * (enter + leave)); }
      // thermometer: pushed into the board for the freeze, column jumps on "forty-one"
      tVis(thermo.g, live && f >= 640 && f < 748);
      if (thermo.g.visible) { const k = sm(640, 656, f) * (1 - sm(732, 748, f)); thermo.g.position.y = (1 - k) * 120; const lv = lerp(14, 64, sm(690, 716, f)); thermo.col.scale.y = lv; thermo.col.position.y = lv / 2; }
      { const cool = win(fR, 650, 736, 8), warm = win(fR, 704, 738, 6); placeL(lblCold, fR, cm, 70, 18, -9, cool * (1 - sm(696, 704, fR))); placeL(lblWarm, fR, cm, 70, 18, -9, warm); }
      { const k = live && f >= 640 && f < 760 ? sm(640, 660, f) * (1 - sm(696, 728, f)) : 0; snowSheet.material.opacity = 0.75 * k; snowSheet.visible = k > 0.01; snow.visible = k > 0.05; if (snow.visible) snow.userData.update(t, cm.position, k); }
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
      { const r = rigD(fR); OD.update(fR, cm, Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]), nearAt(fR)); }
      // ---- labels (undo last frame's focal-plane scale first: see the fit pass)
      for (const l of [...Object.values(LB).flat(), lblCold, lblWarm]) if (l.userData.dk) { l.scale.multiplyScalar(1 / l.userData.dk); l.userData.dk = 0; }
      placeL(LB.gal, fR, cm, 6, 2.3, 0, win(fR, 320, 372));
      placeL(LB.tests, fR, cm, 8.5, lerp(1.5, -1.25, sm(608, 616, fR)), 0, win(fR, 600, 646));   // lower third on the face close-up (was over his face)
      placeL(LB.time, fR, cm, 6, 2.4, 0, win(fR, 736, 764));
      placeL(LB.ft, fR, cm, 9, 3.2, 0, win(fR, 816, 870));
      placeL(LB.mph, fR, cm, 12, 4.2, 0, win(fR, 890, 936));
      placeL(LB.q, fR, cm, 4, 0.75, 0.55, win(fR, 1070, 1124) * (0.9 + 0.1 * Math.sin(fR * 0.2)));
      { const cr = win(fR, 1150, 1186), cw = win(fR, 1188, 1226);   // wide: camera-relative; CU6: pinned above each jar
        placeL(LB.water, fR, cm, 260, 46, -30, cr); placeL(LB.mol, fR, cm, 260, 34, 28, cr);
        if (cw > 0.01) { bal.g.updateMatrixWorld(true); for (const [l, j] of [[LB.water, bal.wj.j], [LB.mol, bal.mj.j]]) { j.getWorldPosition(l.position); l.position.y += 40; l.visible = true; l.material.opacity = cw; } } }
      placeL(LB.tons, fR, cm, 280, 58, 0, win(fR, 1228, 1296));
      placeL(LB.cold, fR, cm, 120, -24, 0, win(fR, 1340, 1372));
      LB.day.forEach((l, i) => placeL(l, fR, cm, 70, 24, 0, fR >= 1562 + i * 9 && fR < (i === 3 ? 1640 : 1571 + i * 9) ? 1 : 0));
      placeL(LB.anar, fR, cm, 6, 1.5, 0, win(fR, 1660, 1694, 4)); placeL(LB.tank, fR, cm, 6, 1.5, 0, win(fR, 1700, 1726, 3));
      [LB.water, LB.mol].forEach((l) => l.scale.set(l.scale.x / l.scale.y * 8, 8, 1)); LB.tons.scale.set(LB.tons.scale.x / LB.tons.scale.y * 12, 12, 1); LB.cold.scale.set(LB.cold.scale.x / LB.cold.scale.y * 7, 7, 1);
      LB.day.forEach((l) => l.scale.set(l.scale.x / l.scale.y * 7, 7, 1)); LB.ft.scale.set(LB.ft.scale.x / LB.ft.scale.y * 0.8, 0.8, 1); LB.mph.scale.set(LB.mph.scale.x / LB.mph.scale.y * 1.0, 1.0, 1);
      { const rs = rigD(fR), cp = V(...rs.pos), fw = V(...rs.look).sub(cp).normalize(), u = V(0, 1, 0).sub(fw.clone().multiplyScalar(fw.y)).normalize(), r = fw.clone().cross(u).normalize(), th = Math.tan((rs.fov || 45) * Math.PI / 360);
        const fD = 0;   // labels live in the overlay scene (drawn after DOF/motion blur): no focal-plane slide needed   // DOF on: slide labels along their view ray onto the focal plane (same screen size, never blurred)
        for (const l of [...Object.values(LB).flat(), lblCold, lblWarm]) { if (!l.visible) continue;
          if (fD) { const v0 = l.position.clone().sub(cp), d0 = v0.dot(fw); if (d0 > 0.01) { const k = fD / d0; l.position.copy(cp).addScaledVector(v0, k); l.scale.multiplyScalar(k); l.userData.dk = k; } }
          const v = l.position.clone().sub(cp), d = v.dot(fw), hh = d * th, hw = hh * 9 / 16; let w = l.scale.x, h = l.scale.y;
          if (w > 1.64 * hw) { const k = 1.64 * hw / w; w *= k; h *= k; l.scale.set(w, h, 1); }
          const x = v.dot(r), y = v.dot(u), nx = Math.sign(x) * Math.min(Math.abs(x), 0.9 * hw - w / 2), ny = Math.min(y, 0.86 * hh - h / 2);
          l.position.addScaledVector(r, nx - x).addScaledVector(u, ny - y); } }
      // ---- outro: the giant brush drops onto the table next to the board ("they painted over the leak")
      if (f >= 1850) { brush.visible = true; const u = cl((f - 1856) / 14), fall = (1 - u * u) * 160, b = f >= 1870 ? 3 * Math.exp(-(f - 1870) / 5) * Math.abs(Math.sin((f - 1870) * 0.6)) : 0;
        brush.position.set(150, DT + 6.5 + fall + b, 235); brush.rotation.set(0, 0.25, Math.PI / 2 - 0.04 + 0.6 * (1 - u)); }

      // ---- characters   [CHARS v9 UPDATE - replaces the old characters block]
      for (const p of cast) { p.object.visible = false; p.object.rotation.x = p.object.rotation.z = 0; for (const m of p.inner.userData.scarf) m.visible = true; }
      for (const o of allProps) o.visible = false; for (const s of scarfP.values()) s.visible = false;
      miniW.visible = miniM.visible = spill.visible = false;
      STR.begin(); hoseLine.begin(); PUFF.begin(); SPR.begin(); GLOB.begin();
      const show = (p, x, y, z) => { p.object.visible = true; p.object.position.set(x, y, z); p.update(cm, sd); };
      const Tp = T > 0 ? T : 0, mh = (x, z) => floodH(x, z, Tp, t);
      const toTankH = (x, z) => Math.atan2(OX - x, OZ - z), faceH = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
      const tank = V(OX, 9, OZ);
      // breath puffs (deep freeze): three growing puffs in front of the mouth, staggered per piece
      const breath = (p, k = 1) => { if (k <= 0.01) return; p.anchor("head", _a); const yw = p.object.rotation.y, s0 = p.k0 || 0.8, sd2 = p.seed * 0.37;
        for (let j = 0; j < 3; j++) { const u = (t / 1.3 + sd2 + j / 3) % 1; if (u > 0.7) continue; const r = (0.05 + 0.16 * u) * s0 * k, d = (0.3 + 0.55 * u) * s0;
          PUFF.add(_a.x + Math.sin(yw) * d, _a.y - 0.12 * s0 + 0.2 * u * s0, _a.z + Math.cos(yw) * d, r * Math.sin(Math.min(1, u / 0.7) * Math.PI) * 1.6); } };
      // scarf off: hide the neck scarf, swing it in the hand
      const scarfOff = (p) => { for (const m of p.inner.userData.scarf) m.visible = false; const s = scarfOf(p); s.visible = true; p.anchor("handA", s.position); s.rotation.set(0.5 * Math.sin(t * 9 + p.seed), p.object.rotation.y, 1.2 + 0.5 * Math.sin(t * 9 + p.seed + 1)); };
      // the street-wide clock beats every piece in town reacts to (pre-burst): cold, warm, rumble, rivets
      const townBeat = (i, base) => {
        if (f >= 650 && f < 700) return { ...seq(f, [[650, i % 2 ? "shiver" : "rub", "worried"]]), cold: 1 };
        if (f >= 700 && f < 737) return seq(f, [[700, "shock", "surprised"], [712 + (i % 3) * 3, i % 2 ? "scarf" : "fan", "happy"]]);
        if (f >= 737 && f < BURST) return { ...seq(f, [[737, "lookup", "surprised"], [748 + (i % 3), i % 2 ? "pointup" : "shock", "worried"], [757 + (i % 4), "duck", "scared"]]), lookTank: 1 };
        return base; };
      const applyBeat = (p, o) => { if (o.cold) breath(p, 1); if (o.action === "scarf") scarfOff(p); };

      // ---------------- crowd: lunch on the street -> town beats -> flee / caught / surf -> glue
      const LUNCH = [
        { seat: [-28, 22.6], b: 0, sand: 0, list: [[124, "eat", "content"], [300, "talk", "happy", { talk: 0.45 }], [380, "eat", "content"], [520, "laugh", "laugh"], [560, "eat", "content"]] },
        { cart: 0, list: [[124, "push", "determined"]] },
        { paper: 1, list: [[124, "read", "curious"], [330, "read", "surprised"], [370, "read", "curious"]] },
        { sand: 1, list: [[124, "eat", "happy"], [260, "talk", "happy", { talk: 0.5 }], [340, "eat", "content"], [480, "laugh", "laugh"], [540, "eat", "content"]] },
        { walk: 1, list: [[124, "walk", "content"]] },
        { list: [[124, "wave", "happy"], [260, "talk", "happy", { talk: 0.5 }], [400, "wave", "happy"], [470, "clap", "laugh"], [540, "talk", "content", { talk: 0.4 }]] },
        { list: [[124, "talk", "content", { talk: 0.45 }], [330, "laugh", "laugh"], [400, "beat", "happy", { talk: 0.4 }], [520, "think", "curious"]] },
        { seat: [40, 22.6], b: 1, sand: 2, list: [[124, "eat", "content"], [350, "laugh", "laugh"], [420, "eat", "content"]] },
      ];
      const inCrowdWin = f < 1150 || (f >= 1375 && f < 1560);
      if (inCrowdWin) crowd.forEach((p, i) => {
        const rp = runPos(i, Tp), panicked = T > 0 || f < 124, tt = f < 124 ? 40 + i * 0.13 : t, L = LUNCH[i];
        if (!panicked) {
          let x = SPOTS[i][0], z = SPOTS[i][1], y = 0, o = seq(f, L.list), head;
          if (L.walk || L.cart != null) { const dir = i % 4 < 2 ? 1 : -1, u = (f * 0.03 + i * 3) % 12, k = u < 6 ? u : 12 - u; x += dir * (k - 3); head = (u < 6 ? dir : -dir) * Math.PI / 2; }
          if (L.seat && f < 650) { x = L.seat[0]; z = L.seat[1] + 0.08; y = 0.5; o.seated = true; o.heading = 0; }
          o = townBeat(i, o); if (o.lookTank) o.heading = toTankH(x, z); else if (head != null && o.heading == null) o.heading = head;
          show(p, x, y, z); p.pose(t, { ...o, talk: o.talk ? o.talk * (0.5 + 0.5 * Math.sin(t * 9 + i)) : 0 }); applyBeat(p, o);
          if (L.seat) { const b = PR.benches[L.b]; b.visible = true; b.position.set(L.seat[0], 0, L.seat[1] - 0.1); b.rotation.y = 0; }
          if (L.sand != null && o.action === "eat") { const s = PR.sand[L.sand]; s.visible = true; p.anchor("handA", s.position); s.rotation.set(0.3, p.object.rotation.y, 0); }
          if (L.paper && o.action === "read") { const s = PR.paper; s.visible = true; p.anchor("handA", _a); p.anchor("handB", _b); s.position.copy(_a).add(_b).multiplyScalar(0.5); s.position.y += 0.12; s.rotation.set(-0.25, p.object.rotation.y, 0.04 * Math.sin(t * 1.3)); }
          if (L.cart != null) { const c = PR.carts[L.cart]; c.visible = true; const hy = p.object.rotation.y; c.position.set(x + Math.sin(hy) * 1.25, 0, z + Math.cos(hy) * 1.25); c.rotation.y = hy - Math.PI / 2; }
          return; }
        // after the burst (and the frozen hook): flee with look-backs / caught and carried on the surface / stuck in the glue
        let x = rp.x, z = rp.z, y = 0, o;
        if (rp.run) { const lb = Math.max(0, Math.sin(tt * 2.4 + i * 1.7)) > 0.93 ? 1 : 0;
          o = { action: "flee", emotion: i % 3 ? "scared" : "shocked", actionStart: (BURST + 8) / 30, heading: rp.h, yawAdd: lb * 2.6, body: { headYaw: lb * 0.6 } };
          if (i === 3) { const back = winR(fR, 828, 842) ? 1 : 0;   // UW2 runner: runs AT the lens, one look back on "feet high"
            o.yawAdd = 0; o.body = { headYaw: 0.85 * back }; o.lookCam = !back;
            o.faces = FX([[770, "scared", { look: "cam" }], [790, "shocked", { look: "cam", sweat: 1 }], [808, "scared", { look: "cam", sweatRing: 1 }], [828, "shocked", { look: "side" }],
              [842, "scared", { look: "cam", sweat: 1, mouth: "teethWide" }], [856, "wince", { look: "cam" }], [870, "scared", { look: "cam" }]]); o.beats = BT(795, 818, 851); }
          if (i === 2 && Tp > 0.55) { const k = sm(0.55, 0.75, Tp); o = { action: "fall", emotion: "shocked", actionStart: (BURST + 17) / 30, heading: rp.h }; p.object.rotation.x = 1.45 * k; } }
        else { const glue = f >= 1375, carry = rp.sT < 3.5 && !glue;
          y = Math.max(0, mh(x, z) - (carry ? 0.35 + 0.15 * cl(rp.sT / 3.5) : glue ? 0.6 : 0.95));
          if (glue) o = { action: "stuck", emotion: "worried", actionStart: (1376 + i * 3) / 30, heading: rp.h + Math.PI + 0.4 * Math.sin(i * 2.1) };
          else { o = { action: carry ? "flail" : "shock", emotion: "shocked", actionStart: carry ? (BURST + 20) / 30 : (BURST + 30) / 30, heading: rp.h + Math.PI };
            p.object.rotation.x = carry ? 0.25 * Math.sin(tt * 3 + i) : 0; p.object.rotation.z = carry ? 0.3 * Math.sin(tt * 2.3 + i * 1.3) : 0; } }
        show(p, x, y, z); p.pose(tt, { ...o, actionStart: f < 124 ? 39.5 : o.actionStart });
        if (o.action === "stuck") { p.anchor("footB", _a); const hs = mh(_a.x, _a.z); if (_a.y > hs + 0.04) STR.add(_b.set(_a.x, hs - 0.02, _a.z), _a, 0.05); } });

      // ---------------- the kids at the tank: play, look up at the giant, scrape + lick the drips, cups under the seam
      const DR = V(-1.27, 2.0, 59.44), DN = [0.637, -0.771], KW = [0.55, 61.17];   // KW = the kid's own wall spot (rack target)   // seam drip (close-up anchor) and outward wall normal there
      if (live && f >= 126 && f < 760) { const kx = 1.6, kz = 60.3; let o, x = kx, z = kz;
        if (f < 240) { const a = t * 2.2; x = kx + 0.9 + 0.6 * Math.cos(a); z = kz + 0.8 + 0.6 * Math.sin(a); o = { ...seq(f, [[126, "cheer", "happy"], [180, "walk", "laugh"], [210, "cheer", "happy"]]), heading: a + Math.PI };   // skipping in a circle
        } else if (f < 373) { o = { ...seq(f, [[240, "lookup", "surprised"], [268, "pointup", "curious"], [300, "tada", "happy"], [330, "scratch", "curious"], [348, "reach", "curious"]]) };
          // "fifty feet tall": stares up at the wall; "holds over two million gallons": turns to US
          if (f < 296) o.lookAtWorld = tank; else { o.faceCam = 0.95; o.lookCam = true; }
          o.faces = FX([[240, "surprised", { look: "up" }], [259, "curious", { look: "up" }], [278, "shocked", { look: "up", mouth: "teethWide" }], [294, "goofy", { look: "cam" }],
            [306, "happy", { look: "cam" }], [321, "surprised", { look: "cam", eyes: "wide" }], [336, "laugh", { look: "cam" }], [350, "curious", { look: "side" }]]);
          o.beats = BT(268, 285, 323, 354); }
        else if (f < 447) o = { ...seq(f, [[373, "reach", "determined"], [404, "reach", "happy"], [418, "lick", "happy", { mouth: "grin" }], [436, "cheer", "laugh"]]), heading: faceH(kx, kz, KW[0], KW[1]) + (f < 384 ? -0.35 : 1.9),   // polish: side-on to the wall (stick reaches back to it) so the KD orbit sees his face
          faces: FX([[373, "determined", { look: "side" }], [386, "curious", { look: "cam" }], [397, "happy", { look: "cam" }], [404, "determined", { tongue: 1, look: "side" }],
            [416, "happy", { tongue: 1, look: "down" }], [425, "laugh", { look: "cam" }], [436, "laugh", { look: "cam" }]]), beats: BT(397, 401, 425, 433) };
        else if (f < 530) o = { ...seq(f, [[447, "idle", "curious"], [466, "shock", "surprised"], [488, "cheer", "laugh"]]), lookAtWorld: V(OX + 10, 25, OZ - 12),
          faces: FX([[447, "curious", { look: "up" }], [460, "worried", { look: "up" }], [466, "surprised", { look: "up" }], [478, "shocked", { look: "up" }], [488, "laugh", { look: "cam" }], [505, "goofy", { look: "cam" }]]) };
        else o = townBeat(5, seq(f, [[530, "lick", "happy"], [600, "idle", "content"]]));
        if (o.lookTank) o.heading = toTankH(x, z);
        // scraping: the stick arm strokes up and down the seam
        if (f >= 348 && f < 418) { const sc = Math.sin(t * 7); o.arms = [[0.4, 0.4, 0.3], [2.1 + 0.35 * sc, 0.2, 0.9]]; }
        show(kid, x, 0, z); kid.pose(t, o); applyBeat(kid, o);
        if (f >= 348 && f < 418) aimProp(PR.stick, kid, "handA", KW[0], 1.1 + 0.55 * (0.5 + 0.5 * Math.sin(t * 7)), KW[1]);
        else if (f >= 418 && f < 447 || (f >= 530 && f < 600)) { kid.anchor("head", _c); aimProp(PR.stick, kid, "handA", _c.x, _c.y + 2, _c.z); PR.stick.quaternion.multiply(_q.setFromAxisAngle(V(0, 0, 1), Math.PI)); }
        // kid 2 + kid 3: cups under the seam
        const k2 = [-0.53, 59.34], k3 = [2.9, 61.6];
        if (f >= 240) { const o2 = f < 650 ? seq(f, [[240, "lookup", "surprised"], [300, "hold", "happy"], [376, "reach", "curious"], [420, "lick", "happy"], [470, "shock", "surprised"], [490, "cheer", "laugh"], [540, "reach", "happy"]]) : townBeat(6, {});
          if (o2.lookTank) o2.heading = toTankH(...k2); else if (o2.action === "reach") o2.heading = faceH(...k2, DR.x, DR.z);
          show(X.kid2, k2[0], 0, k2[1]); X.kid2.pose(t, o2); applyBeat(X.kid2, o2);
          if (f < 737) { const c = PR.cups[0]; c.visible = true; X.kid2.anchor("handA", c.position); c.rotation.set(0, 0, 0); } }
        if (f >= 300) { const o3 = f < 650 ? seq(f, [[300, "idle", "curious"], [380, "reach", "determined"], [430, "eat", "happy"], [470, "shock", "surprised"], [490, "clap", "laugh"], [540, "reach", "happy"]]) : townBeat(7, {});
          if (o3.lookTank) o3.heading = toTankH(...k3); else if (o3.action === "reach") o3.heading = faceH(...k3, KW[0], KW[1]);
          show(X.kid3, k3[0], 0, k3[1]); X.kid3.pose(t, o3); applyBeat(X.kid3, o3);
          if (f < 737) { const c = PR.cups[1]; c.visible = true; X.kid3.anchor("handA", c.position); } } }
      // the seam drips: two thin strands seeping down the wall + beads sliding down it (348-460, plus a slow ooze before/after)
      if (f >= 300 && f < BURST) { const k = sm(300, 340, f), wx = (dx) => DR.x + DN[0] * 0.04 + 0.771 * dx, wz = (dx) => DR.z + DN[1] * 0.04 - 0.637 * dx;
        { const kn = [0.767, -0.642]; for (const [dy, ph] of [[0, 0.4], [0.4, 2.2]]) { const x = KW[0] + kn[0] * 0.04 + dy * 0.5, z = KW[1] + kn[1] * 0.04 + dy * 0.6, L = (0.6 + dy) * k; STR.add(_a.set(x, 1.9 + dy, z), _b.set(x, 1.9 + dy - L, z), 0.03);
          const uu = (t * 0.5 + ph) % 1; GLOB.add(x + kn[0] * 0.02, 1.9 + dy - L - uu * (1.8 + dy - L), z + kn[1] * 0.02, 0.045 * k, 0.8, 1.4, 0.8); } }
        for (const [dx, y0, len, ph] of [[0, 2.0, 1.4, 0], [0.22, 2.1, 0.9, 1.7], [-0.3, 1.9, 0.6, 3.1]]) { const L = len * k * (0.85 + 0.15 * Math.sin(t * 1.3 + ph)); STR.add(_a.set(wx(dx), y0, wz(dx)), _b.set(wx(dx), y0 - L, wz(dx)), 0.035);
          for (let j = 0; j < 2; j++) { const u = (t * 0.45 + ph + j * 0.5) % 1, yy = y0 - L - u * (y0 - L - 0.05); GLOB.add(wx(dx) + DN[0] * 0.02, Math.max(0.03, yy), wz(dx) + DN[1] * 0.02, 0.05 * k, 0.8, 1.4, 0.8); } }
        if (f >= 376 && f < 737) { const c = PR.cups[0]; if (c.visible) STR.add(_a.set(wx(0), 0.62, wz(0)), _b.copy(c.position).add(V(0, 0.06, 0)), 0.02); } }

      // ---------------- painter on the scaffold (lunch on the plank, paints with the giant brush, shivers, ducks, thrown at the burst)
      if (f >= 240 && f < BURST + 45) { const n = [Math.cos(SCAF_A), Math.sin(SCAF_A)], wy = Math.atan2(n[0], n[1]), sx = OX + (TR + 0.25) * n[0], sz = OZ + (TR + 0.25) * n[1];
        const sc = PR.scaffold; sc.visible = true; const tb = fR < REW.end ? 0.9 * (1 - sm(0.35, 1, Math.min(panelK(5, fR), panelK(6, fR)))) : Math.max(0, T), fl = cl(tb / 0.9);   // rewind: the scaffold flies back with its wall panels sc.position.set(sx + n[0] * 5 * fl, -1.5 * fl * fl, sz + n[1] * 5 * fl); sc.rotation.set(1.3 * fl * fl, wy, 0.2 * fl, "YXZ");
        const along = f < 470 ? 0.6 : f < 640 ? 1.1 * Math.sin((f - 470) / 30 * 0.6) : 0.3;
        const loc = V(along, 4.26, 0.45).applyEuler(sc.rotation).add(sc.position);
        let o = f < 447 ? seq(f, [[240, "eat", "content", { seated: true }], [330, "laugh", "laugh", { seated: true }], [360, "eat", "content", { seated: true }]]) :
          f < 650 ? seq(f, [[447, "grab", "curious"], [462, "paint", "determined"], [520, "paint", "happy"], [600, "facepalm", "worried"], [615, "paint", "deadpan"]]) : townBeat(8, {});
        if (tb > 0) o = { action: "flail", emotion: "shocked", actionStart: (BURST + 3) / 30 };
        o.heading = o.seated ? wy : o.lookTank ? wy + Math.PI : wy + Math.PI; if (o.seated) loc.y -= 0.0;
        show(X.painter, loc.x, loc.y + (tb > 0 ? 1.2 * Math.sin(Math.min(1, tb / 0.9) * Math.PI) : 0), loc.z); X.painter.pose(t, o); applyBeat(X.painter, o);
        if (tb > 0) { X.painter.object.rotation.x = 2.5 * fl; }
        if (o.action === "eat") { const s = PR.sand[3]; s.visible = true; X.painter.anchor("handA", s.position); s.rotation.set(0.3, wy, 0); }
        if (o.action === "paint" || o.action === "grab") aimProp(PR.brush, X.painter, "handA", sx - n[0] * 0.3, loc.y + 1.2 + 0.6 * Math.sin(t * 5), sz - n[1] * 0.3); }

      // ---------------- the treasurer + the engineer: "not an engineer, and he skips the basic tests" (clipboard lands ~614 at (9.8, 0, 53.6))
      if (live && f >= 521 && f < 646) { show(treas, 8.6, 0, 52.1);
        const o = seq(f, [[521, "talk", "smug", { talk: 0.6 }], [545, "hips", "proud"], [566, "waveoff", "smug"], [580, "read", "deadpan"], [594, "shrug", "smug"], [600, "toss", "smug"], [618, "hips", "laugh"], [632, "hips", "smug"]]);
        // "The man in charge is the treasurer" -> to US (proud); "not an engineer" -> at the engineer; "skips the basic tests" -> to US
        treas.pose(t, { ...o, talk: o.talk ? o.talk * (0.5 + 0.5 * Math.sin(t * 8)) : 0, lookAtWorld: f >= 562 && f < 590 ? V(6.9, 1.6, 53.3) : undefined, faceCam: 0.85,
          faces: FX([[521, "smug", { look: "cam" }], [530, "proud", { look: "cam" }], [547, "cocky", { look: "cam" }], [562, "smug", { look: "other" }], [571, "deadpan", { look: "other", eyes: "half" }],
            [580, "deadpan", { look: "down" }], [589, "smug", { look: "cam" }], [598, "cocky", { look: "cam" }], [608, "laugh", { look: "cam" }], [620, "smug", { look: "cam", eyes: "half" }], [634, "laugh", { look: "cam" }]]),
          beats: BT(530, 547, 564, 598, 617) });
        const r = PR.report; if (f < 566) { r.visible = false; } else if (f < 600) { holdIn(r, treas, cm, f < 580 ? "handB" : "handA", 0.1); }
        else { r.visible = true; const u = cl((f - 602) / 12), b = f > 614 ? 0.18 * Math.exp(-(f - 614) / 4) * Math.abs(Math.sin((f - 614) * 0.7)) : 0;
          if (f < 602) holdIn(r, treas, cm, "handA", 0.1); else { treas.anchor("handA", _a); r.position.set(lerp(_a.x, 9.8, u), Math.max(0.03, lerp(_a.y, 0.03, u) + 2.2 * u * (1 - u)) + b, lerp(_a.z, 53.6, u)); r.rotation.set(-Math.PI / 2 * u, u * 5, 0.3 * u); } }
        // the engineer walks in with the safety report, gets waved off, watches it fly, facepalms
        const ex = f < 560 ? 4.6 : lerp(4.6, 6.9, sm(560, 572, f)), ez = f < 560 ? 53.6 : lerp(53.6, 53.3, sm(560, 572, f));
        if (f >= 552) { const oe = seq(f, [[552, "walk", "worried"], [572, "point", "worried", { talk: 0.5 }], [578, "hold", "worried"], [600, "shock", "shocked"], [614, "facepalm", "sad"], [632, "shrug", "sad"]]);
          show(X.engineer, ex, 0, ez); X.engineer.pose(t, { ...oe, heading: f < 572 ? Math.PI / 2 : oe.action === "point" ? toTankH(ex, ez) : faceH(ex, ez, 8.6, 52.1), talk: oe.talk ? 0.5 * (0.5 + 0.5 * Math.sin(t * 9)) : 0,
            lookAtWorld: f >= 566 ? V(8.6, 1.5, 52.1) : undefined,
            faces: FX([[552, "worried", { look: "side" }], [566, "nervous", { look: "other", sweat: 1 }], [578, "worried", { look: "other" }], [590, "sad", { look: "down" }],
              [600, "shocked", { look: "other" }], [610, "wince", { look: "down" }], [622, "sad", { look: "cam" }], [636, "deadpan", { look: "cam" }]]), beats: BT(571, 600) });
          if (f < 578) holdIn(r, X.engineer, cm, "handB", 0.05); } }

      // ---------------- deep freeze: a piece rides the mercury inside the giant thermometer (shivers, breath puffs -> jumps to 41°F, scarf off)
      if (thermo.g.visible && f >= 644) { const lv = thermo.col.scale.y, y = thermo.g.position.y + lv + 0.05, o = seq(f, [[644, "shiver", "worried"], [668, "rub", "sad"], [692, "shock", "surprised"], [704, "cheer", "happy"], [716, "scarf", "laugh"], [728, "fan", "happy"]]);
        show(X.rider, -62, y, 44);
        X.rider.pose(t, { ...o, faceCam: 0.9, faces: FX([[644, "worried", { look: "cam" }], [659, "sad", { look: "cam" }], [672, "nervous", { look: "down" }], [687, "curious", { look: "down" }],
          [692, "surprised", { look: "up" }], [704, "happy", { look: "cam" }], [712, "laugh", { look: "cam" }], [722, "content", { look: "cam", eyes: "happy" }], [732, "curious", { look: "side" }]]),
          beats: BT(692, 706, 715) }); if (f < 696) breath(X.rider, 1); applyBeat(X.rider, o); }

      // ---------------- 12:30 rumble witnesses (foreground of the worm's-eye shot) -> then they flee with everyone
      const WIT = [[X.eater, 17.0, 47.0, 0.9], [X.reader, 14.6, 49.2, 1.1], [X.faller, 22.0, 62.5, 1.3]];
      if ((f >= 640 && f < 930) || f < 124) WIT.forEach(([p, x0, z0, sdv], j) => {
        const r = j === 2 ? flee(x0, z0, Tp, 3.6, 0.5) : flee(x0, z0, Tp, 3.0 + sdv), tt = f < 124 ? 40 + j * 0.2 : t; let o, y = 0;
        if (!(T > 0) && f >= 124) { o = townBeat(j + 9, seq(f, [[640, j === 1 ? "read" : j === 2 ? "talk" : "eat", "content"]])); o.heading = toTankH(x0, z0);
          if (o.action === "eat") { const s = PR.sand[4 + (j & 1)]; s.visible = true; } }
        else if (r.run || (!r.caught && j === 2)) { o = { action: "flee", emotion: "scared", actionStart: (BURST + 6) / 30, heading: r.h, yawAdd: Math.max(0, Math.sin(tt * 2.6 + j)) > 0.9 ? 2.6 : 0 };
          if (j === 2 && Tp > 0.5) { o = { action: "fall", emotion: "shocked", actionStart: (BURST + 15) / 30, heading: r.h }; } }
        else { y = Math.max(0, mh(r.x, r.z) - (0.35 + 0.15 * cl(r.sT / 3.5))); o = { action: "flail", emotion: "shocked", actionStart: (BURST + 20) / 30, heading: r.h + Math.PI }; }
        show(p, r.x, y, r.z); p.pose(tt, { ...o, actionStart: f < 124 ? 39.5 : o.actionStart }); applyBeat(p, o);
        if (o.action === "fall") p.object.rotation.x = 1.45 * sm(0.5, 0.7, Tp || FROZEN); else if (o.action === "flail") { p.object.rotation.z = 0.3 * Math.sin(tt * 2.3 + j); p.object.rotation.x = 0.2 * Math.sin(tt * 3 + j); }
        if (o.action === "eat") { const s = PR.sand[4 + (j & 1)]; p.anchor("handA", s.position); s.rotation.set(0.3, p.object.rotation.y, 0); }
        if (o.action === "read") { const s = PR.paper; s.visible = true; p.anchor("handA", _a); p.anchor("handB", _b); s.position.copy(_a).add(_b).multiplyScalar(0.5); s.position.y += 0.12; s.rotation.set(-0.25, p.object.rotation.y, 0); } });

      // ---------------- the cart worker: pushes his handcart by the tank yard, the wave lifts him + cart and he rides it like a raft
      if (f < 930 && (f >= 240 || f < 124)) { const x0 = 30, z0 = 58.5, cart = PR.carts[1]; cart.visible = true; const r = flee(x0 + 1.2, z0, Tp, 2.6), tt = f < 124 ? 40.3 : t;
        let cx = x0 + (T > 0 ? 0 : 1.5 * Math.sin(t * 0.35)), cz = z0, cy = 0, o, px, pz, py = 0;
        if (r.caught) { cx = r.x; cz = r.z; cy = Math.max(0, mh(cx, cz) - 0.5); px = cx; pz = cz; py = cy + 0.88; o = { action: "cling", emotion: "scared", actionStart: (BURST + 30) / 30, heading: r.h + Math.PI };
          cart.rotation.set(0.15 * Math.sin(tt * 2.1), r.h + 0.8 * Math.sin(tt * 0.6), 0.12 * Math.sin(tt * 1.7)); }
        else if (T > 0) { px = r.x; pz = r.z; o = { action: "flee", emotion: "scared", actionStart: (BURST + 8) / 30, heading: r.h, yawAdd: Math.max(0, Math.sin(tt * 2.4)) > 0.9 ? 2.6 : 0 }; cart.rotation.set(0, Math.PI / 2, 0); }
        else { const hy = Math.cos(t * 0.35) >= 0 ? Math.PI / 2 : -Math.PI / 2; px = cx - Math.sin(hy) * 1.25; pz = cz; o = townBeat(12, { action: "push", emotion: "determined", actionStart: 240 / 30, heading: hy }); if (o.lookTank) o.heading = toTankH(px, pz); cart.rotation.set(0, hy - Math.PI / 2, 0); }
        cart.position.set(cx, cy, cz); show(X.carter, px, py, pz); X.carter.pose(tt, { ...o, actionStart: f < 124 ? 39.5 : o.actionStart }); applyBeat(X.carter, o);
        if (r.caught) { X.carter.object.rotation.z = 0.15 * Math.sin(tt * 1.7); } }

      // ---------------- the lamp-post clinger (Commercial St, horse shot) and the glue-beat clinger
      const clingAt = (p, L, x0, z0, list, Tarr) => { const n = [OX - L[0], OZ - L[1]], nl = Math.hypot(...n), ux = n[0] / nl, uz = n[1] / nl;
        const px = L[0] - ux * 0.32, pz = L[1] - uz * 0.32, k = sm(0.25, 0.7, Tp), up = 1.45 * sm(Tarr - 0.2, Tarr + 0.5, Tp);
        show(p, lerp(x0, px, k), up + 0.05 * Math.sin(t * 3), lerp(z0, pz, k));
        if (T > 0) p.pose(t, { action: "cling", emotion: "scared", actionStart: (BURST + 12) / 30, heading: Math.atan2(ux, uz) });
        else { const o = townBeat(13, seq(f, list)); if (o.lookTank) o.heading = toTankH(x0, z0); p.pose(t, o); applyBeat(p, o); if (o.action === "eat") { const s = PR.sand[5]; s.visible = true; p.anchor("handA", s.position); s.rotation.set(0.3, p.object.rotation.y, 0); } } };
      const arrive = (x, z) => { const a = Math.atan2(z - OZ, x - OX), d = Math.hypot(x - OX, z - OZ); for (let s = 0.1; s < 40; s += 0.1) if (Rf(s, a) >= d) return s; return 40; };
      if (f < 1150 && (f >= 126 || f < 124)) clingAt(X.clinger, LAMP_A, 11.0, 22.4, [[126, "eat", "content"], [400, "talk", "happy", { talk: 0.4 }], [500, "eat", "content"]], arrive(...LAMP_A));
      if (f >= 1375 && f < 1560) clingAt(X.stuck2, LAMP_B, -44.5, 39.4, [[0, "idle", "content"]], arrive(...LAMP_B));

      // ---------------- horses rear as the wall comes at them (and shy at the rumble)
      for (const w of wagons) { const a = Math.atan2(w.z - OZ, w.g.position.x - OX), d = Math.hypot(w.g.position.x - OX, w.z - OZ) - (T > 0 ? Rf(T, a) : 999);
        const rear = T > 0 ? sm(16, 3, d) * (1 - sm(-2, -8, d)) : f >= 740 && f < BURST ? 0.3 * Math.abs(Math.sin(f * 0.25)) : 0;
        w.hs.rotation.z = 0.75 * rear + 0.05 * rear * Math.sin(f * 0.9); w.hs.position.y += 0.4 * rear; }

      // ---------------- the El: passengers grab the railing as the spans crack and sag; the kid on the El
      if (f >= 900 && f < 1040) { const sagK = sm(941, 958, f), wob = sagK * (1 - 0.6 * sm(980, 1030, f));
        [[X.court1, 6.5, 32.6, 0], [X.court2, 9.5, 27.4, Math.PI]].forEach(([p, x, z, hd], j) => {
          const o = seq(f, [[900, j ? "lookup" : "point", "worried"], [941, "shock", "shocked"], [950, "cling", "scared"], [990, "cling", "worried"]]);
          show(p, x, RW.Y + 0.42, z); p.pose(t, { ...o, heading: o.action === "cling" ? hd : hd + Math.PI / 2 * (j ? -1 : 1), body: o.action === "point" || o.action === "lookup" ? { nod: 0.35 } : null });
          p.object.rotation.z = 0.16 * wob * Math.sin(t * 9 + j); p.object.rotation.x = 0.08 * wob * Math.sin(t * 7 + j); }); }
      if (f >= 1040 && f < 1150) { show(kid, 24.5, RW.Y + 0.42, 30.4);
        const o = seq(f, [[1040, "cling", "scared"], [1066, "scratch", "curious"], [1100, "shrug", "curious"], [1126, "grab", "surprised"]]);
        const ask = f >= 1052 && f < 1114;
        kid.pose(t, { ...o, heading: o.action === "cling" ? 0 : o.action === "grab" ? 0 : undefined, body: o.action === "grab" ? { nod: 0.5 } : null, faceCam: 0.95, lookCam: f >= 1050 && f < 1124,
          talk: ask ? 0.6 : 0, mouth: ask ? "talk" : undefined,
          faces: FX([[1040, "scared", { look: "down" }], [1054, "surprised", { look: "cam" }], [1066, "curious", { look: "cam", brow: [0.5, -0.2] }], [1075, "goofy", { look: "cam" }],
            [1089, "shocked", { look: "cam" }], [1100, "curious", { look: "cam", brow: [0.6, 0.6] }], [1112, "nervous", { look: "cam" }], [1126, "surprised", { look: "up" }]]),
          beats: BT(1054, 1075, 1089, 1108) });
        if (f < 1066) kid.object.rotation.z = 0.1 * Math.sin(t * 8) * (1 - sm(1050, 1066, f)); }

      // ---------------- firemen at Engine 31, swept with their firehouse
      if (f >= 960 && f < 1040) { const k = f >= 980 ? sm(982, 1004, f) : 0;
        [[X.fire1, 33.0, 71.0], [X.fire2, 39.2, 71.6]].forEach(([p, x0, z0], j) => { const x = x0 + 6 * k + 0.6 * Math.sin(t * 0.8 + j), z = z0 + 5 * k;
          show(p, x, Math.max(0, mh(x, z) - (j ? 0.55 : 0.3)), z); p.pose(t, { action: j ? "flail" : "cling", emotion: "shocked", actionStart: 962 / 30, heading: j ? Math.PI + 0.5 * Math.sin(t) : Math.PI });
          p.object.rotation.z = 0.25 * Math.sin(t * 2.2 + j); }); }

      // ---------------- table: the presenter piece (water jar easy, molasses jar impossible, the spill, the honey-dipper strand)
      if (f >= 1122 && f < 1420) { const PZ = 82, wj = [294, PZ + 2.2], mj = [306, PZ + 2.2], pre = X.presenter;
        let px = 300, pz = PZ, py = DT, o;
        if (f < 1144) { px = lerp(320, 299, sm(1122, 1144, f)); o = { action: "walk", emotion: "happy", actionStart: 1122 / 30, heading: -Math.PI / 2 }; }
        else if (f < 1176) { px = 297; o = seq(f, [[1144, "tada", "proud"], [1150, "point", "happy"], [1156, "idle", "happy"]]); if (f >= 1156) o.arms = [[0.4, 0.4, 0.2], [2.75 + 0.06 * Math.sin(t * 5), 0.15, 0.25]]; }
        else if (f < 1184) { px = lerp(297, 304, sm(1176, 1184, f)); o = { action: "walk", emotion: "curious", actionStart: 1176 / 30, heading: Math.PI / 2 }; }
        else if (f < 1226) { px = 304; o = { action: "lift", emotion: "worried", actionStart: 1184 / 30, arms: [[0.55, 0.45 + 0.08 * Math.sin(t * 37), 1.25], [0.55, 0.45 + 0.08 * Math.sin(t * 39), 1.25]] }; }
        else if (f < 1262) { px = lerp(304, 301.5, sm(1226, 1234, f)); o = seq(f, [[1226, "shock", "shocked"], [1240, "facepalm", "sad"]]); }
        else if (f < 1294) { px = 301.5; o = { action: "stuck", emotion: "worried", actionStart: 1262 / 30 }; }
        // water jar: lifted overhead with one hand 1156-1172; molasses jar: barely lifts 1188-1226, dropped, spills
        miniW.visible = miniM.visible = true; miniW.position.set(...[wj[0], DT, wj[1]]); miniM.position.set(mj[0], DT, mj[1]); miniM.rotation.set(0, 0, 0);
        // 1294+: a big leap onto the honey-dipper strand; he hangs from the drop, his weight stretches it, cold = it stops giving
        let hang = false; const D = V();
        if (f >= 1294 && dip.g.visible) {
          if (f >= 1312) { const ext = 3 * sm(1312, 1340, f) + 0.8 * Math.sin(t * 3) * (1 - sm(1338, 1360, f)), L0 = dip.strand.scale.y + ext; dip.strand.scale.y = L0; dip.strand.position.y = -L0 / 2; dip.drop.position.y = -L0 - 1.4; }
          dip.g.updateMatrixWorld(true); dip.drop.getWorldPosition(D); D.y += 14 - 5 * sm(1312, 1338, f);   // grip point up the strand: he slides down slowly, then the cold goo holds him
          if (f < 1312) { const u = cl((f - 1294) / 18); px = lerp(301.5, D.x, u); pz = lerp(PZ, D.z + 1, u); py = lerp(DT, D.y - 9, u) + 30 * 4 * u * (1 - u); o = { action: "cheer", emotion: "happy", actionStart: 1294 / 30 }; }
          else { hang = true; px = D.x; pz = D.z; py = D.y - 9; o = seq(f, [[1312, "reach", "determined"], [1338, "reach", "worried"], [1366, "reach", "laugh"]]);
            o.arms = [[3.0, -0.45, 0.35 + 0.1 * Math.sin(t * 2)], [3.0, -0.45, 0.35 + 0.1 * Math.sin(t * 2)]]; const kk = f < 1338 ? 1 : f < 1366 ? 0.3 : 0.7; o.legs = [[0.3 + 0.5 * kk * Math.sin(t * 6), 0.5 + 0.4 * kk * Math.max(0, Math.sin(t * 6)), 0.2], [0.3 - 0.5 * kk * Math.sin(t * 6), 0.5 + 0.4 * kk * Math.max(0, -Math.sin(t * 6)), 0.2]]; o.lifeK = 0.2; } }
        show(pre, px, py, pz);
        pre.pose(t, { ...o, faceCam: 0.85, lookCam: f >= 1132 && f < 1176,
          faces: FX([[1122, "happy", { look: "cam" }], [1134, "content", { look: "cam" }], [1144, "proud", { look: "cam" }], [1158, "smug", { look: "cam" }], [1170, "cocky", { look: "cam" }],
            [1178, "curious", { look: "side" }], [1187, "determined", { look: "down" }], [1193, "strain", { vein: 1, sweat: 1 }], [1205, "strain", { sweatRing: 1 }], [1216, "nervous", { sweat: 1, look: "cam" }],
            [1226, "shocked", { look: "down" }], [1240, "sad", { look: "down" }], [1253, "dazed", { look: "cam" }], [1264, "nervous", { look: "down" }], [1279, "worried", { look: "cam", sweat: 1 }],
            [1294, "happy", { look: "up" }], [1300, "determined", { look: "up" }], [1318, "worried", { look: "cam", sweat: 1 }], [1336, "surprised", { look: "down" }], [1346, "nervous", { look: "cam" }],
            [1353, "strain", { vein: 1, look: "up" }], [1362, "goofy", { look: "cam" }], [1375, "dazed", { look: "cam" }]]),
          beats: BT(1144, 1165, 1193, 1230, 1253, 1300, 1318, 1362) });
        if (hang) { pre.object.rotation.z = 0.12 * Math.sin(t * 2); pre.anchor("handA", _a); pre.anchor("handB", _b); _a.add(_b).multiplyScalar(0.5); pre.object.position.add(D.clone().sub(_a)); pre.object.position.y -= 0.6; cm.getWorldPosition(_c).sub(D).setY(0).normalize(); pre.object.position.addScaledVector(_c, 2.3);   // strand runs just behind his hands
          const cold = sm(1338, 1360, f); GLOB.add(D.x, D.y - 0.3, D.z, 1.1 * (1 + 0.6 * cold), 1, 1.4, 1); }
        if (f >= 1156 && f < 1174) { pre.anchor("handA", _a); miniW.position.set(_a.x, _a.y - 0.3, _a.z); }
        if (f >= 1188 && f < 1226) { const lift = 0.9 * sm(1188, 1200, f) + 0.25 * Math.sin(t * 31) * sm(1188, 1200, f); miniM.position.y = DT + lift; miniM.rotation.z = 0.05 * Math.sin(t * 23); }
        if (f >= 1226) { const u = sm(1226, 1290, f); miniM.rotation.set(0, 0, f < 1232 ? 0 : 0.0); spill.visible = true; spill.position.set(mj[0] - 1, DT + 0.06, mj[1] - 0.5); spill.scale.setScalar(0.5 + 9 * u);
          if (f < 1232) miniM.position.y = DT + 0.9 * (1 - sm(1226, 1230, f)); miniM.scale.set(1 + 0.25 * sm(1228, 1232, f), 1 - 0.3 * sm(1228, 1232, f), 1 + 0.25 * sm(1228, 1232, f)); }
        else miniM.scale.set(1, 1, 1);
        if (f >= 1262 && f < 1300) { for (const ft of ["footA", "footB"]) { pre.anchor(ft, _a); if (_a.y > DT + 0.3) STR.add(_b.set(_a.x, DT + 0.05, _a.z), _a, 0.35); } }
        }

      // ---------------- the glue: the close-up piece pulls a foot out on a stretched strand, the shoe stays behind
      if (f >= 1375 && f < 1560) { const x = -23.95, z = 41.95, h = mh(x, z); show(X.stuck1, x, Math.max(0, h - 0.45), z);
        const o = seq(f, [[1375, "stuck", "worried"], [1430, "pull", "determined"], [1452, "stuck", "shocked"], [1500, "stuck", "sad"]]);
        const leg = f >= 1430 && f < 1452 ? sm(1430, 1450, f) : f < 1430 ? 0.4 * Math.max(0, Math.sin(t * 2.4)) : 0.6 * Math.max(0, Math.sin(t * 2.4));
        X.stuck1.pose(t, { ...o, heading: -1.05, beats: BT(1386, 1409, 1424, 1458),
          faces: FX([[1375, "worried", { look: "down" }], [1386, "nervous", { look: "cam", sweat: 1 }], [1400, "worried", { look: "cam" }], [1412, "curious", { look: "down" }], [1421, "determined", { look: "down" }],
            [1430, "strain", { vein: 1, look: "down" }], [1442, "strain", { sweat: 1, look: "cam" }], [1452, "shocked", { look: "cam" }], [1462, "sad", { look: "down" }], [1478, "sad", { look: "cam" }], [1500, "worried", { look: "side" }]]), legs: [[1.1 * leg, 1.5 * leg, 0.2], [-0.12, 0.1, 0.2]], arms: o.action === "pull" ? [[1.6, 0.4, 0.9], [1.6 + 0.1 * Math.sin(t * 9), 0.4, 0.9]] : undefined });
        X.stuck1.anchor("footA", _a); const sh = PR.shoe, hold = f >= 1452 ? 1 : 0;
        sh.visible = true; if (hold) sh.position.set(x - 0.2, h - 0.02, z + 0.1); else sh.position.copy(_a);
        if (_a.y > h + 0.04) STR.add(_b.set(_a.x, h - 0.03, _a.z), _a, f >= 1440 && f < 1452 ? 0.06 : 0.05);
        if (f >= 1452 && f < 1462) { const u = (f - 1452) / 10; STR.add(_b.set(x - 0.2, h, z + 0.1), _c.copy(_a).lerp(_b, u), 0.04 * (1 - u)); } }

      // ---------------- sailors wade in (high steps, arms out), rescue a stuck man, then dig with throws; searchers hose + carry planks
      const VIC = [58.3, 79.4];
      if (f >= 1471 && f < 1640) { sailors.forEach((p, i) => { const u = cl((f - 1471) / 80), x1 = i === 0 ? 58.6 : 60 - i * 2.2, z1 = i === 0 ? 80.9 : 80 + i * 2.0, x = lerp(67 - i * 1.8, x1, u), z = lerp(110, z1, u), dig = f >= 1553;
          show(p, x, Math.max(0, mh(x, z) - 0.4), z);
          const resc = i === 0 && f >= 1530 && f < 1553;
          p.pose(t, { action: dig ? "shovel" : resc ? "pull" : "wade", emotion: dig ? "determined" : resc ? "determined" : f >= 1513 ? "angry" : "worried", actionStart: dig ? (1556 + i * 9) / 30 : resc ? 1530 / 30 : 1471 / 30,
            heading: dig ? undefined : resc ? faceH(x, z, ...VIC) : Math.atan2(x1 - x, z1 - z || -1),
            lookCam: i === 0 && f >= 1508 && f < 1530, beats: i === 0 ? BT(1513, 1526, 1542) : BT(1489 + i * 6, 1534 + i * 4),
            faces: i === 0 ? FX([[1471, "determined", { look: "other" }], [1489, "determined", { look: "cam" }], [1500, "angry", { look: "side" }], [1513, "strain", { vein: 1, look: "cam" }],
                [1526, "determined", { mouth: "teeth", look: "cam" }], [1534, "strain", { sweat: 1 }], [1542, "angry", { mouth: "teethWide", look: "other" }], [1553, "determined", { look: "down" }], [1590, "content", { look: "cam" }]])
              : FX([[1471, i === 1 ? "worried" : "determined"], [1495 + i * 5, "strain", { sweat: 1 }], [1520 + i * 4, i === 1 ? "angry" : "wince"], [1542 + i * 3, "determined"], [1575 + i * 9, "strain", { sweat: 1 }], [1600 + i * 7, "content"]]) });
          if (dig) { const s = PR.shovels[i], si = t - (1556 + i * 9) / 30, ph = ((si / 1.5) % 1 + 1) % 1, thr = sm(0.45, 0.62, ph) * (1 - sm(0.8, 1, ph)), yw = p.object.rotation.y;
            p.anchor("handA", s.position); s.visible = true; _a.set(Math.sin(yw) * (1 - 2 * thr), -1 + 2.2 * thr, Math.cos(yw) * (1 - 2 * thr)).normalize(); s.quaternion.setFromUnitVectors(V(0, -1, 0), _a);
            if (ph > 0.55 && ph < 0.95) { const v = (ph - 0.55) * 1.5, bx = s.position.x - Math.sin(yw) * 0.6 + Math.cos(yw) * v * 2.5, bz = s.position.z - Math.cos(yw) * 0.6 - Math.sin(yw) * v * 2.5; GLOB.add(bx, s.position.y + 0.5 + 3 * v - 4.9 * v * v * 2, bz, 0.12); } } });
        if (f < 1556) { const lift = f < 1530 ? 0 : sm(1534, 1552, f), h = mh(...VIC), y = Math.max(0, h - 1.05 + 1.0 * lift);
          // R1: his back to us while the sailors wade in; on "rescue people" he twists round to the lens (face visible after the rack)
          const turn = f >= 1486 && f < 1530;
          show(X.victim, VIC[0], y, VIC[1]); X.victim.pose(t, { ...seq(f, [[1471, "stuck", "scared"], [1530, "reach", "worried"], [1552, "cheer", "happy"]]), heading: turn ? undefined : faceH(...VIC, 58.6, 80.9),
            faceCam: 0.9, lookCam: turn, beats: BT(1489, 1495),
            faces: FX([[1471, "scared", { look: "other", sweat: 1 }], [1480, "worried", { look: "other" }], [1487, "surprised", { look: "cam" }], [1495, "happy", { look: "cam" }], [1506, "nervous", { look: "cam", sweat: 1 }],
              [1518, "worried", { look: "other" }], [1530, "determined", { look: "other" }], [1542, "strain", { vein: 1 }], [1552, "laugh", { look: "cam" }]]) });
          if (lift > 0.05 && lift < 1) for (const ft of ["footA", "footB"]) { X.victim.anchor(ft, _a); if (_a.y > h) STR.add(_b.set(_a.x, h - 0.02, _a.z), _a, 0.05 * (1 - lift * 0.6)); } } }
      if (f >= 1553 && f < 1640) {
        // hose crew on the wharf edge, spraying the street
        { const x = 38, z = 112.2; show(X.hoser, x, 0, z); X.hoser.pose(t, { action: "hose", emotion: "determined", actionStart: 1553 / 30, heading: Math.PI + 0.25 * Math.sin(t * 0.7) });
          const nz = PR.hose; X.hoser.anchor("handA", nz.position); nz.visible = true; const yw = X.hoser.object.rotation.y; nz.rotation.set(-1.1, yw, 0, "YXZ");
          hoseLine.add(_a.copy(nz.position), _b.set(x + 0.4, 0.05, z + 1.6), 0.04);
          const dx = Math.sin(yw), dz = Math.cos(yw); for (let j = 0; j < 60; j++) { const u = (t * 1.2 + j / 60) % 1, tt2 = u * 1.3, sp = 9;
            const px = nz.position.x + dx * sp * tt2 * 0.85 + 0.3 * Math.sin(j * 7.1), pz = nz.position.z + dz * sp * tt2 * 0.85 + 0.3 * Math.cos(j * 5.3), py = nz.position.y + sp * 0.5 * tt2 - 4.9 * tt2 * tt2;
            if (py > 0) SPR.add(px, py, pz, 0.07 + 0.08 * u); } }
        // two searchers carry a plank, one with a bucket
        { const u = ((f - 1553) * 0.05) % 14, x = 34 + u, z = 104.5, h = mh(x, z);
          for (const [p, dx] of [[X.carry1, 1.1], [X.carry2, -1.1]]) { show(p, x + dx, Math.max(0, h - 0.4), z); p.pose(t, { action: "carry", emotion: "determined", actionStart: 1553 / 30, heading: Math.PI / 2, body: { leanF: 0.1 } }); }
          X.carry1.anchor("handA", _a); X.carry2.anchor("handA", _b); const pl = PR.plank; pl.visible = true; pl.position.copy(_a).add(_b).multiplyScalar(0.5); pl.rotation.set(0, 0, Math.atan2(_a.y - _b.y, _a.x - _b.x));
          const bx = 46 - u * 0.6, bz = 101.5; show(X.kid2, bx, Math.max(0, mh(bx, bz) - 0.3), bz); X.kid2.pose(t, { action: "bucket", emotion: "determined", actionStart: 1553 / 30, heading: -Math.PI / 2 });
          const bk = PR.bucket; X.kid2.anchor("handA", bk.position); bk.position.y -= 0.12; bk.visible = true; bk.rotation.set(0, 0, 0.1 * Math.sin(t * 5)); } }

      // ---------------- court: the company's lawyer points at a bomb drawing ("anarchists"), the judge bangs the gavel, the gallery cheers
      if (f >= 1640 && f < 1730) { show(treas, -42, 0, -88.5); show(judge, -37.6, 0, -90);
        const ez = PR.easel; ez.visible = true; ez.position.set(-44, 0, -87.9); ez.rotation.set(0, 0.74, 0);
        const ot = seq(f, [[1640, "talk", "smug", { talk: 0.5 }], [1658, "point", "angry"], [1696, "facepalm", "sad"]]);
        treas.pose(t, { ...ot, heading: ot.action === "point" ? -0.5 : undefined, talk: ot.talk ? 0.5 * (0.5 + 0.5 * Math.sin(t * 8)) : f < 1690 ? 0.4 * (0.5 + 0.5 * Math.sin(t * 9)) : 0,
          arms: ot.action === "point" ? [[1.55 + 0.12 * Math.max(0, Math.sin(t * 8)), 0.05, 1.0], [0.35, 0.5, -0.2]] : undefined, faceCam: 0.8,
          lookAtWorld: f >= 1684 && f < 1712 ? V(-37.6, 1.55, -90) : undefined, beats: BT(1647, 1655, 1664, 1695),
          faces: FX([[1640, "smug", { look: "cam" }], [1647, "cocky", { look: "cam" }], [1655, "angry", { look: "side" }], [1664, "angry", { mouth: "teethWide", look: "cam" }], [1674, "smug", { look: "cam" }],
            [1684, "nervous", { look: "other", sweat: 1 }], [1695, "shocked", { look: "other" }], [1704, "wince", { look: "other" }], [1714, "sad", { look: "down" }], [1722, "sad", { look: "cam", sweat: 1 }]]) });
        const oj = seq(f, [[1640, "think", "deadpan"], [1680, "hips", "deadpan"], [1697, "gavel", "determined"]]), jh = 0.33;
        judge.pose(t, { ...oj, heading: jh, lookAtWorld: f < 1697 ? V(-42, 1.4, -88.5) : undefined, faceCam: 0.7, beats: BT(1695, 1702, 1720),
          faces: FX([[1640, "deadpan", { look: "other" }], [1655, "curious", { look: "other", brow: [0.5, -0.3] }], [1664, "stare", { look: "other" }], [1676, "deadpan", { look: "cam", eyes: "half" }],
            [1689, "determined", { look: "cam" }], [1697, "angry", { look: "cam", mouth: "teeth" }], [1708, "determined", { look: "cam" }], [1720, "smug", { look: "cam" }]]) });
        const pd = PR.podium; pd.visible = true; pd.scale.set(0.8, 0.82, 0.8); pd.position.set(-37.6 + 0.6 * Math.cos(jh) + 0.25 * Math.sin(jh), 0, -90 - 0.6 * Math.sin(jh) + 0.25 * Math.cos(jh)); pd.rotation.y = jh;
        if (f >= 1640) { const gv = PR.gavel; judge.anchor("head", _c); _c.y -= 0.5; judge.anchor("handA", _a); _b.copy(_a).sub(_c).normalize(); gv.visible = true; gv.position.copy(_a); gv.quaternion.setFromUnitVectors(V(0, -1, 0), _b); }
        [[X.court1, -39.8, -92.6], [X.court2, -35.9, -92.3]].forEach(([p, x, z], j) => { show(p, x, 0, z);
          const o = seq(f, [[1640, j ? "think" : "talk", "curious", { talk: 0.3 }], [1660, j ? "shock" : "point", "surprised"], [1672, "think", "worried"], [1700 + j * 4, "lookup", "surprised"], [1718 + j * 3, "cheer", "laugh"]]);
          p.pose(t, { ...o, lookAtWorld: f >= 1700 ? V(-37.6, 1.5, -90) : V(-42, 1.4, -88.5), talk: o.talk ? 0.3 : 0,
            faces: FX([[1640, j ? "curious" : "content"], [1664 + j * 3, j ? "shocked" : "surprised", { look: "other" }], [1678, j ? "worried" : "nervous", { look: "other" }], [1697 + j * 2, "surprised", { look: "other" }], [1716 + j * 3, "laugh", { look: "cam" }]]) }); }); }

      // ---------------- locals, summer: sniffing the sweet air (crowd[1] close-up), fanning, nose pinching, the kid licks the lamp post
      if (f >= 1736 && f < OUT0 + 20) {
        { const p = crowd[1]; show(p, 20.6, 0, 21.0); const o = seq(f, [[1736, "idle", "curious"], [1752, "sniff", "content"], [1800, "laugh", "laugh"]]);
          const sn = o.action === "sniff", sniffK = sn ? Math.max(0, Math.sin(t * 9)) : 0;
          p.pose(t, { ...o, eyes: sn ? "happy" : undefined, mouth: sn ? "smile" : undefined, nose: true, noseK: sniffK, body: sn ? { tilt: 0.18, leanF: -0.05 * sniffK } : null, lookAtWorld: sn ? undefined : V(19, 3.5, 20),
            faceCam: 0.85, beats: BT(1760, 1766, 1802),
            faces: FX([[1736, "curious", { look: "up" }], [1747, "curious", { look: "side" }], [1760, "content", { eyes: "happy" }], [1766, "happy", { eyes: "happy", blush: 1 }], [1777, "content", { look: "cam", blush: 1 }],
              [1789, "smug", { look: "other" }], [1800, "laugh", { look: "cam" }], [1814, "happy", { look: "cam" }]]) }); }
        { const p = crowd[4]; show(p, 22.8, 0, 20.4); p.pose(t, { ...seq(f, [[1736, "fan", "happy"], [1770, "pinch", "deadpan"], [1800, "laugh", "laugh"]]), lookAtWorld: V(19, 2.5, 20),
            faces: FX([[1736, "happy"], [1760, "content", { look: "other" }], [1770, "deadpan", { look: "cam" }], [1783, "wince", { look: "cam" }], [1800, "laugh", { look: "cam" }]]) }); }
        { const p = X.sniff1; show(p, 21.8, 0.5, 18.4); p.pose(t, { ...seq(f, [[1736, "eat", "content"], [1766, "sniff", "happy"], [1800, "clap", "laugh"]]), seated: true, heading: 0.3,
            faces: FX([[1736, "content"], [1755, "curious", { look: "side" }], [1766, "happy", { eyes: "happy" }], [1786, "content", { look: "cam" }], [1800, "laugh", { look: "cam" }]]) });
          const b = PR.benches[2]; b.visible = true; b.position.set(21.8, 0, 18.2); b.rotation.y = 0.3;
          if (f < 1766) { const s = PR.sand[0]; s.visible = true; p.anchor("handA", s.position); s.rotation.set(0.3, 0.3, 0); } }
        { const lx = 17.2, lz = 21.6, lk = f >= 1758 && f < 1800, x = lk ? lx + 0.3 : 18.2, z = lk ? lz + 0.12 : 21.2;
          show(kid, lerp(18.2, x, sm(1752, 1760, f)) , 0, lerp(21.2, z, sm(1752, 1760, f)));
          const o = seq(f, [[1736, "idle", "happy"], [1752, "walk", "curious"], [1760, "cling", "happy", { mouth: "grin" }], [1800, "cheer", "laugh"]]);
          kid.pose(t, { ...o, heading: lk ? faceH(x, z, lx, lz) : o.action === "walk" ? faceH(18.2, 21.2, lx, lz) : undefined, legs: lk ? [[0.05, 0.05, 0.16], [0.05, 0.05, 0.16]] : undefined,
            body: lk ? { nod: 0.12 * Math.sin(t * 8), leanF: 0.15, bodyY: 0.03 * Math.sin(t * 8) } : null, beats: BT(1783, 1796),
            faces: FX([[1736, "happy", { look: "cam" }], [1752, "curious", { look: "side" }], [1760, "happy", { tongue: 1, look: "side" }], [1772, "goofy", { tongue: 1, look: "cam" }],
              [1783, "happy", { tongue: 1, eyes: "happy" }], [1796, "laugh", { look: "cam" }], [1810, "laugh", { look: "cam" }]]) }); } }
      PUFF.end(); SPR.end(); GLOB.end();
    },
  };
  // ================================================================ LIGHT FX (sunfx.js + reflect.js, 2026-12-13)
  // visible low winter sun (behind the North End = in frame on the freeze, balance, court, locals and outro shots),
  // lens glare + god rays, cool rim light, planar mirrors for the harbour + molasses + wet thaw streets, scene env for metals.
  const QS = new URLSearchParams(globalThis.location?.search || "");   // debug: nofl=1 nogr=1 norf=1
  camera.layers.enable(NOREFL);
  scene.traverse((o) => { if (o.isSprite) noReflect(o); });
  noReflect(harbor); noReflect(mol);
  const _fr = new THREE.Frustum(), _pv = new THREE.Matrix4();
  const inView = (c, box) => { _pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); _fr.setFromProjectionMatrix(_pv); return _fr.intersectsBox(box); };
  const HBOX = new THREE.Box3(V(DX0, -4.5, 114), V(DX1, -2.5, DZ1)), SBOX = new THREE.Box3(V(DX0, -0.5, DZ0), V(DX1, 8, 116));
  const WET = { value: 0 }, wetAt = (f) => 0.8 * sm(700, 760, f) * (1 - sm(1830, 1880, f));   // thaw after the freeze = melt-water puddles; outro dry (puddles glare white from afar)
  const RFH = new PlanarReflection(renderer, scene, { y: -3.6, w, h, res: 0.5, visible: (c) => inView(c, HBOX) });
  const RFS = new PlanarReflection(renderer, scene, { y: 0.4, w, h, res: 0.5, visible: (c) => (mol.visible || WET.value > 0.01) && inView(c, SBOX) });
  { const plain = molM.clone(); dip.g.traverse((o) => { if (o.material === molM) o.material = plain; }); }   // table-scale dipper: no street mirror
  const harRF = planarMaterial(harbor.material, RFH, { strength: 0.75, f0: 0.05, fmax: 0.55, distort: 0.05, tint: "#d4e6ff", key: "rfH" });
  const molRF = planarMaterial(molM, RFS, { strength: 0.22, f0: 0.04, fmax: 0.35, distort: 0.035, tint: "#e8c49a", key: "rfM" });
  wetGround(ter.mesh.material, RFS, { wetU: WET, key: "wetG" });
  ter.group.traverse((o) => { if (o.name === "road" && o.isMesh) wetGround(o.material, RFS, { wetU: WET, key: "wetR" }); });
  OD.table.traverse((o) => { if (o.isMesh) o.material.roughness = 0.8; });   // low sun ahead: a 0.6 table top glared pure white
  const RIM = new RimLight(scene, { color: "#cfe0ff", intensity: 2.4, elev: -6 });
  // sun path: [frame, az, el, intensity x, warmth]. Winter noon el ~24 (Boston 15 Jan: 26), sinks to a low afternoon sun
  const SUNK = [[0, 205, 24, 1.1, 0.15], [700, 205, 24, 1.1, 0.15], [1100, 207, 19, 1.2, 0.25], [1400, 208, 16, 1.3, 0.35], [1990, 209, 15, 1.35, 0.45]];
  let ENV = null, FL = null;
  const envOnce = () => { if (ENV) return;
    ENV = sceneEnv(renderer, scene, look, { at: V(40, 30, 50), hide: [mol, spray, snow, brush, dip.g, bal.g, thermo.g, ...cast.map((p) => p.object), ...curls] });
    envToMetals(scene, ENV, { intensity: 1.0 }); };
  { const la0 = API.lookAt, up0 = API.update, al0 = API.afterLook;
    API.lookAt = (f) => { const L = la0(f); L.over = { ...L.over, godrays: QS.get("nogr") ? 0 : 0.22, grade: { ...L.over.grade, sat: 1.38, coolLo: 0.05 } }; return L; };   // grade: ref is more saturated, less milky
    API.update = function (f, cm) { sunPath(look, f, SUNK); return up0.call(this, f, cm); };
    API.afterLook = (f, c) => { al0(f, c); envOnce(); WET.value = wetAt(f); reflectFrame(renderer, QS.get("norf") ? [] : [RFH, RFS], c);
      if (FL) FL.track(c, look);
      // far views INTO the low sun: the whole flood / harbour turned into one white sheen -> tame the glints with distance
      { const r = rigD(f), far = sm(150, 500, Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2])) * (FL ? FL.near : 0);
        molM.specularIntensity = 0.45 * (1 - 0.8 * far); molRF.uRefStr.value = 0.22 * (1 - 0.6 * far);
        harbor.material.metalness *= 1 - 0.85 * far; harbor.material.roughness = lerp(harbor.material.roughness, 0.045, far); /* sheet of glare -> sparkling glitter path */ harRF.uRefStr.value = 0.75 * (1 - 0.75 * far); harbor.material.envMapIntensity *= 1 - 0.6 * far; }
      RIM.update(c, look, V(...API.shadowFocus(f))); }; }
  // engine frames -> voice time (pre-roll = negative f)
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (f, ...a) => v.call(API, f - PRE, ...a) : v;
  // ---- DOF v11: focus on the REAL head of the piece (fixed focus points missed moving pieces -> faces blurred), a real sharp
  // zone (CoC shader dead zone 40 % of the range, see out.post), range never below 3x the near plane (smaller = shader garbage,
  // whole frame blurred), and character-shot blur switches off as soon as no piece is in frame (blur lingered after shots).
  const dofRaw = out.dofAt, _bx = new THREE.Box3(), _v = V(), _hd = V();
  const figsNow = () => { camera.updateMatrixWorld(); const r = [];
    for (const p of cast) { if (!p.object.visible) continue; p.object.updateMatrixWorld(true); _bx.setFromObject(p.object);
      let y0 = 9, y1 = -9, x0 = 9, x1 = -9, front = false;
      for (const x of [_bx.min.x, _bx.max.x]) for (const y of [_bx.min.y, _bx.max.y]) for (const z of [_bx.min.z, _bx.max.z]) { _v.set(x, y, z).project(camera); if (_v.z < 1) front = true; y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); }
      if (!front || y1 < -1 || y0 > 1 || x1 < -1 || x0 > 1) continue;
      p.anchor("head", _hd); const z = -_hd.clone().applyMatrix4(camera.matrixWorldInverse).z; _v.copy(_hd).project(camera);
      if (z <= 0 || Math.abs(_v.x) > 1 || Math.abs(_v.y) > 1) continue;
      r.push({ z, sz: (Math.min(1, y1) - Math.max(-1, y0)) / 2, H: _bx.max.y - _bx.min.y }); }
    return r.filter((g) => g.sz >= 0.06); };
  out.dofAt = (F) => { const d = dofRaw(F); if (!(d.bokeh > 0.05)) return d;
    const f = F - PRE, c = cuK(f).k, h = chK(f).k, e = emphK(f), mode = c > e && c >= h ? "cu" : h > e ? "chr" : "emph", G = figsNow(), nr = camera.near;
    let focus = d.focus, R = d.range, bokeh = d.bokeh;
    if (mode === "cu") {   // rack / prop close-up: keep the intended target, snap onto a head that is (almost) there
      const dF = Math.abs(dofRaw(F - 1).focus - d.focus) / Math.max(0.1, d.focus);
      if (dF < 0.01) { let best = null; for (const g of G) { const tol = Math.max(0.6, 0.3 * focus, 0.5 * g.H); if (Math.abs(g.z - focus) < tol && (!best || Math.abs(g.z - focus) < Math.abs(best.z - focus))) best = g; }
        if (best) { focus = best.z; R = Math.max(R, 0.6 * best.H); } }
    } else {               // character shot / emphasis: the biggest piece in frame is the subject
      if (!G.length) { if (mode === "chr") bokeh = 0; }
      else { const s = G.reduce((a, b) => (b.sz > a.sz ? b : a)); focus = s.z; R = Math.max(R, 0.6 * s.H);
        const D = G.filter((g) => g.sz >= 0.25 || g.sz >= 0.6 * s.sz);   // two-shot: every dominant piece inside the sharp zone
        if (D.length > 1) { const z0 = Math.min(...D.map((g) => g.z)), z1 = Math.max(...D.map((g) => g.z)); focus = (z0 + z1) / 2; R = Math.max(R, ((z1 - z0) / 2 + 0.3 * s.H) / 0.4); } } }
    if (mode === "cu" && !G.length) { const P = cuK(f).P; if (P) { _v.set(...P).project(camera); if (_v.z > 1 || Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.05) bokeh = 0; } }   // CU target left the frame: blur off at once
    return { focus, range: Math.max(R, 3 * nr, 0.25), bokeh }; };
  // motion blur: a piece close to the lens moves many px per frame -> smeared face. Damp the blur with the biggest piece in frame.
  const mbRaw = out.mbAt; out.mbAt = (F) => { const v = mbRaw(F), G = figsNow(); const big = G.length ? Math.max(...G.map((g) => g.sz)) : 0; return v * (1 - 0.75 * Math.min(1, Math.max(0, (big - 0.2) / 0.3))); };
  out.post = (post) => {
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";   // sharp zone: |dz| < 0.4 range stays fully sharp
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } else console.warn("CoC dead zone: shader anchor missing"); }
 if (!QS.get("nofl")) FL = addSunFlare(post, camera, { intensity: 0.8, rays: 0.8, ghosts: 0.7, veil: 0.08 });
    // the god-ray source sphere is drawn in the scene too: make it an HDR disc the size of the sky's sun disc (else it reads as a dark spot)
    post.sunMesh.scale.setScalar(2.0); const u0 = post.update; post.update = (o) => { u0(o); post.sunMesh.material.color.multiplyScalar(2.5);
      post.rays.blendMode.opacity.value = look.p.godrays * (FL ? FL.near : 0);
      if (QS.get("nobl")) post.bloom.intensity = 0; }; };   // no rays from a sun behind the camera
    return out;
}
