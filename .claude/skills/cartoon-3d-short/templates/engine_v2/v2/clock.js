// clock.js - Gothic clock tower (4 lit dials, belfry, spire), dial face, cast-iron clock movement, pendulum with a
// coin shelf, and the clock-room interior that sits INSIDE the tower at dial height (hide the tower shell while the
// camera is inside). Built for "Pocket Change" (Big Ben short, 2026-12-12); generic enough for any clock-tower story.
//   const T = clockTower({}); scene.add(T); T.userData.setTime(7.08); T.userData.setLit(k)
//   const room = clockRoom({}); room.position.set(0, T.userData.floorY, 0); room.userData.update(t, {...})
import * as THREE from "three";
import { M, MAT, Pool, rbox, rng, shadowAll, tint } from "./props.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const mesh = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };

// ------------------------------------------------------------------ dial texture (opal glass + iron tracery + numerals)
let _dialTex = null;
export function dialTexture() {
  if (_dialTex) return _dialTex;
  const S = 1024, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), C = S / 2;
  g.fillStyle = "#1d2846"; g.fillRect(0, 0, S, S);
  const gr = g.createRadialGradient(C, C, 20, C, C, C * 0.8); gr.addColorStop(0, "#fbf7ec"); gr.addColorStop(1, "#ece4d0");
  g.fillStyle = gr; g.beginPath(); g.arc(C, C, C * 0.79, 0, 7); g.fill();
  g.strokeStyle = "#26282e"; g.lineCap = "round";
  // tracery: rings, 12 + 24 radial bars, small rosettes between bars
  for (const [r, w] of [[0.79, 10], [0.62, 7], [0.42, 6], [0.2, 6]]) { g.lineWidth = w; g.beginPath(); g.arc(C, C, C * r, 0, 7); g.stroke(); }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * PI * 2, r0 = i % 4 === 0 ? 0.2 : i % 2 === 0 ? 0.42 : 0.62; g.lineWidth = i % 4 === 0 ? 7 : 4;
    g.beginPath(); g.moveTo(C + Math.sin(a) * C * r0, C - Math.cos(a) * C * r0); g.lineTo(C + Math.sin(a) * C * 0.79, C - Math.cos(a) * C * 0.79); g.stroke();
  }
  for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * PI * 2; g.lineWidth = 3; g.beginPath(); g.arc(C + Math.sin(a) * C * 0.52, C - Math.cos(a) * C * 0.52, C * 0.035, 0, 7); g.stroke(); }
  // chapter ring: dark blue band, gold minute dots + roman numerals
  g.fillStyle = "#1d2846"; g.beginPath(); g.arc(C, C, C, 0, 7); g.arc(C, C, C * 0.8, 0, 7, true); g.fill();
  g.strokeStyle = "#d9ad4a"; g.lineWidth = 5; for (const r of [0.81, 0.985]) { g.beginPath(); g.arc(C, C, C * r, 0, 7); g.stroke(); }
  g.fillStyle = "#e7bd58";
  for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2; g.beginPath(); g.arc(C + Math.sin(a) * C * 0.95, C - Math.cos(a) * C * 0.95, i % 5 ? 4 : 8, 0, 7); g.fill(); }
  const NUM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  g.font = `bold ${S * 0.07}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  NUM.forEach((n, i) => { const a = (i / 12) * PI * 2; g.save(); g.translate(C + Math.sin(a) * C * 0.885, C - Math.cos(a) * C * 0.885); g.rotate(a); g.fillText(n, 0, 0); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (_dialTex = t);
}

function handGeo(len, w, tail) {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, -tail); s.lineTo(w * 0.5, -tail); s.lineTo(w * 0.35, len * 0.72); s.lineTo(w * 0.9, len * 0.8); s.lineTo(0, len); s.lineTo(-w * 0.9, len * 0.8); s.lineTo(-w * 0.35, len * 0.72); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
  return g;
}

/** one dial (front faces +Z, centre at origin). userData: setTime(h), setLit(k), minute, hour, glass */
export function dialFace({ R = 3.5, surround = true, back = false } = {}) {
  const g = new THREE.Group(); g.name = "dial";
  const tex = dialTexture();
  const glass = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#fff2d6"), emissiveIntensity: 0, roughness: 0.35, side: THREE.DoubleSide });
  const disc = mesh(g, new THREE.CircleGeometry(R, 96), glass); disc.userData.noShadow = true;   // light passes the glass (sun patches inside)
  if (back) disc.scale.x = -1;
  const gold = M("#d9a84a", 0.3, 1.0);
  mesh(g, new THREE.TorusGeometry(R + 0.06, 0.16, 10, 96), gold, 0, 0, 0.05);
  if (surround) {
    // square gilded surround with stone spandrels + gold rosettes in the corners
    const fr = R + 0.75, st = M("#d6c39a", 0.85);
    for (const [x, y, w, h] of [[0, fr, 2 * fr + 0.5, 0.5], [0, -fr, 2 * fr + 0.5, 0.5], [fr, 0, 0.5, 2 * fr], [-fr, 0, 0.5, 2 * fr]]) mesh(g, rbox(w, h, 0.5, 0.08), gold, x, y, -0.05);
    const sp = new THREE.Shape(); sp.moveTo(-fr, -fr); sp.lineTo(fr, -fr); sp.lineTo(fr, fr); sp.lineTo(-fr, fr); sp.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, R + 0.1, 0, PI * 2, true); sp.holes.push(hole);
    mesh(g, new THREE.ShapeGeometry(sp, 48), st, 0, 0, -0.08);
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12), gold, x * (fr - 0.55), y * (fr - 0.55), 0.0, PI / 2);
  }
  const handM = M("#15161a", 0.45, 0.5);
  const minute = new THREE.Group(), hour = new THREE.Group(); minute.position.z = 0.22; hour.position.z = 0.14;
  if (!back) {
    mesh(minute, handGeo(R * 0.93, 0.22, 0.5), handM).userData.noShadow = false;
    mesh(hour, handGeo(R * 0.6, 0.34, 0.4), handM);
    mesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16), gold, 0, 0, 0.25, PI / 2);
    g.add(minute, hour);
  }
  g.userData = { minute, hour, glass, R,
    setTime(h) { const m = (((h % 12) + 12) % 12); minute.rotation.z = -(m % 1) * PI * 2; hour.rotation.z = -(m / 12) * PI * 2; },
    setLit(k) { glass.emissiveIntensity = k; } };
  return shadowAll(g);
}

// ------------------------------------------------------------------ the tower
/** Gothic clock tower. W = shaft width, dial centre at dialY. userData: dials[4], setTime(h), setLit(k), dialWorld(i),
 *  floorY (clock-room floor), inner (half size of the room inside), contains(v) (point inside the shell) */
/** Gothic blind-panel tracery tile (one storey of one bay: 2 m x 5.5 m) for big stone facades - adds the fine
 *  vertical rhythm a low-poly shaft lacks. Colour map, light stone + darker recessed lancets + course line. */
let _gothTex = null;
export function gothicPanelTexture(stone = "#d8c49a") {
  if (_gothTex) return _gothTex;
  const c = document.createElement("canvas"); c.width = 128; c.height = 352; const x = c.getContext("2d");
  const base = new THREE.Color(stone), sh = (k) => "#" + base.clone().multiplyScalar(k).getHexString();
  x.fillStyle = sh(1); x.fillRect(0, 0, 128, 352);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "255,255,255"},${0.02 + Math.random() * 0.04})`; x.fillRect(Math.random() * 128, Math.random() * 352, 2 + Math.random() * 6, 1 + Math.random() * 3); }
  const lancet = (x0, w, y0, h) => { x.beginPath(); x.moveTo(x0, y0 + h); x.lineTo(x0, y0 + w * 0.8); x.quadraticCurveTo(x0, y0, x0 + w / 2, y0 - w * 0.25); x.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + w * 0.8); x.lineTo(x0 + w, y0 + h); x.closePath(); };
  for (const [x0, w] of [[10, 50], [68, 50]]) {
    x.fillStyle = sh(0.72); lancet(x0, w, 40, 270); x.fill();
    x.fillStyle = sh(0.86); lancet(x0 + 5, w - 10, 48, 256); x.fill();
    x.strokeStyle = sh(0.62); x.lineWidth = 2; x.beginPath(); x.moveTo(x0 + w / 2, 30); x.lineTo(x0 + w / 2, 310); x.stroke();
    x.beginPath(); x.moveTo(x0 + 5, 160); x.lineTo(x0 + w - 5, 160); x.stroke();
  }
  x.fillStyle = sh(0.66); x.fillRect(0, 328, 128, 10); x.fillStyle = sh(1.08); x.fillRect(0, 322, 128, 5);
  x.fillStyle = sh(0.8); x.fillRect(0, 0, 3, 352); x.fillRect(125, 0, 3, 352);
  _gothTex = new THREE.CanvasTexture(c); _gothTex.colorSpace = THREE.SRGBColorSpace; _gothTex.wrapS = _gothTex.wrapT = THREE.RepeatWrapping; _gothTex.anisotropy = 8;
  return _gothTex;
}

