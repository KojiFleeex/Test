// Dr. Nutmeg — brown owl scientist (~1.3 m incl. ear tufts). OWNER: CHARS2.
// Same look as Zed: MeshToonMaterial with the 2-step hard gradient, face painted on canvas shells that hug the head,
// thick ink outlines come from the engine (every opaque mesh is outlined).
//
// build(ctx) -> { root, pose(p, t), info:{height, headY}, rig }
//   rig: { torso, head, arms, stick, handPos(i) }  (handPos(0|1) -> world Vector3 of the right|left hand after pose)
//
// pose(p, t) — pure function of (p, t), call every frame. All fields optional:
//   pos [x,y,z] world feet position        rotY  rad (0 = faces +z)
//   gesture  'idle' | 'explain' | 'point' | 'smug' | 'turn_dial'          (default 'idle')
//   gT       seconds since the gesture started -> arms spring in with overshoot (omit = already settled)
//   point    [x,y,z] world target for the pointer stick (gesture 'point'; head turns toward it)
//   dial     [x,y,z] world point the right feather-hand grabs (gesture 'turn_dial'); dialTurn rad = hand twist
//   stick    true/false  show the pointer stick (default: true for explain/point, false otherwise)
//   eyes     'open' | 'half' | 'closed' | 'wide'      (open blinks automatically unless blink:false)
//   brow     undefined | 'smug' | 'raised' | 'angry' | 'worried'
//   gaze     [x,y] -1..1 iris offset (+x = her left = screen right when facing camera, +y up); head follows a little
//   mouth    'X' (closed) | 'S' (smug smirk) | 'O' | 'W' (wide/shout) | 'L' (laugh)   or  talk:true (beak flap on twos)
//   headTilt rad roll of the head (+ = tilt to her left)    headNod rad (+ = chin down)
//   bob      0..1 idle bounce amount (default .5)     lean rad forward lean (default 0)
//   sweat    0..1 sweat drop on the temple             blush 0..1
// Motion is quantised on twos (12 fps); head, ear tufts and arms follow through with a small lag/overshoot.

// ======================================================================================================
// Shared toon kit (also imported by body.js): materials, skinned 2-bone limbs + IK, glove/feather hands,
// curved face patches (raycast onto any mesh), painted toon eyes / brows / mouths.
// ======================================================================================================
export function toonKit(core) {
const { THREE, V, clamp, lerp, hash } = core; const PI = Math.PI;
const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const T = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const INK = '#1d1220';
const v2 = (pts) => pts.map(([r, y]) => new THREE.Vector2(r, y));
const lathe = (pts, seg = 32, a0 = 0, al = PI * 2) => new THREE.LatheGeometry(v2(pts), seg, a0, al);
function mesh(par, g, m, p = [0, 0, 0], s = [1, 1, 1], r) { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = true; par.add(o); return o; }
const foldTex = (stroke, draw) => { const t = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = stroke; g.lineCap = 'round'; g.lineWidth = 7; draw(g, w, h); }); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const crv = (g, pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.stroke(); };
// overshoot spring 0 -> 1 (pure function of elapsed seconds)
const spring = (x, w = 13, z = 5.5) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(w * x);
const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;

