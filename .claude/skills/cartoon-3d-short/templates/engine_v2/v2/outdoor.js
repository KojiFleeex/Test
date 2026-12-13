// outdoor.js - the DIORAMA board stands OUTSIDE (2026-12-13, user: "Brett soll draußen stehen, Himmel + Sonne sehen,
// Berge im Hintergrund"). A finite wooden garden table on a lawn, bushes/flowers/trees at mid distance, a picket fence,
// layered low-poly mountains (camera-relative = infinitely far, hazed toward the sky horizon), the Look sky dome
// (gradient + sun disc + clouds) stays visible because there are no workshop walls any more.
//
//   const TT  = buildTabletop(scene, { ..., outdoor: true });                    // tabletop.js: no workshop box/table plane
//   const OD  = buildOutdoor(scene, look, { bounds: [DX0, DX1, DZ0, DZ1], tableY: DT });
//   lookAt    -> outdoorLook(L)                                                    // instead of dioramaLook(L, false)
//   update    -> OD.update(f, camera, lookDist)                                    // near plane fit (fixes far z-fighting)
//   afterLook -> OD.fitShadow(look, radius)                                       // bias scaled to frustum + texel snap
//
// Scale: model 1:105 (1 unit = 1 cm of real table). Real garden objects are therefore BIG: a 75 cm table = 80 units,
// a 6 m tree = 630 units, a 1 m picket fence = 105 units.
import * as THREE from "three";
import * as P from "./props.js";
import { woodTexture } from "./tabletop.js";

const lerp = (a, b, t) => a + (b - a) * t;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ distance haze for our own (standard) materials
// mixes toward the LIVE sky horizon colour (shared THREE.Color from look.skyU), so the far lawn/trees melt into the sky.
function hazed(mat, H) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uHzC = { value: H.color }; sh.uniforms.uHz = H.u;
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform vec3 uHzC; uniform vec3 uHz;\nvoid main() {")
      .replace("#include <fog_fragment>", "#include <fog_fragment>\n{ float hz = smoothstep(uHz.x, uHz.y, length(vViewPosition)); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHzC, hz * uHz.z); }");
  };
  mat.customProgramCacheKey = () => "hazed";
  return mat;
}