export function clockTower({ W = 12, dialY = 52.5, R = 3.5, stone = "#d8c49a", roof = "#3b4656", seed = 71 } = {}) {
  const g = new THREE.Group(); g.name = "clockTower";
  const r = rng(seed), pool = new Pool(), st = M("#ffffff", 0.88), gold = M("#d9a84a", 0.3, 1.0), dark = M("#22262e", 0.35, 0.3);
  const stC = new THREE.Color(stone), half = W / 2;
  const box = (x, y, z, w, h, d, col = stC, mat = st, bev = 0.06) => pool.add(rbox(w, h, d, bev), mat, V(x, y, z), null, null, col.clone ? col : new THREE.Color(col));
  // plinth + shaft core
  box(0, 1, 0, W + 1.4, 2, W + 1.4, tint(stone, r, 0.08)); box(0, 24, 0, W, 44, W);
  const stage = { y0: 46, y1: 60 }, cw = W + 1.0;
  box(0, (stage.y0 + stage.y1) / 2, 0, cw, stage.y1 - stage.y0, cw);
  for (let face = 0; face < 4; face++) {
    const a = face * PI / 2, fr = new THREE.Matrix4().makeRotationY(a);
    const put = (x, y, z, w, h, d, col, mat) => { const p = V(x, y, z).applyMatrix4(fr); pool.add(rbox(w, h, d, 0.05), mat || st, p, { y: a }, null, col || tint(stone, r, 0.05)); };
    // tracery skin over the plain shaft (fine vertical rhythm, the real tower is covered in blind panels)
    { const t = gothicPanelTexture(stone).clone(); t.needsUpdate = true; t.repeat.set(W / 2, 44 / 5.5);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, 44), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
      pl.position.copy(V(0, 24, half + 0.012).applyMatrix4(fr)); pl.rotation.y = a; pl.receiveShadow = true; g.add(pl); }
    // corner piers + buttress ribs along the shaft
    for (const x of [-half + 0.25, half - 0.25]) put(x, 24, half + 0.25, 1.0, 44, 0.6, tint(stone, r, 0.06));
    for (const x of [-half / 3, half / 3]) put(x, 24, half + 0.18, 0.45, 44, 0.36);
    // string courses + Gothic panels (dark glass + stone mullions), 8 storeys
    for (let y = 2; y <= 46; y += 5.5) put(0, y, half + 0.25, W + 0.7, 0.32, 0.5, tint("#cdb88c", r, 0.04));
    for (let s = 0; s < 8; s++) {
      const y0 = 3.1 + s * 5.5;
      for (const bx of [-half * 2 / 3, 0, half * 2 / 3]) {
        const hw = 0.55, hh = s < 2 ? 2.2 : 3.4;
        put(bx, y0 + hh / 2, half + 0.03, hw * 2 + 0.4, hh + 0.4, 0.2, tint("#c7b386", r, 0.04));   // recessed panel frame
        put(bx - 0.27, y0 + hh / 2, half + 0.1, 0.42, hh - 0.2, 0.08, new THREE.Color("#2d3a4c"), dark);
        put(bx + 0.27, y0 + hh / 2, half + 0.1, 0.42, hh - 0.2, 0.08, new THREE.Color("#2d3a4c"), dark);
        put(bx, y0 + hh / 2, half + 0.14, 0.1, hh, 0.12);
        put(bx, y0 + hh + 0.3, half + 0.12, 0.7, 0.6, 0.14, tint("#c7b386", r, 0.03));   // pointed hood (block)
      }
    }
    // clock stage: corner shafts, top cornice, gold cresting
    for (const x of [-cw / 2 + 0.3, cw / 2 - 0.3]) put(x, 53, cw / 2 + 0.2, 0.7, 14, 0.5, tint(stone, r, 0.05));
    put(0, 46.2, cw / 2 + 0.25, cw + 0.6, 0.5, 0.6, tint("#cdb88c", r, 0.03));
    put(0, 59.8, cw / 2 + 0.3, cw + 0.8, 0.7, 0.8, tint("#cdb88c", r, 0.03));
    for (let x = -cw / 2 + 0.6; x <= cw / 2 - 0.5; x += 0.9) put(x, 60.45, cw / 2 + 0.3, 0.22, 0.6, 0.22, new THREE.Color("#d9a84a"), gold);
    // belfry: 3 tall arches with dark louvres + gold tracery
    for (const bx of [-3.4, 0, 3.4]) {
      put(bx, 65.2, half + 0.05, 2.4, 7.6, 0.3, new THREE.Color("#1d222b"), dark);
      for (let ly = 62; ly < 68.6; ly += 0.55) put(bx, ly, half + 0.18, 2.2, 0.12, 0.25, new THREE.Color("#3a2f28"));
      put(bx, 69.3, half + 0.3, 2.9, 0.6, 0.5, tint("#cdb88c", r, 0.03));
      put(bx - 1.3, 65.2, half + 0.3, 0.3, 7.8, 0.5); put(bx + 1.3, 65.2, half + 0.3, 0.3, 7.8, 0.5);
    }
  }
  box(0, 65.5, 0, W - 0.6, 11, W - 0.6, tint(stone, r, 0.04));
  box(0, 70.6, 0, W + 0.4, 0.8, W + 0.4, tint("#cdb88c", r, 0.03));
  pool.build(g);
  // spire: slate pyramid with gold ribs, dormers, corner pinnacles, lantern + finial
  const roofM = M(roof, 0.55, 0.15);
  const spire = mesh(g, new THREE.ConeGeometry(W * 0.72, 24, 4, 6), roofM, 0, 71 + 12, 0, 0, PI / 4); spire.scale.set(1, 1, 1);
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + i * PI / 2, e = W * 0.72;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, Math.hypot(24, e), 6), gold);
    rib.position.set(Math.sin(a) * e / 2, 83, Math.cos(a) * e / 2); rib.lookAt(V(0, 95, 0)); rib.rotateX(PI / 2); g.add(rib);
    const pin = new THREE.Group(); pin.position.set(Math.sin(a) * (W / 2 + 0.2) * 1.41, 71, Math.cos(a) * (W / 2 + 0.2) * 1.41);
    mesh(pin, rbox(1.0, 3.2, 1.0, 0.08), M(stone, 0.88), 0, 1.6, 0); mesh(pin, new THREE.ConeGeometry(0.62, 4.2, 4), roofM, 0, 5.3, 0, 0, PI / 4); mesh(pin, new THREE.SphereGeometry(0.2, 10, 8), gold, 0, 7.5, 0);
    g.add(pin);
    for (const k of [0, 1]) {   // dormers
      const da = i * PI / 2, y = 75 + k * 6, d = W * 0.72 * (1 - (y - 71) / 24) * 0.7 + 0.2, dm = new THREE.Group();
      dm.position.set(Math.sin(da) * d, y, Math.cos(da) * d); dm.rotation.y = da;
      mesh(dm, rbox(1.1 - k * 0.3, 1.5 - k * 0.3, 0.8, 0.06), M(stone, 0.85), 0, 0, 0); mesh(dm, rbox(0.6 - k * 0.15, 0.9 - k * 0.2, 0.1, 0.03), dark, 0, -0.05, 0.38);
      mesh(dm, new THREE.ConeGeometry(0.8 - k * 0.2, 0.9, 4), gold, 0, 1.15 - k * 0.15, 0, 0, PI / 4); g.add(dm);
    }
  }
  const lantern = new THREE.Group(); lantern.position.set(0, 88.5, 0); g.add(lantern);
  mesh(lantern, rbox(2.2, 2.4, 2.2, 0.1), M(stone, 0.85)); const lg = mesh(lantern, rbox(2.3, 1.2, 2.3, 0.05), M("#ffe1a0", 0.3, 0, { emissive: "#ffb348", ei: 0 }), 0, 0.2, 0);
  mesh(lantern, new THREE.ConeGeometry(1.4, 3.6, 4), roofM, 0, 3.0, 0, 0, PI / 4);
  mesh(lantern, new THREE.CylinderGeometry(0.06, 0.1, 4.5, 6), gold, 0, 6.5, 0); mesh(lantern, new THREE.SphereGeometry(0.32, 14, 10), gold, 0, 7.4, 0);
  for (const [w, y] of [[1.3, 8.0], [0.12, 8.6]]) mesh(lantern, rbox(w === 1.3 ? 0.12 : 0.8, w === 1.3 ? 1.6 : 0.12, 0.12, 0.02), gold, 0, y, 0);
  // dials
  const dials = [];
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, d = dialFace({ R }); d.position.set(Math.sin(a) * (cw / 2 + 0.05), dialY, Math.cos(a) * (cw / 2 + 0.05)); d.rotation.y = a; g.add(d); dials.push(d);
  }
  shadowAll(g); dials.forEach((d) => d.traverse((m) => { if (m.isMesh && m.userData.noShadow) m.castShadow = false; }));
  g.userData = { dials, W, cw, dialY, R, floorY: 46, inner: half - 0.6,
    setTime(h) { dials.forEach((d) => d.userData.setTime(h)); },
    setLit(k) { dials.forEach((d) => d.userData.setLit(k)); lg.material.emissiveIntensity = k * 3; },
    /** world centre + outward normal of dial i (0 = +Z) */
    dialWorld(i = 0) { const a = i * PI / 2; return { c: V(Math.sin(a) * (cw / 2 + 0.05), dialY, Math.cos(a) * (cw / 2 + 0.05)).applyMatrix4(g.matrixWorld), n: V(Math.sin(a), 0, Math.cos(a)) }; },
  };
  return g;
}

