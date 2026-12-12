// SANDBOX TEST act 3 (SET_BC): lab set preview shots with stub figures as size reference. Not for merge.
export default function build(S) {
  const { V } = S;
  const mk = (start, A, setup) => {
    const rig = S.glide(A, Object.assign({}, A, { dist: A.dist * .97 }), 0, 5);
    return { start, fx: 'night', name: 'testC' + start, fn(T, t) {
      const st = S.use('C', t); const a = st.anchors;
      const n = a.nutmegSpot; S.chars.nutmeg.pose({ pos: [n.x, 0, n.z] }, t);
      const f = setup ? setup(st, t) : null;
      const z = (f && f.zed) || a.zedEntry; S.chars.zed.pose({ pos: [z.x, z.y, z.z], rotY: (f && f.rotY) || -Math.PI / 2 }, t);
      const foc = V(...A.p); S.lights.focus(foc); S.cam(rig, T); return { focus: foc }; } };
  };
  return [
    mk(90.4, { p: [400, 1.8, -1.5], dist: 12.5, yaw: .35, dy: 1.6, screen: [.5, .5], fov: 45 }, (st) => { st.spin = 1.2; return { zed: st.anchors.centrifuge.clone().add(V(2.5, 0, 3.2)), rotY: 0 }; }),
    mk(96, { p: [401.9, 1.45, -1.32], dist: 1.7, yaw: .25, dy: .15, screen: [.5, .5], fov: 35 }, (st, t) => { st.dial(7.3); }),
    mk(101, { p: [400.4, 1.6, 1.6], dist: 3.4, yaw: -.5, dy: .4, screen: [.5, .5], fov: 38 }, (st, t) => { const h = st.anchors.holoTop; S.chars.body.pose({ pos: [h.x, h.y, h.z] }, t); return { zed: V(399.2, 0, 2.6), rotY: .5 }; }),
    mk(106, { p: [404.2, 1.9, -5.9], dist: 4.2, yaw: -.55, dy: -.3, screen: [.5, .5], fov: 40 }, (st) => { st.board(2.6); return { zed: V(400, 0, 5), rotY: 0 }; }),
    mk(111, { p: [396.8, 1.5, -1.6], dist: 6, yaw: .3, dy: -.5, screen: [.5, .45], fov: 42 }, (st, t) => { st.board(3); st.centrifuge(t * 7, 7); return { zed: V(398.6, 0, 1.2), rotY: -.6 }; }),
    mk(116, { p: [401, 1.4, 1.5], dist: 9, yaw: Math.PI - .55, dy: .8, screen: [.5, .5], fov: 45 }, (st) => { st.labDoor(1); st.lights(.35); st.dial(1); return { rotY: Math.PI / 2 }; }),
  ];
}