// ------------------------------------------------------------------ textures
function grassTexture(seed = 5) {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"), r = P.rng(seed);
  x.fillStyle = "#6f9a45"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); const cx = r() * 512, cy = r() * 512, rr = 30 + r() * 90;
    x.fillStyle = `rgba(${r() < 0.5 ? "120,160,70" : "80,120,50"},${0.15 + r() * 0.2})`; x.beginPath(); x.ellipse(cx, cy, rr, rr * 0.7, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 9000; i++) { const px = r() * 512, py = r() * 512, l = 3 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 0.9, k = r();
    x.strokeStyle = k < 0.35 ? "rgba(58,92,34,0.55)" : k < 0.8 ? "rgba(132,176,78,0.5)" : "rgba(196,214,120,0.45)"; x.lineWidth = 1 + r();
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  for (let i = 0; i < 120; i++) { x.fillStyle = ["#fffbe8", "#f6e27a", "#ffffff"][i % 3]; x.beginPath(); x.arc(r() * 512, r() * 512, 1.2 + r(), 0, 7); x.fill(); }   // daisies
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const vnoise = (seed) => { const R = P.rng(seed), ph = Array.from({ length: 8 }, () => [R() * 6.3, R() * 6.3, 0.6 + R() * 0.8]);
  return (x, z, s = 1) => { let v = 0; for (let i = 0; i < 4; i++) { const [a, b, k] = ph[i], f = s * k * (1 << i) * 0.001; v += Math.sin(x * f + a) * Math.cos(z * f * 1.13 + b) / (1 << i); } return v * 0.55; }; };

// ------------------------------------------------------------------ mountains: camera-relative ridges (no parallax)
const MT_VS = /* glsl */ `
attribute vec3 color; attribute float haze; varying vec3 vC; varying float vH; varying vec3 vW;
void main(){ vC = color; vH = haze; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`;
const MT_FS = /* glsl */ `
uniform vec3 uHor, uSunDir, uSunCol, uTop; varying vec3 vC; varying float vH; varying vec3 vW;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, vW) > 0.0) n = -n;          // facet normal, facing the camera
  float l = 0.42 + 0.75 * max(dot(n, uSunDir), 0.0) + 0.12 * n.y;
  vec3 c = vC * l * mix(vec3(1.0), uSunCol, 0.25);
  c = mix(c, uHor, vH);
  float up = smoothstep(-0.02, 0.12, normalize(vW).y); c = mix(c, mix(uHor, uTop, 0.25), vH * 0.35 * up);   // aerial blue up the slope
  gl_FragColor = vec4(c, 1.0);
}`;
function mountains(look, seed = 3) {
  const g = new THREE.Group(); g.name = "mountains";
  const U = look.skyU;
  const mat = new THREE.ShaderMaterial({ uniforms: { uHor: U.uHor, uSunDir: U.uSunDir, uSunCol: U.uSunCol, uTop: U.uMid }, vertexShader: MT_VS, fragmentShader: MT_FS, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide });
  // far -> near: [radius, peak elevation deg, base colour, haze, snow?, roughness, angular step deg]
  const layers = [[3400, 8.5, "#7f8fa8", 0.6, true, 1.0, 2.2], [3200, 5.2, "#6f8574", 0.44, false, 0.8, 2.6], [3000, 2.6, "#5e7a4c", 0.3, false, 0.6, 3.2]];
  const R = P.rng(seed);
  layers.forEach(([rad, pk, col, hz, snow, rough, stepD], li) => {
    const ph = Array.from({ length: 6 }, () => R() * 6.28), N = Math.round(360 / stepD), rows = [-16, 0.2, 0.55, 0.82, 1];   // row 0 = far below the horizon (deg)
    const elev = (a) => { let e = 0.55 * Math.abs(Math.sin(a * 2 + ph[0])) + 0.35 * Math.abs(Math.sin(a * 5 + ph[1])) + 0.18 * Math.abs(Math.sin(a * 11 + ph[2])) + 0.08 * Math.sin(a * 23 + ph[3]);
      return pk * Math.pow(cl(e / 1.1, 0.05, 1), 1.4) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(a + ph[4]))); };
    const pos = [], colA = [], hzA = [], idx = [], base = new THREE.Color(col), white = new THREE.Color("#f4f6fa"), tmp = new THREE.Color();
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, top = elev(a) + 0.5;
      for (let k = 0; k < rows.length; k++) {
        const jA = k > 0 && k < rows.length - 1 ? (R() - 0.5) * stepD * 0.5 * Math.PI / 180 : 0, aa = a + jA;
        const e = k === 0 ? rows[0] : top * rows[k] + (k < rows.length - 1 ? (R() - 0.5) * pk * 0.08 * rough : 0);
        const rr = rad * (k === 0 ? 0.86 : 1 - 0.08 * (1 - rows[k]) + (R() - 0.5) * 0.04 * rough), er = e * Math.PI / 180;
        pos.push(Math.sin(aa) * rr * Math.cos(er), rr * Math.sin(er), Math.cos(aa) * rr * Math.cos(er));
        tmp.copy(base).multiplyScalar(0.85 + R() * 0.25); if (snow && k >= 3 && top > pk * 0.62) tmp.lerp(white, k === 4 ? 0.85 : 0.35);
        colA.push(tmp.r, tmp.g, tmp.b); hzA.push(hz + (k === 0 ? 0.25 : 0) - 0.06 * (rows[k] > 0 ? rows[k] : 0));
      }
      if (i < N) for (let k = 0; k < rows.length - 1; k++) { const a0 = i * rows.length + k, b0 = a0 + rows.length; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(colA, 3));
    geo.setAttribute("haze", new THREE.Float32BufferAttribute(hzA, 1)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -999 + li; m.userData.noAO = true; m.castShadow = m.receiveShadow = false; g.add(m);
  });
  return g;
}

// ------------------------------------------------------------------ trees / bushes / flowers / fence
function blobGeo(r, seed, detail = 4) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, R = P.rng(seed), ph = [R() * 6, R() * 6, R() * 6], v = new THREE.Vector3();
  const col = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = 1 + 0.16 * Math.sin(n.x * 5 + ph[0]) * Math.sin(n.y * 4 + ph[1]) + 0.1 * Math.sin(n.z * 9 + ph[2]) + (R() - 0.5) * 0.015;
    v.multiplyScalar(d); v.y *= 0.82; p.setXYZ(i, v.x, v.y, v.z);
    const k = 0.62 + 0.38 * cl(n.y * 0.5 + 0.5) + (R() - 0.5) * 0.1; col.push(k, k, k); }   // darker underside (fake self-occlusion)
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

