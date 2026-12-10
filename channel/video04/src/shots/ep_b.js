// W06 FULL video, PART A: S09-S17 (VO lines 17-33). OWNER: W06 builder. build(S) -> [ { start, name, fx, fn(T, t) } ].
// Every time is derived from the VO (S.Ls / S.Le / S.W / S.gap) -> the real F5 VO re-syncs everything. Word cues go through Wx()
// (tries spellings, else the word's relative position inside the line).
// Sets: sets/ep_b_stages.js (LIV Day 3 living room M=4, YARD Day 4 porch roof + lawn M=8, LAWN Day 5 grass jungle M=24).
// Cards: shots/ep_b_mg.js. Counter (DAY / height) always on: Day 3 22 cm, Day 4 11 cm, Day 5 5.5 cm (rolls on the spoken number).
// Shots:  S09 L17 sneak + cat reveal | S10 L18-19 standoff, whip to Brock in the window | S11 L20-21 pounce, jump to the shelf, Mom
//         S12 L22-24 dog bowl, Mom pours, Pete at the gate | S13 L25 Biscuit over the bowl, pot | S14 L26-27 bark, fall, landing
//         S15 L28-29 grass jungle, shiver, battery | S16 L30-31 breakfasts, strawberry lift at the ant hill | S17 L32-33 Brock push-ups (+ hold to the end)
import buildStages from '../sets/ep_b_stages.js';
import makeMG from './ep_b_mg.js';
import makePM from './pilot_mg.js';
export default function build(S) {
  const { V, chars: { zed, mom, pete, brock, biscuit, cat }, fx, cue, THREE, R } = S;
  const TX = fx.text, PI = Math.PI, F = 1 / 30;
  const { Ls, Le, W, gap, seg, SS, L } = S, clamp = S.clamp;
  const ST = buildStages(S), MB = makeMG(S), PM = makePM(S), { LIV, YARD, LAWN } = ST;
  const Wx = (i, words, frac, nth = 0) => { for (const x of words) { try { return W(i, x, nth); } catch (e) { /* next */ } } return Ls(i) + frac * (Le(i) - Ls(i)); };
  const out = x => 1 - Math.pow(1 - clamp(x), 3), inn = x => Math.pow(clamp(x), 3);
  const spring = (a, w = 16, z = 9) => a <= 0 ? 0 : 1 - Math.exp(-z * a) * Math.cos(w * a);   // ~17 % overshoot at ~6 f, settled by ~.5 s
  const ant = (t, t0, n = 6) => { const a = t - (t0 - n * F); return a < 0 || a > n * F ? (a > n * F ? 1 : 0) : Math.sin(a / (n * F) * PI / 2); };   // 0 -> 1 over the n frames before t0
  const lerpA = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const hd = (x, y, z, sx = 1, k = 1) => ({ p: [x, y, z], f: 'g', pole: [.8 * sx, -.4, -.2], k });
  const mixH = (A, B, k) => (A && B) ? { p: lerpA(A.p, B.p, k), f: 'g', pole: B.pole, k: L(A.k ?? 1, B.k ?? 1, clamp(k)) } : B ? Object.assign({}, B, { k: clamp(k) * (B.k ?? 1) }) : A ? Object.assign({}, A, { k: (1 - clamp(k)) * (A.k ?? 1) }) : undefined;
  const vis = (t, ls, rest = 'S') => cue.viseme(t, ls) || rest;   // word visemes even while the placeholder VO is silent (the env lip-sync in world.js takes over with real audio)
  const zsh = (p, s, o) => fx.contactShadow(p, s, o);
  const sparkle = (pos, t, t0, size = .3, col = '#fff2a0') => fx.shockLines(pos, t, t0, { size, up: 0, burst: true, rays: true, color: col });
  // ---- camera kit: state helpers + layers (punch-in on every gag peak, impact shake, whip) ----
  const fr = (P, o) => R.frameAt(P.isVector3 ? [P.x, P.y, P.z] : P, Object.assign({ aspect: 16 / 9 }, o));
  const look = (pos, at, fov) => R.state(pos, at.isVector3 ? [at.x, at.y, at.z] : at, fov, 0);
  const pk = (t, t0, deg = -5, up = .16, hold = .5, rel = .6) => { const a = t - t0; if (a < 0) return null; return { fov: deg * out(a / up) * (1 - SS(seg(a, up + hold, up + hold + rel))) }; };
  const shk = (t, tHit, amp = .012, decay = .16) => (t < tHit || t > tHit + decay * 7) ? null : R.shake(t, tHit, amp, decay, { fovKick: -1.5 });
  const whipIn = (T, yaw = .45, pitch = 0, dur = .24) => R.whip(T, { mode: 'in', at: 0, dur, yaw, pitch, fovKick: 8 });
  const PUSH = 1.12;   // every sub-shot ends >= 110 % (fov / 1.12) unless it dollies >= .3 m
  // ---- per-frame reset of everything this file touches ----
  const bag = new THREE.Mesh(new THREE.BoxGeometry(.32, .42, .14), new THREE.MeshStandardMaterial({ color: '#e85a4f', roughness: .8 })); bag.visible = false; S.core.scene.add(bag);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#22a39b', roughness: .8, side: THREE.DoubleSide })); canopy.visible = false; canopy.castShadow = true; S.core.scene.add(canopy);   // FULL1: hoodie parachute
  const pkg = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .3), new THREE.MeshStandardMaterial({ color: '#c8925a', roughness: .9 })); pkg.visible = false; S.core.scene.add(pkg);
  const zWarm = new THREE.PointLight('#ffc890', 0, 3, 1.5); S.core.scene.add(zWarm);   // full5: warm key on Zed's head (S15)
  const seed = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#c9a25a', roughness: .7 })); seed.scale.set(.05, .035, .035); seed.visible = false; S.core.scene.add(seed);
  const r0 = fx.reset; fx.reset = (...a) => { ST.hideAll(); zWarm.intensity = 0; seed.visible = false; for (const c of [mom, pete, brock, cat]) { c.root.scale.setScalar(1); c.root.rotation.x = 0; } bag.visible = pkg.visible = canopy.visible = false;
    YARD.pot.rotation.set(0, 0, 0); YARD.pour.forEach(k => k.visible = false); YARD.munch.visible = false; YARD.soil.forEach(k => k.visible = false); LIV.cushion.scale.set(1.5, .6, 1.3); LAWN.puffs.forEach(p => p.visible = false); const rr = r0(...a); zed.rig.headFill.value = .35; return rr; };   // full3: head-only fill keeps Zed's head white in shade (every shot, Part B too; pilot shots may raise it)
  // scaled side characters: pose, then scale about pos; returns live world anchors
  const folk = (c, p, t, s) => { c.pose(Object.assign({ blink: true }, p), t); c.root.scale.setScalar(s); c.root.updateMatrixWorld(true);
    const g = k => c.anchors[k] ? c.anchors[k].getWorldPosition(V(0, 0, 0)) : null; return { head: g('head'), handL: g('handL'), handR: g('handR'), hold: g('hold'), mouth: g('mouth') }; };
  const dog = (p, t, s) => { biscuit.pose(Object.assign({ blink: true }, p), t); biscuit.root.scale.setScalar(s); biscuit.root.updateMatrixWorld(true);
    return { head: biscuit.anchors.head.getWorldPosition(V(0, 0, 0)), mouth: biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)) }; };
  // ---- Zed pose beats: [[t0, pose], ...]. A new preset springs in with overshoot (from/to t0 spring, bounce .22); hand overrides blend with a
  //      ~17 % overshoot spring; every beat change gets a 6-frame anticipation (hips dip + lean against the move) before it. ----
  const zbeat = (t, beats) => { let i = 0; while (i + 1 < beats.length && t >= beats[i + 1][0]) i++;
    const [t0, P] = beats[i], prev = i ? beats[i - 1][1] : P, p = Object.assign({}, P), a = t - t0;
    if (i && prev.pose !== P.pose) { p.from = prev.pose; p.to = P.pose; p.t0 = t0; p.dur = P.dur ?? .4; p.bounce = .22; delete p.pose; }
    const k = i ? spring(a, P.w ?? 16, P.z ?? 9) : 1;
    for (const h of ['handL', 'handR']) if (prev[h] || P[h]) p[h] = i ? mixH(prev[h], P[h], k) : P[h];
    if (i + 1 < beats.length) { const [tn, N] = beats[i + 1], u = ant(t, tn, N.ant ?? 6); if (u > 0 && u < 1) { p.hipY = (p.hipY || 0) - .05 * u * (N.antAmt ?? 1); p.lean = (p.lean || 0) - .14 * u * (N.antDir ?? 1); } }
    p._k = k; p._i = i; return p; };
  // sneak / walk / back-pedal cycle (feet + bob) in Zed's floor frame; ph in cycles
  const zwalk = (ph, k = 1, o = {}) => { const a = ph * PI * 2, st = .2 * k, lift = o.lift ?? .1;
    const ft = i => { const b = a + i * PI, l = Math.max(0, Math.sin(b)); return { p: [(i ? 1 : -1) * .105, .085 + lift * l * k, -Math.cos(b) * st], plant: l > .05 ? 0 : 1, pitch: -.4 * l * k, pole: [0, 0, 1] }; };
    return { footL: ft(0), footR: ft(1), hipY: (o.hipY ?? -.02) * k + .025 * k * Math.abs(Math.sin(a)) }; };
  const zpose = (p, t, s) => { const r = zed.pose(Object.assign({ scale: s }, p), t); S.lights.focus(r.head); return { head: r.head.clone(), handL: r.handL.clone(), handR: r.handR.clone(), hold: r.hold.clone(), mouth: r.mouth ? r.mouth.clone() : r.head.clone() }; };
  // ---- counter (always on) ----
  const tR3 = Wx(17, ['three'], .1), tR4 = Wx(22, ['four'], .1), tR5 = Wx(28, ['five'], .1);
  const counter = t => {
    if (t < tR3) return PM.sizeTag(9, 'DAY 2', 44, 'cm', { k: .25, noIn: true });
    if (t < tR4) return PM.sizeTag(t - tR3, 'DAY 3', 22, 'cm', { from: 44, k: .125, kFrom: .25, noIn: true, dec: 0 });
    if (t < tR5) return PM.sizeTag(t - tR4, 'DAY 4', 11, 'cm', { from: 22, k: .0625, kFrom: .125, noIn: true, dec: 0 });
    return PM.sizeTag(t - tR5, 'DAY 5', 5.5, 'cm', { from: 11, k: 1 / 32, kFrom: .0625, noIn: true, dec: 1 }); };
  // ---- shot assembly: scene(t) builds the frame (returns ctx), cams = [[t0, name, cam(T, d, ctx, t) -> { st, layers, focus, dof }]] ----
  const res = [], END = cue.total + 2.0;
  const shot = (start, end, name, fxp, scene, cams) => { cams = cams.filter(c => c[0] < end - .1).sort((a, b) => a[0] - b[0]); cams[0][0] = start;
    cams.forEach(([t0, nm, cf], j) => { const e = j + 1 < cams.length ? cams[j + 1][0] : end, d = e - t0;
      res.push({ start: t0, name: j ? name.split(' ')[0] + '.' + j + ' ' + nm : name, fx: fxp, fn: (T, t) => { const c = scene(t) || {}; const r = cf(t - t0, d, c, t) || {};
        R.run(S.core.cam, r.st, 0, ...(r.layers || [])); counter(t); return { focus: r.focus || c.focus, fx: Object.assign({ dof: r.dof || { farK: .1, nearK: .35, maxBlur: 4 } }, r.fog ? { fog: r.fog } : {}) }; } }); }); };   // full5: per-cam fog override

  // =========================================== S09 (line 17): Day 3, sneak along the sofa fringe -> the cat ===========================================
  const s09 = Ls(17) - .05, s10 = gap(17), sLIV = .5, EYE19 = .19 * .886 * 4;   // FULL1: Zed's eye height (19 cm story) on the Day 3 stage
  { const P = (x, y, z) => LIV.p(x, y, z), tStop = Wx(17, ['cat'], .45) - .1, tRise = Wx(17, ['taller'], .55) - .25, tHv = Wx(17, ['heavier'], .9), tCard = Wx(17, ['thirty'], .75) - .45;
    const xAt = t => { const u = clamp((t - s09) / (tStop - s09)); return L(5.2, 2.7, u < .85 ? u / .85 * .92 : .92 + .08 * out((u - .85) / .15)); };
    const beats = [[s09, { pose: 'stand', lean: .3, hipY: -.08, handL: hd(-.2, .95, .34, -1), handR: hd(.2, .98, .3), eyes: 'half', expr: 'determined' }],            // 1 SNEAK (tiptoe, paws up)
      [tStop, { pose: 'stand', lean: -.06, handL: hd(-.4, 1.3, .12, -1), handR: hd(.4, 1.3, .12), eyes: 'wide', expr: 'panic', look: [.15, .4], gaze: [.2, .8], sweat: .5, antDir: -1 }],   // 2 FREEZE (hands up, looks up)
      [tHv, { pose: 'stand', lean: -.02, dense: .12, handL: hd(-.1, .95, .3, -1), handR: hd(.1, .95, .32), eyes: 'squeeze', expr: 'pain', look: [.1, .3], sweat: .9, mouth: 'X', antAmt: .6 }]];   // 3 GULP (fists to chest)
    const scene = t => { LIV.use(t); const x = xAt(t), zp = P(x, 0, -2.9), walking = t < tStop;
      const p = zbeat(t, beats); if (walking) Object.assign(p, zwalk((5.2 - x) / .4, .75, { lift: .16, hipY: -.08 }));
      if (t >= tStop && t < tStop + 6 * F) p.hit = tStop;
      const z = zpose(Object.assign(p, { pos: zp, rotY: -PI / 2 + .12, mouth: p.mouth || 'S', blink: true }), t, sLIV); zsh(zp, sLIV, { opacity: .8 });
      const ck = clamp(spring(t - tRise, 12, 7)), cp = P(-.3, 0, -2.7), pup = L(.15, .95, SS(seg(t, tHv - .3, tHv)));
      const c = cat.pose({ pos: cp, rotY: PI / 2 - .1, scale: 4, pose: t < tRise ? 'sphinx' : 'sit', from: t < tRise ? undefined : 'sphinx', k: ck, look: [-.08 + .05 * Math.sin(t * .7), t < tRise ? .05 : -.18], pupil: pup, tail: .9, mouth: 'closed' }, t);
      zsh(cp, 1.4, { sx: 1, sz: 1.8, rotY: PI / 2, opacity: .7 });
      MB.seesaw(t - tCard, Le(17) + .4 - tCard, { cardC: [.8, .2], cardW: .32 });
      S.sfx('tiny_footsteps', s09 + .1, -8); S.sfx('boing', tStop, -6); S.sfx('meow', tRise + .1, -4); S.sfx('bass_hit', tHv, -6);
      return { z, c, zp, focus: z.head };
    };
    shot(s09, s10, 'S09 day3 sneak', 'interiorWarm', scene, [
      [s09, 'carpet track', (T, d, c) => { const x = c.zp[0] - LIV.O.x, k = out(T / d);   // camera under the sofa skirt: fringe strands as foreground, tracks with Zed (dolly)
        return { st: look(P(x - 1.55 - .35 * k, .3, -3.38), P(x + .4, .5, -2.95), 40 / L(1, PUSH, k)), focus: c.z.head, dof: { farK: .12, nearK: .6, maxBlur: 5 } }; }],   // carpet level beside the skirt: the fringe runs along the frame edge as foreground, camera backs up ahead of Zed
      [tStop - .1, 'rise reveal', (T, d, c, t) => { const k = out(T / Math.min(d, 2.2));   // over Zed's shoulder at his eye height, crane up .45 -> the cat towers
        return { st: look(P(5.7 - .9 * k, EYE19, -1.75 - .2 * k), P(1.15, .85 + .15 * k, -2.75), 38 / L(1, PUSH, k)), layers: [pk(t, tRise + .15, -4)], focus: c.c.head }; }],
      [tHv - .55, 'cat looms', (T, d, c, t) => { const k = out(T / d);   // low angle on the cat's face, Zed's head in the foreground (scale shot at Zed's eye height)
        return { st: look(P(2.35 - .3 * k, EYE19, -2.75), P(.2, 1.0, -2.75), 40 / L(1, PUSH, k)), layers: [pk(t, tHv, -5)], focus: c.c.head }; }]]);   // Zed's POV at his eye height
  }

  // =========================================== S10 (lines 18-19): standoff orbit -> whip to Brock in the window ===========================================
  const s11 = gap(19);
  { const P = (x, y, z) => LIV.p(x, y, z), tM = Wx(18, ['murderous'], .75), tB = Ls(19), tR = Wx(19, ['Respect'], .8);
    const zx = t => L(2.7, 4.4, SS(seg(t, s10, Le(18) - .2))), cx = t => L(-.3, 1.0, SS(seg(t, s10 + .3, Le(18))));
    const beats = [[s10, { pose: 'stand', lean: -.05, handL: hd(-.22, .9, .42, -1), handR: hd(.22, .9, .42), expr: 'happy', eyes: 'open', sweat: .6, gaze: [-.3, .5] }],   // 4 PLEAD (palms out, "nice kitty")
      [tM, { pose: 'knees_buckle', buckle: .45, lean: -.25, handL: hd(-.42, 1.2, .3, -1), handR: hd(.42, 1.25, .3), expr: 'panic', eyes: 'wide', sweat: 1, antDir: -1 }]];      // 5 COWER (knees knock, hands up)
    const scene = t => { LIV.use(t); const x = zx(t), zp = P(x, 0, -2.95), back = t < Le(18) - .2;
      const p = zbeat(t, beats); if (back && t < tM) Object.assign(p, zwalk(-(x - 2.7) / .4, .5));
      { const pat = .05 * Math.sin(t * 2 * PI * 3); if (p.handL && t < tM) { p.handL = Object.assign({}, p.handL, { p: [p.handL.p[0], p.handL.p[1] + pat, p.handL.p[2]] }); p.handR = Object.assign({}, p.handR, { p: [p.handR.p[0], p.handR.p[1] - pat, p.handR.p[2]] }); } }
      const z = zpose(Object.assign(p, { pos: zp, rotY: -PI / 2 + .25, mouth: vis(t, [18], 'S'), look: [.1, .25] }), t, sLIV); zsh(zp, sLIV, { opacity: .8 });
      const crouch = t > Le(18) - .4, cp = P(cx(t), 0, -2.85);
      const c = cat.pose({ pos: cp, rotY: PI / 2 - .06, scale: 4, pose: crouch ? 'crouch' : 'stand', from: crouch ? 'stand' : undefined, k: clamp(spring(t - (Le(18) - .4), 12, 8)), walk: crouch ? 0 : .9, wiggle: crouch ? .8 : 0, pupil: .95, look: [0, -.1], tail: 1.4, mouth: t > tM && t < tM + .7 ? 'hiss' : 'closed' }, t);
      zsh(cp, 1.4, { sz: 1.8, rotY: PI / 2, opacity: .7 });
      const tCu = Wx(19, ['Cutting'], .45), ptK = clamp(spring(t - tCu + 4 * F, 16, 9)) * (t < tR ? 1 : 0);   // FULL1: Brock acts: lean-in on "Noodle", points at Zed on "Cutting?", flexes on "Respect"; idle sway + head bobs + blinks
      const b = folk(brock, { pos: P(-3.5, 0, -9.7), rotY: .08 + .06 * Math.sin(t * 2.1), pose: t < tR ? 'talk' : undefined, from: t < tR ? undefined : 'talk', to: t < tR ? undefined : 'flex', t0: tR, dur: .35, expr: t < tCu ? 'surprised' : 'smug', eyes: t < tCu ? 'wide' : 'open',
        mouth: vis(t, [19], 'S'), lean: .12 * Math.sin(t * 2 * PI / 1.3) + .1 * SS(seg(t, tB, tB + .3)), hipY: .02 * Math.sin(t * 2 * PI / .9), look: [.12 * Math.sin(t * 2 * PI / 1.1), -.15 + .08 * Math.sin(t * 2 * PI / .7)],
        handR: ptK > 0 ? { p: [.25, 1.25, .7], f: 'g', pole: [.8, -.3, -.3], k: Math.min(1, ptK), shape: 'thumb' } : undefined }, t, 4);
      if (t > tB - .3) S.sfx('whoosh', tB - .12, -6); S.sfx('ding', tR + .1, -8); S.sfx('meow', tM, -2);
      return { z, c, b, zp, focus: z.head };
    };
    shot(s10, s11, 'S10 standoff', 'interiorWarm', scene, [
      [s10, 'reverse 3/4', (T, d, c, t) => { const k = out(T / d);   // full5: "Nice kitty": reverse 3/4 FRONT on Zed, camera 0.11 m (story), 110 % push
        return { st: fr(c.z.head, { dist: 3.0 - .25 * k, yaw: -.72, dy: .11 * .886 * 4 + LIV.O.y - c.z.head.y, fov: 40 / L(1, 1.1, k), screen: [.45, .55] }), focus: c.z.head, dof: { farK: .15, nearK: .3, maxBlur: 5 } }; }],
      [Wx(18, ['murderous'], .5) - .2, 'orbit', (T, d, c, t) => { const k = out(T / d), m = c.z.head.clone().lerp(c.c.head, .5);   // orbit at eye height, .7 rad
        return { st: fr(m, { dist: 3.6, yaw: .35 + .7 * k, dy: EYE19 + LIV.O.y - m.y, fov: 38 / L(1, 1.1, k), screen: [.5, .5] }), layers: [pk(t, tM, -6)], focus: m }; }],
      [Wx(19, ['Cutting'], .45) - .2, 'zed takes it', (T, d, c, t) => { const k = out(T / d);   /* full5: split the 4.6 s hold: Zed's reaction to "Cutting? Respect." */
        return { st: fr(c.z.head, { dist: 2.4 - .2 * k, yaw: -.95, dy: 0, fov: 36 / L(1, 1.1, k), screen: [.42, .55] }), focus: c.z.head }; }],
      [Ls(19) - .12, 'whip brock', (T, d, c, t) => { const k = out(T / d);   // 6-frame whip to the window, low angle past the sofa
        return { st: look(P(-3.4, 4.6 - .15 * k, -2.6 - .7 * k), c.b.head.clone().add(V(0, -.5, 0)), 36 / L(1, PUSH, k)), layers: [whipIn(T, -.5, .15), pk(t, tR, -6)], focus: c.b.head, dof: { farK: .05, nearK: .2, maxBlur: 3 } }; }]]);
  }

  // =========================================== S11 (lines 20-21): pounce, jump to the shelf (0.5 m), cat into the cushion, Mom ===========================================
  const s12 = gap(21);
  { const P = (x, y, z) => LIV.p(x, y, z), tP = Wx(20, ['barely'], .3), tJ = tP + 3 * F, tL = tJ + .5, tC = tP + .62, tCJ = Wx(20, ['clears'], .55) - .3, tPt = Wx(20, ['two'], .8);
    const Z0 = [4.4, 0, -2.95], Z1 = [5.9, 1.85, -5.05];
    const beats = [[s11, { pose: 'knees_buckle', buckle: .45, lean: -.2, handL: hd(-.42, 1.2, .3, -1), handR: hd(.42, 1.25, .3), expr: 'panic', eyes: 'wide', sweat: 1 }],
      [tJ - 6 * F, { pose: 'knees_buckle', buckle: 1, lean: .25, handL: hd(-.35, .45, -.25, -1), handR: hd(.35, .45, -.25), expr: 'determined', eyes: 'squeeze', dur: .2, ant: 3 }],   // jump anticipation crouch (6 f)
      [tJ, { pose: 'jump', jumpH: 0, expr: 'panic', eyes: 'wide', mouth: 'O', dur: .18 }],                                                                                         // 6 JUMP (V arms)
      [tL, { pose: 'knees_buckle', buckle: .85, lean: .15, handL: hd(-.45, .55, .15, -1), handR: hd(.35, .3, .25), expr: 'panic', eyes: 'wide', dur: .25, ant: 3 }],          // 7 LAND CROUCH (one hand down)
      [tL + .45, { pose: 'stand', lean: .05, handL: hd(-.3, .62, 0, -1), handR: hd(.25, 1.05, .6), expr: 'skeptical', eyes: 'half', gaze: [.4, -.4], look: [.3, -.3] }],               // 8 TAUNT (points down at the cat)
      [Ls(21) - .15, { pose: 'stand', lean: -.05, handL: hd(-.12, .8, .28, -1), handR: hd(.12, .82, .28), expr: 'happy', eyes: 'open', look: [-.9, .05], gaze: [-.8, 0], sweat: .4 }]];   // 9 SHEEPISH (hands clasped, to Mom)
    const scene = t => { LIV.use(t); const u = clamp((t - tJ) / (tL - tJ)), up = t >= tJ;
      const zp = !up ? P(...Z0) : P(L(Z0[0], Z1[0], out(u * 1.1)), Z1[1] * u + 1.3 * 4 * u * (1 - u) * (u < 1 ? 1 : 0), L(Z0[2], Z1[2], out(u * 1.1)));
      const p = zbeat(t, beats); if (t >= tL && t < tL + 8 * F) p.hit = tL;
      const z = zpose(Object.assign(p, { pos: zp, rotY: t < tL ? -PI / 2 + .3 : -PI / 2 + .7, mouth: p.mouth || vis(t, [], 'S') }), t, sLIV);
      zsh(up ? P(zp[0] - LIV.O.x, t >= tL ? 1.85 : 0, zp[2] - LIV.O.z) : zp, sLIV, { opacity: up && t < tL ? .35 : .8, lift: up && t < tL ? (zp[1] - LIV.O.y) * .5 : 0 });
      // cat: crouch-wiggle -> pounce arc (.35 s, stretched) -> slide on the boards -> splat into the cushion
      const aP = (t - tP) / .35, aS = clamp((t - tP - .35) / .3); let cp, cpose, from, kk = 1, sq = 0, st = 0;
      if (t < tP) { cp = [1.0, 0, -2.95]; cpose = 'crouch'; }
      else if (aP < 1) { cp = [L(1.0, 4.2, aP), 1.1 * 4 * aP * (1 - aP), -2.95]; cpose = 'pounce'; from = 'crouch'; kk = clamp(aP * 4); st = Math.sin(aP * PI); }
      else { const xx = L(4.2, 6.15, out(aS)); cp = [xx, 0, L(-2.95, -2.6, aS)]; cpose = 'slide'; sq = t > tC ? .6 + .4 * Math.exp(-6 * (t - tC)) : .3; }
      const wig = t < tP ? (t > tP - .7 ? 1 : .6) : 0, cpw = P(...cp);
      const c = cat.pose({ pos: cpw, rotY: PI / 2 + (t > tC ? .2 : 0), scale: 4, pose: cpose, from, k: kk, wiggle: wig, stretch: st, squash: sq, pupil: .95, tail: t > tC ? 1.8 : 1.2, eyes: t > tC + .1 && t < Ls(21) ? 'closed' : 'open', look: t > tC ? [.3, .3] : [0, 0] }, t);
      zsh(P(cp[0], 0, cp[2]), 1.4, { sz: 1.8, rotY: PI / 2, opacity: cp[1] > .1 ? .4 : .7, lift: cp[1] * .5 });
      { const a = t - tC; if (a > 0) { const w = Math.exp(-5 * a) * Math.cos(18 * a); LIV.cushion.scale.set(1.5 * (1 + .14 * w), .6 * (1 - .22 * w), 1.3 * (1 + .1 * w)); } }
      if (t > tC - .1) fx.dustPuff(P(6.1, .3, -2.6), t, tC, 1.2, { color: '#ffe0a0', chips: false });
      if (t > tL - .1) fx.dustPuff(P(Z1[0], Z1[1], Z1[2]), t, tL, .5, { color: '#f4e4c8' });
      let mo = null; if (t > Ls(21) - .6) { const wag = t > Ls(21) + .25 && t < Le(21) - .45, wk = clamp(spring(t - Ls(21) - .25, 16, 9)) * (wag ? 1 : 0);   // FULL1: Mom leans in, wags a finger, tilts her head, then hands on hips
        mo = folk(mom, { pos: P(-13.0 + .4 * SS(seg(t, Ls(21) - .6, Ls(21))), 0, -1.3), rotY: PI / 2 - .15 + .08 * Math.sin(t * 2 * PI / 1.4), pose: t < Le(21) - .3 ? 'talk' : undefined, from: t < Le(21) - .3 ? undefined : 'talk', to: t < Le(21) - .3 ? undefined : 'hands_hips', t0: Le(21) - .3, dur: .4,
          expr: t < Ls(21) + .8 ? 'surprised' : 'happy', eyes: t > Le(21) - .3 ? 'happy' : 'open', mouth: vis(t, [21], 'S'), lean: .1 * Math.sin(t * 2 * PI / 1.2) + .08, hipY: .015 * Math.sin(t * 2 * PI / .8), look: [.15 * Math.sin(t * 2 * PI / 1.6), -.1 + .1 * Math.sin(t * 2 * PI / .9)],
          handR: wk > 0 ? { p: [.32 + .07 * Math.sin(t * 2 * PI * 3), 1.3, .62], f: 'g', pole: [.8, -.3, -.3], k: Math.min(1, wk), shape: 'open' } : undefined }, t, 4); }
      MB.jump(t - tCJ, Le(20) + .35 - tCJ, { cardC: [.8, .2], cardW: .32 });
      S.sfx('whoosh', tP, -4); S.sfx('boing', tJ, -4); S.sfx('bonk', tC, -2); S.sfx('drop_plop', tL, -8); if (mo) S.sfx('door_open', Ls(21) - .5, -10);
      return { z, c, mo, zp, cpw, focus: z.head };
    };
    shot(s11, s12, 'S11 pounce jump', 'interiorWarm', scene, [
      [s11, 'eye-level wide', (T, d, c, t) => { const k = out(T / d);   // eye height, dolly in .5
        return { st: look(P(2.3, .55, 2.6 - .5 * k), P(3.6, .85, -3.4), 42 / L(1, 1.06, k)), layers: [pk(t, tP, -6), shk(t, tP + .3, .008)], focus: c.z.head }; }],
      [tJ - 6 * F, 'jump tilt', (T, d, c, t) => { const k = out(T / d);   // follows Zed up to the shelf
        return { st: fr(c.z.head, { dist: 2.9 - .3 * k, yaw: .55, dy: -.2, fov: 36, screen: [.42, .45] }), layers: [pk(t, tL, -5)], focus: c.z.head }; }],
      [tC - .2, 'cushion splat', (T, d, c, t) => { const k = out(T / d);
        return { st: look(P(4.9, .55, .7 - .4 * k), P(6.6, .9, -3.1), 40 / L(1, PUSH, k)), layers: [pk(t, tC, -7), shk(t, tC, .014)], focus: c.cpw ? V(...c.cpw) : c.z.head }; }],
      [tC + .9, 'shelf taunt', (T, d, c, t) => { const k = out(T / d);
        return { st: fr(c.z.head, { dist: 3.4, yaw: .45 - .2 * k, dy: -.9, fov: 36 / L(1, PUSH, k), screen: [.42, .32] }), layers: [pk(t, tPt, -4)], focus: c.z.head }; }],
      [Ls(21) - .15, 'mom door', (T, d, c, t) => { const k = out(T / d), m = c.mo ? c.mo.head : P(-13, 6, -1.3);   // over Zed's shoulder from the shelf (his eye height)
        return { st: look(P(7.1 - .7 * k, c.z.head.y - LIV.O.y + .3, -4.6 + .15 * k), m.clone().add(V(0, -.4, 0)), 32 / L(1, PUSH, k)), focus: m, dof: { farK: .06, nearK: .5, maxBlur: 4 } }; }]]);
  }

  // =========================================== S12 (lines 22-24): Day 4, Zed in Biscuit's bowl, Mom pours, Pete at the gate ===========================================
  const s13 = gap(24), sY = .5, DY = YARD.DY;
  { const P = (x, y, z) => YARD.p(x, y, z), tG = Wx(22, ['eight'], .6) - .3, tPh = Wx(22, ['Eleven'], .3) + .35, tPour = Ls(23) + .25, tPop = Ls(23) + 1.55, tPk = Ls(24);
    const zp0 = [2.15, DY + .3, 3.35];
    const beats = [[s12, { pose: 'sit', seatH: .12, handL: hd(-.3, .5, .3, -1), handR: hd(.18, .55, .38), expr: 'happy', eyes: 'happy' }],                                           // 10 SIT-MUNCH
      [tPour - .05, { pose: 'sit', seatH: .12, handL: hd(-.18, 1.25, .12, -1), handR: hd(.18, 1.25, .12), expr: 'panic', eyes: 'squeeze', dense: .1, antDir: -1 }],                 // 11 BURIED (arms over the head)
      [tPop, { pose: 'sit', seatH: .12, hipY: .12, handL: hd(-.45, 1.0, .2, -1), handR: hd(.45, 1.05, .2), expr: 'happy', eyes: 'happy', ant: 4 }],                                     //    pops up, arms out ("more!")
      [tPk - .05, { pose: 'sit', seatH: .12, hipY: .06, handL: hd(-.28, .55, .3, -1), handR: hd(.05, .95, .4), expr: 'neutral', eyes: 'open', look: [0, .15], gaze: [0, .4] }]];
    const scene = t => { YARD.use(t); const zp = P(...zp0);
      const p = zbeat(t, beats);
      // munch on twos: right hand heap -> mouth every .8 s while not buried
      const munching = t < tPour - .2 || (t > tPop + .4 && t < tPk - .1); let chew = 0;
      if (munching) { const ph = ((t - s12) / .8) % 1, up = ph < .35 ? SS(ph / .35) : ph < .6 ? 1 : 1 - SS((ph - .6) / .4); chew = ph > .35 && ph < .75 ? Math.abs(Math.sin((ph - .35) * 30)) : 0;
        p.handR = { p: lerpA([.22, .45, .42], [.1, .8, .34], up), f: 'g', pole: [.7, -.4, -.2], k: 1 }; p.mouth = chew > .5 ? 'O' : 'X'; p.dense = .06 * chew; }
      const z = zpose(Object.assign(p, { pos: zp, rotY: -.15, mouth: p.mouth || vis(t, [], 'S') }), t, sY);
      if (munching) { YARD.munch.visible = true; YARD.munch.scale.setScalar(.8); YARD.munch.position.copy(YARD.bowl.worldToLocal(z.handR.clone())); YARD.munch.rotation.set(t * 3, t * 2, 0); }
      // pour: 26 kibble arc from Mom's bag into the bowl, pile up round Zed
      let mo = null;
      if (t > Ls(23) - .6) { const bt = Math.floor((t - Ls(23)) / .7);   // FULL1: Mom changes attitude every .7 s (head tilt / lean / brows), shakes the bag while pouring
        mo = folk(mom, { pos: P(-1.6, DY, -3.4), rotY: .55 + .06 * Math.sin(t * 2 * PI / 1.5), pose: 'talk', expr: ['happy', 'surprised', 'happy', 'sad', 'happy'][((bt % 5) + 5) % 5], eyes: bt % 3 === 2 ? 'half' : 'open', mouth: vis(t, [23], 'S'), lean: .1 * Math.sin(t * 2 * PI / 1.4), hipY: .02 * Math.sin(t * 2 * PI / .7), look: [.18 * (bt % 2 ? 1 : -1) * SS(clamp(((t - Ls(23)) % .7) / .2)), -.35 + .08 * Math.sin(t * 2 * PI / .9)], handR: { p: [.15, 1.35, .62], f: 'g', pole: [.8, -.3, -.3], k: 1 } }, t, 8);
        bag.visible = true; bag.scale.setScalar(8); bag.position.copy(mo.handR).add(V(0, 1.2, 0)); bag.rotation.set(.9 * SS(seg(t, tPour - .4, tPour)) + (t > tPour && t < tPour + 1.3 ? .12 * Math.sin(t * 2 * PI * 5) : 0), .55, 0);
        const spout = bag.position.clone().add(V(.8, 1.0, 1.4)), bw = YARD.bowl.getWorldPosition(V(0, 0, 0));
        YARD.pour.forEach((k, i) => { const t0 = tPour + i * .045, a = (t - t0) / .5; if (a < 0) return; k.visible = true; const ang = i * 2.39, rr = .35 + (i % 5) * .13, land = V(bw.x + Math.cos(ang) * rr, bw.y + .5 + (i % 3) * .1, bw.z + Math.sin(ang) * rr);
          if (a < 1) { k.position.copy(YARD.bowl.worldToLocal(spout.clone().lerp(land, a).add(V(0, 1.6 * Math.sin(a * PI) * .4, 0)))); k.rotation.set(a * 9 + i, a * 7, 0); } else { k.position.copy(YARD.bowl.worldToLocal(land)); k.rotation.set(i, i * 2, 0); } }); }
      let pe = null; if (t > Ls(24) - .6) { pe = folk(pete, { pos: P(.5, 0, 74), rotY: PI + .1, pose: t < Wx(24, ['Zed'], .55, 1) ? 'talk' : 'react', expr: t < Wx(24, ['Zed'], .55, 1) ? 'happy' : 'surprised', mouth: vis(t, [24], 'S'), look: [t > Wx(24, ['Zed'], .55, 1) ? .4 * Math.sin(t * 3) : 0, .05] }, t, 8);
        pkg.visible = true; pkg.scale.setScalar(8); if (pe.hold) pkg.position.copy(pe.hold); }
      const bw = YARD.bowl.getWorldPosition(V(0, 0, 0)); zsh([bw.x, bw.y + .02, bw.z], 2.2, { opacity: .55 });
      fx.contactShadow([YARD.phone.position.x + YARD.O.x, DY + .01, YARD.phone.position.z + YARD.O.z], 1.1, { opacity: .45, sx: .6, sz: 1.1, rotY: .25 });
      MB.food(t - tG, Le(22) + .4 - tG, { cardC: [.8, .2], cardW: .32 });
      { const lt = t - tPh, du = Math.min(2.6, tG - .5 - tPh - 1 / 60); if (lt >= 0 && lt < du) TX.callout('SMARTPHONE 15 cm', lt, du, { style: 'tag', size: 54, anchor: [YARD.phone.position.x + YARD.O.x, DY + .1, YARD.phone.position.z + YARD.O.z], offset: [-60, -190], in: 'pop', tilt: [0, 0, 0] }); }
      S.sfx('sizzle', s12 + .2, -14); S.sfx('ding', tG + .9, -8); if (mo) S.sfx('drop_plop', tPour, -4); S.sfx('ui_blip', tPh, -10); if (pe) S.sfx('wind_rush', tPk - .3, -14);
      return { z, mo, pe, bw, focus: z.head };
    };
    shot(s12, s13, 'S12 day4 bowl', 'exteriorDay', scene, [
      [s12, 'crane down to rim', (T, d, c) => { const kc = SS(clamp(T / 1.5)), k = out(T / d);   // FULL1: crane 1.2 m -> 0.05 m (story) in 1.5 s, ends at rim height; phone + bowl in frame, then a slow dolly in
        return { st: look(P(-.1 + .3 * k, DY + L(1.2, .05, kc) * .886 * 8 + .02, 8.8 - .9 * k), P(-.2 + .3 * k, DY + L(-.4, .45, kc), 3.2), 40 / L(1, 1.08, k)), focus: c.z.head }; }],
      [tG - .5 + 2.0, 'munch reverse', (T, d, c, t) => { const k = out(T / d);   /* full7: split the 4 s donut CU: reverse 3/4, 110 % push */
        return { st: fr(c.z.head, { dist: 1.9 - .2 * k, yaw: .55, dy: .12, fov: 34 / L(1, 1.1, k), screen: [.58, .5] }), focus: c.z.head }; }],
      [tG - .5, 'munch CU', (T, d, c, t) => { const k = out(T / d);
        return { st: fr(c.z.head, { dist: 1.55 - .25 * k, yaw: -.35, dy: .05, fov: 32 / L(1, PUSH, k), screen: [.36, .5] }), layers: [pk(t, tG + 1.0, -5)], focus: c.z.head }; }],
      [Ls(23) - .1, 'mom pours', (T, d, c, t) => { const k = out(T / d), m = c.mo ? c.mo.head : V(0, 30, 0);   // inside-the-bowl low angle (Zed's eye height): Zed foreground, giant Mom above
        return { st: look(P(2.75 + .25 * k, DY + .7, 4.9 - .6 * k), c.z.head.clone().lerp(m, .38), 60 / L(1, 1.12, k)), layers: [pk(t, tPour, -5), pk(t, tPop, -4)], focus: c.z.head, dof: { farK: .05, nearK: .3, maxBlur: 3 }, fog: { density: .006, max: .3 } }; }],
      [Ls(24) - .1, 'pete gate', (T, d, c, t) => { const k = out(T / d), pe = c.pe ? c.pe.head : P(0, 14, 74);   // over Zed's head in the bowl to the gate far below
        return { st: look(P(1.9 + .1 * k, DY + 1.55 + .1 * k, 1.7 - .4 * k), pe.clone().add(V(0, -5, 0)), 30 / L(1, PUSH, k)), focus: pe, dof: { farK: .02, nearK: .6, maxBlur: 4 }, fog: { density: .006, max: .3 } }; }]]);
  }

  // =========================================== S13 (line 25): Biscuit looms over the bowl (Zed's eye height), tail knocks the flower pot ===========================================
  const s14 = gap(25);
  { const P = (x, y, z) => YARD.p(x, y, z), tPot = Wx(25, ['small'], .8) - .45, tCB = Wx(25, ['four'], .3) - .3, tSn = Wx(25, ['tall'], .5);
    const zp0 = [4.4, DY + .3, 3.75], POT0 = [-2.45, DY, 5.4], EYE3 = DY + .3 + .03 * .886 * 8;   // camera 3 cm (story) above the kibble
    const beats = [[s13, { pose: 'sit', seatH: .12, handL: hd(-.2, .55, .35, -1), handR: hd(.2, .56, .35), expr: 'panic', eyes: 'wide', look: [-.5, .4], gaze: [-.6, .8], sweat: .7 }],   // clutch, looks up
      [Ls(25) + .7, { pose: 'sit', seatH: .12, lean: -.15, handL: hd(-.4, 1.15, .2, -1), handR: hd(.4, 1.15, .2), expr: 'panic', eyes: 'wide', look: [-.6, .55], gaze: [-.6, 1], sweat: .9 }],
      [tSn, { pose: 'sit', seatH: .12, dense: .1, handL: hd(-.15, .7, .2, -1), handR: hd(.15, .72, .2), expr: 'pain', eyes: 'squeeze', look: [-.4, .2], sweat: 1 }],
      [tSn + .7, { pose: 'sit', seatH: .12, handL: hd(-.3, .55, .3, -1), handR: hd(.2, 1.0, .4), expr: 'happy', eyes: 'open', look: [-.5, .45], gaze: [-.5, .8] }]];   // pats the giant nose
    const scene = t => { YARD.use(t); const zp = P(...zp0), p = zbeat(t, beats); if (t > tSn && t < tSn + .5) p.tremble = .9;
      const z = zpose(Object.assign(p, { pos: zp, rotY: t < tPot - .5 ? -.3 : -1.05, mouth: p.mouth || 'O' }), t, sY);   /* full5: cheat 3/4 to the two-shot camera */
      const wk = SS(seg(t, s13 - .6, Ls(25) + .45)), bp = P(L(-5.5, 0, wk), DY, 5.3);
      const sniff = t > tSn - .3 && t < tSn + .6 ? Math.abs(Math.sin((t - tSn) * 18)) : Math.max(0, Math.sin(t * 2 * PI * 1.7)) * .5, happy = t > tSn + .6;
      const swat = t > tPot - .25 && t < tPot + .3 ? Math.sin((t - tPot + .25) / .55 * PI) : 0;
      const b = dog({ pos: bp, rotY: PI / 2 + .08 + .3 * swat, pose: wk < 1 ? 'walk' : happy ? 'happy' : 'stand', phase: (bp[0] - YARD.O.x) / (.24 * 5), sniff, wag: happy ? 2.5 : 1.2, look: [-.15 + .1 * Math.sin(t * 2 * PI / 1.3), -.1 + .08 * Math.sin(t * 2 * PI / .9)], mouth: happy ? 'pant' : 'closed', expr: happy ? 'happy' : 'neutral', eyes: happy ? 'happy' : 'open' }, t, 5);
      // pot: tail swat at tPot -> 8 f tip over toward -x around its base edge, overshoot bounce, soil spills
      const a = t - tPot, ang = a <= 0 ? 0 : a < 8 * F ? (PI / 2) * inn(a / (8 * F)) : PI / 2 - .12 * Math.exp(-7 * (a - 8 * F)) * Math.abs(Math.cos(20 * (a - 8 * F)));
      YARD.pot.position.set(POT0[0] - .75 * Math.sin(ang), DY, POT0[2]); YARD.pot.rotation.set(0, 0, ang);
      YARD.soil.forEach((s, i) => { const b0 = a - 6 * F - i * .02; if (b0 < 0) return; s.visible = true; const dx = -1.4 - (i % 4) * .4, u = Math.min(1, b0 / .35); s.position.set(POT0[0] - 1.3 + dx * u, DY + .12 + .6 * Math.sin(u * PI) * (1 - u * .4), POT0[2] + (i - 5) * .15 * u); });
      zsh([YARD.pot.position.x + YARD.O.x, DY + .01, POT0[2] + YARD.O.z], 1.6, { opacity: .5 });
      if (t > tPot - .1) fx.dustPuff(P(POT0[0] - 1.6, DY + .1, POT0[2]), t, tPot + 8 * F, 1.2, { color: '#a07a50', chips: true });
      MB.biscuit(t - tCB, Le(25) + .3 - tCB, { cardC: [.8, .2], cardW: .32 });
      S.sfx('footsteps_light', s13 + .1, -10); S.sfx('wind_rush', tSn - .2, -12); S.sfx('bonk', tPot, -4); S.sfx('metal_ping', tPot + 8 * F, -6);
      return { z, b, bp, focus: z.head };
    };
    shot(s13, s14, 'S13 biscuit looms', 'exteriorDay', scene, [
      [s13, 'biscuit two-shot', (T, d, c, t) => { const k = out(T / d);   // full5: two-shot at Zed's eye height: Zed's FACE (side 3/4) right, Biscuit looming left; 110 % push
        const zh = c.z.head, hb = c.b.head, ax = V(hb.x - zh.x, 0, hb.z - zh.z), sep = ax.length(); ax.normalize(); const fz = V(Math.sin(-1.05), 0, Math.cos(-1.05)); let pr = V(-ax.z, 0, ax.x); if (pr.dot(fz) < 0) pr.negate();
        const mid = zh.clone().lerp(hb, .38), cp = mid.clone().addScaledVector(pr, sep * .8 + .5 - .25 * k); cp.y = zh.y; const at = mid.clone(); at.y = L(zh.y, hb.y, .5);   /* side two-shot at Zed's eye height; Zed cheated 3/4 to camera */
        return { st: look(cp, at, 56 / L(1, 1.1, k)), layers: [pk(t, tSn, -4)], focus: c.z.head, dof: { farK: .05, nearK: .3, maxBlur: 3 } }; }],
      [tPot - .5, 'sniff CU', (T, d, c, t) => { const k = out(T / d);   // full5: replaces the Zed-less pot cutaway: tighter 3/4 front on Zed, Biscuit's snout in frame (pot falls off-screen, sfx only)
        return { st: fr(c.z.head, { dist: 1.6 - .15 * k, yaw: -.45, dy: .02, fov: 42 / L(1, 1.1, k), screen: [.62, .56] }), layers: [pk(t, tSn, -5)], focus: c.z.head, dof: { farK: .1, nearK: .3, maxBlur: 4 } }; }]]);
  }

  // =========================================== S14 (lines 26-27): bark -> hoodie parachute (~2 s fall) -> landing in the thatch ===========================================
  const s15 = gap(27);
  { const P = (x, y, z) => YARD.p(x, y, z), tBk = Ls(26) - .05, tBl = tBk + 3 * F, tOut = tBl + .35, tPar = tBl + 6 * F, tLand = tBl + 2.05, tCT = Wx(26, ['Top'], .15) - .15;
    const A0 = [2.15, DY + .3, 3.35], A1 = [2.9, DY + 1.6, 9.2], A2 = [4.2, 0, 16.2];
    const fallP = t => { if (t < tBl) return A0; if (t < tOut) { const u = (t - tBl) / (tOut - tBl); return [L(A0[0], A1[0], u), L(A0[1], A1[1], out(u)) + .6 * Math.sin(u * PI), L(A0[2], A1[2], u)]; }
      if (t > tLand - 8 * F) { const v = clamp((t - (tLand - 8 * F)) / (8 * F)); return [A2[0], L(A2[1] + 1.75, A2[1], Math.pow(v, 1.3)), A2[2]]; }   /* full6: last 8 f = straight down into the landing frame from above */
      const u = clamp((t - tOut) / (tLand - tOut)), e = u * .55 + u * u * .45; return [L(A1[0], A2[0], e) + .5 * Math.sin(u * 7) * (1 - u), L(A1[1], A2[1], e), L(A1[2], A2[2], e)]; };
    const tOw = Ls(27), tOh = Wx(27, ['Oh'], .4), tNo = Wx(27, ['Not'], .65);
    const beats = [[s14, { pose: 'sit', seatH: .12, handL: hd(-.12, .78, .3, -1), handR: hd(.12, .8, .3), expr: 'pain', eyes: 'squeeze' }],
      [tBl, { pose: 'lie_front', handL: hd(-.75, .25, 1.2, -1), handR: hd(.75, .25, 1.2), expr: 'panic', eyes: 'wide', mouth: 'W', dur: .15 }],                                        //    tumble
      [tPar, { pose: 'stand', lean: -.1, handL: hd(-.55, 1.45, .12, -1), handR: hd(.55, 1.45, .12), expr: 'determined', eyes: 'wide', mouth: 'O', dur: .2, ant: 2 }],                 // 12 HOODIE PARACHUTE
      [tLand - 6 * F, { pose: 'knees_buckle', buckle: .7, lean: .1, handL: hd(-.6, 1.4, .1, -1), handR: hd(.6, 1.4, .1), expr: 'panic', eyes: 'squeeze', mouth: 'X', dur: .15, ant: 2 }], //    6 f anticipation: knees tuck
      [tLand, { pose: 'sit', seatH: .05, lean: -.1, handL: hd(-.4, .2, -.1, -1), handR: hd(.35, .25, -.05), expr: 'neutral', eyes: 'glazed', dur: .3, ant: 2 }],                         // 13 DAZED SIT
      [tLand + .75, { pose: 'rub_head', expr: 'pain', eyes: 'half' }],
      [tLand + 1.5, { pose: 'sit', seatH: .05, handL: hd(-.4, .2, -.1, -1), handR: hd(.12, 1.25, .35), expr: 'skeptical', eyes: 'open', look: [.3, .5], gaze: [.3, .9] }],            //    shades eyes, looks up at the roof
      [tLand + 2.25, { pose: 'sit', seatH: .05, handL: hd(-.15, .75, .3, -1), handR: hd(.15, .75, .3), expr: 'neutral', eyes: 'open', look: [0, -.3], gaze: [0, -.7] }],              //    checks himself
      [tOw, { pose: 'sit', seatH: .05, dense: .1, handL: hd(-.15, .75, .3, -1), handR: hd(.15, .75, .3), expr: 'pain', eyes: 'squeeze' }],
      [tOh, { pose: 'sit', seatH: .05, handL: hd(-.4, .9, .4, -1), handR: hd(.4, .9, .4), expr: 'happy', eyes: 'wide', look: [0, -.2] }],
      [tNo, { pose: 'sit', seatH: .05, handL: hd(-.4, .2, -.1, -1), handR: hd(.2, .95, .45), thumb: 1, expr: 'happy', eyes: 'open' }]];                                                //    "not ow" thumbs up
    const scene = t => { YARD.use(t); const zp = P(...fallP(t)), p = zbeat(t, beats), air = t >= tBl && t < tLand;
      if (air && t < tPar) p.tremble = .6;
      if (t >= tLand && t < tLand + 8 * F) p.hit = tLand;
      const z = zpose(Object.assign(p, { pos: zp, rotY: air ? (t < tPar ? (t - tBl) * 9 : .35 + .25 * Math.sin(t * 3)) : (t < tBl ? -.15 : .45), mouth: p.mouth || vis(t, [27], 'S') }), t, sY);
      // hoodie canopy: opens 6 f after the bark wave (0 -> 1.15 -> 1), rides between the hands, collapses on landing
      { const a = t - tPar, ko = a < 0 ? 0 : t < tLand ? clamp(spring(a, 16, 8), 0, 1.2) : Math.max(0, 1 - (t - tLand) / (6 * F)); canopy.visible = ko > .01;
        if (canopy.visible) { const m = z.handL.clone().lerp(z.handR, .5); canopy.position.set(m.x, Math.max(m.y, z.head.y + .2) + .05, m.z); const w = Math.max(.42, z.handL.distanceTo(z.handR) * .7); canopy.scale.set(w * ko, w * .7 * ko * (1 + .08 * Math.sin(t * 20)), w * ko); canopy.rotation.set(0, .35, .1 * Math.sin(t * 3)); } }
      if (!air) zsh(t < tBl ? zp : P(...A2), sY, { opacity: .8 }); else if (zp[1] - YARD.O.y < 6) zsh(P(zp[0] - YARD.O.x, 0, zp[2] - YARD.O.z), sY, { opacity: .5 * (1 - (zp[1] - YARD.O.y) / 6), lift: (zp[1] - YARD.O.y) * .2 });
      const bark = t > tBk - 6 * F && t < tBk + .5;
      const b = dog({ pos: P(-.4, DY, 5.4), rotY: PI / 2 + .15 + (t > tOut ? .35 : 0), pose: bark ? 'bark' : t < tBk ? 'stand' : 'react', mouth: bark && t > tBk ? 'bark' : 'closed', look: [0, t > tOut ? -.5 : 0], wag: 1.2, expr: 'surprised', eyes: t > tBk ? 'wide' : 'open' }, t, 5);
      if (t > tBk && t < tBk + .4) fx.speedLines(z.head.clone().sub(b.mouth).normalize(), t, .9, { mode: 'parallel', center: z.head, clear: .1, density: .9, color: '#ffffff' });
      if (air && t > tOut) fx.speedLines(V(0, 1, 0), t, .5, { mode: 'parallel', center: z.head, clear: .12, density: .5, color: '#ffffff' });
      if (t > tLand - .1) { fx.dustPuff(P(A2[0], .05, A2[2]), t, tLand, 1.4, { color: '#c8b070', chips: true }); YARD.leaves.forEach((l, i) => { const a = t - tLand; if (a < 0 || a > 1.6) return; l.visible = true; const ang = i * .52; l.position.set(YARD.O.x + A2[0] + Math.cos(ang) * (.3 + a * 1.2), .2 + 1.6 * a - 1.4 * a * a + .1 * Math.sin(a * 8 + i), YARD.O.z + A2[2] + Math.sin(ang) * (.3 + a * 1.2)); l.rotation.set(a * 6 + i, a * 4, i); }); }
      MB.terminal(t - tCT, Le(26) + .3 - tCT, { cardC: [.8, .2], cardW: .32 });
      { const lt = t - (Ls(27) + .1); if (lt >= 0) TX.callout('MICE SURVIVE ANY DROP', lt, Le(27) + .7 - Ls(27), { style: 'tag', size: 44, at: [.79, .13], in: 'pop', tilt: [0, 0, 0], plate: '#1a1a2e', noBlur: true });   /* full6: top-right card ~30 % wide, inside the safe margin */ }
      S.sfx('bass_hit', tBk, -4); S.sfx('whoosh_big', tBl, -4); S.sfx('whoosh', tPar, -6); S.sfx('wind_rush', tOut, -8); S.sfx('impact_boom', tLand, -10); S.sfx('groan', tLand + .2, -12);
      return { z, b, zp, air, focus: z.head };
    };
    shot(s14, s15, 'S14 bark fall', 'exteriorDay', scene, [
      [s14, 'bark', (T, d, c, t) => { const k = out(T / d);
        return { st: look(P(6.4 - .4 * k, DY + 1.5, 7.4 - .3 * k), P(1.0, DY + 1.0, 4.4), 40 / L(1, 1.06, k)), layers: [pk(t, tBk, -7), shk(t, tBk, .014)], focus: c.z.head }; }],
      [tOut - .1, 'parachute', (T, d, c, t) => { const k = out(T / d);   // tracks the fall from below-side: deck edge + house behind
        return { st: fr(c.z.head, { dist: 4.2 - .9 * k, yaw: .55, dy: -1.8 + .9 * k, fov: 40 / L(1, 1.08, k), screen: [.45, .42] }), layers: [pk(t, tPar + 2 * F, -5)], focus: c.z.head, dof: { farK: .05, nearK: 0, maxBlur: 2 } }; }],
      [tLand - 8 * F, 'land', (T, d, c, t) => {   /* full6: Zed drops in from the top of frame over 8 f */ const k = out(T / d);   // thatch level, Zed's eye height, slow dolly in
        return { st: look(P(5.9 - .6 * k, .45, 18.9 - .9 * k), P(4.2, .38, 16.2), 38 / L(1, PUSH, k)), layers: [pk(t, tLand, -6), shk(t, tLand, .012)], focus: c.z.head }; }],
      [tOw - .15, 'ow CU', (T, d, c, t) => { const k = out(T / d);
        return { st: fr(c.z.head, { dist: 1.7 - .25 * k, yaw: .35 + .35 * k, dy: .02, fov: 34 / L(1, PUSH, k), screen: [.42, .55] }), layers: [pk(t, tNo, -5)], focus: c.z.head }; }]]);
  }

  // =========================================== S15 (lines 28-29): Day 5, crane down into the grass jungle, shiver, battery, heart ===========================================
  const s16 = gap(29), sL = .75;
  { const P = (x, y, z) => LAWN.p(x, y, z), tBat = Wx(28, ['half'], .3) + .2, tSh = Wx(28, ['Etruscan'], .85) - .55, tHr = Wx(29, ['heart'], .65) - .35;
    const zp0 = [-4.8, 0, .5];
    const beats = [[s15, { pose: 'stand', lean: .1, hipY: -.04, handL: hd(.22, 1.05, .2, -1), handR: hd(-.22, 1.05, .22), expr: 'pain', eyes: 'half', tremble: .8, look: [0, .1] }],   // 14 SHIVER-HUG
      [tBat - .1, { pose: 'stand', lean: 0, handL: hd(.22, 1.05, .2, -1), handR: hd(.4, 1.2, .5), expr: 'happy', eyes: 'wide', tremble: .5, look: [.6, -.1], gaze: [.8, -.2] }],         //    points at the battery
      [tHr - .1, { pose: 'stand', lean: .05, handL: hd(.22, 1.05, .2, -1), handR: hd(-.05, 1.0, .28), expr: 'panic', eyes: 'wide', tremble: 1, look: [0, -.2], gaze: [0, -.6] }]];      //    hand on the racing heart
    const scene = t => { LAWN.use(t); LAWN.berry.position.set(4.6, 0, -.6); const zp = P(...zp0), p = zbeat(t, beats);
      const t9 = Wx(29, ['nine'], 0), hb = t > t9 && t < Le(29) + .2 ? Math.pow(Math.max(0, Math.sin((t - t9) * 2 * PI * 3.75)), 2) : 0; p.dense = .1 * hb;   /* full5: 4 % heart-pulse squash on "nine hundred beats" */
      const tSw = Wx(29, ['Shrews'], 0) - .25, munch = t > tSw && t < t9 - .25; let up = 0; if (munch) { const ph = ((t - tSw) / .6) % 1; up = ph < .35 ? SS(ph / .35) : ph < .6 ? 1 : 1 - SS((ph - .6) / .4);   /* full5: seed munching on "Shrews eat all day" */
        p.handR = { p: lerpA([.3, .85, .35], [.08, 1.18, .3], up), f: 'g', pole: [.7, -.4, -.2], k: 1 }; p.mouth = up > .7 && Math.floor(t * 12) % 2 ? 'O' : 'X'; p.tremble = .3; }
      const z = zpose(Object.assign(p, { pos: zp, rotY: .35, mouth: p.mouth || (Math.floor(t * 15) % 2 ? 'X' : 'S') }), t, sL); zsh(zp, sL, { opacity: .85 });
      seed.visible = munch; if (munch) { seed.position.copy(z.handR).add(V(0, .03, .05)); seed.scale.set(.07, .05, .05).multiplyScalar(1 - .25 * Math.floor((t - tSw) / .6) / 3); seed.rotation.set(t * 2, t, 0); }
      zed.rig.headFill.value = .75; zWarm.intensity = 1.4; zWarm.position.copy(z.head).add(V(.6, .5, 1.4));   /* full5: warm key on the head */
      LAWN.puffs.forEach((s, i) => { const per = .6 * 3, a = ((t - s15 + i * .6) % per) / per;   /* FULL1: a new breath puff every .6 s */ s.visible = true; const m = z.mouth.clone().add(V(.06 + .25 * a, .05 + .2 * a, .25 + .4 * a)); s.position.copy(m); s.scale.setScalar(.12 + .4 * a); s.material.opacity = .45 * (1 - a) * Math.min(1, a * 6); });
      LAWN.dews.forEach((d, i) => { const w = 1 + .04 * Math.sin(t * 2.3 + i * 1.7); d.scale.set(w, .92 / w, w); });
      LAWN.mist.forEach((m, i) => m.position.x = LAWN.O.x - 20 + ((i * 2.9 + t * .3) % 40));
      fx.contactShadow([LAWN.bat.position.x + LAWN.O.x, .01, LAWN.bat.position.z + LAWN.O.z], 1.0, { opacity: .5, sx: 1.2, sz: .5, rotY: .4 });
      MB.shrew(t - tSh, Le(28) + .3 - tSh, { cardC: [.8, .2], cardW: .32 });
      MB.heart(t - tHr, Le(29) + .25 - tHr, { cardC: [.8, .2], cardW: .32 });
      { const lt = t - (tHr + .9); if (lt >= 0 && t < Le(29) + .25) TX.callout('EXTRAPOLATION', lt, Le(29) + .25 - tHr - .9, { style: 'tag', size: 40, at: [.8, .43], in: 'pop', tilt: [0, 0, 0] }); }
      { const lt = t - tBat; if (lt >= 0 && lt < 2.4) TX.callout('AA BATTERY 5 cm', lt, 2.4, { style: 'tag', size: 54, anchor: [LAWN.bat.position.x + LAWN.O.x, .5, LAWN.bat.position.z + LAWN.O.z], pinAt: [.74, .56], in: 'pop', tilt: [0, 0, 0] }); }   /* FULL1: label sits BELOW the card slot (card ends at y .38) */
      S.sfx('wind_rush', s15 + .2, -14); S.sfx('ui_blip', tBat, -10); S.sfx('heartbeat_fast', tHr, -4); S.sfx('sparkle', s15 + 1.2, -14);
      return { z, zp, focus: z.head };
    };
    const q4 = (s16 - s15) / 5;   // full6: 5 shots of <= 2.3 s, each with a 110 % push
    shot(s15, s16, 'S15 day5 grass', 'exteriorDay', scene, [
      [s15, 'crane down', (T, d, c) => { const k = SS(clamp(T / d)), kp = out(T / d);   // crane from above the blades down to Zed's eye height
        const hy = c.z.head.y - LAWN.O.y; return { st: look(P(L(-2.2, -3.4, k), L(10, hy, k), L(10, 4.2, k)), P(-4.6, L(.4, hy, k), .4), L(42, 36, k) / L(1, 1.1, kp)), focus: c.z.head }; }],
      [s15 + q4, 'battery 2-shot', (T, d, c) => { const k = out(T / d), hy = c.z.head.y - LAWN.O.y;
        return { st: look(P(-1.0 - .5 * k, hy, 4.6 - .5 * k), P(-3.2, hy * .7, -.3), 38 / L(1, 1.1, k)), focus: c.z.head }; }],
      [s15 + 2 * q4, 'shiver side', (T, d, c, t) => { const k = out(T / d);   /* full6: "Etruscan shrew / tiny bodies leak heat": breath puffs, other side */
        return { st: fr(c.z.head, { dist: 2.6 - .3 * k, yaw: 1.1, dy: -.1, fov: 36 / L(1, 1.1, k), screen: [.45, .55] }), focus: c.z.head }; }],
      [s15 + 3 * q4, 'munch MCU', (T, d, c, t) => { const k = out(T / d);   // seed munching on "Shrews eat all day"
        return { st: fr(c.z.head, { dist: 2.8 - .4 * k, yaw: -.3, dy: -.15, fov: 34 / L(1, 1.1, k), screen: [.4, .52] }), focus: c.z.head }; }],
      [s15 + 4 * q4, 'shiver CU', (T, d, c, t) => { const k = out(T / d);
        return { st: fr(c.z.head, { dist: 2.4 - .5 * k, yaw: .45, dy: -.05, fov: 32 / L(1, 1.1, k), screen: [.38, .5] }), layers: [pk(t, tHr + .25, -6)], focus: c.z.head }; }]]);
  }

  // =========================================== S16 (lines 30-31): breakfasts, then the strawberry lift at the ant hill ===========================================
  const s17 = gap(31);
  { const P = (x, y, z) => LAWN.p(x, y, z), wB = [Wx(30, ['Second'], .05), Wx(30, ['Third'], .4), Wx(30, ['Fourth'], .75)];
    const tL1 = Ls(31) - .05, tGr = Wx(31, ['lifts'], .3) - .2, tUp = Wx(31, ['times', 'thirty'], .45), tE = Wx(31, ['Easy'], .9), tCB = Wx(31, ['thirty'], .45) - .25;
    const ZE = [-3.4, 0, .45], ZH = [4.0, 0, -.55], BER = [4.55, 0, -.55], tRe = tGr - .25, tSq = tRe + 6 * F, tUpL = tSq + 12 * F;   // full3: 6 f reach, 6 f squat, (strain) 6 f lift + 4 f overshoot   // FULL1: reach 6 f -> pinned to both hands -> 4 f squat -> lift
    const beats = [[s16, { pose: 'kneel', handL: hd(-.25, .7, .35, -1), handR: hd(.25, .7, .35), expr: 'happy', eyes: 'open', look: [.1, -.3], gaze: [0, -.5] }],
      ...wB.flatMap((tw, i) => [[tw - .05, { pose: 'kneel', handL: hd(-.1, 1.0, .25, -1), handR: hd(.1, 1.0, .27), expr: 'happy', eyes: 'happy', ant: 4, antDir: -1 }],                  // 15 EAT (both hands to mouth)
        [tw + .45, { pose: 'kneel', handL: hd(-.3, .75, .4, -1), handR: hd(.3, .45, .45), expr: 'happy', eyes: 'open', look: [-.2, -.35], gaze: [-.3, -.6] }]]),                           //    reach for the next crumb
      [tL1, { pose: 'stand', handL: hd(-.35, .7, .2, -1), handR: hd(.35, .7, .2), expr: 'determined', eyes: 'open', look: [.6, -.2] }],
      [tRe, { pose: 'stand', lean: .35, handL: hd(-.58, .42, .62, -1), handR: hd(.58, .42, .62), expr: 'determined', eyes: 'open', look: [0, -.3], dur: .2, w: 22, z: 12 }],          //    reach (6 f)
      [tSq, { pose: 'knees_buckle', buckle: .8, lean: .2, handL: hd(-.58, .4, .62, -1), handR: hd(.58, .4, .62), expr: 'determined', eyes: 'squeeze', dur: .2, w: 26, z: 14 }],   //    squat (4 f)
      [tUpL, { pose: 'stand', lean: -.08, handL: hd(-.62, 1.72, .3, -1), handR: hd(.62, 1.72, .3), expr: 'happy', eyes: 'open', look: [0, .2], dur: .2, w: 20, z: 7, ant: 4 }],                         // 16 STRAWBERRY OVERHEAD
      [tE, { pose: 'stand', lean: -.12, hipY: .03, handL: hd(-.62, 1.74, .28, -1), handR: hd(.62, 1.74, .28), expr: 'skeptical', eyes: 'half', look: [-.3, 0], gaze: [-.7, 0], ant: 4 }]];   //    smug "easy"
    const scene = t => { LAWN.use(t); const second = t >= tL1, zp = P(...(second ? ZH : ZE)), p = zbeat(t, beats);
      const chew = !second && wB.some(tw => t > tw + .1 && t < tw + .45); if (chew) { p.mouth = Math.floor(t * 15) % 2 ? 'O' : 'X'; p.dense = .05; }
      const z = zpose(Object.assign(p, { pos: zp, rotY: second ? .35 : -PI / 2 - .25, mouth: p.mouth || vis(t, [30], 'S') }), t, sL); zsh(zp, sL, { opacity: .85 });
      // crumbs: one per word goes hand -> mouth -> gone
      LAWN.crumbs.forEach((c, i) => { const b = LAWN.crumbs[i].userData.p0 || (LAWN.crumbs[i].userData.p0 = c.position.clone()); c.position.copy(b); c.visible = true; c.scale.set(1, .7, 1);});
      wB.forEach((tw, j) => { const c = LAWN.crumbs[5 - j]; if (t > tw + .4) c.visible = false; else if (t > tw - .25) { const u = SS(clamp((t - (tw - .25)) / .35)); const hpos = z.handR.clone().lerp(z.handL, .5); c.position.copy(LAWN.group.worldToLocal(c.userData.p0.clone().add(LAWN.O).lerp(hpos, u))); } });
      // strawberry: on the ground until grabbed, then between the hands (+ up)
      let bw = P(...BER); if (second && t > tSq) { const hm = z.handL.clone().lerp(z.handR, .5); bw = [hm.x, Math.max(0, hm.y - .42 + .34 * SS(clamp((t - tUpL) / .2))), hm.z - .12 * SS(clamp((t - tUpL) / .2))]; }   // pinned to both hand anchors (berry origin = its bottom, centre .42 up)
      LAWN.berry.position.set(bw[0] - LAWN.O.x, bw[1] - LAWN.O.y, bw[2] - LAWN.O.z);
      fx.contactShadow([bw[0], .01, bw[2]], 1.0, { opacity: .5 * Math.max(0, 1 - (bw[1] - LAWN.O.y) / 4), lift: (bw[1] - LAWN.O.y) * .3 });
      // ants: deadpan marching on the hill; at "Easy" they stop, turn to Zed and nod twice; blink on their own clocks
      LAWN.ants.forEach((a, i) => { const h = LAWN.hill.position, ang = i * .8 + (t < tE ? t * .25 : tE * .25), r = 1.6 + (i % 3) * .55, x = h.x + Math.cos(ang) * r, z = h.z + Math.sin(ang) * r;
        const y = Math.max(0, 2.1 * (1 - r / 3.4)) + .02; a.position.set(x, y, z); a.scale.setScalar(.55);
        const toZ = Math.atan2(zp[0] - LAWN.O.x - x, zp[2] - LAWN.O.z - z), walkY = ang + PI; a.rotation.y = t < tE ? -walkY : L(-walkY, toZ, SS(clamp((t - tE) / .25)));
        const nod = t > tE + .3 && t < tE + 1.3 ? Math.max(0, Math.sin((t - tE - .3 - i * .03) * 2 * PI * 2)) : 0; a.userData.body.rotation.x = .35 * nod;
        a.userData.body.position.y = t < tE ? .01 * Math.abs(Math.sin(t * 18 + i)) : 0;
        const bl = (Math.floor(t * 30) + i * 23) % 97 < 3; a.userData.eyes.forEach(e => e.scale.y = bl ? .15 : (t > tE ? 1 : .55)); });
      MB.berry(t - tCB, Le(31) + .3 - tCB, { cardC: [.2, .78], cardW: .32 });
      for (const tw of wB) { S.sfx('sip', tw + .15, -8); } S.sfx('strain', tGr, -8); S.sfx('sting_brass', tUpL + .1, -8); S.sfx('ding', tE + .3, -8);
      if (t > tUpL - .1 && second) sparkle(V(bw[0], bw[1] + .5, bw[2]), t, tUpL + .2, .5);
      return { z, zp, bw, second, focus: z.head };
    };
    shot(s16, s17, 'S16 breakfast lift', 'exteriorDay', scene, [
      [s16, 'eat', (T, d, c, t) => { const k = out(T / d);
        return { st: fr(c.z.head, { dist: 2.6 - .4 * k, yaw: -PI / 2 + .25 + .9, dy: .05, fov: 34 / L(1, PUSH, k), screen: [.45, .5] }), layers: wB.map(tw => pk(t, tw + .12, -4, .12, .2, .4)), focus: c.z.head }; }],
      [tL1, 'anthill dolly', (T, d, c) => { const k = out(T / d), hy = c.z.head.y - LAWN.O.y;   // dolly 1.6 toward Zed + the hill at his eye height
        return { st: look(P(.9 + .9 * k, hy + .1, 1.7 - .35 * k), P(4.4, .8, -.6), 40 / L(1, 1.08, k)), focus: c.z.head }; }],   // berry in frame >= 1 s before the lift
      [tSq - .05 + 2.0, 'lift hero', (T, d, c, t) => { const k = out(T / d);   /* full6: split the 4 s orbit: low hero angle on the held berry, 110 % push */
        return { st: fr(c.z.head.clone().lerp(V(c.bw[0], c.bw[1] + .42, c.bw[2]), .45), { dist: 3.4 - .35 * k, yaw: .75, dy: -.35, fov: 40 / L(1, 1.1, k), screen: [.5, .5] }), layers: [pk(t, tE + .3, -4)], focus: c.z.head }; }],
      [tSq - .05, 'lift orbit', (T, d, c, t) => { const k = out(T / d);   // low orbit around the lift, punch on the peak
        const hy = c.z.head.y - LAWN.O.y, k2 = SS(clamp((t - (tSq - .1)) / .5)), A = [1.4 + .2 * k, hy + .35, .2], B = [6.4 + .2 * k, hy - .25, 1.7];   // Part B fix: profile during reach/squat (berry beside Zed), swings to the front for the lift
        return { st: look(P(...lerpA(A, B, k2)), c.z.head.clone().lerp(V(c.bw[0], c.bw[1] + .42, c.bw[2]), .5), 44 / L(1, 1.06, k)), layers: [pk(t, tUpL + .15, -7), pk(t, tE + .3, -4)], focus: c.z.head }; }]]);
  }

  // =========================================== S17 (lines 32-33): Brock's arms plunge down like pillars, whip up to his face; hold to the end ===========================================
  { const P = (x, y, z) => LAWN.p(x, y, z), tS = s17 + .45, tS2 = tS + 6 * F, tY = Ls(32) - .05, TH = [Le(32) + .1, Le(32) + .85], tW = TH[1] + .42, tF = Le(33) - .12, s18 = Ls(34) - .05;   // Part B: thuds over 'Weird.', face on 'birds sound smart today', flex tag, then S18 (ep_c.js)   // FULL1: two push-up thuds after line 33, then the flex
    const ZH = [3.6, 0, -.35];
    const beats = [[s17, { pose: 'stand', handL: hd(-.3, .6, .1, -1), handR: hd(.3, .6, .1), expr: 'happy', eyes: 'open', look: [0, .1] }],
      [tS, { pose: 'knees_buckle', buckle: .6, lean: -.2, handL: hd(-.4, 1.3, .2, -1), handR: hd(.4, 1.3, .2), expr: 'panic', eyes: 'wide', mouth: 'O', ant: 2 }],
      [tY, { pose: 'stand', lean: -.18, handL: hd(-.12, 1.15, .3, -1), handR: hd(.45, 1.9, .1), expr: 'determined', eyes: 'open', look: [.1, .55], gaze: [0, 1], ant: 5 }],     // 17 WAVE-YELL (cupped hand + wave)
      [TH[0] - .1, { pose: 'knees_buckle', buckle: .5, lean: -.15, handL: hd(-.4, 1.3, .2, -1), handR: hd(.4, 1.3, .2), expr: 'panic', eyes: 'wide', mouth: 'O', ant: 3 }],
      [TH[0] + .5, { pose: 'stand', lean: -.1, handL: hd(-.3, .6, .1, -1), handR: hd(.3, .6, .1), expr: 'skeptical', eyes: 'half', look: [0, .5] }],
      [TH[1] - .1, { pose: 'knees_buckle', buckle: .4, lean: -.1, handL: hd(-.12, 1.15, .3, -1), handR: hd(.12, 1.15, .3), expr: 'pain', eyes: 'squeeze', ant: 3 }],
      [TH[1] + .45, { pose: 'stand', lean: .05, sag: .6, handL: hd(-.3, .45, .05, -1), handR: hd(.3, .45, .05), expr: 'skeptical', eyes: 'half', look: [0, .4] }],                  //    deflates ("birds?")
      [tF, { pose: 'flex', expr: 'determined', eyes: 'open', look: [-.25, 0], dur: .35, ant: 6 }]];                                                                                // 18 FLEX (hold to the end)
    let BOFF = null;
    const scene = t => { LAWN.use(t); const zp = P(...ZH), p = zbeat(t, beats);
      if (t >= tY && t < TH[0] - .1) { const wv = Math.sin((t - tY) * 2 * PI * 2.4); p.handR = Object.assign({}, p.handR, { p: [.45 + .18 * wv, 1.9, .1] }); }
      if (t >= tS && t < tS + 8 * F) p.hit = tS; for (const th of TH) if (t >= th && t < th + 8 * F) p.hit = th;
      const z = zpose(Object.assign(p, { pos: zp, rotY: t < tF - .2 ? .45 : -.6, mouth: p.mouth || vis(t, [32], 'S') }), t, sL); zsh(zp, sL, { opacity: .85 });
      LAWN.berry.position.set(-1.6, 0, 2.0); fx.contactShadow(P(-1.6, .01, 2.0), 1.0, { opacity: .5 });
      LAWN.ants.forEach((a, i) => { const h = LAWN.hill.position, ang = i * .8 + t * .25, r = 1.6 + (i % 3) * .55; a.position.set(h.x + Math.cos(ang) * r, Math.max(0, 2.1 * (1 - r / 3.4)) + .02, h.z + Math.sin(ang) * r); a.rotation.y = -(ang + PI); a.scale.setScalar(.55);
        a.userData.body.rotation.x = 0; a.userData.body.position.y = .01 * Math.abs(Math.sin(t * 18 + i)); const bl = (Math.floor(t * 30) + i * 23) % 97 < 3; a.userData.eyes.forEach(e => e.scale.y = bl ? .15 : .55); });
      // Brock: crawl/push-up frame, 24x; descends from the sky so the arms slam down as pillars, then push-ups (chest bob 1.6 s)
      const pu = t > tS2 + .3 ? Math.sin((t - tS2 - .3) * 2 * PI / 1.6) : 0;
      const fb = Math.floor((t - tW) / .55), talk = t > tW && t < Le(33) + .2;   // FULL1: face beats every .55 s (look left/right, brows, squint) while he talks
      const bp = { pos: P(0, 0, 0), rotY: 0, pose: 'crawl', phase: 0, hipY: -.06 + .05 * pu, lean: .1 * pu, expr: talk ? ['surprised', 'smug', 'surprised', 'neutral'][((fb % 4) + 4) % 4] : 'determined', eyes: talk && fb % 3 === 1 ? 'half' : 'open', blink: true, sweat: .4, mouth: vis(t, [33], t > tW ? 'S' : 'X'),
        look: [talk ? [.3, -.3, .1, -.2][((fb % 4) + 4) % 4] * SS(clamp(((t - tW) % .55) / .18)) + .05 * Math.sin(t * 3) : 0, .1 + (talk ? .08 * Math.sin(t * 2 * PI / .8) : 0)], shadow: 0 };
      if (!BOFF) { brock.pose(bp, tS2 + .3); brock.root.scale.setScalar(24); brock.root.updateMatrixWorld(true); const hl = brock.anchors.handL.getWorldPosition(V(0, 0, 0)), hr = brock.anchors.handR.getWorldPosition(V(0, 0, 0)); BOFF = V(4.2 + LAWN.O.x, 0, -1.2 + LAWN.O.z).sub(hl.clone().lerp(hr, .5)); BOFF.y = -Math.min(hl.y, hr.y) + .2; }
      brock.pose(bp, t); brock.root.scale.setScalar(24); let drop = t < tS ? (t < tS - 6 * F ? 60 : 9 * (1 - inn((t - (tS - 6 * F)) / (6 * F)))) : 0;   /* full6: the hand-plant reads on screen: last 6 f from 9 units up */ /* full7: hands stay pinned to the ground on the push-ups (no lift on the thuds) */   // full3: 4 f slam
      brock.root.position.add(BOFF).add(V(0, drop, 0)); brock.root.updateMatrixWorld(true);
      if (drop === 0 && t >= tS) { const a1 = brock.anchors.handL.getWorldPosition(V(0, 0, 0)), a2 = brock.anchors.handR.getWorldPosition(V(0, 0, 0)); brock.root.position.y -= Math.min(a1.y, a2.y) - .05; brock.root.updateMatrixWorld(true); }   /* full7: pin the push-up hands to the ground */   // push-up: up .42 s, slam down 6 f
      const bh = brock.anchors.head.getWorldPosition(V(0, 0, 0)), hl = brock.anchors.handL.getWorldPosition(V(0, 0, 0)), hr = brock.anchors.handR.getWorldPosition(V(0, 0, 0));
      for (const [hh, ts] of [[hl, tS], [hr, tS2], [hl, TH[0]], [hr, TH[0]], [hl, TH[1]], [hr, TH[1]]]) { if (t > ts - .1) fx.dustPuff([hh.x, .1, hh.z], t, ts, 4, { color: '#c8a878', chips: true }); }
      for (const hh of [hl, hr]) fx.contactShadow([hh.x, .01, hh.z], 8, { opacity: .6 * clamp(1 - (hh.y - .2) / 6) });
      { const up = drop > .01 ? drop / 9 : 0; let sw = 0; for (const th of TH) { const a = t - (th - .62); if (a > 0 && a < 1.0) sw = Math.max(sw, Math.sin(clamp(a / 1.0) * PI)); }   // body shadow sweeps over Zed on every push-up
        if (sw > 0) fx.contactShadow([zp[0] - 7 * (1 - sw) + 2 * up, .01, zp[2] - 1.5], 26, { opacity: .55 * sw, sx: 1.4, sz: .8 }); }
      for (const th of TH) { S.sfx('impact_boom', th, -4); for (const hh of [hl, hr]) fx.shockLines([hh.x, .05, hh.z], t, th, { size: 3.2, up: 0, burst: false, rays: false, color: '#f0dcb0' }); }   // full3: dust ring per thud
      S.sfx('impact_boom', tS, -4); S.sfx('impact_boom', tS2, -6); S.sfx('wind_rush', tW, -10); S.sfx('end_sting', tF + .2, -6);
      return { z, bh, hl, hr, focus: z.head };
    };
    shot(s17, s18, 'S17 brock pillars', 'exteriorDay', scene, [
      [s17, 'pillars wide', (T, d, c, t) => { const k = out(T / d), hy = c.z.head.y - LAWN.O.y;   // low wide at Zed's eye height
        return { st: look(P(2.2 - .4 * k, hy, 6.8 - .5 * k), P(4.3, 3.6, -3.0), 54 / L(1, 1.06, k)), layers: [shk(t, tS, .03, .2), shk(t, tS2, .025, .2), pk(t, tS, -5)], focus: c.z.head, dof: { farK: .05, nearK: .2, maxBlur: 2 } }; }],
      [tW, 'whip up brock', (T, d, c, t) => { const k = out(T / d);   // FULL1: whip up to Brock's face from 2 cm (story) off the ground, fov 28, 110 % push
        return { st: look(P(.3, .02 * .886 * 24, 6.6), c.bh, 28 / L(1, 1.1, k)), layers: [whipIn(T, 0, -.6, .26)], focus: c.bh, dof: { farK: 0, nearK: 0, maxBlur: 0 } }; }],
      [Le(32) - .3, 'thuds', (T, d, c, t) => { const k = out(T / d);   // two push-up thuds: arms leave + slam back into frame as pillars, body shadow sweeps over Zed
        const hy = c.z.head.y - LAWN.O.y; return { st: look(P(-2.2 + .3 * k, hy + .7, 1.0), P(4.2, 3.0, -1.2), 66 / L(1, 1.05, k)), layers: [shk(t, TH[0], .006, .12), shk(t, TH[1], .006, .12)], focus: c.z.head, dof: { farK: .05, nearK: .2, maxBlur: 2 } }; }],
      [tF - .08, 'flex', (T, d, c, t) => { const k = out(T / Math.max(d, .4));   // flex tag, push
        return { st: fr(c.z.head, { dist: 2.6 - .3 * k, yaw: -1.25, dy: -.35, fov: 48 / L(1, 1.1, k), screen: [.38, .66] }), layers: [shk(t, TH[0], .03, .2), shk(t, TH[1], .03, .2), pk(t, tF + .1, -4)], focus: c.z.head, dof: { farK: .05, nearK: .2, maxBlur: 2 } }; }]]);
  }
  return res;
}
