// Set B "street" (OWNER: SET_BC). Sunny day, hillside city street in front of Zed's house. Origin x=200.
// Contract: build(ctx) -> { group, origin, anchors, mood, fx:'exteriorDay', update(t), door(k), walkers(t, o), stepAt(i), handrailAt(i) }
// Layout (LOCAL metres, +x right along the street, +z toward the road / camera side, y up):
//   Zed's house facade z=-3, x -9..1, red door centred x=-3 (opens outward, door(k) k 0..1).
//   Near sidewalk (Pflaster) y=0, z -3..1.2, x <= 1. Road y=-.15, z 1.4..8.6. Far sidewalk z 8.8..11, facades z=11.
//   Outdoor stair: 8 steps (rise .18, tread .30) climbing +x from x=1.0 to x=3.4 up to a raised terrace (y=1.44) that
//   continues to the right. Road-side stone cheek wall with metal railing + handrail (z~1.31); planter bed behind (z<-1.6).
// Anchors (WORLD Vector3): center, door (threshold, y=0), doorOut (1.3 m in front of door), stairBase (sidewalk at the
//   foot of the stair, Zed's lane z=.55), step0..step7 (tread centres on Zed's lane z=.55, y = tread top), stairTop (terrace),
//   handrail (top of the rail above step 3, where Zed holds it), camRoad (a free spot on the road for low cameras).
// Extra API:
//   door(k)              k 0 closed .. 1 open (~95 deg outward). update(t) resets it to closed, call door(k) after S.use().
//   walkers(t, o)        3 passers-by (bean-head toon figures), legs/arms on twos. Called by update(t) automatically.
//                        o = { on:true|false, speed:1, offset:0 (s), only:[0,1,2] }. Call AFTER S.use() to override.
//                        W0 comes along the terrace, down the stair and walks left along the near sidewalk (z=-.7),
//                        W1/W2 walk the far sidewalk in opposite directions. setAutoWalk(false) disables the auto call.
//   stepAt(i) / handrailAt(i)  world points for step i (0..7, fractional ok) / handrail top above step i.
export default function build(ctx) {
const core = ctx.core; const { THREE, V, M, hash, clamp, lerp } = core; const PI = Math.PI;
const origin = V(200, 0, 0); const group = new THREE.Group(); group.position.copy(origin); core.scene.add(group);
const G = group;
const noOL = (o) => { o.userData.noOutline = true; return o; };
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const bx = (w, h, d, m, x, y, z, r = .02, p = G) => core.box(w, h, d, m, x, y, z, r, p);
const cy = (rt, rb, h, m, x, y, z, s = 16, p = G) => core.cyl(rt, rb, h, m, x, y, z, s, p);
const add = (m, p = G, sh = true) => core.add(m, p, sh);
const T = core.canvasTex;
const pick = (a, h) => a[Math.floor(h * a.length) % a.length];
const W = (x, y, z) => V(x, y, z).add(origin);
const ML = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });   // matte, no specular (foliage, painted wood)

// ======================= SKY =======================
const skyTex = T(16, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1d63d0'); gr.addColorStop(.2, '#2f7fe6'); gr.addColorStop(.36, '#5aa6f6'); gr.addColorStop(.45, '#93ccff'); gr.addColorStop(.49, '#cfeaff');
  gr.addColorStop(.5, '#e9f6ff'); gr.addColorStop(.53, '#b9d3e6'); gr.addColorStop(1, '#8aa2b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sky = noOL(new THREE.Mesh(new THREE.SphereGeometry(185, 40, 20), flat({ map: skyTex, side: THREE.BackSide, depthWrite: false })));
sky.renderOrder = -20; G.add(sky);
const SUN = V(-70, 95, 80);
for (const [s, c, o] of [[16, '#fff6dc', 1], [60, '#fff0c0', .45]]) { const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, opacity: o })));
  sp.position.copy(SUN); sp.scale.set(s, s, 1); sp.renderOrder = -18; G.add(sp); }
function cloudTex(seed) {
  return T(512, 256, (g, w, h) => { const blobs = []; const n = 7 + Math.floor(hash(seed) * 5);
    for (let i = 0; i < n; i++) { const k = i / (n - 1); const r = h * (.14 + .22 * Math.sin(PI * k) * (.6 + hash(seed + i * 2) * .6));
      blobs.push([w * (.12 + .76 * k + (hash(seed + i) - .5) * .08), h * .7 - r * .6, r]); }
    const shape = (dy = 0) => { g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y + dy); g.arc(x, y + dy, r, 0, PI * 2); } g.rect(w * .1, h * .66 + dy, w * .8, h * .1); };
    g.fillStyle = '#a4bde2'; shape(); g.fill();                                     // shaded belly
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff'; shape(-h * .07); g.fill();   // sunlit top
    g.fillStyle = 'rgba(255,240,215,.5)'; shape(-h * .12); g.fill(); g.globalCompositeOperation = 'source-over'; });
}
const cTex = [cloudTex(5), cloudTex(23), cloudTex(57)];
const clouds = new THREE.Group(); G.add(clouds);
for (let i = 0; i < 12; i++) { const az = i / 12 * PI * 2 + hash(i + 3) * .4, el = .1 + hash(i + 9) * .22, r = 150, wd = 45 + hash(i + 1) * 45;
  const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * .5), flat({ map: cTex[i % 3], transparent: true, depthWrite: false })));
  m.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r); m.lookAt(0, m.position.y * .5, 0); m.renderOrder = -16; clouds.add(m); }

// distant city ring: pale painted silhouettes (aerial perspective), unlit, no outlines
const farCols = ['#9dbbe0', '#a9c4e6', '#8fb0d9', '#b3cbe8'];
const farWin = T(64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,100,160,.25)';
  for (let y = 8; y < h; y += 16) for (let x = 6; x < w; x += 14) g.fillRect(x, y, 7, 8); }, [3, 6]);
for (let i = 0; i < 46; i++) { const a = (i + hash(i + 400) * .7) / 46 * PI * 2, r = 85 + hash(i + 401) * 40, wd = 10 + hash(i + 402) * 16, ht = 10 + Math.pow(hash(i + 403), 1.5) * 38;
  const m = noOL(new THREE.Mesh(new THREE.BoxGeometry(wd, ht, wd), flat({ map: farWin, color: pick(farCols, hash(i + 404)) })));
  m.position.set(Math.sin(a) * r, ht / 2 - 4, -Math.cos(a) * r); m.rotation.y = a; m.renderOrder = -14; G.add(m); }
const hillTex = T(1024, 128, (g, w, h) => { g.fillStyle = '#86b98e'; g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.35 + .25 * Math.sin(x / w * 18) * Math.sin(x / w * 5 + 1) + .1 * Math.sin(x / w * 41))); g.lineTo(w, h); g.fill(); });
const hills = noOL(new THREE.Mesh(new THREE.CylinderGeometry(160, 160, 30, 64, 1, true), flat({ map: hillTex, transparent: true, side: THREE.BackSide, depthWrite: false })));
hills.position.y = 6; hills.renderOrder = -15; G.add(hills);