export function buildOutdoor(scene, look, { bounds: [x0, x1, z0, z1], tableY = -22, legH = 80, table = null, seed = 11,
  trees = 30, treeR = [1400, 3000], avoid = [], hazeNear = 1400, hazeFar = 7000, hazeMax = 0.6, fill = 1.25 } = {}) {
  const g = new THREE.Group(); g.name = "outdoor"; scene.add(g);
  const R = P.rng(seed), nz = vnoise(seed);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, GY = tableY - legH;
  const H = { color: look.skyU.uHor.value, u: { value: new THREE.Vector3(hazeNear, hazeFar, hazeMax) } };
  const std = (o) => hazed(new THREE.MeshStandardMaterial({ roughness: 0.9, ...o }), H);

  // --- garden table (top surface exactly at tableY; the board's frame + pots/pencil stand on it)
  const [tx0, tx1, tz0, tz1] = table || [x0 - 85, x1 + 175, z0 - 80, z1 + 155];
  const wood = woodTexture(3); wood.repeat.set(2, 3);
  const woodM = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6, color: "#d9c8b8" });
  const TW = tx1 - tx0, TD = tz1 - tz0, TH = 7;
  const top = new THREE.Mesh(P.rbox(TW, TH, TD, 2.5), woodM); top.position.set((tx0 + tx1) / 2, tableY - TH / 2, (tz0 + tz1) / 2); g.add(top);
  const apronM = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.65, color: "#a88a70" });
  for (const [w, d, x, z] of [[TW - 30, 4, (tx0 + tx1) / 2, tz0 + 15], [TW - 30, 4, (tx0 + tx1) / 2, tz1 - 15], [4, TD - 30, tx0 + 15, (tz0 + tz1) / 2], [4, TD - 30, tx1 - 15, (tz0 + tz1) / 2]]) {
    const a = new THREE.Mesh(P.rbox(w, 12, d, 1), apronM); a.position.set(x, tableY - TH - 6, z); g.add(a); }
  for (const x of [tx0 + 20, tx1 - 20]) for (const z of [tz0 + 20, tz1 - 20]) {
    const l = new THREE.Mesh(P.rbox(13, legH - TH, 13, 2), apronM); l.position.set(x, GY + (legH - TH) / 2, z); g.add(l); }
  const tableG = new THREE.Group(); tableG.add(...g.children.slice()); g.add(tableG); P.shadowAll(tableG);

  // --- lawn: big ring mesh, world-space UVs, vertex colours (mown near the table, meadow farther out)
  { const geo = new THREE.RingGeometry(1, 6000, 160, 64), p = geo.attributes.position, uv = geo.attributes.uv, col = [];
    const cA = new THREE.Color("#93b068"), cB = new THREE.Color("#a9b470"), cC = new THREE.Color("#76965a"), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = -p.getY(i) + cz, d = Math.hypot(x - cx, z - cz);
      uv.setXY(i, x / 140, z / 140);
      const n = nz(x, z, 1.2), mow = 1 - THREE.MathUtils.smoothstep(d, 500, 900);
      t.copy(cC).lerp(cA, cl(0.5 + n)).lerp(cB, cl(-n * 1.2) * (1 - mow)); if (mow > 0 && (Math.floor((x + 4000) / 90) % 2)) t.multiplyScalar(lerp(1, 1.07, mow));   // mowing stripes
      col.push(t.r, t.g, t.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const lawn = new THREE.Mesh(geo, std({ map: grassTexture(seed), vertexColors: true, roughness: 0.95 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, GY, cz); lawn.receiveShadow = true; g.add(lawn); }

  // --- trees (a few prototypes, placed in a broken ring; keep out of `avoid` = [[x, z, r], ...] camera spots)
  const leafCols = ["#4f8a3a", "#5f9a40", "#3f7a3a", "#77a548", "#6a9a5a"];
  const protos = [0, 1, 2].map((k) => blobGeo(1, seed + k * 7));
  const trunkM = std({ color: "#6b5038", roughness: 0.9 });
  const pineM = std({ color: "#3f7040", roughness: 0.85 });
  const leafMs = leafCols.map((c) => std({ color: c, vertexColors: true, roughness: 0.85 }));
  const ok = (x, z, r) => avoid.every(([ax, az, ar]) => Math.hypot(x - ax, z - az) > ar + r) && Math.hypot(x - cx, z - cz) > 700;
  const tree = (x, z, h, kind) => {
    const t = new THREE.Group(); t.position.set(x, GY, z); t.rotation.y = R() * 6.28;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.025, h * 0.045, h * 0.55, 9), trunkM); tr.position.y = h * 0.275; t.add(tr);
    const lm = leafMs[Math.floor(R() * leafMs.length)];
    if (kind === "pine") { for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.26 - k * 0.05), h * 0.34, 10), pineM); c.position.y = h * (0.3 + k * 0.17); t.add(c); } }
    else { const n = 5 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { const s = h * (0.2 + R() * 0.12), a = R() * 6.28, rr = k ? h * (0.1 + R() * 0.16) : 0;
      const b = new THREE.Mesh(protos[k % 3], lm); b.scale.setScalar(s); b.position.set(Math.cos(a) * rr, h * (0.62 + R() * 0.22) - (k ? R() * h * 0.08 : -h * 0.06), Math.sin(a) * rr); t.add(b); } }
    t.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); g.add(t); return t; };
  for (let i = 0, tries = 0; i < trees && tries < 500; tries++) {
    const a = R() * Math.PI * 2, d = lerp(treeR[0], treeR[1], Math.pow(R(), 0.8)), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, h = 330 + R() * 330;
    if (!ok(x, z, h * 0.3)) continue; tree(x, z, h, R() < 0.25 ? "pine" : "leaf"); i++; }

  // --- bushes + flower beds (mid distance, around the table)
  const bushMs = ["#5d9440", "#6fa048", "#4e8240"].map((c) => std({ color: c, vertexColors: true, roughness: 0.85 }));
  const fl = []; const flowerCols = ["#f4f1ea", "#f3d23c", "#e46a8a", "#9a6ad0", "#ff8f4a", "#ffffff"];
  for (let i = 0, tries = 0; i < 34 && tries < 400; tries++) {
    const a = R() * Math.PI * 2, d = lerp(750, 1700, R()), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, s = 45 + R() * 70;
    if (!avoid.every(([ax, az, ar]) => Math.hypot(x - ax, z - az) > ar + s)) continue;
    const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const b = new THREE.Mesh(protos[k % 3], bushMs[(i + k) % 3]); b.scale.setScalar(s * (0.6 + R() * 0.5)); b.position.set(x + (R() - 0.5) * s * 1.6, GY + s * 0.45, z + (R() - 0.5) * s * 1.6); b.castShadow = false; b.receiveShadow = false; g.add(b); }
    const fc = flowerCols[Math.floor(R() * flowerCols.length)];
    for (let k = 0; k < 60; k++) { const aa = R() * 6.28, rr = s * (0.9 + R() * 1.1); fl.push([x + Math.cos(aa) * rr, z + Math.sin(aa) * rr, R() < 0.8 ? fc : flowerCols[Math.floor(R() * 6)]]); }
    i++; }
  // scattered daisies/clover in the lawn near the table (seen in the high wide shots)
  for (let k = 0; k < 900; k++) { const aa = R() * 6.28, rr = lerp(380, 1100, Math.sqrt(R())); fl.push([cx + Math.cos(aa) * rr, cz + Math.sin(aa) * rr, R() < 0.7 ? "#fbf8ee" : "#f3d23c"]); }
  { const geo = new THREE.IcosahedronGeometry(5, 0), stemG = new THREE.CylinderGeometry(0.9, 0.9, 1, 4);
    const im = new THREE.InstancedMesh(geo, std({ color: "#ffffff", roughness: 0.6, emissive: "#202020" }), fl.length), st = new THREE.InstancedMesh(stemG, std({ color: "#4f7f34" }), fl.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), c = new THREE.Color();
    fl.forEach(([x, z, col], i) => { const hh = 8 + R() * 22, s = 0.6 + R() * 0.7; ps.set(x, GY + hh, z); sc.set(s, s * 0.55, s); m4.compose(ps, q, sc); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(col));
      ps.set(x, GY + hh / 2, z); sc.set(1, hh, 1); m4.compose(ps, q, sc); st.setMatrixAt(i, m4); });
    for (const o of [im, st]) { o.castShadow = o.receiveShadow = false; g.add(o); } }

  // --- picket fence on the far side of the garden (arc), white posts + rails
  { const rad = 2000, a0 = 1.9, a1 = 4.6, n = Math.round((a1 - a0) * rad / 26);
    const pk = new THREE.InstancedMesh(P.rbox(10, 115, 3, 1.5), std({ color: "#ece6da", roughness: 0.7 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)); e.set(0, a, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(cx + Math.sin(a) * rad, GY + 57, cz + Math.cos(a) * rad), q, new THREE.Vector3(1, 1, 1)); pk.setMatrixAt(i, m4); }
    pk.castShadow = pk.receiveShadow = false; g.add(pk);
    for (const y of [30, 85]) { const seg = 60; for (let i = 0; i < seg; i++) { const aa = lerp(a0, a1, (i + 0.5) / seg), L = (a1 - a0) * rad / seg;
      const r = new THREE.Mesh(P.rbox(L + 2, 7, 3, 1), pk.material); r.position.set(cx + Math.sin(aa) * (rad - 4), GY + y, cz + Math.cos(aa) * (rad - 4)); r.rotation.y = aa + Math.PI / 2; g.add(r); } } }

  // --- neutral sky/grass fill (the blue env alone turned every shadow navy): warm-white from above, grass bounce below
  const hemi = new THREE.HemisphereLight("#fff4e4", "#a4b070", fill); scene.add(hemi);
  // --- far mountains (camera-relative, drawn right after the sky)
  const mt = mountains(look, seed + 2); scene.add(mt);

  const sh = new THREE.Vector3(), up = new THREE.Vector3(), rt = new THREE.Vector3(), d = new THREE.Vector3();
  return {
    group: g, mountains: mt, groundY: GY, table: tableG, hemi, haze: H.u.value,
    /** per frame (story.update): near plane proportional to the look distance. near 0.1 at 900 m gave 0.5 m depth
     *  steps -> molasses sheet / snow sheet / roads z-fought with the terrain ("buildings glitch" in the outro). */
    update(f, camera, lookDist, nearMax = 25) {   // nearMax: story cap for ultra-wide lens-close foreground shots
      const n = Math.min(cl(lookDist * 0.015, 0.1, 25), nearMax);
      if (Math.abs(camera.near - n) > 1e-4 || camera.far !== 9000) { camera.near = n; camera.far = 9000; camera.updateProjectionMatrix(); }
    },
    /** after look.update (story.afterLook): scale shadow bias with the frustum size and snap the frustum centre to whole
     *  shadow texels (no swimming/shimmering shadow edges while the camera pulls back). */
    fitShadow(lk, radius) {
      const s = lk.sun.shadow, texel = (2 * radius) / s.mapSize.x, k = Math.max(1, radius / 40);
      s.normalBias = 0.06 * k; s.bias = -0.0008;
      d.copy(lk.sunDir()); rt.set(0, 1, 0).cross(d).normalize(); up.copy(d).cross(rt).normalize();
      const tg = lk.sun.target.position, a = Math.round(tg.dot(rt) / texel) * texel - tg.dot(rt), b = Math.round(tg.dot(up) / texel) * texel - tg.dot(up);
      sh.copy(rt).multiplyScalar(a).addScaledVector(up, b); tg.add(sh); lk.sun.position.add(sh); lk.sun.target.updateMatrixWorld(); lk.sun.updateMatrixWorld();
    },
  };
}

