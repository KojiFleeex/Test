
// "The Tower That War Saved" (Leaning Tower of Pisa) - 66 s, one continuous camera, no cuts.
// Voice frames: shorts/pisa/words.json. Tower leans toward +X (south). Pit (soil cut-away) on +Z in front of the base.
import * as THREE from "three";
import { makeTerrain, scatterGrass, scatterTrees, scatterRocks, makeRidges } from "../terrain.js";
import * as P from "../props.js";
import { Puppet } from "../cast3d.js";   // real 3D low-poly figures (was ../rig2d.js 2D cards)
import { ease } from "../camera.js";
import { LOOKS } from "../look.js";

export const frames = 2000, fps = 30, preset = "day";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ----------------------------------------------------------------- talk envelope (voice loudness per frame)
let TALK = [];
const talkAt = (f) => TALK[Math.max(0, Math.min(TALK.length - 1, f))] || 0;

// ----------------------------------------------------------------- PIT (soil cut-away) - clips the terrain
const PIT = { x0: -3.6, x1: 3.6, z0: 7.75, z1: 13.4, d: 6.0 };
function strataTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d"), R = P.rng(5);
  const bands = [[0, 0.07, "#4a3424"], [0.07, 0.25, "#b07a48"], [0.25, 0.43, "#8a7f72"], [0.43, 0.55, "#e2c27e"], [0.55, 1, "#6f7a80"]];
  for (const [a, b, col] of bands) { g.fillStyle = col; g.fillRect(0, a * 1024, 256, (b - a) * 1024); g.fillStyle = "rgba(20,14,10,0.55)"; g.fillRect(0, b * 1024 - 3, 256, 5); }
  for (let i = 0; i < 2600; i++) {                                  // grain, pebbles, wet streaks
    const y = R() * 1024, x = R() * 256, deep = y / 1024;
    g.fillStyle = `rgba(${deep > 0.6 ? "40,48,58" : "60,45,30"},${0.08 + R() * 0.18})`; g.fillRect(x, y, 2 + R() * 5, 1 + R() * 2);
  }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(30,35,45,0.25)"; g.lineWidth = 1 + R() * 2; const y = 560 + R() * 460; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); g.stroke(); }
  for (let i = 0; i < 160; i++) { const y = (0.44 + R() * 0.1) * 1024, x = R() * 256; g.fillStyle = R() < 0.5 ? "#f6efe0" : "#e8d6bd"; g.beginPath(); g.ellipse(x, y, 3 + R() * 3, 2 + R() * 2, R() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function makePit() {
  const g = new THREE.Group(), tex = strataTexture(), { x0, x1, z0, z1, d } = PIT;
  const wallM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0 });
  const wall = (w, cx, cz, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wallM); m.position.set(cx, -d / 2, cz); m.rotation.y = ry; m.receiveShadow = true; tex.repeat.set(w / 4, 1); g.add(m); };
  wall(x1 - x0, 0, z0, 0); wall(x1 - x0, 0, z1, Math.PI); wall(z1 - z0, x0, (z0 + z1) / 2, Math.PI / 2); wall(z1 - z0, x1, (z0 + z1) / 2, -Math.PI / 2);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), P.M("#7a6a58", 0.92)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -d, (z0 + z1) / 2); fl.receiveShadow = true; g.add(fl);
  { // rubble + soil clods on the pit floor (evaluator: "flat untextured beige floor")
    const R = P.rng(88), cl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), P.M("#6a5644", 0.95), 260), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < 260; i++) { const k = 0.4 + R() * 1.6; ps.set(x0 + 0.3 + R() * (x1 - x0 - 0.6), -d + 0.05 * k, z0 + 0.3 + R() * (z1 - z0 - 0.6)); e.set(R() * 3, R() * 3, R() * 3); q.setFromEuler(e); sc.set(k, k * (0.5 + R() * 0.4), k); mt.compose(ps, q, sc); cl.setMatrixAt(i, mt); cl.setColorAt(i, col.set(["#9a8468", "#ab9878", "#b8ad9c", "#8a7458"][i % 4])); }
    cl.castShadow = cl.receiveShadow = true; g.add(cl); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), P.M("#4f5a5e", 0.08, 0.1)); puddle.visible = false; puddle.rotation.x = -Math.PI / 2; puddle.position.set(-1.2, -d + 0.01, 10.6); g.add(puddle);
  // shells in the sand band + lip of turf around the edge
  const pool = new P.Pool(), R = P.rng(9), shellG = new THREE.SphereGeometry(0.07, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  for (let i = 0; i < 90; i++) {
    const side = i % 3, y = -(0.44 + R() * 0.11) * d;
    const p = side === 0 ? V(lerp(x0, x1, R()), y, z0 + 0.02) : side === 1 ? V(x0 + 0.02, y, lerp(z0, z1, R())) : V(x1 - 0.02, y, lerp(z0, z1, R()));
    pool.add(shellG, P.M("#f3ead8", 0.4), p, { x: side === 0 ? Math.PI / 2 : 0, z: side === 1 ? -Math.PI / 2 : side === 2 ? Math.PI / 2 : 0, y: R() * 3 }, 0.6 + R() * 0.8);
  }
  for (const [ax, az, len, ry] of [[0, z1, x1 - x0, 0], [x0, (z0 + z1) / 2, z1 - z0, Math.PI / 2], [x1, (z0 + z1) / 2, z1 - z0, Math.PI / 2]])
    for (let s = -len / 2; s < len / 2; s += 0.5) pool.add(P.rbox(0.55, 0.28, 0.35, 0.1), P.M("#4f7a2c", 0.9), V(ax + Math.cos(ry) * s, 0.02, az - Math.sin(ry) * s), { y: ry + R.s(0.2) }, null, P.tint("#5d8a32", R, 0.15));
  pool.build(g);
  // ladder + measuring pole (3 m, red/white) against the foundation
  const lad = new THREE.Group(), wd = P.M("#8a5e38", 0.8);
  for (const s of [-0.25, 0.25]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.2, 6), wd); r.position.set(s, 0, 0); lad.add(r); }
  for (let y = -2.4; y < 2.5; y += 0.35) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), wd); r.rotation.z = Math.PI / 2; r.position.y = y; lad.add(r); }
  lad.position.set(2.7, -d / 2 + 0.6, z1 - 0.7); lad.rotation.x = -0.18; lad.scale.y = 1.25; g.add(lad);
  const pole = new THREE.Group();
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(P.rbox(0.09, 0.5, 0.09, 0.02), P.M(i % 2 ? "#f2efe8" : "#c0392b", 0.5)); m.position.y = 0.25 + i * 0.5; pole.add(m); }
  pole.position.set(-0.9, -3.0, 8.55); pole.rotation.x = 0.06; g.add(pole);
  P.shadowAll(g);
  g.userData.wallM = wallM;
  g.userData.clip = [new THREE.Plane(V(1, 0, 0), -x1), new THREE.Plane(V(-1, 0, 0), x0), new THREE.Plane(V(0, 0, 1), -z1), new THREE.Plane(V(0, 0, -1), z0)];
  return g;
}

// ----------------------------------------------------------------- small story props
function banana(H = 52) {
  const pts = [[0, 0, 0], [1.5, H * 0.25, 0], [4.5, H * 0.5, 0], [6.5, H * 0.75, 0], [6.0, H, 0]].map((p) => V(...p));
  const curve = new THREE.CatmullRomCurve3(pts), TS = 80, RS = 14;
  const geo = new THREE.TubeGeometry(curve, TS, 1, RS, false), pos = geo.attributes.position, col = [];
  const yel = new THREE.Color("#f2cf3c"), brn = new THREE.Color("#5a3d1e"), grn = new THREE.Color("#a8b83a");
  for (let j = 0; j <= TS; j++) {
    const u = j / TS, c = curve.getPointAt(u), prof = 5.2 * Math.pow(Math.sin(Math.PI * cl(u * 0.96 + 0.02)), 0.55) + 0.5;
    for (let i = 0; i <= RS; i++) {
      const k = j * (RS + 1) + i, p = V(pos.getX(k), pos.getY(k), pos.getZ(k)).sub(c).multiplyScalar(prof).add(c); pos.setXYZ(k, p.x, p.y, p.z);
      let cc = u < 0.05 || u > 0.97 ? brn : u > 0.9 ? grn.clone().lerp(yel, (0.97 - u) / 0.07) : yel; const hh = Math.abs(Math.sin(j * 12.9898 + i * 78.233) * 43758.5453) % 1; if (u > 0.1 && u < 0.88 && hh < 0.14) cc = yel.clone().lerp(brn, 0.55); else if (Math.abs(Math.sin(i / RS * Math.PI * 5)) < 0.18 && u > 0.05 && u < 0.97) cc = cc.clone().multiplyScalar(0.88); col.push(cc.r, cc.g, cc.b);   // freckles + 5 soft ridges
    }
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }));
  m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}
