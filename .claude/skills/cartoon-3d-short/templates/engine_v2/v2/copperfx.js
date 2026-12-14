// copperfx.js - HERO EFFECTS / PROPS for "Why Old Ships Wore Copper Pants" (HMS Alarm 1761). three r170, plain ES module.
// Every prop is a THREE.Group, hidden by default, animated ONLY by a pure `userData.set(f, opts)` of the VOICE frame f
// (frames render out of order: no state is carried between calls, every random value comes from a seeded rng).
// Units = model cm (a stick piece is ~1.8 tall). Frames/spots from ./stories/copper_layout.js (shared contract).
//
//   const FX = makeCopperFX(scene, overlay, { renderer });
//   FX.plank    origin = bottom centre of the plank, at [SPOT.bench, y 0.95] (bench top). 2.4 (X) x 0.35 (Y) x 0.5 (Z).
//               +X end has a museum CUTAWAY pocket (x 0.5..1.05): 3 white-lined tunnels opened as half-pipes, shipworm in the
//               middle one (head = 2 ridged shell valves at x ~0.97, rasping). Pieces: A [-1.2,-0.35] (held), B, C (pocket).
//     .userData.set(f, { floorY = 0 })   rasp 203..441 (crumbs trickle from a front bore hole 203..376 onto the bench);
//               HERO.plankBreak 441: cracks at x -0.35 / 0.5, B + C fall to LOCAL y floorY (pass floorY = benchTop - plankY
//               when the carpenter lifts it; keep the group level (rot x/z = 0) from 438 on), land flat by ~465.
//     .userData.handle   Object3D on piece A (front face near the left end) = where the carpenter's hand holds it.
//   FX.plankCrumbs  Group at the plank REST pose (bench): crumbs on the bench stay put when the story lifts the plank.
//   FX.counters origin = world 0; items at SPOT.counters (y 0, each item origin = its bottom centre), .userData.items =
//               { tar, oil, hair, skin }. tar bucket h .42, whale-oil cask h .5 (painted whale), hair/oakum tuft .5 wide,
//               sacrificial board .95 x .75 on 2 feet. set(f): springy pop on KEY.tar/whaleOil/hair/skin (from 1e-4, CM-17);
//               HERO.wormEats 590-618: a shipworm head chews a ragged hole through the board from behind (crumbs), then peeks.
//   FX.filmPlate origin = bottom centre at [macroStage x, 0, z] (default (30,0,55)), faces +Z. 1.7 x 1.25 copper-plate wall
//               (4 riveted plates, upper row overlaps the lower: overlap EDGE at y .56) on a hull backing + base; wet (drops),
//               thin pale-green film; set(f): flakes curl off the edge (HERO.filmFlake 1150-1245) and drift right-down;
//               barnacle larva drifts in 1190, tries to land 1214-1225, slides right-down 1225-1245, drifts off. Visible 1100-1251.
//   FX.soap     origin = bottom centre at [SPOT.soap, y BOARD.tableY]. Soap bar 9 (X) x 2.6 (Y) x 6 (Z), front face z = +3.
//               .userData.note = yellow sticky note (1.0). set(f): note stuck on the front face 1250..1300 (pressed ~1286),
//               slides right-down 1300-1314, peels off + lands flat on the table at ~1322. Soap always visible.
//   FX.galvanic origin = bottom centre at macroStage + (4,0,0) (default (34,0,55)), faces +Z. Museum cutaway on a plinth:
//               hull wood x[-1.05,0], copper plate x[0,.035], seawater block x[.035,1.0] (top y 1.15), iron bolt on axis y .7
//               (z 0, the cut plane) with its hex head (r .14) on the copper in the water. contact point = local (0.035, 0.7, 0).
//               set(f): closed until 1325, front slab slides away left HERO.galvOpen 1325-1345; bubbles at the iron 1340-1460;
//               HERO.ironEat 1428-1438 / 1446-1458: shank near the plate + head pitted and thinner, rust plumes sink into the
//               water; copper stays bright. Visible 1318-1469.
//   FX.bolt     origin = centre of the head on the hull surface, local +Z = outward hull normal (default at SPOT.boltWorld,
//               tilted rot.x -0.45; the lead aligns it to the plate). Head r .085. set(f, { hand: Vector3 world, groundY = 0.05 }):
//               flush + crusty < 1018, wiggle 1016-1020, head off at HERO.boltBreak 1020 (to `hand` if given, else pops out .2),
//               rust crumbs fall 1020-1034 to world groundY; dark hole + rust stain stay. .userData.head = the head group.
//   FX.bolts2   origin = bottom centre of the timber block (.7 x .4 x .5), default at SPOT.anvil y 0 (lead sets anvil top y).
//               .userData.old / .brass = bolt groups (origin = shank tip, axis +Y, length .66). set(f): both lie on the block
//               < 1784; brass stands up over the hole 1784-1790, one hit 1793-1796 drives it in (HERO.brassIn 1796) with a block
//               squash + bolt recoil. Story may override bolt poses before 1784 (hands).
//   FX.pants    origin = the clothespin grip point on the line; pants hang below (0.7 tall incl. waistband), default at the
//               wash-line midpoint (5.3, 1.55, 53.4). set(f, { hand: Vector3 world, onLine }): hidden f < 1836 (also at frame 0:
//               the LOOP SEAM is the story's job - hide the pants on the last loop frames or cut them out of HOOK0);
//               1836-1870 at `hand` (else hanging still on the line); from 1870 pinned, damped pendulum about the line (X axis),
//               amplitude ~.02 rad at END.
//   FX.splash   world-space group. set(f, { hull: Object3D | Box3, waterY = WATER_Y }): HERO.hoistSplash 40-62: water strands +
//               sheets run off the copper bottom (raycast on the hull Object3D, ellipsoid guess for a Box3), compact splash ring
//               with a crown + drops on the basin surface around the footprint (peak 47). Hidden outside 38-64.
//   FX.smoke    world-space pool of 24 low-poly cotton puffs. set(f, emitters[]) with emitter = { pos:[x,y,z]|Vector3,
//               dir:[x,y,z] (muzzle), f0, size = .6 }: bloom 0-7 frames out of the muzzle, drift with the wind (+X), shrink away
//               by f0+70. No fog, no glow.
//   FX.sign(text, opts) -> Group  wooden painted sign on posts (icefx.sign copy), .userData.set(f, f0) springy pop-up.
//   FX.update(f)                  convenience: default set(f) of plank, counters, filmPlate, soap, galvanic, bolt, bolts2, pants.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as P from "./props.js";
import { SPOT, HERO, KEY, BOARD, WATER_Y } from "./stories/copper_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (a, b, x) => cl((x - a) / (b - a));
const eo = (t) => 1 - Math.pow(1 - cl(t), 3);
const ei = (t) => Math.pow(cl(t), 2);
/** damped spring 0 -> 1 with overshoot, t in frames */
const spr = (t, w = 0.42, d = 0.16) => (t <= 0 ? 0 : 1 - Math.exp(-t * d) * Math.cos(t * w));
const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pop = (k) => Math.max(1e-4, k);          // CM-17: never a zero scale
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(), _p = V();

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const rep = (t, u, v) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(u, v); return c; };
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; };
/** ballistic point with a floor: p0, v0 (units/frame), gravity g; returns true when resting on the floor */
function ballistic(out, p0, v0, g, t, floorY) {
  const a = 0.5 * g, b = v0.y, c = Math.max(0, p0.y - floorY);
  const tl = (b + Math.sqrt(b * b + 4 * a * c)) / (2 * a), tt = Math.min(Math.max(t, 0), tl);
  out.set(p0.x + v0.x * tt, p0.y + v0.y * tt - a * tt * tt, p0.z + v0.z * tt); if (t >= tl) out.y = floorY; return t >= tl;
}

