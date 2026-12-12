// ===== sets.js — extra locations for S01 "The Glass Drop That Survives a Hammer" =====
// Built from the world-building analysis of the reference shorts (one continuous world, signature props,
// 3-layer depth, extras, vistas through windows, exterior establishing shot).
//
// API:  import { buildSets } from './sets.js';
//       const SETS = buildSets({ THREE, scene, core, P, hall });   // core = `import * as core from core.js`, P = props.js
//   SETS.crowd            hall courtier crowd (24 cards), child of `hall` (hall coords).  crowd.setMode('idle'|'laugh'|'shocked'|null)
//                         crowd.userData.schedule = [[t0,'idle'],[8.6,'laugh'],[11,'idle']]  (absolute timeline t; setMode overrides)
//                         crowd.face(cam.position)  optional: billboard all crowd cards after the camera is set
//   SETS.vistas           painted London skyline in the 10 hall windows (child of hall)
//   SETS.lab              Royal Society workshop,  origin LAB  = (40, 0, 0)
//   SETS.glass            glasshouse (English glass cone) with furnace + glassblowers, origin GLASS = (-40, 0, 0)
//   SETS.ext              Thames + Whitehall exterior at golden hour, origin EXT = (0, 0, 200)
//   SETS.use(name)        'hall' | 'lab' | 'glass' | 'ext' | 'void' : shows the set, hides the others, re-aims the world's
//                         shadow sun at the set and sets fog/background. Call SETS.use('hall') in world.js reset() and
//                         SETS.use('<set>') in the shot fn of every shot in another set (after reset()).
//   SETS.update(t)        flicker / bob / water etc. for the 3 new sets (crowd+vistas are updated by P.updateProps(hall,t)).
//   SETS.CAMS             suggested camera keyframes {pos,look,fov} in WORLD coordinates for each set.
//   SETS.anchors          world-space anchor points (bench top, trough water, furnace mouth, barge, ...).
// All character cards use cast.js roles via core.card(); keys land in core.missingCards, so world.neededCards()
// picks them up automatically as long as SETS.update(t)/updateProps ran once during the dry pass.

export const LAB = [40, 0, 0], GLASS = [-40, 0, 0], EXT = [0, 0, 200];

