// SET H — Zed's two-storey house, ONE connected interior + exterior (OWNER: SETS). Up = +y, metres, Zed ~1.55 m.
// Origin WORLD (600, 0, -15) = centre of the footprint at ground level; it sits on Zed's lot of sets/town.js (town origin
// (600,0,0), lot centre local (0,-15)), front door facing +z = the street. Use both sets together via link() (below).
// Contract: build(ctx) -> { group, origin, anchors, mood, fx, update(t), set(p), ... }  (register as S.sets.H)
//
// LAYOUT (house-local; footprint x -6..6, z -4..4, outer wall faces on that box, walls .2 thick):
//   ground floor  floor y .45 (3 porch steps up from the yard), ceiling 3.15
//     HALL  x -5.8..-1.5: front door (x -3.8, z 4), coat rack, console; STAIRS along the back wall (z -3.8..-2.6),
//           14 treads rising +x from x -5.52 (bottom, y .45) to x -1.6 (top, upper floor y 3.4), open side z -2.6
//           with balusters + handrail. Partition x -1.5 with a wide opening (z -1.5..1.5) to the
//     KITCHEN x -1.5..5.8: counter run on the back wall (x .2..4.6) with Mom's STOVE (x 1.6..2.4, pan + pancake),
//           sink under the back window, upper cabinets + hood, FRIDGE (x 5..5.8), dining table (2.4, 1.2) + 4 chairs,
//           back door (x -1.2..-.3), pendant lamp. Waffle plate on the FLOOR (for the crawl gag) = anchors.waffle.
//   upper floor   floor y 3.4, ceiling 6.1
//     LANDING/HALL x -5.8..0 with railing round the stairwell, bookshelf, laundry basket, photos.
//     BEDROOM x 0..5.8 (door in partition x 0 at z -3.7..-2.8 = top of the stairs): bed (head on back wall,
//           x 1.4..2.6, z -3.8..-1.7) under the "LEG DAY IS A MYTH" poster, nightstand, back window, desk + monitor +
//           gaming chair on the right wall, dresser, round rug (3, .8), pendant lamp.
//   roof          gable, ridge along x at y 9.2, eaves y 6.35 (+.6 overhang), brick chimney on the back slope,
//                 front porch (x -5..-2.6, z 4..5.6) with roof, posts, 2 steps, doorbell, lamp, "42", welcome mat.
//
// set(p)  FULL state per frame (missing keys = defaults). Call BEFORE S.use('H', t):  S.sets.H.set({ time:'day' })
//   time      'morning' | 'day' | 'golden' | 'night'  (lights.js mood + interior lamps + stove glow + window glow)
//   view      'auto' (default): an exterior wall group is hidden while the camera is outside it (any interior cam
//                     works, cams "through" a wall = dollhouse), roof + bedroom ceiling hide when the camera is above 5.9 m;
//             'cutaway': front walls of both floors + porch roof always hidden (dollhouse), roof kept;
//             'cutaway+roof': cutaway + roof/attic/bedroom ceiling hidden (top-down dollhouse);
//             'exterior': nothing hidden (orbits, street shots). In every interior view the roof/ceilings stop casting
//             shadows so the key lights the rooms like a stage.
//   hide/show [names] force per frame. Names: frontG frontU backG backU leftG leftU rightG rightU roof ceilU porchRoof
//   town      true (default when linked): the linked town is shown around the house (real view out of every window).
//   townView  view used while the house is shown FROM the town set (S.use('T')), default 'exterior' (e.g. 'cutaway').
//   door      0..1 front door opens inward (~100°).   backDoor 0..1.
//   bedSag    0..1 mattress dips (~25 cm) under Zed.  sagAt [x,z] local (default [2,-2.8]).
//   bedBreak  0..1 the frame SNAPS in the middle: halves fold into a V (middle 30 cm down), middle legs pop, splinters.
//   floorCrack 0..1 cracks + dent spread on the bedroom floor around crackAt [x,z] (default [2,-1.5], under the bed middle).
//   ceilHole  0..1 Zed-shaped hole (arms up, tuft) opens in the bedroom ceiling at holeAt [x,z] (default [3,.8]).
//   roofHole  0..1 same silhouette (ragged, bigger) in the front roof slope above it (default = ceilHole).
//   burst     0..1 progress of the debris burst (plaster + shingles arc up/out of the hole; animate with time).
//   porchHole 0..1 package-sized hole through the porch boards at anchors.porchHole (+ splinters, dark pit).
//   stairHits n   0..14 cracked tread decals on the first n steps from the TOP (bump-bump-bump gag).
//   kitchenSag 0..1 10G kitchen: table bows + sinks, chairs squash, upper cabinet doors droop, pendant cord stretches.
//   flip      0..1 pancake flip arc from Mom's pan (up ~.7 m, one full turn).  stove 0..1 burner glow (default 1).
//   lamps     0..1 override the interior lamps (default from time).
// link(town)   pair with sets/town.js (index/world does house.link(town); town.link(house)): each set then shows the
//              other while visible, so S.use('H') shows the town outside the windows and S.use('T') shows the house.
// stepAt(i)    world point on tread i (0 = bottom .. 13 = top tread, 14 = upper landing), centre of the stair width.
// mattTop(x,z) world y of the (sagged/broken) mattress top at house-local x,z.
// props        { frontDoor, backDoor, pan, pancake, bed, mattress, chairs[], table, fridge, stove, poster, walls }
// anchors (WORLD Vector3): bed (lying point on mattress), bedEdge (sit), bedroomFloor (rug centre = hop spot), holeCeil,
//   holeRoof (top of roof hole), bedroomDoor, stairTop, stairBottom, hallDoorIn (inside front door), frontDoorOut,
//   porch, porchHole, porchStep, kitchenFloor (crawl spot), waffle, stoveFront (Mom), pan, table, tableSeat, fridge,
//   backDoorOut, backyard, chimneyTop, roofRidge, roofFront (standing point on the front slope).
// cams  { name: { pos, look, fov } } WORLD suggested camera spots: dollhouse, dollhouseHigh, topDown, bedroomWide,
//   bedroomLow, bedCrane, kitchenWide, kitchenDolly, stairSide, stairDown, hallDoor, porchWide, exteriorFront,
//   exteriorCorner, orbitCentre (look target for orbits, use radius 16-22).  camState(name) -> R.state for S.cam().
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, hash, V, clamp, lerp } = core; const PI = Math.PI;
const origin = ctx.houseOrigin ? ctx.houseOrigin.clone() : V(600, 0, -15);
const group = new THREE.Group(); group.position.copy(origin); scene.add(group); const G = group;
const H = n => hash(n * 1.37 + 3.3);
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const noOL = o => { o.userData.noOutline = true; o.userData.outline = false; return o; };
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .82, ...o });
const TX = core.canvasTex;
const W = (x, y, z) => V(x, y, z).add(origin);
const add = (o, par = G, sh = true) => { o.castShadow = o.receiveShadow = sh; par.add(o); return o; };
const rbox = (w, h, d, m, x, y, z, r = .02, par = G) => core.box(w, h, d, m, x, y, z, r, par);
const cyl = (rt, rb, h, m, x, y, z, seg = 16, par = G) => core.cyl(rt, rb, h, m, x, y, z, seg, par);
function worldUV(g) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), -p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i) * -Math.sign(n.getX(i)), p.getY(i)); else uv.setXY(i, p.getX(i) * Math.sign(n.getZ(i)), p.getY(i)); }
  return g; }
const bgeo = (x0, y0, z0, x1, y1, z1, sx = 1, sy = 1, sz = 1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, sx, sy, sz); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return worldUV(g); };
const WB = (x0, y0, z0, x1, y1, z1, m, par = G) => add(new THREE.Mesh(bgeo(x0, y0, z0, x1, y1, z1), m), par);
const plane = (w, h, m, par = G) => add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), par, false);

// ======================= DIMENSIONS =======================
const FG = .45, CG = 3.15, FU = 3.4, CU = 6.1, WTOP = 6.35, RIDGE = 9.2, TH = .2, OV = .6;
const STX = -5.52, TREAD = .28, NST = 14, RISE = (FU - FG) / (NST + 1), SZ0 = -3.8, SZ1 = -2.6;

// ======================= TEXTURES (metres: repeat = 1/tile) =======================
const sidingTex = TX(256, 512, (g, w, h) => { const n = 10, bh = h / n;
  for (let i = 0; i < n; i++) { const y = i * bh, gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.85, '#e6e2dc'); gr.addColorStop(1, '#b8b0a8'); g.fillStyle = gr; g.fillRect(0, y, w, bh);
    g.fillStyle = 'rgba(70,50,40,.55)'; g.fillRect(0, y + bh - 3, w, 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, y, w, 2);
    g.fillStyle = 'rgba(120,100,90,.12)'; for (let k = 0; k < 6; k++) g.fillRect(H(i * 9 + k) * w, y + 4 + H(i + k) * (bh - 10), 30 + H(k + i * 3) * 60, 1.5); } }, [1 / 2, 1 / 2]);
const shingleTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) { const off = (r % 2) * 32; for (let c = -1; c < 9; c++) { const x = c * 64 + off, v = .82 + H(r * 13 + c) * .2, col = Math.round(255 * v);
    g.fillStyle = `rgb(${col},${col},${col})`; g.beginPath(); g.roundRect(x + 2, r * rh + 2, 60, rh - 2, [0, 0, 10, 10]); g.fill();
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 2, r * rh + rh - 6, 60, 6); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 4, r * rh + 3, 56, 3); } } }, [1 / 2, 1 / 2]);
const brickTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#d8cfc4'; g.fillRect(0, 0, w, h); const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2) * 32, v = H(r * 7 + c * 3); g.fillStyle = `rgb(${170 + v * 40 | 0},${70 + v * 25 | 0},${55 + v * 15 | 0})`; g.fillRect(x + 3, r * rh + 3, 58, rh - 5);
    g.fillStyle = 'rgba(255,200,170,.2)'; g.fillRect(x + 3, r * rh + 3, 58, 3); } }, [1, 1]);
const stoneTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#5a5060'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = H(i) * w, y = H(i + 50) * h, r = 18 + H(i + 9) * 22, v = H(i + 3); g.fillStyle = `rgb(${150 + v * 50 | 0},${140 + v * 45 | 0},${150 + v * 40 | 0})`; g.beginPath(); g.ellipse(x, y, r, r * .7, H(i + 1), 0, PI * 2); g.fill(); } }, [1, 1]);
function planks(cols, base, tile) { return TX(512, 512, (g, w, h) => { const rows = 14, rh = h / rows; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) { let x = -H(r) * 200, k = 0; while (x < w) { const L = 120 + H(r * 7 + k) * 200; g.fillStyle = cols[Math.floor(H(r * 11 + k * 5) * cols.length)]; g.fillRect(x, r * rh, L, rh);
    g.strokeStyle = 'rgba(80,40,15,.2)'; g.lineWidth = 1.2; for (let q = 0; q < 3; q++) { const yy = r * rh + rh * (.25 + q * .25); g.beginPath(); g.moveTo(x, yy); for (let s = 0; s <= 6; s++) g.lineTo(x + L * s / 6, yy + Math.sin(s * 1.9 + r + q) * 1.6); g.stroke(); }
    g.fillStyle = 'rgba(45,18,6,.8)'; g.fillRect(x, r * rh, 2.5, rh); x += L; k++; } g.fillStyle = 'rgba(45,18,6,.85)'; g.fillRect(0, r * rh, w, 2.5); g.fillStyle = 'rgba(255,225,180,.25)'; g.fillRect(0, r * rh + 2.5, w, 1.5); } }, [1 / tile, 1 / tile]); }
