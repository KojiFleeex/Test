// STUB char zed — OWNER: ZEDRIG. Wraps zed_model.js + zed_face.js. Contract: build(ctx) -> { root, pose(p, t), info }.
import buildModel from './zed_model.js'; import buildFace from './zed_face.js';
export default function build(ctx) {
  const rig = buildModel(ctx); const face = buildFace(ctx, rig);
  function pose(p = {}, t = 0) { rig.root.visible = true; if (p.pos) rig.root.position.set(...p.pos); rig.root.rotation.y = p.rotY || 0; }
  return { root: rig.root, pose, info: { height: 1.55, headY: 1.39 }, rig, face };
}
