// W07 set kit: shared PBR building blocks for every set (trees, cars, water, terrain, clouds, glow sprites, debris/dust).
//   const K = await makeKit(ctx, LD)
//   K.tex(name, o) PBR material (Poly Haven tex dir) | K.box/cyl(..) world-UV geometries | K.mesh(par, geo, mat, p, r, s)
//   K.tree(par, [x,y,z], scale, seed)  leaf-card tree (bark trunk + ambientCG leaf clusters), returns the crown mesh
//   K.car(par, [x,y,z], rotY, colour, opts)  merged clear-coat car
//   K.water(o) -> { mesh, mat, update(t, cam), rings:[{x,z,t0,amp,speed}] }  Gerstner ocean, HDRI reflections, crest foam,
//       expanding ring waves (o.size, o.seg, o.colDeep, o.colShallow, o.amp, o.y)
//   K.terrain(par, { w, d, seg, h(x,z), mat, uvM }) displaced ground mesh
//   K.clouds(o) -> { mesh, mat, update(t) } a soft fbm cloud deck (alpha-blended plane, lit by key/moon colour)
//   K.glow(col, size) additive camera-facing sprite (lamps, visor glints)
//   K.debris(par, n) -> { set(list) } instanced concrete chunks; K.puffs(par, n) -> { set(list) } soft dust/smoke billboards
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
let KIT = null;
export default async function makeKit(ctx, LD) {
  if (KIT) return KIT;
  const { core } = ctx; const { THREE, scene, hash } = core; const PI = Math.PI;
  const A = new URL('../../../assets/cc0/', import.meta.url).href, TX = A + 'tex';
  const tex = (n, o = {}) => LD.pbr(TX, n, o);
  const mesh = (par, g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...(Array.isArray(s) ? s : [s, s, s])); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const box = (w, h, d, uv = 2) => LD.worldUV(new THREE.BoxGeometry(w, h, d), uv);
  const cyl = (r0, r1, h, n = 20, uv = 2) => LD.worldUV(new THREE.CylinderGeometry(r0, r1, h, n), uv);
  const models = {}; const model = async n => (models[n] ||= LD.loadGLTF(`${A}models/${n}/${n}.gltf`)).then(g => g.clone(true));

  // ---------- trees (from the r2 city) ----------
  const leafTex = new THREE.TextureLoader().load(TX + '/acg/Leaf001/leaf_cluster.png'); leafTex.colorSpace = THREE.SRGBColorSpace; leafTex.anisotropy = 8;
  const leafMs = {};
  const leafM = (col = '#d8e8c8') => leafMs[col] ||= (() => { const m = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: .45, side: THREE.DoubleSide, roughness: .75, color: col, envMapIntensity: .8 });
    m.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec3 aCardN;\nvarying float vFace;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vFace = abs(dot(normalize(normalMatrix * aCardN), normalize(-mvPosition.xyz)));');
      sh.fragmentShader = 'varying float vFace;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', 'if (vFace < 0.28) discard;\n#include <alphatest_fragment>'); };
    m.customProgramCacheKey = () => 'leafCard'; return m; })();
  const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: .45 });
  const barkM = tex('bark_brown_02', { repeat: [1, 3] });
  const crowns = [0, 1, 2].map(v => { const cards = [], CC = new THREE.Vector3(0, 4.7, 0), n = 70 + v * 10, rx = 2.3 + v * .3, ry = 1.7 + v * .2;
    for (let k = 0; k < n; k++) { const s = k + v * 100, g = new THREE.PlaneGeometry(1.6, 1.6), th = hash(s * 1.3) * 6.283, ph = Math.acos(1 - 2 * hash(s * 2.7)), r = .55 + .45 * Math.cbrt(hash(s * 5.1));
      const p = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * rx * r, Math.cos(ph) * ry * r, Math.sin(ph) * Math.sin(th) * rx * r).add(CC);
      const cn = p.clone().sub(CC).normalize().add(new THREE.Vector3(hash(s) - .5, hash(s + 9) - .5, hash(s + 19) - .5).multiplyScalar(.9)).normalize();
      g.rotateZ(hash(s * 7.7) * 6.28); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), cn)); g.translate(p.x, p.y, p.z);
      g.setAttribute('aCardN', new THREE.Float32BufferAttribute([...Array(4)].flatMap(() => [cn.x, cn.y, cn.z]), 3));
      const pos = g.attributes.position, nor = g.attributes.normal;
      for (let i = 0; i < pos.count; i++) { const q = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(CC); q.y *= 1.3; q.normalize(); nor.setXYZ(i, q.x, q.y, q.z); }
      cards.push(g); }
    return mergeGeometries(cards); });
  const trunkG = mergeGeometries([LD.worldUV(new THREE.CylinderGeometry(.14, .22, 4.2, 10).translate(0, 2.1, 0), 1),
    ...[0, 1, 2, 3].map(k => new THREE.CylinderGeometry(.05, .1, 1.5, 6).translate(0, .75, 0).rotateZ(.75).rotateY(k * 1.57 + .4).translate(0, 3.2 + k * .25, 0))]);
  function tree(par, p, sc = 1, seed = 0, col) { const g = new THREE.Group(); g.position.set(...p); g.scale.setScalar(sc); g.rotation.y = hash(seed * 1.9) * 6.28; par.add(g);
    const tr = new THREE.Mesh(trunkG, barkM); tr.castShadow = tr.receiveShadow = true; g.add(tr);
    const cr = new THREE.Mesh(crowns[Math.floor(hash(seed * 3.3) * 3)], leafM(col || ['#d8e8c8', '#cfe6b0', '#e2ecc0'][seed % 3])); cr.customDepthMaterial = leafDepth; cr.userData.outline = false; cr.castShadow = cr.receiveShadow = true; g.add(cr);
    return g; }

  // ---------- cars ----------
  const tyreM = new THREE.MeshStandardMaterial({ color: '#1c1c1e', roughness: .85 }), rimM = new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: .25, metalness: .95 });
  const carGlass = new THREE.MeshStandardMaterial({ color: '#4a5a6a', roughness: .03, metalness: .6, envMapIntensity: 1.3 });
  const trimM = new THREE.MeshStandardMaterial({ color: '#2a2b2e', roughness: .6 }), plateM = new THREE.MeshStandardMaterial({ color: '#f3f1e8', roughness: .5 });
  const headM = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#fff1d0', emissiveIntensity: 0, roughness: .1, metalness: .3 });
  const tailM = new THREE.MeshStandardMaterial({ color: '#8a1010', emissive: '#ff2010', emissiveIntensity: 0, roughness: .3 });
  const paints = {}; const paint = c => paints[c] ||= new THREE.MeshPhysicalMaterial({ color: c, metalness: .45, roughness: .38, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.1 });
  const carCache = {};
  function carGeo(col) { if (carCache[col]) return carCache[col]; const g = new THREE.Group(), P = paint(col);
    const part = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); g.add(o); return o; };
    part(new RoundedBoxGeometry(4.4, .72, 1.95, 4, .28), P, 0, .72, 0); part(new RoundedBoxGeometry(2.4, .78, 1.78, 4, .32), carGlass, -.25, 1.38, 0); part(new RoundedBoxGeometry(2.1, .1, 1.72, 2, .05), P, -.3, 1.78, 0);
    for (const sx of [-1, 1]) { part(new RoundedBoxGeometry(.18, .26, 2.0, 2, .08), trimM, sx * 2.2, .5, 0); part(new THREE.BoxGeometry(.02, .14, .5), plateM, sx * 2.31, .52, 0); }
    for (const [wx, wz] of [[1.35, .9], [1.35, -.9], [-1.4, .9], [-1.4, -.9]]) { part(new THREE.CylinderGeometry(.38, .38, .26, 20).rotateX(PI / 2), tyreM, wx, .38, wz); part(new THREE.CylinderGeometry(.22, .22, .28, 14).rotateX(PI / 2), rimM, wx, .38, wz); }
    for (const sz of [-.65, .65]) { part(new THREE.BoxGeometry(.06, .16, .38), headM, 2.2, .86, sz); part(new THREE.BoxGeometry(.06, .14, .36), tailM, -2.2, .9, sz); }
    const byM = new Map(); g.children.slice().forEach(o => { o.updateMatrix(); const gg = o.geometry.clone().applyMatrix4(o.matrix);
      for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k);
      if (!gg.index) gg.setIndex([...Array(gg.attributes.position.count).keys()]); (byM.get(o.material) || byM.set(o.material, []).get(o.material)).push(gg); });
    return carCache[col] = [...byM].map(([m, gs]) => [mergeGeometries(gs), m]); }
  function car(par, p, ry, col = '#b8262b', o = {}) { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; g.scale.setScalar(o.scale || 1); par.add(g);
    for (const [geo, m] of carGeo(col)) { const mm = new THREE.Mesh(geo, m); mm.castShadow = mm.receiveShadow = true; g.add(mm); } return g; }
  const carLights = (on) => { headM.emissiveIntensity = on ? 5 : 0; tailM.emissiveIntensity = on ? 3 : 0; };

  // ---------- water: Gerstner ocean (vertex) + analytic normals + crest foam + ring waves; reflections from the HDRI env ----------
  function water(o = {}) {
    const size = o.size ?? 1600, seg = o.seg ?? 220;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-PI / 2);
    // denser near the centre: remap grid coords with a power curve
    { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (size / 2), z = p.getZ(i) / (size / 2);
      const f = v => Math.sign(v) * Math.pow(Math.abs(v), 2.2); p.setX(i, f(x) * size / 2); p.setZ(i, f(z) * size / 2); } }
    const U = { uT: { value: 0 }, uAmp: { value: o.amp ?? 1 }, uDeep: { value: new THREE.Color(o.colDeep || '#0b3a52') }, uShal: { value: new THREE.Color(o.colShallow || '#1f8a8a') },
      uRing: { value: [...Array(6)].map(() => new THREE.Vector4(0, 0, -99, 0)) }, uRingS: { value: 14 }, uFoam: { value: o.foam ?? 1 },
      uBody: { value: [...Array(4)].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uDk: { value: .55 }, uGlit: { value: 0 }, uSunW: { value: new THREE.Vector3(0, .1, -1) }, uGlitCol: { value: new THREE.Color('#ffb060') }, uCrestR: { value: .8 } };   // body.xyz = centre (x,z) + radius w -> foam collar
    const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: o.rough ?? .06, metalness: 0, clearcoat: .0, envMapIntensity: o.env ?? 1.0, transparent: false });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      const waves = `
        uniform float uT, uAmp, uRingS; uniform vec4 uRing[6]; uniform vec4 uBody[4]; varying vec3 vWP; varying float vCrest;
        vec3 gerst(vec2 p, vec2 d, float L, float A, float Q, inout vec3 T, inout vec3 B){ float k = 6.2832 / L, c = sqrt(9.8 / k), f = k * (dot(d, p) - c * uT);
          float a = A * uAmp; T += vec3(-d.x*d.x*Q*a*k*sin(f), d.x*a*k*cos(f), -d.x*d.y*Q*a*k*sin(f)); B += vec3(-d.x*d.y*Q*a*k*sin(f), d.y*a*k*cos(f), -d.y*d.y*Q*a*k*sin(f));
          return vec3(d.x * Q * a * cos(f), a * sin(f), d.y * Q * a * cos(f)); }
        vec3 ocean(vec2 p, out vec3 N, out float crest){ vec3 T = vec3(1.,0.,0.), B = vec3(0.,0.,1.), o = vec3(0.);
          o += gerst(p, normalize(vec2(1., .3)), 38., .55, .7, T, B); o += gerst(p, normalize(vec2(.6, 1.)), 21., .32, .7, T, B);
          o += gerst(p, normalize(vec2(-.4, 1.)), 11., .17, .6, T, B); o += gerst(p, normalize(vec2(1., -.7)), 6.3, .09, .5, T, B); o += gerst(p, normalize(vec2(-1., -.2)), 3.7, .05, .4, T, B);
          crest = 0.;
          for (int i = 0; i < 6; i++) { vec4 R = uRing[i]; float age = uT - R.z; if (age > 0. && age < 30.) { float d = length(p - R.xy), r = age * R.w; float x = d - r;
              float env = exp(-x * x / (2. * uRingS * uRingS * .25)) * exp(-age * .12) * 1.6; float h = env * cos(x * .35);
              o.y += h * uAmp; vec2 g = (p - R.xy) / max(d, .01); float dh = -env * .35 * sin(x * .35); T.y += g.x * dh; B.y += g.y * dh; crest += env * .6; } }
          N = normalize(cross(B, T)); crest += clamp(o.y / (uAmp * .9 + .001), 0., 1.); return o; }
`;
      sh.vertexShader = waves + sh.vertexShader.replace('#include <begin_vertex>', `vec4 _w = modelMatrix * vec4(position, 1.); vec3 _N; float _c; vec3 _o = ocean(_w.xz, _N, _c);
          vec3 transformed = position + _o; vCrest = _c; vWP = _w.xyz + _o;`).replace('#include <beginnormal_vertex>', `vec4 _w0 = modelMatrix * vec4(position, 1.); vec3 _N0; float _c0; ocean(_w0.xz, _N0, _c0); vec3 objectNormal = _N0;`);
      sh.fragmentShader = `uniform vec3 uDeep, uShal, uSunW, uGlitCol; uniform float uFoam, uT, uDk, uGlit; uniform vec4 uBody[4]; varying vec3 vWP; varying float vCrest;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          { vec3 Vd = normalize(cameraPosition - vWP); float fr = pow(1. - max(dot(normalize(vNormal), normalize((viewMatrix * vec4(Vd, 0.)).xyz)), 0.), 3.);
            diffuseColor.rgb = mix(uShal, uDeep, clamp(.35 + fr * .8, 0., 1.)) * uDk;
            float n = vn(vWP.xz * .35 + uT * .2) * .6 + vn(vWP.xz * 1.3 - uT * .3) * .4;
            float foam = smoothstep(.85, 1.15, vCrest * (.75 + .5 * n)) * uFoam;
            for (int i = 0; i < 4; i++) { vec4 Bd = uBody[i]; if (Bd.w > 0.) { float d = length(vWP.xz - Bd.xy) - Bd.w; foam = max(foam, (1. - smoothstep(0., Bd.w * .25, d)) * smoothstep(.25, .75, n + .2 * sin(d * 2. - uT * 3.)) * uFoam); } }
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92, .95, .97), foam); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          if (uGlit > 0.) { vec3 Vg = normalize(cameraPosition - vWP); vec3 Ng = normalize(cross(dFdx(vWP), dFdy(vWP))); if (Ng.y < 0.) Ng = -Ng;
            Ng = normalize(Ng + vec3(vn(vWP.xz * 2.1 + uT * .7) - .5, 0., vn(vWP.zx * 2.3 - uT * .6) - .5) * .16);
            vec3 Rg = reflect(-Vg, Ng); float sd = max(dot(Rg, normalize(uSunW)), 0.);
            float sp = step(.72, vn(vWP.xz * 4.3 + vec2(uT * 1.3, -uT)));
            float path = pow(sd, 160.) * (.1 + 3. * sp) + pow(sd, 24.) * .1;
            totalEmissiveRadiance += uGlitCol * path * uGlit; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, uCrestR, smoothstep(.55, .95, vCrest));').replace('void main() {', 'uniform float uCrestR;\nvoid main() {');
    };
    m.customProgramCacheKey = () => 'w7water';
    const msh = new THREE.Mesh(geo, m); msh.receiveShadow = true; msh.castShadow = false; msh.userData.outline = true; msh.userData.noOutline = true; msh.frustumCulled = false; msh.position.y = o.y ?? 0;   // ink pass: occluder only (hides submerged lines), draws no edges
    const step = size / seg * 4;
    return { mesh: msh, mat: m, U, update(t, cam) { U.uT.value = t; if (cam && o.follow !== false) { msh.position.x = Math.round(cam.position.x / step) * step; msh.position.z = Math.round(cam.position.z / step) * step; } },
      rings(list = []) { U.uRing.value.forEach((v, i) => { const r = list[i]; if (r) v.set(r.x, r.z, r.t0, r.speed ?? 9); else v.set(0, 0, -99, 0); }); if (list[0] && list[0].width) U.uRingS.value = list[0].width; },
      bodies(list = []) { U.uBody.value.forEach((v, i) => { const b = list[i]; if (b) v.set(b.x, b.z, 0, b.r); else v.set(0, 0, 0, 0); }); } };
  }

  // ---------- terrain ----------
  function terrain(par, o) { const g = new THREE.PlaneGeometry(o.w, o.d, o.seg || 128, o.segD || o.seg || 128).rotateX(-PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, o.h(p.getX(i) + (o.ox || 0), p.getZ(i) + (o.oz || 0)));
    g.computeVertexNormals(); LD.worldUV(g, o.uvM || 4); const m = new THREE.Mesh(g, o.mat); m.receiveShadow = true; m.castShadow = !!o.cast; m.position.set(o.ox || 0, 0, o.oz || 0); par.add(m); return m; }
  const fbm = (x, z, oct = 4) => { let a = 0, f = 1, s = .5; for (let i = 0; i < oct; i++) { a += s * (Math.sin(x * f * .7 + hash(i) * 6) * Math.cos(z * f * .63 + hash(i + 3) * 6)); f *= 2.03; s *= .5; } return a; };

  // ---------- cloud deck (fbm alpha shader) ----------
  function clouds(o = {}) { const size = o.size ?? 3000;
    const U = { uT: { value: 0 }, uCol: { value: new THREE.Color(o.col || '#dfe8ff') }, uShade: { value: new THREE.Color(o.shade || '#5a6a9a') }, uCov: { value: o.cover ?? .55 }, uSc: { value: o.scale ?? .004 }, uA: { value: o.alpha ?? 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uT, uCov, uSc, uA; uniform vec3 uCol, uShade; varying vec3 vW;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0., s = .5; for (int i = 0; i < 6; i++) { a += s * vn(p); p = p * 2.03 + vec2(1.7, 9.2); s *= .5; } return a; }
        void main(){ vec2 p = vW.xz * uSc + vec2(uT * .004, 0.); float d = fbm(p); float c = smoothstep(1. - uCov, 1. - uCov + .28, d);
          float lit = smoothstep(.0, .25, fbm(p + vec2(.03, .02)) - d + .1); vec3 col = mix(uShade, uCol, .45 + .55 * lit);
          float edge = 1. - smoothstep(.35, .5, length(vW.xz - cameraPosition.xz) * uSc * .18);
          gl_FragColor = vec4(col, c * uA * edge); }` });
    const msh = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-PI / 2), m); msh.userData.outline = true; msh.userData.noOutline = true; msh.renderOrder = 3; msh.frustumCulled = false; msh.position.y = o.y ?? 300;
    return { mesh: msh, mat: m, U, update(t) { U.uT.value = t; } }; }

  // ---------- glow sprites, debris, dust puffs ----------
  const glowTex = core.glowTex || core.canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const glow = (col = '#ffcf8a', size = 2) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.scale.setScalar(size); s.userData.outline = false; return s; };
  const concM = tex('brushed_concrete', { color: '#bdb6ac' });
  function debris(par, n = 120) { const g = new THREE.DodecahedronGeometry(.5, 0); const im = new THREE.InstancedMesh(g, concM, n); im.castShadow = im.receiveShadow = true; im.count = 0; im.frustumCulled = false; par.add(im);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    return { mesh: im, set(list) { im.count = Math.min(n, list.length); list.slice(0, n).forEach((d, i) => { e.set(d.r || 0, (d.r || 0) * 1.3, (d.r || 0) * .7); q.setFromEuler(e); m4.compose(new THREE.Vector3(...d.p), q, new THREE.Vector3(d.s, d.s * .7, d.s * .9)); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; } }; }
  const puffTex = core.canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 9; i++) { const x = w * (.3 + hash(i) * .4), y = h * (.3 + hash(i + 7) * .4), r = w * (.18 + hash(i + 3) * .14);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  function puffs(par, n = 60) { const ms = [...Array(n)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#cbbfae', transparent: true, depthWrite: false, opacity: .8 })); s.visible = false; s.userData.outline = false; par.add(s); return s; });
    return { set(list) { ms.forEach((s, i) => { const d = list[i]; s.visible = !!d; if (!d) return; s.position.set(...d.p); s.scale.setScalar(d.s); s.material.opacity = d.a ?? .8; s.material.color.set(d.col || '#cbbfae'); s.material.rotation = d.r || 0; }); } }; }

  KIT = { THREE, PI, hash, A, TX, tex, mesh, box, cyl, model, tree, leafM, car, carLights, paint, water, terrain, fbm, clouds, glow, glowTex, debris, puffs, mergeGeometries, RoundedBoxGeometry };
  return KIT;
}
