// SANDBOX TEST act 2 (SET_BC): street set preview shots with Zed as size reference. Not for merge.
export default function build(S) {
  const { V } = S;
  const mk = (start, A, zedAt, rotY, extra) => {
    const rig = S.glide(A, Object.assign({}, A, { dist: A.dist * .97 }), 0, 5);
    return { start, fx: 'exteriorDay', name: 'testB' + start, fn(T, t) {
      const st = S.use('B', t); if (extra) extra(st, t);
      const p = typeof zedAt === 'string' ? st.anchors[zedAt] : zedAt(st);
      S.chars.zed.pose({ pos: [p.x, p.y, p.z], rotY }, t); S.lights.focus(V(p.x, p.y + 1, p.z)); S.cam(rig, T);
      return { focus: V(p.x, p.y + .8, p.z) }; } };
  };
  return [
    mk(48.6, { p: [199, 2.2, -1], dist: 13, yaw: .15, dy: .6, screen: [.5, .5], fov: 40 }, 'doorOut', 0, (st) => st.door(1)),
    mk(54, { p: [201.6, 1.0, .5], dist: 4.2, yaw: -.75, dy: -.6, screen: [.5, .45], fov: 40 }, 'stairBase', Math.PI / 2),
    mk(59, { p: [202.0, 1.6, .7], dist: 3.0, yaw: .35, dy: .1, screen: [.45, .45], fov: 38 }, 'step3', Math.PI / 2),
    mk(64, { p: [198, 2.5, 6], dist: 9, yaw: Math.PI - .25, dy: -.6, screen: [.5, .5], fov: 45 }, 'doorOut', Math.PI),
    mk(69, { p: [201, 1.2, 0], dist: 9, yaw: -Math.PI / 2 + .35, dy: .3, screen: [.5, .55], fov: 42 }, 'center', Math.PI / 2),
  ];
}