// ---- skinned limb: one lathe tube over two bones (no visible elbow joint) ----
function skinLimb(par, root, prof, L1, L2, mat, seg = 22) {
  const g = lathe(prof, seg), p = g.attributes.position, si = [], sw = [];
  for (let i = 0; i < p.count; i++) { const w = THREE.MathUtils.smoothstep(p.getY(i), L1 - .06, L1 + .06); si.push(0, 1, 0, 0); sw.push(1 - w, w, 0, 0); }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const up = new THREE.Bone(), lo = new THREE.Bone(); lo.position.y = L1; par.add(up); par.add(lo);
  const sm = new THREE.SkinnedMesh(g, mat); sm.castShadow = true; sm.frustumCulled = false; par.add(sm);
  root.updateMatrixWorld(true); sm.bind(new THREE.Skeleton([up, lo]));
  return { sm, up, lo, L1, L2 };
}
const _m = new THREE.Matrix4(), _x = V(0, 0, 0), _z = V(0, 0, 0);
const orient = (o, dir, n) => { _x.copy(n).addScaledVector(dir, -n.dot(dir)).normalize(); _z.crossVectors(_x, dir); _m.makeBasis(_x, dir, _z); o.quaternion.setFromRotationMatrix(_m); };
// 2-bone IK in the limb parent's space. s = root joint, tgt = end point, pole = direction the middle joint bends to.
function ik(a, s, tgt, pole) {
  const LL = a.L1 + a.L2, d0 = tgt.clone().sub(s), d = clamp(d0.length(), .05, LL * .97), u = d0.normalize();
  const ca = (a.L1 * a.L1 + d * d - a.L2 * a.L2) / (2 * a.L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  let perp = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))); if (perp.lengthSq() < 1e-8) perp = V(0, 0, -1); perp.normalize();
  const n = V(0, 0, 0).crossVectors(u, perp).normalize();
  const e = s.clone().addScaledVector(u, a.L1 * ca).addScaledVector(perp, a.L1 * sa), h = s.clone().addScaledVector(u, d);
  a.up.position.copy(s); orient(a.up, e.clone().sub(s).normalize(), n);
  a.lo.position.copy(e); orient(a.lo, h.clone().sub(e).normalize(), n);
  return h;
}
// glove hand (Zed's design) in lo-space: forearm = +Y, palm faces -Z. grip -> fist around a stick along local X.
function glove(sx, grip, cuffCol, skin = '#f4f1ea', cr = .053) {
  const hm = T(skin), h = new THREE.Group();
  mesh(h, new THREE.CylinderGeometry(cr, cr * .95, .05, 18), T(cuffCol), [0, -.045, 0], [1, 1, .92]);
  mesh(h, new THREE.TorusGeometry(cr * .97, .011, 8, 20), T(cuffCol), [0, -.02, 0], [1, 1, .92], [PI / 2, 0, 0]);
  mesh(h, new THREE.SphereGeometry(1, 20, 14), hm, [0, .04, grip === 'ball' ? -.012 : 0], grip === 'ball' ? [.064, .066, .058] : [.062, .058, .044]);
  const fingers = [];
  [-.039, -.013, .013, .039].forEach((x, i) => { const len = i === 3 ? .85 : i === 0 ? .92 : 1;
    let f; if (grip === 'ball') { f = mesh(h, new THREE.SphereGeometry(1, 12, 10), hm, [x * 1.05, .085 - Math.abs(x) * .3, -.03], [.02, .024, .03]); }
    else if (grip) { f = mesh(h, new THREE.TorusGeometry(.064, .018, 8, 14, PI * 1.1 * len), hm, [x, .075, -.05]); f.rotation.y = PI / 2; f.rotateX(-.15); }
    else { const fg = new THREE.CapsuleGeometry(.0175, .05 * len, 6, 10); fg.translate(0, .025 * len + .01, 0);
      f = mesh(h, fg, hm, [x * .95, .07, -.006], [1, 1, .9], [-.3, 0, -(i - 1.5) * .16]); }
    fingers.push(f); });
  const thumbP = new THREE.Group(); thumbP.position.set(sx * .045, .03, -.03); h.add(thumbP);
  const th = mesh(thumbP, new THREE.CapsuleGeometry(.019, .05, 6, 10), hm, [sx * .01, .015, -.01]); th.rotation.set(-.6, 0, sx * -.9);
  if (grip === 'ball') { thumbP.position.set(sx * .03, .05, -.05); th.rotation.set(-.2, 0, sx * -1.3); }
  return { h, thumb: thumbP, fingers };
}
// curved patch that hugs `src` (a mesh in the same parent): planar (x,y) grid shot along -z onto the mesh, + normal*off
function patchOn(src, cx, cy, w, h, off, nx = 40, ny = 40) {
  src.updateMatrix(); const g0 = src.geometry.clone().applyMatrix4(src.matrix);
  const m = new THREE.Mesh(g0, new THREE.MeshBasicMaterial()); m.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(), dir = V(0, 0, -1), pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x0 = cx + (i / nx - .5) * w, y0 = cy + (j / ny - .5) * h; let hit = null;
    for (let k = 1; k > .2 && !hit; k *= .97) { rc.set(V(cx + (x0 - cx) * k, cy + (y0 - cy) * k, 10), dir); hit = rc.intersectObject(m, false)[0]; }
    if (!hit) { pos.push(cx, cy, 0); uv.push(i / nx, j / ny); continue; }
    const n = hit.face.normal; pos.push(hit.point.x + n.x * off, hit.point.y + n.y * off, hit.point.z + n.z * off); uv.push(i / nx, j / ny);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g0.dispose(); return g;
}
// bake a planar front painting (canvas in surface units over rect [cx,cy,w,h]) into geo's own UV space -> lit by the
// mesh's toon material itself (no decal shading mismatch). Texels whose surface point faces away (n.z<=0) get `base`.
function bakeFront(geo, rect, base, draw, size = 1024, px = 1000, drawBack = null) {
  const [cx, cy, w, h] = rect, P = canvasRect(cx, cy, w, h, px, draw), PW = P.cv.width, PH = P.cv.height, src = P.g.getImageData(0, 0, PW, PH).data;
  const srcB = drawBack ? canvasRect(cx, cy, w, h, px, drawBack).g.getImageData(0, 0, PW, PH).data : null;
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, size, size);
  const img = g.getImageData(0, 0, size, size), d = img.data;
  const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, ix = geo.index ? geo.index.array : [...Array(pos.count).keys()];
  for (let f = 0; f < ix.length; f += 3) {
    const a = ix[f], b = ix[f + 1], c = ix[f + 2];
    if (!srcB && nor.getZ(a) <= 0 && nor.getZ(b) <= 0 && nor.getZ(c) <= 0) continue;
    const ua = uv.getX(a) * size, va = (1 - uv.getY(a)) * size, ub = uv.getX(b) * size, vb = (1 - uv.getY(b)) * size, uc = uv.getX(c) * size, vc = (1 - uv.getY(c)) * size;
    const den = (vb - vc) * (ua - uc) + (uc - ub) * (va - vc); if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ua, ub, uc)) - 1), x1 = Math.min(size - 1, Math.ceil(Math.max(ua, ub, uc)) + 1);
    const y0 = Math.max(0, Math.floor(Math.min(va, vb, vc)) - 1), y1 = Math.min(size - 1, Math.ceil(Math.max(va, vb, vc)) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x + .5, qy = y + .5, l1 = ((vb - vc) * (qx - uc) + (uc - ub) * (qy - vc)) / den, l2 = ((vc - va) * (qx - uc) + (ua - uc) * (qy - vc)) / den, l3 = 1 - l1 - l2;
      if (l1 < -.03 || l2 < -.03 || l3 < -.03) continue;
      const nz = l1 * nor.getZ(a) + l2 * nor.getZ(b) + l3 * nor.getZ(c); if (nz <= 0 && !srcB) continue;
      const S0 = nz > 0 ? src : srcB;
      let X = l1 * pos.getX(a) + l2 * pos.getX(b) + l3 * pos.getX(c), Y = l1 * pos.getY(a) + l2 * pos.getY(b) + l3 * pos.getY(c); if (nz <= 0) X = -X;
      const sx = Math.floor((X - cx + w / 2) * px), sy = Math.floor((cy + h / 2 - Y) * px); if (sx < 0 || sy < 0 || sx >= PW || sy >= PH) continue;
      const si = (sy * PW + sx) * 4, al = S0[si + 3] / 255; if (!al) continue; const di = (y * size + x) * 4;
      for (let k = 0; k < 3; k++) d[di + k] = d[di + k] * (1 - al) + S0[si + k] * al;
    }
  }
  g.putImageData(img, 0, 0); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