const woodFloor = planks(['#c98a4b', '#b87a3e', '#d39555', '#c4803f', '#ad6f38'], '#b87a3e', 2.6);
const hallFloor = planks(['#9a5a34', '#8a4e2e', '#a8663c', '#93542f'], '#8a4e2e', 2.6);
const porchTex = planks(['#b8a48a', '#a8947a', '#c4b094'], '#a8947a', 2);
const tileTex = TX(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f6ecd6' : '#3aa59a'; g.fillRect(i * 32, j * 32, 32, 32); }
  g.strokeStyle = 'rgba(40,30,30,.25)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [1 / 2, 1 / 2]);
// room wallpapers: one tile = 1.2 m wide x 2.7 m (floor -> ceiling), baseboard + crown painted in
function roomTex(paint, fy) { const t = TX(256, 576, (g, w, h) => { paint(g, w, h);
  g.fillStyle = '#f6ecdc'; g.fillRect(0, h - 26, w, 26); g.fillStyle = 'rgba(60,30,20,.35)'; g.fillRect(0, h - 28, w, 3);
  g.fillStyle = '#f6ecdc'; g.fillRect(0, 0, w, 14); g.fillStyle = 'rgba(60,30,20,.25)'; g.fillRect(0, 14, w, 2); }, [1 / 1.2, 1 / 2.7]); t.offset.set(0, -fy / 2.7); return t; }
const bedPaint = (g, w, h) => { g.fillStyle = '#8596d6';   /* W06 R8: lighter blue paper so the morning wall reads ~#6E7FB8 */ g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,255,.1)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { const x = (i + .5) * w / 4, y = (j + (i % 2) * .5) * h / 10; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 9); g.lineTo(x - 6, y); g.fill(); }
  const y0 = h * (1 - .9 / 2.7); g.fillStyle = '#56649e'; g.fillRect(0, y0, w, h - y0); g.strokeStyle = 'rgba(15,10,45,.6)'; g.lineWidth = 4; g.strokeRect(14, y0 + 18, w - 28, h - y0 - 56);
  g.fillStyle = '#f4ead8'; g.fillRect(0, y0 - 6, w, 8); };
const hallPaint = (g, w, h) => { g.fillStyle = '#e9dcb8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(120,150,110,.3)'; g.fillRect(i * w / 6 + 6, 0, 14, h); }
  const y0 = h * (1 - .95 / 2.7); g.fillStyle = '#7a9a7a'; g.fillRect(0, y0, w, h - y0); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,50,30,.35)'; g.fillRect(i * w / 6, y0, 3, h - y0); } g.fillStyle = '#f6ecdc'; g.fillRect(0, y0 - 6, w, 8); };
const kitPaint = (g, w, h) => { g.fillStyle = '#ffd98a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(H(i) * w, H(i + 3) * h, 3, 0, PI * 2); g.fill(); } };
const upPaint = (g, w, h) => { g.fillStyle = '#f0a88a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,240,220,.35)'; g.lineWidth = 3; for (let j = 0; j < 12; j++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, j * 50 + Math.sin(x / w * PI * 2) * 8); g.stroke(); } };
const ceilTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#f3e7d4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = H(i) > .5 ? 'rgba(255,255,255,.2)' : 'rgba(120,90,70,.07)'; g.fillRect(H(i + .1) * w, H(i + .2) * h, 2, 2); } }, [1 / 2, 1 / 2]);
const backsplash = TX(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 3 ? '#e8f6f4' : '#ff8a6a'; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } }, [1 / .5, 1 / .25]);
const posterTex = TX(320, 448, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff4a6a'); gr.addColorStop(1, '#ffb03a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1030'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.fillText('LEG DAY', w / 2, 80); g.font = 'bold 40px sans-serif'; g.fillText('IS A', w / 2, 128);
  g.font = 'bold 76px sans-serif'; g.strokeStyle = '#fff6dc'; g.lineWidth = 10; g.strokeText('MYTH', w / 2, h - 40); g.fillText('MYTH', w / 2, h - 40);
  g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(w / 2, h * .52, 46, 90, 0, 0, PI * 2); g.fill(); g.fillStyle = '#1a1030'; g.fillRect(w / 2 - 60, h * .45, 120, 18);   // a leg + "cancelled" bar
  g.strokeStyle = '#1a1030'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h * .52, 110, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 78, h * .52 - 78); g.lineTo(w / 2 + 78, h * .52 + 78); g.stroke(); });
