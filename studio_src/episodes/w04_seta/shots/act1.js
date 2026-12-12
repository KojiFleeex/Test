// SET_A preview shots (sandbox only). Each 4 s = one still.
export default function build(S) {
  const { V } = S; const A = S.sets.A;
  const sh = (i, p, cam, zed) => ({ start: i * 4, name: 'prev' + i, fn(T, t) {
    A.set(p); const st = S.use('A', t);
    if (zed) S.chars.zed.pose({ pos: zed.pos, rotY: zed.rotY || 0 }, t);
    const f = V(...cam.p); S.lights.focus(zed ? V(zed.pos[0], 1, zed.pos[2]) : f);
    S.cam(S.glide(cam, cam, 0, 1), T); return { focus: zed ? V(zed.pos[0], 1, zed.pos[2]) : f }; } });
  return [
    sh(0, { time: 'morning', bedSag: .8 }, { p: [-.4, 1.0, -.6], dist: 5.2, yaw: .45, dy: 1.1, screen: [.5, .5], fov: 40 }, { pos: [-.8, 0, -.4], rotY: .3 }),
    sh(1, { time: 'day', cracks: .6 }, { p: [.6, .8, 0], dist: 4.6, yaw: -.8, dy: .3, screen: [.5, .5], fov: 42 }, { pos: [.2, 0, .9], rotY: -.5 }),
    sh(2, { time: 'evening', pizzaOpen: 1, slice: 'plate', plateCrack: .5 }, { p: [0, 1.0, 0], dist: 4.4, yaw: 2.6, dy: .6, screen: [.5, .5], fov: 45 }, { pos: [.6, 0, .2], rotY: 2.6 }),
    sh(3, { time: 'night', cracks: 1, dust: .3 }, { p: [0, .3, 0], dist: 6.5, yaw: .3, dy: 5.5, screen: [.5, .5], fov: 45 }, { pos: [.8, 0, -.4] }),
    sh(4, { time: 'season', season: .95 }, { p: [.2, 1.4, -2], dist: 2.6, yaw: .35, dy: -.2, screen: [.5, .5], fov: 42 }, null),
    sh(5, { time: 'morning', bedSag: 1, ceilingDent: 1 }, { p: [-1.85, 1.8, -.9], dist: 2.6, yaw: 1.3, dy: -.9, screen: [.5, .4], fov: 55 }, null),
    sh(6, { time: 'day', pizzaOpen: 1, slice: 'plate', plateCrack: 1, water: .6 }, { p: [1.2, .75, .75], dist: 1.3, yaw: .3, dy: .5, screen: [.5, .5], fov: 38 }, null),
    sh(7, { time: 'season', season: .05, dust: .9 }, { p: [-.3, 1.0, -.5], dist: 5.0, yaw: -.4, dy: 1.2, screen: [.5, .5], fov: 42 }, { pos: [-1.85, .45, -.75], rotY: 0 }),
  ];
}
