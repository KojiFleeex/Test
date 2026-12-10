// SET A — Zed's bedroom (OWNER: SET_A). Origin x=0. Room 5 x 4 m (x -2.5..2.5, z -2..2), ceiling 2.6 m. Up = +y.
// Layout (top view, default camera at +z): back wall z=-2 with the WINDOW (x -.45..85, y .9..2.15); bed head against the
// back wall on the left (x -2.35..-1.35, z -1.9..0.05); bedside table + lamp right of the bed; plant + VOLT poster right of
// the window; gaming desk + chair + shelf on the right wall; dining table with pizza/plate/glass on the round rug at
// (1.3, .75); door in the left wall (z .75..1.6); dresser + TV on the front wall; pendant lamp in the middle of the ceiling.
//
// API (returned object, besides the contract keys group/origin/anchors/mood/fx/update):
//   set(p)        FULL state for this frame (unspecified keys -> defaults). Call it every frame BEFORE S.use('A', t):
//                   const A = S.sets.A; A.set({ time:'morning', bedSag:.8 }); const st = S.use('A', t);
//     time       'morning' | 'day' | 'evening' | 'night' | 'season'   (default 'morning')
//     blend      [nameA, nameB, k]  cross-fade two moods (overrides time), e.g. ['day','evening',.4]
//     season     0..1  spring(0) -> summer(.33) -> autumn(.67) -> winter(1). Always drives the tree outside + snow
//                (winter > .8: snow falling, snow on the sill, frosted glass); with time:'season' it also drives the light
//                (time-lapse montage: sun colour/angle, sky). Default .3 (summer).
//     bedSag     0..1  mattress sinks (vertex deformation, max ~30 cm, side rails bow). pillowSink 0..1 (default = bedSag).
//     sagAt      [x,z] local centre of the dip (default [-1.85,-.75], under Zed's pelvis).
//     cracks     0..1  floor cracks grow from impactAt; .15+ dent mark; .5+ boards buckle; .85..1 a HOLE opens (joist pit).
//     impactAt   [x,z] local crack centre (default [-.35,.55]) -> anchors.floorImpact follows.
//     ceilingDent 0..1 plaster crater + radial cracks above the bed; plaster chunks land on the blanket from .45.
//     plateCrack 0..1  crack line grows across the plate; > .6 the plate splits into two halves.
//     pizzaOpen  0..1  lid angle (0 shut, 1 open ~110 deg).   slice 'box' | 'plate' | 'hidden'  (props.slice for custom moves)
//     water      0..1  water level in the glass (default .8).
//     dust       0..1  dust layer on every up-facing surface of the set (+ cobwebs in the corners from .4).
//     clock      hours (float) for the wall clock (default from mood). month 0..11 calendar page (default from season).
//     lamp / desk / led / mon  override interior light levels (pendant, bedside lamp, LED strip, monitor), 0..1+.
//     hide       ['front','left',...] force-hide walls this frame;  show [...] force-show. Others: auto.
//   setTime(name)          shortcut, keeps the other params (prefer set()).
//   hideWall(name, mode)   persistent per-wall mode: true = hide, false = always show, 'auto' (default).
//                          Names: back front left right ceiling. AUTO: a wall is hidden whenever the camera is behind it
//                          (or < 15 cm in front of it); the ceiling when the camera is above 2.5 m. Evaluated right before
//                          each render, so any camera works. Hidden walls still CAST SHADOWS (sun only enters via window).
//   props        { slice, pizzaLid, pizzaBox, plate, plateHalves, glass, bed, pillow, mattress, blanket, chair, stool,
//                  monitor, pendant, door, plant, crackGroup } Object3Ds for shot tweaks (re-set every frame by set()).
//   mattTop(x,z) world y of the (sagged) mattress surface (to lay Zed / objects on the bed).
//   anchors      bed (lying point = mattress surface under the pelvis; head toward -z / pillow), bedEdge (sit point,
//                right edge), floorImpact, table (top centre), plate, glass, pizza, door (floor in front of the door),
//                window (glass centre), ceilingAboveBed, desk, deskChair. bed / bedEdge / floorImpact follow set().
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, hash, V, clamp, lerp } = core; const PI = Math.PI;
const origin = V(0, 0, 0); const group = new THREE.Group(); group.position.copy(origin); scene.add(group);
const G = group;
const noOL = (o) => { o.userData.noOutline = true; o.userData.outline = false; return o; };
const flat = (o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
const SM = (o = {}) => new THREE.MeshStandardMaterial({ roughness: .8, ...o });
const M = (c, o = {}) => SM({ color: c, ...o });
const TM = (t, o = {}) => SM({ map: t, ...o });
const TX = core.canvasTex;
const box = (w, h, d, m, x, y, z, r = .012, par = G) => core.box(w, h, d, m, x, y, z, r, par);
const pbox = (w, h, d, m, x, y, z, par = G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return core.add(o, par); };
const cyl = (rt, rb, h, m, x, y, z, seg = 24, par = G) => core.cyl(rt, rb, h, m, x, y, z, seg, par);
const mesh = (geo, m, par = G, sh = true) => core.add(new THREE.Mesh(geo, m), par, sh);
const v2 = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));
const H = (n) => hash(n * 1.37 + 7.1);
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const RW = 5, RD = 4, CH = 2.6, WT = .12;
const WIN = { x0: -.45, x1: .85, y0: .9, y1: 2.15 };

// ================= TEXTURES =================
const PPM = 400;
const floorTex = TX(2048, 1640, (g, w, h) => {
  const rowH = .14 * PPM, cols = ['#c98a4b', '#b87a3e', '#d39555', '#c4803f', '#ad6f38', '#cf8f50', '#b9773d'];
  for (let r = 0; r * rowH < h; r++) {
    let x = -H(r * 3.3) * 1.2 * PPM, k = 0;
    while (x < w) {
      const L = (.7 + H(r * 7 + k * 3.1) * 1.1) * PPM, y = r * rowH, c = cols[Math.floor(H(r * 11 + k * 5) * cols.length)];
      g.fillStyle = c; g.fillRect(x, y, L, rowH);
      const gr = g.createLinearGradient(0, y, 0, y + rowH); gr.addColorStop(0, 'rgba(255,230,190,.10)'); gr.addColorStop(1, 'rgba(60,25,5,.10)'); g.fillStyle = gr; g.fillRect(x, y, L, rowH);
      g.strokeStyle = 'rgba(95,45,15,.22)'; g.lineWidth = 1.6;
      for (let q = 0; q < 4; q++) { const yy = y + rowH * (.18 + q * .22 + H(r + k + q) * .08); g.beginPath(); g.moveTo(x, yy);
        for (let s = 0; s <= 8; s++) g.lineTo(x + L * s / 8, yy + Math.sin(s * 1.7 + H(q + r) * 6) * 2.2); g.stroke(); }
      if (H(r * 5 + k) > .72) { const kx = x + L * (.2 + H(r + k * 9) * .6), ky = y + rowH * .5; g.fillStyle = 'rgba(90,40,12,.45)'; g.beginPath(); g.ellipse(kx, ky, 9, 5, 0, 0, PI * 2); g.fill();
        g.strokeStyle = 'rgba(90,40,12,.3)'; g.beginPath(); g.ellipse(kx, ky, 18, 9, 0, 0, PI * 2); g.stroke(); }
      g.fillStyle = 'rgba(45,18,6,.85)'; g.fillRect(x, y, 3, rowH); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(x + 3, y, 2, rowH);
      g.fillStyle = 'rgba(40,20,10,.7)'; for (const yy of [.28, .72]) { g.beginPath(); g.arc(x + 12, y + rowH * yy, 2.6, 0, PI * 2); g.fill(); }
      x += L; k++;
    }
    g.fillStyle = 'rgba(45,18,6,.9)'; g.fillRect(0, r * rowH - 1.5, w, 3); g.fillStyle = 'rgba(255,220,170,.28)'; g.fillRect(0, r * rowH + 1.5, w, 2);
  }
  const ao = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(40,15,20,.45)'); gr.addColorStop(1, 'rgba(40,15,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  ao(0, 0, 0, 90); ao(0, h, 0, h - 90); ao(0, 0, 90, 0); ao(w, 0, w - 90, 0);
});
floorTex.repeat.set(1 / RW, 1 / RD); floorTex.offset.set(.5, .5);

const wallTex = TX(512, 512, (g, w, h) => {
  g.fillStyle = '#6676c4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(30,20,80,.05)'; g.fillRect(i * w / 8, 0, w / 8, h); }
  g.fillStyle = 'rgba(255,240,255,.09)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = (i + .5) * w / 8, y = (j + (i % 2) * .5) * h / 8;
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 9); g.lineTo(x - 6, y); g.fill(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${H(i) > .5 ? '255,255,255' : '20,10,60'},.035)`; g.fillRect(H(i + .3) * w, H(i + .6) * h, 3 + H(i + .9) * 10, 2 + H(i + 1.2) * 6); }
});
const wainTex = TX(512, 256, (g, w, h) => {
  g.fillStyle = '#3b4688'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) { const x = i * w / 2 + 18, ww = w / 2 - 36; g.strokeStyle = 'rgba(15,10,45,.65)'; g.lineWidth = 5; g.strokeRect(x, 26, ww, h - 52);
    g.strokeStyle = 'rgba(150,160,240,.25)'; g.lineWidth = 3; g.strokeRect(x + 5, 31, ww - 10, h - 62); }
});
const ceilTex = TX(1024, 820, (g, w, h) => {
  g.fillStyle = '#f1e3cf'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = H(i) > .5 ? 'rgba(255,255,255,.18)' : 'rgba(120,90,70,.06)'; g.beginPath(); g.arc(H(i + .1) * w, H(i + .2) * h, 1 + H(i + .3) * 3, 0, PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(110,80,60,.25)'; g.lineWidth = 1.2;
  for (let c = 0; c < 5; c++) { let x = H(c + 40) * w, y = H(c + 41) * h; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (H(c * 9 + s) - .5) * 40; y += (H(c * 9 + s + 50) - .3) * 30; g.lineTo(x, y); } g.stroke(); }
  const st = g.createRadialGradient(w * .78, h * .3, 5, w * .78, h * .3, 70); st.addColorStop(0, 'rgba(170,120,60,.14)'); st.addColorStop(1, 'rgba(170,120,60,0)'); g.fillStyle = st; g.fillRect(0, 0, w, h);
});
ceilTex.repeat.set(1 / RW, 1 / RD); ceilTex.offset.set(.5, .5);
const woodTex = TX(256, 256, (g, w, h) => {
  g.fillStyle = '#a5643a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,30,10,.3)'; g.lineWidth = 2;
  for (let i = 0; i < 16; i++) { g.beginPath(); const y0 = i * 16 + H(i) * 8; g.moveTo(0, y0); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x * .05 + i) * 3); g.stroke(); }
  g.fillStyle = 'rgba(255,210,160,.08)'; g.fillRect(0, 0, w, h / 2);
});
const darkWoodTex = TX(256, 256, (g, w, h) => { g.drawImage(woodTex.image, 0, 0); g.fillStyle = 'rgba(40,10,20,.45)'; g.fillRect(0, 0, w, h); });
const blanketTex = TX(512, 512, (g, w, h) => {
  g.fillStyle = '#f2752b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const y = i * h / 4 + h / 8; g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += 32) g.lineTo(x + 16, y + ((x / 32) % 2 ? -14 : 14)); g.lineTo(w, y + 10); for (let x = w; x >= 0; x -= 32) g.lineTo(x, y + 10 + ((x / 32) % 2 ? -14 : 14)); g.fill(); }
  g.strokeStyle = 'rgba(120,30,10,.35)'; g.lineWidth = 2; g.setLineDash([7, 6]); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); } g.setLineDash([]);
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 300; i++) g.fillRect(H(i) * w, H(i + 3) * h, 2, 2);
}, [2, 2]);
const sheetTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#eef0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8c4f0'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 6, h); g.fillStyle = '#5a6ad0'; g.fillRect(0, h - 26, w, 10); }, [3, 1]);
const mattTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#e6ecf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fb3dc'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 4, h);
  g.fillStyle = 'rgba(60,70,120,.35)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 4, 0, PI * 2); g.fill(); } }, [3, 3]);
const pillowTex = TX(256, 128, (g, w, h) => { g.fillStyle = '#fff6e6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(190,150,110,.5)'; g.lineWidth = 3; g.setLineDash([6, 5]); g.strokeRect(10, 10, w - 20, h - 20); g.setLineDash([]);
  g.fillStyle = '#ffcf4a'; g.beginPath(); const bx = w * .75, by = h * .5; g.moveTo(bx - 4, by - 26); g.lineTo(bx + 10, by - 26); g.lineTo(bx + 2, by - 4); g.lineTo(bx + 14, by - 4); g.lineTo(bx - 10, by + 28); g.lineTo(bx - 2, by + 4); g.lineTo(bx - 14, by + 4); g.fill(); });
function poster(kind) {
  return TX(288, 400, (g, w, h) => {
    if (kind === 'volt') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16102e'); gr.addColorStop(1, '#2a0f3e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(120,255,90,${.08 + H(i) * .1})`; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h * .45); const a = i / 18 * PI * 2; g.lineTo(w / 2 + Math.cos(a) * 400, h * .45 + Math.sin(a) * 400); g.stroke(); }
      g.fillStyle = '#c6ff3a'; g.strokeStyle = '#0a0a14'; g.lineWidth = 8; g.beginPath(); const c = [[.55, .1], [.28, .5], [.47, .5], [.38, .82], [.74, .4], [.53, .4], [.66, .1]]; c.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.closePath(); g.stroke(); g.fill();
      g.font = 'bold 74px sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeText('VOLT', w / 2, h * .95); g.fillStyle = '#ffe13a'; g.fillText('VOLT', w / 2, h * .95);
      g.font = 'bold 20px sans-serif'; g.fillStyle = '#7cf0ff'; g.fillText('MAX ENERGY', w / 2, h * .8 + 26);
    } else if (kind === 'quest') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff7a59'); gr.addColorStop(.5, '#ffc15a'); gr.addColorStop(.52, '#5a3a8a'); gr.addColorStop(1, '#2a1a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(w / 2, h * .5, 60, PI, 0); g.fill();
      g.fillStyle = '#3a2266'; for (let i = 0; i < 9; i++) { const x = i * 36 - 10, hh = 30 + H(i + 4) * 70; g.fillRect(x, h * .52 - hh * .3, 36, hh); }
      const px = 12, hero = ['..XX..', '.XXXX.', '..XX..', '.XXXX.', 'X.XX.X', '..XX..', '.X..X.'];
      hero.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') { g.fillStyle = j < 2 ? '#2ad0c0' : '#1a1030'; g.fillRect(w / 2 - 36 + i * px, h * .55 + j * px, px, px); } }));
      g.fillStyle = '#e8f0ff'; g.fillRect(w / 2 + 36, h * .55 - 20, 6, 70);
      g.font = 'bold 44px monospace'; g.textAlign = 'center'; g.fillStyle = '#1a1030'; g.fillText('PIXEL', w / 2 + 3, 63); g.fillText('QUEST', w / 2 + 3, 113); g.fillStyle = '#fff3c0'; g.fillText('PIXEL', w / 2, 60); g.fillText('QUEST', w / 2, 110);
    } else {
      g.fillStyle = '#120a2a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ff3fb4'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, h * .62 + i * i * 2.2); g.lineTo(w, h * .62 + i * i * 2.2); g.stroke(); }
      for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(w / 2 + i * 8, h * .62); g.lineTo(w / 2 + i * 60, h); g.stroke(); }
      g.fillStyle = '#2ae6d6'; g.beginPath(); g.ellipse(w / 2, h * .42, 100, 52, 0, 0, PI * 2); g.fill(); g.fillStyle = '#120a2a';
      g.fillRect(w / 2 - 70, h * .42 - 6, 40, 12); g.fillRect(w / 2 - 56, h * .42 - 20, 12, 40); for (const [dx, dy] of [[50, -12], [70, 4], [36, 6]]) { g.beginPath(); g.arc(w / 2 + dx, h * .42 + dy, 8, 0, PI * 2); g.fill(); }
      g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe13a'; g.fillText('LEVEL', w / 2, 80); g.fillStyle = '#ff3fb4'; g.fillText('UP!', w / 2, 132);
    }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  });
}
const canTex = TX(256, 128, (g, w, h) => { g.fillStyle = '#121218'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8ff2e';
  for (const off of [0, w / 2]) { g.beginPath(); const c = [[.55, .12], [.3, .55], [.48, .55], [.4, .9], [.72, .42], [.54, .42], [.64, .12]]; c.forEach(([x, y], i) => i ? g.lineTo(off + x * w / 2, y * h) : g.moveTo(off + x * w / 2, y * h)); g.fill(); }
  g.fillStyle = '#ffe13a'; g.fillRect(0, h * .9, w, h * .06); g.font = 'bold 22px sans-serif'; g.fillStyle = '#fff'; g.fillText('VOLT', w * .3, h * .3); });
