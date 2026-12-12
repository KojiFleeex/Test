// STUB char nutmeg — OWNER: CHARS2. Contract: build(ctx) -> { root, pose(p, t), info }.
export default function build(ctx) {
  const core = ctx.core; const { THREE, scene } = core;
  const root = new THREE.Group(); scene.add(root);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, .6, 4, 12), new THREE.MeshToonMaterial({ color: '#7a4a2a' })); m.position.y = .55; root.add(m);
  function pose(p = {}, t = 0) { root.visible = true; if (p.pos) root.position.set(...p.pos); root.rotation.y = p.rotY || 0; }
  return { root, pose, info: { height: 1.1, headY: .9 } };
}
