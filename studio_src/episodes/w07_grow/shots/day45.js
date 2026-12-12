// W07 DAY 4 + DAY 5 BLOCK S15-S26 (VO lines 29-48): Day 4 skyline, Vex reveal, Fight 2 (Zed loses), hilltop night,
// Day 5 rematch (bait, sprint, jump + buckle, the pod). Placeholder VO until the real one arrives; all times cue-anchored.
// SCREEN DIRECTION (fights): Zed screen-left moving left->right, Titan screen-right moving right->left.
//   Plaza fight (harbour set, plaza x -150..-60, z -70..-10): camera south looking +z -> screen-right = -x. Zed at larger x.
//   Docks rematch (harbour quay, x < 0 land, water x > 0): camera on the water side looking -x -> screen-right = -z.
// Impacts: hold(t, tHit) freezes the animation clock for 2 frames (24 fps) at the hit; giants run on S.zedT (time ~ sqrt size).
export default function build(S) {
  const { sets, chars: C, L, G, M, V, dt } = S; const { city, harbour, park } = sets;
  const PI = Math.PI, SS = S.SS, seg = S.seg, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const TX = S.fx.text, MG = S.fx.mg, K = MG.kit;
  const tag = (str, t, t0, t1, o = {}) => TX.callout(str, t - t0, t1 - t0, Object.assign({ style: 'tag', size: 62, in: 'type', at: /^DAY \d/.test(str) ? [.05, .1] : [.05, .19], align: 'left', hold: 'none' }, o));
  const say = who => t => S.cue.mouth(t, who);
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const BW = p => S.at(harbour, p), PW = p => S.at(park, p);
  const hold = (t, th, n = 2) => t < th ? t : t < th + n / 24 ? th : t - n / 24;     // 2-frame impact hold
  const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const burst = (c, R, n, t, t0, seed = 0) => {   // debris + dust burst around c (harbour-local) at t0
    const a = t - t0; if (a < 0 || a > 3) return { deb: [], dust: [] };
    return { deb: [...Array(n)].map((_, i) => { const ang = hsh(i + seed) * PI * 2, sp = 4 + hsh(i * 3 + seed) * 10, up = 6 + hsh(i * 7) * 10;
        return { p: [c[0] + Math.cos(ang) * sp * a, Math.max(.2, c[1] + up * a - 9.8 * a * a / 2), c[2] + Math.sin(ang) * sp * a], s: .4 + hsh(i * 5) * 1.4, r: i + a * 3 }; }),
      dust: [...Array(Math.min(30, n))].map((_, i) => { const ang = i / 30 * PI * 2; const r = R * (.3 + a * .7);
        return { p: [c[0] + Math.cos(ang) * r, 1 + (i % 4) * R * .06 + a, c[2] + Math.abs(Math.sin(ang)) * r + R * .3], s: R * (.3 + a * .25), a: .32 * (1 - a / 3), col: '#d8d2c8', r: i }; }) }; };   // P10: low, behind, thinner (no beige head)
  const Z28 = 28 / 1.55, Z56 = 56 / 1.55;

  // ---------------- shot starts (cue-anchored) ----------------
  const s15 = S.Le(28) + 1.8, s16 = S.gap(29), s17 = S.gap(32), s18 = S.gap(33), s19 = S.gap(34), s20 = S.gap(36), s21 = S.gap(37), s22 = S.gap(39), s23 = S.gap(40),
    s24 = S.gap(42), s25 = S.gap(44), s26 = S.gap(46), sEnd = S.Le(48) + 2.5;
  const shots = [];

  // ================= S15 Day 4 skyline: Zed 28 m among the towers, billboards flick to VEXCORP =================
  {
    const D = s16 - s15, zp = [20, 0, .4];
    const rig = S.keys([[0, { pos: [-22, 3, -5], look: [20, 15, 0], fov: 56 }], [D * .5, { pos: [-18, 14, 3], look: [20, 17, 0], fov: 56 }], [D, { pos: [-30, 34, 5], look: [22, 24, 0], fov: 56 }]]);
    shots.push({ start: s15, name: 'S15 day 4 skyline', fx: 'w7GoldenFar', fn(T, t) {
      S.use('city', t); dt.bridge.set({ tilt: 1, crack: 1 }); dt.cracks([]); dt.debris([]); dt.dust([]);
      const flick = t > S.W(29, 'whale') - .2; dt.boardsAll(flick ? 'vex' : (Math.floor(t * 6) % 2 && t > S.W(29, 'whale') - .6 ? 'vex' : 'ad1'));
      L.mood('golden', { tgt: V(...zp), r: 50, az: -160, el: 16 }); L.rays({ on: true, p: [70, 40, -4], len: 80, w: 30, n: 5, a: .2, t: T });
      const zr = C.zed.pose({ blinkT: t, pos: zp, rotY: -PI / 2 + .35, scale: Z28, pose: 'stand', expr: 'neutral', gaze: [.4, .1], mouth: 'X' }, S.zedT(t, 28)); L.contact(0, zp, 14, 0, .45);
      G.birds([...Array(7)].map((_, i) => ({ p: [4 + i * 2.6 + T * 3, 18 + Math.sin(i * 1.7) * 2, -3 + i * .7], s: .9, ph: T * 4 + i * .37 })));
      C.crowd.pose({ people: [...Array(14)].map((_, i) => ({ pos: [-2 + (i % 7) * 1.5, .15, i < 7 ? -7.5 : 7.6], rotY: S.face([-2 + (i % 7) * 1.5, 0, 0], zp), state: 'stand', variant: i % 4, phase: i * .3 })) }, t);
      tag('DAY 4  |  28 m  |  287 t', t, S.Ls(29) + .1, s16 - .1);
      tag('BLUE WHALE  ~190 t', t, S.W(29, 'blue') - .1, s16 - .1, { at: [.05, .19], size: 52 });
      S.sfx('billboard_buzz', S.W(29, 'whale') - .2); S.sfx('wind', s15);
      S.cam(rig, T);
      return { focus: V(zp[0], 20, 0) }; } });
  }

  // ================= S16 Vex on every screen; whip to the harbour: VEX-TITAN (30 m) rises =================
  {
    const D = s17 - s16, tWhip = S.Ls(32) - .35, tp0 = [36, -34, -40];
    const rigA = S.keys([[0, { pos: [1, 15, 9.5], look: [4, 24, -10], fov: 74 }], [tWhip - s16, { pos: [.5, 16, 9.5], look: [3.5, 24.5, -10], fov: 70 }]]);
    const rigB = S.keys([[0, { pos: BW([70, 2, -72]), look: BW([36, 12, -40]), fov: 50 }], [2.5, { pos: BW([60, 2, -62]), look: BW([36, 14, -40]), fov: 50 }], [D, { pos: BW([59, 2, -61]), look: BW([36, 14.5, -40]), fov: 50 }]]);
    shots.push({ start: s16, name: 'S16 vex reveal', fx: 'w7GoldenFar', fn(T, t) {
      if (t < tWhip) {   // A: downtown at dusk, Vex on every billboard, Zed stares back (over-the-shoulder push)
        S.use('city', t); dt.boardsAll('face'); dt.bridge.set({ tilt: 1, crack: 1 });
        { const vt = S.vexScreen(t, { dist: 2.5, y: 1.7, fov: 30, dx: -.45, pose: { pose: t > S.W(30, 'mascot') ? 'gloat' : 'talk', visor: .3 } });   // P9: live Vex, readable face, low bloom
          for (const b of dt.boards) { const m = b.mat; if (m.map !== vt) { m.map = m.emissiveMap = vt; m.needsUpdate = true; } m.color.set('#1a1a1a'); m.emissiveIntensity = .62; } }
        L.mood('golden', { tgt: V(20, 0, 0), r: 50, az: -160, el: 10, con: 1.22, sat: 1.38, exp: .98, coolFill: 1.2, rimK: 1.1 }); L.lamps([{ p: [-6, 24, -6], col: '#b9a0ff', I: 90, d: 30 }]); L.rays({ on: true, p: [-30, 40, 0], len: 90, w: 30, n: 5, a: .18, col: '#ffd8a0', t: T });
        C.zed.pose({ blinkT: t, pos: [21, 0, -9], rotY: S.face([17, 0, -7], [-6, 0, -10.6]), scale: Z28, pose: 'stand', expr: t > S.Ls(31) - .2 ? 'determined' : 'skeptical', mouth: say('zed')(t), gaze: [0, .1], look: [.7, 0] }, S.zedT(t, 28));
        TX.callout('MASCOT?  OR WEAPON?', t - S.W(30, 'mascot'), S.Le(30) + .4 - S.W(30, 'mascot'), { style: 'white', in: 'pop', size: 70, at: [.5, .82] });
        S.sfx('villain_sting', S.Ls(30)); S.cam(rigA, T); return { focus: V(-6, 24, -10.6) }; }
      // B: harbour: the water bulges, the Titan rises on hydraulic legs, steam + cascades; Zed (28 m) raises his hands
      S.use('harbour', t); harbour.set({});
      L.mood('golden', Object.assign({ tgt: harbour.W([0, 0, -50]) }, D4, { r: 90, az: 95, el: 8 })); harbour.show({ cranes: [0, 0, 1] }); harbour.waterLook({ deep: '#0b3442', shal: '#2a6670', dk: .42, glit: 2.4, foam: .6, env: .5, sun: [-.8, .15, .5], glitCol: '#ffc070' });
      const k = SS(seg(t, tWhip + .2, s17 - .4)), tp = [tp0[0], lerp(-34, -5, k), tp0[2]];
      const tr = M.titan.pose({ pos: BW(tp), rotY: -PI / 2 - .2, scale: 1, paint: 'steel', pose: 'stand', look: [.2, -.1], visor: 1, stacks: 1, lean: (1 - k) * .3 }, t);
      harbour.bodies([{ x: BW(tp)[0], z: BW(tp)[2], r: 9 }]); harbour.rings([{ x: BW(tp)[0], z: BW(tp)[2], t0: tWhip + .2, speed: 8 }, { x: BW(tp)[0], z: BW(tp)[2], t0: tWhip + 1.4, speed: 8 }]);
      G.puffs([...Array(14)].map((_, i) => { const a = i / 14 * PI * 2, r = 7 + (t * 2 + i) % 5; return { p: BW([tp[0] + Math.cos(a) * r, Math.max(0, tp[1] + 30 * (i % 3) / 3 + (t * 3 % 3)), tp[2] + Math.sin(a) * r]), s: 6 + i % 4, a: .45 * k, col: '#e8eef6' }; }));
      G.puffs([...Array(26)].map((_, i) => { const sx = (hsh(i * 3) - .5) * 14, sz = (hsh(i * 5) - .5) * 6, fall = ((t * 1.6 + hsh(i)) % 1), top = tp[1] + 30;   // P10: water sheeting off the body
        return { p: BW([tp[0] + sx, Math.max(0, top - fall * (top + 2)), tp[2] + sz]), s: 3.5 + 4 * fall, a: .7 * Math.min(1, k * 3) * (1 - fall * .5), col: '#eef4fa' }; }));
      const zp = BW([-20, 0, 70]); C.zed.pose({ blinkT: t, pos: zp, rotY: S.face(zp, BW(tp)) , scale: Z28, pose: 'stand', expr: 'panic', eyes: 'wide', mouth: say('zed')(t),
        handL: { p: [-.35, 1.05, .25], f: 'g', pole: [-1, -.4, -.3] }, handR: { p: [.35, 1.08, .25], f: 'g', pole: [1, -.4, -.3] } }, S.zedT(t, 28)); L.contact(0, zp, 14, 0, .45);
      harbour.update(t, S.core.cam);
      tag('VEX-TITAN  |  30 m  |  ~400 t  (ASSUMPTION)', t, tWhip + 1.2, s17 - .1, { at: [.05, .88], size: 46 });
      S.sfx('harbour_rumble', tWhip); S.sfx('hydraulic_hiss', tWhip + 1.4); S.sfx('steel_clang', s17 - .8);
      S.cam(rigB, t - tWhip); return { focus: V(...BW([tp[0], tp[1] + 18, tp[2]])) }; } });
  }

  // ---------------- plaza fight helpers (Day 4, harbour plaza at dusk) ----------------
  // P5 LOOK: Day 4 = dramatic late afternoon. Low warm sun from screen-left (+x, slightly behind the fighters -> hot rims),
  // long shadows toward the lens side, deep teal shadow fill, sunlit dust. Only the far crane stays.
  const D4 = { r: 80, az: 30, el: 9, keyI: 6.8, exp: .96, bg: 1.0, env: .65, con: 1.24, sat: 1.4, coolFill: 1.25, rimK: 1.1, sky: .55, tint: [1.07, .98, .9], bloomS: .2 };
  const plazaLook = (tgt, t = 0) => { L.mood('golden', Object.assign({ tgt: harbour.W(tgt) }, D4)); harbour.show({ cranes: [0, 0, 1] });
    harbour.waterLook({ deep: '#0b3442', shal: '#2a6670', dk: .42, glit: 2.2, foam: .5, env: .5, sun: [.85, .15, .5], glitCol: '#ffc070' });
    L.rays({ on: true, p: BW([tgt[0] + 30, 34, tgt[2] + 40]), len: 90, w: 34, n: 5, a: .07, col: '#ffd8a0', t });
    L.dust({ on: true, c: BW([tgt[0], 8, tgt[2] + 40]), r: 40, n: 160, size: .35, col: '#ffc890', a: .22, t, fall: .6, hk: .9 }); };   // P10: thinner, behind the fighters
  // P9: one-key camera for a cut (pos/look as Vector3 or arrays), with optional impact shake
  const cutCam = (pos, look, fov, shake) => S.cam(S.keys([[0, { pos: Array.isArray(pos) ? pos : pos.toArray(), look: Array.isArray(look) ? look : look.toArray(), fov }]]), 0, shake);
  const off = (v, d) => [v.x + d[0], v.y + d[1], v.z + d[2]];
  const lerp3 = (a, b, k, dy = 0) => [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + dy, a.z + (b.z - a.z) * k];
  const plazaCam = (x, T0, T1, dx, y = 5, fov = 72) => S.keys([[T0, { pos: BW([x, y, -79]), look: BW([x, 22, -38]), fov }], [T1, { pos: BW([x + dx, y, -79]), look: BW([x + dx, 22, -38]), fov }]]);

  // ================= S17 Fight 2 beat A: first clash (charge, Zed's slow punch misses, uppercut) =================
  {
    const D = s18 - s17, tPunch = s17 + 2.4, tSide = s17 + 3.0, tUp = s17 + 4.6, tHit = tUp + .45, tC = tPunch + .92;   // P10: tC = Zed's fist lands on the chest
    const rig = plazaCam(-108, 0, D, 4);
    shots.push({ start: s17, name: 'S17 fight 2 clash', fx: 'w7GoldenFar', fn(T, t0) {
      S.use('harbour', t0); const t = hold(t0, tHit), T2 = t - s17;
      // Titan charges right->left (+x), sidesteps the punch, uppercut
      const ch = SS(seg(t, s17, tPunch)), sd = 0, rc = t < tC ? 0 : (() => { const a = (t - tC) * 24; return a < 3 ? -.5 * a / 3 : -.5 - .18 * Math.sin(Math.min(1, (a - 3) / 6) * PI) * (1 - (a - 3) / 12) ; })();
      const tp = [lerp(-140, -97, ch) + rc, 0, -40];
      const up = cl((t - tUp) / .45), antic = SS(seg(t, tUp - .25, tUp)) * (1 - up);   // P9: 6-frame anticipation (coil back) before the uppercut
      const tr = M.titan.pose({ pos: BW(tp), rotY: PI / 2 + sd * .2, scale: 1, pose: ch < 1 ? 'run' : 'stand', phase: S.zedT(t, 30) * 1.4, lean: .2 * (1 - up) + (up > 0 ? -.15 : 0) - .35 * antic, uppercut: up > 0 ? up : null, turn: -sd * .3, visor: 1, stacks: .8 }, t);
      // Zed: braces, slow overhand right (anticipation wind-up -> whiff), then launched up/left by the uppercut
      const wind = SS(seg(t, tPunch - 1.0, tPunch)), thr = SS(seg(t, tPunch, tPunch + 1.0)), fly = cl((t - tHit) / 1.4);
      const zp0 = [-84, 0, -40], zp = fly > 0 ? [zp0[0] + fly * 14, 10 * Math.sin(PI * Math.min(1, fly * .8)) * 1.2 + fly * 4, zp0[2]] : zp0;
      const zr = C.zed.pose({ blinkT: t, pos: BW(zp), rotY: -PI / 2 + .15, scale: Z28, pose: fly > 0 ? 'jump' : 'stand', jumpH: 0, expr: fly > 0 ? 'pain' : 'determined', eyes: fly > 0 ? 'squeeze' : 'open', mouth: say('zed')(t),
        lean: fly > 0 ? -.7 : .1 + .25 * thr - .1 * wind, hit: tHit,
        handR: fly > 0 ? undefined : { p: [lerp(.35, .3, thr) - .1 * wind, lerp(1.0, 1.35, wind) - .35 * thr, lerp(.1, -.35, wind) + 1.0 * thr], f: 'g', pole: [1, -.2, -.6] },
        handL: fly > 0 ? undefined : { p: [-.28, .95, .3], f: 'g', pole: [-1, -.4, -.3] } }, S.zedT(t, 28));
      L.contact(0, BW([zp[0], 0, zp[2]]), 14, 0, .45 * (1 - fly)); L.contact(1, BW(tp), 12, 0, .5);
      plazaLook([-105, 0, -40], t0);
      const b = burst([zp0[0] - 4, 6, zp0[2]], 10, 50, t0, tHit); harbour.set({ debris: b.deb, dust: b.dust });
      G.ring({ p: BW([zp0[0], .1, zp0[2]]), t: t0, t0: tHit, r1: 30, dur: 1.2, col: '#ffe0c0', a: .55 });
      if (t > tC) TX.callout('tap.', t - tC - .1, 1.0, { style: 'white', in: 'pop', size: 70, anchor: zr.handR, offset: [-120, -90] });
      S.flash(t0, [tC, tHit], .45);
      L.lamps([{ p: BW([-112, 34, -6]), col: '#ffe2b8', I: 9000, d: 70 }]);   // P10: sun-side rim on Zed
      tag('TIME  x4 SLOWER  (sqrt of 16)', t0, S.W(33, 'square') - .2, s18 - .1, { at: [.05, .19], size: 52 });
      S.sfx('slowmo_whoosh', tPunch); S.sfx('steel_thud', tHit); S.sfx('shockwave_boom', tHit + .05);
      // P9 cutting: A over Zed's shoulder (Titan charges at us) / B reverse over the Titan's shoulder (Zed's face, wind-up + whiff) / C side medium (uppercut contact + launch)
      const zh = zr.head ? V(...zr.head) : V(...BW([zp[0], 24, zp[2]]));
      // P10: A 3/4 rear on Zed (cheek + eye, head <=25%) / B reverse from behind the Titan at Zed's eye height (wind-up) / C side medium: contact + recoil, uppercut
      if (t0 < s17 + 1.7) { const k = seg(t0, s17, s17 + 1.7); cutCam(BW([-40 - 3 * k, 31, -100 + 4 * k]), lerp3(zh, tr.head, .62, -4), 44); return { focus: tr.head }; }
      if (t0 < tC - .3) { const k = seg(t0, s17 + 1.7, tC - .3); cutCam(off(tr.chest, [-14 + 2 * k, zh.y - tr.chest.y, -40 + 2 * k]), off(zh, [0, -2, 0]), 40 - 4 * k); return { focus: zh }; }
      cutCam(BW([-97, 11, -77]), BW([-91, 19, -40]), 64, S.impact(t0, tC, .03) || S.impact(t0, tHit, .035));
      return { focus: V(...BW([-92, 16, -40])) }; } });
  }

  // ================= S18 Fight 2 beat B: thrown into the office block; crouch vs straight legs; rocket punch =================
  {
    const D = s19 - s18, tLand = s18 + 1.4, tCrouch = S.W(34, 'Muscles') - .2, tStraight = S.W(34, 'sixteen') - .3, tRocket = S.Le(34) + .7, tRHit = tRocket + .5;
    const rig = S.keys([[0, { pos: BW([-84, 6, -79]), look: BW([-78, 22, -38]), fov: 72 }], [1.4, { pos: BW([-86, 5, -79]), look: BW([-80, 22, -38]), fov: 72 }], [D, { pos: BW([-88, 5, -79]), look: BW([-84, 22, -38]), fov: 72 }]]);
    shots.push({ start: s18, name: 'S18 fight 2 thrown', fx: 'w7GoldenFar', fn(T, t0) {
      S.use('harbour', t0); const t = t0 < tRHit ? hold(t0, tLand) : hold(t0, tRHit) - 2 / 24;
      // Zed: arc into the office block's west face (x -45), slides down, crouch punch stance -> straight-legged stance -> rocket punch knocks him back
      const fl = SS(seg(t, s18, tLand)), z0 = [-70, 12, -40], z1 = [-56, 0, -36];
      const knock = cl((t - tRHit) / 1.2);
      const zp = fl < 1 ? [lerp(z0[0], z1[0], fl), Math.max(0, lerp(z0[1], 0, fl) + 6 * Math.sin(PI * fl)), lerp(z0[2], z1[2], fl)] : [z1[0] + knock * 6, 0, z1[2]];
      const crouch = SS(seg(t, tCrouch, tCrouch + .6)) * (1 - SS(seg(t, tStraight, tStraight + .5)));
      const zr = C.zed.pose({ blinkT: t, pos: BW(zp), rotY: -PI / 2 - .2, scale: Z28, pose: fl < 1 ? 'jump' : knock > 0 ? { stand: 1 - knock, knees_buckle: knock } : crouch > .05 ? { stand: 1 - crouch, knees_buckle: crouch } : 'stand', buckle: .8, jumpH: 0,
        expr: knock > 0 ? 'pain' : 'determined', eyes: knock > 0 || fl < 1 ? 'squeeze' : 'open', mouth: say('zed')(t), lean: fl < 1 ? -.5 : knock > 0 ? -.4 : .1, hit: [tLand, tRHit],
        handR: fl < 1 || knock > 0 ? undefined : { p: [.3, lerp(1.0, .75, crouch), .45], f: 'g', pole: [1, -.4, -.3] }, handL: fl < 1 || knock > 0 ? undefined : { p: [-.28, lerp(1.0, .78, crouch), .3], f: 'g', pole: [-1, -.4, -.3] } }, S.zedT(t, 28));
      L.contact(0, BW([zp[0], 0, zp[2]]), 14, 0, .45);
      // Titan stalks in right->left, stamps, rocket punch with the right arm
      const tp = [lerp(-110, -75, SS(seg(t, s18, tRocket - .6))), 0, lerp(-40, -27.5, SS(seg(t, s18, tRocket - .6)))];   // P10: in reach so the rocket fist lands on Zed's chest
      const pk = cl((t - tRocket) / .6), stamp = cl((t - (tCrouch + .3)) / 1.2);
      const tr = M.titan.pose({ pos: BW(tp), rotY: PI / 2, scale: 1, pose: t < tRocket - .6 ? 'walk' : 'stand', phase: S.zedT(t, 30) * .9, stomp: stamp > 0 && stamp < 1 ? stamp : null, punch: pk > 0 ? 'R' : null, punchK: pk, lean: .1 + pk * .2, visor: 1, stacks: .8 + pk * .6 }, t);
      L.contact(1, BW(tp), 12, 0, .5);
      // office block corner crumbles at the landing; dust; road cracks
      const b1 = burst([-44, 6, -30], 9, 60, t0, tLand, 3), b2 = burst([-52, 8, -36], 7, 30, t0, tRHit, 9);
      harbour.set({ debris: [...b1.deb, ...b2.deb].slice(0, 90), dust: [...b1.dust, ...b2.dust].slice(0, 40) });
      if (tr.fistR && pk > .3) G.sparks({ p: tr.fistR.toArray(), t: t0, t0: tRocket + .1, n: 30, spread: 6, size: .5, col: '#ff9a40' });
      plazaLook([-80, 0, -40], t0);
      // MG: strength per kilo (pip)
      { const a0 = S.W(34, 'Muscles') - .2;
        MG.insert(t0 - a0, S.Le(34) + .4 - a0, { layout: 'pip', corner: 'tr', pipScale: 0.38, trans: 'pop' }, [K.C.navy, '#232d86'], (g, l) => { K.label(g, 'SIZE {y:x16}', 960, 140, 130, 'white');
          [['MUSCLE', 256, K.C.teal, .2, 'x256'], ['WEIGHT', 4096, K.C.red, .9, 'x4,096']].forEach(([nm, v, col, a, lab], i) => { const y = 430 + i * 260, k = cl((l - a) / .8), e = 1 - Math.pow(1 - k, 3);
            K.label(g, nm, 320, y, 100, 'white'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(600, y - 60, 1000, 120, 30); g.fill();
            if (k > 0) { const w = Math.max(60, 1000 * Math.log(v) / Math.log(4096) * e); K.cel(g, K.rrP(600, y - 60, w, 120, 30), col, null, { off: 8, lw: 6 }); K.label(g, lab, 1100, y, 160, 'white'); } });
          const ks = cl((l - 2.2) / .3); if (ks > 0) K.withT(g, 960, 950, .7 + .3 * ks, -.04, () => K.label(g, 'PER KILO {r:x1/16}', 0, 0, 130, 'yellow')); }); }
      if (t0 > tStraight + .4) TX.callout('ELEPHANT LEGS', t0 - tStraight - .4, 1.6, { style: 'tag', in: 'type', size: 46, anchor: zr.head, offset: [330, 170] });
      S.flash(t0, [tRHit], .45); L.lamps([{ p: BW([-90, 34, -6]), col: '#ffe2b8', I: 9000, d: 70 }]);
      S.sfx('tower_crunch', tLand); S.sfx('zed_grunt', tLand + .1); S.sfx('titan_stomp', tCrouch + .9); S.sfx('rocket_whine', tRocket - .3); S.sfx('steel_thud', tRHit);
      // P9 cutting: A wide slam into the block / B over the Titan's shoulder on Zed's face (crouch) / C over Zed's shoulder on the stalking Titan / D side medium: rocket punch lands
      const zh = V(...zr.head);
      if (t0 >= tLand + .5 && t0 < tStraight - .25) { const k = seg(t0, tLand + .5, tStraight - .25); cutCam(off(tr.head, [-4 + 2 * k, 6, 30]), off(zh, [0, -4, 0]), 42 - 4 * k); return { focus: zh }; }
      if (t0 >= tStraight - .25 && t0 < tRocket - .35) { const k = seg(t0, tStraight - .25, tRocket - .35); cutCam(off(zh, [4 - 3 * k, 8, -62 + 3 * k]), lerp3(zh, tr.head, .6, -6), 44); return { focus: tr.head }; }   // P10: 3/4 rear, head <=25%
      if (t0 >= tRocket - .35) { cutCam(BW([-65, 10, -82]), BW([-65, 16, -34]), 60, S.impact(t0, tRHit, .04)); return { focus: V(...BW([zp[0], 12, zp[2]])) }; }
      S.cam(rig, T, S.impact(t0, tLand, .03));
      return { focus: V(...BW([zp[0], 12, zp[2]])) }; } });
  }

  // ================= S19 Fight 2 beat C: pinned under the foot; the knee creaks (graphic insert) =================
  {
    const D = s20 - s19, tStomp = s19 + 1.2, tKick = S.W(36, 'Wait') - .9, tCreak = tKick + .35, tArm = S.Le(36) + .2;
    const zp = [-100, 0, -40], tp = [-86, 0, -35];
    const rig = S.keys([[0, { pos: BW([-97, 20, -82]), look: BW([-91, 11, -38]), fov: 64 }], [D * .55, { pos: BW([-97, 18, -81]), look: BW([-91, 12, -38]), fov: 62 }], [D, { pos: BW([-97, 19, -84]), look: BW([-90, 15, -38]), fov: 64 }]]);
    shots.push({ start: s19, name: 'S19 fight 2 pinned', fx: 'w7GoldenFar', fn(T, t0) {
      S.use('harbour', t0); const t = hold(t0, tStomp);
      const st = SS(seg(t, s19 + .2, tStomp)) * .5 + SS(seg(t, tStomp, tStomp + .15)) * .38, press = SS(seg(t, S.Ls(35) + 1.5, S.Le(35))) * .08;
      const creak = cl((t - tCreak) / .3) * (1 - cl((t - tCreak - 2.5) / .5));
      const tr = M.titan.pose({ pos: BW(tp), rotY: PI / 2, scale: 1, pose: 'stand', stomp: Math.min(.98, st + press), creak, crack: Math.max(.15, creak), lean: .15, look: [0, -.4],
        armR: t > tArm ? { sh: [-2.3 * SS(seg(t, tArm, tArm + .8)), 0, -.2], el: -.3 } : null, visor: 1, stacks: 1 }, t);
      // Zed on his back, both hands up against the sole; strains; kicks the shin
      const kick = SS(seg(t, tKick, tKick + .3)) * (1 - SS(seg(t, tKick + .5, tKick + 1.0)));
      const sole = tr.feet[1]; const zl = BW(zp);
      const zr = C.zed.pose({ blinkT: t, pos: zl, rotY: -PI / 2, scale: Z28, pose: 'lie_back', expr: 'pain', eyes: t > S.W(36, 'creak') - .3 ? 'wide' : 'half', mouth: say('zed')(t), sweat: .8, tremble: .6,
        footR: kick > 0 ? { p: [.15, .2 + .8 * kick, -1.4 - .2 * kick], f: 'g', plant: 0, pitch: -.4, k: kick } : undefined }, S.zedT(t, 28));
      L.contact(0, zl, 16, 0, .5);
      const b = burst([zp[0] - 2, 1, zp[2] - 2], 12, 50, t0, tStomp, 5); harbour.set({ debris: b.deb, dust: b.dust });
      G.ring({ p: BW([zp[0], .1, zp[2]]), t: t0, t0: tStomp, r1: 34, dur: 1.2, col: '#ffe0c0', a: .5 });
      if (creak > 0) { G.sparks({ p: tr.knees[1].toArray(), t: t0, t0: tCreak, n: 40, spread: 5, size: .35, col: '#ffb040' }); L.lamps([{ p: tr.knees[1].toArray(), col: '#ff5020', I: 400 * creak, d: 14 }]); }
      plazaLook([-92, 0, -40], t0);
      // GRAPHIC CLOSE-UP INSERT: the creaking knee (2D cel board, pip)
      { const a0 = tCreak - .1;
        MG.insert(t0 - a0, 2.6, { layout: 'pip', corner: 'br', pipScale: .3, trans: 'pop' }, ['#2a0f1c', '#4a1020'], (g, l) => {
          const sh = Math.floor(l * 12) % 2 ? 4 : -4;   // on-twos shake
          K.withT(g, 960 + sh, 560, 1, 0, () => {
            K.cel(g, K.polyP([[-260, -420], [-60, -420], [-20, -40], [-240, -40]]), '#5a626e', '#3a404a', { off: 10 });                       // thigh plate
            K.cel(g, K.polyP([[-40, 40], [160, 40], [240, 430], [40, 430]]), '#5a626e', '#3a404a', { off: 10 });                              // shin plate
            K.cel(g, K.circP(-40, 0, 120), '#3b3f48', '#24272e', { off: 12, gloss: K.circP(-70, -40, 30) });                               // knee joint
            g.strokeStyle = '#ff8a2a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(-120, -30); g.lineTo(-60, 10); g.lineTo(-90, 50); g.lineTo(-20, 90); g.stroke();
            const bp = Math.min(1, l * 1.6); K.cel(g, K.circP(40 + bp * 260, -60 - bp * 160 + bp * bp * 120, 26), '#c8ccd4', '#8a8e96', { off: 4 });   // bolt pops out
            for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + l * 2, r0 = 60 + (l * 300 + i * 40) % 140; K.line(g, [[-40 + Math.cos(a) * r0, Math.sin(a) * r0], [-40 + Math.cos(a) * (r0 + 40), Math.sin(a) * (r0 + 40)]], 10, '#ffd040', 4); }
            K.withT(g, 300, -330, 1 + .08 * Math.sin(l * 20), -.12, () => K.label(g, '{r:CREAK!}', 0, 0, 150, 'white')); });
          K.label(g, 'TITAN KNEE', 960, 980, 70, 'white'); }); }
      tag('ZED LIFTS 25.6 t', t0, S.W(35, 'lifts') - .1, S.Le(35) + .3, { at: [.62, .78], size: 48 });
      tag('TITAN ~400 t  (ASSUMPTION)', t0, S.W(35, 'Titan') - .1, S.Le(35) + .3, { at: [.62, .86], size: 48 });
      S.sfx('titan_stomp', tStomp); S.sfx('steel_groan', S.Ls(35)); S.sfx('creak_sting', tCreak); S.sfx('rocket_whine', tArm + .3);
      // P9 cutting: A wide stomp / B Zed's face under the sole (strain) / C side on the kick / D push-in on the creaking knee / E wide, arm up
      const zh = V(...zr.head), kn = tr.knees[1];
      if (t0 >= s19 + 1.8 && t0 < tKick - .15) { const k = seg(t0, s19 + 1.8, tKick - .15); cutCam(BW([-104 + 3 * k, 24 - 2 * k, -74 + 4 * k]), off(zh, [0, 4, 0]), 44, S.impact(t0, tStomp, .02));; return { focus: zh }; }
      if (t0 >= tKick - .15 && t0 < tCreak + .55) { cutCam(BW([-93, 14, -67]), BW([-90, 7, -38]), 54, S.impact(t0, tKick + .3, .03)); return { focus: kn }; }
      if (t0 >= tCreak + .55 && t0 < tArm) { const k = SS(seg(t0, tCreak + .55, tArm)); cutCam(off(kn, [-4 + 2 * k, 13 - 3 * k, -28 + 8 * k]), off(kn, [0, 1, 0]), 46 - 10 * k, S.impact(t0, S.W(36, 'creak'), .015)); return { focus: kn }; }
      S.cam(rig, T, S.impact(t0, tStomp, .035));
      return { focus: t < tCreak ? V(...zl).add(V(0, 3, 0)) : tr.knees[1] }; } });
  }

  // ================= S20 Hilltop night: Mom, thermos, Biscuit; Zed (28 m) bruised in the valley =================
  {
    const D = s21 - s20, A = park.anchors;
    const rig = S.keys([[0, { pos: PW([6.6, A.chair[1] + 1.3, 2.6]), look: PW([-40, A.chair[1] - 4, -24]), fov: 48 }], [D, { pos: PW([6.0, A.chair[1] + 1.3, 2.4]), look: PW([-40, A.chair[1] - 4, -24]), fov: 44 }]]);
    shots.push({ start: s20, name: 'S20 hilltop night', fx: 'w7GoldenFar', fn(T, t) {
      S.use('park', t); park.set({ night: true });
      // P10: real night - deep navy starry sky, cool moon key #8FA8FF, warm #FFB060 lantern/phone glow on Mom's face
      L.mood('night', { tgt: park.W(A.top), r: 30, az: -125, el: 38, keyI: .3 * 2, keyCol: '#8FA8FF', exp: .95, bg: .38, env: .2, hemi: .04, amb: .025, bounceI: .05, sky: .06, con: 1.15, sat: 1.05, rimK: .7, rimCol: '#8FA8FF', bloomS: .25, tint: [.9, .95, 1.12] });   // P11: deep night, grass unlit
      L.lamps([{ p: PW([A.lantern[0], A.lantern[1] + .15, A.lantern[2]]), col: '#FFB060', I: 9, d: 8 }, { p: add(PW(A.chair), [.5, 1.35, .9]), col: '#FFB060', I: 6, d: 4 }]);
      const mp = PW(A.chair), mc = t >= S.Ls(37) - .4 && t < S.Le(37) + .5; C.mom.pose({ pos: mp, rotY: PI + .3, pose: 'sit', expr: 'happy', look: mc ? [0, -.05] : [-.8, -.1], mouth: say('mom')(t), handR: { p: [.25, .95, .35], f: 'g', pole: [1, -.3, -.3] } }, t);
      C.biscuit.pose({ pos: mc ? add(mp, [.75, 0, .2]) : add(mp, [0, .55, 0]), rotY: PI + .3, pose: 'sit' }, t);   // P9: off the lap while Mom speaks
      G.steam({ p: add(mp, [.2, .9, -.3]), t, n: 5, r: .1, h: .4, size: .12, a: .35 });
      const zp = PW([-44, 0, -38]); zp[1] = park.H(-44, -38) - 2.5;
      C.zed.pose({ blinkT: t, pos: zp, rotY: .6, scale: Z28, pose: 'lie_back', expr: 'pain', eyes: 'half', sag: .4, mouth: 'S' }, S.zedT(t, 28));
      S.sfx('crickets', s20); S.sfx('thermos_pour', S.Ls(37) - .4);
      if (mc) { const zq = PW([-44, 0, -38]), a = Math.atan2(zq[0] - mp[0], zq[2] - mp[2]) + .3, k = seg(t, S.Ls(37) - .4, S.Le(37) + .5);   // P9: Mom's line - 3/4 front on her face (valley + Zed behind her shoulder)
        S.cam(S.keys([[0, { pos: add(mp, [Math.sin(a) * (2.2 - .2 * k), 1.0, Math.cos(a) * (2.2 - .2 * k)]), look: add(mp, [0, 1.3, 0]), fov: 42 - 2 * k }]]), 0); return { focus: V(...add(mp, [0, 1, 0])) }; }
      S.cam(rig, T); return { focus: V(...mp) }; } });
  }

  const DZ = -45, BD = p => BW([p[0], p[1], p[2] + DZ]);   // Day-5 layout shifted clear of the moored freighter
  // ---------------- docks helpers (Day 5, harbour quay at sunset; camera on the water side looking -x) ----------------
  const docksLook = (tgt, o = {}, t = 0) => { L.mood('sunset', Object.assign({ tgt: harbour.W(tgt), r: 120, az: 155, el: 5, bg: .36, env: .55, exp: .85, bloomS: .1, sat: 1.38, con: 1.16, tint: [1.1, .95, .88], rimK: 1.1 }, o));
    harbour.show({ cranes: [1, 0, 0], ship: false });
    { const sun = L.key.position.clone().sub(L.key.target.position).normalize();   // P6: exactly the S01 water (dark, reflective, glitter path toward the sun)
      harbour.waterLook({ deep: '#120820', shal: '#2a1228', dk: .22, glit: 2.6, foam: 0, env: .12, rough: .12, spec: .12, crestR: .2, sun: [sun.x, sun.y, sun.z], glitCol: '#ffa040' }); }
    L.lamps([{ p: BD([90, 50, tgt[2] + 10]), col: '#ffe0c0', I: 16000, d: 160 }, { p: BD([60, 30, tgt[2] - 20]), col: '#ffb070', I: 3500, d: 120 }]);
    L.dust({ on: true, c: BD([tgt[0] + 20, 10, tgt[2]]), r: 60, n: 200, size: .4, col: '#ffb070', a: .35, t, fall: .8, hk: .9 }); };

  // ================= S21 Day 5: Zed 56 m on the docks; the 60 m gold Titan rises; Vex waves =================
  {
    const D = s22 - s21, zp = [-14, 0, 100], tpF = [60, -8, -20];
    const rig = S.keys([[0, { pos: BD([70, 12, 66]), look: BD([-14, 32, 100]), fov: 56 }], [D * .45, { pos: BD([130, 24, 80]), look: BD([22, 36, 40]), fov: 66 }], [D, { pos: BD([170, 24, 64]), look: BD([22, 36, 34]), fov: 66 }]]);
    shots.push({ start: s21, name: 'S21 day 5 titan rises', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({}); docksLook([0, 0, 10]);
      const zr = C.zed.pose({ blinkT: t, pos: BD(zp), rotY: S.face(BD(zp), BD(tpF)), scale: Z56, pose: 'stand', expr: 'determined', mouth: say('zed')(t), sag: .1, blush: 0, gaze: [.3, .2] }, S.zedT(t, 56));
      L.contact(0, BD(zp), 28, 0, .4);
      const k = SS(seg(t, S.Ls(38) + .5, S.Ls(39))), tp = [tpF[0], lerp(-70, -8, k), tpF[2]];
      const tr = M.titan.pose({ pos: BD(tp), rotY: S.face(BD(tp), BD(zp)), scale: 2, paint: 'steel', plating: 1, pose: 'stand', visor: 1, stacks: 1, look: [0, -.1],
        armL: t > S.Ls(39) ? { sh: [-2.6, 0, .4 + .25 * Math.sin(t * 5)], el: -.4 } : null }, t);
      harbour.bodies([{ x: BD(tp)[0], z: BD(tp)[2], r: 16 }]); harbour.rings([{ x: BD(tp)[0], z: BD(tp)[2], t0: S.Ls(38) + .5, speed: 10 }]);
      G.puffs([...Array(16)].map((_, i) => { const a = i / 16 * PI * 2, r = 12 + (t * 3 + i) % 8; return { p: BD([tp[0] + Math.cos(a) * r, Math.max(1, (t * 6 + i * 4) % 40), tp[2] + Math.sin(a) * r]), s: 10 + i % 5, a: .35 * k, col: '#f0e6dc' }; }));
      M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true, glow: 1 }, t);
      G.haze({ c: BD(zp), h: 56, r: 12, col: '#c07a70', a: .015, n: 3, front: 4 }); G.birds([...Array(8)].map((_, i) => ({ p: BD([40 + i * 3 + T * 3, 26 + Math.sin(i) * 3, 70 + i * 2]), s: 1.4, ph: T * 4 + i * .4 })));
      harbour.boats([{ p: [40, -1.5, 90], ry: .5 }, { p: [70, -1.5, 120], ry: -.9 }]);
      tag('DAY 5  |  56 m  |  2,290 t', t, S.Ls(38) + .1, s22 - .1);
      tag('TITAN 60 m  |  ~3,200 t  (ASSUMPTION)', t, S.W(39, 'doubled') - .1, s22 - .1, { at: [.05, .19], size: 50 });
      S.sfx('harbour_rumble', S.Ls(38) + .5); S.sfx('hydraulic_hiss', S.Ls(39) - .5); S.sfx('villain_sting', S.Ls(39));
      S.cam(rig, T); harbour.update(t, S.core.cam);
      return { focus: T < D * .4 ? V(...BD([zp[0], 30, zp[2]])) : V(...BD([tp[0], tp[1] + 40, tp[2]])) }; } });
  }

  // ================= S22 Zed realises (push-in, square-cube blueprint board) =================
  {
    const D = s23 - s22, zp = [-14, 0, 100];
    const rig = S.keys([[0, { pos: BD([70, 46, 112]), look: BD([-14, 51, 80]), fov: 52 }], [D, { pos: BD([58, 48, 112]), look: BD([-14, 52, 82]), fov: 52 }]]);
    shots.push({ start: s22, name: 'S22 zed realises', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({}); docksLook([0, 0, 10]);
      C.zed.pose({ blinkT: t, pos: BD(zp), rotY: S.face(BD(zp), BD([60, 0, -20])), scale: Z56, pose: 'stand', expr: t > S.W(40, 'Steel') - .3 ? 'happy' : 'skeptical', eyes: t > S.W(40, 'cope') ? 'wide' : 'open', mouth: say('zed')(t), gaze: [.4, .2] }, S.zedT(t, 56));
      const tr = M.titan.pose({ pos: BD([60, -8, -20]), rotY: S.face(BD([60, 0, -20]), BD(zp)), scale: 2, paint: 'steel', plating: 1, pose: 'stand', visor: 1, stacks: 1, crack: .15 }, t);
      M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true, glow: 1 }, t);
      // MG blueprint (split right): legs x4 vs body x8 -> stress; standing 2.0 OK, sprint 5.0 FAIL vs limit 3.0
      { const a0 = S.Ls(40) - .1;
        MG.insert(t - a0, S.Le(40) + .9 - a0, { layout: 'pip', corner: 'tr', pipScale: 0.38, trans: 'pop' }, ['#0c2a5a', '#123a7a'], (g, l) => { K.label(g, 'DOUBLE SIZE', 960, 130, 130, 'white'); K.label(g, 'LEGS {y:x4}  WEIGHT {r:x8}', 960, 290, 100, 'white');
          [['STAND', 2.0, '#62dc4e', 1.4, 'OK'], ['SPRINT', 5.0, '#ff4038', 2.6, 'FAIL']].forEach(([nm, v, col, a, verdict], i) => { const y = 520 + i * 250, k = cl((l - a) / .8), e = 1 - Math.pow(1 - k, 3), bx = 600, bw = 760;
            K.label(g, nm, 330, y, 100, 'white'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(bx, y - 55, bw, 110, 26); g.fill();
            if (k > 0) { const w = Math.max(40, bw * v / 6 * e); K.cel(g, K.rrP(bx, y - 55, w, 110, 26), col, null, { off: 6, lw: 5 }); }
            if (k >= 1) K.label(g, `${v.toFixed(1)} ${i ? '{r:FAIL}' : '{g:OK}'}`, 1600, y, 112, 'white'); });
          const lx = 600 + 760 / 2; g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.setLineDash([24, 14]); g.beginPath(); g.moveTo(lx, 420); g.lineTo(lx, 860); g.stroke(); g.setLineDash([]);
          K.label(g, '{y:LIMIT 3.0}', lx, 940, 100, 'white'); }); }
      S.sfx('stat_blip', S.Ls(40) + .3); S.sfx('lightbulb_ding', S.W(40, 'Steel'));
      S.cam(rig, T); harbour.update(t, S.core.cam);
      return { focus: V(...BD([zp[0], 46, zp[2]])) }; } });
  }

  // ================= S23 Fight 3 beat A: bait (Zed runs L->R in front, Titan lumbers R->L behind, rockets miss; Brock) =================
  {
    const D = s24 - s23, tRun = S.Le(41) - .2;
    const rig = S.keys([[0, { pos: BD([130, 24, 70]), look: BD([-10, 30, 60]), fov: 60 }], [D, { pos: BD([130, 22, 40]), look: BD([-10, 28, 30]), fov: 62 }]]);
    const rigBr = S.keys([[0, { pos: BW([-28.2, 17.5, -30.4]), look: BW([-32, 17.4, -29]), fov: 48 }], [3, { pos: BW([-28.8, 17.4, -30.2]), look: BW([-32, 17.4, -29]), fov: 44 }]]);
    shots.push({ start: s23, name: 'S23 fight 3 bait', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({}); docksLook([-10, 0, 10]);
      const stride = C.zed.info.runStride * Z56, v = 7.5, run = cl((t - tRun) / .5), dz = t > tRun ? -v * (t - tRun - .25 * (1 - run)) : 0;
      const zp = [-14, 0, 100 + dz];
      C.zed.pose({ blinkT: t, pos: BD(zp), rotY: t < tRun ? S.face(BD(zp), BD([20, 0, -40])) + .3 : PI, scale: Z56, pose: t < tRun ? 'stand' : 'run', phase: -dz / stride, expr: 'happy', mouth: say('zed')(t), gaze: [.5, 0] }, S.zedT(t, 56));
      L.contact(0, BD(zp), 28, 0, .4);
      const tp = [10, 0, lerp(-60, -10, SS(seg(t, s23, s24)))];
      const tr = M.titan.pose({ pos: BD(tp), rotY: S.face(BD(tp), BD(zp)), scale: 2, paint: 'steel', plating: 1, pose: 'walk', phase: S.zedT(t, 60) * .7, visor: 1, stacks: 1,
        armR: { sh: [-1.5, 0, -.1], el: -.1 }, armL: t > S.Ls(42) ? { sh: [-1.5, 0, .1], el: -.1 } : null }, t);
      M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true, glow: 1 }, t);
      // rockets: fired from the right arm, streak past and miss (smoke trails)
      const fires = [s23 + 1.6, s23 + 3.4, s23 + 5.2]; const pf = [];
      fires.forEach((tf, j) => { const a = t - tf; if (a < 0 || a > 2) return; const m = tr.rocketR.toArray(), tgt = BD([zp[0] + 30, 6 + j * 4, zp[2] + 40]);
        for (let i = 0; i < 6; i++) { const k = Math.max(0, a - i * .08) / 1.2; pf.push({ p: [lerp(m[0], tgt[0], k), lerp(m[1], tgt[1], k), lerp(m[2], tgt[2], k)], s: 2 + i * 1.2, a: .5 * (1 - a / 2), col: '#e8e2da' }); } });
      G.puffs(pf.slice(0, 24));
      // Brock on the office roof with a megaphone (foreground)
      const r = harbour.anchors.roof, bp = BW([r[0] + 4, r[1], r[2] + 5]);
      { const ph = t - S.Ls(42), alt = ph > 0 && Math.floor(ph / .85) % 2 === 1, hop = ph > 0 ? Math.abs(Math.sin(ph * 7.4)) * .12 : 0;   // P10: Brock is alive - hops, sways, alternates megaphone shout / pointing flex
      C.brock.pose({ pos: [bp[0], bp[1] + hop, bp[2]], rotY: S.face(bp, BW([-28.2, 0, -30.4])) + (ph > 0 ? .22 * Math.sin(ph * 2.6) : 0), pose: ph > -.2 ? (alt ? 'flex' : 'talk') : 'stand', expr: 'happy', mouth: say('brock')(t), handR: ph > 0 && !alt ? { p: [.12, 1.52, .3], f: 'g', pole: [1, -.4, -.3] } : undefined, handL: ph > 0 && !alt ? { p: [-.12, 1.52, .3], f: 'g', pole: [-1, -.4, -.3] } : undefined }, t); }
      TX.callout('HE SKIPPED LEG DAY!', t - S.Ls(42), S.Le(42) + .4 - S.Ls(42), { style: 'white', in: 'pop', size: 66, at: [.3, .24] });
      S.sfx('megaphone_squeal', S.Ls(42) - .2); fires.forEach(f => S.sfx('rocket_whoosh', f)); S.sfx('giant_step', tRun + .4);
      const brw = t > S.Ls(42) - .15 && t < S.Le(42) + .3; if (brw) S.cam(rigBr, t - S.Ls(42) + .15); else S.cam(rig, T); harbour.update(t, S.core.cam);
      return { focus: brw ? V(...bp).add(V(0, 1.6, 0)) : V(...BD([zp[0], 30, zp[2]])) }; } });
  }

  // ================= S24 Fight 3 beat B: the sprint (knee-height tracking, load bar, bolt pops, Vex panics) =================
  {
    const D = s25 - s24, tBolt = S.W(43, 'half') + .2, tVex = S.Ls(44) - .4;
    const stepT = k => s24 + .6 + k * 1.25;
    shots.push({ start: s24, name: 'S24 fight 3 sprint', fx: 'w7Standoff', fn(T, t) {
      S.use('harbour', t); harbour.set({}); docksLook([-10, 0, 0]);
      const tz = lerp(-20, 40, seg(t, s24, s25)), tp = [4, 0, tz];
      const ph = (t - s24) / 2.5;
      const tr = M.titan.pose({ pos: BD(tp), rotY: 0, scale: 2, paint: 'steel', plating: 1, pose: 'run', phase: ph, lean: .25, visor: 1, stacks: 1, creak: cl((t - tBolt) / .3), crack: .2 + .8 * cl((t - tBolt + .5) / .5) }, t);
      M.titan.root.updateMatrixWorld(true);
      const sp = M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true, glow: .1, open: t >= tVex ? .35 : 0 }, t).seat;
      if (t >= tVex) C.vex.pose({ pos: [tr.cockpit.x, tr.cockpit.y - 1.0, tr.cockpit.z + .6], rotY: 0, pose: 'panic', mouth: say('VEX')(t) || 'O', visor: 1 }, t);
      const kn = tr.knees[0];
      if (t < tVex) {   // tracking at knee height, cranes in the foreground
        const cp = BD([44, 16, tz + 10]); S.cam(S.keys([[0, { pos: cp, look: [kn.x, kn.y, kn.z], fov: 50 }], [1, { pos: cp, look: [kn.x, kn.y, kn.z], fov: 50 }]]), 0, S.impact(t, stepT(Math.floor((t - s24 - .6) / 1.25)), .02));
      } else {          // Vex in the cockpit: red alarm light
        const ck = tr.cockpit, cq = { pos: [ck.x + 2.5, ck.y + 2.5, ck.z + 9], look: [ck.x, ck.y + .2, ck.z], fov: 32 }; S.cam(S.keys([[0, cq], [1, cq]]), 0);
        L.lamps([{ p: [ck.x + 2, ck.y + 2, ck.z], col: '#ff2020', I: 400 * (Math.floor(t * 4) % 2 ? 1 : .2), d: 12 }]); }
      // bolt shoots out of the knee + sparks + steam
      { const a = t - tBolt; if (a > 0 && a < 1.5) G.shellPose({ p: [kn.x + 6 * a, kn.y + 8 * a - 4.9 * a * a, kn.z + 4 * a], rx: a * 20, s: 6 });
        G.sparks({ p: [kn.x, kn.y, kn.z], t, t0: tBolt, n: 40, spread: 6, size: .5, col: '#ffb040' });
        if (t > tBolt) G.steam({ p: [kn.x, kn.y, kn.z], t, n: 6, r: 1, h: 4, size: 3, a: .35 }); }
      // load bar (lower third): fills per stomp 2.0 -> 5.0, crosses the 3.0 limit at the first sprint step
      { const a0 = S.W(43, 'Running') - .2;
        MG.insert(t - a0, tVex - a0, { layout: 'pip', corner: 'bl', pipScale: .4, trans: 'pop' }, ['#1a1030', '#2a1850'], (g, l) => {
          const n = Math.max(0, Math.floor((t - stepT(0)) / 1.25) + 1), v = Math.min(5, 2 + n * 1.5), lim = 3, x0 = 260, w = 1400;
          K.label(g, 'LEG LOAD', 960, 380, 90, 'white');
          g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(x0, 480, w, 120, 30); g.fill();
          K.cel(g, K.rrP(x0, 480, w * v / 6, 120, 30), v > lim ? K.C.red : K.C.grn, null, { off: 8, lw: 6 });
          const lx = x0 + w * lim / 6; g.strokeStyle = '#ffd23a'; g.lineWidth = 12; g.beginPath(); g.moveTo(lx, 440); g.lineTo(lx, 640); g.stroke();
          K.label(g, v.toFixed(1), x0 + w * v / 6 + 120, 540, 100, v > lim ? 'red' : 'white'); K.label(g, '{y:LIMIT 3.0}', lx, 690, 60, 'white'); }); }
      tag('STRESS 5.0  |  LIMIT 3.0  |  ASSUMPTION', t, S.W(43, 'body') - .1, tVex, { at: [.05, .19], size: 46 });
      [0, 1, 2, 3, 4, 5].forEach(k => S.sfx('titan_stomp', stepT(k))); S.sfx('bolt_pop', tBolt); S.sfx('alarm_beep', tVex + .2);
      return { focus: t < tVex ? kn : tr.cockpit }; } });
  }

  // ================= S25 Fight 3 beat C: boost jump, landing, the legs buckle sideways =================
  {
    const D = s26 - s25, tJump = S.Le(45) + .2, tLand = tJump + 2.4, tp0 = [4, 0, 40], tp1 = [-22, 0, 80];
    const rig = S.keys([[0, { pos: BD([78, 14, 54]), look: BD([-6, 40, 66]), fov: 74 }], [tLand - s25, { pos: BD([70, 10, 60]), look: BD([-14, 30, 78]), fov: 72 }], [D, { pos: BD([62, 9, 64]), look: BD([-20, 18, 82]), fov: 70 }]]);
    shots.push({ start: s25, name: 'S25 fight 3 jump collapse', fx: 'w7Standoff', fn(T, t0) {
      S.use('harbour', t0); harbour.set({}); harbour.rings([]); harbour.bodies([]); docksLook([-30, 0, 15]); harbour.show({ cranes: [0, 0, 0], ship: false });
      const t = hold(t0, tLand, 2), j = cl((t - tJump) / (tLand - tJump)), e = SS(j);
      const pre = SS(seg(t, tJump - .6, tJump)) * (1 - j);   // anticipation crouch
      const land = cl((t - tLand) / 1.6), bk = SS(land);
      const pos = j <= 0 ? tp0 : j < 1 ? [lerp(tp0[0], tp1[0], e), 95 * Math.sin(PI * j), lerp(tp0[2], tp1[2], e)] : tp1;   // P9: a real boost jump (~95 m apex)
      const tr = M.titan.pose({ pos: BD(pos), rotY: S.face(BD(tp0), BD(tp1)), scale: 2, paint: 'steel', plating: 1, pose: j > 0 && j < 1 ? 'jump' : pre > .05 ? 'crouch' : 'stand', lean: -.1 * (j > 0 && j < 1),
        buckleL: bk, buckleR: bk, buckleDir: 1, creak: land > 0 && land < 1 ? 1 : 0, crack: .3 + .7 * Math.max(cl((t - tJump) / .3), bk), collapse: SS(cl((t - tLand - .5) / 1.6)), visor: 1, stacks: 1.4 * (j > 0 && j < .4 ? 1 : .5) }, t);
      M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true, glow: 1 }, t);
      { const zq = BD([-8, 0, 134]); C.zed.pose({ blinkT: t, pos: zq, rotY: S.face(zq, BD(tp0)), scale: Z56, pose: 'stand', expr: land > 0 ? 'happy' : 'determined', eyes: j > .3 && j < 1 ? 'wide' : 'open', lean: -.15 * (j > .4 && j < 1), hit: tLand + .05, hitAmp: .5, mouth: 'S' }, S.zedT(t, 56)); L.contact(0, zq, 28, 0, .4); }
      if (j > 0 && j < .35) G.puffs([...Array(10)].map((_, i) => ({ p: BD([tp0[0] + Math.cos(i) * 10, 2 + (t0 - tJump) * 20 * (i / 10), tp0[2] + Math.sin(i) * 10]), s: 10 + i, a: .4, col: '#ffcc90' })));
      const b = burst([tp1[0], 4, tp1[2]], 30, 90, t0, tLand, 11); harbour.set({ debris: b.deb, dust: b.dust });
      tag('LANDING LOAD  >  LIMIT', t0, S.W(46, 'legs') - .2, s26 - .1, { at: [.05, .19], size: 50 });
      TX.callout('BOOST!', t0 - tJump + .3, 1.2, { style: 'white', in: 'slam', size: 90, anchor: tr.head, offset: [140, -60] });
      S.sfx('boost_roar', tJump); S.sfx('steel_scream', tLand + .2); S.sfx('huge_crash', tLand + .6); S.sfx('silence', tLand + 2.4);
      // P9 collapse beat: impact frame + dust ring at the landing, knee insert with the orange crack, then the wide fold
      G.ring({ p: BD([tp1[0], .5, tp1[2]]), t: t0, t0: tLand, r1: 120, dur: 1.6, col: '#ffe0c0', a: .7 }); G.ring({ p: BD([tp1[0], .5, tp1[2]]), t: t0, t0: tLand + .25, r1: 80, dur: 1.4, col: '#f0c8a0', a: .5 });
      S.flash(t0, [tLand], .55);
      const kn = tr.knees[0], kr = tr.knees[1];
      if (land > 0) { const kc = Math.min(1, land * 3); L.lamps([{ p: kn.toArray(), col: '#ff6a20', I: 900 * kc, d: 30 }, { p: kr.toArray(), col: '#ff6a20', I: 600 * kc, d: 26 }]);
        G.sparks({ p: kn.toArray(), t: t0, t0: tLand + .05, n: 50, spread: 10, size: .9, col: '#ffb040' }); G.sparks({ p: kr.toArray(), t: t0, t0: tLand + .2, n: 40, spread: 9, size: .8, col: '#ff9a30' }); }
      if (t0 >= tJump + .35 && t0 < tLand) { const c = tr.chest; cutCam(BD([96, 6, 30]), [c.x, c.y, c.z], 66); harbour.update(t0, S.core.cam); return { focus: c }; }
      if (t0 >= tLand && t0 < tLand + 1.25) { const k = seg(t0, tLand, tLand + 1.25); cutCam(off(kn, [-4 - 2 * k, 7, 26 - 5 * k]), off(kn, [0, 1, 0]), 38 - 4 * k, S.impact(t0, tLand, .06)); harbour.update(t0, S.core.cam);
        TX.callout('{r:CRACK!}', t0 - tLand - .1, 1.1, { style: 'white', in: 'slam', size: 100, at: [.7, .3] }); return { focus: kn }; }
      if (t0 >= tLand + 1.25) { const k = seg(t0, tLand + 1.25, s26); cutCam(BD([70 - 6 * k, 14, 40 - 4 * k]), BD([-20, 22 - 6 * k, 82]), 64); harbour.update(t0, S.core.cam); return { focus: V(...BD([-20, 20, 80])) }; }
      S.cam(rig, T, S.impact(t0, tLand, .04)); harbour.update(t0, S.core.cam);
      return { focus: V(...BD([pos[0], pos[1] + 20, pos[2]])) }; } });
  }

  // ================= S26 finish: the pod pops out, Zed catches it (clear beat + hold), Vex tiny + angry inside, into Pete's van =================
  {
    const D = sEnd - s26, tp1 = [-22, 0, 80], zp = [-14, 0, 118], tPop = s26 + .5, tCatch = tPop + 1.4, tVan = tCatch + 2.2, vanP = [-5, 0, 134];
    const rigA = S.keys([[0, { pos: BD([150, 26, 104]), look: BD([-16, 34, 100]), fov: 60 }], [tCatch - s26, { pos: BD([140, 30, 108]), look: BD([-10, 38, 112]), fov: 58 }]]);
    const rigC = S.keys([[0, { pos: BD([22, 5, 122]), look: BD([-6, 3, 133]), fov: 50 }], [D, { pos: BD([20, 4.5, 125]), look: BD([-6, 3, 133]), fov: 46 }]]);
    shots.push({ start: s26, name: 'S26 fight 3 pod', fx: 'w7Standoff', fn(T, t0) {
      S.use('harbour', t0); harbour.set({}); harbour.rings([]); harbour.bodies([]); docksLook([-30, 0, 100], { el: 5 }, t0);
      const t = hold(t0, tCatch, 2);
      const tr = M.titan.pose({ pos: BD(tp1), rotY: S.face(BD([4, 0, 40]), BD(tp1)), scale: 2, paint: 'steel', plating: 1, pose: 'stand', buckleL: 1, buckleR: 1, collapse: 1, crack: .6, visor: .2, stacks: .2 }, t);
      // Zed faces the water (camera side). Right hand up at chest to catch, then lowers the pod down to the van in front of him
      const down = SS(seg(t, tVan - 1.2, tVan));
      const zr = C.zed.pose({ blinkT: t, pos: BD(zp), rotY: PI / 2 - .25, scale: Z56, pose: 'stand', expr: t > tCatch ? 'happy' : 'determined', eyes: t > tPop && t < tCatch ? 'wide' : 'open', mouth: t > tCatch && t < tCatch + 1.2 ? 'O' : 'S', lean: .35 * down, hit: tCatch, hitAmp: .4,
        gaze: [.1, -.3], handR: { p: [.3, lerp(1.15, .25, down), lerp(.42, .62, down)], f: 'g', pole: [1, -.4, -.3] } }, S.zedT(t, 56));
      L.contact(0, BD(zp), 28, 0, .4);
      const ck = tr.cockpit.clone(), hr = zr.handR.clone(), hd = zr.head.clone(); let pp = null, held = false;
      if (t >= tPop && t < tCatch) { const k = (t - tPop) / (tCatch - tPop); pp = [lerp(ck.x, hr.x, k), lerp(ck.y, hr.y + 2, k) + 30 * Math.sin(PI * k), lerp(ck.z, hr.z, k)]; }
      else if (t >= tCatch && t < tVan) { pp = [hr.x, hr.y + 2.2, hr.z]; held = true; }
      else if (t >= tVan) { const v = BD(vanP); pp = [v[0], v[1] + 1.9, v[2] - 1.2]; held = true; }
      let seat = null;
      if (pp) seat = M.pod.pose({ pos: pp, rotY: held ? PI / 2 : t * 6, tumble: held ? 0 : t * 4, open: held ? .55 : 0, vex: true, tape: cl((t - S.Ls(47)) / 1.6), glow: .3, thrust: !held }, t).seat;
      else M.pod.pose({ parent: M.titan.parts.cockpit, pos: [0, 0, 0], vex: true }, t);
      if (seat && held) C.vex.pose({ pos: [seat.x, seat.y - .15, seat.z], rotY: PI / 2, pose: 'point', expr: 'angry', eyes: 'half', mouth: 'talk', visor: .4 }, t);
      M.van.pose({ pos: BD(vanP), rotY: 0, doors: 1 }, t);
      const pe = BD([vanP[0] + 3.2, 0, vanP[2] - 4.2]), peteCut = t0 >= tCatch + .7 && t0 < tVan - .3, pc = add(pe, [3.7, 1.75, -1.3]);   // P9: Pete's line on Pete (taping his FRAGILE box)
      C.pete.pose({ pos: pe, rotY: peteCut ? S.face(pe, pc) + .25 : S.face(pe, BD(vanP)) + .6, pose: peteCut || t > S.Ls(47) - .3 ? 'carry' : 'stand', expr: 'surprised', mouth: say('pete')(t), tremble: peteCut ? .15 : 0 }, t);
      C.biscuit.pose({ pos: [hd.x, hd.y + 9.5, hd.z], rotY: PI / 2, pose: 'bark' }, t);
      G.confetti({ p: BD([-6, 14, 128]), t, t0: tVan + .4, n: 50, w: 14, size: .2 });
      // camera: A wide (pop + flight), B close on the catch (palm, pod, Vex; Zed's face above), C the van + tape
      if (t0 < tCatch - .2) S.cam(rigA, T);
      else if (peteCut) { const k = seg(t0, tCatch + .7, tVan - .3); S.cam(S.keys([[0, { pos: add(pc, [-.6 * k, 0, .3 * k]), look: add(pe, [0, 1.35, 0]), fov: 38 - 4 * k }]]), 0); }
      else if (t0 < tVan) { const c = BD([0, 0, 0]); const near = t0 > tCatch + 1.2, cp = near ? [hr.x + 13, hr.y + 6, hr.z - 2.5] : [hr.x + 24, hr.y + 3.5, hr.z - 5], lk = near ? [hr.x - 1, hr.y + 6, hr.z] : [hr.x - 4, hr.y + 5.5, hr.z + 1];
        S.cam(S.keys([[0, { pos: cp, look: lk, fov: 46 }], [1, { pos: cp, look: lk, fov: 46 }]]), 0, S.impact(t0, tCatch, .03)); }
      else S.cam(rigC, T);
      TX.callout('FRAGILE?', t0 - S.W(47, 'Fragile'), Math.max(1.4, tVan - .3 - S.W(47, 'Fragile')), { style: 'stamp', in: 'stamp', size: 74, at: [.7, .3] });
      S.sfx('pod_whirl', tPop); S.sfx('pod_catch', tCatch); S.sfx('tape_zip', S.Ls(47)); S.sfx('crowd_cheer', tVan + .4);
      harbour.update(t0, S.core.cam);
      return { focus: pp ? V(...pp) : (t < tPop ? ck : V(...BD(vanP))) }; } });
  }
  return shots;
}
