// OWNER set: sky, city, roof, props. Returns {redL, update(t)}.
// Anime night rooftop: painted sky + moon halo + cloud/haze layers, 3-ring silhouette skyline (near/mid/far, unlit painted
// MeshBasic, no ink lines), tar-paper roof with props. Keep-out: nothing taller than the floor within r<4 m of (0,*,0)
// so cameras orbiting at <=3 m around (0,1.2,0) are never blocked.
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const noOL = (o) => { o.userData.noOutline = true; return o; };
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const pickH = (a, h) => a[Math.floor(h * a.length) % a.length];

// ================= SKY =================
const skyTex = core.canvasTex(16, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);            // canvas top = zenith, .5 = horizon
  gr.addColorStop(0, '#070920'); gr.addColorStop(.2, '#10143e'); gr.addColorStop(.32, '#26225a'); gr.addColorStop(.4, '#4a2f6e'); gr.addColorStop(.45, '#8a4a80');
  gr.addColorStop(.48, '#c46c86'); gr.addColorStop(.5, '#e08a86'); gr.addColorStop(.52, '#9a5278'); gr.addColorStop(.6, '#3a2556'); gr.addColorStop(1, '#140c28');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const sky = noOL(new THREE.Mesh(new THREE.SphereGeometry(185, 48, 24), flat({ map: skyTex, side: THREE.BackSide, depthWrite: false })));
sky.renderOrder = -20; scene.add(sky);

const starSets = [];
for (const [n, size, op, seed] of [[300, 1.7, .6, 11], [70, 3.0, .95, 77]]) {
  const sp = [];
  for (let i = 0; i < n; i++) { const a = hash(i * 3.1 + seed) * PI * 2, e = .26 + Math.pow(hash(i * 5.7 + seed), .8) * 1.15, r = 175;
    sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const p = noOL(new THREE.Points(gm, new THREE.PointsMaterial({ color: '#f4ecff', size, sizeAttenuation: false, fog: false, transparent: true, opacity: op, toneMapped: false, depthWrite: false })));
  p.renderOrder = -19; scene.add(p); starSets.push(p);
}

// moon: painted disc + halo layers (tight glow, wide soft glow, faint ring)
const MOON = V(16, 40, -118);
const moonTex = core.canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h);
  for (const [x, y, r, a] of [[.36, .4, .16, .22], [.58, .3, .1, .18], [.62, .6, .14, .2], [.42, .68, .08, .16], [.3, .55, .06, .14]]) {
    const gr = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); gr.addColorStop(0, `rgba(214,190,160,${a})`); gr.addColorStop(1, 'rgba(214,190,160,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); }
});
const moonMat = flat({ map: moonTex }); moonMat.color.setRGB(1.5, 1.42, 1.28);
const moon = noOL(new THREE.Mesh(new THREE.CircleGeometry(6, 48), moonMat)); moon.position.copy(MOON); moon.lookAt(0, 1, 0); moon.renderOrder = -18; scene.add(moon);
const ringTex = core.canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.62, 'rgba(255,255,255,0)'); gr.addColorStop(.74, 'rgba(255,255,255,.55)'); gr.addColorStop(.8, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const haloSpr = (map, color, s, op) => { const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, opacity: op })));
  sp.scale.set(s, s, 1); sp.position.copy(MOON).multiplyScalar(1.01); sp.renderOrder = -17; scene.add(sp); return sp; };
haloSpr(core.glowTex, '#ffe6b8', 26, .75); haloSpr(core.glowTex, '#c9a0ff', 95, .32); haloSpr(ringTex, '#ffd9c0', 52, .16);

