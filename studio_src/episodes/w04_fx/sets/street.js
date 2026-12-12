// STUB set street — OWNER: SET_BC. Replace freely, keep the return contract (see CONTRACTS.md).
export default function build(ctx) {
  const core = ctx.core; const { THREE, scene, V } = core;
  const origin = V(200, 0, 0); const group = new THREE.Group(); group.position.copy(origin); scene.add(group);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, .1, 12), new THREE.MeshToonMaterial({ color: '#8a8a90' })); floor.position.y = -.05; floor.receiveShadow = true; group.add(floor);
  return { group, origin, anchors: { center: origin.clone() }, mood: {}, fx: 'interiorWarm', update(t) {} };
}
