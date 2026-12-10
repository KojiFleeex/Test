// ===== shotkit.js — reusable shot grammar + look helpers distilled from S08 (12 critic rounds vs the refs) =====
// Import in a new episode's world.js instead of re-writing them:
//   import * as SK from '../../engine3d/shotkit.js';
//   const kit = SK.makeKit({ core, R, VFX });
//   kit.lowHero(target, {...}) / kit.macro(point, {...})      camera rigs (R.dolly based)
//   kit.grade(GR_ROW)                                          per-mood grade (exposure/contrast/sat/lift/vignette/tint)
//   kit.cardLight(sun, curL)                                   call in post(): lit side + rim on every card
//   kit.mask (binocular POV overlay): kit.mask.visible = true in the shot, kit.placeMask() in post()
//   kit.ghost(objects) -> fn(op 0..1)                          make props flicker see-through (gags: "wasn't there")
//   kit.bounce(x), kit.punch(t, t0, amount)                   easing + zoom punch layer
// All pure functions of t (multi-worker safe). See S08 world.js for every helper in use.
export function makeKit({ core, R, VFX }) {
  const { THREE, cam, renderer, clamp } = core; const V = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, TAU = PI * 2;
  const dollyS = (st, scale, dur) => R.dolly({ from: st.pos, look: st.look, fov0: st.fov, scale, dur });
  // refs' shot grammar: a low hero angle (lens .3-.6 m) every ~10 s, a macro/insert every ~10 s
  const lowHero = (target, { d = 4, yaw = 0, h = .4, lookY = 1.6, fov = 50, push = 1.15, dur = 2.5 } = {}) => {
    const p = V(target.x + Math.sin(yaw) * d, h, target.z + Math.cos(yaw) * d); return dollyS({ pos: p.toArray(), look: [target.x, lookY, target.z], fov }, push, dur); };
  const macro = (pt, { d = .7, yaw = 0, dy = .05, fov = 26, push = 1.2, dur = 2 } = {}) => {
    const p = V(pt.x + Math.sin(yaw) * d, pt.y + dy, pt.z + Math.cos(yaw) * d); return dollyS({ pos: p.toArray(), look: pt.toArray(), fov }, push, dur); };
  function grade(g) { const u = core.grade.uniforms; renderer.toneMappingExposure = g.exp; u.contrast.value = g.contrast; u.sat.value = g.sat; u.gain.value = g.gain ?? 1; u.lift.value = g.lift ?? 0; u.vignette.value = g.vig; u.tint.value.set(...g.tint); }
  function cardLight(sun, L = {}) {
    const sd = sun.position.clone().sub(sun.target.position).normalize(), right = V(1, 0, 0).applyQuaternion(cam.quaternion), fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    core.cardLight.dir.value = clamp(sd.dot(right) * 2.2, -1, 1) || .5;
    core.cardLight.rim.value = L.noRim ? 0 : (.35 + .55 * Math.max(0, sd.dot(fwd))) * (L.rimK ?? 1); core.cardLight.shade.value = L.shadeK ?? .16;
    if (L.c) core.cardLight.rimCol.value.set(L.c);
  }
  const maskTex = core.canvasTex(540, 960, (c, W, H) => { c.fillStyle = '#05060A'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out'; c.filter = 'blur(14px)';
    c.fillStyle = '#000'; for (const x of [.3, .7]) { c.beginPath(); c.ellipse(W * x, H * .48, W * .36, H * .34, 0, 0, TAU); c.fill(); }
    c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(20,20,20,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * .5, H * .38); c.lineTo(W * .5, H * .58); c.moveTo(W * .38, H * .48); c.lineTo(W * .62, H * .48); c.stroke(); });
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maskTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  mask.userData.noOutline = true; mask.renderOrder = 999; mask.frustumCulled = false; mask.visible = false; core.scene.add(mask);
  function placeMask() { if (!mask.visible) return; const d = .3, h = 2 * d * Math.tan(cam.fov * PI / 360); mask.scale.set(h * cam.aspect * 1.02, h * 1.02, 1); mask.position.copy(cam.position).add(V(0, 0, -d).applyQuaternion(cam.quaternion)); mask.quaternion.copy(cam.quaternion); }
  function ghost(objects) { const mats = []; objects.forEach(o => o.traverse(m => { if (m.isMesh && m.material && !m.material.userData.ghost) { m.material = m.material.clone(); Object.assign(m.material.userData, { ghost: true, wasT: m.material.transparent, wasDW: m.material.depthWrite, wasO: m.material.opacity }); mats.push(m.material); } }));
    return op => mats.forEach(m => { const u = m.userData; m.transparent = op < 1 || u.wasT; m.opacity = u.wasO * op; m.depthWrite = op > .95 ? u.wasDW : false; }); }
  const bounce = x => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
  const punch = (t, t0, amount = .2) => VFX.applyCam(cam, VFX.zoomPunch(t, t0, { amount }));
  return { dollyS, lowHero, macro, grade, cardLight, mask, placeMask, ghost, bounce, punch };
}
