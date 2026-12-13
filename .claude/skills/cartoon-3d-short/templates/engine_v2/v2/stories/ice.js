// ice.js - "How He Got Rich Selling Ice" (Frederic Tudor) - the INTEGRATED story: iceworld (board) + icefx (hero effects,
// props, signs) + icecast (pieces + acting), one continuous camera, DOF windows, light, slow-mo time remaps, seamless loop.
// Frames: engine F = voice f + PRE. Render F 0..END-1 (1905 frames); F END would duplicate F 0 (period END in every clock).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_ice_p1 0 1904 "story=ice"
// Clocks: f (voice) drives camera / DOF / signs; SF(f) (world) drives board, pieces, effects (slow-mo at HERO.slowmo + 100 TONS).
import * as THREE from "three";
import { buildIceWorld, shipA as SA, shipB as SB } from "../iceworld.js";
import { makeIceFX } from "../icefx.js";
import { makeIceCast, LOOP_SWAP } from "../icecast.js";
import { ease } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { PRE, END, SPOT, HERO, LOOP, WATER_Y } from "./ice_layout.js";

export { PRE, END };
export const frames = END, fps = 30, preset = "day";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (k) => { k = cl(k); return k * k * k * (k * (6 * k - 15) + 10); };
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const wrap = (f) => (f < 0 ? f + END : f >= END ? f - END : f);   // voice frame -> [0, END)

// ----------------------------------------------------------------- SLOW MOTION (pure time remaps, identity outside the windows)
// rate(f) = 1 - dip (slow) + bump (compensation). Ev: [slow a, b, depth, comp a, comp b]; compensation BEFORE (world runs ahead,
// then the slow-mo pays it back: last block lands at 0.3x) or AFTER (100 TONS: 0.25x, then the pull-out catches up).
const EV = [[1036, 1052, 0.7, 996, 1032], [1618, 1640, 0.75, 1642, 1672]];
const bumpF = (f, a, b) => (f <= a || f >= b ? 0 : Math.sin(Math.PI * (f - a) / (b - a)) ** 2);
const dipF = (f, a, b) => sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
const SFT = (() => { const N0 = 990, N1 = 1680, sub = 8;
  const area = (fn) => { let s = 0; for (let f = N0; f < N1; f += 1 / sub) s += fn(f) / sub; return s; };
  const K = EV.map(([a, b, d, c0, c1]) => (area((f) => d * dipF(f, a, b)) / area((f) => bumpF(f, c0, c1))));
  const rate = (f) => { let r = 1; EV.forEach(([a, b, d, c0, c1], i) => { r += K[i] * bumpF(f, c0, c1) - d * dipF(f, a, b); }); return r; };
  const t = [N0]; let v = N0; for (let f = N0; f < N1; f++) { for (let j = 0; j < sub; j++) v += rate(f + (j + 0.5) / sub) / sub; t.push(v); }
  const res = N1 - v; return { N0, N1, t, res, rate }; })();
const SF = (f) => { if (f <= SFT.N0 || f >= SFT.N1) return f; const i = Math.floor(f - SFT.N0), k = f - SFT.N0 - i;
  const v = lerp(SFT.t[i], SFT.t[i + 1], k); return v + SFT.res * sm(SFT.N0, SFT.N1, f); };   // residual drift spread out -> SF(N1) = N1
const SLOWK = (f) => cl(1 - SFT.rate(f));

// ----------------------------------------------------------------- camera (keyed segments, slerped look, hold arcs, periodic drift)
const ARC = (i) => (i % 2 ? 1 : -1) * 0.12 * D2R, PUSH = 0.07;
function camTrack(keys) {
  const st = (k, f) => (typeof k[1] === "function" ? k[1](f) : k[1]);
  // (r2) creep on holds / linear segments (arc around the look point + push) is BAKED into the segment's end key, so the next
  // segment starts exactly where this one ended (r1 applied it per segment and snapped back -> jump frames at every such key).
  const bake = (s, arc, push) => { let pos = L3(s.pos, s.look, push); const ox = pos[0] - s.look[0], oz = pos[2] - s.look[2], c = Math.cos(arc), sn = Math.sin(arc);
    pos = [s.look[0] + ox * c - oz * sn, pos[1], s.look[2] + ox * sn + oz * c]; return { ...s, pos }; };
  for (let i = 0; i + 1 < keys.length; i++) { const a = keys[i], b = keys[i + 1], n = b[0] - a[0];
    if ((b[2] === "linear" || b[2] === "hold") && n >= 12 && b[0] < END) { const s0 = b[1], arc = ARC(i) * Math.min(n, 60), push = PUSH * Math.min(1, n / 40);
      b[1] = (f) => bake(typeof s0 === "function" ? s0(f) : s0, arc, push); } }
  const dA = new THREE.Vector3(), dB = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();
  return (f) => {
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1]; let s;
    if (!b || f < a[0]) s = { ...st(a, f) };
    else {
      const en = b[2] || "inOutSine", e = en === "hold" || en === "lin" ? ease.linear : en === "burst" ? BURST : ease[en] || en;
      const t = e(cl((f - a[0]) / (b[0] - a[0]))), A = st(a, f), B = st(b, f), p = L3(A.pos, B.pos, t);
      p[1] += Math.sin(Math.PI * t) * (b[3] || 0);
      dA.set(A.look[0] - A.pos[0], A.look[1] - A.pos[1], A.look[2] - A.pos[2]); dB.set(B.look[0] - B.pos[0], B.look[1] - B.pos[1], B.look[2] - B.pos[2]);
      const la = dA.length(), lb = dB.length(); dA.normalize(); dB.normalize();
      if (dA.dot(dB) < -0.999) dB.x += 0.02;
      qa.setFromUnitVectors(dA, dB.normalize()); q.identity().slerp(qa, t); const d = dA.clone().applyQuaternion(q).multiplyScalar(lerp(la, lb, t));
      s = { pos: p, look: [p[0] + d.x, p[1] + d.y, p[2] + d.z], fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) };
    }
    // calm drift, PERIODIC over END (integer cycles) so the loop closes exactly
    const fw = wrap(f), th = (0.8 * Math.sin(TAU * 6 * fw / END) + 0.2 * Math.sin(TAU * 16 * fw / END + 1.3)) * D2R;
    { const dx = s.look[0] - s.pos[0], dz = s.look[2] - s.pos[2], dh = Math.hypot(dx, dz) || 1, k = Math.min(dh, 20) / dh, cx = s.pos[0] + dx * k, cz = s.pos[2] + dz * k;
      const ox = s.pos[0] - cx, oz = s.pos[2] - cz, c = Math.cos(th), sn = Math.sin(th), small = s.fov > 80 ? 0.35 : 1;   // ultra-wide near a piece: less bob
      s.pos = [cx + ox * c - oz * sn, s.pos[1] + 0.02 * small * Math.sin(TAU * 13 * fw / END + 0.7), cz + ox * sn + oz * c]; }
    return s;
  };
}
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
/** "burst" camera move (stories/pisa.js): 3-frame acceleration, then an exponential settle - never a one-frame jump */
const BURST = (() => { const n = 400, tab = new Float32Array(n + 1); let acc = 0; const v = (t) => (t < 0.1 ? t / 0.1 : Math.exp(-(t - 0.1) * 5.5));
  for (let i = 0; i <= n; i++) { tab[i] = acc; acc += v(i / n) / n; } for (let i = 0; i <= n; i++) tab[i] /= acc; return (t) => tab[Math.round(cl(t) * n)]; })();