// ------------------------------------------------------------------ gear helper
function gear(pool, mat, { R = 0.5, w = 0.08, teeth = 40, spokes = 5, frame }) {
  pool.add(new THREE.TorusGeometry(R * 0.93, R * 0.07, 6, 48), mat, V(0, 0, 0), null, null, null, frame);
  pool.add(new THREE.CylinderGeometry(R * 0.16, R * 0.16, w * 1.6, 16), mat, V(0, 0, 0), { x: PI / 2 }, null, null, frame);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * PI * 2; pool.add(rbox(R * 0.1, R * 0.86, w * 0.7, 0.01), mat, V(Math.sin(a) * R * 0.46, Math.cos(a) * R * 0.46, 0), { z: -a }, null, null, frame); }
  const tg = rbox(R * 0.07, R * 0.1, w, 0.005);
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * PI * 2; pool.add(tg, mat, V(Math.sin(a) * R * 1.02, Math.cos(a) * R * 1.02, 0), { z: -a }, null, null, frame); }
}
/** a spinning gear as its own group (rotation.z = angle) */
export function gearGroup(o) { const g = new THREE.Group(), p = new Pool(); gear(p, o.mat || M("#c9963a", 0.3, 1.0), { ...o, frame: undefined }); p.build(g); return g; }

// ------------------------------------------------------------------ the clock movement (cast-iron flatbed + 3 trains)
/** userData.update(t): turns the trains, steps the escapement every 2 s. Long axis = X, ~5 m. */
export function clockMovement({ L = 5.0, seed = 81 } = {}) {
  const g = new THREE.Group(); g.name = "movement";
  const green = M("#2f5a3e", 0.45, 0.35), brass = M("#d1a04a", 0.28, 1.0), steel = MAT.steel(), iron = M("#24272c", 0.5, 0.6);
  const pool = new Pool();
  for (const z of [-0.85, 0.85]) {   // side rails with arched cut-outs (bed)
    pool.add(rbox(L, 0.32, 0.16, 0.04), green, V(0, 0, z));
    pool.add(rbox(L, 0.14, 0.2, 0.03), green, V(0, 1.75, z));
    for (let x = -L / 2 + 0.2; x <= L / 2 - 0.1; x += L / 6) pool.add(rbox(0.16, 1.75, 0.16, 0.04), green, V(x, 0.88, z));
  }
  for (let x = -L / 2 + 0.2; x <= L / 2 - 0.1; x += L / 6) pool.add(rbox(0.12, 0.12, 1.86, 0.03), green, V(x, 0.0, 0));
  for (let x = -L / 2 + 0.6; x < L / 2; x += 1.6) for (const y of [0.4, 1.3]) pool.add(new THREE.CylinderGeometry(0.035, 0.035, 1.9, 8), steel, V(x, y, 0), { x: PI / 2 });
  // winding drums with cable
  for (const [x, y] of [[-1.55, 0.55], [0.1, 0.55], [1.6, 0.55]]) { pool.add(new THREE.CylinderGeometry(0.34, 0.34, 0.9, 20), MAT.wood("#6a4a2e"), V(x, y, -0.1), { x: PI / 2 }); for (let k = -0.4; k <= 0.41; k += 0.08) pool.add(new THREE.TorusGeometry(0.345, 0.018, 4, 20), steel, V(x, y, -0.1 + k)); }
  pool.build(g);
  // plaque on the front rail
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 160; const x2 = cv.getContext("2d");
  x2.fillStyle = "#2f5a3e"; x2.fillRect(0, 0, 512, 160); x2.strokeStyle = "#d9ad4a"; x2.lineWidth = 8; x2.strokeRect(10, 10, 492, 140);
  x2.fillStyle = "#e9c46a"; x2.font = "bold 92px Georgia, serif"; x2.textAlign = "center"; x2.textBaseline = "middle"; x2.fillText("1859", 256, 84);
  const pt = new THREE.CanvasTexture(cv); pt.colorSpace = THREE.SRGBColorSpace;
  const plaque = mesh(g, new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.4, metalness: 0.5 }), -1.2, 0.82, 0.95);
  // spinning trains
  const gears = [];
  // v8 (user: "Zahnräder müssen sich physikalisch richtig bewegen"): every train is a REAL mesh - one tooth size (module),
  // pinion placed at the pitch distance, angle ratio = -Ta/Tb, teeth phased into the gaps, and the whole movement only
  // advances when the escapement releases (one step per pendulum beat, with a small recoil) - no free spinning.
  const MOD = 0.0086, tz = (R) => Math.max(12, Math.round(R / MOD));
  const add = (x, y, z, R, mat = brass) => { const teeth = tz(R), gg = gearGroup({ R, teeth, mat, w: 0.07 }); gg.position.set(x, y, z); g.add(gg); return { g: gg, T: teeth, R }; };
  for (const [x, y, RA, RB, RC, phi, k] of [[-1.6, 1.2, 0.62, 0.3, 0.45, 72, 1.5], [0.1, 1.15, 0.58, 0.26, 0.4, 68, 1.0], [1.6, 1.2, 0.6, 0.22, 0.42, 58, 2.0]]) {
    const A = add(x, y, 0.55, RA), back = add(x, y, -0.55, RC), ph = phi * PI / 180, D = 1.02 * (A.R + RB);
    const B = add(x + Math.sin(ph) * D, y + Math.cos(ph) * D, 0.55, RB);
    const c = (0.5 - (ph * A.T) / (2 * PI)) * 2 * PI / B.T - ph - PI;   // phase so A's tooth sits in B's gap at the contact
    const kA = k * 2 * PI / A.T;   // wheel A turns k teeth per beat
    gears.push({ g: A.g, f: (r) => r, k: kA }, { g: back.g, f: (r) => r, k: kA }, { g: B.g, f: (r) => -r * A.T / B.T + c, k: kA });
    // a small idler on top of the back wheel's pinion so the rear train also visibly meshes
    const RD = 0.18, phD = (phi + 140) * PI / 180, DD = 1.02 * (back.R + RD), Dg = add(x + Math.sin(phD) * DD, y + Math.cos(phD) * DD, -0.55, RD);
    const cD = (0.5 - (phD * back.T) / (2 * PI)) * 2 * PI / Dg.T - phD - PI; gears.push({ g: Dg.g, f: (r) => -r * back.T / Dg.T + cD, k: k * 2 * PI / A.T });
  }
  // fly (fan) on the chiming train + double three-legged gravity escapement at the +X end
  const fly = new THREE.Group(); fly.position.set(-0.8, 2.25, 0); g.add(fly);
  mesh(fly, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), steel, 0, 0, 0); for (const s of [-1, 1]) mesh(fly, rbox(0.6, 0.4, 0.03, 0.01), iron, s * 0.34, 0.1, 0);
  const esc = new THREE.Group(); esc.position.set(2.35, 2.05, 0.3); g.add(esc);
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; mesh(esc, rbox(0.06, 0.42, 0.04, 0.01), brass, Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0, 0, 0, -a); }
  mesh(esc, new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), steel, 0, 0, 0, PI / 2);
  for (const s of [-1, 1]) mesh(esc, rbox(0.04, 0.32, 0.04, 0.01), brass, s * 0.24, 0.05, 0.08, 0, 0, s * 0.3);
  shadowAll(g);
  g.userData = { plaque, esc, fly, gears,
    /** beat = continuous pendulum beat count (zero crossings = integers); falls back to one beat per 2 s */
    update(t, rate = 1, beat = t / 2) {
      const n = Math.floor(beat), u = beat - n, e = Math.min(1, u / 0.1), q = e * e * (3 - 2 * e);
      const step = n + q + (u > 0.1 ? -0.07 * Math.exp(-(u - 0.1) * 25) * Math.sin((u - 0.1) * 70) : 0);   // jump + recoil
      for (const k of gears) k.g.rotation.z = k.f(-step * k.k);
      esc.rotation.z = -step * PI / 3;
      fly.rotation.y = step * 0.9;
    } };
  return g;
}

