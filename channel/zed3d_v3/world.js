// W03 Zed assembler. Do NOT put design work here: each module has one owner (see header of each file).
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import buildLook from './look.js'; import buildSet from './set.js'; import buildModel from './model.js';
import buildFace from './face.js'; import buildAnim from './anim.js'; import buildFx from './fx.js'; import buildCamera from './camera.js';
export const TL = window.TL;
const ctx = { core, R, DUR: TL.duration };
const look = buildLook(ctx), set = buildSet(ctx), rig = buildModel(ctx), face = buildFace(ctx, rig), pose = buildAnim(ctx, rig, face), fx = buildFx(ctx);
export function neededCards() { return []; }
function prepare(t) {
  const { bloom } = core; look.setLook(); bloom.strength = .3; bloom.threshold = 1.15; bloom.radius = .6; look.setMood(t);
  set.update(t); const st = pose(t); rig.root.updateMatrixWorld(true);
  fx.update(t, st, rig.head.getWorldPosition(new core.THREE.Vector3()), rig.hips.position.x);
}
export const SHOTS = buildCamera(ctx, prepare, look);
