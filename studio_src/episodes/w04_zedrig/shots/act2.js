// STUB act 2 (48.6-90.4 s) — OWNER: ACT2. Contract: build(S) -> [ { start, cut, fx, name, fn(T, t) } ].
export default function build(S) {
  const { V } = S;
  const rig = S.glide({ p: [200, .8, 0], dist: 5, yaw: .3, dy: .4, screen: [.5, .5], fov: 35 },
                      { p: [200, .8, 0], dist: 4.6, yaw: .2, dy: .4, screen: [.5, .5], fov: 35 }, 0, 41.800000000000004);
  return [{ start: 48.6, name: 'act2', fn(T, t) { const st = S.use('B', t); S.chars.zed.pose({ pos: [st.origin.x, 0, 0] }, t); S.cam(rig, T); return { focus: V(st.origin.x, 1, 0) }; } }];
}