const screenTex = TX(512, 288, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a8a'); gr.addColorStop(.6, '#e0609a'); gr.addColorStop(1, '#ffb060'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1a5a'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 80 - 40, h * .75); g.lineTo(i * 80, h * .45 - H(i) * 40); g.lineTo(i * 80 + 40, h * .75); g.fill(); }
  const b = 24; g.fillStyle = '#3cbf5a'; g.fillRect(0, h - b * 2, w, b * .5); g.fillStyle = '#8a4a2a'; g.fillRect(0, h - b * 1.5, w, b * 1.5);
  g.fillStyle = '#ffcf3a'; for (let i = 0; i < 5; i++) g.fillRect(180 + i * 36, h - 130, 22, 22);
  g.fillStyle = '#8a4a2a'; g.fillRect(320, h - 100, 96, 24); g.fillStyle = '#3cbf5a'; g.fillRect(320, h - 104, 96, 6);
  g.fillStyle = '#1a7064'; g.fillRect(110, h - 92, 26, 36); g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(123, h - 104, 16, 0, PI * 2); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(118, h - 132, 10, 12);
  g.fillStyle = '#ff3a5a'; for (let i = 0; i < 3; i++) g.fillRect(16 + i * 26, 14, 20, 16); g.font = 'bold 22px monospace'; g.fillStyle = '#fff'; g.fillText('x 999', w - 110, 32);
});
const pizzaTex = TX(256, 256, (g, w, h) => {
  g.fillStyle = '#d9934a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, PI * 2); g.fill();
  g.fillStyle = '#c8321e'; g.beginPath(); g.arc(w / 2, h / 2, w * .43, 0, PI * 2); g.fill();
  g.fillStyle = '#ffd36a'; for (let i = 0; i < 26; i++) { const a = H(i) * PI * 2, r = H(i + 9) * w * .36; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 14 + H(i + 3) * 12, 0, PI * 2); g.fill(); }
  for (let i = 0; i < 11; i++) { const a = H(i + 30) * PI * 2, r = (.1 + H(i + 39) * .27) * w; g.fillStyle = '#a8241a'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 13, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(255,200,180,.35)'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r - 4, h / 2 + Math.sin(a) * r - 4, 4, 0, PI * 2); g.fill(); }
  g.fillStyle = '#3a8a2a'; for (let i = 0; i < 10; i++) { g.fillRect(w / 2 + (H(i + 60) - .5) * w * .7, h / 2 + (H(i + 70) - .5) * h * .7, 7, 4); }
});
const boxTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#e9d2a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8b880'; for (let i = 0; i < 20; i++) g.fillRect(0, i * 13, w, 1);
  g.fillStyle = '#d0302a'; g.beginPath(); g.arc(w / 2, h * .45, 62, 0, PI * 2); g.fill(); g.fillStyle = '#fff3dc'; g.beginPath(); g.arc(w / 2, h * .45, 48, 0, PI * 2); g.fill();
  g.fillStyle = '#d0302a'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('PIZZA', w / 2, h * .48 + 4); g.font = 'bold 22px sans-serif'; g.fillText('HOT & FAST', w / 2, h * .86); });
const rugTex = TX(512, 512, (g, w, h) => { const c = ['#7a2d6e', '#e0603a', '#2a9a8a', '#ffcf5a', '#5a2a7a', '#e0603a', '#3a1a4a'];
  for (let i = 0; i < c.length; i++) { g.fillStyle = c[i]; g.beginPath(); g.arc(w / 2, h / 2, w / 2 * (1 - i / c.length), 0, PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * .36, h / 2 + Math.sin(a) * h * .36, 10, 0, PI * 2); g.stroke(); } });
const doorTex = TX(256, 512, (g, w, h) => { g.drawImage(woodTex.image, 0, 0, w, h); g.fillStyle = 'rgba(255,220,180,.15)'; g.fillRect(0, 0, w, h);
  for (const [y0, y1] of [[.06, .44], [.52, .94]]) for (const [x0, x1] of [[.1, .46], [.54, .9]]) { g.fillStyle = 'rgba(60,20,5,.25)'; g.fillRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h);
    g.strokeStyle = 'rgba(40,15,5,.6)'; g.lineWidth = 4; g.strokeRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h); }
  g.fillStyle = '#ffe13a'; g.beginPath(); g.arc(w * .3, h * .25, 22, 0, PI * 2); g.fill(); g.fillStyle = '#1a1030'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('KEEP', w * .3, h * .25 - 2); g.fillText('OUT', w * .3, h * .25 + 12);
  g.fillStyle = '#2ae6d6'; g.fillRect(w * .58, h * .14, 60, 40); g.fillStyle = '#120a2a'; g.font = 'bold 16px monospace'; g.fillText('GG', w * .58 + 30, h * .14 + 25); });
const curtainTex = TX(128, 256, (g, w, h) => { g.fillStyle = '#e8a030'; g.fillRect(0, 0, w, h); g.fillStyle = '#d07a22'; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 4, 0, 10, h);
  g.fillStyle = '#fff0b0'; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(i * 32 + 24 + (j % 2) * 8, j * 32 + 16, 3, 0, PI * 2); g.fill(); } }, [2, 1]);
const clockTex = TX(256, 256, (g, w, h) => { g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, PI * 2); g.fill(); g.fillStyle = '#1a1030';
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.save(); g.translate(w / 2, h / 2); g.rotate(a); g.fillRect(-4, -w * .44, 8, i % 3 ? 14 : 26); g.restore(); }
  g.fillStyle = '#ff4a7a'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GAME', w / 2, h * .7); });
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MCOL = ['#7fb6ff', '#9fc8ff', '#7ad08a', '#ff9ac8', '#8ae07a', '#ffcf3a', '#ff9a3a', '#ffb03a', '#e07a3a', '#d0502a', '#a07a5a', '#b0d8ff'];
const calTex = TX(1024, 960, (g, w, h) => { for (let m = 0; m < 12; m++) { const x = (m % 4) * 256, y = Math.floor(m / 4) * 320;
  g.fillStyle = '#fffaf0'; g.fillRect(x, y, 256, 320); g.fillStyle = MCOL[m]; g.fillRect(x, y, 256, 130); g.fillStyle = '#fff'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.fillText(MONTHS[m], x + 128, y + 90);
  for (let d = 0; d < 30; d++) { g.fillStyle = d % 7 === 6 ? '#e0402a' : '#6a6a8a'; g.fillRect(x + 22 + (d % 7) * 31, y + 150 + Math.floor(d / 7) * 32, 22, 20); }
  g.strokeStyle = '#e0302a'; g.lineWidth = 5; g.beginPath(); g.arc(x + 22 + 3 * 31 + 11, y + 150 + 2 * 32 + 10, 18, 0, PI * 2); g.stroke(); } });
calTex.repeat.set(.25, 1 / 3);