// ship-local -> world (bow = local +Z, yaw = rotation.y)
const shipW = (fn, f, lx, ly, lz) => { const s = fn(f), c = Math.cos(s.yaw), n = Math.sin(s.yaw); return [s.pos[0] + lx * c + lz * n, s.pos[1] + ly, s.pos[2] - lx * n + lz * c]; };
const TUD_DECK = [0.7, 0.92, -2.4];   // Tudor's spot on brig A's deck (local)

export async function build({ scene, look, camera, renderer, w, h, overlay }) {
  const LAY = overlay || scene;
  const words = await (await fetch("/shorts_ice_words.json")).json(), talk = await (await fetch("/shorts_ice_talk.json")).json();
  globalThis.__DIO = true;
  // ================================================================ world, effects, cast
  const W = buildIceWorld(scene, look, { renderer, w, h });
  const FX = makeIceFX(scene, LAY, { renderer });
  const IC = makeIceCast(scene, { words, talk });
  const cast = IC.cast.filter((p) => p.name !== "horse" && p.anchor);
  const X = {}, kid = null, crowd = []; globalThis.__CH = { X, kid, crowd };
  const groundAt = (x, z) => W.heightAt(x, z);
  const shipDeckA = (f) => { const p = shipW(SA, f, ...TUD_DECK); return { x: p[0], y: p[1], z: p[2] }; };
  const ctxBase = { groundAt, W: (sf) => SF(sf) / 30, shipA: shipDeckA };
  const where = (n, f) => IC.where(n, wrap(f), ctxBase);
  const head = (n, f, dy = 1.45) => { const p = where(n, f); return p ? [p[0], p[1] + dy, p[2]] : [0, 1.5, 46]; };

  // ---- story props
  const HB = FX.heroBlock, CR = FX.crate;
  const MART_ICE = [41.0, 0.05, 43.3];
  const prop = (o) => { o.visible = false; scene.add(o); return o; };
  const mk = (geo, col, r = 0.6, m = 0) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m })); o.castShadow = true; return o; };
  const HP = {   // hand props named by icecast holds()
    saw: prop((() => { const g = new THREE.Group(); const bl = mk(new THREE.BoxGeometry(0.9, 0.16, 0.015), "#c8ccd2", 0.3, 0.9); bl.position.x = 0.45; g.add(bl); const hd = mk(new THREE.BoxGeometry(0.16, 0.22, 0.05), "#7a4a26", 0.7); g.add(hd); return g; })()),
    iceBlock: prop(FX.iceBlock(0.38)),
    coins: prop(FX.coin()),
    fruit: prop(mk(new THREE.SphereGeometry(0.11, 16, 12), "#f28a1a", 0.45)),
    list: prop(mk(new THREE.BoxGeometry(0.3, 0.4, 0.01), "#f2ead6", 0.9)),
    glass1: prop(mk(new THREE.CylinderGeometry(0.07, 0.055, 0.18, 14), "#cfe9f4", 0.08)), glass2: prop(mk(new THREE.CylinderGeometry(0.07, 0.055, 0.18, 14), "#cfe9f4", 0.08)), glass3: prop(mk(new THREE.CylinderGeometry(0.07, 0.055, 0.18, 14), "#cfe9f4", 0.08)),
  };
  // ---- signs IN the world (numbers live on the board, not as floating text): [text, opts, [x, y|null, z], rotY, pop f, hide f]
  const SIGNS = [
    ["BOSTON · 1806", { postH: 3.95 }, [1.1, null, 42.0], 0.0, 74, 172],   // (r4) above the hero block, never behind it
    ["23", { w: 0.7, h: 0.5, posts: 1, postH: 1.05, paint: "#f2c14e" }, [-2.6, null, 46.0], 0.5, 190, 208],
    ["MARTINIQUE", { paint: "#bfe9ff" }, [-28.4, null, -15.2], 0.9, 316, 340],
    ["3 WEEKS LATER", { h: 0.55 }, [36.0, null, 43.7], -0.2, 456, 560],
    ["-$4,500", { h: 0.6, paint: "#d8382a", stencil: true }, [35.9, null, 42.45], 1.19, 609, 627],
    ["1812", { paint: "#f5ead2" }, [-57.0, null, -3.0], 0.2, 629, 684],
    ["×3", { w: 1.1, h: 0.62, posts: 1, paint: "#f2c14e" }, [-34.0, null, 36.6], 0.6, 1247, 1272],
    ["1833", {}, [-27.3, null, -26.4], -0.75, 1438, 1520],
    ["100 TONS", { paint: "#bfe9ff", posts: 1, postH: 0.04, w: 1.55, h: 0.5 }, [32.75, groundAt(32.6, -41.6) + 1.62, -41.6], Math.PI / 2, 1621, 1690],   // (r4) on the crate lid edge, facing the lens
    ["ICE KING", { paint: "#f2c14e" }, [-3.9, null, 44.2], 0.85, 1767, 1886],
  ].map(([t, o, p, ry, f0, f1]) => { const g = FX.sign(t, o); g.position.set(p[0], p[1] ?? groundAt(p[0], p[2]), p[2]); g.rotation.y = ry; scene.add(g); return { g, f0, f1 }; });
  // "4 MONTHS" + calendar + the 180 TONS crate ride on brig B's deck
  const SB4 = FX.sign("4 MONTHS", { w: 1.15, h: 0.42, posts: 1, postH: 0.12, paint: "#f2c14e" }); scene.add(SB4);
  const C180 = new THREE.Group(); scene.add(C180); C180.visible = false;
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const x = cv.getContext("2d"); x.fillStyle = "#b98652"; x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 4; i++) { x.fillStyle = ["#c4925c", "#ab7a48", "#bd8a56", "#a97646"][i]; x.fillRect(0, i * 64 + 2, 512, 60); x.fillStyle = "rgba(60,30,10,0.5)"; x.fillRect(0, i * 64, 512, 3); }
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${i % 2 ? "90,52,24" : "220,180,130"},0.18)`; x.beginPath(); const yy = Math.random() * 256; x.moveTo(0, yy); x.lineTo(512, yy + (Math.random() - 0.5) * 8); x.stroke(); }
    x.fillStyle = "rgba(30,40,70,0.85)"; x.font = "900 70px Impact, 'Segoe UI Black', sans-serif"; x.textAlign = "center"; x.fillText("TUDOR ICE", 256, 150);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const wood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 1.3), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 })); wood.castShadow = wood.receiveShadow = true; wood.position.y = 0.475; C180.add(wood);
    for (const [ix, sz] of [[-0.45, 0.3], [0.4, 0.28]]) { const ib = FX.iceBlock(sz); ib.position.set(ix, 0.86, 0.05); ib.rotation.y = ix; C180.add(ib); }
    for (const y of [0.12, 0.83]) { const b = mk(new THREE.BoxGeometry(1.94, 0.09, 1.34), "#5a3a22", 0.8); b.position.y = y; C180.add(b); }
    const sg = FX.sign("180 TONS", { h: 0.5, posts: 1, postH: 0.95, paint: "#f2c14e" }); sg.position.set(-0.5, 0.25, 0); /* (r4) clear of the mast */ C180.add(sg); C180.userData.sign = sg; }
  // coin stack (king) + purse on the Martinique jetty
  FX.coinPurse.position.set(39.0, 0.05, 43.7); FX.tag.position.set(40.1, 1.45, 43.5);
  FX.coinStack.position.set(-2.9, 0, 47.6);
  FX.fruit.position.set(SPOT.crate[0], 0, SPOT.crate[1]); FX.fruit.rotation.y = -0.15;
  FX.qmark.position.set(-0.7, 0, 47.6); FX.snowSign.position.set(-0.3, 0, 45.9); FX.snowSign.rotation.y = 0.5;
  // (r2) "a pile of free sawdust": a curly gold heap + FREE tag in front of Tudor (gone under the loop scarf)
  const HEAP = new THREE.Group(); HEAP.visible = false; HEAP.position.set(-0.75, 0, 47.35); scene.add(HEAP);
  { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d"); x.fillStyle = "#d9a64a"; x.fillRect(0, 0, 256, 256);
    let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000; i++) { const c = r(); x.fillStyle = c < 0.3 ? "rgba(150,96,36,0.7)" : c < 0.7 ? "rgba(240,196,110,0.8)" : "rgba(255,232,170,0.8)"; x.fillRect(r() * 256, r() * 256, 1 + r() * 1.5, 1 + r() * 1.5); }   // (r4) fine grain
    for (let i = 0; i < 500; i++) { const c = r(); x.strokeStyle = c < 0.4 ? "rgba(160,104,40,0.55)" : "rgba(255,226,160,0.6)"; x.lineWidth = 0.8 + r() * 0.8; x.beginPath(); const a = r() * 7; x.arc(r() * 256, r() * 256, 1.5 + r() * 2.5, a, a + 1.2 + r() * 1.5); x.stroke(); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 1.5);
    const g = new THREE.SphereGeometry(0.62, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const n = 1 + 0.06 * Math.sin(X * 23 + Z * 17) + 0.05 * Math.sin(Z * 31 - X * 11); p.setXYZ(i, X * n, Y * 0.62 * n, Z * n); }
    g.computeVertexNormals();
    const hm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.5, color: "#ffe2a6", roughness: 0.9 })); hm.castShadow = hm.receiveShadow = true; HEAP.add(hm);
    // (r4) flat curled flakes (thin bands, not noodles) + fine grain
    const curl = new THREE.TorusGeometry(0.018, 0.0035, 3, 10, 3.6); curl.scale(1, 1, 3.2); const cm2 = new THREE.MeshStandardMaterial({ color: "#eab85c", roughness: 0.55, side: THREE.DoubleSide });
    const ins = new THREE.InstancedMesh(curl, cm2, 420); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const surf = (rr) => Math.max(0, 0.38 * (1 - (rr / 0.66) ** 2));
    for (let i = 0; i < 420; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.7; e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
      m4.compose(V(Math.cos(a) * rr, surf(rr) + 0.005, Math.sin(a) * rr), q, V(1, 1, 1).multiplyScalar(0.7 + r() * 0.7)); ins.setMatrixAt(i, m4); ins.setColorAt(i, new THREE.Color().setHSL(0.1 + r() * 0.03, 0.62, 0.5 + r() * 0.2)); }
    ins.castShadow = true; HEAP.add(ins);
    const grain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.009, 0.004, 0.006), new THREE.MeshStandardMaterial({ color: "#f0c878", roughness: 0.8 }), 2600);
    for (let i = 0; i < 2600; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.74; e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
      m4.compose(V(Math.cos(a) * rr, surf(rr) + 0.004, Math.sin(a) * rr), q, V(1, 1, 1).multiplyScalar(0.6 + r())); grain.setMatrixAt(i, m4); grain.setColorAt(i, new THREE.Color().setHSL(0.09 + r() * 0.04, 0.55, 0.45 + r() * 0.3)); }
    HEAP.add(grain);
    const fs = FX.sign("FREE", { w: 0.8, h: 0.4, posts: 1, postH: 0.55, paint: "#c0392b" }); fs.position.set(0.05, 0.2, 0.15); fs.rotation.y = 0.55; HEAP.add(fs); HEAP.userData.sign = fs; }
  // (r3) "cuts ice": a block pops free of the pond (then it is in Tudor's hand)
  const POP = FX.iceBlock(0.38); POP.visible = false; scene.add(POP);
  // (r3) Calcutta: a blue block is dug out of the sawdust and held up in a cold flare
  const DUG = FX.iceBlock(0.46); DUG.visible = false; scene.add(DUG);
  const GLOW = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(235,250,255,1)"); g.addColorStop(0.25, "rgba(160,220,255,0.55)"); g.addColorStop(1, "rgba(120,200,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.visible = false; scene.add(sp); return sp; })();
  // (r2) the Calcutta reveal: a cold sparkle from the opening crate on the merchants' faces
  const SPARK = new THREE.PointLight("#bfe9ff", 0, 7, 1.5); SPARK.position.set(32.75, 1.1, -40.9); scene.add(SPARK);

  // ================================================================ camera plan (voice frames)
  // r3: NO hard cuts. Place changes are real flights (>= 30 f, high arcs; 4 of them pass the brass board edge + garden),
  // one newspaper object wipe (the paper flies at the lens) and the loop scarf. Never a covered frame on a key word.
  const WIPES = [];
  const HOOK0 = S([-2.56, 0.38, 48.7], [1.8, 1.95, 43.2], 100);        // OPENING = LOOP END transform (0.5 beside Tudor + giant block, sun upper right)
  const orbit = (n, f0, f1, a0, a1, r, y, lookY, fov = 100, f) => { const c = where(n, f) || [-1.8, 0, 46.5], a = lerp(a0, a1, sm(f0, f1, f)) * D2R;
    return S([c[0] + r * Math.sin(a), c[1] + y, c[2] + r * Math.cos(a)], [c[0] - 0.6 * Math.sin(a), c[1] + lookY, c[2] - 0.6 * Math.cos(a)], fov); };
  const SHIPWAVE = (f) => { const t = shipW(SA, f, ...TUD_DECK); return S(shipW(SA, f, 5.2, 1.9, 0.8), [t[0], t[1] + 1.2, t[2]], 50); };
  const ARRDECK = (f) => S(shipW(SA, f, 1.25, 1.22, -4.0), shipW(SA, f, 0.2, 1.75, 3.5), 100);
  const SHO = { f0: 1104, dur: 36 };
  const SHAV = (f) => { const p = FX.shavingAt(SF(f), SHO), q = FX.shavingAt(SF(f) + 4, SHO), r0 = FX.shavingAt(SF(f) - 4, SHO);
    const dx = q.x - r0.x, dz = q.z - r0.z, dl = Math.hypot(dx, dz) || 1; return S([p.x - dx / dl * 10.0, p.y + 6.0, p.z - dz / dl * 10.0], [q.x, q.y - 1.0, q.z], 50); };
  const CALBOW = S([-31.2, 1.75, -23.4], [-26.8, 1.35, -30.0], 66);   // quay: Tudor + the loaded brig + 1833 sign
  const CALFOL = (f) => S(shipW(SB, f, -6.6, 2.9, -0.4), shipW(SB, f, -0.4, 1.15, -0.25), 62);   // beside the brig: calendar + crate with 4 MONTHS, open water   // over the stern: calendar + 4 MONTHS + crate + open water
  const KING = (f) => orbit("tudor", 1700, 1780, -122, -76, 2.8, 0.78, 1.3, 100, f);
  const PRISON = S([-59.4, 1.25, -4.6], [-60.0, 0.85, -8.2], 46);
  const HX = (f) => where("horse", f)?.[0] ?? (SPOT.pondHorse[0] - 1.5);
  const HORSE = (f) => { const x = HX(Math.min(f, 1240)); return S([x + 3.4, 0.5, 27.0], [x - 0.4, 1.25, 30.1], 74); };   // knee height beside the hooves, tracking
  const EDGE = (pos, look, fov = 50) => S(pos, look, fov);   // high pull-out: brass board edge in front, garden beyond
  const cam = camTrack([
    [0, HOOK0],                                                                 // HOOK: 0.5 knee height beside Tudor, fast push-in
    [34, S([-1.9, 0.42, 47.9], [0.4, 2.0, 43.2], 96), "outCubic"],
    [58, S([-1.6, 0.6, 47.4], [2.2, 1.7, 42.8], 90), "inOutSine"],
    [90, S([-0.4, 1.2, 51.4], [-0.35, 1.38, 46.4], 64), "inOutSine", 0.4],   // LAUGH: Tudor frame-left, 3 Bostoners right, low horizon
    [150, S([-0.5, 1.2, 51.1], [-0.35, 1.38, 46.4], 62), "hold"],
    [174, S([-0.9, 1.6, 49.6], [-1.8, 1.45, 46.5], 50), "inOutSine"],          // TUDOR 23: face CU
    [196, S([-0.95, 1.58, 49.3], [-1.8, 1.45, 46.5], 48), "hold"],
    [244, S([-38.9, 1.25, 39.4], [-42.0, 0.85, 37.9], 50), "smoother", 7],     // (r4) one slow high arc -> CUTS ICE: medium on Tudor sawing, block pops free
    [262, S([-39.0, 1.24, 39.35], [-42.0, 0.85, 37.9], 49), "hold"],
    [288, S([-24.9, 1.75, -14.1], [-32.2, 1.2, -18.6], 54), "smoother", 16],   // flight -> buys a ship (quay, whole BOSTON sign)
    [296, S([-25.0, 1.74, -14.25], [-32.2, 1.2, -18.6], 53), "hold"],
    [306, SHIPWAVE, "inOutSine"],                                               // waves from the ship (follow)
    [318, SHIPWAVE, "hold"],
    [352, S([-28.3, 1.5, -20.3], [-30.0, 1.1, -24.0], 46), "smoother", 4],    // NO JOKE: newsboy + the whole paper
    [382, S([-28.4, 1.48, -20.6], [-30.0, 1.1, -24.0], 44), "hold"],
    [394, S([-27.9, 1.75, -22.2], [-30.2, 0.9, -26.6], 46), "inOutSine"],      // SLIPPERY: side move, Tudor slips behind
    [448, S([-31.0, 1.75, -22.0], [-29.6, 0.9, -26.8], 46), "lin"],
    [449, ARRDECK, "lin"],                                                      // (the newspaper flies into the lens) ARRIVE: 0.5 on deck
    [486, ARRDECK, "hold"],
    [516, S([43.2, 1.52, 50.8], [47.3, 1.1, 46.5], 50), "burst"],              // the EMPTY shed
    [538, S([43.5, 1.47, 50.4], [47.3, 1.1, 46.5], 48), "hold"],
    [556, S([44.3, 1.15, 44.05], [41.0, 0.4, 43.3], 40), "inOutSine"],       // IT MELTS: the block, edges + puddle, Tudor behind
    [578, S([44.1, 1.13, 44.0], [41.0, 0.45, 43.3], 38), "hold"],
    [592, S([41.9, 1.2, 45.3], [38.5, 1.0, 43.3], 44), "inOutSine"],          // $4,500: eye-level medium, defeat + coins out of the purse
    [612, S([41.75, 1.2, 45.15], [38.5, 1.0, 43.3], 42), "hold"],
    [640, S([-59.8, 5.2, 4.5], [-60.0, 1.1, -7.0], 50), "smoother", 10],      // (r4) flight -> high in FRONT of the prison (clear of all walls)
    [656, S([-59.35, 1.2, -3.5], [-60.0, 0.6, -8.2], 44), "inOutSine"],     // down to the bars from outside (door slams 646-655)
    [686, S([-58.7, 1.5, -1.3], [-60.0, 0.65, -8.1], 42), "linear"],         // pull back from the bars
    [714, S([5.4, 1.7, 43.0], [2.4, 0.6, 46.6], 46), "smoother", 18],         // flight -> FRUIT (crate, Tudor behind)
    [740, S([5.3, 1.65, 43.3], [2.4, 0.6, 46.6], 44), "hold"],
    [752, S([4.3, 1.15, 44.1], [2.6, 0.8, 46.6], 38), "inOutSine"],           // (r4) ROTS: fruit sharp in front, Tudor gagging behind
    [768, S([4.25, 1.14, 44.15], [2.6, 0.8, 46.6], 36), "hold"],
    [786, S([2.0, 1.45, 48.8], [-1.2, 1.4, 46.8], 44), "inOutSine"],          // WAIT: eye-level medium, Tudor freezes + scratches his head
    [836, S([1.8, 1.44, 48.7], [-1.2, 1.4, 46.8], 42), "hold"],
    [858, S([0.5, 1.75, 52.6], [0.0, 1.35, 45.6], 54), "inOutSine", 0.4],    // (r4) NO COLD: Tudor left, block right - never overlapping
    [886, S([0.45, 1.74, 52.45], [0.0, 1.35, 45.6], 52), "hold"],
    [916, S([0.9, 2.9, 53.0], [0.6, 1.25, 45.0], 50), "inOutSine"],          // WARM AIR: arrows hit the bare block, drips
    [946, S([0.85, 2.85, 52.8], [0.6, 1.25, 45.0], 48), "hold"],
    [962, S([3.5, 2.9, 49.0], [3.0, 0.5, 46.0], 40), "inOutSine"],            // COOLER: slight top-down
    [978, S([3.5, 2.85, 48.9], [3.0, 0.5, 46.0], 40), "hold"],
    [992, S([5.9, 2.3, 51.4], [1.4, 0.95, 47.0], 60), "inOutSine"],            // (r4) STACKS: all 6 blocks forming + Tudor's knowing grin
    [1040, S([3.0, 1.45, 50.0], [3.0, 1.0, 46.0], 40), "inOutSine"],
    [1062, S([3.1, 1.3, 49.4], [3.0, 0.95, 46.0], 38), "inOutSine"],
    [1100, S([3.2, 1.35, 48.6], [3.0, 1.0, 46.0], 36), "linear"],
    [1132, S([-48.6, 3.0, 9.2], [-52.4, 0.9, 7.3], 50), "smoother", 8],    // (r4) slow high arc -> FREE TRASH: Tudor presents the sawmill heap
    [1150, S([-48.7, 2.95, 9.15], [-52.4, 0.9, 7.3], 49), "hold"],
    [1180, HORSE, "smoother", 8],                                               // flight -> HORSE: knee height, blade cutting the grid
    [1222, HORSE, "hold"],
    [1254, S([-37.2, 5.2, 25.0], [-37.0, 0.7, 31.4], 50), "inOutSine"],        // crane to ~40 deg: the grid, x3
    [1266, S([-37.2, 5.25, 24.9], [-37.0, 0.7, 31.4], 49), "hold"],
    [1300, S([44.0, 1.9, -14.2], [52.9, 1.45, -12.4], 46), "smoother", 16],   // flight -> PORTS: sideways dolly, door pops on each city
    [1306, S([44.0, 1.9, -12.6], [52.9, 1.45, -11.2], 46), "lin"],
    [1324, S([44.0, 1.9, -0.6], [52.9, 1.45, 0.8], 46), "lin"],
    [1345, S([44.0, 1.9, 11.4], [52.9, 1.45, 12.8], 46), "lin"],
    [1358, S([44.3, 1.85, 13.6], [52.9, 1.45, 13.6], 46), "outCubic"],
    [1380, S([50.1, 1.6, 16.3], [52.9, 1.4, 13.9], 50), "inOutSine"],         // cold drinks: drinker CU
    [1410, S([50.2, 1.6, 16.1], [52.9, 1.4, 13.9], 48), "hold"],
    [1462, CALBOW, "smoother", 10],                                             // (r4) one slow arc -> CALCUTTA departure (quay)
    [1500, S([-31.0, 1.75, -23.2], [-26.8, 1.35, -30.0], 64), "hold"],
    [1534, CALFOL, "smoother", 8],                                              // over the stern of the brig on open water
    [1574, CALFOL, "hold"],
    [1602, S([37.9, 1.75, -41.95], [32.6, 1.15, -41.8], 60), "smoother", 3],   // (r4) CALCUTTA: merchants | crate opening TO the lens | Tudor + 100 TONS
    [1640, S([37.8, 1.74, -41.95], [32.6, 1.15, -41.8], 59), "hold"],
    [1664, S([37.4, 1.7, -41.95], [32.6, 1.2, -41.8], 56), "inOutSine"],       // the dug-out block, all faces (hold >= 1 s)
    [1704, KING, "smoother", 22],                                               // flight -> KING
    [1780, KING, "hold"],
    [1800, S([0.6, 0.95, 50.0], [-1.0, 0.45, 47.2], 34), "inOutSine"],        // SAWFREE: 70 mm on the gold heap, coins at Tudor's feet
    [1832, S([0.5, 0.93, 49.8], [-1.0, 0.45, 47.2], 32), "linear"],
    [1858, S([-3.6, 0.7, 49.9], [1.6, 1.7, 44.0], 72), "inOutSine"],         // Tudor + the free heap ...
    [1884, HOOK0, "inOutSine"],                                                 // ... exactly the opening transform; scarf covers the swap
    [END, HOOK0, "hold"],
  ]);
  const kicks = [{ f: 655, amp: 0.02 }, { f: 1038, amp: 0.012 }, { f: 1621, amp: 0.012 }];
  const punches = [{ f: 31, k: -0.08, len: 18 }, { f: 1621, k: -0.1, len: 30 }, { f: 1735, k: -0.08, len: 20 }];
  const rigV = (fv) => { const f = wrap(fv), s = cam(f); let dy = 0, dr = 0, pf = 0;
    for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 9) { const a = k.amp * Math.pow(1 - d / 9, 2) * (d % 2 ? -1 : 1); dy += a; dr += a * 20; } }
    for (const p of punches) { const d = f - p.f; if (d >= 0 && d < 200) pf += p.k * (d < 3 ? d / 3 : Math.exp(-(d - 3) / p.len)); }
    return { ...s, pos: [s.pos[0], s.pos[1] + dy, s.pos[2]], fov: s.fov * (1 + pf), roll: s.roll + dr }; };

  // ================================================================ DOF windows (voice frames)
  const rackP = (A, B, r0, r1) => (f) => L3(typeof A === "function" ? A(f) : A, typeof B === "function" ? B(f) : B, s5((f - r0) / (r1 - r0)));
  const paperAt = (f) => { const p = where("newsboy", f); return p ? [p[0] + 0.25, p[1] + 0.95, p[2] + 0.35] : [-30, 1.0, -24]; };
  const CUF = [   // [a, b, focus(f), range k, min band]  (macro / rack windows: blur ON the word)
    [338, 378, rackP((f) => head("newsboy", f), paperAt, 351, 361), 0.1, 0.25],    // boy -> paper ("no joke")
    [556, 590, rackP([41.0, 0.5, 43.75], (f) => head("tudor", f), 576, 586), 0.1, 0.25],   // melting ice -> Tudor ("Tudor loses")
    [744, 778, () => [3.0, 0.5, 46.0], 0.22, 0.45],                               // (r4) the rotten fruit (+ fly) sharp, Tudor soft behind
    [850, 888, (f) => (f < 862 ? rackP([-1.8, 1.5, 46.5], [1.2, 1.5, 45.3], 843, 854)(f) : rackP([1.2, 1.5, 45.3], [-1.8, 1.5, 46.5], 866, 874)(f)), 0.1, 0.25],   // Tudor -> ice -> Tudor on "cold"
    [1040, 1108, rackP([3.0, 1.1, 46.55], [2.9, 0.75, 46.45], 1092, 1103), 0.08, 0.2],   // crate -> ice core ("sawdust")
    [1790, 1832, () => [-0.75, 0.35, 47.35], 0.12, 0.3],                          // the golden sawdust heap
  ];
  const CHR = [   // character shots: subject sharp, background soft
    [86, 172, () => head("tudor", 120)], [174, 208, () => head("tudor", 190)], [214, 266, () => head("tudor", 250), 3.6], [266, 298, () => head("tudor", 280)],
    [302, 330, (f) => head("tudor", f)], [450, 486, (f) => head("tudor", f), 3.6], [492, 552, (f) => head("merchantM", f)], [600, 627, (f) => head("tudor", f)],
    [628, 684, () => [-60, 1.3, -8.2]], [690, 740, () => head("tudor", 710)], [792, 842, () => head("tudor", 800), 3.6], [950, 976, () => head("tudor", 960)],
    [1136, 1150, () => head("tudor", 1140)], [1366, 1426, () => head("drinker3", 1390)],
    [1430, 1500, () => head("tudor", 1460), 3.6], [1596, 1672, () => [32.6, 1.2, -41.6], 3.0], [1176, 1224, (f) => [HX(f), 1.0, 30.0], 3.0], [1704, 1782, () => head("tudor", 1730), 3.6], [1834, 1872, (f) => head("tudor", f)],
  ];
  const cuK = (f) => { let k = 0, P = null, rk = 0.07, mn = 0.12; for (const [a, b, fn, r = 0.07, m = 0.12] of CUF) { const wv = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (wv > k) { k = wv; P = fn(f); rk = r; mn = m; } } return { k, P, rk, mn }; };
  const chK = (f) => { let k = 0, P = null, bo = 4.2; for (const [a, b, fn, o = 4.2] of CHR) { const wv = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (wv > k) { k = wv; P = fn(f); bo = o; } } return { k, P, bo }; };
  const BS = () => (globalThis.innerHeight || 1280) / 1280;

  // ================================================================ light
  const LOOKO = { sunAz: 128, sunEl: 36, sunI: 4.4, exposure: 1.02, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.6 } };
  const lookAt = () => { const L = outdoorLook({ preset: "day", over: LOOKO }); L.over.grade = { ...L.over.grade, sat: (L.over.grade?.sat ?? 1.09) + 0.08, coolLo: (L.over.grade?.coolLo ?? 0.09) + 0.05, warmHi: (L.over.grade?.warmHi ?? 0.32) + 0.04 };
    L.over.envI = (L.over.envI ?? 0.85) - 0.2; return L; };   // (r2) sat +0.08; (r4) lookcheck: exposure -0.1, envI -0.2, coolLo +0.05, warmHi +0.04
  const _hd = V(), _hv = V();
  const API = {
    rig: rigV, lookAt,
    timeAt: (f) => wrap(f) / 30,
    shadowFocus: (f) => { const r = rigV(f); return [r.look[0], Math.max(0, r.look[1] - 1), r.look[2]]; },
    shadowRadius: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look); return cl(d * 1.1, 8, 110); },
    dofAt: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look), c = cuK(f), hh = chK(f);
      if (c.k >= hh.k && c.k > 0 && c.P) { const fd = hyp3(r.pos, c.P); return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(c.mn, fd * c.rk), c.k), bokeh: lerp(0, 6.2, c.k) * BS() }; }
      if (hh.k > 0 && hh.P) { const fd = hyp3(r.pos, hh.P); return { focus: lerp(d, fd, hh.k), range: lerp(Math.max(4, d * 0.3), Math.max(1.6, fd * 0.2), hh.k), bokeh: lerp(0, hh.bo, hh.k) * BS() }; }
      return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 }; },
    mbAt: (f) => { const a = rigV(f - 1), b = rigV(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return lerp(Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)), 0.15, SLOWK(wrap(f))); },
    update(fv, cm) {
      const f = wrap(fv), sf = SF(f), t = sf / 30;
      sunPath(look, f, [[0, 128, 36, 1, 0]]);
      // ---- board
      const r = rigV(fv), dLook = hyp3(r.pos, r.look);
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      W.update(sf, t, cm);
      W.prisonDoor.userData.set(f < 646 ? 1 : 1 - s5((f - 646) / 9) + (f >= 655 && f < 666 ? 0.04 * Math.exp(-(f - 655) / 3) * Math.sin((f - 655) * 1.6) : 0));
      W.martShed.userData.setOpen(f < 499 ? 0 : 1.02 * sm(499, 511, f) - 0.02 * sm(511, 520, f));
      W.pond.userData.setGrid(f < 1160 ? 0 : f < 1700 ? sm(1162, 1252, f) : 0);
      W.icehouses.forEach((ih, i) => { const O = [1306, 1324, 1345][i] - 3; ih.userData.setOpen(f < O ? 0 : f < 1700 ? Math.min(1, 1 - Math.exp(-(f - O) / 4) * Math.cos((f - O) * 0.35)) : 0); });
      // ---- hero block: on the dock (hook / explain / king / loop); a smaller "shipment" on the Martinique jetty for the melt
      const atMart = f >= 452 && f < 634;
      if (atMart) { HB.position.set(...MART_ICE); HB.scale.setScalar(0.34); HB.userData.setMelt(f < 558 ? 0 : 0.62 * sm(558, 584, sf) + 0.33 * sm(584, 620, sf)); }   // (r4) >= 50 % height gone on "melts away"
      else { HB.position.set(SPOT.heroBlock[0], 0, SPOT.heroBlock[1]); HB.scale.setScalar(1); HB.userData.setMelt(0); }
      HB.userData.setWet(f >= 890 && f < 960 ? sm(895, 940, f) : 0);
      HB.visible = true;
      FX.heat.visible = f >= 880 && f < 950; if (FX.heat.visible) FX.heat.set(sf);
      // ---- crate: cooler -> crate -> blocks -> sawdust on the hero dock; Calcutta shipment; final sawdust heap
      let crOn = false;
      // (r2) crate clock: the stacking runs ~25 f earlier ("stacks" @994), last block at ~1038 (slow-mo), pour unchanged
      const crT = (s) => (s < 955 ? s : s < 990 ? lerp(955, 1016, (s - 955) / 35) : s < 1052 ? lerp(1016, 1052, (s - 990) / 62) : s);
      if (f >= 905 && f < 1135) { CR.position.set(SPOT.crate[0], 0, SPOT.crate[1]); CR.scale.setScalar(1); FX.crateAt(crT(sf)); crOn = true; }
      else if (f >= 1575 && f < 1680) { CR.position.set(32.6, groundAt(32.6, -41.6), -41.6); CR.scale.setScalar(0.85); CR.rotation.y = Math.PI / 2; /* (r4) lid drops toward the lens */ FX.crateAt(1101); crOn = true;
        FX.crateFront.rotation.x = (Math.PI / 2 - 0.02) * (f < 1617 ? 0 : Math.min(1, ((sf - 1617) / 7) ** 2)); FX.crateHeat.visible = false; FX.crateShovel.visible = false; }
      else if (false) { CR.position.set(SPOT.crate[0], 0, SPOT.crate[1]); CR.scale.setScalar(1); CR.rotation.y = 0; FX.crateAt(1101); crOn = true; FX.crateHeat.visible = false; FX.crateShovel.visible = false; }
      CR.visible = crOn; if (!(f >= 1575 && f < 1680)) CR.rotation.y = 0;
      FX.shaving.userData.set(sf, SHO);
      SPARK.intensity = f >= 1617 && f < 1676 ? 9 * sm(1617, 1624, sf) * (1 - sm(1650, 1672, sf)) * (1 + 0.25 * Math.sin(f * 1.7)) : 0;
      { const on = f >= 228 && f < 248; POP.visible = on; if (on) { const u = sm(230, 240, sf), hop = Math.sin(Math.PI * cl((sf - 238) / 8)) * 0.18 * (sf > 238 ? 1 : 0);
          POP.position.set(SPOT.pondSaw[0] + 0.9, -0.3 + 0.42 * u + hop, SPOT.pondSaw[1] - 0.6); POP.rotation.set(0.2 * (1 - u), 0.4, 0.15 * Math.sin(sf * 0.7) * (1 - u)); } }
      { const on = f >= 1619 && f < 1700; DUG.visible = on; GLOW.visible = on && f >= 1622;
        if (on) { const u = s5((sf - 1621) / 16); DUG.position.set(32.8 + 1.1 * u, 0.9 + 0.32 * u + 0.03 * Math.sin(sf * 0.15), -41.75); DUG.rotation.set(0.1 * Math.sin(sf * 0.1), 0.3 + 0.4 * u, 0);
          GLOW.position.copy(DUG.position); const gk = sm(1622, 1628, sf) * (1 - 0.6 * sm(1640, 1670, sf)); GLOW.scale.setScalar(1.6 * gk * (1 + 0.08 * Math.sin(f * 1.3))); GLOW.material.opacity = gk;
          SPARK.position.copy(DUG.position); } }
      HEAP.visible = f >= 1785 && f < 1886; if (HEAP.visible) { const k = s5((f - 1785) / 10); HEAP.scale.set(k, k, k); HEAP.userData.sign.visible = f >= 1878; if (f >= 1878) HEAP.userData.sign.userData.set(f, 1879); }
      // ---- small props
      const show = (o, on) => { if (o.visible !== on) o.visible = on; };
      show(FX.fruit, f >= 680 && f < 776); if (FX.fruit.visible) FX.fruit.userData.set(sf, { rot0: 744, rot1: 758, fly0: 742, land: 755 });
      show(FX.qmark, f >= 786 && f < 846); if (FX.qmark.visible) FX.qmark.userData.set(sf, 790);
      show(FX.snowSign, f >= 846 && f < 900); if (FX.snowSign.visible) FX.snowSign.userData.set(sf, 869);
      show(FX.coinPurse, f >= 560 && f < 627); if (FX.coinPurse.visible) FX.coinPurse.userData.set(sf, 588);
      show(FX.tag, false);
      { const on = f >= 1680 && f < 1886; FX.coinStack.userData.set(on ? sm(1696, 1772, sf) : 0);
        if (f >= 1782) FX.coinStack.position.set(-1.45, 0, 47.2); else FX.coinStack.position.set(-2.9, 0, 47.6); }
      for (const S0 of SIGNS) { const on = f >= S0.f0 - 1 && f < S0.f1; S0.g.visible = on; if (on) S0.g.userData.set(f, S0.f0); }
      // brig B deck: 180 TONS crate, calendar + 4 MONTHS sign
      { const on = f >= 1428 && f < 1600; show(C180, on); if (on) { const s = SB(sf); C180.position.set(...shipW(SB, sf, 0.0, 0.92, 0.6)); C180.rotation.set(0, s.yaw + Math.PI / 2, 0);
          const sg = C180.userData.sign; sg.visible = f >= 1482; if (sg.visible) sg.userData.set(f, 1483); } }
      { const on = f >= 1500 && f < 1600; show(FX.calendar, on); show(SB4, on);
        if (on) { const s = SB(sf), p = shipW(SB, sf, -0.6, 0.92, -2.3), q = shipW(SB, sf, -0.75, 0.92, 0.6); FX.calendar.position.set(...p); FX.calendar.rotation.set(0, s.yaw + Math.PI * 1.5, 0); FX.calendar.userData.set(sf, 1530, 1570);
          SB4.position.set(...q); SB4.rotation.set(0, s.yaw - Math.PI / 2, 0); SB4.userData.set(f, 1549); } }
      // ---- pieces
      IC.act(sf, t, { ...ctxBase, cam: cm });
      for (const k of Object.keys(HP)) HP[k].visible = false; FX.newspaper.visible = false;
      for (const hd of IC.holds()) {
        if (hd.prop === "crown") continue;
        if (hd.prop === "newspaper") continue;
        if (hd.prop === "purse") continue;
        const key = hd.prop === "glass" ? "glass" + hd.piece.slice(-1) : hd.prop, o = HP[key]; if (!o) continue;
        o.visible = true; IC.handPos(hd.piece, hd.hand, o.position); o.rotation.set(0, IC.P[hd.piece].object.rotation.y, 0);
        if (key === "iceBlock") o.position.y -= 0.18;
      }
      // newspaper: snaps open in the newsboy's hand, flies at the lens (paper wipe)
      if (f >= 338 && f < 458) { const hp = IC.handPos("newsboy", "handA", _hv); const home = V(hp.x + 0.35, Math.max(hp.y - 0.1, 0.4), hp.z + 0.3);
        FX.newspaper.scale.setScalar(0.62); FX.newspaper.rotation.y = IC.P.newsboy.object.rotation.y; FX.newspaper.userData.set(sf, { open: 349, fly: 440, camera: cm, home }); FX.newspaper.visible = true;
        if (f >= 440) { FX.newspaper.lookAt(cm.position); }
        if (f >= 449) { const u = (f - 449) / 7, d = cm.getWorldDirection(V()), rt = V().crossVectors(d, cm.up).normalize(); FX.newspaper.position.copy(cm.position).addScaledVector(d, 0.3).addScaledVector(rt, -1.1 * u * u - 0.05 * u); FX.newspaper.lookAt(cm.position); } }
      // crown: falls onto the hat (local y 0 = hat top), stays until the loop swap
      { const on = f >= 1718 && f < LOOP_SWAP; FX.crown.visible = on; if (on) { IC.hatTop("tudor", FX.crown.position); FX.crown.userData.set(sf, 1735); FX.crown.rotation.y = IC.P.tudor.object.rotation.y; } }
      // ---- hero FX clock (drop period = END, scarf wipe from LOOP.scarfWipe)
      FX.update(f, cm);
      { const M = WIPES.find((m) => f >= m - 9 && f <= m + 7);   // transition wipes (cut at M) + the loop wipe (swap at LOOP_SWAP, clear before the seam)
        if (M) FX.scarfWipe(f, cm, { start: M - 9, mid: M, end: M + 7 }); else FX.scarfWipe(f, cm, { start: 1879, mid: 1887, end: 1895 }); }
    },
  };

  // ================================================================ LIGHT FX: sun flare, rim, planar mirror on the water
  const QS = new URLSearchParams(globalThis.location?.search || "");
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: WATER_Y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.65, f0: 0.05, fmax: 0.55, distort: 0.05, tint: "#e2f4ff", key: "rfIce" });
  const RIM = new RimLight(scene, { color: "#cfe0ff", intensity: 2.0, elev: -6 });
  let FL = null;
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); reflectFrame(renderer, QS.get("norf") ? [] : [RF], c); if (FL) FL.track(c, look); RIM.update(c, look, V(...API.shadowFocus(f))); };

  // engine frames -> voice frames
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, F - PRE, ...a) : v;
  // ---- DOF: focus the REAL head of the biggest piece (molasses v11 wrapper), sharp zone, range >= 3x near, blur off when empty
  const dofRaw = out.dofAt, _bx = new THREE.Box3(), _v = V();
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
    const f = wrap(F - PRE), c = cuK(f).k, hk = chK(f).k, mode = c >= hk ? "cu" : "chr", G = figsNow(), nr = camera.near;
    let focus = d.focus, R = d.range, bokeh = d.bokeh;
    if (mode === "cu") {
      const dF = Math.abs(dofRaw(F - 1).focus - d.focus) / Math.max(0.1, d.focus);
      if (dF < 0.01) { let best = null; for (const g of G) { const tol = Math.max(0.6, 0.3 * focus, 0.5 * g.H); if (Math.abs(g.z - focus) < tol && (!best || Math.abs(g.z - focus) < Math.abs(best.z - focus))) best = g; }
        if (best) { focus = best.z; R = Math.max(R, 0.6 * best.H); } }
      const P = cuK(f).P; if (P && !G.length) { _v.set(...P).project(camera); if (_v.z > 1 || Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.05) bokeh = 0; }
    } else {
      if (!G.length) bokeh = 0;
      else { const s = G.reduce((a, b) => (b.sz > a.sz ? b : a)); focus = s.z; R = Math.max(R, 0.6 * s.H);
        const D = G.filter((g) => g.sz >= 0.25 || g.sz >= 0.6 * s.sz);
        if (D.length > 1) { const z0 = Math.min(...D.map((g) => g.z)), z1 = Math.max(...D.map((g) => g.z)); focus = (z0 + z1) / 2; R = Math.max(R, ((z1 - z0) / 2 + 0.3 * s.H) / 0.4); } } }
    return { focus, range: Math.max(R, 3 * nr, 0.25), bokeh }; };
  const mbRaw = out.mbAt; out.mbAt = (F) => { const v = mbRaw(F), G = figsNow(); const big = G.length ? Math.max(...G.map((g) => g.sz)) : 0; const fv = wrap(F - PRE), ride = fv >= 1514 && fv < 1580 ? 0.25 : [[196, 246], [612, 658], [1100, 1134], [1410, 1464]].some(([a, b]) => fv >= a && fv < b) ? 0.4 : 1;   // (r2) ship-attached camera: the brig is static in frame, no smear
    return Math.min(0.38, ride * v * (1 - 0.75 * Math.min(1, Math.max(0, (big - 0.2) / 0.3)))); };
  out.post = (post) => {
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } else console.warn("CoC dead zone: shader anchor missing"); }
    if (!QS.get("nofl")) FL = addSunFlare(post, camera, { intensity: 0.8, rays: 0.7, ghosts: 0.6, veil: 0.06 });
    post.sunMesh.scale.setScalar(2.0); const u0 = post.update; post.update = (o) => { u0(o); post.sunMesh.material.color.multiplyScalar(2.5); post.rays.blendMode.opacity.value = 0.18 * (FL ? FL.near : 0); }; };
  globalThis.__ICE = { W, FX, IC, SF, rig: rigV };
  globalThis.__CAST = cast;
    return out;
}