export function buildSets({ THREE, scene, core, P, hall = null }) {
  const { canvasTex, card, cam } = core;
  const TAU = Math.PI * 2, PI = Math.PI;
  const R = P.rng(77);
  const mat = P.mat;
  // ---------- small helpers ----------
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 16, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const Sp = (g, r, m, x, y, z, sh = true) => mesh(g, new THREE.SphereGeometry(r, 20, 14), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const prism = (w, h, d) => { // gable roof: ridge along x, width w (x), base depth d (z), height h
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(PI / 2); return g;
  };
  const glassM = (c = '#DDF2FF', o = .45) => new THREE.MeshStandardMaterial({ color: c, roughness: .05, metalness: .1, transparent: true, opacity: o, envMapIntensity: 2.5, depthWrite: false });
  const brass = mat(P.PAL.brass, { metalness: .8, roughness: .3 });
  const iron = mat(P.PAL.iron, { metalness: .7, roughness: .45 });
  const T = (w, h, draw, rep = [1, 1]) => canvasTex(w, h, draw, rep);
  const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

  // ---------- cast cards ----------
  const cardsAll = [];
  function person(parent, role, x, z, { h = 1.7, mirror = false, ry = null, looks = null, y = 0 } = {}) {
    const m = card(h); parent.add(m); m.position.set(x, y, z);
    m.rotation.y = ry ?? (-Math.sign(x) * .28);
    if (mirror) m.scale.x = -1;
    m.userData.base = new THREE.Vector3(x, y, z); m.userData.role = role; m.userData.ph = R() * TAU;
    m.userData.looks = looks || { idle: [role, 'neutral', 'idle'] };
    m.userData.key = (mode) => (m.userData.looks[mode] || m.userData.looks.idle).join('|');
    m.setLook(m.userData.key('idle')); cardsAll.push(m); return m;
  }
  function animCards(list, t, mode) {
    for (const m of list) {
      m.setLook(m.userData.key(mode));
      const b = m.userData.base, ph = m.userData.ph;
      if (mode === 'laugh') { m.position.y = b.y + Math.abs(Math.sin(t * 9 + ph)) * .05; m.rotation.z = Math.sin(t * 4.5 + ph) * .04; }
      else if (mode === 'shocked') { m.position.y = b.y + (Math.sin(t * 40 + ph) * .006); m.rotation.z = 0; }
      else { m.position.y = b.y; m.rotation.z = Math.sin(t * .9 + ph) * .012; }
    }
  }
  const faceCards = (list, p) => list.forEach(m => { const w = m.getWorldPosition(new THREE.Vector3()); m.rotation.y = Math.atan2(p.x - w.x, p.z - w.z) - (m.parent ? new THREE.Euler().setFromQuaternion(m.parent.getWorldQuaternion(new THREE.Quaternion())).y : 0); });

  // =====================================================================================
  // painted backdrops (vistas)
  // =====================================================================================
  function paintLondon(g, w, h, { mode = 'golden', river = true, sunX = .72 } = {}) {
    const rr = P.rng(mode === 'golden' ? 5 : 9);
    const sky = g.createLinearGradient(0, 0, 0, h * .78);
    if (mode === 'golden') { sky.addColorStop(0, '#5B7FC4'); sky.addColorStop(.45, '#E9A6A0'); sky.addColorStop(.8, '#FFC774'); sky.addColorStop(1, '#FFE3A0'); }
    else { sky.addColorStop(0, '#1B2A5E'); sky.addColorStop(.6, '#3B4F8E'); sky.addColorStop(1, '#C77A6A'); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // sun
    const sx = w * sunX, sy = h * .6;
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, w * .35); sg.addColorStop(0, mode === 'golden' ? 'rgba(255,250,215,1)' : 'rgba(255,190,150,.5)'); sg.addColorStop(.12, mode === 'golden' ? 'rgba(255,230,150,.9)' : 'rgba(255,160,120,.25)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    if (mode !== 'golden') for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${rr() * .8})`; g.fillRect(rr() * w, rr() * h * .45, 2, 2); }
    // clouds
    for (let i = 0; i < 9; i++) {
      const cx = rr() * w, cy = h * (.08 + rr() * .4), s = w * (.06 + rr() * .1);
      g.fillStyle = mode === 'golden' ? `rgba(255,${200 + rr() * 40},${170 + rr() * 50},.55)` : 'rgba(120,130,190,.35)';
      for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(cx + (k - 3) * s * .45, cy + Math.sin(k * 2) * s * .12, s * .5, s * .2, 0, 0, TAU); g.fill(); }
    }
    // far city layer (haze)
    const base = h * (river ? .74 : .86);
    const layer = (y0, col, hmin, hmax, step, spires) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += step) { const hh = hmin + rr() * (hmax - hmin); g.lineTo(x, y0 - hh); g.lineTo(x + step * .5, y0 - hh - step * .35); g.lineTo(x + step, y0 - hh); }
      g.lineTo(w, h); g.fill();
      for (let i = 0; i < spires; i++) { const x = rr() * w, sh = h * (.06 + rr() * .1), bw = w * .012; g.fillRect(x - bw, y0 - sh * .7, bw * 2, sh * .7); g.beginPath(); g.moveTo(x - bw * 1.2, y0 - sh * .7); g.lineTo(x, y0 - sh * 1.4); g.lineTo(x + bw * 1.2, y0 - sh * .7); g.fill(); }
    };
    layer(base - h * .02, mode === 'golden' ? '#D8A38C' : '#47507E', h * .02, h * .05, w * .03, 6);
    // old St Paul's (long nave + square tower) silhouette
    g.fillStyle = mode === 'golden' ? '#C48F7E' : '#3C4470'; g.fillRect(w * .18, base - h * .1, w * .2, h * .1); g.fillRect(w * .25, base - h * .19, w * .05, h * .19);
    layer(base, mode === 'golden' ? '#9E6B5E' : '#2C3358', h * .005, h * .03, w * .045, 4);
    // warm windows
    for (let i = 0; i < 70; i++) { g.fillStyle = mode === 'golden' ? 'rgba(255,220,140,.7)' : 'rgba(255,200,110,.95)'; g.fillRect(rr() * w, base - rr() * h * .03, 2.5, 3); }
    if (river) {
      const rv = g.createLinearGradient(0, base, 0, h); rv.addColorStop(0, mode === 'golden' ? '#E7A77A' : '#3A4A80'); rv.addColorStop(1, mode === 'golden' ? '#6E7FB0' : '#1A2248');
      g.fillStyle = rv; g.fillRect(0, base, w, h - base);
      for (let i = 0; i < 90; i++) { const y = base + rr() * (h - base); g.fillStyle = `rgba(255,${210 + rr() * 40},150,${.25 + rr() * .5})`; g.fillRect(sx - w * .12 * rr() * (y - base) / (h - base) * 2 - 10 + rr() * 20, y, 8 + rr() * 30, 2); }
      // sails
      for (let i = 0; i < 4; i++) { const x = rr() * w, y = base + h * .05 + rr() * h * .1; g.fillStyle = '#5A3A22'; g.fillRect(x - 10, y, 22, 4); g.fillStyle = mode === 'golden' ? '#FBE3B8' : '#9AA3C8'; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x, y - 26); g.lineTo(x + 14, y - 4); g.fill(); }
    }
  }
  const goldenVista = T(1024, 768, (g, w, h) => paintLondon(g, w, h, { mode: 'golden' }));
  const duskVista = T(512, 768, (g, w, h) => paintLondon(g, w, h, { mode: 'dusk', river: false, sunX: .3 }));

  function archShape(w, h) { // rectangle + semicircle top, bottom at y=0
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s;
  }
  function uvFit(geo, w, h, u0 = 0, u1 = 1, v0 = 0, v1 = 1) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, u0 + (p.getX(i) / w + .5) * (u1 - u0), v0 + p.getY(i) / h * (v1 - v0)); return geo; }

  // =====================================================================================
  // 1) HALL: window vistas + courtier crowd (hall coordinates)
  // =====================================================================================
  const hallRoot = hall || scene;
  const vistas = new THREE.Group(); vistas.name = 'hallVistas'; hallRoot.add(vistas);
  {
    const vm = new THREE.MeshBasicMaterial({ map: goldenVista, color: new THREE.Color(1.35, 1.25, 1.15), toneMapped: false });
    const leadT = T(128, 256, (g, w, h) => { g.strokeStyle = 'rgba(40,30,25,.85)'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 + h * .5, h); g.stroke(); g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 - h * .5, h); g.stroke(); } });
    const lm = new THREE.MeshBasicMaterial({ map: leadT, transparent: true, depthWrite: false });
    let i = 0;
    for (const sd of [-1, 1]) for (let z = -10; z <= 10; z += 5) {
      const u = (i++ % 5) / 5;
      const geo = uvFit(new THREE.ShapeGeometry(archShape(1.8, 5.9), 12), 1.8, 5.9, u, u + .32, 0.02, 1);
      const pl = mesh(vistas, geo, vm, sd * 9.93, 2.7, z + 2.5, false); pl.rotation.y = -sd * PI / 2;
      const ld = mesh(vistas, uvFit(new THREE.ShapeGeometry(archShape(1.8, 5.9), 12), 1.8, 5.9), lm, sd * 9.91, 2.7, z + 2.5, false); ld.rotation.y = -sd * PI / 2;
      Bx(vistas, .06, .08, 1.8, iron, sd * 9.9, 4.6, z + 2.5, false); Bx(vistas, .06, 5.9, .08, iron, sd * 9.9, 5.65, z + 2.5, false);
    }
  }
  const crowd = new THREE.Group(); crowd.name = 'hallCrowd'; hallRoot.add(crowd);
  {
    const L = (r, ie, ip, le = 'laugh', lp = 'laugh', se = 'shocked', sp = 'idle') => ({ idle: [r, ie, ip], laugh: [r, le, lp], shocked: [r, se, sp] });
    const C1 = [L('court1', 'neutral', 'idle'), L('court2', 'happy', 'idle'), L('court3', 'smug', 'hips'), L('court1', 'smug', 'hips', 'laugh', 'point'), L('court2', 'neutral', 'think'), L('court3', 'neutral', 'idle', 'laugh', 'point')];
    const spots = [
      // left flank (behind the existing court1-3), 3 ranks
      [-3.6, -4.9], [-4.5, -3.9], [-3.7, -2.7], [-4.7, -2.0], [-5.4, -3.1], [-3.5, -1.0], [-5.6, -4.7],
      // diners behind the banquet table
      [-6.0, -7.9], [-6.0, -6.4],
      // between columns and windows
      [-7.9, -3.6], [-8.2, -7.3],
      // right flank
      [3.6, -5.1], [4.5, -4.0], [3.7, -2.5], [4.7, -2.1], [5.4, -3.4], [3.5, -0.9], [5.1, -5.5],
      [7.9, -3.2], [8.2, -7.6],
      // near the prince (foreground occluders for wides from z>4)
      [-2.7, 1.3], [2.9, 1.5],
    ];
    spots.forEach(([x, z], i) => person(crowd, null, x, z, { h: 1.62 + R() * .16, mirror: x > 0 ? R() < .7 : R() < .3, looks: C1[i % C1.length] }));
    for (const x of [-2.7, 2.7]) person(crowd, 'guard', x, -9.7, { h: 1.78, ry: 0, mirror: x > 0, looks: L('guard', 'neutral', 'idle', 'laugh', 'laugh', 'shocked', 'idle') });
    crowd.userData.list = crowd.children.slice();
    crowd.userData.mode = null; crowd.userData.schedule = [[0, 'idle']];
    crowd.setMode = (m) => { crowd.userData.mode = m; };
    crowd.face = (p) => faceCards(crowd.userData.list, p);
    crowd.userData.update = (t) => {
      let mode = crowd.userData.mode; if (!mode) { mode = 'idle'; for (const [t0, m] of crowd.userData.schedule) if (t >= t0) mode = m; }
      animCards(crowd.userData.list, t, mode);
    };
  }

  // =====================================================================================
  // 2) LAB — Royal Society workshop (Gresham College), origin LAB. Room x[-4.5,4.5] z[-3.5,3] h 4.4, open front (+z)
  // =====================================================================================
  const lab = new THREE.Group(); lab.name = 'lab'; lab.position.set(...LAB); scene.add(lab);
  const labA = {};
  {
    const g = lab, H = 4.4, BZ = -3.5;
    const plaster = mat('#fff', { map: T(256, 256, (c, w, h) => { c.fillStyle = '#E8D7B4'; c.fillRect(0, 0, w, h); const r = P.rng(4); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(150,110,60,${r() * .08})`; c.beginPath(); c.arc(r() * w, r() * h, r() * 14, 0, TAU); c.fill(); } }, [3, 2]), roughness: .95 });
    const panel = mat('#fff', { map: T(256, 128, (c, w, h) => { c.fillStyle = '#5A3A22'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { c.fillStyle = '#6E4A2C'; c.fillRect(i * 64 + 8, 14, 48, h - 28); c.strokeStyle = 'rgba(25,12,4,.7)'; c.lineWidth = 3; c.strokeRect(i * 64 + 8, 14, 48, h - 28); } }, [4, 1]) });
    const floorM = mat('#fff', { map: rep(P.woodTex('#8A5A33', { planks: 6, seed: 41 }), 3, 3), roughness: .6 });
    const fl = mesh(g, new THREE.PlaneGeometry(9, 10.5), floorM, 0, 0, 1.5); fl.rotation.x = -PI / 2;
    // back wall with two window openings (x=-2.2 and +2.2, w 1.5, sill 1.0, top 3.6)
    const wins = [-2.2, 2.2], ww = 1.5, s0 = 1.0, s1 = 3.6;
    const wallPiece = (x0, x1, y0, y1) => Bx(g, x1 - x0, y1 - y0, .3, plaster, (x0 + x1) / 2, (y0 + y1) / 2, BZ);
    wallPiece(-4.5, 4.5, s1, H); wallPiece(-4.5, 4.5, 0, s0);
    wallPiece(-4.5, wins[0] - ww / 2, s0, s1); wallPiece(wins[0] + ww / 2, wins[1] - ww / 2, s0, s1); wallPiece(wins[1] + ww / 2, 4.5, s0, s1);
    Bx(g, 9, 1.0, .05, panel, 0, .5, BZ + .17);
    for (const sd of [-1, 1]) { const sw = Bx(g, .3, H, 10, plaster, sd * 4.5, H / 2, 1.5); Bx(g, .05, 1.0, 10, panel, sd * 4.33, .5, 1.5); }
    // ceiling + beams
    Bx(g, 9.3, .2, 10.2, mat('#8A6A4A'), 0, H + .1, 1.5);
    for (const z of [-2.6, -.6, 1.4, 3.4, 5.4]) Bx(g, 9, .3, .3, mat('#5A3A22', { map: P.woodTex('#5A3A22', { seed: 3 }) }), 0, H - .15, z);
    // windows: frames, mullion/transom, leaded diamonds, vista behind, light shafts
    const vmat = new THREE.MeshBasicMaterial({ map: goldenVista, color: new THREE.Color(1.5, 1.4, 1.3), toneMapped: false });
    const vista = mesh(g, new THREE.PlaneGeometry(26, 16), vmat, 0, 5.3, BZ - 7, false);
    const leadT = T(128, 128, (c, w, h) => { c.strokeStyle = 'rgba(30,22,16,.9)'; c.lineWidth = 3; for (let i = -4; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + h, h); c.stroke(); c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 - h, h); c.stroke(); } }, [3, 5]);
    for (const x of wins) {
      const fm = mat('#4A2E1A');
      Bx(g, ww + .2, .12, .4, fm, x, s0, BZ + .02); Bx(g, ww + .2, .12, .4, fm, x, s1, BZ); Bx(g, .12, s1 - s0, .4, fm, x - ww / 2 - .04, (s0 + s1) / 2, BZ); Bx(g, .12, s1 - s0, .4, fm, x + ww / 2 + .04, (s0 + s1) / 2, BZ);
      Bx(g, .08, s1 - s0, .1, fm, x, (s0 + s1) / 2, BZ); Bx(g, ww, .08, .1, fm, x, 2.75, BZ);
      const ld = mesh(g, new THREE.PlaneGeometry(ww, s1 - s0), new THREE.MeshBasicMaterial({ map: leadT, transparent: true, depthWrite: false }), x, (s0 + s1) / 2, BZ + .01, false);
      const sh = P.lightShaft({ r0: .55, r1: 1.4, L: 6.5, opacity: .06 }); sh.position.set(x + .4, s1 - .2, BZ + .1); sh.rotation.x = -.85; sh.rotation.z = .15; g.add(sh);
      // window seat sill items
      put(g, P.candle({ h: .2 }), x - .5, s0 + .06, BZ + .12);
    }
    // between windows: motto banner + big chart with a teardrop diagram (foreshadowing)
    const chartT = T(512, 640, (c, w, h) => {
      c.fillStyle = '#EAD7A8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6B4226'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#3A2414'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('ROYAL SOCIETY', w / 2, 62); c.font = 'italic 26px Georgia, serif'; c.fillText('of LONDON', w / 2, 96);
      c.strokeStyle = '#3A2414'; c.lineWidth = 4;
      for (const [cx, cy, s] of [[150, 280, 1], [360, 300, .8], [250, 470, 1.25]]) { c.beginPath(); c.arc(cx, cy, 46 * s, -.2, PI + .2); c.bezierCurveTo(cx - 30 * s, cy - 50 * s, cx - 4 * s, cy - 120 * s, cx, cy - 170 * s); c.bezierCurveTo(cx + 4 * s, cy - 120 * s, cx + 30 * s, cy - 50 * s, cx + 46 * s * Math.cos(-.2), cy + 46 * s * Math.sin(-.2)); c.stroke(); }
      c.setLineDash([6, 6]); c.beginPath(); c.arc(250, 470, 34, 0, TAU); c.stroke(); c.setLineDash([]);
      c.font = '20px Georgia, serif'; c.fillText('fig. I', 150, 360); c.fillText('fig. II', 360, 370); c.fillText('fig. III', 250, 560);
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(80,50,20,.35)'; c.fillRect(40 + (i % 3) * 150, 600 - (i > 5 ? 0 : 1) * 10, 110, 4); }
    });
    const chart = mesh(g, new THREE.PlaneGeometry(1.6, 2.0), mat('#fff', { map: chartT, roughness: .9 }), 0, 2.35, BZ + .2, false);
    Bx(g, 1.75, 2.15, .05, mat('#4A2E1A'), 0, 2.35, BZ + .15);
    const mottoT = T(512, 96, (c, w, h) => { c.fillStyle = '#8E1A22'; c.beginPath(); c.moveTo(0, 10); c.lineTo(w, 10); c.lineTo(w - 30, h / 2); c.lineTo(w, h - 10); c.lineTo(0, h - 10); c.lineTo(30, h / 2); c.fill(); c.fillStyle = '#F2D27A'; c.font = 'bold 44px Georgia, serif'; c.textAlign = 'center'; c.fillText('NULLIUS IN VERBA', w / 2, h / 2 + 15); });
    mesh(g, new THREE.PlaneGeometry(2.6, .5), new THREE.MeshStandardMaterial({ map: mottoT, transparent: true, alphaTest: .1, roughness: .8 }), 0, 3.95, BZ + .17, false);
    // left wall: fireplace + bookshelves
    const LX = -4.33;
    put(g, P.bookshelf({ w: 1.6, h: 2.7, seed: 51 }), LX + .22, 0, -2.4, PI / 2); put(g, P.bookshelf({ w: 1.6, h: 2.7, seed: 52 }), LX + .22, 0, 1.9, PI / 2);
    { const fp = new THREE.Group(); put(g, fp, LX + .3, 0, -.25, PI / 2); const st = mat('#fff', { map: P.stoneTex('#B8A88E', { rows: 5, cols: 2, seed: 9 }) });
      Bx(fp, 1.9, 1.4, .5, st, 0, .7, 0); Bx(fp, 1.2, .95, .5, mat('#1A100A'), 0, .48, .02); Bx(fp, 2.2, .14, .6, mat('#5A3A22'), 0, 1.45, .05); Bx(fp, 1.5, 2.9, .4, plaster, 0, 2.95, -.05);
      put(fp, P.firewoodPile({ rows: 2, len: .5 }), 0, .02, .05, 0, .8);
      const fl = new THREE.Group(); fp.add(fl); for (let i = 0; i < 4; i++) P.addFlame(fl, -.25 + i * .17, .2, .1, .22 + (i % 2) * .08, { glow: 1.4, color: '#FF9A3A' }); fl.userData.update = (t) => fl.userData.flames.forEach((f, i) => { const k = 1 + .15 * Math.sin(t * 13 + i * 2); f.scale.y = f.userData.h * k; });
      const fire = new THREE.PointLight('#FF8A3A', 6, 7, 1.6); fire.position.set(0, .6, .7); fp.add(fire); fp.userData.update = (t) => { fire.intensity = 6 * (1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 27)); };
      put(fp, P.candleCluster({ count: 3, radius: .1, maxH: .25 }), -.75, 1.52, .05); put(fp, P.globe({ small: true, r: .16 }), .7, 1.52, .05);
      const sk = new THREE.Group(); put(fp, sk, 0, 2.6, .18); Cy(sk, .26, .26, .04, mat('#E9D6A6'), 0, 0, 0, 24).rotation.x = PI / 2; Cy(sk, .3, .3, .02, mat(P.PAL.gold, { metalness: .7, roughness: .3 }), 0, 0, -.02, 24).rotation.x = PI / 2; // round "clock"
      for (let i = 0; i < 12; i++) Bx(sk, .02, .05, .01, mat('#2A1A10'), Math.sin(i / 12 * TAU) * .21, Math.cos(i / 12 * TAU) * .21, .03, false);
      Bx(sk, .02, .17, .01, mat('#2A1A10'), 0, .07, .035, false); Bx(sk, .12, .02, .01, mat('#2A1A10'), .05, 0, .035, false);
    }
    // right wall: door + "cabinet of curiosities" shelf with specimen jars + portrait
    const RX = 4.33;
    { const dr = new THREE.Group(); put(g, dr, RX - .05, 0, -2.0, -PI / 2); Bx(dr, 1.3, 2.5, .12, mat('#fff', { map: P.woodTex('#6B4226', { vertical: true, planks: 4, seed: 8 }) }), 0, 1.25, 0); Bx(dr, 1.5, .15, .2, mat('#3A2414'), 0, 2.55, 0); for (const s of [-1, 1]) Bx(dr, .12, 2.6, .2, mat('#3A2414'), s * .7, 1.3, 0); Sp(dr, .05, brass, .45, 1.2, .1);
      const signT = T(512, 128, (c, w, h) => { c.fillStyle = '#3A2414'; c.fillRect(0, 0, w, h); c.strokeStyle = '#E8B53A'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#F2D27A'; c.font = 'bold 50px Georgia, serif'; c.textAlign = 'center'; c.fillText('GRESHAM COLLEGE', w / 2, 82); });
      mesh(dr, new THREE.PlaneGeometry(1.5, .38), mat('#fff', { map: signT }), 0, 3.0, .12, false);
    }
    { const sh = new THREE.Group(); put(g, sh, RX - .25, 0, 1.2, -PI / 2); const wm = mat('#fff', { map: P.woodTex('#6B4226', { seed: 12 }) });
      for (const s of [-1, 1]) Bx(sh, .08, 2.4, .4, wm, s * .9, 1.2, 0); for (let i = 0; i < 4; i++) Bx(sh, 1.8, .06, .4, wm, 0, .5 + i * .6, 0);
      const cols = ['#7FC97F', '#F2B632', '#C8302E', '#6EC6E8', '#B05CE6', '#E8E0C8'];
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = -.65 + k * .43, y = .53 + r * .6, hh = .2 + ((r + k) % 3) * .06;
        Cy(sh, .08, .08, hh, glassM('#E6F6FF', .35), x, y + hh / 2, 0, 12, false); Cy(sh, .065, .065, hh * .7, mat(cols[(r * 4 + k) % 6], { roughness: .3 }), x, y + hh * .37, 0, 10, false); Cy(sh, .085, .085, .03, mat('#3A2414'), x, y + hh + .015, 0, 12, false); }
      put(g, P.paintingFrame({ w: .8, h: 1.0, seed: 61 }), RX - .1, 3.1, 1.2, -PI / 2);
    }
    // ceiling curiosities: stuffed crocodile + iron chandelier
    { const cr = new THREE.Group(); put(g, cr, 1.6, 3.8, .8, -.35, .62); const gm = mat('#6E8A3A', { roughness: .8 }), gd = mat('#4E6A2A');
      const body = mesh(cr, new THREE.CapsuleGeometry(.22, 1.1, 6, 12), gm, 0, 0, 0); body.rotation.z = PI / 2; body.scale.set(1, 1, .8);
      const snout = Bx(cr, .7, .12, .22, gm, -1.0, -.03, 0); const jaw = Bx(cr, .6, .06, .2, gd, -.95, -.11, 0);
      const tail = mesh(cr, new THREE.ConeGeometry(.18, 1.3, 10), gm, 1.25, 0, 0); tail.rotation.z = PI / 2;
      for (const [x, z] of [[-.35, .2], [-.35, -.2], [.4, .2], [.4, -.2]]) Bx(cr, .08, .22, .08, gd, x, -.22, z);
      for (const x of [-.95, -.7]) Sp(cr, .035, mat('#F2B632'), x + .2, .1, .08 * (x > -.8 ? 1 : -1));
      for (let i = 0; i < 8; i++) Bx(cr, .08, .05, .1, gd, -.5 + i * .22, .2, 0);
      for (const x of [-.5, .6]) Cy(cr, .008, .008, .7, mat('#C9B99A'), x, .5, 0, 6, false);
      put(g, P.chandelier({ radius: .55, arms: 6, tiers: 1, drop: .8, light: false }), -1.4, H, 1.8);
    }
    // ---- main workbench (center) with instruments ----
    const bench = new THREE.Group(); put(g, bench, 0, 0, -.6); labA.bench = bench;
    { const wm = mat('#fff', { map: P.woodTex('#7A4E2D', { planks: 3, seed: 17 }) });
      Bx(bench, 3.6, .1, 1.2, wm, 0, .9, 0); for (const sx of [-1.65, 1.65]) for (const sz of [-.5, .5]) Bx(bench, .12, .85, .12, mat('#5A3A22'), sx, .43, sz); Bx(bench, 3.3, .06, 1.0, wm, 0, .2, 0);
      const top = .95;
      // Boyle's air pump: glass receiver on brass plate, pump barrel, crank
      { const ap = new THREE.Group(); put(bench, ap, -1.15, top, -.15); Bx(ap, .5, .12, .4, mat('#5A3A22'), 0, .06, 0); Cy(ap, .07, .07, .55, brass, .18, .4, 0, 14); Cy(ap, .16, .16, .03, brass, -.08, .14, 0, 20);
        Sp(ap, .17, glassM('#E8F6FF', .32), -.08, .32, 0, false); Cy(ap, .03, .03, .08, brass, -.08, .52, 0); P.candle && put(ap, P.candle({ h: .1, r: .02 }), -.08, .155, 0);
        Bx(ap, .3, .025, .025, iron, .3, .7, 0).rotation.z = -.4; Sp(ap, .03, mat('#2A1A10'), .43, .64, 0); labA.airPump = ap; }
      // Hooke microscope + lamp + water globe
      { const ms = new THREE.Group(); put(bench, ms, -.3, top, -.3); Cy(ms, .12, .14, .04, mat('#3A2414'), 0, .02, 0, 18); Cy(ms, .015, .015, .4, brass, -.08, .22, 0, 8);
        const tube = new THREE.Group(); ms.add(tube); tube.position.set(0, .3, 0); tube.rotation.z = .25; Cy(tube, .045, .055, .32, mat('#2E4A8E', { roughness: .5 }), 0, 0, 0, 16); Cy(tube, .056, .056, .03, brass, 0, -.1, 0); Cy(tube, .05, .05, .03, brass, 0, .1, 0); Cy(tube, .03, .045, .08, brass, 0, .2, 0); Cy(tube, .02, .02, .06, brass, 0, -.19, 0);
        put(ms, P.candle({ h: .14 }), .25, .0, .05); Sp(ms, .07, glassM('#CFEFFF', .4), .16, .15, .03); }
      // balance scale
      { const sc = new THREE.Group(); put(bench, sc, .55, top, -.35); Cy(sc, .08, .1, .04, brass, 0, .02, 0); Cy(sc, .012, .012, .45, brass, 0, .25, 0); Bx(sc, .5, .02, .02, brass, 0, .46, 0, false);
        for (const s of [-1, 1]) { Cy(sc, .004, .004, .2, brass, s * .24, .36, 0, 4, false); Cy(sc, .08, .05, .02, brass, s * .24, .26, 0, 16); } }
      // hourglass
      { const hg = new THREE.Group(); put(bench, hg, 1.05, top, -.4); Cy(hg, .07, .07, .02, mat('#5A3A22'), 0, .01, 0); Cy(hg, .07, .07, .02, mat('#5A3A22'), 0, .29, 0); mesh(hg, new THREE.ConeGeometry(.055, .13, 12), glassM('#F3E8C8', .5), 0, .085, 0, false).rotation.x = PI; mesh(hg, new THREE.ConeGeometry(.055, .13, 12), glassM('#F3E8C8', .5), 0, .215, 0, false); mesh(hg, new THREE.ConeGeometry(.04, .05, 12), mat('#E2B86A'), 0, .045, 0); for (const a of [0, 2.1, 4.2]) Cy(hg, .008, .008, .28, mat('#5A3A22'), Math.cos(a) * .065, .15, Math.sin(a) * .065, 4); }
      // retorts / flasks
      put(bench, P.alchemySet({ tray: true, seed: 5 }), 1.4, top, .05, -.3, .85);
      // open book + quill + ink, stacked books
      { const bk = new THREE.Group(); put(bench, bk, .2, top, .3, .15); for (const s of [-1, 1]) { const p = Bx(bk, .26, .025, .36, mat('#F4ECD6'), s * .13, .03, 0); p.rotation.z = -s * .06; } Bx(bk, .56, .02, .38, mat('#6E1E1C'), 0, .01, 0);
        Cy(bk, .035, .04, .06, mat('#1A1A2A'), .4, .03, -.05); const q = Cy(bk, .006, .002, .32, mat('#F4F0E8'), .42, .17, -.05, 4); q.rotation.z = -.4;
        const cols = ['#8E1E1C', '#23376E', '#2F6B4F', '#7A4E2D']; for (let i = 0; i < 4; i++) { const b = Bx(bk, .34, .06, .26, mat(cols[i]), -.62, .03 + i * .062, .05); b.rotation.y = (i % 2 - .5) * .25; } }
      // TRAY OF GLASS DROPS (story prop) + test hammer + iron block
      { const tr = new THREE.Group(); put(bench, tr, -.45, top, .3); Bx(tr, .5, .03, .32, mat('#2B2B5C'), 0, .015, 0); Bx(tr, .46, .02, .28, mat('#A3202A', { roughness: 1 }), 0, .035, 0);
        const dm = glassM('#E9F7FF', .7); for (let i = 0; i < 5; i++) { const d = new THREE.Group(); put(tr, d, -.16 + i * .08, .07, (i % 2 ? .05 : -.05), i * .7); Sp(d, .025, dm, 0, 0, 0, false); const tl = Cy(d, .002, .012, .1, dm, .055, 0, 0, 8, false); tl.rotation.z = PI / 2; }
        labA.dropTray = tr;
        const hm = new THREE.Group(); put(bench, hm, .95, top + .04, .35, .5); const hh = Cy(hm, .018, .02, .5, mat('#6B4226'), 0, 0, 0, 8); hh.rotation.z = PI / 2; Bx(hm, .08, .08, .18, mat('#5B6068', { metalness: .9, roughness: .35 }), .26, 0, 0); labA.hammer = hm;
        Bx(bench, .3, .14, .22, iron, -.05, top + .07, .32); }
      // candles on bench (light islands)
      put(bench, P.candleCluster({ count: 4, radius: .1, maxH: .3, seed: 8 }), -1.55, top, .35);
      put(bench, P.candleCluster({ count: 3, radius: .08, maxH: .25, seed: 9 }), 1.6, top, -.4);
      const bl = new THREE.PointLight('#FFB04A', 3.5, 5, 1.6); bl.position.set(0, 1.9, .3); bench.add(bl);
    }
    // telescope on tripod pointing out of the right window; globe by left window
    { const ts = new THREE.Group(); put(g, ts, 2.9, 0, -2.2, .4); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = Cy(ts, .02, .025, 1.5, mat('#5A3A22'), Math.cos(a) * .25, .7, Math.sin(a) * .25, 6); l.rotation.set(Math.sin(a) * .18, 0, -Math.cos(a) * .18); }
      const tb = new THREE.Group(); ts.add(tb); tb.position.set(0, 1.45, 0); tb.rotation.set(-.35, 0, 0); const t1 = Cy(tb, .05, .07, 1.3, mat('#8E1A22', { roughness: .5 }), 0, 0, 0, 14); t1.rotation.x = PI / 2; const t2 = Cy(tb, .04, .04, .5, brass, 0, 0, .85, 12); t2.rotation.x = PI / 2; const t3 = Cy(tb, .075, .075, .05, brass, 0, 0, -.62, 14); t3.rotation.x = PI / 2; }
    put(g, P.globe({ seed: 6 }), -2.9, 0, -2.4);
    // chairs/stools around bench
    put(g, P.chair({ style: 'stool', seed: 3 }), -1.0, 0, .6); put(g, P.chair({ style: 'chair', seed: 4 }), 1.5, 0, -1.7, PI);
    // foreground occluders (z 1.5..2.5)
    put(g, P.crate({ size: .7, seed: 6 }), 3.3, 0, 2.2, .3); put(g, P.scrollPile({ count: 7, seed: 13 }), 3.3, .7, 2.2, .2);
    { const st = new THREE.Group(); put(g, st, -3.0, 0, 2.1, -.3); const cols = ['#B3242C', '#23376E', '#E8B53A', '#2F7A4F', '#6E4AA8', '#7A4E2D', '#8E1A22']; for (let i = 0; i < 7; i++) { const b = Bx(st, .5 - (i % 3) * .05, .1, .36, mat(cols[i]), (i % 2) * .03, .05 + i * .1, 0); b.rotation.y = Math.sin(i * 2) * .25; } put(st, P.candle({ h: .25 }), 0, .7, 0); }
    put(g, P.barrel({ seed: 21 }), -3.6, 0, 1.0); put(g, P.pottedPlant({ kind: 'fern', seed: 5 }), 3.7, 0, -.6);
    put(g, P.rug({ w: 3.2, d: 2.2, seed: 33 }), 0, .005, .9);
    // hanging oil lamp (front)
    { const lp = new THREE.Group(); put(g, lp, -1.8, H, 1.6); Cy(lp, .006, .006, 1.0, iron, 0, -.5, 0, 4, false); Cy(lp, .1, .06, .18, brass, 0, -1.1, 0, 12); P.addFlame(lp, 0, -.98, 0, .09, { glow: 1.5 }); }
    // dust motes in window light
    { const dm = P.dustMotes({ count: 220, box: [-3.5, 3.5, .3, 3.6, -3.2, 1], size: .03, opacity: .55 }); g.add(dm); }
    // fill light from the front/top (warm) + window spill
    const f1 = new THREE.PointLight('#FFD9A0', 5, 12, 1.2); f1.position.set(0, 3.6, 3.2); g.add(f1);
    const f2 = new THREE.PointLight('#FFC98A', 4, 7, 1.5); f2.position.set(0, 3.0, -2.6); g.add(f2);
    // extras: fellows of the society
    labA.extras = [
      person(g, 'court1', -2.1, -1.55, { h: 1.68, looks: { idle: ['court1', 'neutral', 'think'], laugh: ['court1', 'laugh', 'laugh'], shocked: ['court1', 'shocked', 'raise'] } }),
      person(g, 'court3', 2.35, -1.2, { h: 1.7, mirror: true, looks: { idle: ['court3', 'smug', 'hips'], laugh: ['court3', 'laugh', 'laugh'], shocked: ['court3', 'shocked', 'idle'] } }),
      person(g, 'sci', 3.0, .5, { h: 1.66, mirror: true, looks: { idle: ['sci', 'neutral', 'point'], laugh: ['sci', 'laugh', 'laugh'], shocked: ['sci', 'shocked', 'raise'] } }),
    ];
    lab.userData.mode = 'idle'; lab.setMode = (m) => { lab.userData.mode = m; };
    lab.userData.update = (t) => animCards(labA.extras, t, lab.userData.mode);
  }

  // =====================================================================================
  // 3) GLASSHOUSE — English glass cone, origin GLASS. Cone r 7.2 at floor -> r 1.8 at 15 m. Furnace at center.
  // =====================================================================================
  const glass = new THREE.Group(); glass.name = 'glasshouse'; glass.position.set(...GLASS); scene.add(glass);
  const glA = {};
  {
    const g = glass;
    const brickT = T(256, 256, (c, w, h) => { c.fillStyle = '#3A2018'; c.fillRect(0, 0, w, h); const r = P.rng(3); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `hsl(${10 + r() * 12},${40 + r() * 15}%,${26 + r() * 12}%)`; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } });
    const brickM = mat('#fff', { map: rep(brickT, 36, 18), roughness: .95, side: THREE.DoubleSide });
    const cone = mesh(g, new THREE.CylinderGeometry(1.8, 7.2, 15, 36, 1, true), brickM, 0, 7.5, 0); cone.receiveShadow = true;
    const flo = mesh(g, new THREE.CircleGeometry(7.3, 36), mat('#fff', { map: rep(T(128, 128, (c, w, h) => { c.fillStyle = '#4A3A30'; c.fillRect(0, 0, w, h); const r = P.rng(6); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `hsl(${20 + r() * 15},${15 + r() * 15}%,${30 + r() * 14}%)`; c.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); } }), 14, 14), roughness: .9 }), 0, .005, 0); flo.rotation.x = -PI / 2;
    // smoky dark top cap
    const cap = mesh(g, new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: '#1A1A30' }), 0, 14.9, 0, false); cap.rotation.x = PI / 2;
    // back arch doorway with dusk vista (z=-6.9)
    { const ar = new THREE.Group(); put(g, ar, 0, 0, -6.85); const vg = uvFit(new THREE.ShapeGeometry(archShape(2.6, 3.6), 16), 2.6, 3.6); mesh(ar, vg, new THREE.MeshBasicMaterial({ map: duskVista, color: new THREE.Color(1.3, 1.3, 1.5), toneMapped: false }), 0, 0, 0, false);
      const fs = archShape(3.3, 4.0); fs.holes.push(archShape(2.6, 3.6)); mesh(ar, new THREE.ExtrudeGeometry(fs, { depth: .3, bevelEnabled: false }), mat('#7A4A34'), 0, 0, -.05);
      const signT = T(512, 128, (c, w, h) => { c.fillStyle = '#2E1C10'; c.fillRect(0, 0, w, h); c.fillStyle = '#F2C36A'; c.font = 'bold 64px Georgia, serif'; c.textAlign = 'center'; c.fillText('GLASS HOUSE', w / 2, 88); });
      mesh(ar, new THREE.PlaneGeometry(2.4, .6), mat('#fff', { map: signT }), 0, 4.5, .3, false);
      const cool = new THREE.PointLight('#6F8CFF', 10, 12, 1.2); cool.position.set(0, 2, 1.2); ar.add(cool); glA.door = ar; }
    // central furnace with 4 glory holes
    const fur = new THREE.Group(); put(g, fur, 0, 0, -.6); glA.furnace = fur;
    { const fm = mat('#fff', { map: rep(brickT, 4, 2), roughness: .9 });
      Cy(fur, 1.7, 1.85, 2.4, fm, 0, 1.2, 0, 28); const dome = mesh(fur, new THREE.SphereGeometry(1.7, 28, 12, 0, TAU, 0, PI / 2), fm, 0, 2.4, 0); fur.scale.set(.78, 1, .78); dome.scale.y = .55;
      Cy(fur, .55, .7, 11, mat('#2A1A14'), 0, 8, 0, 16); Cy(fur, 1.95, 1.95, .25, mat('#5A3A2A'), 0, .12, 0, 28);
      const hot = glow('#FF8A2A', 2.6);
      for (let i = 0; i < 4; i++) { const a = i * PI / 2; const hx = Math.sin(a) * 1.76, hz = Math.cos(a) * 1.76;
        const hole = mesh(fur, new THREE.CircleGeometry(.3, 20), hot, hx, 1.35, hz, false); hole.rotation.y = a;
        const ring = mesh(fur, new THREE.TorusGeometry(.33, .06, 6, 20), iron, hx * 1.01, 1.35, hz * 1.01); ring.rotation.y = a;
        const hood = Bx(fur, .9, .12, .4, iron, Math.sin(a) * 1.85, 1.85, Math.cos(a) * 1.85); hood.rotation.y = a; }
      glA.holes = hot;
      const l1 = new THREE.PointLight('#FF7A1A', 28, 11, 1.4); l1.position.set(0, 1.4, 2.4); fur.add(l1);
      const l2 = new THREE.PointLight('#FF7A1A', 14, 9, 1.4); l2.position.set(0, 1.4, -2.4); fur.add(l2);
      fur.userData.update = (t) => { const k = 1 + .1 * Math.sin(t * 9) + .06 * Math.sin(t * 23); l1.intensity = 28 * k; l2.intensity = 14 * k; };
      const emb = P.dustMotes({ count: 160, box: [-1.4, 1.4, 1.4, 9, -1.4, 1.4], color: '#FFB060', size: .05, opacity: .9, drift: .12, seed: 7 }); fur.add(emb);
    }
    // glassmaker's chairs (bench with long arms) + marver + tools
    const gchair = (x, z, ry) => { const c = new THREE.Group(); put(g, c, x, 0, z, ry); const wm = mat('#6B4226'); Bx(c, 1.4, .08, .4, wm, 0, .55, 0); for (const s of [-1, 1]) { Bx(c, .08, .55, .35, wm, s * .6, .27, 0); Bx(c, .08, .08, 1.6, wm, s * .62, .75, .2); Bx(c, .06, .2, .06, wm, s * .62, .65, -.5); } return c; };
    gchair(-2.7, 2.0, .5); gchair(2.9, -2.4, -2.2);
    { const mv = new THREE.Group(); put(g, mv, -1.4, 0, 3.6, .2); Bx(mv, .9, .08, .5, mat('#9AA0AA', { metalness: .9, roughness: .25 }), 0, .82, 0); for (const sx of [-.38, .38]) for (const sz of [-.18, .18]) Bx(mv, .07, .8, .07, mat('#5A3A22'), sx, .4, sz); glA.marver = mv; }
    // WATER TROUGH (drop-making, story prop)
    { const tr = new THREE.Group(); put(g, tr, 1.9, 0, 3.7, -.3); const wm = mat('#fff', { map: P.woodTex('#7A4E2D', { seed: 19 }) });
      Bx(tr, 1.5, .08, .6, wm, 0, .45, 0); for (const s of [-1, 1]) { Bx(tr, 1.5, .5, .06, wm, 0, .7, s * .3); Bx(tr, .06, .5, .6, wm, s * .75, .7, 0); } for (const s of [-1, 1]) Bx(tr, .1, .45, .5, mat('#5A3A22'), s * .6, .22, 0);
      const w = mesh(tr, new THREE.PlaneGeometry(1.42, .52), mat('#4F8FE0', { roughness: .08, metalness: .2, envMapIntensity: 2.5 }), 0, .86, 0); w.rotation.x = -PI / 2; glA.water = w; glA.trough = tr;
      for (let i = 0; i < 4; i++) { const d = new THREE.Group(); put(tr, d, -.5 + i * .25, .51, (i % 2 - .5) * .2, i); Sp(d, .03, glassM('#E9F7FF', .7), 0, 0, 0, false); }
    }
    // annealing oven (lehr) along the right wall
    { const lh = new THREE.Group(); put(g, lh, 4.6, 0, -2.6, -.95); Bx(lh, 3.6, 1.2, 1.1, mat('#fff', { map: rep(brickT, 3, 1) }), 0, .6, 0); const dome = mesh(lh, new THREE.CylinderGeometry(.55, .55, 3.6, 16, 1, false, 0, PI), mat('#fff', { map: rep(brickT, 3, 1) }), 0, 1.2, 0); dome.rotation.set(0, 0, PI / 2); dome.rotation.x = PI / 2; dome.rotation.order = 'ZXY';
      for (let i = 0; i < 3; i++) mesh(lh, new THREE.PlaneGeometry(.5, .25), glow('#FF6A1A', 1.8), -1.1 + i * 1.1, .6, .56, false); const ll = new THREE.PointLight('#FF6A1A', 5, 5, 1.6); ll.position.set(0, .6, 1.2); lh.add(ll); }
    // shelves of finished glassware (left wall)
    { const sh = new THREE.Group(); put(g, sh, -5.2, 0, -2.4, .8); const wm = mat('#fff', { map: P.woodTex('#6B4226', { seed: 23 }) }); for (const s of [-1, 1]) Bx(sh, .08, 2.3, .4, wm, s * 1.2, 1.15, 0); for (let i = 0; i < 4; i++) Bx(sh, 2.4, .05, .4, wm, 0, .45 + i * .6, 0);
      const cols = ['#5FC28A', '#4FA3E8', '#E8A33A', '#E6F2FF', '#3A8A5A', '#B06CE6'];
      const prof = [[0, 0], [.07, 0], [.08, .1], [.07, .16], [.025, .22], [.022, .3], [.03, .31]].map(p => new THREE.Vector2(...p));
      for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const b = mesh(sh, new THREE.LatheGeometry(prof, 12), glassM(cols[(r * 7 + k) % 6], .7), -1.0 + k * .33, .48 + r * .6, 0, false); b.scale.setScalar(.8 + ((r + k) % 3) * .25); }
    }
    // blowpipe rack (back-left wall)
    { const rk = new THREE.Group(); put(g, rk, -3.6, 0, -5.4, .55); Bx(rk, 1.8, .1, .1, mat('#5A3A22'), 0, 1.7, 0); Bx(rk, 1.8, .1, .3, mat('#5A3A22'), 0, .1, .15); for (let i = 0; i < 9; i++) { const p = Cy(rk, .015, .015, 1.8, iron, -.8 + i * .2, .95, .12, 6); p.rotation.x = -.12; } }
    // crates with straw, barrels, coal pile, cullet heap, buckets
    const straw = mat('#E8C56A', { roughness: 1 });
    for (const [x, z, s, r] of [[-4.6, 2.6, .8, .3], [-5.2, 1.4, .7, -.2], [-4.4, 3.6, .6, .5]]) { const c = put(g, P.crate({ size: s, seed: Math.round(x * 10) }), x, 0, z, r); Bx(c, s * .9, .06, s * .9, straw, 0, s + .02, 0); }
    put(g, P.barrel({ seed: 4 }), 5.0, 0, 1.2); put(g, P.barrel({ seed: 5, lying: true }), 4.6, 0, 2.4, .7);
    put(g, P.firewoodPile({ rows: 5, len: .9 }), -2.4, 0, -3.6, .6);
    { const cl = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.07), glassM('#7FE0C0', .8), 160); const d = new THREE.Object3D(); const r = P.rng(8);
      for (let i = 0; i < 160; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * .7; d.position.set(Math.cos(a) * rr, (.7 - rr) * .45 * r() + .03, Math.sin(a) * rr); d.rotation.set(r() * 3, r() * 3, r() * 3); d.scale.setScalar(.6 + r()); d.updateMatrix(); cl.setMatrixAt(i, d.matrix); }
      cl.position.set(-3.4, 0, 4.6); g.add(cl); }
    put(g, P.waterBucket({ seed: 3 }), 1.2, 0, 4.9); put(g, P.waterBucket({ seed: 4, ladle: true }), -1.0, 0, -3.3);
    put(g, P.toolRack({ w: 1.4 }), 5.9, 1.4, -.5, -PI / 2 + .2); put(g, P.anvil({ size: .8 }), 3.6, 0, -.2, .4);
    // workers: two blowers with glowing blowpipes + a stoker + a boy carrying
    const pipeM = iron; const gobM = glow('#FFB347', 2.2);
    const blower = (x, z, mirror, expr = 'neutral', pose = 'hold') => {
      const m = person(g, 'sci2', x, z, { h: 1.68, mirror, looks: { idle: ['sci2', expr, pose], laugh: ['sci2', 'laugh', 'laugh'], shocked: ['sci2', 'shocked', 'raise'] } });
      const pp = new THREE.Group(); m.add(pp); pp.position.set(.31, 1.0, .02); pp.rotation.z = -1.25; // hand of the 'hold' pose (in card space, mirrored with the card)
      Cy(pp, .012, .012, 1.4, pipeM, 0, .7, 0, 6, false); const gb = Sp(pp, .07, gobM, 0, 1.42, 0, false); gb.scale.set(1, 1.2, 1);
      return m;
    };
    glA.workers = [blower(1.3, 2.0, false, 'smug'), blower(-1.8, 1.6, true, 'neutral'),
      person(g, 'guard', -1.1, -2.9, { h: 1.72, ry: 0, looks: { idle: ['guard', 'neutral', 'carry'], laugh: ['guard', 'laugh', 'laugh'], shocked: ['guard', 'shocked', 'idle'] } }),
      person(g, 'court3', 3.9, 3.4, { h: 1.45, mirror: true, looks: { idle: ['court3', 'happy', 'carry'], laugh: ['court3', 'laugh', 'laugh'], shocked: ['court3', 'shocked', 'idle'] } })];
    glass.userData.mode = 'idle'; glass.setMode = (m) => { glass.userData.mode = m; };
    glass.userData.update = (t) => animCards(glA.workers, t, glass.userData.mode);
    // extra dressing on the left/back arc (visible in glassWide)
    put(g, P.barrel({ seed: 31 }), -4.6, 0, -.3); put(g, P.barrel({ seed: 32 }), -4.0, 0, .5); put(g, P.crate({ size: .7, seed: 33 }), -3.4, 0, -3.6, .4); put(g, P.crate({ size: .5, seed: 34 }), -3.4, .7, -3.6, -.2);
    put(g, P.scrollPile({ mode: 'basket', seed: 35 }), -2.9, 0, -.6); put(g, P.table({ w: 1.4, d: .7, cloth: false, items: false, seed: 36 }), -4.4, 0, 1.9, 1.2);
    { const tb = new THREE.Group(); put(g, tb, -4.4, .82, 1.9, 1.2); const cols = ['#5FC28A', '#4FA3E8', '#E8A33A', '#E6F2FF']; for (let i = 0; i < 6; i++) { const b = Cy(tb, .06, .08, .25 + (i % 3) * .08, glassM(cols[i % 4], .75), -.5 + i * .2, .15, (i % 2) * .15, 12, false); } }
    for (const [x, z] of [[-3.8, .5], [3.6, 1.8], [-.5, 4.6]]) { const lp = new THREE.Group(); put(g, lp, x, 3.6, z); Cy(lp, .006, .006, 1.2, iron, 0, .6, 0, 4, false); Bx(lp, .22, .3, .22, mat('#2A2A2A', { metalness: .6 }), 0, -.1, 0); mesh(lp, new THREE.BoxGeometry(.16, .22, .16), glow('#FFD27A', 2), 0, -.1, 0, false); }
    const amb = new THREE.PointLight('#FFB070', 6, 16, 1.0); amb.position.set(0, 7, 4); g.add(amb);
  }

  // =====================================================================================
  // 4) EXTERIOR — Whitehall from the Thames at golden hour, origin EXT. River along x; palace on far bank (z<-24).
  // =====================================================================================
  const ext = new THREE.Group(); ext.name = 'exterior'; ext.position.set(...EXT); scene.add(ext);
  const exA = {};
  {
    const g = ext;
    const skyT = T(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E5FA8'); gr.addColorStop(.3, '#7C8FC8'); gr.addColorStop(.42, '#E7A3A0'); gr.addColorStop(.48, '#FFC27A'); gr.addColorStop(.5, '#FFE0A0'); gr.addColorStop(1, '#FFE0A0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const sky = mesh(g, new THREE.SphereGeometry(170, 32, 20), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false, color: new THREE.Color(1.1, 1.05, 1) }), 0, 0, 0, false);
    // sun + glow
    const glowT = T(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(.12, 'rgba(255,236,170,1)'); gr.addColorStop(.18, 'rgba(255,210,130,.55)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const SUN = new THREE.Vector3(52, 20, -150);
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: new THREE.Color(2.2, 2, 1.7), toneMapped: false, fog: false, depthWrite: false, transparent: true })); sun.position.copy(SUN); sun.scale.setScalar(70); g.add(sun);
    // clouds
    const cloudT = T(256, 128, (c, w, h) => { const r = P.rng(2); for (let i = 0; i < 14; i++) { const x = w * (.15 + r() * .7), y = h * (.45 + r() * .25), s = 20 + r() * 30; const gr = c.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(255,236,215,.95)'); gr.addColorStop(1, 'rgba(255,200,180,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); } });
    const cr = P.rng(12); exA.clouds = [];
    for (let i = 0; i < 7; i++) { const cl = mesh(g, new THREE.PlaneGeometry(60, 26), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(1.15, 1.0, .95) }), -100 + i * 34 + cr() * 10, 32 + cr() * 40, -150 + cr() * 15, false); exA.clouds.push(cl); }
    // water
    const waterT = T(16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#F3B47E'); gr.addColorStop(.25, '#C98E95'); gr.addColorStop(.55, '#5E7DB8'); gr.addColorStop(1, '#2F4F8E'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .12})`; c.fillRect(Math.random() * w, Math.random() * h, 6, 1); } });
    const waterM = new THREE.MeshBasicMaterial({ map: waterT });
    const water = mesh(g, new THREE.PlaneGeometry(340, 60, 1, 1), waterM, 0, 0, 5, false); water.rotation.x = -PI / 2; water.receiveShadow = true;
    // sun glitter path
    const glitT = T(64, 512, (c, w, h) => { const r = P.rng(5); for (let i = 0; i < 500; i++) { const y = r() * h, sp = (y / h) * w * .5 + 4; c.fillStyle = `rgba(255,${210 + r() * 40},150,${.3 + r() * .6})`; c.fillRect(w / 2 + (r() - .5) * sp, y, 3 + r() * 8 * (y / h + .2), 1.5 + y / h * 2); } });
    const glit = mesh(g, new THREE.PlaneGeometry(24, 60), new THREE.MeshBasicMaterial({ map: glitT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 10, .03, -6, false); glit.rotation.x = -PI / 2; glit.rotation.z = .29; exA.glitter = glitT;
    // far bank ground + embankment
    const grass = mesh(g, new THREE.PlaneGeometry(340, 150), mat('#7E8A4A'), 0, .9, -100); grass.rotation.x = -PI / 2;
    const stoneM = mat('#fff', { map: rep(P.stoneTex('#C9B99A', { rows: 4, cols: 4, seed: 4 }), 40, 1) });
    Bx(g, 200, 1.6, 1.2, stoneM, 0, .5, -25);
    // river stairs (Whitehall Stairs) + landing
    { const st = new THREE.Group(); put(g, st, -2, 0, -24.4); for (let i = 0; i < 6; i++) Bx(st, 4, .25, .6, mat('#B8A88E'), 0, .1 + i * .25 - .25, 3.0 - i * .5); Bx(st, 5, .3, 2.4, mat('#9A8A70'), 0, .15, 4.4); for (const s of [-1, 1]) Cy(st, .12, .12, 2.4, mat('#5A3A22'), s * 2.6, 1.0, 5.4, 8); }
    // Whitehall: Banqueting House (white Palladian block) + brick Tudor ranges with gables, turrets, chimneys
    const facade = (base, win, rows, cols, seed) => T(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = P.rng(seed); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${r() * .05})`; c.fillRect(r() * w, r() * h, 12, 6); }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const wx = (x + .25) * w / cols, wy = (y + .25) * h / rows, ww = w / cols * .5, wh = h / rows * .55; c.fillStyle = r() < .35 ? '#FFD27A' : win; c.fillRect(wx, wy, ww, wh); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.strokeRect(wx, wy, ww, wh); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(wx, wy + wh, ww, 3); } });
    { const bh = new THREE.Group(); put(g, bh, 10, .9, -38); exA.banqueting = bh;
      const bt = facade('#EDE3CC', '#3A4A6A', 2, 7, 3); bt.repeat.set(1, 1);
      const body = Bx(bh, 22, 11, 10, mat('#fff', { map: bt, roughness: .8 }), 0, 5.5, 0); Bx(bh, 22.6, .6, 10.6, mat('#F4ECD8'), 0, 11.2, 0); Bx(bh, 22.6, .5, 10.6, mat('#D9CDB0'), 0, .25, 0); Bx(bh, 22.4, .25, 10.4, mat('#F4ECD8'), 0, 5.6, 0);
      for (let i = 0; i < 15; i++) Cy(bh, .14, .14, .9, mat('#F4ECD8'), -10.5 + i * 1.5, 11.9, 5.2, 8); Bx(bh, 22.6, .2, .3, mat('#F4ECD8'), 0, 12.4, 5.2);
      for (let i = 0; i < 8; i++) Bx(bh, .5, 10.4, .3, mat('#F7F0E0'), -10 + i * 2.85, 5.6, 5.1);
      mesh(bh, prism(21, 2.2, 9.5), mat('#5E6A7A'), 0, 11.4, 0); }
    const brickF = facade('#A8503A', '#2E3448', 3, 4, 7), brickF2 = facade('#B86A4A', '#2E3448', 2, 3, 8), plasterF = facade('#E9D9B0', '#3A3020', 2, 3, 9);
    const roofM = mat('#4A4E5E'), roofM2 = mat('#6E3A2A');
    const block = (x, z, w, h, d, fm, rm = roofM, gable = true) => { const b = new THREE.Group(); put(g, b, x, .9, z); const t = fm.clone(); t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 5))); t.needsUpdate = true; Bx(b, w, h, d, mat('#fff', { map: t }), 0, h / 2, 0); if (gable) mesh(b, prism(w, d * .5, d), rm, 0, h, 0); else Bx(b, w + .2, .5, d + .2, mat('#9A8A70'), 0, h + .25, 0);
      for (let i = 0; i < Math.max(1, Math.floor(w / 5)); i++) Bx(b, .5, 2.2, .5, mat('#8A4030'), -w / 2 + 2 + i * 5, h + d * .3, -d * .15); return b; };
    block(-9, -32, 9, 8, 7, brickF); block(-19, -31, 10, 7, 8, brickF2, roofM2); block(-30, -33, 12, 9, 7, brickF); block(-42, -31, 9, 6, 8, plasterF, roofM2); block(-1, -40, 6, 12, 6, brickF);
    block(25, -34, 8, 7, 7, plasterF, roofM2); block(35, -32, 10, 8, 7, brickF2); block(48, -33, 12, 6, 8, brickF);
    // river gallery (stone colonnade along the water)
    { const gl = new THREE.Group(); put(g, gl, -20, .9, -26.5); Bx(gl, 26, .6, 3, mat('#E2D6B8'), 0, 3.4, 0); for (let i = 0; i < 14; i++) Cy(gl, .22, .25, 3.2, mat('#EDE3CC'), -12.5 + i * 1.9, 1.6, 1.2, 10); mesh(gl, prism(26, 1.2, 3.2), roofM, 0, 3.7, 0); }
    // turrets with ogee caps + flags (Holbein-gate style)
    exA.flags = [];
    const flagT = T(128, 80, (c, w, h) => { c.fillStyle = '#B3242C'; c.fillRect(0, 0, w, h); c.fillStyle = '#23376E'; c.fillRect(w / 2, 0, w / 2, h / 2); c.fillRect(0, h / 2, w / 2, h / 2); c.fillStyle = '#E8B53A'; for (const [x, y] of [[w * .25, h * .25], [w * .75, h * .75]]) { c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); } c.strokeStyle = '#E8B53A'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); });
    const turret = (x, z, h) => { const t = new THREE.Group(); put(g, t, x, .9, z); Cy(t, 1.4, 1.5, h, mat('#fff', { map: brickF }), 0, h / 2, 0, 8); Cy(t, 1.6, 1.6, .5, mat('#D9CDB0'), 0, h + .25, 0, 8); const cap = mesh(t, new THREE.ConeGeometry(1.5, 3, 8), mat('#3E5A6A', { metalness: .3 }), 0, h + 2, 0); Sp(t, .25, mat(P.PAL.gold, { metalness: .8, roughness: .3 }), 0, h + 3.6, 0);
      Cy(t, .05, .05, 3.5, iron, 0, h + 5, 0, 6); const f = mesh(t, new THREE.PlaneGeometry(2.4, 1.5, 8, 1), new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: .8 }), 1.2, h + 6, 0, false); f.userData.base = f.geometry.attributes.position.array.slice(); exA.flags.push(f); return t; };
    turret(-14, -42, 13); turret(-8, -43, 13); turret(-36, -40, 11); turret(22, -40, 10); turret(-1, -40, 15);
    // background city (instanced houses + roofs), spires, old St Paul's, Abbey towers
    { const r = P.rng(31); const n = 170; const hb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#fff', { map: facade('#E3D2AA', '#3A3020', 3, 2, 12) }), n); const rf = new THREE.InstancedMesh(prism(1, .5, 1), mat('#6A4234'), n); const d = new THREE.Object3D(); const col = new THREE.Color(); let k = 0;
      for (let i = 0; i < n; i++) { const x = -150 + r() * 300, z = -55 - r() * 85; if (Math.abs(x - 10) < 16 && z > -60) continue; const w = 4 + r() * 6, h = 4 + r() * 7, dd = 5 + r() * 4;
        d.position.set(x, .9 + h / 2, z); d.rotation.set(0, (r() - .5) * .3, 0); d.scale.set(w, h, dd); d.updateMatrix(); hb.setMatrixAt(k, d.matrix); hb.setColorAt(k, col.set(r.pick(['#FFFFFF', '#F3D9C0', '#E8C8A8', '#D89A80', '#C8B8A0'])));
        d.position.y = .9 + h; d.scale.set(w, dd * 1.0, dd); d.updateMatrix(); rf.setMatrixAt(k, d.matrix); rf.setColorAt(k, col.set(r.pick(['#6A4234', '#4A4E5E', '#7A4A34', '#5A5050']))); k++; }
      hb.count = rf.count = k; hb.castShadow = hb.receiveShadow = true; rf.castShadow = true; g.add(hb); g.add(rf); }
    const spire = (x, z, h) => { const s = new THREE.Group(); put(g, s, x, .9, z); Bx(s, 3, h, 3, mat('#C9B99A'), 0, h / 2, 0); mesh(s, new THREE.ConeGeometry(2.2, h * .9, 4), mat('#4A4E5E'), 0, h + h * .45, 0).rotation.y = PI / 4; };
    [[-70, -70, 12], [-28, -78, 10], [20, -88, 14], [70, -72, 11], [95, -95, 13], [-100, -100, 12], [130, -85, 10]].forEach(a => spire(...a));
    { const sp = new THREE.Group(); put(g, sp, 62, .9, -125, .15); Bx(sp, 60, 16, 13, mat('#D6C6A6'), 0, 8, 0); mesh(sp, prism(60, 6, 13), mat('#5E6A7A'), 0, 16, 0); Bx(sp, 14, 34, 14, mat('#D6C6A6'), -6, 17, 0); for (const s of [-1, 1]) for (const t of [-1, 1]) Cy(sp, .6, .6, 4, mat('#D6C6A6'), -6 + s * 6.5, 36, t * 6.5, 6); }
    { const ab = new THREE.Group(); put(g, ab, -78, .9, -95, -.2); Bx(ab, 30, 14, 10, mat('#C9B99A'), 0, 7, 0); mesh(ab, prism(30, 5, 10), mat('#5E6A7A'), 0, 14, 0); for (const s of [-1, 1]) Bx(ab, 5, 24, 5, mat('#C9B99A'), 16, 12, s * 3.5); }
    // boats: royal barge (signature), wherries with boatmen, sailing barges
    exA.boats = []; exA.people = [];
    const hull = (L, Wd, Hh, col) => { const s = new THREE.Shape(); s.moveTo(-L / 2, Hh); s.quadraticCurveTo(-L / 2 + L * .1, 0, -L / 2 + L * .25, 0); s.lineTo(L / 2 - L * .2, 0); s.quadraticCurveTo(L / 2, 0, L / 2 + L * .05, Hh * 1.2); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: Wd, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 1 }); geo.translate(0, 0, -Wd / 2); return new THREE.Mesh(geo, mat(col)); };
    const boat = (x, z, ry, kind) => { const b = new THREE.Group(); put(g, b, x, 0, z, ry); b.userData.base = [x, z, ry, exA.boats.length];
      if (kind === 'royal') { const h = hull(8, 2.2, .9, '#8E1A22'); h.position.y = -.35; h.castShadow = true; b.add(h); Bx(b, 8.2, .12, .3, mat(P.PAL.gold, { metalness: .7, roughness: .3 }), 0, .6, 1.15); Bx(b, 8.2, .12, .3, mat(P.PAL.gold, { metalness: .7, roughness: .3 }), 0, .6, -1.15);
        Bx(b, 3.2, .1, 2.0, mat('#B3242C'), 1.3, 2.3, 0); for (const sx of [-.2, 2.8]) for (const sz of [-.9, .9]) Cy(b, .05, .05, 1.7, mat(P.PAL.gold, { metalness: .7 }), sx, 1.45, sz, 6); Sp(b, .25, mat(P.PAL.gold, { metalness: .8, roughness: .3 }), -4.2, 1.3, 0);
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const o = Cy(b, .04, .04, 3, mat('#C9A46A'), -2.5 + i * .9, .3, s * 1.9, 5); o.rotation.x = s * 1.2; }
        const f = mesh(b, new THREE.PlaneGeometry(1.6, 1, 6, 1), new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide }), -3.2, 2.6, 0, false); Cy(b, .04, .04, 2.6, iron, -4, 1.6, 0, 5); f.userData.base = f.geometry.attributes.position.array.slice(); exA.flags.push(f); exA.barge = b;
        exA.people.push(person(b, 'king', 1.3, 0, { h: 1.6, ry: 0, looks: { idle: ['king', 'smug', 'idle'] } }), person(b, 'prince', -.6, 0, { h: 1.5, ry: 0, looks: { idle: ['prince', 'happy', 'wave'] } })); }
      else if (kind === 'wherry') { const h = hull(4, 1.2, .55, '#7A4E2D'); h.position.y = -.2; h.castShadow = true; b.add(h); { const rl = R() < .5 ? 'court3' : 'guard'; exA.people.push(person(b, rl, 0, 0, { h: 1.3, ry: 0, y: .15, looks: { idle: [rl, 'neutral', 'carry'] } })); } for (const s of [-1, 1]) { const o = Cy(b, .03, .03, 2.4, mat('#C9A46A'), .3, .3, s * .9, 5); o.rotation.x = s * 1.1; } }
      else { const h = hull(9, 2.6, 1.0, '#4A3424'); h.position.y = -.4; h.castShadow = true; b.add(h); Cy(b, .12, .15, 9, mat('#5A3A22'), 0, 4.8, 0, 8); const sail = mesh(b, new THREE.PlaneGeometry(4.2, 6.5, 4, 4), new THREE.MeshStandardMaterial({ color: '#C8743A', side: THREE.DoubleSide, roughness: .9 }), 1.0, 5.2, 0, true); sail.rotation.y = .2; Bx(b, 5, .15, .15, mat('#5A3A22'), 1.0, 8.4, 0); }
      exA.boats.push(b); return b; };
    boat(-6, -10, .1, 'royal'); boat(9, -4, -.4, 'wherry'); boat(-18, 2, .5, 'wherry'); boat(20, -14, .2, 'wherry'); boat(32, -6, -.1, 'sail'); boat(-34, -16, .15, 'sail');
    // foreground: near-bank wooden jetty with posts, barrels, rope, mooring (bottom-left occluder)
    { const j = new THREE.Group(); put(g, j, -3.2, 0, 25, .25); const wm = mat('#fff', { map: P.woodTex('#7A5A3A', { planks: 6, seed: 2 }) }); Bx(j, 5, .25, 9, wm, 0, 1.0, 0); for (const sx of [-2.3, 2.3]) for (const sz of [-4, -1.3, 1.4, 4]) Cy(j, .18, .2, 2.4, mat('#5A3A22'), sx, .3, sz, 8);
      put(j, P.barrel({ seed: 7 }), -1.4, 1.12, -2.8); put(j, P.barrel({ seed: 8 }), -.6, 1.12, -3.3); put(j, P.crate({ size: .8, seed: 9 }), -1.6, 1.12, -1.5, .3);
      const rope = mesh(j, new THREE.TorusGeometry(.35, .08, 6, 20), mat('#C9A46A'), 1.2, 1.2, -3, true); rope.rotation.x = PI / 2; Cy(j, .16, .2, 1.2, mat('#3A2A1A'), 2.0, 1.6, -4.0, 8);
      exA.people.push(person(j, 'court2', .4, -2.0, { h: 1.6, ry: -.3, looks: { idle: ['court2', 'happy', 'wave'] } })); }
    // gulls
    const gullT = T(64, 32, (c, w, h) => { c.strokeStyle = '#2A2A3A'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, 12); c.quadraticCurveTo(18, 2, 32, 18); c.quadraticCurveTo(46, 2, 60, 12); c.stroke(); });
    exA.gulls = []; for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gullT, transparent: true, fog: false })); s.scale.set(1.6, .8, 1); g.add(s); exA.gulls.push(s); }
    ext.userData.update = (t) => { animCards(exA.people, t, 'idle');
      exA.boats.forEach(b => { const [x, z, ry, i] = b.userData.base; b.position.y = Math.sin(t * 1.3 + i) * .08; b.rotation.z = Math.sin(t * 1.1 + i * 2) * .025; b.rotation.x = Math.sin(t * .9 + i) * .015; });
      if (exA.barge) exA.barge.position.x = -6 + t * .25 % 30 * 0; // static by default; move with SETS.anchors if desired
      exA.flags.forEach((f, k) => { const p = f.geometry.attributes.position.array, b = f.userData.base; for (let i = 0; i < p.length; i += 3) { const u = b[i] + 1.2; p[i + 2] = Math.sin(u * 2.4 - t * 6 + k) * .18 * (u / 2.4); } f.geometry.attributes.position.needsUpdate = true; });
      exA.gulls.forEach((s, i) => { const a = t * .25 + i * .9; s.position.set(Math.cos(a) * (14 + i * 2) + 5, 16 + i * 1.5 + Math.sin(t * 2 + i) * .5, -20 + Math.sin(a) * 8); s.scale.set(1.6, .8 * (.7 + .3 * Math.sin(t * 8 + i)), 1); });
      exA.glitter.offset.y = (t * .05) % 1;
    };
  }

  // =====================================================================================
  // set switching: re-aim the world's shadow sun, fog, background; hide unused sets
  // =====================================================================================
  let sunL = null, hemi = null;
  scene.traverse(o => { if (o.isDirectionalLight && o.castShadow && !sunL) sunL = o; if (o.isHemisphereLight && !hemi) hemi = o; });
  const D = sunL ? { pos: sunL.position.clone(), tgt: sunL.target.position.clone(), int: sunL.intensity, col: sunL.color.clone(), cam: { ...sunL.shadow.camera } } : null;
  const F = scene.fog ? { col: scene.fog.color.clone(), near: scene.fog.near, far: scene.fog.far } : null;
  const BG = scene.background && scene.background.isColor ? scene.background.clone() : scene.background;
  const HEMI = hemi ? hemi.intensity : 0;
  const sets = { lab, glass, ext };
  const aim = (o, off, { int, col, ext: e = 10 }) => {
    if (!sunL) return; const O = new THREE.Vector3(...o);
    sunL.position.copy(O).add(off); sunL.target.position.copy(O); sunL.target.updateMatrixWorld(); sunL.intensity = int; sunL.color.set(col);
    const c = sunL.shadow.camera; if (c.right !== e) { c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.far = off.length() + e * 2; c.updateProjectionMatrix(); }
  };
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (hall) hall.visible = (name === 'hall');
    if (name === 'hall' || name === 'void') {
      if (sunL) { sunL.position.copy(D.pos); sunL.target.position.copy(D.tgt); sunL.target.updateMatrixWorld(); sunL.intensity = D.int; sunL.color.copy(D.col); const c = sunL.shadow.camera; if (c.right !== D.cam.right) { Object.assign(c, { left: D.cam.left, right: D.cam.right, top: D.cam.top, bottom: D.cam.bottom, far: D.cam.far }); c.updateProjectionMatrix(); } }
      if (F) { scene.fog.color.copy(F.col); scene.fog.near = F.near; scene.fog.far = F.far; } scene.background = BG; if (hemi) hemi.intensity = HEMI;
      if (name === 'void' && hall) hall.visible = false;
      return;
    }
    if (name === 'lab') { aim(LAB, new THREE.Vector3(6, 9, -14), { int: 3.2, col: '#FFC98A', ext: 8 }); if (F) { scene.fog.near = 30; scene.fog.far = 80; } if (hemi) hemi.intensity = .45; }
    if (name === 'glass') { aim(GLASS, new THREE.Vector3(-3, 12, -14), { int: .5, col: '#7F96FF', ext: 9 }); if (F) { scene.fog.color.set('#2A1A22'); scene.fog.near = 14; scene.fog.far = 45; } if (hemi) hemi.intensity = .25; }
    if (name === 'ext') { aim(EXT, new THREE.Vector3(60, 35, -90), { int: 2.6, col: '#FFB86A', ext: 60 }); if (F) { scene.fog.color.set('#F0BE92'); scene.fog.near = 45; scene.fog.far = 240; } if (hemi) hemi.intensity = .55; }
  }
  function update(t) { if (!hall) { P.updateProps(crowd, t); } P.updateProps(lab, t); P.updateProps(glass, t); P.updateProps(ext, t); }

  // world-space anchors + suggested cameras
  const W = (o, x, y, z) => new THREE.Vector3(o[0] + x, o[1] + y, o[2] + z);
  const anchors = {
    labBenchTop: W(LAB, 0, .95, -.6), labDropTray: W(LAB, -.45, 1.0, -.3), labHammer: W(LAB, .95, .99, -.25), labWindowL: W(LAB, -2.2, 2.3, -3.5),
    labSciSpot: W(LAB, -.6, 0, .25), labSci2Spot: W(LAB, .7, 0, .3),
    glassFurnaceMouth: W(GLASS, 0, 1.35, 1.16), glassTroughWater: W(GLASS, 1.9, .86, 3.7), glassBlowerSpot: W(GLASS, 1.6, 0, 3.6),
    extBarge: W(EXT, -6, 1, -10), extStairs: W(EXT, -2, 1, -22), extPalace: W(EXT, 10, 6, -38),
  };
  const cam3 = (o, p, l, fov) => ({ pos: W(o, ...p), look: W(o, ...l), fov });
  const CAMS = {
    labWide: cam3(LAB, [.3, 2.1, 6.3], [0, 1.75, -2], 62), labWideEnd: cam3(LAB, [.2, 1.9, 4.6], [0, 1.6, -2], 56),
    labBench: cam3(LAB, [.4, 1.7, 2.6], [-.2, 1.1, -.6], 38), labWindow: cam3(LAB, [-3.2, 1.6, 1.8], [-1.0, 2.0, -3.5], 44),
    glassWide: cam3(GLASS, [4.1, 2.1, 4.2], [-2.4, 1.6, -1.2], 66), glassHigh: cam3(GLASS, [2.4, 6.5, 4.2], [0, 1, -.5], 60),
    glassTrough: cam3(GLASS, [2.3, 1.75, 5.6], [1.8, .85, 3.6], 44),
    extEstablish: cam3(EXT, [-4, 7, 34], [6, 8, -30], 50), extEstablishEnd: cam3(EXT, [-2, 5, 22], [6, 6, -30], 46),
    extLow: cam3(EXT, [-10, 1.6, 8], [0, 3, -30], 42),
  };
  return { crowd, vistas, lab, glass, ext, use, update, anchors, CAMS, labA, glA, exA, cards: cardsAll };
}