const photoTex = TX(256, 192, (g, w, h) => { g.fillStyle = '#9ad0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#6ac06a'; g.fillRect(0, h * .7, w, h * .3);
  for (const [x, s, c] of [[.3, 1, '#f2a65a'], [.52, .8, '#ffd23a'], [.7, 1.05, '#c06ab0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x * w, h * .45, 18 * s, 22 * s, 0, 0, PI * 2); g.fill(); g.fillRect(x * w - 14 * s, h * .55, 28 * s, 40 * s); } });
const drawTex = TX(128, 160, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff3a6a'; g.lineWidth = 5; g.beginPath(); g.arc(64, 60, 30, 0, PI * 2); g.stroke();
  g.strokeStyle = '#2a7ae0'; g.beginPath(); g.moveTo(64, 90); g.lineTo(64, 140); g.moveTo(30, 110); g.lineTo(98, 110); g.stroke(); g.fillStyle = '#ffd23a'; g.fillRect(52, 14, 24, 18); g.fillStyle = '#1a1030'; g.font = 'bold 18px sans-serif'; g.fillText('MOM', 40, 155); });
const crackTex = TX(512, 512, (g, w, h) => {       // alpha = 1 - distance from centre along the crack -> alphaTest reveal
  g.clearRect(0, 0, w, h); g.lineCap = 'round';
  const br = (x, y, a, L, wd, d, s) => { const n = 6; let px = x, py = y; for (let i = 1; i <= n; i++) { const k = i / n, nx = x + Math.cos(a) * L * k + (H(s + i) - .5) * 18, ny = y + Math.sin(a) * L * k + (H(s + i + 7) - .5) * 18;
      const dist = Math.hypot(nx - w / 2, ny - h / 2) / (w / 2); g.strokeStyle = `rgba(20,12,16,${Math.max(.02, 1 - dist)})`; g.lineWidth = wd * (1 - k * .5); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; }
    if (d < 3) { br(px, py, a + .5 + H(s) * .3, L * .6, wd * .6, d + 1, s + 13); br(px, py, a - .5 - H(s + 1) * .3, L * .55, wd * .55, d + 1, s + 29); } };
  for (let i = 0; i < 7; i++) br(w / 2, h / 2, i / 7 * PI * 2 + H(i) * .5, 90 + H(i + 2) * 40, 7, 0, i * 50);
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 40); gr.addColorStop(0, 'rgba(20,12,16,1)'); gr.addColorStop(1, 'rgba(20,12,16,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, 40, 0, PI * 2); g.fill(); });
const crackM = () => new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, alphaTest: .99, color: '#2a1a1a', depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

// ======================= MATERIALS =======================
const sidingM = SM('#f2c14e', { map: sidingTex, roughness: .9 });
const trimM = SM('#fff6e8', { roughness: .6 }), edgeM = SM('#e9dccb');
const roofM = SM('#c2464a', { map: shingleTex, roughness: .95 });
const brickM = SM('#ffffff', { map: brickTex }), stoneM = SM('#ffffff', { map: stoneTex });
const bedWallM = SM('#ffffff', { map: roomTex(bedPaint, FU), roughness: .95 }), hallWallM = SM('#ffffff', { map: roomTex(hallPaint, FG), roughness: .95 });
const kitWallM = SM('#ffffff', { map: roomTex(kitPaint, FG), roughness: .95 }), upWallM = SM('#ffffff', { map: roomTex(upPaint, FU), roughness: .95 });
const woodM = SM('#ffffff', { map: woodFloor, roughness: .7 }), hallFloorM = SM('#ffffff', { map: hallFloor, roughness: .7 }), tileM = SM('#ffffff', { map: tileTex, roughness: .5 });
const ceilM = SM('#ffffff', { map: ceilTex, roughness: 1 }), porchM = SM('#ffffff', { map: porchTex, roughness: .85 });
const glassM = new THREE.MeshStandardMaterial({ color: '#bfe4ff', transparent: true, opacity: .22, roughness: .08, metalness: .1, depthWrite: false, side: THREE.DoubleSide, emissive: '#ffb860', emissiveIntensity: 0 });
const doorRedM = SM('#d8343a', { roughness: .55 }), darkM = SM('#2a2030'), brassM = SM('#e0b040', { metalness: .7, roughness: .35 });
const whiteM = SM('#f8f6f2', { roughness: .4 }), steelM = SM('#c8ccd6', { metalness: .6, roughness: .3 }), blackM = SM('#1c1820', { roughness: .4 });
const furnM = SM('#a5643a'), furnDarkM = SM('#6a3a2a'), cabM = SM('#4fb6a8', { roughness: .6 }), counterM = SM('#f2efe6', { roughness: .35 });

// ======================= WALLS (groups -> hide) =======================
const walls = {};
const WG = (name, inN, p) => { const g = new THREE.Group(); G.add(g); walls[name] = { g, inN, p, hidden: false }; return g; };
const gFrontG = WG('frontG', V(0, 0, -1), V(0, 0, 4)), gFrontU = WG('frontU', V(0, 0, -1), V(0, 0, 4)), gBackG = WG('backG', V(0, 0, 1), V(0, 0, -4)), gBackU = WG('backU', V(0, 0, 1), V(0, 0, -4));
const gLeftG = WG('leftG', V(1, 0, 0), V(-6, 0, 0)), gLeftU = WG('leftU', V(1, 0, 0), V(-6, 0, 0)), gRightG = WG('rightG', V(-1, 0, 0), V(6, 0, 0)), gRightU = WG('rightU', V(-1, 0, 0), V(6, 0, 0));
const gRoof = WG('roof', null, null), gCeilU = WG('ceilU', null, null), gPorchRoof = WG('porchRoof', null, null);
// wall(par, axis, c, a0, a1, y0, y1, openings [[a0,a1,b0,b1]], mPlus (+z/+x face), mMinus)
function wall(par, axis, c, a0, a1, y0, y1, ops, mP, mN) {
  const cuts = [...new Set([a0, a1, ...ops.flatMap(o => [o[0], o[1]])])].sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) { const s0 = cuts[i], s1 = cuts[i + 1], mid = (s0 + s1) / 2; if (s1 - s0 < .001) continue;
    const o = ops.find(o => o[0] <= mid && mid <= o[1]); const spans = o ? [[y0, o[2]], [o[3], y1]] : [[y0, y1]];
    for (const [b0, b1] of spans) { if (b1 - b0 < .001) continue;
      if (axis === 'x') WB(s0, b0, c - TH / 2, s1, b1, c + TH / 2, [edgeM, edgeM, edgeM, edgeM, mP, mN], par);
      else WB(c - TH / 2, b0, s0, c + TH / 2, b1, s1, [mP, mN, edgeM, edgeM, edgeM, edgeM], par); } }
}
// window frame + glass in an opening; out = +1 if the exterior is on the + side
function win(par, axis, c, a0, a1, b0, b1, out, o = {}) {
  const fw = .07, d = TH + .06, am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
  const B = (A0, A1, Y0, Y1, D0, D1, m = trimM) => axis === 'x' ? WB(A0, Y0, c + D0, A1, Y1, c + D1, m, par) : WB(c + D0, Y0, A0, c + D1, Y1, A1, m, par);
  B(a0 - fw, a0, b0, b1, -d / 2, d / 2); B(a1, a1 + fw, b0, b1, -d / 2, d / 2); B(a0 - fw, a1 + fw, b1, b1 + fw, -d / 2, d / 2); B(a0 - fw, a1 + fw, b0 - .03, b0, -d / 2, d / 2);
  B(a0 - .12, a1 + .12, b0 - .07, b0 - .02, out > 0 ? 0 : -d / 2 - .1, out > 0 ? d / 2 + .1 : 0);                    // outside sill
  B(am - .02, am + .02, b0, b1, -.03, .03); B(a0, a1, b0 + (b1 - b0) * .58 - .02, b0 + (b1 - b0) * .58 + .02, -.03, .03);
  const gl = plane(a1 - a0, b1 - b0, glassM, par); gl.position.set(axis === 'x' ? am : c, bm, axis === 'x' ? c : am); if (axis === 'z') gl.rotation.y = PI / 2; noOL(gl);
  if (o.shutters) for (const s of [-1, 1]) { const x0 = s < 0 ? a0 - fw - .42 : a1 + fw + .02; B(x0, x0 + .4, b0, b1, out * (d / 2), out * (d / 2 + .04), SM(o.shutters)); }
  if (o.flowers) { B(a0, a1, b0 - .3, b0 - .08, out > 0 ? d / 2 : -d / 2 - .22, out > 0 ? d / 2 + .22 : -d / 2, SM('#8a4a2a'));
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.09, 0), SM(['#ff4a7a', '#ffd23a', '#ff8a3a', '#c06aff'][i % 4], { flatShading: true }));
      const aa = a0 + .1 + (a1 - a0 - .2) * i / 5, cc = c + out * (d / 2 + .11); if (axis === 'x') f.position.set(aa, b0 - .04, cc); else f.position.set(cc, b0 - .04, aa); add(f, par); } }
  return gl;
}
// --- openings (a0,a1,b0,b1) ---
const oFrontG = [[-4.3, -3.3, FG, FG + 2.15], [-2.7, -2.1, FG + .9, FG + 2.2], [1.0, 2.4, FG + .9, FG + 2.25], [3.4, 4.8, FG + .9, FG + 2.25]];
const oFrontU = [[-4.6, -3.1, FU + .9, FU + 2.2], [1.3, 2.7, FU + .85, FU + 2.2], [3.7, 5.1, FU + .85, FU + 2.2]];
const oBackG = [[-1.2, -.3, FG, FG + 2.1], [3.0, 4.4, FG + 1.25, FG + 2.25]], oBackU = [[3.6, 5.0, FU + .9, FU + 2.2], [-4.2, -3.0, FU + 1.0, FU + 2.1]];
const oRightG = [[-.6, 1.0, FG + .9, FG + 2.2]], oRightU = [[1.0, 2.4, FU + .9, FU + 2.2]], oLeftG = [[.8, 2.0, FG + .9, FG + 2.2]], oLeftU = [[-1.0, .5, FU + .9, FU + 2.2]];
wall(gFrontG, 'x', 4 - TH / 2, -6, 6, 0, FU - .05, oFrontG, sidingM, hallWallM); wall(gFrontU, 'x', 4 - TH / 2, -6, 6, FU - .05, WTOP, oFrontU, sidingM, upWallM);
wall(gBackG, 'x', -4 + TH / 2, -6, 6, 0, FU - .05, oBackG, hallWallM, sidingM); wall(gBackU, 'x', -4 + TH / 2, -6, 6, FU - .05, WTOP, oBackU, upWallM, sidingM);
wall(gLeftG, 'z', -6 + TH / 2, -4, 4, 0, FU - .05, oLeftG, hallWallM, sidingM); wall(gLeftU, 'z', -6 + TH / 2, -4, 4, FU - .05, WTOP, oLeftU, upWallM, sidingM);
wall(gRightG, 'z', 6 - TH / 2, -4, 4, 0, FU - .05, oRightG, sidingM, kitWallM); wall(gRightU, 'z', 6 - TH / 2, -4, 4, FU - .05, WTOP, oRightU, sidingM, bedWallM);
const glassAll = [];
for (const q of oFrontG.slice(1)) glassAll.push(win(gFrontG, 'x', 4 - TH / 2, ...q, 1, { flowers: q[0] > 0, shutters: q[0] > 0 ? '#2a6a8a' : null }));
for (const q of oFrontU) glassAll.push(win(gFrontU, 'x', 4 - TH / 2, ...q, 1, { shutters: '#2a6a8a' }));
glassAll.push(win(gBackG, 'x', -4 + TH / 2, ...oBackG[1], -1)); for (const q of oBackU) glassAll.push(win(gBackU, 'x', -4 + TH / 2, ...q, -1));
glassAll.push(win(gRightG, 'z', 6 - TH / 2, ...oRightG[0], 1)); glassAll.push(win(gRightU, 'z', 6 - TH / 2, ...oRightU[0], 1));
glassAll.push(win(gLeftG, 'z', -6 + TH / 2, ...oLeftG[0], -1)); glassAll.push(win(gLeftU, 'z', -6 + TH / 2, ...oLeftU[0], -1));
// kitchen / bedroom part of the long walls gets its own paper on the inside (thin overlays cut round the openings)
{ const ov = (par, z, x0, x1, y0, y1, ops, m) => { const cuts = [...new Set([x0, x1, ...ops.filter(o => o[1] > x0 && o[0] < x1).flatMap(o => [Math.max(x0, o[0]), Math.min(x1, o[1])])])].sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) { const s0 = cuts[i], s1 = cuts[i + 1], mid = (s0 + s1) / 2, o = ops.find(o => o[0] <= mid && mid <= o[1]);
      for (const [b0, b1] of o ? [[y0, Math.max(y0, o[2])], [Math.min(y1, o[3]), y1]] : [[y0, y1]]) if (b1 - b0 > .01) WB(s0, b0, z - .005, s1, b1, z + .005, m, par); } };
  ov(gFrontG, 3.795, -1.5, 5.8, FG, CG, oFrontG, kitWallM); ov(gBackG, -3.795, -1.5, 5.8, FG, CG, oBackG, kitWallM); ov(gFrontU, 3.795, 0, 5.8, FU, CU, oFrontU, bedWallM); ov(gBackU, -3.795, 0, 5.8, FU, CU, oBackU, bedWallM); }
// exterior trims: corner boards, belt course, foundation
for (const [x, z] of [[-6, 4], [6, 4], [-6, -4], [6, -4]]) { const par = z > 0 ? gFrontG : gBackG, par2 = z > 0 ? gFrontU : gBackU;
  WB(x - .09, FG, z - .09, x + .09, FU - .05, z + .09, trimM, par); WB(x - .09, FU - .05, z - .09, x + .09, WTOP, z + .09, trimM, par2); }
WB(-6.06, FU - .2, 3.99, 6.06, FU + .02, 4.06, trimM, gFrontU); WB(-6.06, FU - .2, -4.06, 6.06, FU + .02, -3.99, trimM, gBackU);
WB(-6.06, FU - .2, -4, -5.99, FU + .02, 4, trimM, gLeftU); WB(5.99, FU - .2, -4, 6.06, FU + .02, 4, trimM, gRightU);
WB(-6.05, 0, 3.98, 6.05, FG, 4.06, stoneM, gFrontG); WB(-6.05, 0, -4.06, 6.05, FG, -3.98, stoneM, gBackG); WB(-6.06, 0, -4, -5.98, FG, 4, stoneM, gLeftG); WB(5.98, 0, -4, 6.06, FG, 4, stoneM, gRightG);
// interior partitions: x=-1.5 ground (wide opening), x=0 upper (bedroom door)
wall(G, 'z', -1.5, -3.8, 3.8, FG, CG, [[-1.5, 1.5, FG, FG + 2.5], [-3.8, -2.6, FG, CG]], kitWallM, hallWallM);
wall(G, 'z', 0, -3.8, 3.8, FU, CU, [[-3.7, -2.8, FU, FU + 2.1]], bedWallM, upWallM);
for (const z of [-1.55, 1.55]) WB(-1.62, FG, z - .06, -1.38, FG + 2.56, z + .06, trimM); WB(-1.62, FG + 2.5, -1.6, -1.38, FG + 2.58, 1.6, trimM);
for (const z of [-3.75, -2.75]) WB(-.12, FU, z - .05, .12, FU + 2.16, z + .05, trimM); WB(-.12, FU + 2.1, -3.8, .12, FU + 2.18, -2.7, trimM);

// ======================= FLOORS / SLAB / CEILINGS =======================
const floorP = (x0, x1, z0, z1, y, m, par = G) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); worldUV(g); const o = add(new THREE.Mesh(g, m), par); o.castShadow = false; return o; };
WB(-6, 0, -4, 6, FG - .01, 4, stoneM).castShadow = false;                                         // foundation block
floorP(-5.8, -1.5, -3.8, 3.8, FG, hallFloorM); floorP(-1.5, 5.8, -3.8, 3.8, FG, tileM);
const slab = new THREE.Group(); G.add(slab);
WB(-6, CG, -2.6, 6, FU - .005, 4, [edgeM, edgeM, edgeM, ceilM, edgeM, edgeM], slab); WB(-6, CG, -4, -5.8, FU - .005, -2.6, edgeM, slab); WB(-1.6, CG, -4, 6, FU - .005, -2.6, [edgeM, edgeM, edgeM, ceilM, edgeM, edgeM], slab);
floorP(-5.8, 0, -2.6, 3.8, FU, hallFloorM); floorP(-1.6, 0, -3.8, -2.6, FU, hallFloorM);
// bedroom floor (separate: crack decal + dent live on it)
const bedFloor = floorP(0, 5.8, -3.8, 3.8, FU, woodM);
// upper ceiling (bedroom + landing) with the Zed hole -> ShapeGeometry rebuilt when the hole changes
const ceilMesh = add(new THREE.Mesh(new THREE.BufferGeometry(), ceilM), gCeilU); ceilMesh.castShadow = true;
WB(-6, CU + .18, -4, 6, CU + .2, 4, edgeM, gCeilU).visible = false;
// ======================= ZED-SHAPED HOLE =======================
const ZS = [[-.28, 0], [-.08, 0], [-.06, .35], [.06, .35], [.08, 0], [.28, 0], [.24, .55], [.3, .75], [.32, .95], [.62, 1.45], [.72, 1.62], [.58, 1.74], [.46, 1.6], [.32, 1.18], [.34, 1.4], [.3, 1.62], [.18, 1.75],
  [.08, 1.78], [.18, 1.98], [.02, 1.9], [.07, 2.1], [-.12, 1.86], [-.04, 1.84], [-.12, 1.78], [-.26, 1.7], [-.34, 1.5], [-.32, 1.18], [-.46, 1.6], [-.58, 1.74], [-.72, 1.62], [-.62, 1.45], [-.32, .95], [-.3, .75], [-.24, .55]].map(([x, y]) => [x, y - 1.05]);