// clouds: painted lumpy bands, moon-lit rim on top, dark belly
function cloudTex(seed, rim) {
  return core.canvasTex(512, 192, (g, w, h) => {
    const blobs = []; const n = 9 + Math.floor(hash(seed) * 6);
    for (let i = 0; i < n; i++) { const k = i / (n - 1); const x = w * (.1 + .8 * k + (hash(seed + i) - .5) * .06), r = h * (.13 + .2 * Math.sin(PI * k) * (.6 + hash(seed + i * 2) * .6));
      blobs.push([x, h * .66 - r * .55, r]); }
    const shape = () => { g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, PI * 2); } g.rect(w * .08, h * .62, w * .84, h * .1); };
    g.filter = 'blur(1px)'; g.fillStyle = rim; shape(); g.fill();                  // lit silhouette
    g.globalCompositeOperation = 'source-atop'; g.save(); g.translate(-w * .012, h * .07);      // body offset down-left -> thin moon rim on top-right
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a5a9e'); gr.addColorStop(.6, '#4a3d7c'); gr.addColorStop(1, '#3a3068'); g.fillStyle = gr; shape(); g.fill(); g.restore(); g.filter = 'none';
    g.globalCompositeOperation = 'source-over';
  });
}
const cTex = [cloudTex(3, '#b9a2e0'), cloudTex(19, '#e7a6c0'), cloudTex(41, '#a898e6')];
const clouds = new THREE.Group(); scene.add(clouds);
const cloudAt = (az, el, r, wd, i, op) => { const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * .375), flat({ map: cTex[i % 3], transparent: true, depthWrite: false, opacity: op })));
  m.position.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r); m.lookAt(0, m.position.y * .6, 0); m.renderOrder = -16; clouds.add(m); return m; };