const decalMat = (map, po) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -po, polygonOffsetUnits: -po * 2 });
const toonDecal = (map, po) => T('#ffffff', { map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -po, polygonOffsetUnits: -po * 2 });
// canvas whose coordinates are surface units (x right, y up) over rect [cx,cy,w,h]
function canvasRect(cx, cy, w, h, px, draw) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const paint = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(px, 0, 0, -px, (w / 2 - cx) * px, (h / 2 + cy) * px); fn(g); tex.needsUpdate = true; };
  if (draw) paint(draw);
  return { cv, g, tex, paint };
}
const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); };
// ---- painted toon eye (Zed's construction, minus the caffeine damage) ----
// E: {cx, cy, rx, ry, sx}; st: {k (0 closed..1..1.3 wide), ix, iy, tilt, happy, shock}; sty: {iris:[dark,mid,light], rim, ir, pupil}
function drawEye(g, E, st, sty) {
  const { sx } = E, inner = -sx, cx = E.cx, cy = E.cy, sc = E.rx / .092; const k = st.k;
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  if (st.happy) {   // ^ ^ squint (laughing)
    g.lineWidth = .016 * sc; g.beginPath(); g.moveTo(cx - E.rx * .9, cy - E.ry * .25); g.quadraticCurveTo(cx, cy + E.ry * .75, cx + E.rx * .9, cy - E.ry * .25); g.stroke(); return;
  }
  if (k <= .12) {
    g.lineWidth = .015 * sc; g.beginPath(); g.moveTo(cx - E.rx * .95, cy - .005); g.quadraticCurveTo(cx, cy - E.ry * .55, cx + E.rx * .95, cy - .005); g.stroke();
    const ox = cx - inner * E.rx * .95; g.lineWidth = .008 * sc; g.beginPath(); g.moveTo(ox, cy - .005); g.lineTo(ox - inner * .022 * sc, cy + .012 * sc); g.stroke(); return;
  }
  const wideK = Math.max(0, k - 1), rx = E.rx * (1 + wideK * .3), ry = E.ry * (1 + wideK * .6), tilt = st.tilt || 0;
  const lidAt = (x) => { const u = (x - cx) / rx, ui = u * inner; return cy + ry * (1 - 2 * (1 - k) * .86) - tilt * ui * ry * .5 + .08 * ry * (1 - u * u); };
  const N = 40, xs = []; for (let j = 0; j <= N; j++) xs.push(cx - rx * 1.02 + (j / N) * rx * 2.04);
  g.save(); ell(g, cx, cy, rx, ry); g.clip();
  if (k < 1) { g.beginPath(); g.moveTo(xs[0], cy - ry * 2); xs.forEach(x => g.lineTo(x, lidAt(x))); g.lineTo(xs[N], cy - ry * 2); g.closePath(); g.clip(); }
  g.fillStyle = '#fffaf4'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const sh = g.createRadialGradient(cx, cy, rx * .45, cx, cy, rx * 1.05); sh.addColorStop(0, 'rgba(200,190,230,0)'); sh.addColorStop(1, 'rgba(150,140,200,.35)'); g.fillStyle = sh; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const ir = sty.ir * sc * (st.shock ? .55 : 1) * (1 + wideK * .1);
  const ix = cx + st.ix * sc, iy = cy + st.iy * sc - (k < 1 ? ry * (1 - k) * .25 : 0);
  const irG = g.createLinearGradient(0, iy + ir, 0, iy - ir); irG.addColorStop(0, sty.iris[0]); irG.addColorStop(.45, sty.iris[1]); irG.addColorStop(1, sty.iris[2]);
  g.fillStyle = irG; ell(g, ix, iy, ir * .92, ir); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)'; ell(g, ix, iy - ir * .5, ir * .58, ir * .3); g.fill();
  g.strokeStyle = sty.rim; g.lineWidth = .0045 * sc; ell(g, ix, iy, ir * .92, ir); g.stroke();
  const pr = ir * (st.shock ? .5 : sty.pupil); g.fillStyle = '#120a0c'; ell(g, ix, iy + ir * .02, pr * .85, pr * 1.05); g.fill();
  g.fillStyle = '#ffffff'; const hs = st.shock ? .7 : 1;
  ell(g, ix - ir * .38, iy + ir * .42, ir * .3 * hs + .004 * sc, ir * .24 * hs + .003 * sc); g.fill();
  ell(g, ix + ir * .4, iy - ir * .4, ir * .12 + .002 * sc, ir * .12 + .002 * sc); g.fill();
  const topY = k >= 1 ? cy + ry : lidAt(cx);
  const shG = g.createLinearGradient(0, topY, 0, topY - ry * .45); shG.addColorStop(0, 'rgba(70,40,90,.5)'); shG.addColorStop(1, 'rgba(70,40,90,0)'); g.fillStyle = shG; g.fillRect(cx - rx, topY - ry * .45, rx * 2, ry * .5);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = .0055 * sc; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, PI * (k >= 1 ? .99 : 1.08), PI * (k >= 1 ? 2.01 : 1.92)); g.stroke();
  g.lineWidth = .016 * sc; let ox, oy;
  if (k >= 1) { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, PI * .02, PI * .98); g.stroke(); const ao = inner > 0 ? PI * .98 : PI * .02; ox = cx + Math.cos(ao) * rx; oy = cy + Math.sin(ao) * ry; }
  else {
    const pts = xs.filter(x => { const y = lidAt(x); return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0; });
    if (pts.length > 1) { g.beginPath(); pts.forEach((x, j) => j ? g.lineTo(x, lidAt(x)) : g.moveTo(x, lidAt(x))); g.stroke(); }
    g.lineWidth = .009 * sc;
    for (const x of [pts[0], pts[pts.length - 1]]) { if (x == null) continue; const y = lidAt(x); const a0 = Math.atan2((y - cy) / ry, (x - cx) / rx); const left = x < cx; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, a0, left ? PI * 1.08 : -PI * .08, !left); g.stroke(); }
    ox = inner > 0 ? pts[0] : pts[pts.length - 1]; if (ox == null) ox = cx - inner * rx; oy = lidAt(ox);
  }
  const out = -inner;
  g.fillStyle = INK; g.beginPath(); g.moveTo(ox - out * .012 * sc, oy + .007 * sc); g.quadraticCurveTo(ox + out * .02 * sc, oy + .012 * sc, ox + out * .036 * sc, oy + .024 * sc); g.lineTo(ox + out * .012 * sc, oy - .007 * sc); g.closePath(); g.fill();
}
// tapered brow, thick inner end. b: {dy, rot, s}. Positive rot lifts the inner end.
function drawBrow(g, E, b, col = INK, thick = 1) {
  const inner = -E.sx, sc = E.rx / .092;
  g.save(); g.translate(E.cx + inner * .004, E.cy + b.dy); g.rotate(inner * b.rot); g.scale(sc * (b.s || 1), sc * thick);
  const P = [[1, -.02], [1.03, .026], [.2, .043], [-.7, .024], [-1.12, -.01], [-.66, .0], [.15, .0]];
  g.fillStyle = col; g.beginPath(); P.forEach(([u, y], j) => { const x = u * inner * .1; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.restore();
}
function drawSweat(g, x, y, r, a = 1) {
  g.save(); g.globalAlpha = a; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y + r * 2.1); g.bezierCurveTo(x + r * .3, y + r, x + r, y + r * .2, x + r, y - r * .2); g.arc(x, y - r * .2, r, 0, PI, true); g.bezierCurveTo(x - r, y + r * .2, x - r * .3, y + r, x, y + r * 2.1); g.closePath();
  g.fillStyle = '#9fe3ff'; g.fill(); g.strokeStyle = '#1f3c66'; g.lineWidth = r * .2; g.stroke();
  g.fillStyle = '#ffffff'; ell(g, x - r * .4, y - r * .1, r * .22, r * .38); g.fill(); g.restore();
}
function drawBlush(g, pts, a, s = 1) {
  g.save(); g.globalAlpha = a; g.strokeStyle = '#e8506e'; g.lineWidth = .005 * s; g.lineCap = 'round';
  for (const [x0, y0] of pts) for (let j = 0; j < 3; j++) { const x = x0 + (j - 1) * .018 * s; g.beginPath(); g.moveTo(x + .01 * s, y0 + .015 * s); g.lineTo(x - .006 * s, y0 - .015 * s); g.stroke(); }
  g.restore();
}
// Zed's mouth set (X S O W L), unit = Zed head units; caller scales.
function drawMouth(g, kind, inside = '#4a0f22') {
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  const open = (path, teethTop, tongue) => { path(); g.fillStyle = inside; g.fill(); g.save(); path(); g.clip();
    if (teethTop != null) { g.fillStyle = '#fbf7f2'; g.fillRect(-.2, teethTop, .4, .2); }
    if (tongue) { g.fillStyle = '#e8566c'; ell(g, tongue[0], tongue[1], tongue[2], tongue[3]); g.fill(); g.fillStyle = 'rgba(255,170,180,.6)'; ell(g, tongue[0] - tongue[2] * .3, tongue[1] + tongue[3] * .4, tongue[2] * .3, tongue[3] * .22); g.fill(); }
    g.restore(); g.strokeStyle = INK; g.lineWidth = .011; path(); g.stroke(); };
  if (kind === 'X') { g.lineWidth = .011; g.beginPath(); g.moveTo(-.05, .002); g.bezierCurveTo(-.02, -.008, .02, -.008, .05, .002); g.stroke(); }
  if (kind === 'S') { g.lineWidth = .011; g.beginPath(); g.moveTo(-.06, .012); g.quadraticCurveTo(0, -.034, .06, .012); g.stroke(); g.lineWidth = .006; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .056, .026); g.lineTo(s * .068, .0); g.stroke(); } }
  if (kind === 'O') open(() => { g.beginPath(); g.ellipse(0, 0, .038, .05, 0, 0, PI * 2); }, null, [0, -.045, .028, .022]);
  if (kind === 'W') open(() => { g.beginPath(); g.moveTo(-.09, .0); g.bezierCurveTo(-.07, .05, .07, .05, .09, .0); g.bezierCurveTo(.1, -.06, .05, -.075, 0, -.07); g.bezierCurveTo(-.05, -.075, -.1, -.06, -.09, .0); g.closePath(); }, .028, [0, -.075, .055, .03]);
  if (kind === 'L') { open(() => { g.beginPath(); g.moveTo(-.125, .045); g.bezierCurveTo(-.06, .025, .06, .025, .125, .045); g.bezierCurveTo(.11, -.06, .05, -.085, 0, -.085); g.bezierCurveTo(-.05, -.085, -.11, -.06, -.125, .045); g.closePath(); }, .012, [.01, -.085, .07, .04]);
    g.lineWidth = .007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .118, .062); g.quadraticCurveTo(s * .14, .05, s * .136, .03); g.stroke(); } }
}
const TALK = ['O', 'X', 'W', 'S', 'O', 'L', 'X', 'O', 'W', 'X'];
const talkMouth = (t, seed = 0) => TALK[Math.floor(hash(Math.floor(t * 6 + 1e-6) * 1.37 + seed) * TALK.length)];
const blinkK = (t, per = 3.4, off = 0) => { const ph = ((twos(t) + off) % per + per) % per; return ph < 1 / 12 ? .05 : ph < 2 / 12 ? .45 : 1; };
return { THREE, V, PI, grad, T, INK, lathe, mesh, foldTex, crv, spring, twos, skinLimb, ik, orient, glove, patchOn, decalMat, toonDecal, canvasRect, bakeFront, ell,
  drawEye, drawBrow, drawSweat, drawBlush, drawMouth, talkMouth, blinkK, clamp, lerp, hash };
}

