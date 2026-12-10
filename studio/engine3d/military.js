// ===== military.js — 1940s field kit + countryside for war-era shorts (S08+) =====
// Reference study (user, S08): refs fill EVERY frame with chunky, textured, readable props (carts, racks, sandbags,
// crates, tents, vehicles) and ground clutter. Everything here is low-poly (flat shading, ink outline from the
// outline pass) but carries painted canvas detail (rivets, seams, canvas weave, tread links, stencils).
//   const MI = makeMil(THREE, core, TX, seed)
//   vehicles : MI.sherman({ inflatable, color, num }) MI.halftrack({ speakers }) MI.truck({ canvas }) MI.cannon()
//              MI.bulldozer() MI.bicycle({ color }) MI.boat()          (front = +x, pivot on the ground centre)
//   camp     : MI.tent({ w, d, h }) MI.sandbags(g, { n, r|len, rows }) MI.crate MI.jerrycan MI.easel({ art })
//              MI.compressor() MI.hose(points) MI.radio() MI.mic() MI.lantern({ light }) MI.stringLights(g, a, b, n)
//              MI.pennant(text, color) MI.folder({ stamp }) MI.binoMask() (camera-attached POV mask)
//   country  : MI.hedgerow(g, { a, b, h }) MI.farmhouse({ w, d, floors }) MI.haystack() MI.fence(g, a, b)
//              MI.appleTree() MI.poppies(g, area, n) MI.bunker() MI.wire(g, a, b) MI.tracks(g, pts) (tread decals)
//   inserts  : MI.paper(w, h, draw(g, W, H, t)) → { mesh, update(t) }  animated paper/grid board for explainer cutaways
//   every frame: MI.update(t)
// Deterministic in t. Inflatables: obj.userData.inflate(k 0..1) and .wobble(t, t0, amp).
const PI = Math.PI, TAU = PI * 2;
function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0, ((s ^ (s >>> 7)) >>> 0) % 100000) / 100000); }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = c => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1))));
  return '#' + [m(r), m(g), m(b)].map(c => c.toString(16).padStart(2, '0')).join('');
}
export const OD = '#5E6B3A', OD2 = '#6F7C45', RUBBER = '#66764A';

