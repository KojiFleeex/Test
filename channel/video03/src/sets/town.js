// SET T — the town: Zed's street, neighbours, park/outdoor gym, rooftops + skyline (OWNER: SETS). Up = +y, metres.
// Origin WORLD (600, 0, 0). Register as S.sets.T. Zed's own house is sets/house.js (origin world (600,0,-15) = the
// empty lot at local (0,-15)); call town.link(house) + house.link(town) once and each set shows the other.
// Contract: build(ctx) -> { group, origin, anchors, mood, fx, update(t), set(p), ... }
//
// LAYOUT (town-local; +x along the street, +z = south):
//   ROAD z -3.5..3.5 (y -.12, dashed centre line), parking lanes |z| 2.3..3.5, curbs, SIDEWALKS |z| 3.7..5.7 (y .02),
//   yards from |z| 5.7 (y 0), picket fences at |z| 6.0. Cross street at x 52.5..59.5 (crosswalk, stop sign).
//   NORTH side (z<0, fronts at z -11, facing the street): N1 x-36 coral 2F + garage | N2 x-18 mint gable cottage |
//     ZED x0 (house.js; path x -4.3..-3.3, driveway x 7.2..10.2 with Mom's car, backyard with tree, shed, clothesline)
//     | PLUM x18 lavender cottage (flower beds, gnome, bird bath, rose arch, dog house "BISCUIT") | N3 x36 blue modern
//     2F with FLAT ROOF DECK (parapet, deck chairs, string lights, big chimney stack) = finale rooftop.
//   SOUTH side (z>0, fronts at z 11): S1 x-34 peach 2F | S2 x-16 lime + garage | PARK x -6..26, z 6..34 (hedge,
//     gate x 6..10, MAPLE PARK sign, picnic table (8,14), outdoor gym corner x 15..24 z 8..15 (pull-up bar, dip bars,
//     bench press + barbell, tyre), pond (13,25) with stones/reeds/lily pads, benches, trees) | S3 x38 pink 2F gable.
//   Back rows of simple houses (z -42 / 46), downtown cluster NE (x 70..150, z -45..-135, water towers), far painted
//   city ring, hills, clouds, sky dome per time.  Lamp posts on both curbs (11), power line on the north sidewalk
//   (poles every 18 m, 3 wires), parked cars (5) + school bus at the park, wheelie bins, mailboxes, trees, hedges.
//
// set(p)  FULL state per frame (missing keys -> defaults). Call BEFORE S.use('T', t).
//   time   'morning' | 'day' | 'golden' | 'night'  (sky, sun/moon, lights.js mood, window glow, street lamps)
//   g10    0..1  master 10G damage: cracked pavement, bent lamp posts, sagging roofs, flattened bins, crushed cars,
//                sagging power lines, drooping trees, bent mailboxes, leaning fences.  0 = normal state.
//   front  radius (m) of a damage front around frontAt (default null = everywhere). Elements with distance < front-6
//          get full damage, a 6 m soft edge: animate front 0 -> 120 for the S02 shockwave (reverse it for S17).
//   frontAt [x,z] local (default [0,-15] = Zed's house).  lean 0..1 extra transient tree lean away from frontAt (gust).
//   Per-element overrides (else = g10): crack, lampBend, roofSag, binFlat, carCrush (number | [5 per car]), busCrush,
//          wireSag, treeDroop, mailBend, fenceLean.
//   tableBreak 0..1 picnic table explodes (planks fly out + spin; animate 0->1 over ~1 s).
//   house  true (default when linked): show the linked house.js exterior on Zed's lot.
//   shadowR  override the key shadow frustum half size (default 18; use 45-70 for wide aerials).
// setTime(name)  only changes time (house.js uses it so both sets agree).
// link(house)   see above.   hop(k)  k 0..1 -> world point on the rooftop route (Zed's ridge -> Plum chimney -> N3 chimney ->
//               N3 roof deck) as successive parabolic arcs (apex +3.5 m) = S19 flight path. hopPoints = the landing points.
// anchors (WORLD): street (road centre in front of Zed), zedGate, zedPath, zedDriveway, momCar, sidewalkN/S (in front of
//   Zed), crawlLane (north sidewalk x -10, for crawlers walking +x), plumGate, plumPorch, biscuitHouse, plumYard, brock
//   (road, x 6), parkGate, picnicTable (top centre), tableSeatN/S (bench sit points), gymBar, benchPress, pond, pondEdge,
//   busFront, roofDeck (N3 deck centre), roofDeckEdge (parapet facing the street), deckChimney (top), plumChimney,
//   chimneys [array of all chimney tops (Zed's: house.anchors.chimneyTop)], cars[] (world centres).  lamps[] = world lamp-head positions.
// cams  WORLD suggested spots { pos, look, fov }: aerialWide, aerialHigh, topDown, streetEstablish, streetLow (tracking
//   start, move +x), streetCrane, porchWide (Zed's porch from the sidewalk), plumYard, parkWide, parkTable (low),
//   gymOrbit (centre), roofDeck, roofDeckLow, roofPOV (from Zed's ridge over the roofs), skylineWide.  camState(name).
//   fxWide: lookfx override for wide/aerial shots (return { fx: T.fxWide }); the default exterior haze washes out 40 m+.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, hash, V, clamp, lerp } = core; const PI = Math.PI;
const origin = ctx.townOrigin ? ctx.townOrigin.clone() : V(600, 0, 0);
const group = new THREE.Group(); group.position.copy(origin); scene.add(group); const G = group;
const H = n => hash(n * 1.73 + 11.1);
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const noOL = o => { o.userData.noOutline = true; o.userData.outline = false; return o; };
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const TX = core.canvasTex;
const W = (x, y, z) => V(x, y, z).add(origin);
const add = (o, par = G, sh = true) => { o.castShadow = o.receiveShadow = sh; par.add(o); return o; };
const MC = new Map(); const SM = (c, o = {}) => { const k = c + JSON.stringify(Object.entries(o).filter(([, v]) => typeof v !== 'object')); if (!o.map && !o.emissiveMap && MC.has(k)) return MC.get(k);
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: .82, ...o }); if (!o.map && !o.emissiveMap) MC.set(k, m); return m; };
function worldUV(g) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), -p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i) * -Math.sign(n.getX(i)), p.getY(i)); else uv.setXY(i, p.getX(i) * Math.sign(n.getZ(i)), p.getY(i)); }
  return g; }
const bgeo = (x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return worldUV(g); };
const WB = (x0, y0, z0, x1, y1, z1, m, par = G) => add(new THREE.Mesh(bgeo(x0, y0, z0, x1, y1, z1), m), par);
const rbox = (w, h, d, m, x, y, z, r = .03, par = G) => core.box(w, h, d, m, x, y, z, r, par);
const cyl = (rt, rb, h, m, x, y, z, seg = 12, par = G) => core.cyl(rt, rb, h, m, x, y, z, seg, par);
const plane = (x0, x1, z0, z1, y, m, par = G) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); worldUV(g); const o = add(new THREE.Mesh(g, m), par); o.castShadow = false; return o; };
// merge every static mesh below g into one mesh per material (keeps ink lines between materials, far fewer draw calls)
function mergeStatic(g) {
  g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), by = new Map(), kill = [];
  g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.keep || Array.isArray(o.material) || o.material.transparent) return; let k = o; while (k && k !== g) { if (k.userData.keep) return; k = k.parent; }
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(a)) geo.deleteAttribute(a);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)); geo.clearGroups();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(geo); kill.push(o); });
  for (const o of kill) o.parent.remove(o);
  for (const [m, list] of by) add(new THREE.Mesh(mergeGeometries(list), m), g);
}

// ======================= TEXTURES =======================
const sidingTex = TX(256, 512, (g, w, h) => { const n = 10, bh = h / n;
  for (let i = 0; i < n; i++) { const y = i * bh, gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.85, '#e6e2dc'); gr.addColorStop(1, '#b8b0a8'); g.fillStyle = gr; g.fillRect(0, y, w, bh);
    g.fillStyle = 'rgba(70,50,40,.55)'; g.fillRect(0, y + bh - 3, w, 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, y, w, 2); } }, [1 / 2, 1 / 2]);
const stuccoTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = H(i) > .5 ? 'rgba(255,255,255,.5)' : 'rgba(90,90,110,.12)'; g.fillRect(H(i + 1) * w, H(i + 2) * h, 2, 2); }
  g.fillStyle = 'rgba(60,60,80,.25)'; g.fillRect(0, h - 3, w, 3); }, [1 / 2.8, 1 / 2.8]);
const shingleTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) { const off = (r % 2) * 32; for (let c = -1; c < 9; c++) { const x = c * 64 + off, v = .8 + H(r * 13 + c) * .22, col = Math.round(255 * v);
    g.fillStyle = `rgb(${col},${col},${col})`; g.beginPath(); g.roundRect(x + 2, r * rh + 2, 60, rh - 2, [0, 0, 10, 10]); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 2, r * rh + rh - 6, 60, 6); } } }, [1 / 2, 1 / 2]);
const brickTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#d8cfc4'; g.fillRect(0, 0, w, h); const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2) * 32, v = H(r * 7 + c * 3); g.fillStyle = `rgb(${170 + v * 40 | 0},${70 + v * 25 | 0},${55 + v * 15 | 0})`; g.fillRect(x + 3, r * rh + 3, 58, rh - 5); } }, [1, 1]);
const asphaltTex = TX(512, 448, (g, w, h) => { g.fillStyle = '#56525e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = H(i) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(H(i + 1) * w, H(i + 2) * h, 2 + H(i + 3) * 3, 2); }
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(30,26,34,.25)'; g.beginPath(); g.ellipse(H(i + 40) * w, H(i + 41) * h, 30 + H(i) * 40, 12, H(i + 2), 0, PI * 2); g.fill(); }
  g.fillStyle = '#ffcf3a'; g.fillRect(0, h / 2 - 5, w * .55, 4); g.fillRect(0, h / 2 + 2, w * .55, 4);       // dashed double centre line (8 m tile)
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, h * (1.2 / 7) - 3, w, 5); g.fillRect(0, h * (5.8 / 7) - 2, w, 5); }, [1 / 8, 1 / 7]);
asphaltTex.offset.set(0, .5);
const plainAsph = TX(256, 256, (g, w, h) => { g.fillStyle = '#56525e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { g.fillStyle = H(i) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(H(i + 1) * w, H(i + 2) * h, 2, 2); } }, [1 / 4, 1 / 4]);
const paveTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#9a9298'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = H(i * 3 + j); g.fillStyle = `rgb(${206 + v * 20 | 0},${198 + v * 18 | 0},${190 + v * 16 | 0})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(i * 128 + 6, j * 128 + 6, 116, 4); } for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(80,70,80,.1)'; g.fillRect(H(i + 9) * w, H(i + 8) * h, 2, 2); } }, [1 / 2, 1 / 2]);
const grassTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#6ab04a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { const v = H(i); g.strokeStyle = v > .6 ? 'rgba(170,230,110,.35)' : v > .3 ? 'rgba(40,110,40,.3)' : 'rgba(120,190,80,.25)'; g.lineWidth = 2;
  const x = H(i + 1) * w, y = H(i + 2) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (H(i + 3) - .5) * 6, y - 6 - H(i + 4) * 6); g.stroke(); } }, [1 / 4, 1 / 4]);