// ================= ROOM SHELL (walls are groups -> hideWall) =================
const walls = {};
const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
function mkWall(name, inN, p) { const g = new THREE.Group(); G.add(g); walls[name] = { name, g, inN, p, mode: 'auto', hidden: false }; return g; }
const gBack = mkWall('back', V(0, 0, 1), V(0, 0, -2)), gFront = mkWall('front', V(0, 0, -1), V(0, 0, 2));
const gLeft = mkWall('left', V(1, 0, 0), V(-2.5, 0, 0)), gRight = mkWall('right', V(-1, 0, 0), V(2.5, 0, 0));
const gCeil = mkWall('ceiling', V(0, -1, 0), V(0, 2.5, 0));
const wallM = (w, hgt) => { const t = wallTex.clone(); t.repeat.set(w / 1.1, hgt / 1.1); t.needsUpdate = true; return TM(t, { roughness: .95 }); };
const wainM = (w) => { const t = wainTex.clone(); t.repeat.set(w / 1.2, 1); t.needsUpdate = true; return TM(t, { roughness: .9 }); };
const trimM = M('#f4ead8', { roughness: .6 });
function wallSeg(par, axis, a0, a1, y0, y1, c, inSign) {
  const L = a1 - a0, mid = (a0 + a1) / 2, hh = y1 - y0;
  const put = (w, h, y, m) => axis === 'x' ? pbox(w, h, WT, m, mid, y, c, par) : pbox(WT, h, w, m, c, y, mid, par);
  if (y0 < .9 && y1 > .9) { put(L, y1 - .9, (y1 + .9) / 2, wallM(L, y1 - .9)); put(L, .9 - y0, (.9 + y0) / 2, wainM(L)); }
  else put(L, hh, (y0 + y1) / 2, y1 <= .9 ? wainM(L) : wallM(L, hh));
  const off = inSign * (WT / 2 + .012);
  const tr = (h, y, d) => axis === 'x' ? box(L, h, d, trimM, mid, y, c + off, .006, par) : box(d, h, L, trimM, c + off, y, mid, .006, par);
  if (y0 < .9 && y1 > .9) tr(.045, .9, .03);
  if (y0 < .05) tr(.11, .055, .025);
  if (y1 > 2.55) tr(.07, 2.565, .04);
}
wallSeg(gBack, 'x', -2.62, WIN.x0, 0, CH, -2 - WT / 2, 1); wallSeg(gBack, 'x', WIN.x1, 2.62, 0, CH, -2 - WT / 2, 1);
wallSeg(gBack, 'x', WIN.x0, WIN.x1, 0, WIN.y0, -2 - WT / 2, 1); wallSeg(gBack, 'x', WIN.x0, WIN.x1, WIN.y1, CH, -2 - WT / 2, 1);
wallSeg(gFront, 'x', -2.62, 2.62, 0, CH, 2 + WT / 2, -1);
wallSeg(gRight, 'z', -2, 2, 0, CH, 2.5 + WT / 2, -1);
const DOOR = { z0: .75, z1: 1.6, h: 2.02 };
wallSeg(gLeft, 'z', -2, DOOR.z0, 0, CH, -2.5 - WT / 2, 1); wallSeg(gLeft, 'z', DOOR.z1, 2, 0, CH, -2.5 - WT / 2, 1); wallSeg(gLeft, 'z', DOOR.z0, DOOR.z1, DOOR.h, CH, -2.5 - WT / 2, 1);
const door = pbox(.05, DOOR.h - .01, DOOR.z1 - DOOR.z0 - .02, [TM(doorTex), M('#8a5030'), M('#8a5030'), M('#8a5030'), M('#8a5030'), M('#8a5030')], -2.5 - .01, DOOR.h / 2, (DOOR.z0 + DOOR.z1) / 2, gLeft);
for (const z of [DOOR.z0 - .03, DOOR.z1 + .03]) box(.04, DOOR.h + .04, .07, trimM, -2.5 + .02, DOOR.h / 2, z, .008, gLeft);
box(.04, .07, DOOR.z1 - DOOR.z0 + .13, trimM, -2.5 + .02, DOOR.h + .035, (DOOR.z0 + DOOR.z1) / 2, .008, gLeft);
const brass = M('#e0b040', { metalness: .7, roughness: .35 });
cyl(.025, .025, .06, brass, -2.47, 1.0, DOOR.z1 - .1, 12, gLeft).rotation.z = PI / 2; box(.1, .025, .025, brass, -2.44, 1.0, DOOR.z1 - .14, .01, gLeft);
const hook = new THREE.Group(); hook.position.set(-2.45, 1.75, DOOR.z0 + .2); gLeft.add(hook);              // Zed's spare hoodie on a hook
box(.05, .42, .3, M('#1a7064'), .03, -.24, 0, .03, hook); box(.06, .12, .2, M('#11504a'), .03, -.02, 0, .04, hook); box(.02, .16, .05, M('#e8e4f2'), .06, -.2, 0, .01, hook);

const floorM = TM(floorTex, { roughness: .7 });
const floor = mesh(new THREE.BufferGeometry(), floorM, G, true); floor.castShadow = false;
for (const [w, d, x, z] of [[RW + .24, .3, 0, -RD / 2 - .15], [RW + .24, .3, 0, RD / 2 + .15], [.3, RD, -RW / 2 - .15, 0], [.3, RD, RW / 2 + .15, 0]]) pbox(w, .3, d, M('#3a2440'), x, -.15, z);
const ceilGeo = new THREE.PlaneGeometry(RW + .2, RD + .2, 70, 56); ceilGeo.rotateX(PI / 2);
const ceilBase = ceilGeo.attributes.position.array.slice();
ceilGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(ceilBase.length).fill(1), 3));
{ const uv = ceilGeo.attributes.uv, p = ceilGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i)); }
const ceil = mesh(ceilGeo, TM(ceilTex, { vertexColors: true, roughness: .95 }), gCeil); ceil.position.y = CH;
pbox(RW + .24, .12, RD + .24, M('#3a2440'), 0, CH + .12, 0, gCeil).receiveShadow = false;

// ================= WINDOW =================
const winM = M('#f6efe2', { roughness: .5 });
const WX = (WIN.x0 + WIN.x1) / 2, WY = (WIN.y0 + WIN.y1) / 2, WW = WIN.x1 - WIN.x0, WH = WIN.y1 - WIN.y0;
for (const [w, h, x, y] of [[WW + .16, .08, WX, WIN.y1 + .02], [.08, WH + .1, WIN.x0 - .02, WY], [.08, WH + .1, WIN.x1 + .02, WY]]) box(w, h, .16, winM, x, y, -2.02, .01, gBack);
box(WW + .3, .05, .26, winM, WX, WIN.y0 - .01, -1.98, .01, gBack);
box(.045, WH, .06, winM, WX, WY, -2.05, .006, gBack); box(WW, .045, .06, winM, WX, WIN.y0 + WH * .62, -2.05, .006, gBack);
const glassTex = TX(256, 256, (g, w, h) => { g.fillStyle = 'rgba(200,230,255,.10)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.35)';
  for (const [x, s] of [[.2, 30], [.32, 10], [.7, 22]]) { g.save(); g.translate(x * w, 0); g.transform(1, 0, -.5, 1, 0, 0); g.fillRect(0, 0, s, h); g.restore(); } });
const glass = noOL(mesh(new THREE.PlaneGeometry(WW, WH), flat({ map: glassTex, transparent: true, depthWrite: false, opacity: .55 }), gBack, false)); glass.position.set(WX, WY, -2.06);
const frostTex = TX(256, 256, (g, w, h) => { const rg = (x, y, r) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(235,245,255,.5)'); gr.addColorStop(1, 'rgba(235,245,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  rg(0, h, 150); rg(w, h, 130); rg(0, 0, 70); rg(w, 0, 90); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, h - 18, w, 18);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const x = H(i) * w, y = h - H(i + 1) * 120 * (1 - Math.abs(x / w - .5)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (H(i + 2) - .5) * 30, y - 20); g.stroke(); } });
const frost = noOL(mesh(new THREE.PlaneGeometry(WW, WH), flat({ map: frostTex, transparent: true, depthWrite: false, opacity: 0, color: '#eef6ff' }), gBack, false)); frost.position.set(WX, WY, -2.055); frost.renderOrder = 3;
const snowSill = mesh(new THREE.BoxGeometry(WW + .1, .06, .2, 12, 1, 2), M('#f4f8ff', { roughness: 1 }), gBack); snowSill.position.set(WX, WIN.y0 + .02, -2.18);
box(WW + .2, .04, .22, M('#7a7a8a'), WX, WIN.y0 - .03, -2.18, .01, gBack);
cyl(.015, .015, WW + 1.1, M('#2a2a3a', { metalness: .6, roughness: .4 }), WX, 2.33, -1.94, 8, gBack).rotation.z = PI / 2;
const curtM = TM(curtainTex, { side: THREE.DoubleSide });
for (const s of [-1, 1]) { const cw = .5, chh = 1.6, geo = new THREE.PlaneGeometry(cw, chh, 18, 6); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const k = (y + chh / 2) / chh; p.setZ(i, Math.sin((x / cw + .5) * PI * 5) * .035 * (.6 + .4 * k)); p.setX(i, x * (.75 + .25 * k)); }
  geo.computeVertexNormals(); const c = mesh(geo, curtM, gBack); c.position.set(s < 0 ? WIN.x0 - .3 : WIN.x1 + .3, 2.32 - chh / 2, -1.9);
  for (const k of [.2, .5, .8]) { const r = cyl(.012, .012, .02, M('#2a2a3a'), c.position.x + (k - .5) * cw, 2.33, -1.94, 6, gBack); r.rotation.x = PI / 2; } }
cyl(.05, .04, .08, M('#e07040'), WX + .45, WIN.y0 + .055, -1.95, 14, gBack); cyl(.032, .035, .1, M('#3a9a4a'), WX + .45, WIN.y0 + .14, -1.95, 10, gBack);
const canGeo = new THREE.LatheGeometry(v2([[0, 0], [.03, 0], [.033, .01], [.033, .11], [.028, .122], [0, .122]]), 18);
const canMat = TM(canTex, { metalness: .3, roughness: .4 });
const can = (x, y, z, par = G, tip = 0, ry = 0) => { const c = mesh(canGeo, canMat, par); c.position.set(x, y, z); c.rotation.set(tip, ry, 0); return c; };
can(WX - .4, WIN.y0 + .015, -1.93, gBack);

// ---------- OUTSIDE (unlit painted layers, clipped per frame to the window frustum = portal) ----------
const clipPlanes = [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()];
const out = new THREE.Group(); G.add(out);
const OF = (o = {}) => flat({ clippingPlanes: clipPlanes, ...o });
function skyTexOf(stops, extra) { return TX(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); extra && extra(g, w, h); }); }
const cloudsOn = (col, n, seed) => (g, w, h) => { g.filter = 'blur(2px)'; g.fillStyle = col; for (let i = 0; i < n; i++) { const x = H(seed + i) * w, y = h * (.12 + H(seed + i + 5) * .35), r = 16 + H(seed + i + 9) * 22;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * r * .8, y + (k % 2) * 4, r, r * .55, 0, 0, PI * 2); g.fill(); } } g.filter = 'none'; };
const SKY = {
  morning: skyTexOf([[0, '#5a8ae0'], [.35, '#9ab8f0'], [.55, '#ffd0a0'], [.7, '#ffb070'], [1, '#ff9a6a']], cloudsOn('rgba(255,225,200,.85)', 6, 3)),
  day: skyTexOf([[0, '#2a78e8'], [.5, '#6ab0ff'], [1, '#c8e6ff']], cloudsOn('rgba(255,255,255,.95)', 7, 11)),
  evening: skyTexOf([[0, '#3a2a7a'], [.3, '#8a3a8a'], [.5, '#ff6a5a'], [.7, '#ffa050'], [1, '#ffd070']], cloudsOn('rgba(255,140,120,.8)', 5, 21)),
  night: skyTexOf([[0, '#070a24'], [.5, '#141a4a'], [1, '#2a2a6a']], (g, w, h) => { g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) g.fillRect(H(i) * w, H(i + 1) * h * .6, 1.5, 1.5); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * .7, h * .2, 14, 0, PI * 2); g.fill(); }),
  autumn: skyTexOf([[0, '#4a7ad0'], [.5, '#e0b080'], [1, '#ffb060']], cloudsOn('rgba(255,210,170,.85)', 6, 31)),
  winter: skyTexOf([[0, '#7a8ab0'], [.5, '#b8c4dc'], [1, '#e0e6f0']], cloudsOn('rgba(240,244,255,.9)', 9, 41)),
};
const skyA = noOL(mesh(new THREE.PlaneGeometry(60, 34), OF({ map: SKY.day }), out, false)); skyA.position.set(0, 6, -30);
const skyB = noOL(mesh(new THREE.PlaneGeometry(60, 34), OF({ map: SKY.day, transparent: true, opacity: 0, depthWrite: false }), out, false)); skyB.position.set(0, 6, -29.9);
function cityTex(seed, lit, ht, col) { return TX(1024, 256, (g, w, h) => { let x = 0, i = 0; while (x < w) { const bw = 40 + H(seed + i) * 90, bh = h * (.3 + H(seed + i + 1) * ht);
  if (!lit) { g.fillStyle = col; g.fillRect(x, h - bh, bw, bh); if (H(seed + i + 2) > .6) g.fillRect(x + bw * .4, h - bh - 18, 4, 18); }
  for (let yy = h - bh + 10; yy < h - 8; yy += 14) for (let xx = x + 6; xx < x + bw - 8; xx += 12) { const hv = H(seed + xx * .37 + yy * .71);
    if (lit ? hv > .72 : true) { g.fillStyle = lit ? (hv > .95 ? '#bfe8ff' : '#ffcf7e') : 'rgba(0,0,0,.18)'; g.fillRect(xx, yy, 6, 7); } }
  x += bw + 2; i++; } }); }