function sponge() {
  const g = new THREE.Group(), body = new THREE.Mesh(P.rbox(1.6, 0.78, 1.1, 0.12), P.M("#ffd93a", 0.85)); body.position.y = 0.39; g.add(body);
  const scour = new THREE.Mesh(P.rbox(1.62, 0.2, 1.12, 0.06), P.M("#2f9a44", 0.95)); scour.position.y = 0.86; g.add(scour);   // green scouring layer: reads as a kitchen sponge, not bread
  const pool = new P.Pool(), R = P.rng(3), pore = new THREE.SphereGeometry(0.045, 8, 6);
  for (let i = 0; i < 160; i++) {
    const f = i % 4; let p;
    if (f === 0) p = V(R.s(0.75), 0.08 + R() * 0.66, -0.55); else if (f === 1) p = V(R.s(0.75), 0.08 + R() * 0.66, 0.55); else if (f === 2) p = V(0.8, 0.08 + R() * 0.66, R.s(0.5)); else p = V(-0.8, 0.08 + R() * 0.66, R.s(0.5));
    pool.add(pore, P.M("#c99a1c", 0.9), p, null, V(0.8 + R() * 0.6, 0.8 + R() * 0.6, 0.8 + R() * 0.6));
  }
  pool.build(g); P.shadowAll(g); return g;
}
function drops(n = 70, color = "#a9d6ff") {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), P.M(color, 0.05, 0.0), n); m.castShadow = false; m.frustumCulled = false; return m;
}
function sword() {
  const g = new THREE.Group();
  const bl = new THREE.Mesh(P.rbox(0.07, 0.85, 0.02, 0.008), P.M("#c9d0d8", 0.22, 0.9)); bl.position.y = 0.5; g.add(bl);
  const gd = new THREE.Mesh(P.rbox(0.3, 0.05, 0.06, 0.02), P.MAT.brass()); gd.position.y = 0.06; g.add(gd);
  const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), P.M("#4a2e1c", 0.8)); gr.position.y = -0.05; g.add(gr);
  return P.shadowAll(g);
}
function hammer() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), P.M("#8a5e38", 0.8)); h.position.y = 0.12; g.add(h); const k = new THREE.Mesh(P.rbox(0.18, 0.08, 0.08, 0.02), P.MAT.iron()); k.position.y = 0.32; g.add(k); return P.shadowAll(g); }
function stoneBlock() { const m = new THREE.Mesh(P.rbox(0.42, 0.26, 0.28, 0.04), P.M("#efe5cf", 0.55)); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; }
function plumb() { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.9, 4), P.M("#d8c9a0", 0.9)); s.position.y = -0.45; g.add(s); const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 10), P.MAT.brass()); b.rotation.x = Math.PI; b.position.y = -0.95; g.add(b); return g; }
function pitchfork() {
  const g = new THREE.Group(), w = P.M("#9a6a3e", 0.8), ir = P.MAT.iron();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 6), w); h.position.y = 0.3; g.add(h);
  const cb = new THREE.Mesh(P.rbox(0.28, 0.04, 0.04, 0.01), ir); cb.position.y = 1.15; g.add(cb);
  for (const x of [-0.12, 0, 0.12]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.34, 5), ir); t.position.set(x, 1.33, 0); g.add(t); }
  return P.shadowAll(g);
}
function sheep(seed) {
  const g = new THREE.Group(), R = P.rng(seed), wool = P.M("#f1ede4", 0.95), dark = P.M("#2b2626", 0.7);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28 + R() * 0.08, 12, 8), wool); b.position.set(R.s(0.32), 0.62 + R.s(0.08), R.s(0.18)); g.add(b); }
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), dark); hd.scale.set(1, 1.1, 1.4); hd.position.set(0.48, 0.72, 0); g.add(hd);
  for (const [x, z] of [[0.25, 0.15], [0.25, -0.15], [-0.25, 0.15], [-0.25, -0.15]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.45, 6), dark); l.position.set(x, 0.22, z); g.add(l); }
  return P.shadowAll(g);
}
function leadStack() {
  const g = new THREE.Group(), pool = new P.Pool(), R = P.rng(12);
  const pal = new THREE.Mesh(P.rbox(4.2, 0.18, 2.4, 0.03), P.M("#8a6a44", 0.85)); pal.position.y = 0.09; g.add(pal);
  for (let l = 0; l < 6; l++) for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) pool.add(P.rbox(0.62, 0.16, 0.5, 0.03), P.M("#5d6168", 0.45, 0.6), V(-1.75 + i * 0.7, 0.27 + l * 0.17, -0.85 + k * 0.56), { y: l % 2 ? 0.02 : -0.02 }, null, P.tint("#62666e", R, 0.08));
  pool.build(g); return P.shadowAll(g);
}
function drillRig() {
  const g = new THREE.Group(), st = P.M("#d9a21e", 0.4, 0.5), ir = P.MAT.steel();
  const base = new THREE.Mesh(P.rbox(2.6, 0.5, 1.6, 0.06), st); base.position.y = 0.3; g.add(base);
  const eng = new THREE.Mesh(P.rbox(1.0, 0.9, 1.1, 0.08), P.M("#c8402a", 0.45, 0.2)); eng.position.set(-0.7, 1.0, 0); g.add(eng);
  const mast = new THREE.Group(); mast.position.set(0.6, 0.6, 0); mast.rotation.z = -0.62; g.add(mast);
  const rail = new THREE.Mesh(P.rbox(0.25, 4.2, 0.25, 0.04), st); rail.position.y = 1.6; mast.add(rail);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.5, 12), ir); tube.position.set(0.25, 1.2, 0); mast.add(tube);
  for (let y = -1.6; y < 4.2; y += 0.3) { const fl = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 4, 12), ir); fl.rotation.x = Math.PI / 2; fl.position.set(0.25, y, 0); mast.add(fl); }
  const dk = P.M("#2b2d31", 0.8), gl = P.M("#9fd0ff", 0.15, 0.1);
  for (const z of [-0.95, 0.95]) { const tr = new THREE.Mesh(P.rbox(3.0, 0.45, 0.42, 0.18), dk); tr.position.set(0, 0.0, z); g.add(tr); for (let x = -1.2; x <= 1.21; x += 0.6) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.46, 10), P.MAT.steel()); w.rotation.x = Math.PI / 2; w.position.set(x, 0.02, z); g.add(w); } }
  const win = new THREE.Mesh(P.rbox(0.62, 0.45, 0.04, 0.03), gl); win.position.set(-0.7, 1.15, 0.56); g.add(win);
  const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), dk); ex.position.set(-1.05, 1.75, -0.35); g.add(ex);
  for (let i = 0; i < 5; i++) { const st = new THREE.Mesh(P.rbox(0.2, 0.52, 0.04, 0.01), P.M(i % 2 ? "#1d1d1d" : "#f2c21a", 0.6)); st.position.set(-1.05 + i * 0.21 + 1.05, 0.3, 0.82); g.add(st); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.4, 1.2, 0.3), V(0.1, 1.9, 0.5), V(0.9, 2.3, 0.3), V(1.6, 1.4, 0.1)]), 20, 0.05, 6), dk); g.add(hose);
  g.userData.tube = tube;
  return P.shadowAll(g);
}

// ----------------------------------------------------------------- camera: keyed segments, each with its own ease
// keys: [f, state | (f)=>state, ease?, arc?]; segment i->i+1 uses ease/arc of key i+1. Last key holds (with creep).
function camTrack(keys, { drift = 1 } = {}) {
  const st = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  const dA = new THREE.Vector3(), dB = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1);
  return (f) => {
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1];
    let s;
    if (!b) s = { ...st(a, f) };
    else {
      const en = b[2] || "inOutSine", e = en === "outExpo" ? burst : ease[en] || en;
      const t = e(cl((f - a[0]) / (b[0] - a[0])));
      const A = st(a, f), B = st(b, f), p = L3(A.pos, B.pos, t);
      p[1] += Math.sin(Math.PI * t) * (b[3] || 0);
      // look DIRECTION is slerped (whip pans turn at an even angular rate), look distance is lerped
      dA.set(A.look[0] - A.pos[0], A.look[1] - A.pos[1], A.look[2] - A.pos[2]); dB.set(B.look[0] - B.pos[0], B.look[1] - B.pos[1], B.look[2] - B.pos[2]);
      const la = dA.length(), lb = dB.length(); dA.normalize(); dB.normalize();
      qa.setFromUnitVectors(dA, dB); q.identity().slerp(qa, t); const d = dA.clone().applyQuaternion(q).multiplyScalar(lerp(la, lb, t));
      s = { pos: p, look: [p[0] + d.x, p[1] + d.y, p[2] + d.z], fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) };
    }
    // continuous drone drift: slow orbit around the look point (a pure function of f -> no seams between keys)
    const th = drift * (4.5 * Math.sin(f / 41) + 1.6 * Math.sin(f / 13.7 + 1.3)) * Math.PI / 180;
    const ox = s.pos[0] - s.look[0], oz = s.pos[2] - s.look[2], c = Math.cos(th), sn = Math.sin(th);
    s.pos = [s.look[0] + ox * c - oz * sn, s.pos[1] + drift * 0.12 * Math.sin(f / 23 + 0.7), s.look[2] + ox * sn + oz * c];
    s.roll = s.roll || 0;
    return s;
  };
}
/** "burst" camera move: 3-frame acceleration, then an exponential settle (peak speed early, like the references,
 *  but never a one-frame jump - plain outExpo covers 20 % of the distance in its first frame) */
const burst = (() => { const n = 400, tab = new Float32Array(n + 1); let acc = 0; const v = (t) => (t < 0.1 ? t / 0.1 : Math.exp(-(t - 0.1) * 5.5));
  for (let i = 0; i <= n; i++) { tab[i] = acc; acc += v(i / n) / n; } for (let i = 0; i <= n; i++) tab[i] /= acc; return (t) => tab[Math.round(cl(t) * n)]; })();
const S = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
/** a framing that keeps creeping toward its look point (no dead holds) */
const creep = (s, f0, push = 0.22, drift = [0, 0, 0]) => (f) => { const k = (f - f0) * push / 100; const p = L3(s.pos, s.look, k); return { ...s, pos: [p[0] + drift[0] * (f - f0), p[1] + drift[1] * (f - f0), p[2] + drift[2] * (f - f0)] }; };

