// ===== sets.js — locations + hero prop for S02 "The Chess Machine That Beat Napoleon" =====
// HALL  : rococo palace gallery (Schönbrunn-style: cream/white walls, pastel panels, gold frames, parquet,
//         tall garden windows, chandeliers, mirrors), throne dais, courtier crowd.          origin (0,0,0)
// ROAD  : country road through rolling hills (the tour), wagon carrying the cabinet.        origin ROAD
// STUDY : Poe's writing room at night (desk, candle, books, window).                         origin STUDY
// TURK  : the cabinet automaton (doors, gear compartment, hidden-player space, magnets, lever, candle) +
//         chess board with lathe pieces. Lives in the hall at TURK_POS; a second copy rides the wagon.
export const ROAD = [0, 0, 200], STUDY = [60, 0, 0], TURK_POS = [0, 0, 0];

export function buildSets({ THREE, scene, core, P, TX, makeShaft }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const R = P.rng(202);
  const mat = P.mat;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 20, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const Sp = (g, r, m, x, y, z, sh = true) => mesh(g, new THREE.SphereGeometry(r, 24, 16), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const unlit = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const gold = M('#E2B13C', { metalness: .65, roughness: .3 });
  const brass = M('#C9A24A', { metalness: .8, roughness: .32 });
  const iron = M('#3E434B', { metalness: .7, roughness: .45 });

  // ---------- cards ----------
  const cardsAll = [];
  function person(parent, x, z, looks, { h = 1.7, mirror = false, y = 0 } = {}) {
    const m = card(h); parent.add(m); m.position.set(x, y, z);
    if (mirror) m.scale.x = -1;
    m.userData.base = new THREE.Vector3(x, y, z); m.userData.ph = R() * TAU; m.userData.looks = looks; m.hgt = h;
    m.setLook(looks.idle.join('|')); cardsAll.push(m); return m;
  }
  function faceCards(list, camPos) {
    const v = new THREE.Vector3();
    for (const m of list) { if (!m.visible) continue; m.getWorldPosition(v); const p = m.parent; const yaw = Math.atan2(camPos.x - v.x, camPos.z - v.z); m.rotation.y = yaw - (p && p.rotation ? p.rotation.y : 0); }
  }

  // =========================================================================================
  // HALL
  // =========================================================================================
  const hall = new THREE.Group(); hall.name = 'hall'; scene.add(hall);
  const HW = 8, HD = 13, HH = 7.6;
  // rococo wall panel texture (cream field, pastel-green panel, gold rocaille frame)
  const wallT = canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#F3EBDD'; g.fillRect(0, 0, w, h);
    const panel = (x, y, pw, ph, fill) => {
      g.fillStyle = fill; g.fillRect(x, y, pw, ph);
      g.strokeStyle = '#C99A3A'; g.lineWidth = 10; g.strokeRect(x, y, pw, ph);
      g.strokeStyle = '#8C6420'; g.lineWidth = 2.5; g.strokeRect(x - 5, y - 5, pw + 10, ph + 10);
      g.strokeStyle = '#E9C873'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, pw - 12, ph - 12);
      // corner rocaille curls
      g.strokeStyle = '#C99A3A'; g.lineWidth = 6;
      for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + pw, y, -1, 1], [x, y + ph, 1, -1], [x + pw, y + ph, -1, -1]]) { g.beginPath(); g.arc(cx + sx * 22, cy + sy * 22, 16, 0, TAU * .75); g.stroke(); }
      // top cartouche
      g.beginPath(); g.moveTo(x + pw / 2 - 50, y); g.quadraticCurveTo(x + pw / 2, y - 46, x + pw / 2 + 50, y); g.stroke();
    };
    panel(70, 140, w - 140, 560, '#9CCBB6');
    panel(90, 790, w - 180, 170, '#E9D2A8');
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 980, w, 44);
  }, [1, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: .85 });
  const parquetSet = TX.woodPlanks({ base: '#9A6A3C', base2: '#B98450' });
  const floorM = TX.applyTex(M('#fff'), parquetSet, { normalScale: .45, envMapIntensity: .9 });
  floorM.roughness = .45;
  {
    const floor = mesh(hall, new THREE.PlaneGeometry(HW * 2, HD * 2), floorM); floor.rotation.x = -PI / 2; TX.worldUV(floor, 1.6);
    const ceilT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#F6F0E4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#D8B060'; g.lineWidth = 8; g.strokeRect(40, 40, w - 80, h - 80); g.beginPath(); g.ellipse(w / 2, h / 2, 150, 110, 0, 0, TAU); g.stroke(); g.fillStyle = '#D7E6EE'; g.beginPath(); g.ellipse(w / 2, h / 2, 140, 100, 0, 0, TAU); g.fill(); });
    const ceil = mesh(hall, new THREE.PlaneGeometry(HW * 2, HD * 2), new THREE.MeshStandardMaterial({ map: ceilT, roughness: 1 })); ceil.rotation.x = PI / 2; ceil.position.y = HH;
    // walls: each bay is 2.6 m wide with its own panel (UV per bay)
    const bay = 2.6, bayX = HW * 2 / 6;
    const wallBay = (x, z, ry, w = bay) => { const m = mesh(hall, new THREE.PlaneGeometry(w, HH), wallM); m.position.set(x, HH / 2, z); m.rotation.y = ry; return m; };
    for (let x = -HW + bayX / 2; x < HW; x += bayX) { wallBay(x, -HD, 0, bayX); wallBay(x, HD, PI, bayX); }
    for (let z = -HD + bay / 2; z < HD; z += bay) wallBay(-HW, z, PI / 2);
    // right wall: tall windows between pilasters, painted garden vista behind
    const gardenT = canvasTex(1024, 512, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h * .55); sky.addColorStop(0, '#6FA6E0'); sky.addColorStop(1, '#CFE3F2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      g.fillStyle = '#F5F2EA'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(120 + i * 170, 70 + (i % 2) * 30, 70, 22, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#8FB46A'; g.fillRect(0, h * .55, w, h * .45);
      g.fillStyle = '#E8D9B0'; g.beginPath(); g.moveTo(w * .45, h); g.lineTo(w * .5, h * .56); g.lineTo(w * .55, h); g.fill();
      g.fillStyle = '#3F6B3A'; for (let i = 0; i < 14; i++) { const x = i * 76 + 20; g.beginPath(); g.moveTo(x, h * .56); g.lineTo(x + 26, h * .3); g.lineTo(x + 52, h * .56); g.fill(); }
      g.fillStyle = '#F0E4C8'; g.fillRect(w * .62, h * .36, 230, 60); g.fillStyle = '#D8C49A'; for (let i = 0; i < 9; i++) g.fillRect(w * .62 + 10 + i * 25, h * .38, 12, 36);
      g.fillStyle = '#5D8C4E'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(R() * w, h * .62 + R() * h * .35, 10 + R() * 18, 0, TAU); g.fill(); }
    });
    for (let z = -HD + bay / 2; z < HD; z += bay) {
      const frame = new THREE.Group(); frame.position.set(HW, 0, z); frame.rotation.y = -PI / 2; hall.add(frame);
      Bx(frame, bay, HH, .3, M('#F3EBDD'), 0, HH / 2, .15).material = wallM;
      const vista = mesh(frame, new THREE.PlaneGeometry(1.7, 4.2), new THREE.MeshBasicMaterial({ map: gardenT, toneMapped: false, color: '#ffffff' }), 0, 3.0, -.5, false);
      vista.userData.noOutline = true;
      // cut the window opening by covering the wall with 4 slabs instead of one
      frame.children[0].visible = false;
      Bx(frame, (bay - 1.7) / 2, HH, .3, M('#F3EBDD'), -(bay + 1.7) / 4, HH / 2, .15);
      Bx(frame, (bay - 1.7) / 2, HH, .3, M('#F3EBDD'), (bay + 1.7) / 4, HH / 2, .15);
      Bx(frame, 1.7, .9, .3, M('#F3EBDD'), 0, .45, .15); Bx(frame, 1.7, HH - 5.1, .3, M('#F3EBDD'), 0, 5.1 + (HH - 5.1) / 2, .15);
      Bx(frame, 1.82, .1, .36, gold, 0, .92, .15); Bx(frame, 1.82, .1, .36, gold, 0, 5.08, .15);
      for (const s of [-1, 1]) Bx(frame, .08, 4.2, .34, M('#FFFFFF'), s * .88, 3.0, .15);
      Bx(frame, .05, 4.1, .05, M('#FFFFFF'), 0, 3.0, .02); Bx(frame, 1.7, .05, .05, M('#FFFFFF'), 0, 3.6, .02);
      put(frame, P.curtains({ w: 2.3, h: 5.2, color: '#C04A5A', trim: '#E9C873', gather: .32 }), 0, 5.6, .32);
    }
    // gilded pilasters + cornice
    for (let x = -HW; x <= HW + .01; x += bayX) for (const z of [-HD + .12, HD - .12]) { Bx(hall, .34, HH, .2, M('#FFFFFF'), x, HH / 2, z); Bx(hall, .44, .3, .26, gold, x, HH - .5, z); }
    for (let z = -HD; z <= HD; z += bay) Bx(hall, .2, HH, .34, M('#FFFFFF'), -HW + .12, HH / 2, z);
    Bx(hall, HW * 2, .3, .4, M('#FFFFFF'), 0, HH - .15, -HD + .2); Bx(hall, HW * 2, .12, .45, gold, 0, HH - .36, -HD + .22);
    Bx(hall, .4, .3, HD * 2, M('#FFFFFF'), -HW + .2, HH - .15, 0); Bx(hall, .45, .12, HD * 2, gold, -HW + .22, HH - .36, 0);
    // mirrors on the left wall (bright, they read as light)
    const mirT = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#E8F0F6'); gr.addColorStop(.5, '#B8C8D6'); gr.addColorStop(1, '#DDE6EE'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 120); g.lineTo(140, 20); g.stroke(); g.beginPath(); g.moveTo(60, 220); g.lineTo(220, 60); g.stroke(); });
    for (let z = -HD + bay; z < HD - 1; z += bay * 2) {
      const mg = new THREE.Group(); mg.position.set(-HW + .06, 0, z); mg.rotation.y = PI / 2; hall.add(mg);
      Bx(mg, 1.5, 3.4, .08, gold, 0, 3.2, 0); mesh(mg, new THREE.PlaneGeometry(1.3, 3.2), new THREE.MeshStandardMaterial({ map: mirT, roughness: .1, metalness: .3 }), 0, 3.2, .05);
      put(mg, P.wallSconce({ arms: 2, color: P.PAL.gold || '#E2B13C' }), -1.0, 2.4, .05); put(mg, P.wallSconce({ arms: 2 }), 1.0, 2.4, .05);
      put(mg, P.table({ w: 1.1, d: .5, h: .85, cloth: false, items: false, wood: '#E9DCC0' }), 0, 0, .3);
    }
    // dais + throne at the far end
    const dais = Bx(hall, 5, .36, 3, M('#C04A5A', { roughness: .95 }), 0, .18, -HD + 2.2);
    Bx(hall, 5.3, .1, 3.2, gold, 0, .02, -HD + 2.2);
    const th = new THREE.Group(); th.position.set(0, .36, -HD + 2.0); hall.add(th);
    Bx(th, 1.2, .5, .9, gold, 0, .25, 0); Bx(th, 1.0, .14, .8, M('#86BDE2'), 0, .55, .05);
    Bx(th, 1.2, 2.0, .16, gold, 0, 1.1, -.4); Bx(th, .95, 1.6, .06, M('#86BDE2'), 0, 1.15, -.31);
    Sp(th, .14, gold, 0, 2.25, -.4); for (const s of [-1, 1]) Bx(th, .14, .55, .8, gold, s * .58, .7, 0);
    put(hall, P.curtains({ w: 4.4, h: 6.6, color: '#C04A5A', trim: '#E9C873', gather: .25 }), 0, 7.1, -HD + .35);
    for (const x of [-3.6, 3.6]) put(hall, P.pottedPlant({ kind: 'topiary', size: 1.0, pot: '#F3EBDD' }), x, 0, -HD + 2.2);
    // chandeliers + rug + side furniture
    for (const z of [-7, -1, 5]) put(hall, P.chandelier({ radius: 1.1, drop: 2.6, color: '#E2B13C', light: false }), 0, HH, z);
    put(hall, P.rug({ w: 5.2, d: 7.0, colors: ['#3E6FA8', '#C04A5A', '#E9C873', '#F3EBDD'] }), 0, .005, -.5);
    for (const [x, z] of [[-6.4, -4], [-6.4, 3], [6.2, -6], [6.2, 6]]) put(hall, P.chair({ wood: '#E9DCC0', cushion: '#86BDE2' }), x, 0, z, x < 0 ? PI / 2 : -PI / 2);
    put(hall, P.paintingFrame({ w: 1.8, h: 1.3, subject: 'landscape' }), -4.2, 4.4, -HD + .15);
    put(hall, P.paintingFrame({ w: 1.8, h: 1.3, subject: 'portrait' }), 4.2, 4.4, -HD + .15);
    // light shafts from the garden windows
    const sd = new THREE.Vector3(-12, -9, -3).normalize();
    for (let z = -HD + 1.3; z < HD; z += 5.2) hall.add(makeShaft({ from: [HW - .3, 4.6, z], dir: sd.toArray(), length: 12, w0: 1.4, w1: 3.0, color: '#FFE2A8', intensity: .16, seed: z }));
  }
  // ---- crowd (courtiers around the cabinet) ----
  const crowd = new THREE.Group(); crowd.name = 'crowd'; hall.add(crowd);
  {
    const L = (role, a = 'neutral', b = 'idle', happy = 'happy', hp = 'idle', sh = 'shocked', sp = 'cheeks', laugh = 'laugh', lp = 'laugh') =>
      ({ idle: [role, a, b], happy: [role, happy, hp], shocked: [role, sh, sp], laugh: [role, laugh, lp], clap: [role, 'happy', 'laugh'] });
    const C1 = [L('court1'), L('court2', 'happy'), L('court3', 'smug', 'hips'), L('court2', 'neutral', 'idle'), L('court1', 'happy', 'gesture'), L('court3'), L('court2', 'smug'), L('court1', 'neutral', 'think')];
    const spots = [[-2.2, -1.6], [-2.8, -.4], [-2.5, .9], [-3.3, 1.9], [2.2, -1.5], [2.8, -.3], [2.6, 1.0], [3.4, 2.0], [-1.4, -2.6], [1.3, -2.7], [-4.2, -2.4], [4.1, -2.6], [-4.6, .4], [4.6, .5], [-3.4, -3.2], [3.2, -3.4], [-5.4, -1.2], [5.3, -1.0], [-1.9, 2.6], [2.0, 2.7]];
    spots.forEach(([x, z], i) => person(crowd, x, z, C1[i % C1.length], { h: 1.6 + R() * .18, mirror: x > 0 ? R() < .7 : R() < .3 }));
    crowd.userData.list = crowd.children.slice();
    crowd.userData.schedule = [[0, 'idle']]; crowd.userData.mode = null;
    crowd.setMode = (m) => { crowd.userData.mode = m; };
    crowd.face = (p) => faceCards(crowd.userData.list, p);
    crowd.userData.update = (t) => {
      let mode = crowd.userData.mode; if (!mode) { mode = 'idle'; for (const [t0, m] of crowd.userData.schedule) if (t >= t0) mode = m; }
      for (const m of crowd.userData.list) {
        // staggered reactions: each courtier reacts up to ~.45 s late; plus sparse blinks
        let pm = crowd.userData.mode, tcd = 9; if (!pm) { const tl = t - m.userData.ph * .07; pm = 'idle'; for (const [t0, mm] of crowd.userData.schedule) if (tl >= t0) { if (mm !== pm) tcd = tl - t0; pm = mm; } }
        const lk = (m.userData.looks[pm] || m.userData.looks.idle).slice(); const blink = pm !== 'laugh' && ((t + m.userData.ph * 1.7) % 3.1) < .1;
        if (blink) { while (lk.length < 5) lk.push(''); lk[4] = 'closed'; } m.setLook(lk.join('|'));
        const b = m.userData.base, ph = m.userData.ph, H = m.hgt;
        // v3 alive pass: snap reaction with squash/overshoot on each (staggered) mood change, hop on shock,
        // bounce on joy, slow weight shifts + 'chatting' lean toward the neighbour while idle
        let bob = pm === 'laugh' || pm === 'clap' ? Math.abs(Math.sin(t * 9 + ph)) * .03 * H : Math.sin(t * 1.7 + ph) * .01 * H;
        let rz = (pm === 'shocked' ? .04 : .02) * Math.sin(t * 2.3 + ph) + .03 * Math.sin(t * .42 + ph * 3.1);
        let sx = 1, sy = 1 + .014 * Math.sin(t * 2.1 + ph * 2);
        if (tcd < .5) { const a = .09 * Math.exp(-tcd * 10) * Math.cos(tcd * 26); sy *= 1 + a; sx *= 1 - a * .8;
          if (pm === 'shocked' && tcd < .3) bob += H * .07 * 4 * (tcd / .3) * (1 - tcd / .3);
          if (pm === 'happy') bob += H * .025 * Math.exp(-tcd * 6) * Math.abs(Math.sin(tcd * 14));
          rz += (ph % 2 > 1 ? 1 : -1) * .07 * Math.exp(-tcd * 7) * Math.sin(tcd * 18); }
        if (pm === 'idle') rz += .05 * Math.max(0, Math.sin(t * .55 + ph * 4.3)) ** 3 * (b.x > 0 ? 1 : -1);
        m.position.set(b.x, b.y + bob, b.z); m.rotation.z = rz;
        m.scale.y = sy; m.scale.x = Math.sign(m.scale.x || 1) * Math.abs(m.userData.sx0 ?? (m.userData.sx0 = Math.abs(m.scale.x))) * sx;
      }
    };
  }

  // =========================================================================================
  // THE TURK (cabinet automaton) — local units metres, front (doors) faces +Z, figure sits behind (-Z)
  // =========================================================================================
  const CW = 1.2, CD = .62, CH = .78, LEGH = .08;            // cabinet body w/d/h, casters
  const BOARD = .48, SQ = BOARD / 8;
  const TOP = LEGH + CH;                                      // top surface height (board sits on it)
  const cabWood = M('#7A4A26', { roughness: .55 }), cabDark = M('#4E2E18', { roughness: .6 });
  const trimM = M('#D6A84A', { metalness: .6, roughness: .32 });
  const velvet = M('#7A1F2A', { roughness: 1 }), inner = M('#3A2414', { roughness: .9 });
  const doorT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7A4A26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4E2E18'; g.lineWidth = 6;
    for (let i = 0; i < 9; i++) { g.globalAlpha = .25; g.beginPath(); g.moveTo(0, i * 30 + 10); g.bezierCurveTo(w * .3, i * 30 + 20, w * .6, i * 30, w, i * 30 + 12); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = '#D6A84A'; g.lineWidth = 9; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 3; g.strokeRect(36, 36, w - 72, h - 72);
    g.fillStyle = '#D6A84A'; g.beginPath(); g.arc(w / 2, h / 2, 18, 0, TAU); g.fill(); });
  const doorM = new THREE.MeshStandardMaterial({ map: doorT, roughness: .55 });
  const boardT = canvasTex(512, 512, (g, w, h) => { const s = w / 8; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#5A3420' : '#E9D6AE'; g.fillRect(i * s, j * s, s, s); } });
  const boardM = new THREE.MeshStandardMaterial({ map: boardT, roughness: .35 });
  const pieceW = M('#F4EAD2', { roughness: .35 }), pieceB = M('#8E2430', { roughness: .35 });
  // gear geometry
  const gearGeo = (r, teeth, th = .012) => {
    const s = new THREE.Shape(), n = teeth * 4;
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = (i % 4 < 2) ? r : r * .84; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) s.moveTo(x, y); else s.lineTo(x, y); }
    const hole = new THREE.Path(); hole.absarc(0, 0, r * .22, 0, TAU, true); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false });
  };
  // chess piece profiles (lathe), heights ~ .05-.085
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 18);
  const PIECE_GEO = {
    p: lathe([[0, 0], [.016, 0], [.016, .004], [.011, .008], [.007, .022], [.009, .026], [.006, .028], [.009, .034], [.008, .040], [.004, .044], [0, .045]]),
    r: lathe([[0, 0], [.018, 0], [.018, .005], [.012, .01], [.011, .04], [.015, .044], [.015, .054], [0, .054]]),
    n: lathe([[0, 0], [.018, 0], [.018, .005], [.012, .01], [.009, .03], [.012, .034], [0, .036]]),
    b: lathe([[0, 0], [.017, 0], [.017, .005], [.011, .01], [.007, .04], [.01, .044], [.006, .048], [.01, .058], [.006, .068], [.002, .072], [0, .074]]),
    q: lathe([[0, 0], [.019, 0], [.019, .005], [.012, .01], [.008, .05], [.013, .056], [.009, .06], [.014, .07], [.012, .076], [.005, .08], [0, .084]]),
    k: lathe([[0, 0], [.019, 0], [.019, .005], [.012, .01], [.008, .052], [.013, .058], [.009, .062], [.013, .074], [0, .076]]),
  };
  function makePiece(type, white) {
    const g = new THREE.Group(); const m = white ? pieceW : pieceB;
    mesh(g, PIECE_GEO[type], m, 0, 0, 0);
    if (type === 'n') { const h = mesh(g, new THREE.BoxGeometry(.012, .03, .03), m, 0, .046, .004); h.rotation.x = -.35; mesh(g, new THREE.BoxGeometry(.011, .014, .02), m, 0, .052, .022); }
    if (type === 'k') { mesh(g, new THREE.BoxGeometry(.004, .018, .004), m, 0, .085, 0); mesh(g, new THREE.BoxGeometry(.012, .004, .004), m, 0, .087, 0); }
    if (type === 'r') for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; mesh(g, new THREE.BoxGeometry(.008, .008, .008), m, Math.cos(a) * .011, .058, Math.sin(a) * .011); }
    g.userData.type = type; g.userData.white = white;
    return g;
  }

  function makeTurk() {
    const T = new THREE.Group(); T.name = 'turk';
    const body = new THREE.Group(); T.add(body);
    // casters
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { Cy(body, .03, .025, LEGH, brass, sx * (CW / 2 - .06), LEGH / 2, sz * (CD / 2 - .06), 12); }
    // shell panels (separately so the front/sides can be removed for cutaways)
    const shell = {};
    shell.bottom = Bx(body, CW, .03, CD, cabWood, 0, LEGH + .015, 0);
    shell.back = Bx(body, CW, CH, .03, cabWood, 0, LEGH + CH / 2, -CD / 2 + .015);
    shell.left = Bx(body, .03, CH, CD, cabWood, -CW / 2 + .015, LEGH + CH / 2, 0);
    shell.right = Bx(body, .03, CH, CD, cabWood, CW / 2 - .015, LEGH + CH / 2, 0);
    shell.top = Bx(body, CW + .06, .04, CD + .06, cabDark, 0, TOP - .02, 0);
    shell.ceil = Bx(body, CW - .06, .01, CD - .06, inner, 0, TOP - .045, 0);
    // gold trims
    for (const y of [LEGH + .03, TOP - .045]) { Bx(body, CW + .02, .025, .02, trimM, 0, y, CD / 2 + .005); }
    // front: frame (stiles + drawer rail) + 3 doors + drawer
    const front = new THREE.Group(); body.add(front); shell.front = front;
    const FY0 = LEGH + .16, FY1 = TOP - .05, FH = FY1 - FY0;   // door band
    Bx(front, .04, CH, .03, cabWood, -CW / 2 + .02, LEGH + CH / 2, CD / 2 - .015);
    Bx(front, .04, CH, .03, cabWood, CW / 2 - .02, LEGH + CH / 2, CD / 2 - .015);
    Bx(front, .03, FH, .03, cabWood, -.2, FY0 + FH / 2, CD / 2 - .015);
    Bx(front, CW, .03, .03, cabWood, 0, FY0 - .015, CD / 2 - .015);
    const drawer = Bx(front, CW - .08, .12, .03, doorM, 0, LEGH + .085, CD / 2 - .015);
    const knobD = Sp(front, .014, trimM, 0, LEGH + .085, CD / 2 + .01);
    const doors = [];
    const mkDoor = (x0, w, hingeLeft) => {
      const piv = new THREE.Group(); piv.position.set(x0, FY0, CD / 2); front.add(piv);
      const d = Bx(piv, w, FH, .022, doorM, hingeLeft ? w / 2 : -w / 2, FH / 2, .0);
      Sp(piv, .012, trimM, hingeLeft ? w - .03 : -w + .03, FH / 2, .016);
      piv.userData.sign = hingeLeft ? -1 : 1; doors.push(piv); return piv;
    };
    mkDoor(-CW / 2 + .04, .38, true);                 // door 0: machinery compartment (left)
    mkDoor(-.185, .39, true);                         // door 1: right compartment, left leaf
    mkDoor(CW / 2 - .04, .38, false);                 // door 2: right compartment, right leaf
    // back door behind the machinery (for the candle trick)
    const backDoor = new THREE.Group(); backDoor.position.set(-CW / 2 + .04, FY0, -CD / 2 - .002); body.add(backDoor);
    Bx(backDoor, .38, FH, .02, doorM, .19, FH / 2, 0); shell.backDoor = backDoor;
    // interior: partition, machinery (gears), velvet right compartment
    Bx(body, .02, CH - .06, CD - .06, inner, -.2, LEGH + CH / 2, 0);
    Bx(body, .38, .01, CD - .06, inner, -.4, FY0 + .005, 0);
    const vel = Bx(body, .76, .01, CD - .06, velvet, .19, FY0 + .005, 0);
    const backIn = Bx(body, CW - .06, CH - .06, .01, inner, 0, LEGH + CH / 2, -CD / 2 + .035);
    const gears = [];
    const gearSpec = [[-.47, .52, .07, 14], [-.33, .58, .05, 10], [-.4, .38, .06, 12], [-.28, .42, .04, 9], [-.5, .74, .045, 9], [-.34, .73, .06, 12], [-.25, .3, .035, 8]];
    gearSpec.forEach(([x, y, r, n], i) => { const gm = new THREE.Mesh(gearGeo(r, n), i % 2 ? brass : M('#B8862E', { metalness: .75, roughness: .35 })); gm.position.set(x, y, -.05 + (i % 3) * .06); gm.castShadow = true; body.add(gm); gm.userData.dir = i % 2 ? -1 : 1; gm.userData.r = r; gears.push(gm);
      Cy(body, .006, .006, .1, iron, x, y, -.04, 8).rotation.x = PI / 2; });
    
    // hidden player's sliding seat + rails, candle, lever, magnets
    const rails = new THREE.Group(); body.add(rails);
    for (const z of [-.12, .12]) { const r = Cy(rails, .008, .008, CW - .1, iron, 0, FY0 + .02, z, 8); r.rotation.z = PI / 2; }
    const seat = new THREE.Group(); seat.position.set(.2, FY0 + .03, 0); body.add(seat);
    Bx(seat, .2, .04, .26, M('#6B4226'), 0, .02, 0); Bx(seat, .18, .03, .2, velvet, 0, .055, 0);
    const candleG = P.candle({ h: .07, r: .012, flame: true, seed: 5 }); candleG.position.set(.42, FY0 + .01, .14); body.add(candleG);
    const candleL = new THREE.PointLight('#FFB050', 0, 1.6, 1.4); candleL.position.set(.42, FY0 + .12, .14); body.add(candleL);
    // lever (pantograph): grip inside -> rod back + up through the seat box to the figure's arm
    const lever = new THREE.Group(); body.add(lever);
    const lv1 = Cy(lever, .007, .007, .3, brass, 0, 0, 0, 8); const lv2 = Cy(lever, .007, .007, .5, brass, 0, 0, 0, 8); const lv3 = Cy(lever, .007, .007, .45, brass, 0, 0, 0, 8);
    const grip = Sp(lever, .02, M('#3A2A1A'), 0, 0, 0);
    const rodBetween = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.y = d.length() / m.geometry.parameters.height; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
    const setLever = (k) => {   // k 0..1 push
      const g0 = new THREE.Vector3(.12 + .06 * k, .5 + .04 * k, .02), p1 = new THREE.Vector3(.05, .62, -.2), p2 = new THREE.Vector3(.02, TOP - .06, -.24), p3 = new THREE.Vector3(.04 + .1 * k, TOP + .35, -CD / 2 - .2);
      grip.position.copy(g0); rodBetween(lv1, g0, p1); rodBetween(lv2, p1, p2); rodBetween(lv3, p2, p3);
    };
    setLever(0);
    const magnets = new THREE.Group(); body.add(magnets);
    const mag = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const g = new THREE.Group(); g.position.set((i - 3.5) * SQ, TOP - .05, (j - 3.5) * SQ); magnets.add(g);
      const th = Cy(g, .0012, .0012, .06, M('#2A2A2A'), 0, -.03, 0, 4); th.castShadow = false;
      const dsk = Cy(g, .011, .011, .005, iron, 0, -.06, 0, 16); g.userData.disc = dsk; g.userData.thread = th; mag.push(g);
    }
    // seat box behind + figure platform (legs of the figure card hidden by it)
    const seatBox = new THREE.Group(); body.add(seatBox);
    Bx(seatBox, .62, .52, .34, cabWood, 0, TOP - .26 + .08, -CD / 2 - .17);
    Bx(seatBox, .66, .04, .38, cabDark, 0, TOP + .08, -CD / 2 - .17);
    // board on top
    const board = new THREE.Group(); board.position.set(0, TOP, 0); T.add(board);
    Bx(board, BOARD + .04, .012, BOARD + .04, M('#3A2414'), 0, .006, 0);
    mesh(board, new THREE.PlaneGeometry(BOARD, BOARD), boardM, 0, .0125, 0).rotation.x = -PI / 2;
    // pieces (a mid-game position) — square (file 0..7 = x left->right from the front, rank 0..7 = z back->front)
    const sqPos = (f, r) => new THREE.Vector3((f - 3.5) * SQ, .013, (r - 3.5) * SQ);
    const LAYOUT = [
      ['r', 0, 0, 0], ['k', 0, 4, 0], ['b', 0, 2, 1], ['q', 0, 3, 1], ['n', 0, 5, 2], ['r', 0, 7, 0], ['p', 0, 0, 1], ['p', 0, 1, 1], ['p', 0, 5, 1], ['p', 0, 6, 1], ['p', 0, 7, 2], ['p', 0, 4, 3],
      ['r', 1, 0, 7], ['k', 1, 6, 7], ['q', 1, 3, 6], ['b', 1, 2, 5], ['n', 1, 2, 4], ['r', 1, 5, 7], ['p', 1, 0, 6], ['p', 1, 1, 5], ['p', 1, 5, 6], ['p', 1, 6, 6], ['p', 1, 7, 6], ['p', 1, 3, 4],
    ];   // color 0 = dark (Turk's side, back), 1 = ivory (opponent's side, front)
    const pieces = LAYOUT.map(([tp, wcol, f, r]) => { const p = makePiece(tp, !!wcol); p.userData.home = sqPos(f, r); p.userData.sq = [f, r]; p.position.copy(p.userData.home); board.add(p); return p; });
    // figure card (sits on the seat box behind the board)
    const fig = card(1.62); fig.hgt = 1.62; fig.name = 'turkFig'; fig.role = 'turk'; T.add(fig); fig.position.set(0, TOP - .4, -CD / 2 - .2);
    fig.userData.base = fig.position.clone();
    // lights
    // API
    const api = {
      group: T, body, shell, doors, backDoor, gears, seat, candleG, candleL, lever, setLever, magnets, mag, board, pieces, fig, sqPos, drawer, knobD,
      TOP, CW, CD, CH, LEGH, FY0, FY1, SQ, BOARD,
      reset() {
        doors.forEach(d => d.rotation.y = 0); backDoor.rotation.y = 0;
        for (const k of ['front', 'right', 'left', 'top', 'back']) shell[k].visible = true; shell.front.children.forEach(ch => ch.visible = true);
        candleG.position.set(.42, FY0 + .01, .14); candleL.position.set(.42, FY0 + .12, .14); magnets.visible = false; lever.visible = false; seat.visible = true; candleG.visible = false; candleL.intensity = 0; seatBox.visible = true;
        pieces.forEach(p => { p.visible = true; p.position.copy(p.userData.home); p.rotation.set(0, 0, 0); });
        mag.forEach(g => { g.userData.disc.position.y = -.06; g.userData.thread.scale.y = 1; g.userData.thread.position.y = -.03; });
        setLever(0); fig.visible = true;
      },
      openDoor(i, k) { if (i === 'back') backDoor.rotation.y = k * 1.9; else doors[i].rotation.y = doors[i].userData.sign * k * (i === 1 ? 1.45 : 2.5); },
      spinGears(t, rate = 1) { gears.forEach(g => { g.rotation.z = t * rate * g.userData.dir * .12 / g.userData.r; }); },
      cutaway(on) { shell.front.visible = !on; },
      magnetPull(f, r, k) { const g = mag[f * 8 + r]; if (!g) return; const y = -.06 + .045 * k; g.userData.disc.position.y = y; g.userData.thread.scale.y = Math.max(.05, -y / .06); g.userData.thread.position.y = y / 2; },
    };
    return api;
  }
  const turk = makeTurk(); hall.add(turk.group); turk.group.position.set(...TURK_POS);

  // =========================================================================================
  // ROAD (tour)
  // =========================================================================================
  const road = new THREE.Group(); road.name = 'road'; road.position.set(...ROAD); scene.add(road);
  const roadA = {};
  {
    const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F5FD0'); gr.addColorStop(.38, '#4F92EA'); gr.addColorStop(.56, '#9CC8F4'); gr.addColorStop(.7, '#FFD49A'); gr.addColorStop(1, '#FFE7B8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const sky = mesh(road, new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false); sky.userData.noOutline = true;
    // v3: low-poly cumulus clouds (flat-shaded icospheres, ink outlined) so the exterior sky is never an empty gradient
    { const cm = new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 1, emissive: '#C8D8F0', emissiveIntensity: .35 });
      for (let i = 0; i < 9; i++) { const c = new THREE.Group(); const n = 3 + (i % 3);
        for (let j = 0; j < n; j++) { const r = 2.2 + ((i * 7 + j * 3) % 5) * .5; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cm); b.position.set((j - n / 2) * r * 1.1, (j % 2) * r * .45, 0); b.scale.y = .72; c.add(b); }
        const a = -1.2 + i * .32 + ((i * 13) % 5) * .05, d = 70 + (i % 4) * 14; c.position.set(Math.sin(a) * d, 14 + (i % 3) * 5, -Math.cos(a) * d); c.lookAt(0, c.position.y, 0); road.add(c); } }
    const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7DAF4E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = R() < .5 ? '#6E9F42' : '#8DBE5A'; g.fillRect(R() * w, R() * h, 3, 8); } }, [30, 30]);
    const ground = mesh(road, new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 })); ground.rotation.x = -PI / 2;
    const dirtT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#C9A26A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? '#B48D58' : '#D8B67E'; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 4, 0, TAU); g.fill(); } g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(w * .25, 0, 14, h); g.fillRect(w * .7, 0, 14, h); }, [1, 20]);
    const rd = mesh(road, new THREE.PlaneGeometry(4, 300), new THREE.MeshStandardMaterial({ map: dirtT, roughness: 1 }), 0, .01, -100); rd.rotation.x = -PI / 2;
    // hills
    const hillM = new THREE.MeshStandardMaterial({ color: '#6FA34A', roughness: 1 }), hillM2 = new THREE.MeshStandardMaterial({ color: '#86B85C', roughness: 1 });
    // low-poly hill layers (flat-shaded facets match the low-poly cast); colour fades toward the dusk sky with distance
    const flatM = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true });
    const LAY = [{ n: 16, d0: 26, d1: 60, r0: 8, r1: 16, c: ['#5F9A3E', '#76AE4C'] }, { n: 16, d0: 60, d1: 110, r0: 14, r1: 26, c: ['#6F9A6A', '#83A870'] }, { n: 14, d0: 110, d1: 170, r0: 22, r1: 40, c: ['#8E95B8', '#A3A5C4'] }];
    for (const L of LAY) { const ms = L.c.map(flatM); for (let i = 0; i < L.n; i++) { const ang = (i + R() * .6) / L.n * TAU, d = L.d0 + R() * (L.d1 - L.d0), x = Math.cos(ang) * d, z = -20 + Math.sin(ang) * d, r = L.r0 + R() * (L.r1 - L.r0);
      if (Math.abs(x) < r + 6) continue; const h = mesh(road, new THREE.IcosahedronGeometry(r, 1), ms[i % 2], x, -r * .12, z); h.scale.y = .5; h.rotation.y = R() * TAU; } }
    void hillM; void hillM2;
    // roadside bushes + flower dots (foreground depth layers for the tracking shot)
    const bushM = [flatM('#3E7A34'), flatM('#4F8F3A'), flatM('#2F6A2C')], flowerM = [M('#F2D04A'), M('#E86A6A'), M('#F4F1EA')];
    for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (2.4 + R() * 3.2), z = 8 - i * 1.6 - R(), r = .35 + R() * .5; const b = mesh(road, new THREE.IcosahedronGeometry(r, 0), bushM[i % 3], x, r * .55, z); b.scale.y = .75; b.rotation.y = R() * TAU;
      if (i % 3 === 0) for (let j = 0; j < 4; j++) mesh(road, new THREE.IcosahedronGeometry(.07, 0), flowerM[(i + j) % 3], x + (R() - .5) * 1.2, .08, z + (R() - .5) * 1.2); }
    // trees
    const trunkM = M('#6B4226'), leafA = new THREE.MeshStandardMaterial({ color: '#3F7F3A', roughness: 1, flatShading: true }), leafB = new THREE.MeshStandardMaterial({ color: '#5A9A44', roughness: 1, flatShading: true });
    const tree = (x, z, s = 1) => { const g = new THREE.Group(); Cy(g, .12, .18, 1.6, trunkM, 0, .8, 0, 8); const a = mesh(g, new THREE.IcosahedronGeometry(1.15, 0), leafA, 0, 2.3, 0); a.scale.set(1, 1.2, 1); mesh(g, new THREE.IcosahedronGeometry(.8, 0), leafB, .45, 2.85, .2); put(road, g, x, 0, z, R() * TAU, s); };
    for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1; tree(side * (4 + R() * 12), 10 - i * 4.5 - R() * 2, .8 + R() * .7); }
    // town on the horizon (a few houses + church spire)
    const houseCols = ['#F0E0C0', '#E8C8A0', '#F3EBDD', '#D9B48A'];
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const w = 3 + R() * 2; Bx(g, w, 3 + R() * 2, 3, M(houseCols[i % 4]), 0, 2, 0); const roof = mesh(g, new THREE.ConeGeometry(w * .8, 2.2, 4), M('#B5543A'), 0, 4.9, 0); roof.rotation.y = PI / 4; put(road, g, -14 + i * 4.2, 0, -120 - R() * 6); }
    { const g = new THREE.Group(); Bx(g, 3, 10, 3, M('#F3EBDD'), 0, 5, 0); mesh(g, new THREE.ConeGeometry(2, 6, 8), M('#4E7A6A'), 0, 13, 0); put(road, g, 8, 0, -128); }
    // signpost
    const sp = new THREE.Group(); put(road, sp, 2.6, 0, -6, -.3);
    Cy(sp, .06, .07, 2.6, M('#7A4E2D'), 0, 1.3, 0, 8);
    const sign = (txt, y, dir, col) => { const t = canvasTex(256, 64, (g, w, h) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(w - 32, 0); g.lineTo(w, h / 2); g.lineTo(w - 32, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#3A2414'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#2A1A10'; g.font = 'bold 38px Georgia, serif'; g.fillText(txt, 18, 46); });
      const m = mesh(sp, new THREE.BoxGeometry(.95, .24, .04), [M('#7A4E2D'), M('#7A4E2D'), M('#7A4E2D'), M('#7A4E2D'), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })], dir * .42, y, 0); m.rotation.y = dir < 0 ? PI : 0; };
    sign('PARIS', 2.25, 1, '#E8D6AE'); sign('LONDON', 1.92, -1, '#E8D6AE'); sign('VIENNA', 1.6, 1, '#E8D6AE');
    // wagon with a copy of the cabinet (simple)
    const wagon = new THREE.Group(); road.add(wagon); roadA.wagon = wagon;
    Bx(wagon, 1.7, .12, 2.6, M('#8A5A33'), 0, .75, 0); for (const s of [-1, 1]) Bx(wagon, .06, .3, 2.6, M('#7A4E2D'), s * .82, .95, 0);
    const wheels = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(sx * .95, .5, sz * .9); wagon.add(wg); const tor = mesh(wg, new THREE.TorusGeometry(.45, .05, 8, 24), M('#4E2E18'), 0, 0, 0); tor.rotation.y = PI / 2;
      for (let i = 0; i < 6; i++) { const sp2 = Cy(wg, .02, .02, .9, M('#7A4E2D'), 0, 0, 0, 6); sp2.rotation.x = i / 6 * PI; } wheels.push(wg); }
    roadA.wheels = wheels;
    const cab = new THREE.Group(); cab.position.set(0, .81, .1); wagon.add(cab);
    Bx(cab, 1.2, .8, .62, cabWood, 0, .4, 0); Bx(cab, 1.26, .04, .68, cabDark, 0, .82, 0);
    for (const x of [-.39, 0, .39]) Bx(cab, .36, .5, .02, doorM, x, .45, .32);
    Bx(cab, .62, .5, .34, cabWood, 0, 1.0, -.48);
    // rope straps
    for (const x of [-.45, .45]) Bx(cab, .03, .9, .66, M('#C9A26A'), x, .42, 0);
    roadA.turkCard = card(1.5); roadA.turkCard.hgt = 1.5; cab.add(roadA.turkCard); roadA.turkCard.position.set(0, .9, -.5);
    roadA.driver = card(1.6); roadA.driver.hgt = 1.6; wagon.add(roadA.driver); roadA.driver.position.set(0, .8, 1.15);
    // a little horse card in front (simple SVG drawn here as canvas)
    const horseT = canvasTex(512, 512, (g, w, h) => {
      g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#191919'; g.lineWidth = 12;
      g.fillStyle = '#B9814A';
      g.beginPath(); g.ellipse(250, 260, 150, 80, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(370, 230); g.quadraticCurveTo(420, 120, 440, 90); g.lineTo(500, 120); g.quadraticCurveTo(470, 170, 420, 260); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#5A3A22'; g.beginPath(); g.moveTo(380, 200); g.quadraticCurveTo(400, 120, 430, 96); g.lineTo(415, 160); g.closePath(); g.fill();
      g.fillStyle = '#191919'; g.beginPath(); g.arc(462, 118, 9, 0, TAU); g.fill();
      for (const x of [150, 200, 300, 350]) { g.beginPath(); g.moveTo(x, 320); g.lineTo(x + (x % 100 ? 6 : -6), 470); g.stroke(); g.fillStyle = '#2A1A10'; g.fillRect(x - 14, 462, 30, 18); }
      g.strokeStyle = '#5A3A22'; g.lineWidth = 16; g.beginPath(); g.moveTo(102, 240); g.quadraticCurveTo(60, 300, 80, 380); g.stroke();
    });
    const horse = mesh(wagon, new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: horseT, transparent: true, alphaTest: .05, side: THREE.DoubleSide, toneMapped: false }), 0, .95, 2.6); horse.rotation.y = PI / 2; horse.userData.noOutline = true; roadA.horse = horse;
  }

  // =========================================================================================
  // STUDY (Poe, night)
  // =========================================================================================
  const study = new THREE.Group(); study.name = 'study'; study.position.set(...STUDY); scene.add(study);
  const studyA = {};
  {
    const papT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3E5A4A'; g.fillRect(0, 0, w, h); g.fillStyle = '#4A6A56'; for (let y = 0; y < h; y += 64) for (let x = (y / 64 % 2) * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x + 16, y + 6); g.lineTo(x + 26, y + 32); g.lineTo(x + 16, y + 58); g.lineTo(x + 6, y + 32); g.fill(); } }, [2, 1]);
    const wm = new THREE.MeshStandardMaterial({ map: papT, roughness: .95 });
    const fl = mesh(study, new THREE.PlaneGeometry(6, 6), TX.applyTex(M('#fff'), TX.woodPlanks({ base: '#5A3A22', base2: '#6E4A2E' }), { normalScale: .5 })); fl.rotation.x = -PI / 2; TX.worldUV(fl, 1.4);
    const bw = mesh(study, new THREE.PlaneGeometry(6, 3.4), wm, 0, 1.7, -2.5); const lw = mesh(study, new THREE.PlaneGeometry(6, 3.4), wm, -2.6, 1.7, 0); lw.rotation.y = PI / 2;
    const rw = mesh(study, new THREE.PlaneGeometry(6, 3.4), wm, 2.6, 1.7, 0); rw.rotation.y = -PI / 2;
    Bx(study, 6, .14, .06, M('#2E2018'), 0, .07, -2.47);
    // window with a night sky + moon
    const nightT = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224A'); gr.addColorStop(1, '#3A4E86'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFF4C8'; g.beginPath(); g.arc(180, 80, 30, 0, TAU); g.fill(); g.fillStyle = '#16224A'; g.beginPath(); g.arc(166, 72, 28, 0, TAU); g.fill();
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h * .7, 2, 2); g.fillStyle = '#0E1530'; for (let i = 0; i < 6; i++) g.fillRect(i * 44, h - 80 - R() * 60, 40, 200); });
    mesh(study, new THREE.PlaneGeometry(1.0, 1.5), new THREE.MeshBasicMaterial({ map: nightT, toneMapped: false }), 1.1, 1.75, -2.48, false).userData.noOutline = true;
    for (const [w, h, x, y] of [[1.16, .08, 1.1, 2.54], [1.16, .08, 1.1, .96], [.08, 1.6, .54, 1.75], [.08, 1.6, 1.66, 1.75], [.04, 1.5, 1.1, 1.75], [1.0, .04, 1.1, 1.75]]) Bx(study, w, h, .08, M('#E8DCC0'), x, y, -2.46);
    put(study, P.curtains({ w: 1.5, h: 2.0, color: '#7A1F2A', gather: .35 }), 1.1, 2.75, -2.38);
    put(study, P.bookshelf({ w: 1.5, h: 2.4 }), -1.5, 0, -2.25);
    // desk + paper + quill + candle lamp
    const desk = new THREE.Group(); put(study, desk, 0, 0, -.6);
    Bx(desk, 1.6, .06, .8, M('#6B4226'), 0, .76, 0); Bx(desk, 1.56, .7, .74, M('#5A3620'), 0, .38, 0);
    const sketchT = canvasTex(512, 640, (g, w, h) => {
      g.fillStyle = '#F2E8CE'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#2A1E14'; g.fillStyle = '#2A1E14'; g.lineWidth = 3;
      for (let y = 40; y < 200; y += 26) { g.beginPath(); g.moveTo(40, y); for (let x = 40; x < w - 40; x += 14) g.lineTo(x, y + Math.sin(x * .3 + y) * 2.5); g.stroke(); }
      // sketch: cabinet with a crouching man inside + arrow
      g.lineWidth = 6; g.strokeRect(110, 300, 300, 200); g.beginPath(); g.moveTo(210, 300); g.lineTo(210, 500); g.stroke();
      g.beginPath(); g.arc(310, 380, 34, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(310, 414); g.quadraticCurveTo(270, 450, 250, 490); g.moveTo(300, 430); g.lineTo(360, 470); g.stroke();
      g.strokeRect(150, 280, 220, 20); g.beginPath(); g.ellipse(260, 240, 30, 36, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(230, 210); g.quadraticCurveTo(260, 180, 290, 210); g.stroke();
      g.lineWidth = 7; g.strokeStyle = '#A3202A'; g.beginPath(); g.moveTo(440, 300); g.quadraticCurveTo(470, 360, 380, 380); g.stroke(); g.beginPath(); g.moveTo(380, 380); g.lineTo(404, 364); g.moveTo(380, 380); g.lineTo(400, 398); g.stroke();
      g.font = 'italic bold 64px Georgia, serif'; g.fillStyle = '#A3202A'; g.fillText('?!', 420, 270);
      g.fillStyle = '#2A1E14'; g.font = 'italic 28px Georgia, serif'; g.fillText('a man within!', 130, 575);
    });
    const paper = mesh(desk, new THREE.PlaneGeometry(.34, .425), new THREE.MeshStandardMaterial({ map: sketchT, roughness: .9 }), -.05, .795, .08); paper.rotation.x = -PI / 2; paper.rotation.z = .08; studyA.paper = paper;
    const ink = Cy(desk, .03, .035, .06, M('#1E1E28', { roughness: .2 }), .35, .82, -.1, 16);
    const q = mesh(desk, new THREE.ConeGeometry(.012, .3, 8), M('#F4F1EA'), .36, .95, -.1); q.rotation.z = -.4;
    const lamp = P.candle({ h: .18, r: .03, seed: 9 }); put(desk, lamp, -.55, .79, -.15);
    Bx(desk, .2, .02, .14, M('#C9A24A', { metalness: .7, roughness: .3 }), -.55, .79, -.15);
    for (let i = 0; i < 3; i++) Bx(desk, .22, .05, .3, M(['#7A1F2A', '#2B2B6C', '#3E5A4A'][i]), .58, .815 + i * .05, .18, 0).rotation.y = .2 * i;
    const lampL = new THREE.PointLight('#FFB55A', 7.5, 7, 1.3); lampL.position.set(STUDY[0] - .55, 1.15, STUDY[2] - .75); study.add(lampL); lampL.position.set(-.55, 1.15, -.75);
    studyA.lampL = lampL; studyA.desk = desk;
    studyA.poe = card(1.7); studyA.poe.hgt = 1.7; study.add(studyA.poe); studyA.poe.position.set(0, 0, -1.05);
    put(study, P.chair({ wood: '#4E2E18', cushion: '#7A1F2A' }), 0, 0, -1.25, 0);
  }

  // =========================================================================================
  // set switching
  // =========================================================================================
  const sets = { hall, road, study };
  let sunL = null, hemi = null; const D = {};
  function bindLights(s, h) { sunL = s; hemi = h; D.pos = s.position.clone(); D.tgt = s.target.position.clone(); D.int = s.intensity; D.col = s.color.clone(); D.hemi = h.intensity; }
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (!sunL) return;
    if (name === 'hall') { sunL.position.copy(D.pos); sunL.target.position.copy(D.tgt); sunL.intensity = D.int; sunL.color.copy(D.col); hemi.intensity = D.hemi; scene.fog.color.set('#E9DCC8'); scene.fog.near = 16; scene.fog.far = 60; scene.background = new THREE.Color('#E9DCC8'); }
    if (name === 'road') { sunL.position.set(ROAD[0] + 36, 14, ROAD[2] - 26); sunL.target.position.set(ROAD[0], 0, ROAD[2] - 6); sunL.intensity = 2.5; sunL.color.set('#FFB27A'); hemi.intensity = .55; scene.fog.color.set('#E9C9B0'); scene.fog.near = 70; scene.fog.far = 320; scene.background = new THREE.Color('#9CC4EA'); }
    if (name === 'study') { sunL.position.set(STUDY[0] + 3, 6, STUDY[2] + 4); sunL.target.position.set(STUDY[0], 0, STUDY[2]); sunL.intensity = .35; sunL.color.set('#8FA0E8'); hemi.intensity = .22; scene.fog.color.set('#1A1A2A'); scene.fog.near = 8; scene.fog.far = 30; scene.background = new THREE.Color('#1A1A2A'); }
    sunL.target.updateMatrixWorld();
  }
  function update(t) { P.updateProps(hall, t); P.updateProps(road, t); P.updateProps(study, t); crowd.userData.update(t); }
  return { hall, road, study, crowd, turk, roadA, studyA, use, update, bindLights, faceCards, cards: cardsAll, HD, HW };
}