const lawnTex = TX(1024, 896, (g, w, h) => { const sx = w / 32, sz = h / 28;   // park: 32 x 28 m (x -6..26, z 6..34), mowed stripes + paths
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#74ba50' : '#62a646'; g.fillRect(i * w / 16, 0, w / 16, h); }
  g.strokeStyle = '#e6d6b4'; g.lineCap = 'round'; g.lineWidth = 2.2 * sx; g.beginPath(); g.moveTo(14 * sx, 0); g.bezierCurveTo(14 * sx, 6 * sz, 6 * sx, 7 * sz, 10 * sx, 13 * sz); g.bezierCurveTo(14 * sx, 19 * sz, 4 * sx, 21 * sz, 6 * sx, 28 * sz); g.stroke();
  g.beginPath(); g.moveTo(12 * sx, 10 * sz); g.bezierCurveTo(18 * sx, 9 * sz, 22 * sx, 6 * sz, 26 * sx, 5 * sz); g.stroke();
  g.strokeStyle = 'rgba(150,120,90,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(14 * sx, 0); g.bezierCurveTo(14 * sx, 6 * sz, 6 * sx, 7 * sz, 10 * sx, 13 * sz); g.stroke();
  for (let i = 0; i < 160; i++) { g.fillStyle = ['#ffffff', '#ffe04a', '#ff8ac0'][i % 3]; g.beginPath(); g.arc(H(i) * w, H(i + 7) * h, 3, 0, PI * 2); g.fill(); } }, [1, 1]);
const winTex = TX(128, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9fd2ff'); gr.addColorStop(.5, '#3a5a9a'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.save(); g.transform(1, 0, -.6, 1, 0, 0); g.fillRect(60, 0, 18, h); g.fillRect(90, 0, 6, h); g.restore();
  g.fillStyle = '#ff9a8a'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); g.fillStyle = 'rgba(120,30,40,.3)'; for (let i = 0; i < 3; i++) { g.fillRect(6 + i * 7, 0, 2, h); g.fillRect(w - 22 + i * 7, 0, 2, h); } });
const winLitTex = TX(128, 160, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * .6, 10, w / 2, h * .6, 90); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#ff9a40'); g.fillStyle = gr; g.fillRect(26, 0, w - 52, h);
  g.fillStyle = '#c86a50'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); });
const garageTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(80,70,70,.35)'; g.fillRect(0, i * h / 6, w, 4); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, i * h / 6 + 4, w, 3); }
  g.fillStyle = '#3a4a6a'; for (let i = 0; i < 4; i++) g.fillRect(20 + i * 58, 30, 40, 24); });
const officeTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#f0ece6'; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) { const y = r * h / 6; const gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, '#6a8ac0'); gr.addColorStop(1, '#3a4a80'); g.fillStyle = gr; g.fillRect(0, y + 12, w, 22);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let c = 0; c < 4; c++) g.fillRect(c * 64, y + 12, 5, 22); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y + 13, w, 3); g.fillStyle = 'rgba(60,50,60,.25)'; g.fillRect(0, y + 38, w, 2); } }, [1 / 14, 1 / 18]);
const officeLit = TX(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) if (H(r * 4 + c + 77) > .4) { g.fillStyle = H(r + c * 9) > .8 ? '#bfe8ff' : '#ffcf7e'; g.fillRect(c * 64 + 5, r * h / 6 + 12, 59, 22); } }, [1 / 14, 1 / 18]);
const crackTex = TX(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineCap = 'round';
  const br = (x, y, a, L, wd, d, s) => { const n = 7; let px = x, py = y; for (let i = 1; i <= n; i++) { const k = i / n, nx = x + Math.cos(a) * L * k + (H(s + i) - .5) * 20, ny = y + Math.sin(a) * L * k + (H(s + i + 7) - .5) * 20;
      const dist = Math.hypot(nx - w / 2, ny - h / 2) / (w / 2); g.strokeStyle = `rgba(16,10,14,${Math.max(.02, 1 - dist)})`; g.lineWidth = wd * (1 - k * .5); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; }
    if (d < 3) { br(px, py, a + .5 + H(s) * .3, L * .6, wd * .6, d + 1, s + 13); br(px, py, a - .5 - H(s + 1) * .3, L * .55, wd * .55, d + 1, s + 29); } };
  for (let i = 0; i < 8; i++) br(w / 2, h / 2, i / 8 * PI * 2 + H(i) * .5, 95 + H(i + 2) * 45, 9, 0, i * 50);
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 46); gr.addColorStop(0, 'rgba(16,10,14,1)'); gr.addColorStop(1, 'rgba(16,10,14,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, 46, 0, PI * 2); g.fill(); });

// ======================= MATERIALS =======================
const roadM = SM('#ffffff', { map: asphaltTex, roughness: .95 }), plainRoadM = SM('#ffffff', { map: plainAsph, roughness: .95 }), paveM = SM('#ffffff', { map: paveTex, roughness: .9 });
const grassM = SM('#ffffff', { map: grassTex, roughness: 1 }), curbM = SM('#cfc8c0'), trimM = SM('#fff6e8', { roughness: .6 }), stoneM = SM('#8a8090');
const brickM = SM('#ffffff', { map: brickTex }), darkM = SM('#2a2030'), metalM = SM('#c8ccd6', { metalness: .6, roughness: .35 }), woodM = SM('#8a5a3a'), whiteM = SM('#f6f2ea');
const winMats = [0, 1].map(i => new THREE.MeshStandardMaterial({ color: '#ffffff', map: winTex, roughness: .2, emissive: '#ffffff', emissiveMap: winLitTex, emissiveIntensity: 0 }));
const sidingMats = {}; const sidingOf = (c, stucco) => sidingMats[c + stucco] || (sidingMats[c + stucco] = new THREE.MeshStandardMaterial({ color: c, map: stucco ? stuccoTex : sidingTex, roughness: .9 }));
const roofMats = {}; const roofOf = c => roofMats[c] || (roofMats[c] = new THREE.MeshStandardMaterial({ color: c, map: shingleTex, roughness: .95 }));

// ======================= SKY =======================
const SKIES = {
  morning: [[0, '#4a78d8'], [.3, '#8ab0f0'], [.44, '#ffc8a8'], [.5, '#ffe0b8'], [.53, '#c8b8c8'], [1, '#7a8aa8']],
  day: [[0, '#1d63d0'], [.2, '#2f7fe6'], [.38, '#5aa6f6'], [.46, '#93ccff'], [.5, '#e4f4ff'], [.53, '#b9d3e6'], [1, '#8aa2b8']],
  golden: [[0, '#3a3a8a'], [.25, '#7a4a9a'], [.38, '#e0607a'], [.45, '#ff9a5a'], [.5, '#ffd27a'], [.53, '#c08a8a'], [1, '#4a3a5a']],
  night: [[0, '#05081e'], [.25, '#0e1440'], [.4, '#1e2460'], [.47, '#3a3a7a'], [.5, '#6a4a8a'], [.53, '#2a2450'], [1, '#100c24']],
};
const skyTexs = {}; for (const k in SKIES) skyTexs[k] = TX(16, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); SKIES[k].forEach(([a, c]) => gr.addColorStop(a, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sky = noOL(new THREE.Mesh(new THREE.SphereGeometry(190, 40, 20), flat({ map: skyTexs.day, side: THREE.BackSide, depthWrite: false }))); sky.renderOrder = -20; G.add(sky);
const sunSpr = [16, 60].map((s, i) => { const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#fff0c0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, opacity: i ? .45 : 1 })));
  sp.scale.set(s, s, 1); sp.renderOrder = -18; G.add(sp); return sp; });
const moon = noOL(new THREE.Mesh(new THREE.CircleGeometry(5, 32), flat({ color: '#fff4d8' }))); moon.renderOrder = -18; G.add(moon);
const starGeo = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 400; i++) { const az = H(i) * PI * 2, el = .15 + Math.pow(H(i + 1), .7) * 1.3, r = 180; a.push(Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const stars = noOL(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#f4ecff', size: 2, sizeAttenuation: false, transparent: true, opacity: .9, depthWrite: false, fog: false, toneMapped: false }))); stars.renderOrder = -19; G.add(stars);
function cloudTex(seed) { return TX(512, 256, (g, w, h) => { const blobs = [], n = 7 + Math.floor(H(seed) * 5);
  for (let i = 0; i < n; i++) { const k = i / (n - 1), r = h * (.14 + .22 * Math.sin(PI * k) * (.6 + H(seed + i * 2) * .6)); blobs.push([w * (.12 + .76 * k + (H(seed + i) - .5) * .08), h * .7 - r * .6, r]); }
  const shape = (dy = 0) => { g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y + dy); g.arc(x, y + dy, r, 0, PI * 2); } g.rect(w * .1, h * .66 + dy, w * .8, h * .1); };
  g.fillStyle = '#a4b0d8'; shape(); g.fill(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff'; shape(-h * .07); g.fill(); g.globalCompositeOperation = 'source-over'; }); }
const cT = [cloudTex(5), cloudTex(23), cloudTex(57)], clouds = [];
for (let i = 0; i < 14; i++) { const az = i / 14 * PI * 2 + H(i + 3) * .4, el = .08 + H(i + 9) * .22, r = 165, wd = 40 + H(i + 1) * 50;
  const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * .5), flat({ map: cT[i % 3], transparent: true, depthWrite: false }))); m.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r); m.lookAt(0, m.position.y * .5, 0); m.renderOrder = -16; G.add(m); clouds.push(m); }
const farWin = TX(64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,100,160,.25)'; for (let y = 8; y < h; y += 16) for (let x = 6; x < w; x += 14) g.fillRect(x, y, 7, 8); }, [3, 6]);
const farMats = ['#9dbbe0', '#a9c4e6', '#8fb0d9', '#b3cbe8'].map(c => flat({ map: farWin, color: c }));
const far = []; for (let i = 0; i < 50; i++) { const a = (i + H(i + 400) * .7) / 50 * PI * 2, r = 140 + H(i + 401) * 30, wd = 10 + H(i + 402) * 16, ht = 8 + Math.pow(H(i + 403), 1.6) * 34;
  const m = noOL(new THREE.Mesh(new THREE.BoxGeometry(wd, ht, wd), farMats[i % 4])); m.position.set(Math.sin(a) * r, ht / 2 - 3, -Math.cos(a) * r); m.rotation.y = a; m.renderOrder = -14; G.add(m); far.push(m); }
const hillTex = TX(1024, 128, (g, w, h) => { g.fillStyle = '#86b98e'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.35 + .25 * Math.sin(x / w * 18) * Math.sin(x / w * 5 + 1) + .1 * Math.sin(x / w * 41))); g.lineTo(w, h); g.fill(); });
const hills = noOL(new THREE.Mesh(new THREE.CylinderGeometry(178, 178, 26, 64, 1, true), flat({ map: hillTex, transparent: true, side: THREE.BackSide, depthWrite: false }))); hills.position.y = 6; hills.renderOrder = -15; G.add(hills);
const SKYDEP = [...clouds, ...far, hills];

// ======================= GROUND: road, curbs, sidewalks, yards =======================
const XR = 170, CX0 = 52.5, CX1 = 59.5;
{ const g = plane(-XR, XR, -3.5, 3.5, -.12, roadM); }
{ const g = plane(CX0, CX1, -XR, XR, -.118, plainRoadM); }
const groundDisc = add(new THREE.Mesh(new THREE.CircleGeometry(180, 48), SM('#5a9a44')), G, false); groundDisc.rotation.x = -PI / 2; groundDisc.position.y = -.25; groundDisc.receiveShadow = true;
for (const s of [-1, 1]) {
  for (const [x0, x1] of [[-XR, CX0 - .2], [CX1 + .2, XR]]) { WB(x0, -.12, s > 0 ? 3.5 : -3.7, x1, .03, s > 0 ? 3.7 : -3.5, curbM).castShadow = false; plane(x0, x1, s > 0 ? 3.7 : -5.7, s > 0 ? 5.7 : -3.7, .02, paveM); plane(x0, x1, s > 0 ? 5.7 : -XR, s > 0 ? XR : -5.7, 0, grassM); }
}
for (const x of [CX0 - .2, CX1 + .2]) for (const s of [-1, 1]) WB(x - .1, -.12, s > 0 ? 3.5 : -XR, x + .1, .03, s > 0 ? XR : -3.5, curbM).castShadow = false;
for (let i = 0; i < 8; i++) WB(CX0 - 2.2, -.115, -3.2 + i * .85, CX0 - .6, -.11, -2.85 + i * .85, whiteM).castShadow = false;
{ const sg = new THREE.Group(); sg.position.set(CX0 - 1, 0, 4.6); G.add(sg); cyl(.04, .04, 2.4, metalM, 0, 1.2, 0, 8, sg); const oct = cyl(.4, .4, .04, SM('#e0202a'), 0, 2.3, .03, 8, sg); oct.rotation.x = PI / 2; oct.rotation.y = PI / 8;
  const stT = TX(128, 64, (g, w, h) => { g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('STOP', w / 2, 48); }); const tp = new THREE.Mesh(new THREE.PlaneGeometry(.6, .3), new THREE.MeshBasicMaterial({ map: stT, transparent: true, alphaTest: .5 })); tp.position.set(0, 2.3, .06); sg.add(tp); }
// manholes / drains
for (const [x, z] of [[-12, 0], [24, -.5], [-40, .4]]) { const m = cyl(.4, .4, .02, SM('#3a3640', { metalness: .4 }), x, -.115, z, 18); m.castShadow = false; }

// ======================= HOMES =======================
const lots = [];                // { x, side, cfg, roof, roofBase, sagK, chimney (local top), center }
const chimneys = [];
function home(cfg) {
  const { x, side, w, d, floors, color, roofC, ridge = 'x', porch, garage, stucco, flatRoof, doorC = '#d84a5a', shut = null, seed = x * 7 + side } = cfg;
  const zc = side > 0 ? -11 - d / 2 : 11 + d / 2;
  const hg = new THREE.Group(); hg.position.set(x, 0, zc); hg.rotation.y = side > 0 ? 0 : PI; G.add(hg);
  const FD = .4, FH = 2.8, WT = FD + floors * FH, sid = sidingOf(color, stucco);
  WB(-w / 2 - .05, 0, -d / 2 - .05, w / 2 + .05, FD, d / 2 + .05, stoneM, hg); WB(-w / 2, FD, -d / 2, w / 2, WT, d / 2, sid, hg);
  for (const [cx, cz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) WB(cx * w / 2 - .08, FD, cz * d / 2 - .08, cx * w / 2 + .08, WT, cz * d / 2 + .08, trimM, hg);
  if (floors > 1) WB(-w / 2 - .06, FD + FH - .1, -d / 2 - .06, w / 2 + .06, FD + FH + .06, d / 2 + .06, trimM, hg);
  const winAt = (fx, fy, face, ww = 1.1, hh = 1.35) => {   // face: 'f' front (+z), 'b', 'l' (-x), 'r'
    const g = new THREE.Group(); hg.add(g); const lit = H(seed + fx * 3 + fy * 5 + face.charCodeAt(0)) > .45 ? 0 : 1;
    if (face === 'f') g.position.set(fx, fy, d / 2); else if (face === 'b') { g.position.set(fx, fy, -d / 2); g.rotation.y = PI; } else if (face === 'l') { g.position.set(-w / 2, fy, fx); g.rotation.y = -PI / 2; } else { g.position.set(w / 2, fy, fx); g.rotation.y = PI / 2; }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), winMats[lit]); gl.position.z = .02; add(gl, g, false);
    for (const [a, b, c, e] of [[-ww / 2 - .07, -ww / 2, -hh / 2, hh / 2], [ww / 2, ww / 2 + .07, -hh / 2, hh / 2], [-ww / 2 - .07, ww / 2 + .07, hh / 2, hh / 2 + .08], [-ww / 2 - .14, ww / 2 + .14, -hh / 2 - .08, -hh / 2]]) WB(a, c, 0, b, e, .08, trimM, g);
    WB(-.025, -hh / 2, .01, .025, hh / 2, .05, trimM, g); WB(-ww / 2, .1, .01, ww / 2, .15, .05, trimM, g);
    if (shut) for (const s of [-1, 1]) WB(s * (ww / 2 + .1) - (s < 0 ? .42 : 0), -hh / 2, .01, s * (ww / 2 + .1) + (s > 0 ? .42 : 0), hh / 2, .06, SM(shut), g); };
  const cols = Math.max(2, Math.floor(w / 2.6)), doorX = cfg.doorX ?? (porch ? -w / 2 + 2.2 : 0);
  for (let f = 0; f < floors; f++) { const y = FD + f * FH + 1.55; for (let c = 0; c < cols; c++) { const fx = -w / 2 + (c + .5) * w / cols; if (f === 0 && Math.abs(fx - doorX) < 1.3) continue; winAt(fx, y, 'f'); winAt(fx, y, 'b'); }
    winAt(0, y, 'l', 1.0); winAt(0, y, 'r', 1.0); }
  // door + steps
  const dg = new THREE.Group(); dg.position.set(doorX, FD, d / 2); hg.add(dg); rbox(1.0, 2.15, .08, SM(doorC), 0, 1.08, .02, .02, dg); rbox(.6, .7, .03, SM(doorC), 0, .5, .07, .01, dg);
  cyl(.04, .04, .05, SM('#e0b040', { metalness: .7, roughness: .3 }), .36, 1.0, .09, 8, dg).rotation.x = PI / 2; WB(-.62, 0, 0, -.5, 2.3, .1, trimM, dg); WB(.5, 0, 0, .62, 2.3, .1, trimM, dg); WB(-.62, 2.2, 0, .62, 2.32, .1, trimM, dg);
  WB(doorX - .7, 0, d / 2, doorX + .7, FD - .2, d / 2 + .8, stoneM, hg); WB(doorX - .7, 0, d / 2, doorX + .7, FD - .02, d / 2 + .45, stoneM, hg);
  if (porch) { WB(-w / 2 + .3, 0, d / 2, -w / 2 + 4.2, FD, d / 2 + 1.8, SM('#c8b49a'), hg); for (const px of [-w / 2 + .45, -w / 2 + 4.05]) WB(px - .08, FD, d / 2 + 1.55, px + .08, FD + 2.5, d / 2 + 1.7, trimM, hg);
    const g = new THREE.BoxGeometry(4.3, .12, 2.0); g.rotateX(.18); g.translate(-w / 2 + 2.25, FD + 2.62, d / 2 + .95); worldUV(g); add(new THREE.Mesh(g, roofOf(roofC)), hg);
    WB(-w / 2 + .3, FD, d / 2 + 1.6, -w / 2 + 4.2, FD + .08, d / 2 + 1.66, trimM, hg); }
  if (garage) { const gs = garage, gx = gs * (w / 2 + 1.9); WB(gx - 1.9, 0, -d / 2 + 1, gx + 1.9, 2.9, d / 2, sid, hg); WB(gx - 2.05, 2.9, -d / 2 + .85, gx + 2.05, 3.1, d / 2 + .2, trimM, hg);
    const gd = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.3), SM('#ffffff', { map: garageTex })); gd.position.set(gx, 1.15, d / 2 + .01); add(gd, hg, false); }
  // roof
  let roof = null, base = null, chim = null, ridgeY = WT;
  if (flatRoof) { WB(-w / 2 - .15, WT, -d / 2 - .15, w / 2 + .15, WT + .2, d / 2 + .15, trimM, hg); }
  else {
    const L = ridge === 'x' ? w : d, Dp = ridge === 'x' ? d : w, OV = .5, ph = Dp * .38, a = Math.atan2(ph, Dp / 2), sl = (Dp / 2 + OV) / Math.cos(a);
    const rg = new THREE.Group(); rg.position.set(0, WT, 0); rg.rotation.y = ridge === 'x' ? 0 : PI / 2; hg.add(rg);
    const parts = []; for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(L + 2 * OV, .16, sl, 12, 1, 3); g.translate(0, -.08, sl / 2); worldUV(g); g.rotateX(a); if (s < 0) g.rotateY(PI); g.translate(0, ph, 0); parts.push(g); }
    { const g = new THREE.BoxGeometry(L + 2 * OV, .16, .3, 12, 1, 1); g.translate(0, ph + .02, 0); worldUV(g); parts.push(g); }
    const geo = mergeGeometries(parts.map(g => g.toNonIndexed())); roof = add(new THREE.Mesh(geo, roofOf(roofC)), rg); roof.userData.keep = true; base = geo.attributes.position.array.slice(); roof.userData.dims = { L: L + 2 * OV, ph };
    for (const s of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-Dp / 2, 0); tri.lineTo(Dp / 2, 0); tri.lineTo(0, ph); tri.closePath(); const g = new THREE.ExtrudeGeometry(tri, { depth: .12, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(s * L / 2 - .06, 0, 0);
      const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i), p.getY(i)); add(new THREE.Mesh(g, sid), rg); }
    const cu = L * (H(seed + 2) > .5 ? .25 : -.28), cv = -Dp * .22, top = ph + .9; WB(cu - .42, -.3, cv - .38, cu + .42, top, cv + .38, brickM, rg); WB(cu - .5, top, cv - .46, cu + .5, top + .12, cv + .46, SM('#8a8090'), rg);
    chim = new THREE.Object3D(); chim.position.set(cu, top + .12, cv); rg.add(chim); ridgeY = WT + ph;
    if (H(seed + 5) > .5) { const an = new THREE.Group(); an.position.set(-cu * .6, ph, 0); rg.add(an); cyl(.025, .025, 1.6, metalM, 0, .8, 0, 6, an); for (let i = 0; i < 3; i++) { const b = cyl(.015, .015, .9 - i * .2, metalM, 0, 1.0 + i * .25, 0, 4, an); b.rotation.x = PI / 2; } }
    else if (H(seed + 6) > .3) { const sp = WB(-1.6, 0, .4, 1.6, .06, 2.2, SM('#24306a', { metalness: .5, roughness: .25 }), rg); sp.geometry.rotateX(a); sp.geometry.translate(0, ph - .25, 0); sp.position.set(-cu * .5, 0, 0); }
  }
  // gutter + downspout
  if (!flatRoof) { const gt = cyl(.06, .06, w + 1, metalM, 0, WT - .05, d / 2 + .55, 8, hg); gt.rotation.z = PI / 2; cyl(.045, .045, WT, metalM, w / 2 + .3, WT / 2, d / 2 + .5, 6, hg); }
  mergeStatic(hg);
  const L = { x, side, cfg, hg, roof, base, zc, ridgeY, chim, center: V(x, 0, zc), front: side > 0 ? -11 : 11, doorX: x + (side > 0 ? doorX : -doorX) };
  lots.push(L); if (chim) { hg.updateMatrixWorld(true); const p = chim.getWorldPosition(V(0, 0, 0)).sub(origin); chimneys.push(p); L.chimLocal = p; }
  return L;
}
const N1 = home({ x: -36, side: 1, w: 10, d: 8, floors: 2, color: '#ff8a6b', roofC: '#4a3a5a', garage: 1, shut: '#2a5a7a' });
const N2 = home({ x: -18, side: 1, w: 8, d: 9, floors: 1, color: '#7fd6b4', roofC: '#3a5a7a', ridge: 'z', porch: true, doorC: '#ffcf3a' });
const PL = home({ x: 18, side: 1, w: 9, d: 8, floors: 1, color: '#b896e0', roofC: '#5a3a6a', ridge: 'z', porch: true, shut: '#ff7ab0', doorC: '#6a3aa0' });
const N3 = home({ x: 36, side: 1, w: 10, d: 9, floors: 2, color: '#7fb2ff', roofC: '#3a3a4a', flatRoof: true, stucco: true, doorC: '#ff6a3a', doorX: 2.5 });
const S1 = home({ x: -34, side: -1, w: 11, d: 8, floors: 2, color: '#ffb07a', roofC: '#8a3a3a', shut: '#3a6a4a' });
const S2 = home({ x: -16, side: -1, w: 10, d: 8, floors: 1, color: '#b6d96a', roofC: '#4a4a5a', garage: -1, doorC: '#3a7ad0' });
const S3 = home({ x: 38, side: -1, w: 9, d: 9, floors: 2, color: '#ff9ec4', roofC: '#5a3a4a', ridge: 'z', shut: '#ffffff', doorC: '#2ac0b0' });
const DAMAGEABLE = [N1, N2, PL, S1, S2, S3];

