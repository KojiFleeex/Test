// OWNER face: eyes, brows, mouths on the head surface. Returns {eyes, mouth, MT, onHead, expr, shell, redraw, patchGeo}.
//
// HOW IT WORKS (v2, anime look)
//  - Eyes, brows, eye bags, veins, sweat and blush are painted into ONE canvas texture on a curved "face shell":
//    a mesh that hugs the ellipsoid head (planar front projection, canvas coords = head units, y up).
//    One layer => no z-fighting, nothing floats off the head, nothing is cut off when the camera orbits (~50 deg yaw).
//  - The shell repaints lazily in shell.onBeforeRender, only when the face state changed.
//  - The mouth is its own curved patch just above the shell (higher renderOrder). Mouth shapes stay a texture swap:
//    mouth.material.map = MT[k], k in X,S,O,W,L (same API as before).
//
// FIELDS anim.js already uses (same meaning; now invisible proxy Object3Ds that are read every frame):
//  eyes[i].g      group at the eye centre (tangent frame; not read for drawing)
//  eyes[i].eg     eg.scale.y = openness (0 closed .. 1 normal .. 1.3 wide). eg.visible=false => closed.
//  eyes[i].iris   iris.position.x/.y = gaze offset in head units (~ +-.03). NEW: iris.scale.x = iris size mult (1 = normal).
//  eyes[i].lid    lid.visible=true => closed eye (sleep curve)
//  eyes[i].brow   brow.position.y (default .17 above eye centre), brow.position.x (offset), brow.rotation.z (rad, CCW+),
//                 brow.scale.x (length mult)
//  eyes[i].sx     -1 = eye on the head's -x side, +1 = +x side
//
// NEW optional controls for ANIM (leave null/undefined => derived automatically from the fields above):
//  face.expr.tired  0/1  heavy slanted upper lids, iris pushed down (auto: open eye with openness < .86)
//  face.expr.shock  0..1 tiny pupils, wide sclera, sweat drop (auto: openness > 1.15 and not crazy)
//  face.expr.crazy  0..1 caffeine madness: small jittering irises, strong veins, red ring in iris
//                        (auto: openness > 1.15 AND mouth is L/W AND an iris x offset != 0)
//  face.expr.sweat  0..1 sweat drop on the temple (auto = shock); face.expr.sweatSide = -1|+1 (head side, default -1)
//  face.expr.veins  0..1 bloodshot strength (auto .45, crazy 1)
//  face.expr.bags   0..1 dark eye-ring strength (auto .85)
//  face.expr.shake  number: seed of the deterministic eye jitter in crazy mode (e.g. Math.floor(t*12))
//  face.expr.blush  0..1 pink cheek hatching
//  eyes[i].lidTilt  number: override lid slant (+ = inner end lower / grumpy-determined, - = sad)
//  face.expr.squeeze 0/1 (W04) closed eyes drawn as squeezed '> <' chevrons (pain/strain) instead of the sleep arc
//  face.expr.droop  0..1 (W04, gravity sag) lowers the iris and drags the outer lid corner down
//  face.redraw()    force a repaint (normally not needed)
//  face.patchGeo(cx, cy, w, h, off, nx, ny)  curved patch geometry on the head for extra decals
export default function build(ctx, rig) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const { head, surfZ, HR, FL, T } = rig;
const INK = '#1d1220';
function onHead(o, x, y, off) { const z = surfZ(x, y), n = V(x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2).normalize(); o.position.set(x, y, z).addScaledVector(n, off); o.lookAt(o.position.clone().add(n)); }
// curved patch on the head ellipsoid: planar (x,y) grid -> surface point + normal*off; uv linear in x,y
function patchGeo(cx, cy, w, h, off, nx = 24, ny = 24) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    let x = cx + (i / nx - .5) * w, y = cy + (j / ny - .5) * h;
    const r2 = (x / HR[0]) ** 2 + (y / HR[1]) ** 2; if (r2 > .9995) { const s = Math.sqrt(.9995 / r2); x *= s; y *= s; }
    const z = surfZ(x, y), n = V(x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2).normalize();
    pos.push(x + n.x * off, y + n.y * off, z + n.z * off); uv.push(i / nx, j / ny);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const decalMat = (map, po) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -po, polygonOffsetUnits: -po * 2 });