// ======================= GROUND =======================
function ground(x0, x1, z0, z1, y, mat, tile, p = G) {
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0); geo.rotateX(-PI / 2); geo.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const ps = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / tile, -ps.getZ(i) / tile);
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; p.add(m); return m;
}
const paveTex = T(512, 512, (g, w, h) => {          // 2 m x 2 m of paving stones (Pflaster)
  g.fillStyle = '#6a5f66'; g.fillRect(0, 0, w, h);
  const rows = 11, sh = h / rows;
  for (let r = 0; r < rows; r++) { let x = -(r % 2) * 30, c = 0;
    while (x < w) { const sw = 52 + hash(r * 17 + c * 3.1) * 34, hv = hash(r * 7.7 + c * 13.1);
      g.fillStyle = `rgb(${200 + hv * 30 | 0},${182 + hv * 26 | 0},${164 + hv * 22 | 0})`; g.beginPath(); g.roundRect(x + 2.5, r * sh + 2.5, Math.min(sw, w - x) - 5, sh - 5, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 6, r * sh + 4, Math.min(sw, w - x) - 14, 3);
      g.fillStyle = 'rgba(60,40,50,.14)'; g.fillRect(x + 5, r * sh + sh - 8, Math.min(sw, w - x) - 10, 3);
      if (hash(hv * 91) > .8) { g.fillStyle = 'rgba(90,70,70,.12)'; g.beginPath(); g.ellipse(x + sw * .5, r * sh + sh * .5, sw * .25, sh * .2, 0, 0, PI * 2); g.fill(); }
      x += sw; c++; } }
});
const paveM = new THREE.MeshStandardMaterial({ map: paveTex, roughness: .95 });
const asphTex = T(512, 512, (g, w, h) => { g.fillStyle = '#545a70'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const l = hash(i * 1.7) > .5; g.fillStyle = l ? 'rgba(200,210,240,.07)' : 'rgba(20,20,40,.09)'; g.fillRect(hash(i + .3) * w, hash(i + .6) * h, 2 + hash(i) * 3, 2 + hash(i + 1) * 3); }
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(30,32,50,.16)'; g.beginPath(); g.ellipse(hash(i + 30) * w, hash(i + 31) * h, 30 + hash(i + 32) * 60, 18 + hash(i + 33) * 30, hash(i + 34) * 3, 0, PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(25,25,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); let x = hash(i + 50) * w, y = hash(i + 51) * h; g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (hash(i * 9 + k) - .5) * 60; y += 15 + hash(i * 7 + k) * 20; g.lineTo(x, y); } g.stroke(); } });
const asphM = new THREE.MeshStandardMaterial({ map: asphTex, roughness: .95 });
const stoneTex = T(256, 256, (g, w, h) => { g.fillStyle = '#9a8e8c'; g.fillRect(0, 0, w, h);    // cut stone blocks (walls)
  const bh = 64; for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const x = c * 128 + (r % 2) * 64, hv = hash(r * 5 + c * 11);
    g.fillStyle = `rgb(${190 + hv * 26 | 0},${170 + hv * 22 | 0},${158 + hv * 20 | 0})`; g.fillRect(x + 3, r * bh + 3, 122, bh - 6);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 4, r * bh + 4, 120, 4); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(80,60,70,.08)'; g.fillRect(hash(i + 7) * w, hash(i + 8) * h, 3, 3); } });
const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: .9 });
const curbM = M('#cfc8c4', { roughness: .9 });

const XL = -60, XR = 60;
ground(XL, 1.0, -3, 1.2, 0, paveM, 2);                         // near sidewalk (ground level)
ground(XL, XR, 1.4, 8.6, -.15, asphM, 4);                      // road
ground(XL, XR, 8.8, 11, 0, paveM, 2);                          // far sidewalk
for (const [z0, z1] of [[1.2, 1.4], [8.6, 8.8]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(XR - XL, .17, z1 - z0), curbM); c.position.set((XL + XR) / 2, -.075, (z0 + z1) / 2); add(c); }
const markM = new THREE.MeshStandardMaterial({ color: '#f4f1e6', roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 });
for (let x = XL; x < XR; x += 6) ground(x, x + 3, 4.95, 5.1, -.148, markM, 1);
for (const z of [2.1, 7.9]) ground(XL, XR, z - .05, z + .05, -.148, markM, 1);
const manTex = T(128, 128, (g, w, h) => { g.fillStyle = '#3a3c4e'; g.beginPath(); g.arc(64, 64, 62, 0, PI * 2); g.fill(); g.strokeStyle = '#6a6c80'; g.lineWidth = 5;
  for (let r = 18; r < 60; r += 13) { g.beginPath(); g.arc(64, 64, r, 0, PI * 2); g.stroke(); } for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(i) * 58, 64 + Math.sin(i) * 58); g.stroke(); } });
const man = new THREE.Mesh(new THREE.CircleGeometry(.4, 32), new THREE.MeshStandardMaterial({ map: manTex, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }));
man.rotation.x = -PI / 2; man.position.set(-5, -.147, 3.6); man.receiveShadow = true; G.add(man);
for (const x of [-12, 6]) { const gr = new THREE.Mesh(new THREE.PlaneGeometry(.7, .35), new THREE.MeshStandardMaterial({ color: '#2a2a36', polygonOffset: true, polygonOffsetFactor: -3 })); gr.rotation.x = -PI / 2; gr.position.set(x, -.146, 1.62); G.add(gr); }

