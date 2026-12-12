// OWNER fx: contact shadow, impact frame (shock ring + ray burst + focus lines), sweat drops, can hiss + cold mist +
// condensation, caffeine lightning from the tuft. update(t, st, headWorldPos, hipsX). Pure function of t (no Math.random).
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const win = (t, a, b, fi = .04, fo = .12) => sm((t - a) / fi) * (1 - sm((t - (b - fo)) / fo));   // soft time window (no pops)
const FX = (o, order = 6) => { o.userData.noOutline = true; o.userData.outline = false; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o; };
const lin = (c) => new THREE.Color(c);                               // sRGB hex -> linear (shader uniforms)
const GLHASH = 'float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}';

// ---------- find rig parts (fx is built after the model; robust to model revisions) ----------
// tuft: yellow extruded mesh; can: cylinder r .03-.06, h .1-.2 inside the rig (its parent = can frame, local +Y = can axis)
let tuftM = null, canG = null, canBody = null;
scene.traverse(o => {
  if (!o.isMesh || o.parent === scene) return; const g = o.geometry, c = o.material && o.material.color;
  if (!tuftM && g.type === 'ExtrudeGeometry' && c && c.getHexString() === 'ffd21f') tuftM = o;
  if (g.type === 'CylinderGeometry') { const P = g.parameters; if (P.radiusTop > .03 && P.radiusTop < .06 && P.height > .1 && P.height < .2 && (!canBody || P.height > canBody.geometry.parameters.height)) canBody = o; }
});
if (canBody) canG = canBody.parent;
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
// tuft geometry extents (local) -> base/tip points
let tB = null; if (tuftM) { tuftM.geometry.computeBoundingBox(); tB = tuftM.geometry.boundingBox; }
const tuftTip = (u = 1) => tuftM ? tuftM.localToWorld(_v.set((tB.min.x + tB.max.x) / 2, tB.min.y + (tB.max.y - tB.min.y) * (.2 + .75 * u), (tB.min.z + tB.max.z) / 2)).clone() : null;   // u: 0 base .. 1 tip
// can frame: union of sibling extents along local Y -> top of the can; radius for condensation beads
let canTopY = .07, canR = .042, canH = .14;
if (canG) { const bb = new THREE.Box3(); canG.children.forEach(ch => { if (!ch.isMesh) return; ch.geometry.computeBoundingBox(); const b = ch.geometry.boundingBox.clone(); b.min.multiply(ch.scale).add(ch.position); b.max.multiply(ch.scale).add(ch.position); bb.union(b); });
  canTopY = bb.max.y + .002; canR = canBody.geometry.parameters.radiusTop; canH = canBody.geometry.parameters.height; }
const canTop = () => canG ? canG.localToWorld(_v.set(0, canTopY, 0)).clone() : null;
const canUp = () => canG ? _w.set(0, 1, 0).applyQuaternion(canG.getWorldQuaternion(new THREE.Quaternion())).clone() : V(0, 1, 0);
// head: the tuft's ancestor sitting at the head world position passed to update() (resolved on first call)
let headO = null, headTried = false;
function findHead(hw) { headTried = true; for (let o = tuftM && tuftM.parent; o && o !== scene; o = o.parent) { if (o.getWorldPosition(_v).distanceTo(hw) < 1e-3) { headO = o; return; } }
  if (!headO) headO = tuftM ? tuftM.parent : null;
  // head half-extents from the biggest mesh directly on the head (skull); tuft size for scaling the lightning
  let best = 0; if (headO) headO.children.forEach(ch => { if (!ch.isMesh) return; ch.geometry.computeBoundingBox(); const b = ch.geometry.boundingBox, sz = b.getSize(new THREE.Vector3()).multiply(ch.scale);
    if (sz.x * sz.y * sz.z > best) { best = sz.x * sz.y * sz.z; HR = [sz.x / 2, sz.y / 2, sz.z / 2]; } });
  if (tuftM) kS = clamp(tuftTip(0).distanceTo(tuftTip(1)) / .21, .7, 2.5); }
let HR = [.36, .4, .34], kS = 1;

