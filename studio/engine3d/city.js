// ===== city.js — dense, detailed low-poly towns (S07+) =====
// User (after S06): "backgrounds often empty, little texture on the buildings, few details". One call per street fills
// it with textured facades + real 3D depth (cornices, balconies, mansard roofs, dormers, chimneys, shopfronts with
// awnings and signs), street furniture and life:
//   const C = makeCity(THREE, core, seed)
//   C.row(g, { x0, x1, z, side: 1|-1, floors: [5, 6], styles: ['haussmann', 'brick', 'plaster'], shops: [...] })
//   C.building(g, { x, z, ry, w, d, floors, style, wall, shop: { sign, awning, kind }, balcony, roof })
//   C.street(g, { x0, x1, z0, z1, walk: 4 })      cobbles + sidewalks + kerbs (texture repeats in metres)
//   C.lamp / C.tree / C.morris / C.kiosk / C.cafe / C.bench / C.bollards / C.flowerBox
//   C.car(color) (userData.wheels, closed 1920s body)  C.pigeons(g, { area, n }) (pecking, deterministic)
//   C.eiffel(g, { H })  lattice tower, pivot at the base centre (H = height in metres; real 300)
//   C.sign(text, { w, h, bg, fg, font })  text board mesh.   every frame: C.update(t)
// Front of every building faces local +z (rotate with ry). Everything deterministic in t (multi-worker safe).
const PI = Math.PI, TAU = PI * 2;
function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0, ((s ^ (s >>> 7)) >>> 0) % 100000) / 100000); }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = c => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1))));
  return '#' + [m(r), m(g), m(b)].map(c => c.toString(16).padStart(2, '0')).join('');
}