// ======================= HOUSES =======================
const PAL = [
  { wall: '#f4b25c', trim: '#fff2dc', shut: '#2f8a78', base: '#c9774a' },   // apricot
  { wall: '#ec7a6e', trim: '#fff0e6', shut: '#2f5fa8', base: '#b8584f' },   // coral
  { wall: '#79cdb6', trim: '#f6fff9', shut: '#d65a4a', base: '#4f9c8a' },   // mint
  { wall: '#f6d466', trim: '#fffbe8', shut: '#3d6fb8', base: '#c8a23e' },   // yellow
  { wall: '#8fbbec', trim: '#f4f9ff', shut: '#f0a04a', base: '#5f88c0' },   // sky blue
  { wall: '#c79de0', trim: '#fbf4ff', shut: '#2f8a78', base: '#9a6fb8' },   // lilac
  { wall: '#f1e0c4', trim: '#ffffff', shut: '#b8443c', base: '#c4a884' },   // cream
  { wall: '#e9906a', trim: '#fff4ea', shut: '#3a8a5a', base: '#b56a4a' },   // terracotta
];
const PPM = 40;
// painted facade (front face). o: { doorX (m from left) -> no ground-floor window there, shop:true -> shop window }
function facadeTex(wd, ht, P, seed, o = {}) {
  const fh = 3.1, gh = 3.4, rows = Math.max(1, Math.floor((ht - gh - .4) / fh)), cols = Math.max(1, Math.round(wd / 2.4));
  const Wp = Math.min(1024, Math.round(wd * PPM)), Hp = Math.min(1024, Math.round(ht * PPM)), sx = Wp / wd, sy = Hp / ht;
  return T(Wp, Hp, (g, w, h) => {
    const Y = (m) => h - m * sy;  // metres from the bottom -> px
    g.fillStyle = P.wall; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(0, 0, w, h * .35);
    for (let i = 0; i < 260; i++) { g.fillStyle = hash(seed + i) > .5 ? 'rgba(255,255,255,.06)' : 'rgba(90,40,30,.05)'; g.beginPath();
      g.ellipse(hash(seed + i * 1.3) * w, hash(seed + i * 2.1) * h, 4 + hash(seed + i * 3) * 14, 2 + hash(seed + i * 4) * 6, 0, 0, PI * 2); g.fill(); }
    g.fillStyle = P.base; g.fillRect(0, Y(gh), w, gh * sy);
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = gh - .5; y > 0; y -= .5) g.fillRect(0, Y(y), w, 2);
    const cornice = (m, th) => { g.fillStyle = P.trim; g.fillRect(0, Y(m + th), w, th * sy); g.fillStyle = 'rgba(60,20,30,.28)'; g.fillRect(0, Y(m), w, .12 * sy); };
    cornice(gh, .22);
    for (let r = 1; r < rows; r++) if (hash(seed + r * 3) > .4) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, Y(gh + r * fh + .05), w, .06 * sy); }
    const shut = hash(seed + 7) > .35, boxes = hash(seed + 8) > .3, arch = hash(seed + 9) > .7;
    const ww = 1.0 + hash(seed + 10) * .25, wh = 1.55 + hash(seed + 11) * .2, cw = wd / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cx = (c + .5) * cw, y0 = gh + r * fh + .75, hv = hash(seed * 3.3 + r * 7 + c * 13);
      const x = (cx - ww / 2) * sx, yT = Y(y0 + wh), wp = ww * sx, hp = wh * sy;
      g.fillStyle = 'rgba(70,30,30,.22)'; g.fillRect(x - .16 * sx + 5, yT + 6, wp + .32 * sx, hp + .1 * sy);
      g.fillStyle = P.trim; g.beginPath(); if (arch) g.roundRect(x - .14 * sx, yT - .14 * sy, wp + .28 * sx, hp + .2 * sy, [wp * .6, wp * .6, 4, 4]); else g.rect(x - .14 * sx, yT - .14 * sy, wp + .28 * sx, hp + .2 * sy); g.fill();
      const gl = g.createLinearGradient(x, yT, x + wp, yT + hp); const lit = hv > .85;
      gl.addColorStop(0, lit ? '#ffe2a8' : '#2d4f8a'); gl.addColorStop(.5, lit ? '#ffc87a' : '#4f86c8'); gl.addColorStop(1, lit ? '#f0a860' : '#a9d6ff');
      g.fillStyle = gl; g.beginPath(); if (arch) g.roundRect(x, yT, wp, hp, [wp * .5, wp * .5, 0, 0]); else g.rect(x, yT, wp, hp); g.fill();
      if (hv < .35) { g.fillStyle = 'rgba(250,245,240,.85)'; g.fillRect(x, yT, wp * .28, hp); g.fillRect(x + wp * .72, yT, wp * .28, hp); }
      g.save(); g.beginPath(); g.rect(x, yT, wp, hp); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + wp * .15, yT + hp); g.lineTo(x + wp * .55, yT); g.lineTo(x + wp * .75, yT); g.lineTo(x + wp * .35, yT + hp); g.fill(); g.restore();
      g.fillStyle = P.trim; g.fillRect(x + wp / 2 - 3, yT, 6, hp); g.fillRect(x, yT + hp * .38, wp, 5);
      g.fillStyle = P.trim; g.fillRect(x - .22 * sx, Y(y0), wp + .44 * sx, .12 * sy); g.fillStyle = 'rgba(60,20,30,.3)'; g.fillRect(x - .22 * sx, Y(y0) + .12 * sy, wp + .44 * sx, .07 * sy);
      if (shut) for (const sx2 of [x - .14 * sx - wp * .5, x + wp + .14 * sx]) { g.fillStyle = P.shut; g.fillRect(sx2, yT - .1 * sy, wp * .5, hp + .1 * sy);
        g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 1; k < 9; k++) g.fillRect(sx2 + 3, yT + k * hp / 9, wp * .5 - 6, 3); }
      if (boxes && hash(hv * 17) > .45) { const by = Y(y0) - .02 * sy; g.fillStyle = '#7a4a32'; g.fillRect(x - .05 * sx, by - .28 * sy, wp + .1 * sx, .28 * sy);
        for (let k = 0; k < 9; k++) { g.fillStyle = k % 3 ? '#3f9a48' : '#58b85a'; g.beginPath(); g.arc(x + (k + .5) / 9 * wp, by - .3 * sy, .12 * sx, 0, PI * 2); g.fill(); }
        for (let k = 0; k < 6; k++) { g.fillStyle = pick(['#ff4f6a', '#ff8ac0', '#ffd23f', '#ffffff'], hash(hv * 31 + k)); g.beginPath(); g.arc(x + (k + .7) / 6.5 * wp, by - (.36 + hash(hv + k) * .12) * sy, .07 * sx, 0, PI * 2); g.fill(); } }
    }
    if (o.shop) { const x0 = .5 * sx, x1 = w - .5 * sx; g.fillStyle = P.trim; g.fillRect(x0 - 6, Y(2.8), x1 - x0 + 12, 2.5 * sy);
      const gl = g.createLinearGradient(0, Y(2.7), 0, Y(.45)); gl.addColorStop(0, '#3a5f96'); gl.addColorStop(1, '#8cc6ee'); g.fillStyle = gl; g.fillRect(x0, Y(2.7), x1 - x0, 2.25 * sy);
      for (let k = 0; k < 6; k++) { g.fillStyle = pick(['#ffcf5a', '#ff7a6a', '#7ad8c0', '#ffffff', '#c89ae6'], hash(seed + k * 5)); g.fillRect(x0 + (k + .3) / 6 * (x1 - x0), Y(1.1 + hash(seed + k) * .6), .35 * sx, (.6 + hash(seed + k) * .6) * sy); }
      g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x0 + 20, Y(.45)); g.lineTo(x0 + 120, Y(2.7)); g.lineTo(x0 + 170, Y(2.7)); g.lineTo(x0 + 70, Y(.45)); g.fill();
      g.fillStyle = P.trim; for (let k = 1; k < 3; k++) g.fillRect(x0 + k / 3 * (x1 - x0) - 3, Y(2.7), 6, 2.25 * sy); }
    else for (let c = 0; c < cols; c++) { const cx = (c + .5) * cw; if (o.doorX != null && Math.abs(cx - o.doorX) < 1.3) continue;
      const x = (cx - .5) * sx; g.fillStyle = P.trim; g.fillRect(x - 8, Y(2.65), 1.0 * sx + 16, 1.55 * sy);
      const gl = g.createLinearGradient(0, Y(2.55), 0, Y(1.2)); gl.addColorStop(0, '#2d4f8a'); gl.addColorStop(1, '#93c8f4'); g.fillStyle = gl; g.fillRect(x, Y(2.55), 1.0 * sx, 1.35 * sy);
      g.fillStyle = 'rgba(30,20,30,.35)'; for (let k = 0; k < 5; k++) g.fillRect(x + k * .25 * sx, Y(2.55), 4, 1.35 * sy); }
    const sh = g.createLinearGradient(0, h - .9 * sy, 0, h); sh.addColorStop(0, 'rgba(40,20,30,0)'); sh.addColorStop(1, 'rgba(40,20,30,.25)'); g.fillStyle = sh; g.fillRect(0, h - .9 * sy, w, .9 * sy);
  });
}
// house(x0, x1, base, ht, palette, seed, side, o): side +1 = near row (front faces +z at z=-3), -1 = far row (front faces -z at z=11)
const roofM = M('#5a4a6e'), roofM2 = M('#a8524a');
function house(x0, x1, base, ht, P, seed, side, o = {}) {
  const wd = x1 - x0, dp = 9, hg = new THREE.Group(); G.add(hg);
  hg.position.set((x0 + x1) / 2, base, side > 0 ? -3 : 11); hg.rotation.y = side > 0 ? 0 : PI;
  const front = new THREE.MeshStandardMaterial({ map: facadeTex(wd, ht, P, seed, o), roughness: .9 });
  const sideM = M(P.wall, { roughness: .9 });
  const b = add(new THREE.Mesh(new THREE.BoxGeometry(wd, ht, dp), [sideM, sideM, roofM, sideM, front, sideM]), hg); b.position.set(0, ht / 2, -dp / 2);
  const trimM = M(P.trim, { roughness: .8 });
  bx(wd + .3, .32, .45, trimM, 0, ht - .1, .1, .04, hg);
  bx(wd + .1, .14, .25, trimM, 0, 3.52, .06, .03, hg);
  if (hash(seed + 30) > .35) {                                                     // pitched roof (triangular prism)
    const sh = new THREE.Shape(); sh.moveTo(-dp / 2 - .2, 0); sh.lineTo(dp / 2 + .2, 0); sh.lineTo(0, 2.4 + hash(seed + 35)); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: wd - .02, bevelEnabled: false }); rg.rotateY(-PI / 2); rg.translate(wd / 2 - .01, 0, 0);
    const r = add(new THREE.Mesh(rg, hash(seed + 31) > .5 ? roofM : roofM2), hg); r.position.set(0, ht + .05, -dp / 2); }
  if (hash(seed + 32) > .45) for (let k = 0; k < 1 + (hash(seed + 33) > .5); k++) bx(.7, 2.4, .7, M('#b86a52'), (hash(seed + 34 + k) - .5) * wd * .7, ht + 1.2, -2.8, .03, hg);
  if (o.awning) { const aw = T(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : o.awning; g.fillRect(i * w / 8, 0, w / 8, h); }
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, h - 10, w, 10); });
    const a = add(new THREE.Mesh(new THREE.BoxGeometry(wd - 1, .06, 1.4), new THREE.MeshStandardMaterial({ map: aw, roughness: .9 })), hg); a.position.set(0, 3.0, .65); a.rotation.x = .38;
    const v = T(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : o.awning; g.beginPath(); g.moveTo(i * w / 16, 0); g.lineTo((i + 1) * w / 16, 0); g.lineTo((i + .5) * w / 16, h); g.fill(); } });
    const vm = noOL(new THREE.Mesh(new THREE.PlaneGeometry(wd - 1, .3), new THREE.MeshStandardMaterial({ map: v, transparent: true, alphaTest: .5, side: THREE.DoubleSide }))); vm.position.set(0, 2.6, 1.3); hg.add(vm); }
  return hg;
}
house(-34, -25, 0, 10, PAL[4], 11, 1, { shop: true, awning: '#2f8a78' });
house(-25, -17, 0, 11.5, PAL[3], 12, 1);
house(-17, -9, 0, 13, PAL[1], 13, 1, { shop: true, awning: '#3d6fb8' });
house(-9, 1, 0, 12, PAL[0], 14, 1, { doorX: 6 });                 // Zed's house
house(1, 10, 1.44, 12, PAL[2], 15, 1);
house(10, 18, 1.44, 10, PAL[5], 16, 1);
house(18, 27, 1.44, 14, PAL[6], 17, 1);
house(27, 36, 1.44, 11, PAL[7], 18, 1, { shop: true, awning: '#b8443c' });
house(36, 46, 1.44, 13, PAL[3], 19, 1);
house(-44, -34, 0, 12, PAL[6], 20, 1);
let fx0 = -46, fi = 0;
while (fx0 < 46) { const wd = 7 + hash(fi + 50) * 4, ht = 9 + hash(fi + 51) * 6; const shop = hash(fi + 52) > .45;
  house(fx0, fx0 + wd, 0, ht, PAL[(fi * 3 + 1) % PAL.length], 60 + fi, -1, shop ? { shop: true, awning: pick(['#d84a4a', '#2f8a78', '#3d6fb8', '#f0a04a'], hash(fi + 53)) } : {});
  fx0 += wd; fi++; }