// ---------- 1) contact shadow: tight dark core + wide soft falloff ----------
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.85)'); gr.addColorStop(.75, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const shMat = (o) => new THREE.MeshBasicMaterial({ map: blobTex, color: '#0a0518', transparent: true, depthWrite: false, opacity: o, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const blobW = FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shMat(.55)), 1); blobW.rotation.x = -PI / 2; blobW.position.y = .012;
const blobC = FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shMat(.75)), 2); blobC.rotation.x = -PI / 2; blobC.position.y = .014;

// ---------- 2) impact burst: camera-facing billboard pushed BEHIND Zed in view space (Zed occludes its core) ----------
const burstMat = new THREE.ShaderMaterial({
  uniforms: { uC: { value: V(0, 1.2, 0) }, uS: { value: 1 }, uPush: { value: .9 }, uP: { value: 0 }, uI: { value: 0 }, uSeed: { value: 0 }, uRay: { value: lin('#fff1a8') }, uRing: { value: lin('#ffffff') }, uRim: { value: lin('#ffd21f') } },
  vertexShader: `uniform vec3 uC; uniform float uS, uPush; varying vec2 vUv;
    void main(){ vUv = position.xy; vec4 v = viewMatrix * vec4(uC,1.); float k = (-v.z + uPush) / max(.05, -v.z); v.xyz *= k; v.xy += position.xy * uS * k; gl_Position = projectionMatrix * v; }`,
  fragmentShader: `${GLHASH} uniform float uP, uI, uSeed; uniform vec3 uRay, uRing, uRim; varying vec2 vUv;
    void main(){ float r = length(vUv), a = atan(vUv.y, vUv.x) / 6.28318 + .5;
      float N = 22.; float c = floor(a * N), f = fract(a * N);
      float len = (.55 + .45 * h1(c + uSeed * 7.)) * (.35 + .65 * sqrt(uP));
      float w = .24 * clamp(1. - r / len, 0., 1.) * (.5 + .5 * h1(c * 3.1 + uSeed));
      float ray = smoothstep(w, w * .5, abs(f - .5)) * smoothstep(.3, .45, r) * (1. - uP) * step(.3, h1(c * 5.7 + uSeed * 2.));
      float rr = .25 + .8 * (1. - pow(1. - uP, 3.)); float th = .06 * (1. - uP) + .008;
      float ring = smoothstep(th, th * .3, abs(r - rr)); float ring2 = smoothstep(th * .6, 0., abs(r - rr * .72)) * .6;
      vec3 col = uRay * ray * 1.3 + uRing * ring * 1.1 + uRim * ring2 * 1.0;
      float al = clamp(ray * .85 + ring + ring2, 0., 1.) * uI;
      gl_FragColor = vec4(col * uI, al); }`,
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
});
const burst = FX(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), burstMat), 3);

