// W06 FULL VIDEO part A stages (S09-S17). OWNER: W06 builder. build(S) -> { LIV, YARD, LAWN, hideAll() }.
// Each stage is a magnified set ("stage scale" M: 1 story metre = .886 * M stage metres, same convention as the pilot's macro
// stage), so Zed renders at a comfortable size: Zed scale = M / 2^day.
//   LIV  living room, Day 3 (22 cm)   M = 4   origin (2000, 0, 0)   Zed scale .5    sofa + fringe, chair-leg forest, coffee table,
//        bookshelf (shelf 1 at 50 cm = the jump target), floor cushion, open window (Brock), doorway (Mom), rug, plant, lamp.
//   YARD porch-roof deck + lawn, Day 4 (11 cm)  M = 8  origin (2600, 0, 0)  Zed scale .5   deck at 3 m (story) with Biscuit's bowl
//        (kibble), smartphone, flower pot, house wall + door; lawn 21 m below with grass tufts, hedge, garden gate (Pete).
//   LAWN garden lawn jungle, Day 5 (5.5 cm) M = 24 origin (3400, 0, 0)  Zed scale .75  grass blades, dew drops, AA battery,
//        ant hill + ants, strawberry, crumbs; Brock (scale 24) does push-ups over it.
// stage.use(t, moodOverride)  hides the other sets (S.use(null)), shows this stage, applies its mood.
// stage.p(x,y,z) -> [x,y,z] world from stage-local; stage.v(...) -> Vector3.   All stage groups hide on every fx.reset().
export default function build(S) {
  const core = S.core, { THREE, V, hash, clamp } = core, PI = Math.PI;
  const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, metalness: 0, ...o });
  const BM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const noOL = o => { o.userData.outline = false; o.userData.noOutline = true; return o; };
  const mesh = (par, g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o; };
  const box = (par, w, h, d, m, x, y, z, r) => mesh(par, new THREE.BoxGeometry(w, h, d), m, [x, y, z], [1, 1, 1], r || [0, 0, 0]);
  const cyl = (par, r0, r1, h, m, x, y, z, seg = 16) => mesh(par, new THREE.CylinderGeometry(r0, r1, h, seg), m, [x, y, z]);
  const tex = (w, h, f, rep) => { const t = core.canvasTex(w, h, f, rep); t.anisotropy = 8; return t; };
  const sky = (par, top, mid, bot, R = 400) => { const tx = core.canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const d = noOL(new THREE.Mesh(new THREE.SphereGeometry(R, 24, 12), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, depthWrite: false, fog: false }))); d.renderOrder = -20; par.add(d); return d; };
  const mkStage = (O, M, mood) => { const g = new THREE.Group(); g.position.copy(O); g.visible = false; core.scene.add(g);
    const st = { group: g, O, M, u: .886 * M, mood, p: (x, y, z) => [O.x + x, O.y + y, O.z + z], v: (x, y, z) => V(O.x + x, O.y + y, O.z + z),
      use(t, m = {}) { S.use(null, t); for (const k of ALL) k.group.visible = false; g.visible = true; S.lights.apply(Object.assign({}, mood, m), O); core.scene.fog = st.fog || null; return st; } };
    return st; };
  const ALL = [];
  // FULL1: shared curved grass blade (4 segments, tapered, ~15 deg bend) for the Day 4 lawn + Day 5 jungle
  const mkBladeG = (seg = 5, bend = .3) => { const bg = new THREE.PlaneGeometry(.5, 1, 1, seg), p = bg.attributes.position, cA = new THREE.Color('#3E8E3A'), cB = new THREE.Color('#9ED36A'), col = [];   // full3: tapered, curved (z scales with height -> ~17 deg mean, 30 deg at the tip), base->tip gradient
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + .5; p.setX(i, p.getX(i) * (1 - .9 * Math.pow(y, 1.3))); p.setZ(i, bend * y * y); p.setY(i, y); const c = cA.clone().lerp(cB, Math.pow(y, .8)); col.push(c.r, c.g, c.b); }
    bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.computeVertexNormals(); return bg; };
  const thatchT = (rep) => tex(512, 512, (c, w, h) => { c.fillStyle = '#6a5034'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = hash(i) > .5 ? '#7a5e3e' : '#56402a'; c.beginPath(); c.arc(hash(i + .1) * w, hash(i + .5) * h, 2 + hash(i + .9) * 5, 0, 7); c.fill(); }
    c.lineCap = 'round'; for (let i = 0; i < 1400; i++) { const x = hash(i + 3.3) * w, y = hash(i + 7.7) * h, a = hash(i + 1.1) * 6.28, l = 8 + hash(i + 2.2) * 22; c.strokeStyle = ['#b89a5a', '#a08848', '#7f9a4a', '#c8b070'][i % 4]; c.lineWidth = 1.5 + hash(i) * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }, rep);

  // ================================= LIV: living room, Day 3 (M = 4) =================================
  const LIV = mkStage(V(2000, 0, 0), 4, { keyDir: [-6, 7, 5], keyCol: '#ffe2b8', keyI: 2.7, hemiSky: '#e8dcff', hemiGround: '#5a3a2a', hemi: .5,
    rimDirA: [3, 3, -8], rimDirB: [-4, 3, -8], exp: 1.02, con: 1.15, sat: 1.15, tint: [1.03, 1, .97], vig: .3, env: .25, shadowR: 7, bloomS: .25 });
  ALL.push(LIV);
  { const g = LIV.group;
    const plank = tex(512, 512, (c, w, h) => { c.fillStyle = '#b8794a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ad6f42' : '#c2834f'; c.fillRect(0, i * 64, w, 62); c.fillStyle = '#7a4a2a'; c.fillRect(0, i * 64 + 62, w, 2); c.fillRect((hash(i) * w) | 0, i * 64, 2, 64); } }, [6, 6]);
    mesh(g, new THREE.PlaneGeometry(60, 60), SM('#ffffff', { map: plank }), [0, 0, 0], [1, 1, 1], [-PI / 2, 0, 0], false);
    const rugT = tex(512, 512, (c, w, h) => { c.fillStyle = '#3f7f8f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c94c'; c.lineWidth = 18; c.strokeRect(30, 30, w - 60, h - 60); c.strokeStyle = '#e8eef0'; c.lineWidth = 6; c.strokeRect(70, 70, w - 140, h - 140);
      for (let i = 0; i < 2600; i++) { c.fillStyle = hash(i) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; c.fillRect(hash(i + .3) * w, hash(i + .7) * h, 3, 3); } });
    mesh(g, new THREE.BoxGeometry(16, .06, 11), SM('#ffffff', { map: rugT, roughness: 1 }), [0, .03, -.5]);
    const wallT = tex(256, 256, (c, w, h) => { c.fillStyle = '#f1d9b0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(214,150,110,.35)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h); }, [6, 3]);
    const wallM = SM('#ffffff', { map: wallT }), trimM = SM('#fff6e8');
    // back wall z -7 with an OPEN WINDOW (x -6..-1, sill 3.0, top 6.6) -> Brock; left wall x -10 with a DOORWAY (z -3..0.4) -> Mom
    box(g, 4, 14, .3, wallM, -8, 7, -7); box(g, 5, 3, .3, wallM, -3.5, 1.5, -7); box(g, 5, 7.4, .3, wallM, -3.5, 10.3, -7); box(g, 13, 14, .3, wallM, 5.5, 7, -7);
    { const fm = SM('#fbf6ec', { roughness: .5 }); box(g, 5.9, .45, 1.0, fm, -3.5, 2.95, -6.75); box(g, .45, 4.3, .9, fm, -6.2, 4.85, -6.8); box(g, .45, 4.3, .9, fm, -.8, 4.85, -6.8); box(g, 5.9, .45, .9, fm, -3.5, 6.95, -6.8);   // full3: window frame + mullion + open sash
      const sash = new THREE.Group(); sash.position.set(-.8, 4.85, -6.6); sash.rotation.y = -1.0; g.add(sash); box(sash, 2.5, 3.6, .14, fm, -1.25, 0, 0); mesh(sash, new THREE.PlaneGeometry(2.1, 3.2), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: .35, roughness: .05, metalness: .2 }), [-1.25, 0, .08], [1, 1, 1], [0, 0, 0], false); }
    box(g, 5.4, .3, .7, trimM, -3.5, 3.0, -6.85); box(g, .25, 3.9, .5, trimM, -6.1, 4.8, -6.9); box(g, .25, 3.9, .5, trimM, -.9, 4.8, -6.9); box(g, 5.4, .25, .5, trimM, -3.5, 6.7, -6.9);
    box(g, .3, 14, 4.2, wallM, -10, 7, -5.1); box(g, .3, 14, 11, wallM, -10, 7, 5.9); box(g, .3, 6.8, 3.4, wallM, -10, 10.6, -1.3);
    box(g, .4, 7.2, .4, trimM, -9.9, 3.6, -3.1); box(g, .4, 7.2, .4, trimM, -9.9, 3.6, .5); box(g, .4, .4, 4, trimM, -9.9, 7.2, -1.3);
    box(g, .3, 14, 22, wallM, 12, 7, 4); box(g, 22, .6, .4, SM('#d9a66e'), 1, .3, -6.8);   // right wall + baseboard
    // outside the window: sky + hedge + far fence (Brock stands out there)
    const out = new THREE.Group(); g.add(out); out.position.set(-3.5, 0, -9);
    mesh(out, new THREE.PlaneGeometry(40, 30), BM('#9fd4ff', { fog: false }), [0, 10, -10], [1, 1, 1], [0, 0, 0], false);
    for (let i = 0; i < 9; i++) mesh(out, new THREE.SphereGeometry(1.6, 12, 8), SM('#4f9a4a'), [-12 + i * 3, 3.2 + hash(i) * .8, -6], [1, .8, .7]);
    // hallway behind the doorway (darker, warm)
    box(g, 8, 14, .3, SM('#e3c38f'), -14, 7, -3.4); box(g, 8, 14, .3, SM('#e3c38f'), -14, 7, .8); box(g, .3, 14, 4.4, SM('#d9b47e'), -18, 7, -1.3);
    // SOFA along the back wall (seat 1.5, arm 2.3), skirt fringe = foreground for the low tracking
    const sofaM = SM('#c8506a'), sofaD = SM('#a83e56'), cushM = SM('#d86a80');
    const sofa = new THREE.Group(); sofa.position.set(-.5, 0, -5.2); g.add(sofa);
    box(sofa, 8.4, 1.2, 3.0, sofaM, 0, .95, 0); box(sofa, 8.4, 2.8, .8, sofaD, 0, 2.6, -1.1); box(sofa, .9, 2.4, 3.2, sofaD, -4.6, 1.5, .05); box(sofa, .9, 2.4, 3.2, sofaD, 4.6, 1.5, .05);
    for (const x of [-2.05, 2.05]) mesh(sofa, new THREE.BoxGeometry(4, .55, 2.6), cushM, [x, 1.8, .15]).geometry.translate(0, 0, 0);
    const frM = SM('#f2d6a0'), fringe = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .5, .07), frM, 120); fringe.castShadow = true;
    { const m4 = new THREE.Matrix4(); for (let i = 0; i < 120; i++) { m4.makeRotationZ((hash(i) - .5) * .12); m4.setPosition(-4.2 + i * .07, .3, 1.55); fringe.setMatrixAt(i, m4); } } sofa.add(fringe);
    for (const [x, z] of [[-4.6, -1.3], [4.6, -1.3], [-4.6, 1.3], [4.6, 1.3]]) cyl(sofa, .14, .1, .35, SM('#5a3a24'), x, .17, z);
    // COFFEE TABLE + 2 CHAIRS = chair-leg forest along Zed's path (z ~ 1)
    const woodM = SM('#8a5a36'), woodD = SM('#6e4428');
    box(g, 6, .3, 3, woodM, -1, 1.75, 1.2); for (const [x, z] of [[-3.7, -.1], [1.7, -.1], [-3.7, 2.5], [1.7, 2.5]]) cyl(g, .13, .11, 1.6, woodD, x, .8, z, 10);
    for (const [cx, cz, ry] of [[4.2, 3.2, .4], [-5.6, 3.6, -.3]]) { const c = new THREE.Group(); c.position.set(cx, 0, cz); c.rotation.y = ry; g.add(c);
      box(c, 1.7, .2, 1.7, woodM, 0, 1.6, 0); box(c, 1.7, 2.4, .18, woodM, 0, 2.9, -.78); for (const [x, z] of [[-.75, -.75], [.75, -.75], [-.75, .75], [.75, .75]]) cyl(c, .1, .08, 1.6, woodD, x, .8, z, 8); }
    // BOOKSHELF on the right (x 6..10, against the back wall): shelves at 1.77 (= 50 cm, the jump target), 3.5, 5.3
    const shelfM = SM('#e8d2b0'), shelf = new THREE.Group(); shelf.position.set(7.0, 0, -5.6); g.add(shelf);
    box(shelf, 3.8, 7, .2, SM('#d8bf98'), 0, 3.5, -.9); box(shelf, .25, 7, 2, shelfM, -1.9, 3.5, 0); box(shelf, .25, 7, 2, shelfM, 1.9, 3.5, 0);
    for (const y of [.15, 1.77, 3.5, 5.3, 6.9]) box(shelf, 3.8, .16, 2, shelfM, 0, y, 0);
    const bookC = ['#e85a4f', '#3f8fd2', '#f2c94c', '#5ab87a', '#9a6ad8', '#ff9a52'];
    for (const [y0, n] of [[3.58, 9], [5.38, 7], [.23, 10]]) { let x = -1.7; for (let i = 0; i < n && x < 1.6; i++) { const w = .22 + hash(i + y0) * .16, hh = 1.0 + hash(i * 3 + y0) * .55; box(shelf, w, hh, 1.4, SM(bookC[(i + (y0 | 0)) % 6]), x + w / 2, y0 + hh / 2, .1); x += w + .02; } }
    { const b = box(shelf, .3, 1.2, 1.4, SM('#3f8fd2'), 1.2, 2.45, .1); b.rotation.z = .35; box(shelf, .26, 1.25, 1.4, SM('#e85a4f'), 1.55, 2.47, .1); }   // two books on shelf 1 (right end); Zed lands left of them
    // FLOOR CUSHION (pouf) at the foot of the shelf: the cat slides into it
    const cushion = mesh(g, new THREE.SphereGeometry(1, 24, 14), SM('#f2b134'), [7.6, .55, -2.3], [1.5, .6, 1.3]);
    // plant + lamp (colour + verticals)
    cyl(g, .7, .55, 1.4, SM('#d86a3a'), -8.4, .7, -5.6, 14); for (let i = 0; i < 7; i++) mesh(g, new THREE.SphereGeometry(.9, 10, 8), SM('#3f9a54'), [-8.4 + Math.sin(i * 2) * .6, 2.2 + i * .45, -5.6 + Math.cos(i * 2) * .5], [.7, 1.2, .5]);
    cyl(g, .06, .06, 7, SM('#2a2a34'), 10.6, 3.5, -2); mesh(g, new THREE.CylinderGeometry(.6, 1.1, 1.2, 16, 1, true), SM('#fff2d0', { side: THREE.DoubleSide, emissive: '#ffd89a', emissiveIntensity: .5 }), [10.6, 7.2, -2]);
    // dust motes on the carpet (tiny bright specks)
    const mote = noOL(new THREE.InstancedMesh(new THREE.SphereGeometry(.025, 6, 4), BM('#fff4d8'), 40)); { const m4 = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { m4.makeTranslation(-6 + hash(i) * 14, .1 + hash(i + 9) * 2.5, -3 + hash(i + 4) * 7); mote.setMatrixAt(i, m4); } } g.add(mote);
    Object.assign(LIV, { sofa, shelf, cushion, fringe, window: V(-3.5, 3.0, -7), anchors: {
      pathA: [5.2, 0, -2.9], pathB: [2.7, 0, -2.9], cat: [-.3, 0, -2.7], shelf1: [5.9, 1.85, -5.05], cushion: [7.6, 0, -2.3], momDoor: [-13.2, 0, -1.3], brock: [-3.5, 0, -9.5] } });
    LIV.motes = mote;
  }

  // ================================= YARD: porch-roof deck + lawn, Day 4 (M = 8) =================================
  const YARD = mkStage(V(2600, 0, 0), 8, { keyDir: [-5, 8, 6], keyCol: '#fff0d6', keyI: 2.8, hemiSky: '#bfe0ff', hemiGround: '#4a6a3a', hemi: .55,
    rimDirA: [4, 3, -8], rimDirB: [-4, 3, -8], exp: 1.0, con: 1.15, sat: 1.18, vig: .28, env: .3, shadowR: 9, bloomS: .2 });
  ALL.push(YARD);
  const DY = 21.3;   // deck top (3 m story)
  { const g = YARD.group; YARD.DY = DY;
    sky(g, '#5fa8ee', '#a8d8ff', '#e8f6ff', 360);
    const grassT = tex(256, 256, (c, w, h) => { c.fillStyle = '#5aa84a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i) > .5 ? '#6cbc56' : '#4a9640'; c.fillRect(hash(i + .2) * w, hash(i + .6) * h, 3, 9); } }, [40, 40]);
    mesh(g, new THREE.PlaneGeometry(500, 500), SM('#ffffff', { map: thatchT([60, 60]) }), [0, 0, 0], [1, 1, 1], [-PI / 2, 0, 0], false);   /* FULL1: soil + thatch, no flat green */
    // house wall behind the deck + door (Mom) + window
    const sideM = SM('#f6d36a'), trimM = SM('#fff6e8');
    const sideT = tex(256, 256, (c, w, h) => { c.fillStyle = '#f6d36a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9b44c'; for (let y = 0; y < h; y += 32) c.fillRect(0, y + 28, w, 4); }, [10, 8]);
    box(g, 90, 60, 1, SM('#ffffff', { map: sideT }), 0, 30, -9);
    box(g, 8, 16, .4, SM('#3f8fd2'), -14, DY + 8, -8.4); box(g, 9, .6, .8, trimM, -14, DY + 16.2, -8.3);
    box(g, 12, 9, .3, SM('#9fd4ff', { emissive: '#bfe4ff', emissiveIntensity: .15 }), 12, DY + 9, -8.4); box(g, 12.8, .6, .9, trimM, 12, DY + 4.4, -8.2);
    // DECK (porch roof used as balcony): boards, fascia + gutter at the front edge z 8, posts down to the lawn
    const boardT = tex(512, 256, (c, w, h) => { c.fillStyle = '#c99a66'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#bf8f5c' : '#d2a571'; c.fillRect(0, i * 32, w, 30); c.fillStyle = '#7a5434'; c.fillRect(0, i * 32 + 30, w, 2); } }, [4, 4]);
    box(g, 60, 1.2, 17, SM('#ffffff', { map: boardT }), 0, DY - .6, -.5); box(g, 60, 1.6, .5, trimM, 0, DY - 1, 8.1); box(g, 60, .5, .9, SM('#d8dde6', { metalness: .3, roughness: .5 }), 0, DY - .2, 8.5);
    for (const x of [-26, 0, 26]) box(g, 1.4, DY - 1.2, 1.4, trimM, x, (DY - 1.2) / 2, 7.4);
    // DOG BOWL (story 20 cm -> 1.4 m), red steel, kibble heap (instanced) + pour layer
    const bowl = new THREE.Group(); bowl.position.set(2, DY, 3.5); g.add(bowl);
    mesh(bowl, new THREE.CylinderGeometry(1.45, 1.1, .55, 32, 1, true), SM('#e0453c', { side: THREE.DoubleSide, metalness: .2, roughness: .45 }), [0, .275, 0]);
    mesh(bowl, new THREE.TorusGeometry(1.45, .08, 8, 40), SM('#f0f0f4', { metalness: .5, roughness: .3 }), [0, .55, 0], [1, 1, 1], [PI / 2, 0, 0]);
    mesh(bowl, new THREE.CircleGeometry(1.1, 28), SM('#c83a32'), [0, .02, 0], [1, 1, 1], [-PI / 2, 0, 0], false);
    { const cv = core.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#e0453c'; c.fillRect(0, 0, w, h); c.font = '900 40px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('BISCUIT', w / 2, 46); });
      mesh(bowl, new THREE.PlaneGeometry(1.4, .35), new THREE.MeshStandardMaterial({ map: cv, roughness: .6 }), [0, .3, 1.32], [1, 1, 1], [-.32, 0, 0], false); }
    const kibM = SM('#ffffff', { roughness: .75 }), kibG = (() => { const tg = new THREE.TorusGeometry(.085, .055, 10, 18); tg.rotateX(PI / 2); const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * .75 + .012 * Math.max(0, Math.cos(a * 3))); } tg.computeVertexNormals(); return tg; })();   // full3: rounded ring kibble (bevelled, 3 small bumps)
    const kibCol = i => new THREE.Color('#8a5428').multiplyScalar(.92 + .16 * hash(i + 31));
    const heap = new THREE.InstancedMesh(kibG, kibM, 90); heap.castShadow = true; heap.receiveShadow = true;
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 90; i++) { const a = hash(i) * PI * 2, r = Math.sqrt(hash(i + 3)) * 1.05, y = .12 + (1 - r) * .16 + hash(i + 7) * .06; if (Math.hypot(Math.cos(a) * r - .15, Math.sin(a) * r + .15) < .42) { m4.makeScale(0, 0, 0); heap.setMatrixAt(i, m4); continue; }
      e.set(hash(i + 1) * 6, hash(i + 2) * 6, 0); q.setFromEuler(e); const sc = .8 + .4 * hash(i + 17); m4.compose(V(Math.cos(a) * r, y, Math.sin(a) * r), q, V(sc, sc, sc)); heap.setMatrixAt(i, m4); heap.setColorAt(i, kibCol(i)); } } bowl.add(heap);
    const kibMi = i => SM('#ffffff', { roughness: .75, color: kibCol(i) });
    const pour = []; for (let i = 0; i < 26; i++) { const k = mesh(bowl, kibG, kibMi(i), [0, 0, 0], [.8 + .4 * hash(i + 9), .8 + .4 * hash(i + 9), .8 + .4 * hash(i + 9)]); k.visible = false; pour.push(k); }
    const munch = mesh(bowl, kibG, kibMi(7), [0, 0, 0], [1.5, 1.3, 1.5]); munch.visible = false;   // the one in Zed's hands
    // foreground kibble scattered on the deck (dolly parallax)
    for (let i = 0; i < 14; i++) { const sc = .8 + .4 * hash(i + 3); mesh(g, kibG, kibMi(i + 40), [-3 + hash(i) * 9, DY + .06, 5 + hash(i + 5) * 2.6], [sc, sc, sc], [(hash(i) - .5) * .5, hash(i + 1) * 6, 0]); }
    // SMARTPHONE (story 15 cm -> 1.06 m) lying face-up on the deck = known object
    const phone = new THREE.Group(); phone.position.set(-2.6, DY, 3.0); phone.rotation.y = .25; g.add(phone);
    box(phone, .52, .07, 1.06, SM('#1e2230', { roughness: .4 }), 0, .035, 0);
    { const cv = core.canvasTex(128, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a7cf0'); gr.addColorStop(1, '#c06ad8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 34px sans-serif'; c.textAlign = 'center'; c.fillText('9:41', w / 2, 70); });
      mesh(phone, new THREE.PlaneGeometry(.46, .98), new THREE.MeshBasicMaterial({ map: cv }), [0, .072, 0], [1, 1, 1], [-PI / 2, 0, 0], false); }
    // FLOWER POT (story 25 cm -> 1.8 m) next to Biscuit's spot: tips over
    const pot = new THREE.Group(); pot.position.set(-7.5, DY, 1.2); g.add(pot);
    mesh(pot, new THREE.CylinderGeometry(.75, .55, 1.3, 20), SM('#d8703a'), [0, .65, 0]); mesh(pot, new THREE.CylinderGeometry(.82, .82, .2, 20), SM('#c0602e'), [0, 1.3, 0]);
    for (let i = 0; i < 6; i++) mesh(pot, new THREE.SphereGeometry(.45, 10, 8), SM(i % 2 ? '#e85a7a' : '#4f9a4a'), [Math.sin(i * 2.1) * .4, 1.75 + (i % 3) * .3, Math.cos(i * 2.1) * .35]);
    const soil = []; for (let i = 0; i < 10; i++) { const s = mesh(g, new THREE.DodecahedronGeometry(.16, 0), SM('#5a3a24'), [0, 0, 0]); s.visible = false; soil.push(s); }
    // lawn below: hedge, garden path, GATE (Pete) far out at z 70; grass tufts where Zed lands (x 4, z 16)
    for (let i = 0; i < 16; i++) mesh(g, new THREE.SphereGeometry(5, 12, 8), SM('#3f8a42'), [-70 + i * 9.5, 4, 80], [1, .9, .8]);
    box(g, 14, 9, .7, SM('#ffffff'), 0, 4.5, 78); for (let i = -3; i <= 3; i++) box(g, .9, 11, .9, SM('#f4f4f4'), i * 2.2, 5.5, 78.2);
    box(g, 5, .3, 60, SM('#d9c7a0'), -2, .1, 47);
    const tuftG = mkBladeG(5, .3), tuftM = SM('#ffffff', { side: THREE.DoubleSide, vertexColors: true }), tuftM2 = SM('#e8f4e0', { side: THREE.DoubleSide, vertexColors: true }); const tufts = new THREE.InstancedMesh(tuftG, tuftM, 900), tufts2 = new THREE.InstancedMesh(tuftG, tuftM2, 450); tufts.castShadow = tufts2.castShadow = true; let nT1 = 0, nT2 = 0;
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 4000 && (nT1 < 900 || nT2 < 450); i++) { const x = 4 + (hash(i) - .5) * 40, z = 17 + (hash(i + 2) - .5) * 30;
      if (Math.hypot(x - 4.2, z - 16.2) < 1.1 || (z > 16.6 && z < 26 && x > 2.6 && x < 9)) continue;
      e.set(0, hash(i + 3) * PI * 2, (hash(i + 4) - .5) * .25); q.setFromEuler(e); const sc = .6 + hash(i + 5) * .8; m4.compose(V(x, 0, z), q, V(.5 + hash(i + 6) * .4, sc, .6));
      if (hash(i + 8) > .33 && nT1 < 900) tufts.setMatrixAt(nT1++, m4); else if (nT2 < 450) tufts2.setMatrixAt(nT2++, m4); } tufts.count = nT1; tufts2.count = nT2; } g.add(tufts, tufts2);
    const leaves = []; for (let i = 0; i < 12; i++) { const l = mesh(g, new THREE.CircleGeometry(.22, 6), SM(i % 2 ? '#7ac25a' : '#e0a83a', { side: THREE.DoubleSide }), [0, 0, 0]); l.visible = false; leaves.push(l); }
    Object.assign(YARD, { bowl, heap, pour, munch, phone, pot, soil, leaves, anchors: { bowl: [2, DY, 3.5], zedInBowl: [2.15, DY + .2, 3.4], edge: [2.8, DY, 8.2], land: [4, 0, 16], biscuit: [-3.8, DY, -1.6], momDoor: [-14, DY, -7.2], gate: [0, 0, 76], pot: [-7.5, DY, 1.2] } });
  }

  // ================================= LAWN: garden lawn jungle, Day 5 (M = 24) =================================
  const LAWN = mkStage(V(3400, 0, 0), 24, { keyDir: [6, 1.95, -4], keyCol: '#FFC98A', keyI: 2.8, rimA: '#FFD27A', rimAI: 1.6, hemiSky: '#9fd8d0', hemiGround: '#2a4a3a', hemi: .6,
    rimDirA: [4, 3, -8], rimDirB: [-4, 3, -8], exp: 1.0, con: 1.12, sat: 1.12, tint: [.96, 1.02, 1.04], vig: .32, env: .3, shadowR: 10, bloomS: .3 });
  ALL.push(LAWN);
  { const g = LAWN.group;
    sky(g, '#7cc0d8', '#cfeee8', '#f6f2dc', 360);
    const soilT = tex(256, 256, (c, w, h) => { c.fillStyle = '#6a5034'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i) > .5 ? '#7a5e3e' : '#56402a'; c.beginPath(); c.arc(hash(i + .1) * w, hash(i + .5) * h, 2 + hash(i + .9) * 4, 0, 7); c.fill(); } }, [30, 30]);
    mesh(g, new THREE.PlaneGeometry(600, 600), SM('#ffffff', { map: soilT }), [0, 0, 0], [1, 1, 1], [-PI / 2, 0, 0], false);
    // grass blades: tall tapered ribbons (instanced), bending; clear corridor along Zed's path x -14..14 at z ~0, ant-hill clearing at (8, -3)
    const bladeG = mkBladeG(6, .32);
    const bladeM = SM('#ffffff', { side: THREE.DoubleSide, roughness: .7, vertexColors: true }), bladeM2 = SM('#e6f2dc', { side: THREE.DoubleSide, roughness: .7, vertexColors: true });
    const NB = 900, bl1 = new THREE.InstancedMesh(bladeG, bladeM, NB), bl2 = new THREE.InstancedMesh(bladeG, bladeM2, NB / 2); bl1.castShadow = bl2.castShadow = true; bl1.receiveShadow = bl2.receiveShadow = true;
    const tips = [];
    { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let n1 = 0, n2 = 0;
      for (let i = 0; i < NB * 3 && (n1 < NB || n2 < NB / 2); i++) { const x = (hash(i) - .5) * 70, z = (hash(i + .37) - .5) * 60 - 6;
        if (Math.abs(z - .5) < 1.6 && x > -16 && x < 16) continue; if (Math.hypot(x - 8, z + 3.5) < 4.2) continue; if (Math.hypot(x + 2, z + 1.2) < 2.2) continue; if (x > -4.5 && x < .8 && z > 1.2 && z < 7) continue;   /* FULL1: clear the battery / crane / shiver camera corridor */
        const hgt = 2 + hash(i + 3) * 2.6, ry = hash(i + 4) * PI * 2; e.set(0, ry, (hash(i + 5) - .5) * .3); q.setFromEuler(e); m4.compose(V(x, 0, z), q, V(1 + hash(i + 6) * .8, hgt, hgt * .85));
        if (hash(i + 8) > .33 && n1 < NB) bl1.setMatrixAt(n1++, m4); else if (n2 < NB / 2) bl2.setMatrixAt(n2++, m4);
        if (tips.length < 6 && Math.abs(z) < 7 && Math.abs(x) < 14 && hash(i + 11) > .6) tips.push([x + Math.sin(ry) * .35 * hgt * .4, hgt * .96, z + Math.cos(ry) * .35 * hgt * .4]); }
      bl1.count = n1; bl2.count = n2; }
    g.add(bl1, bl2);
    // dew drops = crystal balls on blade tips + a few on the ground
    const dewM = new THREE.MeshPhysicalMaterial({ color: '#e8fbff', roughness: .05, transmission: .6, thickness: .3, transparent: true, opacity: .75, emissive: '#bff4ff', emissiveIntensity: .25 });
    const dews = tips.map(([x, y, z], i) => noOL(mesh(g, new THREE.SphereGeometry(.24 + hash(i) * .1, 16, 12), dewM, [x, y, z], [1, .92, 1], [0, 0, 0], false)));
    // full3: 6 hero dew drops (~.3 Zed heights) along the Day 5 path, in frame for S15, each with a specular glint
    const glM = new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffffff', transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const [x, y, z, r] of [[-7.2, .19, -.7, .19], [-5.4, .17, 1.7, .17], [-3.6, .2, -.4, .2], [-8.8, .18, 1.4, .18], [-1.2, .17, .2, .17], [-6.1, .18, -1.6, .18]]) { const d = noOL(mesh(g, new THREE.SphereGeometry(r, 18, 12), dewM, [x, y, z], [1, .85, 1], [0, 0, 0], false)); dews.push(d);
      const sp = noOL(new THREE.Sprite(glM)); sp.position.set(x - r * .35, y + r * .45, z + r * .5); sp.scale.setScalar(r * 1.1); g.add(sp); const sp2 = noOL(new THREE.Sprite(glM)); sp2.position.set(x + r * .3, y - r * .3, z + r * .6); sp2.scale.setScalar(r * .45); g.add(sp2); }
    // AA BATTERY (story 5 cm -> 1.07 m) lying in the grass = known object
    const bat = new THREE.Group(); bat.position.set(-2, .23, -1.2); bat.rotation.y = .4; g.add(bat);
    mesh(bat, new THREE.CylinderGeometry(.23, .23, .9, 24), SM('#1e1e24', { roughness: .4 }), [0, 0, 0], [1, 1, 1], [0, 0, PI / 2]);
    mesh(bat, new THREE.CylinderGeometry(.235, .235, .32, 24), SM('#e8a020', { metalness: .4, roughness: .35 }), [.4, 0, 0], [1, 1, 1], [0, 0, PI / 2]);
    mesh(bat, new THREE.CylinderGeometry(.08, .08, .07, 12), SM('#c8ccd4', { metalness: .7, roughness: .3 }), [.57, 0, 0], [1, 1, 1], [0, 0, PI / 2]);
    // ANT HILL (story 10 cm high -> 2.1 m) + ants
    const hill = new THREE.Group(); hill.position.set(8, 0, -3.5); g.add(hill);
    const hillG = new THREE.ConeGeometry(3.4, 2.2, 28, 6); { const p = hillG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 1.1, r = Math.hypot(p.getX(i), p.getZ(i)); const f = 1 + .08 * Math.sin(p.getX(i) * 3) * Math.cos(p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * f, (y * .85 + .15 * Math.sqrt(Math.max(0, 1 - r / 3.4)) * 2.2) * (y < 2.1 ? 1 : .9), p.getZ(i) * f); } hillG.computeVertexNormals(); }
    mesh(hill, hillG, SM('#8a6440'), [0, 0, 0]); mesh(hill, new THREE.CircleGeometry(.45, 16), BM('#1e140c'), [0, 2.02, .05], [1, 1, 1], [-PI / 2 + .1, 0, 0], false);
    const antM = SM('#2a1a14', { roughness: .5 }), ants = [];
    for (let i = 0; i < 8; i++) { const a = new THREE.Group(); g.add(a); const b = new THREE.Group(); a.add(b);
      mesh(b, new THREE.SphereGeometry(.09, 10, 8), antM, [0, .09, .14]); mesh(b, new THREE.SphereGeometry(.065, 10, 8), antM, [0, .09, 0]); mesh(b, new THREE.SphereGeometry(.12, 10, 8), antM, [0, .1, -.17], [1, .9, 1.3]);
      for (const s of [-1, 1]) { for (const z of [-.05, 0, .05]) { const l = mesh(b, new THREE.CylinderGeometry(.012, .012, .2), antM, [s * .09, .05, z], [1, 1, 1], [0, 0, s * 1.0]); }
        const an = mesh(b, new THREE.CylinderGeometry(.008, .008, .16), antM, [s * .04, .2, .22], [1, 1, 1], [.6, 0, s * .3]); }
      const ey = []; for (const s of [-1, 1]) { ey.push(noOL(mesh(b, new THREE.SphereGeometry(.022, 8, 6), BM('#ffffff'), [s * .045, .12, .21], [1, 1, 1], [0, 0, 0], false))); mesh(b, new THREE.SphereGeometry(.011, 6, 4), BM('#000000'), [s * .047, .122, .228], [1, 1, 1], [0, 0, 0], false); }
      a.userData.body = b; a.userData.eyes = ey; ants.push(a); }
    // STRAWBERRY (story 3.5 cm -> .75 m)
    const berry = new THREE.Group(); g.add(berry); berry.position.set(4.6, 0, -.6);
    { const bg = new THREE.SphereGeometry(.36, 24, 18); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = y < 0 ? 1 + y * .9 : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.15); } bg.computeVertexNormals();
      mesh(berry, bg, SM('#e8303a', { roughness: .5 }), [0, .42, 0]);
      const seedM = BM('#ffe680'); for (let i = 0; i < 40; i++) { const u = hash(i) * PI * 2, v = .15 + hash(i + 1) * .8, y = .42 + (.5 - v) * .72, r = .36 * Math.sin(v * PI) * (y < .42 ? .4 + (y / .42) * .6 : 1);
        noOL(mesh(berry, new THREE.SphereGeometry(.018, 5, 4), seedM, [Math.cos(u) * r, y, Math.sin(u) * r], [1, 1, 1], [0, 0, 0], false)); }
      for (let i = 0; i < 6; i++) mesh(berry, new THREE.ConeGeometry(.07, .3, 4), SM('#3f9a3a'), [Math.cos(i) * .14, .86, Math.sin(i) * .14], [1, 1, 1], [Math.sin(i) * 1.2, 0, -Math.cos(i) * 1.2]);
      mesh(berry, new THREE.CylinderGeometry(.03, .03, .2), SM('#3f7a3a'), [0, .98, 0]); }
    // CRUMBS (bread) for second / third / fourth breakfast
    const crumbs = []; for (let i = 0; i < 6; i++) crumbs.push(mesh(g, new THREE.DodecahedronGeometry(.14 + hash(i) * .06, 0), SM(i % 2 ? '#e8c27a' : '#d9a85a'), [-6.5 + i * .55, .12, .9 + hash(i + 2) * .5], [1, .7, 1]));
    // mist: soft low sprites
    const mistM = new THREE.SpriteMaterial({ map: core.glowTex, color: '#e8fbff', transparent: true, opacity: .1, depthWrite: false }); const mist = [];
    for (let i = 0; i < 14; i++) { const s = noOL(new THREE.Sprite(mistM)); s.position.set(-20 + hash(i) * 40, .8 + hash(i + 1) * 1.6, -14 + hash(i + 2) * 18); s.scale.set(9, 3, 1); g.add(s); mist.push(s); }
    // breath puffs (Zed, cold)
    const puffM = new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffffff', transparent: true, opacity: .5, depthWrite: false }); const puffs = [0, 1, 2].map(() => { const s = noOL(new THREE.Sprite(puffM.clone())); s.visible = false; g.add(s); return s; });
    // FULL1: 4 warm sun shafts (#FFD27A, additive, soft-edged) slanting through the blades
    const shaftT = core.canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const g2 = c.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g2.data[(y * w + x) * 4 + 3] *= Math.min(1, (h - y) / h * 1.4) * Math.min(1, y / 40); c.putImageData(g2, 0, 0); });
    const shafts = [[-7.5, -2.6, 2.2], [-3.6, -2.9, 1.6], [-.4, -3.2, 2.4]].map(([x, z, w], i) => { const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(w, 26), new THREE.MeshBasicMaterial({ map: shaftT, color: '#FFE2B0', transparent: true, opacity: .42, blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })));
      m.position.set(x, 9, z); m.rotation.set(0, .15 * i, -.42); g.add(m); return m; });
    LAWN.fog = new THREE.Fog('#f2e2c8', 9, 95);   // mist from 0.3 m (story) = 6.4 stage units
    Object.assign(LAWN, { shafts, dews, bat, hill, ants, berry, crumbs, mist, puffs, anchors: { pathA: [-12, 0, .5], pathB: [-4.8, 0, .5], eat: [-4.2, 0, .6], hillZed: [3.4, 0, -.3], berry: [4.6, 0, -.6], hill: [8, 0, -3.5], brock: [2, 0, 9] } });
  }
  const hideAll = () => { for (const k of ALL) k.group.visible = false; core.scene.fog = null; };
  return { LIV, YARD, LAWN, hideAll };
}