const holePts = (k, rag, seed) => ZS.map(([x, y], i) => { const j = 1 + rag * (H(seed + i) - .3); return [x * k * j, y * k * j]; });   // plan coords: +y of the silhouette -> -z
const DEF = { time: 'day', view: 'auto', hide: [], show: [], town: true, door: 0, backDoor: 0, bedSag: 0, sagAt: [2, -2.1], bedBreak: 0, floorCrack: 0, crackAt: [2, -1.5],
  ceilHole: 0, holeAt: [3, .8], roofHole: null, burst: 0, porchHole: 0, stairHits: 0, kitchenSag: 0, flip: 0, stove: 1, lamps: null };
let P = { ...DEF };
function rebuildCeil(k, hx, hz) {
  const sh = new THREE.Shape(); sh.moveTo(-6, -4); sh.lineTo(6, -4); sh.lineTo(6, 4); sh.lineTo(-6, 4); sh.closePath();
  if (k > .02) { const hp = new THREE.Path(); holePts(k, .18, 3).forEach(([x, y], i) => { const X = hx + x, Y = hz - y; i ? hp.lineTo(X, Y) : hp.moveTo(X, Y); }); hp.closePath(); sh.holes.push(hp); }
  const g = new THREE.ShapeGeometry(sh); g.rotateX(PI / 2); g.translate(0, CU, 0); g.computeVertexNormals();
  { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); }
  // ShapeGeometry after rotateX(+90) faces down: (x,y) -> (x,0,y)... we used Y = hz - y so plan z = shape y
  ceilMesh.geometry.dispose(); ceilMesh.geometry = g;
}

// ======================= ROOF (extruded slopes with hole) =======================
const SLOPE_A = Math.atan2(RIDGE - WTOP, 4), CA = Math.cos(SLOPE_A), SA = Math.sin(SLOPE_A), SLEN = (4 + OV) / CA;
const roofFront = add(new THREE.Mesh(new THREE.BufferGeometry(), roofM), gRoof), roofBack = add(new THREE.Mesh(new THREE.BufferGeometry(), roofM), gRoof);
const mFront = new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, -SA, CA), V(0, -CA, -SA)).setPosition(0, RIDGE + .02, 0);
const mBack = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, -SA, -CA), V(0, -CA, SA)).setPosition(0, RIDGE + .02, 0);
function slopeGeo(mat, holeK, hx, hz, front, under = false) {
  const sh = new THREE.Shape(), X0 = -6 - OV, X1 = 6 + OV; const sx = front ? 1 : -1;
  sh.moveTo(sx * X0, 0); sh.lineTo(sx * X1, 0); sh.lineTo(sx * X1, SLEN); sh.lineTo(sx * X0, SLEN); sh.closePath();
  if (holeK > .02) { const hp = new THREE.Path(); holePts(holeK * 1.22, .35, 9).forEach(([x, y], i) => { const X = sx * (hx + x), Y = (front ? (hz - y) : -(hz - y)) / CA; i ? hp.lineTo(X, Y) : hp.moveTo(X, Y); }); hp.closePath(); sh.holes.push(hp); }
  const g = under ? new THREE.ShapeGeometry(sh) : new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false, curveSegments: 1 });
  { const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); }
  g.applyMatrix4(mat); g.computeVertexNormals(); return g;
}
const atticTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#4a3024'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#6a4632'; g.fillRect(i * 64 + 20, 0, 22, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 64 + 40, 0, 4, h); } }, [1 / 1.2, 1 / 1.2]);
const atticM = SM('#ffffff', { map: atticTex, roughness: 1, side: THREE.DoubleSide });
const roofFrontU = add(new THREE.Mesh(new THREE.BufferGeometry(), atticM), gRoof), roofBackU = add(new THREE.Mesh(new THREE.BufferGeometry(), atticM), gRoof);
function rebuildRoof(k, hx, hz) { roofFront.geometry.dispose(); roofFront.geometry = slopeGeo(mFront, hz > 0 ? k : 0, hx, hz, true); roofBack.geometry.dispose(); roofBack.geometry = slopeGeo(mBack, hz <= 0 ? k : 0, hx, hz, false);
  for (const [m, mat, front, kk] of [[roofFrontU, mFront, true, hz > 0 ? k : 0], [roofBackU, mBack, false, hz <= 0 ? k : 0]]) { m.geometry.dispose(); m.geometry = slopeGeo(mat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, .18)), kk, hx, hz, front, true); } }
// ridge cap, gables (siding triangles), fascia, gutters, chimney, attic round window
WB(-6 - OV, RIDGE - .02, -.14, 6 + OV, RIDGE + .12, .14, SM('#8a2a30'), gRoof);
for (const s of [-1, 1]) { const tri = new THREE.Shape(); tri.moveTo(-4, WTOP); tri.lineTo(4, WTOP); tri.lineTo(0, RIDGE); tri.closePath();
  const g = new THREE.ExtrudeGeometry(tri, { depth: TH, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(s * 6 - TH / 2, 0, 0);
  { const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i), p.getY(i)); }
  add(new THREE.Mesh(g, sidingM), gRoof); const rw = cyl(.32, .32, .08, trimM, s * 6.03, RIDGE - 1.25, 0, 20, gRoof); rw.rotation.z = PI / 2;
  const rg = cyl(.25, .25, .09, SM('#2a3a5a'), s * 6.04, RIDGE - 1.25, 0, 20, gRoof); rg.rotation.z = PI / 2; }
WB(-6, WTOP - .2, -4, 6, WTOP, 4, edgeM, gRoof).visible = false;
for (const s of [-1, 1]) { const gt = cyl(.07, .07, 12 + 2 * OV, SM('#e8e4dc', { metalness: .3, roughness: .4 }), 0, WTOP - OV * SA / CA - .08, s * (4 + OV + .04), 10, gRoof); gt.rotation.z = PI / 2; }
cyl(.05, .05, WTOP - .4, SM('#e8e4dc'), 6.12, (WTOP - .4) / 2, 4.55, 8, gRoof);
const CHX = 4.2, CHZ = -2.2, chimTop = RIDGE + .9;
WB(CHX - .45, WTOP, CHZ - .4, CHX + .45, chimTop, CHZ + .4, brickM, gRoof); WB(CHX - .52, chimTop, CHZ - .47, CHX + .52, chimTop + .12, CHZ + .47, SM('#8a8090'), gRoof);
for (const dx of [-.18, .18]) cyl(.1, .1, .3, SM('#6a6070'), CHX + dx, chimTop + .25, CHZ, 10, gRoof);
const dish = new THREE.Group(); dish.position.set(-3.5, WTOP + 1.1, 2.6); dish.rotation.set(-.5, .4, 0); gRoof.add(dish);
add(new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 8, 0, PI * 2, 0, PI / 2.6), SM('#eceaf2', { side: THREE.DoubleSide })), dish).rotation.x = PI; cyl(.03, .03, .55, darkM, 0, -.1, .2, 6, dish).rotation.x = .7;
// ceiling-hole debris (plaster + shingles), placed by burst
const DEB = 30, debG = new THREE.BoxGeometry(1, 1, 1), debM = [SM('#f3e7d4'), roofM];
const debris = [new THREE.InstancedMesh(debG, debM[0], DEB), new THREE.InstancedMesh(debG, debM[1], DEB)]; debris.forEach(d => { d.castShadow = true; d.frustumCulled = false; G.add(d); });
const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), de = new THREE.Euler(), dv = new THREE.Vector3(), ds = new THREE.Vector3();
function placeDebris(b, hx, hz, k) {
  debris.forEach((d, j) => { for (let i = 0; i < DEB; i++) { const s = i + j * 100, a = H(s) * PI * 2, sp = 1.5 + H(s + 1) * 3, up = 6 + H(s + 2) * 5, T = b * 1.4 - H(s + 3) * .15;
    const vis = b > 0 && k > .1 && T > 0; if (!vis) { ds.set(0, 0, 0); dm.compose(dv.set(0, -50, 0), dq.identity(), ds); d.setMatrixAt(i, dm); continue; }
    const y0 = j ? WTOP + (RIDGE - WTOP) * (1 - Math.abs(hz) / 4) : CU; const y = y0 + up * T - 9.8 * .5 * T * T * 1.6;
    dv.set(hx + Math.cos(a) * sp * T + (H(s + 4) - .5) * .6 * k, Math.max(j ? 0 : FU + .03, y), hz + Math.sin(a) * sp * T + (H(s + 5) - .5) * .6 * k);
    de.set(T * 9 * H(s + 6), T * 7, T * 5 * H(s + 7)); dq.setFromEuler(de); ds.set(.12 + H(s + 8) * .18, j ? .03 : .05, .1 + H(s + 9) * .14); d.setMatrixAt(i, dm.compose(dv, dq, ds)); }
    d.instanceMatrix.needsUpdate = true; });
}

// ======================= PORCH =======================
const porch = new THREE.Group(); G.add(porch);
const porchTop = add(new THREE.Mesh(new THREE.BufferGeometry(), porchM), porch); porchTop.castShadow = false;
const PH = { x: -3.1, z: 4.75 };
function rebuildPorch(k) { const sh = new THREE.Shape(); sh.moveTo(-5, -4); sh.lineTo(-2.6, -4); sh.lineTo(-2.6, -5.6); sh.lineTo(-5, -5.6); sh.closePath();
  if (k > .02) { const hp = new THREE.Path(); const r = .32 * k; [[-1, -1], [1, -1.1], [1.1, .9], [-.9, 1.05]].forEach(([a, b], i) => { const X = PH.x + a * r * (1 + .2 * H(i)), Y = -(PH.z + b * r); i ? hp.lineTo(X, Y) : hp.moveTo(X, Y); }); hp.closePath(); sh.holes.push(hp); }
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, FG, 0); { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i), p.getX(i)); }
  porchTop.geometry.dispose(); porchTop.geometry = g; }
WB(-5, 0, 4, -2.6, FG - .02, 5.6, [stoneM, stoneM, edgeM, edgeM, SM('#e8e0d0'), edgeM], porch);
const pit = WB(PH.x - .35, FG - .44, PH.z - .35, PH.x + .35, FG - .02, PH.z + .35, SM('#140c10'), porch); pit.castShadow = false;
for (const [i, z] of [[0, 5.95], [1, 6.3]]) WB(-4.3, 0, z - .2, -3.3, FG - (i + 1) * .15, z + .2, porchM, porch);
WB(-4.4, 0, 5.6, -3.2, .3, 5.75, porchM, porch);
for (const x of [-4.9, -2.7]) { WB(x - .08, FG, 5.42, x + .08, 3.0, 5.58, trimM, gPorchRoof); }
{ const g = new THREE.BoxGeometry(2.8, .12, 2.05); g.rotateX(.14); g.translate(-3.8, 3.12, 5.0); worldUV(g); add(new THREE.Mesh(g, roofM), gPorchRoof); }
WB(-5.1, 2.98, 5.38, -2.5, 3.1, 5.62, trimM, gPorchRoof);
const matTex = TX(256, 128, (g, w, h) => { g.fillStyle = '#8a5a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe6a0'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('WELCOME', w / 2, h / 2 + 12); });
const mat = floorP(-4.3, -3.3, 4.12, 4.62, FG + .012, SM('#ffffff', { map: matTex }), porch); mat.material.map.repeat.set(1, 1); { const uv = mat.geometry.attributes.uv; uv.setXY(0, 0, 1); uv.setXY(1, 1, 1); uv.setXY(2, 0, 0); uv.setXY(3, 1, 0); }
const numTex = TX(128, 128, (g, w, h) => { g.fillStyle = '#1a3a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe6a0'; g.font = 'bold 80px serif'; g.textAlign = 'center'; g.fillText('42', w / 2, h / 2 + 28); });
const num = plane(.3, .3, SM('#ffffff', { map: numTex }), gFrontG); num.position.set(-2.95, FG + 1.9, 4.02);
const bell = cyl(.04, .04, .03, brassM, -2.95, FG + 1.25, 4.02, 12, gFrontG); bell.rotation.x = PI / 2;
const lampW = rbox(.16, .26, .14, SM('#2a2030'), -4.6, FG + 1.9, 4.08, .02, gFrontG); const lampGl = cyl(.06, .06, .16, SM('#ffe6a0', { emissive: '#ffb050', emissiveIntensity: 0 }), -4.6, FG + 1.88, 4.12, 10, gFrontG);
// front door (pivot on the left jamb, opens inward)
const frontDoor = new THREE.Group(); frontDoor.position.set(-4.28, FG, 3.9); gFrontG.add(frontDoor);
rbox(.96, 2.12, .06, doorRedM, .48, 1.06, 0, .015, frontDoor); for (const [y, h] of [[.5, .6], [1.45, .35]]) rbox(.62, h, .02, SM('#b8282e'), .48, y, .04, .01, frontDoor);
const dwin = plane(.4, .25, glassM, frontDoor); dwin.position.set(.48, 1.78, .04); noOL(dwin); cyl(.035, .035, .06, brassM, .84, 1.0, .07, 10, frontDoor).rotation.x = PI / 2;
for (const x of [-4.36, -3.24]) WB(x - .06, FG, 3.78, x + .06, FG + 2.22, 4.08, trimM, gFrontG); WB(-4.42, FG + 2.15, 3.78, -3.18, FG + 2.25, 4.08, trimM, gFrontG);
const backDoor = new THREE.Group(); backDoor.position.set(-1.2, FG, -3.9); gBackG.add(backDoor); rbox(.88, 2.05, .05, SM('#3a7a9a'), .44, 1.03, 0, .015, backDoor);
const bdw = plane(.6, .9, glassM, backDoor); bdw.position.set(.44, 1.4, -.03); noOL(bdw);