// ================================================================== TEXTURES
function woodTex(seed = 1, base = "#a8743f", vertical = true, knots = 1) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${r() < 0.55 ? "70,40,18" : "230,190,130"},${0.07 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 2.4; g.beginPath(); const p = r() * w;
      if (vertical) { g.moveTo(p, 0); g.bezierCurveTo(p + r.s(9), h * 0.33, p + r.s(9), h * 0.66, p + r.s(5), h); } else { g.moveTo(0, p); g.bezierCurveTo(w * 0.33, p + r.s(9), w * 0.66, p + r.s(9), w, p + r.s(5)); } g.stroke(); }
    for (let k = 0; k < knots; k++) { const x = 30 + r() * 190, y = 30 + r() * 190; g.fillStyle = "rgba(70,38,16,0.55)"; g.beginPath(); vertical ? g.ellipse(x, y, 4, 10, 0, 0, 7) : g.ellipse(x, y, 10, 4, 0, 0, 7); g.fill(); }
  });
}
function endGrainTex(seed = 2) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = P.rng(seed); g.fillStyle = "#cf9f68"; g.fillRect(0, 0, w, h); const cx = w * 0.35, cy = h * 1.25;
    for (let R = 8; R < h * 1.9; R += 5 + r() * 7) { g.strokeStyle = `rgba(130,78,34,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); }
    for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(90,50,20,0.35)"; g.lineWidth = 1; g.beginPath(); const a = -PI / 2 + r.s(0.8); g.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); g.lineTo(cx + Math.cos(a) * 330, cy + Math.sin(a) * 330); g.stroke(); }
  });
}
function copperTex(seed = 5) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = P.rng(seed); g.fillStyle = "#D9783A"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, R = 8 + r() * 36; const q = g.createRadialGradient(x, y, 0, x, y, R); const c = r.pick(["232,147,90", "194,98,44", "240,165,110", "184,90,42"]);
      q.addColorStop(0, `rgba(${c},${0.06 + r() * 0.12})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,205,150,${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,215,170,${0.05 + r() * 0.08})`; g.lineWidth = 0.6; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + r.s(30), y + r.s(8)); g.stroke(); }
  });
}
function rustTex(seed = 7) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = P.rng(seed); g.fillStyle = "#6B3A22"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = r.pick(["#8a4a26", "#a8602e", "#3e2214", "#5a2e18", "#b8743a", "#4a2a1a"]); g.globalAlpha = 0.3 + r() * 0.6; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 7 * r(), 0, 7); g.fill(); }
    g.globalAlpha = 1;
  });
}

// ================================================================== SHIPWORM HEAD (shared by plank + sacrificial board)
/** origin = head centre, faces +X. two ridged shell valves (hinge at the back) + pink collar. .userData.open(a) */
function wormHead(R, ridgeTex, bodyM) {
  const g = new THREE.Group();
  const shellM = new THREE.MeshStandardMaterial({ color: "#ffffff", map: ridgeTex, bumpMap: ridgeTex, bumpScale: 1.2, roughness: 0.55, emissive: "#3a3024", emissiveIntensity: 0.2 });
  const rimM = new THREE.MeshStandardMaterial({ color: "#7a6650", roughness: 0.6 });
  const valves = [1, -1].map((s) => {
    const piv = new THREE.Group(); piv.position.set(-R * 0.75, 0, 0); g.add(piv);
    const geo = new THREE.SphereGeometry(R, 26, 12, 0, 2 * PI, 0, PI / 2); geo.rotateX(s * PI / 2); geo.scale(1, 1, 0.8);
    mesh(piv, geo, shellM, R * 0.75, 0, s * 0.002);
    const rim = mesh(piv, new THREE.TorusGeometry(R * 0.985, R * 0.07, 6, 30), rimM, R * 0.75, 0, s * 0.003); rim.castShadow = false;
    return piv;
  });
  const collar = mesh(g, new THREE.SphereGeometry(R * 0.82, 18, 12), bodyM, -R * 0.95, -R * 0.05, 0); collar.scale.set(0.9, 0.95, 1);
  g.userData.open = (a) => { valves[0].rotation.y = -a; valves[1].rotation.y = a; };
  g.userData.open(0); return g;
}
const ridgeTexture = () => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = "#efe4cc"; g.fillRect(0, 0, w, h);
  for (let y = 3, k = 0; y < h; y += 7 + (k % 3), k++) { g.fillStyle = k % 4 === 0 ? "#c9a878" : "#fbf4e4"; g.fillRect(0, y, w, 2.5); g.fillStyle = "#9c8466"; g.fillRect(0, y + 3, w, 1.2); }
});

// ================================================================== MAIN
export function makeCopperFX(scene, overlay, { renderer } = {}) {
  const FX = {};
  const TX = { copper: copperTex(5), rust: rustTex(7), endGrain: endGrainTex(2), ridge: ridgeTexture() };
  // [CM-15] metal in a macro mirrors the dark ground -> keep it copper-orange: less metal, self-light from its own texture
  const copperM = new THREE.MeshStandardMaterial({ map: TX.copper, metalness: 0.7, roughness: 0.32, envMapIntensity: 1.25, emissive: "#ffffff", emissiveMap: TX.copper, emissiveIntensity: 0.24 });
  const copperWetM = new THREE.MeshStandardMaterial({ map: TX.copper, metalness: 0.55, roughness: 0.18, envMapIntensity: 1.4, emissive: "#ffffff", emissiveMap: TX.copper, emissiveIntensity: 0.42 });
  const copperCutM = new THREE.MeshStandardMaterial({ color: "#ec8a48", metalness: 0.75, roughness: 0.22, envMapIntensity: 1.4, emissive: "#5a2008", emissiveIntensity: 0.25 });
  const rustM = new THREE.MeshStandardMaterial({ map: TX.rust, bumpMap: TX.rust, bumpScale: 2.5, roughness: 0.95, metalness: 0.15 });
  const ironM = new THREE.MeshStandardMaterial({ color: "#605b56", metalness: 0.3, roughness: 0.55, envMapIntensity: 0.6 });
  const brassM = new THREE.MeshStandardMaterial({ color: "#e6c46a", metalness: 0.8, roughness: 0.26, envMapIntensity: 1.6, emissive: "#4a3410", emissiveIntensity: 0.3 });
  const dropM = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transmission: 1, thickness: 0.05, ior: 1.33, specularIntensity: 1, envMapIntensity: 1.5 });
  const wormM = new THREE.MeshStandardMaterial({ color: "#d9b0a6", roughness: 0.38, emissive: "#5a2a26", emissiveIntensity: 0.18 });
  const nailM = P.M("#3a3a3e", 0.4, 0.8);
  const crumbGeo = new THREE.DodecahedronGeometry(1, 0);
  const crumbIM = (parent, n, seed, cols) => { const im = new THREE.InstancedMesh(crumbGeo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n); const r = P.rng(seed);
    for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(r.pick(cols)).multiplyScalar(0.85 + r() * 0.3)); im.instanceColor.needsUpdate = true;
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; parent.add(im); return im; };
  const WOODCOL = ["#c99a5e", "#b07a44", "#e0b880", "#9a6a3a", "#d8a868"];
  const RUSTCOL = ["#6B3A22", "#8a4a26", "#a8602e", "#4a2a1a"];

  // ---------------------------------------------------------------- 1. PLANK CUTAWAY + SHIPWORM
  {
    const L = 2.4, W = 0.5, T = 0.35, YC = 0.16;
    const TUN = [{ z: -0.16, r: 0.05 }, { z: 0.0, r: 0.075 }, { z: 0.155, r: 0.05 }];
    const X = { a0: -1.2, ab: -0.35, bc: 0.5, cd: 1.05, d1: 1.2 };
    const plank = new THREE.Group(); plank.name = "plank"; plank.position.set(SPOT.bench[0], 0.95, SPOT.bench[1]); plank.visible = false; scene.add(plank);
    const sideT = rep(woodTex(11, "#a9743e", true, 2), 2.2, 1.0); sideT.rotation = 0;
    const capT = rep(TX.endGrain, 2, 2); capT.offset.set(0.5, 0);
    const sideM = new THREE.MeshStandardMaterial({ map: sideT, color: "#f0dcc4", roughness: 0.78 });
    const capM = new THREE.MeshStandardMaterial({ map: capT, roughness: 0.85 });
    const freshM = new THREE.MeshStandardMaterial({ map: capT, color: "#ffe9cc", roughness: 0.9 });     // freshly broken / cut faces
    const lineM = new THREE.MeshStandardMaterial({ color: "#dcc8a4", roughness: 0.95, side: THREE.DoubleSide, emissive: "#8a6a40", emissiveIntensity: 0.55, envMapIntensity: 0.15 });
    const holeM = new THREE.MeshStandardMaterial({ color: "#1e130a", roughness: 0.95 });
    const fullShape = new THREE.Shape(); fullShape.moveTo(-W / 2, 0); fullShape.lineTo(W / 2, 0); fullShape.lineTo(W / 2, T); fullShape.lineTo(-W / 2, T); fullShape.closePath();
    for (const t of TUN) { const h = new THREE.Path(); h.absarc(t.z, YC, t.r, 0, 2 * PI, true); fullShape.holes.push(h); }
    const pocketShape = new THREE.Shape(); pocketShape.moveTo(-W / 2, 0); pocketShape.lineTo(W / 2, 0); pocketShape.lineTo(W / 2, YC);
    for (const t of [...TUN].sort((a, b) => b.z - a.z)) { pocketShape.lineTo(t.z + t.r, YC); pocketShape.absarc(t.z, YC, t.r, 0, PI, true); }
    pocketShape.lineTo(-W / 2, YC); pocketShape.closePath();
    const solidShape = new THREE.Shape(); solidShape.moveTo(-W / 2, 0); solidShape.lineTo(W / 2, 0); solidShape.lineTo(W / 2, T); solidShape.lineTo(-W / 2, T); solidShape.closePath();
    const barX = (shape, x0, x1, cx) => { const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: 18 }); g.rotateY(-PI / 2); g.translate(x1 - cx, 0, 0); return g; };
    const tubeX = (r, x0, x1, cx, half = false) => { const g = new THREE.CylinderGeometry(r, r, x1 - x0, 20, 1, true, half ? PI : 0, half ? PI : 2 * PI); g.rotateZ(PI / 2); g.translate((x0 + x1) / 2 - cx, YC, 0); return g; };
    const ringsAt = (parent, x, cx, s) => { for (const t of TUN) { const rg = mesh(parent, new THREE.RingGeometry(t.r * 0.8, t.r * 1.0, 24), lineM, x - cx + s * 0.0015, YC, t.z, 0, s * PI / 2, 0); rg.castShadow = false; } };
    const mkPiece = (x0, x1, kind) => {
      const cx = (x0 + x1) / 2, g = new THREE.Group(); g.position.x = cx; plank.add(g); g.userData.cx = cx;
      if (kind === "full") { mesh(g, barX(fullShape, x0, x1, cx), [capM, sideM]); for (const t of TUN) mesh(g, tubeX(t.r * 0.985, x0, x1, cx), lineM).position.z = t.z; ringsAt(g, x0, cx, -1); ringsAt(g, x1, cx, 1); }
      return g;
    };
    const A = mkPiece(X.a0, X.ab, "full"), B = mkPiece(X.ab, X.bc, "full");
    // C = pocket section (half-pipe grooves) + D = solid end block (the worm drills into its face)
    const C = new THREE.Group(); const cC = (X.bc + X.d1) / 2; C.position.x = cC; C.userData.cx = cC; plank.add(C);
    mesh(C, barX(pocketShape, X.bc, X.cd, cC), [freshM, sideM]);
    for (const t of TUN) mesh(C, tubeX(t.r * 0.985, X.bc, X.cd, cC, true), lineM).position.z = t.z;
    mesh(C, barX(solidShape, X.cd, X.d1, cC), [capM, sideM]);
    // dead-end caps of the tunnels on D's face (white, slightly cupped)
    for (const t of TUN) { const d = mesh(C, new THREE.CircleGeometry(t.r * 0.98, 20), lineM, X.cd - cC - 0.002, YC, t.z, 0, -PI / 2, 0); d.castShadow = false; }
    // plug on A's left end (the plank looks intact from outside)
    mesh(A, P.rbox(0.014, T, W, 0.004), sideM, X.a0 - A.userData.cx - 0.007, T / 2, 0);
    // small bore holes on the top + the crumb hole on the front face of B
    { const r = P.rng(31); for (let i = 0; i < 9; i++) { const x = lerp(-1.1, 0.45, r()), z = r.s(0.2); const pc = x < X.ab ? A : B; const d = mesh(pc, new THREE.CircleGeometry(0.008 + r() * 0.01, 10), holeM, x - pc.userData.cx, T + 0.0015, z, -PI / 2); d.castShadow = false; } }
    const HOLE = V(0.12, 0.2, W / 2);
    { const d = mesh(B, new THREE.CircleGeometry(0.02, 12), holeM, HOLE.x - B.userData.cx, HOLE.y, HOLE.z + 0.0015); d.castShadow = false;
      const ring = mesh(B, new THREE.RingGeometry(0.02, 0.03, 14), new THREE.MeshStandardMaterial({ color: "#e8d6b4", roughness: 0.9 }), HOLE.x - B.userData.cx, HOLE.y, HOLE.z + 0.0012); ring.castShadow = false; }
    // crack hairlines (437-442) + splinters on the break faces (>= 441)
    const crackM = new THREE.MeshBasicMaterial({ color: "#20140a" });
    const cracks = new THREE.Group(); plank.add(cracks);
    for (const x of [X.ab, X.bc]) { const hTop = x === X.bc ? YC : T; mesh(cracks, new THREE.BoxGeometry(0.006, 0.004, W * 0.9), crackM, x + 0.004, hTop + 0.002, 0); mesh(cracks, new THREE.BoxGeometry(0.006, hTop * 0.85, 0.004), crackM, x - 0.006, hTop * 0.5, W / 2 + 0.002, 0, 0, 0.12); }
    const splM = new THREE.MeshStandardMaterial({ color: "#e6c48e", roughness: 0.85 });
    const splinters = [];
    { const r = P.rng(41);
      for (const [pc, x, s, top] of [[A, X.ab, 1, T], [B, X.ab, -1, T], [B, X.bc, 1, YC], [C, X.bc, -1, YC]]) for (let i = 0; i < 4; i++) {
        let z, y; do { z = r.s(W / 2 - 0.02); y = 0.02 + r() * (top - 0.04); } while (TUN.some((t) => Math.hypot(t.z - z, YC - y) < t.r + 0.02));
        const len = 0.03 + r() * 0.06; const m = mesh(pc, new THREE.ConeGeometry(0.005 + r() * 0.006, len, 4), splM, x - pc.userData.cx + s * len * 0.45, y, z, r.s(0.3), 0, -s * PI / 2 + r.s(0.25)); m.visible = false; splinters.push(m); } }
    // the worm in the middle groove of C: body (ringed spheres) + shell head drilling into D
    const RT = TUN[1].r, RH = 0.07, RBd = 0.046;
    const worm = new THREE.Group(); C.add(worm);
    const head = wormHead(RH, TX.ridge, wormM); head.position.set(X.cd - cC - RH * 1.05, YC - 0.003, 0); worm.add(head);
    const seg = []; for (let i = 0; i < 15; i++) { const x = X.cd - cC - RH * 1.7 - i * 0.045; const m = mesh(worm, new THREE.SphereGeometry(RBd * (1 - i * 0.012), 14, 10), wormM, x, YC - RT + RBd + 0.004, 0); m.userData.x0 = x; seg.push(m); }
    // crumbs: front bore hole -> bench (in FX.plankCrumbs, rest frame), head crumbs -> groove (in C), break chips (plank root)
    const crumbs = new THREE.Group(); crumbs.position.copy(plank.position); crumbs.visible = false; scene.add(crumbs);
    const NB = 70, NH = 46, NC = 18;
    const benchIM = crumbIM(crumbs, NB, 51, WOODCOL), headIM = crumbIM(C, NH, 52, WOODCOL), chipIM = crumbIM(plank, NC, 53, WOODCOL);
    const BC = []; { const r = P.rng(61); for (let i = 0; i < NB; i++) BC.push({ t0: 203 + i * ((376 - 203) / NB) + r() * 2, v: V(r.s(0.004), r() * 0.002, 0.003 + r() * 0.004), s: 0.008 + r() * 0.01, rot: [r() * 6, r() * 6, r() * 6], sq: 0.5 + r() * 0.4 }); }
    const HC = []; { const r = P.rng(62); for (let i = 0; i < NH; i++) HC.push({ t0: 203 + i * ((441 - 203) / NH) + r() * 3, v: V(0.001 + r() * 0.002, r() * 0.003, r.s(0.006)), s: 0.006 + r() * 0.008, rot: [r() * 6, r() * 6, r() * 6] }); }
    const CC = []; { const r = P.rng(63); for (let i = 0; i < NC; i++) CC.push({ x: i % 2 ? X.ab : X.bc, p: V(0, 0.05 + r() * 0.25, r.s(0.2)), v: V(r.s(0.012), 0.008 + r() * 0.012, 0.004 + r() * 0.01), s: 0.01 + r() * 0.014, rot: [r() * 6, r() * 6, r() * 6] }); }
    const handle = new THREE.Object3D(); handle.position.set(-0.95 - A.userData.cx, T * 0.55, W / 2 + 0.02); A.add(handle);
    const sag = (grp, f, fs, dx, yaw, sagZ, floorY) => {
      const cx = grp.userData.cx, t = f - fs; grp.position.set(cx, 0, 0); grp.rotation.set(0, 0, 0); if (t <= 0) return;
      const drop = -floorY;
      if (drop < 0.03) { const k = eo(t / 7); grp.position.set(cx + dx * 0.12 * k, 0.03 * Math.sin(PI * cl(t / 7)), 0.02 * k); grp.rotation.set(0, yaw * 0.2 * k, 0); return; }
      const g = 0.012, tf = Math.sqrt(2 * drop / g), tS = 4, tt = t - tS;
      if (tt < 0) { const k = t / tS; grp.position.set(cx + 0.015 * k, -0.012 * k, 0); grp.rotation.set(0, 0, sagZ * k); return; }
      if (tt < tf) { const u = tt / tf; grp.position.set(cx + 0.015 + dx * eo(u), -0.012 - 0.5 * g * tt * tt, 0.06 * u); grp.rotation.set(0.12 * Math.sin(PI * u), yaw * u, sagZ * (1 - u) * (1 - u)); grp.position.y = Math.max(floorY, grp.position.y); return; }
      const tb = tt - tf, b = 0.05 * Math.exp(-tb * 0.32) * Math.abs(Math.sin(tb * 0.55));
      grp.position.set(cx + 0.015 + dx, floorY + b, 0.06); grp.rotation.set(0, yaw, -0.08 * b);
    };
    plank.userData.set = (f, { floorY = 0 } = {}) => {
      plank.visible = true; crumbs.visible = true;
      const bf = HERO.plankBreak, rasp = f >= 203 && f < bf;
      // worm: valves rasp ~3.3 Hz, head pushes, body peristalsis
      const a = rasp ? 0.34 * (0.5 + 0.5 * Math.sin(f * 2 * PI / 9)) : 0.06 + 0.04 * Math.sin(f * 0.08);
      head.userData.open(a); head.position.x = X.cd - cC - RH * 1.05 - (rasp ? 0.006 * (0.5 + 0.5 * Math.sin(f * 2 * PI / 9 + 1.2)) : 0);
      seg.forEach((m, i) => { const w = rasp ? Math.sin(f * 0.33 - i * 0.75) : 0.3 * Math.sin(f * 0.05 - i * 0.6); const s = 1 + 0.09 * w; m.scale.set(1.25 - 0.08 * w, s, s); m.position.x = m.userData.x0 + 0.004 * w; m.position.z = 0.012 * Math.sin(i * 0.9 + f * 0.04); });
      // crumbs from the front bore hole (stop when the carpenter lifts the plank, 376)
      let n = 0; for (const c of BC) { const t = f - c.t0; if (t < 0) continue; ballistic(_p, HOLE, c.v, 0.006, t, 0); _p.z += 0.004; _e.set(...c.rot); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.set(c.s, c.s * c.sq, c.s)); benchIM.setMatrixAt(n++, _m4); }
      benchIM.count = n; benchIM.instanceMatrix.needsUpdate = true;
      n = 0; const hx = X.cd - cC - 0.005; for (const c of HC) { const t = f - c.t0; if (t < 0 || c.t0 > bf) continue;
        const p0 = V(hx - 0.012, YC + 0.045, 0); const vz = c.v.z; const zEnd = Math.abs(vz * 14); const floor = zEnd < RT * 0.7 ? YC - Math.sqrt(RT * RT - zEnd * zEnd) + 0.004 : YC;
        ballistic(_p, p0, V(-c.v.x, c.v.y, vz), 0.004, t, floor); _e.set(...c.rot); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(c.s)); headIM.setMatrixAt(n++, _m4); }
      headIM.count = n; headIM.instanceMatrix.needsUpdate = true;
      // break
      cracks.visible = f >= bf - 4 && f < bf + 1; splinters.forEach((m) => (m.visible = f >= bf));
      sag(A, f, 1e9, 0, 0, 0, floorY); sag(B, f, bf, 0.1, 0.14, -0.16, floorY); sag(C, f, bf + 2, 0.36, -0.22, -0.22, floorY);
      n = 0; if (f >= bf) for (const c of CC) { const t = f - bf; const p0 = V(c.x, c.p.y, c.p.z); ballistic(_p, p0, c.v, 0.01, t, floorY); _e.set(c.rot[0] + t * 0.2, c.rot[1], c.rot[2]); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(c.s)); chipIM.setMatrixAt(n++, _m4); }
      chipIM.count = n; chipIM.instanceMatrix.needsUpdate = true;
    };
    plank.userData.handle = handle; plank.userData.pieces = { A, B, C }; plank.userData.worm = worm;
    P.shadowAll(plank);
    FX.plank = plank; FX.plankCrumbs = crumbs;
  }

  // ---------------------------------------------------------------- 1b. V2 DRILL MACRO (REGIE_V2 Test 2): cut-open wood section, the shell bores
  //  a bright curved tunnel that grows right behind it. Standalone macro stage (hidden outside 348..405). Block top = board surface (y 0),
  //  cut face = z 0 (toward +Z / the lens). .userData.set(f) ; .userData.headAt(f) -> world head pos ; .userData.entry (world)
  {
    const AT = V(36, 2.6, 58), RT = 0.075, BW_ = 3.2, BH = 1.8, BD = 0.7;
    const g = new THREE.Group(); g.name = "drill"; g.position.copy(AT); g.visible = false; scene.add(g);
    const faceM = new THREE.MeshStandardMaterial({ map: rep(woodTex(17, "#d8a868", false, 2), 2.4, 1.4), color: "#fff0dc", roughness: 0.82 });
    const topM = new THREE.MeshStandardMaterial({ map: rep(woodTex(18, "#a9743e", true, 2), 3, 0.7), color: "#e2c6a0", roughness: 0.76 });
    const blk = mesh(g, new THREE.BoxGeometry(BW_, BH, BD), [faceM, faceM, topM, faceM, faceM, faceM], 0, -BH / 2, -BD / 2); blk.renderOrder = 0;
    mesh(g, new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: "#7a6046", roughness: 0.9 }), 0, 0.6, -3.2).castShadow = false;   // soft workshop backdrop behind the board top (DOF)
    const pts = [[-0.36, 0.06], [-0.34, -0.1], [-0.24, -0.26], [-0.06, -0.34], [0.14, -0.33], [0.3, -0.24], [0.42, -0.1]].map(([x, y]) => V(x, y, 0));
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    // half-pipe groove (opening toward +Z), drawn over the cut face (AlwaysDepth + writes its own depth -> the head sits IN it)
    const NS = 90, NA = 14, pos = [], nor = [], col = [], idx = [], T = V(), Nn = V(), Z = V(0, 0, 1), q = V();
    for (let i = 0; i <= NS; i++) { const u = i / NS; curve.getPointAt(u, q); curve.getTangentAt(u, T); Nn.set(-T.y, T.x, 0).normalize();
      for (let j = 0; j <= NA; j++) { const a = (j / NA) * PI, c = Math.cos(a), sn = Math.sin(a);
        pos.push(q.x + RT * c * Nn.x, q.y + RT * c * Nn.y, -RT * sn); nor.push(-c * Nn.x, -c * Nn.y, sn);
        const rim = 1 - Math.pow(sn, 0.6), k = 0.78 + 0.3 * sn; col.push(k * (1 - 0.35 * rim), k * (0.96 - 0.38 * rim), k * (0.88 - 0.4 * rim)); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    tg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); tg.setIndex(idx);
    const tunM = new THREE.MeshStandardMaterial({ color: "#fff4e0", vertexColors: true, roughness: 0.6, emissive: "#c8ab80", emissiveIntensity: 0.8, side: THREE.DoubleSide, depthFunc: THREE.AlwaysDepth });
    const tun = mesh(g, tg, tunM); tun.renderOrder = 1; tun.castShadow = false;
    // dark rim lines along both groove edges (cut wood edge) - grow with the tunnel
    const rimG = (sgn) => { const P2 = []; for (let i = 0; i <= NS; i++) { const u = i / NS; curve.getPointAt(u, q); curve.getTangentAt(u, T); Nn.set(-T.y, T.x, 0).normalize(); P2.push([q.x + sgn * RT * 1.04 * Nn.x, q.y + sgn * RT * 1.04 * Nn.y, 0.002]); }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2.map((v) => V(...v))), NS, 0.006, 5, false); };
    const rimM = new THREE.MeshStandardMaterial({ color: "#5a3a1e", roughness: 0.9 });
    const rims = [1, -1].map((sg) => { const m = mesh(g, rimG(sg), rimM); m.renderOrder = 2; m.castShadow = false; return m; });
    // entry hole on the board surface (top) - the SAME hole the carpenter shows later (bright ring)
    const entry = mesh(g, new THREE.CircleGeometry(RT * 0.95, 24, 0, PI), new THREE.MeshStandardMaterial({ color: "#1e130a", roughness: 0.95 }), pts[0].x, 0.002, 0, -PI / 2, 0, 0); entry.rotation.z = PI; entry.castShadow = false;
    const entryRing = mesh(g, new THREE.RingGeometry(RT * 0.95, RT * 1.25, 24, 1, 0, PI), new THREE.MeshStandardMaterial({ color: "#efe0c2", roughness: 0.9 }), pts[0].x, 0.0025, 0, -PI / 2, 0, 0); entryRing.rotation.z = PI; entryRing.castShadow = false;
    const wM = new THREE.MeshStandardMaterial({ color: "#d9b0a6", roughness: 0.38, emissive: "#5a2a26", emissiveIntensity: 0.18 });
    const RH = 0.068, head = wormHead(RH, TX.ridge, wM); g.add(head); head.traverse((o) => { if (o.isMesh) o.renderOrder = 3; });
    const segs = []; for (let i = 0; i < 16; i++) { const m = mesh(g, new THREE.SphereGeometry(0.044 * (1 - i * 0.012), 14, 10), wM); m.renderOrder = 3; segs.push(m); }
    const chips = crumbIM(g, 30, 71, WOODCOL); chips.renderOrder = 3;
    const CH = []; { const r = P.rng(72); for (let i = 0; i < 30; i++) CH.push({ t0: 352 + i * 1.7 + r() * 1.5, v: V(r.s(0.006), 0.006 + r() * 0.008, 0.008 + r() * 0.01), s: 0.008 + r() * 0.01, rot: [r() * 6, r() * 6, r() * 6] }); }
    const L = curve.getLength(), S0 = (RH * 1.2) / L;
    const sAt = (f) => S0 + (1 - S0) * sm(358, 402, f) * 0.92 + 0.06 * lin(352, 358, f) * 0;   // progress along the tunnel (head)
    const loc = (u, out) => curve.getPointAt(cl(u), out);
    g.userData.set = (f) => {
      g.visible = f >= 346 && f < 406; if (!g.visible) return;
      const sH = f < 358 ? S0 * lin(350, 358, f) : sAt(f), grow = cl(sH - RH * 0.6 / L);
      const n = Math.floor(grow * NS); tg.setDrawRange(0, n * NA * 6); rims.forEach((m) => m.geometry.setDrawRange(0, n * 5 * 6));
      loc(sH, q); curve.getTangentAt(cl(sH), T); head.position.set(q.x, q.y, -RT * 0.25);
      head.quaternion.setFromUnitVectors(V(1, 0, 0), T); head.userData.open(0.34 * (0.5 + 0.5 * Math.sin(f * 2 * PI / 9)));
      segs.forEach((m, i) => { const u = sH - (RH * 1.5 + i * 0.042) / L; m.visible = u > -0.02; loc(Math.max(0, u), q); const w = Math.sin(f * 0.33 - i * 0.75);
        m.position.set(q.x, q.y + (u < 0 ? -u * L : 0), -RT * 0.35); m.scale.set(1.2 - 0.08 * w, 1 + 0.09 * w, 1 + 0.09 * w); });
      let c = 0; loc(sH, q); for (const k of CH) { const t = f - k.t0; if (t < 0 || t > 26) continue; ballistic(_p, V(q.x, q.y, 0.01), V(k.v.x - T.x * 0.004, k.v.y, k.v.z), 0.003, t, -9); _e.set(...k.rot); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(k.s)); chips.setMatrixAt(c++, _m4); }
      chips.count = c; chips.instanceMatrix.needsUpdate = true;
    };
    g.userData.headAt = (f) => { const sH = f < 358 ? S0 * lin(350, 358, f) : sAt(f); loc(sH, q); return [AT.x + q.x, AT.y + q.y, AT.z]; };
    g.userData.entry = [AT.x + pts[0].x, AT.y, AT.z];
    FX.drill = g;
  }

  // ---------------------------------------------------------------- 2. COUNTERMEASURES (tar, whale oil, hair, sacrificial board)
  {
    const counters = new THREE.Group(); counters.name = "counters"; counters.visible = false; scene.add(counters);
    const at = (i) => { const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner); g.position.set(SPOT.counters[i][0], 0, SPOT.counters[i][1]); counters.add(g); g.userData.inner = inner; return g; };
    const staveT = rep(woodTex(21, "#8a5a32", true, 0), 3, 1);
    const staveM = new THREE.MeshStandardMaterial({ map: staveT, roughness: 0.8, side: THREE.DoubleSide });
    const hoopM = P.M("#2c2c30", 0.5, 0.7);
    const tarM = new THREE.MeshStandardMaterial({ color: "#140d08", roughness: 0.22, metalness: 0.0, envMapIntensity: 0.55 });
    // tar bucket
    const tar = at(0), TI = tar.userData.inner; const rAt = (y) => 0.23 + 0.04 * (y / 0.42);
    mesh(TI, new THREE.CylinderGeometry(0.27, 0.23, 0.42, 18, 1, true), staveM, 0, 0.21, 0);
    mesh(TI, new THREE.CircleGeometry(0.23, 18), staveM, 0, 0.004, 0, -PI / 2);
    for (const y of [0.07, 0.33]) mesh(TI, new THREE.TorusGeometry(rAt(y) + 0.006, 0.012, 6, 36), hoopM, 0, y, 0, PI / 2);
    mesh(TI, new THREE.CircleGeometry(0.262, 30), tarM, 0, 0.39, 0, -PI / 2);
    mesh(TI, new THREE.TorusGeometry(0.268, 0.016, 8, 40), tarM, 0, 0.418, 0, PI / 2);
    const stick = new THREE.Group(); stick.position.set(0.07, 0.36, -0.04); stick.rotation.set(0.12, 0, -0.38); TI.add(stick);
    mesh(stick, new THREE.CylinderGeometry(0.016, 0.02, 0.62, 8), P.M("#a4794c", 0.8), 0, 0.22, 0); mesh(stick, new THREE.CylinderGeometry(0.026, 0.024, 0.2, 8), tarM, 0, 0.02, 0);
    const tarDrips = [0.3, 1.2, 2.4, 3.9].map((a, i) => { const g = new THREE.Group(); g.position.set(Math.sin(a) * 0.278, 0.42, Math.cos(a) * 0.278); g.rotation.y = a; TI.add(g);
      const st = mesh(g, new THREE.CylinderGeometry(0.012, 0.016, 1, 8), tarM, 0, -0.5, 0); const bl = mesh(g, new THREE.SphereGeometry(0.02, 10, 8), tarM, 0, -1, 0); bl.scale.set(1, 1.3, 0.8); return { g, st, bl, i }; });
    const tarPud = mesh(TI, new THREE.CircleGeometry(0.09, 20), tarM, Math.sin(0.3) * 0.33, 0.003, Math.cos(0.3) * 0.33, -PI / 2); tarPud.scale.set(1.4, 1, 1);
    // whale-oil cask (open top, golden oil with a sheen, painted whale)
    const oil = at(1), OI = oil.userData.inner;
    const prof = [[0.2, 0], [0.232, 0.12], [0.244, 0.25], [0.232, 0.38], [0.2, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
    mesh(OI, new THREE.LatheGeometry(prof, 22), staveM, 0, 0, 0); mesh(OI, new THREE.CircleGeometry(0.2, 18), staveM, 0, 0.004, 0, -PI / 2);
    for (const [y, rr] of [[0.05, 0.217], [0.16, 0.238], [0.34, 0.238], [0.45, 0.217]]) mesh(OI, new THREE.TorusGeometry(rr + 0.004, 0.01, 6, 36), hoopM, 0, y, 0, PI / 2);
    const oilM = new THREE.MeshPhysicalMaterial({ color: "#e6c66c", roughness: 0.05, metalness: 0.1, iridescence: 0.7, iridescenceIOR: 1.35, envMapIntensity: 1.4 });
    mesh(OI, new THREE.CircleGeometry(0.197, 26), oilM, 0, 0.465, 0, -PI / 2);
    const whaleT = canvasTex(256, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#1d2c44"; g.beginPath();
      g.moveTo(30, 90); g.bezierCurveTo(40, 40, 150, 34, 190, 70); g.lineTo(222, 46); g.lineTo(214, 82); g.lineTo(236, 104); g.lineTo(196, 92); g.bezierCurveTo(150, 128, 50, 128, 30, 90); g.fill();
      g.fillStyle = "#f5ead2"; g.beginPath(); g.arc(60, 78, 5, 0, 7); g.fill(); g.strokeStyle = "#1d2c44"; g.lineWidth = 5; g.beginPath(); g.moveTo(62, 44); g.quadraticCurveTo(56, 22, 44, 14); g.moveTo(62, 44); g.quadraticCurveTo(70, 22, 82, 16); g.stroke(); });
    const whale = mesh(OI, new THREE.CylinderGeometry(0.2465, 0.2465, 0.17, 18, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: whaleT, transparent: true, alphaTest: 0.3, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.26, 0); whale.castShadow = false;
    const oilDrip = mesh(OI, new THREE.CapsuleGeometry(0.012, 0.1, 4, 8), oilM, Math.sin(-1.3) * 0.236, 0.4, Math.cos(-1.3) * 0.236);
    // hair / oakum tuft: instanced curved fibres in a mound
    const hair = at(2), HI = hair.userData.inner;
    { const curve = new THREE.CatmullRomCurve3([V(-0.13, 0, 0), V(-0.04, 0.02, 0.03), V(0.05, 0.01, -0.02), V(0.13, 0.03, 0.02)]);
      const fib = new THREE.TubeGeometry(curve, 10, 0.0055, 4, false); const N = 340; const r = P.rng(71);
      const im = new THREE.InstancedMesh(fib, new THREE.MeshStandardMaterial({ roughness: 0.75 }), N); im.castShadow = im.receiveShadow = true;
      for (let i = 0; i < N; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 0.22, hmax = 0.17 * (1 - (d / 0.24) ** 2); const p = V(Math.cos(a) * d * 1.1, 0.01 + r() * hmax, Math.sin(a) * d);
        _e.set(r.s(0.5), r() * PI * 2, r.s(0.45)); _q.setFromEuler(_e); const s = 0.7 + r() * 0.7; _m4.compose(p, _q, _s.set(s, 1, s)); im.setMatrixAt(i, _m4);
        im.setColorAt(i, new THREE.Color(r.pick(["#b89b6a", "#8a6a42", "#d2bd8c", "#a5845a", "#6e5032"])).multiplyScalar(0.85 + r() * 0.3)); }
      HI.add(im); mesh(HI, new THREE.TorusGeometry(0.1, 0.012, 6, 24), P.M("#6a4a2a", 0.9), 0.02, 0.12, 0, PI / 2 - 0.3, 0, 0.2); }
    // sacrificial board standing on two feet; hole stages (ragged) + worm head poking through from behind
    const skin = at(3), SI = skin.userData.inner; const BW = 0.95, BH = 0.75, BT = 0.07, BY = 0.06 + BH / 2, HC = V(0.06, 0.06, 0), HR = 0.17;
    const boardT = rep(woodTex(23, "#d4a66a", false, 2), 1.1, 1.3);
    const boardM = [new THREE.MeshStandardMaterial({ map: boardT, roughness: 0.8 }), new THREE.MeshStandardMaterial({ color: "#e3bf8a", roughness: 0.9 })];
    const NHS = 10, holeGeo = []; const n0 = 30;
    { const r = P.rng(81); const lobes = Array.from({ length: 13 }, () => 0.72 + r() * 0.5);
      for (let k = 0; k < NHS; k++) { const sh = new THREE.Shape(); sh.moveTo(-BW / 2, -BH / 2); sh.lineTo(BW / 2, -BH / 2); sh.lineTo(BW / 2, BH / 2); sh.lineTo(-BW / 2, BH / 2); sh.closePath();
        if (k > 0) { const R = HR * Math.pow(k / (NHS - 1), 0.8); const h = new THREE.Path(); const n = n0;
          for (let j = 0; j < n; j++) { const aa = -(j / n) * PI * 2; const lj = 1 + 0.16 * Math.sin(3 * aa + 0.7) + 0.09 * Math.sin(5 * aa + 2.1) + 0.1 * (lobes[j % 13] - 0.97) + 0.07 * (hsh(j * 7 + k) - 0.5); const rr = R * lj; j ? h.lineTo(HC.x + Math.cos(aa) * rr, HC.y + Math.sin(aa) * rr) : h.moveTo(HC.x + Math.cos(aa) * rr, HC.y + Math.sin(aa) * rr); }
          sh.holes.push(h); }
        const g = new THREE.ExtrudeGeometry(sh, { depth: BT, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -BT / 2); holeGeo.push(g); } }
    const board = mesh(SI, holeGeo[0], boardM, 0, BY, 0);
    for (const sx of [-1, 1]) { mesh(SI, P.rbox(0.13, 0.1, 0.36, 0.02), P.M("#7a5232", 0.85), sx * 0.33, 0.05, 0); for (const sy of [-1, 1]) mesh(SI, new THREE.SphereGeometry(0.014, 8, 6), nailM, sx * 0.4, BY + sy * 0.3, BT / 2 + 0.004); }
    const bHead = wormHead(0.11, TX.ridge, wormM); bHead.rotation.y = -PI / 2; SI.add(bHead);
    const bBody = [0, 1, 2, 3].map((i) => mesh(bHead, new THREE.SphereGeometry(0.075 - i * 0.004, 14, 10), wormM, -0.17 - i * 0.065, -0.01, 0));
    const skinIM = crumbIM(SI, 36, 82, ["#e3bf8a", "#d4a66a", "#f0d4a4", "#b88a52"]);
    const SC = []; { const r = P.rng(83); for (let i = 0; i < 36; i++) SC.push({ t0: 592 + i * 0.75 + r() * 2, p: V(HC.x + r.s(0.08), BY + HC.y + r.s(0.06), BT / 2 + 0.01), v: V(r.s(0.008), r() * 0.006, 0.006 + r() * 0.01), s: 0.01 + r() * 0.012, rot: [r() * 6, r() * 6, r() * 6] }); }
    const items = { tar, oil, hair, skin }, keys = [KEY.tar, KEY.whaleOil, KEY.hair, KEY.skin];
    counters.userData.items = items;
    counters.userData.set = (f) => {
      counters.visible = true;
      [tar, oil, hair, skin].forEach((g, i) => { const t = f - (keys[i] - 3); g.visible = t >= 0; const k = pop(spr(t, 0.55, 0.2)); g.userData.inner.scale.set(pop(lerp(0.7, 1, k)), k, pop(lerp(0.7, 1, k))); g.userData.inner.rotation.z = 0.06 * Math.exp(-t * 0.15) * Math.sin(t * 0.7); });
      const tt = f - KEY.tar; tarDrips.forEach((d) => { const L = 0.04 + 0.13 * sm(0, 90, tt - d.i * 9) + 0.01 * Math.sin(f * 0.05 + d.i); d.st.scale.set(1, L, 1); d.st.position.y = -L / 2; d.bl.position.y = -L; });
      tarPud.scale.set(1.4 * (0.6 + 0.4 * sm(0, 60, tt)), 0.6 + 0.4 * sm(0, 60, tt), 1);
      oilDrip.position.y = 0.42 - 0.08 * sm(0, 60, f - KEY.whaleOil);
      // worm bite
      const w0 = HERO.wormEats[0], w1 = HERO.wormEats[1]; const hk = lin(w0 + 2, w1 - 4, f); const stage = Math.round(hk * (NHS - 1)); board.geometry = holeGeo[stage];
      const out = sm(w0 + 4, w1, f); bHead.visible = f >= w0 - 2; bHead.position.set(HC.x, BY + HC.y - 0.01, lerp(-0.16, 0.075, out));
      const chew = f >= w0 && f < w1 + 4; bHead.userData.open(chew ? 0.34 * (0.5 + 0.5 * Math.sin(f * 2 * PI / 7)) : 0.1 + 0.08 * Math.sin(f * 0.2));
      bHead.rotation.set(0, -PI / 2 + (f > w1 ? 0.35 * Math.sin((f - w1) * 0.12) * sm(w1, w1 + 6, f) : 0), 0);
      let n = 0; for (const c of SC) { const t = f - c.t0; if (t < 0) continue; ballistic(_p, c.p, c.v, 0.01, t, 0); _e.set(...c.rot); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(c.s)); skinIM.setMatrixAt(n++, _m4); }
      skinIM.count = n; skinIM.instanceMatrix.needsUpdate = true;
    };
    P.shadowAll(counters);
    FX.counters = counters;
  }

  // ---------------------------------------------------------------- 2b. V2 REMEDY BENCH (REGIE_V2): ONE board on a trestle, each remedy has its own motion
  //  tar = brushed on (left -> right), whale oil = poured from a jug (puddle grows), hair = mat dropped + pressed, spare skin = thin plank slid on + 3 nails,
  //  worm bores up through all of it, then the board is lowered into the water trough in front. set(f) 470..622 ; gripAt(f) -> {A, B} world hand targets
  {
    const RB = V(-45.0, 0, 53.55), TOP = 0.84, BL = 0.9, BD = 0.5;
    const g = new THREE.Group(); g.name = "remedy"; g.position.copy(RB); g.visible = false; scene.add(g);
    const brd = new THREE.Group(); g.add(brd);     // everything that rides on the board (lowered at the end)
    const woodM = new THREE.MeshStandardMaterial({ map: rep(woodTex(25, "#d0a068", false, 2), 1.2, 0.8), roughness: 0.78 });
    const trM = P.M("#6e4a2c", 0.85);
    for (const sx of [-1, 1]) { mesh(g, P.rbox(0.08, 0.76, 0.5, 0.015), trM, sx * 0.34, 0.38, 0); mesh(g, P.rbox(0.08, 0.06, 0.62, 0.015), trM, sx * 0.34, 0.03, 0); }
    mesh(g, P.rbox(0.76, 0.05, 0.08, 0.015), trM, 0, 0.62, 0);
    mesh(brd, P.rbox(BL, 0.06, BD, 0.012), woodM, 0, TOP - 0.03, 0);
    // tar layer (scaled from the left edge) + brush
    const tarM2 = new THREE.MeshStandardMaterial({ color: "#2a1608", roughness: 0.62, metalness: 0.0, envMapIntensity: 0.1, emissive: "#1c0c04", emissiveIntensity: 0.6 });
    const tarL = mesh(brd, P.rbox(BL - 0.02, 0.012, BD - 0.02, 0.004), tarM2, 0, TOP + 0.005, 0); tarL.castShadow = false;
    const brush = new THREE.Group(); g.add(brush);
    mesh(brush, P.rbox(0.16, 0.045, 0.06, 0.01), P.M("#7a5a36", 0.8), 0, 0.03, 0); mesh(brush, P.rbox(0.15, 0.035, 0.05, 0.008), tarM2, 0, -0.005, 0);
    mesh(brush, new THREE.CylinderGeometry(0.014, 0.016, 0.26, 8), P.M("#b08654", 0.8), 0.0, 0.17, -0.05, 0.35, 0, 0);
    // whale oil: jug + stream + puddle (irregular golden sheen on the tar)
    const oilM2 = new THREE.MeshPhysicalMaterial({ color: "#e8c35c", roughness: 0.04, metalness: 0.05, iridescence: 0.6, iridescenceIOR: 1.35, envMapIntensity: 1.5, emissive: "#6a4a10", emissiveIntensity: 0.25 });
    const pud = new THREE.Group(); pud.position.set(0.02, TOP + 0.014, 0.02); brd.add(pud);
    { const sh = new THREE.Shape(); const n = 28; for (let j = 0; j <= n; j++) { const a = (j / n) * PI * 2, r = 1 + 0.18 * Math.sin(3 * a + 0.4) + 0.1 * Math.sin(5 * a + 1.3); const x = Math.cos(a) * r, y = Math.sin(a) * r; j ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      mesh(pud, new THREE.ShapeGeometry(sh), oilM2, 0, 0, 0, -PI / 2).castShadow = false; }
    const jug = new THREE.Group(); g.add(jug);
    { const jp = [[0.0, 0], [0.07, 0.01], [0.085, 0.08], [0.06, 0.16], [0.045, 0.2], [0.055, 0.22]].map(([x, y]) => V(x, y));
      mesh(jug, new THREE.LatheGeometry(jp, 18), P.M("#c8b49a", 0.45), 0, -0.1, 0); mesh(jug, new THREE.TorusGeometry(0.045, 0.01, 6, 16, PI), P.M("#c8b49a", 0.45), -0.08, 0.0, 0, 0, 0, PI / 2); }
    const stream = mesh(g, new THREE.CylinderGeometry(0.008, 0.012, 1, 8), oilM2, 0, 0, 0); stream.castShadow = false;
    // hair mat (instanced fibres in a flat pad)
    const hairG = new THREE.Group(); brd.add(hairG);
    { const curve = new THREE.CatmullRomCurve3([V(-0.12, 0, 0), V(-0.04, 0.012, 0.025), V(0.05, 0.006, -0.02), V(0.12, 0.016, 0.015)]);
      const fib = new THREE.TubeGeometry(curve, 8, 0.005, 4, false), N = 420, r = P.rng(91);
      const im = new THREE.InstancedMesh(fib, new THREE.MeshStandardMaterial({ roughness: 0.75 }), N); im.castShadow = im.receiveShadow = true;
      for (let i = 0; i < N; i++) { const p = V(r.s(0.34), 0.004 + r() * 0.03, r.s(0.19)); _e.set(r.s(0.25), r() * PI * 2, r.s(0.25)); _q.setFromEuler(_e); const sc = 0.7 + r() * 0.7; _m4.compose(p, _q, _s.set(sc, 1, sc)); im.setMatrixAt(i, _m4);
        im.setColorAt(i, new THREE.Color(r.pick(["#b89b6a", "#8a6a42", "#d2bd8c", "#a5845a", "#6e5032"])).multiplyScalar(0.85 + r() * 0.3)); }
      hairG.add(im); }
    // spare skin of wood + nails + hammer
    const skinM = new THREE.MeshStandardMaterial({ map: rep(woodTex(27, "#e0b47a", false, 2), 1.2, 0.6), roughness: 0.8 });
    const NH = 12, skinGeo = [];
    for (let k = 0; k < NH; k++) { const sh = new THREE.Shape(); sh.moveTo(-0.47, -0.26); sh.lineTo(0.47, -0.26); sh.lineTo(0.47, 0.26); sh.lineTo(-0.47, 0.26); sh.closePath();
      if (k > 0) { const R = 0.07 * Math.pow(k / (NH - 1), 0.8), h = new THREE.Path(); const n = 22; for (let j = 0; j < n; j++) { const a = -(j / n) * PI * 2, rr = R * (1 + 0.15 * Math.sin(3 * a + 0.7) + 0.08 * (hsh(j * 7 + k) - 0.5)); const x = 0.08 + Math.cos(a) * rr, y = 0.02 + Math.sin(a) * rr; j ? h.lineTo(x, y) : h.moveTo(x, y); } sh.holes.push(h); }
      const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.028, bevelEnabled: false, curveSegments: 4 }); eg.rotateX(-PI / 2); skinGeo.push(eg); }
    const skin = mesh(brd, skinGeo[0], [skinM, new THREE.MeshStandardMaterial({ color: "#f0d2a2", roughness: 0.9 })], 0, TOP + 0.05, 0);
    const nails = [-0.36, 0.0, 0.36].map((x) => { const n = new THREE.Group(); n.position.set(x, TOP + 0.08, -0.17); brd.add(n); mesh(n, new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), nailM, 0, 0.004, 0); mesh(n, new THREE.CylinderGeometry(0.005, 0.005, 0.12, 6), nailM, 0, -0.06, 0); return n; });
    const hammer = new THREE.Group(); g.add(hammer);
    mesh(hammer, new THREE.CylinderGeometry(0.014, 0.016, 0.3, 8), P.M("#a57a4a", 0.8), 0, 0.15, 0); mesh(hammer, P.rbox(0.12, 0.045, 0.045, 0.01), P.M("#3a3a3e", 0.4, 0.8), 0, 0.3, 0);
    // worm bores up through the skin (head pops out of the hole) + crumbs
    const wM2 = new THREE.MeshStandardMaterial({ color: "#d9b0a6", roughness: 0.38, emissive: "#5a2a26", emissiveIntensity: 0.18 });
    const wHead = wormHead(0.1, TX.ridge, wM2); wHead.rotation.z = PI / 2; brd.add(wHead);
    const wCr = crumbIM(brd, 26, 93, ["#e3bf8a", "#d4a66a", "#f0d4a4", "#b88a52", "#140d08"]);
    const WC = []; { const r = P.rng(94); for (let i = 0; i < 26; i++) WC.push({ t0: 595 + i * 0.6 + r() * 2, v: V(r.s(0.007), 0.008 + r() * 0.01, r.s(0.007)), s: 0.009 + r() * 0.01, rot: [r() * 6, r() * 6, r() * 6] }); }
    // water trough in front (foreground + where the board goes at the end)
    const tro = new THREE.Group(); tro.position.set(0, 0, 0.78); g.add(tro);
    const tw = P.M("#5e3e24", 0.85); mesh(tro, P.rbox(1.25, 0.06, 0.62, 0.015), tw, 0, 0.03, 0);
    for (const [x, z, w, d] of [[0, 0.29, 1.25, 0.05], [0, -0.29, 1.25, 0.05], [0.6, 0, 0.05, 0.62], [-0.6, 0, 0.05, 0.62]]) mesh(tro, P.rbox(w, 0.42, d, 0.012), tw, x, 0.21, z);
    const twM = new THREE.MeshStandardMaterial({ color: "#4f9cc0", roughness: 0.08, envMapIntensity: 1.0, transparent: true, opacity: 0.72, depthWrite: false });
    const twS = mesh(tro, new THREE.PlaneGeometry(1.15, 0.54, 1, 1), twM, 0, 0.36, 0, -PI / 2); twS.castShadow = false;
    const ring = mesh(tro, new THREE.RingGeometry(0.2, 0.24, 32), new THREE.MeshBasicMaterial({ color: "#eaf6ff", transparent: true, opacity: 0 }), 0, 0.365, 0, -PI / 2); ring.castShadow = false;
    const K = { tar: [488, 507], oil: [511, 527], hair: [531, 537], press: [540, 549], skin: [556, 566], nails: [572, 579, 586], hole: [595, 606], pop: [604, 613], lower: [612, 621] };
    const brushAt = (f) => { const u = lin(K.tar[0], K.tar[1], f); return V(-0.42 + 0.84 * u, TOP + 0.04 + 0.02 * Math.abs(Math.sin(f * 0.9)), 0.14 * Math.sin(f * 0.75)); };
    const jugAt = (f) => V(0.05, TOP + 0.42, -0.06);
    const hamAt = (f) => { let up = 1; for (const t of K.nails) { const d = f - t; if (d > -5 && d < 2) up = Math.min(up, d < 0 ? (-d) / 5 : d / 2); } const n = f < 575 ? 0 : f < 582 ? 1 : 2; return { pos: V([-0.36, 0.0, 0.36][n] + 0.05, TOP + 0.1 + 0.22 * up, -0.17), up }; };
    const lowerAt = (f) => { const u = sm(K.lower[0], K.lower[1], f); return V(0, -0.74 * u, 0.78 * u); };
    g.userData.set = (f) => {
      g.visible = f >= 470 && f < 622; if (!g.visible) return;
      const L = lowerAt(f); brd.position.copy(L); brd.rotation.x = 0.25 * sm(K.lower[0], K.lower[0] + 5, f) * (1 - sm(K.lower[1] - 3, K.lower[1], f));
      // tar
      const ct = lin(K.tar[0], K.tar[1], f); tarL.visible = ct > 0.001; tarL.scale.set(Math.max(1e-4, ct), 1, 1); tarL.position.x = -(BL - 0.02) / 2 * (1 - ct);
      brush.visible = f >= K.tar[0] - 4 && f < K.tar[1] + 4; if (brush.visible) { const b = brushAt(f); brush.position.copy(b); brush.rotation.set(0, 0, -0.25 + 0.1 * Math.sin(f * 0.75)); }
      // oil
      jug.visible = f >= K.oil[0] - 5 && f < K.oil[1] + 3; const pour = sm(K.oil[0] - 4, K.oil[0], f) * (1 - sm(K.oil[1] - 3, K.oil[1] + 2, f));
      jug.position.copy(jugAt(f)); jug.rotation.set(0, 0, -1.5 * pour);
      stream.visible = pour > 0.4 && f < K.oil[1]; if (stream.visible) { const top = TOP + 0.42 - 0.07, bot = TOP + 0.02; stream.position.set(-0.03, (top + bot) / 2, -0.06); stream.scale.set(1, top - bot, 1); }
      const po = sm(K.oil[0], K.oil[1], f); pud.visible = po > 0.01; pud.scale.setScalar(Math.max(1e-4, 0.24 * po));
      // hair: drop + squash + press
      const dh = sm(K.hair[0], K.hair[1], f), land = f - K.hair[1]; hairG.visible = f >= K.hair[0];
      const sq = land > 0 ? 0.35 * Math.exp(-land / 3) * Math.cos(land * 0.8) : 0, pr = sm(K.press[0], K.press[0] + 3, f) * (1 - 0.4 * sm(K.press[1] - 3, K.press[1], f)) + 0.4 * sm(K.skin[1] - 2, K.skin[1], f);
      hairG.position.set(0, TOP + 0.02 + 0.5 * (1 - dh * dh), 0); hairG.scale.set(1 + 0.12 * Math.max(0, sq), Math.max(0.3, 1 - Math.max(0, sq) - 0.45 * pr), 1);
      // skin plank slides in from the right, nails go in on the taps
      const ss = sm(K.skin[0], K.skin[1], f); skin.visible = f >= K.skin[0]; skin.position.set(1.1 * (1 - ss), TOP + 0.05 + 0.06 * Math.sin(PI * ss), 0);
      K.nails.forEach((t, i) => { const n = nails[i]; n.visible = f >= t - 6; n.position.y = TOP + 0.078 + (f < t ? 0.07 : 0); });
      const H = hamAt(f); hammer.visible = f >= K.nails[0] - 8 && f < K.nails[2] + 6; if (hammer.visible) { hammer.position.copy(H.pos).add(V(0.05, 0, 0)); hammer.rotation.set(0, 0, 0.9 + 0.7 * H.up); }
      // worm
      const hk = lin(K.hole[0], K.hole[1], f); skin.geometry = skinGeo[Math.round(hk * (NH - 1))];
      const pp = sm(K.pop[0], K.pop[1], f); wHead.visible = f >= K.pop[0] - 1; wHead.position.set(0.08, TOP + 0.02 + 0.2 * pp, 0.02); wHead.userData.open(f < K.pop[1] + 6 ? 0.3 * (0.5 + 0.5 * Math.sin(f * 2 * PI / 7)) : 0.12);
      let n = 0; for (const c of WC) { const t = f - c.t0; if (t < 0) continue; ballistic(_p, V(0.08, TOP + 0.08, 0.02), c.v, 0.01, t, TOP + 0.075); _e.set(...c.rot); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(c.s)); wCr.setMatrixAt(n++, _m4); }
      wCr.count = n; wCr.instanceMatrix.needsUpdate = true;
      // splash ring when the board meets the trough water
      const rk = f - (K.lower[0] + 6); ring.material.opacity = rk > 0 ? 0.7 * Math.exp(-rk / 5) : 0; ring.scale.setScalar(1 + Math.max(0, rk) * 0.18);
    };
    const W2 = (v) => [RB.x + v.x, RB.y + v.y, RB.z + v.z];
    g.userData.gripAt = (f) => {   // world hand targets for the carpenter (handA = right, handB = left) or null
      if (f >= K.tar[0] - 3 && f < K.tar[1] + 3) { const b = brushAt(f); return { A: W2(V(b.x + 0.02, b.y + 0.27, b.z - 0.08)) }; }
      if (f >= K.oil[0] - 5 && f < K.oil[1] + 3) { const j = jugAt(f); return { A: W2(V(j.x - 0.09, j.y + 0.02, j.z)) }; }
      if (f >= K.press[0] - 2 && f < K.press[1] + 2) { const y = TOP + 0.06; return { A: W2(V(0.18, y, -0.02)), B: W2(V(-0.18, y, -0.02)) }; }
      if (f >= K.nails[0] - 8 && f < K.nails[2] + 6) { const H = hamAt(f); return { A: W2(V(H.pos.x + 0.05, H.pos.y + 0.02, H.pos.z)) }; }
      if (f >= K.lower[0] - 2) { const L = lowerAt(f); return { A: W2(V(0.44 + L.x, TOP + L.y, L.z - 0.1)), B: W2(V(-0.44 + L.x, TOP + L.y, L.z - 0.1)) }; }
      return null; };
    g.userData.RB = [RB.x, RB.y, RB.z]; g.userData.TOP = TOP;
    P.shadowAll(g); twS.castShadow = false; ring.castShadow = false;
    FX.remedy = g;
  }

  // ---------------------------------------------------------------- 3. FILM PLATE (macro) + barnacle larva
  {
    const fp = new THREE.Group(); fp.name = "filmPlate"; fp.position.set(SPOT.macroStage[0], 0, SPOT.macroStage[1]); fp.visible = false; scene.add(fp);
    const ZB = 0.0, PT = 0.018, EDGE = 0.56;
    mesh(fp, P.rbox(1.9, 0.12, 0.55, 0.03), P.M("#5a3c26", 0.85), 0, 0.06, 0.05);                         // base
    mesh(fp, P.rbox(1.8, 1.3, 0.14, 0.02), new THREE.MeshStandardMaterial({ map: rep(woodTex(91, "#3a2a1e", false, 1), 2, 2), roughness: 0.8 }), 0, 0.12 + 0.65, ZB - 0.07);   // tarred hull planks
    // plates: lower row y .12-.62, upper row y .56-1.4 (overlapping the lower one = the EDGE at y .56)
    const plates = [[-0.42, 0.12, 0.62, 0.86, 0], [0.42, 0.12, 0.62, 0.86, 0.004], [-0.4, EDGE, 1.4, 0.88, PT + 0.002], [0.44, EDGE, 1.4, 0.86, PT + 0.006]];
    const rivPts = [];
    for (const [cx, y0, y1, w, dz] of plates) { mesh(fp, P.rbox(w, y1 - y0, PT, 0.006), copperWetM, cx, (y0 + y1) / 2, ZB + PT / 2 + dz);
      const zf = ZB + PT + dz + 0.002; for (let x = cx - w / 2 + 0.04; x <= cx + w / 2 - 0.03; x += 0.075) { rivPts.push(V(x, y0 + 0.03, zf), V(x, y1 - 0.03, zf)); } for (let y = y0 + 0.1; y < y1 - 0.06; y += 0.09) rivPts.push(V(cx - w / 2 + 0.03, y, zf), V(cx + w / 2 - 0.03, y, zf)); }
    { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 10, 6, 0, 2 * PI, 0, PI / 2), copperM, rivPts.length); rivPts.forEach((p, i) => { _q.setFromEuler(_e.set(PI / 2, 0, 0)); _m4.compose(p, _q, _s.set(1, 0.6, 1)); im.setMatrixAt(i, _m4); }); im.castShadow = true; fp.add(im); }
    // water drops on the plates
    { const r = P.rng(92); const N = 30; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: "#b8622e", roughness: 0.02, metalness: 0.55, transparent: true, opacity: 0.75, envMapIntensity: 2.6, depthWrite: false }), N);
      for (let i = 0; i < N; i++) { const x = r.s(0.8), y = 0.18 + r() * 1.15, s = 0.006 + Math.pow(r(), 2) * 0.016; const up = y > EDGE; _q.identity(); _m4.compose(V(x, y, ZB + PT + (up ? PT + 0.004 : 0.002) + s * 0.25), _q, _s.set(s, s * 1.25, s * 0.45)); im.setMatrixAt(i, _m4); }
      im.castShadow = false; fp.add(im); }
    // the thin film (pale green, translucent, uneven)
    const filmA = canvasTex(256, 256, (g, w, h) => { const r = P.rng(93); g.fillStyle = "#6a6a6a"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) { const x = r() * w, y = r() * h, R = 6 + r() * 30; const q = g.createRadialGradient(x, y, 0, x, y, R); const v = r() < 0.5 ? 255 : 40; q.addColorStop(0, `rgba(${v},${v},${v},${0.15 + r() * 0.25})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); } }, false);
    const filmM = new THREE.MeshStandardMaterial({ color: "#9CC9A8", alphaMap: filmA, transparent: true, opacity: 0.24, roughness: 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [cx, y0, y1, w, dz] of plates) { const m = mesh(fp, new THREE.PlaneGeometry(w - 0.01, y1 - y0 - 0.01), filmM, cx, (y0 + y1) / 2, ZB + PT + dz + 0.0025); m.castShadow = false; m.renderOrder = 2; }
    // flakes: curl stages of a ragged flake (attached edge = top, y +.5)
    const flakeA = canvasTex(128, 128, (g, w, h) => { const r = P.rng(94); g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); const n = 16;
      for (let k = 0; k <= n; k++) { const a = (k / n) * PI * 2, rr = 46 * (0.7 + r() * 0.45); const x = 64 + Math.cos(a) * rr, y = 64 + Math.sin(a) * rr; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill();
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.5})`; g.beginPath(); g.arc(20 + r() * 88, 20 + r() * 88, 2 + r() * 5, 0, 7); g.fill(); } }, false);
    const flakeM = new THREE.MeshStandardMaterial({ color: "#a9d8b4", alphaMap: flakeA, transparent: true, opacity: 0.85, alphaTest: 0.25, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false, emissive: "#2f5a3c", emissiveIntensity: 0.25 });
    const STG = 6, flakeGeos = [];
    for (let k = 0; k < STG; k++) { const c = k / (STG - 1), g = new THREE.PlaneGeometry(1, 1, 8, 8), p = g.attributes.position, R = 1 / (c * 3.2 + 1e-4);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), s = 0.5 - y; const ang = s / R; p.setY(i, 0.5 - R * Math.sin(ang)); p.setZ(i, R * (1 - Math.cos(ang))); } g.translate(0, -0.5, 0); g.computeVertexNormals(); flakeGeos.push(g); }
    const NF = 24, flakes = []; { const r = P.rng(95); for (let i = 0; i < NF; i++) { const m = mesh(fp, flakeGeos[0], flakeM); m.castShadow = false; m.renderOrder = 3; m.visible = false;
      flakes.push({ m, t0: HERO.filmFlake[0] + i * ((HERO.filmFlake[1] - 2 - HERO.filmFlake[0]) / NF) + r() * 2.5, x: r.s(0.72), y: EDGE + 0.012 + r() * 0.06, s: 0.08 + r() * 0.07, rz: r.s(0.5), spin: r.s(0.08), dv: V(0.55 + r() * 0.25, -0.45 - r() * 0.2, 0.18 + r() * 0.2) }); } }
    const zFilm = ZB + 2 * PT + 0.004;
    // barnacle (cyprid) larva: translucent bean + gut + eye + 6 legs + 2 antennules
    const larva = new THREE.Group(); fp.add(larva); const LB = new THREE.Group(); larva.add(LB);
    const lbM = new THREE.MeshPhysicalMaterial({ color: "#f3e4bc", roughness: 0.2, transparent: true, opacity: 0.5, emissive: "#6a5a3a", emissiveIntensity: 0.15, depthWrite: false, side: THREE.DoubleSide });
    const lbody = mesh(LB, new THREE.SphereGeometry(1, 22, 14), lbM); lbody.scale.set(0.075, 0.045, 0.042); lbody.castShadow = false; lbody.renderOrder = 4;
    const gut = mesh(LB, new THREE.SphereGeometry(1, 14, 10), P.M("#c88a3e", 0.6)); gut.scale.set(0.042, 0.024, 0.022); gut.material = P.M("#b8692c", 0.5); gut.position.set(-0.005, 0.004, 0);
    mesh(LB, new THREE.SphereGeometry(0.009, 8, 6), P.M("#151012", 0.3), 0.05, 0.012, 0.016);
    const legM = P.M("#e6d6b0", 0.6); const legs = [];
    for (let i = 0; i < 6; i++) { const piv = new THREE.Group(); piv.position.set(0.03 - (i >> 1) * 0.022, -0.03, (i % 2 ? 1 : -1) * 0.012); LB.add(piv);
      const lg = mesh(piv, new THREE.CylinderGeometry(0.0035, 0.002, 0.05, 5), legM, 0, -0.022, 0); lg.castShadow = false; legs.push(piv); }
    for (const s of [-1, 1]) { const a = mesh(LB, new THREE.CylinderGeometry(0.003, 0.002, 0.045, 5), legM, 0.078, -0.02, s * 0.012, 0, 0, 0.9); a.castShadow = false; }
    larva.scale.setScalar(1.5);   // V2 (REGIE_V2 surface): a LARGER animal that tries to settle and is carried away
    // V2: fine light rim on the surface layer (the film catches the light along the plate edge)
    const rimM = new THREE.MeshBasicMaterial({ color: "#f2fff4", transparent: true, opacity: 0.0, depthWrite: false });
    for (const [cx, y0, y1, w, dz] of plates) for (const yy of [y0 + 0.006, y1 - 0.006]) { const m = mesh(fp, new THREE.PlaneGeometry(w - 0.02, 0.006), rimM, cx, yy, ZB + PT + dz + 0.0032); m.castShadow = false; m.renderOrder = 3; }
    const LP = (f) => {   // larva pose in plate-local space: [x, y, z, roll, legSpeed]
      const t0 = 1190, tL = 1214, tS = 1225, tE = 1245;
      if (f < tL) { const u = eo(lin(t0 - 6, tL, f)); return [lerp(-1.05, -0.12, u) + 0.02 * Math.sin(f * 0.21), lerp(0.86, EDGE + 0.1, u) + 0.025 * Math.sin(f * 0.17), lerp(0.45, zFilm + 0.04, u), 0.15 * Math.sin(f * 0.13), 1]; }
      if (f < tS) { const u = lin(tL, tS, f); return [-0.12 + 0.01 * Math.sin(u * 9), EDGE + 0.1 - 0.012 * u, zFilm + 0.04 - 0.004 * Math.sin(u * PI), 0.05 * Math.sin(u * 14), 0.4]; }
      const u = lin(tS, tE + 8, f), k = ei(u); return [-0.12 + 0.6 * k, EDGE + 0.088 - 0.42 * k, zFilm + 0.04 + 0.45 * ei(lin(tE - 4, tE + 8, f)), -1.6 * k, 1.6]; };
    fp.userData.set = (f) => {
      fp.visible = f >= 1100 && f < 1252; if (!fp.visible) return; rimM.opacity = 0.75 * sm(1112, 1130, f);
      for (const F of flakes) { const t = f - F.t0, m = F.m; m.visible = t > -24 && t < 46; if (!m.visible) continue;
        const sc = F.s * (t > 34 ? pop(1 - lin(34, 46, t)) : 1);
        if (t < 0) { m.geometry = flakeGeos[0]; m.position.set(F.x, F.y + F.s * 0.5, zFilm); m.rotation.set(0, 0, F.rz); m.scale.setScalar(F.s); continue; }
        const c = t < 10 ? 0.6 * t / 10 : lerp(0.6, 1, lin(10, 24, t)); m.geometry = flakeGeos[Math.round(c * (STG - 1))];
        const d = t < 10 ? 0 : eo((t - 10) / 36) * 0.55; m.position.set(F.x + F.dv.x * d, F.y + F.s * 0.5 + F.dv.y * d, zFilm + 0.002 + F.dv.z * d * 0.6 + (t < 10 ? 0.004 * t / 10 : 0.004));
        m.rotation.set(t < 10 ? 0 : (t - 10) * F.spin * 0.6, (t - 10 > 0 ? (t - 10) * F.spin : 0), F.rz + (t > 10 ? (t - 10) * 0.03 : 0)); m.scale.setScalar(sc); }
      larva.visible = f >= 1186 && f < 1252; if (larva.visible) { const [x, y, z, roll, ls] = LP(f); larva.position.set(x, y, z); larva.rotation.set(0, 0.15, roll - 0.1); legs.forEach((l, i) => (l.rotation.z = 0.5 * Math.sin(f * 0.8 * ls + i * 1.1) * Math.min(1, ls))); }
    };
    P.shadowAll(fp); fp.traverse((o) => { if (o.material === filmM || o.material === flakeM || o.material === lbM || o.material === dropM) o.castShadow = false; });
    FX.filmPlate = fp;
  }

  // ---------------------------------------------------------------- 4. SOAP + STICKY NOTE
  {
    const soap = new THREE.Group(); soap.name = "soap"; soap.position.set(SPOT.soap[0], BOARD.tableY, SPOT.soap[1]); soap.visible = false; scene.add(soap);
    const SW = 9, SH = 2.6, SD = 6;
    const soapM = new THREE.MeshPhysicalMaterial({ color: "#bfe0b5", roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color("#ffffff"), envMapIntensity: 1.0, emissive: "#3d5a35", emissiveIntensity: 0.18 });
    mesh(soap, new RoundedBoxGeometry(SW, SH, SD, 6, 0.6), soapM, 0, SH / 2, 0);
    // debossed oval on the top: recessed ellipse (slightly darker) + groove ring
    const ov = new THREE.Shape(); ov.absellipse(0, 0, 2.7, 1.7, 0, 2 * PI, false);
    const soapTxt = canvasTex(540, 340, (g, w, h) => { g.fillStyle = "#a6cc9b"; g.fillRect(0, 0, w, h); g.font = "900 150px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#e6f4de"; g.fillText("SOAP", w / 2 + 5, h / 2 + 7); g.fillStyle = "#6f9a63"; g.fillText("SOAP", w / 2, h / 2); });
    soapTxt.repeat.set(1 / 5.4, 1 / 3.4); soapTxt.offset.set(0.5, 0.5);
    const ovM = new THREE.MeshStandardMaterial({ map: soapTxt, roughness: 0.62, polygonOffset: true, polygonOffsetFactor: -2 });
    const ovm = mesh(soap, new THREE.ShapeGeometry(ov, 40), ovM, 0, SH + 0.002, 0, -PI / 2); ovm.castShadow = false;
    const grv = mesh(soap, new THREE.TorusGeometry(1, 0.05, 6, 64), P.M("#9fbf92", 0.55), 0, SH - 0.012, 0, PI / 2); grv.scale.set(2.72, 1.72, 0.6); grv.castShadow = false;
    const grv2 = mesh(soap, new THREE.TorusGeometry(1, 0.035, 6, 64), P.M("#a9c79c", 0.55), 0, SH - 0.01, 0, PI / 2); grv2.scale.set(2.3, 1.32, 0.5); grv2.castShadow = false;
    // suds + wet puddle
    const sudM = new THREE.MeshStandardMaterial({ color: "#f8fbf6", roughness: 0.25, transparent: true, opacity: 0.92 });
    { const r = P.rng(101); const pts = []; for (let c = 0; c < 6; c++) { const side = r(); const p = side < 0.5 ? V(r.s(SW / 2 - 0.4), 0.06, SD / 2 + 0.05) : V(SW / 2 + 0.05, 0.06, r.s(SD / 2 - 0.4)); if (c === 5) p.set(SW / 2 - 0.5, SH + 0.02, -SD / 2 + 0.6); for (let i = 0; i < 9; i++) pts.push(p.clone().add(V(r.s(0.35), r() * 0.14, r.s(0.2))), 0.04 + r() * 0.1); }
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), sudM, pts.length / 2); for (let i = 0; i < pts.length / 2; i++) { _q.identity(); _m4.compose(pts[2 * i], _q, _s.setScalar(pts[2 * i + 1])); im.setMatrixAt(i, _m4); } soap.add(im); }
    const pud = new THREE.Shape(); { const r = P.rng(102); const n = 30; for (let k = 0; k <= n; k++) { const a = (k / n) * PI * 2, rx = SW / 2 + 0.35 + r() * 0.35, rz = SD / 2 + 0.3 + r() * 0.35; k ? pud.lineTo(Math.cos(a) * rx, Math.sin(a) * rz) : pud.moveTo(Math.cos(a) * rx, Math.sin(a) * rz); } }
    const pm = mesh(soap, new THREE.ShapeGeometry(pud), new THREE.MeshStandardMaterial({ color: "#3a2a20", roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), 0, 0.01, 0, -PI / 2); pm.castShadow = false;
    // sticky note (origin = its top edge centre, hangs down in -Y, faces +Z); curl stages of the free bottom corner
    const noteT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#f7df4a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(200,160,20,0.35)"; g.fillRect(0, 0, w, 40);
      g.strokeStyle = "rgba(40,40,70,0.75)"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(50, 110); g.bezierCurveTo(90, 90, 120, 130, 160, 105); g.moveTo(50, 160); g.bezierCurveTo(100, 150, 150, 175, 200, 150); g.moveTo(50, 205); g.lineTo(130, 200); g.stroke(); });
    const noteM = new THREE.MeshStandardMaterial({ map: noteT, roughness: 0.85, side: THREE.DoubleSide });
    const NS = 1.45, noteGeos = [0, 0.5, 1].map((c) => { const g = new THREE.PlaneGeometry(NS, NS, 8, 8); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const s = cl((0.1 - y) / 0.6) * cl((x + 0.6) / 1.1); p.setZ(i, c * 0.25 * s * s); } g.translate(0, -NS / 2, 0); g.computeVertexNormals(); return g; });
    const note = new THREE.Group(); soap.add(note); const noteMesh = mesh(note, noteGeos[0], noteM); noteMesh.castShadow = true;
    const ZF = SD / 2 + 0.006, N0 = V(-1.3, 1.95, ZF);
    soap.userData.set = (f) => {
      soap.visible = true; note.visible = f >= 1250; if (!note.visible) return;
      const press = Math.exp(-Math.max(0, f - 1287) * 0.4) * (f >= 1284 ? 1 : 0);
      if (f < 1300) { note.position.copy(N0); note.position.z += 0.01 * (1 - press); note.rotation.set(0, 0, 0.02); noteMesh.geometry = noteGeos[f < 1284 ? 1 : 0]; noteMesh.scale.set(1, 1, 1); return; }
      if (f < 1314) { const u = ei(lin(1300, 1314, f)); note.position.set(N0.x + 1.3 * u, N0.y - 0.5 * u, ZF); note.rotation.set(0, 0, 0.02 - 0.3 * u); noteMesh.geometry = noteGeos[u > 0.5 ? 1 : 0]; return; }
      const u = lin(1314, 1323, f), k = ei(u);   // peels off the lower rounded edge, falls flat on the table, skids right
      const sk = eo(lin(1322, 1334, f));
      note.position.set(N0.x + 1.3 + 0.55 * u + 0.35 * sk, lerp(N0.y - 0.5, 0.012, k), lerp(ZF, SD / 2 + 0.35, eo(u)) + 0.15 * sk);
      note.rotation.set(-PI / 2 * eo(u), 0.25 * u, -0.28 - 0.2 * u + 0.05 * Math.sin(u * 7) * (1 - u));
      if (u >= 1) { note.position.y = 0.012 + 0.0; note.rotation.set(-PI / 2, 0.25, -0.48); }
      noteMesh.geometry = noteGeos[u < 1 ? 2 : 0];
    };
    soap.userData.note = note; P.shadowAll(soap); pm.castShadow = false;
    FX.soap = soap;
  }

  // ---------------------------------------------------------------- 5. GALVANIC CUTAWAY (copper + iron bolt + seawater)
  {
    const gv = new THREE.Group(); gv.name = "galvanic"; gv.position.set(SPOT.macroStage[0] + 4, 0, SPOT.macroStage[1]); gv.visible = false; scene.add(gv);
    const XW0 = -1.05, XP = 0.07, XW1 = 1.0, Y0 = 0.1, YT = 1.3, YW = 1.15, ZB = -0.45, ZF = 0.45, AX = 0.7, RB = 0.055;
    const woodSide = new THREE.MeshStandardMaterial({ map: rep(woodTex(111, "#8a5a34", false, 1), 1, 1.5), roughness: 0.8 });
    const woodCut = new THREE.MeshStandardMaterial({ map: rep(woodTex(112, "#d2a26a", false, 0), 1, 1.6), roughness: 0.85, flatShading: true });
    const waterM = new THREE.MeshStandardMaterial({ color: "#36b2bf", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.0, depthWrite: false, envMapIntensity: 1.2 });
    const waterTopM = new THREE.MeshStandardMaterial({ color: "#9fe3e8", transparent: true, opacity: 0.55, roughness: 0.04, depthWrite: false });
    const box = (parent, x0, x1, y0, y1, z0, z1, mats) => { const m = mesh(parent, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mats, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; };
    mesh(gv, P.rbox(2.35, Y0, 1.15, 0.025), P.M("#2e2118", 0.7), -0.02, Y0 / 2, 0);                                    // plinth
    // back half (stays): wood, copper plate, water - +Z faces are the flat CUT faces
    const back = new THREE.Group(); gv.add(back);
    box(back, XW0, 0, Y0, YT, ZB, 0, [woodSide, woodSide, woodSide, woodSide, woodCut, woodSide]);
    box(back, 0, XP, Y0 + 0.02, YT - 0.02, ZB, 0, [copperM, copperM, copperM, copperM, copperCutM, copperM]);
    const waterBackM = new THREE.MeshStandardMaterial({ color: "#86ccd2", roughness: 0.9, side: THREE.DoubleSide });
    const wb = box(back, XP, XW1, Y0, YW, ZB, 0, [waterM, waterM, waterTopM, waterM, waterM, waterBackM]); wb.castShadow = false; wb.renderOrder = 5;
    const edge = mesh(back, new THREE.BoxGeometry(XW1 - XP, 0.008, 0.008), new THREE.MeshStandardMaterial({ color: "#e4fbff", roughness: 0.1, emissive: "#6fd2da", emissiveIntensity: 0.15 }), (XP + XW1) / 2, YW, 0.002); edge.castShadow = false;
    // copper tacks on the plate edge (outer face)
    for (const y of [0.2, 0.45, 0.95, 1.2]) mesh(back, new THREE.SphereGeometry(0.022, 10, 6, 0, 2 * PI, 0, PI / 2), copperM, XP, y, -0.12, 0, 0, -PI / 2);
    // wet pocket around the shank near the plate (seen where the iron is eaten)
    const pocketM = new THREE.MeshStandardMaterial({ color: "#245f68", roughness: 0.15, polygonOffset: true, polygonOffsetFactor: -2 });
    const pk = mesh(back, new THREE.PlaneGeometry(0.37, RB * 3.4), pocketM, -0.185 + 0.005, AX, 0.002); pk.castShadow = false;
    // iron bolt: dry shank (inside, untouched), eaten slices near the plate, hex head on the copper in the water
    const bolt = new THREE.Group(); gv.add(bolt);
    const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 18); unitCyl.rotateZ(PI / 2);
    const hexGeo = new THREE.CylinderGeometry(1, 1, 1, 6); hexGeo.rotateZ(PI / 2);
    mesh(bolt, unitCyl, ironM, (-1.13 + -0.36) / 2, AX, 0).scale.set(-0.36 + 1.13, RB, RB);
    mesh(bolt, new THREE.CylinderGeometry(0.1, 0.1, 0.025, 16), ironM, XW0 - 0.013, AX, 0, 0, 0, PI / 2);          // washer + peened end
    mesh(bolt, new THREE.SphereGeometry(RB * 1.25, 12, 8), ironM, -1.13, AX, 0).scale.set(0.5, 1, 1);
    const NSL = 10, SX0 = -0.36, slW = (XP - SX0) / NSL; const slices = [];
    for (let i = 0; i < NSL; i++) { const x = SX0 + slW * (i + 0.5); const m = mesh(bolt, unitCyl, ironM.clone(), x, AX, 0); m.scale.set(slW * 1.02, RB, RB); slices.push({ m, x, prox: sm(SX0, XP, x), n: hsh(i * 3.7 + 1), n2: hsh(i * 5.1 + 2) }); }
    const headM = ironM.clone(); const HT = 0.075, HRR = 0.14;
    const hd = mesh(bolt, hexGeo, headM, XP + HT / 2, AX, 0); hd.rotation.x = PI / 6;
    const pitM = new THREE.MeshStandardMaterial({ color: "#3a1d10", roughness: 1 });
    const pits = []; { const r = P.rng(113); for (let i = 0; i < 12; i++) { const a = r() * PI * 2, rr = r() * 0.1; const m = mesh(bolt, new THREE.SphereGeometry(1, 8, 6), pitM, XP + HT, AX + Math.sin(a) * rr, Math.cos(a) * rr); m.userData.k = r(); m.userData.s = 0.012 + r() * 0.016; pits.push(m); } }
    // rust plumes (sinking, inside the water just behind the cut face) + sinking flakes + bubbles
    // rust bleeding into the water: soft painted streaks (like ink sinking), drawn after the water face so the colour stays rust
    const plumeT = canvasTex(128, 256, (g, w, h) => { const r = P.rng(114); g.clearRect(0, 0, w, h); g.filter = "blur(5px)";
      for (let i = 0; i < 9; i++) { const x0 = w * (0.3 + r() * 0.4), wd = 6 + r() * 14; const q = g.createLinearGradient(0, 0, 0, h); const c = r.pick(["120,58,24", "150,76,32", "96,46,20"]);
        q.addColorStop(0, `rgba(${c},0.95)`); q.addColorStop(0.55, `rgba(${c},0.5)`); q.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = q; g.lineWidth = wd; g.lineCap = "round";
        g.beginPath(); g.moveTo(x0, 8); g.bezierCurveTo(x0 + r.s(30), h * 0.35, x0 + r.s(40), h * 0.7, x0 + r.s(50), h - 10); g.stroke(); }
      g.filter = "none"; });
    const plumes = []; for (let i = 0; i < 2; i++) { const m = mesh(back, new THREE.PlaneGeometry(0.34, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ map: plumeT, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), XP + 0.13 + i * 0.07, AX - 0.02, -0.04 - i * 0.05);
      if (i) m.scale.x = -1; m.castShadow = false; m.renderOrder = 7; m.userData.d = i; plumes.push(m); }
    const pocketRust = mesh(back, new THREE.PlaneGeometry(0.35, RB * 3.0), new THREE.MeshStandardMaterial({ map: TX.rust, transparent: true, opacity: 0, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }), -0.17, AX, 0.003); pocketRust.castShadow = false;
    const flIM = crumbIM(gv, 16, 115, RUSTCOL); const FLK = []; { const r = P.rng(116); for (let i = 0; i < 16; i++) FLK.push({ t0: (i < 8 ? HERO.ironEat[0][0] + 20 : HERO.ironEat[1][0]) + r() * 30, p: V(XP + 0.04 + r() * 0.1, AX + r.s(0.1), -0.06 - r() * 0.1), v: V(0.002 + r() * 0.003, -0.002, 0), s: 0.008 + r() * 0.01, rot: [r() * 6, r() * 6, r() * 6] }); }
    const bubM = new THREE.MeshStandardMaterial({ color: "#eafcff", transparent: true, opacity: 0.55, roughness: 0.04, metalness: 0.2, depthWrite: false });
    const bubbles = []; { const r = P.rng(117); for (let i = 0; i < 9; i++) { const m = mesh(gv, new THREE.SphereGeometry(1, 10, 8), bubM); m.castShadow = false; m.renderOrder = 6; bubbles.push({ m, ph: r(), x: XP + 0.09 + r() * 0.06, z: -0.03 - r() * 0.12, y0: AX + r.s(0.12), s: 0.008 + r() * 0.012, per: 26 + r() * 14 }); } }
    // front half (slides away on galvOpen): wood, copper, water
    const front = new THREE.Group(); gv.add(front);
    box(front, XW0, 0, Y0, YT, 0, ZF, [woodSide, woodSide, woodSide, woodSide, woodSide, woodCut]);
    box(front, 0, XP, Y0 + 0.02, YT - 0.02, 0, ZF, [copperM, copperM, copperM, copperM, copperM, copperCutM]);
    const wf = box(front, XP, XW1, Y0, YW, 0, ZF, [waterM, waterM, waterTopM, waterM, waterM, waterM]); wf.castShadow = false; wf.renderOrder = 5;
    // contact highlight (no lightning): a soft warm ring on the cut face around the iron head on the copper + museum labels
    const ringM = new THREE.MeshBasicMaterial({ color: "#fff1a0", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = mesh(gv, new THREE.RingGeometry(HRR * 1.25, HRR * 1.5, 40), ringM, XP, AX, 0.012); ring.castShadow = false; ring.renderOrder = 8;
    const tag = (txt, col) => canvasTex(512, 144, (g, w, h) => { g.clearRect(0, 0, w, h); const r = 26; g.fillStyle = "#fbf6ea"; g.strokeStyle = "#2b2118"; g.lineWidth = 10;
      g.beginPath(); g.moveTo(r + 6, 6); g.arcTo(w - 6, 6, w - 6, h - 6, r); g.arcTo(w - 6, h - 6, 6, h - 6, r); g.arcTo(6, h - 6, 6, 6, r); g.arcTo(6, 6, w - 6, 6, r); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = col; g.font = "bold 92px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });
    const labels = [["COPPER", "#c45a18", 0.33, 0.4], ["IRON", "#4a4744", -0.27, 0.4]].map(([t, c, x, y]) => { const m = mesh(gv, new THREE.PlaneGeometry(0.34, 0.095), new THREE.MeshBasicMaterial({ map: tag(t, c), transparent: true, opacity: 0, depthWrite: true, alphaTest: 0.05 }),   // depthWrite: DOF reads the label depth, not the far background behind the water (CM-12)
    x, y, 0.02); m.castShadow = false; m.renderOrder = 9; return m; });
    const leadM = new THREE.MeshBasicMaterial({ color: "#2b2118", transparent: true, opacity: 0, depthWrite: false });
    const lead = (x0, y0, x1, y1) => { const m = mesh(gv, new THREE.PlaneGeometry(0.008, Math.hypot(x1 - x0, y1 - y0)), leadM, (x0 + x1) / 2, (y0 + y1) / 2, 0.019); m.rotation.z = Math.atan2(-(x1 - x0), y1 - y0); m.castShadow = false; m.renderOrder = 9; return m; };
    const leads = [lead(0.27, 0.45, XP / 2, 0.58), lead(-0.27, 0.45, -0.25, AX - RB - 0.01)];   // COPPER -> the plate, IRON -> the shank
    const eatAt = (f) => 0.5 * sm(HERO.ironEat[0][0], HERO.ironEat[0][1], f) + 0.5 * sm(HERO.ironEat[1][0], HERO.ironEat[1][1], f);
    const ironC = new THREE.Color("#605b56"), rustC = new THREE.Color("#7a3f20");
    gv.userData.contact = V(XP, AX, 0);
    gv.userData.set = (f) => {
      gv.visible = f >= 1318 && f < 1470; if (!gv.visible) return;
      const o = sm(HERO.galvOpen[0], HERO.galvOpen[1], f); front.visible = o < 0.999; front.position.set(-2.7 * o, 0.12 * Math.sin(PI * o), 0.3 * o); front.rotation.y = -0.25 * o;
      const e = eatAt(f);
      const nk = sm(1436, 1449, f);   // V2 (REGIE_V2): on "iron gets eaten" a clear NOTCH bites into the top of the shank next to the copper; copper edge stays
      slices.forEach((S, i) => { const th = 1 - e * (0.22 + 0.5 * S.prox) * (0.65 + 0.7 * S.n); const r = RB * Math.max(0.18, th); const d = nk * ([0, 0, 0, 0, 0.3, 0.62, 0.85, 0.85, 0.5, 0][i] || 0); S.m.scale.set(slW * 1.02, r * (1 - d), r * (0.9 + 0.2 * S.n2 * e));
        S.m.position.y = AX + e * 0.006 * (S.n - 0.5) - r * d; S.m.material.color.copy(ironC).lerp(rustC, cl(e * (0.4 + 0.6 * S.prox) * 1.3)); S.m.material.roughness = 0.45 + 0.5 * e; });
      hd.scale.set(HT * (1 - 0.42 * e), HRR * (1 - 0.3 * e), HRR * (1 - 0.3 * e)); hd.position.x = XP + HT * (1 - 0.42 * e) / 2; headM.color.copy(ironC).lerp(rustC, cl(e * 1.2)); headM.roughness = 0.45 + 0.5 * e;
      for (const p of pits) { const k = cl((e - p.userData.k * 0.7) * 3); p.visible = k > 0.01; p.scale.set(p.userData.s * 0.5 * k, p.userData.s * k, p.userData.s * k); p.position.x = XP + HT * (1 - 0.42 * e) + 0.001; const rr = Math.hypot(p.position.y - AX, p.position.z); if (rr > HRR * (1 - 0.3 * e) * 0.85) p.visible = false; }
      for (const m of plumes) { const g0 = lin(HERO.ironEat[0][0] + m.userData.d * 3, HERO.ironEat[1][1] + 6, f); m.visible = g0 > 0; m.scale.set((m.userData.d ? -1 : 1) * (0.7 + 0.5 * g0), pop(0.08 + 0.5 * eo(g0)), 1); m.material.opacity = 0.9 * Math.min(1, g0 * 2.5); }
      pocketRust.material.opacity = 0.3 * e;
      let n = 0; for (const c of FLK) { const t = f - c.t0; if (t < 0) continue; ballistic(_p, c.p, c.v, 0.0012, t, Y0 + 0.008); _e.set(c.rot[0] + t * 0.05, c.rot[1], c.rot[2]); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.set(c.s, c.s * 0.4, c.s)); flIM.setMatrixAt(n++, _m4); }
      flIM.count = n; flIM.instanceMatrix.needsUpdate = true;
      { const a = sm(1335, 1345, f), pulse = 0.5 + 0.5 * Math.cos((f - 1345) * 0.35); ringM.opacity = a * lerp(0.95 * (0.55 + 0.45 * pulse), 0.45, sm(1395, 1420, f)); ring.visible = ringM.opacity > 0.01;
        const la = sm(1330, 1340, f); labels.forEach((m) => { m.material.opacity = la; m.visible = la > 0.01; }); leadM.opacity = la; leads.forEach((m) => (m.visible = la > 0.01)); }
      const bOn = f >= 1340 && f < 1462;
      for (const b of bubbles) { b.m.visible = bOn; if (!bOn) continue; const u = (((f - 1340) / b.per + b.ph) % 1); const k = Math.min(1, (f - 1340) / 8); b.m.position.set(b.x + 0.015 * Math.sin(u * 9), lerp(b.y0, YW - 0.02, u), b.z); b.m.scale.setScalar(pop(b.s * (0.5 + 0.7 * u) * k)); }
    };
    P.shadowAll(gv); [wb, wf, edge, pk, pocketRust, ...plumes].forEach((m) => (m.castShadow = false)); bubbles.forEach((b) => (b.m.castShadow = false));
    FX.galvanic = gv;
  }

  // ---------------------------------------------------------------- 6. ROTTEN BOLT on the careened hull (+ intact neighbour)
  // Review Copper (ChatGPT Nr. 1): first the INTACT neighbour bolt, then the SAME object damaged: hex head like the galvanic
  // cutaway, shank eaten thin + rough near the head (the part that sat next to the copper), intact iron further in.
  // Local frame = boltSpot (+Z outward hull normal, +X along the hull). Whole bolt length L = 0.5 (head .05 + shank .45).
  {
    const bl = new THREE.Group(); bl.name = "bolt"; bl.position.set(...SPOT.boltWorld); bl.rotation.x = -0.45; bl.visible = false; scene.add(bl);
    const HRb = 0.085, HH = 0.05, L = 0.45, GRIP = -0.38, SC = 1.5;   // SC: hero scale (readable on a phone; ship bolts were long)
    const hexG = new THREE.CylinderGeometry(HRb, HRb, HH, 6); hexG.rotateX(PI / 2); hexG.translate(0, 0, HH / 2);
    const stainT = canvasTex(256, 256, (g, w, h) => { const r = P.rng(121); g.clearRect(0, 0, w, h); g.filter = "blur(5px)";
      for (let i = 0; i < 140; i++) { const y = 128 + Math.pow(r(), 1.6) * 120, x = 128 + r.s(28) * (1 + (y - 128) / 160); const R = 6 + r() * 18 * (1 - (y - 128) / 200); g.fillStyle = r() < 0.15 ? `rgba(70,120,90,${0.25 + r() * 0.3})` : `rgba(${100 + r() * 60},${50 + r() * 25},${20 + r() * 15},${0.2 + r() * 0.35})`; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
      const q = g.createRadialGradient(128, 128, 0, 128, 128, 70); q.addColorStop(0, "rgba(80,40,18,0.9)"); q.addColorStop(1, "rgba(80,40,18,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.filter = "blur(2px)"; for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(90,44,18,${0.25 + r() * 0.3})`; g.lineWidth = 2 + r() * 4; g.beginPath(); const x = 110 + r() * 36; g.moveTo(x, 140); g.lineTo(x + r.s(6), 200 + r() * 50); g.stroke(); } g.filter = "none"; });
    const stain = mesh(bl, new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshStandardMaterial({ map: stainT, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, 0.002); stain.castShadow = false;
    const hole = mesh(bl, new THREE.CircleGeometry(0.075, 16), new THREE.MeshStandardMaterial({ color: "#120a06", roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 }), 0, 0, 0.004); hole.castShadow = false; hole.visible = false;
    // intact neighbour: clean dark hex head with a bright washer, no stain (same hex as the rotten one)
    const okM = new THREE.MeshStandardMaterial({ color: "#a8a29a", metalness: 0.2, roughness: 0.45, envMapIntensity: 0.5, emissive: "#a8a29a", emissiveIntensity: 0.22 });   // clean grey iron; low metalness: in the hull shade a metal hex mirrors the sky and reads blue (CM-15)
    const rustB = new THREE.MeshStandardMaterial({ map: TX.rust, bumpMap: TX.rust, bumpScale: 2.5, roughness: 0.9, metalness: 0.1, emissive: "#ffffff", emissiveMap: TX.rust, emissiveIntensity: 0.38 });   // [CM-15] rust stays orange-brown against the dark hull
    const ok = new THREE.Group(); ok.position.set(0.5, 0.02, 0); ok.scale.setScalar(SC); bl.add(ok);
    mesh(ok, new THREE.CylinderGeometry(HRb * 1.35, HRb * 1.35, 0.008, 20).rotateX(PI / 2), copperWetM, 0, 0, 0.004);
    mesh(ok, hexG, okM, 0, 0, 0.008).rotation.z = 0.3;
    // the rotten bolt (whole): head + eaten neck (thin, lumpy, rust) + intact iron + point
    const boltG = new THREE.Group(); boltG.scale.setScalar(SC); bl.add(boltG);
    const hm = mesh(boltG, hexG, rustB, 0, 0, 0); hm.rotation.z = 0.3;
    { const r = P.rng(122); for (let i = 0; i < 9; i++) { const a = r() * PI * 2, rr = r() * HRb * 0.8; const c = mesh(boltG, new THREE.IcosahedronGeometry(0.01 + r() * 0.012, 0), rustB, Math.cos(a) * rr, Math.sin(a) * rr, HH + r() * 0.004); c.scale.z = 0.6; } }
    const shank = new THREE.Group(); boltG.add(shank);
    const ironDk = new THREE.MeshStandardMaterial({ color: "#7d766f", metalness: 0.4, roughness: 0.45 });
    { const r = P.rng(125); const N = 9, z0 = -0.005, z1 = -0.2;
      for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, z = lerp(z0, z1, u), rad = 0.011 + 0.006 * r() + 0.004 * Math.sin(u * 9);   // eaten: ~1/3 of the intact radius
        const m = mesh(shank, new THREE.CylinderGeometry(rad, rad * (0.8 + 0.4 * r()), (z0 - z1) / N * 1.08, 7).rotateX(PI / 2), rustB, r.s(0.003), r.s(0.003), z); m.rotation.z = r() * 6; }
      for (let i = 0; i < 7; i++) { const z = lerp(z0, z1, r()); const c = mesh(shank, new THREE.IcosahedronGeometry(0.008 + r() * 0.008, 0), rustB, r.s(0.012), r.s(0.012), z); c.scale.z = 1.6; } }
    mesh(shank, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 14).rotateX(PI / 2), ironDk, 0, 0, -0.3);          // intact iron (was inside the timber)
    mesh(shank, new THREE.CylinderGeometry(0.03, 0.018, 0.012, 14).rotateX(PI / 2), ironDk, 0, 0, -0.205);      // shoulder where the eating stopped
    mesh(shank, new THREE.ConeGeometry(0.03, 0.05, 14).rotateX(-PI / 2), ironDk, 0, 0, -L + 0.025);
    const crumbs = new THREE.Group(); scene.add(crumbs); crumbs.visible = false; const cIM = crumbIM(crumbs, 22, 123, RUSTCOL);
    const BC = []; { const r = P.rng(124); for (let i = 0; i < 22; i++) BC.push({ t0: HERO.boltBreak + r() * 9, out: 0.004 + r() * 0.01, lat: V(r.s(0.006), r() * 0.004, r.s(0.006)), s: 0.008 + r() * 0.012, rot: [r() * 6, r() * 6, r() * 6] }); }
    const _wq = new THREE.Quaternion(), _bq = new THREE.Quaternion(), _ax = V(), _z = V(0, 0, 1);
    /** set(f, { hand: world Vector3 (grip), up: world Vector3 = bolt axis while held (head end), groundY })
     *  < boltBreak: flush head (shank hidden in the hull) + wiggle; break .. +8: the whole bolt slides out along the normal;
     *  +8 .. +16: to the hand, grip GRIP on the intact iron, head toward `up` -> the eaten neck is shown between hand and head. */
    bl.userData.set = (f, { hand = null, up = null, groundY = 0.05 } = {}) => {
      bl.visible = true; const bf = HERO.boltBreak;
      shank.visible = f >= bf; hole.visible = f >= bf;
      if (f < bf) { const w = f >= bf - 4 ? 0.06 * Math.sin((f - bf + 4) * 2.2) : 0; boltG.position.set(0, 0, 0.004 * Math.abs(w) * 10); boltG.rotation.set(w, w * 0.6, 0); boltG.quaternion.setFromEuler(boltG.rotation); }
      else { const t = f - bf, ko = eo(lin(0, 8, t)), out = V(0.01 * Math.sin(t * 1.7) * (1 - ko), 0, (L + 0.04) * SC * ko);
        boltG.position.copy(out); boltG.quaternion.identity();
        if (hand && t > 8) { const k = eo(lin(8, 16, t)); bl.updateWorldMatrix(true, false);
          bl.getWorldQuaternion(_bq); _ax.copy(up || V(0, 1, 0)).normalize(); _wq.setFromUnitVectors(_z, _ax);
          const lq = _bq.clone().invert().multiply(_wq);                                 // held orientation in bl space
          const gripW = hand.clone().addScaledVector(_ax, -GRIP * SC);                        // origin so that GRIP sits in the hand
          const lp = bl.worldToLocal(gripW);
          boltG.position.lerpVectors(out, lp, k); boltG.quaternion.slerp(lq, k); } }
      bl.updateWorldMatrix(true, false); const o = bl.localToWorld(V(0, 0, 0.02)); const nrm = V(0, 0, 1).transformDirection(bl.matrixWorld);
      crumbs.visible = f >= bf; let n = 0;
      if (f >= bf) for (const c of BC) { const t = f - c.t0; if (t < 0) continue; const v = nrm.clone().multiplyScalar(c.out).add(c.lat); ballistic(_p, o, v, 0.008, t, groundY); _e.set(c.rot[0] + Math.min(t, 20) * 0.2, c.rot[1], c.rot[2]); _q.setFromEuler(_e); _m4.compose(_p, _q, _s.setScalar(c.s)); cIM.setMatrixAt(n++, _m4); }
      cIM.count = n; cIM.instanceMatrix.needsUpdate = true;
    };
    // V2 (REGIE_V2 return): the FIRST rust crumb drops off the still-flush head (949-957) - Jack's eyes follow it, then go up to the bolt
    const fc1 = mesh(scene, new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: "#5a2410", roughness: 0.85, emissive: "#3a1406", emissiveIntensity: 0.4 }), 0, 0, 0); fc1.visible = false; fc1.castShadow = true;
    const fcAt = (f, gY) => { bl.updateWorldMatrix(true, false); const o = bl.localToWorld(V(0.03, -0.1, 0.13)), t = Math.max(0, f - 946);
      const y = Math.max(gY + 0.03, o.y - 0.5 * 0.012 * t * t); return V(o.x + 0.004 * t, y, o.z + 0.006 * t); };
    bl.userData.firstCrumbAt = (f, gY = 0.05) => fcAt(f, gY);
    const set0 = bl.userData.set; bl.userData.set = (f, o = {}) => { set0(f, o); fc1.visible = f >= 944 && f < 1030; if (fc1.visible) { fc1.position.copy(fcAt(f, o.groundY ?? 0.05)); fc1.rotation.set(f * 0.3, f * 0.2, 0); } };
    bl.userData.head = boltG; bl.userData.intact = ok; bl.userData.intactLocal = [0.5, 0.02, 0.03]; P.shadowAll(bl); stain.castShadow = false; hole.castShadow = false;
    FX.bolt = bl; FX.boltCrumbs = crumbs;
  }

  // ---------------------------------------------------------------- 7. SMITH'S PAIR: old iron bolt + new brass bolt + timber block
  {
    const b2 = new THREE.Group(); b2.name = "bolts2"; b2.position.set(SPOT.anvil[0], 0, SPOT.anvil[1]); b2.visible = false; scene.add(b2);
    const KW = 0.7, KH = 0.4, KD = 0.5;
    const blockG = new THREE.Group(); b2.add(blockG);
    const kSide = new THREE.MeshStandardMaterial({ map: rep(woodTex(131, "#9a6a3e", false, 1), 1, 1), roughness: 0.8 });
    const kEnd = new THREE.MeshStandardMaterial({ map: rep(TX.endGrain, 1.5, 1.5), roughness: 0.85 });
    mesh(blockG, new RoundedBoxGeometry(KW, KH, KD, 3, 0.03), [kEnd, kEnd, kSide, kSide, kSide, kSide], 0, KH / 2, 0);
    mesh(blockG, new THREE.CircleGeometry(0.045, 14), new THREE.MeshStandardMaterial({ color: "#1e130a", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), 0.05, KH + 0.001, 0.04, -PI / 2).castShadow = false;
    const mkBolt = (mat, headKind, bent) => { const g = new THREE.Group(); const SL = 0.56, R = 0.038;
      if (bent) { mesh(g, new THREE.CylinderGeometry(R, R * 0.9, SL * 0.55, 12), mat, 0.012, SL * 0.27, 0, 0, 0, 0.08); mesh(g, new THREE.CylinderGeometry(R * 1.02, R, SL * 0.47, 12), mat, 0, SL * 0.76, 0); }
      else mesh(g, new THREE.CylinderGeometry(R, R * 0.92, SL, 14), mat, 0, SL / 2, 0);
      if (headKind === "hex") mesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.05, 6), mat, 0, SL + 0.025, 0);
      else { mesh(g, new THREE.CylinderGeometry(0.078, 0.078, 0.03, 20), mat, 0, SL + 0.015, 0); const d = mesh(g, new THREE.SphereGeometry(0.078, 20, 8, 0, 2 * PI, 0, PI / 2), mat, 0, SL + 0.03, 0); d.scale.y = 0.45; }
      return g; };
    const oldB = mkBolt(rustM, "hex", true); b2.add(oldB);
    { const r = P.rng(132); for (let i = 0; i < 10; i++) { const c = mesh(oldB, new THREE.IcosahedronGeometry(0.012 + r() * 0.012, 0), rustM, r.s(0.035), 0.05 + r() * 0.55, r.s(0.035)); c.scale.y = 0.6; } }
    const brass = mkBolt(brassM, "dome", false); b2.add(brass);
    const restOld = { p: V(-0.3, KH + 0.045, 0.15), r: new THREE.Euler(0, 0.12, -PI / 2) }, restBr = { p: V(0.32, KH + 0.045, -0.14), r: new THREE.Euler(0, -0.15, PI / 2) };
    const HOLEP = V(0.05, KH, 0.04);
    b2.userData.set = (f) => {
      b2.visible = true; const fi = HERO.brassIn;
      oldB.position.copy(restOld.p); oldB.rotation.copy(restOld.r);
      // brass: lying -> stands over the hole (lift) -> tip set -> one hit drives it in -> recoil
      let p, rz, sq = 1;
      if (f < fi - 12) { p = restBr.p.clone(); rz = restBr.r.z; }
      else if (f < fi - 6) { const u = eo(lin(fi - 12, fi - 6, f)); p = restBr.p.clone().lerp(HOLEP.clone().add(V(0, 0.08, 0)), u); p.y += 0.25 * Math.sin(PI * u); rz = lerp(PI / 2, 0, u); }
      else if (f < fi - 3) { p = HOLEP.clone().add(V(0, 0.08 - 0.06 * lin(fi - 6, fi - 3, f), 0)); rz = 0; }
      else { const t = f - fi; const drive = t < 0 ? ei(lin(-3, 0, t)) : 1; const rec = t > 0 ? 0.025 * Math.exp(-t * 0.35) * Math.abs(Math.sin(t * 0.9)) : 0; p = HOLEP.clone().add(V(0, 0.02 - 0.42 * drive + rec, 0)); rz = 0; if (t >= 0) sq = 1 - 0.07 * Math.exp(-t * 0.3) * Math.cos(t * 0.8); }
      brass.position.copy(p); brass.rotation.set(0, 0, rz);
      blockG.scale.set(2 - sq, sq, 2 - sq);
    };
    b2.userData.old = oldB; b2.userData.brass = brass; b2.userData.block = blockG; P.shadowAll(b2);
    FX.bolts2 = b2;
  }

  // ---------------------------------------------------------------- 8. MINI COPPER PANTS + clothespin
  {
    const pants = new THREE.Group(); pants.name = "pants"; const home = V((SPOT.washLine[0][0] + SPOT.washLine[1][0]) / 2, 1.55, SPOT.washLine[0][1]);
    pants.position.copy(home); pants.visible = false; scene.add(pants);
    const body = new THREE.Group(); pants.add(body);
    const darkCu = new THREE.MeshStandardMaterial({ map: TX.copper, color: "#d9a080", metalness: 0.85, roughness: 0.38, envMapIntensity: 1.2 });
    const seamM = new THREE.MeshStandardMaterial({ color: "#6a3216", roughness: 0.6, metalness: 0.4 });
    const rv = []; const D = 0.13;
    mesh(body, P.rbox(0.52, 0.075, D + 0.01, 0.02), darkCu, 0, -0.105, 0);                                   // waistband
    mesh(body, P.rbox(0.1, 0.06, 0.02, 0.01), brassM, 0, -0.105, D / 2 + 0.01);                              // buckle
    mesh(body, P.rbox(0.06, 0.03, 0.022, 0.006), P.M("#3a2a1a", 0.6), 0, -0.105, D / 2 + 0.012);
    const hip = new THREE.Shape(); hip.moveTo(-0.25, 0); hip.lineTo(0.25, 0); hip.lineTo(0.29, -0.24); hip.lineTo(-0.29, -0.24); hip.closePath();
    const hipG = new THREE.ExtrudeGeometry(hip, { depth: D, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); hipG.translate(0, 0, -D / 2);
    mesh(body, hipG, copperM, 0, -0.142, 0);
    for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 0.15, -0.37, 0); leg.rotation.z = s * 0.06; body.add(leg);
      mesh(leg, P.rbox(0.26, 0.2, D, 0.025), copperM, 0, -0.1, 0); mesh(leg, P.rbox(0.275, 0.17, D + 0.012, 0.025), copperM, 0, -0.27, 0);    // two overlapping plates
      mesh(leg, P.rbox(0.285, 0.035, D + 0.02, 0.012), darkCu, 0, -0.345, 0);                                                              // hem
      for (let x = -0.1; x <= 0.11; x += 0.05) rv.push([leg, V(x, -0.19, D / 2 + 0.008)], [leg, V(x, -0.31, D / 2 + 0.013)]); }
    mesh(body, new THREE.BoxGeometry(0.008, 0.2, 0.006), seamM, 0.02, -0.26, D / 2 + 0.013);                 // fly seam
    for (let x = -0.22; x <= 0.23; x += 0.055) rv.push([body, V(x, -0.105, D / 2 + 0.006)]);
    for (let y = -0.17; y > -0.36; y -= 0.05) rv.push([body, V(-0.24, y, D / 2 + 0.012)], [body, V(0.24, y, D / 2 + 0.012)]);
    const rivG = new THREE.SphereGeometry(0.009, 8, 6); for (const [par, p] of rv) mesh(par, rivG, darkCu, p.x, p.y, p.z);
    // clothespin (origin = grip on the line)
    const pin = new THREE.Group(); pants.add(pin); const pinM = P.M("#d8b483", 0.75);
    for (const s of [-1, 1]) mesh(pin, P.rbox(0.026, 0.17, 0.032, 0.008), pinM, 0, -0.03, s * 0.02, s * 0.08, 0, 0);
    mesh(pin, new THREE.TorusGeometry(0.022, 0.005, 6, 16), P.M("#9aa0a6", 0.35, 0.9), 0, -0.02, 0, 0, PI / 2, 0);
    pants.userData.set = (f, { hand = null, onLine } = {}) => {
      pants.visible = f >= 1836; if (!pants.visible) return;
      const f1 = HERO.pantsClip[1]; const inHand = f < f1 && hand && onLine !== true;
      if (inHand) { pants.parent.updateWorldMatrix(true, false); pants.position.copy(pants.parent.worldToLocal(hand.clone())); pants.rotation.set(0.1 * Math.sin(f * 0.3), 0.2, 0.05 * Math.sin(f * 0.23)); return; }
      pants.position.copy(home);
      if (f < f1) { pants.rotation.set(0.35, 0, 0); return; }     // held out toward the camera, being pinned
      const t = f - f1; const th = 0.35 * Math.exp(-t * 0.055) * Math.cos(t * 0.3) + 0.012 * Math.sin(f * 0.07); const tw = 0.12 * Math.exp(-t * 0.045) * Math.sin(t * 0.21);
      pants.rotation.set(th, tw, 0.02 * Math.sin(t * 0.17) * Math.exp(-t * 0.04));
    };
    P.shadowAll(pants);
    FX.pants = pants;
  }

  // ---------------------------------------------------------------- 9. HOIST SPLASH (streams off the bottom + foam ring + water lobes + drops)
  {
    const sp = new THREE.Group(); sp.name = "splash"; sp.visible = false; scene.add(sp);
    const wM = new THREE.MeshStandardMaterial({ color: "#f2fafa", roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.88, envMapIntensity: 1.5 });
    const foamM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, transparent: true, opacity: 0.8, depthWrite: false });
    const strandGeo = new THREE.CylinderGeometry(1, 0.35, 1, 8, 12, true); { const p = strandGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const w = 1 + 0.25 * Math.sin(y * 23 + 1.3) * (0.5 - y); p.setX(i, p.getX(i) * w + 0.5 * Math.sin(y * 9) * (0.5 - y)); p.setZ(i, p.getZ(i) * w); } strandGeo.computeVertexNormals(); }
    strandGeo.translate(0, -0.5, 0);
    const NSt = 44, strands = []; { const r = P.rng(141); for (let i = 0; i < NSt; i++) { const keel = i % 5 < 3; const m = mesh(sp, strandGeo, wM); m.castShadow = false;
      strands.push({ m, u: r.s(0.84), v: keel ? r.s(0.05) : (r() < 0.5 ? -1 : 1) * (0.32 + r() * 0.3), r: keel ? 0.03 + r() * 0.05 : 0.02 + r() * 0.03, flat: 1 + r() * 2.2, reach: r() < 0.3 ? 0.45 + r() * 0.35 : 1, end: 50 + r() * 11, ph: r() * 6 }); } }
    const NIm = 3 * NSt, impacts = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), foamM, NSt); impacts.frustumCulled = false; sp.add(impacts);
    const sDrops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), wM, 2 * NSt); sDrops.frustumCulled = false; sp.add(sDrops);
    const NFo = 70, foam = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), foamM, NFo); foam.frustumCulled = false; sp.add(foam);
    const FO = []; { const r = P.rng(143); for (let i = 0; i < NFo; i++) FO.push({ a: (i / NFo) * PI * 2 + r.s(0.05), d: r.s(0.08), s: 0.12 + r() * 0.2, out: 0.15 + r() * 0.35 }); }
    const NLo = 0, lobes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), wM, NLo); lobes.frustumCulled = false; sp.add(lobes);
    const LO = []; { const r = P.rng(144); for (let i = 0; i < NLo; i++) LO.push({ a: (i / NLo) * PI * 2 + r.s(0.08), h: 0.25 + r() * 0.4, w: 0.12 + r() * 0.12, t0: 41 + r() * 5 }); }
    const NDr = 60, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), wM, NDr); drops.frustumCulled = false; sp.add(drops);
    const DR = []; { const r = P.rng(145); for (let i = 0; i < NDr; i++) DR.push({ a: r() * PI * 2, t0: 43 + r() * 9, vo: 0.015 + r() * 0.03, vy: 0.04 + r() * 0.05, s: 0.025 + r() * 0.035 }); }
    const ray = new THREE.Raycaster(), box3 = new THREE.Box3(), down = V(0, -1, 0);
    sp.userData.set = (f, { hull = null, waterY = WATER_Y } = {}) => {
      const [f0, f1] = HERO.hoistSplash; sp.visible = f >= f0 - 2 && f <= f1 + 2 && !!hull; if (!sp.visible) return;
      const B = hull.isBox3 ? hull : box3.setFromObject(hull); const c = B.getCenter(V()), sz = B.getSize(V()); const alongX = sz.x >= sz.z;
      const hl = (alongX ? sz.x : sz.z) / 2, hw = (alongX ? sz.z : sz.x) / 2;
      const P2W = (u, v) => (alongX ? V(c.x + u * hl, 0, c.z + v * hw) : V(c.x + v * hw, 0, c.z + u * hl));
      const bottomAt = (u, v) => { const p = P2W(u, v); if (!hull.isBox3) { ray.set(V(p.x, B.max.y + 1, p.z), down); const hits = ray.intersectObject(hull, true); return hits.length ? hits[hits.length - 1].point.y : null; }
        return B.min.y + 0.55 * sz.y * v * v + 0.3 * sz.y * Math.pow(Math.abs(u), 4); };
      let ni = 0, nd = 0;
      for (const S of strands) { const m = S.m; m.visible = false; const yb = bottomAt(S.u, S.v); if (yb == null || yb <= waterY + 0.02) continue;
        const p = P2W(S.u, S.v), gap = yb - waterY;
        const thick = sm(f0 - 2, f0 + 4, f) * (1 - sm(S.end - 9, S.end, f));          // stream thins out as the hull drains
        if (thick > 0.03) { const r = S.r * (0.35 + 0.65 * thick); m.visible = true; m.position.set(p.x, yb + 0.02, p.z); m.scale.set(r * S.flat, (gap + 0.02) * S.reach, r); m.rotation.set(0, (alongX ? 0 : PI / 2) + S.ph, 0);
          if (S.reach < 1) { const y = yb - gap * S.reach - ((f * 0.7 + S.ph * 10) % 1) * gap * (1 - S.reach); _q.identity(); _m4.compose(V(p.x, y, p.z), _q, _s.set(r * 0.9, r * 1.3, r * 0.9)); sDrops.setMatrixAt(nd++, _m4); continue; }
          _q.identity(); const ir = r * (1.5 + 0.4 * Math.sin(f * 0.9 + S.ph)); _m4.compose(V(p.x, waterY + 0.005, p.z), _q, _s.set(ir * S.flat, r * 0.9, ir)); impacts.setMatrixAt(ni++, _m4); }
        for (let k = 0; k < 2; k++) { const td = f - (S.end - 6 + k * 5); if (td < 0) continue; const y = yb - 0.5 * 0.012 * td * td; if (y <= waterY) continue; const ds = S.r * 0.8;
          _q.identity(); _m4.compose(V(p.x, y, p.z), _q, _s.set(ds, ds * 1.4, ds)); sDrops.setMatrixAt(nd++, _m4); } }
      impacts.count = ni; impacts.instanceMatrix.needsUpdate = true; sDrops.count = nd; sDrops.instanceMatrix.needsUpdate = true;
      // foam ring + water lobes + drops around the footprint (water rushing back under the rising hull, peak ~47)
      const rk = lin(f0 + 2, f1, f), fade = 1 - sm(52, f1 + 2, f), grow = sm(f0, 46, f);
      const RX = (alongX ? hl : hw) * 0.9, RZ = (alongX ? hw : hl) * 1.05;
      let n = 0; for (const F of FO) { const ex = Math.cos(F.a), ez = Math.sin(F.a); const e = 1 + F.d + F.out * eo(rk) * 0.4; const s = pop(F.s * 0.75 * grow * fade);
        _q.identity(); _m4.compose(V(c.x + ex * RX * e, waterY + 0.01, c.z + ez * RZ * e), _q, _s.set(s * 1.8, s * 0.22, s * 1.1)); foam.setMatrixAt(n++, _m4); }
      foam.count = n; foam.instanceMatrix.needsUpdate = true;
      n = 0; for (const L of LO) { const t = f - L.t0; if (t < 0 || t > 18) continue; const k = Math.sin(PI * t / 18); const ex = Math.cos(L.a), ez = Math.sin(L.a);
        const h = L.h * k; _q.identity(); _m4.compose(V(c.x + ex * RX * 1.02, waterY + h * 0.45, c.z + ez * RZ * 1.02), _q, _s.set(L.w * (0.6 + 0.4 * k), pop(h * 0.55), L.w * (0.6 + 0.4 * k))); lobes.setMatrixAt(n++, _m4); }
      lobes.count = n; lobes.instanceMatrix.needsUpdate = true;
      n = 0; for (const d of DR) { const t = f - d.t0; if (t < 0) continue; const ex = Math.cos(d.a), ez = Math.sin(d.a); const p0 = V(c.x + ex * RX, waterY + 0.15, c.z + ez * RZ);
        if (ballistic(_p, p0, V(ex * d.vo, d.vy, ez * d.vo), 0.009, t, waterY)) continue; _q.identity(); _m4.compose(_p, _q, _s.set(d.s, d.s * 1.3, d.s)); drops.setMatrixAt(n++, _m4); }
      drops.count = n; drops.instanceMatrix.needsUpdate = true;
    };
    FX.splash = sp;
  }

  // ---------------------------------------------------------------- 10. CANNON SMOKE (low-poly cotton puffs)
  {
    const sm0 = new THREE.Group(); sm0.name = "smoke"; scene.add(sm0);
    const puffMs = ["#f3f0e8", "#e6e2d8", "#d9d5cc"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true }));
    const coreM = new THREE.MeshStandardMaterial({ color: "#ffb36a", roughness: 0.8, emissive: "#ff8a3a", emissiveIntensity: 0.6, flatShading: true });
    const icoG = new THREE.IcosahedronGeometry(1, 1);
    const POOL = 24, NB = 9, puffs = []; for (let i = 0; i < POOL; i++) { const g = new THREE.Group(); g.visible = false; sm0.add(g); const r = P.rng(150 + i);
      const blobs = Array.from({ length: NB }, (_, k) => { const m = mesh(g, icoG, puffMs[k % 3]); m.castShadow = true; m.receiveShadow = true;
        return { m, o: k ? V(r.s(0.75), r.s(0.38) + 0.12, r.s(0.6)) : V(), s: k ? 0.28 + r() * 0.42 : 0.72, ns: V(0.85 + r() * 0.3, 0.75 + r() * 0.3, 0.85 + r() * 0.3), rise: r() * 0.5, rot: [r() * 6, r() * 6, r() * 6] }; });
      const core = mesh(g, icoG, coreM); core.castShadow = false; puffs.push({ g, blobs, core }); }
    const wind = V(1, 0, 0.15).normalize();
    sm0.userData.set = (f, emitters = []) => {
      puffs.forEach((p, i) => { const E = emitters[i]; if (!E) { p.g.visible = false; return; } const t = f - E.f0; p.g.visible = t >= 0 && t < 72; if (!p.g.visible) return;
        const pos = E.pos.isVector3 ? E.pos : V(...E.pos), dir = (E.dir ? (E.dir.isVector3 ? E.dir.clone() : V(...E.dir)) : V(0, 0, 1)).normalize(), size = E.size ?? 0.6;
        const b = eo(t / 8), shrink = 1 - sm(44, 72, t);
        p.g.position.copy(pos).addScaledVector(dir, size * 1.2 * eo(t / 6) + size * 0.3 * lin(6, 70, t)).addScaledVector(wind, t * 0.045 * size).add(V(0, t * 0.02 * size, 0));
        p.blobs.forEach((B, k) => { const spread = 0.5 + 0.7 * eo(t / 22); B.m.position.copy(B.o).multiplyScalar(size * spread); B.m.position.y += B.rise * size * lin(0, 70, t);
          const s = pop(size * B.s * (0.2 + 0.8 * b) * (1 + 0.55 * lin(0, 70, t)) * shrink * (1 - 0.5 * hsh(k * 3 + i) * lin(30, 72, t)));
          B.m.scale.set(s * B.ns.x, s * B.ns.y, s * B.ns.z); B.m.rotation.set(B.rot[0] + t * 0.01, B.rot[1], B.rot[2]); });
        p.core.visible = t < 3; p.core.scale.setScalar(pop(size * 0.35 * (1 - t / 3)));
      });
    };
    FX.smoke = sm0;
  }

  // ---------------------------------------------------------------- 11. WOODEN SIGN (copied from icefx.sign)
  const SIGNPAINT = { cream: "#f5ead2", dark: "#2a1a0e", red: "#c0392b", gold: "#f2c14e", copper: "#FFC48A" };
  FX.SIGNPAINT = SIGNPAINT;
  FX.sign = (text, { w, h = 0.62, posts = 2, postH = 1.1, wood = "#9a6a3e", paint = SIGNPAINT.cream, font = "900 120px 'Segoe UI Black', Impact, sans-serif", hang = false } = {}) => {
    const lines = String(text).split("\n"); const W0 = w ?? Math.max(1.1, 0.36 * Math.max(...lines.map((l) => l.length)) * h * 1.3 + 0.3);
    const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner);
    const tex = canvasTex(1024, Math.round(1024 * h / W0), (x, cw, chh) => { const r = P.rng(text.length * 7 + 3); x.fillStyle = wood; x.fillRect(0, 0, cw, chh);
      for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? "60,34,14" : "210,170,120"},${0.1 + r() * 0.18})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const y = r() * chh; x.moveTo(0, y); x.bezierCurveTo(cw * 0.3, y + r.s(8), cw * 0.7, y + r.s(8), cw, y + r.s(5)); x.stroke(); }
      const n = lines.length; let fs = Math.min(chh * 0.78 / n, 160); x.font = font.replace(/\d+px/, fs + "px"); while (Math.max(...lines.map((l) => x.measureText(l).width)) > cw * 0.88 && fs > 20) { fs -= 4; x.font = font.replace(/\d+px/, fs + "px"); }
      x.textAlign = "center"; x.textBaseline = "middle"; lines.forEach((l, i) => { const yy = chh / 2 + (i - (n - 1) / 2) * fs * 1.05;
        x.fillStyle = "rgba(0,0,0,0.25)"; x.fillText(l, cw / 2 + 4, yy + 5); x.fillStyle = paint; x.fillText(l, cw / 2, yy); });
      x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; x.fillRect(r() * cw, r() * chh, 2 + r() * 6, 1 + r() * 3); } x.globalCompositeOperation = "source-over";
      x.strokeStyle = "rgba(40,20,8,0.7)"; x.lineWidth = 10; x.strokeRect(5, 5, cw - 10, chh - 10); });
    const faceM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), sideM = new THREE.MeshStandardMaterial({ color: new THREE.Color(wood).multiplyScalar(0.7), roughness: 0.85 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(W0, h, 0.07), [sideM, sideM, sideM, sideM, faceM, faceM]); board.position.y = postH + h / 2; board.castShadow = board.receiveShadow = true; inner.add(board);
    const postM = P.M("#6a4428", 0.85);
    const px = posts === 1 ? [0] : [-W0 / 2 + 0.12, W0 / 2 - 0.12];
    if (!hang) for (const x of px) mesh(inner, P.rbox(0.09, postH + h + 0.08, 0.09, 0.02), postM, x, (postH + h + 0.08) / 2, -0.07);
    else { for (const x of [-W0 / 2 + 0.15, W0 / 2 - 0.15]) mesh(inner, new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4), P.M("#3a3a3a", 0.5), x, postH + h + 0.2, 0); }
    for (const x of [-W0 / 2 + 0.08, W0 / 2 - 0.08]) mesh(inner, new THREE.SphereGeometry(0.018, 6, 4), nailM, x, postH + h / 2, 0.04);
    g.userData.set = (f, f0 = -1e9) => { const t = f - f0; g.visible = t >= 0; const k = spr(t, 0.5, 0.18); inner.scale.set(pop(lerp(0.6, 1, k)), pop(k), pop(lerp(0.6, 1, k))); inner.rotation.z = 0.05 * Math.exp(-t * 0.12) * Math.sin(t * 0.6); };
    g.userData.board = board; P.shadowAll(inner); return g;
  };

  FX.update = (f) => {
    FX.plank.userData.set(f); FX.counters.userData.set(f); FX.filmPlate.userData.set(f); FX.soap.userData.set(f);
    FX.galvanic.userData.set(f); FX.bolt.userData.set(f); FX.bolts2.userData.set(f); FX.pants.userData.set(f);
  };
  return FX;
}