// N3 roof deck (finale): parapet, deck boards, chairs, plants, string lights, big chimney stack, antenna, water tank
const deck = new THREE.Group(); G.add(deck); const DY = N3.cfg.floors * 2.8 + .4 + .2, DX = 36, DZ = N3.zc;
{ const deckTex = TX(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b07a4a' : '#c08a56'; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 32, w, 3); } }, [1 / 2, 1 / 2]);
  plane(DX - 4.6, DX + 4.6, DZ - 4.1, DZ + 4.1, DY + .01, SM('#ffffff', { map: deckTex }), deck);
  for (const [x0, z0, x1, z1] of [[-5, 4.3, 5, 4.6], [-5, -4.6, 5, -4.3], [-5, -4.6, -4.7, 4.6], [4.7, -4.6, 5, 4.6]]) WB(DX + x0, DY, DZ + z0, DX + x1, DY + .95, DZ + z1, SM('#e8eef8'), deck);
  WB(DX - 2.5, DY, DZ - 3.6, DX - 1.1, DY + 2.6, DZ - 2.4, brickM, deck); WB(DX - 2.62, DY + 2.6, DZ - 3.72, DX - .98, DY + 2.75, DZ - 2.28, SM('#8a8090'), deck);
  for (const dx of [-.35, .35]) cyl(.14, .14, .35, SM('#6a6070'), DX - 1.8 + dx, DY + 2.92, DZ - 3.0, 10, deck);
  for (const [x, z, r] of [[1.6, 1.2, -.5], [3.0, 1.0, .3]]) { const c = new THREE.Group(); c.position.set(DX + x, DY, DZ + z); c.rotation.y = r; deck.add(c); rbox(.6, .08, .9, SM('#ff6a3a'), 0, .35, 0, .03, c); const bk = rbox(.6, .7, .08, SM('#ff6a3a'), 0, .6, -.45, .03, c); bk.rotation.x = -.4;
    for (const [a, b] of [[-.27, -.4], [.27, -.4], [-.27, .4], [.27, .4]]) cyl(.02, .02, .35, whiteM, a, .17, b, 5, c); }
  cyl(.3, .25, .5, SM('#e07040'), DX - 4, DY + .25, DZ + 3.6, 10, deck); { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), SM('#3a9a4a', { flatShading: true })); p.position.set(DX - 4, DY + .85, DZ + 3.6); add(p, deck); }
  cyl(.8, .8, 1.4, SM('#d8dce8', { metalness: .4, roughness: .4 }), DX + 3.5, DY + .7, DZ - 3.2, 16, deck);
  cyl(.03, .03, 3, metalM, DX + 4.2, DY + 1.5, DZ + 3.8, 6, deck); }
const bulbM = new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffd080', emissiveIntensity: 0 });
const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), bulbM, 40); deck.add(bulbs);
for (let i = 0; i < 40; i++) { const k = (i % 20) / 19, side = i < 20 ? -1 : 1; dm0(V(DX - 4.6 + 9.2 * k, DY + 2.2 - Math.sin(k * PI) * .5, DZ + side * 2.2), bulbs, i); }
function dm0(p, im, i) { const m = new THREE.Matrix4().makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m); }
for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([0, .25, .5, .75, 1].map(k => V(DX - 4.6 + 9.2 * k, DY + 2.25 - Math.sin(k * PI) * .5, DZ + s * 2.2))); add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, .01, 3), darkM), deck, false); }
for (const [x, z] of [[-4.6, -2.2], [4.6, -2.2], [-4.6, 2.2], [4.6, 2.2]]) cyl(.03, .03, 1.4, darkM, DX + x, DY + 1.6, DZ + z, 5, deck);

// Mrs. Plum's yard: flower beds, gnome, bird bath, rose arch, dog house "BISCUIT"
const plum = new THREE.Group(); G.add(plum);
{ const fx = 18; const bedM = SM('#6a3a2a');
  for (const [x0, x1] of [[fx - 7.5, fx - 1.5], [fx + 1.5, fx + 7.5]]) { WB(x0, 0, -7.6, x1, .18, -6.5, bedM, plum); for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.16 + H(i + x0) * .08, 0), SM(['#ff4a7a', '#ffd23a', '#c06aff', '#ff8a3a', '#ffffff'][i % 5], { flatShading: true }));
    f.position.set(x0 + .3 + (x1 - x0 - .6) * i / 13, .3 + H(i) * .1, -7.05 + (H(i + 3) - .5) * .5); add(f, plum); } }
  const gn = new THREE.Group(); gn.position.set(fx + 3.2, 0, -8.6); plum.add(gn); cyl(.14, .18, .35, SM('#3a6ad0'), 0, .18, 0, 10, gn); core.sphere(.12, SM('#ffd0b0'), 0, .45, 0, gn); { const h = new THREE.Mesh(new THREE.ConeGeometry(.13, .32, 10), SM('#e0202a')); h.position.y = .66; add(h, gn); }
  { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), SM('#ffffff')); b.position.y = .36; b.scale.set(1, .8, .6); b.position.z = .08; add(b, gn); }
  cyl(.09, .14, .8, stoneM, fx - 4, .4, -9.2, 10, plum); cyl(.45, .3, .12, stoneM, fx - 4, .86, -9.2, 16, plum); cyl(.38, .38, .02, SM('#6ac8ff', { roughness: .1 }), fx - 4, .92, -9.2, 16, plum);
  const arch = new THREE.Group(); arch.position.set(fx, 0, -6.05); plum.add(arch); for (const s of [-1, 1]) WB(s * .75 - .06, 0, -.06, s * .75 + .06, 2.1, .06, whiteM, arch);
  { const c = new THREE.Mesh(new THREE.TorusGeometry(.75, .06, 6, 16, PI), whiteM); c.position.y = 2.1; add(c, arch); for (let i = 0; i < 12; i++) { const a = i / 11 * PI, r = new THREE.Mesh(new THREE.IcosahedronGeometry(.11, 0), SM(i % 3 ? '#ff4a7a' : '#4aa04a', { flatShading: true })); r.position.set(Math.cos(a) * .75, 2.1 + Math.sin(a) * .75, .05); add(r, arch); } }
  const dh = new THREE.Group(); dh.position.set(fx + 6.2, 0, -9.6); dh.rotation.y = -.5; plum.add(dh); rbox(1.1, .8, 1.2, SM('#ff9a4a'), 0, .4, 0, .03, dh);
  for (const s of [-1, 1]) { const r = rbox(.75, .06, 1.35, SM('#a03a3a'), s * .3, .98, 0, .02, dh); r.rotation.z = -s * .6; }
  WB(-.25, .05, .6, .25, .6, .62, darkM, dh); const bT = TX(256, 64, (g, w, h) => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a3a2a'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('BISCUIT', w / 2, 46); });
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(.6, .15), SM('#ffffff', { map: bT })); bs.position.set(0, .7, .625); add(bs, dh, false); cyl(.12, .1, .06, SM('#c03a3a'), .4, .03, .9, 12, dh); }
mergeStatic(plum);

// ======================= ZED's LOT (house.js stands here) =======================
const zedLot = new THREE.Group(); G.add(zedLot);
plane(-4.3, -3.3, -8.6, -5.7, .012, paveM, zedLot); plane(7.2, 10.2, -16, -5.7, .012, paveM, zedLot);
{ const shed = new THREE.Group(); shed.position.set(-6, 0, -26); zedLot.add(shed); WB(-1.5, 0, -1.2, 1.5, 2.2, 1.2, SM('#c04a3a', { map: sidingTex }), shed); const g = new THREE.BoxGeometry(3.4, .1, 2.9); g.rotateX(.12); g.translate(0, 2.35, 0); add(new THREE.Mesh(g, roofOf('#3a3a4a')), shed); WB(-.5, 0, 1.2, .5, 1.9, 1.25, SM('#f6f2ea'), shed);
  for (const x of [2.5, 7.5]) { cyl(.05, .05, 2, metalM, x, 1, -22, 6, zedLot); WB(x - .5, 1.95, -22.03, x + .5, 2, -21.97, metalM, zedLot); }
  const line = new THREE.QuadraticBezierCurve3(V(2.5, 1.95, -22), V(5, 1.75, -22), V(7.5, 1.95, -22)); add(new THREE.Mesh(new THREE.TubeGeometry(line, 10, .01, 3), darkM), zedLot, false);
  for (let i = 0; i < 4; i++) { const k = .2 + i * .2, p = line.getPoint(k); WB(p.x - .25, p.y - .65, p.z - .01, p.x + .25, p.y - .02, p.z + .01, SM(['#3ad0c0', '#ffcf3a', '#ff6a8a', '#ffffff'][i]), zedLot); } }
mergeStatic(zedLot);

// ======================= FENCES (instanced pickets + rails, lean with damage) =======================
const fenceRuns = [];          // { a:[x,z], b:[x,z], color }
for (const L of [N1, N2, PL, N3, S1, S2, S3]) { const s = L.side, z = s > 0 ? -6.0 : 6.0, x0 = L.x - 8.4, x1 = L.x + 8.4, g = L.doorX, gw = .9;
  const col = L === PL ? '#e8d4ff' : '#fbf6ee'; const drive = L.cfg.garage ? L.x + L.cfg.garage * s * (L.cfg.w / 2 + 1.9) : null;
  let cuts = [[g - gw, g + gw]]; if (drive != null) cuts.push([drive - 1.8, drive + 1.8]); cuts.sort((a, b) => a[0] - b[0]); let a = x0;
  for (const [c0, c1] of cuts) { if (c0 > a) fenceRuns.push({ a: [a, z], b: [c0, z], col }); a = c1; } if (a < x1) fenceRuns.push({ a: [a, z], b: [x1, z], col }); }
for (const [a, b] of [[-8.4, -4.6], [-3.0, 6.9]]) fenceRuns.push({ a: [a, -6.0], b: [b, -6.0], col: '#fbf6ee' });          // Zed's (driveway open)
const PK = [], RL = [];
for (const r of fenceRuns) { const len = r.b[0] - r.a[0], n = Math.max(1, Math.round(len / .3)); for (let i = 0; i <= n; i++) PK.push({ x: r.a[0] + len * i / n, z: r.a[1], col: r.col, side: Math.sign(r.a[1]) });
  for (const y of [.35, .75]) RL.push({ x: (r.a[0] + r.b[0]) / 2, z: r.a[1] + .03 * Math.sign(-r.a[1]), y, len, col: r.col, side: Math.sign(r.a[1]) }); }
