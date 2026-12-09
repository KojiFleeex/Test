// ===== nature.js — living low-poly outdoors (S05+) =====
// Reviews said exteriors looked EMPTY and STATIC. This fills a landscape in a few calls and animates it:
//   const N = makeNature(seed);
//   const H = N.terrain(g, { size: 160, seg: 90, height: (x, z) => ..., colors: [...] })   // rolling ground, vertex-coloured
//   N.grass(g, { area: [x0, z0, x1, z1], n: 6000, y: H.y, exclude: (x, z) => road })     // instanced tufts, wind sway
//   N.flowers / N.rocks / N.bushes / N.reeds  (same scatter options)
//   N.ridges(g, { layers: [{ r: 60, n: 14, h: [6, 14], color: '#5C8A5A' }, ...] })           // hills fading into haze
//   N.clouds(g, { n: 10, r: 120, y: [40, 60] })   N.birds(g, { n: 6, c: [x, y, z], r: 20 })   N.ocean(g, {...})
//   N.sky(g, { top, low, ground, sun: [u, v] })    // gradient dome with sun glow + painted cloud bands
//   every frame: N.update(t)  (only animates objects whose parents are visible). Deterministic in t (multi-worker safe).
// All meshes are flat-shaded, no ink outline (userData.noOutline) except rocks/bushes which keep the ink look.
import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2;
function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6D2B79F5 | 0, ((s ^ (s >>> 7)) >>> 0) % 100000) / 100000); }
const noInk = o => { o.userData.noOutline = true; return o; };
const visDeep = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
const C = c => new THREE.Color(c);

// smooth value noise for terrain
function noise2(seed) {
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); };
  const sm = x => x * x * (3 - 2 * x);
  return (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = sm(x - i), fz = sm(z - j);
    const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; };
}