const city = [];
for (const [z, wd, ht, y, seed, col, hk] of [[-24, 60, 14, 1, 5, '#8a7ab8', .55], [-15, 36, 12, -2, 77, '#5a4a8a', .7]]) {
  const m = noOL(mesh(new THREE.PlaneGeometry(wd, ht), OF({ map: cityTex(seed, false, hk, col), transparent: true, alphaTest: .5 }), out, false)); m.position.set(0, y, z);
  const ml = noOL(mesh(new THREE.PlaneGeometry(wd, ht), OF({ map: cityTex(seed, true, hk), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }), out, false)); ml.position.set(0, y, z + .05); city.push([m, ml]);
}
const nbT = TX(512, 512, (g, w, h) => { g.fillStyle = '#b05a48'; g.fillRect(0, 0, w, h); for (let r = 0; r < 64; r++) for (let c = 0; c < 17; c++) { g.fillStyle = `rgba(${H(r * 3 + c) > .5 ? '255,180,150' : '60,20,20'},.12)`; g.fillRect(c * 32 + (r % 2) * 16, r * 8, 30, 6); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 40 + c * 120, y = 60 + r * 120; g.fillStyle = '#f0e6d8'; g.fillRect(x - 6, y - 6, 72, 82); g.fillStyle = '#3a4a6a'; g.fillRect(x, y, 60, 70); g.fillStyle = 'rgba(160,200,255,.4)'; g.fillRect(x + 4, y + 4, 16, 62);
    if (H(r * 4 + c) > .5) { g.fillStyle = '#d0603a'; g.fillRect(x, y, 22, 70); } } });
const nbL = TX(512, 512, (g, w, h) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (H(r * 7 + c * 3 + 1) > .45) { g.fillStyle = '#ffc26a'; g.fillRect(40 + c * 120, 60 + r * 120, 60, 70); } });
const nb = noOL(mesh(new THREE.PlaneGeometry(9, 9), OF({ map: nbT }), out, false)); nb.position.set(5.2, -.5, -9);
const nbl = noOL(mesh(new THREE.PlaneGeometry(9, 9), OF({ map: nbL, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }), out, false)); nbl.position.set(5.2, -.5, -8.95);
const nbRoof = noOL(mesh(new THREE.PlaneGeometry(9.4, .35), OF({ color: '#5a3a48' }), out, false)); nbRoof.position.set(5.2, 4.1, -8.94);
function treeTex(kind) { return TX(512, 512, (g, w, h) => {
  g.strokeStyle = '#4a2e2a'; g.lineCap = 'round'; const br = (x, y, a, l, wd, d) => { const x2 = x + Math.cos(a) * l, y2 = y - Math.sin(a) * l; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (kind === 'winter' && d < 4) { g.strokeStyle = '#ffffff'; g.lineWidth = wd * .35; g.beginPath(); g.moveTo(x, y - wd * .3); g.lineTo(x2, y2 - wd * .3); g.stroke(); g.strokeStyle = '#4a2e2a'; }
    if (d < 5) { br(x2, y2, a + .45 + H(d + x) * .2, l * .72, wd * .68, d + 1); br(x2, y2, a - .4 - H(d + y) * .2, l * .7, wd * .66, d + 1); } };
  br(w * .5, h, PI / 2, h * .3, 30, 0);
  if (kind === 'winter') return;
  const pal = { spring: ['#ffb8d8', '#ff8ac0', '#fff0f6', '#8ad06a'], summer: ['#3a9a3a', '#5ab84a', '#2a7a3a', '#8ad85a'], autumn: ['#ff7a2a', '#e04a1a', '#ffb03a', '#c03a1a'] }[kind];
  for (let i = 0; i < 260; i++) { const a = H(i + 3) * PI * 2, r = Math.sqrt(H(i + 7)) * w * .36; g.fillStyle = pal[Math.floor(H(i + 11) * 4)]; g.beginPath(); g.arc(w * .5 + Math.cos(a) * r, h * .42 + Math.sin(a) * r * .8, 14 + H(i + 13) * 18, 0, PI * 2); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(w * (.35 + H(i + 90) * .4), h * (.15 + H(i + 91) * .2), 10, 0, PI * 2); g.fill(); } }); }
const TREES = [treeTex('spring'), treeTex('summer'), treeTex('autumn'), treeTex('winter')];
const treeA = noOL(mesh(new THREE.PlaneGeometry(5.5, 5.5), OF({ map: TREES[1], transparent: true, alphaTest: .4 }), out, false)); treeA.position.set(-1.6, 1.2, -5.2);
const treeB = noOL(mesh(new THREE.PlaneGeometry(5.5, 5.5), OF({ map: TREES[2], transparent: true, opacity: 0, depthWrite: false }), out, false)); treeB.position.set(-1.6, 1.2, -5.15);
const wire = new THREE.QuadraticBezierCurve3(V(-6, 3.3, -3.6), V(0, 2.75, -3.6), V(6, 3.25, -3.6));
const wireM = noOL(mesh(new THREE.TubeGeometry(wire, 24, .012, 4), OF({ color: '#1a1424' }), out, false));
const birds = [.42, .47].map(u => { const b = noOL(mesh(new THREE.SphereGeometry(.07, 8, 6), OF({ color: '#2a1e2a' }), out, false)); b.position.copy(wire.getPoint(u)).add(V(0, .07, 0)); b.scale.set(1.3, 1, 1); return b; });
const ground = noOL(mesh(new THREE.PlaneGeometry(80, 40), OF({ color: '#4a6a4a' }), out, false)); ground.rotation.x = -PI / 2; ground.position.set(0, -6.5, -20);
const OUTSIDE = [skyA, skyB, ...city.flat(), nb, nbl, nbRoof, treeA, treeB, ground, wireM, ...birds];
const outBase = new Map(OUTSIDE.map(o => [o, o.material.color.clone()]));
const SN = 360, snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SN * 3), 3));
const snow = noOL(new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: core.glowTex, color: '#ffffff', size: .12, transparent: true, depthWrite: false, opacity: 0, clippingPlanes: clipPlanes, toneMapped: false })));
snow.frustumCulled = false; out.add(snow);