for (let i = 0; i < 11; i++) cloudAt(i / 11 * PI * 2 + hash(i + 4) * .4, .12 + hash(i + 8) * .2, 150 + hash(i) * 15, 55 + hash(i + 2) * 45, i, .8);
for (let i = 0; i < 7; i++) cloudAt(i / 7 * PI * 2 + 1.3 + hash(i + 24) * .5, .5 + hash(i + 28) * .35, 140, 45 + hash(i + 22) * 35, i + 1, .5);
const streakTex = core.canvasTex(512, 64, (g, w, h) => { g.filter = 'blur(3px)';
  for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(${70 + i * 30},${55 + i * 20},${120 + i * 25},.85)`; g.beginPath(); g.ellipse(w * (.35 + i * .15), h * (.55 - i * .08), w * (.32 - i * .06), h * (.16 - i * .03), 0, 0, PI * 2); g.fill(); } });
for (const [dx, dy, s] of [[-4, -4.5, 62], [9, -9, 48]]) { const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(s, s / 8), flat({ map: streakTex, transparent: true, depthWrite: false, opacity: .9 })));
  m.position.set(MOON.x + dx, MOON.y + dy, MOON.z + 10); m.lookAt(0, 2, 0); m.renderOrder = -15; clouds.add(m); }

// ================= CITY (3 rings) =================
const RING = {
  near: { wall: ['#191533', '#100c22'], rim: '#55478a', win: .9, unlit: 'rgba(0,0,0,.28)', side: .62, top: '#1d1838', ppm: 14 },
  mid:  { wall: ['#2a2350', '#221b44'], rim: '#6a5898', win: .62, unlit: 'rgba(0,0,0,.18)', side: .78, top: '#2e2756', ppm: 9 },
  far:  { wall: ['#43336a', '#3a2d62'], rim: '#7c68a6', win: .38, unlit: null, side: .9, top: '#46376e', ppm: 6 },
};
const WARM = ['#ffcf7e', '#ffbb66', '#ffe0a6', '#ffc58a', '#ffd79a', '#ffb070'], COOL = ['#bfe8ff', '#d6f0ff'];
function facadeTex(seed, ring, wd, ht) {
  const P = RING[ring], cw = 1.7 + hash(seed + 1) * .7, fh = 2.9 + hash(seed + 2) * .4;
  const cols = Math.max(2, Math.round(wd / cw)), rows = Math.max(3, Math.round(ht / fh));
  const W2 = Math.min(512, Math.ceil(wd * P.ppm)), H2 = Math.min(1024, Math.ceil(ht * P.ppm));
  const litP = ring === 'near' ? .03 + hash(seed + 3) * .07 : (ring === 'mid' ? .06 : .08) + hash(seed + 3) * .13, office = hash(seed + 4) > .9;
  return core.canvasTex(W2, H2, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, P.wall[0]); gr.addColorStop(1, P.wall[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const cwp = w / cols, fhp = h / rows, ww = cwp * (.36 + hash(seed + 5) * .18), wh = fhp * (.36 + hash(seed + 6) * .14);
    g.fillStyle = 'rgba(255,255,255,.035)'; for (let r = 0; r < rows; r += 3) g.fillRect(0, r * fhp, w, Math.max(1, fhp * .08));
    for (let r = 1; r < rows; r++) {
      const floorOn = hash(seed * 13 + r * 1.7) < (office ? .25 : .55);        // whole floors stay dark -> clusters, not a grid
      let run = 0;
      for (let c = 0; c < cols; c++) {
        const x = c * cwp + (cwp - ww) / 2, y = r * fhp + (fhp - wh) * .45, hv = hash(seed * 31 + r * 17 + c * 3.3);
        if (run <= 0 && floorOn && hv < litP * 2.4) run = 1 + Math.floor(hash(hv * 99) * 3);
        if (run > 0) { run--; const cool = office || hash(hv * 7) > .94; g.globalAlpha = P.win * (.6 + hash(hv * 5) * .4);
          g.fillStyle = pickH(cool ? COOL : WARM, hash(hv * 3)); g.fillRect(x, y, ww, wh);
          if (hash(hv * 11) > .55) { g.fillStyle = 'rgba(80,30,40,.35)'; g.fillRect(x, y, ww * (.3 + hash(hv * 13) * .4), wh); }  // curtain
          g.globalAlpha = 1; }
        else if (P.unlit) { g.fillStyle = P.unlit; g.fillRect(x, y, ww, wh); }
      }
    }
    g.fillStyle = P.rim; g.fillRect(0, 0, w, Math.max(2, h * .012));               // moon-lit top edge
    const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,4,30,.35)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
  });
}
const YB = -48;
const moonDir = new THREE.Vector2(MOON.x, MOON.z).normalize();
function building(x, z, wd, dp, top, ring, seed) {
  const P = RING[ring], ht = top - YB, t = facadeTex(seed, ring, Math.max(wd, dp), ht), ry = Math.atan2(x, z);
  const geo = new THREE.BoxGeometry(wd, ht, dp); geo.clearGroups();
  const mats = [], cs = Math.cos(ry), sn = Math.sin(ry);
  [[1, 0], [-1, 0], null, null, [0, 1], [0, -1]].forEach((n, i) => {
    if (!n) { geo.addGroup(i * 6, 6, 99); return; }
    const wx = n[0] * cs + n[1] * sn, wz = -n[0] * sn + n[1] * cs;
    const k = clamp(.5 + .5 * (wx * moonDir.x + wz * moonDir.y)), m = flat({ map: t }); m.color.setScalar(lerp(P.side, 1.0, k)); mats.push(m); geo.addGroup(i * 6, 6, mats.length - 1);
  });
  mats.push(flat({ color: P.top })); geo.groups.forEach(gp => { if (gp.materialIndex === 99) gp.materialIndex = mats.length - 1; });
  const b = noOL(new THREE.Mesh(geo, mats)); b.position.set(x, YB + ht / 2, z); b.rotation.y = ry; scene.add(b);
  if (hash(seed + 15) > .6) {                                                     // set-back crown -> varied silhouette
    const sw = wd * (.45 + hash(seed + 16) * .3), sd = dp * (.5 + hash(seed + 17) * .3), sh2 = 2.5 + hash(seed + 18) * 7;
    const cr = noOL(new THREE.Mesh(new THREE.BoxGeometry(sw, sh2, sd), [mats[0], mats[1], mats[4], mats[4], mats[2], mats[3]])); cr.position.set((hash(seed + 19) - .5) * (wd - sw), ht / 2 + sh2 / 2, 0); b.add(cr);
    if (hash(seed + 20) > .5) { const an = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 4 + hash(seed + 21) * 6, 4), mats[4])); an.position.set(cr.position.x, ht / 2 + sh2 + an.geometry.parameters.height / 2, 0); b.add(an); }
  }
  if (ring !== 'far' && hash(seed + 9) > .45) {                                   // rooftop clutter silhouettes
    const tm = flat({ color: P.top }); const n2 = 1 + Math.floor(hash(seed + 10) * 3);
    for (let i = 0; i < n2; i++) { const tank = hash(seed + 11 + i) > .5, s = 1.2 + hash(seed + 12 + i) * 2.2;
      const m = noOL(new THREE.Mesh(tank ? new THREE.CylinderGeometry(s * .5, s * .5, s, 12) : new THREE.BoxGeometry(s * 1.4, s * .8, s), tm));
      m.position.set((hash(seed + 13 + i) - .5) * wd * .6, ht / 2 + (tank ? s * .5 + .8 : s * .4), (hash(seed + 14 + i) - .5) * dp * .6); b.add(m);
      if (tank) { const legs = noOL(new THREE.Mesh(new THREE.BoxGeometry(s * .7, .8, s * .7), tm)); legs.position.copy(m.position); legs.position.y = ht / 2 + .4; b.add(legs); } }
  }
  return b;
}
function ring(name, n, r0, r1, w0, w1, t0, t1, seed) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = seed + i * 7.31, a = (i + hash(s) * .6) / n * PI * 2, r = lerp(r0, r1, hash(s + 1)), wd = lerp(w0, w1, hash(s + 2)), dp = wd * (.7 + hash(s + 3) * .6);
    let top = lerp(t0, t1, Math.pow(hash(s + 4), 1.4)); if (name === 'far' && hash(s + 5) > .9) top += 22;
    out.push(building(Math.sin(a) * r, -Math.cos(a) * r, wd, dp, top, name, s));
  }
  return out;
}
ring('far', 50, 108, 140, 9, 22, 2, 30, 500);
ring('mid', 30, 58, 82, 10, 18, -4, 26, 300);
const near = ring('near', 19, 32, 46, 7, 12, -10, 20, 100);

// far landmark tower with blinking top light
const towerM = flat({ color: '#3b2e63' });
const tower = new THREE.Group(); tower.position.set(-62, 0, -126); scene.add(tower);
for (const [rt, rb, h, y] of [[1.2, 4.5, 40, 4], [.7, 1.2, 18, 33], [.2, .5, 14, 49]]) { const m = noOL(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 6), towerM)); m.position.y = y; tower.add(m); }
const deck = noOL(new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.6, 2.2, 10), towerM)); deck.position.y = 26; tower.add(deck);
const tLight = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ff4050', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
tLight.position.set(0, 56.5, 0); tLight.scale.set(4, 4, 1); tower.add(tLight);
const avL = [];
for (let i = 0; i < 5; i++) { const a = hash(i + 61) * PI * 2, r = 70 + hash(i + 62) * 60; const sp = noOL(new THREE.Sprite(tLight.material.clone()));
  sp.position.set(Math.sin(a) * r, 14 + hash(i + 63) * 14, -Math.cos(a) * r); sp.scale.set(2.2, 2.2, 1); scene.add(sp); avL.push(sp); }

// neon signs on two near buildings
function neon(text, color, b, vertical) {
  const tx = core.canvasTex(vertical ? 128 : 512, vertical ? 512 : 128, (g, w, h) => { g.fillStyle = 'rgba(20,8,30,1)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = color; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = color; g.font = `bold ${vertical ? 80 : 84}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) [...text].forEach((ch, i) => g.fillText(ch, w / 2, h * (i + .5) / text.length)); else g.fillText(text, w / 2, h / 2 + 4); });
  const m = flat({ map: tx }); m.color.setScalar(1.35);
  const p = noOL(new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 2.2 : 7, vertical ? 8.8 : 1.75), m));
  const bp = b.position, top = bp.y + b.geometry.parameters.height / 2, d = Math.hypot(bp.x, bp.z) - b.geometry.parameters.depth / 2 - .3;
  const dir = V(bp.x, 0, bp.z).normalize(); p.position.set(dir.x * d, top - (vertical ? 7 : 2.5), dir.z * d); p.lookAt(0, p.position.y, 0); scene.add(p); return p;
}
const topOf = (b) => b.position.y + b.geometry.parameters.height / 2;
const nearSorted = near.slice().sort((a, b) => topOf(b) - topOf(a));
const signs = [neon('HOTEL', '#ff5fa8', nearSorted[0], true), neon('24H', '#4ff0e0', nearSorted[2], false)];

