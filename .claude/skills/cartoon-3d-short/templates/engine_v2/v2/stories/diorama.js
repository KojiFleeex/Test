// DIORAMA look test (2026-12-12): the story world is a hand-built tabletop model. Square plinth with soil strata
// and a resin river cut at the edge, standing on a wooden work table in a dim workshop; our own stick figures are
// game pieces on round bases. Tilt-shift DOF + warm desk-lamp "sun" sell the miniature. 3 frames = 3 test shots.
import * as THREE from "three";
import { makeTerrain, scatterTrees, scatterGrass } from "../terrain.js";
import * as P from "../props.js";
import { clockTower } from "../clock.js";
import { parliament, lampStandard } from "../city.js";
import { water } from "../fx.js";
import { giantHand } from "../hand.js";
import { stick } from "../stick3d.js";

export const frames = 300, fps = 30, preset = "golden";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HALF = 75, DEPTH = 9;                          // plinth half-size and thickness (world m)

// ---------------------------------------------------------------- canvas textures
function strataTex() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d");
  const bands = [["#4f8a2a", 0.05], ["#5b3b22", 0.14], ["#7a5233", 0.2], ["#9b7650", 0.16], ["#6d4a2e", 0.18], ["#b8a07a", 0.12], ["#5a4632", 0.15]];
  let y = 0; for (const [col, h] of bands) { x.fillStyle = col; x.fillRect(0, y, 512, h * 256 + 1); y += h * 256; }
  const r = P.rng(7); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "30,20,10" : "230,210,180"},${0.12 + r() * 0.2})`; const s = 1 + r() * 5; x.beginPath(); x.ellipse(r() * 512, 20 + r() * 236, s, s * 0.7, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); return t;
}
function woodTex() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const x = c.getContext("2d"), r = P.rng(3);
  for (let i = 0; i < 8; i++) { const base = ["#8a5a34", "#7d5030", "#94623a", "#835532"][i % 4]; x.fillStyle = base; x.fillRect(0, i * 128, 1024, 128);
    for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(40,22,10,${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const yy = i * 128 + r() * 128; x.moveTo(0, yy); x.bezierCurveTo(300, yy + r() * 10 - 5, 700, yy + r() * 10 - 5, 1024, yy + r() * 6 - 3); x.stroke(); }
    x.fillStyle = "rgba(20,10,5,0.6)"; x.fillRect(0, i * 128, 1024, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); t.anisotropy = 8; return t;
}

export async function build({ scene, look, camera }) {
  // ---------------------------------------------- workshop around the model (dark, warm, out of focus)
  const room = new THREE.Group(); scene.add(room);
  const tableY = -DEPTH;
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.55 })); table.rotation.x = -Math.PI / 2; table.position.y = tableY; table.receiveShadow = true; room.add(table);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1600, 900, 1600), new THREE.MeshStandardMaterial({ color: "#3a2e26", roughness: 0.9, side: THREE.BackSide })); walls.position.y = tableY + 440; room.add(walls);
  // a bright window far behind (bokeh highlight) + shelf clutter silhouettes
  const win = new THREE.Mesh(new THREE.PlaneGeometry(420, 300), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe2ff").multiplyScalar(2.2), toneMapped: true })); win.position.set(-150, tableY + 330, -799); room.add(win);
  for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(i === 1 ? 420 : 12, i === 1 ? 12 : 300, 4), new THREE.MeshStandardMaterial({ color: "#2a211b" })); bar.position.set(-150 + (i === 1 ? 0 : (i - 1) * 105), tableY + 330, -796); room.add(bar); }
  const tools = P.rng(12); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(P.rbox(30 + tools() * 50, 40 + tools() * 120, 30 + tools() * 40, 3), P.M(["#6a2f24", "#2f4a5a", "#c9a24a", "#4a3a2a", "#e0d6c0"][i % 5], 0.7)); b.position.set(160 + i * 55, tableY + 30, -330 - tools() * 120); room.add(b); }
  // paint pots + brush on the table next to the plinth (scale cue: the model is small)
  for (const [x, z, c] of [[112, 40, "#c0392b"], [124, 18, "#2f6aa8"], [104, 66, "#f2b632"]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 13, 32), P.M("#d9d9d9", 0.3, 0.8)); pot.position.set(x, tableY + 6.5, z); room.add(pot);
    const paint = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.4, 0.5, 32), P.M(c, 0.2)); paint.position.set(x, tableY + 13, z); room.add(paint); }
  { const brush = new THREE.Group(); const hnd = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.2, 90, 12), P.M("#b5482f", 0.35)); hnd.rotation.z = Math.PI / 2; brush.add(hnd);
    const fer = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 10, 12), P.M("#cfcfcf", 0.3, 1)); fer.rotation.z = Math.PI / 2; fer.position.x = -50; brush.add(fer);
    brush.position.set(95, tableY + 2, 95); brush.rotation.y = 0.5; room.add(brush); }
  P.shadowAll(room); walls.castShadow = false; walls.receiveShadow = false; win.castShadow = false;

  // ---------------------------------------------- the model: plinth (terrain square) + strata sides
  const flats = [{ x: 0, z: -10, r: 70, y: 0, blend: 6 }];
  for (let x = -90; x <= 90; x += 8) flats.push({ x, z: 52, r: 9, y: -3, blend: 3 });
  const ter = makeTerrain({ biome: "meadow", seed: 5, height: 1.2, size: HALF * 2, seg: 300, flat: flats,
    palette: { ground: ["#3f7a1c", "#62a82a", "#a8cf48"], verge: "#6fb03a" },
    paths: [{ points: [[-80, 26], [80, 26]], width: 7, kind: "road" }, { points: [[14, 26], [14, -4]], width: 4, kind: "road" }] });
  scene.add(ter.group);
  const strata = strataTex(), sideM = new THREE.MeshStandardMaterial({ map: strata, roughness: 0.85 });
  for (const [x, z, ry] of [[0, HALF, 0], [0, -HALF, Math.PI], [HALF, 0, Math.PI / 2], [-HALF, 0, -Math.PI / 2]]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, DEPTH + 0.6), sideM); s.position.set(x, -DEPTH / 2 + 0.3, z); s.rotation.y = ry; s.receiveShadow = true; scene.add(s); }
  // resin river: glossy blue slab cut by the front edge
  const river = water({ w: HALF * 2, d: 14, color: "#2f6f86", amp: 0.06 }); river.position.set(0, -1.4, 52); scene.add(river);
  const resin = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 - 0.2, 1.8, 14), new THREE.MeshPhysicalMaterial({ color: "#2b7a92", roughness: 0.05, transmission: 0.0, clearcoat: 1, transparent: true, opacity: 0.85 }));
  resin.position.set(0, -2.3, 52); scene.add(resin);
  // landmarks
  const T = clockTower({}); T.position.set(0, 0, -12); T.userData.setTime?.(9.2); scene.add(T);
  const parl = parliament({ x0: -10, L: 58, D: 22, H: 18, z: -14 }); scene.add(parl);
  for (const x of [-40, -20, 0, 20, 40]) { const l = lampStandard({ h: 4, n: 1 }); l.position.set(x + 4, 0, 30.5); scene.add(l); }
  scene.add(scatterTrees(ter, { kind: "broadleaf", points: [[28, 6, 1.1], [40, -8, 1.25], [52, 12, 1.0], [36, 34, 0.9], [-30, 36, 1.05], [-55, 38, 1.1], [62, -30, 1.2], [58, 40, 0.95]], avoidFlat: false, seed: 8 }));
  for (const [x, z, s] of [[24, 14, 1], [46, 22, 2]]) { const h = P.house({ style: "brick", floors: 3, w: 9, d: 8, roofColor: "#4a4f5a", seed: 400 + s }); h.position.set(x + 22, 0, z - 40); scene.add(h); }
  scene.add(scatterGrass(ter, { area: { x: 14, z: 10, r: 14 }, count: 40000, seed: 3 }));
  P.shadowAll(scene);

  // ---------------------------------------------- the pieces
  const A = stick({ accent: "#d8432f", hat: "top", seed: 1, baseCol: "#8a5a30" });    // clockmaker (top hat, red)
  const B = stick({ accent: "#2f6aa8", hat: "cap", seed: 2, baseCol: "#6a8a9a" });    // worker (blue cap) - gets hopped in
  const C = stick({ accent: "#f2b632", seed: 3, baseCol: "#9a6a3a" });                // kid (yellow)
  const gy = (x, z) => ter.heightAt(x, z) + 0.16;                                    // road decal sits above the terrain
  const PA = V(13, 0, 8), PC = V(16.4, 0, 7.0), PB0 = V(19.0, 0, 13.5), PB1 = V(14.8, 0, 9.8);
  A.position.set(PA.x, gy(PA.x, PA.z), PA.z); C.position.set(PC.x, gy(PC.x, PC.z), PC.z);
  scene.add(A, B, C);
  // the maker's hand: reaches in, picks B up by the head, sets him down, leaves (1 cm = 0.55 m)
  const HS = 0.36, HAND = giantHand({ sleeve: "#3f5f8a" }); HAND.scale.setScalar(HS); scene.add(HAND);
  const _p = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  // landing dust ring
  const dust = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: "#e8dcc4", transparent: true, opacity: 0, depthWrite: false }));
  dust.rotation.x = Math.PI / 2; scene.add(dust);
  // floating workshop dust (out of focus = soft bokeh specks in the wide)
  { const n = 500, pos = new Float32Array(n * 3), R = P.rng(21); for (let i = 0; i < n; i++) { pos[i * 3] = (R() - 0.5) * 420; pos[i * 3 + 1] = R() * 160 - 5; pos[i * 3 + 2] = (R() - 0.5) * 420 + 60; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: new THREE.Color("#ffd9a0").multiplyScalar(1.6), size: 0.5, transparent: true, opacity: 0.22, depthWrite: false }))); }

  // ---------------------------------------------- timeline (10 s): table wide -> swoop to the pieces -> hop -> crane to the dial
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const HOP0 = 168, HOP1 = 186, TICK = 276;
  const DIAL = [0, 52.5, -5.3];
  // camera keys: f, pos, look, bokeh. Hermite through the keys (Catmull tangents) = one continuous flight, no cuts.
  const K = [
    { f: 0, pos: [228, 66, 268], look: [-12, 12, 0], b: 3.0 },
    { f: 60, pos: [175, 52, 212], look: [-4, 10, 2], b: 3.2 },
    { f: 118, pos: [48, 15, 46], look: [12, 2, 7], b: 4.2 },
    { f: 150, pos: [25, 7.0, 22], look: [14.8, 1.6, 8.6], b: 5.0, hold: true },
    { f: 205, pos: [23.6, 6.3, 20.4], look: [14.8, 1.7, 8.6], b: 5.0, hold: true },
    { f: 245, pos: [17, 26, 24], look: [4, 40, -4], b: 3.6 },
    { f: 272, pos: [9, 47, 18], look: DIAL, b: 3.4 },
    { f: 300, pos: [6.5, 50, 11], look: DIAL, b: 3.6 },
  ];
  const herm = (key, f) => {
    let i = 0; while (i < K.length - 2 && f >= K[i + 1].f) i++;
    const a = K[i], b = K[i + 1], u = cl((f - a.f) / (b.f - a.f)), dt = b.f - a.f;
    const tan = (j) => (j <= 0 || j >= K.length - 1 || K[j].hold) ? null : K[j + 1][key].map((v, c) => (v - K[j - 1][key][c]) / (K[j + 1].f - K[j - 1].f));
    const ta = tan(i), tb = tan(i + 1), h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
    return a[key].map((v, c) => h00 * v + h10 * dt * (ta ? ta[c] : 0) + h01 * b[key][c] + h11 * dt * (tb ? tb[c] : 0));
  };
  const bokehAt = (f) => { let i = 0; while (i < K.length - 2 && f >= K[i + 1].f) i++; const a = K[i], b = K[i + 1]; return a.b + (b.b - a.b) * sm(a.f, b.f, f); };
  const rig = (f) => ({ pos: herm("pos", f), look: herm("look", f), fov: 30 + 4 * sm(205, 260, f) });
  const dist = (f) => { const r = rig(f); return Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]); };

  return {
    rig,
    lookAt: () => ({ preset: "golden", over: { relAz: undefined, sunAz: 115, sunEl: 32, sunI: 6.5, sunColor: "#ffe4bf", exposure: 1.2, envI: 0.6, skyTop: "#9a8a78", skyMid: "#c4b096", skyHor: "#e2ceb0", ground: "#6a4a30", fogDensity: 0.0,
      shadowSoft: 4, godrays: 0, sunDisc: 0, ao: { radius: 1.6, intensity: 3.2 }, bloom: { threshold: 0.9, intensity: 0.55 },
      grade: { sat: 1.08, contrast: 1.1, lift: [0.0, 0.0, 0.01], gain: [1.02, 1.0, 0.98], warmHi: 0.02, coolLo: 0.03 } } }),
    // shadow frustum glides with the flight (a hard switch pops every shadow)
    shadowFocus: (f) => { const k = sm(60, 150, f), u = sm(205, 272, f); return [13 * k * (1 - u), 40 * u, 6 * k * (1 - u) - 6 * u]; },
    shadowRadius: (f) => 120 - 98 * sm(60, 150, f) + 30 * sm(205, 272, f),
    dofAt: (f) => { const d = dist(f), hk = sm(136, 152, f) * (1 - sm(205, 220, f)); return { focus: d - 1.5 * hk, range: Math.max(1.2, d * (0.17 + 0.25 * hk)), bokeh: bokehAt(f) }; },
    mbAt: () => 0.12,
    update(f, cam) {
      const t = f / fps;
      // --- B: lifted off-stage and set down next to A, like a hand moving a game piece
      const u = cl((f - HOP0) / (HOP1 - HOP0)), hopE = sm(0, 1, u);
      const bx = PB0.x + (PB1.x - PB0.x) * hopE, bz = PB0.z + (PB1.z - PB0.z) * hopE;
      const lift = Math.sin(Math.PI * u) * 2.2 + (u > 0 && u < 1 ? 0.15 : 0);
      B.position.set(bx, gy(bx, bz) + lift, bz);
      B.rotation.z = (u > 0 && u < 1 ? Math.sin(u * Math.PI * 3) * 0.08 : 0);
      const land = f - HOP1, squash = land >= 0 && land < 10 ? 1 - 0.12 * Math.sin((land / 10) * Math.PI) * Math.exp(-land / 6) : 1;
      B.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      // --- hand: thumb side to the lens, arm leaning back up out of frame; pinch point locked on B's head
      { const grip = sm(156, 165, f) * (1 - sm(187, 194, f));
        HAND.userData.pose(grip);
        const toCam = Math.atan2(cam.position.x - B.position.x, cam.position.z - B.position.z);
        _e.set(0, toCam - Math.PI / 2, 0, "YXZ"); _q.setFromEuler(_e);
        _q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0.45)));
        HAND.quaternion.copy(_q);
        const head = V(B.position.x, B.position.y + 1.95 * B.scale.y, B.position.z);
        const away = (1 - sm(136, 160, f)) + sm(192, 220, f);   // 1 = far up out of frame
        head.y += away * 22; head.x -= away * 3; head.z -= away * 6;
        _p.copy(HAND.userData.pinch()).multiplyScalar(HS).applyQuaternion(_q);
        HAND.position.copy(head).sub(_p);
        HAND.visible = f >= 128 && f < 228; }
      dust.position.set(PB1.x, gy(PB1.x, PB1.z) + 0.04, PB1.z);
      { const k = cl(land / 16); dust.scale.setScalar(0.9 + 1.0 * k); dust.material.opacity = land >= 0 && land < 16 ? 0.5 * (1 - k) : 0; }
      // --- face the lens 3/4 (faces must read)
      for (const [p, k] of [[A, 0.35], [B, -0.3], [C, -0.45]]) p.rotation.y = Math.atan2(cam.position.x - p.position.x, cam.position.z - p.position.z) + k;
      // --- acting
      const talkA = f >= 128 && f < 172, pointUp = f >= 132 && f < 250;
      A.userData.set(t, { arms: [[0.35, 0.25], pointUp ? [2.75 * sm(132, 140, f), 0.15, 0.2] : [0.4, 0.3]], mouth: talkA ? "talk" : f >= 196 && f < 230 ? "oh" : "smile", brow: talkA ? 0.2 : -0.2, nod: talkA ? 0 : -0.05 });
      const inAir = u > 0 && u < 1, shocked = f >= HOP0 && f < 236;
      B.userData.set(t, { arms: inAir ? [[2.2, 0.9], [2.2, 0.9]] : shocked ? [[1.5 + 0.1 * Math.sin(t * 9), 1.4], [1.5, 1.4]] : [[0.3, 0.2], [0.3, 0.2]], mouth: shocked ? "oh" : "smile", brow: shocked ? -0.9 : 0, lean: shocked && !inAir ? -0.08 : 0 });
      const wave = f >= 100 && f < 168, cheer = f >= 192 && f < 250;
      C.userData.set(t, { arms: cheer ? [[2.6, 0.4 + 0.25 * Math.sin(t * 11)], [2.6, 0.4 + 0.25 * Math.sin(t * 11 + 1)]] : wave ? [[0.3, 0.2], [2.3, 0.7 + 0.5 * Math.sin(t * 9)]] : [[0.3, 0.2], [0.3, 0.2]], mouth: cheer ? "talk" : "smile", brow: 0 });
      if (cheer) C.position.y = gy(PC.x, PC.z) + Math.max(0, Math.sin((f - 192) * 0.5)) * 0.35; else C.position.y = gy(PC.x, PC.z);
      // --- the clock: minute hand jumps a notch on the tick (the pennies gag lands here)
      const mins = 9 + 12 / 60 + (f >= TICK ? 1 / 60 : 0) + (f >= TICK && f < TICK + 4 ? 0.004 * Math.sin((f - TICK) * 2) : 0);
      T.userData.setTime?.(mins);
    },
  };
}
