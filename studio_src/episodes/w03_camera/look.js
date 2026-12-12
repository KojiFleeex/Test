// OWNER look: lights + grade + exposure. Returns {setLook, BASE}.
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// ---------- lights ----------
scene.add(new THREE.HemisphereLight('#8a7bd8', '#2a1a48', 1.0));
const moonL = new THREE.DirectionalLight('#a9bcff', 1.8); moonL.position.set(8, 14, 6); moonL.castShadow = true;
Object.assign(moonL.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); moonL.shadow.mapSize.set(2048, 2048); scene.add(moonL);
const magenta = new THREE.PointLight('#ff4f9a', 40, 14, 1.6); magenta.position.set(-4, 2.4, 3); scene.add(magenta);
const teal = new THREE.PointLight('#27e0d0', 30, 14, 1.6); teal.position.set(4.5, 2.0, 2.5); scene.add(teal);

const BASE = { exposure: 1.05 };
function setLook() { renderer.toneMappingExposure = BASE.exposure; const u = grade.uniforms; u.contrast.value = 1.16; u.sat.value = 1.3; u.gain.value = 1.0; u.gamma.value = .95; u.lift.value = .06; u.vignette.value = .3; u.tint.value.set(.95, .97, 1.08); }
  return { setLook, BASE };
}