for (const [x, s] of [[-58, 1], [58, -1]]) for (let i = 0; i < 3; i++) { const P = PAL[(i * 5 + (s > 0 ? 2 : 4)) % PAL.length];
  const hg = new THREE.Group(); hg.position.set(x, 0, -2 + i * 9); hg.rotation.y = s * PI / 2; G.add(hg);
  const ht = 11 + hash(i + 90 + s) * 6, front = new THREE.MeshStandardMaterial({ map: facadeTex(9, ht, P, 90 + i * 7 + s), roughness: .9 }), sm = M(P.wall);
  const b = add(new THREE.Mesh(new THREE.BoxGeometry(9, ht, 8), [sm, sm, roofM, sm, front, sm]), hg); b.position.set(0, ht / 2, -4); }

// ======================= ZED'S DOOR (porch) =======================
const DX = -3, DZ = -3;
const doorTrim = M('#fff2dc', { roughness: .8 }), doorRed = '#c8372f';
bx(.32, 2.75, .34, doorTrim, DX - .78, 1.375, DZ + .12, .04);  bx(.32, 2.75, .34, doorTrim, DX + .78, 1.375, DZ + .12, .04);
bx(1.95, .36, .42, doorTrim, DX, 2.88, DZ + .15, .05);
bx(2.3, .1, .9, M('#3a3a4e'), DX, 3.12, DZ + .42, .03);
for (const sx of [-1, 1]) { const br = cy(.02, .02, .7, M('#2a2a36'), DX + sx * 1.0, 3.0, DZ + .55, 6); br.rotation.x = .9; }
const hall = noOL(new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.7), new THREE.MeshBasicMaterial({ map: T(64, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a24'); gr.addColorStop(.75, '#3d2630'); gr.addColorStop(1, '#6a4038'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,190,120,.25)'; g.fillRect(w * .3, h * .2, w * .4, h * .25); }) })));
hall.position.set(DX, 1.35, DZ + .005); G.add(hall);
const doorTex = T(128, 256, (g, w, h) => { g.fillStyle = doorRed; g.fillRect(0, 0, w, h);
  for (const [x, y, ww, hh] of [[14, 96, 42, 70], [72, 96, 42, 70], [14, 182, 42, 60], [72, 182, 42, 60]]) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y, ww, 4); }
  const gl = g.createLinearGradient(0, 14, 0, 80); gl.addColorStop(0, '#2d4f8a'); gl.addColorStop(1, '#9ccaf0'); g.fillStyle = '#fff2dc'; g.fillRect(16, 12, 96, 72); g.fillStyle = gl; g.fillRect(22, 18, 84, 60);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(30, 78); g.lineTo(60, 18); g.lineTo(74, 18); g.lineTo(44, 78); g.fill(); g.fillStyle = '#fff2dc'; g.fillRect(62, 18, 4, 60);
  g.fillStyle = '#d6b45a'; g.fillRect(40, 166, 48, 8); });
const hinge = new THREE.Group(); hinge.position.set(DX - .6, 0, DZ + .06); G.add(hinge);
const doorM = new THREE.MeshLambertMaterial({ map: doorTex }), doorSide = ML(doorRed);
const doorP = add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.66, .08), [doorSide, doorSide, doorSide, doorSide, doorM, doorM]), hinge); doorP.position.set(.6, 1.34, 0);
core.sphere(.055, M('#e0b84a', { metalness: .6, roughness: .35 }), 1.05, 1.15, .08, hinge);
ground(DX - .55, DX + .55, DZ + .12, DZ + .8, .012, new THREE.MeshStandardMaterial({ map: T(64, 64, (g, w, h) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a22'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 4, 0); g.lineTo(i * 4, h); g.stroke(); } }), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), 1.1);
bx(.18, .3, .16, M('#2a2a36'), DX + 1.25, 2.35, DZ + .1, .02);
const wl = core.sphere(.08, new THREE.MeshBasicMaterial({ color: '#fff2c8' }), DX + 1.25, 2.32, DZ + .2, G); wl.castShadow = false;
const numTex = T(64, 64, (g, w, h) => { g.fillStyle = '#2a4a7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', w / 2, h / 2 + 3); });
bx(.26, .26, .03, new THREE.MeshStandardMaterial({ map: numTex }), DX + 1.25, 1.85, DZ + .02, .01);
bx(.12, .22, .04, M('#d8d0c0'), DX + .98, 1.25, DZ + .02, .01);
const potM = M('#c8643a'), leafM = ML('#3fa04a'), leafM2 = ML('#5cbc58');
for (const sx of [-1, 1]) { cy(.22, .17, .45, potM, DX + sx * 1.35, .225, DZ + .35, 16); cy(.24, .24, .06, potM, DX + sx * 1.35, .46, DZ + .35, 16);
  for (let k = 0; k < 4; k++) { const s = core.sphere(.17 + hash(k + sx * 7) * .07, k % 2 ? leafM : leafM2, DX + sx * 1.35 + (hash(k + 2 + sx) - .5) * .2, .62 + k * .1, DZ + .35 + (hash(k + 4) - .5) * .15, G); s.scale.y = .85; } }
bx(.4, .5, .18, M('#2f6fb8'), DX - 1.6, 1.25, DZ + .09, .04);
bx(.3, .03, .02, M('#1a2a40'), DX - 1.6, 1.38, DZ + .19, .005);

// ======================= STAIR + TERRACE =======================
const X0 = 1.0, RISE = .18, RUN = .30, N = 8, Z0 = -1.6, Z1 = 1.2, TOP = RISE * N, XT = X0 + RUN * N, ZF = 1.42;
const treadTex = T(256, 128, (g, w, h) => { g.fillStyle = '#d6cdc6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = hash(i + 3) > .5 ? 'rgba(255,255,255,.12)' : 'rgba(90,70,70,.1)'; g.fillRect(hash(i) * w, hash(i + 1) * h, 4, 3); }
  g.fillStyle = 'rgba(80,60,70,.2)'; for (let i = 1; i < 3; i++) g.fillRect(i * w / 3, 0, 3, h); });
const treadM = new THREE.MeshStandardMaterial({ map: treadTex, roughness: .9 }), riserM = M('#a89c96', { roughness: .9 }), noseM = M('#eee8e2');
for (let i = 0; i < N; i++) { const top = (i + 1) * RISE, x0 = X0 + i * RUN;
  const s = add(new THREE.Mesh(new THREE.BoxGeometry(XT - x0, top + .15, Z1 - Z0), [riserM, riserM, treadM, riserM, riserM, riserM])); s.position.set((x0 + XT) / 2, (top - .15) / 2, (Z0 + Z1) / 2);
  bx(.06, .04, Z1 - Z0 - .02, noseM, x0 + .03, top - .01, (Z0 + Z1) / 2, .01); }
const cheek = new THREE.Shape(); cheek.moveTo(X0 - .6, -.15); cheek.lineTo(XT + .01, -.15); cheek.lineTo(XT + .01, TOP + .25); cheek.lineTo(X0, .25 + RISE); cheek.lineTo(X0 - .6, .25 + RISE); cheek.closePath();
const cg = new THREE.ExtrudeGeometry(cheek, { depth: ZF - Z1, bevelEnabled: false }); { const p = cg.attributes.position, uv = cg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 1.2, p.getY(i) / 1.2); }
const cheekM = add(new THREE.Mesh(cg, stoneM)); cheekM.position.z = Z1;
const terr = add(new THREE.Mesh(new THREE.BoxGeometry(XR - XT, TOP + .15, ZF + 3), stoneM)); terr.position.set((XT + XR) / 2, (TOP - .15) / 2, (ZF - 3) / 2);
{ const p = terr.geometry.attributes.position, uv = terr.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 1.2, p.getY(i) / 1.2); }
ground(XT, XR, -3, ZF, TOP + .002, paveM, 2);
bx(XR - XT, .1, .26, curbM, (XT + XR) / 2, TOP + .02, ZF - .1, .02);
const plant = add(new THREE.Mesh(new THREE.BoxGeometry(XT - X0 + .6, TOP + .15, Z0 + 3), stoneM)); plant.position.set((X0 + XT - .6) / 2, (TOP - .15) / 2, (Z0 - 3) / 2);
bx(XT - X0 + .7, .1, .2, curbM, (X0 + XT - .6) / 2, TOP + .05, Z0 - .05, .02);
ground(X0 - .55, XT, -3, Z0 - .15, TOP + .05, M('#5a3a2a', { roughness: 1 }), 1);
const bushM = [ML('#3e9e4c'), ML('#57b85a'), ML('#2f8a46')], flowerM = [ML('#ff4f78'), ML('#ffd23f'), ML('#ff8ac0'), ML('#ffffff')];
for (let i = 0; i < 9; i++) { const x = X0 - .3 + (i + .5) / 9 * (XT - X0 + .4), z = -2.3 + (hash(i + 70) - .5) * .7, r = .28 + hash(i + 71) * .16;
  const b = core.sphere(r, bushM[i % 3], x, TOP + .05 + r * .7, z, G); b.scale.set(1.1, .8, 1);
  for (let k = 0; k < 3; k++) { const f = core.sphere(.05, flowerM[(i + k) % 4], x + (hash(i * 3 + k) - .5) * r * 1.4, TOP + .05 + r * 1.2, z + r * .6 * (hash(i + k * 5) - .2), G); f.castShadow = false; } }
const railM = M('#2c3a4c', { roughness: .6 }), railTopM = M('#34465c', { roughness: .55 });
const RZ = (Z1 + ZF) / 2;
const wallTop = (x) => x < X0 ? .25 + RISE : (x > XT ? TOP : .25 + RISE + (x - X0) / (XT - X0) * (TOP - RISE));
const railY = (x) => x < X0 ? .98 + RISE : (x > XT ? TOP + .98 : .98 + RISE + (x - X0) / (XT - X0) * (TOP - RISE));
const hr = new THREE.CatmullRomCurve3([V(X0 - .55, railY(X0 - .55), RZ), V(X0, railY(X0), RZ), V(XT, railY(XT), RZ), V(XT + .6, railY(XT + .6), RZ), V(28, railY(28), RZ)], false, 'centripetal');
add(new THREE.Mesh(new THREE.TubeGeometry(hr, 120, .045, 10), railTopM));
const mid = new THREE.CatmullRomCurve3([V(X0 - .55, wallTop(X0 - .55) + .4, RZ), V(X0, wallTop(X0) + .4, RZ), V(XT, wallTop(XT) + .55, RZ), V(XT + .6, wallTop(XT + .6) + .45, RZ), V(28, wallTop(28) + .45, RZ)], false, 'centripetal');
add(new THREE.Mesh(new THREE.TubeGeometry(mid, 100, .022, 6), railM));
{ let k = 0; for (let x = X0 - .5; x <= XT + .05; x += .3, k++) { const y0 = wallTop(x), y1 = railY(x), post = k % 4 === 0;
  cy(post ? .035 : .014, post ? .035 : .014, y1 - y0, post ? railTopM : railM, x, (y0 + y1) / 2, RZ, 6); }
  for (let x = XT + 1.2; x < 28; x += 1.2) cy(.03, .03, .98, railM, x, TOP + .49, RZ, 6); }
const HZ2 = Z0 + .09, hr2 = new THREE.CatmullRomCurve3([V(X0 - .1, railY(X0) - .08, HZ2), V(X0 + .2, railY(X0 + .2) - .08, HZ2), V(XT - .2, railY(XT - .2) - .08, HZ2), V(XT + .1, railY(XT - .2) - .08, HZ2)], false, 'centripetal');
add(new THREE.Mesh(new THREE.TubeGeometry(hr2, 40, .035, 8), railTopM));
for (const x of [X0 + .3, X0 + 1.2, XT - .3]) { const b = cy(.015, .015, .09, railM, x, railY(x) - .08, Z0 + .045, 6); b.rotation.x = PI / 2; }

// ======================= STREET FURNITURE =======================
const trunkM = M('#7a4b2e', { roughness: 1 }), folM = [ML('#3fa64e'), ML('#5cc25a'), ML('#2f8f45'), ML('#79d36a')];
function tree(x, z, s = 1, seed = 0, base = 0) { cy(.13 * s, .18 * s, 2.6 * s, trunkM, x, base + 1.3 * s, z, 10);
  ground(x - .6, x + .6, z - .6, z + .6, base + .006, new THREE.MeshStandardMaterial({ color: '#3a3446', polygonOffset: true, polygonOffsetFactor: -2 }), 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + seed, r = (.9 + hash(seed + i) * .5) * s;
    const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), folM[(i + seed + 8) % 4])); m.position.set(x + Math.cos(a) * .7 * s, base + (3.2 + hash(seed + i + 9) * .8) * s, z + Math.sin(a) * .7 * s); }
  const top = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 1), folM[(seed + 9) % 4])); top.position.set(x, base + 4.3 * s, z); }