// sun beam through the window (additive slab along the key direction) + dust motes in it
const beamTex = TX(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(.25, 'rgba(255,255,255,.4)'); gr.addColorStop(.6, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(0,0,0,${.2 + H(i) * .5})`; g.fillRect(H(i + 4) * w, 0, 3 + H(i + 8) * 10, h); } });
const beamGeo = new THREE.BufferGeometry();
beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(16 * 3), 3));
beamGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0], 2));
beamGeo.setIndex([0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7, 8, 10, 9, 9, 10, 11, 12, 14, 13, 13, 14, 15]);
const beam = noOL(new THREE.Mesh(beamGeo, flat({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: .5, color: '#ffcf8a' })));
beam.frustumCulled = false; beam.renderOrder = 6; G.add(beam);
const MN = 140, moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(MN * 3), 3));
const motes = noOL(new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: core.glowTex, color: '#ffe0b0', size: .018, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8, toneMapped: false })));
motes.frustumCulled = false; G.add(motes);

// ================= BED =================
const BX = -1.85, MW = 1.0, ML = 1.95, MH = .22, MZ0 = -1.9, MZ1 = MZ0 + ML, MZC = (MZ0 + MZ1) / 2, MB = .33, MTOP = MB + MH;
const SAG = { k: 0, x: BX, z: -.75, d: .38 };   // R1: deeper sag (was .30)
const sagF = (x, z) => SAG.k * SAG.d * Math.exp(-((x - SAG.x) ** 2) / .30 - ((z - SAG.z) ** 2) / .8);
const bulge = (x, z) => .025 * Math.max(0, 1 - ((x - BX) / (MW / 2)) ** 4) * Math.max(0, 1 - ((z - MZC) / (ML / 2)) ** 4);
const mattTop = (x, z) => MTOP + bulge(x - origin.x, z - origin.z) - sagF(x - origin.x, z - origin.z) + origin.y;
const wood = TM(woodTex, { roughness: .6 }), dwood = TM(darkWoodTex, { roughness: .6 });
const bed = new THREE.Group(); G.add(bed);
box(MW + .2, .95, .07, wood, BX, .475, MZ0 - .06, .02, bed); box(MW + .26, .06, .1, dwood, BX, .97, MZ0 - .06, .02, bed);
for (let i = 0; i < 4; i++) box(.16, .5, .02, dwood, BX - .33 + i * .22, .55, MZ0 - .02, .01, bed);
box(MW + .2, .55, .06, wood, BX, .3, MZ1 + .05, .02, bed); box(MW + .26, .05, .09, dwood, BX, .58, MZ1 + .05, .02, bed);
for (const sx of [-1, 1]) for (const [z, h] of [[MZ0 - .06, 1.02], [MZ1 + .05, .64]]) { cyl(.045, .045, h, dwood, BX + sx * (MW / 2 + .1), h / 2, z, 12, bed); core.sphere(.055, dwood, BX + sx * (MW / 2 + .1), h + .03, z, bed); }
const rails = [];
for (const sx of [-1, 1]) { const geo = new THREE.BoxGeometry(.05, .16, ML + .05, 1, 1, 20); const r = mesh(geo, wood, bed); r.position.set(BX + sx * (MW / 2 + .06), .32, MZC); rails.push([r, geo.attributes.position.array.slice()]); }
const mattGeo = new THREE.BoxGeometry(MW, MH, ML, 20, 3, 36);
const mattBase = mattGeo.attributes.position.array.slice();
const matt = mesh(mattGeo, TM(mattTex, { roughness: .9 }), bed); matt.position.set(BX, MB + MH / 2, MZC);
const DR = { hang: .34, z0: -1.25, foot: .3 };
const blanketGeo = new THREE.PlaneGeometry(1, 1, 30, 34), sheetGeo = new THREE.PlaneGeometry(1, 1, 30, 4);
const blanket = mesh(blanketGeo, TM(blanketTex, { side: THREE.DoubleSide, roughness: .9 }), bed);
const sheetFold = mesh(sheetGeo, TM(sheetTex, { side: THREE.DoubleSide, roughness: .9 }), bed);
blanket.position.x = BX; sheetFold.position.x = BX;
const mTop = (x, z) => MTOP + bulge(x, z) - sagF(x, z);        // local version
function drape(geo, zA, zB, lift, hang, footHang, wrinkle) {
  const p = geo.attributes.position, uv = geo.attributes.uv, nu = geo.parameters.widthSegments, nv = geo.parameters.heightSegments;
  const hw = MW / 2 + .025, SW = MW + 2 * hang, LZ = (zB - zA) + footHang, r = .05, arc = PI / 2 * r;
  const off = (o) => o <= 0 ? [0, 0] : o < arc ? [r * Math.sin(o / r), r * (1 - Math.cos(o / r))] : [r, r + (o - arc)];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const idx = j * (nu + 1) + i, s = (i / nu - .5) * SW, l = j / nv * LZ, sg = Math.sign(s) || 1;
    const ox = Math.max(0, Math.abs(s) - hw), lz = zA + l, oz = Math.max(0, lz - (MZ1 + .02));
    const xs = BX + sg * Math.min(Math.abs(s), hw), zs = Math.min(lz, MZ1 + .02);
    const [dx, dyx] = off(ox), [dz, dyz] = off(oz);
    const fold = wrinkle * (Math.sin(lz * 13 + s * 3) * .6 + Math.sin(s * 17 + lz * 4) * .4) * (ox > 0 || oz > 0 ? 1.8 : .5);
    let y = mTop(xs, zs) + lift - dyx - dyz + fold * .4;
    y = Math.max(y, .07 + H(i + j * 3) * .01);
    p.setXYZ(idx, xs + sg * dx + (ox > 0 ? fold * .6 : 0) - BX, y, zs + dz + (oz > 0 ? fold * .5 : 0));
    uv.setXY(idx, i / nu * SW, l);
  }
  p.needsUpdate = true; uv.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
const pilGeo = new THREE.SphereGeometry(1, 28, 16); const pilBase = pilGeo.attributes.position.array.slice();
const pillow = mesh(pilGeo, TM(pillowTex, { roughness: .95 }), bed); pillow.scale.set(.34, .085, .19); pillow.rotation.y = .04;
const PIL = { x: BX + .02, z: -1.62 };
const ctrlM = M('#2a2a3a', { roughness: .5 });
box(.5, .18, .4, M('#3a6ad0'), BX + .1, .09, -.6, .02, bed);
box(.44, .5, .4, wood, -.95, .25, -1.76, .02); box(.46, .03, .42, dwood, -.95, .515, -1.76, .01); box(.36, .14, .02, dwood, -.95, .33, -1.555, .01);
cyl(.012, .012, .025, brass, -.95, .33, -1.54, 8).rotation.x = PI / 2;
cyl(.06, .08, .04, M('#2a2a3a'), -1.02, .55, -1.8, 16); cyl(.012, .012, .26, M('#2a2a3a'), -1.02, .68, -1.8, 8);
const shadeM = M('#ffd88a', { side: THREE.DoubleSide, roughness: .9, emissive: '#ffb050', emissiveIntensity: 0 });
mesh(new THREE.CylinderGeometry(.09, .14, .16, 24, 1, true), shadeM).position.set(-1.02, .86, -1.8);
const bsBulb = mesh(new THREE.SphereGeometry(.035, 12, 8), flat({ color: '#ffe0a0' }), G, false); bsBulb.position.set(-1.02, .82, -1.8);
can(-.82, .53, -1.68, G, 0, .5); can(-.86, .53, -1.85, G, 0, 2.1);
box(.15, .025, .09, ctrlM, -.93, .54, -1.62, .02).rotation.y = .3;

// ================= DESK (right wall) =================
const DXc = 2.15, DZ0 = -1.88, DZ1 = -.45, DH = .74;
box(.66, .04, DZ1 - DZ0, M('#2a2438', { roughness: .5 }), DXc, DH, (DZ0 + DZ1) / 2, .01);
for (const z of [DZ0 + .05, DZ1 - .05]) for (const x of [DXc - .28, DXc + .28]) box(.04, DH, .04, M('#1a1424', { metalness: .4 }), x, DH / 2, z, .01);
const ledFront = noOL(mesh(new THREE.BoxGeometry(.01, .012, DZ1 - DZ0), flat({ color: '#ff40d0' }), G, false)); ledFront.position.set(DXc - .335, DH - .03, (DZ0 + DZ1) / 2);
const mon = new THREE.Group(); mon.position.set(2.32, DH, -1.15); mon.rotation.y = -PI / 2; G.add(mon);
box(.24, .02, .16, M('#1a1424'), 0, .01, 0, .01, mon); box(.04, .28, .03, M('#1a1424'), 0, .15, -.03, .01, mon);
box(.82, .48, .04, M('#121018', { roughness: .4 }), 0, .5, 0, .015, mon);
const screenM = flat({ map: screenTex }); const screen = mesh(new THREE.PlaneGeometry(.78, .44), screenM, mon, false); screen.position.set(0, .5, .022);
box(.14, .025, .46, M('#1a1424'), DXc - .14, DH + .02, -1.15, .01);
const kbLed = noOL(mesh(new THREE.PlaneGeometry(.12, .44), flat({ map: TX(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); ['#ff40d0', '#7a5cff', '#2ae6d6', '#ffe13a'].forEach((c, i) => gr.addColorStop(i / 3, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1424'; for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) g.fillRect(x + 3, y + 3, 10, 10); }) }), G, false)); kbLed.rotation.x = -PI / 2; kbLed.position.set(DXc - .14, DH + .034, -1.15);
box(.08, .03, .05, M('#1a1424'), DXc - .12, DH + .02, -.8, .015);
const hs = new THREE.Group(); hs.position.set(2.3, DH, -.62); G.add(hs); cyl(.01, .03, .26, M('#1a1424'), 0, .13, 0, 8, hs);
const band = mesh(new THREE.TorusGeometry(.09, .012, 6, 20, PI), M('#ff40d0'), hs); band.position.y = .2; band.rotation.y = PI / 2;
for (const s of [-1, 1]) cyl(.045, .045, .035, M('#1a1424'), 0, .2, s * .09, 14, hs).rotation.x = PI / 2;
for (const [x, y, z] of [[2.32, 0, -1.72], [2.32, 0, -1.65], [2.32, 0, -1.79], [2.32, .122, -1.685], [2.32, .122, -1.755], [2.32, .244, -1.72]]) can(x, DH + .02 + y, z);
const pc = new THREE.Group(); pc.position.set(2.2, 0, -.2); G.add(pc);
box(.42, .46, .2, M('#16121e', { roughness: .4 }), 0, .23, 0, .01, pc);
const fanM = flat({ color: '#40e8ff' });
for (const y of [.14, .32]) { const f = noOL(mesh(new THREE.TorusGeometry(.055, .008, 6, 20), fanM, pc, false)); f.position.set(-.08, y, .101); }
const chair = new THREE.Group(); chair.position.set(1.55, 0, -1.1); chair.rotation.y = -PI / 2 + .35; G.add(chair);
const cM = M('#d02a8a'), cK = M('#1a1424');
for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const l = box(.3, .03, .04, cK, Math.cos(a) * .15, .06, Math.sin(a) * .15, .01, chair); l.rotation.y = -a; core.sphere(.03, cK, Math.cos(a) * .29, .03, Math.sin(a) * .29, chair); }
cyl(.03, .03, .32, M('#6a6a7a', { metalness: .7 }), 0, .24, 0, 10, chair);
box(.5, .1, .48, cM, 0, .45, 0, .04, chair); box(.42, .03, .4, cK, 0, .505, 0, .015, chair);
box(.48, .78, .1, cM, 0, .92, .24, .04, chair).rotation.x = -.12;
box(.3, .5, .02, cK, 0, .93, .19, .01, chair).rotation.x = -.12;
for (const s of [-1, 1]) box(.06, .04, .3, cK, s * .27, .63, .02, .015, chair);
box(.25, .03, 1.2, dwood, 2.36, 1.55, -1.15, .01);
for (let i = 0; i < 6; i++) box(.15, .19, .025, M(['#ff4a5a', '#2ae6d6', '#ffe13a', '#7a5cff', '#3cbf5a', '#ff9a3a'][i]), 2.38, 1.665, -1.62 + i * .03, .004).rotation.x = i === 5 ? .25 : 0;
cyl(.05, .06, .04, M('#2a2a3a'), 2.36, 1.585, -1.1, 12); const cup = mesh(new THREE.LatheGeometry(v2([[0, 0], [.02, 0], [.02, .06], [.06, .1], [.065, .16], [0, .16]]), 20), M('#ffcf3a', { metalness: .8, roughness: .3 })); cup.position.set(2.36, 1.6, -1.1);
for (let i = 0; i < 3; i++) can(2.36, 1.565, -.85 + i * .08);
const ledM = flat({ color: '#ff40d0' });
noOL(mesh(new THREE.BoxGeometry(RW - .1, .02, .02), ledM, gBack, false)).position.set(0, 2.5, -1.98);
noOL(mesh(new THREE.BoxGeometry(.02, .02, RD - .1), ledM, gRight, false)).position.set(2.48, 2.5, 0);

// ================= TABLE + PIZZA + PLATE + GLASS =================
const TXc = 1.3, TZc = .75, TH = .72;
const rug = mesh(new THREE.CylinderGeometry(1.0, 1.0, .015, 48), TM(rugTex, { roughness: 1 })); rug.position.set(TXc - .1, .008, TZc + .05); rug.castShadow = false;
box(1.1, .05, .7, wood, TXc, TH - .025, TZc, .015);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(.025, .02, TH - .05, dwood, TXc + sx * .48, (TH - .05) / 2, TZc + sz * .28, 10); l.rotation.z = sx * .04; }
const stool = new THREE.Group(); stool.position.set(TXc - .15, 0, TZc + .62); G.add(stool);
cyl(.19, .19, .045, M('#2ae6d6'), 0, .47, 0, 24, stool); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .3, l = cyl(.018, .018, .47, cK, Math.cos(a) * .12, .23, Math.sin(a) * .12, 8, stool); l.rotation.set(Math.sin(a) * .15, 0, -Math.cos(a) * .15); }
function fixCylUV(geo, r) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * r), .5 - p.getZ(i) / (2 * r)); }
const PB = new THREE.Group(); PB.position.set(TXc + .22, TH, TZc - .05); PB.rotation.y = -.15; G.add(PB);
const kraft = M('#e2c592', { roughness: .95 });
box(.42, .012, .42, kraft, 0, .006, 0, .003, PB); for (const [w, d, x, z] of [[.42, .012, 0, -.205], [.42, .012, 0, .205], [.012, .42, -.205, 0], [.012, .42, .205, 0]]) box(w, .045, d, kraft, x, .0225, z, .003, PB);
const crustM = M('#d9934a'), pizzaTopM = TM(pizzaTex);
const pizza = mesh(new THREE.CylinderGeometry(.185, .185, .018, 40, 1, false, PI / 4, PI * 7 / 4), [crustM, pizzaTopM, crustM], PB); pizza.position.y = .02; fixCylUV(pizza.geometry, .185);
const sliceGeo = new THREE.CylinderGeometry(.185, .185, .018, 8, 1, false, 0, PI / 4); fixCylUV(sliceGeo, .185);
const slice = mesh(sliceGeo, [crustM, pizzaTopM, crustM]);
const lidHinge = new THREE.Group(); lidHinge.position.set(0, .045, -.21); PB.add(lidHinge);
pbox(.43, .012, .43, [kraft, kraft, TM(boxTex, { roughness: .95 }), kraft, kraft, kraft], 0, 0, .215, lidHinge);
box(.43, .04, .012, kraft, 0, -.02, .43, .003, lidHinge);
const plateProf = v2([[0, 0], [.09, 0], [.1, .008], [.135, .022], [.14, .026], [.132, .026], [.095, .014], [0, .012]]);
const plateM = M('#f8f6f0', { roughness: .35 });
const plate = new THREE.Group(); plate.position.set(TXc - .25, TH, TZc + .08); G.add(plate);
const halves = [0, 1].map(i => { const g = new THREE.Group(); plate.add(g); mesh(new THREE.LatheGeometry(plateProf, 24, i * PI + PI / 2, PI), plateM, g); return g; });
const plateRim = mesh(new THREE.TorusGeometry(.118, .004, 4, 40), M('#3a6ad0'), plate); plateRim.rotation.x = PI / 2; plateRim.position.y = .021;
const glassG = new THREE.Group(); glassG.position.set(TXc - .45, TH, TZc - .18); G.add(glassG);
const glassMesh = mesh(new THREE.LatheGeometry(v2([[0, 0], [.034, 0], [.036, .004], [.04, .12], [.037, .12], [.033, .008], [0, .008]]), 24), M('#d8f0ff', { transparent: true, opacity: .32, roughness: .1, side: THREE.DoubleSide }), glassG, false);
glassMesh.userData.outline = true;
const water = mesh(new THREE.CylinderGeometry(.0355, .033, 1, 20), M('#4ab8ff', { transparent: true, opacity: .62, roughness: .1 }), glassG, false); water.userData.outline = true;
box(.16, .004, .16, M('#ff6a6a'), TXc - .02, TH + .002, TZc + .2, .001).rotation.y = .4;
can(TXc - .05, TH, TZc - .22, G, 0, 1.2);

// ================= PLANT, POSTERS, CLOCK, CALENDAR, PENDANT, DRESSER, CLUTTER =================
const plant = new THREE.Group(); plant.position.set(1.32, 0, -1.68); G.add(plant);
mesh(new THREE.LatheGeometry(v2([[0, 0], [.13, 0], [.17, .32], [.185, .34], [.18, .36], [0, .36]]), 24), M('#e86a3a'), plant);
cyl(.165, .165, .02, M('#3a2418'), 0, .34, 0, 20, plant);
const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(.16, .05, .2, .25, 0, .36); leafShape.bezierCurveTo(-.2, .25, -.16, .05, 0, 0);
const leafGeo = new THREE.ShapeGeometry(leafShape, 8); const leafM = M('#2f9a4a', { side: THREE.DoubleSide }), leafM2 = M('#46b85a', { side: THREE.DoubleSide });
for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + H(i) * .4, h = .55 + H(i + 3) * .55, tilt = .5 + H(i + 5) * .5;
  const st = new THREE.CatmullRomCurve3([V(0, .34, 0), V(Math.cos(a) * .08, .34 + h * .6, Math.sin(a) * .08), V(Math.cos(a) * .22 * tilt, .34 + h, Math.sin(a) * .22 * tilt)]);
  mesh(new THREE.TubeGeometry(st, 8, .008, 5), M('#2a7a3a'), plant);
  const lf = mesh(leafGeo, i % 2 ? leafM : leafM2, plant); lf.position.copy(st.getPoint(1)); lf.rotation.order = 'YXZ'; lf.rotation.y = -a + PI / 2; lf.rotation.x = -tilt; lf.scale.setScalar(.9 + H(i + 7) * .5); }
const posterAt = (kind, par, x, y, z, ry, s = 1) => { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; par.add(p);
  box(.58 * s, .8 * s, .012, M('#1a1424'), 0, 0, 0, .004, p); const f = mesh(new THREE.PlaneGeometry(.54 * s, .75 * s), SM({ map: poster(kind), roughness: .6 }), p, false); f.position.z = .008;
  for (const dx of [-.25, .25]) core.sphere(.012, M('#ff4a5a'), dx * s, .36 * s, .012, p); return p; };
posterAt('volt', gBack, 1.68, 1.62, -1.99, 0);
posterAt('quest', gLeft, -2.49, 1.62, -.75, PI / 2, .95);
posterAt('level', gRight, 2.49, 1.65, .75, -PI / 2, .9);
const clock = new THREE.Group(); clock.position.set(-1.85, 1.95, -1.985); gBack.add(clock);
cyl(.15, .15, .03, M('#ff4a7a'), 0, 0, 0, 32, clock).rotation.x = PI / 2; const cf = mesh(new THREE.CircleGeometry(.13, 32), SM({ map: clockTex, roughness: .5 }), clock, false); cf.position.z = .017;
const hHand = box(.012, .07, .004, M('#1a1030'), 0, 0, .022, .002, clock), mHand = box(.008, .1, .004, M('#1a1030'), 0, 0, .025, .002, clock);
hHand.geometry.translate(0, .03, 0); mHand.geometry.translate(0, .045, 0);
const cal = mesh(new THREE.PlaneGeometry(.26, .32), SM({ map: calTex, roughness: .8 }), gLeft, false); cal.position.set(-2.485, 1.45, .3); cal.rotation.y = PI / 2;
const pend = new THREE.Group(); pend.position.set(.15, CH, .15); gCeil.add(pend);
cyl(.006, .006, .45, M('#1a1424'), 0, -.225, 0, 6, pend); cyl(.05, .05, .02, M('#1a1424'), 0, -.01, 0, 12, pend);
const pShade = mesh(new THREE.LatheGeometry(v2([[.03, 0], [.06, -.03], [.2, -.2], [.21, -.205]]), 32), M('#ffcf3a', { side: THREE.DoubleSide, roughness: .5 }), pend); pShade.position.y = -.43;
const pBulbM = flat({ color: '#fff0c0' }); const pBulb = mesh(new THREE.SphereGeometry(.045, 14, 10), pBulbM, pend, false); pBulb.position.y = -.6;
const DRS = new THREE.Group(); DRS.position.set(-.6, 0, 1.76); gFront.add(DRS);
box(1.1, .7, .44, wood, 0, .35, 0, .02, DRS); for (let i = 0; i < 3; i++) { box(1.02, .19, .02, dwood, 0, .13 + i * .22, -.225, .01, DRS); box(.14, .025, .03, brass, 0, .13 + i * .22, -.24, .01, DRS); }
box(.3, .04, .18, M('#1a1424'), 0, .72, .08, .01, DRS); box(.06, .06, .04, M('#1a1424'), 0, .76, .09, .01, DRS);
box(.9, .5, .05, M('#121018', { roughness: .4 }), 0, 1.04, .08, .015, DRS); const tvS = mesh(new THREE.PlaneGeometry(.86, .46), flat({ map: screenTex, color: '#3a3a4a' }), DRS, false); tvS.position.set(0, 1.04, .052); tvS.rotation.y = PI;
box(.3, .06, .2, M('#f4f4f8'), .36, .73, -.08, .02, DRS); box(.15, .025, .09, ctrlM, -.32, .715, -.1, .02, DRS).rotation.y = -.4;
const cloth = (c, x, z, sx, sy, sz, ry) => { const m = mesh(new THREE.SphereGeometry(1, 14, 10), M(c, { roughness: 1 })); m.position.set(x, sy * .7, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; return m; };
/*front*/cloth('#2a2946', -2.1, 1.88, .22, .08, .14, .3); cloth('#ffcf3a', -2.0, 1.78, .16, .07, .13, 1.1); cloth('#1a7064', -2.2, 1.7, .18, .09, .12, -.4); cloth('#e8e4f2', -1.95, 1.92, .1, .05, .08, .2);
for (const [x, z, r] of [[-2.15, .55, .3], [-2.0, .5, .1]]) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = r; G.add(s); box(.11, .06, .26, M('#f6f5f0'), 0, .04, 0, .03, s); box(.12, .02, .28, M('#d9dbe4'), 0, .01, 0, .01, s); box(.112, .02, .1, M('#2a8a78'), 0, .05, -.06, .01, s); }
can(-.85, 0, .05, G, 0, 1); can(-.62, .033, .3, G, PI / 2, .7); can(.35, .033, -1.3, G, PI / 2, 2.4);
const crushed = can(-.75, 0, -.1); crushed.scale.set(1.2, .35, 1.1);
for (let i = 0; i < 3; i++) box(.4, .04, .4, kraft, 2.1, .02 + i * .042, 1.55, .004).rotation.y = (H(i) - .5) * .4;
cyl(.14, .12, .36, M('#3a3a4a'), 2.25, .18, .25, 18); for (let i = 0; i < 4; i++) can(2.2 + H(i) * .1, .32 + i * .02, .2 + H(i + 1) * .1, G, .5 + H(i + 2), H(i + 3) * 6);
const webTex = TX(256, 256, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const a = i / 8 * PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * h); g.stroke(); }
  for (let r = 30; r < w; r += 32) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2, rr = r * (1 - .12 * Math.sin(i * PI)); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); } });
const webs = [];
for (const [x, z, ry, par] of [[-2.49, -1.99, 0, gBack], [2.49, -1.99, -PI / 2, gRight], [-2.49, 1.99, PI / 2, gLeft]]) { const m = noOL(mesh(new THREE.PlaneGeometry(.5, .5), flat({ map: webTex, transparent: true, depthWrite: false, opacity: 0, color: '#ddd' }), par, false));
  m.geometry.translate(.25, -.25, 0); m.position.set(x, CH - .01, z); m.rotation.y = ry; webs.push(m); }

// ================= CRACKS (ribbon nets, revealed by distance in the shader) =================
function crackNet(seed, arms, len, step, w0, r0 = .03, rings = true) {
  const segs = []; let s = seed;
  const R = () => H(s++ * 1.618);
  function grow(x, z, ang, d, maxD, w, depth) { const a0 = ang;
    while (d < maxD) { const na = ang + (R() - .5) * .9, st = step * (.6 + R() * .8); const nx = x + Math.cos(na) * st, nz = z + Math.sin(na) * st;
      const nd = d + st; segs.push([x, z, nx, nz, d, nd, w * (1 - d / len * .75), w * (1 - nd / len * .75)]);
      if (depth < 2 && R() < .2) grow(nx, nz, na + (R() > .5 ? 1 : -1) * (.5 + R() * .6), nd, nd + (maxD - nd) * (.35 + R() * .3), w * .6, depth + 1);
      x = nx; z = nz; d = nd; ang = na * .6 + a0 * .4; } }
  for (let i = 0; i < arms; i++) { const a = i / arms * PI * 2 + (R() - .5) * .8; grow(Math.cos(a) * r0, Math.sin(a) * r0, a, r0, len * (.55 + R() * .45), w0, 0); }
  if (rings) for (let k = 0; k < 2; k++) { const rr = (.12 + k * .14) * len / .9, n = 9; let prev = null;
    for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, r = rr * (.8 + R() * .4), p = i === n ? first : [Math.cos(a) * r, Math.sin(a) * r]; if (i === 0) var first = p; if (prev) segs.push([prev[0], prev[1], p[0], p[1], rr * 1.1, rr * 1.1, w0 * .5, w0 * .5]); prev = p; } }
  const pos = [], side = [], dd = [], idx = [];
  for (const [x0, z0, x1, z1, d0, d1, wa, wb] of segs) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L, b = pos.length / 3;
    pos.push(x0, 0, z0, x0, 0, z0, x1, 0, z1, x1, 0, z1); side.push(px * wa, pz * wa, -px * wa, -pz * wa, px * wb, pz * wb, -px * wb, -pz * wb); dd.push(d0, d0, d1, d1); idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 2)); g.setAttribute('aD', new THREE.Float32BufferAttribute(dd, 1)); g.setIndex(idx); return g;
}
function crackMat(col) { const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
  m.userData.u = { uReach: { value: 0 }, uW: { value: 1 }, uHole: { value: 0 } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = 'attribute vec2 aSide; attribute float aD; uniform float uReach; uniform float uW; varying float vD; varying float vR;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float tipK = clamp((uReach - aD) * 9.0, 0.0, 1.0); transformed.x += aSide.x * uW * tipK; transformed.z += aSide.y * uW * tipK; vD = aD; vR = length(vec2(transformed.x, transformed.z * 1.3));');
    sh.fragmentShader = 'uniform float uReach; uniform float uHole; varying float vD; varying float vR;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (vD > uReach || vR < uHole) discard;'); };
  m.customProgramCacheKey = () => 'w04crack'; return m; }
const crackG = new THREE.Group(); G.add(crackG);
const floorCrack = noOL(mesh(crackNet(3, 9, 1.5, .07, .022), crackMat('#1c0c06'), crackG, false)); floorCrack.position.y = .004; floorCrack.frustumCulled = false;
// R2: groove depth: a soft dark AO halo + a light splintered lip (offset toward the key) under the black core
const crackHalo = noOL(mesh(floorCrack.geometry, crackMat('#4a2410'), crackG, false)); crackHalo.position.y = .0034; crackHalo.frustumCulled = false;
crackHalo.material.transparent = true; crackHalo.material.opacity = .55; crackHalo.material.depthWrite = false;
const crackLip = noOL(mesh(floorCrack.geometry, crackMat('#f3d29c'), crackG, false)); crackLip.position.set(.01, .0037, -.01); crackLip.frustumCulled = false;
const dentTex = TX(256, 256, (g, w, h) => { for (let i = 0; i < 40; i++) { const a = H(i) * PI * 2, r = 30 + H(i + 1) * 90; g.strokeStyle = `rgba(30,12,4,${.25 + H(i + 2) * .4})`; g.lineWidth = 2 + H(i + 3) * 4; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); g.stroke(); }
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(40,15,5,.75)'); gr.addColorStop(.35, 'rgba(40,15,5,.3)'); gr.addColorStop(1, 'rgba(40,15,5,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const dent = noOL(mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: dentTex, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }), crackG, false)); dent.rotation.x = -PI / 2; dent.position.y = .003;
const pit = new THREE.Group(); crackG.add(pit);
mesh(new THREE.BoxGeometry(1.1, .5, .9), M('#2a160e', { side: THREE.BackSide, roughness: 1 }), pit).position.y = -.25;
const pitBot = mesh(new THREE.PlaneGeometry(1.1, .9), M('#0e0605'), pit); pitBot.rotation.x = -PI / 2; pitBot.position.y = -.49;
for (const z of [-.2, .25]) box(1.1, .14, .07, dwood, 0, -.12, z, .01, pit);
for (let i = 0; i < 5; i++) { const r = mesh(new THREE.DodecahedronGeometry(.03 + H(i + 200) * .03, 0), M('#8a5a3a'), pit); r.position.set((H(i + 210) - .5) * .5, -.46, (H(i + 220) - .5) * .4); }
const plankM = TM(woodTex, { color: '#ffc890', roughness: .7 });
const splinters = [];
for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + H(i + 300) * .3; const sp = new THREE.Group(); crackG.add(sp);
  const len = .12 + H(i + 301) * .2; box(len, .022, .13, plankM, len / 2, 0, 0, .004, sp);
  splinters.push({ g: sp, a, r: .26 + H(i + 302) * .06, tilt: (H(i + 303) - .3) * .9, roll: (H(i + 304) - .5) * .6, th: i < 4 ? .5 : .85 }); }
const HOLE = []; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; HOLE.push([Math.cos(a) * (.34 + H(i + 400) * .1) * 1.15, Math.sin(a) * (.26 + H(i + 401) * .08) * (i % 2 ? .8 : 1)]); }
const DENT = { x: -1.85, z: -.85 };
const ceilCrackG = new THREE.Group(); ceilCrackG.position.set(DENT.x, CH - .003, DENT.z); gCeil.add(ceilCrackG);
const ceilCrack = noOL(mesh(crackNet(17, 8, 1.0, .05, .016, .28, false), crackMat('#3a2a22'), ceilCrackG, false)); ceilCrack.frustumCulled = false;
const chunks = []; for (let i = 0; i < 7; i++) { const c = mesh(new THREE.DodecahedronGeometry(.02 + H(i + 500) * .025, 0), M('#f1e3cf', { roughness: 1 }), G); chunks.push([c, (H(i + 501) - .5) * .7, (H(i + 502) - .5) * .9]); }

// ================= DUST (shader layer on up-facing surfaces of every set material) =================
const DU = { uDust: { value: 0 } };
function dustify(m) { if (m.userData.dust || !m.isMeshStandardMaterial) return; m.userData.dust = true; const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.uniforms.uDust = DU.uDust;
    sh.vertexShader = 'varying vec3 vDW; varying vec3 vDN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vDW = (modelMatrix * vec4(transformed, 1.0)).xyz; vDN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform float uDust; varying vec3 vDW; varying vec3 vDN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float up = smoothstep(.25, .9, vDN.y); vec2 q = floor(vDW.xz * 55.0); float n = fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453);
        vec2 q2 = floor(vDW.xz * 7.0 + vDW.y * 3.0); float n2 = fract(sin(dot(q2, vec2(39.3468, 11.135))) * 24634.6345);
        float a = clamp(uDust * (up * (.7 + .3 * n) * (.75 + .5 * n2) + .18 * (1.0 - up) * n), 0.0, .9);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70, .66, .60), a); }`); };
  m.customProgramCacheKey = () => 'w04dust'; }