// haze bands between rings (depth separation)
function haze(r, y0, y1, c, a, ro) {
  const tx = core.canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, `rgba(${c},${a * .45})`); gr.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = noOL(new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 72, 1, true), flat({ map: tx, transparent: true, depthWrite: false, side: THREE.BackSide })));
  m.position.y = (y0 + y1) / 2; m.renderOrder = ro; scene.add(m); return m;
}
haze(95, -48, 16, '176,92,132', .9, -13);
haze(53, -48, 6, '96,56,128', .75, -12);

// ================= ROOF =================
const RW = 20, RD = 18, RZ = -1;            // x -10..10, z -10..8
const tarTex = core.canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3a3454'; g.fillRect(0, 0, w, h);
  for (let s = 0; s < 4; s++) { const l = hash(s) > .5 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},${.02 + hash(s + 1) * .03})`; g.fillRect(0, s * 128, w, 128); }
  for (let i = 0; i < 1400; i++) { const l = hash(i * 1.3) > .5; g.fillStyle = l ? 'rgba(200,190,255,.035)' : 'rgba(10,5,25,.06)';
    g.beginPath(); g.ellipse(hash(i + .1) * w, hash(i + .2) * h, 2 + hash(i + .3) * 9, 1 + hash(i + .4) * 4, hash(i + .5) * PI, 0, PI * 2); g.fill(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(15,10,30,.22)'; g.beginPath(); const cx = hash(i + 40) * w, cy = hash(i + 41) * h, r = 14 + hash(i + 42) * 30;
    g.moveTo(cx + r, cy); for (let k = 1; k < 9; k++) { const an = k / 8 * PI * 2, rr = r * (.7 + hash(i * 9 + k) * .5); g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .7); } g.fill(); }
  for (let s = 0; s <= 4; s++) { const y = s * 128; g.fillStyle = 'rgba(18,12,34,.75)'; g.fillRect(0, y - 2, w, 3); g.fillStyle = 'rgba(120,110,170,.22)'; g.fillRect(0, y + 1, w, 2); }
  for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(18,12,34,.45)'; g.fillRect(hash(i + 70) * w, Math.floor(hash(i + 71) * 4) * 128 + 3, 2, 10); }
}, [5, 4.5]);
const roof = new THREE.Mesh(new THREE.BoxGeometry(RW, .5, RD), new THREE.MeshStandardMaterial({ map: tarTex, roughness: .92 })); roof.position.set(0, -.25, RZ); roof.receiveShadow = true; scene.add(roof);
const bodyTex = facadeTex(9001, 'near', RW, 40);
const body = noOL(new THREE.Mesh(new THREE.BoxGeometry(RW + .6, 40, RD + .6), flat({ map: bodyTex, color: '#b8b0d0' }))); body.position.set(0, -20.5, RZ); scene.add(body);

const concTex = core.canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#4e4670'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(20,10,40,.09)'; g.fillRect(hash(i + 90) * w, h * .2, 2 + hash(i + 91) * 5, h * (.4 + hash(i + 92) * .6)); }
  for (let i = 1; i < 4; i++) { g.fillStyle = 'rgba(20,10,40,.35)'; g.fillRect(i * w / 4, 0, 2, h); } }, [4, 1]);
const parM = new THREE.MeshStandardMaterial({ map: concTex, roughness: .9 }), capM = M('#6a6292', { roughness: .8 });
for (const [w, d, x, z] of [[RW + .4, .4, 0, RZ - RD / 2 - .2], [RW + .4, .4, 0, RZ + RD / 2 + .2], [.4, RD, -RW / 2 - .2, RZ], [.4, RD, RW / 2 + .2, RZ]]) {
  core.box(w, 1.1, d, parM, x, .55, z, .02); core.box(w + .14, .12, d + .14, capM, x, 1.16, z, .03);
}

// ---- stair hut (back-left) with door + warm lamp ----
const hutTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a5180'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(20,10,40,.08)'; g.fillRect(hash(i + 120) * w, 0, 3 + hash(i + 121) * 6, h * (.3 + hash(i + 122) * .7)); } });
const doorTex = core.canvasTex(256, 256, (g, w, h) => { g.drawImage(hutTex.image, 0, 0);
  g.fillStyle = '#2f3d5c'; g.fillRect(w * .33, h * .22, w * .34, h * .78); g.strokeStyle = '#1a1830'; g.lineWidth = 4; g.strokeRect(w * .33, h * .22, w * .34, h * .78);
  g.fillStyle = '#3a4a6e'; g.fillRect(w * .37, h * .3, w * .26, h * .2); g.fillStyle = '#c9b98a'; g.fillRect(w * .6, h * .6, w * .04, h * .025); });
const hutM = new THREE.MeshStandardMaterial({ map: hutTex, roughness: .9 }), doorM = new THREE.MeshStandardMaterial({ map: doorTex, roughness: .8 });
const hut = core.add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 2.6), [hutM, hutM, M('#4a4270'), hutM, doorM, hutM])); hut.position.set(-5.8, 1.35, -7.9);
core.box(3.5, .14, 2.9, capM, -5.8, 2.77, -7.9, .03);
core.box(.32, .14, .2, M('#2a2440'), -5.8, 2.28, -6.52, .02);
const bulb = core.add(new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, .9), toneMapped: false }))); bulb.position.set(-5.8, 2.15, -6.5); bulb.castShadow = false;
const lampGlow = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffb766', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .8 })));
lampGlow.position.set(-5.8, 2.15, -6.4); lampGlow.scale.set(1.6, 1.6, 1); scene.add(lampGlow);
const lampL = new THREE.PointLight('#ffad5c', 7, 6.5, 2); lampL.position.set(-5.8, 2.0, -6.1); scene.add(lampL);

// ---- antenna mast on the hut: lattice + crossbars + blinking red light ----
const mastM = M('#2c2546', { metalness: .3 });
const MX = -6.6, MZ = -8.5, MB = 2.84, MH = 5.2;
for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; core.cyl(.025, .03, MH, mastM, MX + Math.cos(a) * .16, MB + MH / 2, MZ + Math.sin(a) * .16, 6); }
for (let y = .5; y < MH; y += .7) { const r = core.cyl(.19, .19, .03, mastM, MX, MB + y, MZ, 3); r.castShadow = false; }
for (const [y, l] of [[MH - .4, 1.3], [MH - 1.0, 1.0], [MH - 1.6, .75]]) { const b = core.cyl(.018, .018, l, mastM, MX, MB + y, MZ, 6); b.rotation.z = PI / 2; b.rotation.y = .5; }
core.cyl(.012, .012, .7, mastM, MX, MB + MH + .35, MZ, 6);
const redL = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ff3040', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
redL.position.set(MX, MB + MH + .72, MZ); scene.add(redL);
const redBulb = core.add(new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2030', toneMapped: false })), scene, false); redBulb.position.copy(redL.position);

// ---- brick chimney (back-right) with fishbone TV antenna ----
const brickTex = core.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#35253a'; g.fillRect(0, 0, w, h);
  const bh = 24, bw = 64; for (let r = 0; r * bh < h; r++) for (let c = -1; c * bw < w; c++) { const x = c * bw + (r % 2) * bw / 2, hv = hash(r * 13 + c * 7);
    g.fillStyle = `rgb(${110 + hv * 30},${60 + hv * 18},${70 + hv * 16})`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 5); }
  const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(10,5,20,.45)'); sh.addColorStop(.25, 'rgba(10,5,20,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); });
const chim = core.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.1), new THREE.MeshStandardMaterial({ map: brickTex, roughness: .9 }))); chim.position.set(3.4, 1.4, -8.7);
core.box(1.35, .16, 1.35, capM, 3.4, 2.86, -8.7, .03);
for (const dx of [-.22, .22]) core.cyl(.13, .13, .4, M('#4a3a4a'), 3.4 + dx, 3.12, -8.7, 10);
core.cyl(.02, .02, 2.2, mastM, 3.0, 3.9, -9.05, 6);
for (let i = 0; i < 5; i++) { const b = core.cyl(.012, .012, .9 - i * .12, mastM, 3.0, 4.6 + i * .16, -9.05, 4); b.rotation.x = PI / 2; b.rotation.z = .3; }

// ---- water tank on legs (back-right) ----
const tankTex = core.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#6b5a8e'; g.fillRect(0, 0, w, h);
  for (let i = 1; i < 4; i++) { g.fillStyle = 'rgba(25,15,45,.55)'; g.fillRect(0, i * h / 4 - 2, w, 4); }
  for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(40,20,30,.18)'; g.fillRect(hash(i + 140) * w, h * .1, 4, h * (.5 + hash(i + 141) * .5)); } });
const TX = 6.8, TZ = -6.4;
core.cyl(1.5, 1.5, 2.2, new THREE.MeshStandardMaterial({ map: tankTex, roughness: .7 }), TX, 3.3, TZ, 28);
core.cyl(.15, 1.6, .5, M('#574a78'), TX, 4.65, TZ, 28);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) core.cyl(.08, .08, 2.25, mastM, TX + sx * 1.0, 1.12, TZ + sz * 1.0, 8);
for (const y of [.7, 1.6]) { const rg = core.add(new THREE.Mesh(new THREE.TorusGeometry(1.41, .025, 4, 4), mastM)); rg.position.set(TX, y, TZ); rg.rotation.set(PI / 2, 0, PI / 4); }
core.cyl(.06, .06, 2.4, M('#4a3f66'), TX - 1.45, 1.2, TZ + .3, 8);

// ---- AC unit (left) with fan grille + floor pipes ----
const fanTex = core.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#5c5484'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1834'; g.beginPath(); g.arc(w / 2, h / 2, w * .4, 0, PI * 2); g.fill();
  g.strokeStyle = '#7a72a8'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(w / 2, h / 2, w * .4 * i / 5, 0, PI * 2); g.stroke(); }
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(i * PI / 2) * w * .4, h / 2 + Math.sin(i * PI / 2) * w * .4); g.stroke(); } });
const acSide = M('#4e4776'); const ac = core.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.5), [acSide, acSide, new THREE.MeshStandardMaterial({ map: fanTex, roughness: .7 }), acSide, acSide, acSide]));
ac.position.set(-7.6, .68, -2.6);
core.box(2.3, .08, 1.6, M('#3a3360'), -7.6, .04, -2.6, .02);
function pipe(pts, r, mat) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .1); return core.add(new THREE.Mesh(new THREE.TubeGeometry(c, 48, r, 8), mat)); }
const pipeM = M('#4c4470', { metalness: .2 });
pipe([[-6.6, .25, -2.2], [-5.6, .12, -2.4], [-5.2, .12, -5.0], [-5.0, .12, -6.4]], .07, pipeM);
pipe([[-6.6, .2, -3.0], [-6.2, .1, -4.2], [-8.8, .1, -6.0], [-9.7, .1, -6.6]], .05, M('#2b2540'));
function vent(x, z, h, goose) { core.cyl(.13, .13, h, pipeM, x, h / 2, z, 12); core.cyl(.15, .15, .06, M('#3a3360'), x, .03, z, 12);
  if (goose) { const t = core.add(new THREE.Mesh(new THREE.TorusGeometry(.2, .13, 8, 16, PI), pipeM)); t.position.set(x + .2, h, z); core.cyl(.15, .15, .12, pipeM, x + .4, h - .04, z, 12); }
  else core.cyl(.04, .28, .2, M('#3e3664'), x, h + .12, z, 14); }
vent(-4.4, 2.9, .9, false); vent(-4.9, 3.4, .6, false); vent(5.6, 3.0, 1.0, true); vent(-2.2, -6.2, .8, true); vent(1.0, 5.6, .7, false);

// ---- crates (right) ----
const crateTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a5f42'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(255,200,150,${.03 + hash(i + 161) * .05})`; g.fillRect(0, i * h / 4, w, h / 4); g.fillStyle = 'rgba(40,20,15,.6)'; g.fillRect(0, i * h / 4, w, 3); }
  g.strokeStyle = '#5a3a28'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.beginPath(); g.moveTo(18, 18); g.lineTo(w - 18, h - 18); g.stroke(); });