tree(-7.3, .55, 1, 1); tree(-19, .55, 1.1, 2); tree(-31, .55, 1, 3);
for (const [x, s] of [[-14, 1.1], [-3.5, 1], [7, 1.2], [18, 1], [-25, 1.1], [29, 1]]) tree(x, 9.8, s, Math.abs(Math.round(x)));
tree(12, -.4, .9, 5, TOP); tree(22, -.4, 1, 6, TOP);
function lamp(x, z, base = 0) { const pm = M('#24524a', { metalness: .3, roughness: .5 });
  cy(.09, .12, .5, pm, x, base + .25, z, 12); cy(.05, .06, 3.8, pm, x, base + 2.4, z, 10); cy(.11, .11, .14, pm, x, base + 4.3, z, 12);
  cy(.14, .24, .45, M('#f6f0d8', { emissive: '#4a4020' }), x, base + 4.6, z, 6); cy(.32, .06, .22, pm, x, base + 4.92, z, 6); core.sphere(.05, pm, x, base + 5.08, z, G); }
lamp(-10.5, 1.0); lamp(-24, 1.0); lamp(1.6, 9.1); lamp(-15, 9.1); lamp(15, .9, TOP); lamp(16, 9.1);
bx(1.6, .08, .45, M('#b8743c'), -13.2, .48, -2.3, .02); bx(1.6, .45, .06, M('#b8743c'), -13.2, .75, -2.55, .02);
for (const sx of [-.7, .7]) bx(.06, .48, .45, M('#2c3a4c'), -13.2 + sx, .24, -2.35, .01);
cy(.22, .2, .8, M('#2f8a78'), -9.6, .4, .9, 14); cy(.24, .24, .06, M('#24524a'), -9.6, .83, .9, 14);
for (const x of [-5.6, -4.4, -12.4, -14.6]) { cy(.07, .08, .8, M('#2c3a4c'), x, .4, 1.0, 10); core.sphere(.08, M('#2c3a4c'), x, .82, 1.0, G); }
cy(.04, .04, 2.6, railM, 4.5, 1.3, 9.05, 8);
const sgn = cy(.32, .32, .04, M('#2f6fd0'), 4.5, 2.5, 9.05, 24); sgn.rotation.x = PI / 2;
const sgnI = cy(.22, .22, .05, M('#f4f1e6'), 4.5, 2.5, 9.05, 24); sgnI.rotation.x = PI / 2;

