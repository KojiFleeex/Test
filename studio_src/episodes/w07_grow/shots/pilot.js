// W07 PILOT S01-S09 (VO lines 1-19). Every time derives from the cue helpers (placeholder VO until the real one arrives).
export default function build(S) {
  const { sets, chars: C, L, G, M, V, cue } = S; const { house, harbour, bedroom, control } = sets;
  const PI = Math.PI, SS = S.SS, seg = S.seg, lerp = (a, b, k) => a + (b - a) * k;
  const TX = S.fx.text;
  const tag = (str, t, t0, t1, o = {}) => TX.callout(str, t - t0, t1 - t0, Object.assign({ style: 'tag', size: 62, in: 'type', at: /^DAY \d/.test(str) ? [.05, .1] : [.05, .19], align: 'left', hold: 'none' }, o));
  const call = (str, t, t0, t1, o = {}) => TX.callout(str, t - t0, t1 - t0, Object.assign({ size: 96, in: 'pop' }, o));
  const say = who => t => cue.mouth(t, who);
  const HW = p => S.at(house, p), BW = p => S.at(harbour, p), RW = p => S.at(bedroom, p), CW = p => S.at(control, p);
  const add = (a, b) => a.map((v, i) => v + b[i]);

  // P3: anchored square-cube insert (pip, top right): weight x8 vs bone strength x4 bars -> stress x2
  const MG = S.fx.mg, K = MG.kit;
  const sqCube = (lt, dur, o) => MG.insert(lt, dur, { layout: 'pip', corner: 'tr', pipScale: .44, trans: 'slide' }, [K.C.navy, '#232d86'], (g, l) => {
    K.label(g, 'SIZE {y:x2}', 960, 170, 120, 'white');
    [['WEIGHT', 8, K.C.red, o.a1], ['BONE', 4, K.C.teal, o.a2]].forEach(([nm, v, col, a], i) => { const y = 450 + i * 260, k = Math.max(0, Math.min(1, (l - a) / .7)), e = 1 - Math.pow(1 - k, 3);
      K.label(g, nm, 340, y, 90, 'white'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(600, y - 70, 960, 140, 30); g.fill();
      if (k > 0) { const w = Math.max(70, 110 * v * e); K.cel(g, K.rrP(600, y - 70, w, 140, 30), col, null, { off: 8, lw: 6 }); K.label(g, 'x' + Math.max(1, Math.round(v * e)), 600 + w + 120, y, 130, i ? 'white' : 'red'); } });
    const ks = Math.max(0, Math.min(1, (l - o.a3) / .3)); if (ks > 0) K.withT(g, 960, 960, .7 + .3 * ks, -.04, () => K.label(g, 'BONE STRESS {r:x2}', 0, 0, 110, 'yellow')); });
  // ---------------- shot starts (cue-anchored) ----------------
  const s01 = 0, s02 = S.gap(3), s03 = S.gap(4), s04 = S.gap(6), s05 = S.gap(9), s06 = S.Le(11) + .45, s07 = S.Ls(12) - .7, s08 = S.gap(15), s09 = S.gap(17);
  const shots = [];

  // ================= S01 HOOK (P3 restage): sunset standoff across the harbour edge — Titan 60 m on the quay, Zed 56 m in the water =================
  {
    const D = s02 - s01;
    // P9 hook restage: Titan strides onto the quay on the sound agent's step grid (L1+.25 every 1.25 s), Zed backpedals (L1+.9 every 2.56 s);
    // 5 cuts (crane-down wide -> foot stomp -> over Zed's shoulder -> Titan hero on Vex's line -> Zed "Run")
    const tS = k => S.Ls(1) + .25 + 1.25 * k, tZ = k => S.Ls(1) + .9 + 2.56 * k;
    const lastStep = (t, f, n) => { let k = -1; for (let i = 0; i < n; i++) if (f(i) <= t) k = i; return k; };
    const c1 = S.Ls(1) + 1.8, c2 = S.Ls(1) + 4.0, c3 = S.Ls(2) + 1.1, c4 = S.Ls(3) - .3;
    const tpAt = t => { const k = lastStep(t, tS, 9), a = k < 0 ? 0 : SS(Math.min(1, (t - tS(k)) / .5)); const u = (Math.max(0, k) + a) / 9; return BW([lerp(-74, -20, u), 0, lerp(-150, -180, u)]); };
    const zu = t => { const k = lastStep(t, tZ, 5), a = k < 0 ? 0 : SS(Math.min(1, (t - tZ(k)) / 1.1)); return (Math.max(0, k) + a) / 4; };
    const zpAt = t => { const u = zu(t); return BW([lerp(44, 64, u), -7, lerp(-198, -214, u)]); };
    shots.push({ start: s01, name: 'S01 hook sunset standoff', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({});
      L.mood('sunset', { tgt: harbour.W([12, 0, -185]), r: 120, az: -90, el: 5, bg: .36, env: .55, exp: .85, bloomS: .1, sat: 1.35, tint: [1.1, .95, .88], rimK: 1 });
      const sun = L.key.position.clone().sub(L.key.target.position).normalize();
      harbour.waterLook({ deep: '#120820', shal: '#2a1228', dk: .22, glit: 2.6, foam: 0, env: .1, rough: .12, crestR: .2, spec: .12, sun: [sun.x, sun.y, sun.z], glitCol: '#ffa040' });
      const tp = tpAt(t), zp = zpAt(t), kS = lastStep(t, tS, 9);
      const walking = t > tS(0) - .6 && t < tS(8) + .6, ph = (t - tS(0)) / 2.5;
      const tr = M.titan.pose({ pos: tp, rotY: S.face(tp, zp) - .12, scale: 2, pose: walking ? 'walk' : 'stand', phase: ((ph % 1) + 1) % 1, lean: .12, look: [-.2, -.05], crack: .12, stacks: 1, visor: 1,
        armL: { sh: [-.4, .2, .3], el: 1.2 }, armR: t > S.Ls(2) && t < S.Le(2) ? { sh: [-1.3, -.1, -.2], el: .3 } : { sh: [-.4, -.2, -.3], el: 1.2 } }, t);
      const br = Math.sin(S.zedT(T, 56) * 3), back = t > tZ(0) - .3;
      const zr = C.zed.pose({ blinkT: t, pos: zp, rotY: S.face(zp, tp) - .45, scale: 56 / 1.55, pose: back ? 'walk' : 'stand', phase: -2 * zu(t), expr: t > S.Ls(3) - .2 ? 'panic' : 'determined', eyes: 'wide', mouth: say('zed')(t), lean: -.06 + .01 * br, look: [t >= c2 && t < c3 ? 1.0 : 0, 0],
        fistL: 1, handL: { p: [-.2, .92 + .01 * br, .3], f: 'g', pole: [-1, -.5, -.3] }, handR: { p: [.22, .98 - .01 * br, .26], f: 'g', pole: [1, -.5, -.3] } }, S.zedT(t, 56));
      // footfall FX on each Titan step: dust puffs + sparks at the planted foot, camera kick; Zed's steps make water rings
      const pf = []; for (let k = Math.max(0, kS - 1); k <= kS; k++) { if (k < 0) continue; const a = t - tS(k), f = tr && tr.feet ? tr.feet[k % 2] : V(...tp); if (a > 1.6) continue;
        for (let j = 0; j < 4; j++) pf.push({ p: [f.x + (j - 1.5) * 4 * (1 + a), .5 + a * 3 + j % 2, f.z + ((j * 7) % 3 - 1) * 3 * (1 + a)], s: 8 + a * 10, a: .7 * (1 - a / 1.6), col: j % 2 ? '#a88a78' : '#c8a690' });
        G.sparks({ p: [f.x, .6, f.z], t, t0: tS(k), n: 30, spread: 9, size: .5, col: '#ffb040' }); }
      G.puffs(pf);
      harbour.rings([{ x: zp[0], z: zp[2], t0: tZ(Math.max(0, lastStep(t, tZ, 5))), speed: 7 }, { x: zp[0], z: zp[2], t0: t - 3, speed: 6 }]);
      // cameras (hard cuts)
      const T0 = t < c1 ? 0 : t < c2 ? c1 : t < c3 ? c2 : t < c4 ? c3 : c4, d = t - T0; let st;
      if (t < c1) st = { pos: BW([36, lerp(46, 14, SS(seg(t, 0, c1))), lerp(-30, -52, SS(seg(t, 0, c1)))]), look: BW([8, lerp(40, 28, SS(seg(t, 0, c1))), -190]), fov: 56 };
      else if (t < c2) { const f0 = tpAt(c2); st = { pos: [f0[0] + 26 - d * 1.5, 2.2, f0[2] + 30], look: [f0[0], 14 + d * 3, f0[2] - 4], fov: 60 }; }
      else if (t < c3) { const h = zr.head, dx = h.x - tp[0], dz = h.z - tp[2], dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl;   // over Zed's right shoulder toward the Titan
        const ca = 1.5, cr = 138 - d * 4;   // P10: 3/4 rear (cheek + eye visible), head <=25% of frame
        st = { pos: [h.x + (ux * Math.cos(ca) - uz * Math.sin(ca)) * cr, h.y + 4 + d, h.z + (uz * Math.cos(ca) + ux * Math.sin(ca)) * cr], look: [lerp(h.x, tp[0], .55), 36, lerp(h.z, tp[2], .55)], fov: 46 }; }
      else if (t < c4) { st = { pos: [tp[0] + 40 + d * 1.2, 8, tp[2] + 34 - d], look: [tp[0], 52, tp[2]], fov: 50 }; }
      else { const h = zr.head, dx = tp[0] - h.x, dz = tp[2] - h.z, dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl;   // Zed ~25 deg off frontal, Titan side
        st = { pos: [h.x + (ux * 56 - uz * 18) * (1 + d * .06), h.y - 6, h.z + (uz * 56 + ux * 18) * (1 + d * .06)], look: [h.x, h.y - 3, h.z], fov: 52 }; }
      const shake = S.impact(t, tS(Math.max(0, kS)), t >= c1 && t < c2 ? .03 : .012);
      harbour.bodies([{ x: zp[0], z: zp[2], r: 9 }]);
      // human-scale foreground: boats in the basin, people on the pier edge (backs to us), cars + people on the quay
      harbour.boats([{ p: [34, -1.5, -104], ry: .5 }, { p: [72, -1.5, -132], ry: -.9 }, { p: [10, -1.5, -122], ry: 1.3, s: .9 }, { p: [96, -1.5, -98], ry: 2.2 }, { p: [-2, -1.5, -150], ry: 1.6 }]);
      C.crowd.pose({ people: [
        ...[[16.5, -75.3, 0], [18.1, -75.6, 1], [19.8, -75.2, 2], [14.9, -75.5, 3], [31, -75.4, 0], [32.4, -75.1, 1]].map(([x, z, v], i) => ({ pos: BW([x, 0, z]), rotY: PI + (i - 2) * .08, state: i % 3 === 1 ? 'wave' : 'stand', variant: v, phase: i * .4 })),
        ...[...Array(10)].map((_, i) => ({ pos: BW([-8 - (i % 3) * 1.6, 0, -118 - i * 4.2]), rotY: S.face(BW([-8, 0, -118 - i * 4.2]), BW([-30, 0, -176])) + PI * (i % 4 === 0), state: i % 4 === 0 ? 'run' : 'stand', variant: i % 4, phase: i * .3 }))] }, t);
      // atmosphere: haze veils on both giants' upper bodies, gulls crossing in front, light ash
      G.haze({ c: zp, h: 30, r: 12, col: '#c07a70', a: .012, n: 3, front: 4 });
      G.haze({ c: tp, h: 60, r: 14, col: '#c07a70', a: .022, n: 4, front: 6 });
      G.birds([...Array(8)].map((_, i) => ({ p: BW([-6 + i * 3.4 + T * 3.2, 15 + Math.sin(i * 1.7) * 3 + Math.sin(T * 2 + i) * .4, -112 - i * 1.5]), s: 1.3, ph: T * 4 + i * .37 })));
      L.dust({ on: true, c: BW([20, 0, -110]), r: 60, n: 220, size: .4, col: '#ffb070', a: .4, t: T, fall: .8, hk: .9 });
      L.lamps([{ p: add(tp, [0, 52, 4]), col: '#c83aff', I: 1400, d: 50 }, { p: BW([44, 50, -160]), col: '#ffe0c0', I: 16000, d: 90 }, { p: BW([30, 30, -160]), col: '#ffb070', I: 3500, d: 90 }]);   // P4: warm fill from the camera side so Zed's head reads white
      // text: tag + labels
      tag('DAY 5  |  56 m', t, S.Ls(1) + .2, s02 - .2);
      if (t >= c2 && t < c3) TX.callout('ZED 56 m', t - Math.max(c2, S.W(1, 'Fifty-six')), c3 - Math.max(c2, S.W(1, 'Fifty-six')), { style: 'tag', size: 52, anchor: zr.head, offset: [-430, 200] });
      if (tr && tr.head) TX.callout('TITAN 60 m', t - S.W(1, 'Vex'), S.Le(2) - S.W(1, 'Vex'), { style: 'tag', size: 52, anchor: tr.head, offset: [230, -40] });
      S.sfx('engine_roar', S.Ls(1)); S.sfx('loudspeaker_ping', S.Ls(2) - .3); S.sfx('record_scratch', s02 - .25);
      S.cam(S.keys([[0, st]]), 0, shake); harbour.update(t, S.core.cam);
      return { focus: t < c4 && t >= c2 ? V(...tp).add(V(0, 45, 0)) : V(...zp).add(V(0, 30, 0)) }; } });
  }

  // ================= S02 title, whip rewind, quiet skyline at dawn =================
  {
    const D = s03 - s02;
    const rig = T => { const w = SS(seg(T, 0, .45)); const a = lerp(-1.4, 0, w) + .05 * seg(T, .45, D);
      const c = BW([150, 14, -170]); return S.R.state(c, [c[0] - Math.sin(a + .55) * 300, 30, c[2] + Math.cos(a + .55) * 300], 46, lerp(.25, 0, w)); };
    shots.push({ start: s02, name: 'S02 title rewind', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({ night: true, boards: 'off' });
      L.mood('dawn', { tgt: harbour.W([-80, 0, -40]), r: 140, az: -30, el: 5, sat: 1.3, exp: .72, bg: .55, con: 1.12, tint: [.95, .97, 1.06] });
      harbour.waterLook({ deep: '#0a1a34', shal: '#1a3a5a', dk: .3, foam: .3, env: .4, glit: 1.2, sun: [-.85, .1, -.5], glitCol: '#ffc080' });
      S.cam(rig, T); harbour.update(t, S.core.cam);
      { // P9 title: slim Outfit, thin ink outline, per-letter stagger (rise + overshoot), clean fade out
        const lt = t - s02 - .45, dur = D - .2, out = Math.min(1, Math.max(0, (dur - lt) / .3)); if (lt > 0 && out > 0) TX.hud.add(21, g => {
          const W = TX.hud.W, H = TX.hud.H, px = Math.round(H * .085), lines = [['WHAT IF YOU', '#ffffff'], ['DOUBLED IN SIZE', '#ffd23a'], ['EVERY NIGHT?', '#ffffff']];
          g.save(); g.font = `500 ${px}px ${TX.FONT}, sans-serif`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; let n = 0;
          lines.forEach(([str, col], li) => { const ls = px * .06, ws = [...str].map(c => g.measureText(c).width + ls), tw = ws.reduce((a, b) => a + b, 0) - ls; let x = W / 2 - tw / 2; const y = H * .36 + li * px * 1.12;
            [...str].forEach((c, i) => { const k = Math.min(1, Math.max(0, (lt - n++ * .028) / .32)), e = k < 1 ? 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) : 1;
              if (k > 0 && c !== ' ') { g.globalAlpha = Math.min(1, k * 2.5) * out; g.save(); g.translate(x + ws[i] / 2, y + (1 - e) * px * .5); g.scale(.9 + .1 * e, .9 + .1 * e);
                g.lineWidth = Math.max(2, px * .045); g.strokeStyle = 'rgba(21,12,8,.9)'; g.strokeText(c, -ws[i] / 2 + ls / 2, 0); g.fillStyle = col; g.fillText(c, -ws[i] / 2 + ls / 2, 0); g.restore(); }
              x += ws[i]; }); });
          g.restore(); }); }
      // P3: count tag removed (stray '13.50 m')
      TX.callout('REWIND', t - s02, D, { style: 'stamp', size: 70, in: 'stamp', at: [.86, .12] });
      S.sfx('tape_rewind', s02); S.sfx('whoosh', s02 + .05);
      return { focus: harbour.W([-80, 30, -40]) }; } });
  }

  // ================= S03 bedroom Day 0 =================
  {
    const D = s04 - s03;
    const rig = S.keys([
      [0, { pos: RW([1.3, 1.35, 2.05]), look: RW([-2.3, 1.15, 1.0]), fov: 50 }],
      [D * .5, { pos: RW([.1, 1.3, 2.0]), look: RW([-2.3, 1.15, 1.0]), fov: 46 }],
      [D, { pos: RW([.35, 1.05, .9]), look: RW([1.05, .62, -.3]), fov: 34 }]]);
    shots.push({ start: s03, name: 'S03 bedroom day 0', fx: 'w7Interior', fn(T, t) {
      S.use('bedroom', t); (S._tiles || []).forEach(m => { m.visible = false; }); const ordered = t > S.W(6, 'Finally');
      const ins = t < S.Le(5) + .15;   // P9: phone insert - the Grow-Max ad with the real Vex talking, then the room
      bedroom.set({ clock: '07:00', phonePos: RW([1.05, .63, -.3]).map((v, i) => v - bedroom.group.position.getComponent(i)), phoneRot: ins ? [-PI / 2, 0, 0] : [-PI / 2, 0, -.5], screen: ordered ? 'done' : 'vex' });
      if (!ordered) { const tx = S.vexScreen(t, { portrait: true, dist: 3.4, y: 1.58, fov: 30, dx: 0, pose: { pose: 'present' } });
        bedroom.group.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === .07 && o.material.map !== tx) { o.material.map = tx; o.material.needsUpdate = true; } }); }
      L.mood('interior', { tgt: bedroom.W([0, 1, 0]), r: 5, keyDir: [.25, .5, 1], keyI: 4.4, rimK: .5 }); L.lamps([{ p: RW([.3, 2.2, 1.2]), col: '#ffe6c8', I: 6, d: 8 }, { p: RW([1.05, .9, -.3]), col: '#c070ff', I: .6, d: 1.4 }]);
      L.rays({ on: true, p: RW([.65, 2.3, -2.4]), dir: [-.25, -.5, -1], len: 3.2, w: 1.2, n: 4, a: .22, col: '#fff0c8', t: T }); L.dust({ on: true, c: RW([.4, .6, -1.1]), r: 1.4, n: 180, size: .012, col: '#fff0d0', a: .6, t: T });
      const zp = RW([-2.15, 0, 1.3]), zry = PI / 2 + .35; const zr = C.zed.pose({ pos: zp, rotY: zry, pose: 'stand', expr: ordered ? 'happy' : 'neutral', mouth: say('zed')(t), look: [0, -.18], blinkT: t,
        handR: ins ? undefined : { p: [-.05, .12, .3], f: 'u' } }, t); L.contact(0, zp, .7);
      if (!ins) { const hp = zr.handR; bedroom.set({ phonePos: [hp[0] - bedroom.group.position.x, hp[1] + .03 - bedroom.group.position.y, hp[2] - bedroom.group.position.z], phoneRot: [.5, zry + PI, 0] }); }
      tag('DAY 0  |  1.75 m  |  70 kg', t, s03 + .3, s04 - .1);
      if (ordered) TX.callout('ORDER', t - S.W(6, 'Finally'), .9, { style: 'stamp', size: 64, in: 'stamp', anchor: V(...zr.handR), offset: [120, -60] });
      S.sfx('phone_jingle', S.Ls(5)); S.sfx('order_ping', S.W(6, 'Finally'));
      if (ins) { const k = seg(t, s03, S.Le(5)); S.cam(S.keys([[0, { pos: RW([1.1, .63 + .36 - .04 * k, -.3 + .36 - .04 * k]), look: RW([1.05, .63, -.31]), fov: 40 }]]), 0); return { focus: bedroom.W([1.05, .64, -.3]) }; }
      const k2 = seg(t, S.Le(5), s04); S.cam(S.keys([[0, { pos: RW([lerp(.6, .3, k2), 1.3, 1.0]), look: RW([-2.15, 1.12, 1.4]), fov: lerp(44, 40, k2) }]]), 0);
      return { focus: V(...zr.head) }; } });
  }

  // ================= S04 porch Day 0 =================
  {
    const D = s05 - s04;
    const rig = S.keys([[0, { pos: HW([-4.4, 2.1, 5.6]), look: HW([0, 1.6, 1.0]), fov: 42 }],   // P11: higher, clear of the porch post
      [D, { pos: HW([3.2, 1.55, 7.8]), look: HW([.2, 1.3, 1.8]), fov: 42 }]]);
    shots.push({ start: s04, name: 'S04 porch day 0', fx: 'w7Morning', fn(T, t) {
      S.use('house', t); house.set({ door: 1 });
      L.mood('morning', { tgt: house.W([0, 0, 3]), r: 16, az: 150, el: 32, rimK: .45 });
      const zp = HW([0, .45, .75]); C.zed.pose({ pos: zp, rotY: .15, pose: 'stand', expr: 'neutral', mouth: say('zed')(t), gaze: t > S.Ls(8) && t < S.Le(8) ? [.6, 0] : [0, 0] }, t); L.contact(0, zp, .7);
      const pk = seg(t, s04, S.Ls(7) + .3), pp = HW([lerp(.4, .45, pk), lerp(0, .45, pk), lerp(7.5, 1.95, pk)]);
      C.pete.pose({ pos: pp, rotY: PI, pose: pk < 1 ? 'carry_walk' : 'offer', phase: pk * 5.5 / C.pete.info.walkCycle, mouth: say('pete')(t) }, t); L.contact(1, pp, .7);
      const bx = lerp(-12, 9, seg(t, S.Ls(8) - 1.2, S.Le(8) + .6)); const bp = HW([bx, .15, 10.4]);
      C.brock.pose({ pos: bp, rotY: PI / 2, pose: 'walk', phase: bx / 1.1, mouth: say('brock')(t), look: [.7, 0] }, t);
      C.mom.pose({ pos: HW([-.75, .45, .45]), rotY: .5, pose: t > S.Ls(9) - .5 ? 'cook' : 'stand', mouth: say('mom')(t), look: [.3, 0] }, t);
      C.biscuit.pose({ pos: HW([.75, .45, 1.9]), rotY: -2.4, pose: 'stand' }, t);
      L.dust({ on: true, c: HW([0, .3, 4]), r: 4, n: 120, size: .02, col: '#fff6c0', a: .5, t: T });
      S.sfx('doorbell', s04 + .2); S.sfx('tablet_beep', S.Le(7)); S.sfx('jog_steps', S.Ls(8) - 1); S.sfx('plate_clink', S.Ls(9));
      if (t >= S.Ls(8) - .35 && t < S.Le(8) + .25) { const k = seg(t, S.Ls(8) - .35, S.Le(8) + .25);   // P9: Brock's line - over Zed's shoulder onto Brock jogging past
        S.cam(S.keys([[0, { pos: HW([bx + 3.2, 1.7, 6.6]), look: HW([bx - .3, 1.45, 10.4]), fov: 40 }]]), 0); return { focus: V(...bp).add(V(0, 1.4, 0)) }; }
      S.cam(rig, T);
      return { focus: house.W([0, 1.4, 1.2]) }; } });
  }

  // ================= S05 bedroom night =================
  {
    const D = s06 - s05;
    // P9: one medium orbit around Zed on the bed (never inside the head / lamp)
    const zc = [.62, 0, -.75], zry = -PI / 2 + .25;
    const rig = T => { const k = SS(Math.min(1, T / D)), a = zry - .55 + .85 * k, R = 2.75 - .3 * k;
      return S.keys([[0, { pos: RW([zc[0] + Math.sin(a) * R, 1.35 - .1 * k, zc[2] + Math.cos(a) * R]), look: RW([zc[0], 1.08, zc[2]]), fov: 46 }]])(0); };
    shots.push({ start: s05, name: 'S05 bedroom night', fx: 'w7Night', fn(T, t) {
      S.use('bedroom', t); (S._tiles || []).forEach(m => { m.visible = false; }); bedroom.set({ night: true, lamp: true, clock: t > S.Ls(11) ? '23:59' : '23:58', bottleOpen: true, bottleGlow: 1, phone: false });
      L.mood('moon', { tgt: bedroom.W([0, 1, 0]), r: 5, keyDir: [.2, .45, 1], keyI: .9, bg: 0, env: .18, hemi: .04, amb: .03, sky: .08, exp: .95, rimK: .7 });
      const zp = RW([.62, 0, -.75]); const zr = C.zed.pose({ pos: zp, rotY: -PI / 2 + .25, pose: 'sit', seatH: .55, expr: t > S.Ls(11) ? 'skeptical' : 'neutral', mouth: say('zed')(t) === 'S' ? (Math.sin(t * 14) > 0 && t > S.Le(10) - 1.2 && t < S.Ls(11) ? 'W' : 'S') : say('zed')(t),
        handR: { p: [.1, .35, .32], f: 'u', pole: [1, -.5, 0] }, handL: { p: [-.08, .3, .3], f: 'u', pole: [-1, -.5, 0] }, gaze: t > S.W(11, 'wrong') - .6 ? [.7, -.2] : [0, -.3] }, t);
      L.lamps([{ p: RW([.28, .95, -1.6]), col: '#ffa050', I: 2.2, d: 4 }, { p: add(zr.handR.toArray(), [0, .05, -.08]), col: '#fff2c0', I: .35, d: 1.0 }]);
      G.beam({ p: add(zr.handR.toArray(), [0, .03, 0]), dir: [zr.head.x - zr.handR.x, zr.head.y - zr.handR.y - .05, zr.head.z - zr.handR.z], len: .4, r1: .12, a: .06 });
      L.rays({ on: true, p: RW([.65, 2.3, -2.4]), dir: [-.2, -.45, -1], len: 3.2, w: 1.3, n: 4, a: .13, col: '#9ab8ff', t: T }); L.dust({ on: true, c: RW([.5, .8, -1.2]), r: 1.2, n: 120, size: .01, col: '#bcd0ff', a: .45, t: T });
      tag('WARNING: DOUBLES YOU. DAILY.', t, S.Ls(10), S.W(10, 'fantasy'), { at: [.05, .78], size: 54 });
      call('BONES: {y:SUPER-STRONG}', t, S.W(10, 'bones'), S.Le(10) + .3, { style: 'white', size: 84, at: [.5, .22] });
      const st = TX.callout('FANTASY', t - S.W(10, 'fantasy'), S.Le(10) + .5 - S.W(10, 'fantasy'), { style: 'stamp', in: 'stamp', size: 92, at: [.66, .32] });
      S.sfx('crickets', s05); S.sfx('stamp_thud', S.W(10, 'fantasy') + (st.hit || 0)); S.sfx('gummy_chew', S.Le(10) - 1); S.sfx('clock_tick', S.Ls(11));
      S.cam(rig, T, st.hit != null ? S.impact(t, S.W(10, 'fantasy') + st.hit, .006) : null);
      return { focus: V(...zr.head.toArray()) }; } });
  }

  // ================= S06 midnight: x2, roof bursts =================
  {
    const D = s07 - s06, tPop = s06 + D * .52;
    // P9: one wide that holds Zed AND the ceiling, so the pop + roof-tile fountain read in the .65 s window
    const rig = T => { const k = SS(seg(s06 + T, tPop - .05, tPop + .25)); return S.keys([[0, { pos: RW([-1.95, 1.0 - .1 * k, 1.95]), look: RW([.55, 1.35 + 1.0 * k, -.85]), fov: 60 + 6 * k }]])(0); };
    // roof-tile fountain: 46 tiles thrown up out of the ceiling at the pop (ballistic, spinning)
    const tileG = new S.THREE.BoxGeometry(.34, .04, .22), tileM = new S.THREE.MeshStandardMaterial({ color: '#b5523a', roughness: .7 });
    const tiles = [...Array(46)].map((_, i) => { const m = new S.THREE.Mesh(tileG, tileM); m.visible = false; bedroom.group.add(m); return m; }); S._tiles = tiles;
    shots.push({ start: s06, name: 'S06 midnight burst', fx: 'w7Night', fn(T, t) {
      S.use('bedroom', t); const popped = t >= tPop, k = popped ? Math.min(1, 1 - Math.exp(-(t - tPop) * 9) * Math.cos((t - tPop) * 18)) : 0;
      bedroom.set({ night: true, lamp: true, clock: t > s06 + D * .38 ? '00:00' : '23:59', bottleGlow: popped ? 0 : 1, noCeil: popped, phone: false });
      L.mood('moon', { tgt: bedroom.W([0, 1, 0]), r: 6, keyDir: [.2, .6, 1], keyI: popped ? 1.6 : .9, bg: popped ? 1 : 0, env: .2, hemi: .05, amb: .03, sky: .08, exp: .95, rimK: .7 });
      L.lamps([{ p: RW([.28, .95, -1.6]), col: '#ffa050', I: 2.2, d: 4 }]);
      const sc = 1 + k; const zp = RW([.62, 0, -.75]); C.zed.pose({ pos: zp, rotY: -PI / 2 + .25, pose: 'sit', seatH: .55 / sc, scale: sc, expr: popped ? 'panic' : 'neutral', eyes: popped ? 'wide' : 'open', hit: tPop }, t);
      G.ring({ p: RW([.6, .6, -.8]), t, t0: tPop - .08, r1: 4, dur: .6, col: '#c8f0ff', a: .7, vertical: false });
      G.sparks({ p: RW([.5, 2.7, -.8]), t, t0: tPop, n: 70, spread: 9, size: .35, col: '#d0704a', g: 1.4 });
      G.sparks({ p: RW([.7, 2.6, -.7]), t, t0: tPop + .05, n: 50, spread: 6, size: .25, col: '#ffe0a0', g: .6 });
      if (popped) TX.callout('x2', t - tPop, D - (tPop - s06), { size: 170, in: 'slam', at: [.78, .3] });
      { const o = RW([.6, 2.6, -.8]).map((v, i) => v - bedroom.group.position.getComponent(i)), dt = t - tPop;
        tiles.forEach((m, i) => { m.visible = popped; if (!popped) return; const h = n => Math.sin(i * 12.9898 + n * 78.233) * 43758.5453 % 1, a = i * 2.39996, sp = 1.5 + 3 * Math.abs(h(1)), up = 6 + 5 * Math.abs(h(2));
          m.position.set(o[0] + Math.cos(a) * sp * dt, o[1] + up * dt - 4.9 * dt * dt, o[2] + Math.sin(a) * sp * dt); m.rotation.set(dt * (6 + 9 * h(3)), dt * 5 * h(4), dt * (7 + 8 * h(5))); }); }
      G.ring({ p: RW([.6, 2.55, -.8]), t, t0: tPop, r1: 3.2, dur: .5, col: '#fff4d0', a: .8, vertical: false });
      S.sfx('low_gong', s06 + D * .38); S.sfx('cartoon_pop', tPop); S.sfx('tiles_clatter', tPop + .15); S.sfx('slide_whistle', tPop + .05);
      S.cam(rig, T, S.impact(t, tPop, .016));
      return { focus: popped ? bedroom.W([.6, 2, -.8]) : bedroom.W([.45, .62, -1.63]) }; } });
  }

  // ================= S07 house exterior Day 1 (3.5 m, roof hat) =================
  {
    const D = s08 - s07, H = house.anchors.roofHole;
    const rig = S.keys([
      [0, { pos: HW([1.6, 2.2, 11.5]), look: HW([0, 5.6, 0]), fov: 50 }],   // P10: wide enough to hold the roof burst + whole head
      [D * .35, { pos: HW([2.6, 6.6, 8.5]), look: HW([-1.4, 6.6, -2]), fov: 46 }],
      [D, { pos: HW([3.6, 1.25, 15.5]), look: HW([-.9, 4.0, -1]), fov: 44 }]]);
    // P10 roof burst: 6 f anticipation (shudder under the tiles), burst at tB, 3 f overshoot settle; 34 tiles fly
    const tB = s07 + .3, rtG = new S.THREE.BoxGeometry(.34, .04, .22), rtM = new S.THREE.MeshStandardMaterial({ color: '#c8603e', roughness: .7 });
    const rTiles = [...Array(34)].map(() => { const m = new S.THREE.Mesh(rtG, rtM); m.visible = false; m.castShadow = true; house.group.add(m); return m; });
    shots.push({ start: s07, name: 'S07 day 1 roof hat', fx: 'w7Morning', fn(T, t) {
      S.use('house', t); house.set({ roofHole: { x: H[0], z: H[2], r: 1.3 } });
      L.mood('morning', { tgt: house.W([0, 0, 2]), r: 20, az: 25, el: 38, rimK: .55 });
      const fA = (t - tB) * 24, lift = fA < -6 ? -2.4 : fA < 0 ? -2.4 + .12 * Math.sin(fA * 2.6) : fA < 3 ? -2.4 + 2.62 * (fA / 3) : fA < 6 ? .22 * (1 - (fA - 3) / 3) : 0;
      const zp = HW([H[0], house.anchors.atticY + lift, H[2]]);
      { const o = HW([H[0], house.anchors.atticY + 2.8, H[2]]).map((v, i) => v - house.group.position.getComponent(i)), dt = t - tB;
        rTiles.forEach((m, i) => { m.visible = dt > 0 && dt < 2.4; if (!m.visible) return; const h = n => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453 % 1), a = i * 2.39996, sp = 1.6 + 3.4 * h(1), up = 4.5 + 4 * h(2);
          m.position.set(o[0] + Math.cos(a) * sp * dt, Math.max(.05, o[1] + up * dt - 4.9 * dt * dt), o[2] + Math.sin(a) * sp * dt); m.rotation.set(dt * (6 + 9 * h(3)), dt * 5 * h(4), dt * (7 + 8 * h(5))); }); }
      G.puffs([...Array(10)].map((_, i) => { const a = i / 10 * PI * 2, dt = t - tB; return dt < 0 || dt > 1.4 ? null : { p: HW([H[0] + Math.cos(a) * (1 + dt * 2.2), house.anchors.atticY + 2.8 + dt * .8, H[2] + Math.sin(a) * (1 + dt * 2.2)]), s: .7 + dt, a: .55 * (1 - dt / 1.4), col: '#d8c8b8' }; }).filter(Boolean));
      const zr = C.zed.pose({ pos: zp, rotY: .25, scale: 3.5 / 1.55, pose: 'stand', expr: 'happy', mouth: say('zed')(t),
        handR: { p: [.45, .05, .35], f: 'u', pole: [1, -1, 0] } }, S.zedT(t, 3.5));
      C.biscuit.pose({ pos: HW([.6, 0, 6.2]), rotY: 2.6, pose: 'happy' }, t);
      C.mom.pose({ pos: HW([2.4, 0, 6.2]), rotY: 2.7, pose: 'cook', mouth: say('mom')(t), look: [0, .5] }, t);
      C.brock.pose({ pos: HW([-3.2, 0, 9.0]), rotY: 2.8, pose: t > S.Ls(13) - .3 ? 'flex' : 'stand', mouth: say('brock')(t) }, t);
      G.sparks({ p: zr.head.toArray().map((v, i) => v + [0, .9, 0][i]), t: (t * .7) % 1, t0: 0, n: 12, spread: 1.4, size: .12, col: '#fff6c0', g: .1 });
      tag('DAY 1  |  3.5 m  |  560 kg', t, S.Ls(12) + .1, S.Le(15));
      { const a0 = S.W(14, 'Eight') - .5; sqCube(t - a0, S.Le(15) - a0, { a1: S.W(14, 'Eight') - a0, a2: S.W(14, 'four') - a0, a3: S.W(14, 'snap') - a0 }); }
      const sh = { hit: null }; S.flash(t, [tB], .25);
      tag('REAL BONES: SAFETY FACTOR 2-4', t, S.W(14, 'Real'), S.Le(15), { at: [.05, .2], size: 46 });
      S.sfx('tile_roll', s07 + .3); S.sfx('bark', s07 + 1.2); S.sfx('ding', S.W(14, 'Eight')); S.sfx('ding', S.W(14, 'four')); S.sfx('spatula_tap', S.Ls(15));
      S.cam(rig, T, S.impact(t, tB, .02));
      return { focus: T < D * .55 ? V(...zr.head.toArray()) : house.W([0, 2.5, 5]) }; } });
  }

  // ================= S08 garden Day 2 (7 m, bathtub of eggs) =================
  {
    const D = s09 - s08;
    const rig = S.keys([
      [0, { pos: HW([-1.8, 1.9, 15.5]), look: HW([4.5, 3.4, 4.0]), fov: 50 }],   // P11: whole 7 m Zed in frame without a rescue dolly
      [D * .45, { pos: HW([1.5, 2.0, 15.0]), look: HW([6.0, 4.0, 1]), fov: 52 }],
      [D, { pos: HW([-3.5, 3.4, 19.5]), look: HW([4.0, 4.4, 1]), fov: 46 }]]);
    shots.push({ start: s08, name: 'S08 day 2 garden', fx: 'w7Morning', fn(T, t) {
      S.use('house', t); house.set({ roofHole: { x: -1.6, z: -2.2, r: 1.3 } });
      L.mood('morning', { tgt: house.W([3, 0, 4]), r: 22, az: 140, el: 26, rimK: .5 });
      const zp = HW([7, 0, -1]); const zr = C.zed.pose({ pos: zp, rotY: -.25, scale: 7 / 1.55, pose: 'stand', expr: 'neutral', mouth: say('zed')(t), gaze: [-.4, -.6] }, S.zedT(t, 7)); L.contact(0, zp, 4.5, 0, .5);
      const mk = seg(t, s08, s09), mp = HW([lerp(1.5, 4.0, mk), 0, lerp(7.6, 6.6, mk)]), tp = HW([lerp(.2, 2.7, mk), 0, lerp(8.0, 7.0, mk)]);
      C.mom.pose({ pos: mp, rotY: 1.75, pose: 'walk', phase: mk * 2.6 / C.mom.info.walkCycle, lean: .25, handL: { p: [-.25, .25, -.5], f: 'u', pole: [-1, 0, 0] } }, t);
      G.tubPose({ pos: tp, rotY: 1.75 + .1, tilt: .03 });
      G.steam({ p: add(tp, [0, .7, 0]), t, n: 8, r: .9, h: 1.2, size: .5, a: .3 });
      C.biscuit.pose({ pos: add(tp, [-.15, .72, .85]), rotY: 1.75, pose: 'sit' }, t);
      C.crowd.pose({ people: [{ pos: HW([-1.6, 0, 6.6]), rotY: S.face(HW([-1.6, 0, 6.6]), zp), state: 'stand', variant: 0, phase: .3 }, { pos: HW([-.6, 0, 6.2]), rotY: S.face(HW([-.6, 0, 6.2]), zp), state: 'wave', variant: 2, phase: .9 }] }, t);
      const pp = HW([5.4, 0, 2.6]); C.pete.pose({ pos: pp, rotY: S.face(pp, zp) + .1, pose: 'offer', look: [0, .6], mouth: say('pete')(t), eyes: 'half' }, t); L.contact(1, pp, .7);
      tag('DAY 2  |  7 m  |  4.5 t', t, S.Ls(16) + .1, s09 - .1);
      tag('EGGS 630/day', t, S.W(16, 'Six', 0) - .1, s09 - .1, { at: [.05, .18], size: 54 });
      TX.callout('EXTRAPOLATION', t - S.W(16, 'eggs') - .2, s09 - S.W(16, 'eggs'), { style: 'stamp', in: 'stamp', size: 50, at: [.18, .27] });
      S.sfx('eggs_slosh', s08 + .2); S.sfx('crane_whoosh', s08 + D * .45);
      S.cam(rig, T);
      return { focus: T < D * .4 ? V(...tp) : V(...zp).add(V(0, 3.5, 0)) }; } });
  }

  // ================= S09 VEXCORP control room cliffhanger =================
  {
    const D = (S.Le(19) + 2.4) - s09;
    // live screen canvases: garden feed (big screen), growth graph, helicopter feed
    const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const tx = new S.THREE.CanvasTexture(c); tx.colorSpace = S.THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), tx }; };
    const feed = mkC(640, 360), graph = mkC(256, 160), heli = mkC(256, 160);
    let lastQ = -1;
    const drawFeeds = (T) => { const q = Math.floor(T * 12); if (q === lastQ) return; lastQ = q; const Tq = q / 12;
      { const g = feed.g, w = 640, h = 360; const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#7ab8ff'); sk.addColorStop(1, '#d8ecff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
        g.fillStyle = '#5aa84a'; g.fillRect(0, h * .72, w, h); g.fillStyle = '#f6e2a8'; g.fillRect(140, 150, 200, 110); g.fillStyle = '#d86a4a'; g.beginPath(); g.moveTo(120, 150); g.lineTo(240, 90); g.lineTo(360, 150); g.fill();
        g.fillStyle = '#2aa7a0'; g.fillRect(420, 150, 70, 110); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(455, 115, 42, 50, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(448, 64); g.lineTo(470, 40); g.lineTo(462, 62); g.lineTo(476, 58); g.lineTo(452, 84); g.fill();
        g.fillStyle = '#d02020'; g.beginPath(); g.arc(440, 112, 6, 0, 7); g.arc(470, 112, 6, 0, 7); g.fill(); g.fillStyle = '#3a2a2a'; g.fillRect(430, 260, 20, 30); g.fillRect(462, 260, 20, 30);
        g.strokeStyle = 'rgba(255,40,40,.9)'; g.lineWidth = 4; g.strokeRect(395, 50, 120, 250); g.fillStyle = '#ff3030'; g.font = 'bold 22px monospace'; g.fillText('TEST SUBJECT: ZED', 330, 42);
        g.fillStyle = '#ff3030'; if (q % 12 < 7) { g.beginPath(); g.arc(28, 28, 10, 0, 7); g.fill(); } g.font = 'bold 20px monospace'; g.fillText('REC  DAY 2', 46, 35);
        g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2); feed.tx.needsUpdate = true; }
      { const g = graph.g, w = 256, h = 160; g.fillStyle = '#0a1a14'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a4a34'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
        g.strokeStyle = '#2aff8a'; g.lineWidth = 4; g.beginPath(); const n = Math.min(1, Tq / 4); for (let x = 0; x <= w * n; x += 4) { const y = h - 20 - Math.pow(2, x / w * 6) * 2; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.fillStyle = '#2aff8a'; g.font = 'bold 18px monospace'; g.fillText('GROWTH: ON TARGET', 8, 22); graph.tx.needsUpdate = true; }
      { const g = heli.g, w = 256, h = 160; g.fillStyle = '#1a2018'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3020'; g.fillRect(0, h * .78, w, h); const up = Math.max(0, Tq - D * .45) * 14;
        for (const [x, d] of [[80, 0], [170, 6]]) { const y = h * .7 - up - d; g.fillStyle = '#56603a'; g.beginPath(); g.ellipse(x, y, 30, 11, 0, 0, 7); g.fill(); g.fillRect(x + 20, y - 4, 34, 5);
          g.strokeStyle = '#c8d0b0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 36 * Math.cos(Tq * 30), y - 16); g.lineTo(x + 36 * Math.cos(Tq * 30), y - 16); g.stroke(); }
        g.fillStyle = '#ffb02a'; g.font = 'bold 16px monospace'; g.fillText('ARMY FEED  LIVE', 8, 20); heli.tx.needsUpdate = true; } };
    const rig = S.keys([
      [0, { pos: CW([0, 4.3, -7.55]), look: CW([0, 4.3, -9.6]), fov: 40 }],
      [D * .45, { pos: CW([.9, 3.4, 1.2]), look: CW([0, 3.6, -8]), fov: 44 }],
      [D, { pos: CW([1.4, 2.7, 6.6]), look: CW([-.2, 2.9, -6]), fov: 46 }]]);
    const rigB = S.keys([[0, { pos: CW([2.2, 3.1, 6.2]), look: CW([-.2, 3.0, -6]), fov: 46 }], [D * .7, { pos: CW([.6, 3.5, .6]), look: CW([0, 3.9, -8]), fov: 42 }]]);
    shots.push({ start: s09, name: 'S09 control room', fx: 'w7Control', fn(T, t) {
      S.use('control', t); drawFeeds(T);
      const tB = S.Le(18) + .3, A = t < tB;   // P9: A = Vex faces us in front of the monitor wall (his line), B = over his shoulder into the feed
      control.set({ chairRot: A ? PI : 0, bigScreen: feed.tx, button: false }); control.update(t);
      const small = control.screens.filter(s => !s.big); small[11].m.map = graph.tx; small[13].m.map = heli.tx; small[11].m.needsUpdate = small[13].m.needsUpdate = true; small[11].m.color.setScalar(1); small[13].m.color.setScalar(1);
      L.mood('control', { tgt: control.W([0, 0, 0]), r: 12, rimK: 1.1 });
      L.lamps(control.vatGlow.map(v => ({ p: v.p, col: v.col, I: 30, d: 12 })).concat([{ p: CW([0, 4, -7]), col: '#5ff4ff', I: 40, d: 16 }, { p: CW([0, 3, 5]), col: '#ff3ad0', I: A ? 6 : 28, d: 10 }].concat(A ? [{ p: CW([.8, 2.4, 4.6]), col: '#eef2ff', I: 14, d: 7 }] : [])));
      L.dust({ on: true, c: CW([0, 0, 0]), r: 7, n: 250, size: .03, col: '#c8a0ff', a: .5, t: T });
      for (const [i, v] of control.vatGlow.entries()) G.steam({ p: [v.p.x, v.p.y + 2.4, v.p.z], t: t + i, n: 4, r: 1.6, h: 1.5, size: .9, a: .18 });
      C.vex.pose({ pos: CW([0, A ? .08 : 0, A ? 2.65 : 2.1]), rotY: A ? .15 : PI, pose: 'sit', expr: 'smug', mouth: say('VEX')(t), visor: .3, look: A ? [0, .12] : [0, 0] }, t);
      tag('DAY 2  |  7 m  |  4.5 t', t, s09 + .15, S.Le(19) + 1.2); tag('GROWTH: ON TARGET', t, S.Ls(18) + .4, S.Le(19) + 1, { at: [.05, .19], size: 50 });
      S.sfx('monitor_hum', s09); S.sfx('chair_creak', s09 + D * .5); S.sfx('rotor_thump', s09 + D * .5); S.sfx('sting', S.Le(19));
      if (A) { const k = seg(t, s09, tB); S.cam(S.keys([[0, { pos: CW([lerp(.9, .7, k), 1.85, lerp(5.6, 5.2, k)]), look: CW([.1, 1.5, 2.4]), fov: 34 }]]), 0); return { focus: control.W([0, 1.4, 2.1]) }; }
      if (t >= 59.5) { const k = seg(t, 59.5, 60.75); S.cam(S.keys([[0, { pos: CW([1.45 - .1 * k, 1.6, .35 + .1 * k]), look: CW([0, 1.42, 2.1]), fov: 36 - 2 * k }]]), 0); return { focus: control.W([0, 1.45, 2.1]) }; }   // P11: 3/4 on Vex's face
      S.cam(rigB, t - tB);
      return { focus: control.W([0, 4.3, -9]) }; } });
  }
  return shots;
}
