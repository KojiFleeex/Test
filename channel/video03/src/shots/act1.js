import upgradeVoid from '../sets/inside.js';   // P1: real inside-Zed set for Body cutaways
// ACT 1 — S01..S08 (VO lines 1-18) — OWNER: ACT1. Contract: build(S) -> [ { start, name, fx, fn(T, t) } ].
// All times from S.Ls / S.Le / S.W / S.gap (vo_lines.json + words.json). Act 1 ends at S.gap(18) = ACT2's first cut.
// Continuity out (S08 end): kitchen, morning, kitchenSag .6, Zed crawling on the kitchen floor at the waffle (WEEK 1),
// Mom at the stove. Extras owned here: a glowing shockwave ring (S02) parented to the town group, hidden every frame by
// wrapping S.fx.reset (so it never leaks into other shots).
export default function build(S) {
  upgradeVoid(S);
  const { V, sets: { H, T, V: VS }, chars: { zed, body, mom, pete }, fx, cue, THREE } = S;
  const TX = fx.text, MG = fx.mg, PI = Math.PI;
  const { Ls, Le, W, gap, seg, SS, L } = S;
  const h = (x, y, z) => [600 + x, y, -15 + z], hv = (x, y, z) => V(600 + x, y, -15 + z);   // house-local -> world
  const tw = (x, y, z) => [600 + x, y, z];                                                   // town-local -> world
  const FU = 3.4, FG = .45;
  const ease = S.ease;
  // P2 strain bump: 0 -> 1 eased (ease-out rise with ~10 % overshoot), trembling hold, ease-in fall with a small rebound
  const strainBump = (a, dur) => { const u = a / dur; if (u <= 0 || u >= 1.25) return 0;
    if (u < .35) { const x = u / .35; return 1 - Math.exp(-5 * x) * Math.cos(7.5 * x); }
    if (u < .7) return 1 + .035 * Math.sin(a * 55) - .08 * (u - .35);
    if (u < 1) { const x = (u - .7) / .3; return (1 - .08 * .35) * (1 - x * x * x); }
    const x = (u - 1) / .25; return .12 * Math.sin(PI * x) * (1 - x); };
  const crawlPh = (dist, dense = 0, sag = 0) => dist / (.42 * .85 * (1 + .38 * dense + .05 * sag));   // P1: zed crawl stride (R3 gait) in world m
  const out = x => 1 - Math.pow(1 - S.clamp(x), 3);

  // ---------- shockwave ring (S02): glowing wall + flat ground ring, radius = damage front ----------
  const ringTex = S.core.canvasTex(8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.55, 'rgba(160,240,255,.35)'); gr.addColorStop(.92, 'rgba(230,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); });
  const wave = new THREE.Group(); T.group.add(wave); wave.visible = false;
  const wallM = new THREE.MeshBasicMaterial({ map: ringTex, color: '#9ff4ff', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1, true), wallM); wall.position.y = .5; wave.add(wall);
  const flatM = new THREE.MeshBasicMaterial({ color: '#e8ffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const flat = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 96), flatM); flat.rotation.x = -PI / 2; flat.position.y = .15; wave.add(flat);
  for (const m of [wall, flat]) { m.userData.noOutline = true; m.userData.outline = false; m.castShadow = m.receiveShadow = false; }
  const reset0 = fx.reset; fx.reset = (...a) => { wave.visible = false; return reset0(...a); };
  const showWave = (R, k) => { wave.visible = true; wave.position.set(0, 0, -15); wave.scale.set(R, 1, R); wall.scale.y = 7 * (1 - .5 * k); wallM.opacity = 1 - k; flatM.opacity = 1 - k; };

  // ---------- helpers ----------
  const shots = [];
  const add = (start, name, fxp, make) => shots.push({ start, name, fx: fxp, make });
  const zshadow = (p, s = 1, o) => fx.contactShadow(p, s, o);
  const bedTopAt = z => H.mattTop(2, z);
  const lieBed = (t, p = {}) => zed.pose(Object.assign({ pos: h(2, bedTopAt(-2.1) - .02, -1.95), pose: 'lie_back', rotY: 0 }, p), t);
  const bodyAt = VS.anchors.centre, bpos = [bodyAt.x, 0, bodyAt.z];

  // ===================== S01 (line 1) bedroom, night: crane down onto sleeping Zed =====================
  add(0, 'S01 meet zed', 'night', d => {
    const rig = S.keys([[0, { pos: h(1.0, 3.5, 8.8), look: h(1.5, 3.4, -1), fov: 54 }], [d * .55, { pos: h(2.6, 4.9, 4.6), look: h(2.0, 4.0, -2.4), fov: 44 }],
      [d + .4, { pos: h(3.0, 5.0, 1.0), look: h(2.0, 3.95, -2.7), fov: 42 }]]);
    return (Tm, t) => {
      H.set({ time: 'night', view: 'cutaway', lamps: .45 });
      S.use('H', t, { mood: { exp: 1.15 } });
      const nerv = seg(t, W(1, 'Okay'), W(1, 'Okay') + .25);
      const snore = .5 + .5 * Math.sin(t * 2.6);
      const r = lieBed(t, { eyes: nerv > 0 ? (nerv < 1 ? 'half' : 'wide') : 'closed', expr: nerv > 0 ? 'panic' : 'neutral', mouth: nerv > 0 ? 'W' : (snore > .6 ? 'O' : 'S'),
        sweat: nerv, gaze: [.4, .3], blink: false });
      const head = r.head.clone();
      if (nerv > 0) fx.sweatDrops(head, t, W(1, 'Okay') + .1, false, { r: .3, count: 3, floorY: bedTopAt(-2.4) });
      TX.callout('ZED  {y:70 kg}', t - W(1, 'Seventy'), Le(1) - W(1, 'Seventy') + .3, { anchor: head.clone().add(V(0, .25, 0)), style: 'tag', size: 62, offset: [300, -150], out: 'fade' });
      if (t > W(1, 'mostly')) TX.callout('mostly {r:nerves}', t - W(1, 'mostly'), Le(1) - W(1, 'mostly') + .4, { style: 'white', size: 70, at: [.72, .74], in: 'drop', hold: 'wiggle', tilt: [0, 0, -4] });
      if (nerv <= 0) TX.callout('Z Z Z', t, gap(1), { style: 'cyan', size: 56, anchor: head.clone().add(V(0, .4 + .08 * Math.sin(t * 2.6), 0)), offset: [-120, -110], leader: false, hold: 'wiggle', in: 'pop' });
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head, fx: { dof: { farK: .28, nearK: .8, maxBlur: 8 } } };   // P1: softer DOF on the opener
    };
  });

  // ===================== S02 (line 2) shockwave over town -> whip into bedroom -> kg scale =====================
  const s02a = gap(1), s02b = W(2, 'Zed') - .15, s02c = W(2, "That's") - .1;
  add(s02a, 'S02a shockwave', 'night', d => {
    const rig = S.orbit({ c: tw(2, 0, -13), r: [46, 34], a0: .55, a1: .05, h0: 26, h1: 14, t0: 0, t1: d + .3, fov: 42, look: [0, 2, 0] });
    const tA = W(2, 'gravity'), tHit = W(2, 'ten');
    return (Tm, t) => {
      const k = seg(t, tA - .2, s02b + .2), R = 4 + 110 * out(k);
      T.set({ time: 'night', g10: 1, front: R, lean: Math.max(0, 1 - Math.abs(k - .35) * 2.2), shadowR: 60 });
      H.set({ time: 'night', view: 'exterior' });
      S.use('T', t);
      showWave(R, k);
      const c = V(...tw(0, 0, -15));
      fx.speedLines(V(0, -1, 0), t, .5 + .5 * seg(t, tHit - .1, tHit + .2), { mode: 'radial', center: c, clear: .3 });
      const hit = TX.callout('10G', t - (tHit - .15), s02b - tHit + .3, { in: 'slam', size: 260, at: [.5, .22] }).hit || 0;
      S.flash(t, [tHit - .15 + hit]); S.sfx('bass_hit', tHit - .15 + hit); S.sfx('whoosh_big', tA - .2);
      S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tHit - .15 + hit, .014)); return { focus: c, fx: T.fxWide };
    };
  });
  add(s02b, 'S02b 700 kg', 'night', d => {
    const rig = S.keys([[0, { pos: h(2.4, 5.5, 3.2), look: h(2, 4.1, -2.4), fov: 56 }], [.35, { pos: h(2.9, 5.0, .4), look: h(2.0, 3.85, -2.7), fov: 44 }],
      [d + .3, { pos: h(3.3, 4.6, .1), look: h(2.0, 3.8, -2.8), fov: 42 }]]);
    const tK = W(2, 'seven');
    return (Tm, t) => {
      const sag = seg(t, s02b, s02b + .35);
      H.set({ time: 'night', view: 'cutaway', lamps: .25, bedSag: sag });
      S.use('H', t);
      const r = lieBed(t, { eyes: 'wide', expr: 'panic', sag, dense: .4 * sag, mouth: 'O', hit: s02b + .3, tremble: .4 });
      const head = r.head.clone();
      fx.weightArrows(head.clone().add(V(0, .55, 0)), seg(t, s02b + .05, s02b + .3), { t, count: 3 });
      fx.speedLines([0, -1], t, 1 - seg(Tm, .2, .6));
      MG.whip(Tm, { dir: 1 });
      TX.callout('# kg', t - (tK - .2), s02c - tK + .3, { in: 'count', count: { from: 70, to: 700, dur: 1.2 }, style: 'white', size: 190, at: [.73, .22], hold: 'shake' });
      S.sfx('mattress_creak', s02b + .25); for (let i = 0; i < 6; i++) S.sfx('counter_click', tK - .2 + .12 + i * .19, -6 + i * 1.2);   // P2: tick per roll
      S.lights.focus(head); S.cam(rig, Tm, S.impact(t, s02b + .3, .012)); return { focus: head };
    };
  });
  add(s02c, 'S02c horse scale', 'night', d => (Tm, t) => {
    H.set({ time: 'night', view: 'cutaway', bedSag: 1 }); S.use('H', t);
    lieBed(t, { eyes: 'wide', sag: 1 }); S.cam(S.move({ pos: h(3.3, 4.6, .1), look: h(2, 3.8, -2.8), fov: 42 }, { pos: h(3.3, 4.5, -.2), look: h(2, 3.8, -2.8), fov: 42 }, 0, d), Tm);
    MG.kgScale(Tm, d, { left: 'zed', right: 'horse', from: 70, to: 700, a: .45, b: 1.6, badge: '= 1 HORSE', title: 'ZED AT 10G' });
    if (t > W(2, 'grumpy')) TX.callout('(GRUMPY)', t - W(2, 'grumpy'), d - (W(2, 'grumpy') - s02c), { style: 'stamp', size: 90, at: [.5, .86], in: 'stamp', z: 30 });
    return { focus: hv(2, 3.9, -2.6) };
  });

  // ===================== S03 (line 3) DAY 1: pinned to the mattress, top-down -> low hero =====================
  add(gap(2), 'S03 pillow', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(2.05, 6.0, -2.55), look: h(2.0, 3.8, -2.75), fov: 46 }], [d * .45, { pos: h(3.0, 5.4, -.9), look: h(2.0, 3.85, -2.7), fov: 46 }],
      [d + .3, { pos: h(3.1, 4.4, -1.0), look: h(2.0, 4.05, -2.9), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 });
      S.use('H', t);
      const r = lieBed(t, { eyes: 'wide', expr: 'pain', sag: .8, dense: .28, mouth: cue.mouth(t, 'zed', 'X'), tremble: .6, sweat: .8, gaze: [0, .6] });
      const head = r.head.clone();
      fx.sweatDrops(head, t, Ls(3) - .2, true, { floorY: H.mattTop(2, -3), r: .3, count: 4 });
      if (Tm < d * .5) fx.weightArrows(head.clone().add(V(0, .5, .3)), 1, { t, count: 2, size: .8 });
      TX.callout('DAY 1', Tm - .45, d, { in: 'type', at: [.05, .12], align: 'left', size: 120 });
      S.sfx('mattress_creak', Ls(3) + .1);
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });

  // ===================== S04 (lines 4-5) x-ray dolly into Zed -> The Body pumping uphill =====================
  const s04b = Ls(4) + .9, s04c = W(4, 'Who') - .1;
  add(gap(3), 'S04a xray', 'interiorWarm', d => {
    const rig = S.move({ pos: h(3.2, 4.4, -.9), look: h(2, 3.95, -2.6), fov: 44 }, { pos: h(2.15, 4.35, -2.35), look: h(2, 3.95, -2.75), fov: 40 }, 0, d + .1, ease.inCubic);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      lieBed(t, { eyes: 'squeeze', expr: 'pain', sag: .8, dense: .28, tremble: .5, sweat: .8 });
      fx.xray(zed, .2 + 1.05 * S.SS(S.clamp(Tm / (d * .85))), { t, screen: .7 * S.SS(S.clamp(Tm / .5)) });   // P2: eased scan-in
      const chest = zed.rig.upper.getWorldPosition(V(0, 0, 0));
      fx.speedLines(chest, t, seg(Tm, d * .5, d), { mode: 'radial', center: chest, clear: .2 });
      S.sfx('heartbeat_fast', gap(3));
      S.lights.focus(chest); S.cam(rig, Tm); return { focus: chest };
    };
  });
  add(s04b, 'S04b body pumps', 'interiorWarm', d => {
    const c = bpos;
    const rig = S.orbit({ c, r: [2.3, 2.0], a0: -.55, a1: -.2, h0: .55, h1: .4, t0: 0, t1: d + .3, fov: 40, look: [.35, .3, 0] });
    return (Tm, t) => {
      S.use('V', t); VS.chute(1.15, 1);
      body.pose({ pos: c, rotY: 1.15, push: true, pushT: t - s04b, sweat: 1, eyes: 'wide', brow: 'worried', mouth: cue.mouth(t, 'body', 'W'), gT: Tm }, t);
      const hd = V(c[0], .45, c[2]);
      fx.sweatDrops(hd, t, s04b + .2, false, { r: .2, count: 3, floorY: 0 });
      MG.gMeter(Tm - .3, d - .2, { layout: 'pip', corner: 'tr', from: 1, to: 10, a: W(4, 'Ten') - s04b - .3, b: W(4, 'Ten') - s04b + .9, title: 'BLOOD WEIGHT', unit: 'G' });
      TX.callout('{r:10x} PRESSURE', t - W(4, 'Ten'), s04c - W(4, 'Ten') + .2, { in: 'slam', size: 130, at: [.3, .82], hold: 'shake' });
      if (t > W(4, 'Ten')) VS.alarm(.6, t);
      S.lights.focus(hd); S.cam(rig, Tm, S.impact(t, W(4, 'heavier'), .008)); return { focus: hd };
    };
  });
  add(s04c, 'S04c manager', 'interiorWarm', d => {
    const c = bpos, tM = W(5, 'manager');
    const rig = S.glide({ p: [c[0], .32, c[2]], dist: 2.4, yaw: .15, dy: .1, screen: [.5, .55], fov: 38 }, { dist: 1.25, yaw: .05 }, 0, Ls(5) - s04c + .4);
    return (Tm, t) => {
      S.use('V', t);
      const panic = t > Ls(5);
      if (!panic) VS.chute(1.1, 1);
      const al = VS.alarm(panic ? 1 : .6, t);
      body.pose({ pos: c, rotY: panic ? 0 : 1.1, panic, push: !panic, pushT: t - s04b, sweat: 1, eyes: 'wide', brow: panic ? 'angry' : 'worried', mouth: cue.mouth(t, 'body', 'W'), gT: t - Ls(5) }, t);
      const hd = V(c[0], .35, c[2]);
      let hit = 0;
      if (t > tM - .1) hit = TX.callout('MANAGER!', t - (tM - .1), d - (tM - .1 - s04c), { in: 'slam', style: 'red', size: 170, at: [.5, .24], hold: 'shake' }).hit || 0;
      const tHit = tM - .1 + hit;
      if (t > tM - .1) { S.flash(t, [tHit]); fx.shockLines(V(c[0], 0, c[2]), t, tHit, { size: .6, burst: true, rays: true, color: '#ffe060' }); }
      S.sfx('bass_hit', tHit); S.sfx('ui_blip', Ls(5));
      S.lights.focus(hd); S.cam(rig, Tm, t > tM - .1 ? S.impact(t, tHit, .03) : null);
      return { focus: hd, fx: { tint: [1, 1 - .25 * al, 1 - .25 * al] } };
    };
  });

  // ===================== S05 (lines 6-7) P1: short MGs with constant motion, split with acting =====================
  // a  split: Body heaves the drop up the chute (3D, left) | blood-column MG (right), ≤3 s
  // a2 3D: TEN G — the drop swells x10 and flattens Body, alarms
  // b  Zed blacks out (tunnel) -> split: Zed dazed in bed (left) | pilot card with flying jet (right)
  // c  Stapp card full, zooming + sled racing across (≤4 s)
  const s05a2 = W(6, 'times') - .1, s05b = W(6, 'lights') - .1, s05c = W(6, 'Pilots') - .15, s05c2 = W(6, 'Stapp') - .15, s05d = W(7, 'Real') - .1;
  add(gap(5), 'S05a blood column split', 'interiorWarm', d => {
    const rig = S.glide({ p: [bpos[0], .35, bpos[2]], dist: 2.6, yaw: -.9, dy: .35, screen: [.25, .55], fov: 40 }, { dist: 2.1, yaw: -.55, dy: .25 }, 0, d + .3);
    return (Tm, t) => {
      S.use('V', t); VS.chute(.7, 1);
      body.pose({ pos: bpos, rotY: .7, push: true, pushT: t - gap(5) + 2, sweat: 1, eyes: 'half', brow: 'angry', gT: 1 }, t);
      const hd = V(bpos[0], .4, bpos[2]);
      MG.bloodColumn(Tm, d + .25, { layout: 'split', side: 'right', g0: 1, g1: 10, a: W(6, 'Ten') - gap(5) - .15, b: d - .05, trans: 'pop' });   // P2: ramp across 'Ten G, ten times'
      TX.callout('30 cm', t - W(6, 'thirty'), W(6, 'Ten') - W(6, 'thirty') + .2, { style: 'tag', size: 64, at: [.25, .86], z: 30 });
      S.sfx('heartbeat_fast', gap(5));
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(s05a2, 'S05a2 ten g drop', 'interiorWarm', d => {
    const tX = W(6, 'times');
    const rig = S.keys([[0, { pos: [bpos[0] + 1.6, .9, bpos[2] + 2.2], look: [bpos[0], .35, bpos[2]], fov: 40 }], [d + .3, { pos: [bpos[0] + .7, .55, bpos[2] + 1.45], look: [bpos[0], .4, bpos[2]], fov: 40 }]]);
    return (Tm, t) => {
      S.use('V', t); VS.chute(-.95, 1);
      const sw = S.clamp((t - tX + .1) / .35), grow = sw <= 0 ? 0 : 1 - Math.exp(-6 * sw) * Math.cos(11 * sw);
      body.pose({ pos: bpos, rotY: -.95, push: true, pushT: t - gap(5) + 2, sweat: 1, eyes: grow > .3 ? 'wide' : 'half', brow: 'worried', mouth: grow > .3 ? 'W' : 'O', gT: 1, lean: .25 * grow }, t);
      const blk = body.rig.block, sc = .66 * (1 + 1.1 * grow); blk.scale.setScalar(sc); blk.position.z += .2 * grow;
      body.rig.body.scale.set(1 + .18 * grow, 1 - .22 * grow, 1 + .18 * grow);
      const al = VS.alarm(S.clamp(sw * 2), t), hd = V(bpos[0], .35, bpos[2]);
      fx.speedLines([0, -1], t, .8 * grow * (1 - S.clamp((t - tX - .4) / .4)));
      fx.dustPuff([bpos[0] + .2, 0, bpos[2] + .3], t, tX + .05, .5);
      const hit = TX.callout('BLOOD {r:x10}', t - (tX - .1), d - (tX - .1 - s05a2) + .1, { in: 'slam', size: 170, at: [.66, .2], hold: 'shake' }).hit || 0;
      TX.callout('10G', Tm - .02, d, { style: 'red', size: 120, at: [.12, .14], in: 'pop', hold: 'shake' });
      S.flash(t, [tX - .1 + hit]); S.sfx('thud_heavy', tX - .1 + hit); S.sfx('ui_blip', s05a2);
      S.lights.focus(hd); S.cam(rig, Tm, S.impact(t, tX - .1 + hit, .02));
      body.rig.body.updateMatrixWorld(true);
      return { focus: hd, fx: { tint: [1, 1 - .3 * al, 1 - .3 * al] } };
    };
  });
  add(s05b, 'S05b lights out + pilots', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(2.45, 4.75, -1.15), look: h(2, 3.95, -2.9), fov: 38 }], [s05c - s05b + .1, { pos: h(2.3, 4.5, -1.7), look: h(2, 3.95, -2.95), fov: 36 }],
      [d + .3, { pos: h(3.3, 4.55, -1.9), look: h(2.55, 3.95, -2.75), fov: 40 }]]);
    const tP = s05c - s05b;
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const k = seg(Tm, .05, tP), rec = seg(Tm, tP, tP + .6);
      const r = lieBed(t, { eyes: k > .5 && rec < .5 ? 'glazed' : rec > .5 ? 'half' : 'tunnel', sag: 1, dense: .5, mouth: rec > .5 ? 'O' : 'O', tremble: .3 + .2 * rec, gaze: [Math.sin(t * 5) * .6, Math.cos(t * 5) * .4] });
      const head = r.head.clone();
      fx.tunnelVision(.86 * ease.inCubic(k) * (1 - .55 * rec) + (rec > 0 ? .12 * Math.sin(t * 4) ** 2 : 0));
      if (Tm < tP + .1) TX.callout('LIGHTS OUT', Tm - .05, tP + .2, { in: 'slam', style: 'red', size: 150, at: [.5, .78], z: 30 });
      if (rec > 0) { TX.callout('@  @', t - s05c - .3, d - tP, { style: 'yellow', size: 54, anchor: head.clone().add(V(0, .35, 0)), offset: [-40, -90], leader: false, hold: 'wiggle', in: 'pop' });
        fx.sweatDrops(head, t, s05c + .3, false, { r: .3, count: 3, floorY: bedTopAt(-2.4) }); }
      MG.factCard(Tm - tP, d - tP + .2, { kind: 'pilot', layout: 'split', side: 'right', trans: 'pop', zoom: 1.02 + .06 * S.clamp((Tm - tP) / 3) });
      S.sfx('tinnitus', s05b); S.sfx('whoosh', s05c + .3);
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  add(s05c2, 'S05c stapp', 'interiorWarm', d => (Tm, t) => {
    S.use(null, t);
    MG.factCard(Tm, d + .2, { kind: 'stapp', trans: 'wipe', zoom: 1.0 + .14 * S.clamp(Tm / d), focus: [960 - 60 * S.clamp(Tm / d), 540 + 30 * S.clamp(Tm / d)], race: true });
    S.sfx('rocket_rumble', W(6, 'Stapp'));
    return {};
  });
  add(s05d, 'S05d zed adapts', 'interiorWarm', d => {
    const tC = W(7, 'cheat'), tA = W(7, 'adapts');
    const rig = S.keys([[0, { pos: h(2.0, 6.0, -2.4), look: h(2.0, 3.8, -2.7), fov: 46 }], [d + .3, { pos: h(3.4, 4.9, -2.4), look: h(2.0, 4.0, -2.95), fov: 42 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const toast = t < tC, k = seg(t, tA - .1, tA + .35);
      const r = lieBed(t, toast ? { eyes: 'glazed', sag: 1, dense: .5, mouth: 'O' } :
        { pose: 'thumbs_up', eyes: k > .5 ? 'open' : 'half', expr: k > .5 ? 'happy' : 'neutral', mouth: k > .5 ? 'W' : 'S', sag: 1 - .4 * k, dense: .5, thumb: 1 });
      const head = r.head.clone();
      if (toast) { /* P2: eased tunnel, no ring jump */ fx.tunnelVision(.55 * S.SS(seg(Tm, 0, .35)) * (1 - S.SS(seg(t, tC - .3, tC)))); TX.callout('ZED = {o:TOAST}', t - W(7, 'toast') + .1, tC - W(7, 'toast') + .2, { style: 'white', size: 120, at: [.5, .2] }); }
      else {
        const hit = TX.callout('FANTASY', t - tC, d - (tC - s05d), { style: 'stamp', in: 'stamp', size: 104, at: [.16, .07], tilt: [0, 0, -10] }).hit || 0;
        TX.callout('OUR FANTASY: {g:ZED ADAPTS}', t - (tA - .1), d - (tA - .1 - s05d), { style: 'white', size: 80, at: [.5, .86], in: 'pop' });
        S.flash(t, [tC + hit]); S.sfx('thud_heavy', tC + hit); S.sfx('sparkle', tA);
        fx.shockLines(head, t, tA, { size: .5, burst: true, rays: true, color: '#ffe060' });
      }
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });

  // ===================== S06 (lines 8-11) Breakfast call, can't lift head, bed snaps, Body =====================
  add(gap(7), 'S06a breakfast', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(.4, 2.1, 8.5), look: h(2.0, 1.3, -2.4), fov: 40 }], [d + .3, { pos: h(2.8, 7.4, 9.5), look: h(2.0, 3.8, -2.2), fov: 38 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway', bedSag: 1, kitchenSag: .5 }); S.use('H', t);
      const sf = H.anchors.stoveFront;
      mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: PI - .5, pose: { cook: .4, talk: .6 }, mouth: cue.mouth(t, 'mom'), expr: 'happy', sag: .25 }, t);
      lieBed(t, { eyes: 'half', sag: 1, dense: .5, mouth: 'S', tremble: .3 });
      if (t > Ls(8)) TX.callout('"Breakfast, sweetie!"', t - Ls(8), Le(8) - Ls(8) + .5, { style: 'pink', size: 76, at: [.3, .84], in: 'pop' });
      const c = hv(2.1, 2.6, -1.5); S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  add(gap(8), "S06b can't lift head", 'interiorWarm', d => {
    const rig = S.glide({ p: h(2.0, 3.95, -2.9), dist: 2.4, yaw: .6, dy: .55, screen: [.45, .5], fov: 40 }, { dist: 2.0, yaw: .35, dy: .45 }, 0, d + .3);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const ws = ["Can't", 'lift', 'head'].map(w => W(9, w));
      let up = 0; for (const w of ws) up = Math.max(up, strainBump(t - w + .15, .85) * .22);   // P2: eased rise + overshoot, quivering hold, gravity drop + bounce
      const r = lieBed(t, { pose: 'strain_up', strainMode: 'bed', up, eyes: 'squeeze', expr: 'pain', sag: .9, dense: .4, mouth: cue.mouth(t, 'zed', 'X'), tremble: .8, sweat: 1 });
      const head = r.head.clone();
      fx.sweatDrops(head, t, Ls(9), true, { floorY: H.mattTop(2, -3), r: .3, count: 4, seed: 2 });
      TX.callout('HEAD = {r:50 kg}', t - W(9, 'head'), Le(9) - W(9, 'head') + .5, { style: 'tag', size: 64, anchor: head, offset: [-320, -140] });
      S.sfx('strain', Ls(9));
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  const tSnap = gap(9) + .25, tLand = tSnap + .5;
  add(gap(9), 'S06c bed snaps', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(4.6, 5.2, 1.6), look: h(2.0, 3.8, -1.9), fov: 46 }], [d + .3, { pos: h(4.0, 4.9, .9), look: h(2.0, 3.75, -1.6), fov: 44 }]]);
    return (Tm, t) => {
      const brk = seg(t, tSnap, tSnap + .25);
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1, bedBreak: brk, floorCrack: seg(t, tLand, tLand + .15) });
      S.use('H', t);
      // Zed lies on the bed, the bed snaps, he slides off the foot end and lands flat on the floor (head over the crack)
      // P1: anticipation (bed dips, Zed tips toward the foot end + 'uh-oh' beat) -> accelerating fall (gravity) with a roll arc -> impact
      const k = seg(t, tSnap + .1, tLand), fallen = t >= tLand, ant = seg(t, gap(9), tSnap + .1);
      const pBed = [2, bedTopAt(-2.7) - .04, -1.95], pFloor = [2, FU, -.2];
      const zz = L(pBed[2], pFloor[2], 1 - Math.pow(1 - k, 1.6)) + .12 * Math.sin(PI * .5 * ant) * (1 - k), yy = L(pBed[1], pFloor[1], Math.pow(k, 3.2)) - .05 * Math.sin(PI * ant) * (1 - k);   // P3: steep 10G ease-in
      const r = zed.pose({ pos: h(2, yy, zz), pose: 'lie_back', eyes: fallen ? 'squeeze' : 'wide', expr: fallen ? 'pain' : 'panic', sag: 1, dense: .6, mouth: fallen ? 'X' : 'O',
        hit: [tLand], hitAmp: 1.4, ones: t < tLand + .3 }, t);
      if (!fallen) { zed.root.rotation.x = -.12 * Math.sin(PI * .5 * ant) * (1 - k) + .45 * Math.sin(PI * k) * (1 - k * .3); zed.root.updateMatrixWorld(true); }
      const head = r.head.clone();
      if (fallen) zshadow(h(2, FU, -.95), 1.3, { sz: 2.2 });
      const g = hv(2, FU, -1.1);
      fx.dustPuff(g, t, tLand, 1.6); fx.shockLines(g, t, tLand, { size: 1.2 }); fx.floorCracks(g, t, tLand, { size: 1.3 });
      fx.plasterFall(hv(2.4, 6.05, -1), t, tLand + .05, { floorY: FU, count: 6 });
      if (!fallen) fx.speedLines([0, -1], t, seg(t, tSnap + .1, tLand));
      fx.dustPuff(hv(2, FU, -2.2), t, tLand + .03, .9); fx.dustPuff(hv(2.7, FU, -1.0), t, tLand + .06, .7); /* P4: no dust before body contact */ fx.plasterFall(hv(2.2, bedTopAt(-2) - .2, -1.6), t, tSnap, { floorY: FU, count: 6, spread: .5, size: .7, color: '#c08a4a' });   // P2: splinters + dust at the collapse
      if (t > tLand) TX.callout('1 m = {r:10 m} FALL', t - tLand, d - (tLand - gap(9)), { in: 'slam', size: 110, at: [.26, .86] });
      MG.fallRuler(t - (tLand + .5), d - (tLand + .5 - gap(9)) + .1, { layout: 'split', side: 'right' });
      if (t > W(10, 'Ouch')) TX.callout('OUCH', t - W(10, 'Ouch'), Le(10) - W(10, 'Ouch') + .5, { style: 'red', size: 110, at: [.3, .62], in: 'pop', hold: 'shake' });
      fx.shockLines(g, t, tLand + .02, { size: 2.0, up: .15, burst: false, rays: false }); S.sfx('thud_heavy', tLand);
      S.flash(t, [tLand]); S.sfx('wood_creak', tSnap - .1); S.sfx('floor_break', tSnap); S.sfx('body_fall', tLand); S.sfx('impact_boom', tLand);
      S.lights.focus(head); S.cam(rig, Tm, S.impact(t, tLand, .032)); return { focus: head };
    };
  });
  add(gap(10), 'S06d valves', 'interiorWarm', d => {
    const c = bpos, rig = S.orbit({ c, r: [2.0, 1.5], a0: .65, a1: -.15, h0: .55, h1: .32, t0: 0, t1: d + .3, fov: 40, look: [0, .3, 0] });
    return (Tm, t) => {
      S.use('V', t);
      body.pose({ pos: c, rotY: .3, panic: t < W(11, 'felt'), sweat: 1, eyes: 'wide', brow: 'angry', mouth: cue.mouth(t, 'body', 'W'), hit: gap(10) + .1, gT: Tm }, t);
      const hd = V(c[0], .35, c[2]);
      fx.shockLines(V(c[0], 0, c[2]), t, gap(10) + .1, { size: .5 });
      TX.callout('{p:VALVES!}', t - W(11, 'valves'), Le(11) - W(11, 'valves') + .5, { size: 130, at: [.5, .18], in: 'slam', hold: 'shake' });
      S.lights.focus(hd); S.cam(rig, Tm, S.impact(t, gap(10) + .1, .015)); return { focus: hd };
    };
  });

  // ===================== S07 (lines 12-15) stairs bump-bump-bump, Pete at the door, package through the porch =====================
  const bumps = [0, 1, 2].map(n => W(12, 'Bump', n));
  const s07b = bumps[0] - .55;
  add(gap(11), 'S07a ten-storey', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(-.9, FU + 1.7, 3.0), look: h(-1.1, FU + .2, -3.0), fov: 48 }], [d + .3, { pos: h(-1.2, FU + 1.2, 1.6), look: h(-2.6, FU - .6, -3.0), fov: 50 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway' }); S.use('H', t);
      // P4: Zed stops (eased) before the stairwell edge -> hands stay on the landing, head clear of the newel post
      const xEdge = H.stepAt(13.6).x - 600 + .95, dMax = -0.2 - xEdge, dRaw = (t - gap(11)) * .27;
      const dist = dRaw < dMax - .25 ? dRaw : dMax - .25 * Math.exp(-(dRaw - (dMax - .25)) / .25), ph = crawlPh(dist, .4, .6);   // P1: phase locked to distance
      const x = -0.2 - dist;
      const r = zed.pose({ pos: h(x, FU, -3.2), rotY: -PI / 2, pose: 'crawl', phase: ph, eyes: 'squeeze', expr: 'determined', sag: .6, dense: .4, tremble: .1, sweat: .7 }, t);
      zshadow(h(x - .3, FU, -3.2), 1, { sx: 1.5 });
      const head = r.head.clone();
      TX.callout('14 STEPS = {r:10 STOREYS}', t - W(12, 'now'), s07b - W(12, 'now') + .2, { style: 'white', size: 86, at: [.5, .86], in: 'pop' });
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  add(s07b, 'S07b bump bump bump', 'interiorWarm', d => {
    // seat positions: top -> tread 9 -> 5 -> 0 (bottom), one hop per "Bump"
    const idx = [13.6, 9, 5, 0], ts = [s07b, ...bumps];
    const at = t => { let i = 0; while (i < 2 && t > ts[i + 1]) i++; const u = seg(t, ts[i] + (i ? .12 : .25), ts[i + 1]); const f = L(idx[i], idx[i + 1], u * u * u);   // P3: steep ease-in drop per hop
      return { p: H.stepAt(f), lift: Math.sin(PI * Math.pow(u, .7)) * .14 * (1 - u * u), u }; };
    const recoil = t => bumps.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 11) * Math.sin((t - b) * 34) : 0), 0);   // P3: head/chest recoil per step
    // dollhouse from the -x side (left walls hidden): Zed slides down the stairs head-on toward the lens
    const rig = T => { const f = L(13.6, 0, SS(seg(T, -.2, d + .2))), p = H.stepAt(f);
      return S.R.state([600 - 9.6, p.y + .55, p.z + .9], [p.x, p.y + .45, p.z], L(30, 38, SS(seg(T, 0, d)))); };
    return (Tm, t) => {
      const nh = bumps.filter(b => t >= b).length;
      H.set({ time: 'morning', view: 'cutaway', hide: ['leftG', 'leftU'], stairHits: [0, 5, 9, 14][nh] }); S.use('H', t);
      const a = at(t), p = a.p;
      const r = zed.pose({ pos: [p.x + .12, p.y + a.lift, p.z], rotY: -PI / 2, pose: 'sit', seatH: 0, eyes: 'squeeze', expr: 'pain', sag: .5, dense: .3, mouth: t > bumps[2] + .3 ? 'X' : 'O', hit: bumps, hitAmp: 1.6, ones: true, lean: .32 * recoil(t), look: [0, -.45 * recoil(t)] }, t);
      zshadow([p.x, p.y, p.z], .9, { lift: a.lift });
      const head = r.head.clone();
      bumps.forEach((b, n) => { const g = H.stepAt(idx[n + 1]); fx.dustPuff(g, t, b, .7); fx.shockLines(g, t, b, { size: .5 });
        TX.callout('BUMP!', t - b, (n < 2 ? bumps[n + 1] : b + 1.2) - b, { style: ['yellow', 'orange', 'red'][n], size: 110 + 20 * n, at: [.3 + .2 * n, .2 + .05 * n], in: 'pop', out: 'fade' });
        fx.shockLines(g, t, b + .02, { size: .9, up: .1, burst: false, rays: false }); S.sfx('thud_heavy', b); S.sfx('bass_hit', b, -4); });
      fx.speedLines([-.8, -.6], t, a.u > .05 && a.u < .95 ? .8 : 0);
      const last = bumps.filter(b => t >= b).pop();
      S.lights.focus(head); S.cam(rig, Tm, last != null ? S.impact(t, last, .022) : null); return { focus: head };
    };
  });
  const zHall = { pos: h(-3.8, FG, 1.05), rotY: 0, pose: 'lie_front' };
  const pPorch = h(-3.75, FG, 4.75);
  add(gap(12), 'S07c package for zed', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(-3.1, FG + .45, -.6), look: h(-3.8, FG + 1.0, 4.4), fov: 44 }], [d + .3, { pos: h(-3.0, FG + .7, .4), look: h(-3.8, FG + 1.15, 4.4), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', door: SS(seg(t, gap(12) + .1, gap(12) + .8)), stairHits: 14 }); S.use('H', t);
      const rzH = zed.pose(Object.assign({}, zHall, { eyes: 'half', expr: 'pain', sag: .8, dense: .5 }), t);
      zshadow(h(-3.8, FG, 2.2), 1, { sz: 2 });
      pete.pose({ pos: pPorch, rotY: PI, pose: 'offer', mouth: cue.mouth(t, 'pete', 'W'), expr: 'happy', sag: .35, tremble: .5, sweat: .6, boxDamage: 0, lookAt: rzH.head.clone() }, t);
      if (t > W(13, 'Sign')) TX.callout('SIGN HERE', t - W(13, 'Sign'), Le(13) - W(13, 'Sign') + .6, { style: 'tag', size: 60, anchor: pete.anchors.hold.getWorldPosition(V(0, 0, 0)).add(V(0, -.12, .12)), offset: [300, -60] });
      MG.whip(t - gap(13), { dir: -1 });
      S.sfx('door_open', gap(12) + .1);
      const c = hv(-3.8, FG + 1.2, 3.8); S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  add(gap(13), "S07d can't lift pen", 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(-2.2, FG + .35, 3.4), look: h(-3.8, FG + .35, 2.6), fov: 42 }], [d * .5, { pos: h(-2.4, FG + .55, 3.9), look: h(-3.8, FG + .5, 2.9), fov: 44 }],
      [d * .78, { pos: h(-2.15, FG + 1.25, 2.1), look: h(-3.7, FG + .8, 4.2), fov: 44 }], [d + .3, { pos: h(-2.7, FG + 1.35, .1), look: h(-3.8, FG + .9, 4.4), fov: 44 }]]);   // P2: arc above/right of Zed (camera went through his tuft)
    const ws = ["Can't", 'lift', 'pen'].map(w => W(14, w));
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', door: 1, stairHits: 14 }); S.use('H', t);
      MG.whip(Tm, { dir: -1 });   // P2: directional whip into the floor close-up
      let up = 0; for (const w of ws) up = Math.max(up, Math.sin(PI * S.clamp((t - w + .1) / .9)));
      const r = zed.pose(Object.assign({}, zHall, { eyes: 'squeeze', expr: 'pain', sag: .8, dense: .5, mouth: cue.mouth(t, 'zed', 'X'), tremble: .5 + .5 * up, sweat: 1,
        handR: { p: [.28, .06 + .1 * up, .5 + .12 * up], f: 'g', k: 1 } }), t);
      zshadow(h(-3.8, FG, 2.2), 1, { sz: 2 });
      const head = r.head.clone();
      pete.pose({ pos: pPorch, rotY: PI, pose: 'offer', mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy', sag: .35, tremble: .5, sweat: .6, lookAt: head.clone() }, t);
      fx.sweatDrops(head, t, Ls(14), true, { floorY: FG, r: .3, count: 3 });
      if (t > W(14, 'pen')) TX.callout('PEN = {r:200 g}', t - W(14, 'pen'), Le(14) - W(14, 'pen') + .5, { style: 'tag', size: 62, at: [.72, .18] });
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  const tDrop = W(15, 'leave') - .05, tCrash = tDrop + .28;
  add(gap(14), 'S07e leave it', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: h(-1.2, 1.3, 10.5), look: h(-3.7, 1.3, 4.6), fov: 40 }], [d + .3, { pos: h(-2.0, 1.1, 9.2), look: h(-3.8, 1.0, 4.6), fov: 40 }]]);
    const box = pete.props.box, q = new THREE.Quaternion(), wp = V(0, 0, 0);
    return (Tm, t) => {
      const hole = seg(t, tCrash, tCrash + .12);
      H.set({ time: 'morning', view: 'exterior', door: 1, porchHole: hole }); S.use('H', t);
      const dropped = t >= tDrop;
      pete.pose({ pos: pPorch, rotY: PI - .5, from: 'offer', to: 'shrug', t0: tDrop, dur: .35,   /* P4: spring, no pose pop */ mouth: cue.mouth(t, 'pete', 'W'), expr: t > tCrash + .1 ? 'surprised' : 'happy', sag: .35, tremble: .4,
        box: dropped ? 'free' : 'auto', hit: tCrash }, t);
      if (dropped) { // box falls at 10 g from the hands into the porch, then through it
        const ph = H.anchors.porchHole, k = t - tDrop, y = FG + .95 - .5 * 98 * k * k;
        wp.set(ph.x, Math.max(y, ph.y - .6), ph.z); box.visible = y > ph.y - .55;
        pete.rig.torso.updateWorldMatrix(true, false); box.position.copy(pete.rig.torso.worldToLocal(wp.clone()));
        pete.rig.torso.getWorldQuaternion(q); box.quaternion.copy(q.invert()); box.scale.set(1, 1, 1);
      }
      fx.dustPuff(H.anchors.porchHole, t, tCrash, 1.1); fx.shockLines(H.anchors.porchHole, t, tCrash, { size: .7 });
      if (t > tCrash) TX.callout('FRAGILE', t - tCrash, d - (tCrash - gap(14)), { style: 'stamp', in: 'stamp', size: 140, at: [.27, .25], tilt: [0, 0, 10] });
      S.sfx('floor_break', tCrash); S.sfx('plate_crack', tCrash + .05); S.sfx('thud_heavy', tCrash); fx.shockLines(H.anchors.porchHole, t, tCrash + .02, { size: 1.5, up: .1, burst: false, rays: false }); fx.floorCracks(H.anchors.porchHole, t, tCrash, { size: .8, seed: 1 });
      const c = hv(-3.8, 1.2, 4.6); S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tCrash, .026)); return { focus: c };
    };
  });

  // ===================== S08 (lines 16-18) kitchen: WEEK 1, eating is cardio, Body union, Mom flips =====================
  const wf = H.anchors.waffle, zK = { pos: [wf.x + 1.05, FG, wf.z + .05], rotY: -PI / 2 };   // Zed crawls -x toward the waffle plate
  const s08b = W(16, 'Pizza') - .2;
  add(gap(15), 'S08a week one', 'interiorWarm', d => {
    const rig = S.move({ pos: h(-.8, FG + 1.7, 3.7), look: h(1.6, FG + .4, 1.0), fov: 46 }, { pos: h(-.4, FG + 1.0, 3.2), look: h(1.4, FG + .45, 1.3), fov: 44 }, 0, d + .3);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const dist = .9 * SS(seg(t, gap(15), s08b + .2)), ph = crawlPh(dist, .4, .5), x = zK.pos[0] + .9 - dist;
      const r = zed.pose({ pos: [x, FG, zK.pos[2]], rotY: zK.rotY, pose: 'crawl', phase: ph, eyes: 'half', expr: 'determined', sag: .5, dense: .4, tremble: .08, sweat: .6 }, t);
      zshadow([x - .3, FG, zK.pos[2]], 1.2, { sx: 1.8 });   // P4: bigger contact shadow masks floor contact
      const sf = H.anchors.stoveFront;
      mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: PI, pose: 'cook', sag: .25, expr: 'happy' }, t);
      TX.callout('WEEK 1', Tm - .1, d, { in: 'type', at: [.05, .12], align: 'left', size: 120 });
      if (t > W(16, 'cardio')) TX.callout('EATING = {r:CARDIO}', t - W(16, 'cardio'), s08b - W(16, 'cardio') + .2, { style: 'white', size: 90, at: [.62, .84], in: 'pop' });
      const head = r.head.clone(); S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  add(s08b, 'S08b pizza + glass', 'interiorWarm', d => {
    const tG = W(16, 'Glass') - .1;
    const rig = S.glide({ p: [zK.pos[0], FG + .55, zK.pos[2]], dist: 2.7, yaw: .7, dy: .3, screen: [.2, .55], fov: 40 }, { dist: 2.5, yaw: .35 }, 0, d + .3);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const glass = t > tG, k = seg(t, tG + .2, tG + 1.4);
      const r = zed.pose({ pos: zK.pos, rotY: .45, pose: glass ? { kneel: .5, drink_tilt: .5 } : { kneel: .5, hold_two_hands: .5 }, drink: k * .6, prop: glass ? 'glass' : 'pizza', droop: 1.2, eyes: 'squeeze', expr: 'pain',
        sag: .6, dense: .4, tremble: 1, sweat: 1, mouth: 'X' }, t);
      zshadow(zK.pos, 1);
      const head = r.head.clone();
      fx.sweatDrops(head, t, s08b + .2, true, { floorY: FG, r: .3, count: 4, seed: 4 });
      if (!glass) MG.kgScale(Tm - .1, tG - s08b + .1, { layout: 'split', side: 'right', left: 'pizza', right: null, from: .1, to: 1, dec: 1, a: .3, b: 1.2, badge: false, title: 'PIZZA SLICE' });
      else MG.kgScale(t - tG, Le(16) - tG + .6, { layout: 'split', side: 'right', left: 'glass', right: null, from: .25, to: 2.5, dec: 2, a: .35, b: 1.3, badge: false, title: 'GLASS OF WATER', trans: 'cut' });
      TX.callout('PIZZA SLICE = {r:1 kg}', t - W(16, 'One'), Le(16) - W(16, 'One') + .3, { style: 'yellow', size: 80, at: [.27, .14], in: 'slam' });
      S.lights.focus(head); S.cam(rig, Tm); return { focus: head };
    };
  });
  add(gap(16), 'S08c union', 'interiorWarm', d => {
    const c = bpos, rig = S.glide({ p: [c[0], .3, c[2]], dist: 2.4, yaw: .45, dy: .35, screen: [.45, .55], fov: 38 }, { dist: 1.6, yaw: -.1, dy: .2 }, 0, d + .3);
    return (Tm, t) => {
      S.use('V', t); VS.chute(1.15, 1); VS.alarm(t > W(17, 'union') ? 1 : 0, t);
      body.pose({ pos: c, rotY: 1.15, push: true, pushT: t - gap(16), sweat: 1, eyes: 'half', brow: 'worried', mouth: cue.mouth(t, 'body', 'O'), bob: .2 }, t);
      const hd = V(c[0], .35, c[2]);
      TX.callout('WAFFLE = {r:1.5 kg}', t - W(17, 'waffle'), W(17, 'union') - W(17, 'waffle'), { style: 'tag', size: 64, at: [.24, .18], in: 'pop' });
      if (t > W(17, 'union')) TX.callout('UNION!', t - W(17, 'union'), Le(17) - W(17, 'union') + .6, { style: 'red', size: 150, at: [.68, .22], in: 'stamp', hold: 'shake' });
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(gap(17), 'S08d mom flips', 'interiorWarm', d => {
    const f1 = W(18, 'Eat') - .1, f2 = W(18, 'Some') - .05;
    const rig = S.keys([[0, { pos: h(.5, FG + 1.9, 4.4), look: h(1.8, FG + .8, -1.8), fov: 44 }], [d + .3, { pos: h(1.5, FG + 1.75, 5.0), look: h(1.9, FG + .85, -2.0), fov: 40 }]]);   // P1: more travel (was near-static)
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const sf = H.anchors.stoveFront, second = t > f2 - .05;
      mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: -.45, pose: 'flip', flipT0: second ? f2 : f1, flipH: second ? 1.1 : .45, mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: second ? 'happy' : 'open', sag: .2 }, t);
      zed.pose({ pos: [wf.x + .62, FG, wf.z + .05], rotY: -PI / 2, pose: 'crawl', phase: 0, eyes: 'half', expr: 'pain', sag: .6, dense: .4, tremble: .6, sweat: .8 }, t);
      zshadow([wf.x + .4, FG, wf.z + .05], 1, { sx: 1.5 });
      if (t > W(18, 'rush', 1)) TX.callout('SOME {r:RUSH}', t - W(18, 'rush', 1), Le(18) - W(18, 'rush', 1) + .8, { style: 'white', size: 100, at: [.3, .2], in: 'pop', hold: 'shake' });
      const c = hv(1.4, FG + .8, -.4); S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });

  // ---------- finalize: durations from the next start (last shot runs to gap(18) = ACT2 start) ----------
  shots.sort((a, b) => a.start - b.start);
  return shots.map((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : gap(18); const fn = s.make(end - s.start);
    return { start: s.start, name: s.name, fx: s.fx, fn }; });
}