// ---------- 3) focus/speed lines: radial lines converging on the head, on a camera-facing plane (clip space) ----------
const slMat = new THREE.ShaderMaterial({
  uniforms: { uH: { value: V(0, 1.25, 0) }, uF: { value: V(0, .05, 0) }, uI: { value: 0 }, uSeed: { value: 0 }, uR0: { value: .62 }, uAsp: { value: core.W / core.H }, uCol: { value: lin('#ffffff') } },
  vertexShader: `uniform vec3 uH, uF; varying vec2 vN, vH, vF; varying float vR;
    void main(){ vec4 h = projectionMatrix * viewMatrix * vec4(uH,1.), f = projectionMatrix * viewMatrix * vec4(uF,1.);
      vH = h.xy / max(.001, h.w); vF = f.xy / max(.001, f.w); vR = projectionMatrix[1][1] * .32 / max(.001, h.w);
      vN = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `${GLHASH} uniform float uI, uSeed, uR0, uAsp; uniform vec3 uCol; varying vec2 vN, vH, vF; varying float vR;
    void main(){ vec2 A = vec2(uAsp, 1.), d = (vN - vH) * A, sg = (vF - vH) * A; float a = atan(d.y, d.x) / 6.28318 + .5;
      float r = length(d - sg * clamp(dot(d, sg) / max(1e-5, dot(sg, sg)), 0., 1.)) / max(.02, vR);   // distance to Zed's head-foot axis, in head radii
      float N = 150.; float c = floor(a * N), f = fract(a * N);
      float hs = h1(c + uSeed * 17.3), hw = h1(c * 2.3 + uSeed * 5.1);
      float on = step(.42, hs); float rin = uR0 + 1.2 * hw;
      float w = (.08 + .22 * hs) * smoothstep(rin, rin + 1.5, r);
      float line = (1. - smoothstep(w * .35, w, abs(f - .5))) * on * smoothstep(rin, rin + .3, r);
      gl_FragColor = vec4(uCol, line * uI * .7); }`,
  transparent: true, depthWrite: false, depthTest: false,
});
const lines = FX(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), slMat), 50);

// ---------- 4) ribbons: camera-facing strips along 3D polylines (lightning, hiss strokes, spray streaks) ----------
function ribbons(maxStrips, ptsPer, blending = THREE.AdditiveBlending, order = 7) {
  const nv = maxStrips * ptsPer * 2;
  const pos = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), side = new Float32Array(nv), wid = new Float32Array(nv), col = new Float32Array(nv * 3), al = new Float32Array(nv);
  const idx = []; for (let s = 0; s < maxStrips; s++) for (let p = 0; p < ptsPer - 1; p++) { const a = (s * ptsPer + p) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  const at = (n, arr, k) => { const b = new THREE.BufferAttribute(arr, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); };
  at('position', pos, 3); at('aTan', tan, 3); at('aSide', side, 1); at('aW', wid, 1); at('aCol', col, 3); at('aA', al, 1); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    vertexShader: `attribute vec3 aTan, aCol; attribute float aSide, aW, aA; varying float vS; varying vec3 vC; varying float vA;
      void main(){ vec3 p = (modelMatrix * vec4(position,1.)).xyz; vec3 vd = normalize(cameraPosition - p); vec3 o = cross(normalize(aTan + 1e-5), vd);
        float l = length(o); o = l > 1e-4 ? o / l : vec3(0.,1.,0.); vS = aSide; vC = aCol; vA = aA;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + o * aSide * aW, 1.); }`,
    fragmentShader: `varying float vS; varying vec3 vC; varying float vA;
      void main(){ float x = abs(vS); float core = smoothstep(.3, .08, x); float glow = pow(1. - x, 1.3);
        vec3 c = mix(vC * glow * 2.2, vec3(1.8, 1.8, 1.7), core); gl_FragColor = vec4(c * vA, clamp(glow * vA + core * vA, 0., 1.)); }`,
    transparent: true, depthWrite: false, depthTest: true, blending,
  });
  const m = FX(new THREE.Mesh(g, mat), order);
  let used = 0;
  return {
    begin() { used = 0; },
    // pts: Vector3[] (<= ptsPer); w / a: number or fn(k in 0..1 along strip); c: THREE.Color (linear)
    add(pts, w, c, a) { if (used >= maxStrips) return; const s = used++; const n = pts.length;
      for (let p = 0; p < ptsPer; p++) { const k = Math.min(p, n - 1), P = pts[k], Pa = pts[Math.max(0, k - 1)], Pb = pts[Math.min(n - 1, k + 1)];
        const tx = Pb.x - Pa.x, ty = Pb.y - Pa.y, tz = Pb.z - Pa.z, kk = k / Math.max(1, n - 1);
        for (let sd = 0; sd < 2; sd++) { const v = (s * ptsPer + p) * 2 + sd;
          pos[v * 3] = P.x; pos[v * 3 + 1] = P.y; pos[v * 3 + 2] = P.z; tan[v * 3] = tx; tan[v * 3 + 1] = ty; tan[v * 3 + 2] = tz;
          side[v] = sd ? 1 : -1; wid[v] = typeof w === 'function' ? w(kk) : w; col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b; al[v] = typeof a === 'function' ? a(kk) : a; } } },
    end() { for (let v = used * ptsPer * 2; v < nv; v++) { al[v] = 0; wid[v] = 0; }
      for (const n of ['position', 'aTan', 'aSide', 'aW', 'aCol', 'aA']) g.attributes[n].needsUpdate = true; m.visible = used > 0; },
  };
}
// ---------- 4b) tubes: real 3D thin tubes (no camera needed, look right from any angle). Opaque HDR colour (bloom glows them)
// and they WRITE DEPTH into the ink/DoF depth pre-pass (outline:true + noOutline -> mask 0) so DoF/haze keep them sharp.
function tubes(maxStrips, ptsPer, S = 5, order = 8) {
  const nv = maxStrips * ptsPer * S, pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = [];
  for (let st = 0; st < maxStrips; st++) for (let p = 0; p < ptsPer - 1; p++) for (let k = 0; k < S; k++) {
    const a = (st * ptsPer + p) * S, k1 = (k + 1) % S; idx.push(a + k, a + S + k, a + k1, a + k1, a + S + k, a + S + k1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide }));
  m.userData.outline = true; m.userData.noOutline = true; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = order; scene.add(m);
  const T = new THREE.Vector3(), N1 = new THREE.Vector3(), N2 = new THREE.Vector3(), REF = new THREE.Vector3();
  let used = 0;
  return {
    begin() { used = 0; },
    // same signature as ribbons.add: alpha a (>1 = brighter) also scales the radius down when < 1 (fade = thin out, no pop)
    add(pts, w, c, a) { if (used >= maxStrips) return; const st = used++, n = pts.length;
      for (let p = 0; p < ptsPer; p++) { const k = Math.min(p, n - 1), P = pts[k], kk = k / Math.max(1, n - 1);
        T.subVectors(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize(); REF.set(0, 1, 0); if (Math.abs(T.y) > .9) REF.set(1, 0, 0);
        N1.crossVectors(T, REF).normalize(); N2.crossVectors(T, N1);
        const al = typeof a === 'function' ? a(kk) : a, r = (typeof w === 'function' ? w(kk) : w) * .5 * Math.min(1, Math.max(0, al)), br = .95 * Math.max(.6, al);
        for (let j = 0; j < S; j++) { const v = (st * ptsPer + p) * S + j, an = j / S * PI * 2, cx = Math.cos(an) * r, cy = Math.sin(an) * r;
          pos[v * 3] = P.x + N1.x * cx + N2.x * cy; pos[v * 3 + 1] = P.y + N1.y * cx + N2.y * cy; pos[v * 3 + 2] = P.z + N1.z * cx + N2.z * cy;
          col[v * 3] = c.r * br; col[v * 3 + 1] = c.g * br; col[v * 3 + 2] = c.b * br; } } },
    end() { for (let v = used * ptsPer * S; v < nv; v++) { pos[v * 3] = pos[v * 3 + 1] = pos[v * 3 + 2] = 0; }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; m.visible = used > 0; },
  };
}
const bolts = ribbons(10, 9);                       // caffeine lightning: soft additive halo (camera-facing)
const boltCore = tubes(10, 9);                      // caffeine lightning: crisp 3D core
const strokes = tubes(18, 2, 4);                    // hiss strokes + spray streaks + tiny spark dashes
const CY = lin('#33f0ff'), YE = lin('#ffd21f'), WH = lin('#ffffff'), MIST = lin('#bfefff'), PALE = lin('#fff1a8');

// ---------- 5) sprites: sweat drops, mist puffs, condensation ----------
const puffTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const beadTex = core.canvasTex(32, 32, (g, w, h) => { g.beginPath(); g.arc(w / 2, h / 2, w * .42, 0, 2 * PI); g.fillStyle = 'rgba(190,240,255,.85)'; g.fill(); g.beginPath(); g.arc(w * .4, h * .38, w * .14, 0, 2 * PI); g.fillStyle = '#fff'; g.fill(); });
const spr = (map, o = {}, order = 5) => FX(new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...o })), order);
// flying sweat: 4 drops + 1 "nervous" drop sliding down the temple
// 3D teardrop (lathe) with ink outline from the outline pass; tip along +Y; white glint bead
const dropProf = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = -1 + 2.6 * u; const r = u < .4 ? Math.sin(Math.acos(clamp(-1 + u / .4 * 1.0 * 1, -1, 1)) ) : Math.cos((u - .4) / .6 * PI / 2) ** 1.4; dropProf.push(new THREE.Vector2(Math.max(1e-3, r), y)); }
const dropGeo = new THREE.LatheGeometry(dropProf, 14), dropMat = new THREE.MeshBasicMaterial({ color: '#8fe0ff', toneMapped: false }), glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
const sweat = []; for (let i = 0; i < 5; i++) { const s = new THREE.Group(); const d = new THREE.Mesh(dropGeo, dropMat); s.add(d);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), glintMat); gl.position.set(-.35, -.25, .62); gl.userData.noOutline = true; s.add(gl);
  s.traverse(o => { o.castShadow = o.receiveShadow = false; }); s.visible = false; scene.add(s); sweat.push(s); }
const _q = new THREE.Quaternion(), YUP = V(0, 1, 0);
const SW = [ // head-local spawn, head-local velocity, delay
  { p: [.86, .3, .35], v: [.85, .55, .3], d: .00 }, { p: [-.89, .25, .35], v: [-.9, .5, .3], d: .02 },     // p in head half-extents
  { p: [.78, .6, .24], v: [.6, .85, .2], d: .05 }, { p: [-.75, .65, .24], v: [-.55, .8, .2], d: .07 }];
const mist = []; for (let i = 0; i < 9; i++) { const s = spr(puffTex, { color: '#e6f8ff' }, 4); s.visible = false; mist.push(s); }
const beads = []; if (canG) for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: beadTex, transparent: true, depthWrite: false, toneMapped: false }));
  const a = hash(i * 3.7) * PI * 2, y = (hash(i * 5.1) - .5) * canH * .8; s.position.set(Math.sin(a) * (canR + .0025), y, Math.cos(a) * (canR + .0025)); const sc = .004 + hash(i + 9) * .0045; s.scale.set(sc, sc * 1.25, 1);
  s.userData.noOutline = true; s.castShadow = false; s.renderOrder = 5; canG.add(s); beads.push(s); }

// ---------- timing (fixed beats) ----------
const T_JOLT = 1.0, T_OPEN = 1.13, T_HYPER = 2.0;

function update(t, st, hw, hx) {
  const hyper = (st && st.hyper) || t >= T_HYPER ? 1 : 0;
  if (!headTried) findHead(hw);
  // --- contact shadow (follows hips; shrinks/softens when Zed bounces) ---
  const hop = clamp((hw.y - 1.39) / .06), sx = hx * .85;
  blobW.position.x = blobC.position.x = sx; blobW.position.z = blobC.position.z = .02;
  blobW.scale.set(1.5 + .2 * hop, 1.05 + .12 * hop, 1); blobW.material.opacity = .6 - .2 * hop;
  blobC.scale.set(.85 - .15 * hop, .62 - .1 * hop, 1); blobC.material.opacity = .95 - .35 * hop;

  // --- impact burst behind Zed: jolt (white/yellow) and caffeine kick (cyan/yellow) ---
  const dJ = t - T_JOLT, dH = t - T_HYPER;
  let bI = 0, bP = 0, which = 0;
  if (dJ >= 0 && dJ < .42) { bP = dJ / .42; bI = sm(dJ / .03) * (1 - sm((dJ - .22) / .2)); which = 0; }
  if (dH >= 0 && dH < .5) { bP = dH / .5; bI = .6 * sm(dH / .03) * (1 - sm((dH - .25) / .25)); which = 1; }
  burst.visible = bI > .002;
  if (burst.visible) { const u = burstMat.uniforms; u.uC.value.copy(hw); u.uI.value = bI; u.uP.value = bP; u.uSeed.value = Math.floor(t * 12);
    u.uS.value = which ? 1.3 : 1.25; u.uPush.value = which ? 1.2 : .8; u.uRay.value.copy(which ? CY : PALE); u.uRing.value.copy(WH); u.uRim.value.copy(YE); }

  // --- focus lines (jolt strong, hyper kick lighter); pattern steps on twos (12 fps) ---
  const lI = .8 * win(t, T_JOLT, T_JOLT + .5, .02, .3) + .55 * win(t, T_HYPER, T_HYPER + .45, .02, .3);
  lines.visible = lI > .002;
  if (lines.visible) { const u = slMat.uniforms; u.uH.value.copy(hw); u.uF.value.set(sx, .05, 0); u.uI.value = lI; u.uSeed.value = Math.floor(t * 12) % 97; u.uR0.value = t < T_HYPER ? 1.35 : 1.8; }

  // --- sweat drops (jolt) ---
  if (headO) {
    const hq = headO.getWorldQuaternion(new THREE.Quaternion());
    SW.forEach((d, i) => { const s = sweat[i], age = t - T_JOLT - d.d, life = .62;
      if (age < 0 || age > life) { s.visible = false; return; }
      const p0 = headO.localToWorld(V(d.p[0] * HR[0], d.p[1] * HR[1], d.p[2] * HR[2])), v0 = V(...d.v).applyQuaternion(hq).multiplyScalar(.85), g = -4.2;
      s.position.copy(p0).addScaledVector(v0, age); s.position.y += .5 * g * age * age;
      const vel = v0.clone(); vel.y += g * age; s.quaternion.setFromUnitVectors(YUP, vel.normalize().negate());   // tip trails the motion
      const k = sm(age / .06) * (1 - sm((age - (life - .2)) / .2)), sc = .04 * k * HR[0] / .36;
      s.scale.set(sc, sc * (1 + .25 * Math.min(1, age * 3)), sc); s.visible = k > .01; });
    // nervous drop sliding down the right temple (jolt -> drinking)
    const s = sweat[4], a = t - (T_JOLT + .08), k = sm(a / .08) * (1 - sm((t - 1.75) / .2));
    if (k > .01) { const sl = sm(a / 1.0); const y = (.6 - .4 * sl) * HR[1], x = .8 * HR[0]; const z = Math.sqrt(Math.max(0, 1 - (x / HR[0]) ** 2 - (y / HR[1]) ** 2)) * HR[2] + .07 * HR[2];
      s.position.copy(headO.localToWorld(V(x, y, z))); s.quaternion.copy(hq); const sc = .045 * k * HR[0] / .36; s.scale.set(sc, sc * 1.1, sc * .7); s.visible = true; } else s.visible = false;
  } else sweat.forEach(s => s.visible = false);

  // --- can: hiss on opening + cold mist + condensation ---
  strokes.begin();
  const top = canTop(), up = canUp();
  if (top) {
    const dO = t - T_OPEN;
    if (dO >= 0 && dO < .45) {
      // hiss strokes: short white manga lines radiating from the tab
      for (let i = 0; i < 4; i++) { const ang = (i / 4) * PI * 2 + .4, dir = V(Math.cos(ang), 0, Math.sin(ang)).multiplyScalar(.75).add(up).normalize();
        const p = easeOut(clamp(dO / .3)), a0 = .02 + .08 * p, a1 = .05 + .13 * p, al = sm(dO / .03) * (1 - sm((dO - .15) / .2)) * 1.2;
        strokes.add([top.clone().addScaledVector(dir, a0), top.clone().addScaledVector(dir, a1)], k => .006 * (1 - k * .6), WH, al); }
      // spray droplets: ballistic streaks
      for (let i = 0; i < 9; i++) { const ang = hash(i * 1.3) * PI * 2, sp = .9 + hash(i * 2.9) * .9, age = dO - hash(i * 4.4) * .06; if (age < 0) continue;
        const v = V(Math.cos(ang) * .45, 1, Math.sin(ang) * .45).normalize().multiplyScalar(sp).add(up.clone().multiplyScalar(.3)), g = -5;
        const P = (a) => top.clone().addScaledVector(v, a).add(V(0, .5 * g * a * a, 0));
        const al = 1 - sm((age - .18) / .2); if (al <= 0) continue;
        strokes.add([P(Math.max(0, age - .03)), P(age)], .0045, MIST, al * .9); }
    }
    // cold mist: wisps rising from the opening (after open), faint sinking haze before
    const open = sm((t - T_OPEN) / .05), pre = 1 - open;
    mist.forEach((s, i) => { const per = .9, ph = ((t + hash(i * 7.7) * per) % per) / per, bursty = i < 4 && dO >= 0 && dO < .5;
      let p, sc, op;
      if (bursty) { const q = clamp(dO / .5), ang = i * PI * .5 + .3, e = easeOut(q); p = top.clone().addScaledVector(up, .02 + .1 * e).add(V(Math.cos(ang) * .07 * e, 0, Math.sin(ang) * .07 * e)); sc = .03 + .08 * e; op = .22 * (1 - q) * sm(dO / .03); }
      else { const ang = hash(i * 3.3) * PI * 2, rise = open > .5 ? .03 + .2 * ph : -.04 - .08 * ph; p = top.clone().add(V(Math.cos(ang) * .025 * (1 + ph), rise + Math.sin(t * 3 + i) * .005, Math.sin(ang) * .025 * (1 + ph)));
        if (open <= .5) p.y -= .07; sc = .04 + .09 * ph; op = Math.sin(ph * PI) * (open * .22 + .05 * pre) * (1 - .6 * hyper); }
      s.position.copy(p); s.scale.set(sc, sc, 1); s.material.opacity = op; s.material.rotation = hash(i) * 6 + t * .6; s.visible = op > .003; });
    beads.forEach((b, i) => { b.material.opacity = .75 + .25 * Math.sin(t * 2 + i); });
  }

  // --- caffeine lightning from the tuft (yellow / cyan zig-zag bolts, step on twos) ---
  bolts.begin(); boltCore.begin();
  const tip = tuftTip() || hw.clone().add(V(0, .45, 0));
  if (hyper) {
    const ramp = sm((t - T_HYPER) / .06), step = Math.floor(t * 12);
    const hq = headO ? headO.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
    const hUp = V(0, 1, 0).applyQuaternion(hq);
    for (let i = 0; i < 6; i++) {
      // each slot lives 2 steps (anime "on twos"); slots offset so the cluster never blinks out at once
      const life = Math.floor((step + i) / 2), age = (step + i) % 2, seed = life * 13 + i * 71;
      if (hash(seed + .5) < .2) continue;
      const az = hash(seed) * PI * 2, el = 1.0 + hash(seed + 1) * .95;                       // cone around head-up
      const side = V(Math.cos(az), 0, Math.sin(az)).applyQuaternion(hq);
      const dir = hUp.clone().multiplyScalar(Math.cos(el)).addScaledVector(side, Math.sin(el)).normalize();
      const perp = new THREE.Vector3().crossVectors(dir, side).normalize(), perp2 = side.clone();
      const L = (.22 + hash(seed + 2) * .22) * kS, n = 7 + (hash(seed + 3) > .5 ? 2 : 0), pts = [];
      const start = (tuftTip(.35 + .65 * hash(seed + 4)) || tip).addScaledVector(dir, .015);
      for (let k = 0; k < n; k++) { const u = k / (n - 1), zz = (k % 2 ? 1 : -1) * (.022 + .028 * hash(seed + k * 1.7)) * kS * Math.sqrt(Math.sin(u * PI)) * (k && k < n - 1 ? 1 : 0);
        pts.push(start.clone().addScaledVector(dir, L * u).addScaledVector(k % 3 ? perp : perp2, zz)); }
      const col = (i + life) % 2 ? YE : CY, a = ramp * (age ? .55 : 1.15);
      bolts.add(pts, k => (.05 * (1 - .55 * k) + .012) * kS, col, k => a * .6 * (1 - .45 * k)); boltCore.add(pts, k => (.016 * (1 - .6 * k) + .004) * kS, col, k => a * (1 - .3 * k));
      if (hash(seed + 9) > .55) { const b0 = pts[3], bd = dir.clone().addScaledVector(perp, .9).normalize(), bp = [b0];        // branch
        for (let k = 1; k < 4; k++) bp.push(b0.clone().addScaledVector(bd, .05 * k * kS).addScaledVector(perp2, (k % 2 ? .015 : -.015) * kS));
        bolts.add(bp, k => (.022 * (1 - .6 * k) + .006) * kS, col, a * .45); boltCore.add(bp, k => (.008 * (1 - .6 * k) + .002) * kS, col, a * .8); }
    }
    // tiny spark dashes flung off the head (short streaks, not glow balls)
    for (let i = 0; i < 5; i++) { const per = .42, tt = t + hash(i * 5.3) * per, ph = (tt % per) / per, sd = Math.floor(tt / per) * 31 + i;
      const az = hash(sd) * PI * 2, el = .3 + hash(sd + 1) * .9; const d = V(Math.cos(az) * Math.sin(el), Math.cos(el), Math.sin(az) * Math.sin(el));
      const o = hw.clone().add(V(0, .1, 0)).addScaledVector(d, .38 + .45 * easeOut(ph)); const al = ramp * Math.sin(ph * PI) * 1.1;
      strokes.add([o.clone().addScaledVector(d, -.07 * (1 - ph)), o], .007, i % 2 ? YE : CY, al); }
  }
  bolts.end(); boltCore.end(); strokes.end();
}
  return { update };
}