// ---------- face shell (canvas) ----------
const FW = HR[0] * 2, FH = HR[1] * 2, PX = 1500;                      // px per head unit
const cv = document.createElement('canvas'); cv.width = Math.round(FW * PX); cv.height = Math.round(FH * PX);
const g2 = cv.getContext('2d');
const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
const shell = new THREE.Mesh(patchGeo(0, 0, FW, FH, .0045, 56, 60), decalMat(tex, 2)); shell.renderOrder = 2; shell.userData.outline = false; shell.castShadow = false; head.add(shell);

const eyes = [-1, 1].map(sx => {
  const g = new THREE.Group(); const ex = sx * .145, ey = .035; onHead(g, ex, ey, .012); head.add(g);
  const eg = new THREE.Group(); g.add(eg);
  const iris = new THREE.Group(); eg.add(iris);
  const lid = new THREE.Group(); lid.visible = false; g.add(lid);
  const brow = new THREE.Group(); brow.position.set(0, .17, 0); g.add(brow);
  return { g, eg, iris, lid, brow, sx, cx: ex, cy: ey, lidTilt: undefined };
});
const expr = { tired: null, shock: null, crazy: null, sweat: null, veins: null, bags: null, shake: null, blush: null, sweatSide: -1, squeeze: 0, droop: 0 };

// ---------- mouth textures (unit coords: .30 x .19 head units, y up) ----------
const MW = .30, MH = .19, MPX = 1700;
const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); };
function drawMouth(g, kind) {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  const open = (path, teethTop, tongue) => {           // filled open mouth: dark inside, teeth band, tongue, ink rim
    path(); g.fillStyle = '#4a0f22'; g.fill();
    g.save(); path(); g.clip();
    if (teethTop != null) { g.fillStyle = '#fbf7f2'; g.fillRect(-.2, teethTop, .4, .2); }
    if (tongue) { g.fillStyle = '#e8566c'; ell(g, tongue[0], tongue[1], tongue[2], tongue[3]); g.fill(); g.fillStyle = 'rgba(255,170,180,.6)'; ell(g, tongue[0] - tongue[2] * .3, tongue[1] + tongue[3] * .4, tongue[2] * .3, tongue[3] * .22); g.fill(); }
    g.restore(); g.strokeStyle = INK; g.lineWidth = .011; path(); g.stroke();
  };
  if (kind === 'X') {   // flat, slightly crooked tired line
    g.lineWidth = .011; g.beginPath(); g.moveTo(-.055, .004); g.bezierCurveTo(-.02, .014, .02, -.006, .055, .006); g.stroke();
    g.lineWidth = .006; g.beginPath(); g.moveTo(.055, .006); g.lineTo(.064, -.004); g.stroke();
  }
  if (kind === 'S') {   // closed sip / smug smile with corner ticks
    g.lineWidth = .011; g.beginPath(); g.moveTo(-.06, .012); g.quadraticCurveTo(0, -.034, .06, .012); g.stroke();
    g.lineWidth = .006; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .056, .026); g.lineTo(s * .068, .0); g.stroke(); }
  }
  if (kind === 'O') open(() => { g.beginPath(); g.ellipse(0, 0, .038, .05, 0, 0, PI * 2); }, null, [0, -.045, .028, .022]);
  if (kind === 'W') open(() => {                       // wide open (shout / scream)
    g.beginPath(); g.moveTo(-.09, .0); g.bezierCurveTo(-.07, .05, .07, .05, .09, .0); g.bezierCurveTo(.1, -.06, .05, -.075, 0, -.07); g.bezierCurveTo(-.05, -.075, -.1, -.06, -.09, .0); g.closePath();
  }, .028, [0, -.075, .055, .03]);
  if (kind === 'L') {   // big D grin (laugh / caffeine madness)
    open(() => { g.beginPath(); g.moveTo(-.125, .045); g.bezierCurveTo(-.06, .025, .06, .025, .125, .045); g.bezierCurveTo(.11, -.06, .05, -.085, 0, -.085); g.bezierCurveTo(-.05, -.085, -.11, -.06, -.125, .045); g.closePath(); }, .012, [.01, -.085, .07, .04]);
    g.lineWidth = .007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .118, .062); g.quadraticCurveTo(s * .14, .05, s * .136, .03); g.stroke(); }
  }
}
const mouthTex = (kind) => core.canvasTex(Math.round(MW * MPX), Math.round(MH * MPX), (g, w, h) => { g.setTransform(MPX, 0, 0, -MPX, w / 2, h / 2); drawMouth(g, kind); });
const MT = {}; ['X', 'S', 'O', 'W', 'L'].forEach(k => { MT[k] = mouthTex(k); MT[k].wrapS = MT[k].wrapT = THREE.ClampToEdgeWrapping; });
const MCY = -.2;
const mouth = new THREE.Mesh(patchGeo(0, MCY, MW, MH, .0065, 20, 14), decalMat(MT.X, 4)); mouth.renderOrder = 3; mouth.userData.outline = false; mouth.castShadow = false; head.add(mouth);