// ------------------------------------------------------------------ pendulum with coin shelf
/** pivot at origin; rod L down, bob at -L. shelf = tray height above the bob top (above the centre of mass). userData: setAngle(rad), shelfY, addCoins(n), coins[], marker, ghost */
export function pendulum({ L = 3.9, bobR = 0.34, coinR = 0.04, maxCoins = 8, shelf = 0.55 } = {}) {
  const g = new THREE.Group(); g.name = "pendulum";
  const swing = new THREE.Group(); g.add(swing);
  const steel = M("#7a7f88", 0.35, 0.85), iron = M("#2a2d33", 0.5, 0.6), brass = M("#d1a04a", 0.28, 1.0);
  mesh(swing, new THREE.CylinderGeometry(0.035, 0.035, L, 10), steel, 0, -L / 2, 0);
  for (const y of [-0.15, -L * 0.33, -L * 0.66]) mesh(swing, new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), brass, 0, y, 0);
  const bob = mesh(swing, new THREE.CylinderGeometry(bobR, bobR, 0.62, 32), M("#7a808c", 0.38, 0.8), 0, -L, 0);
  mesh(swing, new THREE.CylinderGeometry(bobR * 0.7, bobR, 0.14, 32), iron, 0, -L + 0.38, 0); mesh(swing, new THREE.CylinderGeometry(bobR, bobR * 0.7, 0.14, 32), iron, 0, -L - 0.38, 0);
  mesh(swing, new THREE.TorusGeometry(bobR + 0.005, 0.02, 6, 32), brass, 0, -L + 0.18, 0, PI / 2); mesh(swing, new THREE.TorusGeometry(bobR + 0.005, 0.02, 6, 32), brass, 0, -L - 0.18, 0, PI / 2);
  mesh(swing, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), steel, 0, -L - 0.55, 0);   // rating nut
  // coin shelf (small round tray) + coins (exaggerated size for readability)
  const tray = new THREE.Group(); tray.position.y = -L + 0.31 + shelf; swing.add(tray);
  mesh(tray, new THREE.CylinderGeometry(0.16, 0.14, 0.03, 24), brass, 0, 0, 0); mesh(tray, new THREE.TorusGeometry(0.155, 0.012, 6, 24), brass, 0, 0.02, 0, PI / 2);
  const coinM = M("#b86a3a", 0.32, 0.9), coinGeo = new THREE.CylinderGeometry(coinR, coinR, 0.012, 20);
  const coins = [];
  for (let i = 0; i < maxCoins; i++) { const c = mesh(tray, coinGeo, coinM, (i % 2 ? 0.01 : -0.008), 0.022 + i * 0.013, (i % 3 - 1) * 0.006, 0, i * 0.7, 0); c.visible = false; coins.push(c); }
  // centre-of-mass marker + ghost pendulum (explanation shots)
  const marker = mesh(swing, new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a3c").multiplyScalar(2.5), toneMapped: false, transparent: true, opacity: 1 }), 0, -L * 0.9, 0.0); marker.visible = false;
  const line = mesh(swing, new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd27a").multiplyScalar(3), toneMapped: false, transparent: true, opacity: 0.7 }), 0, -0.5, 0.0); line.visible = false;
  const ghost = new THREE.Group(); g.add(ghost); ghost.visible = false;
  const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color("#7fd6ff").multiplyScalar(1.2), toneMapped: false, transparent: true, opacity: 0.14, depthWrite: false });
  const gRod = mesh(ghost, new THREE.CylinderGeometry(0.03, 0.03, 1, 8), gm, 0, -0.5, 0); const gBob = mesh(ghost, new THREE.TorusGeometry(bobR * 0.85, 0.018, 8, 40), gm, 0, -1, 0);
  shadowAll(g); for (const o of [marker, line, gRod, gBob]) o.castShadow = false;
  g.userData = { swing, tray, coins, marker, line, ghost, bob, L,
    setAngle(a) { swing.rotation.z = a; },
    setCoins(n) { coins.forEach((c, i) => { c.visible = i < n; }); },
    setMarker(y, on = true) { marker.visible = line.visible = on; marker.position.y = -y; line.scale.y = y; line.position.y = -y / 2; },
    setGhost(len, ang, on = true) { ghost.visible = on; ghost.rotation.z = ang; gRod.scale.y = len; gRod.position.y = -len / 2; gBob.position.y = -len; },
  };
  return g;
}