G.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(dustify); });

// ================= INTERIOR LIGHTS =================
const pendL = new THREE.PointLight('#ffc070', 0, 7, 2); pendL.position.set(.15, CH - .65, .15); G.add(pendL);
const bsL = new THREE.PointLight('#ffb050', 0, 3.5, 2); bsL.position.set(-1.02, .9, -1.7); G.add(bsL);
const monL = new THREE.PointLight('#5ad8ff', 0, 3, 2); monL.position.set(1.9, 1.25, -1.15); G.add(monL);
const ledL = new THREE.PointLight('#ff40d0', 0, 5, 2); ledL.position.set(1.2, 2.0, -.6); G.add(ledL);
const winL = new THREE.PointLight('#ffd0a0', 0, 5, 2); winL.position.set(WX, 1.3, -1.0); G.add(winL);
const glowSpr = (c, s, par = G) => { const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 }))); sp.scale.set(s, s, 1); par.add(sp); return sp; };
const pendGlow = glowSpr('#ffc070', .9, pend); pendGlow.position.y = -.6; const bsGlow = glowSpr('#ffb050', .6); bsGlow.position.set(-1.02, .84, -1.8);
const monGlow = glowSpr('#5ad8ff', 1.4); monGlow.position.set(2.25, DH + .5, -1.15);