export function makeNature(seed = 7) {
  const R = rng(seed);
  const items = [];                       // { obj, update(t) }
  const windMats = [];
  const uTime = { value: 0 };

  // wind: sway vertices by local height (blades / stems), phase from instance position
  function windify(mat, amp = .12, speed = 1.6) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(0.0);
        #endif
        float ph = uTime * ${speed.toFixed(3)} + ip.x * .35 + ip.z * .23;
        float gust = .6 + .4 * sin(uTime * .7 + ip.x * .05);
        float k = max(position.y, 0.0);
        transformed.x += (sin(ph) * .8 + sin(ph * 2.3 + 1.7) * .25) * ${amp.toFixed(3)} * k * gust;
        transformed.z += cos(ph * .9 + .5) * ${(amp * .5).toFixed(3)} * k * gust;`);
    };
    mat.customProgramCacheKey = () => 'wind' + amp + speed;
    windMats.push(mat); return mat;
  }

  // scatter positions in a rect / ring with rejection
  function scatter({ area = [-20, -20, 20, 20], ring = null, n = 1000, exclude = null, y = null, rnd = R }) {
    const pts = []; let guard = 0;
    while (pts.length < n && guard++ < n * 8) {
      let x, z;
      if (ring) { const a = rnd() * TAU, r = Math.sqrt(ring[2] ** 2 + rnd() * (ring[3] ** 2 - ring[2] ** 2)); x = ring[0] + Math.cos(a) * r; z = ring[1] + Math.sin(a) * r; }
      else { x = area[0] + rnd() * (area[2] - area[0]); z = area[1] + rnd() * (area[3] - area[1]); }
      if (exclude && exclude(x, z)) continue;
      pts.push([x, y ? y(x, z) : 0, z]);
    }
    return pts;
  }
  function instanced(parent, geo, mat, pts, { s = [1, 1], sy = null, colors = null, rot = true, tilt = 0, shadow = [false, true], ink = false } = {}) {
    const im = new THREE.InstancedMesh(geo, mat, pts.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    pts.forEach((pt, i) => { const k = s[0] + R() * (s[1] - s[0]); const ky = sy ? k * (sy[0] + R() * (sy[1] - sy[0])) : k;
      e.set((R() - .5) * tilt, rot ? R() * TAU : 0, (R() - .5) * tilt); q.setFromEuler(e); sc.set(k * (.8 + R() * .4), ky, k * (.8 + R() * .4)); p.set(...pt);
      m.compose(p, q, sc); im.setMatrixAt(i, m); if (colors) im.setColorAt(i, C(colors[Math.floor(R() * colors.length)]).offsetHSL(0, 0, (R() - .5) * .06)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = shadow[0]; im.receiveShadow = shadow[1]; im.frustumCulled = false; if (!ink) noInk(im); parent.add(im); return im;
  }

  // ---------- geometry kits ----------
  function tuftGeo(blades = 4, w = .07) {
    const pos = [], col = [];
    for (let b = 0; b < blades; b++) { const a = b / blades * TAU + R() * .6, r = .04, h = .7 + R() * .5, lean = .15 + R() * .2;
      const cx = Math.cos(a) * r, cz = Math.sin(a) * r, px = -Math.sin(a) * w / 2, pz = Math.cos(a) * w / 2;
      const tx = cx + Math.cos(a) * lean, tz = cz + Math.sin(a) * lean;
      pos.push(cx - px, 0, cz - pz, cx + px, 0, cz + pz, tx, h, tz); col.push(.45, .45, .45, .5, .5, .5, 1.15, 1.15, 1.1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    // normals straight up: grass lit like the ground (no dark backfaces)
    const nrm = g.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0); return g;
  }

  const api = {
    uTime, rng: R, scatter,
    // rolling terrain; returns { mesh, y(x, z) } (world-local to parent)
    terrain(parent, { size = 160, seg = 80, center = [0, 0], height = null, amp = 1.2, freq = .06, colors = ['#5E9A44', '#7DB24E', '#A8B860'], flatR = 0, y0 = 0 } = {}) {
      const nz = noise2(seed + 3);
      const hf = height || ((x, z) => { const d = Math.hypot(x - center[0], z - center[1]); const f = flatR ? Math.min(1, Math.max(0, (d - flatR) / (flatR * .8 + 1))) : 1;
        return y0 + f * amp * (nz(x * freq, z * freq) * 1.4 + nz(x * freq * 2.7 + 9, z * freq * 2.7) * .5 - .95); });
      const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2);
      const p = g.attributes.position, col = [];
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) + center[0], z = p.getZ(i) + center[1]; p.setY(i, hf(x, z)); p.setX(i, x); p.setZ(i, z); }
      g.computeVertexNormals(); const nn = g.attributes.normal;
      for (let i = 0; i < p.count; i++) { const k = Math.min(.999, Math.max(0, (p.getY(i) - y0 + amp) / (amp * 2.2) + (R() - .5) * .12)); const slope = 1 - nn.getY(i);
        const c = C(colors[Math.floor(k * colors.length)]).lerp(C('#8A7A5A'), Math.min(.6, slope * 2.2)); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const ng = g.toNonIndexed(); ng.computeVertexNormals();
      const m = noInk(new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }))); m.receiveShadow = true; parent.add(m);
      return { mesh: m, y: hf };
    },
    grass(parent, { n = 5000, h = [.22, .42], colors = ['#6FAF45', '#86C255', '#5C9A3C', '#9AC860'], amp = .12, speed = 1.6, blades = 4, ...o } = {}) {
      const mat = windify(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }), amp, speed);
      return instanced(parent, tuftGeo(blades), mat, scatter({ n, ...o }), { s: h, colors, rot: true });
    },
    reeds(parent, { n = 600, h = [.9, 1.6], colors = ['#8A9A4A', '#A8A45A', '#6E8A3E'], ...o } = {}) {
      const mat = windify(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }), .1, 1.2);
      return instanced(parent, tuftGeo(6, .05), mat, scatter({ n, ...o }), { s: h, colors });
    },
    flowers(parent, { n = 400, colors = ['#FFE14A', '#FFFFFF', '#FF7AA8', '#B88AFF', '#FF9A3A'], size = [.05, .08], ...o } = {}) {
      const g = new THREE.IcosahedronGeometry(1, 0); g.translate(0, 4.5, 0);
      const mat = windify(new THREE.MeshStandardMaterial({ roughness: .8, emissive: '#222222', flatShading: true }), .02, 1.6);
      return instanced(parent, g, mat, scatter({ n, ...o }), { s: size, colors });
    },
    rocks(parent, { n = 60, size = [.15, .6], colors = ['#7E7A72', '#8E887C', '#6A665E', '#9A9284'], sink = .3, ...o } = {}) {
      const g = new THREE.DodecahedronGeometry(1, 0); g.translate(0, 1 - sink, 0);
      return instanced(parent, g, new THREE.MeshStandardMaterial({ roughness: .95, flatShading: true }), scatter({ n, ...o }), { s: size, sy: [.45, .9], colors, tilt: .4, shadow: [true, true], ink: true });
    },
    bushes(parent, { n = 40, size = [.35, .9], colors = ['#3E7A3A', '#4E8A3E', '#5E9A44', '#36703A'], ...o } = {}) {
      const g = new THREE.IcosahedronGeometry(1, 0); g.translate(0, .55, 0);
      const mat = windify(new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), .03, 1.1);
      return instanced(parent, g, mat, scatter({ n, ...o }), { s: size, sy: [.6, .9], colors, shadow: [true, true], ink: true });
    },
    // trees: 'round' (deciduous blob), 'pine' (stacked cones), 'fruit' (round + fruit spheres); instanced, canopies sway
    trees(parent, { n = 20, kind = 'round', h = [3, 5], trunk = '#6A4A2E', colors = ['#4E8A3A', '#5E9A44', '#3E7A36', '#6AA44A'], fruit = '#D7263D', fruitN = 9, ...o } = {}) {
      const pts = scatter({ n, ...o }); const grp = new THREE.Group(); parent.add(grp);
      const tg = new THREE.CylinderGeometry(.09, .15, 1, 6); tg.translate(0, .5, 0);
      const trunks = instanced(grp, tg, new THREE.MeshStandardMaterial({ color: trunk, flatShading: true, roughness: 1 }), pts, { s: [1, 1], rot: true, shadow: [true, true], ink: true });
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
      const hs = pts.map(() => h[0] + R() * (h[1] - h[0]));
      pts.forEach((pt, i) => { trunks.getMatrixAt(i, m); m.decompose(p, q, sc); sc.set(1, hs[i] * (kind === 'pine' ? .35 : .55), 1); m.compose(p, q, sc); trunks.setMatrixAt(i, m); }); trunks.instanceMatrix.needsUpdate = true;
      const cmat = windify(new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), .025, .9);
      const cpts = [], cs = [];
      pts.forEach((pt, i) => { const H = hs[i];
        if (kind === 'pine') for (let k = 0; k < 3; k++) { cpts.push([pt[0], pt[1] + H * (.25 + k * .22), pt[2]]); cs.push(H * (.34 - k * .08)); }
        else for (let k = 0; k < 3; k++) { cpts.push([pt[0] + (R() - .5) * H * .25, pt[1] + H * (.62 + R() * .18), pt[2] + (R() - .5) * H * .25]); cs.push(H * (.22 + R() * .1)); } });
      const cg = kind === 'pine' ? (() => { const g = new THREE.ConeGeometry(1, 1.3, 7); return g; })() : new THREE.IcosahedronGeometry(1, 0);
      const can = new THREE.InstancedMesh(cg, cmat, cpts.length);
      cpts.forEach((c, i) => { q.setFromEuler(new THREE.Euler(0, R() * 6, 0)); sc.setScalar(cs[i]); if (kind !== 'pine') sc.y *= .8; p.set(...c); m.compose(p, q, sc); can.setMatrixAt(i, m); can.setColorAt(i, C(colors[Math.floor(R() * colors.length)])); });
      can.instanceMatrix.needsUpdate = true; can.instanceColor.needsUpdate = true; can.castShadow = can.receiveShadow = true; can.frustumCulled = false; grp.add(can);
      if (kind === 'fruit') { const fp = []; cpts.forEach((c, i) => { for (let k = 0; k < fruitN / 3; k++) { const a = R() * TAU, b = R() * PI * .7; const r = cs[i] * .95; fp.push([c[0] + Math.cos(a) * Math.sin(b) * r, c[1] - Math.cos(b) * r * .8, c[2] + Math.sin(a) * Math.sin(b) * r]); } });
        const fg = new THREE.IcosahedronGeometry(1, 1); instanced(grp, fg, new THREE.MeshStandardMaterial({ color: fruit, roughness: .5, emissive: fruit, emissiveIntensity: .12 }), fp, { s: [.11, .14], rot: false }); }
      grp.userData.pts = pts; grp.userData.hs = hs; return grp;
    },
    // rings of low-poly hills that fade toward the haze colour with distance (atmospheric perspective)
    ridges(parent, { center = [0, 0], layers = [], haze = '#BFD8EA', arc = [0, TAU] } = {}) {
      const grp = new THREE.Group(); parent.add(grp);
      layers.forEach((L, li) => { for (let i = 0; i < L.n; i++) { const a = arc[0] + (i + R() * .6) / L.n * (arc[1] - arc[0]); const r = L.r * (.9 + R() * .2), h = L.h[0] + R() * (L.h[1] - L.h[0]), w = L.w || h * 2.2;
        const geo = new THREE.ConeGeometry(w, h, 6 + Math.floor(R() * 3), 2); const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) if (p.getY(k) < h / 2 - .01) { p.setX(k, p.getX(k) * (.75 + R() * .5)); p.setZ(k, p.getZ(k) * (.75 + R() * .5)); p.setY(k, p.getY(k) + (R() - .5) * h * .08); }
        geo.computeVertexNormals();
        const col = C(L.color).lerp(C(haze), L.hazeK ?? li * .22);
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: 1, fog: L.fog ?? true })); m.position.set(center[0] + Math.cos(a) * r, h / 2 - h * .12 + (L.y || 0), center[1] + Math.sin(a) * r);
        m.receiveShadow = true; if (li > 0) noInk(m); grp.add(m); } });
      return grp;
    },
    clouds(parent, { n = 10, center = [0, 0], r = [60, 140], y = [35, 60], size = [4, 9], color = '#FFFFFF', shade = '#D8E2F0', speed = .6, arc = [0, TAU] } = {}) {
      const grp = new THREE.Group(); parent.add(grp);
      const mat = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1, emissive: shade, emissiveIntensity: .45, fog: false });
      const cl = [];
      for (let i = 0; i < n; i++) { const c = new THREE.Group(); const s = size[0] + R() * (size[1] - size[0]);
        const k = 3 + Math.floor(R() * 4); for (let j = 0; j < k; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (.45 + R() * .4), 0), mat); b.position.set((j - k / 2) * s * .55, (R() - .3) * s * .3, (R() - .5) * s * .4); b.scale.y = .62; c.add(b); }
        const a = arc[0] + R() * (arc[1] - arc[0]), rr = r[0] + R() * (r[1] - r[0]); c.userData = { a, rr, y: y[0] + R() * (y[1] - y[0]), sp: (.4 + R() * .6) * speed / rr };
        noInk(c); c.traverse(noInk); grp.add(c); cl.push(c); }
      items.push({ obj: grp, update: t => cl.forEach(c => { const u = c.userData, a = u.a + t * u.sp; c.position.set(center[0] + Math.cos(a) * u.rr, u.y, center[1] + Math.sin(a) * u.rr); c.lookAt(center[0], u.y, center[1]); }) });
      return grp;
    },
    birds(parent, { n = 6, c = [0, 12, 0], r = 14, size = .5, color = '#2A2A33', speed = .35 } = {}) {
      const grp = new THREE.Group(); parent.add(grp); const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
      const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.12, 0, 0, .18, 1, .05, 0], 3));
      const bs = [];
      for (let i = 0; i < n; i++) { const b = new THREE.Group(); const L = new THREE.Mesh(wing, mat), Rw = new THREE.Mesh(wing, mat); Rw.scale.x = -1; b.add(L, Rw); b.scale.setScalar(size * (.8 + R() * .4));
        b.userData = { a: R() * TAU, r: r * (.6 + R() * .5), y: c[1] + (R() - .5) * 4, ph: R() * TAU, sp: speed * (.8 + R() * .4), L, Rw }; noInk(L); noInk(Rw); grp.add(b); bs.push(b); }
      items.push({ obj: grp, update: t => bs.forEach(b => { const u = b.userData, a = u.a + t * u.sp; b.position.set(c[0] + Math.cos(a) * u.r, u.y + .4 * Math.sin(t * .9 + u.ph), c[2] + Math.sin(a) * u.r);
        b.rotation.set(0, -a, .25); const f = Math.sin(t * 9 + u.ph) * .7; u.L.rotation.z = f; u.Rw.rotation.z = -f; }) });
      return grp;
    },
    // animated low-poly sea: vertex waves + flat shading sparkle; foam ring optional
    ocean(parent, { size = 400, seg = 70, center = [0, 0], y = 0, color = '#2F7FC0', deep = '#1A4E8A', amp = .35, foam = null } = {}) {
      const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2); const ng = g.toNonIndexed();
      const p = ng.attributes.position, base = p.array.slice();
      const col = []; for (let i = 0; i < p.count; i++) { const d = Math.hypot(base[i * 3], base[i * 3 + 2]) / (size / 2); const c = C(color).lerp(C(deep), Math.min(1, d * 1.4)); col.push(c.r, c.g, c.b); }
      ng.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = noInk(new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .25, metalness: .15 }))); m.position.set(center[0], y, center[1]); m.receiveShadow = true; m.frustumCulled = false; parent.add(m);
      const wave = (x, z, t) => amp * (.55 * Math.sin(x * .09 + t * 1.1) + .35 * Math.sin(z * .13 - t * .8 + x * .03) + .2 * Math.sin((x + z) * .31 + t * 1.9));
      const out = { mesh: m, wave: (x, z, t) => y + wave(x - center[0], z - center[1], t) };
      items.push({ obj: m, update: t => { for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = wave(base[i * 3], base[i * 3 + 2], t); p.needsUpdate = true; ng.computeVertexNormals(); } });
      if (foam) { const fm = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .7, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
        const ring = noInk(new THREE.Mesh(new THREE.RingGeometry(foam.r, foam.r + (foam.w || 1.2), 64, 1), fm)); ring.rotation.x = -PI / 2; ring.position.set(foam.c?.[0] ?? center[0], y + .12, foam.c?.[1] ?? center[1]); parent.add(ring);
        items.push({ obj: ring, update: t => { const k = .5 + .5 * Math.sin(t * 1.3); ring.scale.setScalar(1 + .015 * k); fm.opacity = .35 + .4 * k; } }); out.foam = ring; }
      return out;
    },
    sky(parent, { r = 300, top = '#2F6FD8', low = '#CFE6FF', ground = '#9AB0C8', sun = null, sunCol = 'rgba(255,240,200,1)', bands = 10, bandCol = 'rgba(255,255,255,.55)' } = {}) {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'), w = 1024, h = 512;
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.47, low); gr.addColorStop(.5, ground); gr.addColorStop(1, ground); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      if (sun) { const sg = c.createRadialGradient(sun[0] * w, sun[1] * h, 2, sun[0] * w, sun[1] * h, 220); sg.addColorStop(0, sunCol); sg.addColorStop(.08, sunCol); sg.addColorStop(.35, 'rgba(255,210,150,.35)'); sg.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = sg; c.fillRect(0, 0, w, h); }
      c.fillStyle = bandCol; for (let i = 0; i < bands; i++) { const x = R() * w, y = h * (.25 + R() * .2); c.beginPath(); c.ellipse(x, y, 60 + R() * 120, 3 + R() * 5, 0, 0, TAU); c.fill(); }
      const T = new THREE.CanvasTexture(cv); T.colorSpace = THREE.SRGBColorSpace;
      const m = noInk(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: T, side: THREE.BackSide, fog: false, toneMapped: false }))); parent.add(m); return m;
    },
    // anything else that animates: N.add(obj, t => ...)
    add(obj, fn) { items.push({ obj, update: fn }); return obj; },
    update(t) { uTime.value = t; for (const it of items) if (visDeep(it.obj)) it.update(t); },
  };
  return api;
}