const crateM = new THREE.MeshStandardMaterial({ map: crateTex, roughness: .85 });
const crate = (s, x, y, z, ry) => { const m = core.add(new THREE.Mesh(new THREE.BoxGeometry(s, s * .8, s), crateM)); m.position.set(x, y + s * .4, z); m.rotation.y = ry; return m; };
crate(.95, 5.3, 0, .6, .15); crate(.8, 6.25, 0, .2, -.2); crate(.7, 5.4, .76, .55, .5); crate(.6, 4.9, 0, 1.6, .9);
core.cyl(.2, .16, .36, M('#4f7a9a'), -4.6, .18, -1.0, 14);

// ---- clothesline (back-right diagonal), cloth sways ----
const CL = [V(3.8, 0, -5.4), V(8.4, 0, -1.6)], clDir = Math.atan2(CL[1].x - CL[0].x, CL[1].z - CL[0].z);
for (const p of CL) { core.cyl(.04, .05, 2.15, mastM, p.x, 1.07, p.z, 8); const tb = core.cyl(.025, .025, .5, mastM, p.x, 2.08, p.z, 6); tb.rotation.set(PI / 2, 0, 0); tb.rotation.y = clDir + PI / 2; }
const lineCurve = new THREE.QuadraticBezierCurve3(V(CL[0].x, 2.05, CL[0].z), V((CL[0].x + CL[1].x) / 2, 1.78, (CL[0].z + CL[1].z) / 2), V(CL[1].x, 2.05, CL[1].z));
core.add(new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 32, .008, 5), M('#d8d0e8')), scene, false);
const cloth = [];
const clothCols = [['#e8e4f2', '#c9c2df'], ['#f2a7b8', '#e08aa0'], ['#9fe0cf', '#7cc4b4'], ['#f1e6c8', '#d8c9a0']];
[[.18, .55, .8], [.38, .42, .55], [.6, .6, .9], [.8, .38, .5]].forEach(([u, w, h], i) => {
  const [c1, c2] = clothCols[i]; const tx = core.canvasTex(64, 64, (g, W2, H2) => { g.fillStyle = c1; g.fillRect(0, 0, W2, H2); g.fillStyle = c2; if (i % 2) for (let k = 0; k < 4; k++) g.fillRect(0, k * 16 + 4, W2, 5); else g.fillRect(0, H2 - 10, W2, 6); });
  const geo = new THREE.PlaneGeometry(w, h, 1, 4); geo.translate(0, -h / 2, 0);
  const m = core.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: .9 })));
  m.position.copy(lineCurve.getPoint(u)); m.rotation.order = 'YXZ'; m.rotation.y = clDir - PI / 2; cloth.push(m);
});