// ================= MOODS =================
const MOODS = {
  morning: { L: { keyDir: [2.3, 1.95, -3.4], keyCol: '#ffb25e', keyI: 3.2, hemiSky: '#8a90d8', hemiGround: '#4a2a2a', hemi: .3, rimA: '#ffb36b', rimAI: 1.0, rimB: '#8fb6ff', rimBI: .7,
      exp: 1.0, con: 1.22, sat: 1.18, tint: [1.02, 1.0, .97], vig: .38, env: .14, anti: 0, shadowR: 5.5, bloomS: .35 },
    I: { sky: 'morning', beam: .5, beamCol: '#ffc880', lamp: 0, desk: 0, led: .25, mon: .7, city: 0, outTint: '#ffe8d0', win: .8, clock: 7.4 } },
  day: { L: { keyDir: [1.5, 3.4, -2.6], keyCol: '#fff0da', keyI: 3.2, hemiSky: '#c6d6ff', hemiGround: '#6a4a3a', hemi: .55, rimA: '#ffd0a0', rimAI: .9, rimB: '#9fd0ff', rimBI: .9,
      exp: 1.02, con: 1.18, sat: 1.15, tint: [1, 1, 1], vig: .28, env: .28, anti: 0, shadowR: 5.5, bloomS: .25 },
    I: { sky: 'day', beam: .2, beamCol: '#fff0d0', lamp: 0, desk: 0, led: .15, mon: .6, city: 0, outTint: '#ffffff', win: 1, clock: 13.2 } },
  evening: { L: { keyDir: [3.1, 1.1, -2.8], keyCol: '#ff7a40', keyI: 3.0, hemiSky: '#6a5cc0', hemiGround: '#2a1424', hemi: .22, rimA: '#ff8a4a', rimAI: 1.4, rimB: '#9a7bff', rimBI: 1.4,
      exp: 1.0, con: 1.25, sat: 1.22, tint: [1.05, .95, 1.0], vig: .42, env: .12, anti: 0, shadowR: 5.5, bloomS: .45 },
    I: { sky: 'evening', beam: .55, beamCol: '#ff9050', lamp: .8, desk: 1, led: 1, mon: 1, city: .6, outTint: '#ffc0b0', win: .9, clock: 19.1 } },
  night: { L: { keyDir: [1.3, 2.6, -3], keyCol: '#7f9cff', keyI: 1.3, hemiSky: '#3040a0', hemiGround: '#140a1c', hemi: .14, rimA: '#ff5fd0', rimAI: 1.6, rimB: '#40e0ff', rimBI: 1.6,
      exp: 1.0, con: 1.28, sat: 1.2, tint: [.94, .95, 1.08], vig: .5, env: .08, anti: 0, shadowR: 5.5, bloomS: .55 },
    I: { sky: 'night', beam: .18, beamCol: '#9fc0ff', lamp: 0, desk: 1, led: 1.2, mon: 1.2, city: 1, outTint: '#8090d0', win: .6, clock: 23.6 } },
};
const SEAS = [
  { L: { ...MOODS.day.L, keyDir: [1.8, 2.6, -3], keyCol: '#fff0d6', keyI: 3.1, hemiSky: '#bcd6ff', hemiGround: '#5a5a3a', hemi: .45, tint: [1, 1.01, .98] }, I: { ...MOODS.day.I, sky: 'day', beam: .3, outTint: '#ffffff', clock: 10 } },
  { L: { ...MOODS.day.L, keyDir: [1.2, 3.8, -2.4], keyCol: '#fff4c0', keyI: 3.6, hemi: .55, sat: 1.25, tint: [1.03, 1.0, .94] }, I: { ...MOODS.day.I, sky: 'day', beam: .25, outTint: '#fffaf0', clock: 13 } },
  { L: { ...MOODS.evening.L, keyDir: [2.8, 1.6, -3], keyCol: '#ffa050', keyI: 3.2, hemiSky: '#a08ad0', hemiGround: '#4a2a1a', hemi: .3, tint: [1.06, .97, .9], vig: .38 }, I: { ...MOODS.morning.I, sky: 'autumn', beam: .5, beamCol: '#ffb060', outTint: '#fff0e0', clock: 16 } },
  { L: { ...MOODS.day.L, keyDir: [2.2, 1.5, -3.2], keyCol: '#d8e6ff', keyI: 2.3, hemiSky: '#aac0ff', hemiGround: '#3a3a50', hemi: .42, sat: .95, tint: [.94, .98, 1.07], vig: .36 }, I: { ...MOODS.day.I, sky: 'winter', beam: .2, beamCol: '#d8e8ff', outTint: '#f0f4ff', led: .4, clock: 12 } },
];
const tmpC1 = new THREE.Color(), tmpC2 = new THREE.Color();
function mixObj(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key], y = b[key];
  if (y === undefined) o[key] = x; else if (x === undefined) o[key] = y;
  else if (Array.isArray(x)) o[key] = x.map((v, i) => lerp(v, y[i], k));
  else if (typeof x === 'number') o[key] = lerp(x, y, k);
  else if (typeof x === 'string' && x[0] === '#') o[key] = '#' + tmpC1.set(x).lerp(tmpC2.set(y), k).getHexString();
  else o[key] = k < .5 ? x : y; } return o; }
function seasonMood(s) { const f = clamp(s) * 3, i = Math.min(2, Math.floor(f)), k = f - i; const m = { L: mixObj(SEAS[i].L, SEAS[i + 1].L, k), I: mixObj(SEAS[i].I, SEAS[i + 1].I, k) }; m.I.skyA = SEAS[i].I.sky; m.I.skyB = SEAS[i + 1].I.sky; m.I.skyK = k; return m; }
function moodOf(name, s) { if (name === 'season') return seasonMood(s); const m = MOODS[name] || MOODS.morning; return { L: m.L, I: { ...m.I, skyA: m.I.sky, skyB: m.I.sky, skyK: 0 } }; }

// ================= STATE / APPLY =================
const DEF = { time: 'morning', blend: null, season: .3, bedSag: 0, pillowSink: null, sagAt: [BX, -.75], cracks: 0, impactAt: [-.35, .55], ceilingDent: 0, plateCrack: 0, pizzaOpen: 0, slice: 'box', water: .8, dust: 0,
  clock: null, month: null, lamp: null, desk: null, led: null, mon: null, hide: [], show: [] };
let P = { ...DEF };
const anchors = {
  bed: V(BX, MTOP, -.75), bedEdge: V(BX + MW / 2 + .05, MTOP - .02, -.8), floorImpact: V(-.35, 0, .55), table: V(TXc, TH, TZc), plate: V(TXc - .25, TH + .02, TZc + .08), glass: V(TXc - .45, TH, TZc - .18),
  pizza: V(TXc + .22, TH + .03, TZc - .05), door: V(-2.2, 0, (DOOR.z0 + DOOR.z1) / 2), window: V(WX, WY, -2.06), ceilingAboveBed: V(DENT.x, CH, DENT.z), desk: V(DXc - .3, DH, -1.15), deskChair: V(1.55, .5, -1.1),
};
for (const k in anchors) anchors[k].add(origin);
const cache = {};
const changed = (k, v) => { const s = JSON.stringify(v); if (cache[k] === s) return false; cache[k] = s; return true; };
function applyBed() {
  SAG.k = clamp(P.bedSag); SAG.x = P.sagAt[0]; SAG.z = P.sagAt[1];
  const p = mattGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const lx = mattBase[i * 3], ly = mattBase[i * 3 + 1], lz = mattBase[i * 3 + 2], x = lx + BX, z = lz + MZC, tY = (ly + MH / 2) / MH;
    const s = sagF(x, z), sx = Math.abs(lx) > MW / 2 - .01 ? Math.sign(lx) : 0;
    p.setXYZ(i, lx + sx * s * .18 * tY, ly + tY * bulge(x, z) - s * (1 - .3 * (1 - tY)), lz); }
  p.needsUpdate = true; mattGeo.computeVertexNormals();
  for (const [r, base] of rails) { const a = r.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const z = base[i * 3 + 2]; a.setY(i, base[i * 3 + 1] - SAG.k * .08 * Math.cos(z / (ML / 2) * PI / 2)); } a.needsUpdate = true; r.geometry.computeVertexNormals(); }
  drape(blanketGeo, DR.z0, MZ1, .03, DR.hang, DR.foot, .012); drape(sheetGeo, DR.z0 - .17, DR.z0 + .03, .045, DR.hang + .02, 0, .004);
  const ps = P.pillowSink == null ? SAG.k : clamp(P.pillowSink), pb = pilGeo.attributes.position;
  for (let i = 0; i < pb.count; i++) { const x = pilBase[i * 3], y = pilBase[i * 3 + 1], z = pilBase[i * 3 + 2]; const d = Math.exp(-(x * x) / .35 - (z * z) / .5) * Math.max(0, y);
    pb.setXYZ(i, x * (1 + ps * .08 * (1 - Math.abs(y))), y - ps * 1.15 * d, z); }
  pb.needsUpdate = true; pilGeo.computeVertexNormals();
  pillow.position.set(PIL.x, mTop(PIL.x, PIL.z) + .07 - ps * .03, PIL.z);
  anchors.bed.set(SAG.x, mTop(SAG.x, SAG.z), SAG.z).add(origin);
  anchors.bedEdge.y = mTop(BX + MW / 2 - .05, -.8) + origin.y;
}
function applyFloor() {
  const c = clamp(P.cracks), [ix, iz] = P.impactAt, holeK = sstep(.82, 1, c), hq = Math.round(holeK * 24) / 24;
  crackG.position.set(ix, 0, iz); anchors.floorImpact.set(ix, 0, iz).add(origin);
  const u = (floorCrack.userData.m0 || floorCrack.material).userData.u; u.uReach.value = c < .01 ? -1 : .05 + Math.pow(c, .8) * 1.6; u.uW.value = .5 + c * 1.1; u.uHole.value = hq * .3; for (const [m, k] of [[crackHalo, 2.6], [crackLip, 1.45]]) { const v = m.material.userData.u; v.uReach.value = u.uReach.value; v.uW.value = u.uW.value * k; v.uHole.value = u.uHole.value; }
  dent.material.opacity = sstep(.15, .5, c) * .9; dent.scale.setScalar(.6 + c * .6);
  if (changed('hole', [hq, ix, iz])) {
    const sh = new THREE.Shape(); sh.moveTo(-RW / 2, -RD / 2); sh.lineTo(RW / 2, -RD / 2); sh.lineTo(RW / 2, RD / 2); sh.lineTo(-RW / 2, RD / 2); sh.lineTo(-RW / 2, -RD / 2);
    if (hq > 0) { const hp = new THREE.Path(); HOLE.forEach(([x, z], i) => { const X = ix + x * hq, Y = -(iz + z * hq); i ? hp.lineTo(X, Y) : hp.moveTo(X, Y); }); hp.closePath(); sh.holes.push(hp); }
    const g = new THREE.ShapeGeometry(sh, 4); g.rotateX(-PI / 2); floor.geometry.dispose(); floor.geometry = g;
  }
  pit.visible = hq > 0; pit.scale.set(Math.max(.01, hq), 1, Math.max(.01, hq));
  for (const s of splinters) { const k = sstep(s.th - .12, s.th + .08, c); s.g.visible = k > 0; if (!k) continue;
    const hole = s.th > .6, r = hole ? s.r * hq + .02 : .18 + s.r * .4;
    s.g.position.set(Math.cos(s.a) * r * 1.15, hole ? -.005 : .012 * k, Math.sin(s.a) * r * .85); s.g.rotation.set(0, -s.a + (hole ? PI : 0), 0); s.g.rotateZ(hole ? -s.tilt * k : .12 * k); s.g.rotateX(s.roll * k);
    s.g.scale.setScalar(hole ? k : .6 * k); }
}
function applyCeiling() {
  const d = clamp(P.ceilingDent), p = ceilGeo.attributes.position, col = ceilGeo.attributes.color;
  for (let i = 0; i < p.count; i++) { const x = ceilBase[i * 3], z = ceilBase[i * 3 + 2], dx = x - DENT.x, dz = z - DENT.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    const rr = .3 * (1 + .18 * Math.sin(a * 7 + 1)), cr = d * (.13 * sstep(rr, 0, r) + .02 * sstep(rr + .12, rr, r) * (1 + Math.sin(a * 11)) * .5);
    p.setY(i, ceilBase[i * 3 + 1] + cr); const sh = 1 - d * (.55 * sstep(rr, rr * .2, r) + .15 * sstep(rr + .15, rr, r)); col.setXYZ(i, sh, sh * .95, sh * .9); }
  p.needsUpdate = true; col.needsUpdate = true; ceilGeo.computeVertexNormals();
  const u = (ceilCrack.userData.m0 || ceilCrack.material).userData.u; u.uReach.value = d < .01 ? -1 : .3 + d * .8; u.uW.value = .6 + d;
  chunks.forEach(([c, ox, oz], i) => { const k = sstep(.4 + i * .04, .6 + i * .04, d); c.visible = k > 0; const x = DENT.x + ox, z = Math.min(DENT.z + oz, MZ1 - .05); c.position.set(x, mTop(x, z) + .035, z); c.scale.setScalar(Math.max(.001, k)); c.rotation.set(i, i * 2, 0); });
}
const pcPos = [], pcSide = [], pcD = [], pcIdx = []; { let px = -.135, pz = 0, d = 0; for (let i = 1; i <= 12; i++) { const nx = -.135 + i * .0225, nz = (H(i + 600) - .5) * .02; const L = Math.hypot(nx - px, nz - pz), b = pcPos.length / 3;
  pcPos.push(px, 0, pz, px, 0, pz, nx, 0, nz, nx, 0, nz); const sx = -(nz - pz) / L * .0025, sz = (nx - px) / L * .0025; pcSide.push(sx, sz, -sx, -sz, sx, sz, -sx, -sz); pcD.push(d, d, d + L, d + L); pcIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); px = nx; pz = nz; d += L; } }