const pickGeo = new THREE.BoxGeometry(.09, .95, .03); pickGeo.translate(0, .475, 0); const railGeo = new THREE.BoxGeometry(1, .07, .03);
const pickets = new THREE.InstancedMesh(pickGeo, SM('#ffffff', { emissive: '#3a3440' }), PK.length), rails = new THREE.InstancedMesh(railGeo, SM('#ffffff'), RL.length);
pickets.castShadow = false; rails.castShadow = true; pickets.receiveShadow = rails.receiveShadow = true; G.add(pickets, rails);
const tc = new THREE.Color(); PK.forEach((p, i) => pickets.setColorAt(i, tc.set(p.col))); RL.forEach((p, i) => rails.setColorAt(i, tc.set(p.col)));
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3v = new THREE.Vector3(), TMP = new THREE.Vector3();
function placeFences(kf) { PK.forEach((p, i) => { const k = kf(p.x, p.z), lean = k * (.35 + H(i * .1 | 0) * .25); E.set(-p.side * lean * -1, 0, (H(i) - .5) * .08 * k); Q.setFromEuler(E); pickets.setMatrixAt(i, M4.compose(P3.set(p.x, 0, p.z), Q, S3v.set(1, 1 - .1 * k, 1))); });
  RL.forEach((r, i) => { const k = kf(r.x, r.z), lean = k * .45; E.set(r.side * lean, 0, 0); Q.setFromEuler(E); const off = TMP.set(0, r.y, 0).applyQuaternion(Q); rails.setMatrixAt(i, M4.compose(P3.set(r.x, off.y, r.z + off.z), Q, S3v.set(r.len, 1, 1))); });
  pickets.instanceMatrix.needsUpdate = rails.instanceMatrix.needsUpdate = true; }

// ======================= TREES + BUSHES (instanced) =======================
const TREES = [];
const addTree = (x, z, s = 1, kind = 0) => TREES.push({ x, z, s, kind });
for (const L of [N1, N2, N3, S1, S2, S3]) addTree(L.x + (H(L.x) > .5 ? 5.5 : -5.8) * L.side, L.side > 0 ? -8.6 : 8.6, .9 + H(L.x + 1) * .3);
addTree(-8.2, -8.8, 1.05); addTree(13, -9.5, .85, 2); addTree(-3, -27, 1.4); addTree(9, -28, 1.1, 1);                        // Zed front, Plum, Zed backyard
for (const [x, z, s, k] of [[-3, 9, 1.2, 0], [2, 31, 1.3, 1], [-3, 21, 1.0, 0], [24, 30, 1.2, 0], [21, 20, 1.0, 2], [4, 18, .95, 0], [25, 7.5, .9, 1]]) addTree(x, z, s, k);   // park
for (let i = 0; i < 14; i++) addTree(-62 + i * 10 + H(i) * 4, (i % 2 ? -1 : 1) * (31 + H(i + 4) * 6), .9 + H(i + 9) * .5, i % 3);     // backyards
for (let i = 0; i < 8; i++) addTree(64 + H(i) * 20, -14 + i * 4.5, .8 + H(i + 3) * .5, i % 3);
const FOL = ['#3a9a3a', '#4ab84a', '#2a8a4a', '#7ac84a', '#ff9a3a'];
const trunkG = new THREE.CylinderGeometry(.13, .2, 1, 7); trunkG.translate(0, .5, 0);
const blobG = new THREE.IcosahedronGeometry(1, 1);
const trunks = new THREE.InstancedMesh(trunkG, SM('#6a4030'), TREES.length), blobs = new THREE.InstancedMesh(blobG, SM('#ffffff', { flatShading: true }), TREES.length * 3);
trunks.castShadow = blobs.castShadow = true; trunks.receiveShadow = blobs.receiveShadow = true; G.add(trunks, blobs);
TREES.forEach((t, i) => { for (let j = 0; j < 3; j++) blobs.setColorAt(i * 3 + j, tc.set(FOL[(t.kind === 2 && j === 0) ? 4 : (i + j) % 4])); });
const BL = [[0, 3.1, 0, 1.45], [-.8, 2.5, .3, 1.0], [.75, 2.6, -.25, 1.05]];
function placeTrees(kf, leanK, fa) { TREES.forEach((t, i) => { const k = kf(t.x, t.z), dx = t.x - fa[0], dz = t.z - fa[1], dl = Math.hypot(dx, dz) || 1;
  const droop = k, ang = droop * .35 + leanK * .5 * sstep(0, 1, 1 - dl / 120), ux = dx / dl, uz = dz / dl;
  Q.setFromAxisAngle(TMP.set(uz, 0, -ux), ang); trunks.setMatrixAt(i, M4.compose(P3.set(t.x, 0, t.z), Q, S3v.set(t.s * (1 + droop * .2), t.s * 2.4 * (1 - droop * .25), t.s * (1 + droop * .2))));
  BL.forEach(([bx, by, bz, r], j) => { const o = TMP.set(bx * t.s, by * t.s * (1 - droop * .3), bz * t.s).applyQuaternion(Q); const sq = 1 - droop * .35;
    blobs.setMatrixAt(i * 3 + j, M4.compose(P3.set(t.x + o.x, o.y - droop * .25 * j * t.s, t.z + o.z), Q, S3v.set(r * t.s * (1 + droop * .25), r * t.s * sq, r * t.s * (1 + droop * .25)))); }); });
  trunks.instanceMatrix.needsUpdate = blobs.instanceMatrix.needsUpdate = true; }
const BU = []; for (const L of [N1, N2, PL, S1, S2, S3]) for (let i = 0; i < 4; i++) BU.push([L.x - 3.5 + i * 2.2 + H(i + L.x) * .5, L.side > 0 ? -11.6 + (i % 2) * .2 : 11.6, .55 + H(i + L.x * 3) * .25]);
for (let i = 0; i < 3; i++) BU.push([1.2 + i * 2.2, -10.6, .6]);
for (let x = -5.6; x < 26; x += 1.15) if (x < 6 || x > 10) BU.push([x, 6.5, .62]);                        // park hedge
const bushes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), SM('#3a8a3a', { flatShading: true }), BU.length); bushes.castShadow = bushes.receiveShadow = true; G.add(bushes);
BU.forEach(([x, z, r], i) => { bushes.setMatrixAt(i, M4.compose(P3.set(x, r * .6, z), Q.identity(), S3v.set(r * 1.1, r * .85, r))); bushes.setColorAt(i, tc.set(['#3a8a3a', '#4a9a3a', '#2a7a3a'][i % 3])); });

// ======================= STREET FURNITURE =======================
// lamp posts (group per lamp; pivot at 2.3 m bends with damage)
const LAMPS = []; const lampHeadM = new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffd890', emissiveIntensity: 0 }), poleM = SM('#3a4a6a', { metalness: .4, roughness: .45 });
const poolTex = TX(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,220,150,.9)'); gr.addColorStop(.5, 'rgba(255,190,110,.35)'); gr.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
for (const [x, s] of [[-46, -1], [-27, -1], [-9, -1], [9, -1], [27, -1], [46, -1], [-37, 1], [-18, 1], [0, 1], [18, 1], [37, 1]]) {
  const z = s * 4.0, lg = new THREE.Group(); lg.position.set(x, 0, z); G.add(lg); cyl(.14, .18, .35, poleM, 0, .17, 0, 10, lg); cyl(.06, .07, 2.3, poleM, 0, 1.15, 0, 8, lg);
  const piv = new THREE.Group(); piv.position.y = 2.3; lg.add(piv); cyl(.055, .06, 2.4, poleM, 0, 1.2, 0, 8, piv); const arm = new THREE.Group(); arm.position.y = 2.35; piv.add(arm);
  const ac = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0, .5, 0), V(0, .35, -s * 1.1)); add(new THREE.Mesh(new THREE.TubeGeometry(ac, 8, .045, 6), poleM), arm);
  const head = new THREE.Group(); head.position.set(0, .3, -s * 1.15); arm.add(head); rbox(.55, .12, .32, poleM, 0, 0, 0, .04, head); rbox(.42, .06, .24, lampHeadM, 0, -.07, 0, .02, head);
  const glow = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffcf80', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }))); glow.scale.set(2.4, 2.4, 1); glow.position.y = -.15; head.add(glow);
  const pool = noOL(new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false })));
  pool.rotation.x = -PI / 2; pool.position.set(x, .03, z - s * 1.2); G.add(pool); LAMPS.push({ x, z, s, piv, head, glow, pool }); }
// power line: poles + 3 wires (rebuilt when the sag changes)
const POLES = [-63, -45, -27, -9, 9, 27, 45, 63], PZ = -5.4, PY = 7.4;
const pmat = SM('#7a5a40'); for (const x of POLES) { cyl(.14, .18, PY + .3, pmat, x, (PY + .3) / 2, PZ, 8); WB(x - .07, PY - .1, PZ - .8, x + .07, PY + .06, PZ + .8, pmat); for (const dz of [-.6, 0, .6]) cyl(.05, .05, .16, SM('#5ac0a0'), x, PY + .13, PZ + dz, 6);
  if (x === 9) cyl(.3, .3, .8, SM('#8a8a90'), x + .1, PY - 1.4, PZ - .3, 10); }
const wires = []; const wireM = darkM;
for (let i = 0; i < POLES.length - 1; i++) for (const dz of [-.6, 0, .6]) { const w = add(new THREE.Mesh(new THREE.BufferGeometry(), wireM), G, false); w.castShadow = true; wires.push({ w, x0: POLES[i], x1: POLES[i + 1], z: PZ + dz }); }
const shoes = new THREE.Group(); G.add(shoes); for (const s of [-1, 1]) rbox(.12, .1, .28, SM('#ff3a5a'), s * .08, 0, 0, .04, shoes);
function placeWires(kf) { for (const wr of wires) { const xm = (wr.x0 + wr.x1) / 2, k = kf(xm, wr.z), sag = .35 + k * 3.2, pts = [];
  for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push(V(lerp(wr.x0, wr.x1, u), PY + .2 - sag * 4 * u * (1 - u) * (1 + .2 * Math.sin(u * PI)), wr.z)); }
  wr.w.geometry.dispose(); wr.w.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, .022, 4); wr.sag = sag; }
  const k = kf(9, PZ), sag = .35 + k * 3.2; shoes.position.set(-3.5, PY + .2 - sag * 4 * .36 * .64 - .45, PZ + .6); }
