// bakery.js - BLOKY "next generation" props + materials for the wedding-cake quality test (2026-12-16, shorts/bloky_next).
// Reusable parts (all pure functions of time, deterministic, no Math.random):
//   creamMat()        cream with soft lobes: roughness 0.45, optional dent field (up to 8 dents, analytic normals, raised rim)
//   woodMat(), paperStrawMat(), clothMat(), gloss helpers - procedural canvas maps, values from BLOKY_NEXT_START (material table)
//   buildCake()       2 tiers with slightly uneven radii/lean, scrape marks, piped bead borders, sugar flowers, gold-rim stand, dent ring
//   makeStraw()       striped paper straw with hollow end + cream collar that grows when inserted
//   buildCounter()    honey counter with chamfered edge, wear, cabinet; buildRoom(): bakery room (window with sun opening, door, shelf, pots)
//   makePipingBag()   cloth cone + metal star tip + lagging cream drop;  makeCup(): cup with straw (the END prop, planted from frame 0)
//   neutralize(scene) swap all materials for grey clay with the same luminance (QA: "does the contact read without light/material?")
import * as THREE from "three";
import * as P from "./props.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const R = P.rng;
const canvasTex = (w, h, draw, { repeat = [1, 1], srgb = true } = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t; };

// ------------------------------------------------------------------------------------------------ materials
/** cream: ivory, roughness 0.45 (table: 0.38-0.52), faint sheen so edges catch light; dents[] = Vector4(x, z, radius, depth) in object space */
export function creamMat({ color = "#fff0d5", dents = false, bump = null } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffe9c8") });
  if (bump) { m.bumpMap = bump; m.bumpScale = 1.2; }
  if (!dents) return m;
  const arr = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)); m.userData.dents = arr; m.userData.dentN = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDent = { value: arr }; sh.uniforms.uDentN = m.userData.dentN;
    sh.vertexShader = `uniform vec4 uDent[8]; uniform float uDentN; vec3 gDentN; float gDentH;
      float lobes(vec2 p, out vec2 g){ float a = sin(p.x*21.0+1.3)*sin(p.y*17.0+0.4), b = sin(p.x*47.0+p.y*31.0); g = vec2(cos(p.x*21.0+1.3)*sin(p.y*17.0+0.4)*21.0, sin(p.x*21.0+1.3)*cos(p.y*17.0+0.4)*17.0)*0.0032 + vec2(cos(p.x*47.0+p.y*31.0)*47.0, cos(p.x*47.0+p.y*31.0)*31.0)*0.0011; return a*0.0032 + b*0.0011; }
      void dentField(vec2 p){ vec2 g; float h = lobes(p, g);
        for(int i=0;i<8;i++){ if(float(i) >= uDentN) break; vec4 d = uDent[i]; vec2 q = p - d.xy; float r = length(q), s = d.z, x = r/s;
          float pit = exp(-x*x*2.2), rim = exp(-pow((x-1.45)/0.45, 2.0));
          h += d.w*(-pit + 0.45*rim);
          float dh = d.w*(pit*4.4*x + 0.45*rim*(-2.0*(x-1.45)/0.2025))/s; if(r > 1e-5) g += dh*q/r; }
        gDentH = h; gDentN = normalize(vec3(-g.x, 1.0, -g.y)); }\n` + sh.vertexShader;
    sh.vertexShader = sh.vertexShader.replace("#include <beginnormal_vertex>", "dentField(position.xz);\nvec3 objectNormal = gDentN;\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif")
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position); transformed.y += gDentH;");
  };
  m.customProgramCacheKey = () => "creamDent8"; return m;
}
export function setDents(mat, list) { const a = mat.userData.dents; list.slice(0, 8).forEach((d, i) => a[i].set(d[0], d[1], d[2], d[3])); mat.userData.dentN.value = Math.min(8, list.length); }
const combBump = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#808080"; c.fillRect(0, 0, w, h); const r = R(7); for (let i = 0; i < 90; i++) { const x = r() * w, g = 100 + r() * 70; c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(x, 0, 1 + r() * 2.5, h); } }, { repeat: [9, 1], srgb: false });
export function woodMat({ color = "#d99945", rep = [2, 1] } = {}) {   // honey, roughness 0.38-0.56 with directional grain (rough map)
  const map = canvasTex(1024, 512, (c, w, h) => { const r = R(11); c.fillStyle = color; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { const y0 = (i * h) / 7; c.fillStyle = `rgba(${90 + r() * 30},${50 + r() * 20},20,${0.06 + r() * 0.08})`; c.fillRect(0, y0, w, h / 7); c.fillStyle = "rgba(60,30,10,0.55)"; c.fillRect(0, y0, w, 2); }
    for (let k = 0; k < 220; k++) { c.strokeStyle = `rgba(70,36,12,${0.04 + r() * 0.09})`; c.lineWidth = 0.6 + r() * 1.7; c.beginPath(); const y = r() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + r() * 9 - 4.5, w * 0.6, y + r() * 9 - 4.5, w, y + r() * 7 - 3.5); c.stroke(); } }, { repeat: rep });
  const rough = canvasTex(512, 256, (c, w, h) => { const r = R(5); c.fillStyle = "#8c8c8c"; c.fillRect(0, 0, w, h); for (let k = 0; k < 90; k++) { const g = 120 + r() * 90; c.strokeStyle = `rgb(${g},${g},${g})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); const y = r() * h; c.moveTo(0, y); c.lineTo(w, y + r() * 4 - 2); c.stroke(); } }, { repeat: rep, srgb: false });
  return new THREE.MeshPhysicalMaterial({ map, roughnessMap: rough, roughness: 0.56, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.4 });
}
export function paperStrawMat(c1 = "#fdf6e6", c2 = "#c53a54") {   // diagonal stripes, matte paper
  const map = canvasTex(64, 256, (c, w, h) => { c.fillStyle = c1; c.fillRect(0, 0, w, h); c.fillStyle = c2; for (let i = -4; i < 12; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32 - 40); c.lineTo(w, i * 32 - 20); c.lineTo(0, i * 32 + 20); c.fill(); } }, { repeat: [1, 1] });
  return new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0 });
}
export function clothMat(color, rough = 0.85) {   // apron/cloth: 0.78-0.93, weave only visible up close
  const bump = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#808080"; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { c.fillStyle = "#9a9a9a"; c.fillRect(i, 0, 2, h); c.fillStyle = "#707070"; c.fillRect(0, i, w, 2); } }, { repeat: [10, 10], srgb: false });
  return new THREE.MeshStandardMaterial({ color, roughness: rough, bumpMap: bump, bumpScale: 0.35 });
}

// ------------------------------------------------------------------------------------------------ cake
function tierGeo(r, h, seed, lean = 0.012, wob = 0.01) {   // slightly uneven: radial noise per angle and height, a lean, a cream slump at the foot
  const g = new THREE.CylinderGeometry(r, r * 1.012, h, 192, 8, false), p = g.attributes.position, rr = R(seed);
  const ph = [rr() * 6.28, rr() * 6.28, rr() * 6.28];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), u = (y + h / 2) / h, k = Math.hypot(x, z);
    if (k < r * 0.2) { p.setX(i, x + lean * (u - 0.5) * 1.6); continue; }   // cap centre follows the lean
    const n = 1 + wob * (0.6 * Math.sin(a * 3 + ph[0] + u * 2) + 0.3 * Math.sin(a * 7 + ph[1]) + 0.1 * Math.sin(a * 13 + ph[2] + u * 5)) + 0.014 * Math.pow(1 - u, 3);
    p.setX(i, x * n + lean * (u - 0.5) * 1.6); p.setZ(i, z * n); }
  g.computeVertexNormals(); return g;
}
/** two tiers on a gold-rimmed stand. Returns { group, ring (cream mesh with dent shader), ringMat, ringY, slots(n) -> [{x,z}] positions on the ring (world offsets from group) } */
export function buildCake({ r1 = 0.52, h1 = 0.42, r2 = 0.3, h2 = 0.4, lift = 0.38, cream = "#fff0d5" } = {}) {
  const g = new THREE.Group(); g.name = "cake";
  const bump = combBump(), side = creamMat({ color: cream, bump });
  // stand: porcelain plate with gold rim + pedestal
  const stand = new THREE.Group(); g.add(stand);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.09, r1 + 0.06, 0.04, 64), new THREE.MeshStandardMaterial({ color: "#f7f0e2", roughness: 0.28 })); plate.position.y = 0.1 + lift; stand.add(plate);
  const goldM = new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.28, metalness: 1 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r1 + 0.088, 0.014, 8, 72), goldM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.122 + lift; stand.add(rim);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.1 + lift, 32), new THREE.MeshStandardMaterial({ color: "#f7f0e2", roughness: 0.3 })); ped.position.y = (0.1 + lift) / 2; stand.add(ped);
  const y1 = 0.12 + lift;   // plate top
  const t1 = new THREE.Mesh(tierGeo(r1, h1, 3), side); t1.position.y = y1 + h1 / 2; g.add(t1);
  const t2 = new THREE.Mesh(tierGeo(r2, h2, 9, -0.01, 0.012), side); t2.position.set(0.012, y1 + h1 + h2 / 2, -0.01); g.add(t2);
  // bottom tier top = annulus with dent shader (inner edge hidden under tier 2)
  const ringMat = creamMat({ color: cream, dents: true }), rows = 36, cols = 240, pos = [], idx = [], rin = r2 * 0.92, rout = r1 * 0.985, rj = R(4);
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const a = (j / cols) * Math.PI * 2, u = i / rows, ro = rout * (1 + 0.006 * Math.sin(a * 5 + 1) + 0.004 * Math.sin(a * 11)), rad = rin + (ro - rin) * u;
    pos.push(Math.cos(a) * rad, 0, Math.sin(a) * rad); }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  for (let i = 0; i < rg.attributes.normal.count; i++) rg.attributes.normal.setY(i, 1);   // up (flip winding safe)
  const ring = new THREE.Mesh(rg, ringMat); const ringY = y1 + h1 + 0.002; ring.position.y = ringY; g.add(ring);
  const rg2 = rg.clone(); // winding check: make the ring face up regardless of index order
  { const n = new THREE.Vector3(), a = new THREE.Vector3(pos[0], pos[1], pos[2]), b = new THREE.Vector3(pos[3 * (cols + 1)], 0, pos[3 * (cols + 1) + 2]), c = new THREE.Vector3(pos[3], 0, pos[5]);
    n.crossVectors(b.sub(a), c.sub(a)); if (n.y < 0) { const ix = rg.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } rg.index.needsUpdate = true; } }
  rg2.dispose();
  // piped bead borders (instanced squashed spheres) at the foot of each tier + pearls
  const bead = new THREE.SphereGeometry(1, 10, 8), bm = (r, y, n, s, mat) => { const im = new THREE.InstancedMesh(bead, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; q.setFromEuler(new THREE.Euler(0, -a, 0.35)); sc.set(s * 1.5, s, s * 1.0); m4.compose(V(Math.cos(a) * r, y, Math.sin(a) * r), q, sc); im.setMatrixAt(i, m4); } im.castShadow = im.receiveShadow = true; g.add(im); return im; };
  bm(r1 * 1.01, y1 + 0.03, 54, 0.032, side); bm(r2 * 1.01, y1 + h1 + 0.025, 36, 0.026, side);
  const pearl = new THREE.MeshStandardMaterial({ color: "#fff8ec", roughness: 0.25, metalness: 0.1 }); bm(r1 * 1.0, y1 + h1 - 0.03, 40, 0.014, pearl);
  // sugar flowers on top of tier 2 (petals + gold centre) - kept small so the top view stays calm
  const top = y1 + h1 + h2, petalM = new THREE.MeshStandardMaterial({ color: "#c53a54", roughness: 0.5 }), cm = new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 });
  for (const [fx, fz, s] of [[0.02, 0.0, 1.0], [-0.17, 0.08, 0.75], [0.15, -0.12, 0.8], [0.1, 0.17, 0.65]]) { const f = new THREE.Group(); f.position.set(fx, top + 0.01, fz);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, pe = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 10, 8), petalM); pe.scale.set(1, 0.4, 0.8); pe.position.set(Math.cos(a) * 0.05 * s, 0.01, Math.sin(a) * 0.05 * s); pe.rotation.y = -a; f.add(pe); }
    const ce = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 10, 8), cm); ce.position.y = 0.02; f.add(ce); g.add(f); }
  P.shadowAll(g);
  const midR = (rin + rout) / 2;
  return { group: g, ring, ringMat, ringY, ringR: [rin, rout], midR, topY: top, slot: (deg, rad = midR) => ({ x: Math.cos(deg * Math.PI / 180) * rad, z: Math.sin(deg * Math.PI / 180) * rad }) };
}

// ------------------------------------------------------------------------------------------------ straws
/** paper straw, origin = tip (bottom), +Y up. len/radius stylised x2 vs reality so the hole stays readable at 180 px width. Collar = cream ring at the surface. */
export function makeStraw({ len = 0.52, rad = 0.03, c2 = "#c53a54" } = {}) {
  const g = new THREE.Group(), m = paperStrawMat("#fdf6e6", c2);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 18, 1, true), m); body.position.y = len / 2; body.material.side = THREE.DoubleSide; g.add(body);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.84, rad * 0.84, len, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#a89a86", roughness: 0.9, side: THREE.BackSide })); inner.position.y = len / 2; g.add(inner);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.93, rad * 0.1, 6, 18), new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.9 })); lip.rotation.x = Math.PI / 2; lip.position.y = len; g.add(lip);
  P.shadowAll(g); g.userData.len = len; g.userData.rad = rad; return g;
}
/** cream collar pushed up around an inserted straw (separate mesh at the cake surface); k 0..1 */
export function makeCollar(mat, rad = 0.03) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.5, rad * 0.8, 8, 20), mat); m.rotation.x = Math.PI / 2; m.scale.set(1, 1, 0.7); m.castShadow = true; m.visible = false; return m;
}

// ------------------------------------------------------------------------------------------------ piping bag + cup
export function makePipingBag() {
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: "#f2e6cf", roughness: 0.88, side: THREE.DoubleSide });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.03, 0.45, 20, 4, true), cloth); cone.position.y = 0.25; g.add(cone);
  const seam = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.032, 0.45, 20, 1, true, 0, 0.1), new THREE.MeshStandardMaterial({ color: "#c53a54", roughness: 0.8, side: THREE.DoubleSide })); seam.position.y = 0.25; g.add(seam);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), cloth); knot.scale.set(1, 0.7, 1); knot.position.y = 0.5; g.add(knot);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.018, 0.06, 10), new THREE.MeshStandardMaterial({ color: "#c9ccd0", roughness: 0.22, metalness: 1 })); tip.position.y = 0.0; g.add(tip);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), creamMat()); drop.name = "drop"; g.add(drop); g.userData.drop = drop;
  P.shadowAll(g); return g;
}
export function makeCup() {
  const g = new THREE.Group();
  const prof = [[0.0, 0.0], [0.1, 0.0], [0.115, 0.02], [0.14, 0.3], [0.148, 0.31]].map(([r, y]) => new THREE.Vector2(r, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshPhysicalMaterial({ color: "#f6f1e6", roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide })); g.add(cup);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.1355, 0.1275, 0.07, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#c53a54", roughness: 0.4, side: THREE.DoubleSide })); band.position.y = 0.1; g.add(band);
  const liq = new THREE.Mesh(new THREE.CircleGeometry(0.133, 32), new THREE.MeshPhysicalMaterial({ color: "#f08a97", roughness: 0.12, clearcoat: 1 })); liq.rotation.x = -Math.PI / 2; liq.position.y = 0.24; g.add(liq); g.userData.liquid = liq;
  const s = makeStraw({ len: 0.46, rad: 0.026 }); s.position.set(0.03, 0.04, 0.02); s.rotation.set(0.12, 0, -0.2); g.add(s); g.userData.straw = s;
  P.shadowAll(g); return g;
}

// ------------------------------------------------------------------------------------------------ counter + room
export function buildCounter({ w = 6.2, d = 2.6, h = 0.62 } = {}) {
  const g = new THREE.Group(), top = new THREE.Mesh(P.rbox(w, 0.1, d, 0.035), woodMat({ rep: [3, 1] })); top.position.y = h - 0.05; g.add(top);
  const cab = new THREE.Mesh(P.rbox(w - 0.2, h - 0.1, d - 0.2, 0.02), new THREE.MeshStandardMaterial({ color: "#164653", roughness: 0.55 })); cab.position.y = (h - 0.1) / 2; g.add(cab);
  for (let i = 0; i < 4; i++) { const dr = new THREE.Mesh(P.rbox(w / 4 - 0.12, h - 0.26, 0.03, 0.012), new THREE.MeshStandardMaterial({ color: "#1d5666", roughness: 0.5 })); dr.position.set(-w / 2 + w / 8 + i * (w / 4) + 0.05, (h - 0.1) / 2, d / 2 - 0.09); g.add(dr);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 })); kn.position.set(dr.position.x + 0.2, h * 0.55, d / 2 - 0.06); g.add(kn); }
  // wear: a pale flour patch + a few crumbs on the top (placement near the work area, not scattered everywhere)
  const flour = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshStandardMaterial({ color: "#fff6e6", roughness: 0.95, transparent: true, opacity: 0.35, depthWrite: false })); flour.rotation.x = -Math.PI / 2; flour.position.set(-0.9, h + 0.001, 0.45); flour.scale.set(1.5, 1, 0.8); g.add(flour);
  P.shadowAll(g); g.userData.topY = h; return g;
}
/** round pedestal worktable (figures stand on the floor beside it, bases may sit under the overhang): honey top with a chamfer ring, single column */
export function buildTable({ r = 1.05, h = 0.75 } = {}) {
  const g = new THREE.Group(), wm = woodMat({ rep: [1.4, 1.4] });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 72), wm); top.position.y = h - 0.04; g.add(top);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 72), new THREE.MeshStandardMaterial({ color: "#c98a3c", roughness: 0.45 })); edge.rotation.x = Math.PI / 2; edge.position.y = h - 0.045; g.add(edge);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, h - 0.1, 24), new THREE.MeshStandardMaterial({ color: "#164653", roughness: 0.5 })); col.position.y = (h - 0.1) / 2; g.add(col);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.06, 32), new THREE.MeshStandardMaterial({ color: "#164653", roughness: 0.5 })); foot.position.y = 0.03; g.add(foot);
  P.shadowAll(g); g.userData.topY = h; return g;
}
export function buildRoom({ W = 9, D = 7, Hh = 4.2 } = {}) {
  const g = new THREE.Group(), pl = new THREE.MeshStandardMaterial({ color: "#f3e6cc", roughness: 0.92 }), tile = new THREE.MeshStandardMaterial({ color: "#164653", roughness: 0.38 }), wood = woodMat({ rep: [4, 3] });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), wood); floor.position.set(0, -0.1, -D / 2 + 3.6); g.add(floor);
  const zb = -D + 3.6;   // back wall z
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.2), pl); back.position.set(0, Hh / 2, zb); g.add(back);
  const wain = new THREE.Mesh(new THREE.BoxGeometry(W, 1.15, 0.06), tile); wain.position.set(0, 0.575, zb + 0.13); g.add(wain);
  for (let i = 0; i < 28; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.01, 1.15, 0.07), new THREE.MeshStandardMaterial({ color: "#0d3340", roughness: 0.5 })); l.position.set(-W / 2 + (i + 0.5) * (W / 28), 0.575, zb + 0.135); g.add(l); }
  const cap = new THREE.Mesh(P.rbox(W, 0.07, 0.1, 0.02), woodMat({ rep: [4, 1] })); cap.position.set(0, 1.18, zb + 0.15); g.add(cap);
  // left wall with a real window opening (sun passes through it: wall built from 4 boxes)
  const xl = -W / 2, wy0 = 1.3, wy1 = 3.0, wz0 = zb + 1.0, wz1 = zb + 3.6;
  const lw = (z0, z1, y0, y1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, y1 - y0, z1 - z0), pl); m.position.set(xl, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); };
  lw(zb, zb + D, 0, wy0); lw(zb, zb + D, wy1, Hh); lw(zb, wz0, wy0, wy1); lw(wz1, zb + D, wy0, wy1);
  const fr = woodMat({ color: "#e8d6b0", rep: [1, 1] }); for (const [a, b, c, d2, e, f] of [[0.1, 0.12, wz1 - wz0 + 0.12, xl, wy0, (wz0 + wz1) / 2], [0.1, 0.12, wz1 - wz0 + 0.12, xl, wy1, (wz0 + wz1) / 2]]) { const m = new THREE.Mesh(P.rbox(a, b, c, 0.015), fr); m.position.set(d2, e, f); g.add(m); }
  for (const z of [wz0, wz1, (wz0 + wz1) / 2]) { const m = new THREE.Mesh(P.rbox(0.1, wy1 - wy0, 0.09, 0.015), fr); m.position.set(xl, (wy0 + wy1) / 2, z); g.add(m); }
  const sill = new THREE.Mesh(P.rbox(0.4, 0.06, wz1 - wz0 + 0.2, 0.02), fr); sill.position.set(xl + 0.12, wy0 - 0.02, (wz0 + wz1) / 2); g.add(sill);
  const flowerPot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.14, 14), new THREE.MeshStandardMaterial({ color: "#c53a54", roughness: 0.6 })); flowerPot.position.set(xl + 0.14, wy0 + 0.08, wz0 + 0.5); g.add(flowerPot);
  const leaf = new THREE.MeshStandardMaterial({ color: "#5d8a3f", roughness: 0.7 }); for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), leaf); l.scale.set(1, 0.4, 0.6); l.position.set(xl + 0.14 + Math.sin(k) * 0.05, wy0 + 0.2 + k * 0.03, wz0 + 0.5 + Math.cos(k * 2) * 0.05); l.rotation.set(0, k, 0.8); g.add(l); }
  // outside: a bright sky card behind the window (cool light in the warm room) + the sun comes from the Look
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), new THREE.MeshBasicMaterial({ color: "#bfdcf4", fog: false })); sky.rotation.y = Math.PI / 2; sky.position.set(xl - 9, 4, (wz0 + wz1) / 2); sky.userData.noShadow = true; g.add(sky);
  // right wall + door (closed; the light strip of the 8-14 s beat comes later) + shelf with jars
  const xr = W / 2, rw = new THREE.Mesh(new THREE.BoxGeometry(0.2, Hh, D), pl); rw.position.set(xr, Hh / 2, zb + D / 2); g.add(rw);
  const door = new THREE.Mesh(P.rbox(0.1, 2.5, 1.4, 0.03), woodMat({ color: "#a86a35", rep: [1, 1] })); door.position.set(xr - 0.12, 1.25, zb + 2.4); g.add(door); g.userData.door = door;
  const dk = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 })); dk.position.set(xr - 0.2, 1.2, zb + 1.85); g.add(dk);
  const shelfY = [1.9, 2.55], jm = [["#c53a54", "#fff0d5"], ["#d99945", "#f3e6cc"], ["#164653", "#f7f0e2"]];
  shelfY.forEach((y, si) => { const sh = new THREE.Mesh(P.rbox(2.6, 0.06, 0.4, 0.015), woodMat({ rep: [2, 1] })); sh.position.set(0.4 + si * 0.3, y, zb + 0.32); g.add(sh);
    for (let i = 0; i < 6; i++) { const c = jm[(i + si) % 3], h = 0.22 + ((i * 7 + si * 3) % 4) * 0.04, j = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, h, 14), new THREE.MeshStandardMaterial({ color: c[1], roughness: 0.3 })); j.position.set(-0.7 + si * 0.3 + i * 0.42, y + 0.03 + h / 2, zb + 0.32);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.05, 14), new THREE.MeshStandardMaterial({ color: c[0], roughness: 0.4 })); lid.position.y = h / 2 + 0.025; j.add(lid); g.add(j); } });
  // hanging pot rack (copper) + whisk, flour sack, oven hint
  const rack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 8), new THREE.MeshStandardMaterial({ color: "#3a3a3e", roughness: 0.4, metalness: 0.8 })); rack.rotation.z = Math.PI / 2; rack.position.set(-2.2, 3.2, zb + 0.5); g.add(rack);
  const cu = new THREE.MeshStandardMaterial({ color: "#c9733a", roughness: 0.28, metalness: 1 });
  for (let i = 0; i < 4; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13 + i * 0.015, 0.1 + i * 0.015, 0.16 + i * 0.02, 18), cu); pot.position.set(-3.0 + i * 0.5, 2.92 - i * 0.01, zb + 0.5); g.add(pot);
    const ho = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), new THREE.MeshStandardMaterial({ color: "#3a3a3e", metalness: 0.8, roughness: 0.4 })); ho.position.set(-3.0 + i * 0.5, 3.07, zb + 0.5); g.add(ho); }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), clothMat("#e8d9b8", 0.95)); sack.scale.set(1, 1.15, 0.8); sack.position.set(3.0, 0.55, zb + 0.9); g.add(sack);
  const sackTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 10), clothMat("#e8d9b8", 0.95)); sackTop.position.set(3.0, 1.2, zb + 0.9); g.add(sackTop);
  P.shadowAll(g); sky.castShadow = false; g.userData.zb = zb; g.userData.xl = xl; return g;
}

// ------------------------------------------------------------------------------------------------ neutral clay (QA: contact must read without material/light)
export function neutralize(root, { skip = (o) => false } = {}) {
  const cache = new Map();
  root.traverse((o) => { if (!o.isMesh || skip(o) || o.userData.keepMat) return; const m = o.material; if (Array.isArray(m)) return; if (m.map && m.transparent && m.userData?.face !== false && m.depthWrite === false) return;   // face shells keep their drawing
    if (m.isShaderMaterial || m.isMeshBasicMaterial) return;
    let n = cache.get(m); if (!n) { const lum = m.color ? 0.2126 * m.color.r + 0.7152 * m.color.g + 0.0722 * m.color.b : 0.6, g = Math.pow(cl(0.28 + 0.72 * lum, 0.2, 0.95), 1 / 2.2);
      n = new THREE.MeshStandardMaterial({ color: new THREE.Color(g, g, g), roughness: 0.8, metalness: 0 }); if (m.userData.dents) { n.userData = m.userData; n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; }
      cache.set(m, n); }
    o.material = n; });
}
