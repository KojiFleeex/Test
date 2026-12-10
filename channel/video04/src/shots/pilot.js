// W06 PILOT "What If You Shrank by Half Every Day?" — S01..S08 (VO lines 1-16). OWNER: W06 builder.
// Contract: build(S) -> [ { start, name, fx, fn(T, t) } ]. All times from S.Ls / S.Le / S.W / S.gap (placeholder VO now,
// real VO later at the same paths -> everything re-syncs). Scale: Zed's model is 1.55 m = story 1.75 m, so world units are
// story metres x .886 (props sized that way: cereal box .27 = 30 cm). Zed scale per day: Day0 1, Day1 .5, Day2 .25, Day7 1/128.
// Extras: sets/pilot_props.js (props + macro kitchen-floor stage for the Day 7 hook), shots/pilot_mg.js (size tag, rulers, MG).
import buildProps from '../sets/pilot_props.js';
import makeMG from './pilot_mg.js';
export default function build(S) {
  const { V, sets: { H }, chars: { zed, mom, pete, biscuit }, fx, cue, THREE, R } = S;
  const TX = fx.text, MG = fx.mg, PI = Math.PI;
  const { Ls, Le, W, gap, seg, SS, L } = S;
  const PR = buildProps(S), PM = makeMG(S); S.PR = PR; S.PM = PM;   // shared with ep_c.js (macro kitchen floor, size tag)
  // robust word time: tries each spelling (real VO transcripts may write numbers as digits / other spellings), else falls back
  // to the word's relative position inside the line (measured on the placeholder timing).
  const Wx = (i, words, frac, nth = 0) => { for (const x of words) { try { return W(i, x, nth); } catch (e) { /* next */ } } return Ls(i) + frac * (Le(i) - Ls(i)); };
  const h = (x, y, z) => [600 + x, y, -15 + z], hv = (x, y, z) => V(600 + x, y, -15 + z);   // house-local -> world
  const FU = 3.4, FG = .45, KH = FG + .9;
  const clamp = S.clamp, out = x => 1 - Math.pow(1 - clamp(x), 3);
  const spring = (a, w = 14, z = 6) => a <= 0 ? 0 : 1 - Math.exp(-z * a) * Math.cos(w * a);
  const bounce = (a, w = 16, z = 7) => a <= 0 ? 0 : Math.exp(-z * a) * Math.cos(w * a);
  // R3 COVERAGE: a parent shot builds the scene; sub-shots re-use it with their own camera (OV) -> cuts every ~2 s.
  let OV = null, FOC = null; const LAST = {};
  const CAM = (rig, T, ...ls) => { const lay = ls.filter(Boolean); if (OV) { const st = OV.cam(OV.T, OV.d); return R.run(S.core.cam, st, 0, ...(OV.o.layers ? lay : [])); } return R.run(S.core.cam, rig, T, ...lay); };
  const shk = (t, tHit, amp = .012, decay = .16, o) => (t < tHit || t > tHit + decay * 7) ? null : R.shake(t, tHit, amp, decay, Object.assign({ fovKick: -1.5 }, o));
  const pk = (t, t0, deg = -5, up = .16, hold = .6, rel = .7) => { const a = t - t0; if (a < 0) return null;
    return { fov: deg * (1 - Math.pow(1 - Math.min(1, a / up), 3)) * (1 - SS(seg(a, up + hold, up + hold + rel))) }; };
  const whipIn = (T, dir = 1, dur = .26, yaw = .45) => R.whip(T, { mode: 'in', at: 0, dur, yaw: dir * yaw, fovKick: 8 });
  const whipOut = (T, d, dir = 1, dur = .2, yaw = .4) => R.whip(T, { mode: 'out', at: d, dur, yaw: dir * yaw, fovKick: 8 });
  const impactFrame = (t, tHit, center, o = {}) => { const n = Math.floor((t - tHit) * 30); if (n < 0 || n > 1) return;
    fx.speedLines([0, 1], t, 1.2, { mode: 'radial', center, clear: o.clear ?? .14, density: 1.9, color: n ? '#ffffff' : '#150c08' }); };
  const sparkle = (pos, t, t0, size = .3, col = '#fff2a0') => fx.shockLines(pos, t, t0, { size, up: 0, burst: true, rays: true, color: col });
  const zedLines = [2, 6, 9, 13];
  const zmouth = (t, def = 'S') => cue.talking(t, zedLines) ? cue.mouth(t, 'zed') : def;
  const zshadow = (p, s = 1, o) => fx.contactShadow(p, s, o);
  // walk cycle for Zed (feet + arms + bob) in his own floor frame; phase in cycles. Returned keys merge into zed.pose().
  const zwalk = (ph, k = 1) => { const a = ph * PI * 2, st = .2 * k;
    const ft = i => { const b = a + i * PI, lift = Math.max(0, Math.sin(b)); return { p: [(i ? 1 : -1) * .105, .085 + .1 * lift * k, -Math.cos(b) * st], plant: lift > .05 ? 0 : 1, pitch: -.4 * lift * k, pole: [0, 0, 1] }; };
    const hd = i => { const b = a + i * PI; return { p: [(i ? 1 : -1) * .3, .62 + .03 * Math.cos(b * 2), .04 + Math.cos(b) * .2 * k], f: 'g', pole: [(i ? 1 : -1) * .7, -.3, -.4] }; };
    return { footL: ft(0), footR: ft(1), handL: hd(0), handR: hd(1), hipY: -.02 * k + .025 * k * Math.abs(Math.sin(a)), lean: .1 * k }; };
  // world point -> Zed floor frame (unscaled metres) for hand overrides; rotY = Zed's rotY, s = his scale
  const toZ = (zp, rotY, s, w) => { const d = [w[0] - zp[0], w[1] - zp[1], w[2] - zp[2]], c = Math.cos(rotY), sn = Math.sin(rotY);
    return [(c * d[0] - sn * d[2]) / s, d[1] / s, (sn * d[0] + c * d[2]) / s]; };

  // ---------- per-frame resets of everything the pilot touches ----------
  const bedG = H.props.bed;
  const reset0 = fx.reset; fx.reset = (...a) => { PR.hide(); if (typeof MD === 'object') MD.forEach(m => m.visible = false); zed.rig.headNight.value = 0; if (typeof winGlass === 'object' && winGlass) winGlass.visible = true; bedG.position.set(0, 0, 0); bedG.rotation.set(0, 0, 0); if (typeof zFill === 'object') zFill.intensity = zRim.intensity = 0; if (typeof kRim === 'object') { kRimOn = 0; cntShade.visible = false; } if (typeof nsGlass === 'object') nsGlass.visible = false; if (winBars) winBars.forEach(o => o.visible = true); if (typeof hardC === 'object') hardC.visible = false; globalThis.__KT_OFF = false; if (typeof cShadow === 'object') { tuftLift(0); zed.rig.headFill.value = 0; cShadow.visible = false; tuftOver(false); if (PR.toaster) { toastOver(PR.toaster, false); PR.toaster.children.slice(8).forEach(c => c.visible = true); } } if (typeof nLamp === 'object') nLamp.intensity = 0; { const o = typeof OLP === 'function' && OLP(); if (o) o.set('thickness', 2.0); } if (typeof sunPatch === 'object') { sunPatch.visible = false; sunBed.visible = false; fgPost.visible = false; pStack.visible = false; } if (bedWall) morningWall(false); biscuit.root.scale.setScalar(1); return reset0(...a); };
  // R6: Day-1 MORNING bedroom: the deep-blue star paper gets a warm lift (emissive from its own map) so it reads ~#4A5FA8 by day
  let bedWall = null; const findBedWall = () => { if (bedWall !== null) return bedWall; bedWall = false;
    S.core.scene.traverse(o => { const m = o.material; if (bedWall || !o.isMesh || !m || !m.map || !m.map.image || !m.map.image.getContext) return;
      try { const d = m.map.image.getContext('2d').getImageData(4, 60, 1, 1).data; if (d[0] === 0x85 && d[1] === 0x96 && d[2] === 0xd6) bedWall = m; } catch (e) { /* skip */ } });
    return bedWall; };
  const morningWall = (on) => { const m = findBedWall(); if (!m) return; m.emissive.set(on ? '#ffc890' : '#000000'); m.emissiveMap = on ? m.map : null; m.emissiveIntensity = on ? .1 : 0; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0); if (on) m.color.multiply(new THREE.Color(.66, .68, .98));   /* R14: less wash -> wall ~#5A5FA8 */   /* R11: warm wall fill */ m.needsUpdate = true; };
  // R7: a second glass that STANDS on the nightstand until Zed reaches for it (props never appear from nowhere)
  const nsGlass = zed.props.glass.clone(true); nsGlass.visible = false; S.core.scene.add(nsGlass);
  // R8 LIGHT (kitchen): camera-relative back rim (~150 deg yaw from the lens, 40 deg up, #FFE7B0) aimed at Zed's head, placed at
  // render time from the FINAL camera; plus a dark gradient over the far half of the counter (depth + contrast)
  const kRim = new THREE.DirectionalLight('#FFB060', 0); kRim.castShadow = false; S.core.scene.add(kRim, kRim.target); let kRimOn = 0;
  { const prev = S.core.scene.onBeforeRender; S.core.scene.onBeforeRender = (r, sc, cam, ...a) => { if (prev) prev(r, sc, cam, ...a);
      if (!kRimOn || !LAST.zed || !LAST.zed.head) { kRim.intensity = 0; return; }
      const tg = LAST.zed.head, f = tg.clone().sub(cam.position).setY(0).normalize(), c = Math.cos(.52), sn = Math.sin(.52);
      const d = V(f.x * c - f.z * sn, 0, f.x * sn + f.z * c); kRim.position.copy(tg).addScaledVector(d, 4).add(V(0, 4 * Math.tan(40 * PI / 180), 0));
      kRim.target.position.copy(tg); kRim.target.updateMatrixWorld(); kRim.updateMatrixWorld(); kRim.intensity = .6 * kRimOn; }; }   /* R8: rim <= .6 tinted to key */
  // R14 LOOK: central 2-step toon pass over every set/prop Standard material (characters + Zed's head untouched, outline pass kept):
  // direct light -> lit 1.0 / shadow .6 with a hard edge, no specular, roughness 1, metal -> flat grey #9A9AA6.
  { const CH = THREE.ShaderChunk.lights_physical_pars_fragment, A1 = 'vec3 irradiance = dotNL * directLight.color;', A2 = 'reflectedLight.directSpecular += irradiance';
    const TOON = CH.replace(A1, 'vec3 irradiance = mix(.6, 1.0, step(.18, dotNL)) * directLight.color;').replace(A2, 'reflectedLight.directSpecular += 0.0 * irradiance');
    if (TOON === CH) console.warn('R14 toon patch did not apply');
    const done = new WeakSet(), skipM = new WeakSet();
    const toonize = m => { if (!m || done.has(m) || skipM.has(m)) return; done.add(m); if (!(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
      if (m.metalness > .3) { m.color.set('#9A9AA6'); m.metalness = 0; }
      m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0;
      const prevC = m.onBeforeCompile, prevK = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { if (prevC) prevC.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', TOON); };
      m.customProgramCacheKey = function () { return (prevK ? prevK.call(this) : '') + '|toon2'; }; m.needsUpdate = true; };
    const prev = S.core.scene.onBeforeRender; S.core.scene.onBeforeRender = (r, sc, cam, ...a) => { if (prev) prev(r, sc, cam, ...a);
      for (const c of [zed, mom, pete, biscuit]) if (c && c.root) c.root.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(mm => mm && skipM.add(mm)); });
      sc.traverse(o => { if (o.isMesh && o.material) [].concat(o.material).forEach(toonize); }); }; }
  const cntTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(20,10,0,.22)'); gr.addColorStop(.55, 'rgba(20,10,0,.12)'); gr.addColorStop(1, 'rgba(20,10,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const cntShade = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .62), new THREE.MeshBasicMaterial({ map: cntTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  cntShade.rotation.x = -PI / 2; cntShade.position.copy(hv(1.0, KH + .003, -3.62)); cntShade.userData.outline = false; cntShade.userData.noOutline = true; cntShade.visible = false; S.core.scene.add(cntShade);
  // R8 LOOK: hard contact ellipse (#1F1B24, ~40 %) under Zed's feet on the counter (feet never float)
  const hardC = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#1F1B24', transparent: true, opacity: .4, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  hardC.rotation.x = -PI / 2; hardC.userData.outline = false; hardC.userData.noOutline = true; hardC.visible = false; hardC.renderOrder = 2; S.core.scene.add(hardC);
  const hardContact = (p, s) => { hardC.position.set(p[0] ?? p.x, (p[1] ?? p.y) + .004, p[2] ?? p.z); hardC.scale.set(.27 * s, .19 * s, 1); hardC.visible = true; };
  // R8 LIGHT (night bedroom): bedside lamp practical = warm side key on Zed's face (#FFB36B, 1.5, 2.5 m, decay 2)
  const sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#FFC77A', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));   /* R11: window light on the floor */
  sunPatch.rotation.x = -PI / 2; sunPatch.userData.outline = false; sunPatch.userData.noOutline = true; sunPatch.visible = false; sunPatch.renderOrder = 3; S.core.scene.add(sunPatch);
  /* R14: hard sun patch on the bed top (child of the bed so it lifts with it) + foreground bed post for the S05 push */
  const sunBed = sunPatch.clone(); sunBed.material = sunPatch.material; { const w = hv(2.15, H.mattTop(2, -2.6) + .012, -2.75); bedG.updateMatrixWorld(true); bedG.worldToLocal(w); sunBed.position.copy(w); } sunBed.rotation.set(-PI / 2, 0, .35); sunBed.scale.set(.9, .45, 1); bedG.add(sunBed);
  const fgPost = new THREE.Group(); { const wm = new THREE.MeshStandardMaterial({ color: "#4A2C1C", roughness: 1, metalness: 0 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .95, 12), wm); c.position.y = .475; const k = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), wm); k.position.y = .97; fgPost.add(c, k); } fgPost.visible = false; S.core.scene.add(fgPost);
  /* R15: small dust puffs (2-4 cm) kicked out behind the feet, fade over 10 f */
  const MD = []; { const dm = new THREE.SphereGeometry(1, 10, 8); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(dm, new THREE.MeshBasicMaterial({ color: '#e8d9bf', transparent: true, depthWrite: false })); m.userData.outline = false; m.userData.noOutline = true; m.visible = false; m.renderOrder = 4; S.core.scene.add(m); MD.push(m); } }
  const miniDust = (pos, back, t, t0, n = 7) => { const a = t - t0, F = 1 / 30; MD.forEach(m => m.visible = false); if (a < 0 || a > 10 * F) return;
    for (let i = 0; i < n; i++) { const h1 = Math.sin(i * 12.9898) * 43758.5453 % 1, h2 = Math.sin(i * 78.233) * 12543.123 % 1, ang = (i / (n - 1) - .5) * 2.2 + .3 * h1;
      const dir = V(back.x * Math.cos(ang) - back.z * Math.sin(ang), 0, back.x * Math.sin(ang) + back.z * Math.cos(ang)), d = (.05 + .05 * Math.abs(h2)) * Math.min(1, a / (5 * F) + .3), r = .01 + .01 * Math.abs(h1);
      const m = MD[i]; m.position.set(pos.x + dir.x * d, pos.y + r + .01 * Math.min(1, a / (6 * F)), pos.z + dir.z * d); m.scale.setScalar(r * (.6 + .4 * Math.min(1, a / (3 * F)))); m.material.opacity = .85 * (1 - a / (10 * F)); m.visible = true; } };
  /* R17: toaster perch on Zed's head - upright, set back behind the tuft and a bit to the side so >= 60 % of the tuft reads */
  const headPerch = (zp, rotY, s, sqY = 1) => { const fw = V(Math.sin(rotY), 0, Math.cos(rotY));
    return V(zp[0], zp[1] + 1.42 * s * sqY - .005, zp[2]).addScaledVector(fw, -.03 * s / .25); };   /* R18: base sunk 0.5 cm into the head top, centred */
  const tuftMs = []; zed.rig.tuft.traverse(o => { if (o.isMesh) tuftMs.push(o); });
  const tuftHull = tuftMs.map(m => { const h = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ uniforms: { uW: { value: .006 } }, side: THREE.BackSide, depthTest: false, depthWrite: false,   /* R21: ~6 px #2A1A10 outline for the over-drawn tuft */
    vertexShader: 'uniform float uW; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * uW; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'void main() { gl_FragColor = vec4(0.165, 0.102, 0.063, 1.0); }' })); h.renderOrder = 9; h.visible = false; h.frustumCulled = false; h.userData.outline = false; h.userData.noOutline = true; h.castShadow = false; m.add(h); return h; });
  const tuftOver = on => tuftHull.forEach(h => h.visible = on) || tuftMs.forEach(m => { m.renderOrder = on ? 10 : 0; [].concat(m.material).forEach(q => { if (q.depthTest === on) { q.depthTest = !on; q.needsUpdate = true; } }); });
  const cShadow = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 16, 2, 64, 16, 64);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.6, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.setTransform(1, 0, 0, .25, 0, 12); g.fillStyle = gr; g.fillRect(0, -48, 128, 128);
    const tx = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .35, depthWrite: false, toneMapped: false }));
    m.userData.outline = false; m.userData.noOutline = true; m.renderOrder = 8; m.visible = false; m.frustumCulled = false; m.userData.base = V(0, 0, 0);
    m.onBeforeRender = (r, sc, cam) => { const v = cam.position.clone().sub(m.userData.base).setY(0).normalize(); m.position.copy(m.userData.base).addScaledVector(v, .05); m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); m.normalMatrix.getNormalMatrix(m.modelViewMatrix); };
    S.core.scene.add(m); return m; })();
  const slotOn = (b, rotY) => b;   /* R19: toaster centred; the tuft rises up through its top */
  const tuftTo = w => { const T = zed.rig.tuft; T.parent.updateWorldMatrix(true, false); T.position.copy(T.parent.worldToLocal(w.clone())); T.updateMatrixWorld(true); };   /* R20 */
  const tuftP0 = zed.rig.tuft.position.clone(), tuftLift = (dy) => { const T = zed.rig.tuft; T.position.copy(tuftP0); if (!dy) return; T.parent.updateWorldMatrix(true, false); const w = T.parent.localToWorld(tuftP0.clone()); w.y += dy; T.position.copy(T.parent.worldToLocal(w)); T.updateMatrixWorld(true); };
  const onHeadFx = (b, ty) => { cShadow.userData.base.copy(b).add(V(0, -.004, 0)); cShadow.scale.set(.16, .05, 1); cShadow.visible = true; tuftOver(false); if (ty) ty.children.slice(8).forEach(c => c.visible = false); if (ty) ty.traverse(o => { if (o.isMesh) o.renderOrder = 6; }); };
  PR.toaster.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(q => q.clone()) : o.material.clone(); });   /* own materials: depth flags never leak to other props */
  const toastOver = (ty, on) => ty.children.forEach((c, i) => { const ro = !on ? 0 : i >= 8 ? 5 : i <= 1 ? 6 : 7; c.traverse(o => { if (!o.isMesh) return; o.renderOrder = ro; [].concat(o.material).forEach(q => { if (q.depthTest === on) { q.depthTest = !on; q.needsUpdate = true; } }); }); });   /* R18: toaster drawn over the head (toast < body < details), tuft over all */   /* R18: contact shadow .35 under the base, tuft drawn over the toaster */   /* long side across his head, set back behind the tuft */
  const pStack = new THREE.Group(); { const pm = new THREE.MeshStandardMaterial({ color: '#E8A450', roughness: 1, metalness: 0 }), plm = new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 1, metalness: 0 }), bm = new THREE.MeshStandardMaterial({ color: '#F2C200', roughness: 1, metalness: 0 });
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, .012, 24), plm); pl.position.y = .006; pStack.add(pl);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.095 - .002 * i, .095 - .002 * i, .018, 22), pm); c.position.set(.004 * (i % 2 ? 1 : -1), .021 + .019 * i, 0); pStack.add(c); }
    const bu = new THREE.Mesh(new THREE.BoxGeometry(.03, .012, .03), bm); bu.position.y = .141; pStack.add(bu); } pStack.visible = false; S.core.scene.add(pStack);   /* R14: Zed gets squashed onto these */
  const nLamp = new THREE.PointLight('#FFB36B', 0, 2.5, 2); nLamp.castShadow = false; nLamp.position.copy(hv(2.72, FU + .95, -3.3)); S.core.scene.add(nLamp);
  const nightLamp = () => { nLamp.color.set('#FFB868'); nLamp.position.copy(hv(2.72, FU + .95, -3.3)); nLamp.distance = 1.5; nLamp.decay = 1; nLamp.intensity = 2.4; };   /* R16: warm bedside practical on his face, ~1.5 m */
  const NIGHT = { tint: [.95, .97, 1.05],   /* R15: lighter night grade tint (was .86/.92/1.14 from the set) so the white head can read white; the blue stays in the lights */ keyDir: [3, 5, -8], keyCol: '#8aa8ff', exp: .84,   /* R16: darker night */ shadowR: 4, hemi: .059,   /* R16: ambient -30 % */ rimCol: '#8FA8FF', rimAI: .6, rimDirA: [1.5, 3, -9], rimBI: .45, rimDirB: [-2.5, 2.5, -9] };   // moon rim from the window, ambient -30 %
  const OLP = () => S.core.composer.passes.find(p => p.rt && p.rt.depthTexture && p.set);
  const kitchenLook = () => { kRimOn = 1; cntShade.visible = true; const o = OLP(); if (o) o.set('thickness', 3.4); };   /* R14: thicker ink vs the grey tiles, warm rim #FFB060 */
  // R6: local face lights for the tiny macro Zed (warm rim ~1.5 + ~15 % fill) so his face never reads as a dark smudge
  const zFill = new THREE.PointLight('#ffe2c4', 0, .9, 1), zRim = new THREE.PointLight('#FFD9A8', 0, .9, 1); S.core.scene.add(zFill, zRim);
  const faceLights = (head, camPos, sc, fill = .15, rim = 1.5) => { const d = V(camPos[0] - head.x, 0, camPos[2] - head.z).normalize();
    zFill.position.copy(head).addScaledVector(d, .35 * sc / .088).add(V(0, .12 * sc / .088, 0)); zRim.position.copy(head).addScaledVector(d, -.3 * sc / .088).add(V(.1, .2, 0).multiplyScalar(sc / .088));
    zFill.intensity = fill * 1.6; zRim.intensity = Math.min(rim * 1.3, .6); zFill.distance = zRim.distance = .9 * sc / .088; };
  const liftBed = (th) => { const px = 1.36, py = FU; bedG.rotation.set(0, 0, th); const c = Math.cos(th), s = Math.sin(th); bedG.position.set(px - (px * c - py * s), py - (px * s + py * c), 0); };

  const shots = [];
  const add = (start, name, fxp, make) => shots.push({ start, name, fx: fxp, make });
  // pose capture for the coverage cameras (last pose of each character in the current frame)
  for (const [nm, c] of [['zed', zed], ['mom', mom], ['pete', pete], ['biscuit', biscuit]]) { const f = c._pose0 || (c._pose0 = c.pose.bind(c));
    // R8 IDLE LAYER (zed / mom / pete, every shot): weight shift (hip ~2 cm / 24 f), breathing, head micro-tilt + drift,
    // auto blinks (rig), tuft follow-through (4 f lag, ~6 deg overshoot). Added UNDER the shot's pose (offsets only), never a statue.
    const seed = { zed: 0, mom: 1.7, pete: 3.1, biscuit: 0 }[nm];
    c.pose = (p, t) => { let q = p;
      if (nm !== 'biscuit' && !p.noIdle) { const lying = /lie|carried|stiff/.test(p.pose || p.to || ''), w = 2 * PI * t / 1.6 + seed, br = 2 * PI * t / 3.2 + seed;
        q = Object.assign({}, p, { hipY: (p.hipY || 0) + (lying ? 0 : .01 * Math.sin(w) + .004 * Math.sin(br)), lean: (p.lean || 0) + (lying ? 0 : .02 * Math.sin(w * .5 + 1)),
          look: [(p.look ? p.look[0] : 0) + .04 * Math.sin(t * .9 + seed), (p.look ? p.look[1] : 0) + .03 * Math.sin(t * 1.3 + seed * 2) + .015 * Math.sin(br)] }); }
      const r = f(q, t);
      if (nm === 'zed' && zed.rig && zed.rig.tuft && !p.noIdle) { const lag = t - 4 / 30, sw = .04 * Math.sin(lag * .9 + seed) + .02 * Math.sin(2 * PI * lag / 1.6);
        zed.rig.tuft.rotation.z += 2.6 * sw; zed.rig.tuft.rotation.x += .06 * Math.sin(2 * PI * lag / 1.6 + .6); }
      LAST[nm] = { p, head: r.head ? r.head.clone() : null, r }; return r; }; }
  const HGT = { zed: 1.55, mom: 1.7, pete: 1.95, biscuit: .42 };
  // frameOn(who, o): camera fn (T, d) -> state. Subject head at screen [x, y]; dist / dy in subject heights; yaw relative to the
  // subject's facing (0 = straight front); push = fov zoom over the sub-shot (ease-out, ~110 %); drift = yaw drift (rad).
  const frameOn = (who, o = {}) => (T, d) => { const Lw = LAST[who]; const sc = o.s ?? (Lw.p.scale ?? 1), Hh = HGT[who] * sc;
    const P = o.at ? o.at(Lw) : Lw.head.clone(); if (o.lift) P.y += o.lift * Hh; const k = out(T / Math.max(.4, d));
    FOC = Lw.head ? Lw.head.clone() : P.clone(); if (o.focusAt) FOC = P.clone();
    const yaw = (o.abs ? 0 : (Lw.p.rotY ?? 0)) + (o.yaw ?? .45) + (o.drift ?? .05) * k;
    return R.frameAt([P.x, P.y, P.z], { dist: (o.dist ?? 1.0) * Hh * (1 - (o.dolly ?? 0) * k), dy: (o.dy ?? 0) * Hh, yaw, fov: (o.fov ?? 35) / (1 + (o.push ?? .1) * k), screen: [o.x ?? .42, o.y ?? .4], aspect: o.wide ? 16 / 9 : undefined }); };
  // fixed camera keys as a coverage cam (world points), eased push
  // R12 liftBeat: shared lift template (frames @30): squat sq -> strain hold st -> rise up -> overshoot ovF -> settle se.
  // a = t - (rise start). Returns crouch 0..1, strain 0/1, u (rise 0..1), ov (overshoot bump 0..1), k = u + ovAmt * ov.
  const liftBeat = (a, o = {}) => { const f = n => n / 30, sq = o.sq ?? 6, st = o.st ?? 8, up = o.up ?? 8, ovF = o.ovF ?? 4, se = o.se ?? 6;
    const crouch = SS(clamp((a + f(st + sq)) / f(sq))) * (1 - SS(clamp((a - f(1)) / f(up - 2))));
    const strain = a >= -f(st) && a < 0 ? 1 : 0, u = a <= 0 ? 0 : a >= f(up) ? 1 : 1 - Math.pow(1 - a / f(up), 2.2);
    const ov = a > f(up) && a < f(up + ovF + se) ? (a < f(up + ovF) ? SS((a - f(up)) / f(ovF)) : 1 - SS((a - f(up + ovF)) / f(se))) : 0;
    return { crouch, strain, u, ov, k: u + (o.ovAmt ?? .1) * ov, settled: a >= f(up + ovF + se) }; };
  const keysCam = (pos0, pos1, look0, look1, fov0, fov1 = fov0, foc) => (T, d) => { const k = out(T / Math.max(.4, d)); if (foc) FOC = foc();
    return R.state(pos0.map((v, i) => L(v, pos1[i], k)), look0.map((v, i) => L(v, look1[i], k)), L(fov0, fov1, k), 0); };
  // R5 MG cards: pop in at ~34 % width, then PUSH IN (card grows to w1 + slow zoom on its content) instead of parking in a corner
  const growCard = (lt, c0, c1, w0 = .3, w1 = .35) => { const k = out(clamp((lt - .35) / .6)); return { layout: 'card', cardW: L(w0, w1, k), cardC: [L(c0[0], c1[0], k), L(c0[1], c1[1], k)], zoom: 1.0 + .05 * SS(clamp(lt / 3.5)) }; };
  const COV = [];   // { ps: parent start, t0, name, cam (null = parent camera), o }
  const cover = (ps, t0, name, cam, o = {}) => COV.push({ ps, t0, name, cam, o });

  // ===================== S01 HOOK (lines 1-2): Day 7, macro kitchen floor, giant Biscuit sniffs 1.4 cm Zed =====================
  // R2: camera 1 cm (story) above the floor, fov 40, Zed on the left third and sharp (>= 12 % frame height all shot),
  // Biscuit defocused behind; a slow pull-back + crane tilt that STOPS while Zed is still big; hoodie flap on every sniff.
  const aimLeft = (cam, subj, yaw, lookY, dist = 3) => { const dx = subj[0] - cam[0], dz = subj[2] - cam[2], a = Math.atan2(dx, dz) + yaw;   // look point: subject sits `yaw` rad left of centre
    return [cam[0] + Math.sin(a) * dist, lookY, cam[2] + Math.cos(a) * dist]; };
  add(0, 'S01 hook day7 biscuit', 'interiorWarm', d => {
    const MI = PR.macroInfo, O = MI.O, mp = (x, y, z) => [O.x + x, O.y + y, O.z + z];
    const F = 11.3, zs = F / 128;                                        // stage factor vs house world units
    const zp = mp(0, .035, 0), bp0 = mp(1.6, 0, -9.5), bp1 = mp(2.1, 0, -7.4);
    const tB = W(1, 'Biscuit'), tH = W(1, 'hungry'), tN = Ls(2);
    const sniffs = [W(1, 'Meet') + .3, W(1, 'four'), W(1, 'Biscuit', 1), W(2, 'Lovely'), W(2, 'lovely', 1)], tSw = W(2, 'lovely', 1) + .2;
    // R4 hook: floor-level camera (0.8 cm story = .08), fov 28, Biscuit's WHOLE head as a backlit silhouette, Zed tiny (~6 %) on the left third
    // R5 hook: camera 1.2 cm story (.12) above the floor, fov 32, ~2 m from Zed -> Zed ~12 % of frame height on the lower-left third
    const zc = mp(0, .105, 0), st0 = R.frameAt(zc, { dist: .78, yaw: .28,   /* R15: Zed ~12 % at 0 s */ dy: .015, fov: 32, screen: [.36, .7], aspect: 16 / 9 }), st1 = R.frameAt(zc, { dist: 1.15, yaw: .16, dy: .015, fov: 31, screen: [.37, .69], aspect: 16 / 9 });   // R9: Zed ~13 %, eye-height camera
    const stP = R.frameAt(zc, { dist: 1.2, yaw: .2, dy: .015, fov: 31.5, screen: [.57, .69], aspect: 16 / 9 }), stQ = R.frameAt(zc, { dist: 1.15, yaw: .16, dy: .015, fov: 31, screen: [.58, .69], aspect: 16 / 9 });   /* R12: pan so Zed sits at x >= .55 for the card */
    const rig = S.keys([[0, { pos: st0.pos, look: st0.look, fov: 32 }], [1.0, { pos: st0.pos, look: st0.look, fov: 32 }], [1.0 + 36 / 30, { pos: st0.pos, look: st0.look, fov: 32 / 1.1 }],   /* R16: eye-height 100 -> 110 % push over 36 f, no rack */ [2.6, { pos: stP.pos, look: stP.look, fov: 31.5 }], [3.7, { pos: stP.pos, look: stP.look, fov: 31.5 }], [d + .2, { pos: stQ.pos, look: stQ.look, fov: 31 }]]);
    const F1 = 1 / 30;
    return (Tm, t) => {
      PR.useMacro(t, { keyDir: [-1.2, 1.25, -3.2], keyCol: '#ffb86b', keyI: 3.6, rimAI: 2.6, rimDirA: [2, 3, -9], shadowR: 7, hemi: .42 });   // warm low window key from BEHIND Biscuit -> his head shadow falls over Zed
      let sn = 0, flap = false; for (const s of sniffs) { const a = t - s; if (a > 0 && a < .5) sn = Math.max(sn, Math.sin(a / .5 * PI)); if (a >= .12 && a < .12 + 2 / 30) flap = true; }
      const lick = seg(t, tH, tH + .5) * (1 - seg(t, tH + 1.1, tH + 1.4));
      // R5: Biscuit never static: sniff trains (nostril flare + head bob) and ear twitches
      let flut = 0; for (const s0 of sniffs) { const a = t - s0 + .15; if (a > 0 && a < .6) flut = Math.max(flut, Math.max(0, Math.sin(a * 2 * PI * 5)) * Math.sin(a / .6 * PI)); }
      let etw = 0; for (const e0 of [1.35, 1.35 + 6 / 30, 2.55, 3.3, 4.35, 5.25, 6.9]) { const a = t - e0;   // R8: ear flop follows 6 f later
         if (a >= 0 && a < 6 / 30) etw = Math.max(etw, Math.sin(a / (6 / 30) * PI)); }
      const lean = SS(seg(t, Ls(2) - .6, Ls(2) - .1)), bp = bp0.map((v, i) => L(v, bp1[i], lean));
      const idS = .35 * Math.max(0, Math.sin(2 * PI * t * 2.3)) * (.6 + .4 * Math.sin(t * 1.1));   /* R8: never a static card: idle sniff + head bob */
      biscuit.pose({ pos: bp, rotY: -.12 + .04 * Math.sin(t * 1.3), pose: 'stand', look: [.05 * Math.sin(t * .8) + .03 * Math.sin(t * 2.7), .25 + .05 * sn + .03 * flut + .025 * Math.sin(2 * PI * t * 1.15)], sniff: Math.max(sn, flut, idS), earTwitch: etw, mouth: lick > .2 ? 'pant' : 'closed', eyes: t > tH ? 'half' : 'open', expr: t > tH ? 'happy' : 'neutral', wag: 1.5, blink: true }, t);
      biscuit.root.scale.setScalar(F); biscuit.root.scale.y = F * (1 + .02 * Math.sin(2 * PI * t / (40 / 30))); /* R8 breathing */ biscuit.root.rotation.x = .42 + .04 * sn; biscuit.root.position.y = O.y - .2;
      if (t >= Ls(2) - .05) { biscuit.root.updateMatrixWorld(true); const n0 = biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)), SC = 2.5;   // R8 SCALE: nose >= 2x Zed
        biscuit.root.scale.multiplyScalar(SC); biscuit.root.position.sub(n0).multiplyScalar(SC).add(n0); }
      { const nh = biscuit.anchors.mouth.children.find(o => o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.transparent); if (nh) { const k = t >= Ls(2) - .05 ? .4 : 1; nh.scale.set(2.6 * k, .7 * k, k); } }   // R9: small wet streak on the giant nose, not an eye-glint
      // Zed: rigid, trembling, hands up; each sniff = 2 frames of hoodie/arms flapping back + tuft whip
      // R4 acting: a new pose every ~1 s + a flinch on every sniff (2-frame anticipation, 6-frame recoil, tuft/hoodie blown by the wind)
      const panic = t > tN - .3; let ant = 0, rec = 0; for (const s0 of sniffs) { if (t >= s0 - 2 * F1 && t < s0) ant = 1; const a = t - s0; if (a >= 0 && a < 6 * F1) rec = Math.max(rec, 1 - a / (6 * F1) * .4); }
      const gulp = t > tSw && t < tSw + .28, hd = (x, y, z, sx = 1) => ({ p: [x, y, z], f: 'g', pole: [.8 * sx, -.4, -.2] });
      let hL, hR, ex = 'panic', ey = 'wide', lk = [-.25, .2], gz = [-.25, .55];
      if (t < .9) { hL = hd(-.36, 1.05, .25, -1); hR = hd(.36, 1.05, .25); }                                         // frozen, hands up
      else if (t < 1.9) { hL = hd(-.3, .62, .1, -1); hR = hd(.12, 1.42, .32); lk = [-.1, .35]; gz = [0, .7]; }           // peeks up from under a hand
      else if (t < 2.9) { hL = hd(-.46, 1.3, .22, -1); hR = hd(.46, 1.3, .22); lk = [.2, .15]; gz = [.3, .3]; }          // "don't shoot" palms out
      else if (t < 5) { hL = hd(-.08, 1.0, .3, -1); hR = hd(.08, 1.0, .32); ex = 'pain'; lk = [0, .05]; gz = [-.4, .4]; } // cringe, hands clasped
      else if (t < 6.75) { hL = hd(-.3, .7, .12, -1); hR = hd(.3, .92 + .07 * Math.sin(t * 15), .48); ex = 'happy'; lk = [-.1, .25]; gz = [0, .6]; }   // "nice doggy": pats the air
      else if (t < 7.5) { hL = hd(-.3, .92 + .07 * Math.sin(t * 15 + 1), .48, -1); hR = hd(.3, .92 + .07 * Math.sin(t * 15), .48); ex = 'happy'; lk = [.05, .25]; gz = [0, .6]; }
      else { hL = hd(-.07, 1.22, .32, -1); hR = hd(.07, 1.22, .34); ex = 'pain'; lk = [0, .3]; gz = [0, .8]; }           // "please": hands clasped, pleading
      if (rec > 0) { hL = hd(-.25, 1.38, .36, -1); hR = hd(.25, 1.4, .36); ey = 'squeeze'; }                                // recoil: arms over the face
      // R10: each inhale TUGS him toward the nose (~10 % of his height) and tips him back 12 deg over 6 f
      let zpP = zp; { biscuit.root.updateMatrixWorld(true); const nn = biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)), dv = V(nn.x - zp[0], 0, nn.z - zp[2]).normalize(), pull = .15 * zs * rec;
        zpP = [zp[0] + dv.x * pull, zp[1], zp[2] + dv.z * pull]; }
      const r = zed.pose({ pos: zpP, scale: zs, rotY: .45, pose: 'stand', tremble: .7, eyes: gulp ? 'squeeze' : rec > 0 ? 'squeeze' : ey, expr: gulp ? 'pain' : ex, sweat: .8,
        mouth: gulp ? 'X' : zmouth(t, panic ? 'W' : 'O'), lean: -.08 + .1 * ant - .21 * rec, dense: gulp ? .15 : 0,
        hit: [...sniffs, tSw], hitAmp: .6, ones: rec > 0, gaze: gz, look: lk, handL: hL, handR: hR }, t);
      if (zed.rig && zed.rig.tuft) zed.rig.tuft.rotation.x += .26 * rec;   // tuft blown ~15 deg by the sniff wind
      zshadow(zp, zs, { opacity: .9 });
      const head = r.head.clone();
      fx.sweatDrops(head, t, tN, false, { r: .3 * zs, count: 3, floorY: zp[1] });
      for (const s of sniffs) fx.dustPuff(mp(-.05, .01, -.2), t, s + .05, .1, { color: '#f0d8b0', chips: true });
      PR.motes(mp(0, .4, -.5), [2.0, 1.0, 1.6], t, 70, .005, '#fff0c0');
      if (sn > .05) { biscuit.root.updateMatrixWorld(true); const nz = biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)); fx.speedLines(nz.clone().sub(head).normalize(), t, .5 * sn, { mode: 'parallel', center: head, clear: .07, density: .6, color: '#fff6e0' }); }   // sniff wind toward the nose
      PM.sizeTag(t + 1, 'DAY 7', 1.4, 'cm', { k: 1 / 128, note: 'scale: real', noIn: true });   /* R19: opacity 1 from frame 0 */
      PM.hookCompare(t - 3.75, 1.9, { layout: 'card', cardW: .33, cardC: [.195, .78], zoom: .95, trans: 'slide', inDur: 6 / 30, outDur: 6 / 30 });   /* R12: slide in/out, content staggered from frame 0 */   /* R11: held until the wide at 3.75, pinned bottom-left 30 % */   // R6: top-left, 33 % width, clear of Biscuit's eyes + Zed   // card only after Biscuit reads
      S.sfx('heartbeat_fast', .2, -6); for (const s of sniffs) S.sfx('wind_rush', s, -8); S.sfx('record_scratch', d - .2);
      S.lights.focus(head); faceLights(head, rig(Tm).pos, zs);
      // R5: 6-frame rack focus Biscuit's nose -> Zed at 0.8 s
      biscuit.root.updateMatrixWorld(true); const nose = biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)), foc = head.clone();   /* R16: focus stays on Zed, the dog stays soft */
      CAM(rig, Tm, pk(t, tH, -3), whipOut(Tm, d, 1, .2, .5));
      if (t < Ls(2) - .1) { PR.shaft(0, mp(4.5, 8, -9), [-.35, -.9, .55], 9, 2.2, .16, '#ffd89a'); PR.shaft(1, mp(6.5, 8, -8), [-.35, -.9, .55], 8.5, 1.4, .12, '#ffd89a'); }
      return { focus: foc, fx: { dof: { farK: .3, nearK: 1.0, maxBlur: 8 } } };
    };
  });
  { const bHead = () => { biscuit.root.updateMatrixWorld(true); return biscuit.anchors.head.getWorldPosition(V(0, 0, 0)); };
    // R8 SCALE: camera 0.7 cm (story) above the tiles, Zed ~25 %, Biscuit's red bowl rim towers behind him
    cover(0, 2.5, 'zed looks up', (T, d) => { const k = out(T / Math.max(.4, d)), z = LAST.zed.head, MI = PR.macroInfo, bw = MI.bowl.getWorldPosition(V(0, 0, 0)); FOC = z.clone();
      const dir = V(z.x - bw.x, 0, z.z - bw.z).normalize(), yaw = Math.atan2(dir.x, dir.z) + .5 - .08 * k, dist = .74 - .1 * k;
      return R.frameAt([z.x, z.y, z.z], { dist, yaw, dy: MI.O.y + .07 - z.y, fov: 35 / (1 + .06 * k), screen: [.6, .5], aspect: 16 / 9 }); }, { layers: true, dof: { farK: .14, nearK: 0, maxBlur: 5 } });
    // R8 HOOK: pull back -> Biscuit's WHOLE head ~45 % of frame height (upper right), tiny Zed in frame lower left (camera beside him)
    cover(0, W(1, 'Biscuit') - .05, 'biscuit macro', (T, d) => { const k = out(T / Math.max(.4, d)), z = LAST.zed.head, bh = bHead(); FOC = bh.clone();
      const dir = V(z.x - bh.x, 0, z.z - bh.z).normalize(), side = V(dir.z, 0, -dir.x);
      const C = z.clone().addScaledVector(dir, .78 - .12 * k).addScaledVector(side, .34 - .1 * k); C.y = z.y + .03;   /* R12: ~0.2 m pan so Zed ends at x >= .55 */
      const dist = C.distanceTo(bh), yaw = Math.atan2(C.x - bh.x, C.z - bh.z);
      return R.frameAt([bh.x, bh.y, bh.z], { dist, yaw, dy: C.y - bh.y, fov: 60 / (1 + .08 * k), screen: [.68, .31], aspect: 16 / 9 }); }, { dof: { farK: .18, nearK: .25, maxBlur: 4 } });
    cover(0, Ls(2) - .05, 'zed vs nose', (T, d) => { const k = out(T / Math.max(.4, d)), z = LAST.zed.head; FOC = z.clone();   // R6: scale shot, camera 1 cm high, Zed ~30 %, Biscuit's nose fills the right 40 %
      return R.frameAt([z.x, z.y - .04, z.z], { dist: 1.05 - .12 * k, yaw: -.12 + .05 * k, dy: PR.macroInfo.O.y + .14 - (z.y - .04), fov: 35, screen: [.28, .72], aspect: 16 / 9 }); }, { dof: { farK: .12, nearK: 0, maxBlur: 5 } }); }

  // R10: cut inside the nose macro at ~2 s -> Zed reaction close-up (head ~40 %), nose huge behind him
  cover(0, Ls(2) + 1.9, 'zed recoil CU', (T, d) => { const k = out(T / Math.max(.4, d)), z = LAST.zed.head; FOC = z.clone();
    return R.frameAt([z.x, z.y - .01, z.z], { dist: .3 - .03 * k, yaw: .45 + .55 - .1 * k, dy: .005, fov: 35, screen: [.36, .5], aspect: 16 / 9 }); }, { layers: true, dof: { farK: .2, nearK: 0, maxBlur: 6 } });
  // ===================== S02 (lines 3-4) porch, Day 0: 6-frame whip in, porch post wipes past, Pete + FRAGILE box, Zed signs =====================
  const s02 = gap(2);
  add(s02, 'S02 porch day0', 'exteriorDay', d => {
    const zp = h(-3.8, FG, 4.5), tP = Ls(4), tF = W(4, 'Fragile');
    const pA = h(-2.4, 0, 12.5), pB = h(-2.95, FG, 5.2);
    const tArr = Math.min(tP - .25, s02 + 3.4), tWalk0 = s02 + .25, tY = W(3, 'earlier') - .1, tSign = tF + .25;
    const rig = S.keys([[0, { pos: h(-4.95, 1.5, 8.9), look: h(-3.5, 1.3, 4.6), fov: 38 }], [1.75, { pos: h(-4.68, 1.46, 8.66), look: h(-3.46, 1.27, 4.62), fov: 34.4 }], [d + .3, { pos: h(-4.4, 1.4, 8.3), look: h(-3.4, 1.2, 4.7), fov: 32 }]]);   /* R16: steady 100 -> 110 % push 9.0-10.5 s */
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'exterior', door: .9 });
      S.use('H', t);
      const kW = seg(t, tWalk0, tArr), e = kW, walking = kW < 1;
      const pp = [L(pA[0], pB[0], e), kW < .82 ? FG * SS(seg(kW, .7, .82)) : FG, L(pA[2], pB[2], e)];
      const dist = Math.hypot(pB[0] - pA[0], pB[2] - pA[2]) * e;
      // R10 Pete acting in the OTS: box hitch at 13.5 s (3 cm dip 4 f, 2 f bounce, settle) + 8 deg head tilt on "Fragile"
      const ah = t - 13.5, F1h = 1 / 30, pDip = ah < 0 ? 0 : ah < 4 * F1h ? .03 * SS(ah / (4 * F1h)) : ah < 6 * F1h ? L(.03, -.008, SS((ah - 4 * F1h) / (2 * F1h))) : ah < 10 * F1h ? L(-.008, 0, SS((ah - 6 * F1h) / (4 * F1h))) : 0;
      const pTilt = SS(seg(t, tF - .1, tF + .15)) * (1 - SS(seg(t, tF + .9, tF + 1.2)));
      const pr = pete.pose(walking ? { pos: pp, rotY: Math.atan2(pB[0] - pA[0], pB[2] - pA[2]), pose: 'carry_walk', phase: dist / pete.info.walkCycle, box: 'hands' }
        : { pos: [pB[0], pB[1] - pDip, pB[2]], rotY: -2.25, from: 'carry', to: 'offer', t0: tArr, dur: .5, box: 'hands', mouth: cue.mouth(t, 'pete'), expr: 'happy', roll: 8 * DEG * pTilt }, t);
      // Zed: big yawn held 12 frames (+ stretch), then signs Pete's clipboard (scribble on twos)
      const yawn = seg(t, tY, tY + .2) * (1 - seg(t, tY + .2 + .4, tY + .2 + .4 + .2));
      const signing = t > tSign - .2 && !walking;
      const hold = pr.hold ? pr.hold.clone() : V(...pB);
      const cb = hold.clone().add(V(0, .06, 0)).lerp(V(zp[0], hold.y + .06, zp[2]), .12);
      const zr = .35 + .25 * seg(t, tArr - .3, tArr + .2);
      const p = { pos: zp, rotY: zr, pose: 'stand', eyes: yawn > .3 ? 'squeeze' : 'half', expr: yawn > .3 ? 'pain' : 'neutral', mouth: yawn > .3 ? 'O' : 'S', sag: .25, lean: -.12 * yawn,
        look: [0, -.25 * yawn], gaze: t > tP ? [.3, -.1] : [0, 0] };
      if (yawn > .02) { p.handR = { p: [.2, 1.45, .15], f: 'g', pole: [.8, -.3, -.3], k: yawn }; p.handL = { p: [-.35, 1.5 * yawn + .8 * (1 - yawn), -.05], f: 'g', pole: [-.8, -.3, -.3], k: yawn }; }
      // R9 HANDOVER: 6 f reach (forearms up, elbows ~80 deg, poles down) -> hands on the box sides -> 4 cm weight dip over 4 f -> 6 f settle
      const tRe = tArr - .05, kRe = SS(seg(t, tRe, tRe + 6 / 30));
      if (!walking && kRe > 0 && yawn < .02) { const f = V(hold.x - zp[0], 0, hold.z - zp[2]).normalize(), sd = V(f.z, 0, -f.x);
        const wL = hold.clone().addScaledVector(sd, .21).addScaledVector(f, -.06), wR = hold.clone().addScaledVector(sd, -.21).addScaledVector(f, -.06);
        p.handL = { p: toZ(zp, zr, 1, wL.toArray()), f: 'g', pole: [-.5, -1, .1], k: kRe }; p.handR = { p: toZ(zp, zr, 1, wR.toArray()), f: 'g', pole: [.5, -1, .1], k: kRe };
        const ad = t - (tRe + 6 / 30); p.hipY = ad < 0 ? 0 : ad < 4 / 30 ? -.04 * SS(ad / (4 / 30)) : ad < 10 / 30 ? -.04 * (1 - SS((ad - 4 / 30) / (6 / 30))) : 0; p.gaze = [.3, -.3]; }
      if (signing) { const sc = Math.floor((t - tSign) * 12) / 12, w = [cb.x + .04 * Math.sin(sc * 19), cb.y + .03, cb.z + .03 * Math.cos(sc * 13)];
        p.handR = { p: toZ(zp, zr, 1, w), f: 'g', pole: [.8, -.4, -.3], k: seg(t, tSign - .2, tSign) }; p.gaze = [.4, -.5]; p.look = [.2, .25]; p.eyes = 'half'; }
      const r = zed.pose(p, t);
      zshadow(zp, 1);
      const head = r.head.clone();
      if (!walking) { const c = PR.place('clip', [cb.x, cb.y, cb.z], zr + PI - .3); c.rotation.x = -.5; }
      PM.sizeTag(t - s02, 'DAY 0', 1.75, 'm', { k: 1, inDur: 4 / 30 });   /* R18: on from frame 0, 4 f fade */
      const fr = TX.callout('FRAGILE', t - (tF - .05), d - (tF - s02) + .05, { style: 'stamp', in: 'stamp', size: 64, anchor: hold.clone().add(V(0, -.1, 0)), offset: [200, 60], leader: false, tilt: [0, 0, -8] });
      if (yawn > .3) TX.callout('YAWN', t - (tY + .15), .7, { style: 'white', size: 72, anchor: head.clone().add(V(0, .3, 0)), offset: [-200, -90], leader: false, in: 'pop', hold: 'wiggle' });
      PR.motes(hv(-3.4, 1.6, 6), [4, 2.4, 4], t, 50, .012, '#fff6c8');
      for (let i = 0; i < 8; i++) { const ts = tWalk0 + .2 + i * .33; if (ts < tArr) { const k = seg(ts, tWalk0, tArr); fx.dustPuff(V(L(pA[0], pB[0], k), k > .8 ? FG : .02, L(pA[2], pB[2], k)), t, ts, .22); } }
      S.sfx('whoosh', s02 - .1); S.sfx('door_open', s02 + .15, -6); S.sfx('footsteps_light', tWalk0 + .2, -4); S.sfx('stamp', tF); S.sfx('groan', tY, -6); S.sfx('counter_click', tSign, -8);
      S.lights.focus(head.clone().lerp(V(...pB), .4));
      CAM(rig, Tm, R.whip(Tm, { mode: 'in', at: 0, dur: .2, yaw: .5, fovKick: 8 }), pk(t, tF, -3), fr.hit ? shk(t, tF - .05 + fr.hit, .006) : null);
      return { focus: head };
    };
  });
  cover(s02, W(3, 'perfectly') - .05, 'zed medium', frameOn('zed', { yaw: -.62, drift: .3, dolly: .18, dist: 1.1, dy: -.05, fov: 35, x: .42, y: .38 }));   // R5: 2 s arc-dolly (~.45 m) past the porch post
  cover(s02, Ls(4) - 1.2, 'pete OTS', (T, d) => { const k = out(T / Math.max(.4, d)), P = LAST.pete.head.clone(), Z = LAST.zed.head.clone(); FOC = P.clone();   // R6: OTS from beside Zed (porch side), his head a small sharp edge
      const f = P.clone().sub(Z).setY(0).normalize(), sd = V(-f.z, 0, f.x), C = Z.clone().addScaledVector(f, .02 + .1 * k).addScaledVector(sd, .5).add(V(0, -.04, 0));
      return R.state(C.toArray(), P.clone().add(V(0, -.18, 0)).addScaledVector(sd, -.12).toArray(), 58 / (1 + .05 * k), 0); }, { layers: true, dof: { farK: .5, nearK: 0, maxBlur: 8 } });
  cover(s02, W(4, 'Fragile') - .1, 'zed signs', frameOn('zed', { yaw: -.55, dist: .62, dy: .02, fov: 35, x: .38, y: .36, lift: -.04 }), { layers: true });

  // ===================== S03 (lines 5-6) bedroom night: crane down from the moonlit window, orbit nightstand, vitamin =====================
  const s03 = gap(4), s04 = Wx(6, ['What'], 0.500) - .05;
  add(s03, 'S03 vitamin night', 'night', d => {
    const zp = h(2.88, FU, -2.6), zr = PI / 2 + .35;
    const tSide = Wx(5, ['Side'], 0.250), tTake = Wx(6, ['take'], 0.250), tOne = Wx(6, ['one'], 0.375);
    const rig = S.keys([[0, { pos: h(4.3, FU + 1.35, -.5), look: h(3.6, FU + 1.3, -3.6), fov: 44 }],   /* R17: 0.3 s window insert cut */ [1.2, { pos: h(4.1, FU + 1.2, -.3), look: h(3.2, FU + .85, -2.8), fov: 44 }],
      [tSide - s03, { pos: h(3.95, FU + 1.0, -.7), look: h(3.0, FU + .95, -2.7), fov: 42 }], [d + .3, { pos: h(3.95, FU + .95, -1.55), look: h(2.9, FU + .9, -2.9), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'night', view: 'auto', lamps: .2 });
      S.use('H', t, { mood: { ...NIGHT, keyI: 1.1 } }); zed.rig.headNight.value = 1; nightLamp();   // R7 LIGHT: moon key, warm lamp practical + rim on the tuft
      const tG = tOne + .55, drink = seg(t, tOne - .1, tOne + .3) * (1 - seg(t, tOne + .4, tG)), gulp = t > tG && t < tG + .2, after = t >= tG + .2;
      const tTiny = W(5, 'tiny'), tHalv = W(5, 'halves'), lean = seg(t, tTiny - .2, tTiny + .2) * (1 - seg(t, tHalv + .2, tHalv + .5));
      const reading = t < tTake;
      const p = { pos: zp, rotY: zr, pose: 'sit', seatH: .52, prop: drink > 0 ? 'glass' : null, glassFill: .8 - .6 * drink,
        eyes: gulp ? 'squeeze' : after ? 'happy' : reading ? (t > tHalv ? 'wide' : lean > .3 ? 'half' : 'open') : 'open', expr: gulp ? 'pain' : after ? 'happy' : reading ? (t > tHalv ? 'panic' : 'skeptical') : 'happy',
        mouth: gulp ? 'X' : zmouth(t, after ? 'L' : 'S'), look: reading ? [-.1, .2 + .15 * lean] : [0, -.45 * drink], lean: .18 * lean, gaze: reading ? [.2, -.3] : [0, 0], hit: [tG, tHalv], hitAmp: .7 };
      const GW = h(2.75, FU + .5, -3.25), tR = tOne - .1 - 6 / 30, reach = seg(t, tR, tOne - .1);   // glass on the nightstand, 6 f reach
      if (drink > 0) p.handR = { p: [.06, 1.12 + .08 * drink, .26], f: 'g', pole: [.8, -.3, -.4] };
      else if (reach > 0 && t < tOne) { p.handR = { p: toZ(zp, zr, 1, [GW[0], GW[1] + .1, GW[2]]), f: 'g', pole: [.8, -.4, -.3], k: SS(reach) }; p.stretch = 1.3; }
      else p.handR = reading ? { p: [.16, 1.0, .32], f: 'g', pole: [.8, -.4, -.3] } : { p: [.22, .95 + .25 * seg(t, tTake, tTake + .25) * (1 - seg(t, tTake + .3, tTake + .6)), .3], f: 'g', pole: [.8, -.4, -.3] };
      // R10 ACTING: a new key pose on every cut (no more hand-on-hip for 6 s) + a weight shift every ~35 f
      { const tCU = W(5, 'tiny') - .25, tECU = W(5, 'halves') - .1, tRe = W(5, 'halves') + 1.4, F1 = 1 / 30, kp = (a) => SS(seg(t, a, a + 6 * F1));
        const wsN = Math.floor((t - s03) / (35 * F1)), wsK = SS(clamp(((t - s03) - wsN * 35 * F1) / (8 * F1))), sideOf = n => (n % 2 ? 1 : -1) * .06;
        p.rotY = zr + L(sideOf(wsN - 1), sideOf(wsN), wsK); p.look = [(p.look ? p.look[0] : 0) - .5 * L(sideOf(wsN - 1), sideOf(wsN), wsK), p.look ? p.look[1] : 0];
        if (reading && t < tCU) { p.handL = { p: [-.2, .62, .3], f: 'g', pole: [-.8, -.4, -.3] }; }                                   // 1: hand on the knee, reading
        else if (reading && t < tECU) { const k = kp(tCU); p.lean = L(p.lean, .175, k); p.handL = { p: [-.1, 1.12, .34], f: 'g', pole: [-.8, -.6, -.2], k };   // 2: leans in 10 deg, hand at the chin
          p.handR = { p: [.1, 1.08, .4], f: 'g', pole: [.8, -.4, -.3] }; }
        else if (reading && t < tRe) { const k = kp(tECU); p.handR = { p: [.12, 1.42, .34], f: 'g', pole: [.8, -.5, -.3], k }; p.handL = { p: [-.38, .58, -.05], f: 'g', pole: [-.8, -.3, .2], k }; p.lean = .08;   // 3: bottle up to the eye
          p.look = [p.look[0] + .1, .05]; p.gaze = [.35, .1]; }
        else if (reading) { const k = kp(tRe); p.handL = { p: [-.26, 1.28, .3], f: 'g', pole: [-.8, -.5, -.2], k }; p.lean = -.12 * k; }   // 4: recoils, hand to the cheek
        else if (!drink && t < tOne) p.handL = { p: [-.3, .6, .22], f: 'g', pole: [-.8, -.4, -.3] }; }
      const r = zed.pose(p, t); if (zed.rig && zed.rig.head) { const gk = t > tG && t < tG + 4 / 30 ? Math.sin((t - tG) / (4 / 30) * PI) : 0; zed.rig.head.scale.y *= 1 - .08 * gk; }   // R10: gulp 4 f squash (head y .92)
      const head = r.head.clone();
      // bottle in his hand while reading, on the nightstand later; pill pops to the mouth on "take"
      if (reading) { const b = PR.show('bottle'); if (b.parent !== zed.anchors.handR) zed.anchors.handR.add(b); b.position.set(0, -.05, .02); b.rotation.set(-.2, 0, 0); b.scale.setScalar(1.4); }
      else PR.place('bottle', h(2.88, FU + .5, -3.38), .5);
      if (drink <= 0 && t < tOne) { nsGlass.visible = true; nsGlass.position.set(GW[0], GW[1], GW[2]); nsGlass.rotation.set(0, 0, 0); nsGlass.scale.setScalar(1.45); }
      if (t > tTake && t < tOne) { const k = seg(t, tTake, tOne), a = r.handR.clone(), m = r.mouth.clone(); const pp = a.lerp(m, k); pp.y += .25 * Math.sin(k * PI); PR.place('pill', [pp.x, pp.y, pp.z], k * 8); }
      if (drink > 0) { const g = PR.show('glassGlow'); g.position.copy(r.handR).add(V(0, .08, 0)); g.userData.sp.material.opacity = .6 + .3 * Math.sin(t * 8); }
      PR.place('clock', h(3.05, FU + .53, -3.35), -.5); PR.setClock(t < s03 + d * .5 ? '23:58' : '23:59');
      PR.place('moon', h(4.8, FU + 2.9, -14), 0);
      /* R16: no diagonal shaft on the wall at night */ PR.motes(hv(3.6, FU + 1.2, -2.6), [2.2, 1.6, 2.2], t, 40, .006, '#c8d8ff');
      PM.sizeTag(9, 'DAY 0', 1.75, 'm', { k: 1 });   // R7: counter on screen in every shot
      PM.magnifier(t - (tSide - .1), Le(5) - tSide + .4, r.handR.clone().add(V(0, .06, 0)), ['side effect:', 'HALVES YOU.', 'DAILY.', 'every midnight'], { at: [.74, .36], r: 208, hi: [1, 2], lh: 58, smallPx: 46 });   /* R15: 'every midnight' cap height >= 30 px */
      if (t > tOne + .35) fx.speedLines([0, 1], t, .0);
      if (t > tG) sparkle(r.mouth.clone(), t, tG, .2, '#7aff9a');
      if (gulp) TX.callout('GULP', t - tG, .5, { style: 'green', size: 80, anchor: r.mouth.clone(), offset: [-210, 60], leader: false, in: 'pop' });
      S.sfx('wind_rush', s03, -14); S.sfx('ui_blip', tSide); S.sfx('sip', tOne + .1); S.sfx('drop_plop', tG, -2); S.sfx('drop_plop', tTake + .2, -6);
      S.lights.focus(head);
      CAM(rig, Tm, pk(t, Wx(5, ['halves'], 0.667), -3));
      return { focus: head, fx: {} };   /* R15: night haze stays behind Zed - head reads white */
    };
  });
  if (false) cover(s03, s03 + 8 / 30, 'zed reads',   /* R17: main shot plays straight through */ frameOn('zed', { yaw: -.35, dist: 1.25, dy: .1, fov: 35, x: .4, y: .4, lift: -.05 }));
  cover(s03, W(5, 'tiny') - .25, 'zed CU print', frameOn('zed', { yaw: .15, dist: .75, dy: 0, fov: 35, x: .36, y: .42, push: .14 }), { layers: true });
  // R7: the 4 s reading CU is split by a 1.5 s close-up of the bottle label in his hand
  cover(s03, W(5, 'halves') - .1, 'pill ECU', frameOn('zed', { at: Lw => Lw.head.clone().lerp(Lw.r.handR, .35), focusAt: true, yaw: -.12, dist: .82, dy: .0, fov: 58, x: .5, y: .45, push: .1, wide: true }), { layers: true });   /* R9: camera ~0.6 m left, tighter lens frames out pillar + panel */   // R8b: head = 40 % of frame height (0.73 m head), push 100->110 % over the 36 f cover
  cover(s03, W(5, 'halves') + 1.4, 'zed reacts', frameOn('zed', { yaw: -.3, dist: .85, dy: 0, fov: 35, x: .36, y: .42, push: .12 }), { layers: true });

  // ===================== S04 (end of line 6 + "Day one.") midnight: clock hits 00:00, soft pulse, Zed pops to half =====================
  const s05 = Wx(7, ['Eighty-seven', 'Eighty', '87'], 0.143) - .1;
  add(s04, 'S04 midnight pop', 'night', d => {
    const tMid = Le(6) - .3, tPop = tMid + .25, cp = hv(3.05, FU + .58, -3.35);
    // R4: ONE locked shot (slow push only) so before/after of the shrink is on screen: body steps 100 -> 75 -> 50 % over 8 frames
    let MED = null; const rig = () => MED;
    return (Tm, t) => {
      const nf = Math.floor((t - tPop) * 30);
      H.set({ time: 'night', view: 'auto', lamps: .2, bedSag: nf < 0 ? .45 : nf < 4 ? .3 : .12, sagAt: [2, -2.7] });   // the bed deflates with each step
      S.use('H', t, { mood: { ...NIGHT, keyI: 1.05, exp: .82 } }); zed.rig.headNight.value = 1; nightLamp();
      // R10: squash to .9 (2 f) -> POP to .47 (2 f, overshoot) -> settle to .5 (4 f); seen top-down (10 f insert)
      const F1 = 1 / 30, ap = t - tPop, s = ap < -2 * F1 ? 1 : ap < 0 ? L(1, .9, SS((ap + 2 * F1) / (2 * F1))) : ap < 2 * F1 ? L(.9, .47, SS(ap / (2 * F1))) : ap < 4 * F1 ? .47 : ap < 8 * F1 ? L(.47, .5, SS((ap - 4 * F1) / (4 * F1))) : .5;
      const pos = h(2.0, H.mattTop(2, -2.4) - .02, -3.35 + 1.36 * s);
      // R5: MEDIUM shot (fov 35, camera 1.0 m from his head, framed on the Day-0 head position) so the shrink reads: head drops away
      // under the duvet, the duvet deflates step by step; 12-frame hold before the -50 % card
      const hp0 = zed.pose({ pos: h(2.0, H.mattTop(2, -2.4) - .02, -3.35 + 1.36), pose: 'lie_back', scale: 1 }, t).head.clone();
      MED = R.frameAt([hp0.x, hp0.y - .12, hp0.z + .3], { dist: 1.0 - .05 * clamp((t - s04) / d), yaw: .62, dy: .42, fov: 35, screen: [.42, .45], aspect: 16 / 9 });
      const r = zed.pose({ pos, pose: 'lie_back', scale: s, eyes: t < tMid ? 'half' : 'wide', expr: t < tMid ? 'happy' : 'panic', mouth: zmouth(t, t > tPop ? 'O' : 'S'), hit: tPop, hitAmp: 1.2, blink: false }, t);
      const head = r.head.clone();
      PR.place('clock', h(3.05, FU + .53, -3.35), -.5); PR.setClock(t < tMid ? '23:59' : '00:00');
      PR.place('bottle', h(2.88, FU + .5, -3.38), .5);
      PR.place('moon', h(4.8, FU + 2.9, -14), 0);
      fx.dustPuff(hv(2, H.mattTop(2, -2.6), -3.0), t, tPop, .35, { color: '#e8d8ff', chips: false });
      sparkle(head, t, tPop, .3); sparkle(head, t, tPop + .12, .22, '#a8e8ff'); sparkle(head, t, tPop + 4 / 30, .26, '#ffffff'); PM.ring(t - tPop, head, { r: 900, col: '#ffffff', w: 18 });
      impactFrame(t, tPop, head);
      TX.callout('−50%', t - (tPop + 20 / 30), d - (tPop + 20 / 30 - s04) + .2, { in: 'slam', style: 'white', size: 150, at: [.72, .28] });
      if (t < tPop) PM.sizeTag(9, 'DAY 0', 1.75, 'm', { k: 1 });
      else PM.sizeTag(t - tPop + .25, 'DAY 1', .87, 'm', { from: 1.75, k: .5, kFrom: 1, unitNow: 'm', dec: 2, noIn: true });   // R10: HUD roll synced to the pop
      S.sfx('impact_boom', tMid, -6); S.sfx('boing', tPop); S.sfx('squeak', tPop + .1, -4); S.sfx('sparkle', tPop + .05);
      S.flash(t, [tPop], .12);
      S.lights.focus(head);
      CAM(rig, Tm, shk(t, tPop, .01));
      return { focus: head, fx: { fog: { start: 7 } } };
    };
  });

  { const tP4 = Le(6) - .05;   // R10: 10 f top-down insert of the overnight shrink, then back to the medium
    cover(s04, tP4 - 3 / 30, 'shrink top-down', keysCam(h(2.0, FU + 2.55, -2.35), h(2.0, FU + 2.35, -2.42), h(2.0, FU + .45, -2.85), h(2.0, FU + .45, -2.85), 48, 46));
    cover(s04, tP4 + 7 / 30, 'pop medium', null); }
  // ===================== S05 (lines 7-8) Day 1 morning: Zed (87 cm) beside the door knob, lifts the whole bed full-frame, THEN the MG =====================
  // R2: camera .5 m high, fov 35; door knob at his chest; the lift plays full frame on "Strength", the MG card (<= 35 % width) comes after.
  const s06 = gap(8);
  add(s05, 'S05 day1 bed lift', 'interiorWarm', d => {
    const s = .5, zp = h(1.2, FU, -2.3), zr = PI / 2 - .55;   /* R15: 7 cm closer so the grip reaches the rail */
    const tHalf = W(7, 'Half'), tEig = W(7, 'eighth'), t8 = Ls(8), tLift = t8 + .12, tTop = tLift + 8 / 30, tMG = W(8, 'quarter') + .1;
    const rig = S.keys([[0, { pos: h(1.70, FU + .5, .86), look: h(.93, FU + .45, -2.43), fov: 36 }], [1.25, { pos: h(1.85, FU + .5, .59), look: h(.97, FU + .46, -2.45), fov: 33 }],   /* R13: orbit 25 deg -> his 3/4 face */ [t8 - s05 - .2, { pos: h(.9, FU + .5, .4), look: h(1.15, FU + .48, -2.5), fov: 35 }],
      [Math.min(t8 - s05 + 1.8, tMG - s05 + .1), { pos: h(1.2, FU + .5, .3), look: h(1.22, FU + .48, -2.5), fov: 31.8 }],   /* R14: 100 -> 110 % push over 2 s, slide right past the bed post */
      [tMG - s05 + .3, { pos: h(.75, FU + .52, .3), look: h(1.55, FU + .55, -2.5), fov: 37 }], [d + .3, { pos: h(.55, FU + .58, .1), look: h(1.5, FU + .6, -2.6), fov: 37 }]]);
    const TH = 30 * PI / 180;   /* R12: 0 -> 30 deg, overshoot 34 */ const liftBed2 = (th) => { const px = 2.66, py = FU, a = -th, c = Math.cos(a), sn = Math.sin(a); bedG.rotation.set(0, 0, a); bedG.position.set(px - (px * c - py * sn), py - (px * sn + py * c), 0); };
    const rot = (x, y, th) => { const px = 2.66, a = -th, c = Math.cos(a), sn = Math.sin(a), dx = x - px, dy = y - FU; return [px + dx * c - dy * sn, FU + dx * sn + dy * c]; };
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', lamps: 0 });
      S.use('H', t, { mood: { shadowR: 4, keyDir: [5, 3.4, -8], keyCol: '#FFC27A', keyI: 4.8, hemiSky: '#ffd8b0', hemiGround: '#6a4a30', hemi: .44, exp: 1.06, sat: 1.38, tint: [1.04, 1.0, .95],   /* R14: sat +20 % */   /* R11: warm 20 deg morning key */ rimA: '#ffc070', rimAI: 1.6, rimB: '#9ab8ff', rimBI: .8 } });   // R7 LIGHT: window key 25 deg #FFD49A, 3:1 over the hemi fill, warm rim on the tuft   // R6: warm MORNING grade (wall reads ~#4A5FA8, not night)
      morningWall(true);
      nLamp.color.set('#FFC890'); nLamp.position.copy(hv(1.7, FU + 1.4, -3.3)); nLamp.distance = 4; nLamp.decay = 1.5; nLamp.intensity = 2.2;   /* R11: warm wall fill */
      sunPatch.visible = true; sunPatch.position.copy(hv(.95, FU + .006, -1.75)); sunPatch.scale.set(1.3, .5, 1); sunPatch.rotation.set(-PI / 2, 0, .35);
      PR.shaft(4, h(3.13, FU + .86, -2.35), [-.91, -.36, .25], 2.4, .7, .4, '#FFC77A');
      sunBed.visible = true; fgPost.visible = false;   /* R18: pole wipe cut */ fgPost.position.copy(hv(.68, FU, -.25));   /* R11: visible shaft landing on the floor beside Zed */
      // R3: hands ON the mattress edge -> 6-frame crouch -> 3-frame stretch (bed snaps up) -> 8-frame overshoot -> wobble, hands stay on
      const a = t - tLift, F1 = 1 / 30;
      // R8 ANIM: anticipation 6 f (crouch 8 cm, head .95 y) -> action 6 f -> overshoot +4 deg (~3 cm at the edge) -> settle 6 f
      // R9: 0 -> 28 deg, ease-out 10 f, +3 deg overshoot, settle 6 f (one rigid group, pivot = far floor edge, those legs stay down)
      const LB = liftBeat(a, { up: 8, ovF: 4, se: 6, ovAmt: 4 / 30 }), kl = LB.k + (LB.settled ? .008 * Math.sin((t - tLift) * 6) : 0);   /* R12: squat 6 f, strain 8 f, rise 8 f, overshoot 4 f, settle 6 f */
      // R7: hands stay on until the DROP: bed falls 4 f, bounces ~3 cm over 3 f, settles; only then he lets go
      const tDrop = Le(8) - .35, ad = t - tDrop, drop = ad < 0 ? 1 : ad < 4 * F1 ? 1 - Math.pow(ad / (4 * F1), 2) : ad < 7 * F1 ? .045 * Math.sin((ad - 4 * F1) / (3 * F1) * PI) : ad < 11 * F1 ? .012 * Math.sin((ad - 7 * F1) / (4 * F1) * PI) * (1 - (ad - 7 * F1) / (4 * F1)) : 0;   /* R17: fall 4 f, 3 cm bounce 3 f, settle 4 f */   /* R12: 8 f down, 3 cm bounce 3 f */
      const th = TH * kl * drop;
      if (t > tLift) liftBed2(th);
      const e2 = rot(1.38, FU + .2, Math.max(0, th)), edge = [600 + e2[0], e2[1], -15 - 2.35];
      const e3 = rot(1.38, FU + .2, Math.max(0, th)), edge2 = [600 + e3[0], e3[1], -15 - 2.0];
      const squat = LB.crouch, stretch = LB.u * (1 - seg(t, tLift + 8 * F1, tLift + 14 * F1));
      const p = { pos: zp, rotY: zr - .55 * (1 - SS(seg(t, tHalf - .35, tHalf + .15))), scale: s, from: 'stand'   /* R13: turned 3/4 to camera until he squares up to the bed */, to: 'jump', k: .7 * clamp(kl) * (t > tDrop + 7 * F1 ? 0 : clamp(drop * 3)), jumpH: 0, footL: { p: [-.11, .085, 0], plant: 1, pitch: 0, pole: [0, 0, 1] }, footR: { p: [.11, .085, 0], plant: 1, pitch: 0, pole: [0, 0, 1] }, eyes: t > tTop ? 'happy' : squat > .3 ? 'squeeze' : 'open', expr: t > tTop ? 'happy' : 'determined', mouth: zmouth(t, t > tTop ? 'L' : squat > .3 ? 'W' : 'S'),
        hipY: -.176 * squat + .07 * stretch, tremble: .6 * LB.strain, dense: .12 * squat - .08 * stretch, lean: .2 * squat - .15 * stretch,
        hit: tTop, hitAmp: .7, gaze: [-.3, .1], look: [-.35 * (t > tTop ? 1 : 0), .15 * stretch], stretch: t > tLift - 1.0 && t < tDrop + 14 * F1 ? 1.3 : 1 };   /* R12: hands stay on the rail until after the drop */
      if (t > tLift - 1.0) { const kk = clamp((t - tLift + 1.0) / .35), hz = toZ(zp, zr, s, edge), hz2 = toZ(zp, zr, s, edge2);
        p.handL = { p: [Math.min(-.05, hz[0]), hz[1], hz[2]], f: 'g', pole: [-.35, -1, -.25], k: kk };   /* R8: elbows DOWN -> bend reads in profile */
        p.handR = { p: [Math.max(.05, hz2[0]), hz2[1], hz2[2]], f: 'g', pole: [.35, -1, -.25], k: kk };
        if (t > tDrop + 14 * F1) { p.fistL = 0; p.handR = { p: [.32, 1.2, .1], f: 'g', pole: [.8, -.3, -.3] }; p.thumb = 1; } }
      if (t > tHalf && t < tHalf + .9) { p.expr = 'skeptical'; p.look = [.1, .12]; }                                   // brow raise on "half"
      else if (t > W(7, 'only') && t < W(7, 'only') + .6) { p.gaze = [.5, .1]; p.look = [.3, .05]; p.expr = 'happy'; }      // glance to camera
      else if (t > tEig && t < tEig + .9) { p.look = [0, -.4]; p.gaze = [0, -.6]; p.eyes = 'wide'; }                        // looks down at himself
      { const tG = s05 + 1.0, lu = SS(seg(t, tG + 3 / 30, tG + 11 / 30));   /* R13: gulp (2 f squash 96 %), then look up to the bed top over 8 f */
        if (t > tG && t < tHalf) { if (t < tG + 2 / 30) p.mouth = 'X'; p.look = [.15, .4 * lu]; p.gaze = [.2, .6 * lu]; } }
      const r = zed.pose(p, t); if (zed.rig && zed.rig.head) zed.rig.head.scale.y *= (1 - .05 * squat) * (t > s05 + 1.0 && t < s05 + 1.0 + 2 / 30 ? .96 : 1); const head = r.head.clone(); 
      zshadow(zp, s);
      PR.place('door', h(.02, FU, -2.82), 0);
      if (t > tDrop) { fx.dustPuff(hv(1.6, FU, -2.2), t, tDrop + 4 * F1, .3, { chips: false }); fx.dustPuff(hv(1.6, FU, -3.3), t, tDrop + 4 * F1, .25, { chips: false }); }
      { const rz = p.rotY, fw = V(Math.sin(rz), 0, Math.cos(rz)); miniDust(V(zp[0], zp[1], zp[2]).addScaledVector(fw, -.09), fw.clone().negate(), t, tLift + .05); }   /* R15: 7 small puffs behind his feet (was egg-sized balls) */
      impactFrame(t, tTop, head); sparkle(head.clone().add(V(0, .25, 0)), t, tTop + .1, .25);
      PR.place('bottle', h(2.88, FU + .5, -3.38), .5); PR.place('clock', h(3.05, FU + .53, -3.35), -.5); PR.setClock('07:30');
      PR.motes(hv(1.2, FU + 1.0, -1.8), [2.4, 1.6, 2.4], t, 45, .006);
      for (const [i, x, y, w] of [[0, 3.3, 2.05, 1.0], [1, 3.75, 1.9, .7], [2, 4.15, 1.75, .5]]) PR.shaft(i, h(x, FU + y, -3.75), [-.7, -.57, .42], 4.8, w * 1.4, .3, '#ffd9a0'); PR.shaft(3, h(3.2, FU + 1.95, -3.7), [-.85, -.42, .32], 5.2, 1.25, .2, '#ffe6c0');   /* R10: visible 25 deg sun shaft toward Zed */   // R8: 3 additive shaft planes, 35 deg down, across floor + Zed   // visible volume onto floor + bed
      PM.sizeTag(t - s05 + 2, 'DAY 1', 87, 'cm', { k: .5 });
      // R5: screen-space cards NEXT TO Zed with thin leader lines (not painted on the footboard)
      TX.callout('½ HEIGHT', t - tHalf, t8 - tHalf - .4, { style: 'tag', size: 72, anchor: hv(1.13, FU + .3, -2.3), offset: [400, -330], leader: true, in: 'pop' });
      TX.callout('⅛ {y:WEIGHT}', t - tEig, t8 - tEig - .4, { style: 'tag', size: 72, anchor: hv(1.13, FU + .24, -2.3), offset: [400, -190], leader: true, in: 'pop' });   // R9: both tags to his torso, top right
      { const tS0 = Math.max(tMG, tTop + 14 / 30 + .5);   /* R17: in 0.5 s after the lift settles, top-left (clear of the bed) */
        PM.cubeSplit(t - tS0, Le(8) - tS0 + .4, { layout: 'card', cardW: .28, cardC: [.8, .19], zoom: 1, trans: 'pop', noRot: true, a1: .35, a2: W(8, 'eighth') - tS0, a3: W(8, 'Twice') - tS0 }); }
      S.sfx('whoosh', s05); S.sfx('ding', tMG + .35); S.sfx('ding', W(8, 'eighth')); S.sfx('wood_creak', tLift); S.sfx('bass_hit', tDrop + 8 * F1, -6); S.sfx('wood_creak', tDrop + 9 * F1, -8); S.sfx('bass_hit', tTop, -4); S.sfx('strain', tLift - .3, -8);
      S.lights.focus(head);
      CAM(rig, Tm, { pitch: -3 * DEG * SS(seg(t, Math.max(tMG, tTop + 14 / 30 + .5) - .25, Math.max(tMG, tTop + 14 / 30 + .5) + .05)) * (1 - SS(seg(t, Le(8) + .3, Le(8) + .7))) }, shk(t, tTop, .012), pk(t, tTop, -3), shk(t, tLift - 8 * F1, .0025, .04), shk(t, tDrop + 8 * F1, .008, .05));   /* R12: strain micro-shake + 1 f impact */
      return { focus: head };
    };
  });
  cover(s05, W(7, 'Half') - .05, 'zed medium', keysCam(h(1.785, FU + .72, -.84), h(1.64, FU + .7, -1.05), h(1.23, FU + .4, -2.35), h(1.23, FU + .42, -2.35), 40, 37.5));   // R9: trucked left, whole body beside the bed corner (nothing in front of him)
  cover(s05, Ls(8) - .55, 'lift wide', null);
  cover(s05, W(8, 'Weight') - .45, 'zed proud CU', keysCam(h(1.7, FU + .3, -1.5), h(1.62, FU + .3, -1.62), h(1.25, FU + .5, -2.35), h(1.25, FU + .5, -2.35), 42, 42 / 1.1,   /* full7: split at ~31.25, closer angle, 110 % push */ () => LAST.zed.head.clone()), { layers: true });   /* R12: wider so rail + hands + the drop stay on screen */

  // ===================== S06 (lines 9-11) kitchen: (a) Zed front medium, high voice, hand to throat; (b) Mom at the stove, low angle,
  // never looks up; (c) two-shot + Hz card. R2: three cuts of ~2.5 s instead of one static wide.
  const s07 = gap(11), s06b = Ls(10) - .2, s06c = Le(10) + .2;
  const ZK = [-.95, -.5], ZKr = Math.atan2(2.0 - ZK[0], -2.72 - ZK[1]), momP = h(2.0, FG, -2.72);
  const kitchenMood = { keyDir: [3, 6, -8], keyCol: '#ffd2a1', keyI: 3.2, exp: 1.06, shadowR: 5, rimAI: 1.6 };
  const flipsK = [s06 - .3, s06b + .3, W(11, 'One')];
  const momPose = (t, o = {}) => { let fl = flipsK[0]; for (const f of flipsK) if (t >= f) fl = f;
    return mom.pose(Object.assign({ pos: momP, rotY: PI / 2 + .35, pose: 'flip', flipT0: fl, flipH: .6, mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: 'happy', look: [0, .15] }, o), t); };
  const kitchenFx = (t) => { PR.shaft(0, h(3.4, FG + 2.2, -3.7), [-.3, -.5, 1], 5, 1.3, .38); PR.shaft(1, h(4.0, FG + 2.0, -3.7), [-.3, -.5, 1], 4.6, .8, .3); PR.shaft(2, h(3.7, FG + 1.6, -3.7), [-.3, -.5, 1], 4, .6, .26);
    PR.motes(hv(2.2, FG + 1.3, -2.2), [3, 1.6, 2.5], t, 70, .008, '#fff2d0'); };
  const zedKitchen = (t, o = {}) => { const s = .5, walkK = seg(t, s06, s06 + .45), A = [-1.6, -.05];
    const zp = h(L(A[0], ZK[0], walkK), FG, L(A[1], ZK[1], walkK)), talk = cue.talking(t, 9), shock = t > Ls(9) + .05;
    const throat = seg(t, W(9, 'Why') - .1, W(9, 'Why') + .1);
    const p = Object.assign({ pos: zp, rotY: ZKr, scale: s, pose: 'stand', eyes: shock ? 'wide' : 'open', expr: shock ? 'panic' : 'neutral', mouth: zmouth(t, shock ? 'O' : 'S'), hit: [Ls(9) + .05], hitAmp: .7, sweat: shock ? .5 : 0 },
      walkK < 1 ? zwalk(walkK * 1.6) : { handR: { p: [.06, 1.2, .2], f: 'g', pole: [.8, -.4, -.3], k: throat }, handL: { p: [-.4, .95 + .15 * Math.sin(t * 9) * (talk ? 1 : 0), .25], f: 'g', pole: [-.8, -.3, -.3] } }, o);
    const r = zed.pose(p, t); zshadow(zp, s); return { r, zp, head: r.head.clone() }; };
  add(s06, 'S06a zed high voice', 'interiorWarm', d => {
    const zc = hv(ZK[0], FG, ZK[1]), f = V(Math.sin(ZKr), 0, Math.cos(ZKr));
    const p0 = zc.clone().addScaledVector(f, 1.45).add(V(.25, .45, 0)), p1 = zc.clone().addScaledVector(f, 1.05).add(V(.12, .45, 0)).add(V(f.z, 0, -f.x).multiplyScalar(.3)),   /* R12: + .3 m lateral dolly */ lk = zc.clone().add(V(0, .48, 0));
    const rig = S.keys([[0, { pos: S.ap(p0), look: S.ap(lk), fov: 40 }], [d + .2, { pos: S.ap(p1), look: S.ap(lk.clone().add(V(0, .04, 0))), fov: 35.5 }]]);   // R7: ~112 % push
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', lamps: .4 }); S.use('H', t, { mood: kitchenMood }); kitchenLook();
      const { head } = zedKitchen(t); momPose(t);
      { const sd = V(f.z, 0, -f.x), dp = zc.clone().addScaledVector(sd, .62).addScaledVector(f, -.05); PR.place('door', [dp.x, FG, dp.z], ZKr); }   /* R13: door (handle ~ his head height) shares the frame */
      kitchenFx(t);
      if (cue.talking(t, 9)) { fx.shockLines(head, t, Ls(9) + .05, { size: .3, up: 0, burst: true, rays: true, color: '#ff8fd0' });
        TX.callout('♪', t - Ls(9), Le(9) - Ls(9), { style: 'pink', size: 80, anchor: head.clone().add(V(0, .15, 0)), offset: [150, -140], leader: false, hold: 'wiggle' }); }
      impactFrame(t, Ls(9) + .05, head);
      TX.callout('120 Hz → {p:240 Hz}', t - (Ls(9) + .4), d - (Ls(9) + .4 - s06), { style: 'white', size: 72, at: [.72, .82], in: 'type' });
      PM.sizeTag(t - s06 + 2, 'DAY 1', 87, 'cm', { k: .5 });
      S.sfx('tiny_footsteps', s06 + .05, -4); S.sfx('squeak', Ls(9) + .05); S.sfx('sizzle', s06, -8);
      S.lights.focus(head);
      CAM(rig, Tm, pk(t, Ls(9) + .05, -5), whipIn(Tm, 1, .2, .3));
      return { focus: head };
    };
  });
  add(s06b, 'S06b mom stove', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(3.35, FG + .62, -1.45), look: h(2.1, FG + 1.25, -2.75), fov: 42 }], [d + .2, { pos: h(2.95, FG + .72, -1.95), look: h(2.05, FG + 1.35, -2.75), fov: 37 }]]);   // R7: dolly .45 m + push
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', lamps: .4 }); S.use('H', t, { mood: kitchenMood }); kitchenLook();
      const mr = momPose(t); kitchenFx(t);
      const steam = mr.head.clone().add(V(.35, -.45, -.1)); fx.dustPuff(steam, t, s06b + .2, .25, { color: '#ffffff', chips: false }); fx.dustPuff(steam, t, s06b + .9, .2, { color: '#ffffff', chips: false });
      /* R11: stage direction removed */
      S.sfx('sizzle', s06b, -6);
      S.lights.focus(mr.head);
      PM.sizeTag(9, 'DAY 1', 87, 'cm', { k: .5 });   // R7: counter in every shot
      CAM(rig, Tm);
      return { focus: mr.head.clone() };
    };
  });
  add(s06c, 'S06c two-shot octave', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(-1.8, FG + .45, 1.5), look: h(1.0, FG + .8, -2.3), fov: 44 }], [d + .2, { pos: h(-1.52, FG + .45, 1.38), look: h(1.15, FG + .82, -2.35), fov: 42 }]]);   // R11: pulled back, head = ~15 % left frame edge, .3 m lateral dolly
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', lamps: .4 }); S.use('H', t, { mood: kitchenMood }); kitchenLook();
      const tSt = W(11, 'One') - .05 + 24 / 30, antS = SS(seg(t, tSt - 4 / 30, tSt)) * (1 - seg(t, tSt, tSt + 2 / 30)), shr = SS(seg(t, tSt, tSt + 5 / 30)) * (1 - SS(seg(t, tSt + 1.0, tSt + 1.3)));   /* R15: 4 f anticipation (dip) -> shrug + brow raise on the stamp */
      const dp = t > W(11, 'One') - .05, blinkDP = dp && t > W(11, 'One') - .05 + 12 / 30 && t < W(11, 'One') - .05 + 15 / 30;   /* R12: deadpan look to camera (no hand-over-mouth) in the CU */
      const { head } = zedKitchen(t, dp ? { eyes: blinkDP ? 'closed' : shr > .3 ? 'open' : 'half', blink: false, expr: shr > .3 ? 'skeptical' : 'neutral', mouth: 'S', look: [0, .02 + .1 * shr - .06 * antS], gaze: [0, .1 * shr], hipY: -.04 * antS, handR: { p: [.3 + .14 * shr, .55 - .06 * antS + .32 * shr, .08 + .12 * shr], f: 'g', pole: [.8, -.4, -.3] }, handL: { p: [-.3 - .14 * shr, .55 - .06 * antS + .32 * shr, .08 + .12 * shr], f: 'g', pole: [-.8, -.4, -.3] }, rotY: ZKr - 1.1 } : { eyes: 'half', expr: 'skeptical', mouth: 'S', handR: { p: [.06, 1.2, .2], f: 'g', pole: [.8, -.4, -.3] }, rotY: ZKr - 1.1 });
      { const P8 = 28 / 30, f0 = s06c + .15 + Math.floor(Math.max(0, t - s06c - .15) / P8) * P8; momPose(t, { flipT0: f0, flickDur: 8 / 30, flipH: .4 }); }   // R9: Mom loops 8 f pan flips (one per 28 f)
      { const wdir = hv(3.7, FG + 2.0, -3.9).sub(head).normalize(); zRim.color.set('#FFD9A0'); zRim.position.copy(head).addScaledVector(wdir, .3).add(V(0, .12, 0)); zRim.distance = 1.2; zRim.intensity = .6; }   // R9: warm window rim on the back of his head
      kitchenFx(t);
      PM.octave(t - (Ls(11) - .05), (W(11, 'One') - .05) - (Ls(11) - .05), { ...growCard(t - (Ls(11) - .05), [.8, .2], [.79, .22]), trans: 'slide', inDur: 6 / 30, outDur: 8 / 30 });   /* R13: slides out before the deadpan */
      TX.callout('EXTRAPOLATION', t - (W(11, 'One') - .05 + 24 / 30), s07 - (W(11, 'One') - .05 + 24 / 30) + .1, { style: 'stamp', in: 'stamp', size: 72, at: [.82, .47], tilt: [0, 0, -6] });
      PM.sizeTag(t - s06 + 2, 'DAY 1', 87, 'cm', { k: .5 });
      S.lights.focus(head);
      CAM(rig, Tm, pk(t, W(11, 'One'), -3));
      return { focus: head };
    };
  });
  { const c0 = W(11, 'One') - .05, fo = frameOn('zed', { at: Lw => V(Lw.p.pos[0], Lw.p.pos[1] + .7, Lw.p.pos[2]), yaw: .15, dist: .85, dy: -.05, fov: 35, x: .22, y: .42, push: 0, dolly: 0, drift: 0, wide: true });
    cover(s06c, c0, 'zed skeptical CU', (T, d) => { const c = fo(0, d), k = SS(clamp(T / Math.max(.5, d))); return Object.assign({}, c, { fov: c.fov / (1 + .1 * k) }); }); }   /* R16: locked camera (feet-anchored, not head-chasing), one steady 100 -> 110 % push */   /* R15: 100 -> 110 % push through the EXTRAPOLATION stamp */

  // ===================== S07 (line 12) Day 2: crane up from under the table to the counter top, Zed vs cereal box =====================
  const s08 = gap(12);
  const ZC = h(.98, KH, -3.42);   // Zed's spot on the counter (Day 2)
  // R12: 0.6 s 23:59 bed cutaway (top-down): scale .5 -> .25 over 10 f, ease-out, 2 f overshoot to .24; mesh AND HUD driven by the same value
  const s07b = s07 + .6;
  add(s07, 'S07a day2 midnight', 'night', d => {
    const tP = s07 + 4 / 30, F1 = 1 / 30;
    const rig = S.keys([[0, { pos: h(2.0, FU + 1.95, -2.62), look: h(2.0, FU + .45, -3.1), fov: 44 }], [d + .1, { pos: h(2.0, FU + 1.85, -2.66), look: h(2.0, FU + .45, -3.1), fov: 42 }]]);
    return (Tm, t) => {
      const a = t - tP, eo3 = x => 1 - Math.pow(1 - clamp(x), 3);
      const s = a < 0 ? .5 : a < 10 * F1 ? L(.5, .24, eo3(a / (10 * F1))) : a < 12 * F1 ? .24 : a < 15 * F1 ? L(.24, .25, SS((a - 12 * F1) / (3 * F1))) : .25;
      H.set({ time: 'night', view: 'auto', lamps: .2, bedSag: .12, sagAt: [2, -2.7] });
      S.use('H', t, { mood: { ...NIGHT, keyI: 1.05, exp: .82 } }); zed.rig.headNight.value = 1; nightLamp();
      const pos = h(2.0, H.mattTop(2, -2.4) - .02, -3.35 + 1.36 * s);
      const r = zed.pose({ pos, pose: 'lie_back', scale: s, eyes: a < 0 ? 'half' : 'wide', expr: a < 0 ? 'happy' : 'panic', mouth: a < 0 ? 'S' : 'O', hit: tP, hitAmp: 1.2, blink: false }, t);
      const head = r.head.clone();
      PR.place('clock', h(3.05, FU + .53, -3.35), -.5); PR.setClock(a < 0 ? '23:59' : '00:00');
      PR.place('bottle', h(2.88, FU + .5, -3.38), .5);
      sparkle(head, t, tP, .3); PM.ring(t - tP, head, { r: 700, col: '#ffffff', w: 16 });
      { const kc = a < 0 ? 0 : eo3(Math.min(1, a / (10 * F1))); PM.sizeTag(9, a < 0 ? 'DAY 1' : 'DAY 2', Math.round(L(87, 44, kc)), 'cm', { k: L(.5, .25, kc), noIn: true, dec: 0 }); }   /* R16: ease-out 87 -> 44 over 10 f, no undershoot (the mesh squash is not shown in the counter) */
      S.sfx('boing', tP); S.sfx('squeak', tP + .1, -4);
      S.lights.focus(head);
      CAM(rig, Tm, shk(t, tP + 10 * F1, .008));
      return { focus: head };
    };
  });
  const BARCARD = t => { const t0 = Wx(12, ['Barely'], .9), du = 1.5; if (t > t0 && t < t0 + du) TX.callout('+14 {y:cm}  BARELY', t - t0, du, { style: 'tag', size: 76, at: [.78, .15], in: 'pop', hold: 'wiggle', plate: '#1a1a2e' }); };   /* full7: top-right card, ~30 % wide, 1.5 s across the cut */
  const ZC7 = h(.84, KH, -3.42);   // R13: S07 only - beside the box so he can pat it
  add(s07b, 'S07 day2 cereal', 'interiorWarm', d => {
    const tBox = Wx(12, ['Taller'], 0.400), tBar = Wx(12, ['Barely'], 0.900), tPop = s07 + .2, F1 = 1 / 30;
    // R5: the Day-2 shrink happens ON Zed (medium, he is in frame): 3 steps x 4 frames (.5 -> .42 -> .33 -> .25), 2-frame white rim flash,
    // dust ring; then a 2 s crane up/back that reveals him next to the cereal box
    const hz = hv(.98, KH + .5, -3.42);
    // R11: NO daylight shrink (it happens at midnight). Cut straight in on a crane DOWN: 1.2 m above the counter -> 0.22 m (his eye height)
    // over 2.5 s, so the kitchen grows around him; the HUD rolls 87 -> 44 on the cut.
    const rig = S.keys([[0, { pos: h(1.25, KH + 1.2, -2.35), look: h(.95, KH + .05, -3.42), fov: 46 }], [1.0, { pos: h(1.0, KH + .55, -2.45), look: h(.9, KH + .2, -3.44), fov: 40 }],
      [2.1, { pos: h(.5, KH + .22, -2.8), look: h(.86, KH + .27, -3.45), fov: 36 }], [d + .3, { pos: h(.42, KH + .22, -2.86), look: h(.88, KH + .28, -3.45), fov: 35 }]], { ease: 'inOut' });
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', lamps: .3 });
      const nf = -1, s = .25;   /* R11: already 44 cm at the cut */
      const fk = nf < 8 ? 0 : nf < 14 ? (nf - 8) / 6 : nf < 22 ? 1 - (nf - 14) / 8 : 0, flash = fk > 0;   // R8: soft 6 f up / 8 f down, capped ~70 %
      S.use('H', t, { mood: { shadowR: 2.5, keyDir: [8, 6.1, -3.5], keyCol: '#ffd2a1', keyI: 3.0, exp: 1.06, rimAI: .25, rimBI: 1.4, hemi: .4, ...(flash ? { rimAI: .25 + 4.5 * .7 * fk, rimBI: 1.4 + 3.5 * .7 * fk, rimA: '#ffffff', rimB: '#fff6e0', rimFree: fk > .02 } : {}) } }); kitchenLook();
      const tip = seg(t, tBar - .15, tBar + .1) * (1 - seg(t, tBar + .6, tBar + 1));
      const popd = nf >= 0 && nf < 24;
      const pat = t > tBox + .1 && t < tBox + .9 ? Math.abs(Math.sin((t - tBox - .1) / .4 * PI)) : 0, reachB = seg(t, tBox - .1, tBox + .15) * (1 - seg(t, tBox + .9, tBox + 1.15));   /* R13: pats the box, then looks up */
      const r = zed.pose({ pos: ZC7, rotY: -.25, scale: s, pose: 'stand', eyes: popd ? (nf < 12 ? 'squeeze' : 'wide') : t > tBar ? 'half' : 'open', expr: popd ? 'panic' : t > tBar || (t > tBox + 1.1) ? 'skeptical' : 'happy', mouth: popd ? 'O' : 'S', hipY: .06 * tip, hit: tPop, hitAmp: 1,
        footL: tip > 0 ? { p: [-.11, .1 + .08 * tip, .02], plant: 1 - tip, pitch: .6 * tip } : undefined, footR: tip > 0 ? { p: [.11, .1 + .08 * tip, .02], plant: 1 - tip, pitch: .6 * tip } : undefined,
        handL: { p: [-.5, 1.12 + .06 * pat, .0], f: 'g', pole: [-.8, -.3, -.2], k: reachB }, stretch: 1.3, look: t > tBox - .1 && t < tBox + 1.0 ? [-.45, -.1] : t >= tBox + 1.0 && t < tBar ? [.1, .38] : [.3, 0], gaze: t > tBox - .1 && t < tBox + 1.0 ? [-.6, -.2] : t >= tBox + 1.0 && t < tBar ? [.2, .6] : [0, 0] }, t);
      zshadow(ZC7, s); hardContact(ZC7, s); const head = r.head.clone();
      if (nf >= 0) { PM.ring(t - tPop - 8 * F1, V(ZC[0], KH + .01, ZC[2]), { r: 700, col: '#fff4d8', w: 16 }); fx.dustPuff(V(ZC[0], KH + .01, ZC[2]), t, tPop + 8 * F1, .3, { color: '#f0e0c0' });
        sparkle(head, t, tPop + 2 * F1, .2, '#ffffff'); }
      PR.place('cereal', h(.66, KH, -3.47), .15); PR.place('toaster', h(1.32, KH, -3.5), -.1); PR.place('fruit', h(.34, KH, -3.45));
      PR.place('bottle', h(1.24, KH, -2.92), .4);   // R5: foreground parallax object for the dolly
      PR.motes(hv(1.0, KH + .4, -3.0), [1.6, .9, 1.4], t, 50, .004);
      PR.shaft(0, h(3.5, FG + 1.75, -3.85), [-.75, -.57, .33], 4.5, 1.1, .22, '#ffd2a1');
      PM.ruler(t - (tBox - .2), hv(.66, KH, -3.42), hv(.66, KH + .27, -3.42), '30 cm', { side: 'left', dx: 60, ticks: 3, size: 48, lw: 4, col: '#FFD23F', unitCol: '#ffffff', sub: 'cereal box', cap: head.clone().add(V(0, .075, 0)) });   /* R11: 4 px yellow ruler, 48 px number, cap line at Zed's head height */
      BARCARD(t);   /* full7 */ if (false) TX.callout('+14 {y:cm}  BARELY', t - tBar, d - (tBar - s07b), { style: 'tag', size: 72, at: [.76, .2], in: 'pop', hold: 'wiggle' });
      PM.sizeTag(9, 'DAY 2', 44, 'cm', { k: .25, noIn: true });   /* R12: the roll happens in the midnight cutaway */
      sparkle(hv(1.32, KH + .2, -3.5), t, s07 + 1.0, .18, '#ffffff');
      S.sfx('whoosh_big', s07b + .1, -8); S.sfx('ding', tBar, -4);
      S.lights.focus(head);
      CAM(rig, Tm);
      return { focus: head, fx: { dof: { farK: .8, nearK: 1.3, maxBlur: 14 } } };
    };
  });
  cover(s07b, W(12, 'Taller') + .14, 'box dolly', keysCam(h(.2, KH + .24, -3.22), h(.28, KH + .24, -2.88), h(.86, KH + .27, -3.42), h(.86, KH + .28, -3.42), 38, 37, () => LAST.zed.head.clone()), { dof: { farK: .4, nearK: .5, maxBlur: 6 } });   /* R13: cut at 45.0, .34 m dolly past the cereal box */
  if (false) cover(s07, W(12, 'Taller') - .05, 'zed vs box', keysCam(h(.12, KH + .35, -2.95), h(.5, KH + .35, -2.85), h(.8, KH + .3, -3.45), h(.86, KH + .3, -3.45), 35, 35, () => LAST.zed.head.clone()), { dof: { farK: .5, nearK: 0, maxBlur: 8 } });   // R8: Zed's eye height, fov 35, .4 m dolly past the fruit bowl

  // ===================== S08a (lines 13-14) R3: OVERHEAD lift with the jump V-arms pose; cut to Mom; toast pop on Zed =====================
  // Acting: grip the toaster on the counter -> 8-frame dip -> 6-frame heave overhead with overshoot -> wobble +-4 deg at 3 Hz,
  // strain brow, face clear under the toaster. Toaster sits on Zed's ACTUAL hand positions (contact guaranteed).
  const s08b = gap(14), s08c = W(15, 'Less') + 1.33,   /* R15: S08b holds the squash 12 f before the cut */ END = Le(16) + 2.0;
  const F30 = 1 / 30, DEG = PI / 180;
  // R7 SHOULDER CARRY (coordinator decision): 6 f crouch (pelvis -10 %) -> 8 f hoist from the counter onto his RIGHT shoulder (long axis
  // front-back, like a log) -> 4 f overshoot -> settle. Right hand under the base, left hand steadies the near side; face + hands clear,
  // stretch <= 1.25. Toaster path in Zed's floor frame (model units); the toaster is then pinned to the ACTUAL right-hand anchor.
  const ZR = .35;
  const zw = (pos, rotY, s, q) => { const c = Math.cos(rotY), sn = Math.sin(rotY); return V(pos[0] + (q[0] * c + q[2] * sn) * s, pos[1] + q[1] * s, pos[2] + (-q[0] * sn + q[2] * c) * s); };
  // R10 TWO-HANDED LIFT: toaster on the counter in front of him; 6 f reach to its SIDES -> 6 f squat (hips -4 cm) -> 8 f strain hold
  // (squeezed face) -> 5 f lift to chest height in front (top stays under his chin, face clear) -> +3 cm overshoot 4 f -> settle 4 f.
  // Both hands on the toaster's side faces, elbows bent (poles down/out), stretch <= 1.2. extra.sag (0..1) = 'LESS EASY' weight beat.
  const liftPose = (t, tLift, s, extra = {}) => {
    const a = t - tLift, f = n => n * F30;
    const reach = SS(clamp((a + f(20)) / f(6))), LB = liftBeat(a, { up: 8, ovF: 5, se: 6 }), cr = LB.crouch, strain = LB.strain, u = LB.u, ov = LB.ov, settled = LB.settled;   /* R12: shared liftBeat */
    const hoist = extra.hoist || 0, top = L(extra.top ?? .66, .82, hoist), lowr = extra.lowerAt != null ? SS(clamp((t - extra.lowerAt) / f(10))) : 0, topE = L(top, .66, lowr), zTop = L(top > .7 ? .76 : (extra.holdZ ?? .6), .6, lowr);
    const bob = extra.bob || 0, sag = extra.sag || 0, shiv = sag > 0 ? (Math.floor(t * 30) % 3 === 0 ? 1 : Math.floor(t * 30) % 3 === 1 ? -1 : 0) : 0;
    const wob = (settled && a > .5 ? 1.5 * DEG * Math.sin(2 * PI * 2 * t) : 0) + (-10 * DEG) * sag + 1.5 * DEG * shiv * Math.min(1, sag * 3);
    const pre = a < -f(20);
    const T = [extra.tx || 0, L(.265, topE, u) + (extra.bobY || 0) / s + (.03 / s) * ov - .1 * bob - (.08 / s) * sag + (strain ? .012 * Math.sin(t * 60) : 0), L(.62, zTop, u)];   // toaster centre (Zed frame, model units)
    const fz = { p: [-.11, .085, 0], plant: 1, pitch: 0, pole: [0, 0, 1] };
    const hy = L(.42, T[1] - .02, u), hz = T[2] - .12;
    const p = Object.assign({ pos: ZC, rotY: ZR, scale: s, pose: 'stand', stretch: hoist > 0 ? 1.2 : top > .7 ? 1.3 : 1.2,
      hipY: -.16 * cr - .06 * bob - .08 * sag - .088 * (extra.knee || 0), dense: .14 * cr + .1 * bob + .12 * sag, lean: .32 * cr + .06 * sag, tremble: .5 * strain + .25 * u + .5 * sag,
      footL: fz, footR: Object.assign({}, fz, { p: [.11, .085, 0] }),
      handR: { p: [.235 + T[0], hy, hz], f: 'g', pole: [.7, -.8, -.2], k: reach }, handL: { p: [-.235 + T[0], hy, hz], f: 'g', pole: [-.7, -.8, -.2], k: reach }, fistL: 0 }, extra);
    if (pre) { delete p.handL; delete p.handR; }
    delete p.side; delete p.held; delete p.bob; delete p.sag; delete p.top; delete p.lowerAt; delete p.hoist; delete p.bobY; delete p.knee; delete p.holdZ; delete p.tx;
    return { p, k: u, up: u, dip: Math.max(cr, strain), wob, pre, T, sd: 1, hsq: 1 - .05 * cr, strain };
  };
  const placeToaster = (r, L0) => { const p = L0.p, rot = p.rotY ?? ZR, sc = p.scale;
    let base = zw(p.pos, rot, sc, [L0.T[0], L0.T[1] - .295, L0.T[2]]);
    if (!L0.pre && L0.k > 0) { const tg = zw(p.pos, rot, sc, [(p.handL.p[0] + p.handR.p[0]) / 2, (p.handL.p[1] + p.handR.p[1]) / 2, (p.handL.p[2] + p.handR.p[2]) / 2]), dv = r.handL.clone().add(r.handR).multiplyScalar(.5).sub(tg); base.add(dv.multiplyScalar(L0.k)); }   // R10: pinned to the midpoint of BOTH hands
    base.y = Math.max(KH, base.y);
    const ty = PR.place('toaster', [base.x, base.y, base.z], rot + PI / 2, .78); ty.rotation.z = L0.wob; PR.shadows('toaster', true);
    return base.clone().add(V(0, .16, 0)); };
  const strainFace = (t, L0, o = {}) => ({ eyes: L0.dip > .3 ? 'squeeze' : o.eyes || 'open', expr: 'determined', mouth: L0.dip > .3 ? 'W' : o.mouth || 'W', sweat: .4 * L0.up });
  // R5: 4200 K sun shaft through the back window at ~35 deg (matches the key) so the kitchen is not flat next to the bedroom
  const KSHAFT = (t) => { PR.shaft(0, h(3.5, FG + 1.75, -3.85), [-.75, -.57, .33], 4.5, 1.1, .22, '#ffd2a1'); PR.shaft(1, h(4.0, FG + 1.6, -3.85), [-.75, -.57, .33], 4.2, .7, .16, '#ffd2a1');
    PR.motes(hv(2.6, FG + 1.2, -3.0), [2.4, 1.2, 1.6], t, 50, .006, '#fff2d0'); };
  const KMOOD2 = { shadowR: 2.0, keyDir: [8, 6.1, -3.5], keyCol: '#ffd2a1', keyI: 3.0, exp: 1.06, rimAI: .7, rimDirA: [-3, 3, -9], rimBI: 1.4, hemi: .36 };   // R7 LIGHT: window key 3:1, cool rim + warm back-rim on the tuft   // R4: warm low window key (~20 deg) + cool rim on the tuft
  const kitchenDay2 = (t, o = {}) => { H.set({ time: 'morning', view: 'auto', lamps: 0 }); S.use('H', t, { mood: KMOOD2 }); kitchenLook(); if (!o.noShaft) KSHAFT(t);   // key from above/behind: no hot specular patch on the counter
    PR.place('cereal', h(.66, KH, -3.47), .15); PR.place('fruit', h(.34, KH, -3.45)); };
  add(s08, 'S08a toaster lift', 'interiorWarm', d => {   /* full7: BARELY card carries over the cut */
    const s = .25, tLift = W(13, 'lifting') - .15;
    // R11: orbit 35 -> 70 deg to his LEFT side, camera at his eye height (KH + .25), fov 40: squat, knees, both hands and the lift all read in profile
    const orb = th => R.frameAt([ZC[0], KH + .2, ZC[2]], { dist: 1.55, yaw: ZR - th * DEG, dy: .05, fov: 40, screen: [.55, .55], aspect: 16 / 9 });
    const o1 = orb(40), o2 = orb(76), o3 = orb(84);   /* R11b: fully side-on for the lift so the raised toaster clears his face */
    const rig = S.keys([[0, { pos: o1.pos, look: o1.look, fov: 40 }], [tLift - s08, { pos: o2.pos, look: o2.look, fov: 40 }], [d + .3, { pos: o3.pos, look: o3.look, fov: 40 }]]);
    return (Tm, t) => {
      kitchenDay2(t); BARCARD(t);
      const L0 = liftPose(t, tLift, s, { top: .92, lowerAt: tLift + 1.6 });
      Object.assign(L0.p, strainFace(t, L0, { mouth: zmouth(t, 'W') }), { gaze: t < tLift - .4 ? [.3, -.2] : [-.5, .2], look: t < tLift - .4 ? [.25, -.1] : [-.4, .1], hit: tLift + 6 * F30, hitAmp: .6 });   /* R11b: face turns to the side camera after the lift */
      const r = zed.pose(L0.p, t); if (zed.rig && zed.rig.head) zed.rig.head.scale.y *= L0.hsq; zshadow(ZC, s, { opacity: .6 }); hardContact(ZC, s); const head = r.head.clone();
      const tt = placeToaster(r, L0);
      PR.toast(0);
      mom.pose({ pos: h(2.05, FG, -2.72), rotY: PI - .35, pose: 'cook', mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: 'open', look: [0, .1] }, t);
      const nf = Math.floor((t - tLift - 6 * F30) * 30); if (nf >= 0 && nf < 6) fx.speedLines([0, 1], t, 1.1, { mode: 'radial', center: tt, clear: .16, density: 1.5, color: nf < 2 ? '#150c08' : '#ffffff' });
      fx.dustPuff(V(ZC[0] + .05, KH, ZC[2] + .1), t, tLift, .1, { color: '#f0e0c0', chips: false });
      sparkle(tt.clone().add(V(0, .1, 0)), t, tLift + .3, .22);
      PM.sizeTag(t - s08 + 2, 'DAY 2', 44, 'cm', { k: .25 });
      TX.callout('ZED {y:1.1 kg}', t - (tLift + .45), Ls(14) - tLift - .6, { style: 'tag', size: 72, at: [.2, .62], in: 'scale6' });
      TX.callout('TOASTER {y:4.4 kg}', t - (tLift + .6), Ls(14) - tLift - .75, { style: 'tag', size: 72, at: [.2, .62 + .1], in: 'scale6' });
      S.sfx('strain', tLift - .3, -6); S.sfx('whoosh', tLift); S.sfx('bass_hit', tLift + .2, -4);
      S.lights.focus(head);
      CAM(rig, Tm, shk(t, tLift + .2, .01), pk(t, tLift + .2, -3));
      return { focus: head, fx: { dof: { farK: .4, nearK: 1, maxBlur: 8 } } };
    };
  });
  if (false) cover(s08, W(13, 'lifting') - .4, 'lift hero wide', frameOn('zed', { abs: true, yaw: .3, dist: 3.4, dy: .05, fov: 35, x: .5, y: .3, push: .06, wide: true }), { layers: true, dof: { farK: .4, nearK: 0, maxBlur: 8 } });   // R6: feet + toaster in frame for the whole 14-frame lift
  cover(s08, Ls(14) - .1, 'mom unfazed', (T, d) => { const k = SS(clamp(T / Math.max(.4, d))), rk = SS(clamp((T - (d - 8 / 30)) / (8 / 30)));   /* R16: tighter (Zed + toaster >= 12 %), rack to Zed over the last 8 f */
    FOC = LAST.mom.head.clone().lerp(LAST.zed.head, rk);
    const off = V(.044, 0, .144);   /* R17: framing shifted .15 m so Mom's face clears the left edge */
    return { pos: hv(3.3, KH + .46, -3.66).lerp(hv(3.2, KH + .44, -3.56), k).add(off).toArray(), look: hv(1.45, KH + .55, -3.1).lerp(hv(1.4, KH + .55, -3.12), k).add(off).toArray(), fov: 34 - 2 * k, roll: 0, yaw: 0, pitch: 0 }; }, { dof: { farK: .6, nearK: 1.2, maxBlur: 10 } });   /* R17: visible rack - strong bokeh on the out-of-focus plane */   // R6: Mom medium (3/4 face), toaster-Zed small on the counter behind

  // ===================== S08b (line 15): Zed CU overhead + toast pop -> cat insert (eyes + tail behind the bowl) -> Zed gulp CU =====================
  const tLessG = W(15, 'Less'), TIP = { tH: W(15, 'Less') - .365, tA: W(15, 'Less') - .365 + 12 / 30 };   /* R19: 10 f hop onto the stack, 2 f breath, then anticipation 6 f */   /* R17: starts 6 f earlier so the medium can hold >= 1.2 s */   /* R15: toaster beat starts on 'Less' */
  const LESSCARD = t => { const t0 = TIP.tA + 24 / 30;   /* full6: after the tuft ding, hold 12 f, gone before L16 */   /* R19: after the tuft pop (contact +16 f) */   /* R16: settle ends tA+28 f, hold 12 f */   /* R14: card AFTER the squash (strain 6 f + shove 4 f + overshoot 4 f) */ if (t > t0) TX.callout('LESS EASY', t - t0, 17 / 30, { style: 'stamp', in: 'stamp', stampFrom: 1.3, stampT: 4 / 30, noBlur: true, noHalo: true, out: 'fade', outDur: 6 / 30, size: 92, at: [.215, .27], tilt: [0, 0, -4] }); };   /* R16: ~30 % frame width, top-left under the counter */   /* R12: 30 f hold + 6 f fade, carried over the cut */
  add(s08b, 'S08b toaster easy', 'interiorWarm', d => {
    const s = .25, tLift = s08b - 5, tCat = W(15, 'cat'), tLess = W(15, 'Less'), tPop = s08b + .3;
    const ob = (th, ds) => R.frameAt([ZC[0], KH + .24, ZC[2]], { dist: ds, yaw: ZR - th * DEG, dy: .02, fov: 35, screen: [.5, .5], aspect: 16 / 9 }), b0 = ob(50, 1.2), b1 = ob(44, 1.02);   /* R11: 3/4 left, toast pops clear of his face */
    const rig = S.keys([[0, { pos: b0.pos, look: b0.look, fov: 35 }], [d + .3, { pos: b1.pos, look: b1.look, fov: 35 }]]);
    return (Tm, t) => {
      kitchenDay2(t);
      const worry = seg(t, tCat + .2, tCat + .45), gulp = t > tLess && t < tLess + .25;
      const bob = [W(15, 'strength'), W(15, 'kilo')].reduce((m, b) => Math.max(m, t >= b && t < b + 8 / 30 ? Math.sin((t - b) / (8 / 30) * PI) : 0), 0);   // toaster bounce: 2 dips
      const tQ = W(15, 'Toaster'), glance = t > tQ && t < W(15, 'Easy');
      const sag = SS(seg(t, tLess - .05, tLess - .05 + 6 / 30));   // R10: weight beat - arms sag 8 cm / 6 f, knees give, shiver, toaster tips toward his face
      const tq = Math.floor(t * 15) / 15, bobY = .015 * Math.sin(2 * PI * 1.25 * tq) * (1 - sag), tG = W(15, 'kilo'), knee = t > tG && t < tG + 10 / 30 ? Math.sin((t - tG) / (10 / 30) * PI) : 0;   /* R12: +-1.5 cm bob on twos, 5 % knee dip as the gauge hits 4.4 kg */
      const hoist = SS(seg(t, W(15, 'Easy'), W(15, 'Easy') + 8 / 30)) * (1 - SS(seg(t, tCat - .15, tCat + .1)));   /* R12: on EASY, hoist to head height */
      const L0 = liftPose(t, tLift, s, { bob, sag, bobY, knee, hoist, holdZ: .54, eyes: gulp ? 'squeeze' : worry > .5 ? 'wide' : t > tPop + .1 ? 'happy' : 'open', expr: worry > .5 ? 'panic' : glance ? 'skeptical' : 'happy', mouth: gulp ? 'X' : worry > .5 ? 'W' : 'L',
        look: glance ? [.25, .05] : [-.45 * worry, 0], gaze: glance ? [.45, .1] : [-.6 * worry, .2], sweat: worry, tremble: .35 + .6 * worry, hit: [tPop, tLess], hitAmp: .6 });
      { const tl = SS(seg(t, W(15, 'Easy') - 6 / 30, W(15, 'Easy'))) * (1 - seg(t, tCat - .3, tCat)); if (tl > 0) { L0.p.look = [-.35 * tl, .08]; L0.p.gaze = [-.5 * tl, .1]; } }   /* R13: 20 deg head turn to the lens, 6 f before EASY */
      /* R15 STORY: 6 f anticipation (lean back, toaster up) -> 8 f tip arc onto his head (he staggers onto the pancakes) -> impact Y .7 / XZ 1.2 3 f
         -> overshoot Y 1.1 4 f -> settle 6 f -> hold 12 f -> LESS EASY. Toaster pinned to the head anchor from contact on. */
      const F1 = 1 / 30, tA = TIP.tA, tB = tA + 6 * F1, tC = tB + 6 * F1, aA = SS(seg(t, tA, tB)) * (1 - SS(seg(t, tB, tB + 3 * F1))), uT = Math.pow(seg(t, tB, tC), 2), ai = t - tC;   /* R17: arc 10 f, ease-in */
      const STK = zw(ZC, ZR, s, [1.2, 0, .6]);   /* R19: stack 15 cm out from under the wall cabinets so the tuft can pop */ pStack.visible = true; pStack.position.set(STK.x, KH, STK.z);
      const tH = TIP.tH, hf = (t - tH) * 30, hu = SS(clamp((hf - 2) / 6)), shove = hf < 0 ? 0 : hu; TIP.cm = [(ZC[0] + STK.x) / 2, KH, (ZC[2] + STK.z) / 2];   /* R18: one static medium framing counter spot + stack */ const zp = hf > 0 ? [L(ZC[0], STK.x, hu), KH + .145 * hu + .08 * Math.sin(clamp((hf - 2) / 6) * PI), L(ZC[2], STK.z, hu)] : ZC;   /* R19: clear 10 f hop: crouch 2 f, air 6 f, land 2 f */
      const hopD = hf < 0 || hf > 12 ? 0 : hf < 2 ? .14 * hf / 2 : hf < 3 ? L(.14, -.12, hf - 2) : hf < 8 ? L(-.12, 0, (hf - 3) / 5) : hf < 10 ? .16 * Math.sin((hf - 8) / 2 * PI) : 0;
      const sqY = ai < 0 ? 1 : ai < 3 * F1 ? L(1, .88, SS(ai / (3 * F1))) : ai < 7 * F1 ? L(.88, 1.03, Math.sin((ai - 3 * F1) / (4 * F1) * PI / 2)) : ai < 13 * F1 ? L(1.03, .94, SS((ai - 7 * F1) / (6 * F1))) : .94,   /* R19: squash 3 f, overshoot 4 f, settle 6 f */
        hsq = ai < 0 ? 1 : ai < 3 * F1 ? L(1, .8, SS(ai / (3 * F1))) : ai < 7 * F1 ? L(.8, 1.06, Math.sin((ai - 3 * F1) / (4 * F1) * PI / 2)) : ai < 13 * F1 ? L(1.06, 1, SS((ai - 7 * F1) / (6 * F1))) : 1;   /* head: Y .8 / X 1.15 */   /* R17: squash 4 f (.85 Y / ~1.15 X), overshoot 5 f, settle 6 f */   /* R16: squash 3 f, overshoot 5 f, settle 6 f */
      if (hf >= 0) { L0.p.pos = zp; L0.p.dense = hopD; if (hf < 12) { L0.p.eyes = 'wide'; L0.p.mouth = 'O'; } }
      if (aA > 0) { L0.p.lean = (L0.p.lean || 0) - .22 * aA; L0.p.hipY = (L0.p.hipY || 0) - .03 * aA; L0.p.handL.p[1] += .1 * aA; L0.p.handR.p[1] += .1 * aA; L0.p.eyes = 'wide'; L0.p.mouth = 'O'; }
      if (uT > 0) { L0.p.pos = zp; L0.p.eyes = 'squeeze'; L0.p.mouth = 'X'; L0.p.expr = 'panic'; L0.p.tremble = 0; L0.p.hit = tLess - 2; L0.p.dense = (1 - sqY) / .42; L0.p.hipY = 0; L0.p.lean = .1 * (1 - uT);
        L0.p.handL.p[1] += .25 * uT; L0.p.handR.p[1] += .25 * uT; L0.p.handL.k = L0.p.handR.k = 1 - .7 * uT; }
      { const kA = SS(seg(t, TIP.tA + 8 / 30, TIP.tA + 12 / 30));   /* R21: arms reach the toaster base 4 f before landing */ if (kA > 0) { const HL = { p: [-.3, 1.5, .02], f: 'g', pole: [-.7, -.8, -.2], k: 1 }, HR = { p: [.3, 1.5, .02], f: 'g', pole: [.7, -.8, -.2], k: 1 };   /* R20: arms up to the toaster over 6 f before the cut */
        const mixH = (a, b) => ({ p: a.p.map((v, i) => L(v, b.p[i], kA)), f: kA > .5 ? b.f : a.f, pole: b.pole, k: L(a.k ?? 1, 1, kA) }); L0.p.handL = mixH(L0.p.handL, HL); L0.p.handR = mixH(L0.p.handR, HR); } }
      const r = zed.pose(L0.p, t); if (zed.rig && zed.rig.head) { zed.rig.head.scale.y *= L0.hsq * hsq; const hx = 1 + (1 - hsq) * .75; zed.rig.head.scale.x *= hx; zed.rig.head.scale.z *= hx; }   /* R19 */
      const tPT = tC + 9 * F1, pf = (t - tPT) * 30, tk = ai < 0 ? 1 : pf < 0 ? 0 : pf < 4 ? 1 - Math.pow(1 - pf / 4, 3) : pf < 7 ? 1 + .15 * Math.sin((pf - 4) / 3 * PI) : 1;   /* R20: up 4 f, spark, 3 f overshoot 115 %, 2 f wobble */ zed.rig.tuft.scale.multiplyScalar(Math.max(.001, tk)); tuftLift(ai < 0 ? 0 : .12 * Math.min(1, tk)); if (pf >= 7 && pf < 9) zed.rig.tuft.rotation.z += 10 * DEG * Math.sin((pf - 7) / 2 * 2 * PI); zed.rig.tuft.updateMatrixWorld(true);   /* R19: tuft flattened under the toaster, pops up through the slot .3 s after landing (0 -> 1.15 -> 1, 6 f) */
      if (pf >= 3 && pf < 12) { const bolt = zed.rig.tuft.children[0] || zed.rig.tuft; sparkle(bolt.localToWorld(V(-.1, .44, 0)), t, tPT + 3 * F1, .22, '#fff6b0'); }
      zshadow(zp, s, { opacity: hu > .5 ? .3 : .6 }); if (hu < .5) hardContact(ZC, s); const head = r.head.clone();
      const tt = placeToaster(r, L0); PR.toast(clamp((t - tPop) / .7)); if (aA > 0 && uT <= 0) PR.toaster.rotation.z += 8 * DEG * aA;   /* R19: anticipation tilts it back 8 deg */
      if (uT > 0) { const b1 = slotOn(headPerch(zp, L0.p.rotY ?? ZR, s, sqY).add(V(0, -.14 * s / .25 * (1 - hsq), 0)), L0.p.rotY ?? ZR), b0 = tt.clone().add(V(0, -.16 + .03 * (1 - uT), 0)), mid = b0.clone().lerp(b1, .5).add(V(0, .1, 0)), u1 = 1 - uT;   // arc: quadratic bezier up and over
        const bp = b0.multiplyScalar(u1 * u1).add(mid.multiplyScalar(2 * u1 * uT)).add(b1.multiplyScalar(uT * uT));
        /* R17: tips ~35 deg over the arc, lands UPRIGHT on the back of his head (tuft stays visible), 8 deg overshoot on impact, settles flat */
        const ov = ai < 0 ? 0 : ai < 4 * F1 ? 8 * DEG * SS(ai / (4 * F1)) : ai < 9 * F1 ? 8 * DEG * (1 - SS((ai - 4 * F1) / (5 * F1))) - 2 * DEG * Math.sin((ai - 4 * F1) / (5 * F1) * PI) : 0;
        const ty = PR.place('toaster', [bp.x, bp.y, bp.z], (L0.p.rotY ?? ZR) + (PI / 2) * (1 - uT), .78); ty.rotation.z = L0.wob * u1 - 35 * DEG * Math.sin(uT * PI) + ov + 8 * DEG * aA; if (uT >= 1) onHeadFx(b1, ty); }
      sparkle(tt.clone().add(V(.1, .2, 0)), t, tPop + .1, .2, '#ffd080');
      const tail = h(-.11, KH, -3.74), kt = SS(seg(t, tCat - .3, tCat + .2)); PR.place('tail', [tail[0], tail[1] + .02 - .45 * (1 - kt), tail[2]], .3, 1.1); PR.tailWave(t, 1.4);
      if (t > tCat - .1) { const e = PR.place('eyes', h(.21, KH + .245, -3.64), 0, 1.0);   /* R17: +2 cm, clears the bowl */ PR.blinkEyes(t); e.scale.x = Math.min(1, (t - tCat + .1) * 6); }
      mom.pose({ pos: h(2.05, FG, -2.72), rotY: PI + .15, pose: 'cook', expr: 'happy', eyes: 'happy' }, t);
      PM.capacity(t - (Ls(15) - .05), W(15, 'Toaster') - Ls(15) + .1, { layout: 'card', cardW: .32, cardC: [.8, .19], zoom: 1.05, trans: 'pop', noRot: true }   /* R20: 28 % width, pinned top-right */);
      TX.callout('EASY', t - W(15, 'Easy'), tCat - W(15, 'Easy') - .2, { style: 'stamp', in: 'stamp', stampFrom: 1.3, stampT: 4 / 30, noBlur: true, noHalo: true, out: 'fade', outDur: 6 / 30, size: 92, at: [.16, .24], tilt: [0, 0, 4] }   /* R17: x <= 25 %, clear of the tuft */);
      LESSCARD(t);
      if (worry > 0) fx.sweatDrops(head, t, tCat + .3, false, { r: .3 * s, count: 3, floorY: KH });
      const nf = Math.floor((t - (TIP.tA + 12 / 30)) * 30); if (nf >= 0 && nf < 4) fx.speedLines([0, 1], t, .9, { mode: 'radial', center: head, clear: .2, density: 1.1 });   /* R12: burst = the knock (shake + sfx) */
      PM.sizeTag(t - s08b + 2, 'DAY 2', 44, 'cm', { k: .25 });
      S.sfx('metal_ping', tPop); S.sfx('boing', tPop + .05, -6); S.sfx('ding', W(15, 'Easy')); S.sfx('whoosh', tCat - .2); S.sfx('sting_brass', tLess); S.sfx('boing', TIP.tH + 2 / 30, -8); S.sfx('meow', tLess + .4); S.sfx('drop_plop', tLess + .05, -4); S.sfx('bonk', TIP.tA + 12 / 30, 0); S.sfx('ding', TIP.tA + 24 / 30, -2);
      S.lights.focus(head);
      CAM(rig, Tm, pk(t, W(15, 'Easy'), -3, .2, 1, .5), shk(t, TIP.tA + 12 / 30, .006, .02));   /* R12: ~6 px knock, 4 f */
      return { focus: head, fx: { dof: { farK: .35, nearK: 1, maxBlur: 7 } } };
    };
  });
  cover(s08b, W(15, 'Toaster') - .05, 'hoist side', (T, d) => { const k = out(T / Math.max(.4, d)); FOC = LAST.zed.head.clone();   /* R12: cut at 2.2 s, side-on so the head-height hoist clears his face */
    return R.frameAt([ZC[0], KH + .26, ZC[2]], { dist: .95 - .08 * k, yaw: ZR - 28 * DEG, dy: .09, fov: 35, screen: [.42, .52], aspect: 16 / 9 }); }   /* R13: ~50 deg round to his front (3/4) */, { layers: true, dof: { farK: .35, nearK: 1, maxBlur: 7 } });
  cover(s08b, W(15, 'cat') - .55, 'cat insert', keysCam(h(1.47, KH + .78, -2.52), h(1.40, KH + .74, -2.64), h(.24, KH - .04, -3.71), h(.24, KH - .04, -3.71),   /* R17: 0.1 m truck so his head sits inside 90 % safe */ 34, 31, () => hv(.18, KH + .2, -3.62))   /* R16: 7 deg tilt down (chin inside 90 % safe), cat 15 cm left */,   /* R15: OTS - Zed + toaster soft in the foreground, cat sharp */ { dof: { farK: .4, nearK: 1, maxBlur: 7 } });
  cover(s08b, TIP.tH - 3 / 30, 'zed tip medium', (T, d) => { FOC = LAST.zed.head.clone(); const c = TIP.cm || [ZC[0], KH, ZC[2]]; return R.frameAt([c[0] + .06, KH + .42, c[2]], { dist: 1.35, yaw: ZR - 15 * DEG, dy: .03, fov: 35, screen: [.5, .5], aspect: 16 / 9 }); }   /* R18: frames the whole tip incl. the toaster on his head -> world.js keepTuft never pulls back mid-shot */   /* R16: anticipation, arc, squash + overshoot all in this medium */, { layers: true, dof: { farK: .35, nearK: 1, maxBlur: 7 } });
  /* R19: 'squash wide' cut - the medium holds through the reaction to the S08c cut */

  // ===================== S08c (line 16 + button): Pete (porch model) in the OPEN window, two-shot at Zed's height, box held right next to Zed =====================
  // R9: kitchen back window 'open lower sash' for Pete's handover: hide the centre mullion + transom (world bbox inside the opening)
  let S08C_DEMOIRE = false; const S08C_PANEL = [];
  let winBars = null; const findBars = () => { if (winBars) return winBars; winBars = []; const bb = new THREE.Box3(), sz = V(0, 0, 0), c = V(0, 0, 0), x0 = 600 + 3.0, x1 = 600 + 4.4, zc = -15 - 3.9;
    S.core.scene.traverse(o => { if (!o.isMesh || !o.geometry || o.geometry.type === 'PlaneGeometry') return; bb.setFromObject(o); bb.getSize(sz); bb.getCenter(c);
      if (Math.abs(c.z - zc) < .08 && sz.z < .1 && c.x > x0 - .01 && c.x < x1 + .01 && c.y > FG + 1.26 && c.y < FG + 2.24 && (sz.x < .06 || sz.y < .06)) winBars.push(o); });
    return winBars; };
  let winGlass = null;
  const findGlass = () => { if (winGlass !== null) return winGlass; winGlass = false; const tp = hv(3.7, FG + 1.75, -3.9), w = V(0, 0, 0);
    S.core.scene.traverse(o => { if (!winGlass && o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry') { o.getWorldPosition(w); if (Math.abs(w.x - tp.x) < .12 && Math.abs(w.y - tp.y) < .12 && Math.abs(w.z - tp.z) < .25) winGlass = o; } });
    return winGlass; };
  const ZW = h(3.04, KH, -3.45);   // R10: 0.3 m screen-left so Pete's collar stays clear of the tuft   // Zed has carried the toaster along the counter to the window
  add(s08c, 'S08c pete window', 'interiorWarm', d => {
    const s = .25, tLift = s08c - 8, tF = W(16, 'Fragile');
    const rig = S.keys([[0, { pos: h(2.2, KH + .25, -2.05), look: h(3.15, KH + .5, -3.85), fov: 30 }], [d + .3, { pos: h(2.26, KH + .25, -2.18), look: h(3.15, KH + .51, -3.85), fov: 30 / 1.1 }]]);   /* R14: eye height (KH+.25), 0.3 m left so his face clears the toaster */   // R10: 10 cm lower (Pete rises clear of Zed)
    return (Tm, t) => {
      kitchenDay2(t, { noShaft: true }); zed.rig.headFill.value = .4; globalThis.__KT_OFF = true;   /* R20: camera-left fill ~.4 keeps the head white */
      const g = findGlass(); if (g) g.visible = false; findBars().forEach(o => o.visible = false);
      const turn = seg(t, s08c + .2, s08c + .5);
      /* R15 CONTINUITY: still squashed on the pancake stack with the toaster pinned on his head (as at the end of S08b); nothing in front of his face */
      const zp = h(3.0, KH + .175, -3.5), sqY = .92 + .03 * Math.sin(2 * PI * 1.5 * Math.floor(t * 15) / 15) * (1 - seg(t, s08c, s08c + .8));
      pStack.visible = false;   /* he stands ON the kitchen pancake stack (house prop, top ~KH+.2) */
      const r = zed.pose({ pos: zp, rotY: -.5 + .25 * turn, scale: s, pose: 'stand', dense: (1 - sqY) / .42, eyes: 'wide', expr: 'panic', mouth: zmouth(t, 'O'), sweat: 0, look: [.5 * turn, .25], gaze: [.6 * turn, .35], tremble: .5,
        handL: { p: [-.3, 1.5, .02], f: 'g', pole: [-.7, -.8, -.2], k: 1 }, handR: { p: [.3, 1.5, .02], f: 'g', pole: [.7, -.8, -.2], k: 1 }, stretch: 1.2 }, t);
      const head = r.head.clone();   /* R19: no contact disc on the pancakes */
      { const b = slotOn(headPerch(zp, -.5 + .25 * turn, s, sqY), -.5 + .25 * turn); { const cp = h(2.3, KH + .25, -2.3), v = V(cp[0] - b.x, 0, cp[2] - b.z).normalize(); b.addScaledVector(v, .06); }   /* R18: 6 cm toward the lens so the base sits IN FRONT of the head dome from this low angle */
      b.y += .03;   /* R21: both eyebrows clear */ const ty = PR.place('toaster', [b.x, b.y, b.z], -.5 + .25 * turn, .78); { const P = b.clone().add(V(0, .16, 0)), cp = V(...rig(Tm).pos), dir = cp.sub(P).normalize(); tuftTo(P.addScaledVector(dir, .15)); }   /* along the camera ray: same screen spot, stays attached */ tuftOver(true);   /* R21: tuft 15 cm toward the lens, drawn over the cabinet */   /* R20: tuft pinned in the toaster's top, same offset as 56.85 */ ty.rotation.z = 0; onHeadFx(b, ty); } PR.toast(1);   /* R17: upright, tuft visible */
      if (t > Le(16) + .05) { zRim.color.set('#FFF4E0'); zRim.position.copy(head).add(V(.05, .12, -.3)); zRim.distance = 1.2; zRim.decay = 1; zRim.intensity = .5;   /* R20: was 1.2, washed the set at 58.74 */ zFill.color.set('#ffffff'); zFill.intensity = 0;   /* R20: head fill now in-shader (headFill .4); point fill washed the set */ if (0)  zFill.position.copy(head).add(V(-.25, .05, .3)); zFill.distance = 1.0; zFill.intensity = .5; }   /* R13: rim + neutral fill so the head reads white */
      mom.pose({ pos: h(-3, FG, 3), rotY: 0, pose: 'stand' }, t);
      const pr = pete.pose({ pos: h(3.86, .7, -4.32), rotY: -.08,   /* R9: centred in the open sash so both arms come through */ pose: 'offer', box: 'hands', mouth: cue.mouth(t, 'pete'), expr: 'happy', lean: .32 }, t);
      const box = pr.hold ? pr.hold.clone() : hv(3.9, 1.85, -3.7);
      /* R18: FRAGILE stamp dropped (the box already carries the FRAGILE print) */
      TX.callout('SAME BOX', t - (tF - .1), Le(16) + .65 - tF, { in: 'scale6', out: 'fade', outDur: 6 / 30, style: 'tag', size: 72, anchor: box.clone(), offset: [400, -170], leader: true });   /* R12: leader to the box */
      PM.sizeTag(t - s08c + 2, 'DAY 2', 44, 'cm', { k: .25 }); LESSCARD(t);
      if (t > W(16, 'Fragile') + .2) TX.callout('TOMORROW: {y:22 cm}', t - (W(16, 'Fragile') + .2), 99, { style: 'white', size: 84, at: [.27, .93], in: 'scale6', out: 'none' });   /* R21: full text by 58.65, no fade-out */   // R8: lower left
      S.sfx('bonk', s08c + .1, -4); S.sfx('end_sting', Le(16) + .3);
      S.lights.focus(head.clone().lerp(box, .4));
      CAM(rig, Tm); S08C_PANEL.forEach(o => o.visible = false); if (!S08C_DEMOIRE) { S08C_DEMOIRE = true; const bb = new THREE.Box3(), z = V(0, 0, 0), rc = new THREE.Raycaster(), cs = V(...rig(Tm).pos), cl = V(...rig(Tm).look), cam = S.core.cam;   /* R21: thin window-jamb pieces right of the window aliased into a scanline band -> hidden in S08c */
        cam.position.copy(cs); cam.lookAt(cl); cam.updateMatrixWorld(); const hit = new Set();
        for (let x = .74; x <= 1.0; x += .02) for (let y = -.3; y <= 1.0; y += .05) { rc.setFromCamera(new THREE.Vector2(x, y), cam); const hs = rc.intersectObjects(S.core.scene.children, true).filter(h => h.object.isMesh && h.object.visible && h.distance < 4);
          for (const hh of hs.slice(0, 2)) { bb.setFromObject(hh.object); bb.getSize(z); if (Math.min(z.x, z.y, z.z) < .08 && Math.max(z.x, z.y, z.z) < 3 && hh.object !== zed.root && !hh.object.userData.keep && !(hh.object.material && hh.object.material.color && hh.object.material.color.getHexString() === new THREE.Color('#ff6a6a').getHexString())) hit.add(hh.object);   /* keep the red curtain */ } }
        hit.forEach(o => { let q = o, ok = true; for (; q; q = q.parent) if (q === zed.root || q === pete.root || q === PR.toaster) ok = false; if (ok) S08C_PANEL.push(o); }); }
      return { focus: head.clone().lerp(LAST.pete.head, .45), fx: { dof: { farK: .08, nearK: .6, maxBlur: 2 } } };   // both faces sharp
    };
  });
  /* R20: re-angle dropped - S08c holds 3.4 s with a 110 % push-in */

  shots.sort((a, b) => a.start - b.start);
  const res = [];
  shots.forEach((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : END, fn = s.make(end - s.start);
    const subs = COV.filter(c => c.ps === s.start && c.t0 > s.start + .05 && c.t0 < end - .05).sort((a, b) => a.t0 - b.t0);
    const segs = [{ t0: s.start, name: s.name, cam: null, o: {} }, ...subs];
    segs.forEach((g, j) => { const e = j + 1 < segs.length ? segs[j + 1].t0 : end, d = e - g.t0;
      res.push({ start: g.t0, name: j ? s.name.split(' ')[0] + '.' + j + ' ' + g.name : s.name, fx: s.fx, fn: (T, t) => {
        OV = g.cam ? { cam: g.cam, T: t - g.t0, d, o: g.o } : null; FOC = null; let r;
        try { r = fn(t - s.start, t); } finally { OV = null; }
        if (g.cam && FOC) { r = Object.assign({}, r, { focus: FOC }); if (g.o.dof) r.fx = Object.assign({}, r.fx, { dof: g.o.dof }); }
        return r; } }); }); });
  return res;
}