// ---------- face painting ----------
function state() {
  const mk = Object.keys(MT).find(k => MT[k] === mouth.material.map) || '?';
  const E = eyes.map(e => {
    const closed = e.lid.visible || !e.eg.visible || e.eg.scale.y <= .12;
    return { closed, k: closed ? 0 : e.eg.scale.y, ix: e.iris.position.x, iy: e.iris.position.y, is: e.iris.scale.x, bx: e.brow.position.x, by: e.brow.position.y, br: e.brow.rotation.z, bs: e.brow.scale.x, tilt: e.lidTilt };
  });
  const wide = Math.max(...E.map(e => e.k));
  const moving = E.some(e => Math.abs(e.ix) > .004);
  const pick = (v, d) => (v == null ? d : v);
  const crazy = pick(expr.crazy, wide > 1.15 && (mk === 'L' || mk === 'W') && moving ? 1 : 0);
  const shock = pick(expr.shock, wide > 1.15 && !crazy ? 1 : 0);
  const half = E.filter(e => !e.closed).map(e => e.k);
  const tired = pick(expr.tired, half.length && Math.max(...half) < .86 ? 1 : 0);
  return { mk, E, crazy, shock, tired, sweat: pick(expr.sweat, shock), veins: pick(expr.veins, crazy ? 1 : .45), bags: pick(expr.bags, .85), shake: pick(expr.shake, 0), blush: pick(expr.blush, 0), squeeze: expr.squeeze || 0, droop: expr.droop || 0, sweatY: expr.sweatY || 0 };
}
function drawEye(g, e, s, i) {
  const { sx } = e, inner = -sx;                          // inner direction (toward nose) in x
  let jx = 0, jy = 0;
  if (s.crazy > 0) { const h = hash(i * 7.31 + s.shake * 3.7 + Math.sign(s.E[0].ix) * 1.3 + s.mk.charCodeAt(0)); jx = (h - .5) * .012 * s.crazy; jy = (hash(h * 91) - .5) * .008 * s.crazy; }
  const cx = e.cx + jx, cy = e.cy + jy;
  const st = s.E[i];
  const k = st.k, wideK = Math.max(0, k - 1);
  const asym = s.crazy ? 1 + (i ? -.08 : .12) * s.crazy : 1;               // manic: one eye bigger
  const rx = .092 * (1 + wideK * .35) * asym, ry = .104 * (1 + wideK * .75) * asym;
  // --- eye bags (dark rings) ---
  if (s.bags > 0) {
    g.save(); g.globalAlpha = s.bags;
    const by = cy - ry * .72;
    const grd = g.createRadialGradient(cx, by, .005, cx, by, rx * 1.2); grd.addColorStop(0, 'rgba(55,30,90,.75)'); grd.addColorStop(.6, 'rgba(75,45,115,.45)'); grd.addColorStop(1, 'rgba(90,60,130,0)');
    g.fillStyle = grd; ell(g, cx - inner * .006, by, rx * 1.15, ry * .62); g.fill();
    g.strokeStyle = 'rgba(58,32,80,.8)'; g.lineCap = 'round';
    g.lineWidth = .005; g.beginPath(); g.ellipse(cx - inner * .008, cy - ry * .2, rx * .9, ry * 1.0, 0, PI * 1.25, PI * 1.72); g.stroke();
    g.restore();
  }
  g.lineCap = g.lineJoin = 'round';
  if (st.closed && s.squeeze) {   // W04: squeezed shut '> <' (inner tip points to the nose)
    g.strokeStyle = INK; g.lineWidth = .017;
    g.beginPath(); g.moveTo(cx - inner * rx * .85, cy + ry * .5); g.lineTo(cx + inner * rx * .55, cy - .004); g.lineTo(cx - inner * rx * .85, cy - ry * .45); g.stroke();
    return;
  }
  if (st.closed) {   // sleeping: downward arc + lash flick
    g.strokeStyle = INK; g.lineWidth = .014;
    g.beginPath(); g.moveTo(cx - rx * .95, cy - .005); g.quadraticCurveTo(cx, cy - ry * .55, cx + rx * .95, cy - .005); g.stroke();
    const ox = cx - inner * rx * .95; g.lineWidth = .008; g.beginPath(); g.moveTo(ox, cy - .005); g.lineTo(ox - inner * .022, cy + .012); g.stroke();
    return;
  }
  // --- visible eye region: ellipse clipped by upper lid line ---
  const tilt = st.tilt != null ? st.tilt : (s.tired && k < 1 ? .22 : 0);
  const lidAt = (x) => {                                    // upper lid y (only when k<1)
    const u = (x - cx) / rx, ui = u * inner;               // ui=+1 at inner corner
    return cy + ry * (1 - 2 * (1 - k) * .86) - tilt * ui * ry * .5 + .08 * ry * (1 - u * u) - s.droop * Math.max(0, -ui) * ry * .35;
  };
  const N = 48, xs = []; for (let j = 0; j <= N; j++) xs.push(cx - rx * 1.02 + (j / N) * rx * 2.04);
  g.save(); ell(g, cx, cy, rx, ry); g.clip();
  if (k < 1) { g.beginPath(); g.moveTo(xs[0], cy - ry * 2); xs.forEach(x => g.lineTo(x, lidAt(x))); g.lineTo(xs[N], cy - ry * 2); g.closePath(); g.clip(); }
  // sclera (slightly pink, bloodshot)
  g.fillStyle = '#fff4f2'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const pinkG = g.createRadialGradient(cx, cy, rx * .3, cx, cy, rx * 1.05); pinkG.addColorStop(0, 'rgba(255,200,200,0)'); pinkG.addColorStop(1, `rgba(240,120,130,${.25 + .35 * s.veins})`);
  g.fillStyle = pinkG; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  if (s.veins > 0) {
    g.strokeStyle = `rgba(215,40,55,${.25 + .45 * s.veins})`;
    for (let v = 0; v < 7; v++) {                          // thin curvy veins from the rim inward, one fork each
      const a = (v / 7) * PI * 2 + .3 + hash(v + i * 13) * .5, r1 = .62 + hash(v * 3 + i) * .15, bend = (hash(v * 5 + i) - .5) * .5;
      const P = (r, da) => [cx + Math.cos(a + da) * rx * r, cy + Math.sin(a + da) * ry * r];
      g.lineWidth = .0018; g.beginPath(); g.moveTo(...P(1.02, 0)); g.quadraticCurveTo(...P((1 + r1) / 2, bend * .4), ...P(r1, bend * .2)); g.stroke();
      g.lineWidth = .0012; g.beginPath(); g.moveTo(...P(.86, bend * .25)); g.lineTo(...P(.78, bend * .25 + .18)); g.stroke();
    }
  }
  // iris: dark top -> bright bottom (anime), ink rim
  const irisBase = s.shock ? lerp(.056, .026, s.shock) : s.crazy ? lerp(.056, .04, s.crazy) : .056;
  const ir = irisBase * (st.is || 1) * (1 + wideK * .1);
  const ix = cx + st.ix + jx * .6, iy = cy + st.iy - (k < 1 ? ry * (1 - k) * .25 : 0) - s.droop * ry * .18;
  const irG = g.createLinearGradient(0, iy + ir, 0, iy - ir); irG.addColorStop(0, '#5e0712'); irG.addColorStop(.45, '#c4121f'); irG.addColorStop(1, '#ff4a3d');
  g.fillStyle = irG; ell(g, ix, iy, ir * .92, ir); g.fill();
  g.fillStyle = 'rgba(255,150,120,.5)'; ell(g, ix, iy - ir * .5, ir * .58, ir * .3); g.fill();
  g.strokeStyle = '#3a0610'; g.lineWidth = .0045; ell(g, ix, iy, ir * .92, ir); g.stroke();
  // pupil
  const pr = ir * (s.shock ? .42 : s.crazy ? .38 : .44);
  g.fillStyle = '#16070c'; ell(g, ix, iy + ir * .02, pr * .85, pr * 1.05); g.fill();
  if (s.crazy > .3) { g.strokeStyle = 'rgba(255,110,90,.9)'; g.lineWidth = .0025; ell(g, ix, iy, ir * .66, ir * .7); g.stroke(); }
  // highlights
  g.fillStyle = '#ffffff'; const hs = s.shock ? .7 : 1;
  ell(g, ix - ir * .38, iy + ir * .42, ir * .3 * hs + .004, ir * .24 * hs + .003); g.fill();
  ell(g, ix + ir * .4, iy - ir * .4, ir * .12 + .002, ir * .12 + .002); g.fill();
  // shadow cast by the upper lid
  const topY = k >= 1 ? cy + ry : lidAt(cx);
  const shG = g.createLinearGradient(0, topY, 0, topY - ry * .45); shG.addColorStop(0, 'rgba(70,40,90,.55)'); shG.addColorStop(1, 'rgba(70,40,90,0)');
  g.fillStyle = shG; g.fillRect(cx - rx, topY - ry * .45, rx * 2, ry * .5);
  g.restore();
  // --- ink: thin lower line, thick upper lid line, lash wing ---
  g.strokeStyle = INK;
  g.lineWidth = .0055; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, PI * (k >= 1 ? .99 : 1.08), PI * (k >= 1 ? 2.01 : 1.92)); g.stroke();
  g.lineWidth = .016;
  let ox, oy;
  if (k >= 1) {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, PI * .02, PI * .98); g.stroke();
    const ao = inner > 0 ? PI * .98 : PI * .02; ox = cx + Math.cos(ao) * rx; oy = cy + Math.sin(ao) * ry;
  } else {
    const pts = xs.filter(x => { const y = lidAt(x); return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0; });
    if (pts.length > 1) { g.beginPath(); pts.forEach((x, j) => j ? g.lineTo(x, lidAt(x)) : g.moveTo(x, lidAt(x))); g.stroke(); }
    g.lineWidth = .009;
    for (const x of [pts[0], pts[pts.length - 1]]) { if (x == null) continue; const y = lidAt(x); const a0 = Math.atan2((y - cy) / ry, (x - cx) / rx); const left = x < cx; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, a0, left ? PI * 1.08 : -PI * .08, !left); g.stroke(); }
    ox = inner > 0 ? pts[0] : pts[pts.length - 1]; if (ox == null) ox = cx - inner * rx; oy = lidAt(ox);
  }
  const out = -inner;
  g.fillStyle = INK; g.beginPath(); g.moveTo(ox - out * .012, oy + .007); g.quadraticCurveTo(ox + out * .02, oy + .012, ox + out * .036, oy + .024); g.lineTo(ox + out * .012, oy - .007); g.closePath(); g.fill();
  g.lineWidth = .006; g.beginPath(); g.moveTo(ox, oy - .003); g.lineTo(ox + out * .028, oy - .008); g.stroke();
}
function drawBrow(g, e, s, i) {
  const st = s.E[i], inner = -e.sx;
  g.save(); g.translate(e.cx + st.bx + inner * .004, e.cy + st.by); g.rotate(st.br - inner * .08); g.scale(st.bs || 1, 1);
  // tapered, angular brow: thick inner end, kink, thin outer tip (u = +1 is the inner end)
  const P = [[1, -.02], [1.03, .026], [.2, .043], [-.7, .024], [-1.12, -.01], [-.66, .0], [.15, .0]];
  g.fillStyle = INK; g.beginPath(); P.forEach(([u, y], j) => { const x = u * inner * .1; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
  g.restore();
}
function drawSweat(g, a, side, ph = 0) {   // R2: ph 0..1 = the drop runs down the temple (stretches while sliding), then a new one forms
  const x = .285 * side + .02 * side * ph, y = .22 - .24 * ph, r = .03 * (.55 + .45 * Math.min(1, ph * 4));
  a *= ph > .85 ? (1 - ph) / .15 : 1;
  g.save(); g.globalAlpha = a; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y + r * 2.1); g.bezierCurveTo(x + r * .3, y + r, x + r, y + r * .2, x + r, y - r * .2); g.arc(x, y - r * .2, r, 0, PI, true); g.bezierCurveTo(x - r, y + r * .2, x - r * .3, y + r, x, y + r * 2.1); g.closePath();
  g.fillStyle = '#9fe3ff'; g.fill(); g.strokeStyle = '#1f3c66'; g.lineWidth = .006; g.stroke();
  g.fillStyle = '#ffffff'; ell(g, x - r * .4, y - r * .1, r * .22, r * .38); g.fill();
  g.restore();
}
function drawBlush(g, a) {
  g.save(); g.globalAlpha = a; g.strokeStyle = '#e8506e'; g.lineWidth = .005; g.lineCap = 'round';
  for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const x = sx * .2 + (j - 1) * .018; g.beginPath(); g.moveTo(x + .01, -.06); g.lineTo(x - .006, -.09); g.stroke(); }
  g.restore();
}
let lastKey = '';
function paint(force) {
  const s = state(); const key = JSON.stringify(s);
  if (!force && key === lastKey) return; lastKey = key;
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, cv.width, cv.height);
  g2.setTransform(PX, 0, 0, -PX, cv.width / 2, cv.height / 2);
  if (s.blush) drawBlush(g2, s.blush);
  eyes.forEach((e, i) => drawEye(g2, e, s, i));
  eyes.forEach((e, i) => drawBrow(g2, e, s, i));
  if (s.sweat > 0) drawSweat(g2, s.sweat, expr.sweatSide || -1, s.sweatY);
  tex.needsUpdate = true;
}
shell.onBeforeRender = () => paint(false);
paint(true);
const redraw = () => paint(true);
  return { eyes, mouth, MT, onHead, expr, shell, redraw, patchGeo };
}
