// W07 DAY 3 BLOCK S10-S14 (VO lines 20-28): Zed (14 m) walks into the city; Fight 1 = net, tank, falling van; aftermath.
// Every time derives from the cue helpers (placeholder VO until the real one arrives). City coords = world (street along x,
// road z -6..6, sidewalks |z| 6..10). Bridge at x 122 (deck y 10.4, tilting deck B z 0..70).
export default function build(S) {
  const { sets, chars: C, L, G, M, V, dt } = S; const { city } = sets;
  const PI = Math.PI, SS = S.SS, seg = S.seg, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const TX = S.fx.text, MG = S.fx.mg, K = MG.kit;
  const tag = (str, t, t0, t1, o = {}) => TX.callout(str, t - t0, t1 - t0, Object.assign({ style: 'tag', size: 62, in: 'type', at: /^DAY \d/.test(str) ? [.05, .1] : [.05, .19], align: 'left', hold: 'none' }, o));
  const say = who => t => S.cue.mouth(t, who);
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const SC = 14 / 1.55, ZH = 14;                                  // Zed 14 m
  const MSZ = .85;                                                 // Zed model scale (feet offsets below are in model units)

  // ---------------- shot starts (cue-anchored) ----------------
  const s10 = S.Le(19) + 2.4, s11 = S.gap(20), s12 = S.gap(22), s13 = S.gap(24), s14 = S.gap(27), sEnd = S.Le(28) + 1.8;
  const shots = [];
  const day = (tgt, o = {}) => L.mood('day', Object.assign({ tgt: V(...tgt), r: 45, az: -150, el: 55, exp: 1.0, sat: 1.15 }, o));

  // walking giant: footfalls from the gait phase (left plants at integer phase, right at +.5). Returns past plants (newest first).
  const walkPlants = (x0, v, T, stride, dir = -1, z0 = 0) => { const a = .31 * MSZ * SC, w = .12 * MSZ * SC, out = [];
    const ph = v * T / stride; for (let k = Math.floor(ph * 2); k >= 0 && out.length < 6; k--) { const Tk = k * .5 * stride / v, x = x0 + dir * v * Tk + dir * a;
      out.push({ T: Tk, p: [x, 0, z0 + (k % 2 ? 1 : -1) * w] }); } return out; };
  const stepFX = (plants, T, t, sT) => {   // ring + dust + cracks + debris per footfall
    const cr = [], du = [], de = []; plants.forEach((f, i) => { cr.push({ x: f.p[0], z: f.p[2], s: 6 + hsh(i + f.T) * 2, rot: f.T * 3 });
      const age = T - f.T; if (age < 1.6) for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + f.T; const r = 2 + age * 4.5;
        du.push({ p: [f.p[0] + Math.cos(a) * r, .6 + age * 1.2 + (k % 2) * .5, f.p[2] + Math.sin(a) * r], s: 2.2 + age * 2.4, a: .55 * (1 - age / 1.6), col: '#cdbfa8', r: k }); }
      if (age < 1.0) for (let k = 0; k < 8; k++) { const a = k * 2.4 + f.T, h = Math.max(0, 1.6 * age * (1.4 - age) * 3 * (.5 + hsh(k))); de.push({ p: [f.p[0] + Math.cos(a) * (1.5 + age * 5), .2 + h, f.p[2] + Math.sin(a) * (1.5 + age * 5)], s: .25 + hsh(k * 3) * .4, r: k }); } });
    dt.cracks(cr); dt.dust(du.slice(0, 40)); dt.debris(de);
    const f = plants[0]; if (f) G.ring({ p: [f.p[0], .08, f.p[2]], t: T, t0: f.T, r1: 14, dur: 1.1, col: '#e8dcc8', a: .5 });
    return f ? S.impact(t, sT + f.T, .012) : null; };

  // ================= S10 Day 3: Zed (14 m) walks into the city =================
  {
    const D = s11 - s10, stride = C.zed.info.walkStride * SC, v = 2.6, x0 = 60;
    const zx = T => x0 - v * T;
    const rig = S.keys([
      [0, { pos: [31, .45, -1.4], look: [40, 2.4, -.6], fov: 52 }],
      [D * .42, { pos: [29, 1.2, -2.2], look: [41, 6.5, -.2], fov: 54 }],
      [D, { pos: [4, 8.5, 4.2], look: [36, 9.5, -.5], fov: 52 }]]);
    shots.push({ start: s10, name: 'S10 day 3 city walk', fx: 'w7Day', fn(T, t) {
      S.use('city', t); dt.boardsAll('vex'); dt.bridge.set({ tilt: 0, crack: 0 }); day([zx(T), 0, 0]);
      const zp = [zx(T), 0, .4];
      const zr = C.zed.pose({ pos: zp, rotY: -PI / 2, scale: SC, pose: 'walk', phase: v * T / stride, expr: 'determined', mouth: say('zed')(t), gaze: [-.2, -.3] }, S.zedT(t, ZH));
      L.contact(0, zp, 7, 0, .45);
      const lay = stepFX(walkPlants(x0, v, T, stride, -1, .4), T, t, s10);
      // crowd flees toward the lens, Brock jogs alongside filming
      C.crowd.pose({ people: [...Array(22)].map((_, i) => { const z = [-8.6, -7.2, 7.4, 8.7, 3.2, -2.4][i % 6], x = 53 - 3.6 * T - (i % 11) * 1.9 - (i > 10 ? 1.2 : 0);
        return { pos: [x, z > -6 && z < 6 ? 0 : .15, z + Math.sin(i) * .4], rotY: -PI / 2 + Math.sin(i * 2.3) * .2, state: 'run', phase: i * .37, variant: i % 4, speed: 1.3 }; }) }, t);
      const bx = zx(T) - 8.5, bp = [bx, .15, 7.6];
      const br = C.brock.pose({ pos: bp, rotY: -PI / 2 - .5, pose: 'walk', phase: (x0 - 8.5 - bx) / C.brock.info.walkCycle, expr: 'happy', mouth: 'talk', look: [.6, .45],
        handR: { p: [.25, 1.55, .35], f: 'g', pole: [1, -.3, -.4] } }, t);
      G.phonePose({ p: add(br.handR.toArray(), [0, .06, 0]), rotY: -PI / 2 + .9, rx: -.2 });
      // text
      tag('DAY 3  |  14 m  |  36 t', t, S.Ls(20) + .1, s11 - .1);
      tag('= 6 ELEPHANTS', t, S.W(20, 'Six') - .1, s11 - .1, { at: [.05, .19], size: 54 });
      S.sfx('giant_step', s10 + .1); S.sfx('car_alarm', s10 + 1.2); S.sfx('crowd_scream', s10 + .4);
      S.cam(rig, T, lay);
      return { focus: T < D * .45 ? V(zp[0] - 2.4, 1, -.5) : V(zp[0], 8, 0) }; } });
  }

  // ================= S11 Fight 1 beat A: the net =================
  {
    const D = s12 - s11, zp = [22, 0, .4], tDrop = S.Le(21) + .5, tHop = tDrop + 1.3, tSnap = tHop + .55;
    const cx = -20.5, cz = 2.0;                                          // commander on the south sidewalk
    const rigA = S.keys([[0, { pos: [cx - 4.4, 1.5, .4], look: [zp[0], 8, 2.5], fov: 48 }], [3.2, { pos: [cx - 5.4, 1.35, .2], look: [zp[0], 11, 2.5], fov: 50 }]]);
    const rigB = S.orbit({ c: zp, r: 44, a0: -PI / 2 - .16, a1: -PI / 2 + .14, h0: 4, h1: 6, t0: 0, t1: D, fov: 56, look: [0, 13, 0] });
    shots.push({ start: s11, name: 'S11 fight 1 net', fx: 'w7Day', fn(T, t) {
      S.use('city', t); dt.boardsAll('vex'); dt.bridge.set({ tilt: 0 }); day(zp);
      // helicopters: fly in from +x high, carry the net, drop it on Zed; he hops; the net cinches on air and yanks them together
      const fly = SS(seg(t, s11, tDrop)), cin = SS(seg(t, tSnap, tSnap + 1.4));
      const ya = 26 - 3 * fly, h0 = [lerp(70, zp[0] - 2, fly) + cin * 6, ya + cin * 2, -15 + cin * 8], h1 = [lerp(74, zp[0] + 2, fly) - cin * 6, ya + 1 + cin * 2, 15 - cin * 8];
      const a = M.heli(0).pose({ pos: h0, rotY: PI / 2 + .3 * cin, bank: .12 * (1 - fly) + .35 * cin, pitch: .14 * (1 - fly) }, t).hook;
      const b = M.heli(1).pose({ pos: h1, rotY: PI / 2 - .3 * cin, bank: -.12 * (1 - fly) - .35 * cin, pitch: .14 * (1 - fly) }, t).hook;
      const dr = SS(seg(t, tDrop, tDrop + 1.0));
      M.net.pose({ a: a.clone().add(V(0, -5 - dr * 8, 0)), b: b.clone().add(V(0, -5 - dr * 8, 0)), ha: a, hb: b, sag: 5 + dr * 4 - cin * 6, w: 14 - cin * 9, drop: dr * 2 }, t);
      // Zed: watches, ducks as the net falls, hops (net closes under him), lands
      const duck = SS(seg(t, tDrop - .3, tDrop + .3)) * (1 - SS(seg(t, tHop - .25, tHop))), hop = cl((t - tHop) / 1.2), jh = hop > 0 && hop < 1 ? 4 * hop * (1 - hop) * 4.5 : 0;
      const zr = C.zed.pose({ pos: zp, rotY: -PI / 2 + .5, scale: SC, pose: jh > 0 ? 'jump' : duck > .05 ? { stand: 1 - duck, kneel: duck } : 'stand', jumpH: jh / SC, expr: jh > 0 ? 'happy' : 'determined', eyes: duck > .3 ? 'squeeze' : 'open',
        mouth: say('zed')(t), gaze: [.3, .7] }, S.zedT(t, ZH));
      L.contact(0, zp, 7, 0, .45 * (1 - jh / 8));
      // commander + soldiers (helmets) on the sidewalk
      C.commander.pose({ pos: [cx, 0, cz], rotY: S.face([cx, 0, cz], zp) , pose: t < S.Le(21) + .3 ? 'megaphone' : 'point', mouth: say('COMMANDER')(t) }, t);
      C.crowd.pose({ people: [...Array(12)].map((_, i) => ({ pos: [cx + 4 + (i % 6) * 1.3, .15, 7.3 + Math.floor(i / 6) * 1.3], rotY: S.face([cx, 0, cz], zp) + .1, state: 'stand', variant: i % 2, hat: 'helmet',
        colors: { shirt: '#5a6638', pants: '#4a5230' }, phase: i * .3 })) }, t);
      const r = t < S.Le(21) + .4 ? rigA : rigB;
      // rotor wash dust under the helicopters once low
      if (fly > .6) G.puffs([...Array(10)].map((_, i) => ({ p: [zp[0] + Math.cos(i * .63 + t) * (9 + i), 1 + (i % 3), Math.sin(i * .63 + t) * (9 + i)], s: 6 + i % 4, a: .22, col: '#d8cdbb' })));
      tag('HELICOPTER  ~20 t', t, S.W(22, 'twenty') - .2, s12 - .1, { anchor: a, offset: [60, -80], size: 52 });
      tag('ZED  36 t', t, S.W(22, 'thirty-six') - .2, s12 - .1, { anchor: zr.head, offset: [-260, -60], size: 52 });
      S.sfx('rotor_chop', s11); S.sfx('megaphone_click', S.Ls(21) - .2); S.sfx('net_whoosh', tDrop); S.sfx('rope_snap', tSnap);
      S.cam(r, T);
      return { focus: t < S.Le(21) + .4 ? V(cx, 1.6, cz) : V(zp[0], 9, 0) }; } });
  }

  // ================= S12 Fight 1 beat B: the tank =================
  {
    const D = s13 - s12, zp = [22, 0, .4], tp = [-5, 0, -2.0], tFire = s12 + .9, tHit = tFire + .35, tGrab = S.Ls(24) - .6;
    const rigA = S.keys([[0, { pos: [-16.5, 1.2, -1.0], look: [10, 5.5, -.6], fov: 40 }], [1.25, { pos: [-15.5, 1.2, -1.1], look: [10, 5.8, -.6], fov: 38 }]]);
    const rigB = S.keys([[0, { pos: [9.5, 2.4, 8.4], look: [20, 7, -1], fov: 66 }], [D, { pos: [7.5, 2.6, 8.6], look: [19, 7.4, -1], fov: 64 }]]);   // P10: out from under the awnings
    shots.push({ start: s12, name: 'S12 fight 1 tank', fx: 'w7Day', fn(T, t) {
      S.use('city', t); dt.boardsAll('vex'); dt.bridge.set({ tilt: 0 }); day(zp, { r: 40 });
      const grab = SS(seg(t, tGrab, tGrab + 1.1)), shake = t > tGrab + 1.1 ? Math.sin(t * 22) * .5 : 0;
      // Zed: hit (squash), 'sorry' hands, giggle, then lifts the tank by its barrel and shakes it
      const hand = [-.35 - .25 * grab, .62 + .5 * grab, .55 + .3 * grab];   // P10: arm out to the side so the hanging tank clears the hand/arm
      const zr = C.zed.pose({ pos: zp, rotY: -PI / 2 - .25, scale: SC, pose: 'stand', hit: tHit, expr: t > S.Ls(24) - .3 ? 'happy' : 'determined', eyes: t > S.Ls(24) - .3 && t < S.Le(24) + .5 ? 'happy' : 'open',
        mouth: say('zed')(t), gaze: grab > .3 ? [-.4, .1] : [-.5, -.5],
        handL: t < S.Ls(24) - 1 ? { p: [-.3, .95, .35], f: 'g', pole: [-1, -.5, -.3] } : { p: hand, f: 'g', pole: [-1, -.4, -.2] },
        handR: t < S.Ls(24) - 1 ? { p: [.32, .98, .3], f: 'g', pole: [1, -.5, -.3] } : { p: [.38, .6, .2], f: 'g', pole: [1, -.4, -.2] } }, S.zedT(t, ZH));
      L.contact(0, zp, 7, 0, .45);
      // tank: on the street, fires; later hangs from Zed's left hand by the barrel tip
      if (grab <= 0) { const rec = cl((t - tFire) / .12) * (1 - cl((t - tFire - .12) / .5)); M.tank.pose({ pos: tp, rotY: PI / 2 - .05, turret: 0, barrel: .32, recoil: rec }, t); }
      else { const ry = lerp(PI / 2 - .05, .25, grab) + shake * .2, pt = lerp(0, -1.45, grab) + shake * .06; const m0 = M.tank.pose({ pos: [0, 0, 0], rotY: ry, pitch: pt }, t).muzzle; const hp = zr.handL.toArray();
        const hang = [lerp(tp[0], hp[0] - m0.x, grab), lerp(tp[1], hp[1] - m0.y, grab), lerp(tp[2], hp[2] - m0.z, grab)];
        M.tank.pose({ pos: hang, rotY: ry, pitch: pt }, t); }
      L.contact(1, tp, 4, 0, .6 * (1 - grab));
      // shell: muzzle -> belly, bounces up off the hoodie; smoke ring + flash at the muzzle
      const mz = [tp[0] + 5.6, 2.55 + 1.6, tp[2]], belly = [zp[0] - 1.6, 5.6, zp[2] - .6];
      if (t > tFire && t < tHit) { const k = (t - tFire) / (tHit - tFire); G.shellPose({ p: [lerp(mz[0], belly[0], k), lerp(mz[1], belly[1], k), lerp(mz[2], belly[2], k)], rotY: PI / 2 }); }
      else if (t >= tHit && t < tHit + 1.4) { const a = t - tHit; G.shellPose({ p: [belly[0] - 3 * a, belly[1] + 9 * a - 9.8 * a * a / 2 * 2, belly[2] + 2 * a], rotY: PI / 2, rx: a * 14 }); }
      if (t > tFire) { const a = t - tFire; G.puffs([...Array(8)].map((_, i) => ({ p: [mz[0] + .6 + a * (2 + i * .3), mz[1] + Math.sin(i * .78) * (.6 + a * 1.4), mz[2] + Math.cos(i * .78) * (.6 + a * 1.4)], s: 1.2 + a * 1.6, a: .6 * cl(1 - a / 2.2), col: '#e4ddd2' }))); }
      if (t > tFire && t < tFire + .12) L.lamps([{ p: mz, col: '#ffb040', I: 300, d: 20 }]);
      G.sparks({ p: belly, t, t0: tHit, n: 40, spread: 6, size: .3, col: '#ffd070' });
      const cutB = t >= tHit - .05;
      TX.callout('BOINK', t - tHit, .7, { style: 'white', in: 'slam', size: 90, anchor: zr.head, offset: [-160, 160] });
      S.sfx('tank_cannon', tFire); S.sfx('shell_clang', tHit); S.sfx('giggle', S.Ls(24)); S.sfx('metal_creak', tGrab + .4);
      S.cam(cutB ? rigB : rigA, cutB ? t - tHit : T, cutB ? S.impact(t, tHit, .02) : null);
      return { focus: cutB ? V(zp[0], 7, 0) : V(...tp).add(V(2, 2, 0)) }; } });
  }

  // ================= S13 Fight 1 beat C: the falling van (skids off the cracked bridge deck, Zed catches it) =================
  {
    const D = s14 - s13, zp = [103.5, 0, 2.5], tSlide = s13 + .6, tEdge = tSlide + 1.0, tCatch = tEdge + .55, tSet0 = S.W(26, 'van') - .4, tSet1 = tSet0 + 2.4;
    const rig = S.keys([
      [0, { pos: [86, 1.7, -5], look: [110, 9.5, 2.5], fov: 62 }],   // P11: street-side lens, clear of the bridge deck (no slab / void)
      [1.8, { pos: [87, 1.7, -5], look: [107, 8, 2], fov: 62 }],
      [D, { pos: [89, 1.7, -4.5], look: [104, 6.8, 1.5], fov: 60 }]]);
    shots.push({ start: s13, name: 'S13 fight 1 van', fx: 'w7Day', fn(T, t) {
      S.use('city', t); dt.boardsAll('vex'); day([112, 0, 2], { r: 40, az: -60, el: 50 });
      dt.bridge.set({ tilt: SS(seg(t, s13 - .3, tSlide + .4)), crack: 1 });
      // Zed lunges in and catches with both hands; lifts; sets it down on the street beside him
      const lunge = SS(seg(t, tEdge - .5, tCatch)), set = SS(seg(t, tSet0, tSet1));
      const hy = lerp(.66, .62, lunge) - set * .52, hz = lerp(.22, .5, lunge);
      const zr = C.zed.pose({ pos: [lerp(zp[0] - 3, zp[0], lunge), 0, zp[2]], rotY: 2.1, scale: SC, pose: 'stand', lean: .22 * lunge + .3 * set, expr: t > S.Ls(27) - .2 ? 'skeptical' : t > tCatch ? 'determined' : 'panic',
        eyes: t < tCatch ? 'wide' : 'open', mouth: say('zed')(t), hit: tCatch, gaze: [.2, set > .5 ? -.8 : .3],
        handL: { p: [-.4, hy, hz], f: 'g', pole: [-1, -.3, -.2] }, handR: { p: [.4, hy, hz], f: 'g', pole: [1, -.3, -.2] } }, S.zedT(t, ZH));
      L.contact(0, [zp[0], 0, zp[2]], 7, 0, .45);
      // van: skids sideways across deck A, tips over the lip (x 115), falls into Zed's hands
      const held = V().addVectors(zr.handL, zr.handR).multiplyScalar(.5);
      let vp, vr;
      if (t < tEdge) { const k = SS(seg(t, tSlide, tEdge)); vp = [lerp(123, 115.6, k), 10.45, 2.8]; vr = { rotY: PI / 2 + .3 * k, roll: 0 }; }
      else if (t < tCatch) { const k = (t - tEdge) / (tCatch - tEdge); vp = [lerp(115.6, held.x, k), lerp(10.45, held.y - .3, k * k), lerp(2.8, held.z, k)]; vr = { rotY: PI / 2 + .3, roll: -.9 * k }; }
      else { const wob = Math.exp(-(t - tCatch) * 3) * Math.sin((t - tCatch) * 18) * .1; vp = [held.x, set >= 1 ? .02 : held.y - .3, held.z]; vr = { rotY: PI / 2 + .3, roll: lerp(-.9, 0, cl((t - tCatch) / .6)) + wob }; }
      M.van.pose(Object.assign({ pos: vp, lift: t >= tCatch && set < 1 }, vr), t);
      // Pete pops out after the set-down and offers the box up
      if (t > tSet1 + .2) { const pp = [held.x + 1.0, 0, held.z - 3.4]; C.pete.pose({ pos: pp, rotY: S.face(pp, zr.head.toArray()), pose: 'offer', mouth: say('pete')(t), expr: 'happy', look: [0, .7] }, t); L.contact(1, pp, .7); }
      C.biscuit.pose({ pos: add(zr.head.toArray(), [-1.2, -2.6, .6]), rotY: PI / 2, pose: 'bark' }, t);
      G.sparks({ p: [122, 6, 14], t, t0: s13 + .1, n: 30, spread: 5, size: .25, col: '#ffb040' });
      G.sparks({ p: [115.6, 10.5, 2.8], t, t0: tEdge - .1, n: 30, spread: 4, size: .2, col: '#ffd070' });
      if (t > tCatch) G.puffs([...Array(6)].map((_, i) => ({ p: [held.x + Math.cos(i) * 3, 1 + i % 2, held.z + Math.sin(i) * 3], s: 3 + (t - tCatch) * 2, a: .35 * cl(1 - (t - tCatch) / 1.5), col: '#d8cdbb' })));
      // MG: lift bar (pip): Zed lifts 6.4 t vs van 3.5 t; strength x64 vs weight x512
      { const a0 = S.W(26, 'Strength') - .3, a1 = S.W(26, 'lifts') - a0, a2 = S.W(26, 'van') - a0;
        MG.insert(t - a0, S.Le(26) + .6 - a0, { layout: 'pip', corner: 'tr', pipScale: .42, trans: 'pop' }, [K.C.navy, '#232d86'], (g, l) => {
          K.label(g, 'STRENGTH {y:x64}   WEIGHT {r:x512}', 960, 170, 80, 'white');
          [['ZED LIFTS', 6.4, K.C.teal, a1, '6.4 t'], ['VAN', 3.5, K.C.blue, a2, '3.5 t']].forEach(([nm, v, col, a, lab], i) => { const y = 470 + i * 250, k = cl((l - a) / .7), e = 1 - Math.pow(1 - k, 3);
            K.label(g, nm, 330, y, 80, 'white'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(620, y - 70, 960, 140, 30); g.fill();
            if (k > 0) { const w = Math.max(70, 135 * v * e); K.cel(g, K.rrP(620, y - 70, w, 140, 30), col, null, { off: 8, lw: 6 }); K.label(g, lab, 620 + w + 150, y, 100, 'white'); } });
          const ks = cl((l - a2 - .8) / .3); if (ks > 0) K.withT(g, 960, 950, .7 + .3 * ks, -.04, () => K.label(g, '{g:IT FITS}', 0, 0, 110, 'white')); }); }
      tag('ASSUMPTION: DAY 0 LIFT 100 kg x 64', t, S.W(26, 'lifts'), S.Le(26) + .6, { at: [.05, .9], size: 40 });
      TX.callout('PACKAGE FOR ZED!', t - S.Ls(25), 1.6, { style: 'white', in: 'pop', size: 70, at: [.6, .25] });
      S.sfx('bridge_creak', s13); S.sfx('pete_scream', S.Ls(25)); S.sfx('tyre_squeal', tSlide); S.sfx('van_catch', tCatch);
      S.cam(rig, T, S.impact(t, tCatch, .014));
      return { focus: t < tCatch ? V(...vp) : V(held.x, held.y, held.z) }; } });
  }

  // ================= S14 aftermath: cheers, Brock 'Gains!', news ticker =================
  {
    const D = sEnd - s14, zp = [103.5, 0, 2.5], vanP = [108, .02, .2];
    const rig = S.keys([[0, { pos: [76, 1.7, -2.5], look: [100, 7, 1.5], fov: 50 }], [D, { pos: [84, 1.75, -2.2], look: [102, 8.5, 1.5], fov: 50 }]]);
    shots.push({ start: s14, name: 'S14 fight 1 aftermath', fx: 'w7Day', fn(T, t) {
      S.use('city', t); dt.boardsAll('vex'); dt.bridge.set({ tilt: 1, crack: 1 }); day([96, 0, 0], { r: 45, az: -60, el: 50 });
      const zr = C.zed.pose({ pos: zp, rotY: -PI / 2 + .25, scale: SC, pose: 'stand', expr: 'happy', blush: .5, mouth: 'S', gaze: [0, -.5],
        handR: { p: [.42, 1.15 + .04 * Math.sin(t * 7), .1], f: 'g', pole: [1, -.4, .3] } }, S.zedT(t, ZH));
      L.contact(0, zp, 7, 0, .45);
      M.van.pose({ pos: vanP, rotY: PI / 2 + .3 }, t);
      const ch = t > s14 + .5;
      C.crowd.pose({ people: [...Array(30)].map((_, i) => { const x = 86 + (i % 10) * 1.3 + Math.sin(i) * .4, z = -4.5 + Math.floor(i / 10) * 2.6 + (i % 2) * .6;
        return { pos: [x, 0, z], rotY: S.face([x, 0, z], zp), state: ch ? 'cheer' : 'stand', phase: i * .29, variant: i % 4, hat: i % 5 === 0 ? 'helmet' : undefined, colors: i % 5 === 0 ? { shirt: '#5a6638', pants: '#4a5230' } : undefined }; }) }, t);
      const bp = [83.5, 0, -5.2]; const br = C.brock.pose({ pos: bp, rotY: S.face(bp, [76, 0, -2.5]) + .3, pose: 'flex', expr: 'happy', mouth: 'talk' }, t);
      const pp = [104.5, 0, -2.6]; C.pete.pose({ pos: pp, rotY: S.face(pp, [76, 0, -2.5]), pose: 'wave', expr: 'happy' }, t);
      G.confetti({ p: [92, 9, -1], t, t0: s14 + .4, n: 50, w: 12, size: .14 });
      tag('BREAKING NEWS  |  GIANT SAVES DELIVERY VAN', t, S.Ls(28) - .2, sEnd, { at: [.05, .9], size: 44 });
      TX.callout('GAINS!', t - s14 - .6, 1.4, { style: 'white', in: 'pop', size: 84, anchor: br.head, offset: [60, -110] });
      S.sfx('crowd_cheer', s14 + .4); S.sfx('camera_shutter', S.Ls(28));
      S.cam(rig, T);
      return { focus: V(zp[0], 7, zp[2]) }; } });
  }
  return shots;
}