export function makeMil(THREE, core, TX, seed = 41) {
  const R = rng(seed), items = [], texCache = new Map();
  const ctex = (key, w, h, draw, rep = [1, 1]) => { if (!texCache.has(key)) texCache.set(key, core.canvasTex(w, h, draw)); const t = texCache.get(key).clone(); t.needsUpdate = true; t.repeat.set(...rep); return t; };
  const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 10, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const noInk = o => { o.userData.noOutline = true; return o; };
  const add = (obj, fn) => items.push({ obj, fn });
  const ext = (pts, depth, bevel = .04) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g; };

  // ---------------------------------------------------------------- textures
  // painted steel: panel seams, rivet rows, chipped edges, mud splatter low down, optional stencil + star
  function steelTex(base, { star = false, num = '', mud = .6, seams = 3, rubber = false } = {}) {
    return ctex(['steel', base, star, num, mud, seams, rubber].join('|'), 512, 256, (g, w, h) => {
      const r = rng(base.length * 31 + seams);
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,230'},${.03 + r() * .05})`; g.fillRect(r() * w, r() * h, 1 + r() * 6, 1 + r() * 3); }
      if (rubber) { // inflatable: glossy highlight bands, glued seam strips with stitch dots, a patch
        for (let i = 1; i < 6; i++) { g.fillStyle = 'rgba(255,255,220,.10)'; g.fillRect(0, i * h / 6 - 6, w, 4); g.fillStyle = shade(base, .78); g.fillRect(0, i * h / 6, w, 5); g.fillStyle = 'rgba(30,30,20,.5)'; for (let x = 4; x < w; x += 10) g.fillRect(x, i * h / 6 + 1.5, 4, 2); }
        g.fillStyle = shade(base, 1.18); g.beginPath(); g.ellipse(w * .7, h * .3, 22, 14, .2, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,30,20,.6)'; g.lineWidth = 2; g.stroke();
      } else {
        for (let i = 1; i <= seams; i++) { const x = i * w / (seams + 1); g.fillStyle = 'rgba(20,20,10,.45)'; g.fillRect(x, 0, 2.5, h); g.fillStyle = 'rgba(255,255,230,.18)'; g.fillRect(x + 2.5, 0, 1.5, h);
          for (let y = 8; y < h; y += 16) { g.fillStyle = 'rgba(20,20,10,.55)'; g.beginPath(); g.arc(x - 6, y, 2.2, 0, TAU); g.arc(x + 9, y, 2.2, 0, TAU); g.fill(); } }
        for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(90,80,70,.55)'; g.fillRect(r() * w, r() < .5 ? r() * 8 : h - r() * 8, 2 + r() * 8, 2 + r() * 3); }   // chipped edges
      }
      if (mud) { for (let i = 0; i < 260 * mud; i++) { const y = h - Math.pow(r(), 2.2) * h * .5; g.fillStyle = `rgba(${90 + r() * 30},${70 + r() * 20},45,${.25 + r() * .35})`; g.beginPath(); g.arc(r() * w, y, 1 + r() * 5, 0, TAU); g.fill(); } }
      if (star) { const cx = w * .35, cy = h * .5, R1 = 52, R2 = 21; g.fillStyle = '#F2F0E4'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? R2 : R1; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill();
        g.strokeStyle = '#F2F0E4'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 64, 0, TAU); g.stroke(); }
      if (num) { g.fillStyle = '#F2F0E4'; g.font = 'bold 44px Arial'; g.fillText(num, w * .62, h * .62); }
    });
  }
  function treadTex() { return ctex('tread', 64, 256, (g, w, h) => { g.fillStyle = '#2E2C28'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = '#4A4640'; g.fillRect(2, y + 2, w - 4, 10); g.fillStyle = '#6A6458'; g.fillRect(w / 2 - 6, y + 4, 12, 6); } }); }
  function canvasClothTex(base = '#8A8656') { return ctex('cloth' + base, 256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${.04 + r() * .05})`; g.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,255,220,${.03 + r() * .04})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(60,50,30,.12)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 14, r() * 3, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(40,30,20,.35)'; g.fillRect(0, h / 2 - 2, w, 4); }); }
  const steelM = (base, o) => { const m = MS('#ffffff', { map: steelTex(base, o), roughness: o?.rubber ? .45 : .7, metalness: o?.rubber ? 0 : .15, flatShading: true }); return m; };
  // S08 premium: soft contact-AO blob under every vehicle (refs: heavy things sit IN the ground, no floating)
  const aoTex = core.canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.55, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, color: '#1A1410', opacity: .6, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const ao = (g, w, d) => { const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(w, d), aoMat)); m.rotation.x = -PI / 2; m.position.y = .04; m.renderOrder = 1; g.add(m); return m; };
  const dark = MF('#2A2A26'), metalD = MS('#3A3A36', { metalness: .4, roughness: .5 }), tyre = MF('#1E1E1C'), hub = MF('#6A6A60');

  function wheel(g, r, w, x, y, z, m = tyre) { const o = Cy(g, r, r, w, m, x, y, z, 12); o.rotation.x = PI / 2; const h = Cy(g, r * .5, r * .5, w + .02, hub, x, y, z, 8); h.rotation.x = PI / 2; o.userData.r = r; return o; }
  function trackRun(g, L, H, W, z, m) { // rounded track belt + road wheels
    const pts = []; const r = H / 2; for (let i = 0; i <= 8; i++) { const a = PI / 2 + i * PI / 8; pts.push([-L / 2 + r + Math.cos(a) * r, r + Math.sin(a) * r]); } for (let i = 0; i <= 8; i++) { const a = -PI / 2 + i * PI / 8; pts.push([L / 2 - r + Math.cos(a) * r * .9, r + Math.sin(a) * r]); }
    const belt = mesh(g, ext(pts, W, .02), m || MS('#ffffff', { map: treadTex(), roughness: .9 }), 0, 0, z); worldUVx(belt, .5);
    const ws = []; for (let i = 0; i < 5; i++) ws.push(wheel(g, H * .32, W + .04, -L / 2 + r + i * (L - 2 * r) / 4, H * .38, z, hub)); return ws;
  }
  function worldUVx(o, mpt) { try { TX.worldUV(o, mpt); } catch (e) { } }

  // ---------------------------------------------------------------- vehicles
  function sherman({ inflatable = false, color = null, num = '', scale = 1 } = {}) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.scale.setScalar(scale);
    const base = color || (inflatable ? RUBBER : OD);
    const m = steelM(base, { star: true, num, rubber: inflatable, mud: inflatable ? .1 : .7 });
    const bev = inflatable ? .14 : .04;
    // hull side profile (front = +x): sloped glacis, flat back
    const hull = mesh(body, ext([[-2.9, .55], [2.2, .55], [2.95, 1.25], [2.55, 1.95], [-2.6, 1.95], [-2.95, 1.6]], 2.5, bev), m, 0, 0, 0);
    const turret = new THREE.Group(); turret.position.set(-.2, 1.95, 0); body.add(turret);
    const tur = mesh(turret, new THREE.CylinderGeometry(1.05, 1.25, .95, inflatable ? 14 : 8), m, 0, .47, 0); tur.scale.z = .95;
    mesh(turret, new THREE.CylinderGeometry(.42, .5, .18, 8), MF(shade(base, .85)), -.35, 1.02, .3);   // hatch
    const gun = Cy(turret, .1, .13, 2.8, inflatable ? MF(shade(base, .9), { roughness: .5 }) : metalD, 2.3, .52, 0, 10); gun.rotation.z = PI / 2;
    Cy(turret, .2, .2, .5, MF(shade(base, .8)), 1.15, .52, 0, 8).rotation.z = PI / 2;   // mantlet
    if (!inflatable) { const ant = Cy(turret, .015, .015, 2.2, dark, -.8, 1.6, -.5, 4); ant.rotation.z = -.15; }
    const tm = inflatable ? MF(shade(base, .55), { roughness: .5 }) : null;
    const wl = [...trackRun(body, 5.9, 1.0, .62, 1.38, tm), ...trackRun(body, 5.9, 1.0, .62, -1.38, tm)];
    // gear on the deck: jerrycans, bedroll, tools (real only)
    if (!inflatable) { Bx(body, .5, .4, .3, MF('#4A5530'), -2.2, 2.15, .8); Cy(body, .2, .2, 1.2, MF('#7A6A44'), -2.2, 2.1, -.5, 8).rotation.x = PI / 2; const sh = Bx(body, 1.2, .06, .14, MF('#6B4A2A'), 1.2, 1.98, 1.1); sh.rotation.y = .2; }
    else { mesh(body, new THREE.CylinderGeometry(.06, .06, .25, 6), MF('#2A2A26'), -2.7, 1.5, 1.3); }   // valve
    const aoM = ao(g, 7.4, 3.8); g.userData = { body, turret, wheels: wl, inflatable, ao: aoM };
    g.userData.inflate = k => { const e = Math.max(.02, k); body.scale.set(1 + (1 - k) * .15, e, 1 + (1 - k) * .25); body.position.y = 0; turret.rotation.z = (1 - k) * -.3; gun.rotation.z = PI / 2 + (1 - k) * .9; };
    g.userData.wobble = (t, t0, amp = 1) => { const d = t - t0; if (d < 0 || d > 1.6) { body.scale.set(1, 1, 1); body.rotation.z = 0; return; } const w = Math.sin(d * 22) * Math.exp(-d * 3) * amp; body.scale.set(1 - w * .06, 1 + w * .08, 1 - w * .04); body.rotation.z = w * .03; turret.rotation.z = -w * .08; };
    return g;
  }
  function halftrack({ speakers = true, color = OD } = {}) {
    const g = new THREE.Group(), m = steelM(color, { star: true, mud: .8, seams: 2 });
    mesh(g, ext([[-2.6, .6], [1.0, .6], [1.0, 1.75], [-2.6, 1.75]], 2.1, .03), m);                 // armoured box
    mesh(g, ext([[1.0, .6], [2.9, .6], [2.95, 1.25], [2.3, 1.45], [1.0, 1.75]], 1.6, .03), m);      // hood
    Bx(g, .1, .55, 2.0, MF('#2A2E22'), 1.05, 2.05, 0);                                               // windshield frame
    const ws = mesh(g, new THREE.PlaneGeometry(1.9, .45), MF('#3E4C5C'), 1.125, 2.05, 0); ws.rotation.y = PI / 2; { const gl = mesh(g, new THREE.PlaneGeometry(.18, .5), MF('#B8D0DC'), 1.13, 2.05, .3); gl.rotation.set(0, PI / 2, .6); gl.userData.noOutline = true; }
    const wl = [wheel(g, .48, .3, 2.2, .48, 1.0), wheel(g, .48, .3, 2.2, .48, -1.0), ...trackRun(g, 3.0, .85, .5, 1.05).concat(trackRun(g, 3.0, .85, .5, -1.05))];
    wl.slice(2).forEach(w => w.position.x -= 1.0); g.children.filter(o => o.geometry?.type === 'ExtrudeGeometry' && o.material.map && o.material.map.image && o.material.map.repeat).forEach(() => {});
    const horns = [], mouths = [];
    if (speakers) {   // sonic deception rig: amplifier box + big horns on a turntable (S08: the "sound trucks")
      const amp = Bx(g, 1.4, .7, 1.4, MF('#4A4A40'), -1.2, 2.1, 0); amp.userData.isAmp = true;
      for (let i = 0; i < 3; i++) {
        const h = new THREE.Group(); h.position.set(-1.2 + (i - 1) * .1, 2.55 + i * .02, (i - 1) * .68); g.add(h);
        const cone = mesh(h, new THREE.CylinderGeometry(.42, .12, 1.3, 10, 1, true), MS('#8A8A7A', { side: THREE.DoubleSide, metalness: .35, roughness: .45 }), .65, 0, 0); cone.rotation.z = -PI / 2;
        const inside = noInk(mesh(h, new THREE.CircleGeometry(.4, 10), MS('#3A2A18', { emissive: '#FFB050', emissiveIntensity: .25 }), 1.29, 0, 0)); inside.rotation.y = PI / 2; mouths.push(inside);
        const halo = noInk(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#FFA040', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))); halo.position.set(1.4, 0, 0); halo.scale.setScalar(1.6); h.add(halo); inside.userData.halo = halo;
        h.rotation.y = .5 - i * .5; h.rotation.z = .12; horns.push(h);
      }
    }
    ao(g, 7, 3.2); g.userData = { wheels: wl, horns, mouths };
    return g;
  }
  function truck({ canvas = true, color = OD } = {}) {
    const g = new THREE.Group(), m = steelM(color, { star: true, mud: .8, seams: 2 });
    mesh(g, ext([[1.3, .75], [3.1, .75], [3.15, 1.35], [2.4, 1.55], [1.3, 1.6]], 1.6, .04), m);        // hood
    mesh(g, ext([[.2, .75], [1.35, .75], [1.35, 2.35], [.25, 2.35]], 2.0, .04), m);                     // cab
    const gl = mesh(g, new THREE.PlaneGeometry(1.7, .55), MS('#9EC4D6', { metalness: .3, roughness: .1 }), 1.37, 1.95, 0); gl.rotation.y = PI / 2;
    Bx(g, 4.0, .35, 2.3, m, -1.9, 1.0, 0);                                                              // bed
    if (canvas) { const c = mesh(g, new THREE.CylinderGeometry(1.15, 1.15, 4.0, 10, 1, false, 0, PI), MS('#ffffff', { map: canvasClothTex('#7F7E50'), flatShading: true, side: THREE.DoubleSide }), -1.9, 1.75, 0); c.rotation.z = PI / 2; c.rotation.x = -PI / 2; c.scale.set(1, 1, .9); }
    const wl = [wheel(g, .5, .35, 2.4, .5, .95), wheel(g, .5, .35, 2.4, .5, -.95), wheel(g, .5, .5, -1.2, .5, .95), wheel(g, .5, .5, -1.2, .5, -.95), wheel(g, .5, .5, -2.4, .5, .95), wheel(g, .5, .5, -2.4, .5, -.95)];
    ao(g, 7.4, 3.2); g.userData = { wheels: wl }; return g;
  }
  function cannon({ color = OD, inflatable = false } = {}) {
    const g = new THREE.Group(), m = steelM(color, { mud: .5, rubber: inflatable, seams: 1 });
    const bar = Cy(g, .09, .13, 3.0, inflatable ? MF(shade(color, .9)) : metalD, .9, 1.25, 0); bar.rotation.z = PI / 2 - .25;
    mesh(g, ext([[-.2, .6], [.5, .6], [.5, 1.7], [-.2, 1.5]], 1.4, .03), m).rotation.y = 0;          // shield + cradle
    for (const s of [-1, 1]) { const tr = Bx(g, 2.6, .12, .14, m, -1.3, .45, s * .5); tr.rotation.y = s * .25; tr.rotation.z = .12; }
    const wl = [wheel(g, .55, .22, .1, .55, .85), wheel(g, .55, .22, .1, .55, -.85)];
    ao(g, 4.4, 2.6); g.userData = { wheels: wl, barrel: bar }; return g;
  }
  function bulldozer({ color = OD } = {}) {
    const g = new THREE.Group(), m = steelM(color, { mud: 1, seams: 2 });
    Bx(g, 2.6, 1.1, 1.6, m, 0, 1.15, 0); Bx(g, 1.0, .9, 1.4, m, -.8, 2.1, 0); Cy(g, .07, .07, 1.0, dark, .7, 2.1, .4, 6);
    const blade = mesh(g, ext([[0, 0], [.3, 0], [.5, 1.7], [.2, 1.85], [-.05, 1.5]], 3.4, .03), MF('#B8A04A', { metalness: .3, roughness: .5 }), 1.9, 0, 0);
    Bx(g, .5, .9, .5, MF('#2A2A26'), -1.3, 2.9, .5); Cy(g, .09, .09, .9, MF('#1E1E1C'), .9, 2.1, -.5, 6);   // seat + exhaust
    for (const s of [-1, 1]) { const a = Bx(g, 1.4, .12, .12, m, 1.25, .75, s * 1.1); a.rotation.z = -.2; }
    const wl = [...trackRun(g, 2.8, .8, .5, .95), ...trackRun(g, 2.8, .8, .5, -.95)];
    ao(g, 5, 3.2); g.userData = { wheels: wl, blade }; return g;
  }
  function bicycle({ color = '#2A4A8A' } = {}) {
    const g = new THREE.Group(), fm = MF(color, { metalness: .3, roughness: .5 });
    const rimG = new THREE.TorusGeometry(.33, .025, 6, 18);
    const wl = [];
    for (const x of [-.52, .52]) { const w = mesh(g, rimG, dark, x, .35, 0); wl.push(w); const sp = Cy(g, .01, .01, .64, hub, x, .35, 0, 4); sp.rotation.x = PI / 2; sp.rotation.order = 'YXZ'; const sp2 = Cy(g, .01, .01, .64, hub, x, .35, 0, 4); }
    const tube = (a, b, r = .025) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const o = Cy(g, r, r, L, fm, 0, 0, 0, 6); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; };
    tube([-.52, .35, 0], [-.05, .35, 0]); tube([-.05, .35, 0], [-.2, .82, 0]); tube([-.52, .35, 0], [-.2, .82, 0]); tube([-.2, .82, 0], [.38, .8, 0]); tube([-.05, .35, 0], [.38, .8, 0]); tube([.52, .35, 0], [.36, .95, 0]);
    Bx(g, .24, .05, .1, MF('#3A2A20'), -.22, .86, 0); tube([.33, 1.0, -.22], [.33, 1.0, .22], .02);
    const bask = Bx(g, .26, .18, .3, MF('#B08A4A'), .58, .92, 0); bask.userData.basket = true;
    g.userData = { wheels: wl }; return g;
  }
  function boat({ color = '#5A6440' } = {}) {   // M2 assault boat (plywood)
    const g = new THREE.Group(), m = MF(color);
    mesh(g, ext([[-2.2, .2], [1.6, .2], [2.4, .75], [-2.3, .75]], 1.6, .04), m);
    const inner = noInk(Bx(g, 3.8, .05, 1.4, MF('#4A3A28'), -.1, .72, 0, false));
    g.userData = {}; return g;
  }

  // ---------------------------------------------------------------- camp
  function tent({ w = 4, d = 5, h = 2.6, color = '#7A7A4A' } = {}) {
    const g = new THREE.Group(), m = MS('#ffffff', { map: canvasClothTex(color), flatShading: true, side: THREE.DoubleSide });
    const geo = ext([[-w / 2, 0], [w / 2, 0], [w * .38, h * .55], [0, h], [-w * .38, h * .55]], d, 0); geo.rotateY(PI / 2);
    mesh(g, geo, m); noInk(mesh(g, new THREE.PlaneGeometry(w * .35, h * .6), MF('#1E1E16'), 0, h * .3, d / 2 + .02));
    for (const s of [-1, 1]) { Cy(g, .03, .03, h + .2, MF('#6B4A2A'), 0, (h + .2) / 2, s * (d / 2 + .1), 5); const rope = Cy(g, .01, .01, 1.8, MF('#C8B88A'), s * 0, h * .5, s * (d / 2 + .8), 4); rope.rotation.x = s * .9; }
    return g;
  }
  function sandbags(parent, { n = 12, len = 4, rows = 3, x = 0, z = 0, ry = 0, curve = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const geo = new THREE.BoxGeometry(.62, .24, .34); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); p.setXYZ(i, X * (1 - Math.abs(Y) * .6), Y * (1 - (X * X) * .8), Z * (1 - Math.abs(Y) * .5)); } geo.computeVertexNormals();
    const mats = ['#B8A57A', '#A8956A', '#C2B088'].map(c => MS('#ffffff', { map: canvasClothTex(c), flatShading: true }));
    const r = rng(n + rows);
    for (let row = 0; row < rows; row++) { const k = Math.floor(len / .6) - row; for (let i = 0; i < k; i++) { const u = (i + (row % 2) * .5) * .6 - len / 2 + .3; const bz = curve * u * u;
      const b = mesh(g, geo, mats[Math.floor(r() * 3)], u, .12 + row * .22, bz); b.rotation.y = (r() - .5) * .2 + Math.atan(2 * curve * u); b.rotation.z = (r() - .5) * .08; } }
    return g;
  }
  function crate({ w = .8, h = .6, d = .6, text = 'RATIONS' } = {}) {
    const g = new THREE.Group(); const t = ctex('crate' + text, 256, 192, (c, W, H) => { c.fillStyle = '#9A7A48'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 48) { c.fillStyle = 'rgba(60,40,20,.5)'; c.fillRect(0, y, W, 3); } const r = rng(3); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(60,40,20,${r() * .15})`; c.fillRect(r() * W, r() * H, 10 + r() * 40, 1); }
      c.strokeStyle = '#5A4224'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#2A2A1E'; c.font = 'bold 34px Arial'; c.textAlign = 'center'; c.fillText(text, W / 2, H / 2 + 12); });
    mesh(g, new THREE.BoxGeometry(w, h, d), MS('#ffffff', { map: t }), 0, h / 2, 0); return g;
  }
  function jerrycan() { const g = new THREE.Group(); mesh(g, new THREE.BoxGeometry(.16, .46, .34), steelM(OD, { mud: .3, seams: 1 }), 0, .23, 0); Bx(g, .05, .06, .2, dark, 0, .5, 0); return g; }
  function easel({ art = 'tank', w = .7, h = .55 } = {}) {
    const g = new THREE.Group(), wd = MF('#8A6038');
    for (const s of [-1, 1]) { const l = Bx(g, .05, 1.7, .05, wd, s * .3, .85, .05); l.rotation.z = s * -.12; } const b = Bx(g, .05, 1.7, .05, wd, 0, .8, -.35); b.rotation.x = -.3;
    Bx(g, .75, .05, .1, wd, 0, .9, .1);
    const t = ctex('art' + art, 256, 200, (c, W, H) => { c.fillStyle = '#F4EEDC'; c.fillRect(0, 0, W, H);
      const sky = c.createLinearGradient(0, 0, 0, H * .6); sky.addColorStop(0, '#7AB0E0'); sky.addColorStop(1, '#E8D8A8'); c.fillStyle = sky; c.fillRect(8, 8, W - 16, H * .6);
      c.fillStyle = '#6A9A48'; c.fillRect(8, H * .6, W - 16, H * .4 - 8); c.fillStyle = '#4A6A30'; for (let i = 0; i < 30; i++) c.fillRect(8 + i * 8, H * .6 + (i % 3) * 3, 6, 30);
      if (art === 'tank') { c.fillStyle = '#5E6B3A'; c.fillRect(70, 110, 120, 34); c.fillRect(100, 92, 50, 22); c.fillRect(148, 100, 60, 6); c.fillStyle = '#2A2A20'; c.fillRect(66, 140, 128, 12); }
      else { c.fillStyle = '#C04A3A'; c.beginPath(); c.arc(128, 80, 26, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(20 + i * 30, H - 20); c.lineTo(40 + i * 30, H - 40); c.stroke(); } });
    const cv = mesh(g, new THREE.BoxGeometry(w, h, .03), [MF('#EEE6D0'), MF('#EEE6D0'), MF('#EEE6D0'), MF('#EEE6D0'), MS('#ffffff', { map: t }), MF('#D8CDB0')], 0, .92 + h / 2, .14); cv.rotation.x = -.12;
    return g;
  }
  function compressor() { const g = new THREE.Group(); const m = steelM('#7A3A2A', { mud: .2, seams: 1 }); Cy(g, .35, .35, 1.2, m, 0, .55, 0, 12).rotation.z = PI / 2; Bx(g, .6, .5, .5, MF('#3A3A34'), .1, 1.05, 0); wheel(g, .22, .1, -.3, .22, .4); wheel(g, .22, .1, -.3, .22, -.4); const gauge = noInk(mesh(g, new THREE.CircleGeometry(.09, 12), MF('#F2F0E4'), .41, 1.08, 0)); gauge.rotation.y = PI / 2; Cy(g, .02, .02, .5, dark, .2, 1.45, .15, 5); return g; }
  function hose(parent, pts, { r = .045, color = '#22221E' } = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); return mesh(parent, new THREE.TubeGeometry(c, 40, r, 6), MF(color, { roughness: .5 })); }
  function radio() { const g = new THREE.Group(); const t = ctex('radio', 256, 160, (c, W, H) => { c.fillStyle = '#4A5236'; c.fillRect(0, 0, W, H); c.fillStyle = '#1E2016'; c.fillRect(10, 10, W - 20, H - 20); c.fillStyle = '#F2E6B0'; c.fillRect(24, 22, 110, 40); c.fillStyle = '#2A2A20'; for (let i = 0; i < 10; i++) c.fillRect(30 + i * 10, 30, 2, 20 + (i % 2) * 6);
      for (let i = 0; i < 5; i++) { c.fillStyle = '#C8C0A0'; c.beginPath(); c.arc(40 + i * 40, 110, 12, 0, TAU); c.fill(); c.fillStyle = '#2A2A20'; c.fillRect(39 + i * 40, 98, 3, 12); } c.fillStyle = '#FF6A3A'; c.beginPath(); c.arc(200, 40, 9, 0, TAU); c.fill(); });
    mesh(g, new THREE.BoxGeometry(.9, .55, .45), [MF('#4A5236'), MF('#4A5236'), MF('#4A5236'), MF('#4A5236'), MS('#ffffff', { map: t, emissive: '#FF8A3A', emissiveIntensity: .05 }), MF('#4A5236')], 0, .28, 0);
    const ant = Cy(g, .01, .01, 1.4, dark, .35, 1.2, -.1, 4); g.userData.lamp = noInk(mesh(g, new THREE.SphereGeometry(.035, 6, 4), MS('#FF6A3A', { emissive: '#FF6A3A', emissiveIntensity: 3 }), .2, .48, .23)); return g; }
  function lantern({ light = true, color = '#FFB85A', intensity = 3, dist = 8 } = {}) {
    const g = new THREE.Group(); Cy(g, .09, .11, .26, MF('#2A2A24', { metalness: .4 }), 0, .13, 0, 6); const glass = noInk(Cy(g, .07, .07, .18, MS(color, { emissive: color, emissiveIntensity: 4 }), 0, .14, 0, 6));
    Cy(g, .02, .02, .12, MF('#2A2A24'), 0, .32, 0, 4);
    const sp = noInk(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }))); sp.scale.setScalar(1.1); sp.position.y = .15; g.add(sp);
    if (light) { const L = new THREE.PointLight(color, intensity, dist, 1.6); L.position.y = .2; g.add(L); g.userData.light = L; }
    add(g, t => { const f = .88 + .12 * Math.sin(t * 13 + g.id) * Math.sin(t * 7.3 + g.id * 2); glass.material.emissiveIntensity = 4 * f; sp.material.opacity = .75 * f; if (g.userData.light) g.userData.light.intensity = intensity * f; });
    return g;
  }
  function stringLights(parent, a, b, n = 12, { sag = .5, colors = ['#FFD27A', '#FF8A5A', '#FFF0B0'] } = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts = [];
    for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(A.clone().lerp(B, k).add(new THREE.Vector3(0, -sag * 4 * k * (1 - k), 0))); }
    mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .012, 4), dark);
    for (let i = 1; i < n; i++) { const k = i / n, p = A.clone().lerp(B, k).add(new THREE.Vector3(0, -sag * 4 * k * (1 - k) - .06, 0)), c = colors[i % colors.length];
      noInk(mesh(parent, new THREE.SphereGeometry(.05, 6, 4), MS(c, { emissive: c, emissiveIntensity: 5 }), p.x, p.y, p.z, false));
      const sp = noInk(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: c, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending }))); sp.position.copy(p); sp.scale.setScalar(.55); parent.add(sp); }
  }
  function pennant(text, color = '#B8352E', { w = 1.4, h = .9 } = {}) {
    const g = new THREE.Group(); Cy(g, .03, .03, 3.2, MF('#6B4A2A'), 0, 1.6, 0, 5);
    const t = ctex('pen' + text + color, 256, 160, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.fillStyle = '#F2E6C8'; c.fillRect(0, 0, W, 12); c.fillRect(0, H - 12, W, 12); c.font = 'bold 96px Arial'; c.textAlign = 'center'; c.fillText(text, W / 2, H / 2 + 34); });
    const geo = new THREE.PlaneGeometry(w, h, 8, 1); const f = mesh(g, geo, MS('#ffffff', { map: t, side: THREE.DoubleSide }), w / 2 + .03, 2.75, 0);
    const p0 = geo.attributes.position.array.slice();
    add(g, tt => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p0[i * 3] + w / 2; p.setZ(i, Math.sin(x * 3 - tt * 5 + g.id) * .08 * x); } p.needsUpdate = true; });
    return g;
  }
  function folder({ title = 'GHOST ARMY', stampK = () => 0 } = {}) {
    const g = new THREE.Group(); let last = -1;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 380; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const draw = k => { const c = cv.getContext('2d'), W = 512, H = 380; c.fillStyle = '#D8B878'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,80,30,.25)'; for (let i = 0; i < 40; i++) c.fillRect((i * 37) % W, (i * 53) % H, 60, 2);
      c.fillStyle = '#3A2A18'; c.font = 'bold 40px Courier New'; c.fillText(title, 40, 90); c.font = '24px Courier New'; c.fillText('23rd HQ SPECIAL TROOPS', 40, 140); c.fillText('1944 - 1945', 40, 175); c.fillRect(40, 195, 400, 3);
      if (k > 0) { c.save(); c.translate(W / 2, 285); c.rotate(-.14); c.globalAlpha = Math.min(1, k * 1.5); c.strokeStyle = '#C8202A'; c.lineWidth = 9; c.strokeRect(-186, -48, 372, 96); c.fillStyle = '#C8202A'; c.font = 'bold 56px Arial'; c.textAlign = 'center'; c.fillText('TOP SECRET', 0, 24); c.restore(); }
      tx.needsUpdate = true; };
    draw(0); mesh(g, new THREE.BoxGeometry(.9, .03, .66), [MF('#C8A868'), MF('#C8A868'), MS('#ffffff', { map: tx }), MF('#B89858'), MF('#C8A868'), MF('#C8A868')], 0, .015, 0);
    g.userData.stamp = k => { const q = Math.round(k * 10) / 10; if (q !== last) { last = q; draw(q); } };
    return g;
  }
  // POV binocular mask: two circles cut out of black, parented to the camera by the episode (mask.visible per shot)
  function binoMask() {
    const t = core.canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out';
      for (const x of [.33, .67]) { const gr = c.createRadialGradient(W * x, H * .5, W * .2, W * x, H * .5, W * .26); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(W * x, H * .5, W * .27, 0, TAU); c.fill(); } });
    const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })));
    m.renderOrder = 999; m.frustumCulled = false; return m;
  }

  // ---------------------------------------------------------------- countryside
  function hedgerow(parent, { a = [-20, 0], b = [20, 0], h = 2.2, bank = .6, sd = 3, y = null, col = ['#3E6A2E', '#4F7E34', '#2F5A28', '#5E8A3A'] } = {}) {
    const g = new THREE.Group(); parent.add(g); const r = rng(sd); const A = new THREE.Vector2(...a), B = new THREE.Vector2(...b), L = A.distanceTo(B), dir = B.clone().sub(A).normalize();
    const bankM = MF('#6A5034'); const bk = mesh(g, new THREE.BoxGeometry(L, bank, 1.6), bankM, (A.x + B.x) / 2, bank / 2 - .05, (A.y + B.y) / 2); bk.rotation.y = -Math.atan2(dir.y, dir.x);
    const mats = col.map(c => MF(c)); const geo = new THREE.IcosahedronGeometry(1, 0);
    const n = Math.ceil(L / .9); const inst = col.map(() => []);
    for (let i = 0; i < n; i++) { const k = (i + r() * .5) / n, x = A.x + (B.x - A.x) * k, z = A.y + (B.y - A.y) * k, s = .7 + r() * .6; inst[Math.floor(r() * col.length)].push([x + (r() - .5) * .5, bank + h * .35 * s + (y ? y(x, z) : 0), z + (r() - .5) * .6, s * (h * .45), r() * 6]);
      if (r() < .18) inst[Math.floor(r() * col.length)].push([x, bank + h * .9 + (y ? y(x, z) : 0), z, s * h * .35, r() * 6]); }
    inst.forEach((list, ci) => { if (!list.length) return; const im = new THREE.InstancedMesh(geo, mats[ci], list.length); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
      list.forEach(([x, yy, z, s, rot], k) => { Q.setFromEuler(new THREE.Euler(rot, rot * 1.3, rot * .7)); M4.compose(P.set(x, yy, z), Q, S.set(s * 1.15, s, s)); im.setMatrixAt(k, M4); }); im.castShadow = im.receiveShadow = true; g.add(im); });
    return g;
  }
  function farmhouse({ w = 9, d = 6, floors = 2, wall = '#C8B48E', roof = '#7A4A3A' } = {}) {
    const g = new THREE.Group(), H = floors * 2.8;
    const st = TX.stoneWall({ size: 512, base: wall, base2: shade(wall, 1.12), mortar: shade(wall, .62), rows: 10, grime: .45, moss: .2, cracks: 4, chips: 50, seed: 17 });
    const wm = TX.applyTex(MS('#ffffff'), st, { normalScale: 1 }); const walls = mesh(g, new THREE.BoxGeometry(w, H, d), wm, 0, H / 2, 0); TX.worldUV(walls, 2.4);
    const rg = ext([[-d / 2 - .4, 0], [d / 2 + .4, 0], [0, d * .45]], w + .6, .03); rg.rotateY(PI / 2); const rt = ctex('roof' + roof, 256, 256, (c, W, Hh) => { c.fillStyle = roof; c.fillRect(0, 0, W, Hh); const r = rng(9); for (let y = 0; y < Hh; y += 16) for (let x = -(y / 16 % 2) * 12; x < W; x += 24) { c.fillStyle = shade(roof, .8 + r() * .35); c.fillRect(x + 1, y + 1, 22, 14); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + 13, 24, 3); } }, [3, 2]);
    const rf = mesh(g, rg, MS('#ffffff', { map: rt, flatShading: true }), 0, H, 0); TX.worldUV(rf, 2);
    Bx(g, .8, 1.6, .8, wm, w * .3, H + d * .35, 0);
    const shut = MF('#4A7A8A'), win = MS('#2A3A4A', { metalness: .3, roughness: .2 });
    for (let f = 0; f < floors; f++) for (let i = 0; i < 3; i++) { const x = -w / 2 + w * (i + .5) / 3; if (f === 0 && i === 1) { Bx(g, 1.1, 2.0, .12, MF('#6A4A2A'), x, 1.0, d / 2 + .02); continue; }
      Bx(g, .8, 1.0, .08, win, x, 1.5 + f * 2.8, d / 2 + .02); for (const s of [-1, 1]) Bx(g, .4, 1.05, .08, shut, x + s * .62, 1.5 + f * 2.8, d / 2 + .05); Bx(g, 1.0, .1, .2, MF(shade(wall, .8)), x, .95 + f * 2.8, d / 2 + .08); }
    return g;
  }
  function haystack({ r = 1.4 } = {}) { const g = new THREE.Group(); const t = ctex('hay', 128, 128, (c, W, H) => { c.fillStyle = '#D8B45A'; c.fillRect(0, 0, W, H); const rr = rng(4); for (let i = 0; i < 300; i++) { c.strokeStyle = rr() < .5 ? '#B89040' : '#F0D480'; c.beginPath(); const x = rr() * W, y = rr() * H; c.moveTo(x, y); c.lineTo(x + (rr() - .5) * 12, y + 10); c.stroke(); } });
    mesh(g, new THREE.CylinderGeometry(r * .3, r, r * 1.5, 9), MS('#ffffff', { map: t, flatShading: true }), 0, r * .75, 0); mesh(g, new THREE.ConeGeometry(r * .34, r * .5, 9), MS('#ffffff', { map: t, flatShading: true }), 0, r * 1.7, 0); return g; }
  function fence(parent, a, b, { h = 1.1, sp = 2.2, col = '#7A5A3A' } = {}) { const A = new THREE.Vector3(a[0], 0, a[1]), B = new THREE.Vector3(b[0], 0, b[1]), L = A.distanceTo(B), n = Math.ceil(L / sp), m = MF(col);
    for (let i = 0; i <= n; i++) { const p = A.clone().lerp(B, i / n); Bx(parent, .12, h, .12, m, p.x, h / 2, p.z).rotation.y = i * .3; }
    for (const y of [h * .45, h * .85]) { const r = Bx(parent, L, .07, .05, m, (A.x + B.x) / 2, y, (A.z + B.z) / 2); r.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); } }
  function appleTree({ h = 3.6, r = 1.8, sd = 2 } = {}) { const g = new THREE.Group(), rr = rng(sd); const tr = Cy(g, .14, .22, h * .55, MF('#6A4A30'), 0, h * .27, 0, 6); tr.rotation.z = (rr() - .5) * .2;
    for (let i = 0; i < 4; i++) { const b = mesh(g, new THREE.IcosahedronGeometry(r * (.6 + rr() * .3), 0), MF(['#4E8A3A', '#5E9A40', '#457A34'][i % 3]), (rr() - .5) * r, h * .7 + rr() * r * .5, (rr() - .5) * r); b.rotation.set(rr() * 3, rr() * 3, 0); }
    for (let i = 0; i < 14; i++) { const a = rr() * TAU, e = rr() * 1.2 - .3; mesh(g, new THREE.IcosahedronGeometry(.09, 0), MF('#D23A2A'), Math.cos(a) * r * .95, h * .78 + Math.sin(e) * r * .7, Math.sin(a) * r * .95, false); }
    return g; }
  function poppies(parent, { area = [-10, -10, 10, 10], n = 300, y = null, exclude = null, sd = 7 } = {}) {
    const r = rng(sd), geo = new THREE.IcosahedronGeometry(.07, 0), stemG = new THREE.CylinderGeometry(.008, .008, .4, 3); stemG.translate(0, -.2, 0);
    const im = new THREE.InstancedMesh(geo, MF('#E2322A'), n), st = new THREE.InstancedMesh(stemG, MF('#4A7A2A'), n), M4 = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) { const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]); if (exclude && exclude(x, z)) continue; const yy = (y ? y(x, z) : 0) + .35 + r() * .2;
      M4.makeTranslation(x, yy, z); im.setMatrixAt(k, M4); st.setMatrixAt(k, M4); k++; }
    im.count = st.count = k; noInk(im); noInk(st); parent.add(im); parent.add(st); return im;
  }
  function bunker({ w = 5, d = 4, h = 2.2 } = {}) { const g = new THREE.Group(); const cm = TX.applyTex(MS('#ffffff'), TX.stoneWall({ size: 512, base: '#9A988E', base2: '#A8A69A', mortar: '#6A6860', rows: 4, colsMin: 1, colsMax: 2, grime: .6, moss: .3, cracks: 10, seed: 23 }));
    const b = mesh(g, ext([[-w / 2, 0], [w / 2, 0], [w / 2 - .4, h], [-w / 2 + .4, h]], d, .05), cm); TX.worldUV(b, 2.5); noInk(Bx(g, w * .6, .28, .2, MF('#0E0E0C'), 0, h * .62, d / 2 + .03)); return g; }
  function wire(parent, a, b, { h = .9 } = {}) { const A = new THREE.Vector3(a[0], 0, a[1]), B = new THREE.Vector3(b[0], 0, b[1]), L = A.distanceTo(B), n = Math.ceil(L / 3);
    for (let i = 0; i <= n; i++) { const p = A.clone().lerp(B, i / n); Cy(parent, .04, .05, h, MF('#5A4A34'), p.x, h / 2, p.z, 5); }
    const pts = []; for (let i = 0; i <= n * 8; i++) { const k = i / (n * 8), p = A.clone().lerp(B, k); pts.push(p.add(new THREE.Vector3(0, h * (.3 + .25 * Math.sin(i * 2.1)), .15 * Math.cos(i * 1.7)))); }
    mesh(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 30, .012, 3), MF('#4A4A44', { metalness: .5 })); }
  // tread marks on the ground: a strip of decals along points; reveal(k) shows the first k (0..1) of the path
  function tracks(parent, pts, { w = 2.6, y = .03 } = {}) {
    const t = ctex('treadmark', 128, 64, (c, W, H) => { c.clearRect(0, 0, W, H); for (const x0 of [6, W - 40]) for (let y = 0; y < H; y += 10) { c.fillStyle = 'rgba(70,50,30,.55)'; c.fillRect(x0, y, 34, 6); } });
    const g = new THREE.Group(); parent.add(g); const segs = [];
    for (let i = 0; i < pts.length - 1; i++) { const A = new THREE.Vector3(pts[i][0], 0, pts[i][1]), B = new THREE.Vector3(pts[i + 1][0], 0, pts[i + 1][1]), L = A.distanceTo(B);
      const tx = t.clone(); tx.needsUpdate = true; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, L / 1.2);
      const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(w, L), new THREE.MeshStandardMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })));
      m.rotation.x = -PI / 2; m.rotation.z = -Math.atan2(B.x - A.x, B.z - A.z) + PI; m.position.copy(A).add(B).multiplyScalar(.5); m.position.y = y; m.receiveShadow = true; g.add(m); segs.push(m); }
    g.userData.reveal = k => segs.forEach((s, i) => s.visible = i < k * segs.length);
    return g;
  }

  // ---------------------------------------------------------------- explainer paper board (ref study: cream grid paper,
  // ink drawing appears stroke by stroke, red dashed arrows). draw(g, W, H, t) is called with absolute t; texture only
  // re-uploads when the quantised time (1/30 s) changes.
  function paper(w, h, draw, { px = 1024 } = {}) {
    const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const m = noInk(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })));
    let last = null; const update = t => { const q = Math.round(t * 30); if (q === last) return; last = q; const c = cv.getContext('2d'); paperBG(c, cv.width, cv.height); draw(c, cv.width, cv.height, t); tx.needsUpdate = true; };
    return { mesh: m, update };
  }
  function paperBG(c, W, H) { c.fillStyle = '#F2EAD6'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,150,170,.28)'; c.lineWidth = 1.5;
    for (let x = 0; x < W; x += W / 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += W / 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const gr = c.createRadialGradient(W / 2, H / 2, W * .3, W / 2, H / 2, W * .9); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,60,20,.22)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }

  function update(t) { for (const it of items) { let o = it.obj, vis = true; while (o) { if (!o.visible) { vis = false; break; } o = o.parent; } if (vis) it.fn(t); } }
  return { sherman, halftrack, truck, cannon, bulldozer, bicycle, boat, tent, sandbags, crate, jerrycan, easel, compressor, hose, radio, lantern, stringLights, pennant, folder, binoMask,
    hedgerow, farmhouse, haystack, fence, appleTree, poppies, bunker, wire, tracks, paper, steelTex, canvasClothTex, ctex, update, add, MF, MS };
}

// ---------------------------------------------------------------- 2D ink helpers for paper inserts (canvas 2D)
// progressive stroke: draws the polyline up to fraction k (0..1) — "drawn by hand" look
export function inkLine(c, pts, k = 1, { w = 6, col = '#1E1A16', dash = null } = {}) {
  if (k <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let rem = L * Math.min(1, k); c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); rem -= seg[i - 1]; }
  c.stroke(); c.restore();
}
export function inkText(c, text, x, y, { size = 60, col = '#1E1A16', k = 1, align = 'center', font = 'bold', stroke = null } = {}) {
  if (k <= 0) return; c.save(); c.globalAlpha = Math.min(1, k * 2); c.font = `${font} ${size * (k < .5 ? .6 + .8 * k : 1 + .15 * Math.sin(Math.min(1, (k - .5) * 2) * PI))}px "Comic Sans MS", "Chalkboard SE", Arial`; c.textAlign = align; c.textBaseline = 'middle';
  if (stroke) { c.lineWidth = size * .14; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(text, x, y); } c.fillStyle = col; c.fillText(text, x, y); c.restore();
}
