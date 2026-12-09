// DEMO REEL (throwaway, OWNER: MG) — shows every text.js callout + mg.js insert at its script moment.
//  0.0 bedroom: '10G' slam, '# kg' counter 70->700, 'ZED 70 kg' 3D-anchored label      (S01/S02)
//  4.5 whip -> kgScale full (Zed vs horse)                                              (S02)
//  9.5 whip back -> bedroom 'DAY 1' typewriter + gMeter pip                              (S03/S04)
// 13.5 whip -> bloodColumn full                                                         (S04)
// 19.5 wipe -> gFacts full (pilot 9G, Stapp 46G, LIGHTS OUT, FANTASY stamp)             (S05)
// 27.0 street: fallRuler split + '1 m fall = 10 m'                                       (S06)
// 31.5 bedroom: WEEK 1 / MONTH 1 / MONTH 6 / YEAR 1 + '+ BONE DENSITY' + 'FRAGILE' stamp (S08..S15)
// 36.0 wolff full, 41.5 growthChart full, 47.0 astroVsZed full                          (S11/S15)
// 52.5 street: jumpCompare split, 57.5 gMeter 10 -> 1 full + '1G'                         (S19/S17)
export default [S => {
  const { fx, chars, sets, V, glide } = S; const zed = chars.zed, TX = fx.text, MG = fx.mg, A = sets.A, B = sets.B;
  const shots = [];
  const shot = (start, name, fn, o = {}) => shots.push({ start, name, fn, cut: true, ...o });
  const bedCam = glide({ p: [-.4, .95, .9], dist: 4.2, yaw: .35, dy: .35, screen: [.5, .5], fov: 38 }, { p: [-.4, .95, .9], dist: 3.7, yaw: .25, dy: .35, screen: [.5, .5], fov: 38 }, 0, 6);
  const bed = (t, T, p = {}) => { A.set({ time: 'morning' }); S.use('A', t); const r = zed.pose(Object.assign({ pose: 'stand', pos: [-.4, 0, .9], rotY: .3 }, p), t);
    fx.contactShadow([-.4, 0, .9], 1); S.lights.focus(r.head); S.cam(bedCam, T); return r; };
  const street = (t, T, rig) => { S.use('B', t); const o = B.origin; const r = zed.pose({ pose: 'stand', pos: [o.x - 2, 0, -.2], rotY: .2 }, t);
    fx.contactShadow([o.x - 2, 0, -.2], 1); S.lights.focus(r.head); S.cam(rig, T); return r; };
  const stRig = glide({ p: [198, 1, -.2], dist: 5.2, yaw: .45, dy: .4, screen: [.2, .5], fov: 40 }, { p: [198, 1, -.2], dist: 4.8, yaw: .4, dy: .4, screen: [.2, .5], fov: 40 }, 0, 6);
  const stRigL = glide({ p: [198, 1, -.2], dist: 5.2, yaw: -.35, dy: .4, screen: [.8, .5], fov: 40 }, { p: [198, 1, -.2], dist: 4.8, yaw: -.3, dy: .4, screen: [.8, .5], fov: 40 }, 0, 6);

  // 0.0 bedroom callouts
  shot(0, 'callouts', (T, t) => { const r = bed(t, T, { expr: 'panic', eyes: 'wide', mouth: 'O' });
    const h = TX.callout('10G', T - .3, 4.0, { in: 'slam', size: 250, at: [.24, .2] }).hit;
    TX.callout('# kg', T - 1.1, 3.2, { in: 'count', count: { from: 70, to: 700, dur: 1.2 }, style: 'white', size: 170, at: [.74, .2], hold: 'shake' });
    TX.callout('ZED  70 kg', T - .1, 4.2, { anchor: r.head.clone().add(V(.3, -.05, .1)), style: 'tag', size: 56, offset: [330, 60], out: 'fade' });
    if (h != null) S.cam(bedCam, T, S.impact(T, .3 + h, .012));
    return { focus: r.head.clone() }; });
  // 4.5 kg scale (full, whip in/out)
  shot(4.5, 'kgScale', (T, t) => { bed(t, T + 4.5); MG.kgScale(T, 5.0, { trans: 'whip' }); return {}; });   // insert's own whip in/out
  // 9.5 bedroom DAY 1 + pip gauge
  shot(9.5, 'day1_pip', (T, t) => { const r = bed(t, T, { pose: 'knees_buckle', buckle: .7, expr: 'pain', sweat: .8 }); MG.whip(T);
    TX.callout('DAY 1', T - .3, 3.6, { in: 'type', style: 'white', size: 130, at: [.03, .12], align: 'left', tilt: [0, -8, -2] });
    MG.gMeter(T - .8, 3.3, { layout: 'pip', corner: 'tr', title: false, a: .3, b: 1.2 }); return { focus: r.head.clone() }; });
  // 13.5 blood column
  shot(13.5, 'blood', (T, t) => { bed(t, T + 4); MG.whip(T); MG.bloodColumn(T - .05, 6.05, { trans: 'cut' });
    TX.callout('10x PRESSURE', T - 2.6, 3.2, { in: 'slam', style: 'red', size: 110, at: [.5, .9] }); return {}; });
  // 19.5 G facts (wipe)
  shot(19.5, 'gfacts', (T, t) => { bed(t, T + 4); MG.wipe(T); MG.gFacts(T - .05, 7.6, { trans: 'cut', t2: 1.2, t3: 2.8, t4: 4.4 });
    MG.wipe(T - 7.5); return {}; });
  // 27.0 street fall ruler split
  shot(27.0, 'fall_split', (T, t) => { const r = street(t, T, stRig);
    MG.fallRuler(T - .2, 4.4, { layout: 'split', side: 'right' });
    TX.callout('1 m fall = {r:10 m}', T - 1.6, 2.9, { in: 'pop', size: 104, at: [.27, .86] }); return { focus: r.head.clone() }; });
  // 31.5 time stamps + fantasy tags
  shot(31.5, 'stamps', (T, t) => { const r = bed(t, T, { pose: 'flex', expr: 'happy', mouth: 'W' });
    ['WEEK 1', 'MONTH 1', 'MONTH 6', 'YEAR 1'].forEach((s, i) => TX.callout(s, T - i * 1.1, 1.1, { in: i % 2 ? 'whip' : 'type', out: i === 3 ? 'pop' : 'none', style: 'white', size: 120, at: [.03, .12], align: 'left', tilt: [0, -8, -2] }));
    TX.callout('+ BONE DENSITY', T - .6, 3.6, { in: 'wiggle', style: 'green', size: 92, at: [.78, .52], sub: 'FANTASY' });
    TX.callout('FRAGILE', T - 2.2, 2.2, { in: 'stamp', style: 'stamp', size: 120, at: [.74, .72], tilt: [0, 0, -12] });
    return { focus: r.head.clone() }; });
  // 36.0 wolff, 41.5 growth chart, 47.0 astronaut vs zed (full)
  shot(36.0, 'wolff', (T, t) => { bed(t, T + 4); MG.whip(T); MG.wolff(T - .05, 5.55, { trans: 'cut' }); MG.whip(T - 5.5, { dir: -1 }); return {}; });
  shot(41.5, 'growth', (T, t) => { bed(t, T + 4); MG.growthChart(T, 5.5, { trans: 'cut' }); MG.whip(T - 5.5); return {}; });
  shot(47.0, 'astro', (T, t) => { bed(t, T + 4); MG.astroVsZed(T, 5.5, { trans: 'cut' }); return {}; });
  // 52.5 jump compare split (street on the right)
  shot(52.5, 'jump_split', (T, t) => { const r = street(t, T, stRigL); MG.whip(T);
    MG.jumpCompare(T - .1, 4.9, { layout: 'split', side: 'left' });
    TX.callout('0.5 m → {y:5 m}', T - 1.5, 3.4, { in: 'pop', style: 'white', size: 100, at: [.76, .14] }); return { focus: r.head.clone() }; });
  // 57.5 gauge 10 -> 1
  shot(57.5, 'gauge_down', (T, t) => { bed(t, T + 4); MG.whip(T); MG.gMeter(T - .05, 4.5, { from: 10, to: 1, a: .6, b: 1.8, trans: 'cut', marks: [{ v: 9, label: 'PILOTS BLACK OUT', plate: '#c81e33' }] });
    TX.callout('1G', T - 1.9, 2.5, { in: 'slam', size: 220, style: 'cyan', at: [.82, .78] }); return {}; });
  return shots;
}];
