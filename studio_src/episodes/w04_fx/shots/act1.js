// FX sandbox test shots (not merged). Each test = 2 s shot; effect starts at shot start + .5 s.
export default function build(S) {
  const { V, fx } = S;
  const Z = S.chars.zed;
  const cam = (p, dist, yaw, dy, fov = 35, sy = .5) => S.glide({ p, dist, yaw, dy, screen: [.5, sy], fov }, { p, dist, yaw, dy, screen: [.5, sy], fov }, 0, 2);
  const std = cam([0, .8, 0], 4.6, .25, .4);
  const T0 = (i) => 2 * i + .5;
  const head = V(0, 1.31, .02);
  const tests = [
    // 0: impact composite (dust + shock + cracks)
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.dustPuff([0, 0, 0], t, T0(i), 1.2); fx.shockLines([0, 0, 0], t, T0(i)); fx.floorCracks([0, 0, 0], t, T0(i)); }],
    // 1: same later
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.dustPuff([0, 0, 0], t, T0(i), 1.2); fx.shockLines([0, 0, 0], t, T0(i)); fx.floorCracks([0, 0, 0], t, T0(i)); }],
    // 2: falling speed lines (world dir down), Zed lifted
    [cam([0, 1.3, 0], 4.2, .3, .2), (t, i) => { fx.contactShadow([0, 0, 0], 1, { lift: .6 }); fx.speedLines(V(0, -1, 0), t, 1, { center: [0, 1.4, 0] }); }, .6],
    // 3: radial focus lines
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.speedLines([1, 0], t, 1, { mode: 'radial', center: head, clear: .3 }); }],
    // 4: heavy sweat (bead/fall) 5: splash
    [cam([0, .9, 0], 3.2, .35, .1), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.sweatDrops(head, t, T0(i), true); }],
    [cam([0, .9, 0], 3.2, .35, .1), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.sweatDrops(head, t, T0(i), true); }],
    // 6: tunnel .5, 7: tunnel .85
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.tunnelVision(.5); }],
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.tunnelVision(.85); }],
    // 8: horse
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.horseSilhouette([0, 0, 0], 1); }],
    // 9: weight arrows
    [cam([0, 1.1, 0], 4.2, .25, .3), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.weightArrows([0, 1.78, 0], 1, { t }); }],
    // 10/11: plaster fall early / late
    [cam([0, 1.3, 0], 5.2, .25, .2), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.plasterFall([.2, 2.6, .1], t, T0(i)); }],
    [cam([0, 1.3, 0], 5.2, .25, .2), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.plasterFall([.2, 2.6, .1], t, T0(i)); }],
    // 12: heavy water slow-mo
    [cam([0, .9, 0], 3.4, .4, .1), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.heavyWater([.55, 1.3, .3], t, T0(i), { slow: .25 }); }],
    // 13: xray, 14: xray thick
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.xray(Z, 1, { t }); }],
    [std, (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.xray(Z, 1, { t, thick: 1 }); }],
    // 15: leaves + snow, 16: clock + fly-off sweat
    [cam([0, 1.3, -1], 5, .25, .2), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.seasonsParticles('leaves', t, { center: [-1, 1.6, -1.5] }); fx.seasonsParticles('snow', t, { center: [1.2, 1.6, -1.5] }); }],
    [cam([0, 1.3, -1], 4, .1, .1), (t, i) => { fx.contactShadow([0, 0, 0], 1); fx.timeLapseClock([.9, 1.8, -1.2], t, { speed: 2 }); fx.sweatDrops(head, t, T0(i) - .5, false); }],
  ];
  return tests.map(([rig, f, lift], i) => ({ start: 2 * i, name: 'fx' + i, fn(T, t) {
    S.use('A', t); Z.pose({ pos: [0, lift || 0, 0] }, t); f(t, i); S.lights.focus(V(0, 1, 0)); S.cam(rig, T); return { focus: V(0, 1, 0) }; } }));
}