// ======================================================================================================
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core);
const { THREE, V, PI, T, mesh, lathe, clamp, lerp, spring, twos } = K;
const { scene } = core;
const BROWN = '#8a5432', BROWND = '#5e3519', TAN = '#e2b783', CREAM = '#f0d9b0', COAT = '#cdd3de', COATD = '#9ea8bb', BEAK = '#f2b322', BEAKD = '#c97a12', FOOT = '#e8962a';
const root = new THREE.Group(); root.name = 'nutmeg'; scene.add(root);
const torso = new THREE.Group(); torso.position.y = .1; root.add(torso);            // pivot for bob / lean
const tb = new THREE.Group(); tb.position.y = -.1; torso.add(tb);                    // tb-space = feet-origin coordinates
const M = (g, m, p, s, r, par = tb) => mesh(par, g, m, p, s, r);

// ---------- legs + 3-toed feet ----------
const legM = T(FOOT);
for (const sx of [-1, 1]) {
  M(new THREE.CylinderGeometry(.026, .03, .12, 10), legM, [sx * .1, .08, .02], [1, 1, 1], null, root);
  const f = new THREE.Group(); f.position.set(sx * .1, .022, .04); f.rotation.y = sx * .25; root.add(f);
  [-.5, 0, .5].forEach(a => { const toe = M(new THREE.CapsuleGeometry(.021, .06, 4, 10), legM, [Math.sin(a) * .045, 0, Math.cos(a) * .045], [1, 1, 1], null, f); toe.rotation.set(PI / 2 - .12, 0, -a); });
  M(new THREE.SphereGeometry(.03, 10, 8), legM, [0, .01, 0], [1, .8, 1], null, f);
  [-.5, 0, .5].forEach(a => M(new THREE.ConeGeometry(.01, .025, 6), T('#3a2416'), [Math.sin(a) * .09, -.005, Math.cos(a) * .09], [1, 1, 1], null, f).rotation.set(PI / 2, 0, -a));
}

// ---------- owl body (egg) + light belly ----------
const BODY = [[.001, .06], [.16, .07], [.25, .14], [.29, .26], [.3, .38], [.288, .5], [.255, .6], [.2, .68], [.12, .74], [.001, .77]];
const TZ = .88;
const bodyR = (y) => { for (let i = 1; i < BODY.length; i++) { const [r0, y0] = BODY[i - 1], [r1, y1] = BODY[i]; if (y <= y1) return r0 + (r1 - r0) * clamp((y - y0) / (y1 - y0)); } return 0; };
const bodyGeo = lathe(BODY, 40); bodyGeo.scale(1, 1, TZ);
const bodyMesh = M(bodyGeo, T('#ffffff', { map: K.bakeFront(bodyGeo, [0, .38, .4, .6], BROWN, (g) => {
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, .36, .15, .27, 0, 0, PI * 2); g.fill();
    g.strokeStyle = 'rgba(120,70,30,.75)'; g.lineWidth = .007; g.lineCap = 'round';
    for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { const x = c * .05 + (r % 2) * .025, y = .55 - r * .06; if ((x / .13) ** 2 + ((y - .36) / .24) ** 2 > .8) continue; g.beginPath(); g.moveTo(x - .016, y + .008); g.quadraticCurveTo(x, y - .014, x + .016, y + .008); g.stroke(); }
  }, 1024, 900) }));

