// STUB act 1 (0-48.6 s) — OWNER: ACT1. Contract: build(S) -> [ { start, cut, fx, name, fn(T, t) } ].
export default function build(S) {
  const { V } = S;
  const rig = S.glide({ p: [0, .8, 0], dist: 5, yaw: .3, dy: .4, screen: [.5, .5], fov: 35 },
                      { p: [0, .8, 0], dist: 4.6, yaw: .2, dy: .4, screen: [.5, .5], fov: 35 }, 0, 48.6);
  return [{ start: 0, name: 'act1', fn(T, t) { const st = S.use('A', t); S.chars.zed.pose({ pos: [st.origin.x, 0, 0] }, t); S.cam(rig, T); return { focus: V(st.origin.x, 1, 0) }; } }];
}