// parked cars + bus
const carCols = ['#e83a4a', '#3a8aff', '#ffcf3a', '#3ac0a0', '#ff8a3a'];
const glassCar = SM('#2a3a5a', { roughness: .15, metalness: .3 }), tyreM = SM('#1a1820', { roughness: .9 }), hubM = SM('#d8dce4', { metalness: .6, roughness: .3 });
const CARS = [];
function car(x, z, ry, col, bus = false) {
  const g = new THREE.Group(); g.position.set(x, -.12, z); g.rotation.y = ry; G.add(g); const L = bus ? 10 : 4.2, Wd = bus ? 2.5 : 1.85;
  const body = new THREE.Group(), cab = new THREE.Group(); g.add(body); body.add(cab);
  const bm = SM(col, { roughness: .35 }); rbox(L, bus ? 1.4 : .7, Wd, bm, 0, bus ? 1.2 : .62, 0, .14, body);
  if (bus) { rbox(L - .3, 1.15, Wd - .05, bm, -.1, 2.45, 0, .12, cab); rbox(L - 2.0, .6, Wd + .02, glassCar, -.6, 2.4, 0, .05, cab); WB(-L / 2 + .2, 1.0, -Wd / 2 - .02, L / 2 - .2, 1.15, Wd / 2 + .02, darkM, body);
    const sT = TX(256, 64, (gg, w, h) => { gg.fillStyle = '#ffcf3a'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#1a1020'; gg.font = 'bold 40px sans-serif'; gg.textAlign = 'center'; gg.fillText('SCHOOL BUS', w / 2, 46); });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3, .7), SM('#ffffff', { map: sT })); p.position.set(0, 1.55, s * (Wd / 2 + .01)); if (s < 0) p.rotation.y = PI; add(p, cab, false); } }
  else { rbox(2.3, .62, Wd - .1, bm, -.25, 1.2, 0, .16, cab); rbox(2.32, .38, Wd - .06, glassCar, -.25, 1.2, 0, .06, cab); rbox(1.2, .1, Wd - .2, bm, -.25, 1.5, 0, .04, cab); }
  for (const s of [-1, 1]) { rbox(.06, .14, .3, SM('#fff8d0', { emissive: '#fff0a0', emissiveIntensity: .2 }), L / 2, bus ? 1.1 : .7, s * (Wd / 2 - .3), .02, body); rbox(.06, .12, .25, SM('#ff2a2a', { emissive: '#ff2020', emissiveIntensity: .3 }), -L / 2, bus ? 1.1 : .72, s * (Wd / 2 - .3), .02, body); }
  rbox(.12, .18, Wd + .04, SM('#d8dce4', { metalness: .5 }), L / 2 + .02, bus ? .6 : .4, 0, .05, body); rbox(.12, .18, Wd + .04, SM('#d8dce4', { metalness: .5 }), -L / 2 - .02, bus ? .6 : .4, 0, .05, body);
  const wheels = []; for (const [wx, s] of [[L * .32, 1], [L * .32, -1], [-L * .32, 1], [-L * .32, -1]]) { const wg = new THREE.Group(); wg.position.set(wx, .36, s * (Wd / 2 - .12)); g.add(wg); const t = cyl(.36, .36, .26, tyreM, 0, 0, 0, 14, wg); t.rotation.x = PI / 2; const hb = cyl(.18, .18, .28, hubM, 0, 0, 0, 10, wg); hb.rotation.x = PI / 2; wheels.push([wg, s]); }
  const shards = []; for (let i = 0; i < 6; i++) { const sh = rbox(.25, .02, .18, glassCar, 0, 0, 0, .005, g); sh.visible = false; shards.push(sh); }
  const C = { g, body, cab, wheels, shards, L, Wd, bus, x, z }; CARS.push(C); return C; }
car(-27, -2.45, 0, carCols[0]); car(4.0, -2.45, 0, carCols[1]); car(-22, 2.45, PI, carCols[2]); car(42, 2.45, PI, carCols[3]);
{ const c = car(8.7, -9.8, PI / 2, carCols[4]); c.g.position.y = .01; }
const BUS = car(17, 2.3, PI, '#ffc21a', true);
function crushCar(C, k) { const b = C.bus;
  C.cab.scale.set(1 + k * .08, 1 - k * .78, 1 + k * .1); C.cab.position.y = -k * (b ? 1.6 : .9); C.body.scale.set(1 + k * .06, 1 - k * .45, 1 + k * .12); C.body.position.y = -k * (b ? .45 : .25);
  for (const [wg, s] of C.wheels) { wg.rotation.x = s * k * .75; wg.position.y = .36 - k * .12; }
  C.shards.forEach((sh, i) => { sh.visible = k > .4; const a = H(i + C.x) * PI * 2, r = C.Wd * .6 + H(i + 2) * .8; sh.position.set(Math.cos(a) * C.L * .3, .04, Math.sin(a) * r); sh.rotation.y = a; }); }
// wheelie bins (instanced body + lid) + mailboxes
const BINS = []; for (const L of [N1, N2, PL, N3, S1, S2, S3]) { const z = L.side > 0 ? -6.45 : 6.45; BINS.push([L.doorX + (L.side > 0 ? 1.6 : -1.6), z, BINS.length]); BINS.push([L.doorX + (L.side > 0 ? 2.4 : -2.4), z, BINS.length]); }
BINS.push([6.3, -6.45, 99], [5.5, -6.45, 98]);
const binG = new THREE.CylinderGeometry(.42, .36, 1.0, 4, 1); binG.rotateY(PI / 4); binG.translate(0, .5, 0); const lidG = new THREE.BoxGeometry(.66, .06, .66); lidG.translate(0, 1.03, 0);
const binsM = new THREE.InstancedMesh(binG, SM('#ffffff'), BINS.length), lidsM = new THREE.InstancedMesh(lidG, SM('#ffffff'), BINS.length); binsM.castShadow = lidsM.castShadow = binsM.receiveShadow = true; G.add(binsM, lidsM);
BINS.forEach((b, i) => { binsM.setColorAt(i, tc.set(['#2a8a4a', '#3a6ad0', '#5a5a64'][i % 3])); lidsM.setColorAt(i, tc.set(['#1a6a3a', '#2a4aa0', '#3a3a44'][i % 3])); });
function placeBins(kf) { BINS.forEach(([x, z], i) => { const k = kf(x, z); E.set(0, H(i) * .6, k * (H(i + 1) - .5) * .3); Q.setFromEuler(E); S3v.set(1 + k * .45, 1 - k * .75, 1 + k * .45);
  binsM.setMatrixAt(i, M4.compose(P3.set(x, 0, z), Q, S3v)); lidsM.setMatrixAt(i, M4.compose(P3.set(x + k * .1, 0, z), Q, S3v)); }); binsM.instanceMatrix.needsUpdate = lidsM.instanceMatrix.needsUpdate = true; }
const MAILS = [];
for (const L of [N1, N2, PL, N3, S1, S2, S3, { doorX: -3.8, side: 1, x: 0 }]) { const x = L.doorX - (L.side > 0 ? 1.4 : -1.4), z = L.side > 0 ? -6.3 : 6.3;
  const mg = new THREE.Group(); mg.position.set(x, 0, z); mg.rotation.y = L.side > 0 ? 0 : PI; G.add(mg); const piv = new THREE.Group(); mg.add(piv);
  WB(-.05, 0, -.05, .05, 1.05, .05, woodM, piv); const bx = new THREE.Group(); bx.position.y = 1.18; piv.add(bx);
  const c = cyl(.15, .15, .5, SM(L.x === 0 ? '#3ad0c0' : L === PL ? '#b896e0' : '#3a3a48', { roughness: .4 }), 0, .04, 0, 14, bx); c.rotation.x = PI / 2; WB(-.15, -.12, -.25, .15, .04, .25, c.material, bx);
  const flag = WB(.155, .0, -.1, .18, .3, -.04, SM('#e0202a'), bx); MAILS.push({ x, z, piv, bx }); }
// raised / broken sidewalk slabs (pop up with crack)
const SLABS = [[-6, -4.7], [-1.5, -4.8], [12, -4.6], [3, 4.7], [8, 4.8], [-20, -4.7]].map(([x, z], i) => { const s = WB(-.9, -.05, -.9, .9, .02, .9, paveM); s.position.set(x, 0, z); s.visible = false; return { s, x, z, i }; });
// crack decals (alphaTest reveal per decal)
const CRACKS = [[0, 0, 7], [-3.8, -4.7, 3], [8, -1.5, 5], [-20, .5, 6], [20, 1.5, 5], [4, -2.45, 5], [-27, -2.4, 5], [8.5, 14.5, 4], [17, 2.3, 7], [-40, -1, 6], [35, -.5, 6], [12, -4.8, 3]].map(([x, z, s], i) => {
  const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, alphaTest: .99, color: '#241a20', depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })));
  m.rotation.x = -PI / 2; m.rotation.z = H(i) * PI; const onRoad = Math.abs(z) < 3.5, inPark = z > 6; m.position.set(x, onRoad ? -.108 : inPark ? .02 : .035, z); m.renderOrder = 2; G.add(m); return { m, x, z }; });

// P1: 3D rubble around every crack (mixed asphalt chunks + tilted broken plates), revealed with the crack (k > .25)
const RUB_N = 16, RUB_P = 4, rubM = new THREE.MeshToonMaterial({ color: '#4c4852' }), rubM2 = new THREE.MeshToonMaterial({ color: '#6c6670' });
const rubChunks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), rubM, CRACKS.length * RUB_N), rubPlates = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), rubM2, CRACKS.length * RUB_P);
rubChunks.castShadow = rubPlates.castShadow = true; rubChunks.receiveShadow = rubPlates.receiveShadow = true; G.add(rubChunks, rubPlates);
const _rm = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _re = new THREE.Euler(), _rp = new THREE.Vector3(), _rs = new THREE.Vector3();
function rubble(kOfC) { CRACKS.forEach((c, i) => { const k = kOfC(c.x, c.z), u = sstep(.25, .75, k), sz = c.m.geometry.parameters.width, y0 = c.m.position.y + .01;
  for (let j = 0; j < RUB_N; j++) { const n = i * 31 + j, a = H(n) * PI * 2, r = sz * (.08 + .34 * Math.sqrt(H(n + 7))), big = j < 4, s = u * (big ? .1 + .08 * H(n + 3) : .025 + .045 * H(n + 3)) * Math.min(1.4, sz / 5);
    _rp.set(c.x + Math.cos(a) * r, y0 + s * .45, c.z + Math.sin(a) * r); _re.set(H(n + 1) * 3, H(n + 2) * 3, H(n + 4) * 3); _rq.setFromEuler(_re); _rs.set(s * 1.3, s * (.6 + .5 * H(n + 5)), s); _rm.compose(_rp, _rq, _rs); rubChunks.setMatrixAt(i * RUB_N + j, _rm); }
  for (let j = 0; j < RUB_P; j++) { const n = i * 17 + j + 500, a = j / RUB_P * PI * 2 + H(n) * .8, r = sz * (.1 + .12 * H(n + 1)), w = u * sz * .1;
    _rp.set(c.x + Math.cos(a) * r, y0 + .02 * u + .04 * u * H(n + 2), c.z + Math.sin(a) * r); _re.set((H(n + 3) - .5) * .7, a, (H(n + 4) - .5) * .6); _rq.setFromEuler(_re); _rs.set(w, .05 * u, w * .8); _rm.compose(_rp, _rq, _rs); rubPlates.setMatrixAt(i * RUB_P + j, _rm); } });
  rubChunks.instanceMatrix.needsUpdate = rubPlates.instanceMatrix.needsUpdate = true; rubChunks.computeBoundingSphere(); rubPlates.computeBoundingSphere(); }

// ======================= PARK =======================
const park = new THREE.Group(); G.add(park);
plane(-6, 26, 6, 34, .008, SM('#ffffff', { map: lawnTex, roughness: 1 }), park).material.map.repeat.set(1 / 32, 1 / 28);
{ const pl = park.children[park.children.length - 1]; pl.material.map.offset.set(6 / 32, 34 / 28); }
{ const sT = TX(512, 128, (g, w, h) => { g.fillStyle = '#2a6a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff0c0'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff0c0'; g.font = 'bold 64px serif'; g.textAlign = 'center'; g.fillText('MAPLE PARK', w / 2, 88); });
  for (const x of [5.3, 10.7]) WB(x - .15, 0, 6.2, x + .15, 1.3, 6.5, stoneM, park); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), SM('#ffffff', { map: sT })); s.position.set(3.2, 1.0, 6.18); s.rotation.y = PI; add(s, park, false);
  WB(1.95, 0, 6.2, 4.45, .7, 6.3, woodM, park); }