// ---------- lab coat: open-front shell, flared skirt, placket edges, lapels, collar, pockets ----------
const CY0 = .11, CY1 = .73;
const coatR = (y) => (y < .38 ? Math.max(bodyR(y), .3 + (.38 - y) * .06) : bodyR(y)) + .028;
const gapA = (y) => lerp(.62, .2, clamp((y - CY0) / (CY1 - CY0)) ** 1.4);
const coatTex = K.foldTex('rgba(50,66,110,.62)', (g, w, h) => {
  for (let i = 0; i < 12; i++) { const x = (i / 12 + .04) * w; K.crv(g, [x, h * .99, x + 10, h * .9, x + 3, h * .78]); }
  for (const u of [.25, .75]) { const x = u * w; K.crv(g, [x - 30, h * .3, x, h * .38, x + 30, h * .32]); K.crv(g, [x - 22, h * .4, x + 4, h * .46, x + 26, h * .42]); }
  K.crv(g, [w * .5, h * .0, w * .502, h * .2, w * .5, h * .42]);
});
const coatPt = (y, a, dr = 0) => { const r = coatR(y) + dr; return V(r * Math.sin(a), y, r * Math.cos(a) * TZ); };
const coatN = (y, a) => V(Math.sin(a), 0, Math.cos(a) / TZ).normalize();
{ const NU = 56, NV = 30, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) { const y = lerp(CY0, CY1, j / NV), g = gapA(y);
    for (let i = 0; i <= NU; i++) { const a = g + (PI * 2 - 2 * g) * i / NU; const p = coatPt(y, a); pos.push(p.x, p.y, p.z); uv.push(i / NU, j / NV); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, d, b, a, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  M(g, T(COAT, { map: coatTex, side: THREE.DoubleSide }));
  // placket (thickness on the front edges) + hem roll
  for (const s of [-1, 1]) { const pts = []; for (let j = 0; j <= 12; j++) { const y = lerp(CY0 + .005, CY1 - .01, j / 12); pts.push(coatPt(y, s > 0 ? gapA(y) : PI * 2 - gapA(y), .002)); }
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .012, 6), T(COAT)); }
  const hem = []; for (let i = 0; i <= 40; i++) { const g0 = gapA(CY0); hem.push(coatPt(CY0, g0 + (PI * 2 - 2 * g0) * i / 40, .002)); }
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem), 60, .011, 6), T(COATD));
  // lapels: thick quads folded back over the chest
  for (const s of [-1, 1]) {
    const ea = (y) => s > 0 ? gapA(y) : -gapA(y);
    const A = coatPt(.71, ea(.71), .012), B = coatPt(.47, ea(.47), .012), C = coatPt(.62, ea(.62) + s * .5, .014), D = coatPt(.7, ea(.7) + s * .3, .02);
    const n = coatN(.6, ea(.6) + s * .25).multiplyScalar(.012);
    const P = [A, D, C, B], Q = P.map(p => p.clone().add(n));
    const v = []; const tri = (a, b, c) => v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    tri(Q[0], Q[1], Q[2]); tri(Q[0], Q[2], Q[3]); tri(P[0], P[2], P[1]); tri(P[0], P[3], P[2]);
    for (let i = 0; i < 4; i++) { const i2 = (i + 1) % 4; tri(P[i], P[i2], Q[i2]); tri(P[i], Q[i2], Q[i]); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); lg.computeVertexNormals();
    M(lg, T(COAT, { side: THREE.DoubleSide }));
  }
  // collar standing behind the head
  const col = []; for (let i = 0; i <= 24; i++) { const a = .5 + (PI * 2 - 1) * i / 24, back = Math.max(0, -Math.cos(a)); col.push(V(.165 * Math.sin(a), .71 + .05 * back, .165 * Math.cos(a) * TZ - .01)); }
  M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(col), 48, .028, 8), T(COAT));
  // pockets (rounded rect, oriented to the coat) + pen in the breast pocket
  const pocket = (y, a, w, h) => { const s = new THREE.Shape(); const r = .015; s.moveTo(-w / 2, -h / 2 + r); s.lineTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.lineTo(w / 2, -h / 2 + r); s.quadraticCurveTo(w / 2, -h / 2, w / 2 - r, -h / 2); s.lineTo(-w / 2 + r, -h / 2); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2, -h / 2 + r);
    const o = M(new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1 }), T(COAT));
    o.position.copy(coatPt(y, a, .002)); o.lookAt(o.position.clone().add(coatN(y, a))); return o; };
  pocket(.27, .95, .13, .1); pocket(.27, -.95, .13, .1);
  { const bp = []; for (let i = 0; i <= 12; i++) { const a = PI - .7 + 1.4 * i / 12; bp.push(coatPt(.44, a, .006)); }
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bp), 24, .016, 4), T(COAT), [0, 0, 0], [1, 1, 1]);
    for (const a of [PI - .55, PI + .55]) { const b = M(new THREE.CylinderGeometry(.013, .013, .008, 12), T('#c9ccd6')); b.position.copy(coatPt(.44, a, .024)); b.lookAt(b.position.clone().add(coatN(.44, a))); b.rotateX(PI / 2); } }
  pocket(.53, .62, .09, .075);
  const pen = new THREE.Group(); pen.position.copy(coatPt(.57, .58, .004)); pen.lookAt(pen.position.clone().add(coatN(.57, .58))); tb.add(pen);
  const penU = new THREE.Group(); pen.add(penU);
  M(new THREE.CylinderGeometry(.009, .009, .09, 8), T('#2f5fd0'), [-.012, .0, -.004], [1, 1, 1], null, penU);
  M(new THREE.SphereGeometry(.0095, 8, 6), T('#1d3a8a'), [-.012, .045, -.004], [1, 1, 1], null, penU);
  M(new THREE.BoxGeometry(.004, .05, .006), T('#c8cdd8'), [-.003, .015, .002], [1, 1, 1], null, penU);
}

