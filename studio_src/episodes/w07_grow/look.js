// W07 LOOK — lighting rig for every set: HDRI plate (sky + image-based light), motivated sun/moon key with shadows,
// environment bounce fill, sky fill + motivated rim on characters (lookdev charLook), practical point lights,
// soft contact shadows, cheap god rays + dust motes. One call per frame: L.mood(name, { tgt, r, az, el, ... }).
//
// build(ctx, LD) -> {
//   MOODS, plates, key, bounce, hemi,
//   mood(name, o) o: tgt V3 (shadow centre), r (shadow half-size m), az/el (deg: wanted sun azimuth from +x toward +z /
//        elevation; the plate is yawed so its sun sits there), keyI/exp/... any MOODS key override. Returns the fx preset name.
//   lamps(list)  [{ p:V3|[x,y,z], col, I, d }] practical point lights (max 6, no shadows), [] = off
//   contact(i, p, s, rotY, a)  soft contact shadow i (0..5) at floor point p, size s m, opacity a (default .5); contactsOff()
//   rays({ on, p, dir, len, w, n, col, a, seed })  god-ray sheets (additive, depth-faded) along the key direction
//   dust({ on, c, r, n, col, a, t })  lit floating motes/ash around c
//   frame(cam)   call after the camera is placed (rim/sky terms in view space)
// }
export default async function build(ctx, LD) {
  const { core } = ctx; const { THREE, scene, grade, bloom, renderer } = core;
  const HDR = new URL('../../assets/cc0/hdri/', import.meta.url).href;
  const names = { day: 'kloofendal_43d_clear_puresky', morning: 'kloofendal_48d_partly_cloudy_puresky', golden: 'industrial_sunset_02_puresky',
    sunset: 'belfast_sunset_puresky', dusk: 'qwantani_dusk_2_puresky', dawn: 'qwantani_sunrise_puresky', night: 'kloppenheim_02_puresky', moon: 'qwantani_night_puresky' };
  const plates = {}; await Promise.all(Object.entries(names).map(async ([k, n]) => { plates[k] = await LD.loadHDRI(core, `${HDR}${n}_2k.hdr`, { background: true }); }));

  const key = new THREE.DirectionalLight('#ffffff', 3); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .04; key.shadow.radius = 2;
  const bounce = new THREE.DirectionalLight('#ffffff', 0);   // environment bounce: from below/opposite the key, ground-coloured
  const hemi = new THREE.HemisphereLight('#bcd4ff', '#5a5048', .3);
  scene.add(key, key.target, bounce, bounce.target, hemi);
  const pts = [...Array(6)].map(() => { const p = new THREE.PointLight('#ffc27a', 0, 22, 2); p.visible = false; scene.add(p); return p; });

  // mood table: key intensity, exposure, fills, rim (colour from the key when rimKey), grade, fx preset
  const MOODS = {
    day:     { plate: 'day', keyI: 4.6, env: .85, bg: 1, exp: 1.12, hemi: .25, bounceI: .5, rimK: .22, rimCol: '#d8e6ff', amb: .12, sky: .28, con: 1.1, sat: 1.18, tint: [1, 1, 1], fx: 'w7Day', wb: .55, bloomS: .12 },
    morning: { plate: 'morning', keyI: 4.2, keyCol: '#fff0da', env: .9, bg: 1, exp: 1.1, hemi: .25, bounceI: .55, rimK: .3, rimCol: '#ffe8c8', amb: .13, sky: .3, con: 1.08, sat: 1.18, tint: [1.02, 1, .98], fx: 'w7Morning', wb: .6, bloomS: .14 },
    golden:  { plate: 'golden', keyI: 5.0, keyCol: '#ffb070', minEl: .2, env: 1, bg: 1, exp: 1.05, hemi: .25, bounceI: .6, rimK: .38, rimKey: true, amb: .16, sky: .42, coolFill: .75, con: 1.1, sat: 1.12, tint: [1.02, 1, .97], fx: 'w7Golden', wb: .82, bloomS: .16 },
    sunset:  { plate: 'sunset', keyI: 5.4, keyCol: '#ff8a4a', minEl: .1, env: 1.1, bg: 1.05, exp: 1.08, hemi: .3, bounceI: .7, rimK: .55, rimKey: true, amb: .18, sky: .46, coolFill: .55, skyTint: '#9a7cff', con: 1.12, sat: 1.16, tint: [1.03, .98, 1], fx: 'w7Sunset', wb: .85, bloomS: .22 },
    dusk:    { plate: 'dusk', keyI: 2.6, keyCol: '#ff9a6a', minEl: .08, env: 1.2, bg: 1.1, exp: 1.18, hemi: .35, bounceI: .5, rimK: .5, rimKey: true, amb: .2, sky: .5, coolFill: .4, skyTint: '#8a70ff', con: 1.1, sat: 1.15, tint: [1, .98, 1.03], fx: 'w7Dusk', wb: .85, bloomS: .3 },
    dawn:    { plate: 'dawn', keyI: 4.0, keyCol: '#ffc48a', minEl: .12, env: 1, bg: 1, exp: 1.1, hemi: .3, bounceI: .6, rimK: .45, rimKey: true, amb: .16, sky: .4, coolFill: .5, con: 1.08, sat: 1.15, tint: [1.02, 1, .99], fx: 'w7Dawn', wb: .8, bloomS: .18 },
    night:   { plate: 'night', keyI: .55, keyCol: '#9db4ff', keyDir: [.45, .8, -.4], env: .8, bg: 1.2, exp: 1.15, hemi: .12, bounceI: .1, rimK: .35, rimCol: '#8aa6ff', amb: .06, sky: .14, con: 1.1, sat: 1.08, tint: [1, 1, 1.02], fx: 'w7Night', wb: .55, bloomS: .35 },
    moon:    { plate: 'moon', keyI: .9, keyCol: '#a8c0ff', keyDir: [-.3, .7, .6], env: 1.0, bg: 1.3, exp: 1.2, hemi: .14, bounceI: .1, rimK: .45, rimCol: '#9ab8ff', amb: .07, sky: .2, con: 1.1, sat: 1.1, tint: [.98, 1, 1.04], fx: 'w7Night', wb: .55, bloomS: .38 },
    interior:{ plate: 'morning', keyI: 3.2, keyCol: '#ffe2b8', env: .45, bg: 0, exp: 1.1, hemi: .18, bounceI: .45, rimK: .3, rimCol: '#cfe0ff', amb: .12, sky: .2, con: 1.08, sat: 1.15, tint: [1.02, 1, .98], fx: 'w7Interior', wb: .6, bloomS: .2 },
    control: { plate: 'night', keyI: .35, keyCol: '#7fd8ff', keyDir: [-.2, .9, .4], env: .25, bg: 0, exp: 1.15, hemi: .08, bounceI: .1, rimK: .9, rimCol: '#ff3ad0', amb: .05, sky: .1, con: 1.15, sat: 1.2, tint: [1, .98, 1.04], fx: 'w7Control', wb: .5, bloomS: .5 },
  };
  const nz = c => c.clone().multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1e-4));
  const COOL = new THREE.Color('#8fb2e8'), Y = new THREE.Vector3(0, 1, 0);
  let WBK = null; const setWB = (o) => { WBK = o; };
  function mood(name, o = {}) {
    const m = Object.assign({}, MOODS[name], o), P = plates[m.plate];
    const tgt = o.tgt || new THREE.Vector3(), R = o.r || 20;
    const rotY = o.az == null ? (m.rotY || 0) : Math.atan2(P.sunDir.z, P.sunDir.x) - o.az * Math.PI / 180;
    scene.environmentRotation.set(0, rotY, 0); scene.backgroundRotation.set(0, rotY, 0);
    scene.environment = P.env; scene.environmentIntensity = m.env;
    scene.background = m.bg > 0 ? P.tex : (o.bgCol ? new THREE.Color(o.bgCol) : new THREE.Color('#000000')); scene.backgroundIntensity = m.bg;
    const dir = m.keyDir ? new THREE.Vector3(...m.keyDir).normalize() : P.sunDir.clone().applyAxisAngle(Y, rotY);
    if (o.keyDir) dir.set(...o.keyDir).normalize();
    if (o.el != null) { const e = o.el * Math.PI / 180; dir.y = 0; dir.normalize().multiplyScalar(Math.cos(e)); dir.y = Math.sin(e); }
    const minY = m.minEl ?? .12; if (dir.y < minY) { dir.y = 0; dir.normalize().multiplyScalar(Math.sqrt(1 - minY * minY)); dir.y = minY; }
    const kc = m.keyCol ? new THREE.Color(m.keyCol) : nz(P.sunCol);
    key.color.copy(kc); key.intensity = m.keyI; key.castShadow = m.shadow !== false;
    key.target.position.copy(tgt); key.position.copy(tgt).addScaledVector(dir, 150 + R);
    Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 320 + 2 * R }); key.shadow.camera.updateProjectionMatrix();
    // bounce: opposite the key, from slightly below, in the ground colour (warm off pavement/sand/lawn)
    const gcol = o.groundCol ? new THREE.Color(o.groundCol) : nz(P.ground).lerp(kc, .35);
    bounce.color.copy(gcol); bounce.intensity = m.bounceI * m.keyI * .18; bounce.target.position.copy(tgt);
    bounce.position.copy(tgt).add(new THREE.Vector3(-dir.x, -.35, -dir.z).normalize().multiplyScalar(50));
    const skyC = nz(P.sky).lerp(m.skyTint ? new THREE.Color(m.skyTint) : COOL, m.coolFill ?? .2);
    hemi.color.copy(skyC); hemi.groundColor.copy(gcol).multiplyScalar(.5); hemi.intensity = m.hemi;
    renderer.toneMappingExposure = m.exp;
    const u = grade.uniforms; u.contrast.value = m.con; u.sat.value = m.sat; u.gamma.value = 1; u.gain.value = 1; u.lift.value = 0; u.vignette.value = 0; u.tint.value.set(...m.tint);
    bloom.strength = m.bloomS; bloom.threshold = 2.4; bloom.radius = .5;
    const RU = LD.rimUniforms;
    RU.uRimCol.value.copy(m.rimKey ? kc.clone().lerp(new THREE.Color('#ffffff'), .15) : new THREE.Color(m.rimCol)); RU.uRimK.value = m.rimK;
    RU.uKeyW.value.copy(dir);
    RU.uEnvAmb.value.copy(gcol).multiplyScalar(m.amb); RU.uSkyCol.value.copy(nz(skyC)).multiplyScalar(m.sky);
    if (WBK) WBK.value = m.wb;
    pts.forEach(p => { p.visible = false; });
    return m.fx;
  }
  function lamps(list = []) { pts.forEach((p, i) => { const L = list[i]; p.visible = !!L; if (!L) return;
    p.position.set(...(L.p.isVector3 ? L.p.toArray() : L.p)); p.color.set(L.col || '#ffc27a'); p.intensity = L.I ?? 60; p.distance = L.d ?? 22; }); }

  // ---------- contact shadows (radial alpha blobs) ----------
  const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#8a8a8a'); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const blobs = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, depthWrite: false, opacity: .5, alphaMap: blobTex,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.userData.outline = false; m.renderOrder = 1; m.visible = false; scene.add(m); return m; });
  function contact(i, p, s = 1, rotY = 0, a = .5) { const m = blobs[i]; m.visible = true; m.position.set(p[0] ?? p.x, (p[1] ?? p.y) + .006 * s, p[2] ?? p.z); m.scale.set(s, 1, .75 * s); m.rotation.y = rotY; m.material.opacity = a; }
  const contactsOff = () => blobs.forEach(b => { b.visible = false; });

  // ---------- god rays: additive sheets with a soft streaky texture, depth-faded against the scene (soft particles) ----------
  const rayTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = core.hash(i * 3.1) * w, bw = 4 + core.hash(i * 7.3) * 26, a = .25 + .75 * core.hash(i * 1.7); const gr = g.createLinearGradient(x - bw, 0, x + bw, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - bw, 0, bw * 2, h); }
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.15, 'rgba(0,0,0,0)'); v.addColorStop(.7, 'rgba(0,0,0,.2)'); v.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); });
  const rayMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { map: { value: rayTex }, col: { value: new THREE.Color('#ffd8a0') }, a: { value: .3 }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying float vX; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vX = position.x; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 col; uniform float a, t; varying vec2 vUv; varying float vX; void main(){ float s = texture2D(map, vec2(vUv.x + t * .01, vUv.y)).r; float e = smoothstep(0., .25, vUv.x) * (1. - smoothstep(.75, 1., vUv.x)); gl_FragColor = vec4(col * s * e * a, 1.); }' });
  const rayGrp = new THREE.Group(); rayGrp.visible = false; scene.add(rayGrp);
  const raySheets = [...Array(5)].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -.5, 0), rayMat); m.userData.outline = false; m.castShadow = m.receiveShadow = false; m.renderOrder = 5; rayGrp.add(m); return m; });
  function rays(o = {}) { rayGrp.visible = !!o.on; if (!o.on) return;
    const d = o.dir ? new THREE.Vector3(...o.dir).normalize() : key.position.clone().sub(key.target.position).normalize();
    const p = o.p.isVector3 ? o.p : new THREE.Vector3(...o.p), n = o.n ?? 4, len = o.len ?? 30, w = o.w ?? 8;
    rayMat.uniforms.col.value.set(o.col || '#ffd2a0'); rayMat.uniforms.a.value = o.a ?? .28; rayMat.uniforms.t.value = o.t || 0;
    raySheets.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const s = (o.seed || 0) + i * 1.7;
      m.position.copy(p).addScaledVector(d, len * .5).add(new THREE.Vector3((core.hash(s) - .5) * w, (core.hash(s + 1) - .5) * w * .3, (core.hash(s + 2) - .5) * w));
      // sheet hangs along -d from its top, faces the camera around the ray axis
      m.scale.set(w * (.5 + core.hash(s + 3) * .6), len, 1);
      const up = d.clone(), toCam = core.cam.position.clone().sub(m.position); const xAx = new THREE.Vector3().crossVectors(up, toCam).normalize(), zAx = new THREE.Vector3().crossVectors(xAx, up).normalize();
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, up, zAx)); }); }

  // ---------- dust / ash motes (lit points around a centre) ----------
  const DN = 400, dPos = new Float32Array(DN * 3), dSeed = new Float32Array(DN);
  for (let i = 0; i < DN; i++) { dSeed[i] = i; }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dotTex = core.canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const dMat = new THREE.PointsMaterial({ map: dotTex, size: .05, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe0b0', opacity: .7, fog: false });
  const dPts = new THREE.Points(dGeo, dMat); dPts.frustumCulled = false; dPts.userData.outline = false; dPts.visible = false; scene.add(dPts);
  function dust(o = {}) { dPts.visible = !!o.on; if (!o.on) return; const c = o.c.isVector3 ? o.c : new THREE.Vector3(...o.c), r = o.r ?? 4, n = Math.min(DN, o.n ?? 200), t = o.t || 0, h = core.hash;
    for (let i = 0; i < DN; i++) { const k = i < n; const x = (h(i * 1.3) - .5) * 2 * r, y = (h(i * 2.9)) * r * (o.hk ?? .8), z = (h(i * 4.1) - .5) * 2 * r;
      dPos[i * 3] = k ? c.x + x + Math.sin(t * .3 + i) * r * .05 : 1e5; dPos[i * 3 + 1] = c.y + y + Math.sin(t * .5 + i * .7) * r * .04 - (o.fall ? ((t * o.fall + h(i * 9) * r) % r) : 0); dPos[i * 3 + 2] = c.z + z + Math.cos(t * .25 + i) * r * .05; }
    dGeo.attributes.position.needsUpdate = true; dMat.size = o.size ?? r * .012; dMat.color.set(o.col || '#ffe0b0'); dMat.opacity = o.a ?? .7; }

  function frame(cam) { LD.charLookFrame(cam); }
  function reset() { contactsOff(); rays({}); dust({}); lamps([]); }
  return { MOODS, plates, key, bounce, hemi, mood, lamps, contact, contactsOff, rays, dust, frame, reset, setWB };
}
