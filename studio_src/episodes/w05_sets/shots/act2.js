// ACT 2 (48.6-90.4 s) — OWNER: ACT2. Beats 4-6. Contract: build(S) -> [ { start, cut, fx, name, fn(T, t) } ].
// Timing follows sentences.txt / words.json (word times noted per shot). All cuts are hard; every shot is one
// smootherstep glide (window extends .5 s beyond the shot, so the camera always creeps).
// Local helpers (no new API for others):
//   GL(A, B, t0, t1)   glide in ABSOLUTE time between two framings (R.frameAt with the real 16:9 aspect).
//   loc(world, pos, rotY)  world point -> Zed floor-frame local metres (for hand/foot overrides).
// Shots (start, name): 48.60 wake · 51.30 desk · 53.20 drop · 55.90 after · 59.90 steps · 63.60 knees · 66.45 horse ·
// 67.95 crawl_out (B) · 70.50 stairs_base · 72.60 step1 · 74.90 step3 · 76.85 handrail · 79.15 lunch (A) · 80.40 pizza ·
// 82.95 water · 85.85 gasp · 87.75 chest.
export default function build(S) {
  const { V, R, sets, chars, fx, lights } = S;
  const A = sets.A, B = sets.B, Z = chars.zed;
  const PI = Math.PI, ASP = 16 / 9;
  const cl = x => Math.min(1, Math.max(0, x));
  const SS = R.ease.smoother;
  const L = (a, b, k) => a + (b - a) * k, L3 = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const eo = x => 1 - Math.pow(1 - cl(x), 3);
  const tw = S.twos, on = S.ones;
  const GL = (A0, B0, t0, t1) => { const Bx = Object.assign({}, A0, B0); return T => { const k = SS(cl((T - t0) / (t1 - t0)));
    return R.frameAt(L3(A0.p, Bx.p, k), { dist: L(A0.dist, Bx.dist, k), yaw: L(A0.yaw, Bx.yaw, k), dy: L(A0.dy, Bx.dy, k),
      screen: L3(A0.screen || [.5, .45], Bx.screen || A0.screen || [.5, .45], k), fov: L(A0.fov, Bx.fov, k), roll: L(A0.roll || 0, Bx.roll || 0, k), aspect: ASP }); }; };
  const loc = (w, pos, th) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], c = Math.cos(th), s = Math.sin(th);
    return [dx * c - dz * s, w[1] - pos[1], dx * s + dz * c]; };
  const wB = (x, y, z) => [200 + x, y, z];
  const cp = v => V(v.x, v.y, v.z);
  const shots = [], DUST = { color: '#dcd8d2' };
  const shot = (start, end, name, fxp, camA, camB, fn) => { const rig = GL(camA, camB, start - .5, end + .5);
    shots.push({ start, name, cut: true, fx: fxp, fn(T, t) { return fn(t, rig); } }); };

  // ======================= BEAT 4 (Set A, morning) =======================
  // 1) 48.60 wake — "Zed wakes up on the floor" (wakes 49.41, floor 50.25). Continuity from ACT1: on his back, feet at
  // ZFLOOR [-.35,0,.95], head -z, cracks .25 at ZIMP, bedSag 1. Low side angle; eyes open on "wakes", sits up on "floor".
  const ZF = [-.35, 0, .95], ZIMP = [-.35, .55];
  shot(48.6, 51.3, 'wake', 'interiorWarm',
    { p: [-.35, .3, -.15], dist: 1.9, yaw: PI / 2 - .15, dy: .9, fov: 36, screen: [.5, .5] }, { dist: 1.65, p: [-.35, .4, -.1] },   // R2: no near-lens chair blob
    (t, rig) => {
      const hv = x => { x = cl(x); if (x >= 1) return 1; const i = Math.floor(x * 2), f = x * 2 - i; return Math.max(0, (i + (f < .6 ? sm(f / .6) : 1)) / 2 - (f < .6 ? 0 : .04 * Math.sin(PI * (f - .6) / .4))); };
      const up = hv(seg(tw(t), 50.15, 51.1));   // R1: two efforts with a trembling pause
      A.set({ time: 'morning', bedSag: 1, cracks: .25 + .25 * sm(seg(on(t), 50.2, 50.32)), impactAt: ZIMP }); S.use('A', t);
      const awake = t >= 49.36;
      const o = Z.pose({ pos: ZF, rotY: 0, from: 'lie_back', to: 'strain_up', k: .45 * up, up: .35, strainMode: 'bed',
        eyes: awake ? (t < 49.9 ? 'half' : 'open') : 'glazed', expr: 'pain', mouth: t >= 50.2 ? 'W' : 'O', sweat: .4, blink: false,
        tremble: up > 0 ? .9 : 0 }, t);
      if (t >= 50.2) fx.floorCracks([ZIMP[0], 0, ZIMP[1] - .5], t, 50.22, { size: .8, seed: 7 });
      lights.focus(V(-.35, .3, .2)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 2) 51.30 desk — "Falling just one meter..." Zed on the desk edge (faces -x, into the room) looking down. Low angle.
  const DESK = [2.0, .76, -.62], LAND = [1.48, 0, -.5], RYD = -PI / 2;
  shot(51.3, 53.2, 'desk', 'interiorWarm',
    { p: [2.0, 1.4, -.62], dist: 2.25, yaw: -PI / 2 + .12, dy: -1.1, fov: 46, screen: [.5, .5] }, { dist: 1.95, dy: -.95, yaw: -PI / 2 + .24 },   // R3: more creep
    (t, rig) => {
      A.set({ time: 'morning', bedSag: 1, cracks: .25, impactAt: ZIMP }); S.use('A', t);
      const g = t > 52.55 && t < 52.8;
      const o = Z.pose({ pos: DESK, rotY: RYD, ceilY: 2.6, pose: 'stand', look: [0, .42], eyes: 'wide', expr: 'panic', mouth: g ? 'X' : 'W', sweat: .8, tremble: .25 }, t);
      fx.contactShadow(DESK, .9);
      lights.focus(V(2.0, 1.5, -.62)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 3) 53.20 drop — step off 53.26, impact 53.40 (on "hits" 53.45). 3/4 front wide, speedlines, dust, shock, cracks, shake.
  const T_OFF = 53.26, T_HIT = 53.40;
  shot(53.2, 55.9, 'drop', 'interiorWarm',
    { p: [1.75, 1.15, -.55], dist: 3.3, yaw: -PI / 2 + .3, dy: .15, fov: 42, screen: [.5, .5] }, { dist: 2.8, p: [1.6, .8, -.5] },
    (t, rig) => {
      const hit = t >= T_HIT;
      A.set({ time: 'morning', bedSag: 1, cracks: hit ? .6 * Math.sqrt(cl((Math.floor(t * 30) / 30 - T_HIT) / .18)) + .02 : .25, impactAt: hit ? [LAND[0], LAND[2]] : ZIMP }); S.use('A', t);
      let o;
      if (t < T_OFF) {   // tiny anticipation dip
        const d = t > T_OFF - .1 ? -.05 : 0;
        o = Z.pose({ pos: DESK, rotY: RYD, ceilY: 2.6, pose: 'stand', look: [0, .35], eyes: 'wide', expr: 'panic', mouth: 'W', sweat: .8, hipY: d, ones: true }, t);
        fx.contactShadow(DESK, .9);
      } else if (!hit) { // fall on ones: forward off the desk, then straight down (10 g)
        const k = cl((on(t) - T_OFF) / (T_HIT - T_OFF)), y = DESK[1] * (1 - k * k), x = L(DESK[0], LAND[0], Math.min(1, k * 1.6)), z = L(DESK[2], LAND[2], k);
        o = Z.pose({ pos: [x, y, z], rotY: RYD, ceilY: 2.6, pose: 'jump', jumpH: 0, eyes: 'wide', expr: 'panic', mouth: 'O', ones: true }, t);
        const sq = Z.root.children[0].scale; sq.y *= 1.15; sq.x *= .92; sq.z *= .92;   // smear stretch
        fx.speedLines([0, -1], t, 1, { center: cp(o.head), clear: .18 });
        fx.contactShadow(LAND, 1, { lift: y });
      } else {
        const a = t - T_HIT;
        o = Z.pose({ pos: LAND, rotY: RYD, pose: 'knees_buckle', buckle: 1, dense: .22 * Math.exp(-a * 2.5) + .08, hit: T_HIT, hitAmp: 1.5,
          eyes: a < 1.1 ? 'squeeze' : 'glazed', expr: 'pain', mouth: a < 1.1 ? 'W' : 'O', sweat: .6 }, t);
        fx.contactShadow(LAND, 1.1);
        fx.dustPuff(LAND, t, T_HIT, 1.0, DUST); fx.shockLines(LAND, t, T_HIT, { size: 1.3 }); fx.floorCracks(LAND, t, T_HIT, { size: 1.3, seed: 2 });
        fx.plasterFall([1.4, 2.58, -.45], t, T_HIT + .05, { count: 6, spread: .3 });
      }
      S.flash(t, [T_HIT]);
      lights.focus(V(1.6, .9, -.5)); S.cam(rig, t, S.impact(t, T_HIT, .024)); return { focus: cp(o.head) };
    });

  // 4) 55.90 after — "Like jumping off a three story building" (three 57.95). Front MCU, crumpled; plaster rains on him.
  shot(55.9, 59.9, 'after', 'interiorWarm',
    { p: [1.45, .9, -.5], dist: 1.9, yaw: -PI / 2 - .2, dy: -.06, fov: 30, screen: [.5, .45] }, { dist: 1.6, dy: -.02, yaw: -PI / 2 - .08 },   // R3: + slow orbit
    (t, rig) => {
      A.set({ time: 'morning', bedSag: 1, cracks: .6, impactAt: [LAND[0], LAND[2]] }); S.use('A', t);
      const ph = t >= 57.9;
      const o = Z.pose({ pos: LAND, rotY: RYD, pose: 'knees_buckle', buckle: 1, dense: .08, hit: 57.95, hitAmp: .45,
        eyes: ph ? 'squeeze' : 'glazed', expr: 'pain', mouth: ph ? 'W' : 'O', sweat: .5, look: [0, .1] }, t);
      fx.plasterFall([1.42, 2.58, -.5], t, 57.62, { count: 6, spread: .22, size: 1.1 });
      fx.floorCracks(LAND, t, 50, { size: 1.3, seed: 2 });
      fx.contactShadow(LAND, 1.1);
      lights.focus(V(1.48, .9, -.5)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 5) 59.90 steps — "Every step lands with ten times the force" (lands 60.84, ten 61.55). Low feet shot, boards break.
  { const P0 = [LAND[0] - .05, 0, LAND[2]], ry = RYD, FX0 = .105;
    const walk = (t) => { const q = tw(t);
      const d = q < 60.55 ? 0 : q < 60.8 ? .18 * sm(seg(q, 60.55, 60.8)) : q < 61.25 ? L(.18, .36, seg(q, 60.8, 61.25)) : .36 + .18 * sm(seg(q, 61.25, 61.5));
      const kR = seg(on(t), 60.55, 60.8), kL = seg(on(t), 61.25, 61.5);
      const fR = .5 * sm(kR), fL = .86 * sm(kL);
      const yR = .085 + .045 * Math.sin(PI * kR), yL = .085 + .045 * Math.sin(PI * kL) - .2 * sm(seg(on(t), 61.5, 61.6));   // R3: feet drag, barely lifted
      return { d, fR, fL, yR, yL, mR: kR > 0 && kR < 1, mL: kL > 0 && kL < 1 }; };
    const HOLE = [P0[0] - .86, P0[2] - FX0];
    shot(59.9, 63.6, 'steps', 'interiorWarm',
      { p: [P0[0] - .3, .8, P0[2]], dist: 1.95, yaw: -PI / 2 + .22, dy: -.5, fov: 50, screen: [.5, .5] }, { p: [P0[0] - .42, .8, P0[2]], dist: 1.9 },   // R2: smaller move, no near-lens props   // R1: low angle, head+tuft in frame
      (t, rig) => {
        const brk = t >= 61.5;
        A.set({ time: 'morning', bedSag: 1, cracks: brk ? .97 * Math.sqrt(cl((Math.floor(t * 30) / 30 - 61.5) / .2)) + .02 : 0, impactAt: HOLE }); S.use('A', t);
        const w = walk(t), pos = [P0[0] - w.d, 0, P0[2]];
        const dip = [60.8, 61.5].reduce((m, h) => t >= h ? Math.max(m, Math.exp(-(t - h) * 5) * Math.min(1, (t - h) / .05)) : m, 0);   // R2: heavy plant -> deep knee dip
        const o = Z.pose({ pos, rotY: ry, pose: brk ? { stand: .5, knees_buckle: .5 } : { stand: .65 - .4 * dip, knees_buckle: .35 + .4 * dip }, buckle: brk ? .75 : .45 + .45 * dip, hipY: -.06 - .09 * dip, lean: .32 + .06 * dip,   // R3: back bent, deep knees
          footR: { p: [FX0, w.yR, w.fR - w.d], plant: w.mR ? 0 : 1 }, footL: { p: [-FX0, w.yL, w.fL - w.d], plant: brk ? .3 : (w.mL ? 0 : 1) },
          hit: [60.8, 61.5], hitAmp: .8, eyes: brk ? 'squeeze' : 'half', expr: 'pain', mouth: brk ? 'W' : 'S', sweat: .5 }, t);
        const fR = [P0[0] - .5, 0, P0[2] + FX0];
        fx.floorCracks(fR, t, 60.8, { size: .7, seed: 5 }); fx.dustPuff(fR, t, 60.8, .35, DUST);
        fx.dustPuff([HOLE[0], 0, HOLE[1]], t, 61.5, .6, DUST); fx.shockLines([HOLE[0], 0, HOLE[1]], t, 61.5, { size: .8, burst: false });
        fx.floorCracks(LAND, t, 50, { size: 1.3, seed: 2 });
        fx.contactShadow(pos, 1);
        S.flash(t, [61.5], .12);
        lights.focus(V(pos[0], .6, pos[2])); S.cam(rig, t, S.impact(t, 60.8, .009) || S.impact(t, 61.5, .016)); return { focus: V(pos[0] - .3, .25, pos[2]) };
      });
    // 6) 63.60 knees — "His knees were built for one Zed" (knees 63.91). Knees knock + buckle, joint crack. Low front MCU.
    const PK = [P0[0] - .54, 0, P0[2]], footHole = loc([HOLE[0], -.1, HOLE[1]], PK, ry);
    const kneeP = (t, extra = {}) => Object.assign({ pos: PK, rotY: ry, pose: 'knees_buckle', lean: .25, footL: { p: footHole, plant: .3 }, tremble: .7, sweat: .6, expr: 'pain' }, extra);
    shot(63.6, 66.45, 'knees', 'interiorWarm',
      { p: [PK[0] - .05, .82, PK[2]], dist: 1.8, yaw: -PI / 2 + .05, dy: -.15, fov: 48, screen: [.5, .5] }, { dist: 1.65, p: [PK[0] - .05, .8, PK[2]] },   // R1: room for the tuft
      (t, rig) => {
        A.set({ time: 'morning', bedSag: 1, cracks: .97, impactAt: HOLE }); S.use('A', t);
        const b = t < 63.88 ? .45 : .45 + .55 * eo(seg(t, 63.88, 64.1));
        const o = Z.pose(kneeP(t, { buckle: b, hit: 63.88, hitAmp: .6, eyes: t < 63.88 ? 'half' : 'squeeze', mouth: t < 63.88 ? 'S' : 'W' }), t);
        fx.contactShadow(PK, 1);
        lights.focus(V(PK[0], .7, PK[2])); S.cam(rig, t); return { focus: cp(o.head) };
      });
    // 7) 66.45 horse — "Not a horse" (horse 66.90). Wider; white horse outline flashes behind him for 8 frames.
    shot(66.45, 67.95, 'horse', 'interiorWarm',
      { p: [PK[0], .8, PK[2]], dist: 2.4, yaw: -PI / 2 + .1, dy: .25, fov: 40, screen: [.5, .52] }, { dist: 2.2 },
      (t, rig) => {
        A.set({ time: 'morning', bedSag: 1, cracks: .97, impactAt: HOLE }); S.use('A', t);
        const o = Z.pose(kneeP(t, { buckle: 1, eyes: t > 66.86 && t < 67.2 ? 'wide' : 'half', mouth: 'O' }), t);
        const f = Math.floor((t - 66.86) * 30); const k = f < 0 ? 0 : f < 6 ? 1 : f < 8 ? 1 - (f - 5) / 3 : 0;
        fx.horseSilhouette(PK, k, { height: 2.0, push: .7, color: [1.15, 1.15, 1.1] });
        fx.contactShadow(PK, 1);
        lights.focus(V(PK[0], .7, PK[2])); S.cam(rig, t); return { focus: cp(o.head) };
      });
  }

  // ======================= BEAT 5 (Set B, street) =======================
  // 8) 67.95 crawl_out — "He crawls outside anyway" (crawls 68.12). Door bangs open 68.02, Zed crawls out, passer-by walks on.
  shot(67.95, 70.5, 'crawl_out', 'exteriorDay',
    { p: wB(-3.0, .7, -2.4), dist: 5.8, yaw: .55, dy: 1.7, fov: 34, screen: [.5, .5] }, { p: wB(-3.0, .6, -1.9), dist: 5.2, yaw: .5 },
    (t, rig) => {
      S.use('B', t); B.door(eo(seg(t, 68.0, 68.22))); B.walkers(t, { offset: -15.8, anchor: 69.3, only: [0] });
      const q = tw(t), d = 1.9 * sm(seg(q, 68.3, 70.7)), pos = wB(-3.0, 0, -3.95 + d);
      const o = Z.pose({ pos, rotY: 0, pose: 'crawl', phase: d / .42, eyes: 'half', expr: 'determined', mouth: 'S', sweat: .5 }, t);
      fx.contactShadow([pos[0], 0, pos[2] + .4], 1.1, { sz: 1.6 });
      lights.focus(V(pos[0], .5, pos[2] + .5)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 9) 70.50 stairs_base — "One flight of stairs now costs..." (stairs 71.24). Low angle, stairs tower, passer-by trots down.
  const RYS = PI / 2;
  shot(70.5, 72.6, 'stairs_base', 'exteriorDay',
    { p: wB(1.0, .8, .3), dist: 3.4, yaw: -PI / 2 + .85, dy: -.5, fov: 40, screen: [.5, .5] }, { dist: 3.0, p: wB(1.0, .85, .35) },
    (t, rig) => {
      S.use('B', t); B.walkers(t, { offset: -23.48, anchor: 71.6, only: [0] });
      const q = tw(t), x = L(-.7, .2, sm(seg(q, 70.3, 71.15))), pos = wB(x, 0, .55);
      const reach = sm(seg(q, 71.2, 71.5));
      const hR = loc(wB(1.2, .25, .45), pos, RYS);   // R2: hand on the tread, forearm clears the riser
      const o = Z.pose({ pos, rotY: RYS, pose: 'crawl', phase: x / .42, handR: reach > 0 ? { p: hR, f: 'g', k: reach } : undefined,
        look: [0, -.35 * reach], eyes: reach > 0 ? 'open' : 'half', expr: reach > 0 ? 'pain' : 'determined', mouth: reach > 0 ? 'W' : 'S', sweat: .6 }, t);
      fx.contactShadow([pos[0] + .4, 0, pos[2]], 1.1, { sx: 1.6, sz: .8 });
      lights.focus(V(pos[0] + .4, .5, pos[2])); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 10) 72.60 step1 — "...the energy of climbing ten floors" (ten 73.47). Zed hauls himself onto step 1, groans. High front MCU.
  { const pos = wB(.75, 0, .55);
    shot(72.6, 74.9, 'step1', 'exteriorDay',
      { p: wB(.85, 1.05, .55), dist: 2.6, yaw: PI / 2 + .3, dy: 1.05, fov: 40, screen: [.5, .5] }, { dist: 2.35 },   // R1: above the landing ledge, tuft in frame
      (t, rig) => {
        S.use('B', t); B.walkers(t, { only: [1, 2] });
        const hv = x => { x = cl(x); if (x >= 1) return 1; const i = Math.floor(x * 2), f = x * 2 - i; return Math.max(0, (i + (f < .65 ? sm(f / .65) : 1)) / 2 - (f < .65 ? 0 : .05 * Math.sin(PI * (f - .65) / .35))); };
        const kk = hv(seg(tw(t), 72.72, 73.95)), land = t >= 73.95 ? Math.exp(-(t - 73.95) * 5) * Math.min(1, (t - 73.95) / .05) : 0;   // R2: two hauls with a pause, then the weight lands
        // R3: feet no longer slide during the blend: right foot steps up onto the tread on haul 1, left foot steps in on haul 2, each planted otherwise
        const fR = sm(cl(kk / .5)), fLk = sm(cl((kk - .5) / .5)), mix = (a, b, k) => a.map((v, j) => L(v, b[j], k));
        const pR = mix([.119, .0765, -.191], [.119, .265, .3], fR); pR[1] += .08 * Math.sin(PI * fR);
        const pL = mix([-.119, .0765, -.37], [-.105, .085, -.102], fLk); pL[1] += .05 * Math.sin(PI * fLk);
        const o = Z.pose({ pos, rotY: RYS, from: 'crawl', to: 'climb_step', k: kk, hipY: -.08 * land, hit: 73.95, hitAmp: .5, phase: 0, stepH: .18, stepZ: .3, stepLeg: 'R',
          footR: { p: pR, plant: fR > 0 && fR < 1 ? 0 : 1, pitch: .5 * (1 - fR) }, footL: { p: pL, plant: fLk > 0 && fLk < 1 ? 0 : 1, pitch: .5 * (1 - fLk) },
          eyes: t < 73.45 ? 'half' : 'squeeze', expr: 'pain', mouth: t < 73.45 ? 'S' : 'W', sweat: .8, tremble: .6 }, t);
        fx.contactShadow(pos, 1);
        lights.focus(V(pos[0], .8, pos[2])); S.cam(rig, t, S.impact(t, 73.95, .012)); return { focus: cp(o.head) };
      }); }

  // 11) 74.90 step3 — "By step three" (three 75.51). Zed on the 3rd tread, clinging to the handrail. High wide from the stair top.
  const P3 = wB(1.75, .54, .86), RY3 = 1.1;
  const railHands = () => ({ handL: { p: loc(B.handrailAt(2.4).toArray(), P3, RY3), f: 'g' }, handR: { p: loc(B.handrailAt(1.7).toArray(), P3, RY3), f: 'g' } });
  const clingP = (t, extra) => Object.assign({ pos: P3, rotY: RY3, pose: 'climb_step', stepH: .18, stepZ: .3, stepLeg: 'R', lean: .1, sweat: .9, expr: 'pain' }, railHands(), extra);
  shot(74.9, 76.85, 'step3', 'exteriorDay',
    { p: wB(1.85, 1.2, .85), dist: 2.7, yaw: PI / 2 + .3, dy: 1.0, fov: 38, screen: [.5, .55] }, { dist: 2.45 },
    (t, rig) => {
      S.use('B', t); B.walkers(t, { only: [1, 2] });
      const o = Z.pose(clingP(t, { eyes: 'half', mouth: 'S', look: [.2, -.1] }), t);
      fx.contactShadow(P3, 1);
      lights.focus(V(P3[0], 1.2, P3[2])); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 12) 76.85 handrail — "Zed is negotiating with the handrail" (negotiating 76.92-77.74). ECU, silent mouth talk, heavy sweat.
  shot(76.85, 79.15, 'handrail', 'exteriorDay',
    { p: wB(1.9, 1.6, 1.0), dist: 1.6, yaw: PI / 2 - .12, dy: .1, fov: 32, screen: [.5, .45] }, { dist: 1.4 },
    (t, rig) => {
      S.use('B', t); B.walkers(t, { only: [1, 2] });
      const talk = t >= 76.9 && t < 78.66;
      const o = Z.pose(clingP(t, { eyes: t > 78.7 ? 'closed' : 'half', mouth: talk ? 'talk:3' : (t > 78.7 ? 'O' : 'S'), look: [.45, .05], gaze: [-.5, -.2], blink: false }), t);
      fx.sweatDrops(cp(o.head), t, 77.2, true, { floorY: .54, r: .3, count: 4, rotY: RY3, seed: 2 });
      fx.contactShadow(P3, 1);
      lights.focus(V(P3[0], 1.2, P3[2])); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // ======================= BEAT 6 (Set A, day) =======================
  const STOOL = [1.15, 0, 1.37], RYT = PI;
  const tableHands = { handL: { p: loc([1.32, .77, 1.06], STOOL, RYT), f: 'g' }, handR: { p: loc([.98, .77, 1.06], STOOL, RYT), f: 'g' } };
  // 13) 79.15 lunch — "Lunch." (79.25). The pizza box lid flips open in front of seated Zed.
  shot(79.15, 80.4, 'lunch', 'interiorWarm',
    { p: [1.3, .95, 1.05], dist: 1.8, yaw: PI + .35, dy: 1.05, fov: 36, screen: [.5, .5] }, { dist: 1.65 },
    (t, rig) => {
      A.set({ time: 'day', bedSag: 1, pizzaOpen: eo(seg(on(t), 79.18, 79.36)), slice: 'box' }); S.use('A', t);
      const o = Z.pose(Object.assign({ pos: STOOL, rotY: RYT, pose: 'sit', seatH: .49, eyes: t > 79.25 ? 'wide' : 'half', expr: 'happy', mouth: t > 79.25 ? 'O' : 'X', look: [0, .3] }, tableHands), t);
      lights.focus(V(1.3, .9, 1.1)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 14) 80.40 pizza — "A slice of pizza weighs one kilo" (one 81.86, kilo 82.16). Arms shake, slice drops, plate breaks.
  { const T_DROP = 82.0, T_PL = 82.1, PLATE = [1.03, .755, .86];
    const holdP = (t, extra) => Object.assign({ pos: STOOL, rotY: RYT, pose: 'sit', seatH: .49, handL: { p: [-.11, .24, .3], f: 'u' }, handR: { p: [.11, .24, .3], f: 'u' },   /* R1: slice a bit higher */
      prop: 'pizza', propHand: 'both', droop: 1.3, tremble: .8, expr: 'determined', eyes: 'open', mouth: 'W', sweat: .6, look: [0, .25] }, extra);
    let H0 = null;
    shot(80.4, 82.95, 'pizza', 'interiorWarm',
      { p: [1.1, 1.3, 1.15], dist: 1.95, yaw: PI + .7, dy: .02, fov: 36, screen: [.5, .5] }, { dist: 1.8 },   // R1: 3/4 side MCU: tuft + the slice drooping in profile
      (t, rig) => {
        A.set({ time: 'day', bedSag: 1, pizzaOpen: 1, slice: 'hidden', plateCrack: t >= T_PL ? .35 + .65 * eo(seg(on(t), T_PL, T_PL + .14)) : 0 }); S.use('A', t);
        if (!H0) { Z.pose(holdP(T_DROP), T_DROP); H0 = Z.anchors.hold.getWorldPosition(V(0, 0, 0)); }
        let o;
        if (t < T_DROP) o = Z.pose(holdP(t, { look: [0, .25 + .1 * seg(t, 81.6, 82)] }), t);
        else {
          o = Z.pose(holdP(t, { prop: null, tremble: .2, eyes: 'wide', expr: 'panic', mouth: 'O', hit: T_PL, hitAmp: .3 }), t);
          const pz = Z.props.pizza, k = cl((on(t) - T_DROP) / (T_PL - T_DROP)), w = V(L(H0.x, PLATE[0], k), L(H0.y, PLATE[1], k * k), L(H0.z, PLATE[2], k));
          if (pz.parent !== Z.root) Z.root.add(pz);
          pz.visible = true; pz.position.copy(Z.root.worldToLocal(w)); pz.rotation.set(L(-.6, 0, k), .4, 0); pz.scale.setScalar(1.6 * .85);
          if (k < 1) fx.speedLines([0, -1], t, .7, { center: w });
          fx.dustPuff(PLATE, t, T_PL, .22, DUST);
        }
        S.flash(t, [T_PL], .1);
        lights.focus(V(1.12, 1.0, 1.2)); S.cam(rig, t); return { focus: cp(o.head) };
      }); }

  // 15) 82.95 water — "a glass of water, two and a half" (glass 83.11, water 83.60). Water slams down like concrete; he sputters.
  { const feet = { footL: { p: [-.13, .085, .26], plant: 1 }, footR: { p: [.13, .085, .26], plant: 1 } };
    shot(82.95, 85.85, 'water', 'interiorWarm',
      { p: [1.15, 1.15, 1.3], dist: 1.75, yaw: PI + .32, dy: .15, fov: 30, screen: [.5, .45] }, { dist: 1.55 },
      (t, rig) => {
        A.set({ time: 'day', bedSag: 1, pizzaOpen: 1, slice: 'hidden', plateCrack: 1, water: 0 }); S.use('A', t);
        const sp = t >= 84.1, dr = sp ? .25 : sm(seg(t, 83.12, 83.48));
        const o = Z.pose(Object.assign({ pos: STOOL, rotY: RYT, pose: 'drink_tilt', drink: dr, hipY: -.06, prop: 'glass', glassFill: t < 83.58 ? .8 : .12,
          hit: [83.6, 84.1], hitAmp: .7, eyes: t < 83.58 ? 'half' : 'squeeze', expr: t < 83.58 ? 'neutral' : 'pain', mouth: sp ? (Math.floor(t * 12) % 3 ? 'O' : 'W') : 'O', sweat: .4 }, feet), t);
        const m = cp(o.mouth);
        fx.heavyWater(V(m.x, m.y + .32, m.z - .05), t, 83.56, { to: m.y, count: 5, size: .9, splat: false });
        fx.heavyWater(m, t, 84.1, { v: [0, 1.4, -2.2], to: .745, count: 6, size: .75 });
        lights.focus(V(1.15, 1.1, 1.3)); S.cam(rig, t); return { focus: cp(o.head) };
      }); }

  // 16) 85.85 gasp — "And every breath..." (breath 86.51). On his back on the floor; ECU top-down on the face, gasping.
  const PB = [.35, 0, 1.3];
  const breathe = (t, amp) => { const q = tw(t), b = Math.pow(.5 - .5 * Math.cos(2 * PI * (q - 85.8) / 1.1), .7); const u = Z.rig.upper.scale; u.x *= 1 + 2 * amp * b; u.z *= 1 + 2.8 * amp * b; u.y *= 1 + .8 * amp * b; Z.rig.head.position.y += .05 * amp * b; return b; };   // R2: hard heaving chest + shoulders
  shot(85.85, 87.75, 'gasp', 'interiorWarm',
    { p: [.35, .3, -.12], dist: 1.75, yaw: .0, dy: 1.45, fov: 36, screen: [.5, .56] }, { dist: 1.6, dy: 1.32 },   // R2: head + tuft fully in frame
    (t, rig) => {
      A.set({ time: 'day', bedSag: 1, pizzaOpen: 1, slice: 'hidden', plateCrack: 1, water: 0 }); S.use('A', t);
      const g = t >= 86.46 && t < 86.95;
      const o = Z.pose({ pos: PB, rotY: 0, pose: 'lie_back', eyes: g ? 'wide' : 'half', expr: 'pain', mouth: g ? 'O' : (Math.floor(t * 6) % 2 ? 'O' : 'W'), sweat: .8, blink: false }, t);
      breathe(t, .07);
      lights.focus(V(.35, .3, .5)); S.cam(rig, t); return { focus: cp(o.head) };
    });

  // 17) 87.75 chest — "...lifting a chest that is ten times heavier" (chest 87.84, ten 88.66). Side MCU, weight arrows slam.
  shot(87.75, 90.4, 'chest', 'interiorWarm',
    { p: [.35, .42, .7], dist: 2.0, yaw: -PI / 2 + .38, dy: .62, fov: 34, screen: [.5, .52] }, { dist: 1.75 },
    (t, rig) => {
      A.set({ time: 'day', bedSag: 1, pizzaOpen: 1, slice: 'hidden', plateCrack: 1, water: 0 }); S.use('A', t);
      const o = Z.pose({ pos: PB, rotY: 0, pose: 'lie_back', hit: [87.8, 88.64], hitAmp: .7, eyes: t < 87.8 ? 'half' : 'squeeze', expr: 'pain', mouth: Math.floor(t * 6) % 2 ? 'O' : 'W', sweat: .8 }, t);
      breathe(t, .05);
      const c = Z.rig.upper.getWorldPosition(V(0, 0, 0));
      const hp = cp(o.head), ap = V(c.x, c.y, c.z).lerp(V(PB[0], c.y, PB[2]), .5); ap.addScaledVector(ap.clone().sub(hp).setY(0).normalize(), .12); ap.y = c.y + .22;   // R1: arrows on the belly, away from the face
      fx.weightArrows(ap, seg(t, 87.69, 88.06), { t, count: 3, size: .65 });   // R3: contact frame = 87.8 (impact kick)
      fx.dustPuff([PB[0], 0, PB[2] - .45], t, 87.8, .5, DUST); fx.floorCracks([PB[0], 0, PB[2] - .45], t, 87.8, { size: .7, seed: 9 });   // R1: slam reads on the floor
      S.flash(t, [87.8, 88.64], .12);
      lights.focus(V(.35, .4, .7)); S.cam(rig, t, S.impact(t, 87.8, .02) || S.impact(t, 88.64, .014)); return { focus: cp(o.head) };
    });

  return shots;
}
