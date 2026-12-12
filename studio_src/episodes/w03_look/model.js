// OWNER model: Zed body, head, tuft, arms (2-bone IK), can. Face parts go on rig.head (see face.js).
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// ---------- Zed 3D (toon, rigged) ----------
const grad = new THREE.DataTexture(new Uint8Array([70, 150, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const T = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
const FL = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const SKIN = '#f6f4ee', TEAL = '#0f8f93', TEALD = '#0a6a70', PANT = '#3b3466';
const Y = V(0, 1, 0);
const root = new THREE.Group(); root.scale.setScalar(.85); scene.add(root);
const hips = new THREE.Group(); hips.position.y = .7; root.add(hips);
const upper = new THREE.Group(); hips.add(upper);
const mesh = (g, m, p = [0, 0, 0], s = [1, 1, 1], par = upper) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; par.add(o); return o; };
// legs + shoes
const legM = T(PANT), shoeM = T('#eeeae0');
for (const sx of [-1, 1]) { mesh(new THREE.CapsuleGeometry(.075, .5, 6, 12), legM, [sx * .11, -.32, 0], [1, 1, 1], hips); mesh(new THREE.SphereGeometry(.13, 16, 12), shoeM, [sx * .11, -.66, .06], [1, .6, 1.5], hips); }
// torso (hoodie)
mesh(new THREE.CapsuleGeometry(.2, .3, 8, 16), T(TEAL), [0, .24, 0], [1.05, 1, .85]);
mesh(new THREE.BoxGeometry(.24, .13, .06), T(TEALD), [0, .1, .17]);
mesh(new THREE.TorusGeometry(.17, .06, 10, 24), T(TEALD), [0, .56, .0], [1, 1, .8]).rotation.x = PI / 2;
for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(.012, .2, .01), FL('#e8f6f4'), [sx * .045, .33, .185]);
// head
const head = new THREE.Group(); head.position.set(0, .93, .0); upper.add(head);
const HR = [.36, .4, .34];
const skull = mesh(new THREE.SphereGeometry(1, 40, 28), T(SKIN), [0, 0, 0], HR, head);
const surfZ = (x, y) => HR[2] * Math.sqrt(Math.max(0, 1 - (x / HR[0]) ** 2 - (y / HR[1]) ** 2));
// tuft (lightning bolt)
const bs = new THREE.Shape(); [[-.07, 0], [-.02, .17], [.0, .1], [.05, .26], [.06, .1], [.11, .14], [.06, 0]].forEach(([x, y], i) => i ? bs.lineTo(x, y) : bs.moveTo(x, y));
const tuft = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: .05, bevelEnabled: false }), T('#ffd21f')); tuft.position.set(0, .34, -.03); tuft.scale.setScalar(1.25); tuft.castShadow = true; head.add(tuft);
// arms with 2-bone IK
const ARM_R = .042, L1 = .27, L2 = .27;
const limbG = (len) => { const g = new THREE.CapsuleGeometry(ARM_R, len - 2 * ARM_R, 6, 10); g.translate(0, len / 2, 0); return g; };
const arms = [-1, 1].map(sx => {
  const up = new THREE.Mesh(limbG(L1), T(TEAL)), lo = new THREE.Mesh(limbG(L2), T(TEAL)); up.castShadow = lo.castShadow = true;
  const hand = new THREE.Mesh(new THREE.SphereGeometry(.058, 14, 10), T(SKIN)); hand.position.y = L2; lo.add(hand);
  upper.add(up); upper.add(lo); return { up, lo, sx, hand };
});
const can = new THREE.Group(); mesh(new THREE.CylinderGeometry(.04, .04, .14, 14), T('#39d46a'), [0, 0, 0], [1, 1, 1], can); mesh(new THREE.CylinderGeometry(.0415, .0415, .035, 14), FL('#10351c'), [0, .02, 0], [1, 1, 1], can); mesh(new THREE.BoxGeometry(.02, .05, .085), FL('#ffd21f'), [0, 0, .0], [1, 1, 1], can).position.z = .04;
arms[1].lo.add(can); can.position.set(0, L2 + .02, .03);
function ik(a, tgt, pole) {
  const s = V(a.sx * .22, .5, 0), d0 = tgt.clone().sub(s), d = clamp(d0.length(), .05, L1 + L2 - .002), u = d0.normalize();
  const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const perp = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  const e = s.clone().add(u.clone().multiplyScalar(L1 * ca)).add(perp.multiplyScalar(L1 * sa)), h = s.clone().add(u.clone().multiplyScalar(d));
  a.up.position.copy(s); a.up.quaternion.setFromUnitVectors(Y, e.clone().sub(s).normalize());
  a.lo.position.copy(e); a.lo.quaternion.setFromUnitVectors(Y, h.clone().sub(e).normalize());
}
  return { root, hips, upper, head, tuft, skull, arms, can, ik, mesh, T, FL, surfZ, HR, Y };
}