function car(x, z, col, ry = 0) {
  const cg = new THREE.Group(); cg.position.set(x, -.15, z); cg.rotation.y = ry; G.add(cg);
  const body = M(col, { roughness: .45, metalness: .1 }), glass = M('#2e4a7a', { roughness: .2, metalness: .3 }), dark = M('#1c1c26'), chrome = M('#d8dce6', { metalness: .6, roughness: .3 });
  bx(3.9, .62, 1.72, body, 0, .62, 0, .16, cg); bx(2.1, .58, 1.52, glass, -.15, 1.18, 0, .14, cg); bx(2.2, .1, 1.58, body, -.15, 1.47, 0, .06, cg);
  for (const sx of [-1, 1]) bx(.12, .56, 1.6, body, -.15 + sx * .95, 1.18, 0, .04, cg);
  bx(.1, .5, 1.6, body, -.15, 1.18, 0, .03, cg);
  for (const sx of [-1.3, 1.25]) for (const sz of [-1, 1]) { const w = cy(.33, .33, .26, dark, sx, .33, sz * .78, 18, cg); w.rotation.x = PI / 2; const hc = cy(.16, .16, .27, chrome, sx, .33, sz * .79, 14, cg); hc.rotation.x = PI / 2; }
  bx(.16, .2, 1.76, chrome, 1.96, .5, 0, .05, cg); bx(.16, .2, 1.76, chrome, -1.96, .5, 0, .05, cg);
  for (const sz of [-.6, .6]) { const hl = core.sphere(.1, new THREE.MeshBasicMaterial({ color: '#fff6d0' }), 1.94, .74, sz, cg); hl.scale.set(.4, 1, 1.4); const tl = core.sphere(.09, new THREE.MeshBasicMaterial({ color: '#e0302a' }), -1.94, .76, sz, cg); tl.scale.set(.4, 1, 1.5); }
  const sh = noOL(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.0), new THREE.MeshBasicMaterial({ map: core.glowTex, color: '#000', transparent: true, opacity: .35, depthWrite: false })));
  sh.rotation.x = -PI / 2; sh.position.y = .01; cg.add(sh); return cg;
}
car(-9.5, 7.55, '#e8453c'); car(-2.2, 7.55, '#f2c230', PI); car(5.6, 7.55, '#2fa79a'); car(-21, 2.45, '#3d7ae0', PI); car(16, 2.45, '#f08a3c'); car(-30, 7.55, '#c46ad8');