// ---------- head: wide owl head, facial disc, ear tufts, beak, glasses ----------
const neck = new THREE.Group(); neck.position.set(0, .74, .0); tb.add(neck);
const head = new THREE.Group(); head.position.set(0, .27, .02); neck.add(head);
const HR = [.315, .285, .275];
const hg = new THREE.SphereGeometry(1, 48, 32); hg.scale(...HR);
const surfZ = (x, y) => HR[2] * Math.sqrt(Math.max(0, 1 - (x / HR[0]) ** 2 - (y / HR[1]) ** 2));
const nrm = (x, y) => V(x / HR[0] ** 2, y / HR[1] ** 2, surfZ(x, y) / HR[2] ** 2).normalize();
const onHead = (o, x, y, off) => { const n = nrm(x, y); o.position.set(x, y, surfZ(x, y)).addScaledVector(n, off); o.lookAt(o.position.clone().add(n)); return n; };
const EYES = [-1, 1].map(sx => ({ sx, cx: sx * .118, cy: .005, rx: .084, ry: .09 }));
// facial disc + feather marks baked into the head texture (lit by the head's own toon material)
const skull = M(hg, T('#ffffff', { map: K.bakeFront(hg, [0, 0, .62, .56], BROWN, (g) => {
    g.fillStyle = TAN; for (const sx of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = .152 + .01 * Math.sin(a * 10 + sx); const x = sx * .118 + Math.cos(a) * r, y = .0 + Math.sin(a) * r * .97; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(-.07, -.08); g.lineTo(0, -.22); g.lineTo(.07, -.08); g.closePath(); g.fill();
    g.lineCap = 'round';
    g.fillStyle = BROWND; g.beginPath(); g.moveTo(-.04, .17); g.quadraticCurveTo(0, .1, .04, .17); g.lineTo(.01, .0); g.lineTo(-.01, .0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(70,35,15,.7)'; g.lineWidth = .006;
    for (const [x, y] of [[-.2, .2], [-.15, .235], [.15, .235], [.2, .2], [-.24, .14], [.24, .14], [-.1, .255], [.1, .255]]) { g.beginPath(); g.moveTo(x - .018, y + .008); g.quadraticCurveTo(x, y - .014, x + .018, y + .008); g.stroke(); }
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sx * (.07 + i * .045), y = -.17 - Math.abs(i - 1.5) * .01; g.beginPath(); g.moveTo(x - .016, y + .008); g.quadraticCurveTo(x, y - .012, x + .016, y + .008); g.stroke(); }
  }, 1024, 1100, (g) => {   // back of the head: rows of darker feather scallops
    g.strokeStyle = 'rgba(70,35,15,.7)'; g.lineWidth = .008; g.lineCap = 'round';
    for (let r = 0; r < 7; r++) for (let c = -4; c <= 4; c++) { const x = c * .06 + (r % 2) * .03, y = .2 - r * .06; if ((x / .29) ** 2 + (y / .27) ** 2 > .85) continue;
      g.beginPath(); g.moveTo(x - .022, y + .01); g.quadraticCurveTo(x, y - .016, x + .022, y + .01); g.stroke(); }
  }) }), [0, 0, 0], [1, 1, 1], null, head);
// ear tufts (two-feather tufts, driven by follow-through)
const tufts = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .2, .19, -.01); g.rotation.z = -sx * .55; head.add(g);
  const c = new THREE.ConeGeometry(.085, .2, 14, 3); c.translate(0, .1, 0); { const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + sx * .25 * (y / .2) ** 2 * .2); } c.computeVertexNormals(); }
  M(c, T(BROWN), [0, 0, 0], [1, 1, .45], null, g); M(new THREE.ConeGeometry(.045, .12, 10).translate(0, .06, 0), T(BROWND), [-sx * .012, .01, .022], [1, 1, .3], null, g); return { g, sx }; });
// beak: hooked upper mandible + hinged lower mandible + mouth cavity
const beak = new THREE.Group(); onHead(beak, 0, -.1, -.01); head.add(beak);
{ const ug = new THREE.ConeGeometry(.048, .1, 14, 4); ug.rotateX(PI / 2); ug.translate(0, 0, .05); const p = ug.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) - 9.6 * Math.max(0, z - .015) ** 2); p.setX(i, p.getX(i) * 1.18); } ug.computeVertexNormals();
  M(ug, T(BEAK), [0, .01, 0], [1, .8, 1], null, beak); }
const jaw = new THREE.Group(); jaw.position.set(0, -.012, .0); beak.add(jaw);
{ const lg = new THREE.ConeGeometry(.036, .06, 12, 2); lg.rotateX(PI / 2); lg.translate(0, 0, .03); M(lg, T(BEAKD), [0, -.005, 0], [1.1, .55, 1], null, jaw); }
const cavity = M(new THREE.SphereGeometry(1, 16, 12), T('#5a0f1c'), [0, -.02, .01], [.04, .03, .03], null, beak);
const tongue = M(new THREE.SphereGeometry(1, 12, 8), T('#e8566c'), [0, -.035, .02], [.026, .012, .022], null, beak);
// glasses: thick dark round rims, bridge, temples, faint lens + glint (see-through -> no outline)
const glasses = new THREE.Group(); head.add(glasses);
const rimM = T('#221a22'); const lensM = new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: .12, depthWrite: false });
const glintTex = core.canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.translate(w / 2, h / 2); g.rotate(-.7); g.fillRect(-30, -34, 8, 68); g.fillRect(-16, -34, 4, 68); });
const RING = .106;
for (const E of EYES) { const g = new THREE.Group(); const n = onHead(g, E.cx, E.cy, .035); g.lookAt(g.position.clone().add(n.clone().lerp(V(0, 0, 1), .55).normalize())); glasses.add(g);
  M(new THREE.TorusGeometry(RING, .013, 10, 40), rimM, [0, 0, 0], [1, 1, 1.4], null, g);
  const l = new THREE.Mesh(new THREE.CircleGeometry(RING, 32), lensM); l.userData.outline = false; g.add(l);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(RING * 1.6, RING * 1.6), new THREE.MeshBasicMaterial({ map: glintTex, transparent: true, depthWrite: false, toneMapped: false, opacity: .3 })); gl.position.z = .002; gl.userData.outline = false; g.add(gl);
  E.ring = g; }
{ const a = EYES[0].ring.position, b = EYES[1].ring.position; const mid = a.clone().add(b).multiplyScalar(.5);
  const c = new THREE.QuadraticBezierCurve3(V(a.x + RING * .95, a.y + .03, a.z), V(mid.x, mid.y + .06, mid.z + .02), V(b.x - RING * .95, b.y + .03, b.z));
  M(new THREE.TubeGeometry(c, 12, .011, 6), rimM, [0, 0, 0], [1, 1, 1], null, glasses);
  for (const E of EYES) { const p = E.ring.position; const c2 = new THREE.CatmullRomCurve3([V(p.x + E.sx * RING * .95, p.y + .01, p.z - .02), V(E.sx * .29, .06, .08), V(E.sx * .29, .055, -.07)]);
    M(new THREE.TubeGeometry(c2, 12, .009, 6), rimM, [0, 0, 0], [1, 1, 1], null, glasses); } }