// ======================= STAIRS =======================
const stairs = new THREE.Group(); G.add(stairs);
const runnerM = SM('#c0304a'), stepM = SM('#8a4e2e');
for (let i = 0; i < NST; i++) { const x0 = STX + i * TREAD, top = FG + (i + 1) * RISE;
  WB(x0, FG, SZ0, x0 + TREAD, top, SZ1, [stepM, stepM, stepM, stepM, SM('#f2e6d0'), stepM], stairs); WB(x0 - .02, top, SZ0 + .2, x0 + TREAD, top + .015, SZ1 - .2, runnerM, stairs); }
WB(STX + NST * TREAD, FG, SZ0, -1.5, FU - .01, SZ1, stepM, stairs);
{ const st = new THREE.Shape(); st.moveTo(STX - .05, FG); st.lineTo(STX + NST * TREAD + .02, FU); st.lineTo(STX + NST * TREAD + .02, FU + .22); st.lineTo(STX - .05, FG + .32); st.closePath();
  const g = new THREE.ExtrudeGeometry(st, { depth: .05, bevelEnabled: false }); g.translate(0, 0, SZ1); add(new THREE.Mesh(g, trimM), stairs); }
const balM = SM('#f6efe2'), railM = SM('#6a3a2a');
const balG = new THREE.CylinderGeometry(.022, .022, 1, 6); const nBal = NST + 14; const bal = new THREE.InstancedMesh(balG, balM, nBal); bal.castShadow = true; stairs.add(bal);
{ let n = 0; for (let i = 0; i < NST; i++) { const x = STX + (i + .5) * TREAD, y = FG + (i + 1) * RISE; dm.compose(dv.set(x, y + .45, SZ1 + .05), dq.identity(), ds.set(1, .9, 1)); bal.setMatrixAt(n++, dm); }
  for (let i = 0; i < 14; i++) { const x = -5.75 + i * .3; dm.compose(dv.set(x, FU + .45, SZ1 + .05), dq.identity(), ds.set(1, .9, 1)); bal.setMatrixAt(n++, dm); } }
{ const a = V(STX, FG + RISE + .92, SZ1 + .05), b = V(STX + NST * TREAD, FU + .92, SZ1 + .05); const r = cyl(.04, .04, a.distanceTo(b), railM, (a.x + b.x) / 2, (a.y + b.y) / 2, a.z, 8, stairs); r.rotation.z = -(PI / 2 - Math.atan2(b.y - a.y, b.x - a.x)); }
WB(-5.8, FU + .9, SZ1, -1.55, FU + .97, SZ1 + .1, railM, stairs);
rbox(.12, 1.15, .12, railM, STX - .02, FG + .58, SZ1 + .05, .02, stairs); cyl(.08, .08, .08, railM, STX - .02, FG + 1.2, SZ1 + .05, 10, stairs);
const stepCracks = []; for (let i = 0; i < NST; i++) { const c = noOL(floorP(-.3, .3, -.3, .3, 0, crackM(), stairs)); c.position.set(STX + (i + .5) * TREAD, FG + (i + 1) * RISE + .018, (SZ0 + SZ1) / 2 + (H(i) - .5) * .3); c.scale.set(.5, 1, 1); c.rotation.y = H(i + 5) * 3; c.visible = false; stepCracks.push(c); }

// ======================= HALL props =======================
const coat = new THREE.Group(); coat.position.set(-5.65, FG, 2.6); G.add(coat); cyl(.03, .04, 1.8, furnDarkM, 0, .9, 0, 8, coat); cyl(.22, .25, .04, furnDarkM, 0, .02, 0, 12, coat);
rbox(.22, .55, .32, SM('#3a7acc'), .08, 1.35, 0, .05, coat); rbox(.18, .14, .18, SM('#ffcf3a'), 0, 1.85, 0, .05, coat);
rbox(.4, .8, 1.0, furnM, -5.55, FG + .4, -1.2, .02); cyl(.11, .08, .22, SM('#ff8a5a'), -5.55, FG + .91, -1.0, 12); const vb = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 0), SM('#4ab060', { flatShading: true })); vb.position.set(-5.55, FG + 1.15, -1.0); add(vb);
for (const [x, y] of [[-5.78, FG + 1.7], [-5.78, FG + 1.25]]) { const ph = plane(.42, .32, SM('#ffffff', { map: photoTex }), G); ph.position.set(x + .02, y, -1.3 + (y > 2 ? .2 : -.25)); ph.rotation.y = PI / 2; rbox(.03, .38, .48, SM('#e0b060'), x, y, ph.position.z, .01); }
const runnerTex = TX(128, 256, (g, w, h) => { g.fillStyle = '#c04a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd28a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#2a5a7a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 60, 16, 0, PI * 2); g.fill(); } });
{ const r = floorP(-4.4, -3.2, -2.2, 3.5, FG + .008, SM('#ffffff', { map: runnerTex }), G); const uv = r.geometry.attributes.uv; uv.setXY(0, 0, 1); uv.setXY(1, 1, 1); uv.setXY(2, 0, 0); uv.setXY(3, 1, 0); r.material.map.repeat.set(1, 1); }

// ======================= KITCHEN =======================
const KZ = -3.8, KD = .62, KH = FG + .9;
const kitchen = new THREE.Group(); G.add(kitchen);
WB(.2, FG, KZ, 4.6, KH - .04, KZ + KD, cabM, kitchen); WB(.15, KH - .04, KZ, 4.65, KH, KZ + KD + .03, counterM, kitchen);
for (let i = 0; i < 7; i++) { const x = .25 + i * .63; if (x > 1.55 && x < 2.4) continue; rbox(.58, .72, .03, SM('#5ac6b8'), x + .29, FG + .42, KZ + KD + .01, .01, kitchen); cyl(.015, .015, .14, steelM, x + .29, FG + .72, KZ + KD + .04, 6, kitchen).rotation.z = PI / 2; }
{ const bs = WB(.2, KH, KZ, 4.6, KH + .32, KZ + .02, SM('#ffffff', { map: backsplash }), kitchen); bs.castShadow = false; }
// stove
const stove = new THREE.Group(); stove.position.set(2.0, FG, KZ + KD / 2); kitchen.add(stove);
rbox(.82, .9, KD + .02, whiteM, 0, .45, 0, .02, stove); rbox(.62, .42, .02, blackM, 0, .42, KD / 2 + .01, .01, stove); WB(-.4, .9, -.3, .4, .94, .32, blackM, stove);
cyl(.012, .012, .66, steelM, 0, .7, KD / 2 + .05, 6, stove).rotation.z = PI / 2; for (let i = 0; i < 4; i++) cyl(.025, .025, .03, darkM, -.27 + i * .18, .84, KD / 2 + .02, 8, stove).rotation.x = PI / 2;
const burnM = new THREE.MeshStandardMaterial({ color: '#3a1a14', emissive: '#ff4a1a', emissiveIntensity: 0, roughness: .6 });
const burners = [[-.2, -.13], [.2, -.13], [-.2, .15], [.2, .15]].map(([x, z]) => { const b = new THREE.Mesh(new THREE.TorusGeometry(.085, .014, 6, 20), burnM); b.rotation.x = PI / 2; b.position.set(x, .955, z); return add(b, stove); });
WB(1.5, FG + 1.75, KZ, 2.5, FG + 1.95, KZ + .55, steelM, kitchen); { const hood = new THREE.Mesh(new THREE.CylinderGeometry(.18, .5, .45, 4, 1), steelM); hood.rotation.y = PI / 4; hood.position.set(2.0, FG + 1.55, KZ + .34); hood.scale.set(1.3, 1, .7); add(hood, kitchen); }
const pan = new THREE.Group(); pan.position.set(1.8, FG + .97, KZ + KD / 2 + .15); kitchen.add(pan);
add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .13, .05, 20, 1, true), SM('#2a2a34', { side: THREE.DoubleSide })), pan).position.y = .025; cyl(.13, .13, .01, SM('#2a2a34'), 0, .005, 0, 20, pan);
rbox(.3, .025, .04, SM('#2a1a14'), .3, .04, .1, .01, pan).rotation.y = -.4;
const pcM = SM('#e8a450', { roughness: .6 }); const pancake = cyl(.12, .12, .025, pcM, 0, .02, 0, 18, pan);
const plateM = SM('#fffaf2', { roughness: .3 });
const stack = new THREE.Group(); stack.position.set(3.0, KH, KZ + .3); kitchen.add(stack); cyl(.16, .13, .02, plateM, 0, .01, 0, 20, stack);
for (let i = 0; i < 6; i++) cyl(.115 - (i % 2) * .005, .115, .025, pcM, (H(i) - .5) * .02, .03 + i * .026, (H(i + 3) - .5) * .02, 16, stack); rbox(.05, .03, .05, SM('#ffe26a'), 0, .2, 0, .01, stack);
if (false) { const sy = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 8, 0, PI * 2, 0, PI / 2), SM('#a0501a', { roughness: .2 })); sy.scale.set(1.3, .25, 1.3); sy.position.y = .19; add(sy, stack); }
WB(3.4, KH - .02, KZ + .08, 4.0, KH + .005, KZ + .5, steelM, kitchen); cyl(.02, .02, .3, steelM, 3.7, KH + .15, KZ + .05, 8, kitchen); { const sp = cyl(.02, .02, .2, steelM, 3.7, KH + .3, KZ + .14, 8, kitchen); sp.rotation.x = PI / 2; }
// upper cabinets (doors droop with kitchenSag)
const upDoors = [];
WB(.2, FG + 1.55, KZ, 1.45, FG + 2.25, KZ + .36, cabM, kitchen); WB(2.6, FG + 1.55, KZ, 2.95, FG + 2.25, KZ + .36, cabM, kitchen);
for (const [x, w] of [[.2, .62], [.83, .62], [2.6, .35]]) { const d = new THREE.Group(); d.position.set(x, FG + 2.25, KZ + .37); kitchen.add(d); rbox(w - .02, .68, .025, SM('#ffcf5a'), w / 2, -.35, 0, .01, d); cyl(.012, .012, .1, steelM, w / 2, -.62, .03, 6, d); upDoors.push(d); }
// fridge
const fridge = new THREE.Group(); fridge.position.set(5.4, FG, -3.4); kitchen.add(fridge);
rbox(.8, 1.95, .75, SM('#ff8a8a', { roughness: .35 }), 0, .975, 0, .06, fridge); WB(-.4, 1.25, .37, .4, 1.27, .39, SM('#d86a6a'), fridge);
for (const y of [.9, 1.5]) rbox(.04, .4, .04, steelM, -.3, y, .4, .015, fridge);
{ const d = plane(.26, .32, SM('#ffffff', { map: drawTex }), fridge); d.position.set(.08, 1.6, .385); d.rotation.z = .05; }
for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), SM(['#ffd23a', '#3a8aff', '#4ad06a', '#ff4a8a', '#ffffff'][i])); m.position.set(-.1 + H(i) * .3, .6 + H(i + 2) * .5, .39); add(m, fridge); }
// table + chairs
const table = new THREE.Group(); table.position.set(2.4, FG, 1.2); kitchen.add(table);
const clothTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#fff6ea'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(230,60,70,.55)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, h); g.fillRect(0, i * 32, w, 16); } }, [3, 2]);
const ttop = new THREE.Group(); ttop.position.y = .76; table.add(ttop);
const topMesh = add(new THREE.Mesh(new THREE.BoxGeometry(1.7, .06, 1.05, 12, 1, 6), SM('#ffffff', { map: clothTex })), ttop); const topBase = topMesh.geometry.attributes.position.array.slice();
const tlegs = []; for (const [x, z] of [[-.75, -.42], [.75, -.42], [-.75, .42], [.75, .42]]) { const l = cyl(.035, .03, .74, furnM, x, .37, z, 8, table); tlegs.push([l, x, z]); }
const dishes = new THREE.Group(); ttop.add(dishes);
for (const [x, z] of [[-.45, .25], [.45, .25], [0, -.3]]) cyl(.15, .12, .02, plateM, x, .04, z, 18, dishes);
{ const wf = new THREE.Group(); wf.position.set(-.45, .055, .25); dishes.add(wf); rbox(.2, .025, .2, SM('#e8a450'), 0, 0, 0, .01, wf); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rbox(.035, .01, .035, SM('#c47a30'), -.075 + i * .05, .014, -.075 + j * .05, .003, wf); }
const tglass = new THREE.Group(); tglass.position.set(.2, .03, .1); dishes.add(tglass);
add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .14, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: .45, roughness: .05, side: THREE.DoubleSide })), tglass).position.y = .07;
cyl(.04, .036, .1, SM('#6ac8ff', { transparent: true, opacity: .75 }), 0, .055, 0, 14, tglass);
{ const pz = new THREE.Group(); pz.position.set(.45, .06, .25); dishes.add(pz); const sl = new THREE.Shape(); sl.moveTo(0, 0); sl.lineTo(.09, .2); sl.quadraticCurveTo(0, .24, -.09, .2); sl.closePath();
  const g = new THREE.ExtrudeGeometry(sl, { depth: .015, bevelEnabled: false }); g.rotateX(-PI / 2); add(new THREE.Mesh(g, SM('#e8b04a')), pz); for (let i = 0; i < 3; i++) cyl(.018, .018, .006, SM('#c0302a'), (H(i) - .5) * .08, .018, -.05 - i * .045, 10, pz); }