// gym corner
{ const gT = TX(64, 64, (g, w, h) => { g.fillStyle = '#c04a4a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }, [1, 1]); plane(15, 24, 8, 15, .02, SM('#ffffff', { map: gT, roughness: 1 }), park);
  const barM = SM('#3a4a6a', { metalness: .5, roughness: .35 }), steel = metalM;
  for (const x of [16.5, 18.7]) cyl(.07, .07, 2.6, barM, x, 1.3, 9.2, 8, park); { const b = cyl(.035, .035, 2.4, steel, 17.6, 2.5, 9.2, 8, park); b.rotation.z = PI / 2; }
  for (const z of [11.5, 12.1]) { for (const x of [16.6, 18.4]) cyl(.05, .05, 1.2, barM, x, .6, z, 8, park); const b = cyl(.04, .04, 2.0, steel, 17.5, 1.2, z, 8, park); b.rotation.z = PI / 2; }
  rbox(.4, .12, 1.4, SM('#2a2a34'), 21.5, .5, 11, .04, park); for (const z of [10.5, 11.5]) cyl(.05, .06, .45, barM, 21.5, .22, z, 6, park); for (const s of [-1, 1]) cyl(.04, .04, 1.25, barM, 21.5 + s * .5, .62, 10.35, 6, park);
  const bb = new THREE.Group(); bb.position.set(21.5, 1.22, 10.35); park.add(bb); { const b = cyl(.025, .025, 2.0, steel, 0, 0, 0, 8, bb); b.rotation.z = PI / 2; for (const s of [-1, 1]) { const p = cyl(.32, .32, .08, SM('#1a1a24'), s * .82, 0, 0, 16, bb); p.rotation.z = PI / 2; } }
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(.5, .2, 8, 16), tyreM); tyre.rotation.x = PI / 2; tyre.position.set(23, .2, 13.8); add(tyre, park);
  const gs = TX(256, 128, (g, w, h) => { g.fillStyle = '#ff6a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText('OUTDOOR', w / 2, 54); g.fillText('GYM', w / 2, 98); });
  cyl(.05, .05, 2.2, barM, 15.2, 1.1, 8.2, 6, park); const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), SM('#ffffff', { map: gs })); sp.position.set(15.2, 2.0, 8.26); add(sp, park, false); }
// pond
const pond = new THREE.Group(); park.add(pond);
{ const PX = 13, PZ2 = 25; const wM = new THREE.MeshStandardMaterial({ color: '#3aa8d8', roughness: .12, metalness: .1, emissive: '#0a3a5a', emissiveIntensity: .3 });
  const w = new THREE.Mesh(new THREE.CircleGeometry(1, 40), wM); w.rotation.x = -PI / 2; w.scale.set(4.6, 3.2, 1); w.position.set(PX, .04, PZ2); add(w, pond, false); w.receiveShadow = true;
  const sheen = noOL(new THREE.Mesh(new THREE.RingGeometry(.55, .62, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35, depthWrite: false }))); sheen.rotation.x = -PI / 2; sheen.scale.set(4.6, 3.2, 1); sheen.position.set(PX, .05, PZ2); pond.add(sheen);
  const st = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), SM('#9a92a0', { flatShading: true }), 34); st.castShadow = st.receiveShadow = true; pond.add(st);
  for (let i = 0; i < 34; i++) { const a = i / 34 * PI * 2, r = .3 + H(i) * .15; st.setMatrixAt(i, M4.compose(P3.set(PX + Math.cos(a) * 4.75, .05, PZ2 + Math.sin(a) * 3.35), Q.setFromEuler(E.set(H(i), H(i + 1) * 3, 0)), S3v.set(r * 1.3, r * .7, r))); }
  for (let i = 0; i < 5; i++) { const lp = new THREE.Mesh(new THREE.CircleGeometry(.35, 12, .3, PI * 1.8), SM('#4ab04a')); lp.rotation.x = -PI / 2; lp.position.set(PX - 2 + H(i) * 4, .06, PZ2 - 1.5 + H(i + 5) * 3); add(lp, pond, false); }
  for (let i = 0; i < 9; i++) { const rd = new THREE.Mesh(new THREE.ConeGeometry(.05, 1.2 + H(i) * .5, 4), SM('#5a8a3a')); rd.position.set(PX + 3.6 + H(i) * .8, .6, PZ2 + 1 + H(i + 3) * 1.5); add(rd, pond); }
  const duck = new THREE.Group(); duck.position.set(PX - 1, .12, PZ2 + .5); pond.add(duck); core.sphere(.2, SM('#fff6dc'), 0, 0, 0, duck).scale.set(1.3, .8, 1); core.sphere(.12, SM('#fff6dc'), .2, .2, 0, duck); const bk = new THREE.Mesh(new THREE.ConeGeometry(.05, .15, 6), SM('#ff9a2a')); bk.rotation.z = -PI / 2; bk.position.set(.36, .2, 0); add(bk, duck); }
// benches + bin + park lamps
for (const [x, z, r] of [[5, 16, PI / 2], [15, 19.5, -.3]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = r; park.add(b); for (let i = 0; i < 3; i++) WB(-1, .45, -.25 + i * .17, 1, .5, -.13 + i * .17, woodM, b);
  for (let i = 0; i < 2; i++) WB(-1, .62 + i * .17, -.33, 1, .74 + i * .17, -.29, woodM, b); for (const s of [-1, 1]) WB(s * .85 - .05, 0, -.3, s * .85 + .05, .5, .2, darkM, b); }
mergeStatic(park);
// picnic table (planks fly apart on tableBreak)
const TB = { x: 8.5, z: 14.5 }; const tableG = new THREE.Group(); tableG.position.set(TB.x, 0, TB.z); G.add(tableG);
const tableParts = []; const tw = SM('#b0703a');
const tpart = (w, h, d, x, y, z, rz = 0) => { const m = rbox(w, h, d, tw, x, y, z, .015, tableG); m.rotation.z = rz; tableParts.push({ m, p: m.position.clone(), r: m.rotation.clone(), i: tableParts.length }); return m; };
for (let i = 0; i < 4; i++) tpart(1.9, .05, .19, 0, .76, -.3 + i * .2);
for (const s of [-1, 1]) { tpart(1.9, .05, .26, 0, .45, s * .72); for (const x of [-.7, .7]) { const l = tpart(.08, .95, .1, x, .4, s * .25); l.rotation.x = s * .55; tableParts[tableParts.length - 1].r = l.rotation.clone(); } }
for (const x of [-.7, .7]) tpart(.08, .06, 1.6, x, .4, 0);
// ======================= BACK ROWS + DOWNTOWN (static, merged) =======================
const back = new THREE.Group(); G.add(back);
{ const cols = ['#ffd27a', '#9ad0ff', '#ff9a8a', '#c0e09a', '#e0b0ff', '#ffe0c0', '#8ad8c8'], rc = ['#4a3a5a', '#8a3a3a', '#3a5a7a', '#5a4a3a'];
  const rows = [[-42, -1], [46, 1]];
  for (const [zc, s] of rows) for (let i = 0; i < 8; i++) { const x = -66 + i * 16.5 + H(i + zc) * 2, w = 8 + H(i * 3 + zc) * 3, d = 7 + H(i * 5 + zc) * 2, fl = H(i + zc * 2) > .5 ? 2 : 1, WT = .4 + fl * 2.8;
    if (s > 0 && x > -10 && x < 30) continue;
    const hg = new THREE.Group(); hg.position.set(x, 0, zc); back.add(hg); const sid = sidingOf(cols[(i + (s > 0 ? 3 : 0)) % cols.length], false);
    WB(-w / 2, 0, -d / 2, w / 2, WT, d / 2, sid, hg); for (let f = 0; f < fl; f++) for (let c = 0; c < 3; c++) for (const zz of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.2), winMats[(i + c + f) % 2]); gl.position.set(-w / 2 + (c + .5) * w / 3, .4 + f * 2.8 + 1.5, zz * (d / 2 + .02)); if (zz < 0) gl.rotation.y = PI; add(gl, hg, false); }
    const ph = d * .38, a = Math.atan2(ph, d / 2), sl = (d / 2 + .4) / Math.cos(a), rm = roofOf(rc[i % 4]);
    for (const q of [-1, 1]) { const g = new THREE.BoxGeometry(w + .8, .15, sl); g.translate(0, -.075, sl / 2); worldUV(g); g.rotateX(a); if (q < 0) g.rotateY(PI); g.translate(0, WT + ph, 0); add(new THREE.Mesh(g, rm), hg); }
    for (const q of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, ph); tri.closePath(); const g = new THREE.ExtrudeGeometry(tri, { depth: .1, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(q * w / 2 - .05, WT, 0); add(new THREE.Mesh(g, sid), hg); }
    const cu = w * (H(i + zc) > .5 ? .25 : -.25); WB(cu - .35, WT, -d * .2 - .3, cu + .35, WT + ph + .8, -d * .2 + .3, brickM, hg); chimneys.push(V(x + cu, WT + ph + .8, zc - d * .2));
  }
  // backyard fences (plank fence along z = -31 and 35)
  for (const [z, x0, x1] of [[-31, -70, 50], [35, -70, -8], [35, 28, 50]]) WB(x0, 0, z - .05, x1, 1.6, z + .05, SM('#c89a6a'), back);
  for (const x of [-45, -27, -9, 9, 27, 45]) WB(x - .04, 0, -31, x + .04, 1.6, -20, SM('#c89a6a'), back);
  mergeStatic(back); }
const downtown = new THREE.Group(); G.add(downtown);
const offM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: officeTex, vertexColors: true, roughness: .5, emissive: '#ffffff', emissiveMap: officeLit, emissiveIntensity: 0 });
{ const facades = [], roofsG = [], DC = ['#ffd0a0', '#a0c8ff', '#ffb0c0', '#c8f0d0', '#e0d0ff', '#fff0b0', '#90e0e0'].map(c => new THREE.Color(c));
  for (let i = 0; i < 26; i++) { const x = 88 + (i % 6) * 13 + H(i) * 5, z = -70 - Math.floor(i / 6) * 17 - H(i + 1) * 6, w = 8 + H(i + 2) * 5, d = 8 + H(i + 3) * 5, h = 12 + Math.pow(H(i + 4), 1.3) * 36;
    const g = bgeo(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2).toNonIndexed(); const c = DC[i % DC.length], cols = []; for (let j = 0; j < g.attributes.position.count; j++) cols.push(c.r, c.g, c.b);
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); facades.push(g);
    roofsG.push(bgeo(x - w / 2 - .3, h, z - d / 2 - .3, x + w / 2 + .3, h + .5, z + d / 2 + .3).toNonIndexed());
    if (H(i + 7) > .6) { const t = new THREE.Group(); t.position.set(x + w * .2, h + .5, z); downtown.add(t); cyl(1.2, 1.2, 2.2, SM('#8a5a3a'), 0, 3.0, 0, 14, t); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.35, .9, 14), SM('#5a3a2a')); cn.position.y = 4.55; add(cn, t); for (const [a, b] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) cyl(.07, .07, 2, darkM, a, 1, b, 5, t); }
    else if (H(i + 8) > .5) cyl(.06, .06, 6, metalM, x, h + 3.5, z, 5, downtown); }
  add(new THREE.Mesh(mergeGeometries(facades), offM), downtown); add(new THREE.Mesh(mergeGeometries(roofsG), SM('#6a6478')), downtown); }

// ======================= MOODS =======================
const MOODS = {
  morning: { L: { keyDir: [9, 4.5, 6], keyCol: '#ffc890', keyI: 3.0, hemiSky: '#b0b8f0', hemiGround: '#4a4a3a', hemi: .5, rimA: '#ffb36b', rimAI: 1.0, rimB: '#8fb6ff', rimBI: .9, exp: 1.02, con: 1.18, sat: 1.18, tint: [1.03, 1, .97], vig: .28, env: .2, shadowR: 18, bloomS: .3 },
    I: { sky: 'morning', sun: [130, 40, 60], sunC: '#ffd0a0', win: .1, lamp: 0, stars: 0 } },
  day: { L: { keyDir: [-8.5, 5.2, 5.5], keyCol: '#fff0d4', keyI: 3.5, hemiSky: '#b8ccff', hemiGround: '#46543a', hemi: .36, rimA: '#ffc890', rimAI: 1.7, rimB: '#8fc4ff', rimBI: 1.5, rimDirA: [-4.5, 2.2, -8], rimDirB: [4.5, 2.6, -8], exp: 1.0, con: 1.26, sat: 1.2, tint: [1.02, 1, .98], vig: .32, env: .22, shadowR: 18, bloomS: .22 },   // P2: lower sun (long shadows), less fill, stronger rims
    I: { sky: 'day', sun: [-70, 110, 80], sunC: '#fff6dc', win: 0, lamp: 0, stars: 0 } },
  golden: { L: { keyDir: [-10, 3.2, 4], keyCol: '#ff9a4a', keyI: 3.3, hemiSky: '#b898e0', hemiGround: '#4a2a2a', hemi: .36, rimA: '#ff8a4a', rimAI: 1.5, rimB: '#9a7bff', rimBI: 1.3, exp: 1.0, con: 1.22, sat: 1.25, tint: [1.06, .97, .92], vig: .34, env: .15, shadowR: 18, bloomS: .42 },
    I: { sky: 'golden', sun: [-150, 30, 60], sunC: '#ffb060', win: .5, lamp: .5, stars: 0 } },
  night: { L: { keyDir: [5, 8, -6], keyCol: '#7f96ff', keyI: 1.0, hemiSky: '#3040a0', hemiGround: '#140a1c', hemi: .18, rimA: '#ff6fd0', rimAI: 1.4, rimB: '#40e0ff', rimBI: 1.4, exp: .82, con: 1.24, sat: 1.05, tint: [.8, .88, 1.2], vig: .42, env: .1, shadowR: 18, bloomS: .65 },
    I: { sky: 'night', sun: null, moon: [60, 90, -120], win: 1.4, lamp: 1, stars: 1 } },
};

