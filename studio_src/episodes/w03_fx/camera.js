// OWNER camera: shot list. Each shot fn(T, t) must call ctx.prepare(t) first, then place the camera.
// Camera rules (user note "wieso wackelt die Kamera so"): NO handheld, NO drift creep, NO long shakes.
// Every move is a smootherstep glide between two framings solved by R.frameAt (subject always lands on its
// thirds point, so the move can never push Zed out of frame). The only shake is a 6-frame decaying impact
// jolt at the scare (1.0 s), the only flash is that same jolt.
export default function build(ctx, prepare, look) {
const ctx0 = prepare;
const core = ctx.core; const { V, renderer } = core; const R = ctx.R;
const { BASE } = look;
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, fx: 'night', name: o.name || '', rig: o.rig || null, layer: o.layer || null }); }
const flash = (t, hits) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak: .22 })); renderer.toneMappingExposure = BASE.exposure * (1 + 2.2 * f); };
const SS = R.ease.smoother;                                     // quintic smootherstep: zero vel + accel at both ends
const L = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => L(v, b[i], k));
// glide(A, B, t0, t1): framing A at shot time t0 -> framing B at t1, smootherstep in between, held outside.
// A/B: { p:[x,y,z] subject point, dist (m), yaw (rad bearing), dy (m camera height rel. p), screen:[x,y], fov, roll }
function glide(A, B, t0, t1) {
  return T => { const k = SS((T - t0) / (t1 - t0));
    return R.frameAt(L3(A.p, B.p, k), { dist: L(A.dist, B.dist, k), yaw: L(A.yaw, B.yaw, k), dy: L(A.dy, B.dy, k),
      screen: L3(A.screen, B.screen, k), fov: L(A.fov, B.fov, k), roll: L(A.roll || 0, B.roll || 0, k) }); };
}
// Impact shake: exactly 6 frames (30 fps), decaying, fixed alternating pattern (deterministic, no noise).
const SY = [1, -.8, .62, -.45, .3, -.15], SP = [-.55, .7, -.5, .38, -.22, .1];
function impact(t, tHit, amp) {
  const n = Math.round((t - tHit) * 30); if (n < 0 || n > 5) return null;
  const e = amp * Math.pow(1 - n / 6, 1.5);
  return { yaw: e * SY[n], pitch: e * SP[n], roll: e * .35 * SY[n] };
}
const cam = () => core.cam;
const HEAD = [0, 1.39, 0];          // Zed head centre standing (root .85 * (hips .7 + head .93))
const BODY = [0, 1.30, 0];

// 1) 0.0-1.0 ESTABLISHING WIDE: lonely Zed on the night roof, skyline + moon. Low 3/4, Zed on the left third,
//    one slow push-in + slight arc (frame scale ~+15 %), starts and ends gently moving (move spans -.25..1.25 s).
{ const rig = glide({ p: BODY, dist: 6.6, yaw: -.24, dy: -.65, screen: [.36, .50], fov: 44 },
                    { p: BODY, dist: 5.6, yaw: -.10, dy: -.60, screen: [.36, .48], fov: 44 }, -.25, 1.25);
  shot(0, (T, t) => { ctx0(t); R.run(cam(), rig, T); flash(t, []); return { focus: V(...HEAD) }; }, { name: 'wide', rig }); }
// 2) 1.0-1.4 EYES ECU (hard cut on the scare): red eyes fill the frame, eye-line on the upper third.
//    Slow pull-out (ref opener: ECU + slow zoom-out; also keeps the face whole while the jolt bounces the head
//    toward camera) + the one impact shake (6 frames) + flash at 1.0.
{ const rig = glide({ p: [0, 1.46, 0], dist: 1.35, yaw: .05, dy: 0, screen: [.5, .40], fov: 32 },
                    { p: [0, 1.44, 0], dist: 1.65, yaw: .0, dy: -.04, screen: [.5, .40], fov: 32 }, -.05, .6);
  const layer = t => impact(t, 1.0, .011);
  shot(1.0, (T, t) => { ctx0(t); R.run(cam(), rig, T, layer(t)); flash(t, [1.0]); return { focus: V(0, 1.46, .2) }; }, { name: 'eyesECU', cut: true, rig, layer }); }
// 3) 1.4-2.0 MCU DRINK: 3/4 from the can side, face right of centre (look room to screen-left where the can comes from), slow arc toward the front while he chugs.
{ const rig = glide({ p: HEAD, dist: 2.5, yaw: .42, dy: -.15, screen: [.56, .40], fov: 36 },
                    { p: HEAD, dist: 2.2, yaw: .26, dy: -.12, screen: [.56, .40], fov: 36 }, -.15, .8);
  shot(1.4, (T, t) => { ctx0(t); R.run(cam(), rig, T); flash(t, []); return { focus: V(...HEAD) }; }, { name: 'drinkMCU', cut: true, rig }); }
// 4) 2.0-3.0 BUZZ DUTCH ORBIT: low angle, constant dutch tilt (rolls 8 -> 11 deg), half-orbit across the front,
//    slight push-in. Motivated by the caffeine rush; no shake (the body jitter is the animation's job).
{ const rig = glide({ p: [0, 1.25, 0], dist: 3.45, yaw: .6, dy: -.55, screen: [.5, .44], fov: 42, roll: .14 },
                    { p: [0, 1.25, 0], dist: 3.05, yaw: -.3, dy: -.45, screen: [.5, .44], fov: 42, roll: .19 }, -.2, 1.25);
  shot(2.0, (T, t) => { ctx0(t); R.run(cam(), rig, T); flash(t, []); return { focus: V(...HEAD) }; }, { name: 'buzzDutch', cut: true, rig }); }
shots.sort((a, b) => a.start - b.start);
return shots;
}