// eyes + brows + sweat + blush: unlit canvas shell (repaints lazily before render)
const FW = .62, FH = .56;
const face = K.canvasRect(0, 0, FW, FH, 1500);
const shell = new THREE.Mesh(K.patchOn(skull, 0, 0, FW, FH, .005, 56, 50), K.decalMat(face.tex, 4)); shell.renderOrder = 2; shell.userData.outline = false; shell.castShadow = false; head.add(shell);
const EYE_STY = { iris: ['#5a2a06', '#c9700f', '#ffc23a'], rim: '#3a1a04', ir: .05, pupil: .5 };
let FS = null, lastKey = '';
shell.onBeforeRender = () => { if (!FS) return; const key = JSON.stringify(FS); if (key === lastKey) return; lastKey = key; const s = FS;
  face.paint(g => {
    if (s.blush) K.drawBlush(g, [[-.2, -.12], [.2, -.12]], s.blush);
    EYES.forEach((E, i) => K.drawEye(g, E, s.eye[i], EYE_STY));
    EYES.forEach((E, i) => K.drawBrow(g, E, s.brow[i], K.INK, 1.4));
    g.strokeStyle = K.INK; g.lineWidth = .007; g.lineCap = 'round';
    if (s.smirk) { g.beginPath(); g.moveTo(.062, -.125); g.quadraticCurveTo(.085, -.125, .092, -.105); g.stroke(); }
    if (s.grin) for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * .065, -.125); g.quadraticCurveTo(sx * .09, -.125, sx * .095, -.1); g.stroke(); }
    if (s.sweat) K.drawSweat(g, -.25, .12, .03, s.sweat);
  }); };

// ---------- wing-arms: white coat sleeves (skinned 2-bone), feather hands, pointer stick ----------
const L1 = .2, L2 = .2, SHY = .6, SHX = .265;
const sleeveTex = K.foldTex('rgba(50,66,110,.62)', (g, w, h) => { const vy = (v) => h * (1 - v);
  for (let i = 0; i < 3; i++) K.crv(g, [w * (.38 + i * .03), vy(.5 + i * .04), w * .5, vy(.47 + i * .04), w * (.62 - i * .03), vy(.5 + i * .04)]); });
const SLEEVE = [[.001, -.05], [.05, -.045], [.075, .0], [.074, .08], [.066, .17], [.062, L1], [.064, L1 + .06], [.068, L1 + .13], [.07, L1 + L2 - .03], [.064, L1 + L2 - .01], [.001, L1 + L2 - .005]];
const featherHand = (sx, grip) => { const h = new THREE.Group(), fm = T(BROWN), fd = T(BROWND);
  M(new THREE.CylinderGeometry(.058, .066, .03, 16), T(COATD), [0, -.01, 0], [1, 1, .9], null, h);
  M(new THREE.SphereGeometry(1, 18, 12), fm, [0, .045, 0], [.056, .06, .04], null, h);
  const fing = [];
  [-.034, -.011, .012, .035].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, .085, -.005); h.add(g);
    const len = [.085, .1, .095, .08][i];
    const fg = new THREE.SphereGeometry(1, 12, 10); fg.translate(0, 1, 0);
    M(fg, i % 2 ? fm : fd, [0, 0, 0], [.019, len / 2, .011], null, g);
    if (grip) { g.rotation.x = -1.9; g.position.z = -.02; } else { g.rotation.z = -(i - 1.5) * .28; g.rotation.x = -.25; }
    fing.push(g); });
  const th = new THREE.Group(); th.position.set(sx * .045, .04, -.02); h.add(th);
  const tg = new THREE.SphereGeometry(1, 10, 8); tg.translate(0, 1, 0); M(tg, fd, [0, 0, 0], [.017, .035, .011], null, th); th.rotation.set(grip ? -1.2 : -.4, 0, sx * -.9);
  return { h, fing, th }; };
const sleeveM = T(COAT, { map: sleeveTex });
const arms = [-1, 1].map(sx => { const lim = K.skinLimb(tb, root, SLEEVE, L1, L2, sleeveM);
  const open = featherHand(sx, false), fist = featherHand(sx, true);
  const hand = new THREE.Group(); hand.position.y = L2; lim.lo.add(hand); hand.add(open.h, fist.h);
  return { ...lim, sx, S: V(sx * SHX, SHY, 0), hand, open, fist }; });
// pointer stick: one per hand (only the active one shows), re-aimed every frame
const sticks = arms.map(a => { const st = new THREE.Group(); a.hand.add(st); st.position.set(0, .075, -.03);
  const sg = new THREE.CylinderGeometry(.008, .011, .62, 8); sg.translate(0, .21, 0);
  M(sg, T('#c88a4e'), [0, 0, 0], [1, 1, 1], null, st); M(new THREE.SphereGeometry(.016, 10, 8), T('#e83a3a'), [0, .52, 0], [1, 1, 1], null, st);
  M(new THREE.CylinderGeometry(.014, .014, .07, 8), T('#3a2a22'), [0, -.09, 0], [1, 1, 1], null, st); return st; });
const stick = sticks[0];