// ======================= PASSERS-BY =======================
// R1: passers-by get house-style faces (white sclera + pupils, brows, mouth), skin tones and hair caps (were blank mannequins)
const eyeM = new THREE.MeshBasicMaterial({ color: '#141018' }), scleraM = new THREE.MeshBasicMaterial({ color: '#fbfaf6' });
function person(coat, pants, shoe, hgt = 1.0, skin = '#f4f1ee', hair = '#3a2418', look = 0) {
  const g = new THREE.Group(); g.visible = false; G.add(g); const s = new THREE.Group(); s.scale.setScalar(hgt); g.add(s);
  const cm = M(coat), pm = M(pants), sm = M(shoe), skinM = M(skin, { roughness: .8 }), hm = M(hair);
  const torso = add(new THREE.Mesh(new THREE.CapsuleGeometry(.2, .32, 6, 14), cm), s); torso.position.y = .98; torso.scale.set(1, 1, .8);
  const head = add(new THREE.Mesh(new THREE.SphereGeometry(.27, 24, 16), skinM), s); head.position.y = 1.5; head.scale.set(.92, 1.12, .9);
  const cap = add(new THREE.Mesh(new THREE.SphereGeometry(.285, 24, 12, 0, PI * 2, 0, PI * (look === 1 ? .38 : .46)), hm), s); cap.position.set(0, 1.51, -.02); cap.scale.set(.94, 1.13, .93); cap.rotation.x = -.35;
  for (const sx of [-1, 1]) {
    const sc = add(new THREE.Mesh(new THREE.SphereGeometry(.058, 12, 10), scleraM), s, false); sc.position.set(sx * .085, 1.55, .222); sc.scale.set(.85, 1.2, .45);
    const e = add(new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), eyeM), s, false); e.position.set(sx * .082, 1.545, .246); e.scale.set(.85, 1.25, .4);
    const br = add(new THREE.Mesh(new THREE.BoxGeometry(.08, .016, .02), eyeM), s, false); br.position.set(sx * .088, 1.64, .222); br.rotation.set(-.25, 0, sx * (look === 2 ? .25 : -.12)); }
  const mo = add(new THREE.Mesh(new THREE.TorusGeometry(.04, .009, 6, 12, PI), eyeM), s, false); mo.position.set(0, 1.42, .235); mo.rotation.set(-.2, 0, PI);
  const legs = [], arms = [];
  for (const sx of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sx * .09, .72, 0); s.add(hip);
    const l = add(new THREE.Mesh(new THREE.CylinderGeometry(.075, .065, .64, 10), pm), hip); l.position.y = -.32;
    core.box(.14, .1, .24, sm, 0, -.67, .04, .04, hip); legs.push(hip);
    const sh = new THREE.Group(); sh.position.set(sx * .25, 1.15, 0); s.add(sh);
    const a = add(new THREE.Mesh(new THREE.CylinderGeometry(.055, .05, .46, 8), cm), sh); a.position.y = -.23; sh.rotation.z = sx * .12;
    const hd = add(new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), skinM), sh); hd.position.y = -.48; arms.push(sh); }
  // R3: upper body pivots at the hip (up), head at the neck (hd), so 10G figures can bend, crawl and lie prone
  const up = new THREE.Group(); up.position.y = .72; s.add(up); const hdG = new THREE.Group(); hdG.position.y = .58; up.add(hdG);
  for (const c of [...s.children]) { if (c === up || legs.includes(c)) continue; if (c.position.y > 1.3) { hdG.add(c); c.position.y -= 1.3; } else { up.add(c); c.position.y -= .72; } }
  return { g, s, legs, arms, up, hd: hdG };
}
// R3: rollator (walking frame) for the bent-over passer-by
function rollator(P) {
  const r = new THREE.Group(); P.g.add(r); const fm = M('#9aa6b8', { metalness: .5, roughness: .35 }), gm = M('#2a2a32'), tm = M('#3a6fd0');
  for (const sx of [-1, 1]) { const post = cy(.018, .018, .72, fm, sx * .22, .38, .66, 8, r); post.rotation.x = -.12;
    const grip = cy(.026, .026, .14, gm, sx * .22, .74, .62, 8, r); grip.rotation.x = PI / 2;
    for (const wz of [.56, .8]) { const wh = cy(.07, .07, .04, gm, sx * .22, .07, wz, 12, r); wh.rotation.z = PI / 2; } }
  const bar = cy(.016, .016, .44, fm, 0, .3, .72, 8, r); bar.rotation.z = PI / 2;
  bx(.36, .05, .2, tm, 0, .46, .7, .02, r);   // seat/basket
  return r;
}