// ----------------------------------------------------------------- tower timeline (storeys built, lean, banana curve)
function towerAt(f) {
  let built = 8, tilt = 4, curve = 0.75;
  if (f >= 72) { const k = sm(72, 104, f); built = lerp(8, 3, k); tilt = lerp(4, 0.4, k); curve = lerp(0.75, 0, k); }
  if (f >= 104) { built = 3; curve = 0; tilt = 0.4 + 1.4 * sm(512, 585, f) + 0.6 * sm(792, 858, f); }
  if (f >= 1080) { built = lerp(3, 7, sm(1084, 1180, f)); curve = 0.85 * sm(1090, 1185, f); tilt = 2.4 + 1.6 * sm(1084, 1300, f); }
  if (f >= 1186) built = 7 + sm(1186, 1196, f);
  if (f >= 1300) { built = 8; curve = 0.85; tilt = 4 + 1.5 * sm(1655, 1705, f) - 1.5 * sm(1800, 1882, f); }
  return { built, tilt, curve };
}

export async function build({ scene, look, camera }) {
  try { TALK = await (await fetch("/shorts_pisa_talk.json")).json(); } catch { TALK = []; }
  look.apply({ relAz: undefined });

  // ---------------- terrain + world
  const road = [[150, 112], [96, 80], [62, 52], [40, 36], [22, 22], [12, 15]];
  const ter = makeTerrain({ biome: "meadow", seed: 11, height: 26, size: 1400, seg: 460,
    flat: [{ x: 0, z: 0, r: 75, y: 0 }, { x: 146, z: -30, r: 55, y: 0 }],
    // patchwork fields beyond the town ring (evaluator: "mid-ground is empty green"); lime meadow (refs: bright lime grass)
    palette: { ground: ["#3f7a1c", "#62a82a", "#b4d64a"], verge: "#6fb03a",
      crops: ["#e0b84a", "#d6ae60", "#c79a44", "#7fb23a", "#b2cf4c", "#a27c4a"], border: "#58962e", fields: { r0: 95, cell: 0.55 } },
    paths: [{ points: road, width: 3.4, kind: "dirt" }] });
  scene.add(ter.group);
  const pit = makePit(); scene.add(pit);
  ter.mesh.material.clippingPlanes = pit.userData.clip; ter.mesh.material.clipIntersection = true;

  const T = P.campanile({ doorA: Math.PI / 2 }); T.userData.place(0, 0, 0); scene.add(T);
  { // soft dark contact ring where the tower meets the lawn (evaluators: "tower looks pasted on the lawn")
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d"), gr = x.createRadialGradient(64, 64, 30, 64, 64, 64); gr.addColorStop(0, "rgba(20,16,10,0.75)"); gr.addColorStop(0.55, "rgba(20,16,10,0.4)"); gr.addColorStop(1, "rgba(20,16,10,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, 0); ring.renderOrder = 1; scene.add(ring); }
  const storeys = T.userData.storeys;
  // per-storey scaffold rings (children of each storey -> they lean with it)
  const scafs = storeys.slice(0, 7).map((s, i) => { const sc = P.scaffold({ R: 8.25, y0: 0, y1: s.H - 0.4, poles: 22, seed: 50 + i, skip: i === 0 ? (a) => Math.abs(a) < 0.5 : null }); s.g.add(sc); sc.visible = false; return sc; });
  // vines on the abandoned stub (time-lapse)
  const vines = new THREE.Group(); { const R = P.rng(77), vm = P.M("#3f7a2a", 0.85); for (let i = 0; i < 160; i++) { const c = Math.floor(i / 16), a = (c * 0.63 + R.s(0.12)) * Math.PI * 2 / 6.3 * 6.3, y = Math.min(20, (c % 5) * 3 + R() * 4), b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + R() * 0.18, 0), vm); b.position.set(Math.sin(a) * 7.75, y, Math.cos(a) * 7.75); b.userData.s0 = b.scale.clone().multiplyScalar(1); b.userData.d = R() * 30; b.scale.y = 1.8; vines.add(b); } P.shadowAll(vines); storeys[0].g.add(vines); }

  // the "what if" tower lying flat in a field
  const fallenHold = new THREE.Group(); fallenHold.position.set(120, 3.2, -30); fallenHold.rotation.z = -Math.PI / 2 + 0.03; scene.add(fallenHold);
  const T2 = P.campanile({ seed: 43, foundation: 0 }); fallenHold.add(T2); T2.userData.set({ tilt: 0 });
  const rubble = new THREE.Group(); { const R = P.rng(91), pool = new P.Pool(); for (let i = 0; i < 90; i++) { const x = 116 + R() * 60, side = R() < 0.5 ? -1 : 1, z = -30 + side * (7.2 + R() * 4.5), sz = 1.0 + R() * 2.2; pool.add(P.rbox(sz, sz * 0.7, sz * 0.9, 0.06), P.M("#d8ccb4", 0.9), V(x, sz * 0.3, z), { x: R() * 2, y: R() * 3, z: R() }, null, P.tint("#d2c4aa", R, 0.08)); } pool.build(rubble); P.shadowAll(rubble); } scene.add(rubble);
  { const R = P.rng(21); for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(P.rbox(0.6 + R() * 1.2, 0.4 + R() * 0.7, 0.5 + R(), 0.08), P.M("#ede3cc", 0.6)); b.position.set(112 + R() * 66, 0.2, -30 + R.s(12)); b.rotation.set(R.s(0.4), R() * 3, R.s(0.4)); P.shadowAll(b); scene.add(b); } }
  const sheeps = [[110, -16, 0.6], [104, -22, 2.2], [132, -12, 3.6], [170, -14, 1.2]].map(([x, z, r], i) => { const s = sheep(i + 1); s.position.set(x, 0, z); s.rotation.y = r; scene.add(s); return s; });

  // town: plaster houses around the square, city wall + gate on the road
  const houses = [[-48, -18, "#b8573f"], [-56, 8, "#c0643f"], [-40, -42, "#a9503a"], [-14, -58, "#b5483a"], [14, -60, "#c26a44"], [-60, 34, "#b0533d"], [-36, 46, "#bd5f41"], [40, -50, "#a84b38"], [-66, -30, "#b8573f"], [-22, 62, "#b5483a"]];
  houses.forEach(([x, z, rc], i) => { const h = P.house({ style: i % 3 === 2 ? "brick" : "plaster", floors: 2 + (i % 2), w: 7 + (i % 3), d: 6, roofColor: rc, seed: 60 + i, wall: ["#efe0c2", "#f0d4a8", "#e8cfa9", "#f2e3c6"][i % 4] }); h.position.set(x, 0, z); h.rotation.y = Math.atan2(-x, -z); scene.add(h); });
  const gx = 66, gz = 55, gry = Math.atan2(-gx, -gz);
  const gate = P.gate({ width: 3.4, height: 4.6, depth: 2.6, banner: "#b3262e", seed: 7 }); gate.position.set(gx, 0, gz); gate.rotation.y = gry; scene.add(gate);
  for (const s of [-1, 1]) { const w = P.stoneWall({ length: 26, height: 6, thickness: 2.4, seed: 8 + s }); const off = s * 15.2; w.position.set(gx + Math.cos(gry) * off, 0, gz - Math.sin(gry) * off); w.rotation.y = gry; scene.add(w);
    const tw = P.tower({ radius: 2.6, height: 10, seed: 9 + s, roofColor: "#b8432f" }); const o2 = s * 29; tw.position.set(gx + Math.cos(gry) * o2, 0, gz - Math.sin(gry) * o2); scene.add(tw); }

  // trees, rocks, ridges, grass in the camera corridors
  scene.add(scatterTrees(ter, { kind: "poplar", count: 140, area: { x: 0, z: 0, r: 420 }, minDist: 9, seed: 5, scale: [0.9, 1.4] }));
  scene.add(scatterTrees(ter, { kind: "broadleaf", count: 90, area: { x: 0, z: 0, r: 380 }, minDist: 12, seed: 6 }));
  scene.add(scatterTrees(ter, { kind: "poplar", points: [[-30, 22, 1.2], [26, -30, 1.15], [92, -48, 1.1], [52, 12, 1.1], [-34, 28, 1.05]], avoidFlat: false }));
  scene.add(scatterRocks(ter, { count: 40, area: { x: 0, z: 0, r: 150 }, color: "#a89f8f" }));
  const ridges = makeRidges({ look, layers: 2, distance: 760, height: 120, color: "#6f8fb0", color2: "#9db6d6", snowLine: 0.82, sharp: 0.1, hazeNear: 0.35, hazeFar: 0.55, baseHaze: 0.5 }); scene.add(ridges);
  // rolling green hills in front of the far blue mountains (refs: round hills + aerial perspective, not sawtooth cardboard)
  const rolling = makeRidges({ look, layers: 2, distance: 470, height: 60, color: "#4f9a3a", color2: "#79a87a", snowLine: 9, seed: 21, round: true, hazeNear: 0.12, hazeFar: 0.35, baseHaze: 0.3 }); scene.add(rolling);
  // green mid-ground hill band between the plain and the blue mountains (depth layering like the refs)
  const hills = makeRidges({ look, layers: 1, distance: 300, height: 30, color: "#5aa33c", color2: "#79a35e", snowLine: 9, seed: 9, round: true, hazeNear: 0.12, hazeFar: 0.3, baseHaze: 0.35 }); scene.add(hills);
  const grass = [
    scatterGrass(ter, { area: { x: 6, z: 24, r: 22 }, count: 160000, seed: 3 }),
    scatterGrass(ter, { area: { x: 24, z: 31, r: 16 }, count: 90000, seed: 4 }),
    scatterGrass(ter, { area: { x: 128, z: -10, r: 34 }, count: 120000, seed: 5, fadeFar: 120 }),
    scatterGrass(ter, { area: { x: -14, z: 8, r: 12 }, count: 50000, seed: 6 }),
  ];
  for (const gr of grass) { gr.material.clippingPlanes = pit.userData.clip; gr.material.clipIntersection = true; scene.add(gr); }
  // wildflowers in the camera corridors (detail + colour accents, like the references' meadows)
  { const R = P.rng(88), cols = ["#f4f1e6", "#f2d24a", "#d9433b", "#9b6ad1", "#f08fb3"], n = 5200;
    const geo = new THREE.IcosahedronGeometry(0.05, 0), stem = new THREE.CylinderGeometry(0.006, 0.006, 0.3, 3);
    const fl = new THREE.InstancedMesh(geo, P.M("#ffffff", 0.7), n), st = new THREE.InstancedMesh(stem, P.M("#3f7a2a", 0.9), n), m = new THREE.Matrix4();
    const areas = [[6, 24, 22], [24, 31, 16], [128, -10, 34], [-14, 8, 12]];
    for (let i = 0; i < n; i++) {
      const [ax, az, ar] = areas[i % 4], a = R() * Math.PI * 2, rr = Math.sqrt(R()) * ar, x = ax + Math.cos(a) * rr, z = az + Math.sin(a) * rr;
      const inPit = x > PIT.x0 - 0.3 && x < PIT.x1 + 0.3 && z > PIT.z0 - 0.3 && z < PIT.z1 + 0.3, onRoad = ter.pathAt && ter.pathAt(x, z).d < 2.4;
      const y = ter.heightAt(x, z), h = 0.18 + R() * 0.22, sc = inPit || onRoad || Math.hypot(x, z) < 9 ? 0 : 0.7 + R() * 0.8;
      m.compose(V(x, y + h, z), new THREE.Quaternion(), V(sc, sc * 0.7, sc)); fl.setMatrixAt(i, m); fl.setColorAt(i, new THREE.Color(cols[Math.floor(R() * R() * 5)]));
      m.compose(V(x, y + h / 2, z), new THREE.Quaternion(), V(sc, h / 0.3 * (sc ? 1 : 0), sc)); st.setMatrixAt(i, m);
    }
    fl.castShadow = false; st.castShadow = false; fl.receiveShadow = st.receiveShadow = true; scene.add(fl, st); }

  // ---------------- story props
  const ban = banana(54); ban.position.set(-26, 0, -4); scene.add(ban); ban.visible = false;
  const spg = sponge(); spg.position.set(6.2, 0, 16.5); spg.rotation.y = -0.3; scene.add(spg);
  const spDrops = drops(80); scene.add(spDrops);
  const clayDrops = drops(50, "#8fb6d6"); scene.add(clayDrops);
  const lead = leadStack(); lead.position.set(-11.5, 0, -2); lead.rotation.y = 1.5; scene.add(lead);
  const nightHemi = new THREE.HemisphereLight("#8fa8ff", "#3d5a2c", 0); scene.add(nightHemi);
  const fillHemi = new THREE.HemisphereLight("#ffe2c4", "#7a6a42", 0); scene.add(fillHemi);
  const rig = drillRig(); rig.scale.setScalar(1.45); rig.position.set(-13, 0, 3.4); rig.rotation.y = -0.35; scene.add(rig);
  const soil = new THREE.Group(); { const R = P.rng(17), sm_ = P.M("#9a7a55", 0.95); for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + R() * 0.35, 1), sm_); c.position.set(R.s(0.7), 0.1 + R() * 0.25, R.s(0.7)); c.scale.y = 0.55; soil.add(c); } P.shadowAll(soil); }
  soil.position.set(-16.2, 0, 6.6); scene.add(soil);
  const blocks = new THREE.Group(); { const R = P.rng(31); for (let i = 0; i < 9; i++) { const b = stoneBlock(); b.scale.setScalar(2.2); b.position.set(9 + R.s(2), 0.28 + (i > 5 ? 0.58 : 0), 14 + R.s(1.6)); b.rotation.y = R() * 3; blocks.add(b); } scene.add(blocks); }
  const cartM = P.cart({ kind: "wooden", seed: 4 }); scene.add(cartM);
  const fence = P.fence({ length: 8, color: "#9a7550", seed: 3 }); fence.position.set(14.5, 0, 28.5); fence.rotation.y = 0.75; scene.add(fence);
  const oldSword = sword(); oldSword.position.set(12.5, 0.55, 20.5); oldSword.rotation.set(0.15, 0.4, Math.PI - 0.1); scene.add(oldSword);
  // lamps (night): pit lantern + post lantern by the sponge
  const lamps = [];
  let fgLantern = null;
  const lampAt = (pos, color = "#ffb45e", I = 30, d = 14) => { const l = look.addLamp(scene, pos, color, I, d, 0.1); const bulb = scene.children[scene.children.length - 1]; lamps.push({ l, bulb, I }); return l; };
  { const ln = P.lantern({}); ln.position.set(-2.2, -PIT.d, 11.6); scene.add(ln); lampAt(V(-2.2, -PIT.d + 0.55, 11.6), "#ffb45e", 22, 9);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), P.M("#5a3d28", 0.8)); post.position.set(8.6, 1.2, 15.2); P.shadowAll(post); scene.add(post);
    const ln2 = P.lantern({}); ln2.position.set(8.6, 2.4, 15.2); scene.add(ln2); lampAt(V(8.6, 2.95, 15.2), "#ffb45e", 40, 16);
    { const fl = P.lantern({ size: 1.3 }); fl.position.set(5.9, 0, 18.4); scene.add(fl); lampAt(V(5.9, 0.7, 18.4), "#ffb45e", 16, 6); fgLantern = fl; }
    for (const [x, z] of [[12.6, 17.2], [5.6, 22.4]]) { const ln = P.lantern({ size: 0.9 }); ln.position.set(x, 0, z); scene.add(ln); lampAt(V(x, 0.5, z), "#ffb45e", 18, 7); } }

  const pitFill = new THREE.PointLight("#fff3e2", 0, 16, 1.4); pitFill.position.set(0.5, -1.2, 12.4); scene.add(pitFill);
  // warm key on the sponge kid at night (the post lantern sits behind him: without this his face is a silhouette)
  const kidKey = new THREE.PointLight("#ffd2a0", 0, 9, 1.5); kidKey.position.set(9.4, 2.3, 19.6); scene.add(kidKey);
  // ---------------- cast
  const tun = (c, c2) => ({ kind: "tunic", color: c, color2: c2 });
  const bruno = new Puppet({ outfit: tun("#7b5a3a", "#5a3f28"), hair: { kind: "short", color: "#3a2a22" }, facial: "beard", seed: 11 });
  const boss = new Puppet({ outfit: tun("#a8322d", "#4a2a20"), hat: { kind: "cap", color: "#7a1f22" }, facial: "mustache", height: 1.72, seed: 12 });
  const masons = [
    new Puppet({ outfit: tun("#6f7f4a", "#4f3a26"), hat: { kind: "beanie", color: "#8a6a3a" }, seed: 13 }),
    new Puppet({ outfit: tun("#4f6f8f", "#4a3a2a"), hair: { kind: "spiky", color: "#2b211c" }, seed: 14 }),
    new Puppet({ outfit: tun("#8f6a3f", "#3f2f22"), hat: { kind: "beanie", color: "#a33b2f" }, facial: "beard", seed: 15 }),
  ];
  const kids = [
    new Puppet({ outfit: tun("#7b5a3a", "#5a3f28"), hair: { kind: "short", color: "#3a2a22" }, seed: 21 }),
    new Puppet({ outfit: tun("#7b5a3a", "#5a3f28"), hair: { kind: "long", color: "#5a3a22" }, height: 1.5, seed: 22 }),
    new Puppet({ outfit: tun("#6e5236", "#4a3020"), hat: { kind: "beanie", color: "#6b4a2a" }, facial: "beard", height: 1.68, seed: 23 }),
  ];
  const farmer = new Puppet({ outfit: { kind: "overalls", color: "#4f6f9f", color2: "#e9e2d0" }, hat: { kind: "cap", color: "#d9b85a" }, facial: "mustache", seed: 31 });
  const farmer2 = new Puppet({ outfit: { kind: "overalls", color: "#7f5f3f", color2: "#efe6d2" }, hat: { kind: "cap", color: "#d9b85a" }, seed: 32 });
  const engs = [
    new Puppet({ outfit: { kind: "overalls", color: "#e07a2a", color2: "#3a4a6a" }, hat: { kind: "hardhat", color: "#f2c230" }, seed: 41 }),
    new Puppet({ outfit: { kind: "suit", color: "#3a4a6a", color2: "#d8d2c4" }, hat: { kind: "hardhat", color: "#f4f1ea" }, facial: "mustache", seed: 42 }),
  ];
  // 1990s site dressing (evaluator r5: "plain red crate, sparse"): cones, barrier tape posts, flag, survey tripod
  const site = new THREE.Group(); site.visible = false; scene.add(site);
  { const coneM = P.M("#f2672a", 0.5), stripeM = P.M("#f4f1ea", 0.5), poleM = P.M("#d8d2c4", 0.4, 0.3), tapeM = P.M("#e8312a", 0.6);
    const cone = (x, z) => { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.2, 0.55, 10), coneM); b.position.y = 0.3; const st = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.1, 10), stripeM); st.position.y = 0.33; const ft = new THREE.Mesh(P.rbox(0.44, 0.05, 0.44, 0.02), coneM); ft.position.y = 0.025; c.add(b, st, ft); c.position.set(x, 0, z); site.add(c); };
    [[-16.6, 10.2], [-15.2, 11.0], [-10.4, 11.2], [-9.2, 10.0], [-17.4, 7.6]].forEach(([x, z]) => cone(x, z));
    const segs = [[[-18.2, 8.2], [-16.4, 11.4]], [[-9.6, 11.6], [-8.0, 8.6]]];   // tape only on the flanks, never between camera and engineers
    segs.flat().forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), poleM); m.position.set(x, 0.5, z); site.add(m); });
    for (const [[a0, a1], [b0, b1]] of segs) { const L = Math.hypot(b0 - a0, b1 - a1); const t = new THREE.Mesh(new THREE.BoxGeometry(L, 0.07, 0.01), tapeM); t.position.set((a0 + b0) / 2, 0.85, (a1 + b1) / 2); t.rotation.y = -Math.atan2(b1 - a1, b0 - a0); site.add(t); }
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 8), poleM); fp.position.set(-18.4, 2.1, 6.2); site.add(fp);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85, 8, 1), P.M("#2a8a3e", 0.7, 0, { side: THREE.DoubleSide })); flag.position.set(-17.75, 3.7, 6.2); site.add(flag); site.userData.flag = flag;
    const tri = new THREE.Group(); for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), P.M("#c9a24a", 0.5)); const a = k * 2.09; l.position.set(Math.sin(a) * 0.25, 0.7, Math.cos(a) * 0.25); l.rotation.set(Math.cos(a) * 0.32, 0, -Math.sin(a) * 0.32); tri.add(l); }
    const th = new THREE.Mesh(P.rbox(0.28, 0.2, 0.2, 0.03), P.M("#f2c230", 0.45)); th.position.y = 1.5; tri.add(th); tri.position.set(-10.2, 0, 8.4); site.add(tri);
    P.shadowAll(site); }
  // Pisan banners (red with white cross) around the square: saturated colour accents (evaluator: grey-white frames)
  const banners = [];
  { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 96; const x = cv.getContext("2d"); x.fillStyle = "#c4262e"; x.fillRect(0, 0, 64, 96); x.fillStyle = "#f4efe2"; x.fillRect(27, 12, 10, 60); x.fillRect(12, 30, 40, 10); x.fillStyle = "#e0b040"; x.fillRect(0, 88, 64, 8);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const bm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide });
    for (const [x0, z0] of [[15.5, 8.5], [14.5, -12], [-15, 13], [-6, 17.5], [-3, 24], [-12, -14]]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.4, 8), P.M("#6a4a30", 0.8)); pole.position.set(x0, 3.2, z0); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), P.M("#e0b040", 0.35, 0.6)); ball.position.set(x0, 6.5, z0);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.65, 6, 6), bm); fl.position.set(x0 + 0.58, 5.3, z0); fl.rotation.y = Math.atan2(-x0, -z0) + Math.PI / 2; const g = new THREE.Group(); g.add(pole, ball, fl); P.shadowAll(g); scene.add(g); banners.push(fl); } }
  // modern tourists doing the classic "hold up the tower" pose in the ending + a local pointing up in the hook (evaluators: tower-only shots, no people)
  const tourists = [
    new Puppet({ outfit: { kind: "tee", color: "#2f8fd8", color2: "#e9dcc0" }, hat: { kind: "cap", color: "#e8312a" }, seed: 51 }),
    new Puppet({ outfit: { kind: "tee", color: "#f2b632", color2: "#3a4a6a" }, hair: { kind: "long", color: "#6a3a22" }, height: 1.55, seed: 52 }),
  ];
  const crowd = [["#e8312a", "#2f3f5a", "cap", "#2f8fd8"], ["#5fb04a", "#e9dcc0", null, null], ["#9a5fc0", "#3a4a6a", "beanie", "#f2b632"], ["#f28a2a", "#2b2b33", "cap", "#ffffff"]]
    .map(([c, c2, hat, hc], i) => new Puppet({ outfit: { kind: "tee", color: c, color2: c2 }, ...(hat ? { hat: { kind: hat, color: hc } } : { hair: { kind: "long", color: "#4a2a1a" } }), height: 1.55 + 0.08 * (i % 3), seed: 54 + i }));
  const local = new Puppet({ outfit: tun("#3f7f5f", "#4a3a2a"), hat: { kind: "beanie", color: "#c4262e" }, seed: 53 });
  const cast = [bruno, boss, ...masons, ...kids, farmer, farmer2, ...engs, ...tourists, local, ...crowd];
  for (const p of cast) { scene.add(p.object); p.object.visible = false; }
  // hand props
  const hp = (o) => { scene.add(o); o.visible = false; return o; };
  const swords = [bruno, ...masons].map(() => hp(sword()));
  const tools = masons.map((_, i) => hp(i % 2 ? hammer() : stoneBlock()));
  const bStone = hp(stoneBlock()), bPlumb = hp(plumb()), fork = hp(pitchfork());
  const toCam = V(), camP = V();
  const holdIn = (o, p, hand = "handA", rz = 0, lift = 0, cam) => {
    o.visible = true; p.anchor(hand, o.position); cam.getWorldPosition(camP); toCam.copy(camP).sub(o.position).setY(0).normalize();
    o.position.addScaledVector(toCam, 0.06); o.position.y += lift; o.rotation.set(0, Math.atan2(toCam.x, toCam.z), rz);
  };

  // ---------------- camera plan (frames from words.json)
  const masonPos = (i, f) => {   // masons: work at the base, then run to war along the road (f >= 138)
    const base = [[3.5, 13.8], [7.5, 15.0], [10.8, 16.8]][i];
    if (f < 690) { const k = sm(138, 150, f); return [base[0] + 1.5 * k, 0, base[1] + 2.5 * k]; }
    const d = Math.max(0, f - 692 - i * 4) * 0.13;                  // ~3.9 m/s toward the gate
    const dir = [gx - 8, gz - 22], L = Math.hypot(...dir);
    return [6 + i * 1.6 + dir[0] / L * d, 0, 21.5 - i * 0.8 + dir[1] / L * d];
  };
  const runCenter = (f) => { const a = masonPos(0, f), b = masonPos(2, f); return [(a[0] + b[0]) / 2, 0.9, (a[2] + b[2]) / 2]; };
  const BR = [5.0, 0, 23.6];      // Bruno + boss on the ground (502-690)
  const kidPos = (i, f) => { const k = sm(862, 945, f); return [lerp(36.5, 28.5, k) + [0, 1.4, -1.2][i], 0, lerp(37.5, 31.2, k) + [0, -0.9, 1.1][i]]; };
  const scafTop = 10.5 + 6.6 + 6.6;
  const cam = camTrack([
    [0, S([7, 0.9, 36], [0, 32, 0], 58, -4)],
    [70, S([24, 30, 33], [0, 44, 0], 44, 3), "outCubic"],
    [104, S([12.5, 1.7, 25.5], [5.5, 1.6, 14.5], 40, 0), "inOutSine", 4],
    [146, creep(S([12.5, 1.7, 25.5], [5.5, 1.6, 14.5], 40, 0), 104, 0.1)],
    [166, S([12.5, 1.9, 24.5], [140, 6, -30], 40, 6), "smoother"],
    [242, S([104, 20, 6], [142, 4, -30], 48, 0), "outExpo", 8],
    [266, creep(S([104, 20, 6], [142, 4, -30], 48, 0), 242, 0.15, [0.03, -0.01, 0])],
    [328, S([7.5, 25.6, 19.5], [0.5, 24.6, 8.5], 38, 0), "outExpo", 14],
    [376, creep(S([7.5, 25.6, 19.5], [0.5, 24.6, 8.5], 38, 0), 328, 0.6, [-0.035, 0.01, 0])],
    [420, S([4.2, 4.6, 16.6], [-1.6, -3.0, 9.4], 50, 0), "outCubic"],
    [497, S([3.3, 2.4, 13.3], [-2.0, -3.4, 9.0], 50, 0), "outCubic"],
    [530, S([9.6, 1.4, 31.5], [3.5, 5.6, 10], 50, 0), "outExpo", 3],
    [598, S([8.6, 1.3, 30.0], [3.8, 5.2, 11.5], 48, -7), "inOutSine"],
    [626, S([7.4, 1.35, 30.2], [6.7, 1.25, 23.6], 36, 0), "outExpo", 1.5],
    [686, S([7.4, 1.35, 30.2], [6.7, 1.25, 23.6], 36, 0), "linear"],   // hold on the punchline
    [700, S([9.5, 1.3, 30.5], [5, 4, 14], 46, 6), "outBack"],
    [790, (f) => { const c = runCenter(f), k = sm(700, 790, f); return S([13.5 + 2.5 * k, 1.35, 33.5 + 2 * k], [c[0], 1.5, c[2]], 46, -3); }, "inOutSine"],   // fixed camera that only pans: the runners visibly sprint past it
    [858, (f) => { const a = (70 - 110 * sm(790, 860, f)) * Math.PI / 180; return S([Math.sin(a) * 46, 15, Math.cos(a) * 46], [0, 11, 0], 46, 0); }, "outCubic"],
    [880, S([45, 1.5, 47], [22, 3, 22], 46, 0), "inOutSine", 8],
    [944, (f) => { const k = kidPos(0, f); return S([k[0] + 2.7, 1.0, k[2] + 2.4], [k[0] - 4, 3.0, k[2] - 4.5], 46, 0); }, "linear"],
    [994, S([31, 1.6, 41], [8, 16, 6], 48, -3), "inOutSine"],
    [1008, S([22.0, 0.55, 31.8], [16.6, 2.2, 25.6], 44, 4), "outExpo"],
    [1030, S([22.0, 0.55, 31.8], [16.6, 2.2, 25.6], 44, 4), "linear"],
    [1068, S([21.1, 0.6, 30.7], [16.6, 2.2, 25.6], 42, 5), "linear"],
    [1090, S([30, 46, 56], [0, 12, 0], 46, 0), "outExpo"],   // high drone angle (evaluators: too many low tower shots)
    [1190, (f) => { const top = T.userData.storeyTop(Math.max(0, Math.floor(towerAt(f).built) - 1)); return S([top.x + 36, top.y + 20, top.z + 62], [top.x * 0.6, top.y * 0.7, 0], 46, 0); }, "inOutSine"],
    [1262, S([16, 26, 102], [-8, 25, 0], 44, 0), "outExpo"],
    [1290, S([2, 22, 84], [-10, 24, 0], 42, 0), "outCubic"],   // lateral orbit + dolly toward the banana
    [1316, S([2, 22, 84], [-10, 24, 0], 42, 0), "linear"],   // hold on the banana punchline
    [1356, S([11.8, 0.6, 27.5], [3, 8.5, 10], 52, 0), "outExpo", 6],
    [1398, S([4.0, 4.2, 16.2], [-1.6, -3.0, 9.4], 50, 0), "outCubic"],
    [1424, S([10.6, 1.6, 22.6], [6.4, 1.5, 16.6], 40, 0), "inOutSine", 1.5],
    [1514, S([9.8, 1.6, 21.4], [6.3, 1.6, 16.6], 38, 0), "linear"],
    [1536, S([9.8, 1.6, 21.4], [6.3, 1.6, 16.6], 38, 0), "linear"],   // payoff hold
    [1572, S([4.6, 6.8, 16.4], [-0.6, -3.6, 10.2], 50, 0), "outExpo", 2.5],
    [1640, S([3.0, 4.0, 14.0], [-1.0, -3.7, 9.6], 46, 0), "inOutSine"],   // push down into the strata (third pit insert must move)
    [1654, S([4.2, 7.5, 17.5], [-0.5, -1.5, 7.5], 50, 0), "inOutSine"],
    [1690, S([46, 52, 96], [0, 13, 0], 40, 0), "outExpo", 3],   // aerial: fields, town, tower straightening
    [1712, S([46, 52, 96], [0, 13, 0], 40, 0), "linear"],   // hold: let the straightening read
    [1736, S([-14.2, 2.2, 17.6], [-13.1, 1.3, 9.0], 44, 0), "outExpo", 5],   // both engineers mid-frame, waist height
    [1758, S([-14.2, 2.2, 17.6], [-13.1, 1.3, 9.0], 44, 0), "linear"],
    [1790, S([-13.0, 2.0, 16.0], [-13.1, 1.3, 9.0], 42, 0), "linear"],
    [1812, S([4, 13, 74], [0.5, 19, 0], 40, 0), "outExpo", 5],
    [1895, (f) => { const k = sm(1812, 1895, f), a = (14 - 30 * k) * Math.PI / 180, R = 74 - 26 * k; return S([Math.sin(a) * R, 8 + 30 * k, Math.cos(a) * R], [0.5, 14 + 18 * k, 0], 40, 0); }, "linear"],
    [1942, (f) => { const a = (35 - 58 * sm(1895, 1942, f)) * Math.PI / 180; return S([Math.sin(a) * 30, 2.2, Math.cos(a) * 30], [0, 16, 0], 50, 0); }, "outCubic"],
    [1968, S([28, 2.3, 82], [2, 16, 0], 52, 0), "outExpo", 4],
    [2000, S([27.2, 2.25, 80.4], [2, 16, 0], 51.5, 0), "linear"],   // near-hold: tourists gag lands
  ]);
  const kicks = [{ f: 100, amp: 0.05 }, { f: 574, amp: 0.05 }, { f: 1885, amp: 0.03 }];
  const rigF = (f) => { const s = cam(f); let dy = 0, dr = 0; for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const a = k.amp * Math.pow(1 - d / 7, 2) * (d % 2 ? -1 : 1); dy += a; dr += a * 20; } } return { ...s, pos: [s.pos[0], s.pos[1] + dy, s.pos[2]], roll: s.roll + dr }; };

  // ---------------- light per beat
  const NIGHT0 = 1358, NIGHT1 = 1640;
  // look-check round 2 (green targets): deeper darks, richer colour, warmer highlights
  const DAYX = { relAz: undefined, sunAz: 112, sunEl: 30, envI: 0.78, fogDensity: 0.0006, shadowSoft: 1.5, bloom: { threshold: 1.3, intensity: 0.22 }, skyTop: "#1b58cc", skyMid: "#4a8be2", skyHor: "#b3d2f2", fog: "#a9c8ea", clouds: 0.6, cloudShade: "#9fb3d6", sunColor: "#ffe2b4", sunI: 4.7, ao: { radius: 2.2, intensity: 3.8 },
    grade: { sat: 1.14, contrast: 1.08, lift: [0.008, 0.016, 0.04], gain: [1.04, 1.0, 0.95], warmHi: 0.14, coolLo: 0.09 } };
  // orange (not pink) golden hour: warm sky mid, brown cloud shade, saturated grade
  const GOLDX = { relAz: undefined, sunAz: 32, sunEl: 13, exposure: 1.22, sunColor: "#ffb870", sunI: 4.8, skyMid: "#9fc0e8", skyHor: "#ffd9a0", skyTop: "#2f66c4", cloudShade: "#a8805e", cloudLit: "#ffd9a8",
    fog: "#f3c690", fogDensity: 0.0016, shadowSoft: 3.5, envI: 0.7, bloom: { threshold: 0.95, intensity: 0.6 }, godrays: 0.55,
    grade: { sat: 1.16, contrast: 1.12, lift: [0.0, 0.0, 0.02], gain: [1.08, 1.0, 0.88], warmHi: 0.16, coolLo: 0.1 } };
  const LSEQ = [[0, "day", DAYX], [686, "golden", GOLDX], [790, "day", DAYX], [1286, "golden", { ...GOLDX, sunEl: 9 }],
    [NIGHT0, "night", { relAz: undefined, sunAz: 200, sunEl: 38, sunI: 1.0, sunColor: "#a8bcff", fog: "#1a2a52", fogDensity: 0.0035, exposure: 1.3, skyTop: "#050a1c", skyMid: "#0e1838", skyHor: "#2a3a6a", envI: 0.95, shadowSoft: 4 }], [NIGHT1, "day", { ...DAYX, sunAz: 58, sunEl: 34 }], [1895, "golden", { ...GOLDX, sunAz: 150, sunEl: 15, exposure: 1.15, fogDensity: 0.0007, skyTop: "#1d4cae", skyMid: "#78a9e6", grade: { ...GOLDX.grade, contrast: 1.2, sat: 1.24 } }]];
  const full = ([, n, o]) => ({ ...structuredClone(LOOKS[n]), ...structuredClone(o) });
  const mixv = (a, b, k) => {
    if (typeof a === "number" && typeof b === "number") return lerp(a, b, k);
    if (typeof a === "string" && a[0] === "#" && typeof b === "string") return "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
    if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixv(x, b[i], k));
    if (a && b && typeof a === "object") { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = mixv(a[key], b[key], k); return o; }
    return k < 0.5 ? a : b;
  };
  const XF = 12;   // light cross-fade frames (a hard preset switch reads as a cut)
  const lookAt = (f) => {
    let i = 0; while (i + 1 < LSEQ.length && f >= LSEQ[i + 1][0]) i++;
    const cur = LSEQ[i];
    if (i > 0 && f < cur[0] + XF) { const k = sm(0, 1, (f - cur[0] + 1) / XF); return { preset: cur[1], over: mixv(full(LSEQ[i - 1]), full(cur), k) }; }
    return { preset: cur[1], over: cur[2] };
  };
  const pz = (p, x, y, z) => p.object.position.set(x, y, z);
  return {
    rig: rigF, lookAt,
    timeAt: (f) => (f < 790 ? f / 30 : f < 860 ? 26.3 + (f - 790) * 1.4 : f / 30 + 70),
    afterLook(f) {                                  // time-lapse: the sun sweeps across the sky
      if (f >= 792 && f < 860) { look.p.sunAz = 112 + 60 * Math.sin((f - 792) * 0.09); look.p.sunEl = 30 + 14 * Math.sin((f - 792) * 0.16); const d = look.sunDir(); look.skyU.uSunDir.value.copy(d); look.sun.position.copy(look.sun.target.position).addScaledVector(d, 160); }
    },
    shadowFocus: (f) => {
      if (f < 70) return [-18, 4, 14]; if (f < 150) return [6, 0, 16]; if (f < 262) return [140, 4, -26]; if (f < 376) return [1, 22, 8];
      if (f < 500) return [0, -2, 11]; if (f < 790) return f < 690 ? [5, 0, 22] : runCenter(f); if (f < 1000) return [16, 0, 22];
      if (f < 1360) return [-16, 4, 14]; if (f < 1640) return [4, -1, 13]; if (f < 1712) return [-18, 4, 14]; if (f < 1790) return [-12.8, 0, 8.5]; return [-10, 4, 18];
    },
    shadowRadius: (f) => (f < 70 || (f >= 1080 && f < 1360) || (f >= 1640 && f < 1712) || f >= 1790 ? 78 : f >= 150 && f < 262 ? 60 : 26),
    dofAt: (f) => (f >= 600 && f < 690 ? { focus: 4.3, range: 3, bokeh: 1.6 } : f >= 1424 && f < 1540 ? { focus: 5, range: 3, bokeh: 1.4 } : f >= 1008 && f < 1068 ? { focus: 8.6, range: 4, bokeh: 1.2 } : { focus: 10, range: 6, bokeh: 0 }),
    mbAt: (f) => ((f > 150 && f < 250) || (f > 290 && f < 335) ? 0.07 : 0.15),   // whips: half blur (evaluators: smeared frames)
    update(f, cam) {
      const t = f / fps, sd = look.sunDir();
      ridges.update?.(cam); hills.update?.(cam); rolling.update?.(cam); for (const g of grass) g.update?.(t);
      // tower state
      const ts = towerAt(f); T.userData.set(ts);
      const b = Math.floor(ts.built);
      scafs.forEach((s, i) => { s.scale.y = i < 3 && f < 112 ? Math.max(0.01, sm(95, 110, f)) : 1; s.visible = (f >= 95 && f < 832 && i < 3) || (f >= 1080 && f < 1200 && i === Math.min(6, b) && ts.built < 7.9) || (f >= 1080 && f < 1200 && i === b - 1); });
      vines.visible = f >= 800 && f < 870; for (const b of vines.children) { const k = Math.max(0.01, sm(800 + b.userData.d, 830 + b.userData.d, f)); b.scale.set(k, 1.8 * k, k); }   // grow in place (scaling the group pulled leaves into the wall)
      // night lamps
      // night weight cross-fades with the light preset (XF frames) - a lamp switching off in one frame reads as a cut
      const nk = sm(NIGHT0, NIGHT0 + 12, f) * (1 - sm(NIGHT1, NIGHT1 + 12, f));
      nightHemi.intensity = 0.8 * nk;
      fillHemi.intensity = 0.7 * sm(690, 705, f) * (1 - sm(1000, 1015, f));   // golden war + kids: no black silhouettes
      for (const l of lamps) { l.l.intensity = nk * l.I; l.bulb.visible = nk > 0.05; }
      pitFill.intensity = Math.max(70 * sm(1566, 1580, f) * (1 - sm(1680, 1692, f)), 105 * sm(370, 382, f) * (1 - sm(514, 526, f)), 72 * nk * (1 - sm(1400, 1412, f) * (1 - sm(1544, 1560, f)))); pitFill.color.set("#fff3e2").lerp(new THREE.Color("#a9bdf2"), nk); kidKey.intensity = 22 * sm(1416, 1426, f) * (1 - sm(1540, 1550, f));
      // banana gag (pops in on "like", leaves when the camera turns away)
      ban.visible = f >= 1232 && f < 1300; { const k = cl((f - 1232) / 9); ban.scale.setScalar(Math.max(0.001, 1 - Math.pow(1 - k, 3) * Math.cos(k * 9))); ban.rotation.z = -(ts.tilt * Math.PI) / 180; }
      // sponge squash + spray
      spg.visible = f >= 1356 && f < 1548; const sq = sm(1462, 1515, f); spg.scale.set(1 + 0.16 * sq, 1 - 0.38 * sq, 1 + 0.16 * sq);
      const dm = new THREE.Matrix4(), dp = V();
      for (let i = 0; i < 80; i++) {
        const R = P.rng(i + 1), t0 = 1462 + R() * 50, age = (f - t0) / 30, a = R() * Math.PI * 2, sp = 0.6 + R() * 1.4;
        if (age < 0 || age > 0.9 || f >= 1560) { dm.makeScale(0, 0, 0); spDrops.setMatrixAt(i, dm); continue; }
        dp.set(6.2 + Math.cos(a) * (0.9 + sp * age), Math.max(0.03, 0.5 * (1 - sq * 0.38) + (1.2 + R()) * age - 4.9 * age * age), 16.5 + Math.sin(a) * (0.6 + sp * age));
        dm.makeTranslation(dp.x, dp.y, dp.z); spDrops.setMatrixAt(i, dm);
      }
      spDrops.instanceMatrix.needsUpdate = true;
      // clay squeezing out water (night pit shot) + drying
      for (let i = 0; i < 50; i++) {
        const R = P.rng(i + 200), ph = R(), age = ((f / 30) * 0.6 + ph) % 1, x = R.s(3.0), y0 = -3.2 - R() * 2.2;
        if (f < 1540 || f >= 1645) { dm.makeScale(0, 0, 0); clayDrops.setMatrixAt(i, dm); continue; }
        dm.makeTranslation(x, y0 - age * age * 1.2, 7.0 + 0.06 + age * 0.25); clayDrops.setMatrixAt(i, dm);
      }
      clayDrops.instanceMatrix.needsUpdate = true;
      const dry = sm(1575, 1632, f); pit.userData.wallM.roughness = lerp(0.3, 0.92, f > 1600 ? dry : f > 1300 ? 0 : 0.6 * 0);
      pit.userData.wallM.color.setScalar(f > 1540 && f < 1700 ? lerp(0.82, 1.08, dry) : 1);
      // drill + soil pile (1990s)
      const dig = sm(1745, 1880, f); soil.scale.set(0.6 + 0.9 * dig, 0.3 + 0.6 * dig, 0.6 + 0.9 * dig);
      rig.userData.tube.rotation.y = f * 0.6;
      fgLantern.visible = f >= 1400 && f < 1560;
      rig.visible = lead.visible = soil.visible = f >= 1640; oldSword.visible = f >= 1640;
      // fallen tower + sheep only exist as the "what if" (keeps later wides clean)
      fallenHold.visible = rubble.visible = f < 300;
      // cart pushed by kid 3
      const kc = kidPos(2, f); cartM.position.set(kc[0] - 1.6, 0, kc[2] - 1.4); cartM.rotation.y = Math.atan2(-8, -6.3); cartM.userData.animate?.(t, f > 862 && f < 945 ? 1.2 : 0);
      blocks.visible = f < 1080;
      // -------- characters
      for (const p of cast) p.object.visible = false;
      for (const o of [...swords, ...tools, bStone, bPlumb, fork]) o.visible = false;
      const show = (p, x, y, z) => { p.object.visible = true; pz(p, x, y, z); p.update(cam, sd); };
      if (f < 72) { show(local, 4.6, 0, 31.2); local.pose(t, { action: f < 30 ? "idle" : "point", emotion: f < 30 ? "neutral" : "surprised", actionStart: f < 30 ? 0 : 1, lookAtWorld: V(0, 30, 0) }); }
      if (f >= 1962) { [[24, 62, "holdup", 1.1], [27, 60, "holdup", 0.9], [22, 56, "point", -0.6], [25.5, 66, "cheer", 0]].forEach(([x, z, act, dh], i) => { const p = crowd[i]; show(p, x, 0, z); p.pose(t, { action: act, emotion: "happy", heading: Math.atan2(-x, -z) + dh, actionStart: (1962 + 6 * i) / 30 }); }); }   // tourist crowd copying the pose
      if (f >= 1962) { [[29.0, 73.6], [30.5, 73.0]].forEach(([x, z], i) => { const p = tourists[i]; show(p, x, 0, z); p.pose(t, { action: i ? "point" : "holdup", emotion: "happy", heading: i ? Math.atan2(29.0 - x, 73.6 - z) : Math.atan2(-x, -z) + 1.1, actionStart: 1962 / 30, lookAtWorld: i ? V(29.0, 1.4, 73.6) : undefined }); }); }   // tourist "holds up" the tower, friend points/photographs
      // masons: hook (work -> drop tools -> run), war run
      if (f < 160 || (f >= 686 && f < 800)) {
        masons.forEach((m, i) => {
          const [x, y, z] = masonPos(i, f); show(m, x, y, z);
          if (f < 160) {
            const act = f < 92 ? (i === 1 ? "hold" : "idle") : f < 128 ? "shock" : "cheer";
            m.pose(t, { action: act, emotion: f < 92 ? "neutral" : f < 128 ? "surprised" : "angry", actionStart: f < 92 ? 0 : f < 128 ? (92 + i * 2) / 30 : (128 + i * 2) / 30, lookAt: { x: -0.4, y: 0.3 } });
            if (f < 96 + i * 3) holdIn(tools[i], m, "handA", 0, 0, cam);
            else { const age = (f - 96 - i * 3) / 30, o = tools[i]; o.visible = true; m.anchor("handA", o.position); o.position.y = Math.max(0.1, o.position.y - 4.9 * age * age); o.rotation.z = age * 6; }
            if (f >= 128) holdIn(swords[i + 1], m, "handB", 0.2, 0, cam);
          } else {
            const run = f >= 692 + i * 4;
            m.pose(t, { action: run ? "run" : "idle", emotion: f >= 745 ? "angry" : "neutral", speed: 3.9, dist: Math.max(0, f - 692 - i * 4) * 0.13, heading: Math.atan2(gx - 8, gz - 22), actionStart: (692 + i * 4) / 30 });
            if (f >= 745 - i * 3) holdIn(swords[i + 1], m, "handB", 0.3, 0.15, cam);
          }
        });
      }
      // Bruno: scaffold (265-376), steps back on the ground (500-600), with the boss (600-690), runs to war (686-790)
      if (f >= 262 && f < 380) {
        const top = storeys[2].g.localToWorld(V(1.4, 6.6 - 0.4 + 0.12, 8.7)); show(bruno, top.x, top.y, top.z);
        bruno.pose(t, { action: "hold", emotion: "happy", actionStart: 300 / 30, talk: 0, lookAt: { x: -0.6, y: -0.2 } }); holdIn(bStone, bruno, "handA", 0, 0.05, cam);
        const m2 = storeys[2].g.localToWorld(V(-2.6, 6.6 - 0.4 + 0.12, 8.4)); show(masons[0], m2.x, m2.y, m2.z); masons[0].pose(t, { action: "push", emotion: "neutral", actionStart: 8 });
      }
      if (f >= 498 && f < 692) {
        const back = sm(504, 560, f) * 3.2, x = BR[0] + back * 0.35, z = BR[2] - 3 + back;
        show(bruno, x, 0, z);
        const shocked = f >= 570;
        bruno.pose(t, { lookAtWorld: f >= 612 && f < 648 ? V(BR[0] + 2.1, 1.35, BR[2] - 0.2) : undefined, action: f < 562 ? "walk" : f < 570 ? "hold" : f < 610 ? "shock" : f < 648 ? "point" : "facepalm", emotion: shocked ? (f < 630 ? "scared" : "deadpan") : "neutral", speed: 0.9, dist: back, heading: Math.PI * 0.1, actionStart: f < 562 ? 504 / 30 : f < 570 ? 562 / 30 : f < 610 ? 570 / 30 : f < 648 ? 610 / 30 : 648 / 30, prev: f >= 648 ? { action: "point", actionStart: 610 / 30 } : f >= 610 ? { action: "shock", actionStart: 570 / 30 } : f >= 570 ? { action: "hold", actionStart: 562 / 30 } : undefined, lookAt: { x: -0.5, y: 0.8 } });
        if (f < 600) holdIn(bPlumb, bruno, "handA", 0, 0, cam);
        if (f >= 596) {
          show(boss, BR[0] + 2.1, 0, BR[2] - 0.2);
          const pt = f >= 640;
          boss.pose(t, { lookAtWorld: pt ? undefined : V(bruno.object.position.x, 1.25, bruno.object.position.z), action: f < 612 ? "shrug" : pt ? "point" : "talk", emotion: f < 640 ? "smug" : "happy", actionStart: f < 612 ? 598 / 30 : pt ? 640 / 30 : 612 / 30, talk: f >= 600 && f < 668 ? talkAt(f) : 0, lookAt: pt ? { x: -1, y: 0.9 } : { x: -1, y: 0 }, prev: { action: "shrug", actionStart: 598 / 30 } });
        }
      }
      if (f >= 686 && f < 800) {
        const run = f >= 698; const d = Math.max(0, f - 698) * 0.13, dir = [gx - BR[0], gz - BR[2]], L = Math.hypot(...dir);
        show(bruno, BR[0] + 0.7 + dir[0] / L * d, 0, BR[2] + dir[1] / L * d);
        bruno.pose(t, { action: run ? "run" : "shock", emotion: f >= 745 ? "angry" : "surprised", speed: 3.9, dist: d, heading: Math.atan2(dir[0], dir[1]), actionStart: run ? 698 / 30 : 686 / 30 });
        if (f >= 748) holdIn(swords[0], bruno, "handB", 0.3, 0.15, cam);
        if (f < 720) { show(boss, BR[0] + 2.1, 0, BR[2] - 0.2); boss.pose(t, { action: "shock", emotion: "scared", actionStart: 690 / 30 }); }
      }
      // fallen-tower farmer waving from the top of the lying tower
      if (f >= 150 && f < 270) { show(farmer2, 142, 3.2 + 7.6, -30.5); farmer2.pose(t, { action: "cheer", emotion: "happy", actionStart: 200 / 30, lookAt: { x: 1, y: 0 } }); }
      // great-grandkids walk back (860-1000), one watches at dusk (1286-1360), sponge test (1360-1540)
      if (f >= 856 && f < 1070) {
        kids.forEach((k, i) => {
          const [x, y, z] = kidPos(i, f); show(k, x, y, z); const walking = f < 945;
          k.pose(t, { action: walking ? (i === 2 ? "push" : "walk") : f < 978 ? "idle" : (i === 1 ? "point" : "shrug"), emotion: f < 945 ? "neutral" : f < 978 ? "surprised" : "deadpan", speed: 1.2, dist: (f - 856) * 0.04, heading: Math.atan2(-8, -6.3) + (Math.atan2(2.7, 2.4) - Math.atan2(-8, -6.3) + 2 * Math.PI) % (2 * Math.PI) * sm(945, 958, f) * 0 + sm(945, 958, f) * (((Math.atan2(2.7, 2.4) - Math.atan2(-8, -6.3)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI), actionStart: walking ? 856 / 30 : f < 978 ? 945 / 30 : (978 + i * 3) / 30, lookAt: { x: -0.3, y: 0.9 } });
        });
      }
      if (f >= 996 && f < 1075) {
        show(farmer, 17.4, 0, 26.9);
        farmer.pose(t, { action: f < 1040 ? "talk" : "point", emotion: "angry", actionStart: f < 1040 ? 998 / 30 : 1040 / 30, talk: f < 1066 ? talkAt(f) * 1.1 : 0, lookAt: f < 1040 ? { x: 1, y: 0 } : { x: -1, y: 0.6 }, prev: { action: "talk", actionStart: 998 / 30 } });
        holdIn(fork, farmer, "handB", -0.1, -0.5, cam);
      }
      // masons on top of the rising tower
      if (f >= 1080 && f < 1200) {
        [masons[0], masons[2]].forEach((m, i) => { const s = storeys[Math.max(0, Math.min(7, Math.floor(towerAt(f).built) - 1))]; const p = s.g.localToWorld(V(i ? -2.4 : 2.2, s.H - 0.4 + 0.12, 8.6)); show(m, p.x, p.y, p.z); m.pose(t, { action: i ? "hold" : "push", emotion: "happy", actionStart: 1084 / 30 }); });
      }
      if (f >= 1286 && f < 1545) {
        const k = kids[0];
        if (f < 1422) { show(k, 6.6, 0, 19.4); k.pose(t, { action: f < 1294 ? "idle" : "shrug", emotion: f < 1294 ? "neutral" : "surprised", actionStart: 1294 / 30, lookAt: { x: -0.4, y: 0.9 } }); }
        else {
          const up = sm(1436, 1452, f), squash = 1 - 0.38 * sq, wx = lerp(7.4, 6.3, sm(1422, 1438, f));
          show(k, wx, up * 0.95 * squash, lerp(18.2, 16.6, sm(1422, 1446, f)));
          k.pose(t, { action: f < 1436 ? "walk" : f < 1452 ? "climb" : f < 1470 ? "idle" : f < 1500 ? "cheer" : f < 1524 ? "shrug" : "wave", emotion: f < 1470 ? "neutral" : f < 1500 ? "surprised" : "happy", speed: 1, dist: (f - 1422) * 0.04, heading: f < 1436 ? -2.4 : -2.4 + 2.75 * sm(1436, 1452, f), actionStart: f < 1436 ? 1422 / 30 : f < 1452 ? 1436 / 30 : f < 1470 ? 1452 / 30 : f < 1500 ? 1470 / 30 : f < 1524 ? 1500 / 30 : 1524 / 30, lookAt: { x: 0, y: f < 1470 || (f >= 1500 && f < 1512) ? -0.6 : 0.2 } });
        }
      }
      // engineers (1990-2001)
      for (const [bi, fl] of banners.entries()) { const pa = fl.geometry.attributes.position; for (let v = 0; v < pa.count; v++) { const xx = pa.getX(v) + 0.55; pa.setZ(v, Math.sin(xx * 3.4 - t * 4.2 + bi) * 0.1 * xx); } pa.needsUpdate = true; }
      site.visible = f >= 1700; if (site.visible) { const fl = site.userData.flag, pa = fl.geometry.attributes.position; for (let v = 0; v < pa.count; v++) { const x = pa.getX(v) + 0.65; pa.setZ(v, Math.sin(x * 3 - t * 6) * 0.12 * x); } pa.needsUpdate = true; }
      if (f >= 1700) {
        show(engs[0], -14.1, 0, 8.7); show(engs[1], -12.2, 0, 9.3);   // in front of the rig platform
        const cheer = f >= 1885;
        engs[0].pose(t, { action: cheer ? "cheer" : f < 1752 ? "push" : f < 1776 ? "point" : "think", emotion: cheer ? "happy" : "neutral", actionStart: cheer ? 1885 / 30 : f < 1752 ? 1730 / 30 : f < 1776 ? 1752 / 30 : 1776 / 30, lookAt: { x: 1, y: -0.3 } });
        engs[1].pose(t, { lookAtWorld: f >= 1752 && f < 1790 ? V(-14.1, 1.6, 8.7) : undefined, action: cheer ? "cheer" : f >= 1712 && f < 1744 ? "point" : f < 1768 ? "shrug" : "hips", emotion: cheer ? "happy" : "deadpan", actionStart: cheer ? 1888 / 30 : f < 1744 ? 1712 / 30 : f < 1768 ? 1744 / 30 : 1768 / 30, lookAt: { x: -1, y: 0.2 } });
      }
    },
  };
}
