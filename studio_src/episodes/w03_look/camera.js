// OWNER camera: shot list. Each shot fn(T, t) must call ctx.prepare(t) first, then place the camera. No random shake: motivated moves only.
export default function build(ctx, prepare, look) {
  const ctx0 = prepare;
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const { BASE } = look;
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, fx: 'night', name: o.name || '' }); }
const flash = (t, hits) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak: .22 })); renderer.toneMappingExposure = BASE.exposure * (1 + 2.2 * f); };
const HP = [0, 1.25, 0];
const fa = (o) => R.frameAt(HP, { fov: 40, ...o });
// 1) slump: low 3/4 view, slow push-in, microsleep
{ const rig = R.flyTo(fa({ size: .6, frac: .3, yaw: .6, dy: -.35, screen: [.5, .4] }), fa({ size: .6, frac: .5, yaw: .25, dy: -.15, screen: [.5, .4] }), { dur: 1.05, ease: R.ease.inOutSine, drift: .02 });
  shot(0, (T, t) => { ctx0(t); R.run(cam, rig, T, R.handheld(t, .004)); flash(t, []); return { focus: V(0, 1.25, 0) }; }, { name: 'slump' }); }
// 2) jolt: ECU, shake + flash, drink
{ const rig = R.flyTo(fa({ size: .6, frac: .85, yaw: -.3, dy: .02, screen: [.5, .42] }), fa({ size: .6, frac: .6, yaw: .15, dy: -.05, screen: [.5, .42] }), { dur: 1.0, ease: R.ease.inOutSine, drift: .02 });
  shot(1.0, (T, t) => { ctx0(t); R.run(cam, rig, T, R.shake(t, 1.0, .05, 9)); flash(t, [1.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'jolt', cut: true }); }
// 3) buzz: dutch orbit around Zed (real 3D turn)
{ const rig = R.orbit({ center: [0, 1.15, 0], radius: 3.0, radius1: 2.0, height: .15, height1: .0, a0: .9, a1: -.25, fov: 44, dur: 1.05, ease: R.ease.inOutSine, roll: .12 });
  shot(2.0, (T, t) => { ctx0(t); R.run(cam, rig, T, R.shake(t, 2.0, .06, 9), R.shake(t, 2.5, .01, 4)); flash(t, [2.0]); return { focus: V(0, 1.25, 0) }; }, { name: 'buzz', cut: true }); }
shots.sort((a, b) => a.start - b.start);
return shots;
}