const chairs = [];
for (const [x, z, ry] of [[1.6, 1.0, PI / 2], [3.2, 1.0, -PI / 2], [2.4, .35, 0], [2.4, 2.0, PI]]) { const c = new THREE.Group(); c.position.set(x, FG, z); c.rotation.y = ry; kitchen.add(c);
  rbox(.44, .05, .42, SM('#ff9a3a'), 0, .46, 0, .015, c); for (const [a, b] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) cyl(.022, .02, .45, furnM, a, .225, b, 6, c); rbox(.44, .5, .04, SM('#ff9a3a'), 0, .74, -.2, .015, c); chairs.push(c); }
// waffle on the floor (crawl gag)
const fwaf = new THREE.Group(); fwaf.position.set(.2, FG, 1.6); kitchen.add(fwaf); cyl(.16, .13, .02, plateM, 0, .01, 0, 18, fwaf); rbox(.22, .03, .22, SM('#e8a450'), 0, .035, 0, .01, fwaf);
// window curtains, lamp, clock, plant
const kcur = SM('#ff6a6a', { side: THREE.DoubleSide }); for (const x of [2.85, 4.55]) WB(x - .14, FG + 1.3, KZ + .05, x + .14, FG + 2.3, KZ + .1, kcur, kitchen);
const kPend = new THREE.Group(); kPend.position.set(2.4, CG, 1.2); kitchen.add(kPend); const kCord = cyl(.008, .008, 1, darkM, 0, -.5, 0, 4, kPend);
const kShade = new THREE.Group(); kPend.add(kShade); add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .3, .22, 18, 1, true), SM('#ff7a3a', { side: THREE.DoubleSide })), kShade);
const kBulbM = SM('#fff2c0', { emissive: '#ffcf70', emissiveIntensity: 0 }); add(new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), kBulbM), kShade).position.y = -.08;
const kLight = new THREE.PointLight('#ffc878', 0, 8, 1.6); kShade.add(kLight); kLight.position.y = -.2;
const clockTex = TX(128, 128, (g, w, h) => { g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(64, 64, 62, 0, PI * 2); g.fill(); g.fillStyle = '#1a1030'; for (let i = 0; i < 12; i++) { g.save(); g.translate(64, 64); g.rotate(i / 12 * PI * 2); g.fillRect(-2, -56, 4, 10); g.restore(); }
  g.save(); g.translate(64, 64); g.rotate(.4); g.fillRect(-2, -40, 4, 40); g.rotate(1.9); g.fillRect(-2, -28, 5, 28); g.restore(); });
{ const c = cyl(.2, .2, .04, SM('#ffffff', { map: clockTex }), 5.78, FG + 2.2, -1.8, 20, kitchen); c.rotation.z = PI / 2; }

// ======================= UPPER HALL =======================
rbox(.35, 1.8, 1.2, furnM, -.3, FU + .9, 2.4, .02); for (let s = 0; s < 4; s++) for (let b = 0; b < 7; b++) rbox(.22, .3 + H(s * 7 + b) * .08, .1, SM(['#e04a4a', '#3a8ae0', '#ffd23a', '#4ab06a', '#a06ad0'][(s + b) % 5]), -.33, FU + .25 + s * .44, 1.95 + b * .14, .01);
cyl(.25, .2, .45, SM('#d8b880'), -1.2, FU + .22, 3.2, 14); rbox(.3, .12, .3, SM('#3a7acc'), -1.2, FU + .5, 3.2, .05);
for (let i = 0; i < 3; i++) { const ph = plane(.36, .27, SM('#ffffff', { map: photoTex }), G); ph.position.set(-5.78, FU + 1.5 + (i % 2) * .3, .9 + i * .55); ph.rotation.y = PI / 2; }

// ======================= BEDROOM =======================
const bedG = new THREE.Group(); G.add(bedG);
const BX0 = 1.4, BX1 = 2.6, BZ0 = -3.8, BZ1 = -1.7, BXc = (BX0 + BX1) / 2, BL = BZ1 - BZ0, BZm = (BZ0 + BZ1) / 2, LEG = .14, RAIL = .2, MTH = .26;
const halfA = new THREE.Group(), halfB = new THREE.Group(); halfA.position.set(BXc, FU + LEG, BZ0 + .04); halfB.position.set(BXc, FU + LEG, BZ1); bedG.add(halfA, halfB);
const frameM = SM('#3a5ac0', { roughness: .5 });
rbox(1.3, 1.0, .08, frameM, 0, .35, 0, .04, halfA); rbox(1.1, .1, .06, SM('#ffcf3a'), 0, .7, .05, .02, halfA);
for (const s of [-1, 1]) { rbox(.06, RAIL, BL / 2 - .02, frameM, s * .62, RAIL / 2, BL / 4, .015, halfA); rbox(.06, RAIL, BL / 2 - .02, frameM, s * .62, RAIL / 2, -BL / 4, .015, halfB);
  cyl(.04, .04, LEG + .02, furnDarkM, s * .6, -LEG / 2, .02, 8, halfA); cyl(.04, .04, LEG + .02, furnDarkM, s * .6, -LEG / 2, -.02, 8, halfB); }