// ------------------------------------------------------------------ brick texture
function brickTexture(base = "#9a6a5a") {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"), R = rng(5);
  g.fillStyle = "#d9cbb0"; g.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 96;
  for (let row = 0; row < 512 / bh; row++) for (let i = -1; i < 512 / bw + 1; i++) {
    const x = i * bw + (row % 2 ? bw / 2 : 0), col = new THREE.Color(base).offsetHSL(R.s(0.015), R.s(0.06), R.s(0.07));
    g.fillStyle = "#" + col.getHexString(); g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(x + 3, row * bh + bh - 9, bw - 6, 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/** top step angle of the spiral stair (the rail gap faces the room centre); step i: angle STAIR_A0 + 0.42 i, y -0.22 (i+1) */
export const STAIR_A0 = 3.84;

// ------------------------------------------------------------------ clock room (inside the tower, floor at y = 0 local)
/** S = inner half size, H = ceiling height, dialY = local dial centre height. Contains: movement (raised on columns),
 *  pendulum (pivot userData.pivot), 4 dial backs, workbench + tin box, chalkboard, spiral stair hole (userData.stair),
 *  pendant lamps (userData.lamps), sun beams (userData.beams). */
export function clockRoom({ S = 5.4, H = 11, dialY = 6.5, R = 3.5, seed = 91, look } = {}) {
  const g = new THREE.Group(); g.name = "clockRoom";
  const r = rng(seed);
  const brick = brickTexture(look?.brick || "#857868"); brick.repeat.set(3.2, 3.2);
  const wallM = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 });
  if (globalThis.__V3) wallM.color.setRGB(0.76, 0.74, 0.76);   // v3: darker walls so lit figures + brass read against them
  const T = 0.6;   // wall thickness
  // walls with a round hole for each dial (shape with hole), plus outer skin so the sun only enters through the dials
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2, sh = new THREE.Shape(); sh.moveTo(-S - T, -0.5); sh.lineTo(S + T, -0.5); sh.lineTo(S + T, H + 0.5); sh.lineTo(-S - T, H + 0.5); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(0, dialY, R + 0.05, 0, PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false, curveSegments: 48 });
    const w = new THREE.Mesh(geo, wallM); w.position.set(Math.sin(a) * S, 0, Math.cos(a) * S); w.rotation.y = a; g.add(w);
    // dial back (frosted glass, glows) + iron ring
    const db = dialFace({ R, surround: false, back: true }); db.position.set(Math.sin(a) * (S + 0.15), dialY, Math.cos(a) * (S + 0.15)); db.rotation.y = a + PI; g.add(db);
    db.userData.glass.emissiveIntensity = 0.55; db.userData.glass.color.set("#fffaf0");
    (g.userData.dialBacks ||= []).push(db);
  }
  // floor planks (hole for the spiral stair at +X+Z corner) + ceiling beams
  const pool = new Pool(), stair = { x: S - 1.5, z: S - 1.5, r: 1.15 };
  for (let x = -S; x < S; x += 0.24) for (let z = -S; z < S; z += 2.4) {
    const len = Math.min(2.4, S - z); if (len <= 0.1) continue;
    const cx = x + 0.12, cz = z + len / 2; if (Math.hypot(cx - stair.x, cz - stair.z) < stair.r + 0.15 && Math.abs(cx - stair.x) < stair.r + 0.2) continue;
    pool.add(rbox(0.23, 0.08, len - 0.02, 0.015), M("#ffffff", 0.82), V(cx, -0.04, cz), null, null, tint("#8a6040", r, 0.12, 0.05));
  }
  for (let x = -S + 0.6; x < S; x += 1.6) pool.add(rbox(0.3, 0.42, 2 * S, 0.04), MAT.wood("#5a3c26"), V(x, H - 0.2, 0));
  pool.add(rbox(2 * S, 0.1, 2 * S, 0.01), MAT.wood("#6a4a30"), V(0, H + 0.05, 0));
  pool.add(rbox(2 * S + 2 * T, 0.4, 2 * S + 2 * T, 0.02), M("#55504a", 0.9), V(0, -3.9, 0));
  pool.build(g);
  // floor plate around the stair hole (the plank loop leaves a square gap; seen from the open dollhouse front)
  { const sq = new THREE.Shape(), h0 = 1.5; sq.moveTo(stair.x - h0, stair.z - h0); sq.lineTo(S, stair.z - h0); sq.lineTo(S, S); sq.lineTo(stair.x - h0, S); sq.closePath();
    const ho = new THREE.Path(); ho.absarc(stair.x, stair.z, stair.r + 0.08, 0, PI * 2, true); sq.holes.push(ho);
    const pg = new THREE.ExtrudeGeometry(sq, { depth: 0.08, bevelEnabled: false, curveSegments: 40 }); pg.rotateX(PI / 2);
    const pl = mesh(g, pg, MAT.wood("#7a5236"), 0, 0, 0); pl.receiveShadow = true; pl.name = "stairPlate"; }
  // stair: helical steps going down through the hole, newel post, rail around the hole
  const stairG = new THREE.Group(); stairG.position.set(stair.x, 0, stair.z); g.add(stairG);
  mesh(stairG, new THREE.CylinderGeometry(0.09, 0.09, 4.4, 10), M("#3a3d44", 0.5, 0.6), 0, -1.9, 0);
  for (let i = 0; i < 18; i++) { const a = STAIR_A0 + i * 0.42, y = -0.22 * (i + 1); const s = mesh(stairG, rbox(1.0, 0.06, 0.34, 0.02), M("#4a4d55", 0.5, 0.6), Math.cos(a) * 0.55, y, Math.sin(a) * 0.55, 0, -a, 0); s.castShadow = true; }
  for (let k = 0; k < 14; k++) { const a = PI * 1.5 + (k / 13) * PI * 1.45, p = mesh(stairG, new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), M("#2a2d33", 0.5, 0.6), Math.cos(a) * (stair.r + 0.05), 0.5, Math.sin(a) * (stair.r + 0.05)); p.castShadow = true; }
  { const curve = new THREE.EllipseCurve(0, 0, stair.r + 0.05, stair.r + 0.05, PI * 1.5, PI * 2.95), pts = curve.getPoints(40).map((p) => V(p.x, 1.0, p.y));
    mesh(stairG, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 6), M("#2a2d33", 0.5, 0.6)); }
  const hole = mesh(stairG, new THREE.CircleGeometry(stair.r + 0.1, 32), new THREE.MeshBasicMaterial({ color: "#050403" }), 0, -3.6, 0, -PI / 2);
  // movement raised on 4 iron columns + pendulum hanging in front of it
  const mv = clockMovement({}); mv.position.set(0, 3.2, -1.6); g.add(mv);
  for (const [x, z] of [[-2.3, -2.4], [2.3, -2.4], [-2.3, -0.8], [2.3, -0.8]]) { const c = mesh(g, new THREE.CylinderGeometry(0.11, 0.14, 3.2, 12), M("#2f5a3e", 0.45, 0.35), x, 1.6, z); c.castShadow = true; mesh(g, rbox(0.4, 0.12, 0.4, 0.03), M("#2f5a3e", 0.45, 0.35), x, 0.06, z); }
  const brk = mesh(g, rbox(0.3, 0.3, 1.2, 0.04), M("#2f5a3e", 0.45, 0.35), 0, 5.3, -0.4);   // suspension bracket
  const pivot = V(0, 5.2, 0.15);
  const pend = pendulum({ L: 3.9 }); pend.position.copy(pivot); g.add(pend);
  // crutch link from the escapement to the rod
  mesh(g, rbox(0.06, 0.06, 0.6, 0.01), M("#3a3d44", 0.4, 0.7), 0, 4.9, -0.12);
  // ladder up to the movement
  const lad = new THREE.Group(); lad.position.set(-2.9, 1.7, -0.9); lad.rotation.x = -0.12; g.add(lad);
  for (const s of [-0.25, 0.25]) mesh(lad, new THREE.CylinderGeometry(0.035, 0.035, 3.6, 6), MAT.wood("#8a5e38"), s, 0, 0);
  for (let y = -1.6; y < 1.8; y += 0.32) mesh(lad, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), MAT.wood("#8a5e38"), 0, y, 0, 0, 0, PI / 2);
  // workbench against the -X wall: top, legs, drawers, vise, tools, oil cans, tin box, lamp
  const bench = new THREE.Group(); bench.position.set(-S + 0.55, 0, 1.3); g.add(bench);
  mesh(bench, rbox(0.9, 0.08, 2.6, 0.02), MAT.wood("#8a5e38"), 0, 0.92, 0);
  for (const [x, z] of [[-0.38, -1.2], [0.38, -1.2], [-0.38, 1.2], [0.38, 1.2]]) mesh(bench, rbox(0.08, 0.9, 0.08, 0.01), MAT.wood("#6a4428"), x, 0.45, z);
  mesh(bench, rbox(0.86, 0.3, 1.2, 0.02), MAT.wood("#7a5030"), 0, 0.7, -0.6); mesh(bench, rbox(0.06, 0.05, 0.2, 0.01), MAT.brass(), 0.45, 0.72, -0.6);
  mesh(bench, rbox(0.86, 0.06, 2.5, 0.01), MAT.wood("#6a4428"), 0, 0.2, 0);
  mesh(bench, rbox(0.22, 0.18, 0.16, 0.02), MAT.iron(), 0.2, 1.05, 0.95);
  for (const [z, c] of [[-1.0, "#b8402a"], [-0.75, "#2f6a8a"]]) { const can = mesh(bench, new THREE.CylinderGeometry(0.08, 0.09, 0.22, 14), M(c, 0.4, 0.4), 0.15, 1.07, z); mesh(bench, new THREE.CylinderGeometry(0.01, 0.015, 0.25, 6), MAT.brass(), 0.15, 1.25, z + 0.08, 0.6, 0, 0); }
  for (let i = 0; i < 6; i++) mesh(bench, rbox(0.02, 0.32, 0.05, 0.005), i % 2 ? MAT.steel() : MAT.wood("#a06a3a"), -0.42, 1.4 + (i % 2) * 0.05, -0.9 + i * 0.22, 0, 0, 0.1);   // tools on the wall rack
  mesh(bench, rbox(0.06, 0.06, 1.6, 0.01), MAT.wood("#5a3c26"), -0.43, 1.55, -0.35);
  // tin box (red/gold) with a hinged lid -> userData.tinLid
  const tin = new THREE.Group(); tin.position.set(0.05, 0.96, 0.25); bench.add(tin);
  mesh(tin, rbox(0.34, 0.1, 0.24, 0.02), M("#b8262a", 0.35, 0.5), 0, 0.05, 0); mesh(tin, rbox(0.345, 0.02, 0.245, 0.005), MAT.brass(), 0, 0.085, 0);
  const lid = new THREE.Group(); lid.position.set(-0.17, 0.1, 0); tin.add(lid); mesh(lid, rbox(0.35, 0.03, 0.25, 0.01), M("#c9302c", 0.35, 0.5), 0.175, 0.015, 0); mesh(lid, new THREE.CylinderGeometry(0.06, 0.06, 0.006, 20), MAT.brass(), 0.175, 0.033, 0);
  const tinCoins = []; for (let i = 0; i < 9; i++) tinCoins.push(mesh(tin, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 18), M("#b86a3a", 0.32, 0.9), -0.09 + (i % 3) * 0.08, 0.07 + Math.floor(i / 3) * 0.004, -0.06 + Math.floor(i / 3) * 0.06, r.s(0.2), 0, r.s(0.2)));
  // chalkboard on an easel ("+7 s" / "0 s") -> userData.board.set(text, color)
  const bcv = document.createElement("canvas"); bcv.width = 512; bcv.height = 384; const bx = bcv.getContext("2d"), btex = new THREE.CanvasTexture(bcv); btex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Group(); board.position.set(2.2, 0, 1.6); board.rotation.y = -0.45; g.add(board);
  mesh(board, rbox(1.0, 0.75, 0.04, 0.01), new THREE.MeshStandardMaterial({ map: btex, roughness: 0.9 }), 0, 1.45, 0);
  mesh(board, rbox(1.08, 0.83, 0.03, 0.01), MAT.wood("#7a5030"), 0, 1.45, -0.02);
  for (const s of [-1, 1]) mesh(board, rbox(0.05, 1.9, 0.05, 0.01), MAT.wood("#7a5030"), s * 0.45, 0.95, -0.1, -0.1, 0, s * 0.06);
  mesh(board, rbox(0.05, 1.9, 0.05, 0.01), MAT.wood("#7a5030"), 0, 0.95, -0.45, 0.32, 0, 0);
  let boardKey = "";
  const setBoard = (text, color = "#ff6b5a", sub = "FAST") => { const k = text + color + sub; if (k === boardKey) return; boardKey = k;
    bx.fillStyle = "#24332b"; bx.fillRect(0, 0, 512, 384); bx.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 40; i++) bx.fillRect(Math.random() * 512, Math.random() * 384, 60, 3);
    bx.fillStyle = "#e8e4d8"; bx.font = "bold 44px Georgia, serif"; bx.textAlign = "center"; bx.fillText("BIG CLOCK", 256, 66);
    bx.fillStyle = color; bx.font = "bold 150px Georgia, serif"; bx.fillText(text, 256, 230); bx.fillStyle = "#e8e4d8"; bx.font = "bold 46px Georgia, serif"; bx.fillText(sub, 256, 330); btex.needsUpdate = true; };
  setBoard("+7 s");
  // pendant lamps (warm) + crates, rope coils, buckets (set dressing)
  const lamps = [];
  for (const [x, z] of [[-2.6, 1.6], [2.4, 1.0], [-1.3, 4.1], [-3.6, -3.0]]) {
    mesh(g, new THREE.CylinderGeometry(0.008, 0.008, H - 3.2, 4), MAT.black(), x, 3.2 + (H - 3.2) / 2, z);
    mesh(g, new THREE.ConeGeometry(0.28, 0.2, 18, 1, true), M("#2e4a3a", 0.5, 0.3, { side: THREE.DoubleSide }), x, 3.3, z);
    if (look) { lamps.push(look.addLamp(g, V(x, 3.22, z), "#ffb867", 0, 9, 0.055)); g.children[g.children.length - 1].material.color.multiplyScalar(0.35); }   /* v7: bulb tucked into the shade, no glow orbs */
  }
  for (const [x, z, s] of [[-4.4, -3.9, 1], [-3.7, -4.3, 0.8], [4.4, -4.2, 0.9]]) { const c = mesh(g, rbox(0.8 * s, 0.6 * s, 0.7 * s, 0.03), MAT.wood("#9a6a3e"), x, 0.3 * s, z, 0, r.s(0.5), 0); c.castShadow = true; }
  for (const [x, z] of [[3.8, -1.2], [-4.6, -1.8]]) { mesh(g, new THREE.TorusGeometry(0.28, 0.07, 8, 20), M("#c9a46a", 0.9), x, 0.07, z, PI / 2); mesh(g, new THREE.TorusGeometry(0.2, 0.07, 8, 20), M("#c9a46a", 0.9), x, 0.2, z, PI / 2); }
  // fake sun beams through the dials (additive, faded at the ends) + dust motes
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const geo = new THREE.CylinderGeometry(R * 0.95, R * 1.25, 1, 32, 1, true); geo.translate(0, -0.5, 0); geo.rotateX(-PI / 2);
    const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color("#ffd9a0") }, uK: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform vec3 uC; uniform float uK; varying vec2 vUv; void main(){ float a = smoothstep(0.,.15,vUv.y)*smoothstep(1.,.5,vUv.y)*0.045*uK; gl_FragColor=vec4(uC*a,1.); }" });
    const b = new THREE.Mesh(geo, bm); b.castShadow = false; b.receiveShadow = false; b.userData.i = i; g.add(b); beams.push(b);
  }
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.005, 5, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0d0"), toneMapped: true }), 400); motes.frustumCulled = false; g.add(motes);
  // regulator wall clock (the reference time Tom checks against)
  const reg = new THREE.Group(); reg.position.set(-S + 0.08, 2.3, -1.6); reg.rotation.y = PI / 2; g.add(reg);
  mesh(reg, rbox(0.5, 1.2, 0.18, 0.03), MAT.wood("#5a2e1e"), 0, 0, 0); mesh(reg, new THREE.CircleGeometry(0.18, 32), M("#f4efe2", 0.5), 0, 0.3, 0.1);
  const regH = mesh(reg, rbox(0.015, 0.15, 0.01, 0.003), MAT.black(), 0, 0.37, 0.11);
  roomDressing(g, { S, H, stair });   // v7
  shadowAll(g);
  beams.forEach((b) => { b.castShadow = false; }); motes.castShadow = false; hole.castShadow = false;
  g.userData.dialBacks.forEach((d) => d.traverse((m) => { if (m.isMesh) m.castShadow = false; }));
  g.userData = { ...g.userData, S, H, dialY, movement: mv, pendulum: pend, pivot, stair, tinLid: lid, tinCoins, tin, bench, board: { set: setBoard }, lamps, beams, motes, regHand: regH,
    /** sunDir in world space; k = beam strength. Beams point from each dial along the sun direction (only sunlit dials). */
    updateBeams(sunDir, k, t) {
      const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), dl = sunDir.clone().negate().transformDirection(inv).normalize();
      for (const b of beams) {
        const a = b.userData.i * PI / 2, n = V(Math.sin(a), 0, Math.cos(a)), facing = -dl.dot(n);
        b.visible = k > 0.01 && facing > 0.15;
        if (!b.visible) continue;
        b.position.set(n.x * (S + 0.1), dialY, n.z * (S + 0.1)); const len = Math.min(16, (dialY + 0.5) / Math.max(0.15, -dl.y));
        b.lookAt(b.position.clone().add(dl).applyMatrix4(g.matrixWorld)); b.scale.set(1, 1, len); b.material.uniforms.uK.value = k * Math.min(1, facing * 1.6);
      }
      const m4 = new THREE.Matrix4(), R2 = rng(7);
      for (let i = 0; i < 400; i++) { const x = R2.s(S - 0.4), y = 0.4 + R2() * (H - 1.5), z = R2.s(S - 0.4), ph = R2() * 100;
        m4.makeTranslation(x + Math.sin(t * 0.3 + ph) * 0.3, y + Math.sin(t * 0.21 + ph * 2) * 0.25, z + Math.cos(t * 0.27 + ph) * 0.3); if (k < 0.01) m4.makeScale(0, 0, 0); motes.setMatrixAt(i, m4); }
      motes.instanceMatrix.needsUpdate = true; motes.material.color.set("#fff0d0").multiplyScalar(0.5 * Math.max(0.15, k)); motes.count = 160;
    },
  };
  return g;
}

