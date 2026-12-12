// W06 FULL VIDEO part B stages + props (S18-S25). OWNER: W06 builder. build(S) -> { SINK, BOX, ext, hideAll() }.
// Same stage convention as ep_b_stages.js: 1 story metre = .886 * M stage units, Zed scale = M / 2^day.
//   SINK  kitchen sink, Day 6 (2.7 cm)  M = 48  origin (4200, 0, 0)  Zed scale .75.  Counter top y 0 (speckled stone), steel rim
//         (front rim z -5..-3.4, y .2 = Zed + 2-euro coin), basin x -9..9, z -20..-5, floor y -7.7 with an OPEN drain (pit) at
//         (2.5, -7.7, -11.5); chrome faucet on the back deck, spout tip at (0, 13.9, -14) above the basin; tiled backsplash +
//         morning window (z -28); soap bottle, mug; cabinet front below the counter edge (z 4) hides Mom's legs.
//         Props: drop (forming/falling), blob (water around Zed), puddle, strands[4], spider (+ setSpider()), sponge, bubbles[10].
//   BOX   inside Pete's FRAGILE box, Day 7 (1.4 cm)  M = 128  origin (4800, 0, 0)  Zed scale 1. Dark cardboard, a light seam
//         at the lid, flashlight beam (cone + point light) -> BOX.beam(from, dir, k).
//   ext   exterior props in WORLD units next to the house set H: van (Pete's Parcels, rear doors), flap (dog flap in the
//         front door), box flaps for Pete's box (ext.boxFlaps(box, k)), straw (Zed's breathing tube), rings (sound rings),
//         spiral (pink breath spiral). All hidden on every fx.reset() via hideAll().
export default function build(S) {
  const core = S.core, { THREE, V, hash } = core, PI = Math.PI;
  const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
  const BM = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const noOL = o => { o.userData.outline = false; o.userData.noOutline = true; return o; };
  const mesh = (par, g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o; };
  const box = (par, w, h, d, m, x, y, z, r) => mesh(par, new THREE.BoxGeometry(w, h, d), m, [x, y, z], [1, 1, 1], r || [0, 0, 0]);
  const cyl = (par, r0, r1, h, m, x, y, z, seg = 24) => mesh(par, new THREE.CylinderGeometry(r0, r1, h, seg), m, [x, y, z]);
  const tex = (w, h, f, rep) => { const t = core.canvasTex(w, h, f, rep); t.anisotropy = 8; return t; };
  const ALL = [], EXT = [];
  const mkStage = (O, M, mood) => { const g = new THREE.Group(); g.position.copy(O); g.visible = false; core.scene.add(g);
    const st = { group: g, O, M, u: .886 * M, mood, p: (x, y, z) => [O.x + x, O.y + y, O.z + z], v: (x, y, z) => V(O.x + x, O.y + y, O.z + z),
      use(t, m = {}) { S.use(null, t); for (const k of ALL) k.group.visible = false; g.visible = true; S.lights.apply(Object.assign({}, mood, m), O); core.scene.fog = st.fog || null; return st; } };
    ALL.push(st); return st; };
  const steel = SM('#c3ccd3', { roughness: .28, metalness: .65 }), chrome = SM('#e4eaef', { roughness: .12, metalness: .9 });
  const waterM = new THREE.MeshStandardMaterial({ color: '#9fdcff', roughness: .04, metalness: .15, transparent: true, opacity: .62, depthWrite: false, emissive: '#2a6a9a', emissiveIntensity: .35 });

  // ================================= SINK: kitchen sink, Day 6 (M = 48) =================================
  const SINK = mkStage(V(4200, 0, 0), 48, { keyDir: [-8, 5, 3], keyCol: '#FFD9A0', keyI: 3.0, hemiSky: '#a9c6ff', hemiGround: '#5a5a6a', hemi: .7,   // full7: warm window key from the LEFT, cool fill
    rimA: '#fff0d8', rimAI: 2.4, rimB: '#9ec4ff', rimBI: 1.2, exp: .95, con: 1.22, sat: 1.25, tint: [1.02, 1.0, .97], vig: .32, env: .45, shadowR: 26, bloomS: .35 });
  { const g = SINK.group;
    const stone = tex(512, 512, (c, w, h) => { c.fillStyle = '#e9e3d8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { c.fillStyle = ['#d6cfc2', '#f6f2ea', '#bfb6a8', '#cdbfa8'][i % 4]; c.fillRect(hash(i) * w, hash(i + .3) * h, 1 + hash(i + .7) * 3, 1 + hash(i + .9) * 3); } }, [8, 4]);
    const top = SM('#ffffff', { map: stone, roughness: .45 });
    for (const [x0, x1, z0, z1] of [[-60, 60, -5, 4], [-60, 60, -34, -20], [-60, -9, -20, -5], [9, 60, -20, -5]]) box(g, x1 - x0, 1.2, z1 - z0, top, (x0 + x1) / 2, -.6, (z0 + z1) / 2);
    box(g, 120, 37, 1, SM('#5f8fa8', { roughness: .6 }), 0, -19.7, 4.6);                       // cabinet front (teal-blue doors)
    for (const x of [-30, 0, 30]) box(g, .6, 30, .4, SM('#2f4f60'), x, -20, 5.2);
    box(g, 120, 1.4, 1.6, SM('#d8d2c6'), 0, -.7, 4.4);                                          // counter edge
    // steel rim (y 0 .. .2) + basin walls + floor with an open drain
    for (const [x0, x1, z0, z1] of [[-10.6, 10.6, -5, -3.4], [-10.6, 10.6, -21.6, -20], [-10.6, -9, -20, -5], [9, 10.6, -20, -5]]) box(g, x1 - x0, .2, z1 - z0, steel, (x0 + x1) / 2, .1, (z0 + z1) / 2);
    const reflT = tex(512, 256, (c, w, h) => { c.fillStyle = '#b7c0c8'; c.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 3 ? 'rgba(122,190,205,.55)' : 'rgba(150,205,214,.5)'; c.fillRect(x * 64 + 4, y * 64 + 4, 56, 56); }
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(90,100,110,.35)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }, [2, 1]);   // full4: the tiled backsplash reflected in the steel
    const wallM = SM('#ffffff', { map: reflT, roughness: .3, metalness: .45, side: THREE.DoubleSide });
    box(g, 18, 7.7, .2, wallM, 0, -3.85, -5.1); box(g, 18, 7.7, .2, wallM, 0, -3.85, -19.9); box(g, .2, 7.7, 15, wallM, -8.9, -3.85, -12.5); box(g, .2, 7.7, 15, wallM, 8.9, -3.85, -12.5);
    const DR = [2.5, -11.5], sh = new THREE.Shape(); sh.moveTo(-9, -20); sh.lineTo(9, -20); sh.lineTo(9, -5); sh.lineTo(-9, -5); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(DR[0], DR[1], 1.5, 0, PI * 2, true); sh.holes.push(hole);
    const brushed = tex(256, 256, (c, w, h) => { c.fillStyle = '#b8c1c9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = hash(i) > .5 ? 'rgba(255,255,255,.18)' : 'rgba(60,70,80,.12)'; c.fillRect(0, hash(i + .4) * h, w, 1); } }, [3, 3]);
    const fl = mesh(g, new THREE.ShapeGeometry(sh), SM('#ffffff', { map: brushed, roughness: .3, metalness: .55 }), [0, -7.7, 0], [1, 1, 1], [PI / 2, 0, 0], false); fl.material.side = THREE.DoubleSide;
    mesh(g, new THREE.TorusGeometry(1.55, .16, 8, 40), chrome, [DR[0], -7.68, DR[1]], [1, 1, 1], [PI / 2, 0, 0]);   // drain flange
    const pit = mesh(g, new THREE.CylinderGeometry(1.5, 1.4, 6, 32, 1, true), BM('#0c0a0a', { side: THREE.BackSide }), [DR[0], -10.7, DR[1]], [1, 1, 1], [0, 0, 0], false); noOL(pit);
    mesh(g, new THREE.CircleGeometry(1.5, 32), BM('#050404'), [DR[0], -13.6, DR[1]], [1, 1, 1], [-PI / 2, 0, 0], false);
    SINK.drain = SINK.v(DR[0], -7.7, DR[1]);
    // faucet: base, tower, gooseneck arc, spout, lever
    cyl(g, 1.7, 1.9, 1.0, chrome, 0, .5, -24); cyl(g, 1.05, 1.15, 15, chrome, 0, 8.5, -24);
    mesh(g, new THREE.TorusGeometry(5, 1.0, 14, 40, PI), chrome, [0, 16, -19], [1, 1, 1], [0, PI / 2, 0]);
    cyl(g, 1.15, 1.0, 2.2, chrome, 0, 14.9, -14); cyl(g, .55, .55, .2, BM('#4a5560'), 0, 13.8, -14, 16);
    const lever = new THREE.Group(); lever.position.set(1.0, 10, -24); g.add(lever); box(lever, 4.0, .7, .9, chrome, 1.8, .4, 0, [0, 0, .25]);
    SINK.tip = SINK.v(0, 13.75, -14);
    // full4: specular highlight strips + glints on the chrome
    const hiM = BM('#ffffff', { toneMapped: false, transparent: true, opacity: .85 });
    noOL(mesh(g, new THREE.BoxGeometry(.22, 14, .05), hiM, [-.45, 8.5, -22.88], [1, 1, 1], [0, 0, 0], false)); noOL(mesh(g, new THREE.BoxGeometry(.12, 13, .05), hiM, [.35, 8.6, -22.9], [1, 1, 1], [0, 0, 0], false));
    noOL(mesh(g, new THREE.TorusGeometry(5.95, .09, 6, 40, PI * .8), hiM, [-.45, 16, -19], [1, 1, 1], [0, PI / 2, .3], false)); noOL(mesh(g, new THREE.BoxGeometry(.16, 1.8, .05), hiM, [-.42, 14.9, -12.9], [1, 1, 1], [0, 0, 0], false));
    for (const [x, y, z, r] of [[-.6, 16.8, -19.2, 1.6], [-.4, 6, -22.8, 1.1], [-.5, 15.4, -13.0, .9]]) { const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))); sp.position.set(x, y, z); sp.scale.setScalar(r); g.add(sp); }
    // full4: dish soap bottle + sponge on the back deck, water beads on the rim / basin floor
    cyl(g, 2.0, 2.2, 7.5, SM('#ff7ab0', { roughness: .25, transparent: true, opacity: .9 }), -6.5, 3.75, -23.5); cyl(g, .6, .9, 1.8, SM('#ffffff'), -6.5, 8.4, -23.5); box(g, 1.6, .5, .3, SM('#ffffff'), -6.5, 9.4, -23.2);
    { const sg = new THREE.Group(); sg.position.set(6.5, 0, -23); sg.rotation.y = .25; g.add(sg); box(sg, 7.5, 2.4, 4.6, SM('#ffd84a', { roughness: .95 }), 0, 2.0, 0); box(sg, 7.5, 1.0, 4.6, SM('#3a9a4a', { roughness: 1 }), 0, .5, 0); }
    const beadM = new THREE.MeshStandardMaterial({ color: '#dff4ff', roughness: .02, metalness: .2, transparent: true, opacity: .4, emissive: '#5a9ac0', emissiveIntensity: .2 });
    const beadG = new THREE.SphereGeometry(1, 16, 10), BEADS = [...Array(9)].map(() => { const b = noOL(mesh(g, beadG, beadM, [0, 0, 0], [1, 1, 1], [0, 0, 0], false)); b.visible = false;
      const gl = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))); gl.scale.setScalar(.9); gl.position.set(-.3, .45, .4); b.add(gl); return b; });
    SINK.beadList = BEADS;
    SINK.beads = (zp, t, rim = false) => BEADS.forEach((b, i) => { if (i > 4) { b.visible = false; return; } const a = i * 2.4 + .6, r = .9 + (i % 3) * .5, rr = .055 + .035 * ((i * .37) % 1); b.visible = true;   // full4: 5 small beads
      b.position.set(zp[0] - SINK.O.x + Math.cos(a) * r * (rim ? 1.6 : 1), zp[1] - SINK.O.y + rr * .55, zp[2] - SINK.O.z + (rim ? .25 * Math.sin(a) : Math.sin(a) * r * .8)); b.scale.set(rr, rr * .7, rr); });
    // backsplash tiles + morning window + light shafts
    const tiles = tex(512, 512, (c, w, h) => { c.fillStyle = '#5f7f92'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 3 ? '#8fc4cf' : '#7ab3c2'; c.fillRect(x * 128 + 3, y * 64 + 3, 122, 58); } }, [6, 3]);
    box(g, 120, 34, 1, SM('#ffffff', { map: tiles, roughness: .35 }), 0, 17, -34.5);
    box(g, 120, 30, 1, SM('#f1e6d6'), 0, 49, -34.5);
    const winT = tex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0ff'); gr.addColorStop(.6, '#ffe9c4'); gr.addColorStop(1, '#ffc98a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(w * .3, h * .72, 26, 0, 7); c.fill(); c.fillStyle = '#7fae6a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 32, h, 40 + hash(i) * 30, 0, 7); c.fill(); } });
    const win = noOL(mesh(g, new THREE.PlaneGeometry(48, 26), BM('#ffffff', { map: winT, toneMapped: false }), [0, 46, -33.9], [1, 1, 1], [0, 0, 0], false));
    const frm = SM('#ffffff', { roughness: .5 }); box(g, 50, 1.4, 1.6, frm, 0, 33, -33.6); box(g, 50, 1.4, 1.6, frm, 0, 59, -33.6); box(g, 1.4, 27, 1.6, frm, -24.5, 46, -33.6); box(g, 1.4, 27, 1.6, frm, 24.5, 46, -33.6); box(g, 1, 26, 1.2, frm, 0, 46, -33.5);
    SINK.shafts = [0, 1, 2].map(i => { const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#FFD9A0', transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
      m.position.set(-12 + i * 11, 26, -22); m.scale.set(5 + i * 2, 46, 1); m.rotation.set(-.55, .15 * (i - 1), 0); m.castShadow = false; g.add(m); return m; });
    // counter props: soap bottle, mug, 2-euro coin (on the front rim)
    cyl(g, 3.3, 3.3, 9, SM('#3fbf7a', { roughness: .3, transparent: true, opacity: .92 }), 15, 4.5, -25); cyl(g, 1.0, 1.4, 2.5, SM('#f4f4f4'), 15, 10.2, -25);
    cyl(g, 3.6, 3.4, 8.5, SM('#e8603c', { roughness: .4 }), -21, 4.25, -13); mesh(g, new THREE.TorusGeometry(2.3, .55, 8, 20), SM('#e8603c'), [-24.6, 4.6, -13], [1, 1, 1], [0, PI / 2, 0]);
    const coinT = tex(256, 256, (c, w, h) => { c.fillStyle = '#d9b44a'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#c9ced2'; c.beginPath(); c.arc(128, 128, 84, 0, 7); c.fill();
      c.strokeStyle = 'rgba(80,60,20,.6)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.arc(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106, 6, 0, 7); c.stroke(); }
      c.fillStyle = '#6a7076'; c.font = '900 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2', 128, 134); });
    const coin = new THREE.Group(); coin.position.set(-2.4, .2, -4.2); g.add(coin);
    cyl(coin, .553, .553, .094, SM('#d9b44a', { roughness: .35, metalness: .7 }), 0, .047, 0, 40);
    noOL(mesh(coin, new THREE.CircleGeometry(.553, 40), SM('#ffffff', { map: coinT, roughness: .35, metalness: .6 }), [0, .096, 0], [1, 1, 1], [-PI / 2, 0, 0], false));
    SINK.coin = coin;
    // water: forming/falling drop, blob around Zed, puddle, sticky strands
    SINK.drop = mesh(g, new THREE.SphereGeometry(1, 24, 16), waterM, [0, 0, 0], [1, 1, 1], [0, 0, 0], false); SINK.drop.visible = false;
    SINK.blob = mesh(g, new THREE.SphereGeometry(1, 32, 20), waterM, [0, 0, 0], [1, 1, 1], [0, 0, 0], false); SINK.blob.visible = false;
    SINK.puddle = noOL(mesh(g, new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: .03, metalness: .3, transparent: true, opacity: .55, depthWrite: false }), [0, 0, 0], [1, 1, 1], [-PI / 2, 0, 0], false)); SINK.puddle.visible = false;
    SINK.strands = [0, 1, 2, 3].map(() => { const m = mesh(g, new THREE.CylinderGeometry(1, 1, 1, 10), waterM, [0, 0, 0], [1, 1, 1], [0, 0, 0], false); m.visible = false; return m; });
    SINK.strand = (i, a, b, r) => { const m = SINK.strands[i], A = a.clone().sub(SINK.O), B = b.clone().sub(SINK.O), d = B.clone().sub(A), l = d.length();
      m.visible = l > .01; m.position.copy(A).addScaledVector(d, .5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    // sponge (Mom's) + soap bubbles
    const sponge = new THREE.Group(); g.add(sponge); sponge.visible = false; box(sponge, 4.3, 1.9, 2.8, SM('#ffd84a', { roughness: .95 }), 0, .95, 0); box(sponge, 4.3, .9, 2.8, SM('#3a9a4a', { roughness: 1 }), 0, -.45, 0); SINK.sponge = sponge;
    const bubM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .02, metalness: .3, transparent: true, opacity: .32, depthWrite: false, emissive: '#a0c8ff', emissiveIntensity: .25 });
    SINK.bubbles = [...Array(12)].map(() => { const b = mesh(g, new THREE.SphereGeometry(1, 16, 12), bubM, [0, 0, 0], [1, 1, 1], [0, 0, 0], false); b.visible = false; return b; });
  }
  // ---- spider (house spider, body ~1 cm, leg span ~4 cm; built in cm, group scaled by .425 = SINK cm) ----
  { const sp = new THREE.Group(), g = SINK.group; g.add(sp); sp.visible = false; SINK.spider = sp; const body = new THREE.Group(); sp.add(body);
    const furT = tex(256, 256, (c, w, h) => { c.fillStyle = '#7a5638'; c.fillRect(0, 0, w, h); c.fillStyle = '#4e3422'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(w / 2, 30 + i * 48, 70 - i * 9, 12, 0, 0, 7); c.fill(); } c.fillStyle = '#a07a52'; c.fillRect(w / 2 - 8, 0, 16, h); });
    const furM = SM('#ffffff', { map: furT, roughness: .9 }), legM = SM('#5a3e2a', { roughness: .85 });
    mesh(body, new THREE.SphereGeometry(1, 20, 14), furM, [0, .55, -.45], [.36, .3, .48]);   // abdomen
    mesh(body, new THREE.SphereGeometry(1, 20, 14), SM('#6a4a30'), [0, .55, .12], [.24, .2, .28]);   // cephalothorax
    const eyeM = SM('#080608', { roughness: .08, metalness: .3 }), glM = BM('#ffffff');
    const eyes = [[-.07, .72, .36, .055], [.07, .72, .36, .055], [-.15, .69, .31, .035], [.15, .69, .31, .035], [-.1, .79, .3, .03], [.1, .79, .3, .03], [-.17, .76, .25, .028], [.17, .76, .25, .028]];
    SINK.spEyes = eyes.map(([x, y, z, r]) => { const e = mesh(body, new THREE.SphereGeometry(r, 12, 10), eyeM, [x, y, z]); noOL(mesh(e, new THREE.SphereGeometry(r * .32, 8, 6), glM, [r * .35, r * .4, r * .7], [1, 1, 1], [0, 0, 0], false)); return e; });
    for (const sx of [-1, 1]) mesh(body, new THREE.SphereGeometry(.05, 10, 8), legM, [sx * .06, .5, .42], [1, 1.6, 1]);   // pedipalps
    const seg = () => mesh(sp, new THREE.CylinderGeometry(.035, .03, 1, 8), legM, [0, 0, 0], [1, 1, 1], [0, 0, 0], true);
    SINK.spLegs = [...Array(8)].map((_, i) => ({ a: seg(), b: seg(), k: noOL(mesh(sp, new THREE.SphereGeometry(.045, 8, 6), legM)) }));
    const place = (m, A, B) => { const d = B.clone().sub(A), l = d.length(); m.position.copy(A).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    // setSpider(pos(world V3), rotY, t, o): o.wave 0..1 (front-right leg waves), o.rise 0..1 (climb out: body below the floor -> standing), o.scale (default .425)
    SINK.setSpider = (pos, rotY, t, o = {}) => { const s = o.scale ?? .425, rise = o.rise ?? 1; sp.visible = true; sp.position.copy(pos).sub(SINK.O); sp.rotation.set(0, rotY, 0); sp.scale.setScalar(s);
      body.position.y = (rise - 1) * 1.6 + .02 * Math.sin(t * 7); body.rotation.x = -.35 * (1 - rise);
      for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, j = i % 4, ang = (-.9 + j * .55) * 1.0, Lg = SINK.spLegs[i];
        const hip = V(side * .16, .55 + body.position.y, .2 - j * .1), dir = V(side * Math.cos(ang), 0, -Math.sin(ang) * 1.0 + .25);
        dir.normalize(); let foot = V(side * .16, 0, .2 - j * .1).addScaledVector(dir, 1.75); foot.y = 0; if (rise < 1) foot.y = Math.min(0, (rise - 1) * 1.2 + .3 * (j === 0 ? 1 : 0));
        const step = Math.max(0, Math.sin(t * 9 + i * 1.7)) * .12 * (o.walk ?? 0); foot.y += step;
        if (o.wave && side === 1 && j === 0) { const w = o.wave; foot = hip.clone().add(V(.55 + .25 * Math.sin(t * 2 * PI * 2.2) * w, .9 * w + .1, .9)); }
        const knee = hip.clone().lerp(foot, .45).add(V(0, .75 + .1 * Math.sin(t * 3 + i), 0)); place(Lg.a, hip, knee); place(Lg.b, knee, foot); Lg.k.position.copy(knee); }
      SINK.spEyes.forEach((e, i) => e.scale.setScalar(o.blink && i < 2 ? .15 : 1)); };
  }

  // ================================= BOX: inside Pete's box, Day 7 (M = 128) =================================
  const BOX = mkStage(V(4800, 0, 0), 128, { keyDir: [0, 9, 1], keyCol: '#ffe9b8', keyI: .45, hemiSky: '#6a5a4a', hemiGround: '#1a1410', hemi: .25, rimA: '#ffd28a', rimAI: 1.2, rimB: '#6a8aff', rimBI: .5, exp: .95, con: 1.2, sat: 1.1, vig: .55, shadowR: 30 });
  { const g = BOX.group, W = 50, H = 38.6, D = 38.6;
    const card = tex(512, 512, (c, w, h) => { c.fillStyle = '#a77a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? 'rgba(80,50,20,.12)' : 'rgba(255,230,190,.06)'; c.fillRect(i * 8, 0, 4, h); }
      c.fillStyle = 'rgba(60,30,10,.25)'; c.font = '900 120px sans-serif'; c.textAlign = 'center'; c.save(); c.translate(w / 2, h / 2); c.scale(-1, 1); c.fillText('FRAGILE', 0, 40); c.restore(); }, [2, 2]);
    const cm = SM('#ffffff', { map: card, roughness: 1, side: THREE.BackSide });
    mesh(g, new THREE.BoxGeometry(W, H, D), cm, [0, H / 2, 0], [1, 1, 1], [0, 0, 0], false).castShadow = false;
    const seam = noOL(mesh(g, new THREE.PlaneGeometry(W * .9, .5), BM('#fff2c8', { toneMapped: false }), [0, H - .05, 0], [1, 1, 1], [PI / 2, 0, 0], false));
    BOX.seam = seam;
    const beamM = new THREE.MeshBasicMaterial({ color: '#fff1b0', transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const beam = noOL(new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), beamM)); beam.castShadow = false; g.add(beam);
    const spot = new THREE.PointLight('#ffe8b0', 0, 60, 1.2); g.add(spot);
    const torch = new THREE.Group(); g.add(torch); cyl(torch, .12, .1, .7, SM('#e0402a', { roughness: .4 }), 0, 0, 0, 14); cyl(torch, .17, .12, .22, chrome, 0, .43, 0, 14); noOL(mesh(torch, new THREE.CircleGeometry(.15, 14), BM('#fffbe0', { toneMapped: false }), [0, .545, 0], [1, 1, 1], [-PI / 2, 0, 0], false));
    BOX.beam = (from, dir, k = 1, len = 22) => { const A = from.clone().sub(BOX.O), d = dir.clone().normalize(); torch.visible = true; torch.position.copy(A); torch.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      beam.visible = k > 0; beam.position.copy(A).addScaledVector(d, len / 2 + .5); beam.scale.set(len * .32, len, len * .32); beam.quaternion.setFromUnitVectors(V(0, -1, 0), d); beamM.opacity = .2 * k;
      spot.position.copy(A).addScaledVector(d, 6); spot.intensity = 220 * k; };
  }

  // ================================= exterior props (world units, next to the house set) =================================
  const ext = {}; const eg = (o) => { o.visible = false; core.scene.add(o); EXT.push(o); return o; };
  { // Pete's van (~5.2 m long, 2.5 m tall), origin = ground centre, faces +x; rear doors at -x
    const van = eg(new THREE.Group()); ext.van = van;
    const logo = tex(1024, 256, (c, w, h) => { c.fillStyle = '#f7f7f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a5fd0'; c.fillRect(0, h - 70, w, 70); c.fillStyle = '#ffcf2a'; c.fillRect(0, h - 84, w, 14);
      c.fillStyle = '#2a5fd0'; c.font = '900 92px sans-serif'; c.textAlign = 'center'; c.fillText("PETE'S PARCELS", w / 2, 112); c.fillStyle = '#d23a2e'; c.font = '800 38px sans-serif'; c.fillText('FRAGILE? WE TRY.', w / 2, 158); });
    const bodyM = SM('#f7f7f2', { roughness: .45 }), side = SM('#ffffff', { map: logo, roughness: .45 });
    const cargo = box(van, 3.6, 2.2, 2.1, [bodyM, bodyM, bodyM, bodyM, side, side], -.6, 1.55, 0);
    box(van, 1.5, 1.5, 2.05, SM('#2a5fd0', { roughness: .4 }), 1.95, 1.2, 0); box(van, .08, .8, 1.8, SM('#9fd0ff', { roughness: .05, metalness: .3 }), 2.66, 1.55, 0, [0, 0, -.35]);
    for (const [x, z] of [[-1.6, 1.0], [-1.6, -1.0], [1.8, 1.0], [1.8, -1.0]]) { const w = mesh(van, new THREE.CylinderGeometry(.42, .42, .3, 20), SM('#1e1e24'), [x, .42, z], [1, 1, 1], [PI / 2, 0, 0]); cyl(w, .2, .2, .32, SM('#c8ccd0'), 0, 0, 0, 14); }
    box(van, .2, .25, 2.1, SM('#3a3a44'), 2.72, .5, 0); for (const z of [-.75, .75]) box(van, .05, .18, .3, BM('#fff6c8', { toneMapped: false }), 2.73, .9, z);
    ext.doors = [-1, 1].map(sd => { const h = new THREE.Group(); h.position.set(-2.4, 1.55, sd * 1.05); van.add(h); box(h, .06, 2.1, 1.04, bodyM, 0, 0, -sd * .52); box(h, .07, .5, .7, SM('#9fd0ff', { roughness: .05 }), -.01, .45, -sd * .52); return { h, sd }; });
    box(van, .1, 2.1, 2.0, SM('#2a2a30'), -2.33, 1.55, 0);   // dark cargo interior face (seen with the doors open)
    { const lm = SM('#4a4a56', { roughness: .9, side: THREE.BackSide }), nm = new THREE.MeshBasicMaterial({ visible: false });   // full5: cargo bay interior (seen from inside), ribs + strap
      const ln = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 1.95), [lm, lm, lm, SM('#3a3a42', { roughness: 1, side: THREE.BackSide }), lm, lm]); ln.position.set(-.6, 1.55, 0); ln.receiveShadow = true; ln.userData.noOutline = true; van.add(ln);
      for (const x of [-1.9, -1.0, -.1, .8]) for (const z of [-.95, .95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.07, 1.9, .05), SM('#6a6a76')); r.position.set(x, 1.55, z); van.add(r); } }
    ext.setVan = (pos, rotY, open = 0, t = 0, drive = 0) => { van.visible = true; van.position.set(...pos); van.rotation.set(0, rotY, 0); van.position.y += drive > 0 ? .02 * Math.sin(t * 40) : 0;
      ext.doors.forEach(({ h, sd }) => h.rotation.y = sd * open * 1.9); };
  }
  { // dog flap in the front door (house-local x -3.8, z 4 -> world 596.2, -11): hinged at the top
    const fl = eg(new THREE.Group()); ext.flap = fl; const p = new THREE.Group(); fl.add(p); box(p, .34, .34, .03, SM('#c9cfd6', { roughness: .4, transparent: true, opacity: .85 }), 0, -.17, 0);
    box(fl, .42, .05, .05, SM('#6a6a70'), 0, .02, 0); ext.setFlap = (pos, swing) => { fl.visible = true; fl.position.set(...pos); p.rotation.x = -swing; };
  }
  { // box lid flaps for Pete's box (local to the box: .44 x .34 x .34, origin bottom centre) + tape strip
    const flaps = []; const fm = SM('#c8925a', { roughness: .95 });
    for (const sd of [-1, 1]) { const h = new THREE.Group(); h.position.set(0, .34, sd * .17); const m = new THREE.Mesh(new THREE.BoxGeometry(.43, .01, .17), fm); m.position.z = -sd * .085; m.castShadow = true; h.add(m); flaps.push({ h, sd }); }
    const tape = new THREE.Mesh(new THREE.BoxGeometry(.07, .008, .36), SM('#d9c9a0', { roughness: .3, transparent: true, opacity: .9 })); tape.position.set(0, .346, 0);
    ext.boxFlaps = (bx, open, tapeK = 0) => { for (const { h, sd } of flaps) { if (h.parent !== bx) bx.add(h); h.visible = true; h.rotation.x = sd * open * 2.2; } if (tape.parent !== bx) bx.add(tape); tape.visible = tapeK > 0; tape.scale.set(1, 1, Math.max(.01, tapeK)); tape.position.z = .18 - .18 * tapeK; };
    ext.hideFlaps = () => { for (const { h } of flaps) h.visible = false; tape.visible = false; };
  }
  { // Zed's breathing tube (a cut bendy-straw piece, red/white stripes), origin = mouth end, runs +y
    const stT = tex(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff4a5a'; c.fillRect(0, i * 32, w, 32); } });
    const st = eg(new THREE.Group()); ext.straw = st; const m = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 4, 16, 1, true), SM('#ffffff', { map: stT, roughness: .35, side: THREE.DoubleSide })); m.position.y = 2; m.castShadow = true; st.add(m);
    const m2 = new THREE.Mesh(new THREE.TorusGeometry(1.2, .5, 10, 16, PI / 2), SM('#ffffff', { map: stT, roughness: .35 })); m2.position.set(-1.2, 4, 0); st.add(m2);
  }
  { // sound rings (thin inked torus) + breath spiral (pink tube helix)
    const rm = new THREE.MeshBasicMaterial({ color: '#7ff0ff', transparent: true, opacity: .9, toneMapped: false });
    ext.rings = [...Array(6)].map(() => eg(new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 48), rm.clone())));
    const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * PI * 6, r = .25 + i / 80 * .75; pts.push(V(Math.cos(a) * r, i / 80 * 2.2, Math.sin(a) * r)); }
    ext.spiral = eg(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .06, 6), new THREE.MeshBasicMaterial({ color: '#ff5ab8', transparent: true, opacity: .85, toneMapped: false })));
    noOL(ext.spiral); ext.rings.forEach(noOL);
  }
  const hideAll = () => { for (const k of ALL) k.group.visible = false; (SINK.beadList || []).forEach(b => b.visible = false); for (const o of EXT) o.visible = false; ext.hideFlaps(); SINK.spider.visible = false; core.scene.fog = null; };
  return { SINK, BOX, ext, hideAll };
}