// ======================= ANCHORS / CAMS / HOP =======================
const plumCh = PL.chimLocal, deckCh = V(DX - 1.8, DY + 2.75, DZ - 3.0);
const hopPoints = [W(0, 9.35, -15), W(plumCh.x, plumCh.y, plumCh.z), W(deckCh.x, deckCh.y, deckCh.z), W(DX + .5, DY, DZ + .5)];
const anchors = {
  street: W(0, -.12, 0), zedGate: W(-3.8, 0, -6.0), zedPath: W(-3.8, 0, -7.5), zedDriveway: W(8.7, 0, -7), momCar: W(8.7, .8, -9.8), sidewalkN: W(-3.8, .02, -4.7), sidewalkS: W(0, .02, 4.7),
  crawlLane: W(-10, .02, -4.6), plumGate: W(18, 0, -6.0), plumPorch: W(PL.doorX, .4, -11.5), biscuitHouse: W(24.2, 0, -9.0), plumYard: W(16, 0, -8.6), brock: W(6, -.12, -1.0),
  parkGate: W(8, 0, 6.3), picnicTable: W(TB.x, .79, TB.z), tableSeatN: W(TB.x, .47, TB.z - .72), tableSeatS: W(TB.x, .47, TB.z + .72), gymBar: W(17.6, 2.5, 9.2), benchPress: W(21.5, .56, 11), pond: W(13, .04, 25), pondEdge: W(13, 0, 21.3),
  busFront: W(12, -.12, 2.3), roofDeck: W(DX + .5, DY, DZ + .5), roofDeckEdge: W(DX, DY, DZ + 3.8), deckChimney: W(deckCh.x, deckCh.y, deckCh.z), plumChimney: hopPoints[1].clone(),
  chimneys: chimneys.map(c => c.clone().add(origin)), lamps: LAMPS.map(l => W(l.x, 4.95, l.z - l.s * 1.15)), cars: CARS.map(c => W(c.x, .6, c.z)),
};
const cams = {
  aerialWide: { pos: W(-38, 42, 52), look: W(8, 0, -6), fov: 42 }, aerialHigh: { pos: W(10, 75, 40), look: W(6, 0, -4), fov: 40 }, topDown: { pos: W(4, 90, 1), look: W(4, 0, 0), fov: 40 },
  streetEstablish: { pos: W(-24, 3.2, 1.6), look: W(6, 2.2, -4), fov: 42 }, streetLow: { pos: W(-14, .45, -1.2), look: W(0, .8, -3.5), fov: 40 }, streetCrane: { pos: W(-4, 1.2, 1.5), look: W(4, 1.2, -6), fov: 45 },
  porchWide: { pos: W(1.5, 1.5, -3.2), look: W(-3.6, 1.6, -10), fov: 44 }, plumYard: { pos: W(13, 1.4, -2.5), look: W(19, 1, -9), fov: 44 },
  parkWide: { pos: W(-4, 6, 2), look: W(12, 0, 16), fov: 45 }, parkTable: { pos: W(10.6, .7, 12.4), look: W(8.5, .9, 14.6), fov: 40 }, gymOrbit: { pos: W(14, 2.2, 5.5), look: W(19.5, 1.2, 11), fov: 42 },
  roofDeck: { pos: W(DX - 3.5, DY + 2.2, DZ + 3.6), look: W(DX + 1, DY + 1, DZ - 1), fov: 45 }, roofDeckLow: { pos: W(DX + 2.5, DY + .5, DZ + 3.2), look: W(DX - 1.8, DY + 2.2, DZ - 3), fov: 42 },
  roofPOV: { pos: W(-2, 11, -13), look: W(30, 6, -16), fov: 45 }, skylineWide: { pos: W(20, 14, 4), look: W(90, 18, -80), fov: 42 },
};
let houseRef = null;
const DEF = { time: 'day', g10: 0, front: null, frontAt: [0, -15], lean: 0, crack: null, lampBend: null, roofSag: null, binFlat: null, carCrush: null, busCrush: null, wireSag: null, treeDroop: null, mailBend: null, fenceLean: null, tableBreak: 0, house: true, shadowR: null };
let P = { ...DEF };
const cache = {}; const changed = (k, v) => { const s = JSON.stringify(v); if (cache[k] === s) return false; cache[k] = s; return true; };
const fxWide = { fog: { density: .004, start: 35 } };   // return { fx: town.fxWide } from wide / aerial shots (less haze)
const api = { group, origin, anchors, cams, hopPoints, fxWide, mood: { ...MOODS.day.L }, fx: 'exteriorDay', lots, cars: CARS, bus: BUS, lampsList: LAMPS, tableParts, props: { deck, pond, tableG, park } };
api.set = (p = {}) => { P = { ...DEF, ...p }; return api; };
api.setTime = (name) => { P.time = name; return api; };
api.link = (house) => { houseRef = house; return api; };
api.camState = (name) => { const c = cams[name]; return ctx.R.state(c.pos, c.look, c.fov); };
api.hop = (k) => { const n = hopPoints.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = hopPoints[i], b = hopPoints[i + 1];
  const apex = Math.max(a.y, b.y) + 3.5, y0 = a.y, y1 = b.y; const p = a.clone().lerp(b, u); const hA = apex - y0, hB = apex - y1;
  // parabola through (0,y0), (1,y1) with peak apex
  const s = Math.sqrt(hA) / (Math.sqrt(hA) + Math.sqrt(hB)); p.y = u < s ? apex - hA * ((u - s) / s) ** 2 : apex - hB * ((u - s) / (1 - s)) ** 2; return p; };

api.update = (t, fromLink = false) => {
  const p = P, md = MOODS[p.time] || MOODS.day; api.mood = { ...md.L, ...(p.shadowR ? { shadowR: p.shadowR } : {}) }; api.fx = p.time === 'night' ? 'night' : 'exteriorDay';
  if (houseRef && p.house && !fromLink) { houseRef.group.visible = true; houseRef.update(t, true); }
  if (changed('time', p.time)) { const I = md.I; sky.material.map = skyTexs[I.sky]; sunSpr.forEach(s => { s.visible = !!I.sun; if (I.sun) { s.position.set(...I.sun); s.material.color.set(I.sunC); } });
    moon.visible = !!I.moon; if (I.moon) { moon.position.set(...I.moon); moon.lookAt(0, 0, 0); } stars.visible = I.stars > 0;
    for (const m of winMats) m.emissiveIntensity = 0; winMats[0].emissiveIntensity = I.win; winMats[1].emissiveIntensity = I.win * .15; offM.emissiveIntensity = I.win * .45; offM.color.set(p.time === 'night' ? '#6a6a90' : '#ffffff');
    lampHeadM.emissiveIntensity = .2 + I.lamp * 2.4; bulbM.emissiveIntensity = I.lamp * 3; for (const l of LAMPS) { l.glow.material.opacity = I.lamp * .9; l.pool.material.opacity = I.lamp * .55; }
    const tint = p.time === 'night' ? '#5a6aa8' : p.time === 'golden' ? '#ffc8b0' : p.time === 'morning' ? '#ffe8e0' : '#ffffff';
    for (const m of [...farMats, hills.material]) m.color.set(tint); for (const c of clouds) c.material.color.set(p.time === 'night' ? '#4a5088' : p.time === 'golden' ? '#ffb898' : '#ffffff'); }
  // damage
  const fa = p.frontAt, fr = p.front, g10 = clamp(p.g10);
  const mask = (x, z) => fr == null ? 1 : sstep(fr, fr - 6, Math.hypot(x - fa[0], z - fa[1]));
  const kOf = (ov) => (x, z) => clamp(ov ?? g10) * mask(x, z);
  const key = [g10, fr, fa, p.lean, p.crack, p.lampBend, p.roofSag, p.binFlat, p.carCrush, p.busCrush, p.wireSag, p.treeDroop, p.mailBend, p.fenceLean];
  if (changed('dmg', key)) {
    const kc = kOf(p.crack); for (const c of CRACKS) { const k = kc(c.x, c.z); c.m.visible = k > .01; c.m.material.alphaTest = 1 - Math.min(.98, k * .98 + .01); } rubble(kc);
    for (const s of SLABS) { const k = kc(s.x, s.z); s.s.visible = k > .3; const u = sstep(.3, .8, k); s.s.rotation.set((H(s.i) - .5) * .5 * u, H(s.i + 1) * .4, (H(s.i + 2) - .5) * .4 * u); s.s.position.y = u * .06; }
    const kl = kOf(p.lampBend); for (const l of LAMPS) { const k = kl(l.x, l.z); l.piv.rotation.set(-l.s * k * 1.25 * (.8 + H(l.x) * .3), 0, (H(l.x + 1) - .5) * k * .6); l.piv.scale.y = 1 - k * .15; l.pool.visible = k < .5; }
    const kr = kOf(p.roofSag); for (const L of DAMAGEABLE) { if (!L.roof) continue; const k = kr(L.x, L.zc), g = L.roof.geometry.attributes.position, b = L.base, { L: len, ph } = L.roof.userData.dims;
      for (let i = 0; i < g.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], u = x / (len / 2), hf = clamp(y / ph) * .85 + .15; g.setXYZ(i, x, y - k * 1.1 * Math.cos(u * PI / 2 * .95) * hf, z); }
      g.needsUpdate = true; L.roof.geometry.computeVertexNormals(); }
    placeBins(kOf(p.binFlat)); placeWires(kOf(p.wireSag)); placeTrees(kOf(p.treeDroop), clamp(p.lean), fa); placeFences((x, z) => kOf(p.fenceLean)(x, z) * .8);
    const kcar = (i, C) => clamp((Array.isArray(p.carCrush) ? p.carCrush[i] : p.carCrush) ?? g10) * mask(C.x, C.z);
    CARS.forEach((C, i) => crushCar(C, C.bus ? clamp(p.busCrush ?? g10 * .6) * mask(C.x, C.z) : kcar(i, C)));
    const km = kOf(p.mailBend); for (const m of MAILS) { const k = km(m.x, m.z); m.piv.rotation.set(k * 1.0, 0, (H(m.x) - .5) * k * .8); m.bx.scale.set(1 + k * .2, 1 - k * .4, 1); }
  }
  if (changed('table', p.tableBreak)) { const k = clamp(p.tableBreak); for (const tp of tableParts) { const i = tp.i, a = H(i * 3.1) * PI * 2, sp = 2 + H(i + 4) * 4, T = k * 1.1;
    const y = tp.p.y + (3 + H(i + 6) * 3) * T - 4.9 * T * T * 1.6; tp.m.position.set(tp.p.x + Math.cos(a) * sp * T, Math.max(.04, y), tp.p.z + Math.sin(a) * sp * T);
    tp.m.rotation.set(tp.r.x + T * 8 * H(i + 1), tp.r.y + T * 6 * H(i + 2), tp.r.z + T * 7 * (H(i + 3) - .5)); } }
};
api.update(0);
return api;
}