rbox(1.3, .5, .07, frameM, 0, .15, 0, .03, halfB);
const midLegs = [-1, 1].map(s => cyl(.04, .04, LEG, furnDarkM, BXc + s * .6, FU + LEG / 2, BZm, 8, bedG));
const splinters = []; for (let i = 0; i < 8; i++) { const s = rbox(.03, .03, .2 + H(i) * .15, SM('#f0d8a8'), 0, 0, 0, .005, bedG); s.visible = false; splinters.push(s); }
const mattGeo = new THREE.BoxGeometry(1.15, MTH, BL - .06, 6, 2, 24); const mattBase = mattGeo.attributes.position.array.slice();
const mattTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#e6ecf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fb3dc'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 4, h); }, [2, 2]);
const matt = add(new THREE.Mesh(mattGeo, SM('#ffffff', { map: mattTex })), bedG);
const blTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#f2752b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = '#ffd25a'; g.fillRect(0, i * 64 + 20, w, 18); } g.fillStyle = 'rgba(120,30,10,.3)'; for (let i = 1; i < 4; i++) g.fillRect(i * 64, 0, 3, h); }, [1, 2]);
const blGeo = new THREE.BoxGeometry(1.32, .05, 1.35, 8, 1, 16); const blBase = blGeo.attributes.position.array.slice();
const blanket = add(new THREE.Mesh(blGeo, SM('#ffffff', { map: blTex, side: THREE.DoubleSide })), bedG);
const pillow = rbox(.7, .14, .38, SM('#fff6e6'), 0, 0, 0, .07, bedG);
const SAGW = { k: 0, x: 2, z: -2.8, v: 0 };
const dropAt = (x, z) => { const s = SAGW.k * .25 * Math.exp(-((x - SAGW.x) ** 2) / .5 - ((z - SAGW.z) ** 2) / 2.2);   /* P4: wide trough under the whole body */ const v = SAGW.v * Math.max(0, 1 - Math.abs(z - BZm) / (BL / 2)); return s + v; };
const mTopLocal = (x, z) => FU + LEG + .12 + MTH - dropAt(x, z);
function applyBed(sag, brk, sx, sz) {
  SAGW.k = clamp(sag) * (1 - sstep(.4, .6, brk) * .5); SAGW.x = sx; SAGW.z = sz; const snap = sstep(.35, .55, brk); SAGW.v = snap * .3 + sstep(.3, .45, brk) * .04;
  const a = Math.asin(Math.min(.9, SAGW.v / (BL / 2))); halfA.rotation.x = a; halfB.rotation.x = -a;
  for (const h of [halfA, halfB]) h.children.filter(c => c.geometry && c.geometry.type === 'CylinderGeometry').forEach(l => l.rotation.z = Math.sign(l.position.x) * snap * .5);
  midLegs.forEach((l, i) => { l.visible = snap < .5; l.rotation.z = (i ? 1 : -1) * snap * 1.2; l.position.y = FU + LEG / 2 - snap * .05; });
  splinters.forEach((s, i) => { s.visible = snap > .3; const r = .25 + H(i) * .5, an = H(i + 3) * PI * 2; s.position.set(BXc + Math.cos(an) * r, FU + .03, BZm + Math.sin(an) * r * .6); s.rotation.set(0, an, H(i + 7) * .3); });
  const p = mattGeo.attributes.position; for (let i = 0; i < p.count; i++) { const lx = mattBase[i * 3], ly = mattBase[i * 3 + 1], lz = mattBase[i * 3 + 2], x = BXc + lx, z = BZm + lz, top = (ly + MTH / 2) / MTH;
    const d = dropAt(x, z), side = Math.abs(lx) > .55 ? Math.sign(lx) : 0; p.setXYZ(i, x + side * d * .2 * top, FU + LEG + .12 + MTH / 2 + ly - d * (1 - .25 * (1 - top)), z); }
  p.needsUpdate = true; mattGeo.computeVertexNormals();
  const b = blGeo.attributes.position; for (let i = 0; i < b.count; i++) { const lx = blBase[i * 3], ly = blBase[i * 3 + 1], lz = blBase[i * 3 + 2], x = BXc + lx, z = BZ1 - .72 + lz, ax = Math.abs(lx);
    const hang = ax > .56 ? (ax - .56) / .1 * .22 : 0, foot = lz > .62 ? (lz - .62) / .06 * .2 : 0; b.setXYZ(i, x - Math.sign(lx) * hang * .25, mTopLocal(Math.max(BX0 + .05, Math.min(BX1 - .05, x)), Math.min(BZ1 - .04, z)) + .03 + ly - hang - foot, z + (foot ? .02 : 0)); }
  b.needsUpdate = true; blGeo.computeVertexNormals();
  pillow.position.set(BXc, mTopLocal(BXc, BZ0 + .4) + .06, BZ0 + .4); pillow.rotation.x = -halfA.rotation.x * .8;
}
const poster = plane(.9, 1.26, SM('#ffffff', { map: posterTex }), G); poster.position.set(BXc, FU + 1.75, -3.78); poster.castShadow = false;
rbox(.45, .5, .4, furnM, 2.95, FU + .25, -3.5, .02); cyl(.08, .1, .05, darkM, 2.95, FU + .53, -3.5, 12); cyl(.015, .015, .3, darkM, 2.95, FU + .7, -3.5, 6);
const bsShadeM = SM('#ffd06a', { side: THREE.DoubleSide, emissive: '#ffb040', emissiveIntensity: 0 }); add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .16, .18, 14, 1, true), bsShadeM)).position.set(2.95, FU + .88, -3.5);
// desk + monitor + chair + shelf (right wall)
rbox(.7, .05, 1.5, SM('#2a2a3a'), 5.4, FU + .75, -.2, .015); for (const z of [-.9, .5]) rbox(.6, .73, .05, SM('#2a2a3a'), 5.4, FU + .37, z, .01);
const scrTex = TX(256, 144, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a8a'); gr.addColorStop(1, '#ff8a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.font = 'bold 28px monospace'; g.fillText('LVL 99', 20, 40); g.fillStyle = '#3cbf5a'; g.fillRect(0, h - 30, w, 30); });
rbox(.06, .5, .85, blackM, 5.68, FU + 1.15, -.2, .02); const scrM = SM('#ffffff', { map: scrTex, emissive: '#ffffff', emissiveMap: scrTex, emissiveIntensity: .5 }); const scr = plane(.78, .44, scrM, G); scr.position.set(5.645, FU + 1.15, -.2); scr.rotation.y = -PI / 2;
cyl(.03, .03, .2, blackM, 5.68, FU + .85, -.2, 6);
const gchair = new THREE.Group(); gchair.position.set(4.7, FU, -.2); gchair.rotation.y = -PI / 2 + .3; G.add(gchair);
rbox(.5, .1, .5, SM('#e0303a'), 0, .5, 0, .04, gchair); rbox(.5, .8, .1, SM('#e0303a'), 0, .95, -.24, .05, gchair); rbox(.3, .12, .03, SM('#1a1a24'), 0, 1.2, -.19, .02, gchair); cyl(.03, .03, .42, darkM, 0, .25, 0, 8, gchair); cyl(.28, .28, .03, darkM, 0, .04, 0, 5, gchair);
rbox(.3, .04, 1.4, furnM, 5.65, FU + 1.85, -.2, .01); for (let i = 0; i < 4; i++) { const tr = cyl(.06, .08, .14 + i * .03, SM('#ffcf3a', { metalness: .6, roughness: .3 }), 5.65, FU + 1.95 + i * .015, -.7 + i * .3, 10); tr.scale.y = 1; }
// dresser, rug, dumbbell, sneakers, plant, bedroom pendant
rbox(1.1, .9, .5, SM('#ffb03a'), 4.3, FU + .45, 3.5, .03); for (let i = 0; i < 3; i++) rbox(1.0, .24, .02, SM('#ff9a2a'), 4.3, FU + .17 + i * .28, 3.25, .01);
const rugTex = TX(256, 256, (g, w, h) => { const c = ['#7a2d6e', '#e0603a', '#2a9a8a', '#ffcf5a', '#5a2a7a', '#e0603a']; for (let i = 0; i < c.length; i++) { g.fillStyle = c[i]; g.beginPath(); g.arc(w / 2, h / 2, w / 2 * (1 - i / c.length), 0, PI * 2); g.fill(); } });
{ const rug = add(new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), SM('#ffffff', { map: rugTex })), G, false); rug.rotation.x = -PI / 2; rug.position.set(3, FU + .01, .8); rug.receiveShadow = true; }
const db = new THREE.Group(); db.position.set(4.4, FU + .06, 1.6); G.add(db); cyl(.015, .015, .3, steelM, 0, 0, 0, 6, db).rotation.z = PI / 2; for (const s of [-1, 1]) cyl(.06, .06, .05, blackM, s * .13, 0, 0, 10, db).rotation.z = PI / 2;
for (const s of [0, 1]) rbox(.12, .1, .28, SM('#3ad0c0'), .6 + s * .16, FU + .05, 2.9 + s * .05, .04);
cyl(.16, .12, .3, SM('#e07040'), .45, FU + .15, 3.4, 12); { const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), SM('#3a9a4a', { flatShading: true })); pl.position.set(.45, FU + .6, 3.4); pl.scale.y = 1.3; add(pl); }
const bPend = new THREE.Group(); bPend.position.set(2.2, CU, -.6); gCeilU.add(bPend); cyl(.008, .008, .5, darkM, 0, -.25, 0, 4, bPend);
add(new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 8, 0, PI * 2, 0, PI / 2), SM('#3ad0c0', { side: THREE.DoubleSide })), bPend).position.y = -.5;
const bBulbM = SM('#fff2c0', { emissive: '#ffcf70', emissiveIntensity: 0 }); add(new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), bBulbM), bPend).position.y = -.52;
const bLight = new THREE.PointLight('#ffc070', 0, 8, 1.6); bLight.position.set(0, -.7, 0); bPend.add(bLight);
const hLight = new THREE.PointLight('#ffd8a0', 0, 7, 1.6); hLight.position.set(-3.5, CG - .45, .5); G.add(hLight);
const hDomeM = SM('#fff2d0', { emissive: '#ffd890', emissiveIntensity: 0 }); add(new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 8, 0, PI * 2, 0, PI / 2), hDomeM)).rotation.x = PI; G.children[G.children.length - 1].position.set(-3.5, CG, .5);
const bcur = SM('#e8a030', { side: THREE.DoubleSide }); for (const x of [3.45, 5.15]) WB(x - .14, FU + .8, -3.78, x + .14, FU + 2.35, -3.72, bcur);
// floor crack decal + dent (bedroom)
const fCrack = noOL(floorP(-1.4, 1.4, -1.4, 1.4, 0, crackM(), G)); fCrack.renderOrder = 2;
const dentM = new THREE.MeshBasicMaterial({ map: core.glowTex, color: '#2a1408', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
const dent = noOL(floorP(-1, 1, -1, 1, 0, dentM, G));

// ======================= FALLBACK SKY + GROUND (only when no town is linked) =======================
const solo = new THREE.Group(); G.add(solo);
const skyTex = TX(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fe6'); gr.addColorStop(.45, '#93ccff'); gr.addColorStop(.5, '#e9f6ff'); gr.addColorStop(1, '#8aa2b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const soloSky = noOL(new THREE.Mesh(new THREE.SphereGeometry(150, 24, 12), flat({ map: skyTex, side: THREE.BackSide, depthWrite: false }))); soloSky.renderOrder = -20; solo.add(soloSky);
const soloGround = add(new THREE.Mesh(new THREE.CircleGeometry(140, 32), SM('#6ab04a')), solo); soloGround.rotation.x = -PI / 2; soloGround.position.y = -.01; soloGround.castShadow = false;

// ======================= MOODS =======================
const MOODS = {
  morning: { keyDir: [7, 3.2, 6], keyCol: '#ffc07a', keyI: 3.0, hemiSky: '#a8b0f0', hemiGround: '#4a3030', hemi: .42, rimA: '#ffb36b', rimAI: 1.1, rimB: '#8fb6ff', rimBI: .9, exp: 1.02, con: 1.2, sat: 1.18, tint: [1.03, 1, .97], vig: .32, env: .18, shadowR: 10, bloomS: .32 },
  day: { keyDir: [-5, 8, 7], keyCol: '#fff2dc', keyI: 3.1, hemiSky: '#c6d6ff', hemiGround: '#6a5040', hemi: .55, rimA: '#ffd0a0', rimAI: .9, rimB: '#9fd0ff', rimBI: .9, exp: 1.03, con: 1.18, sat: 1.16, tint: [1, 1, 1], vig: .26, env: .28, shadowR: 10, bloomS: .25 },
  golden: { keyDir: [-9, 3.4, 5], keyCol: '#ff9a4a', keyI: 3.3, hemiSky: '#b090e0', hemiGround: '#4a2a2a', hemi: .34, rimA: '#ff8a4a', rimAI: 1.5, rimB: '#9a7bff', rimBI: 1.3, exp: 1.0, con: 1.24, sat: 1.24, tint: [1.06, .97, .92], vig: .38, env: .14, shadowR: 10, bloomS: .42 },
  night: { keyDir: [4, 7, 5], keyCol: '#7f96ff', keyI: 1.0, hemiSky: '#3040a0', hemiGround: '#140a1c', hemi: .16, rimA: '#ff6fd0', rimAI: 1.5, rimB: '#40e0ff', rimBI: 1.5, exp: .95, con: 1.26, sat: 1.1, tint: [.86, .92, 1.14], vig: .46, env: .08, shadowR: 10, bloomS: .6 },
};
const LAMPS = { morning: .35, day: .15, golden: .6, night: 1 };

// ======================= ANCHORS / CAMS =======================
const anchors = {
  bed: W(2, mTopLocal(2, -2.8), -2.8), bedEdge: W(BX1 + .05, FU + .52, -2.6), bedroomFloor: W(3, FU, .8), holeCeil: W(3, CU, .8), holeRoof: W(3, WTOP + (RIDGE - WTOP) * (1 - .8 / 4), .8),
  bedroomDoor: W(.4, FU, -3.25), stairTop: W(-1.3, FU, -3.2), stairBottom: W(STX - .25, FG, -3.2), hallDoorIn: W(-3.8, FG, 3.2), frontDoorOut: W(-3.8, FG, 4.6),
  porch: W(-3.8, FG, 4.9), porchHole: W(PH.x, FG, PH.z), porchStep: W(-3.8, 0, 6.6), kitchenFloor: W(.8, FG, 1.4), waffle: W(.2, FG + .05, 1.6), stoveFront: W(2.0, FG, -2.75),
  pan: W(1.8, FG + .99, KZ + KD / 2 + .15), table: W(2.4, FG + .79, 1.2), tableSeat: W(2.4, FG, 2.0), fridge: W(5.4, FG, -2.7), backDoorOut: W(-.75, 0, -4.8), backyard: W(0, 0, -9),
  chimneyTop: W(CHX, chimTop + .12, CHZ), roofRidge: W(0, RIDGE + .12, 0), roofFront: W(-1, WTOP + (RIDGE - WTOP) * .5, 2),
};
const cams = {
  dollhouse: { pos: W(.5, 4.2, 17), look: W(0, 3.2, 0), fov: 40 }, dollhouseHigh: { pos: W(-2, 11, 15), look: W(0, 3, 0), fov: 40 }, topDown: { pos: W(0, 22, 3), look: W(0, 3, 0), fov: 40 },
  bedroomWide: { pos: W(3.7, FU + 1.8, 1.9), look: W(1.9, FU + .45, -2.6), fov: 50 }, bedroomLow: { pos: W(3.8, FU + .35, 1.5), look: W(2, FU + 1.0, -2.8), fov: 46 }, bedCrane: { pos: W(2, CU - .2, .5), look: W(2, FU + .6, -2.6), fov: 45 },
  kitchenWide: { pos: W(5.4, FG + 1.9, 3.5), look: W(1.6, FG + .9, -1.6), fov: 52 }, kitchenDolly: { pos: W(-1, FG + .5, 2.8), look: W(2.4, FG + .7, .2), fov: 44 },
  stairSide: { pos: W(-3.6, FG + 1.9, 2.8), look: W(-3.6, FG + 1.5, -3.2), fov: 55 }, stairDown: { pos: W(-1.3, FU + 1.6, -2.2), look: W(-5.2, FG + .4, -3.2), fov: 50 },
  hallDoor: { pos: W(-2.0, FG + 1.5, -1.8), look: W(-3.8, FG + 1.0, 3.8), fov: 50 }, porchWide: { pos: W(-1.0, 1.4, 10), look: W(-3.6, 1.5, 4.6), fov: 40 },
  exteriorFront: { pos: W(1, 3.0, 22), look: W(0, 4.0, 0), fov: 40 }, exteriorCorner: { pos: W(14, 6, 16), look: W(0, 4, 0), fov: 40 }, orbitCentre: { pos: W(0, 6, 20), look: W(0, 4.5, 0), fov: 40 },
};
const tmpS = new THREE.Vector3();

// ======================= STATE =======================
const cache = {}; const changed = (k, v) => { const s = JSON.stringify(v); if (cache[k] === s) return false; cache[k] = s; return true; };
let townRef = null, curView = 'auto';
const api = { group, origin, anchors, cams, mood: { ...MOODS.day }, fx: 'interiorWarm', walls,
  props: { frontDoor, backDoor, pan, pancake, bed: bedG, mattress: matt, chairs, table, fridge, stove, poster, walls } };
api.set = (p = {}) => { P = { ...DEF, ...p }; return api; };
api.link = (town) => { townRef = town; return api; };
api.stepAt = (i) => { const k = Math.max(0, Math.min(NST, i)); return k >= NST ? W(STX + NST * TREAD + .3, FU, (SZ0 + SZ1) / 2) : W(STX + (k + .5) * TREAD, FG + (k + 1) * RISE, (SZ0 + SZ1) / 2); };
api.mattTop = (x, z) => mTopLocal(x, z) + origin.y;
api.camState = (name) => { const c = cams[name]; return ctx.R.state(c.pos, c.look, c.fov); };
const lc = new THREE.Vector3(), cpos = new THREE.Vector3();
function setHidden(w, hide) { if (w.hidden === hide) return; w.hidden = hide; w.g.visible = !hide; }
function frameCam(camera) {
  camera.getWorldPosition(cpos); lc.copy(cpos).sub(origin); const v = curView;
  for (const k in walls) { const w = walls[k]; let hide = false;
    if (v === 'exterior') hide = false;
    else if (k === 'roof' || k === 'ceilU') hide = v === 'cutaway+roof' || (v === 'auto' && lc.y > CU - .2 && Math.abs(lc.x) < 30 && Math.abs(lc.z) < 30);
    else if (k === 'porchRoof') hide = v !== 'auto' ? v.startsWith('cutaway') : lc.z > 4 && lc.y > 1 && Math.abs(lc.x) < 12 && lc.z < 30 && walls.frontG.hidden;
    else if (v.startsWith('cutaway') && (k === 'frontG' || k === 'frontU')) hide = true;
    else if (v === 'auto') hide = tmpS.copy(lc).sub(w.p).dot(w.inN) < -.15 && (k.endsWith('U') ? lc.y > FU - 1.5 : lc.y < CG + 2.5) && Math.abs(lc.x) < 25 && Math.abs(lc.z) < 25;
    if (P.hide.includes(k)) hide = true; if (P.show.includes(k)) hide = false; setHidden(w, hide); }
  if (v === 'auto' && (walls.frontG.hidden || walls.backG.hidden || walls.leftG.hidden || walls.rightG.hidden)) { /* looking in from outside: both floors open on that side */ }
}
const prevOBR = scene.onBeforeRender;
scene.onBeforeRender = function (r, s, camera, rt) { prevOBR && prevOBR.call(this, r, s, camera, rt); if (group.visible) frameCam(camera); };

api.update = (t, fromLink = false) => {
  const p = P, m = MOODS[p.time] || MOODS.day; curView = fromLink ? (p.townView || 'exterior') : p.view; api.mood = { ...m }; api.fx = curView === 'exterior' ? (p.time === 'night' ? 'night' : 'exteriorDay') : 'interiorWarm';
  if (townRef && p.town && !fromLink) { townRef.group.visible = true; if (townRef.setTime) townRef.setTime(p.time); townRef.update(t, true); }
  solo.visible = !(townRef && (p.town || fromLink)); if (solo.visible) soloSky.material.color.set(p.time === 'night' ? '#1B2A5A' : p.time === 'golden' ? '#ffc8a0' : '#ffffff');
  const interior = curView !== 'exterior'; for (const o of [roofFront, roofBack, ceilMesh]) o.castShadow = !interior; slab.traverse(o => { if (o.isMesh) o.castShadow = !interior; });
  gRoof.traverse(o => { if (o.isMesh) o.castShadow = !interior; });
  const hk = Math.round(clamp(p.ceilHole) * 24) / 24, rk = Math.round(clamp(p.roofHole ?? p.ceilHole) * 24) / 24;
  if (changed('ceil', [hk, p.holeAt])) rebuildCeil(hk, ...p.holeAt);
  if (changed('roof', [rk, p.holeAt])) rebuildRoof(rk, ...p.holeAt);
  placeDebris(clamp(p.burst), p.holeAt[0], p.holeAt[1], Math.max(hk, rk));
  anchors.holeCeil.set(p.holeAt[0], CU, p.holeAt[1]).add(origin); anchors.holeRoof.set(p.holeAt[0], WTOP + (RIDGE - WTOP) * (1 - Math.abs(p.holeAt[1]) / 4), p.holeAt[1]).add(origin); anchors.bedroomFloor.set(p.holeAt[0], FU, p.holeAt[1]).add(origin);
  const pk = Math.round(clamp(p.porchHole) * 24) / 24; if (changed('porch', [pk])) rebuildPorch(pk); pit.visible = pk > .02;
  if (changed('bed', [p.bedSag, p.bedBreak, p.sagAt])) applyBed(p.bedSag, clamp(p.bedBreak), ...p.sagAt);
  anchors.bed.set(p.sagAt[0], mTopLocal(p.sagAt[0], p.sagAt[1]), p.sagAt[1]).add(origin);
  const fc = clamp(p.floorCrack); fCrack.visible = fc > .01; fCrack.material.alphaTest = 1 - Math.min(.98, fc * .98 + .01); fCrack.position.set(p.crackAt[0], FU + .012, p.crackAt[1]); fCrack.scale.setScalar(.6 + fc * .8);
  dent.visible = fc > .05; dentM.opacity = sstep(.1, .6, fc) * .75; dent.position.set(p.crackAt[0], FU + .008, p.crackAt[1]); dent.scale.setScalar(.5 + fc * .6);
  stepCracks.forEach((c, i) => { c.visible = (NST - 1 - i) < p.stairHits; c.material.alphaTest = .25; });
  frontDoor.rotation.y = clamp(p.door) * 1.75; backDoor.rotation.y = -clamp(p.backDoor) * 1.6;
  // kitchen 10G
  const ks = clamp(p.kitchenSag);
  { const tp = topMesh.geometry.attributes.position; for (let i = 0; i < tp.count; i++) { const x = topBase[i * 3], y = topBase[i * 3 + 1], z = topBase[i * 3 + 2]; tp.setXYZ(i, x, y - ks * .12 * (1 - (x / .85) ** 2) * (1 - .5 * (z / .52) ** 2), z); } tp.needsUpdate = true; topMesh.geometry.computeVertexNormals(); }
  ttop.position.y = .76 - ks * .28; for (const [l, x, z] of tlegs) { l.scale.y = 1 - ks * .38; l.position.set(x * (1 + ks * .15), .37 * (1 - ks * .38), z * (1 + ks * .15)); l.rotation.set(z * ks * .9, 0, -x * ks * .5); }
  chairs.forEach((c, i) => { c.scale.set(1 + ks * .2, 1 - ks * .45, 1 + ks * .2); });
  upDoors.forEach((d, i) => { d.rotation.x = -ks * (.5 + H(i) * .4); }); kCord.scale.y = 1 + ks * .6; kCord.position.y = -.5 * (1 + ks * .6); kShade.position.y = -1 - ks * .6;
  // pancake flip
  const f = clamp(p.flip), arc = 4 * f * (1 - f); pancake.position.set(0, .02 + arc * .7, 0); pancake.rotation.set(f * PI * 2, 0, 0);
  // lamps / glow
  const L = p.lamps ?? LAMPS[p.time] ?? .2; kLight.intensity = L * 3.2; bLight.intensity = L * 3.0; hLight.intensity = L * 1.6; kBulbM.emissiveIntensity = .4 + L * 2.2; bBulbM.emissiveIntensity = .4 + L * 2.2;
  bsShadeM.emissiveIntensity = p.time === 'night' ? 2.5 : L * .9;   /* R16 */ hDomeM.emissiveIntensity = .3 + L * 1.8; lampGl.material.emissiveIntensity = p.time === 'night' ? 2.2 : p.time === 'golden' ? .8 : 0;
  glassM.emissiveIntensity = p.time === 'night' ? 0 : 0;   /* R16: dark night window */ glassM.opacity = p.time === 'night' ? .35 : .22;
  burnM.emissiveIntensity = clamp(p.stove) * (1.6 + .25 * Math.sin(t * 9));
};
api.update(0);
return api;
}