export function makeCity(THREE, core, seed = 11, opts = {}) {
  // opts.photo = { brick: HTMLImage, plaster: HTMLImage, pxPerM: 41 } → facades painted over real photo walls (S10 v14 realism)
  // opts.mats = { stone: (wallHex) => Material, roof: Material } → photo materials for ground floors and flat roofs
  const PHOTO = opts.photo || null, PM = opts.mats || null;
  const photoTile = {}; const tileOf = (style) => { const im = PHOTO && (PHOTO[style] || (style === 'haussmann' ? PHOTO.plaster : null)); if (!im) return null; if (!photoTile[style]) { const px = Math.round((PHOTO.pxPerM || 41) * (style === 'brick' ? 2 : 3)); const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(im, 0, 0, px, px); photoTile[style] = c; } return photoTile[style]; };
  const R = rng(seed);
  const items = [];
  const texCache = new Map();
  const ctex = (key, w, h, draw, rep = [1, 1]) => { if (!texCache.has(key)) texCache.set(key, core.canvasTex(w, h, draw)); const t = texCache.get(key).clone(); t.needsUpdate = true; t.repeat.set(...rep); return t; };
  const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 12, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const noInk = o => { o.userData.noOutline = true; return o; };
  const ink = '#2A2026';

  // ---------------------------------------------------------------- textures
  // facade of the UPPER floors: stone courses, framed windows with glass reflections, shutters, lintels,
  // painted iron railings, warm curtains in some windows, grime streaks. One texture per (style, floors, bays, colour).
  function facadeTex({ style = 'haussmann', floors = 5, bays = 4, wall = '#E8D8B8', shutter = null, sd = 1 }) {
    const BW = 128, FH = 150, W = BW * bays, H = FH * floors;
    return ctex(['fac', style, floors, bays, wall, shutter, sd].join('|'), W, H, (g) => {
      const r = rng(sd * 97 + floors * 7 + bays);
      g.fillStyle = wall; g.fillRect(0, 0, W, H);
      const tile = tileOf(style);
      if (tile) { g.save(); g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = shade(wall, style === 'brick' ? 1.25 : 1.12); g.fillRect(0, 0, W, H); g.restore(); }
      else if (style === 'brick') {
        for (let y = 0; y < H; y += 12) for (let x = -((y / 12) % 2) * 14; x < W; x += 28) { g.fillStyle = shade(wall, .86 + r() * .22); g.fillRect(x + 1, y + 1, 26, 10); }
        g.fillStyle = 'rgba(60,30,20,.25)'; for (let y = 0; y < H; y += 12) g.fillRect(0, y, W, 1.5);
      } else if (style === 'haussmann') {
        for (let y = 0; y < H; y += 25) { g.fillStyle = 'rgba(90,70,50,.22)'; g.fillRect(0, y, W, 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y + 2, W, 2); }
        for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < .5 ? '80,60,40' : '255,250,235'},${.05 + r() * .07})`; g.fillRect(r() * W, r() * H, 2 + r() * 10, 1 + r() * 3); }
      } else { // plaster
        for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '90,70,50' : '255,255,245'},${.04 + r() * .06})`; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 4, 0, TAU); g.fill(); }
      }
      // grime streaks
      for (let i = 0; i < bays * 3; i++) { const x = r() * W, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(60,45,40,.0)'); gr.addColorStop(.5 + r() * .4, 'rgba(60,45,40,.16)'); gr.addColorStop(1, 'rgba(60,45,40,.0)'); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 16, H); }
      for (let f = 0; f < floors; f++) {
        const y0 = f * FH, top = f === 0, wh = top ? 74 : f === floors - 2 ? 96 : 104, wy = y0 + (FH - wh) / 2 + 8;
        g.fillStyle = 'rgba(70,50,40,.35)'; g.fillRect(0, y0 + FH - 5, W, 5);   // floor band shadow
        for (let b = 0; b < bays; b++) {
          const cx = b * BW + BW / 2, ww = 56, x0 = cx - ww / 2;
          // frame + reveal
          g.fillStyle = shade(wall, .7); g.fillRect(x0 - 8, wy - 8, ww + 16, wh + 12);
          g.fillStyle = shade(wall, 1.12); g.fillRect(x0 - 5, wy - 5, ww + 10, wh + 6);
          // glass: sky reflection gradient, curtains / lit sometimes
          const gl = g.createLinearGradient(x0, wy, x0 + ww, wy + wh); gl.addColorStop(0, '#5E7FA6'); gl.addColorStop(.45, '#2B3B58'); gl.addColorStop(1, '#1A2236');
          g.fillStyle = gl; g.fillRect(x0, wy, ww, wh);
          const lit = r(); if (lit < .22) { g.fillStyle = lit < .1 ? '#F2C46A' : '#C4524A'; g.fillRect(x0 + 2, wy + 2, ww / 2 - 4, wh - 4); g.fillRect(x0 + ww / 2 + 2, wy + 2, ww / 2 - 4, wh - 4); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 6; k++) g.fillRect(x0 + 4 + k * 9, wy + 2, 2, wh - 4); }
          g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x0 + 6, wy + wh * .7); g.lineTo(x0 + 20, wy + 4); g.lineTo(x0 + 28, wy + 4); g.lineTo(x0 + 14, wy + wh * .7); g.fill();
          g.strokeStyle = '#F4EEE0'; g.lineWidth = 4; g.strokeRect(x0, wy, ww, wh); g.beginPath(); g.moveTo(cx, wy); g.lineTo(cx, wy + wh); g.moveTo(x0, wy + wh * .36); g.lineTo(x0 + ww, wy + wh * .36); g.stroke();
          g.strokeStyle = ink; g.lineWidth = 2.5; g.strokeRect(x0 - 8, wy - 8, ww + 16, wh + 12);
          // shutters
          if (shutter) for (const sx of [x0 - 30, x0 + ww + 8]) { g.fillStyle = shutter; g.fillRect(sx, wy - 4, 22, wh + 4); g.fillStyle = 'rgba(0,0,0,.22)'; for (let k = 0; k < wh; k += 7) g.fillRect(sx + 2, wy + k, 18, 2); g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(sx, wy - 4, 22, wh + 4); }
          // lintel / pediment
          if (style !== 'brick' && !top) {
            g.fillStyle = shade(wall, 1.08); g.strokeStyle = ink; g.lineWidth = 2;
            if (f === floors - 2 && style === 'haussmann') { g.beginPath(); g.moveTo(x0 - 12, wy - 10); g.lineTo(cx, wy - 30); g.lineTo(x0 + ww + 12, wy - 10); g.closePath(); g.fill(); g.stroke(); }
            else { g.fillRect(x0 - 12, wy - 18, ww + 24, 10); g.strokeRect(x0 - 12, wy - 18, ww + 24, 10); }
          } else if (style === 'brick') { g.fillStyle = '#E8DCC4'; g.fillRect(x0 - 10, wy - 16, ww + 20, 9); g.fillRect(x0 - 10, wy + wh + 2, ww + 20, 7); }
          // painted iron rail on every second floor (3D balconies are added on top of the 2 big floors)
          if (!top && f % 2 === 1) { g.strokeStyle = '#1C1C22'; g.lineWidth = 2.5; const ry = wy + wh - 26; g.strokeRect(x0 - 6, ry, ww + 12, 26); for (let k = 0; k <= ww + 12; k += 8) { g.beginPath(); g.moveTo(x0 - 6 + k, ry); g.lineTo(x0 - 6 + k, ry + 26); g.stroke(); } g.beginPath(); for (let k = 0; k < ww + 12; k += 16) { g.moveTo(x0 - 6 + k, ry + 13); g.arc(x0 + 2 + k, ry + 13, 8, PI, TAU); } g.stroke(); }
          // haussmann pilasters between bays
          if (style === 'haussmann') { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(b * BW, y0, 6, FH); g.fillStyle = 'rgba(80,60,40,.18)'; g.fillRect(b * BW + 6, y0, 3, FH); }
        }
      }
    });
  }
  function slateTex() { return ctex('slate', 256, 256, (g, w, h) => {
    g.fillStyle = '#5E6A7A'; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let y = 0; y < h; y += 16) for (let x = -(y / 16 % 2) * 12; x < w; x += 24) { g.fillStyle = shade('#5E6A7A', .8 + r() * .35); g.fillRect(x + 1, y + 1, 22, 14); g.fillStyle = 'rgba(20,24,32,.5)'; g.fillRect(x, y + 14, 24, 2); }
  }); }
  function cobbleTex() { return ctex('cobble', 512, 512, (g, w, h) => {
    g.fillStyle = '#5A5450'; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let y = 0; y < h; y += 24) for (let x = -(y / 24 % 2) * 16; x < w; x += 32) {
      const c = ['#8A8278', '#9A9086', '#7A746C', '#A69A8A', '#857A70'][Math.floor(r() * 5)];
      g.fillStyle = c; g.beginPath(); g.roundRect(x + 2 + r() * 2, y + 2 + r() * 2, 27, 19, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 6, y + 5, 14, 4);
    }
  }); }
  function pavingTex() { return ctex('paving', 256, 256, (g, w, h) => {
    g.fillStyle = '#C8BCA8'; g.fillRect(0, 0, w, h); const r = rng(13);
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = shade('#C8BCA8', .9 + r() * .16); g.fillRect(x + 2, y + 2, 60, 60); }
    g.fillStyle = 'rgba(70,60,50,.45)'; for (let k = 0; k < w; k += 64) { g.fillRect(k, 0, 2, h); g.fillRect(0, k, w, 2); }
  }); }
  function stripeTex(c1, c2) { return ctex('stripe' + c1 + c2, 128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(i * 16, 0, 16, h); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 6, w, 6); }); }
  function textTex(text, { w = 512, h = 128, bg = '#1E3A2A', fg = '#F2D27A', font = 'bold 72px Georgia, serif', border = '#F2D27A' } = {}) {
    return ctex(['txt', text, w, h, bg, fg, font, border].join('|'), w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); }
      g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4, w - 40);
    });
  }
  function shopTex({ kind = 'cafe', color = '#7A2A2A' }) {
    return ctex('shop' + kind + color, 512, 256, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h);
      const gl = g.createLinearGradient(0, 40, 0, h); gl.addColorStop(0, '#F6D79A'); gl.addColorStop(1, '#C88A4A');
      g.fillStyle = gl; g.fillRect(24, 40, 300, 196); g.fillRect(360, 60, 124, 196);       // lit window + door
      const r = rng(kind.length * 31);
      if (kind === 'bakery') for (let i = 0; i < 9; i++) { g.fillStyle = '#B86A2A'; g.beginPath(); g.ellipse(50 + i * 30, 200, 13, 7, -.3, 0, TAU); g.fill(); g.fillStyle = '#E8B060'; g.beginPath(); g.ellipse(60 + (i % 4) * 60, 150, 26, 9, 0, 0, TAU); g.fill(); }
      else if (kind === 'flowers') for (let i = 0; i < 40; i++) { g.fillStyle = ['#E2465A', '#F2C230', '#FFFFFF', '#B04AD0'][i % 4]; g.beginPath(); g.arc(40 + r() * 270, 150 + r() * 80, 7, 0, TAU); g.fill(); }
      else if (kind === 'books') for (let i = 0; i < 26; i++) { g.fillStyle = ['#7A2A2A', '#2A4A7A', '#3A6A3A', '#C9A04A'][i % 4]; g.fillRect(36 + i * 11, 120 + (i % 3) * 6, 9, 60); g.fillRect(36 + i * 11, 190, 9, 40); }
      else for (let i = 0; i < 4; i++) { g.fillStyle = '#3A2A20'; g.beginPath(); g.arc(70 + i * 70, 200, 20, 0, TAU); g.fill(); g.fillStyle = '#5A3A2A'; g.fillRect(64 + i * 70, 150, 12, 36); }
      g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(24, 40, 300, 196); g.strokeRect(360, 60, 124, 196);
      g.strokeStyle = shade(color, 1.4); g.lineWidth = 4; for (const x of [124, 224]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 236); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(40, 220); g.lineTo(90, 50); g.lineTo(110, 50); g.lineTo(60, 220); g.fill();
      g.fillStyle = '#C9A04A'; g.beginPath(); g.arc(470, 160, 6, 0, TAU); g.fill();
    });
  }
  function latticeTex(col = '#8A6244') { return ctex('lat' + col, 128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = col; g.lineCap = 'square';
    g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
    g.lineWidth = 9; g.beginPath(); g.moveTo(10, 10); g.lineTo(w - 10, h - 10); g.moveTo(w - 10, 10); g.lineTo(10, h - 10); g.stroke();
    g.strokeStyle = shade(col, .55); g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3); g.strokeRect(16, 16, w - 32, h - 32);
  }); }

  // ---------------------------------------------------------------- building
  const WALLS = { haussmann: ['#EADCC0', '#E4D2AE', '#F0E4CC', '#DCCBA8'], brick: ['#A85A42', '#B8704E', '#8E4A38'], plaster: ['#E8C8A0', '#D8B8C8', '#C8D8C0', '#F2D8A8', '#B8CCE0'] };
  const SHUTTERS = [null, '#3A6A5A', '#5A7A9A', '#7A4A3A', null];
  const AWN = [['#B8352E', '#F2ECDC'], ['#2E5A8A', '#F2ECDC'], ['#2E7A4A', '#F2ECDC'], ['#C98A2A', '#5A2A1A']];
  function building(parent, o = {}) {
    const { x = 0, z = 0, ry = 0, w = 10, d = 12, floors = 5, floorH = 3.1, groundH = 4.2, style = 'haussmann', roof = 'mansard', balcony = true, sd = Math.floor(R() * 1000) } = o;
    const r = rng(sd + 1);
    const wall = o.wall || WALLS[style][Math.floor(r() * WALLS[style].length)];
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const bays = Math.max(2, Math.round(w / 3.1)), up = floors * floorH, Ht = groundH + up;
    const fac = MS('#ffffff', { map: facadeTex({ style, floors, bays, wall, shutter: o.shutter !== undefined ? o.shutter : (style === 'haussmann' ? null : SHUTTERS[Math.floor(r() * SHUTTERS.length)]), sd: sd % 7 }) });
    const side = MS(shade(wall, .88));
    // upper body (front face textured) + ground floor block
    const ub = mesh(g, new THREE.BoxGeometry(w, up, d), [side, side, side, side, fac, side], 0, groundH + up / 2, -d / 2);
    const stone = PM && PM.stone ? PM.stone(shade(wall, style === 'brick' ? .75 : .92)) : MS(shade(wall, style === 'brick' ? .6 : .82));
    Bx(g, w, groundH, d, stone, 0, groundH / 2, -d / 2 - .02);
    // cornices: over the ground floor, over floor 1 (big balcony line), at the top
    const corn = MS(shade(wall, 1.06));
    Bx(g, w + .3, .32, .55, corn, 0, groundH + .05, .18);
    Bx(g, w + .5, .45, .75, corn, 0, Ht + .2, .25);
    if (style === 'haussmann' && balcony) for (const f of [1, floors - 1]) {   // continuous iron balconies on the 2nd and top floor
      const yb = groundH + f * floorH + .05; Bx(g, w - .2, .14, .7, corn, 0, yb, .3);
      const rail = noInk(new THREE.Mesh(new THREE.PlaneGeometry(w - .2, .85), new THREE.MeshStandardMaterial({ map: railTex(), transparent: true, alphaTest: .4, side: THREE.DoubleSide, color: '#ffffff' })));
      rail.position.set(0, yb + .5, .64); rail.userData.noOutline = false; g.add(rail);
    }
    // shopfront: lit window texture, sign board, striped awning (3D slope + valance)
    if (o.shop !== false) {
      const sh = o.shop || {}; const kind = sh.kind || ['cafe', 'bakery', 'flowers', 'books'][Math.floor(r() * 4)];
      const col = sh.color || ['#7A2A2A', '#2A4A6A', '#2E5A3A', '#4A2A5A', '#1E1E26'][Math.floor(r() * 5)];
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w - .6, groundH - .9), MS('#ffffff', { map: shopTex({ kind, color: col }), emissive: '#3A2410', emissiveIntensity: .35 }));
      front.position.set(0, (groundH - .9) / 2 + .05, .03); g.add(front);
      const signTxt = sh.sign || { cafe: 'CAFÉ', bakery: 'BOULANGERIE', flowers: 'FLEURS', books: 'LIBRAIRIE' }[kind];
      const sg = mesh(g, new THREE.BoxGeometry(w - .8, .7, .12), [stone, stone, stone, stone, MS('#ffffff', { map: textTex(signTxt, { bg: col, fg: '#F2D27A' }) }), stone], 0, groundH - .45, .1);
      if (sh.awning !== false) {
        const [a1, a2] = sh.awn || AWN[Math.floor(r() * AWN.length)];
        const aw = new THREE.Mesh(new THREE.PlaneGeometry(w - 1, 1.7), MS('#ffffff', { map: stripeTex(a1, a2), side: THREE.DoubleSide }));
        aw.map = aw.material.map; aw.material.map.repeat.set(Math.round(w / 1.6), 1);
        aw.position.set(0, groundH - 1.35, .75); aw.rotation.x = -1.05; aw.castShadow = true; g.add(aw);
        const val = Bx(g, w - 1, .3, .04, MS('#ffffff', { map: stripeTex(a1, a2) }), 0, groundH - 1.95, 1.48); val.material.map.repeat.set(Math.round(w / 1.6), 1);
      }
    }
    // roof
    if (roof === 'mansard') {
      const sl = MS('#ffffff', { map: slateTex(), flatShading: true }); sl.map.repeat.set(w / 3, 1.2);
      const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(d / 2 - 1.3, 3.2); sh.lineTo(-d / 2 + 1.3, 3.2); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); geo.translate(0, 0, -w / 2); geo.rotateY(PI / 2);
      const rf = mesh(g, geo, sl, 0, Ht + .4, -d / 2);
      // dormers on the front slope
      const dm = MS(shade(wall, 1.04));
      for (let i = 0; i < bays; i++) { const dx = -w / 2 + (i + .5) * w / bays, dg = new THREE.Group(); dg.position.set(dx, Ht + 1.6, -.45); dg.rotation.x = -.0; g.add(dg);
        Bx(dg, .95, 1.3, 1.1, dm, 0, 0, 0); const win = Bx(dg, .55, .75, .06, MS('#2B3B58', { emissive: r() < .3 ? '#F2C46A' : '#000000', emissiveIntensity: .6 }), 0, -.05, .56, false);
        const cap = mesh(dg, new THREE.ConeGeometry(.8, .6, 4), sl, 0, .95, 0); cap.rotation.y = PI / 4; cap.scale.set(1, 1, .9); }
      for (let i = 0; i < 2 + Math.floor(r() * 2); i++) { const cx = -w / 2 + .8 + r() * (w - 1.6); Bx(g, .7, 2.2, .9, MS('#B86A4A'), cx, Ht + 3.6, -d / 2 + r() * 2 - 1); for (let k = 0; k < 3; k++) Cy(g, .09, .11, .45, MS('#C87A4A'), cx - .2 + k * .2, Ht + 4.9, -d / 2 + .2); }
    } else {
      Bx(g, w + .2, .5, d + .2, PM && PM.roof ? PM.roof : MS('#6A5A5A'), 0, Ht + .35, -d / 2);
      for (let i = 0; i < 2; i++) Bx(g, .6, 1.4, .6, MS('#8A5A4A'), -w / 3 + i * w / 1.6, Ht + 1.1, -d / 2);
    }
    g.userData.height = Ht; g.userData.w = w;
    return g;
  }
  function railTex() { return ctex('rail', 256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#18181E'; g.lineWidth = 5; g.strokeRect(2, 4, w - 4, h - 8); g.lineWidth = 3;
    for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, 4); g.lineTo(x, h - 4); g.stroke(); }
    g.beginPath(); for (let x = 0; x < w; x += 24) { g.moveTo(x + 18, h / 2); g.arc(x + 12, h / 2, 6, 0, TAU); } g.stroke();
  }); }

  // a whole street side of joined buildings between x0..x1 (local frame of `parent`), facades toward +z (side 1) or -z
  function row(parent, { x0 = -40, x1 = 40, z = 0, side = 1, floors = [5, 6], styles = ['haussmann'], d = 12, gaps = [], shops = [], sd = 1, minW = 8, maxW = 13, skip = null, roof = 'mansard' } = {}) {
    const r = rng(sd * 13 + 5), out = []; let x = x0, i = 0;
    while (x < x1 - 4) {
      const w = Math.min(x1 - x, minW + r() * (maxW - minW)), cx = x + w / 2;
      if (!(skip && skip(cx, w)) && !gaps.some(([a, b]) => cx > a && cx < b)) {
        const st = styles[Math.floor(r() * styles.length)], fl = floors[0] + Math.floor(r() * (floors[1] - floors[0] + 1));
        out.push(building(parent, { x: cx, z, ry: side > 0 ? 0 : PI, w: w - .05, d, floors: fl, style: st, shop: shops[i] ?? undefined, sd: sd * 100 + i, roof: typeof roof === 'function' ? roof(r) : roof }));
      }
      x += w; i++;
    }
    return out;
  }

  // ---------------------------------------------------------------- ground
  function street(parent, { x0 = -50, x1 = 50, z0 = -6, z1 = 6, walk = 4.5, y = 0 } = {}) {
    const L = x1 - x0, W = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const cb = MS('#ffffff', { map: cobbleTex() }); cb.map.repeat.set(L / 4, W / 4);
    const road = mesh(parent, new THREE.PlaneGeometry(L, W), cb, cx, y + .01, cz); road.rotation.x = -PI / 2; road.castShadow = false;
    const pv = MS('#ffffff', { map: pavingTex() });
    for (const s of [-1, 1]) {
      const zz = s < 0 ? z0 - walk / 2 : z1 + walk / 2; const m = pv.clone(); m.map = pv.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(L / 2, walk / 2);
      const p = mesh(parent, new THREE.BoxGeometry(L, .16, walk), [m, m, m, m, m, m], cx, y + .08, zz);
      Bx(parent, L, .2, .25, MS('#A89C8A'), cx, y + .1, s < 0 ? z0 - .12 : z1 + .12);
    }
    return road;
  }
  // ---------------------------------------------------------------- street furniture
  const iron = MS('#1F2A26', { metalness: .4, roughness: .5 }), gold = MS('#C9A24A', { metalness: .7, roughness: .35 });
  const glowM = () => new THREE.MeshStandardMaterial({ color: '#FFF2C8', emissive: '#FFD07A', emissiveIntensity: 1.6 });
  function lamp(parent, x, z, { h = 4.6, double = false } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    Cy(g, .22, .3, .5, iron, 0, .25, 0, 8); Cy(g, .07, .11, h - .4, iron, 0, h / 2, 0, 8); Cy(g, .14, .1, .25, iron, 0, .9, 0, 8);
    const heads = double ? [-.55, .55] : [0];
    if (double) Bx(g, 1.3, .07, .07, iron, 0, h - .1, 0);
    for (const hx of heads) { Cy(g, .26, .14, .5, glowM(), hx, h + .25, 0, 6); mesh(g, new THREE.ConeGeometry(.33, .3, 6), iron, hx, h + .65, 0); Cy(g, .03, .03, .2, iron, hx, h + .85, 0, 6); }
    return g;
  }
  function tree(parent, x, z, { h = 6, r = 2.2, col = '#4E8A3A', sd = 1 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const rr = rng(sd);
    Cy(g, .18, .26, h * .6, MF('#6A5040'), 0, h * .3, 0, 7);
    const leaf = MF(col);
    for (let i = 0; i < 5; i++) { const b = mesh(g, new THREE.IcosahedronGeometry(r * (.6 + rr() * .4), 0), MF(shade(col, .85 + rr() * .3)), (rr() - .5) * r, h * .65 + rr() * r * .8, (rr() - .5) * r); b.rotation.set(rr() * 3, rr() * 3, 0); }
    Cy(g, .9, .9, .06, iron, 0, .03, 0, 12); // grille
    items.push({ obj: g, fn: t => { g.rotation.z = .012 * Math.sin(t * 1.3 + x * .3); } });
    return g;
  }
  function posterTex() { return ctex('posters', 512, 256, (g, w, h) => {
    g.fillStyle = '#2E5A3A'; g.fillRect(0, 0, w, h); const r = rng(77);
    const cols = ['#F2C230', '#E2465A', '#F2ECDC', '#3FA9F5', '#F28C1E'];
    for (let i = 0; i < 7; i++) { const x = i * 72 + 4; g.fillStyle = cols[i % 5]; g.fillRect(x, 20 + r() * 20, 66, 200); g.fillStyle = 'rgba(0,0,0,.65)'; g.font = 'bold 22px Georgia'; g.fillText(['THÉÂTRE', 'CIRQUE', 'BAL', 'OPÉRA', 'CINÉMA', 'JAZZ', 'EXPO'][i], x + 4, 70); g.fillRect(x + 8, 100, 50, 60); g.fillRect(x + 8, 170, 40, 6); g.fillRect(x + 8, 182, 30, 6); }
  }); }
  function morris(parent, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    Cy(g, .75, .8, .4, iron, 0, .2, 0, 14); const pm = MS('#ffffff', { map: posterTex() });
    Cy(g, .68, .68, 2.6, pm, 0, 1.7, 0, 18); Cy(g, .8, .74, .25, iron, 0, 3.1, 0, 14);
    const dome = mesh(g, new THREE.SphereGeometry(.72, 14, 6, 0, TAU, 0, PI / 2), iron, 0, 3.2, 0); Cy(g, .05, .1, .4, gold, 0, 4.0, 0, 6);
    return g;
  }
  function kiosk(parent, x, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    Cy(g, 1.2, 1.2, 2.3, MS('#2E5A3A'), 0, 1.15, 0, 8); const pm = MS('#ffffff', { map: posterTex() }); Cy(g, 1.22, 1.22, .9, pm, 0, 1.6, 0, 8);
    mesh(g, new THREE.ConeGeometry(1.6, 1.2, 8), iron, 0, 2.9, 0); Cy(g, .05, .05, .5, gold, 0, 3.6, 0, 6);
    const np = MS('#ffffff', { map: textTex('JOURNAUX', { w: 512, h: 96, bg: '#F2ECDC', fg: '#1E1E26', border: '#B8352E', font: 'bold 60px Georgia' }) });
    const s = mesh(g, new THREE.BoxGeometry(2.2, .4, .05), np, 0, 2.45, 1.2);
    for (let i = 0; i < 6; i++) Bx(g, .32, .44, .03, MS(['#F2ECDC', '#E8DCC0'][i % 2]), -.85 + i * .34, 1.2, 1.22, false);
    return g;
  }
  function cafe(parent, x, z, { n = 3, cols = 2, sp = 1.7 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const out = [];
    const top = MS('#E8E4DA', { roughness: .4 }), wick = MF('#B8864A'), seat = MF('#7A2A2A');
    for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) {
      const tx = (i - (n - 1) / 2) * sp * 1.4, tz = j * sp; Cy(g, .38, .38, .05, top, tx, .74, tz, 14); Cy(g, .04, .05, .72, iron, tx, .37, tz, 6); Cy(g, .22, .22, .03, iron, tx, .02, tz, 10);
      Cy(g, .07, .05, .14, MS('#F2ECDC'), tx + .1, .84, tz, 8); Cy(g, .05, .04, .12, MS('#F2ECDC'), tx - .12, .83, tz + .08, 8);
      for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(tx + s * .62, 0, tz); c.rotation.y = s * PI / 2; g.add(c); Bx(c, .42, .06, .42, seat, 0, .46, 0); Bx(c, .42, .5, .06, wick, 0, .74, -.2); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) Cy(c, .02, .02, .46, iron, a, .23, b, 4); out.push(c); }
    }
    g.userData.chairs = out; return g;
  }
  function bench(parent, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const w = MF('#3A6A4A'); for (let i = 0; i < 3; i++) Bx(g, 2, .06, .14, w, 0, .48, -.2 + i * .17); for (let i = 0; i < 2; i++) Bx(g, 2, .14, .05, w, 0, .72 + i * .2, -.3); for (const s of [-.85, .85]) Bx(g, .08, .5, .5, iron, s, .25, -.05); return g; }
  function flowerBox(parent, x, y, z, w = 1.2) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); Bx(g, w, .25, .3, MF('#8A4A2A'), 0, 0, 0); const r = rng(Math.round(x * 7 + y)); for (let i = 0; i < 6; i++) mesh(g, new THREE.IcosahedronGeometry(.11, 0), MF(['#E2465A', '#F2C230', '#FFFFFF', '#3A8A3A'][i % 4]), -w / 2 + .1 + i * (w - .2) / 5, .18, (r() - .5) * .1); return g; }
  function sign(text, o = {}) { const w = o.w || 3, h = o.h || .8; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), [MS('#3A2A20'), MS('#3A2A20'), MS('#3A2A20'), MS('#3A2A20'), MS('#ffffff', { map: textTex(text, { w: Math.round(512 * Math.max(1, w / h / 4)), h: 128, ...o }), emissive: o.glow ? '#FFFFFF' : '#000000', emissiveIntensity: o.glow ? .25 : 0, emissiveMap: o.glow ? textTex(text, { w: Math.round(512 * Math.max(1, w / h / 4)), h: 128, ...o }) : null }), MS('#3A2A20')]); m.castShadow = true; return m; }

  // ---------------------------------------------------------------- 1920s car (closed body), drives toward +x
  function car(color = '#1E2A4A') {
    const g = new THREE.Group(); const body = MF(color, { roughness: .45 }), black = MF('#16161A'), chrome = MS('#D8D8D8', { metalness: .8, roughness: .25 });
    Bx(g, 3.4, .14, 1.4, black, 0, .5, 0);
    Bx(g, 1.2, .62, 1.1, body, 1.05, .9, 0); Bx(g, .12, .66, 1.0, chrome, 1.68, .92, 0);      // bonnet + radiator
    Bx(g, 2.0, .7, 1.45, body, -.55, .95, 0); Bx(g, 1.8, .72, 1.4, black, -.65, 1.66, 0);     // tub + roof/cabin
    const glass = MS('#8AB4D8', { roughness: .1, metalness: .3, emissive: '#2A4A6A', emissiveIntensity: .25 });
    for (const s of [-1, 1]) { Bx(g, .7, .5, .04, glass, -.25, 1.62, s * .71, false); Bx(g, .7, .5, .04, glass, -1.05, 1.62, s * .71, false); }
    Bx(g, .04, .5, 1.2, glass, .26, 1.62, 0, false);
    for (const s of [-1, 1]) { const f = Bx(g, 1.0, .08, .32, black, .9, .62, s * .78); f.rotation.z = -.15; Bx(g, 1.2, .06, .3, black, -.9, .58, s * .78); }   // mudguards
    for (const s of [-1, 1]) Cy(g, .14, .12, .16, chrome, 1.62, 1.08, s * .45, 10).rotation.z = PI / 2;   // headlamps
    g.userData.wheels = [];
    for (const [wx, r] of [[1.05, .42], [-1.15, .42]]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(wx, r, s * .74); g.add(w);
      mesh(w, new THREE.CylinderGeometry(r, r, .2, 14), black).rotation.x = PI / 2; mesh(w, new THREE.CylinderGeometry(r * .55, r * .55, .22, 10), MS('#C8B890')).rotation.x = PI / 2;
      for (let i = 0; i < 3; i++) { const sp = Bx(w, r * 1.05, .05, .24, black, 0, 0, 0); sp.rotation.z = i / 3 * PI; }
      g.userData.wheels.push(w); w.userData.r = r; }
    return g;
  }
  // ---------------------------------------------------------------- pigeons (instanced feel, deterministic pecking)
  function pigeons(parent, { area = [-5, -5, 5, 5], n = 10, y = 0, sd = 3 } = {}) {
    const r = rng(sd), out = [];
    const body = MF('#8A8E9A'), head = MF('#5A6A7A'), beak = MF('#E8A23A');
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(); g.position.set(area[0] + r() * (area[2] - area[0]), y, area[1] + r() * (area[3] - area[1])); g.rotation.y = r() * TAU; parent.add(g);
      const b = mesh(g, new THREE.IcosahedronGeometry(.13, 0), body, 0, .16, 0); b.scale.set(1.4, .9, .9);
      const hd = new THREE.Group(); hd.position.set(.15, .26, 0); g.add(hd); mesh(hd, new THREE.IcosahedronGeometry(.07, 0), head, 0, 0, 0); mesh(hd, new THREE.ConeGeometry(.025, .07, 4), beak, .08, -.01, 0).rotation.z = -PI / 2;
      const tail = Bx(g, .16, .03, .1, head, -.2, .17, 0); tail.rotation.z = .3;
      const ph = r() * 10, spd = .6 + r() * .6, x0 = g.position.x, z0 = g.position.z, a0 = g.rotation.y;
      items.push({ obj: g, fn: t => { const k = (t * spd + ph) % 3; const peck = k < .5 ? Math.sin(k / .5 * PI) : 0; hd.rotation.z = -peck * .9; hd.position.y = .26 - peck * .1;
        const step = Math.floor((t * spd + ph) / 3); g.position.x = x0 + .25 * Math.sin(step * 1.7); g.position.z = z0 + .25 * Math.cos(step * 2.3); g.rotation.y = a0 + step * 1.1; } });
      out.push(g);
    }
    return out;
  }

  // ---------------------------------------------------------------- the Eiffel Tower (lattice legs, arches, platforms)
  function eiffel(parent, { H = 120, color = '#8A6244', rust = 0 } = {}) {
    const g = new THREE.Group(); parent.add(g); const s = H / 300;
    const lat = latticeTex(color);
    const latM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: lat, transparent: false, alphaTest: .5, side: THREE.DoubleSide, roughness: .7 });
    const solid = MF(color), dark = MF(shade(color, .7));
    const cell = 7.5 * s;
    const cOf = u => (2 + 60 * Math.exp(-3.0 * u)) * s, wOf = u => (26 * Math.exp(-2.6 * u) + 2.2) * s;
    // legs: segments following the curve, lattice box with UVs scaled to the cell size
    const N = 26, uTop = .9;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < N; i++) {
      const u0 = i / N * uTop, u1 = (i + 1) / N * uTop, um = (u0 + u1) / 2;
      const p0 = new THREE.Vector3(sx * cOf(u0), u0 * 300 * s, sz * cOf(u0)), p1 = new THREE.Vector3(sx * cOf(u1), u1 * 300 * s, sz * cOf(u1));
      const len = p0.distanceTo(p1), w = wOf(um);
      const geo = new THREE.BoxGeometry(w, len * 1.02, w); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / cell, uv.getY(k) * len / cell);
      const m = new THREE.Mesh(geo, latM); m.position.copy(p0).lerp(p1, .5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); m.castShadow = true; g.add(m);
    }
    // corner piers (stone) at the feet
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) Bx(g, wOf(0) * 1.1, 3 * s, wOf(0) * 1.1, MF('#B8A88E'), sx * cOf(0), 1.5 * s, sz * cOf(0));
    // the big decorative arches between the legs under the 1st platform
    const u1 = .19, y1 = u1 * 300 * s;
    for (let k = 0; k < 4; k++) {
      const span = cOf(0) * 2 - wOf(0), rad = span * .62, ang = Math.asin(Math.min(1, span / 2 / rad));
      const arc = new THREE.Mesh(new THREE.TorusGeometry(rad, 1.1 * s, 5, 28, ang * 2), solid); arc.rotation.z = PI / 2 - ang;
      const yc = y1 * .72 - rad; arc.position.set(0, yc, 0);
      const hold = new THREE.Group(); hold.rotation.y = k * PI / 2; g.add(hold); const off = new THREE.Group(); off.position.z = cOf(.12); hold.add(off); off.add(arc); arc.castShadow = true;
    }
    // platforms with galleries
    const plat = (u, half, th) => { const y = u * 300 * s; Bx(g, half * 2, th, half * 2, solid, 0, y, 0); const gal = Bx(g, half * 2 + 1.2 * s, th * .55, half * 2 + 1.2 * s, dark, 0, y + th * .7, 0);
      const rl = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 1.2 * s, th * 1.2, half * 2 + 1.2 * s), latM); rl.position.set(0, y + th * 1.5, 0); g.add(rl); };
    plat(.19, cOf(.19) + wOf(.19) * .55, 5 * s); plat(.386, cOf(.386) + wOf(.386) * .5, 4 * s);
    // top: cabin, lantern, antenna
    const yT = uTop * 300 * s; Bx(g, 9 * s, 7 * s, 9 * s, solid, 0, yT + 2 * s, 0); Bx(g, 11 * s, 1.5 * s, 11 * s, dark, 0, yT + 6 * s, 0);
    Cy(g, 2.5 * s, 3.5 * s, 8 * s, solid, 0, yT + 10 * s, 0, 8); Cy(g, .6 * s, 1.2 * s, 22 * s, dark, 0, yT + 24 * s, 0, 6);
    const beacon = mesh(g, new THREE.SphereGeometry(1.6 * s, 8, 6), new THREE.MeshStandardMaterial({ color: '#FFF2C8', emissive: '#FFD07A', emissiveIntensity: 2 }), 0, yT + 15 * s, 0);
    g.userData.beacon = beacon; g.userData.H = H; g.userData.lattice = latM;
    return g;
  }

  function update(t) { for (const it of items) { let o = it.obj, vis = true; while (o) { if (!o.visible) { vis = false; break; } o = o.parent; } if (vis) it.fn(t); } }
  const add = (obj, fn) => items.push({ obj, fn });
  return { building, row, street, lamp, tree, morris, kiosk, cafe, bench, flowerBox, sign, car, pigeons, eiffel, facadeTex, textTex, update, add };
}