const PPL = [person('#e8a23a', '#2d3a5a', '#f4f4f4', 1.05, '#f2c8a2', '#5a3420', 0), person('#d6455a', '#3a3040', '#2a2a2a', 1.0, '#b77a52', '#1c1418', 1),
  person('#4a7ad6', '#4a3a2a', '#f4f4f4', 1.1, '#e9b48c', '#d88a2a', 2)];
function pathFn(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  return { len: L[L.length - 1], at(s) { s = clamp(s, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.atan2(b[0] - a[0], b[2] - a[2])]; } }; }
const P0 = pathFn([[16, TOP, -.7], [XT + .2, TOP, -.7], [X0 - .1, 0, -.7], [-36, 0, -.7]]);
const P1 = pathFn([[-48, 0, 9.7], [48, 0, 9.7]]), P2 = pathFn([[46, 0, 10.2], [-46, 0, 10.2]]);
const WALK = [{ p: P0, v: 1.25, off: 6 }, { p: P1, v: 1.15, off: 40 }, { p: P2, v: 1.05, off: 31 }];
const stairY = (x) => x >= XT ? TOP : (x < X0 ? 0 : RISE * Math.min(N, Math.floor((x - X0) / RUN) + 1));
let autoWalk = true;
// R3: 10G world logic: nobody walks upright. P0 crawls on hands and knees (also down the stairs), P1 shuffles bent double
// behind a rollator, P2 lies prone and drags himself forward. Slow, lurching progress anchored so shot framings hold.
const STY = ['crawl', 'rollator', 'prone'], VS = [.3, .34, .14], CYC = [.9, 1.15, 1.7];
rollator(PPL[1]);
const sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function walkers(t, o = {}) {
  const on = o.on !== false, off = o.offset || 0, tq = Math.floor((t + off) * 12) / 12, ta = (o.anchor ?? 72) + off;
  PPL.forEach((P, i) => { P.g.visible = on && (!o.only || o.only.includes(i)); if (!P.g.visible) return;
    const w = WALK[i], per = w.p.len / w.v + 2, sA = ((((ta + w.off) % per) + per) % per) * w.v;
    const u = (tq - ta) / CYC[i], ui = Math.floor(u), uf = u - ui, st = STY[i];
    const s = clamp(sA + (ui + sm(uf / .7)) * CYC[i] * VS[i], 0, w.p.len);
    const [x, y, z, ry] = w.p.at(s); const onStair = i === 0 && x > X0 - .2 && x < XT + .2;
    P.g.position.set(x, onStair ? TOP * clamp((x - X0) / (XT - X0), 0, 1) : y, z); P.g.rotation.y = ry;
    const sw = Math.sin(u * 2 * PI), hg = P.s.scale.x; P.s.rotation.set(0, 0, 0); P.s.position.set(0, 0, 0);
    if (st === 'crawl') {
      P.s.position.y = .36 - .72 * hg; P.s.rotation.x = onStair ? .5 : 0; P.s.rotation.z = .05 * sw;
      P.up.rotation.x = 1.12 + .05 * sw; P.hd.rotation.x = -.95;
      P.legs[0].rotation.x = 1.05 + .14 * sw; P.legs[1].rotation.x = 1.05 - .14 * sw;
      P.arms[0].rotation.x = -1.12 - .28 * sw; P.arms[1].rotation.x = -1.12 + .28 * sw;
    } else if (st === 'rollator') {
      const lurch = Math.sin(PI * uf);
      P.s.position.y = -.05 - .03 * lurch; P.s.rotation.z = .08 * Math.sin(u * PI);   // stagger side to side
      P.up.rotation.x = .85 + .06 * lurch; P.hd.rotation.x = -.65;
      P.legs[0].rotation.x = -.05 + .2 * sw; P.legs[1].rotation.x = -.05 - .2 * sw;
      P.arms[0].rotation.x = P.arms[1].rotation.x = -1.62 + .05 * lurch;
    } else {   // prone: lying flat, pulling with the forearms
      const pl = sm(uf / .7);
      P.s.rotation.x = 1.5; P.s.position.y = .2 * hg; P.s.position.z = -.5;
      P.up.rotation.x = 0; P.hd.rotation.x = -1.1 + .08 * Math.sin(u * 2 * PI);
      P.legs[0].rotation.x = .05; P.legs[1].rotation.x = -.05;
      P.arms[0].rotation.x = PI - .9 * pl; P.arms[1].rotation.x = PI - .9 * (1 - pl);
    }
  });
}

// ======================= API =======================
function door(k) { hinge.rotation.y = -clamp(k) * 1.65; }
const LANE = .55;
const stepAt = (i) => W(X0 + (clamp(i, 0, N - 1) + .5) * RUN, (Math.floor(clamp(i, 0, N - 1)) + 1) * RISE, LANE);
const handrailAt = (i) => { const x = X0 + (clamp(i, 0, N - 1) + .5) * RUN; return W(x, railY(x) + .045, RZ); };
const anchors = { center: W(-1, 0, -.5), door: W(DX, 0, DZ + .1), doorOut: W(DX, 0, DZ + 1.4), stairBase: W(X0 - .45, 0, LANE),
  stairTop: W(XT + .6, TOP, LANE), handrail: handrailAt(3), camRoad: W(-1, -.15, 5) };
for (let i = 0; i < N; i++) anchors['step' + i] = stepAt(i);
const mood = { keyDir: [-5, 6, 9], keyCol: '#fff0d4', keyI: 2.3, rimA: '#ffd8a0', rimAI: 1.0, rimB: '#9fd4ff', rimBI: 1.3, rimDirA: [-3.5, 2.5, -9], rimDirB: [3.5, 2.5, -9],
  hemiSky: '#b4dcff', hemiGround: '#c4a888', hemi: .75, exp: 1.0, con: 1.15, sat: 1.22, gam: 1.0, lift: .02, tint: [1, 1, .98], vig: .18,
  bloomS: .2, bloomT: 1.6, bloomR: .5, env: .3, shadowR: 14, anti: 0 };
function update(t) { clouds.rotation.y = t * .003; door(0); if (autoWalk) walkers(t); else walkers(t, { on: false }); }
return { group, origin, anchors, mood, fx: 'exteriorDay', update, door, walkers, stepAt, handrailAt,
  setAutoWalk(v) { autoWalk = !!v; }, info: { rise: RISE, run: RUN, steps: N, stairX: [X0 + origin.x, XT + origin.x], lane: LANE } };
}