const pcGeo = new THREE.BufferGeometry(); pcGeo.setAttribute('position', new THREE.Float32BufferAttribute(pcPos, 3)); pcGeo.setAttribute('aSide', new THREE.Float32BufferAttribute(pcSide, 2)); pcGeo.setAttribute('aD', new THREE.Float32BufferAttribute(pcD, 1)); pcGeo.setIndex(pcIdx);
const plateCrackM = crackMat('#3a3030'); const plateCrackMesh = noOL(mesh(pcGeo, plateCrackM, plate, false)); plateCrackMesh.position.y = .0145; plateCrackMesh.frustumCulled = false;
function applyTable() {
  lidHinge.rotation.x = -clamp(P.pizzaOpen) * 1.95;
  const pcv = clamp(P.plateCrack), split = sstep(.6, 1, pcv);
  halves[0].position.set(0, 0, -split * .012); halves[0].rotation.x = split * .06; halves[1].position.set(0, 0, split * .012); halves[1].rotation.x = -split * .06; plateRim.visible = split < .05;
  plateCrackM.userData.u.uReach.value = pcv < .01 ? -1 : pcv * .32; plateCrackM.userData.u.uW.value = 1 + split * 2; plateCrackMesh.visible = split < .5;
  slice.visible = P.slice !== 'hidden';
  if (P.slice === 'plate') { plate.add(slice); slice.position.set(-.02, .03, .07); slice.rotation.set(0, .3, 0); }
  else { PB.add(slice); slice.position.set(0, .02, 0); slice.rotation.set(0, 0, 0); }
  const w = clamp(P.water); water.visible = w > .02; water.scale.y = .105 * Math.max(w, .02); water.position.y = .008 + .105 * w / 2;
}
const kd = new THREE.Vector3();
function applyBeam(dir) { kd.set(...dir).normalize().negate(); const L = 4.6, p = beamGeo.attributes.position, z = -2.0;
  const c = [[WIN.x0, WIN.y1], [WIN.x1, WIN.y1], [WIN.x1, WIN.y0], [WIN.x0, WIN.y0]]; let n = 0;
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) for (const [ci, far] of [[a, 0], [b, 0], [a, 1], [b, 1]]) { const [x, y] = c[ci]; p.setXYZ(n++, x + kd.x * L * far, y + kd.y * L * far, z + kd.z * L * far); }
  p.needsUpdate = true; }
function applyMotes(t, op) { motes.visible = op > .02; if (!motes.visible) return; const p = moteGeo.attributes.position;
  for (let i = 0; i < MN; i++) { const a = H(i + 700), b = H(i + 701), s = H(i + 702) * .85 + .05; const x = lerp(WIN.x0, WIN.x1, a), y = lerp(WIN.y0, WIN.y1, b);
    p.setXYZ(i, x + kd.x * 4.6 * s + Math.sin(t * .3 + i) * .05, y + kd.y * 4.6 * s + Math.sin(t * .23 + i * 2.1) * .04, -2 + kd.z * 4.6 * s + Math.cos(t * .27 + i) * .05); }
  p.needsUpdate = true; motes.material.opacity = op; }
function applySnow(t, k) { snow.visible = k > .01; if (!snow.visible) return; const p = snowGeo.attributes.position;
  for (let i = 0; i < SN; i++) { const fall = ((t * (.5 + H(i + 801) * .4) + H(i + 802) * 6) % 6); p.setXYZ(i, (H(i + 800) - .5) * 7 + Math.sin(t * .8 + i) * .15, 4.5 - fall, -2.4 - H(i + 803) * 5); }
  p.needsUpdate = true; snow.material.opacity = k; }

const api = { group, origin, anchors, mood: { ...MOODS.morning.L }, fx: 'interiorWarm', mattTop, walls,
  props: { slice, pizzaLid: lidHinge, pizzaBox: PB, plate, plateHalves: halves, glass: glassG, bed, pillow, mattress: matt, blanket, chair, stool, monitor: mon, pendant: pend, door, plant, crackGroup: crackG } };
api.set = (p = {}) => { P = { ...DEF, ...p }; return api; };
api.setTime = (name) => { P.time = name; return api; };
api.hideWall = (name, mode = true) => { if (walls[name]) walls[name].mode = mode; return api; };
api.showWall = (name) => api.hideWall(name, false);

// wall visibility + outside portal, evaluated right before each render (camera is final then)
function setHidden(w, hide) { if (w.hidden === hide) return; w.hidden = hide;
  w.g.traverse(o => { if (o.isMesh) { if (hide) { o.userData.m0 = o.material; o.userData.ol0 = o.userData.outline; o.material = ghost; o.userData.outline = false; }
    else { o.material = o.userData.m0; if (o.userData.ol0 === undefined) delete o.userData.outline; else o.userData.outline = o.userData.ol0; } }
    else if (o.isSprite || o.isPoints) o.visible = !hide; }); }
const cp = new THREE.Vector3(), lc = new THREE.Vector3(), tv = new THREE.Vector3(), probe = new THREE.Vector3();
const wc = [V(WIN.x0, WIN.y0, -2.06), V(WIN.x1, WIN.y0, -2.06), V(WIN.x1, WIN.y1, -2.06), V(WIN.x0, WIN.y1, -2.06)].map(v => v.add(origin));
const wCenter = V(WX, WY, -2.06).add(origin);
function frameCam(camera) {
  camera.getWorldPosition(cp); lc.copy(cp).sub(origin);
  for (const k in walls) { const w = walls[k]; let hide;
    if (P.hide.includes(k)) hide = true; else if (P.show.includes(k)) hide = false;
    else if (w.mode === true) hide = true; else if (w.mode === false) hide = false;
    else hide = k === 'ceiling' ? lc.y > CH - .1 : tv.copy(lc).sub(w.p).dot(w.inN) < .15;
    setHidden(w, hide); }
  out.visible = lc.z > -2.0 && !walls.back.hidden;
  if (out.visible) { probe.copy(wCenter).sub(cp).multiplyScalar(1.5).add(cp);
    for (let i = 0; i < 4; i++) { const pl = clipPlanes[i].setFromCoplanarPoints(cp, wc[i], wc[(i + 1) % 4]); if (pl.distanceToPoint(probe) < 0) pl.negate(); } }
}
const prevOBR = scene.onBeforeRender;
scene.onBeforeRender = function (r, s, camera, rt) { prevOBR && prevOBR.call(this, r, s, camera, rt); if (group.visible) frameCam(camera); };

api.update = (t) => {
  const P0 = P;
  const md = P0.blend ? (() => { const [a, b, k] = P0.blend; const A = moodOf(a, P0.season), B = moodOf(b, P0.season); const m = { L: mixObj(A.L, B.L, k), I: mixObj(A.I, B.I, k) };
    if (A.I.skyA === B.I.skyA && A.I.skyB === B.I.skyB) { m.I.skyA = A.I.skyA; m.I.skyB = A.I.skyB; m.I.skyK = A.I.skyK; } else { m.I.skyA = A.I.skyA; m.I.skyB = B.I.skyA; m.I.skyK = k; } return m; })() : moodOf(P0.time, P0.season);
  const L = md.L, I = md.I;
  api.mood = { ...L };
  if (changed('bed', [P0.bedSag, P0.pillowSink, P0.sagAt])) applyBed();
  if (changed('floor', [P0.cracks, P0.impactAt])) applyFloor();
  if (changed('ceil', [P0.ceilingDent, P0.bedSag, P0.sagAt])) applyCeiling();
  if (changed('table', [P0.pizzaOpen, P0.plateCrack, P0.slice, P0.water])) applyTable();
  DU.uDust.value = clamp(P0.dust); for (const w of webs) w.material.opacity = sstep(.4, .9, P0.dust) * .8;
  const lamp = P0.lamp ?? I.lamp, desk = P0.desk ?? I.desk, led = P0.led ?? I.led, monv = P0.mon ?? I.mon;
  pendL.intensity = lamp * 2.2; pBulbM.color.setRGB(.6 + lamp * 1.8, .55 + lamp * 1.5, .4 + lamp * 1.0); pendGlow.material.opacity = lamp * .8;
  bsL.intensity = desk * .9; bsBulb.material.color.setRGB(.6 + desk * 1.6, .5 + desk * 1.2, .3 + desk * .6); bsGlow.material.opacity = desk * .7; shadeM.emissiveIntensity = desk * .9;
  ledL.intensity = led * .5; ledM.color.setRGB(.4 + led * 1.4, .1 + led * .2, .35 + led * 1.3); ledFront.material.color.copy(ledM.color);
  monL.intensity = monv * .6; screenM.color.setScalar(.5 + monv * .9); monGlow.material.opacity = monv * .35; fanM.color.setRGB(.2 + monv * .3, .6 + monv * .8, .8 + monv);
  winL.color.set(L.keyCol); winL.intensity = I.win * .25;
  skyA.material.map = SKY[I.skyA] || SKY.day; skyB.material.map = SKY[I.skyB] || SKY.day; skyB.material.opacity = I.skyK;
  const tint = tmpC1.set(I.outTint);
  for (const o of OUTSIDE) { if (o === skyA || o === skyB) continue; o.material.color.copy(outBase.get(o)).multiply(tint); }
  for (const [, ml] of city) ml.material.opacity = I.city; nbl.material.opacity = I.city * .9;
  const s = clamp(P0.season) * 3, ti = Math.min(2, Math.floor(s)); treeA.material.map = TREES[ti]; treeB.material.map = TREES[ti + 1]; treeB.material.opacity = s - ti; treeA.material.opacity = 1 - (s - ti) * .9;
  const winter = sstep(.78, .95, P0.season);
  frost.material.opacity = winter * .85; snowSill.visible = winter > .02; snowSill.scale.y = .2 + winter; applySnow(t, winter);
  ground.material.color.lerp(tmpC2.set('#f4f8ff'), winter * .85);
  applyBeam(L.keyDir); beam.material.color.set(I.beamCol).multiplyScalar(I.beam * .22); beam.visible = I.beam > .02; applyMotes(t, I.beam * 1.4);
  const hrs = P0.clock ?? I.clock; mHand.rotation.z = -(hrs % 1) * PI * 2; hHand.rotation.z = -(hrs % 12) / 12 * PI * 2;
  const mo = Math.floor(P0.month ?? ((clamp(P0.season) * 9 + 3) % 12)) % 12; calTex.offset.set((mo % 4) * .25, 1 - (Math.floor(mo / 4) + 1) / 3);
};
api.update(0);
return api;
}
