// Camera kit for shot authors (OWNER: world/ACT1). Rules: NO handheld, NO random drift, no static hold > 1 s.
// Every rig is a pure function T -> R.state (T = shot-local time unless you pass absolute times consistently).
// Impact shake = exactly 6 frames, decaying, max 1 per beat. All framings use the real 16:9 aspect.
//
// glide(A, B, t0, t1)        smootherstep between two FRAMINGS (R.frameAt): A/B = { p:[x,y,z] subject point, dist, yaw (rad,
//                            0 = camera on the subject's +z side), dy (cam height rel. p), screen:[x,y] (0..1, top-left),
//                            fov, roll }. Missing keys in B are taken from A.
// move(A, B, t0, t1, e?)     smootherstep between two camera STATES { pos, look, fov, roll } (V3 or [x,y,z]).
// keys([[T, {pos,look,fov}], ...])   multi-key dolly/crane: Catmull-Rom through all keys (no stop at inner keys), eased
//                            in at the first and out at the last key. Use for crane-downs, tracking + turn, whip-ins.
// orbit({ c, r, a0, a1, h0, h1=h0, t0, t1, fov=40, look:[dx,dy,dz] })  orbit around world point c: angle a (rad,
//                            0 = on +z), radius r (or [r0,r1]), height above c h0->h1, eased.
// follow(rig, fnOffset)      wraps a rig: adds a world offset fn(T) -> [dx,dy,dz] to pos + look (tracking a mover).
// cam(rig, T, layer?)        run it on the scene camera (layer = impact()/R.punch()/... offset object).
// impact(t, tHit, amp=.011) -> layer (6-frame decaying kick).   flash(t, [hits], peak=.22) exposure kick.
// seg(t, a, b) 0..1 clamp, twos(t)/ones(t) quantisers for animation, ease = R.ease, L / L3 lerps, SS smootherstep.
export default function make(ctx, lights) {
  const { core, R } = ctx; const SS = R.ease.smoother; const ASP = core.W / core.H;
  const L = (a, b, k) => a + (b - a) * k, L3 = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const A3 = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
  const clamp = x => Math.min(1, Math.max(0, x));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const glide = (A, B, t0, t1) => { B = Object.assign({}, A, B); return T => { const k = SS(seg(T, t0, t1));
    return R.frameAt(L3(A3(A.p), A3(B.p), k), { dist: L(A.dist, B.dist, k), yaw: L(A.yaw || 0, B.yaw || 0, k), dy: L(A.dy || 0, B.dy || 0, k),
      screen: L3(A.screen || [.5, .5], B.screen || [.5, .5], k), fov: L(A.fov || 40, B.fov || 40, k), roll: L(A.roll || 0, B.roll || 0, k), aspect: ASP }); }; };
  const move = (A, B, t0, t1, e = SS) => T => { const k = e(seg(T, t0, t1));
    return R.state(L3(A3(A.pos), A3(B.pos), k), L3(A3(A.look), A3(B.look), k), L(A.fov || 40, B.fov || 40, k), L(A.roll || 0, B.roll || 0, k)); };
  const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u;
    return p1.map((_, i) => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u3)); };
  const keys = (K) => { const ks = K.map(([T, s]) => ({ T, pos: A3(s.pos), look: A3(s.look), fov: s.fov || 40, roll: s.roll || 0 })); const n = ks.length;
    const t0 = ks[0].T, t1 = ks[n - 1].T;
    return T => { if (n === 1) return R.state(ks[0].pos, ks[0].look, ks[0].fov, ks[0].roll);
      // global ease on the whole path keeps the velocity continuous across inner keys
      const g = t0 + SS(seg(T, t0, t1)) * (t1 - t0); let i = 0; while (i < n - 2 && g > ks[i + 1].T) i++;
      const u = clamp((g - ks[i].T) / Math.max(1e-4, ks[i + 1].T - ks[i].T)), a = ks[Math.max(0, i - 1)], b = ks[i], c = ks[i + 1], d = ks[Math.min(n - 1, i + 2)];
      return R.state(cr(a.pos, b.pos, c.pos, d.pos, u), cr(a.look, b.look, c.look, d.look, u), L(b.fov, c.fov, u), L(b.roll, c.roll, u)); }; };
  const orbit = (o) => T => { const k = SS(seg(T, o.t0, o.t1)), a = L(o.a0, o.a1, k), c = A3(o.c), r = Array.isArray(o.r) ? L(o.r[0], o.r[1], k) : o.r,
    h = L(o.h0, o.h1 ?? o.h0, k), lk = o.look || [0, 0, 0];
    return R.state([c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r], [c[0] + lk[0], c[1] + lk[1], c[2] + lk[2]], Array.isArray(o.fov) ? L(o.fov[0], o.fov[1], k) : (o.fov || 40)); };
  const follow = (rig, off) => T => { const s = rig(T), d = off(T); return Object.assign({}, s, { pos: s.pos.map((v, i) => v + d[i]), look: s.look.map((v, i) => v + d[i]) }); };
  const SY = [1, -.8, .62, -.45, .3, -.15], SP = [-.55, .7, -.5, .38, -.22, .1];
  const impact = (t, tHit, amp = .011) => { const n = Math.round((t - tHit) * 30); if (n < 0 || n > 5) return null;
    const e = amp * Math.pow(1 - n / 6, 1.5); return { yaw: e * SY[n], pitch: e * SP[n], roll: e * .35 * SY[n] }; };
  const flash = (t, hits, peak = .22) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak }));
    core.renderer.toneMappingExposure = lights.BASE.exposure * (1 + 2.2 * f); };
  const cam = (rig, T, layer) => layer ? R.run(core.cam, rig, T, layer) : R.run(core.cam, rig, T);
  const twos = t => Math.floor(t * 12) / 12, ones = t => Math.floor(t * 24) / 24;
  return { glide, move, keys, orbit, follow, impact, flash, cam, seg, twos, ones, ease: R.ease, SS, L, L3, clamp };
}