// ---- puddles: painted sky reflection, soft edges (flat -> never block the camera) ----
function puddleTex(seed) {
  return core.canvasTex(256, 256, (g, w, h) => {
    const blobs = []; for (let i = 0; i < 6; i++) blobs.push([w * (.3 + hash(seed + i) * .4), h * (.35 + hash(seed + i + 9) * .3), w * (.12 + hash(seed + i + 19) * .14)]);
    g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, PI * 2); } g.fill(); g.filter = 'none';
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#22265a'); gr.addColorStop(.45, '#4e3c86'); gr.addColorStop(.75, '#d07a96'); gr.addColorStop(1, '#3a2c6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,236,210,.8)'; g.beginPath(); g.ellipse(w * .55, h * .4, w * .18, h * .016, -.6, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(255,190,120,.35)'; for (let i = 0; i < 6; i++) g.fillRect(w * (.35 + hash(seed + i + 40) * .3), h * (.45 + hash(seed + i + 50) * .2), 3, 7);
    g.strokeStyle = 'rgba(200,190,255,.35)'; g.lineWidth = 2; for (const [x, y, r] of blobs.slice(0, 2)) { g.beginPath(); g.ellipse(x, y, r * .5, r * .35, 0, 0, PI * 2); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  });
}
for (const [x, z, s, r, i] of [[1.9, 1.7, 2.0, .3, 1], [-2.9, -2.4, 2.6, 1.2, 2], [3.6, -3.2, 1.7, 2.0, 3], [-1.0, 4.8, 2.2, .7, 4]]) {
  const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(s, s), flat({ map: puddleTex(i * 37), transparent: true, depthWrite: false, opacity: .9, polygonOffset: true, polygonOffsetFactor: -2 })));
  m.rotation.set(-PI / 2, 0, r); m.position.set(x, .006, z); m.renderOrder = -1; scene.add(m);
}

// ================= UPDATE =================
const update = (t) => {
  const k = (t * .8) % 1, on = k < .22 ? 1 : Math.max(.08, 1 - (k - .22) * 9);
  redL.material.opacity = on; redL.scale.set(.5 + .5 * on, .5 + .5 * on, 1); redBulb.material.color.setRGB(.4 + 1.6 * on, .1, .15);
  const on2 = (((t + .4) * .55) % 1) < .25 ? 1 : .15; tLight.material.opacity = on2; for (const a of avL) a.material.opacity = on2;
  clouds.rotation.y = t * .004;
  starSets[1].material.opacity = .75 + .2 * Math.sin(t * 5.3); starSets[0].material.opacity = .5 + .08 * Math.sin(t * 3.7 + 1);
  cloth.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.6 + i * 1.3) * .07 + .04; });
  signs[0].material.color.setScalar(t % 1.7 > 1.62 ? .6 : 1.35);
  lampGlow.material.opacity = .75 + .05 * Math.sin(t * 9);
};
  return { redL, update };
}
