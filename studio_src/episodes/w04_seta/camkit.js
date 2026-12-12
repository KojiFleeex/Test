// Camera kit for shot authors (OWNER: orchestrator). Rules (user: "wieso wackelt die Kamera so"):
// NO handheld, NO random drift. Each shot = one smootherstep glide between two framings (R.frameAt), every hold
// keeps creeping (push-in 2-6 % per second). Impact shake = exactly 6 frames, decaying, max 1 per beat.
// glide(A, B, t0, t1): A/B = { p:[x,y,z] world subject point, dist, yaw (rad), dy (cam height rel. p), screen:[x,y], fov, roll }
// cam(rig, T, layer?) runs it on the scene camera. impact(t, tHit, amp=.011) -> layer. flash(t, [hits]) exposure kick.
export default function make(ctx, lights) {
  const { core, R } = ctx; const SS = R.ease.smoother;
  const L = (a, b, k) => a + (b - a) * k, L3 = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const glide = (A, B, t0, t1) => T => { const k = SS(Math.min(1, Math.max(0, (T - t0) / (t1 - t0))));
    return R.frameAt(L3(A.p, B.p, k), { dist: L(A.dist, B.dist, k), yaw: L(A.yaw, B.yaw, k), dy: L(A.dy, B.dy, k),
      screen: L3(A.screen, B.screen, k), fov: L(A.fov, B.fov, k), roll: L(A.roll || 0, B.roll || 0, k) }); };
  const SY = [1, -.8, .62, -.45, .3, -.15], SP = [-.55, .7, -.5, .38, -.22, .1];
  const impact = (t, tHit, amp = .011) => { const n = Math.round((t - tHit) * 30); if (n < 0 || n > 5) return null;
    const e = amp * Math.pow(1 - n / 6, 1.5); return { yaw: e * SY[n], pitch: e * SP[n], roll: e * .35 * SY[n] }; };
  const flash = (t, hits, peak = .22) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak }));
    core.renderer.toneMappingExposure = lights.BASE.exposure * (1 + 2.2 * f); };
  const cam = (rig, T, layer) => layer ? R.run(core.cam, rig, T, layer) : R.run(core.cam, rig, T);
  // ease helpers + on-twos time quantiser for character animation
  const clamp = x => Math.min(1, Math.max(0, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const twos = t => Math.floor(t * 12) / 12, ones = t => Math.floor(t * 24) / 24;
  return { glide, impact, flash, cam, seg, twos, ones, ease: R.ease, L, L3 };
}