// ---------- pose ----------
const _q = new THREE.Quaternion(), _w = V(0, 0, 0);
const toTb = (p) => { root.updateMatrixWorld(true); return tb.worldToLocal(V(...p)); };
const REST = [V(-.31, .25, .05), V(.31, .25, .05)];
const HIP = [V(-.31, .37, .03), V(.31, .37, .03)];
function pose(p = {}, t = 0) {
  root.visible = true;
  const tq = twos(t), ges = p.gesture || 'idle';
  if (p.pos) root.position.set(...p.pos); else root.position.set(0, 0, 0);
  root.rotation.set(0, p.rotY || 0, 0);
  const gk = p.gT == null ? 1 : spring(twos(Math.max(0, p.gT)));
  const bob = p.bob == null ? 1 : p.bob, ph = tq * PI * 2 / 1.6;   // R1: default idle life doubled (never static)
  const b0 = Math.sin(ph), b1 = Math.sin(ph - .9), b2 = Math.sin(ph - 1.7);
  const smug = ges === 'smug';
  torso.position.y = .1 + .014 * bob * b0; torso.scale.set(1 + .02 * bob * b0, 1 - .015 * bob * b0, 1 + .02 * bob * b0);   // breathing
  torso.rotation.set((p.lean || 0) + (smug ? -.08 : 0) * gk + .015 * bob * b1, 0, .01 * bob * b1);
  // head (lags the body)
  const gz = p.gaze || [0, 0];
  let yaw = gz[0] * .22 + .09 * bob * Math.sin(tq * .83 + 1.1) + .04 * bob * Math.sin(tq * 2.1), pitch = -gz[1] * .15 + .035 * bob * Math.sin(tq * 1.27);   // R1: slow head tracking
  if (ges === 'point' && p.point) { const q = toTb(p.point).sub(V(0, 1.0, 0)); yaw = lerp(yaw, clamp(Math.atan2(q.x, q.z), -.7, .7) * .6, gk); pitch = lerp(pitch, clamp(-Math.atan2(q.y, Math.hypot(q.x, q.z)), -.4, .4) * .5, gk); }
  neck.rotation.set(pitch + (p.headNod || 0) + (smug ? -.16 * gk : 0) + .02 * bob * b1, yaw, (p.headTilt || 0) + (smug ? .12 * gk : 0) + .015 * bob * b2);
  tufts.forEach(({ g, sx }) => { g.rotation.set(-.1 + .06 * bob * Math.sin(ph - 2.3), 0, -sx * .55 + .05 * bob * b2 * sx); });
  // arms
  const sw = .035 * bob * b1;
  const wingT = ((tq % 3.3) + 3.3) % 3.3, wingK = bob * Math.sin(PI * clamp(wingT / .9)) * (wingT < .9 ? 1 : 0), wingI = Math.floor(tq / 3.3) % 2;   // R1: idle wing gesture every 3.3 s
  const PT = ges === 'point' && p.point ? toTb(p.point) : null, pi = PT && PT.x > .05 ? 1 : 0;   // pointing arm = side of the target
  const si = ges === 'point' ? pi : 0;
  for (let i = 0; i < 2; i++) {
    const a = arms[i], sx = a.sx; let tgt = REST[i].clone().add(V(0, sw, 0)), pole = V(sx * .4, 0, -1), grip = false, twist = 0;
    let gt = null, gpole = pole;
    if (ges === 'idle' && i === wingI && wingK > 0) tgt.add(V(-sx * .05 * wingK, .14 * wingK, .1 * wingK));
    if (ges === 'explain') {
      const beat = Math.sin(tq * PI * 2 / 1.1 + i * 1.3);
      const b2 = Math.sin(tq * PI * 2 / 1.7 + i * .7);   // R2: bigger explaining gestures (stick sweeps, free wing beats)
      if (i === 0) { gt = V(-.4 + .06 * b2, .6 + .09 * beat, .26 + .05 * b2); gpole = V(-1, -.6, -.3); grip = true; }
      else { gt = V(.27 + .05 * b2, .5 + .09 * beat, .33 + .04 * beat); gpole = V(1, -.8, -.2); twist = -.9 + .3 * b2; }
    } else if (PT) {
      if (i === pi) { const d = PT.clone().sub(a.S).normalize(), tap = Math.pow(Math.max(0, Math.sin(tq * PI * 2 / .9)), 3); gt = a.S.clone().addScaledVector(d, .37 + .05 * tap);   /* R2: pointer taps */ gpole = V(sx * .3, -1, -.4); grip = true; }
      else { gt = HIP[i].clone(); gpole = V(sx, .2, -.4); grip = true; }
    } else if (smug) { gt = HIP[i].clone(); gpole = V(sx, .3, -.5); grip = true; }
    else if (ges === 'turn_dial') {
      if (i === 0 && p.dial) { gt = toTb(p.dial); gpole = V(-.6, -1, -.2); grip = true; twist = p.dialTurn || 0; }
      else { gt = HIP[i].clone(); gpole = V(sx, .2, -.4); grip = true; }
    }
    if (gt) { tgt.lerp(gt, gk); pole = pole.clone().lerp(gpole, gk); }
    if (i === si && p.stick === true) grip = true;
    K.ik(a, a.S, tgt, pole);
    a.hand.rotation.set(0, twist, 0);
    a.open.h.visible = !grip; a.fist.h.visible = grip;
  }
  // stick
  const showStick = p.stick != null ? !!p.stick : (ges === 'explain' || ges === 'point');
  sticks.forEach((st, i) => st.visible = showStick && i === si);
  if (showStick) {
    const st = sticks[si], arm = arms[si]; root.updateMatrixWorld(true);
    let dir;
    if (PT) { st.getWorldPosition(_w); dir = V(...p.point).sub(_w).normalize(); }
    else { arm.lo.getWorldQuaternion(_q); dir = V(0, 1, 0).applyQuaternion(_q).lerp(V(0, 1, 0), .6).normalize(); }
    arm.hand.getWorldQuaternion(_q);
    st.quaternion.setFromUnitVectors(V(0, 1, 0), dir.applyQuaternion(_q.invert()));
  }
  // face
  const mouth = p.mouth || (p.talk ? K.talkMouth(t, 3) : smug ? 'S' : 'X');
  const eyesMode = p.eyes || (smug ? 'half' : 'open');
  let k = eyesMode === 'closed' ? 0 : eyesMode === 'half' ? .55 : eyesMode === 'wide' ? 1.25 : 1;
  if (eyesMode === 'open' && p.blink !== false) k = Math.min(k, K.blinkK(t, 3.7, .9));
  const ix = gz[0] * .03, iy = gz[1] * .025;
  const brow = p.brow || (smug ? 'smug' : null);
  const B = (i) => { let dy = .165, rot = 0;
    if (brow === 'raised') { dy = .2; rot = .1; } if (brow === 'angry') { dy = .15; rot = -.3; } if (brow === 'worried') { dy = .175; rot = .35; }
    if (brow === 'smug') { if (i === 0) { dy = .2; rot = -.05; } else { dy = .15; rot = -.18; } }
    return { dy: dy + .004 * Math.sin(ph), rot, s: 1.1 }; };
  FS = { eye: [0, 1].map(i => ({ k: brow === 'smug' && i === 1 && k >= .5 ? Math.min(k, .5) : k, ix, iy, tilt: brow === 'angry' ? .3 : brow === 'worried' ? -.25 : smug ? .15 : 0, happy: mouth === 'L' && k > .5, shock: eyesMode === 'wide' })),
    brow: [B(0), B(1)], smirk: mouth === 'S', grin: mouth === 'L', sweat: p.sweat || 0, blush: p.blush || 0 };
  const open = { X: 0, S: 0, O: .45, W: .75, L: .55 }[mouth] || 0;
  jaw.rotation.set(open * .9, 0, mouth === 'S' ? .12 : 0);
  cavity.visible = tongue.visible = open > 0; cavity.scale.set(mouth === 'W' ? .05 : .038, .02 + open * .035, .03); cavity.position.y = -.015 - open * .02;
  tongue.position.y = -.02 - open * .04;
}
const handPos = (i) => { root.updateMatrixWorld(true); return arms[i].hand.getWorldPosition(V(0, 0, 0)); };
return { root, pose, info: { height: 1.3, headY: 1.0 }, rig: { torso, tb, head, neck, arms, stick, sticks, handPos } };
}