/** OUTDOOR light (measured against refs/ green_* + targets.json "all"): real blue sky + white clouds + sun disc,
 *  sky-blue env fill (lifted, cool shadows), neutral-white sun (less orange), moderate saturation, mild contrast.
 *  Use instead of dioramaLook(L, false); keeps the story's sunAz/sunEl/sunI/exposure overrides unless `force`. */
export function outdoorLook(L, { force = false } = {}) {
  const night = L.preset === "night";
  const GR = { sat: 1.09, contrast: 1.08, lift: [0.016, 0.016, 0.021], gain: [1.0, 0.95, 0.86], warmHi: 0.32, coolLo: 0.09 };   // cam pass: warmer highlights (ref)
  const sky = night ? {} : {
    skyTop: "#2a66cc", skyMid: "#4f8fe0", skyHor: "#94c3ef",   // ref: deeper blue sky ground: "#9aa36a",
    clouds: 0.5, cloudScale: 0.9, cloudLit: "#ffffff", cloudShade: "#a8b4c8", sunDisc: 1.0,
    sunColor: "#ffe2b8", envI: 0.85, hemiI: 0.0, bloom: { threshold: 1.0, intensity: 0.35 } };
  const base = { fogDensity: 0, godrays: 0, ...sky, grade: night ? { ...GR, gain: [0.92, 0.98, 1.1] } : GR };
  const over = force ? { ...(L.over || {}), ...base } : { ...base, ...pick(L.over || {}, ["sunAz", "relAz", "sunEl", "sunI", "exposure", "shadowSoft", "ao"]) };
  return { ...L, over };
}
const pick = (o, ks) => { const r = {}; for (const k of ks) if (o[k] !== undefined) r[k] = o[k]; return r; };