// ------------------------------------------------------------------ v7 set dressing (user 12.12.: "mehr Props, keine Szene
// mit leerem Hintergrund, realistischer"): wainscot, pipes + conduit, shelves with jars/boxes/books/spare wheels, pegboard
// with tools, blueprints + calendar on the walls, floor clutter (toolbox, sacks, barrel, stool, broom, bucket, papers),
// chain hoist from the beams. Keeps clear of the dial holes (|u| < 3.7 for y 2.9..10.1), the movement, stair and walkway.
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function blueprintTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 680, (x, w, h) => {
    x.fillStyle = "#1f4f86"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(255,255,255,0.08)"; x.lineWidth = 1;
    for (let i = 0; i < w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 16) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    x.strokeStyle = "rgba(235,245,255,0.85)"; x.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { const cx = 90 + r() * 330, cy = 140 + r() * 380, R = 40 + r() * 80, n = 14 + Math.floor(r() * 30);
      x.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? R : R * 0.9; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.stroke();
      x.beginPath(); x.arc(cx, cy, R * 0.25, 0, 7); x.stroke(); for (let s = 0; s < 5; s++) { const a = s * 1.2566; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.25, cy + Math.sin(a) * R * 0.25); x.lineTo(cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); x.stroke(); } }
    x.lineWidth = 1.5; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(40, 600); x.lineTo(470, 600); x.stroke(); x.setLineDash([]);
    x.fillStyle = "rgba(235,245,255,0.9)"; x.font = "bold 34px Georgia, serif"; x.fillText("GREAT CLOCK", 40, 60); x.font = "22px Georgia, serif"; x.fillText("ESCAPEMENT · SHEET " + (1 + Math.floor(r() * 9)), 40, 92); x.fillText("1859", 400, 650);
    x.strokeRect(20, 20, w - 40, h - 40);
  });
}
const calendarTex = () => canvasTex(256, 360, (x, w, h) => {
  x.fillStyle = "#efe6d0"; x.fillRect(0, 0, w, h); x.fillStyle = "#9a2a22"; x.fillRect(0, 0, w, 70); x.fillStyle = "#fff"; x.font = "bold 40px Georgia, serif"; x.textAlign = "center"; x.fillText("JUNE", w / 2, 50);
  x.fillStyle = "#3a3028"; x.font = "18px Georgia, serif"; for (let i = 0; i < 30; i++) x.fillText(String(i + 1), 28 + (i % 7) * 33, 110 + Math.floor(i / 7) * 48);
  x.strokeStyle = "#b02a22"; x.lineWidth = 3; x.beginPath(); x.arc(28 + 3 * 33, 104 + 48, 16, 0, 7); x.stroke(); });
const labelTex = (txt, bg = "#e8dcc0") => canvasTex(128, 64, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = "#3a2e22"; x.font = "bold 22px Georgia, serif"; x.textAlign = "center"; x.fillText(txt, w / 2, 40); });
const signTex = () => canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#2a2622"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c9a046"; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = "#e9d6a0"; x.font = "bold 46px Georgia, serif"; x.textAlign = "center"; x.fillText("KEEP OIL OFF", w / 2, 72); x.font = "30px Georgia, serif"; x.fillText("THE PENDULUM", w / 2, 120); });

export function roomDressing(g, { S, H, stair, seed = 5 }) {
  const r = rng(seed), d = new THREE.Group(); d.name = "dressing"; g.add(d);
  const wood = (c) => MAT.wood(c), panel = wood("#4a3020"), trim = wood("#5e3d26");
  // each wall as a local frame: u along the wall, v = height, n = out of the wall (into the room)
  const walls = [{ a: 0, z: -S }, { a: PI / 2, x: -S }, { a: -PI / 2, x: S }];
  const W_ = (w) => { const grp = new THREE.Group(); grp.rotation.y = w.a; if (w.z !== undefined) grp.position.set(0, 0, w.z); else grp.position.set(w.x, 0, 0); d.add(grp); return grp; };
  const back = W_(walls[0]), left = W_(walls[1]), right = W_(walls[2]);
  // wainscot: dark panels + chair rail on all three walls (skip the bench / stair stretches where it is hidden anyway)
  for (const [wg, u0, u1] of [[back, -S, S], [left, -S, S], [right, -S, S - 2.8]]) {
    mesh(wg, rbox(u1 - u0, 1.25, 0.06, 0.01), panel, (u0 + u1) / 2, 0.63, 0.03);
    mesh(wg, rbox(u1 - u0, 0.09, 0.12, 0.02), trim, (u0 + u1) / 2, 1.28, 0.06);
    mesh(wg, rbox(u1 - u0, 0.16, 0.1, 0.02), trim, (u0 + u1) / 2, 0.08, 0.05);
    for (let u = u0 + 0.55; u < u1 - 0.3; u += 1.1) mesh(wg, rbox(0.8, 0.8, 0.03, 0.01), wood("#563824"), u, 0.66, 0.075);
  }
  // copper pipes + brackets along back and left wall, conduit with a switch box
  const cu = MAT.copper(), ir = MAT.iron();
  for (const [wg, y, rad] of [[back, 2.62, 0.06], [back, 2.8, 0.045], [left, 2.62, 0.06], [left, 2.8, 0.045]]) {
    const p = mesh(wg, new THREE.CylinderGeometry(rad, rad, 2 * S, 10), cu, 0, y, 0.16, 0, 0, PI / 2);
    for (let u = -S + 0.5; u < S; u += 1.4) mesh(wg, rbox(0.06, 0.16, 0.2, 0.01), ir, u, y, 0.1);
  }
  mesh(back, new THREE.CylinderGeometry(0.06, 0.06, 2.62, 10), cu, -S + 0.16, 1.31, 0.16);       // drop into the floor in the corner
  mesh(back, new THREE.CylinderGeometry(0.025, 0.025, H - 3.4, 6), ir, 4.6, 3.4 + (H - 3.4) / 2, 0.08);  // conduit up to the ceiling
  mesh(back, rbox(0.32, 0.42, 0.12, 0.02), M("#3a4a40", 0.5, 0.4), 4.6, 3.3, 0.08); mesh(back, rbox(0.06, 0.14, 0.05, 0.01), MAT.brass(), 4.6, 3.32, 0.16);
  // shelves on the back wall, left column (u -5.2..-3.8): jars, boxes, books, spare wheels
  const shelfAt = (wg, uc, w, ys) => { for (const y of ys) { mesh(wg, rbox(w, 0.06, 0.42, 0.01), wood("#6a4428"), uc, y, 0.21); for (const s of [-1, 1]) mesh(wg, rbox(0.05, 0.22, 0.3, 0.01), ir, uc + s * (w / 2 - 0.15), y - 0.13, 0.15); } };
  const jarCols = ["#c79a4a", "#8a5a2a", "#5a7a5a", "#a8a090", "#7a3a2a"];
  const fill = (wg, uc, w, y) => { let u = uc - w / 2 + 0.14;
    while (u < uc + w / 2 - 0.14) { const k = r(); let dw = 0.2;
      if (k < 0.3) { const h = 0.18 + r() * 0.12; mesh(wg, new THREE.CylinderGeometry(0.07, 0.07, h, 12), new THREE.MeshPhysicalMaterial({ color: jarCols[Math.floor(r() * 5)], roughness: 0.25, transmission: 0, clearcoat: 0.6 }), u, y + 0.03 + h / 2, 0.22); mesh(wg, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12), MAT.brass(), u, y + 0.04 + h, 0.22); dw = 0.18; }
      else if (k < 0.6) { const n = 3 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const bh = 0.24 + r() * 0.1; mesh(wg, rbox(0.05, bh, 0.26, 0.005), M(["#6a2a22", "#2a3a5a", "#3a5a3a", "#7a6040", "#4a3a5a"][Math.floor(r() * 5)], 0.7), u + i * 0.055, y + 0.03 + bh / 2, 0.2, 0, 0, i === n - 1 ? 0.25 : 0); } dw = n * 0.055 + 0.1; }
      else if (k < 0.8) { const bw = 0.22 + r() * 0.12, bh = 0.14 + r() * 0.1; const b = mesh(wg, rbox(bw, bh, 0.28, 0.01), M(r() < 0.5 ? "#b89a6a" : "#8a6a48", 0.85), u + bw / 2 - 0.1, y + 0.03 + bh / 2, 0.21); mesh(wg, new THREE.PlaneGeometry(bw * 0.6, bh * 0.45), new THREE.MeshStandardMaterial({ map: labelTex(["SPRINGS", "PINS", "WICKS", "OIL", "BOLTS"][Math.floor(r() * 5)]), roughness: 0.9 }), u + bw / 2 - 0.1, y + 0.03 + bh / 2, 0.352); dw = bw + 0.06; }
      else { const R = 0.12 + r() * 0.08; const gw = mesh(wg, new THREE.TorusGeometry(R, 0.03, 6, 20), MAT.brass(), u + 0.02, y + 0.03 + R + 0.03, 0.12, 0.15, 0, 0); for (let t = 0; t < 12; t++) { const a = t / 12 * PI * 2; mesh(gw, rbox(0.04, 0.05, 0.03, 0.005), MAT.brass(), Math.cos(a) * (R + 0.03), Math.sin(a) * (R + 0.03), 0, 0, 0, a); } dw = 2 * R + 0.08; }
      u += dw; } };
  shelfAt(back, -4.5, 1.3, [3.4, 4.5, 5.6, 6.7]); for (const y of [3.4, 4.5, 5.6, 6.7]) fill(back, -4.5, 1.3, y);
  // pegboard with tools on the back wall, right column
  mesh(back, rbox(1.3, 1.9, 0.04, 0.01), M("#a88a62", 0.9), 4.45, 5.6, 0.04);
  for (let i = 0; i < 9; i++) { const u = 3.95 + (i % 3) * 0.48, y = 6.2 - Math.floor(i / 3) * 0.6, k = i % 4;
    mesh(back, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 5), ir, u, y + 0.22, 0.1, PI / 2);
    if (k === 0) { mesh(back, rbox(0.06, 0.34, 0.04, 0.01), wood("#a06a3a"), u, y, 0.1); mesh(back, rbox(0.2, 0.08, 0.05, 0.01), MAT.steel(), u, y + 0.18, 0.1); }      // hammer
    else if (k === 1) mesh(back, rbox(0.05, 0.42, 0.02, 0.005), MAT.steel(), u, y, 0.1, 0, 0, 0.1);                                                                    // spanner
    else if (k === 2) { mesh(back, rbox(0.05, 0.2, 0.05, 0.01), M("#b8402a", 0.5), u, y + 0.08, 0.1); mesh(back, new THREE.CylinderGeometry(0.01, 0.01, 0.22, 5), MAT.steel(), u, y - 0.12, 0.1); }   // screwdriver
    else mesh(back, new THREE.TorusGeometry(0.11, 0.02, 6, 16), MAT.steel(), u, y, 0.1); }
  // signs, blueprints, calendar
  mesh(back, new THREE.PlaneGeometry(1.25, 0.39), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.6 }), 4.45, 7.0, 0.03);
  for (const [wg, u, y, s] of [[left, -4.5, 5.2, 11], [left, 4.4, 5.6, 12], [right, -4.45, 5.4, 13]]) {
    mesh(wg, rbox(1.12, 1.46, 0.04, 0.01), wood("#3a2618"), u, y, 0.03);
    mesh(wg, new THREE.PlaneGeometry(1.0, 1.33), new THREE.MeshStandardMaterial({ map: blueprintTex(s), roughness: 0.75 }), u, y, 0.055); }
  mesh(left, new THREE.PlaneGeometry(0.52, 0.73), new THREE.MeshStandardMaterial({ map: calendarTex(), roughness: 0.9 }), 4.4, 3.55, 0.03, 0, 0, 0.03);
  // coat hooks with a coat + scarf on the right wall near the stair
  mesh(right, rbox(1.0, 0.1, 0.06, 0.01), trim, -3.0, 2.3, 0.05);
  { const coat = mesh(right, new THREE.CylinderGeometry(0.22, 0.34, 1.1, 12, 1, true), M("#3a3a4a", 0.9, 0, { side: THREE.DoubleSide }), -3.2, 1.7, 0.22); coat.scale.z = 0.5;
    mesh(right, new THREE.CylinderGeometry(0.06, 0.05, 0.8, 8), M("#a8382a", 0.9), -2.75, 1.9, 0.12, 0, 0, 0.08); }
  // floor clutter
  const fl = new THREE.Group(); d.add(fl);
  { const tb = new THREE.Group(); tb.position.set(-1.2, 0, -3.9); tb.rotation.y = 0.2; fl.add(tb);    // open toolbox
    mesh(tb, rbox(0.7, 0.3, 0.32, 0.02), M("#9a2a22", 0.45, 0.3), 0, 0.15, 0); mesh(tb, rbox(0.7, 0.03, 0.32, 0.01), M("#8a241e", 0.45, 0.3), 0, 0.42, -0.26, 1.1, 0, 0);
    for (let i = 0; i < 4; i++) mesh(tb, rbox(0.04, 0.26, 0.04, 0.005), i % 2 ? MAT.steel() : wood("#a06a3a"), -0.24 + i * 0.15, 0.36, 0.02, 0.2 * (i - 1.5), 0, 0.15); }
  for (const [x, z, s, ry] of [[-4.6, 4.5, 1, 0.3], [-4.1, 4.75, 0.85, -0.4]]) { const sk = mesh(fl, new THREE.SphereGeometry(0.36 * s, 12, 8), M("#b09a72", 0.95), x, 0.28 * s, z, 0, ry, 0); sk.scale.set(1, 0.85, 0.75); }   // sacks
  { const br = new THREE.Group(); br.position.set(3.0, 0, -4.6); fl.add(br); mesh(br, new THREE.CylinderGeometry(0.34, 0.34, 0.95, 18), M("#5a3a24", 0.7), 0, 0.475, 0);   // oil barrel
    for (const y of [0.15, 0.8]) mesh(br, new THREE.TorusGeometry(0.345, 0.02, 6, 24), ir, 0, y, 0, PI / 2); mesh(br, new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), MAT.brass(), 0.15, 0.97, 0.1); }
  { const st = new THREE.Group(); st.position.set(-3.7, 0, 2.6); fl.add(st); mesh(st, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), wood("#7a5030"), 0, 0.6, 0);   // stool
    for (let i = 0; i < 3; i++) { const a = i * 2.09; mesh(st, new THREE.CylinderGeometry(0.025, 0.03, 0.62, 6), wood("#6a4428"), Math.cos(a) * 0.14, 0.3, Math.sin(a) * 0.14, Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); } }
  { const bm = new THREE.Group(); bm.position.set(-S + 0.2, 0, -2.9); bm.rotation.z = -0.14; fl.add(bm); mesh(bm, new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), wood("#a07040"), 0, 0.85, 0); mesh(bm, rbox(0.1, 0.22, 0.34, 0.02), M("#a8905a", 0.95), 0, 0.12, 0); }  // broom
  { const bk = mesh(fl, new THREE.CylinderGeometry(0.17, 0.13, 0.32, 14, 1, true), M("#8a9098", 0.4, 0.8, { side: THREE.DoubleSide }), 1.6, 0.16, -4.6); mesh(fl, new THREE.CircleGeometry(0.13, 14), M("#7a8088", 0.4, 0.8), 1.6, 0.005, -4.6, -PI / 2); }  // bucket
  for (let i = 0; i < 4; i++) mesh(fl, new THREE.PlaneGeometry(0.21, 0.3), M(i % 2 ? "#e8e0cc" : "#dcd2b8", 0.95, 0, { side: THREE.DoubleSide }), -2.2 + r.s(0.6), 0.012 + i * 0.002, 3.4 + r.s(0.5), -PI / 2, 0, r.s(1.2));  // dropped notes
  for (const [x, z, R] of [[2.4, -4.95, 0.55], [1.7, -5.0, 0.4]]) { const gw = mesh(fl, new THREE.TorusGeometry(R, 0.06, 6, 28), MAT.brass(), x, R + 0.02, z, -0.18, 0, 0);   // spare wheels leaning on the wall
    for (let t = 0; t < 24; t++) { const a = t / 24 * PI * 2; mesh(gw, rbox(0.07, 0.08, 0.06, 0.005), MAT.brass(), Math.cos(a) * (R + 0.05), Math.sin(a) * (R + 0.05), 0, 0, 0, a); }
    for (let s = 0; s < 4; s++) mesh(gw, rbox(0.04, 2 * R, 0.04, 0.005), MAT.brass(), 0, 0, 0, 0, 0, s * PI / 4); }
  // chain hoist hanging from a beam over the movement
  { const ch = new THREE.Group(); ch.position.set(-1.6, 0, -3.0); d.add(ch);
    for (let y = 4.6; y < H - 0.4; y += 0.12) mesh(ch, new THREE.TorusGeometry(0.035, 0.012, 4, 8), ir, 0, y, 0, 0, (Math.round(y / 0.12) % 2) * PI / 2, 0);
    mesh(ch, rbox(0.3, 0.38, 0.16, 0.03), M("#7a6a2a", 0.5, 0.6), 0, H - 0.65, 0); mesh(ch, new THREE.TorusGeometry(0.09, 0.025, 6, 14, PI * 1.4), ir, 0, 4.45, 0, 0, 0, PI * 0.8); }
  return d;
}
