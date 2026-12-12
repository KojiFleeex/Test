// W06 FULL video, PART B: S18-S25 (VO lines 34-49). OWNER: W06 builder. build(S) -> [ { start, name, fx, fn(T, t) } ].
// Every time is derived from the VO (S.Ls / S.Le / S.W / S.gap) through Wx() (spelling fallbacks, else the word's relative position).
// Sets: sets/ep_c_sets.js (SINK Day 6 M=48, BOX inside Pete's box M=128, exterior van / dog flap / box flaps / straw / rings / spiral),
//       the pilot's macro kitchen floor (S.PR.useMacro, Day 7 hook framing) and the house set H (kitchen + porch + street).
// Cards: shots/ep_c_mg.js. Counter: DAY 6 2.7 cm (on "six"), DAY 7 1.4 cm (on "seven"), DAY 8 7 mm (on "Tomorrow: seven").
// Shots:  S18 L34 sink rim + coin, faucet tower, EXTRAPOLATION | S19 L35-36 drop forms, falls in slow motion, water is glue, struggle
//         S20 L37-38 spider out of the drain, 8 sharp eyes vs 2 blurry, POV smudge | S21 L39 Mom's sponge wand, "compact"
//         S22 L40-41 Day 7 hook callback (S01 framing), wheeze, lungs card, straw snorkel | S23 L42-43 15 kHz scream, Mom deaf, ears
//         S24 L44-45 0.5 m jump = 36 Zeds, BOOP, sneeze launch | S25 L46-49 porch: flap -> FRAGILE box, tape, van, inside box, end card
import buildSets from '../sets/ep_c_sets.js';
import makeMG from './ep_c_mg.js';
export default function build(S) {
  const { V, chars: { zed, mom, pete, biscuit }, fx, cue, THREE, R } = S;
  const TX = fx.text, PI = Math.PI, F = 1 / 30;
  const { Ls, Le, W, gap, seg, SS, L } = S, clamp = S.clamp;
  const ST = buildSets(S), MC = makeMG(S), PR = S.PR, PM = S.PM, H = S.sets.H, { SINK, BOX, ext } = ST;
  const Wx = (i, words, frac, nth = 0) => { for (const x of words) { try { return W(i, x, nth); } catch (e) { /* next */ } } return Ls(i) + frac * (Le(i) - Ls(i)); };
  const out = x => 1 - Math.pow(1 - clamp(x), 3), inn = x => Math.pow(clamp(x), 3);
  const spring = (a, w = 16, z = 9) => a <= 0 ? 0 : 1 - Math.exp(-z * a) * Math.cos(w * a);
  const ant = (t, t0, n = 6) => { const a = t - (t0 - n * F); return a < 0 || a > n * F ? (a > n * F ? 1 : 0) : Math.sin(a / (n * F) * PI / 2); };
  const lerpA = (a, b, k) => a.map((v, i) => L(v, b[i], k));
  const hd = (x, y, z, sx = 1, k = 1) => ({ p: [x, y, z], f: 'g', pole: [.8 * sx, -.4, -.2], k });
  const mixH = (A, B, k) => (A && B) ? { p: lerpA(A.p, B.p, k), f: 'g', pole: B.pole, k: L(A.k ?? 1, B.k ?? 1, clamp(k)) } : B ? Object.assign({}, B, { k: clamp(k) * (B.k ?? 1) }) : A ? Object.assign({}, A, { k: (1 - clamp(k)) * (A.k ?? 1) }) : undefined;
  const vis = (t, ls, rest = 'S') => cue.viseme(t, ls) || rest;
  const zsh = (p, s, o) => fx.contactShadow(p, s, o);
  const sparkle = (pos, t, t0, size = .3, col = '#fff2a0') => fx.shockLines(pos, t, t0, { size, up: 0, burst: true, rays: true, color: col });
  const fr = (P, o) => R.frameAt(P.isVector3 ? [P.x, P.y, P.z] : P, Object.assign({ aspect: 16 / 9 }, o));
  const look = (pos, at, fov) => R.state(pos.isVector3 ? [pos.x, pos.y, pos.z] : pos, at.isVector3 ? [at.x, at.y, at.z] : at, fov, 0);
  const pk = (t, t0, deg = -5, up = .16, hold = .5, rel = .6) => { const a = t - t0; if (a < 0) return null; return { fov: deg * out(a / up) * (1 - SS(seg(a, up + hold, up + hold + rel))) }; };
  const shk = (t, tHit, amp = .012, decay = .16) => (t < tHit || t > tHit + decay * 7) ? null : R.shake(t, tHit, amp, decay, { fovKick: -1.5 });
  const whipIn = (T, yaw = .45, pitch = 0, dur = .24) => R.whip(T, { mode: 'in', at: 0, dur, yaw, pitch, fovKick: 8 });
  const PUSH = 1.12;
  const h = (x, y, z) => [600 + x, y, -15 + z], FG = .45;   // house-local -> world (same as pilot.js)
  // ---- per-frame reset of everything this file touches ----
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1, 12), new THREE.MeshStandardMaterial({ color: '#3a8ad0', roughness: .4 })); wand.visible = false; wand.castShadow = true; S.core.scene.add(wand);
  { const lm = new THREE.MeshStandardMaterial({ color: '#b8824e', roughness: 1, side: THREE.BackSide }), nm = new THREE.MeshBasicMaterial({ visible: false });   // full4: cardboard interior (seen from inside the open box)
    const ln = new THREE.Mesh(new THREE.BoxGeometry(.43, .335, .335), [lm, lm, nm, lm, lm, lm]); ln.position.y = .1675; ln.receiveShadow = true; ln.userData.noOutline = true; pete.props.box.add(ln); }
  const vbox = pete.props.box.clone(true); vbox.visible = false; S.core.scene.add(vbox);
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.core.glowTex, color: '#fff6c0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glint.userData.noOutline = true; glint.visible = false; S.core.scene.add(glint);
  // full4: dressed walls around the Day 7 macro floor (wallpaper + baseboard + tile band) instead of the flat lilac wall / void
  const mwalls = new THREE.Group(); mwalls.visible = false; PR.macro.add(mwalls);
  { const wpT = S.core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4dcc0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ecc9a2' : '#f8e6cf'; g.fillRect(i * 32, 0, 14, h); }
      g.fillStyle = 'rgba(214,120,90,.55)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + 32 + (y % 2) * 16, y * 64 + 32, 6, 0, 7); g.fill(); } }, [10, 5]);
    const wpM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: wpT, roughness: .9, emissive: '#ffffff', emissiveMap: wpT, emissiveIntensity: .22 });
    const tlT = S.core.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#5b8f9a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#bfe3e0' : '#a7d6d2'; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } }, [24, 1]);
    const tlM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tlT, roughness: .35, emissive: '#ffffff', emissiveMap: tlT, emissiveIntensity: .15 }), bbM = new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: .5 });
    const pl = (w, hh, m, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; mwalls.add(o); return o; };
    const bxm = (w, hh, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), bbM); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; mwalls.add(o); return o; };
    pl(80, 40, wpM, 0, 20, -32.9, 0); pl(80, 4.6, tlM, 0, 11.8, -32.8, 0);                        // back wall: wallpaper + tile band above the counter
    for (const sx of [-1, 1]) { pl(80, 40, wpM, sx * 38, 20, 4, -sx * PI / 2); bxm(.5, 1.3, 74, sx * 37.7, .65, 4); }   // side walls + baseboards
    pl(80, 40, wpM, 0, 20, 40, PI); bxm(76, 1.3, .5, 0, .65, 39.7); }
  const r0 = fx.reset; fx.reset = (...a) => { ST.hideAll(); mwalls.visible = false; wand.visible = glint.visible = vbox.visible = false;
    for (const o of [SINK.drop, SINK.blob, SINK.puddle, SINK.sponge, ...SINK.strands, ...SINK.bubbles]) o.visible = false;
    for (const c of [mom, pete]) { c.root.scale.setScalar(1); c.root.rotation.x = 0; } pete.root.visible = true;
    { const T = S.sets.T; if (T) { if (T.bus) T.bus.g.visible = true; (T.lampsList || []).forEach(l => { if (l.piv) l.piv.visible = true; if (l.pool) l.pool.visible = true; }); if (T.cars && T.cars[1]) { T.cars[1].g.position.x = T.cars[1].x; T.cars[1].g.visible = true; } } } biscuit.root.rotation.set(0, 0, 0); return r0(...a); };
  const folk = (c, p, t, s) => { c.pose(Object.assign({ blink: true }, p), t); c.root.scale.setScalar(s); c.root.updateMatrixWorld(true);
    const g = k => c.anchors[k] ? c.anchors[k].getWorldPosition(V(0, 0, 0)) : null; return { head: g('head'), handL: g('handL'), handR: g('handR'), hold: g('hold') }; };
  // Zed pose beats (same contract as ep_b.js): preset springs with overshoot, hand overrides blend with a spring, 6 f anticipation before each beat
  const zbeat = (t, beats) => { let i = 0; while (i + 1 < beats.length && t >= beats[i + 1][0]) i++;
    const [t0, P] = beats[i], prev = i ? beats[i - 1][1] : P, p = Object.assign({}, P), a = t - t0;
    if (i && prev.pose !== P.pose) { p.from = prev.pose; p.to = P.pose; p.t0 = t0; p.dur = P.dur ?? .4; p.bounce = .22; delete p.pose; }
    const k = i ? spring(a, P.w ?? 16, P.z ?? 9) : 1;
    for (const hh of ['handL', 'handR']) if (prev[hh] || P[hh]) p[hh] = i ? mixH(prev[hh], P[hh], k) : P[hh];
    if (i + 1 < beats.length) { const [tn, N] = beats[i + 1], u = ant(t, tn, N.ant ?? 6); if (u > 0 && u < 1) { p.hipY = (p.hipY || 0) - .05 * u * (N.antAmt ?? 1); p.lean = (p.lean || 0) - .14 * u * (N.antDir ?? 1); } }
    p._k = k; p._i = i; return p; };
  const zpose = (p, t, s) => { const r = zed.pose(Object.assign({ scale: s }, p), t); S.lights.focus(r.head); return { head: r.head.clone(), handL: r.handL.clone(), handR: r.handR.clone(), hold: r.hold.clone(), mouth: r.mouth ? r.mouth.clone() : r.head.clone() }; };
  const wave = (H0, t, f = 3, a = .08) => Object.assign({}, H0, { p: [H0.p[0] + a * Math.sin(t * 2 * PI * f), H0.p[1] + a * .6 * Math.cos(t * 2 * PI * f), H0.p[2]] });
  // ---- counter (always on): Day 5 -> 6 -> 7 -> 8 ----
  const tR6 = Wx(34, ['six'], .1), tR7 = Wx(40, ['seven'], .1);
  const counter = t => {
    if (t < tR6) return PM.sizeTag(9, 'DAY 5', 5.5, 'cm', { k: 1 / 32, noIn: true, dec: 1 });
    if (t < tR7) return PM.sizeTag(t - tR6, 'DAY 6', 2.7, 'cm', { from: 5.5, k: 1 / 64, kFrom: 1 / 32, noIn: true, dec: 1 });
    return PM.sizeTag(t - tR7, 'DAY 7', 1.4, 'cm', { from: 2.7, k: 1 / 128, kFrom: 1 / 64, noIn: true, dec: 2 }); };   // full4: stays DAY 7 1.40 cm (hook format) to the end; 7 mm only on the ladder card
  const res = [], END = Le(49) + 3.15;   // full6: end card +2.35 s -> 191.1 s, same as the mix
  const shot = (start, end, name, fxp, scene, cams) => { cams = cams.filter(c => c[0] < end - .1).sort((a, b) => a[0] - b[0]); cams[0][0] = start;
    cams.forEach(([t0, nm, cf], j) => { const e = j + 1 < cams.length ? cams[j + 1][0] : end, d = e - t0;
      res.push({ start: t0, name: j ? name.split(' ')[0] + '.' + j + ' ' + nm : name, fx: fxp, fn: (T, t) => { const c = scene(t, nm) || {}; const r = cf(t - t0, d, c, t) || {};
        R.run(S.core.cam, r.st, 0, ...(r.layers || [])); counter(t); return { focus: r.focus || c.focus, fx: { dof: r.dof || { farK: .1, nearK: .35, maxBlur: 4 } } }; } }); }); };
  const s18 = Ls(34) - .05, s19 = Ls(35) - .1, s20 = Ls(37) - .1, s21 = Ls(39) - .1, s22 = Ls(40) - .1, s23 = Ls(42) - .1, s24 = Ls(44) - .15, s25 = Wx(44, ['Boop'], .95) + .3 + 9 / 30;   // full4: S25 starts 4 f after the sneeze
  const sZ6 = .75;   // Zed scale on the SINK stage (M 48 / 2^6)

  // =========================================== S18 (line 34): Day 6, sink rim, 2-euro coin, the faucet tower ===========================================
  { const P = (x, y, z) => SINK.p(x, y, z), ZR = [-1.25, .2, -4.2], tC = Wx(34, ['Coin-sized', 'Coin'], .1), tNo = Wx(34, ['No'], .2), tMa = Wx(34, ['mammal'], .3), tSm = Wx(34, ['small'], .5),
      tHe = Wx(34, ['here'], .65), tEx = Wx(34, ['extrapolating'], .85);
    const beats = [[s18, { pose: 'stand', handL: hd(-.3, .6, .12, -1), handR: hd(.3, .6, .12), expr: 'happy', eyes: 'open', look: [-.5, -.35], gaze: [-.6, -.5] }],
      [tC - .1, { pose: 'stand', lean: -.05, handL: hd(-.55, .62, .35, -1), handR: hd(.12, 1.58, .08), expr: 'skeptical', eyes: 'half', look: [-.45, -.2], gaze: [-.6, -.3] }],   // hand on head vs the coin
      [tNo - .05, { pose: 'stand', lean: -.08, handL: hd(-.34, .78, -.06, -1), handR: hd(.34, .78, -.06), expr: 'determined', eyes: 'open', look: [0, .12] }],                   // akimbo, proud
      [tMa, { pose: 'stand', lean: .04, handL: hd(-.25, .7, .2, -1), handR: hd(.08, 1.16, .32), expr: 'skeptical', eyes: 'half', look: [.15, .05], gaze: [.3, 0] }],            // hand at the chin, side-eye
      [tSm - .1, { pose: 'stand', lean: -.06, handL: hd(-.52, .98, .26, -1), handR: hd(.52, .98, .26), expr: 'happy', eyes: 'open', look: [0, 0] }],                            // shrug, palms up
      [tHe - .1, { pose: 'stand', lean: -.14, handL: hd(-.3, .55, .05, -1), handR: hd(.16, 1.38, .34), expr: 'neutral', eyes: 'wide', look: [.05, .55], gaze: [0, .9] }],       // shades eyes, looks up the faucet
      [tEx - .05, { pose: 'knees_buckle', buckle: .45, lean: -.15, handL: hd(-.38, 1.3, .2, -1), handR: hd(.38, 1.3, .2), expr: 'panic', eyes: 'squeeze', dur: .2, ant: 4 }],   // flinch at the stamp
      [tEx + .55, { pose: 'stand', lean: 0, handL: hd(-.3, .62, .1, -1), handR: hd(.3, .62, .1), expr: 'skeptical', eyes: 'half', look: [.3, .1], gaze: [.6, 0] }]];
    const scene = t => { SINK.use(t); const zp = P(...ZR), p = zbeat(t, beats); if (t >= tEx && t < tEx + 8 * F) p.hit = tEx;
      const z = zpose(Object.assign(p, { pos: zp, rotY: -.15, mouth: p.mouth || 'S', blink: true }), t, sZ6); zsh(zp, sZ6, { opacity: .85 });
      fx.contactShadow(P(-2.4, .3, -4.2), .6, { opacity: .5 }); SINK.beads(zp, t, true);
      SINK.shafts.forEach((s, i) => s.material.opacity = .27 + .03 * Math.sin(t * .7 + i));
      { const lt = t - tC; if (lt >= 0 && lt < 1.6) TX.callout('2-EURO COIN 2.6 cm', lt, 1.6, { style: 'tag', size: 50, anchor: P(-2.4, .4, -4.2), pinAt: [.2, .86], in: 'pop', tilt: [0, 0, 0] }); }
      MC.extrap(t - (tNo - .15), Le(34) + .5 - (tNo - .15), { cardC: [.8, .22], stampAt: tEx - (tNo - .15) });
      S.sfx('drop_plop', s18 + .3, -12); S.sfx('tiny_footsteps', s18 + .1, -10); S.sfx('text_pop', tC, -8); S.sfx('stamp', tEx, -4);
      return { z, zp, focus: z.head };
    };
    shot(s18, s19, 'S18 day6 sink', 'interiorWarm', scene, [
      [s18, 'crane over rim', (T, d, c, t) => { const k = out(T / Math.min(d, 2.2));   // crane from above the rim down to Zed's eye height, tilting up to the faucet
        return { st: look(P(L(-.8, -1.5, k), L(5.5, 1.0, k), L(2.6, -.9, k)), P(L(-1.35, -1.1, k), L(.2, 1.9, k), L(-4.3, -11, k)), L(46, 44, k)), focus: c.z.head, dof: { farK: .25, nearK: .3, maxBlur: 5 } }; }],
      [tMa - .25, 'coin two-shot', (T, d, c, t) => { const k = out(T / d);   // side, eye height: Zed + coin in profile, basin + faucet behind
        return { st: look(P(1.5 - .3 * k, 1.0, -2.6 - .2 * k), P(-1.9, .85, -4.7), 36 / L(1, PUSH, k)), layers: [pk(t, tSm, -3)], focus: c.z.head, dof: { farK: .3, nearK: .2, maxBlur: 6 } }; }],
      [tHe - .2, 'faucet looms', (T, d, c, t) => { const k = out(T / d);   // behind Zed's shoulder, low, the faucet as a tower; punch + shake on the stamp
        return { st: look(P(-.55 - .15 * k, .95, -.6 - .4 * k), P(-.9, 2.6 + 1.2 * k, -20), 56 / L(1, PUSH, k)), layers: [pk(t, tEx, -6), shk(t, tEx, .02, .18)], focus: c.z.head, dof: { farK: .2, nearK: .4, maxBlur: 5 } }; }]]);
  }

  // =========================================== S19 (lines 35-36): drop forms, slow-motion fall, water is glue, struggle ===========================================
  const ZB = [0, -7.7, -14.2];
  { const P = (x, y, z) => SINK.p(x, y, z), tZ = Wx(35, ['Zed'], .45), tRel = Wx(35, ['two'], .6) - .1, tLand = tRel + 1.05, tG = Wx(35, ['glue'], .85), tH1 = Wx(36, ['holding'], .2), tH2 = Wx(36, ['holding'], .7, 1), tShake = Le(36) - .35;
    const rD = .3, tip = SINK.tip;
    const beats = [[s19, { pose: 'stand', handL: hd(-.3, .62, .1, -1), handR: hd(.15, 1.36, .34), expr: 'happy', eyes: 'open', look: [0, .5], gaze: [0, .9] }],             // shades eyes, looks up at the faucet
      [tZ + .3, { pose: 'stand', lean: -.06, handL: hd(-.42, .9, .25, -1), handR: hd(.42, .9, .25), expr: 'happy', eyes: 'open', look: [0, .4], gaze: [0, .8] }],              // "oh, a drop"
      [tRel + .15, { pose: 'stand', lean: -.18, handL: hd(-.4, 1.35, .2, -1), handR: hd(.4, 1.35, .2), expr: 'panic', eyes: 'wide', mouth: 'O', look: [0, .6], gaze: [0, 1], ant: 4 }],   // sees it coming
      [tLand, { pose: 'knees_buckle', buckle: .75, lean: .1, dense: .1, handL: hd(-.36, .42, .15, -1), handR: hd(.36, .42, .15), expr: 'pain', eyes: 'squeeze', dur: .15, w: 22, z: 10 }],   // SPLAT, pinned
      [tG - .15, { pose: 'knees_buckle', buckle: .6, lean: .25, handL: hd(-.4, .5, .3, -1), handR: hd(.35, .7, .45), expr: 'determined', eyes: 'open', look: [0, -.2] }],             // tries to lift a hand
      [tH1 - .1, { pose: 'knees_buckle', buckle: .55, lean: -.2, handL: hd(-.45, .45, .1, -1), handR: hd(.5, 1.1, .3), expr: 'panic', eyes: 'wide', look: [.2, .3], ant: 3 }],        // "It's holding me!" heaves the right arm up
      [tH1 + .55, { pose: 'knees_buckle', buckle: .7, lean: .3, handL: hd(-.55, 1.0, .3, -1), handR: hd(.3, .4, .2), expr: 'pain', eyes: 'squeeze', look: [-.2, -.1], ant: 3 }],     //    left arm, strands stretch
      [tH2 - .3, { pose: 'knees_buckle', buckle: .5, lean: -.25, handL: hd(-.4, 1.4, .2, -1), handR: hd(.4, 1.4, .2), expr: 'panic', eyes: 'wide', look: [0, .5], gaze: [0, .8], ant: 3 }],   // "the water's holding me!"
      [tShake, { pose: 'stand', lean: 0, handL: hd(-.5, .9, .1, -1), handR: hd(.5, .9, .1), expr: 'determined', eyes: 'squeeze', tremble: 1, ant: 3 }],                               // shakes like a wet mouse
      [Le(36) + .15, { pose: 'stand', lean: -.05, sag: .4, handL: hd(-.3, .55, .1, -1), handR: hd(.3, .55, .1), expr: 'skeptical', eyes: 'half', look: [0, -.1] }]];
    const scene = t => { SINK.use(t); const zp = P(...ZB), p = zbeat(t, beats), stuck = t >= tLand && t < tShake + .2;
      if (t >= tLand && t < tLand + 8 * F) p.hit = tLand;
      const shakeK = t >= tShake && t < Le(36) + .15 ? 1 : 0, rY = .35 + (shakeK ? .35 * Math.sin(t * 2 * PI * 9) : 0) + (stuck ? .06 * Math.sin(t * 2 * PI * 4) : 0);
      const z = zpose(Object.assign(p, { pos: zp, rotY: rY, mouth: p.mouth || vis(t, [36], 'S'), sweat: stuck ? .6 : 0 }), t, sZ6); zsh(zp, sZ6, { opacity: .85 }); if (t < tLand) SINK.beads(zp, t);
      // drop: forms at the tip (swells + wobbles), releases, falls (slow motion), splats into a blob + puddle around Zed's legs
      const dr = SINK.drop; if (t < tRel) { const k = clamp((t - s19) / (tRel - s19)), r = rD * (.35 + .65 * SS(k)), wob = 1 + .06 * Math.sin(t * 2 * PI * 2.4) * k;
        dr.visible = true; dr.position.set(tip.x - SINK.O.x, tip.y - SINK.O.y - r * (.7 + .5 * k), tip.z - SINK.O.z); dr.scale.set(r / wob, r * (1 + .35 * k) * wob, r / wob); }
      else if (t < tLand) { const u = (t - tRel) / (tLand - tRel), t4 = tLand - 8 * F, y = t < t4 ? L(tip.y - rD * 1.2, z.head.y + 1.6, Math.pow((t - tRel) / (t4 - tRel), 2)) : L(z.head.y + 1.6, z.head.y + .1, Math.pow((t - t4) / (8 * F), 1.3)); /* full6: last 8 f = visible fall onto Zed, stretched 115 % */ dr.visible = true; dr.position.set(tip.x - SINK.O.x + (zp[0] - tip.x) * u, y - SINK.O.y, tip.z - SINK.O.z + (zp[2] - tip.z) * u); if (t >= t4) dr.scale.set(rD * .93, rD * 1.15, rD * .93); else dr.scale.set(rD * .9, rD * 1.3, rD * .9); }
      if (t >= tLand && t < Le(36) + .1) { const a = t - tLand, k = 1 - Math.exp(-a * 9) * Math.cos(a * 22), free = shakeK ? clamp((t - tShake) / .45) : 0, b = SINK.blob;
        b.visible = free < .95; b.position.set(zp[0] - SINK.O.x, zp[1] - SINK.O.y + .32 * sZ6 * 1.3, zp[2] - SINK.O.z); const w = (.5 + .04 * Math.sin(t * 13)) * (1 - .7 * free); b.scale.set(w * k, .3 * k * (1 - .5 * free), w * k);
        const pd = SINK.puddle; pd.visible = true; pd.position.set(zp[0] - SINK.O.x, zp[1] - SINK.O.y + .01, zp[2] - SINK.O.z); pd.scale.setScalar(L(.4, 1.25, out(a / .25)));
        if (stuck && t > tG - .2) { [z.handL, z.handR].forEach((hh, i) => SINK.strand(i, hh, V(hh.x * .6 + zp[0] * .4, zp[1] + .02, hh.z * .6 + zp[2] * .4), .045 * (1 - .4 * clamp((hh.y - zp[1]) / 1.2)))); } }
      if (t >= tLand) fx.heavyWater(V(zp[0], z.head.y + .15, zp[2]), t, tLand, { floorY: zp[1], count: 7, size: .35, slow: .5 });
      if (shakeK) fx.heavyWater(V(zp[0], zp[1] + .5, zp[2]), t, tShake + .1, { floorY: zp[1], count: 9, size: .25, v: [0, 2.5, 0], slow: .7 });
      MC.tension(t - (Wx(35, ['fifty'], .3) - .2), Wx(35, ['now'], .95) + .45 - (Wx(35, ['fifty'], .3) - .2), { cardC: [.8, .22] });
      S.sfx('drop_plop', tRel, -6); S.sfx('splash', tLand, -2); S.sfx('cartoon_hit', tLand, -8); S.sfx('squeak', tH1, -10); S.sfx('swish', tShake, -6); S.sfx('splash', tShake + .1, -8);
      return { z, zp, focus: z.head, dr };
    };
    shot(s19, s20, 'S19 drop trap', 'interiorWarm', scene, [
      [s19, 'drop orbit', (T, d, c, t) => { const k = out(T / d), a = .3 + 1.0 * T / d, cen = tip.clone().add(V(0, -.45, 0)), e = SS(clamp((T / d - .5) / .5));   // slow-motion orbit around the forming drop; full4: ends tilted down on Zed far below
        const cp = V(cen.x + Math.sin(a) * L(2.4, 4.5, e), cen.y - .7 + 1.5 * e, cen.z + Math.cos(a) * L(2.4, 4.5, e)); return { st: look(cp, cen.clone().lerp(c.z.head, e), L(34 / L(1, PUSH, k), 30, e)), focus: e > .5 ? c.z.head : cen, dof: { farK: .35, nearK: .2, maxBlur: 7 } }; }],
      [Math.min(tZ - .15, s19 + 1.6), 'zed looks up', (T, d, c, t) => { const k = out(T / d);   // full5: eye-level medium (Zed >= 12 %), Zed low in frame so the drop falls in from above; 110 % push
        return { st: fr(c.z.head, { dist: 2.6 - .25 * k, yaw: .35, dy: .1, fov: 44 / L(1, 1.1, k), screen: [.45, .75] }), layers: [shk(t, tLand, .03, .2)], focus: c.z.head }; }],
      [tLand - 8 * F, 'drop hit', (T, d, c, t) => { const k = out(T / d);   /* full6: 8 f fall in frame, then the splat */   // full4: the drop's last 4 f + SPLAT on Zed, eye height
        return { st: fr(c.z.head, { dist: 3.0, yaw: .5, dy: .1, fov: 46, screen: [.45, .78] }), layers: [shk(t, tLand, .03, .2), pk(t, tLand, -6, .08, .25, .4)], focus: c.z.head }; }],
      [(tLand + .55 + s20) / 2, 'stuck 2', (T, d, c, t) => { const k = out(T / d);   /* full5: split the 5 s hold: reverse side, tighter push */
        return { st: fr(c.z.head, { dist: 2.0 - .5 * k, yaw: -.45 - .2 * k, dy: -.15, fov: 36 / L(1, 1.1, k), screen: [.55, .52] }), layers: [pk(t, tH2, -6), shk(t, tShake, .012, .3)], focus: c.z.head, dof: { farK: .3, nearK: .3, maxBlur: 6 } }; }],
      [tLand + .55, 'stuck', (T, d, c, t) => { const k = out(T / d);   // eye-height medium, push on the struggle, punch on each "holding"
        return { st: fr(c.z.head, { dist: 2.4 - .7 * k, yaw: .5 + .25 * k, dy: -.25, fov: 38 / L(1, 1.1, k), screen: [.42, .52] }), layers: [pk(t, tH1, -5), pk(t, tH2, -6), shk(t, tShake, .012, .3)], focus: c.z.head, dof: { farK: .3, nearK: .3, maxBlur: 6 } }; }]]);
  }

  // =========================================== S20 (lines 37-38): spider out of the drain, 8 sharp eyes vs 2 blurry ===========================================
  const ZD = [.55, -7.7, -12.7];
  { const P = (x, y, z) => SINK.p(x, y, z), tSp = Ls(37) + .05, tE8 = Wx(37, ['eight'], .1), tZd = Wx(37, ['Zed'], .4), tTi = Wx(37, ['Tiny'], .7), tHi = Ls(38), tPl = Wx(38, ['Please'], .5);
    const dc = SINK.drain, ZW = SINK.p(...ZD), spRot = Math.atan2(ZW[0] - dc.x, ZW[2] - dc.z), zRot = Math.atan2(dc.x - ZW[0], dc.z - ZW[2]);
    const beats = [[s20, { pose: 'stand', sag: .3, handL: hd(-.12, .7, .3, -1), handR: hd(.12, .65, .32), expr: 'skeptical', eyes: 'half', look: [0, -.2] }],             // wringing the wet hoodie
      [tSp + .15, { pose: 'knees_buckle', buckle: .5, lean: -.2, handL: hd(-.4, 1.25, .2, -1), handR: hd(.4, 1.25, .2), expr: 'panic', eyes: 'wide', mouth: 'O', ant: 3 }],     // flinch
      [tZd - .1, { pose: 'stand', lean: .22, handL: hd(-.3, .6, .1, -1), handR: hd(.16, 1.36, .36), expr: 'skeptical', eyes: 'half', look: [0, .05], gaze: [0, 0] }],              // squints, hand over the brow
      [tTi - .1, { pose: 'stand', lean: .3, handL: hd(-.12, 1.2, .38, -1), handR: hd(.12, 1.2, .38), expr: 'pain', eyes: 'squeeze', look: [0, 0] }],                            // rubs his eyes
      [tHi - .1, { pose: 'stand', lean: -.05, handL: hd(-.3, .62, .1, -1), handR: hd(.36, 1.28, .22), expr: 'happy', eyes: 'half', look: [0, .05] }],                            // "Hi, spider." tiny wave
      [tPl - .1, { pose: 'knees_buckle', buckle: .3, lean: .05, handL: hd(-.07, 1.02, .32, -1), handR: hd(.07, 1.02, .34), expr: 'pain', eyes: 'wide', look: [0, .1], ant: 3 }]];   // "Please don't." hands clasped
    const scene = t => { SINK.use(t); const zp = P(...ZD), p = zbeat(t, beats); if (t >= tSp + .15 && t < tSp + .15 + 8 * F) p.hit = tSp + .15;
      if (t >= tHi - .1 && t < tPl - .1) p.handR = wave(p.handR, t, 3, .06);
      const z = zpose(Object.assign(p, { pos: zp, rotY: zRot, mouth: p.mouth || vis(t, [38], 'S'), blink: true }), t, sZ6); zsh(zp, sZ6, { opacity: .85 });
      SINK.beads(zp, t);   // full4: a few water beads around Zed (no flat puddle disc)
      const rise = SS(clamp((t - tSp) / .7)), wv = (t > tHi + .3 && t < tHi + 1.1) || t > tPl + .55 ? 1 : 0;
      SINK.setSpider(V(dc.x, dc.y, dc.z), spRot, t, { rise, wave: wv, walk: rise < 1 ? 1 : 0, blink: (Math.floor(t * 30) % 90) < 3 });
      SINK.spider.updateMatrixWorld(true); const eye = SINK.spEyes[0].getWorldPosition(V(0, 0, 0)).lerp(SINK.spEyes[1].getWorldPosition(V(0, 0, 0)), .5);
      if (t > tE8 && t < tE8 + .8) sparkle(eye, t, tE8 + .05, .25, '#ffffff');
      MC.eyes(t - (tTi - .25), tHi - .05 - (tTi - .25), { cardC: [.8, .22] });
      S.sfx('tiny_footsteps', tSp, -6); S.sfx('sparkle', tE8, -8); S.sfx('drop_plop', tZd + .3, -14); S.sfx('xylo_bump', tPl, -10);
      return { z, zp, eye, focus: z.head };
    };
    shot(s20, s21, 'S20 spider', 'interiorWarm', scene, [
      [s20, 'drain wide', (T, d, c, t) => { const k = out(T / d);   // low medium wide at Zed's eye height: Zed + drain, spider rises
        return { st: look(P(-2.3 + .4 * k, -6.85, -8.9 - .5 * k), P(1.55, -7.05, -12.1), 44 / L(1, 1.1, k)), layers: [pk(t, tSp + .2, -4)], focus: c.z.head, dof: { farK: .15, nearK: .2, maxBlur: 4 } }; }],
      [tE8 - .1, 'eight eyes', (T, d, c, t) => { const k = out(T / d), f = V(Math.sin(spRot), 0, Math.cos(spRot)), cp = c.eye.clone().addScaledVector(f, 1.25 - .25 * k).add(V(.25, .12, 0));   // sharp CU on the spider's eyes
        return { st: look(cp, c.eye, 30 / L(1, 1.1, k)), focus: c.eye, dof: { farK: .2, nearK: 0, maxBlur: 5 } }; }],
      [tZd - .1, 'zed squints', (T, d, c, t) => { const k = out(T / d);   // slow push on Zed's squint, the world blurs, his face stays sharp
        return { st: fr(c.z.head, { dist: 1.7 - .5 * k, yaw: .65, dy: -.08, fov: 34 / L(1, 1.1, k), screen: [.42, .5] }), focus: c.z.head, dof: { farK: .9, nearK: .2, maxBlur: 12 } }; }],
      [tTi - .1, 'zed POV blur', (T, d, c, t) => { const k = out(T / d), cp = c.z.head.clone().add(V(0, -.02, 0)), at = c.eye.clone().add(V(0, -.08, 0));   // Zed's POV: the spider is a smudge
        return { st: look(cp.clone().lerp(at, .08 * k), at, 52 / L(1, 1.06, k)), focus: T < 6 * F ? at : cp.clone().lerp(at, .7), dof: T < 6 * F ? { farK: 0, nearK: 0, maxBlur: 0 } : { farK: 1.2, nearK: 1.2, maxBlur: 8 } }; }],   /* full5: 6 sharp frames, then ~4 px on the spider, 8 px background */
      [tHi - .15, 'hi spider', (T, d, c, t) => { const k = out(T / d);   // side two-shot at eye height, push, punch on "Please don't"
        return { st: look(P(-.15 + .3 * k, -6.85, -9.1 - .5 * k), P(1.5, -7.05, -12.1), 42 / L(1, PUSH, k)), layers: [pk(t, tPl, -5)], focus: c.z.head, dof: { farK: .2, nearK: .2, maxBlur: 5 } }; }]]);
  }

  // =========================================== S21 (line 39): Mom's sponge wand sweeps by, "You look compact today." ===========================================
  { const P = (x, y, z) => SINK.p(x, y, z), tMo = Ls(39), tSw = Wx(39, ['sweetie'], .3), tYo = Wx(39, ['You'], .55), tCo = Wx(39, ['compact'], .7);
    const MP = [1.2, -38.3, 19], beats = [[s21, { pose: 'stand', sag: .3, handL: hd(-.3, .6, .1, -1), handR: hd(.3, .6, .1), expr: 'skeptical', eyes: 'half', look: [-.2, .6], gaze: [0, 1] }],
      [tSw + .1, { pose: 'knees_buckle', buckle: .35, lean: -.25, handL: hd(-.45, 1.15, .25, -1), handR: hd(.45, 1.15, .25), expr: 'panic', eyes: 'wide', look: [.5, .2], ant: 3 }],   // the sponge wall goes by
      [tYo, { pose: 'stand', lean: -.05, handL: hd(-.32, .78, -.05, -1), handR: hd(.36, 1.3, .2), expr: 'happy', eyes: 'open', look: [-.1, .6], gaze: [0, 1] }],                    // waves up at Mom
      [tCo + .15, { pose: 'stand', lean: 0, sag: .5, handL: hd(-.3, .55, .1, -1), handR: hd(.3, .55, .1), expr: 'skeptical', eyes: 'half', look: [.4, 0], gaze: [.8, 0] }]];        // deadpan to camera: "compact"
    const scene = t => { SINK.use(t, { keyI: 3.2 }); const zp = P(...ZD), p = zbeat(t, beats); if (t >= tYo && t < tCo + .15) p.handR = wave(p.handR, t, 2.5, .07);
      const z = zpose(Object.assign(p, { pos: zp, rotY: .1, mouth: 'S', blink: true }), t, sZ6); zsh(zp, sZ6, { opacity: .85 });
      SINK.beads(zp, t);
      // sponge wand: head sweeps the basin floor 1 cm (.43) past Zed, Mom holds the handle
      const sw = SS(clamp((t - (tMo - .2)) / 1.1)), back = SS(clamp((t - tCo) / 1.0)), sx = L(-6.5, 6.5, sw) - 13 * back * 0, sz = zp[2] + .43 + 1.45 + 2.2 * back;
      const sp = SINK.sponge; sp.visible = true; sp.position.set(L(-6.5, 6.5, sw) - SINK.O.x + SINK.O.x - (back > 0 ? 6 * back : 0), -7.7 + 1.0 + .1 * Math.sin(t * 9), sz); sp.rotation.set(0, .1 * Math.sin(t * 3), .06 * Math.sin(t * 9));
      const top = V(sp.position.x + SINK.O.x + 15, SINK.O.y + 12, SINK.O.z + sp.position.z + 12), bot = V(sp.position.x + SINK.O.x, SINK.O.y - 7.7 + 2.1, SINK.O.z + sp.position.z);
      { const d = top.clone().sub(bot), l = d.length(); wand.visible = true; wand.position.copy(bot).addScaledVector(d, .5); wand.scale.set(1, l, 1); wand.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
      // Mom (scale 48) leans over the counter, hand on the wand top, looks down at Zed, talks + blinks
      const mloc = top.clone().sub(V(...SINK.p(...MP))).multiplyScalar(1 / 48);
      const m = folk(mom, { pos: SINK.p(...MP), rotY: PI, pose: 'talk', lean: .02 + .03 * Math.sin(t * 2.2), hipY: .01 * Math.sin(t * 3), expr: 'happy', eyes: t > tSw && t < tSw + .5 ? 'happy' : 'open', mouth: vis(t, [39], 'S'),
        look: [.12 * Math.sin(t * 1.7), -.15 + .05 * Math.sin(t * 2.6)], gaze: [0, -.8], handR: { p: [-mloc.x, mloc.y, -mloc.z], f: 'g', pole: [-.6, -.5, .3], k: 1 } }, t, 48);
      SINK.bubbles.forEach((b, i) => { const a = (t * .25 + i * .37) % 1, bx = L(-4, 5, (i * .61) % 1), r = .12 + .1 * ((i * .43) % 1); b.visible = true; b.position.set(bx + .6 * Math.sin(t + i), -7.0 + a * 6, zp[2] - SINK.O.z - 1.2 + ((i * .7) % 1) * 2.5); b.scale.setScalar(r * (1 - a * .3)); });
      fx.contactShadow([sp.position.x + SINK.O.x - .6, zp[1] + .01, zp[2] + .4], 3.4, { opacity: .55, sx: 1.3, sz: 1.0 });   // full4: the sponge's shadow sweeps over Zed
      S.sfx('swish', tMo - .1, -6); S.sfx('water_pour', tMo, -14); S.sfx('swish', tCo, -8);
      return { z, zp, m, focus: z.head };
    };
    shot(s21, s22, 'S21 mom compact', 'interiorWarm', scene, [
      [s21, 'mom looms', (T, d, c, t) => { const k = out(T / d), cp = c.z.head.clone().add(V(-.3, -.15, -2.6 + .5 * k));   // full5: Mom for ALL of L39: from just behind Zed's head, tilt up to giant Mom, 110 % push
        return { st: look(cp, c.m.head.clone().lerp(c.z.head, .25 - .1 * k), 56 / L(1, 1.1, k)), layers: [pk(t, tCo + .1, -4)], focus: c.m.head, dof: { farK: .05, nearK: .3, maxBlur: 3 } }; }],
      [Le(39) + .02, 'zed deadpan', (T, d, c, t) => { const k = out(T / d);   // full5: after L39, Zed's deadpan at eye height
        return { st: fr(c.z.head, { dist: 2.6 - .3 * k, yaw: .25, dy: .05, fov: 40, screen: [.5, .6] }), focus: c.z.head }; }]]);
  }

  // =========================================== S22-S24: Day 7 macro kitchen floor (the pilot's S01 stage) ===========================================
  const MI = PR.macroInfo, O = MI.O, mp = (x, y, z) => [O.x + x, O.y + y, O.z + z], FB = 11.3, zs = FB / 128, zp7 = mp(0, .035, 0), zc7 = mp(0, .105, 0);
  const macroMood = { keyDir: [-1.2, 1.25, -3.2], keyCol: '#ffc888', keyI: 3.4, rimAI: 2.6, rimDirA: [2, 3, -9], shadowR: 7, hemi: .5, exp: 1.06 };
  const bpFar = mp(2.4, 0, -13), bpNear = mp(1.7, 0, -6.6), bpClose = mp(1.2, 0, -6.9);
  const tLB = Wx(40, ['Biscuit'], .9), tSit = Wx(43, ['Sit'], .35), tPls = Wx(43, ['Please'], .7), tBoop = Wx(44, ['Boop'], .95), tSn = tBoop + .3, HB = 8 * F;   // full5: contact on 'Boop', sneeze blast .3 s later, held 8 f
  const dogAt = t => { const a = SS(clamp((t - (tLB - .9)) / 1.1)), b = SS(clamp((t - (tPls - .2)) / .9)); return lerpA(lerpA(bpFar, bpNear, a), bpClose, b); };
  // Biscuit on the macro floor: sniffs, ear flicks, blinks, breathing; o: { ears, tilt, sit, cross, sneeze(0..1 inhale, 1 = blast), daze }
  const dogPose = (t, o = {}) => { const bp = dogAt(t), sn = .35 * Math.max(0, Math.sin(2 * PI * t * 2.3)) * (.6 + .4 * Math.sin(t * 1.1));
    biscuit.pose({ pos: bp, rotY: -.12 + .04 * Math.sin(t * 1.3) + (o.daze ? .25 * Math.sin(t * 2 * PI * 3) * o.daze : 0), pose: o.sit ? { stand: 1 - o.sit, sit: o.sit } : 'stand',
      look: [.05 * Math.sin(t * .8) + (o.tilt || 0) * .2, .25 + .03 * Math.sin(2 * PI * t * 1.15) - .25 * (o.sneeze || 0)], sniff: o.sneeze ? (o.sneeze < 1 ? 1.6 * o.sneeze : 0) : sn, earTwitch: o.ears || 0,
      mouth: o.sneeze >= 1 ? 'open' : o.pant ? 'pant' : 'closed', eyes: o.sneeze > .3 ? 'squeeze' : o.cross ? 'wide' : o.daze ? 'half' : 'open', gaze: o.cross ? [0, -1] : [0, 0], expr: o.cross ? 'surprised' : 'neutral', wag: 1.5, blink: !o.cross }, t);
    biscuit.root.scale.setScalar(FB); biscuit.root.scale.y = FB * (1 + .02 * Math.sin(2 * PI * t / (40 / 30))); biscuit.root.rotation.x = .42 - .087 * (o.sneeze && o.sneeze < 1 ? clamp((o.sneeze - .3) / .69) : 0) + (o.sneeze >= 1 ? .1 : 0); biscuit.root.rotation.z = (o.tilt || 0) * .262;   // full4: tilt 1 = 15 deg
    biscuit.root.position.y = O.y - .2; biscuit.root.updateMatrixWorld(true);
    return { nose: biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)), head: biscuit.anchors.head.getWorldPosition(V(0, 0, 0)) }; };
  const breath = (z, t, k) => { if (k <= 0) return; const s = ext.spiral; s.visible = true; s.position.copy(z.mouth).add(V(.012, .004, .01)); s.scale.setScalar(.03 * k * (1 + .15 * Math.sin(t * 8))); s.rotation.set(-.4, t * 3, .5); s.material.opacity = .85 * k; };

  // =========================================== S22 (lines 40-41): Day 7 hook callback, wheeze, insects use tubes, straw snorkel ===========================================
  { const tL = Wx(41, ['lungs'], .2), tTu = Wx(41, ['tubes'], .55), tIm = Wx(41, ['improvises'], .85);
    const beats = [[s22, { pose: 'stand', lean: .35, hipY: -.03, handL: hd(-.22, .55, .28, -1), handR: hd(.22, .55, .28), expr: 'pain', eyes: 'half', mouth: 'O' }],              // hands on knees, panting
      [tR7 + .1, { pose: 'stand', lean: -.1, handL: hd(-.3, .62, .08, -1), handR: hd(.3, .62, .08), expr: 'skeptical', eyes: 'half', look: [-.1, .45], gaze: [0, .8], mouth: 'O' }],   // looks up at the counter
      [tLB - .55, { pose: 'knees_buckle', buckle: .45, lean: -.2, handL: hd(-.4, 1.3, .22, -1), handR: hd(.4, 1.3, .22), expr: 'panic', eyes: 'wide', mouth: 'O', look: [.3, .3], ant: 4 }],   // Biscuit is back
      [tL - .1, { pose: 'stand', lean: .15, dense: .1, handL: hd(-.08, 1.02, .3, -1), handR: hd(.08, 1.02, .32), expr: 'pain', eyes: 'squeeze', mouth: 'O' }],                         // clutches the chest, wheeze
      [tTu - .1, { pose: 'stand', lean: -.05, handL: hd(-.3, .62, .1, -1), handR: hd(.28, 1.55, .2), expr: 'happy', eyes: 'wide', look: [0, .2] }],                                 // idea! finger up
      [tIm - .15, { pose: 'stand', lean: -.08, handL: hd(-.07, 1.12, .42, -1), handR: hd(.07, 1.18, .42), expr: 'determined', eyes: 'happy', look: [0, .15], ant: 4 }]];          // straw snorkel
    const scene = t => { PR.useMacro(t, macroMood); mwalls.visible = true; const p = zbeat(t, beats), hv = .5 + .5 * Math.sin(t * 2 * PI * (t < tIm ? 2.8 : 1.2));
      p.hipY = (p.hipY || 0) + .015 * hv * (t < tIm ? 1 : .4); p.dense = (p.dense || 0) + .05 * hv * (t < tIm ? 1 : 0);
      const z = zpose(Object.assign(p, { pos: zp7, rotY: .45, blink: true, sweat: t < tIm ? .5 : 0 }), t, zs); zsh(zp7, zs, { opacity: .9 });
      const dg = dogPose(t, { pant: t > tLB }); breath(z, t, t < tIm ? 1 : 0);
      if (t >= tIm - .05) { const st = ext.straw; st.visible = true; st.position.copy(z.mouth); st.scale.setScalar(zs * .25); st.rotation.set(-.25, .45, 0);
        for (const q of [0, .9, 1.8]) fx.dustPuff(z.mouth.clone().add(V(0, zs * 1.5, 0)), t, tIm + .4 + q, .04, { color: '#ffffff', chips: false }); }
      PR.motes(mp(0, .4, -.5), [2.0, 1.0, 1.6], t, 70, .005, '#fff0c0'); PR.shaft(0, mp(4.5, 8, -9), [-.35, -.9, .55], 9, 2.2, .16, '#ffd89a'); PR.shaft(1, mp(6.5, 8, -8), [-.35, -.9, .55], 8.5, 1.4, .12, '#ffd89a');
      MC.lungs(t - (tL - .15), Le(41) + .35 - (tL - .15), { cardC: [.8, .22], stampAt: Wx(41, ['small'], .45) - (tL - .15) });
      S.sfx('pump_wheeze', s22 + .2, -8); S.sfx('pump_wheeze', tL, -6); S.sfx('ding', tTu, -10); S.sfx('sip', tIm + .2, -6);
      return { z, dg, focus: z.head };
    };
    const st0 = fr(zc7, { dist: .78, yaw: .28, dy: .015, fov: 32, screen: [.36, .7] });
    shot(s22, s23, 'S22 day7 callback', 'interiorWarm', scene, [
      [s22, 'hook callback', (T, d, c, t) => { const k = out(T / d);   // the S01 opening angle, pushing in as Biscuit's nose returns
        return { st: fr(zc7, { dist: .78 - .06 * k, yaw: .28, dy: .015, fov: 32 / L(1, 1.12, k), screen: [.36, .7] }), layers: [pk(t, tLB, -4)], focus: c.z.head, dof: { farK: .3, nearK: 1.0, maxBlur: 8 } }; }],
      [(Ls(41) - .15 + s23) / 2, 'flake CU', (T, d, c, t) => { const k = out(T / d);   /* full6: split the 4.7 s orbit: reverse CU, 110 % push */
        return { st: fr(zc7, { dist: .72 - .08 * k, yaw: -.55, dy: .02, fov: 32 / L(1, 1.1, k), screen: [.5, .62] }), layers: [pk(t, tIm + .1, -5)], focus: c.z.head, dof: { farK: .3, nearK: .8, maxBlur: 7 } }; }],
      [Ls(41) - .15, 'orbit flake', (T, d, c, t) => { const k = out(T / d);   // orbit to the side: Zed on the cornflake, punch on "improvises"
        return { st: fr(zc7, { dist: .85 - .15 * k, yaw: .28 - .55 * SS(T / d), dy: .02, fov: 34 / L(1, 1.08, k), screen: [.4, .66] }), layers: [pk(t, tIm + .1, -5)], focus: c.z.head, dof: { farK: .3, nearK: .8, maxBlur: 7 } }; }]]);
    void st0;
  }

  // =========================================== S23 (lines 42-43): 15 kHz scream, Mom hears nothing, Biscuit's ears; "Sit! Stay!" ===========================================
  { const tSc = Wx(42, ['screams'], .1), tMo = Wx(42, ['Mom'], .5) - .12, tBc = Wx(42, ['Biscuit'], .85) - .1, tSt = Wx(43, ['Stay'], .55);
    const momP = h(2.0, FG, -2.72), kitchenMood = { keyDir: [3, 6, -8], keyCol: '#fff0d8', keyI: 3.2, exp: 1.06, shadowR: 5, rimAI: 1.4 };
    const beats = [[s23, { pose: 'stand', lean: .1, handL: hd(-.3, .62, .1, -1), handR: hd(.3, .62, .1), expr: 'determined', eyes: 'open', look: [.3, .3] }],
      [tSc - .1, { pose: 'knees_buckle', buckle: .3, lean: .28, handL: hd(-.4, .7, -.1, -1), handR: hd(.4, .7, -.1), expr: 'panic', eyes: 'squeeze', mouth: 'O', ant: 6 }],      // SCREAM (fists back)
      [Ls(43) - .05, { pose: 'stand', lean: .1, handL: hd(-.3, .6, .1, -1), handR: hd(.35, .45, .55), expr: 'determined', eyes: 'open', look: [.3, .35], ant: 4 }],               // "Biscuit!" points
      [tSit - .05, { pose: 'stand', lean: .05, handL: hd(-.3, .6, .1, -1), handR: hd(.3, .6, .48), expr: 'determined', eyes: 'open', look: [.3, .3], ant: 3 }],                    // "Sit!" points down
      [tSt - .05, { pose: 'stand', lean: -.05, handL: hd(-.3, .6, .1, -1), handR: hd(.25, 1.25, .5), expr: 'determined', eyes: 'wide', look: [.3, .35], ant: 3 }],                 // "Stay!" palm out
      [tPls - .05, { pose: 'knees_buckle', buckle: .3, lean: .05, handL: hd(-.07, 1.05, .32, -1), handR: hd(.07, 1.05, .34), expr: 'pain', eyes: 'wide', look: [.3, .35], ant: 3 }]];   // "Please stay!"
    const scene = (t, nm) => {
      if (nm === 'mom deaf') { H.set({ time: 'day', view: 'auto', lamps: .2 }); S.use('H', t, { mood: kitchenMood });
        const mr = mom.pose({ pos: momP, rotY: PI / 2 + .35, pose: 'flip', flipT0: tMo + .1, flipH: .6, mouth: (Math.floor(t * 6) % 2) ? 'L' : 'S', expr: 'happy', eyes: 'happy', look: [.05 * Math.sin(t * 2), .15], blink: true }, t);
        TX.callout('♪', t - tMo, tBc - tMo, { style: 'pink', size: 80, anchor: mr.head.clone().add(V(0, .2, 0)), offset: [130, -120], leader: false, hold: 'wiggle' });
        PR.shaft(0, h(3.4, FG + 2.2, -3.7), [-.3, -.5, 1], 5, 1.3, .3); PR.motes(V(...h(2.2, FG + 1.3, -2.2)), [3, 1.6, 2.5], t, 50, .008, '#fff2d0');
        MC.hearing(t - (tSc + .5), tBc + .35 - (tSc + .5), { cardC: [.8, .22] }); S.lights.focus(mr.head);
        return { mr, focus: mr.head.clone() }; }
      PR.useMacro(t, macroMood); mwalls.visible = true; const p = zbeat(t, beats); const scr = t > tSc && t < Wx(42, ['kilohertz'], .7) + .35;
      if (scr) { p.tremble = 1; p.mouth = 'O'; }
      const z = zpose(Object.assign(p, { pos: zp7, rotY: .45, mouth: p.mouth || vis(t, [43], 'S'), blink: true }), t, zs); zsh(zp7, zs, { opacity: .9 });
      if (scr) ext.rings.forEach((r, i) => { const a = ((t - tSc) * 2.2 + i / 6) % 1; r.visible = true; r.position.copy(z.mouth); r.scale.setScalar(.02 + a * .5); r.lookAt(S.core.cam.position); r.material.opacity = .9 * (1 - a); });
      const ears = t > tBc ? Math.min(1, (t - tBc) / (3 * F)) * (1 - .4 * SS(clamp((t - tBc - .6) / .4))) : t > tBc - 4 * F ? -.45 * Math.sin((t - tBc + 4 * F) / (4 * F) * PI / 2) : 0, /* full4: 4 f droop anticipation, then perk ~25 deg */ sit = SS(clamp((t - tSit) / .35)) * (1 - SS(clamp((t - tPls - .3) / .4)));
      const dg = dogPose(t, { ears, tilt: t > tBc + .2 ? Math.sin(Math.min(1, (t - tBc - .2) / .3) * PI / 2) * (t < tSit ? 1 : .4) : 0, sit, pant: t > tSit });
      MC.hearing(t - (tSc + .5), tBc + .35 - (tSc + .5), { cardC: [.8, .22] });
      S.sfx('tinnitus', tSc, -10); S.sfx('squeak', tSc, -4); S.sfx('boing', tBc + .05, -8); S.sfx('squeak', tSit, -10); S.sfx('squeak', tSt, -10);
      return { z, dg, focus: z.head };
    };
    shot(s23, s24, 'S23 ultrasonic', 'interiorWarm', scene, [
      [s23, 'scream', (T, d, c, t) => { const k = out(T / d);   // wide, quick push-in on the scream
        return { st: fr(zc7, { dist: 1.0 - .35 * out(T / .6), yaw: -.25, dy: .02, fov: 36 / L(1, 1.1, k), screen: [.42, .62] }), layers: [pk(t, tSc + .05, -6), shk(t, tSc + .05, .01, .3)], focus: c.z.head, dof: { farK: .3, nearK: .6, maxBlur: 6 } }; }],
      [tMo, 'mom deaf', (T, d, c, t) => { const k = out(T / d);   // the house kitchen: Mom hums at the stove, hears nothing
        return { st: look(V(...h(3.3 - .35 * k, FG + .62, -1.5 - .4 * k)), V(...h(2.1, FG + 1.25, -2.75)), 40 / L(1, 1.1, k)), focus: c.mr.head }; }],
      [tBc, 'ears', (T, d, c, t) => { const k = out(T / d);   // whip to Biscuit's ears: perk + tilt
        return { st: fr(c.dg.head.clone().add(V(0, 1.4, 0)), { dist: 11 - 1.5 * k, yaw: .25, dy: -1.6, fov: 34 / L(1, 1.1, k), screen: [.5, .38] }), layers: [whipIn(T, .5, .1)], focus: c.dg.head }; }],
      [(Ls(43) - .15 + s24) / 2, 'stay CU', (T, d, c, t) => { const k = out(T / d);   /* full6: split the hold: Zed front 3/4, the nose behind, 110 % push */
        return { st: fr(zc7, { dist: .8 - .08 * k, yaw: -.35, dy: .02, fov: 34 / L(1, 1.1, k), screen: [.42, .64] }), layers: [pk(t, tPls, -4)], focus: c.z.head, dof: { farK: .25, nearK: .4, maxBlur: 6 } }; }],
      [Ls(43) - .15, 'sit stay', (T, d, c, t) => { const k = out(T / d);   // low two-shot from behind Zed: tiny commander vs the nose
        return { st: fr(zc7, { dist: .95 - .12 * k, yaw: .28, dy: .02, fov: 36 / L(1, 1.1, k), screen: [.36, .7] }), layers: [pk(t, tSit, -3), pk(t, tSt, -3), pk(t, tPls, -4)], focus: c.z.head, dof: { farK: .25, nearK: .4, maxBlur: 6 } }; }]]);
  }

  // =========================================== S24 (lines 44-45): 0.5 m jump = 36 Zeds, BOOP, sneeze launch ===========================================
  { const tJ = tBoop - 8 * F, tHf = Wx(44, ['half'], .5), HAP = .5 * .886 * 10;
    const beats = [[s24, { pose: 'stand', lean: -.05, handL: hd(-.3, .62, .1, -1), handR: hd(.2, 1.3, .55), expr: 'skeptical', eyes: 'half', look: [.3, .35] }],                  // thumb out, measuring the nose
      [tHf - .2, { pose: 'stand', lean: .1, handL: hd(-.45, .9, -.25, -1), handR: hd(.45, .9, -.25), expr: 'determined', eyes: 'open', look: [.3, .4] }],                            // arm swings back
      [tJ - 6 * F, { pose: 'knees_buckle', buckle: 1, lean: .3, handL: hd(-.35, .45, -.3, -1), handR: hd(.35, .45, -.3), expr: 'determined', eyes: 'squeeze', dur: .2, ant: 4 }],   // deep crouch (6 f)
      [tJ, { pose: 'jump', jumpH: 0, expr: 'happy', eyes: 'wide', mouth: 'O', dur: .18 }],
      [tBoop, { pose: 'knees_buckle', buckle: .85, lean: .2, dense: .12, handL: hd(-.4, .9, .3, -1), handR: hd(.4, .9, .3), expr: 'happy', eyes: 'happy', mouth: 'O', dur: 4 * F, ant: 0 }],   // full4: BOOP squash (4 f)        // BOOP landing
      [tSn + HB, { pose: 'jump', jumpH: 0, expr: 'panic', eyes: 'wide', mouth: 'O', dur: .12, ant: 0 }]];
    let NOSE = null; const rc = new THREE.Raycaster(), hb3 = new THREE.Box3();
    const snoutTop = n => { hb3.setFromObject(biscuit.rig.head); const zt = hb3.max.z - .3; rc.set(V(n.x, hb3.max.y + 1, zt), V(0, -1, 0)); const hit = rc.intersectObject(biscuit.rig.head, true).find(h => h.object.visible && h.object.isMesh);
      return hit ? hit.point.clone().add(V(0, .01, 0)) : V(n.x, n.y + .5, zt); };
    const scene = t => { PR.useMacro(t, macroMood); mwalls.visible = true; const p = zbeat(t, beats);
      const sneeze = t < tBoop ? 0 : t < tSn - 6 * F ? .02 : t < tSn ? .3 + .69 * clamp((t - (tSn - 6 * F)) / (6 * F)) : 1,   /* full7: 6 f inhale (nostrils flare, head back 5 deg) right before the blast */ daze = clamp((t - tSn - .5) / .3);
      const dg = dogPose(t, { cross: t > tBoop && t < tSn, sneeze: t > tSn + .45 ? 0 : sneeze, daze, pant: t > tSn + .9 }); if (!NOSE || t < tBoop) NOSE = dg.nose.clone();
      const top = snoutTop(t >= tBoop ? dg.nose : NOSE); /* full4: lands ON the snout tip (raycast on the head mesh) */ let zp = zp7, rY = .45, lift = 0;
      if (t >= tJ && t < tBoop) { const u = (t - tJ) / (tBoop - tJ), y0 = zp7[1], y1 = top.y, c2 = HAP - (y0 + y1) / 2 + .2; zp = [L(zp7[0], top.x, u), L(y0, y1, u) + 4 * c2 * u * (1 - u), L(zp7[2], top.z, u)]; lift = zp[1] - O.y; rY = .45 + 2 * PI * u; }
      else if (t >= tBoop && t < tSn + HB) zp = [top.x, top.y, top.z];
      else if (t >= tSn + HB) { const a = t - tSn - HB; zp = [top.x - 3.2 * a, top.y + 4.5 * a - 4 * a * a, top.z + 7 * a]; rY = .45 + 14 * a; lift = zp[1] - O.y; }
      if (t >= tBoop && t < tBoop + 8 * F) p.hit = tBoop;
      const z = zpose(Object.assign(p, { pos: zp, rotY: rY, blink: true }), t, zs); zsh([zp[0], O.y + .002, zp[2]], zs, { opacity: .9, lift: Math.max(0, lift) * .4 });
      if (t >= tJ && t < tBoop) fx.speedLines(V(0, 1, 0), t, .45, { mode: 'radial', center: z.head, clear: .12, density: .5 });   // full4: radial speed lines (no 'rain')
      if (t >= tSn && t < tSn + HB) { fx.speedLines(V(0, 1, 0), t, 1.2, { mode: 'radial', center: z.head, clear: .05, density: 1 }); if (t < tSn + 3 * F) S.flash(t, [tSn], .5); }   // full5: blast held 8 f (3 f impact frame)
      sparkle(top, t, tBoop, .35, '#ffffff'); fx.shockLines(NOSE.clone().add(V(0, -.05, .25)), t, tSn, { size: 1.6, up: 0, burst: true, rays: true, color: '#e8f4ff' });
      fx.dustPuff(mp(top.x - O.x, 0, top.z - O.z + .6), t, tSn + .03, .9, { color: '#f0e8d8', chips: true });
      if (t >= tSn - .05 && t < tSn + 1) { const g = glint; g.visible = true; g.position.copy(z.head); g.scale.setScalar(.1 + .05 * Math.sin(t * 40)); }
      { const tN = Wx(44, ['Thirty-six', 'Thirty'], .55), t0 = tN - 1.0; MC.jump36(t - t0, tBoop - .2 - t0, { cardC: [.844, .172], cardW: .27, inDur: 6 * F, tN: 1.0 }); }   // full5: top-right (x 1290-1810, y 40-330), built in 10 f, '=36' on 'thirty-six'
      S.sfx('boing', tJ, -6); S.sfx('whoosh', tJ + .05, -8); S.sfx('bonk', tBoop, -2); S.sfx('cartoon_hit', tBoop, -6); S.sfx('reverse_suction', tBoop + .1, -10); S.sfx('crash', tSn, -4); S.sfx('rocket', tSn + .02, -8);
      return { z, zp, dg, top, focus: z.head };
    };
    shot(s24, s25, 'S24 jump boop', 'interiorWarm', scene, [
      [s24, 'measure', (T, d, c, t) => { const k = out(T / d);   // low, behind Zed: he sizes up the nose
        return { st: fr(zc7, { dist: .85 - .1 * k, yaw: .5, dy: .02, fov: 36 / L(1, 1.1, k), screen: [.38, .72] }), focus: c.z.head, dof: { farK: .2, nearK: .4, maxBlur: 5 } }; }],
      [tJ - 6 * F - .25, 'side arc', (T, d, c, t) => { const k = out(T / d);   // full4: side view at Zed's eye height (~2 cm), FOV 35, crouch 6 f + rise 8 f + boop squash 4 f; tracks Zed so he stays >= 12 % of frame
        const pp = V(c.top.z - zp7[2], 0, -(c.top.x - zp7[0])).normalize(); if (pp.z < 0) pp.negate(); const zh = c.z.head, ey = O.y + .02 * .886 * 10;
        const cy = Math.max(ey, zh.y - .03), cx = L(zp7[0], zh.x, .95), cz = L(zp7[2], zh.z, .95);
        const dv = V(pp.x, 0, pp.z + .3).normalize(), e = SS(clamp((t - (tBoop - .14)) / .14)), cp = V(cx + dv.x * 1.5, cy, cz + dv.z * 1.5).lerp(c.top.clone().add(V(.35, .55, 2.3)), e); return { st: look(cp, V(L(cx, c.top.x, .12), zh.y, L(cz, c.top.z, .12)).lerp(c.top, e), L(35, 22, e)), layers: [pk(t, tBoop, -5, .08, .2, .4)], focus: zh, dof: { farK: .05, nearK: .1, maxBlur: 2 } }; }],
      [tBoop + 5 * F, 'boop CU', (T, d, c, t) => { const k = out(T / d);   // CU on the nose with Zed on top: eyes cross, inhale, sneeze (3 f impact frame), Zed blasts off
        const pp = V(c.top.z - zp7[2], 0, -(c.top.x - zp7[0])).normalize(); if (pp.z < 0) pp.negate();
        return { st: look(c.top.clone().add(V(.35, .55, 2.3)), c.top.clone().add(V(0, .03, 0)), 22 / L(1, 1.08, k)), layers: [shk(t, tSn, .04, .22)], focus: c.top, dof: { farK: .1, nearK: .2, maxBlur: 3 } }; }]]);
  }

  // =========================================== S25 (lines 45-49): sneeze -> dog flap (6 f) -> into Pete's FRAGILE box, tape zip, Pete loads + drives the van, inside the box, end card ===========================================
  // full4 rebuild: Zed (real scale, 1.4 cm) shoots through the flap, drops into the open box (4 f + 3 cm bounce over 3 f), Pete CU 1.5 s (110 % push),
  //   tape zip on the lid, Pete loads the box + walks to the cab + gets in, the van pulls out around the parked car; end card = push on the rear doors.
  { const tFl = s25 + .15, tOut = tFl + 6 * F, tTop = tOut + .55, tLand = tTop + 4 * F, tTape = s25 + 2.0, tZip = tTape + .4, tCU = tZip + .6, tPe = Ls(46),
      tVan = Ls(47) - .2, tLoad = tVan + .45, tDo = tLoad + .1, tW0 = tDo + .35, tW1 = tW0 + 1.3, tEnter = tW1 + .15, tGo = tEnter + .35, tBx = Ls(48) - .2, tEnd = Le(49) + .8 - 3.0, tLs = Ls(49), tNx = Le(49) - .69;
    // full5: ONE wide on the porch floor (camera 0.15 m): Zed (drawn 16x for legibility) shoots out of the dog flap in an arc into the open FRAGILE box; 0.6 s tape; Pete CU; van; inside; end card on the box in the van
    const flapP = h(-3.8, FG + .2, 4.08), PP = h(-3.25, FG, 5.05), BXP = h(-3.2, FG, 4.55), PTP = h(-2.55, FG, 4.3), VAN0 = [h(-1.5, 0, 12.2)[0], 0, h(-1.5, 0, 12.2)[2]], ZW = 1 / 128, ZW5 = 16 / 128;
    const CAMW = V(...h(-3.5, FG + .15, 5.75)), AIMW = V(...h(-3.5, FG + .42, 4.3)), BRY = Math.atan2(CAMW.x - BXP[0], CAMW.z - BXP[2]);
    const tHand = new THREE.Group(); tHand.visible = false; { const sk = new THREE.MeshStandardMaterial({ color: '#b8774e', roughness: .7 }), sl = new THREE.MeshStandardMaterial({ color: '#2a5bd0', roughness: .8 }), tp = new THREE.MeshStandardMaterial({ color: '#d9c9a0', roughness: .4 });
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), sk); palm.scale.set(.05, .028, .06); tHand.add(palm);
      for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(.011, .035, 4, 8), sk); f.position.set(-.033 + i * .022, -.012, .055); f.rotation.x = PI / 2 + .5; tHand.add(f); }
      const th = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .03, 4, 8), sk); th.position.set(.055, -.005, .02); th.rotation.z = -1.0; tHand.add(th);
      const roll = new THREE.Mesh(new THREE.TorusGeometry(.04, .016, 8, 20), tp); roll.position.set(0, -.03, .02); roll.rotation.y = PI / 2; tHand.add(roll);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .5, 12), sl); arm.position.set(0, .2, -.2); arm.rotation.x = -.85; tHand.add(arm); }
    S.core.scene.add(tHand);
    const T = S.sets.T, blue = T.cars && T.cars[1];
    const vanX = t => t < tGo ? 0 : Math.min(1.6 * Math.pow(t - tGo, 2), 4.1 + 3.2 * Math.max(0, t - tGo - 1.6));
    const vanZ = t => 2.6 * SS(clamp((t - tGo - .15) / 1.4));   // pull out of the parking lane (the blue car stays parked ahead)
    const PW = [[VAN0[0] - 3.05, VAN0[2] + .15], [VAN0[0] - 2.7, VAN0[2] + 1.55], [VAN0[0] + 1.9, VAN0[2] + 1.55]];   // rear -> side -> cab door
    const walkAt = u => { const L1 = Math.hypot(PW[1][0] - PW[0][0], PW[1][1] - PW[0][1]), L2 = Math.hypot(PW[2][0] - PW[1][0], PW[2][1] - PW[1][1]), d = u * (L1 + L2);
      const [a, b, l0] = d < L1 ? [PW[0], PW[1], d / L1] : [PW[1], PW[2], (d - L1) / L2]; return { x: L(a[0], b[0], l0), z: L(a[1], b[1], l0), dist: d, ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
    // end-card glow: air holes on the FRAGILE side + a warm light inside the box (Zed's flashlight)
    const holeM = new THREE.MeshBasicMaterial({ color: '#ffe9a0', toneMapped: false }), holes = new THREE.Group(); vbox.add(holes); holes.visible = false;
    for (const [x, y] of [[-.1, .2], [0, .23], [.1, .2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.014, 12), holeM); m.position.set(x, y, .172); m.userData.noOutline = true; holes.add(m);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.core.glowTex, color: '#ffd27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.position.set(x, y, .18); sp.scale.setScalar(.12); sp.userData.noOutline = true; holes.add(sp); }
    { const seam = new THREE.Mesh(new THREE.BoxGeometry(.42, .006, .006), holeM); seam.position.set(0, .342, .17); holes.add(seam); }
    const bLight = new THREE.PointLight('#ffcf70', 0, 1.6, 1.5); bLight.position.set(0, .25, .3); holes.add(bLight);
    const scene = (t, nm) => {
      holes.visible = false; bLight.intensity = 0;
      if (nm === 'inside box') { BOX.use(t); const P = (x, y, z) => BOX.p(x, y, z), zp = P(0, 0, 0), bump = .03 * Math.abs(Math.sin(t * 2 * PI * 1.7)) + .01 * Math.sin(t * 37);
        const ph = Math.floor((t - tBx) / .55), q = [[.2, .3], [-.3, .45], [.05, .6], [.3, .2]][((ph % 4) + 4) % 4];
        const z = zpose({ pos: [zp[0], zp[1] + bump, zp[2]], rotY: .35 + .3 * Math.sin(t * .9), pose: 'stand', lean: -.05, handR: hd(.42, .82, .38), handL: hd(-.3, .62, .1, -1), expr: 'skeptical', eyes: 'half', look: [q[0], q[1]], gaze: [q[0], q[1]], mouth: vis(t, [48], 'S'), blink: true, hit: [tBx + .6, tBx + 1.5] }, t, 1);
        zsh(zp, 1, { opacity: .8 }); const dir = V(q[0] * 1.6 - .6, .35 + q[1], -1).normalize(); BOX.beam(z.handR, dir, 1, 24);
        BOX.seam.material.color.setScalar(.85 + .15 * Math.sin(t * 11));
        S.sfx('tiny_footsteps', tBx + .2, -12); return { z, focus: z.head }; }
      H.set({ time: 'day', view: 'exterior', door: 0 }); S.use('H', t);
      if (blue) blue.g.position.x = blue.x + 3.5;   // parked car sits 3.5 m further up the street (reset restores it)
      const swing = t < tFl ? 0 : t < tOut + 8 * F ? 1.25 * SS(clamp((t - tFl) / (3 * F))) : 1.25 * Math.max(0, Math.cos((t - tOut - 8 * F) * 6)) * Math.exp(-(t - tOut - 8 * F) * 2.5);   /* full7: flap held open until Zed is through + 8 f */ ext.setFlap(flapP, swing);
      const atVan = t >= tVan, porchBox = t < tCU, wu = clamp((t - tW0) / (tW1 - tW0)); let pr = null, z = null, bb = null;
      const vx = vanX(t), vz = vanZ(t), vyaw = t > tGo ? -Math.atan2(vz - vanZ(t - .05), Math.max(.02, vx - vanX(t - .05))) : 0;
      const open = t < tDo ? 1 : 1 - SS(clamp((t - tDo) / .3)); ext.setVan([VAN0[0] + vx, 0, VAN0[2] + vz], vyaw, open, t, t > tGo ? 1 : 0);
      tHand.visible = false;
      if (porchBox) {   // box on the porch floor, FRAGILE side to camera; Pete beside it
        pr = pete.pose({ pos: PTP, rotY: BRY - 1.2, pose: 'stand', box: 'none', expr: 'happy', blink: true, look: [-.3, -.4], gaze: [0, -.7] }, t);
        vbox.visible = true; vbox.position.set(...BXP); vbox.rotation.set(0, BRY, 0); vbox.scale.setScalar(1);
        const lid = t < tTape ? 1 : 1 - SS(clamp((t - tTape) / .4)), bS = t > tLand && t < tLand + .25 ? Math.sin((t - tLand) / .25 * PI) : 0;
        const tk = SS(clamp((t - tZip - 2 * F) / .45)); ext.boxFlaps(vbox, lid, tk);
        tHand.visible = t > tZip - .1 && t < tCU; if (tHand.visible) { if (tHand.parent !== vbox) vbox.add(tHand); tHand.position.set(0, .375, .18 - .36 * tk + .02); tHand.rotation.set(0, 0, 0); }   /* full6: Pete's hand pulls the tape across the flaps */ vbox.scale.set(1 + .06 * bS, 1 - .1 * bS, 1 + .06 * bS);
        bb = V(...BXP); const top = bb.clone().add(V(0, .4, 0));
        if (t >= s25 && t < tLand) { const fa = V(flapP[0], flapP[1] - .22, flapP[2] - .1), fb = V(flapP[0] + .05, flapP[1] - .12, flapP[2] + .22); let zp, rY = PI;
          if (t < tFl) zp = fa; else if (t < tOut) zp = fa.clone().lerp(fb, (t - tFl) / (tOut - tFl)); else if (t < tTop) { const u = (t - tOut) / (tTop - tOut); zp = fb.clone().lerp(top, u).add(V(0, .12 * Math.sin(u * PI), 0)); }
          else zp = top.clone().lerp(bb.clone().add(V(0, .05, 0)), inn((t - tTop) / (4 * F)));
          z = zpose({ pos: [zp.x, zp.y, zp.z], rotY: rY + 9 * (t - s25), pose: 'jump', expr: 'panic', eyes: 'wide', mouth: 'O', look: [0, .4], blink: false }, t, ZW5);
          if (t >= tFl && t < tTop) fx.speedLines(top.clone().sub(fa).normalize(), t, .5, { center: z.head, clear: .06, density: .45 }); }
        if (t >= tLand) { fx.dustPuff(top.clone().add(V(0, -.06, 0)), t, tLand, .18, { color: '#e8d8b8', chips: false }); sparkle(top, t, tLand, .1); }
      } else if (!atVan) { pr = pete.pose({ pos: PP, rotY: 2 * PI + .5, pose: 'offer', box: 'hands', expr: 'happy', mouth: cue.mouth ? cue.mouth(t, 'pete') : 'talk', look: [.35, .05], blink: true }, t); ext.boxFlaps(pete.props.box, 0, 1); }
      else if (t < tW0) pr = pete.pose({ pos: [PW[0][0], 0, PW[0][1]], rotY: -PI / 2, pose: 'offer', box: t < tLoad ? 'hands' : 'none', expr: 'happy', blink: true, look: [0, -.1] }, t);
      else if (t < tEnter) { const w = walkAt(SS(wu)); pr = pete.pose({ pos: [w.x, 0, w.z], rotY: w.ry, pose: t < tW1 ? 'walk' : 'stand', phase: w.dist / 1.3, box: 'none', expr: 'happy', blink: true, look: [.2, 0] }, t); }
      if (t >= tEnter) { pete.root.visible = false; pr = { head: V(VAN0[0] + 1.9 + vx, 1.6, VAN0[2] + vz) }; }
      if (atVan && t < tLoad) ext.boxFlaps(pete.props.box, 0, 1);
      if (t >= tLoad) {   // the box rides in the cargo bay (rear), FRAGILE side facing the rear doors
        ext.van.updateMatrixWorld(true); vbox.visible = true; vbox.scale.setScalar(1); vbox.position.copy(ext.van.localToWorld(V(-1.75, .46, .1))); vbox.rotation.set(0, vyaw + PI / 2, 0); ext.boxFlaps(vbox, 0, 1); bb = vbox.position.clone(); }
      if (nm === 'end card') { holes.visible = true; const fl = .75 + .25 * Math.sin(t * 13) * Math.sin(t * 5.3); bLight.intensity = 3.2 * fl * (1 + .5 * clamp((t - (tEnd + 3)) / 2.35)); holeM.color.setRGB(1, .92 * fl + .08, .6 * fl); }
      if (t > tGo) fx.dustPuff([VAN0[0] + vx - 2.6, .05, VAN0[2] + vz], t, Math.floor((t - tGo) / .25) * .25 + tGo, .4, { color: '#d8c8a8', chips: false });
      if (t > Ls(45) - .03 && t < tPe) TX.callout('BLESS YOU!', t - (Ls(45) - .03), tPe - Ls(45), { style: 'white', size: 64, at: [.74, .2], in: 'pop', inQuick: 1 });
      if (t >= tZip + .45 && t < tCU + .5) TX.callout('FRAGILE', t - tZip - .45, tCU + .5 - tZip - .45, { style: 'stamp', in: 'stamp', size: 60, at: [.7, .3] });
      MC.ladder(t - (Ls(47) + .1), Le(47) + .45 - (Ls(47) + .1), { cardC: [.8, .22], step: .6 });
      if (nm === 'end card' && t > tEnd + .35) TX.callout('FRAGILE', t - tEnd - .35, END - tEnd - .35, { style: 'stamp', in: 'stamp', size: 70, anchor: bb.clone().add(V(0, .5, 0)), offset: [0, -40], leader: false });
      if (t > tLs) { TX.callout('LESSON: READ THE TINY PRINT', t - tLs, END - tLs, { style: 'tag', size: 62, at: [.5, .8], in: 'pop', plate: '#1a1a2e' });
        if (t > tNx) TX.callout('NEXT: WHERE IS THE VAN GOING?', t - tNx, END - tNx, { style: 'tag', size: 54, at: [.5, .91], in: 'pop', plate: '#c2287a' }); }
      S.sfx('door', tFl, -10); S.sfx('whoosh', tFl, -8); S.sfx('xylo_bump', tLand, -8); S.sfx('swish', tZip, -4); S.sfx('stamp', tZip + .05, -6); S.sfx('door', tDo, -6); S.sfx('footsteps_light', tW0, -10); S.sfx('door', tEnter, -6); S.sfx('whoosh', tGo, -8); S.sfx('end_sting', tLs + .2, -4);
      return { pr, z, bb, vx, vz, focus: z ? z.head : bb ? bb.clone().add(V(0, .2, 0)) : pr && pr.head ? pr.head.clone() : V(...PP) };
    };
    shot(s25, END, 'S25 porch van', 'exteriorDay', scene, [
      [s25, 'flap burst', (T, d, c, t) => { const k = out(T / d), fc = V(...flapP);   /* full6: 15 f on the dog flap: Zed blasts out of it toward camera */
        return { st: look(fc.clone().add(V(.32 - .05 * k, -.04, .8 - .1 * k)), fc.clone().add(V(0, .02, .05)), 50 / L(1, 1.05, k)), layers: [shk(t, tFl, .01, .12)], focus: fc }; }],
      [s25 + 15 * F, 'flap to box', (T, d, c, t) => { const k = out(T / d);   // full5: one ~2 s wide, camera 0.15 m: flap -> arc -> into the FRAGILE box
        return { st: look(CAMW.clone().add(V(0, 0, -.06 * k)), AIMW, 38 / L(1, 1.05, k)), layers: [shk(t, tLand, .006, .12)], focus: AIMW, dof: { farK: .15, nearK: 0, maxBlur: 3 } }; }],
      [tTape, 'tape insert', (T, d, c, t) => { const k = out(T / d); vbox.updateMatrixWorld(true);   /* full7: flaps close + tape zip in ONE 1.0 s insert */   /* full6: 0.6 s insert: Pete's hand pulls the tape across the flaps */
        const at = vbox.localToWorld(V(0, .36, -.02)); return { st: look(vbox.localToWorld(V(.46 - .04 * k, .66, .06)), at, 36 / L(1, 1.1, k)), focus: at }; }],
      [tCU, 'pete box', (T, d, c, t) => { const k = out(T / d);   // Pete CU, 110 % push: "Package for Zed! Fragile."
        return { st: fr(c.pr.head, { dist: 1.6, yaw: .45, dy: -.3, fov: 38 / L(1, 1.1, k), screen: [.45, .36] }), focus: c.pr.head }; }],
      [tVan, 'van load', (T, d, c, t) => { const k = out(T / d);   // street wide: Pete loads the box, walks to the cab
        return { st: look(V(VAN0[0] - 4.5 + 1.0 * k, 1.5, VAN0[2] + 10.5 - 1.2 * k), V(VAN0[0] - .5, 1.1, VAN0[2]), 40 / L(1, 1.1, k)), focus: V(VAN0[0] - 1, 1.3, VAN0[2]) }; }],
      [tEnter, 'van go', (T, d, c, t) => { const k = out(T / d), vx = c.vx;   // lower, closer: the van pulls out past the parked car
        return { st: look(V(VAN0[0] + 1.5 + .5 * vx, .8, VAN0[2] + 8.0 - 1.0 * k), V(VAN0[0] + vx * .9, 1.2, VAN0[2] + c.vz * .8), 42 / L(1, 1.1, k)), focus: V(VAN0[0] + vx, 1.3, VAN0[2]) }; }],
      [tBx, 'inside box', (T, d, c, t) => { const k = out(T / d);   // inside the FRAGILE box: flashlight, muffled line, the van rumbles
        return { st: fr(c.z.head, { dist: 3.2 - .8 * k, yaw: .5, dy: -.15, fov: 40 / L(1, 1.1, k), screen: [.45, .5] }), layers: [shk(t, tBx + .6, .01, .3), shk(t, tBx + 1.5, .012, .3)], focus: c.z.head, dof: { farK: .3, nearK: .2, maxBlur: 5 } }; }],
      [tEnd, 'end card', (T, d, c, t) => { const k = SS(clamp(T / 3)), k2 = SS(clamp((T - 3) / 2.35));   /* full6: + 2.35 s slow push 130 -> 137 % */   // full5: in the cargo bay: push 100 -> 130 % on the box over 3 s, flashlight glow through the air holes
        ext.van.updateMatrixWorld(true); const cp = ext.van.localToWorld(V(-.35, 1.05, -.25)), at = c.bb.clone().add(V(0, .19, 0));
        return { st: look(cp, at, 44 / L(1, 1.3, k) / (1 + .055 * k2)), layers: [shk(t, tEnd + 1.2, .004, .4)], focus: at, dof: { farK: .2, nearK: 0, maxBlur: 3 } }; }]]);
  }
  // ---------- THUMBNAIL stills (only with ?thumb in the URL; never in the video) ----------
  if (typeof location !== 'undefined' && location.search.includes('thumb')) {
    const TH = globalThis.THUMB || {};
    const dogTh = (t, pos, rotY, o = {}) => { biscuit.pose({ pos, rotY, pose: 'stand', look: o.look || [0, .1], sniff: o.sniff || 0, mouth: o.mouth || 'pant', eyes: o.eyes || 'wide', gaze: o.gaze || [0, -.4], expr: o.expr || 'surprised', wag: 1.5, blink: false }, t);
      biscuit.root.scale.setScalar(FB); biscuit.root.rotation.x = o.pitch ?? .42; biscuit.root.position.y = O.y - (o.sink ?? .2); biscuit.root.updateMatrixWorld(true);
      return { nose: biscuit.anchors.mouth.getWorldPosition(V(0, 0, 0)), head: biscuit.anchors.head.getWorldPosition(V(0, 0, 0)) }; };
    const thRim = new THREE.PointLight('#fff2dc', 0, .35, 2); S.core.scene.add(thRim);
    const thumbMood = Object.assign({}, macroMood, { keyI: 3.8, rimAI: 4.2, rimDirA: [2.5, 3, -6], hemi: .75, exp: 1.1, sat: 1.35, con: 1.25 });
    // A (900): Day 7 -- terrified Zed at eye height, Biscuit's huge face looming behind on the right
    res.push({ start: 900, name: 'THUMB A', fx: 'interiorWarm', fn: (T, t) => { PR.useMacro(t, thumbMood); mwalls.visible = true;
      const a = TH.A || {}; const zp = mp(...(a.zp || [-.25, .035, 0]));
      const dg = dogTh(t, mp(...(a.dp || [1.6, 0, -7.6])), a.dry ?? -.22, { pitch: a.pitch ?? .4, sink: a.sink ?? .6, mouth: 'open', gaze: a.gaze || [-.3, -.5], look: a.look || [-.2, .0] });
      const z = zpose({ pos: zp, rotY: a.zry ?? .15, pose: 'stand', lean: -.12, handL: hd(-.42, 1.38, .2, -1), handR: hd(.42, 1.4, .2), expr: 'panic', eyes: 'wide', mouth: 'O', sweat: 1, look: [0, .05], gaze: [0, 0], blink: false }, t, zs);
      zsh([zp[0], O.y + .002, zp[2]], zs, { opacity: .9 }); thRim.intensity = a.rimI ?? .35; thRim.position.copy(z.head).add(V(.07, .09, -.12));   /* strong rim on Zed */
      const cp = V(...mp(...(a.cp || [-.2, .14, .4]))), at = V(...mp(...(a.at || [.55, 1.15, -3.5])));
      R.run(S.core.cam, look(cp, at, a.fov || 64), 0); return { focus: z.head, fx: { dof: { farK: a.farK ?? .12, nearK: 0, maxBlur: 4 } } }; } });
    // B (910): Day 0 -- proud Zed with the vitamin pill, plain bright background
    res.push({ start: 910, name: 'THUMB B', fx: 'exteriorDay', fn: (T, t) => { const b = TH.B || {};
      S.use(null, t, { mood: { keyDir: [-3, 5, 6], keyCol: '#fff4e6', keyI: 3.0, rimA: '#ffffff', rimAI: 2.0, hemiSky: '#ffffff', hemiGround: '#b8c8d8', hemi: .9, exp: 1.05 } });
      S.core.scene.background = new THREE.Color('#dfe9f2'); S.core.scene.fog = null;
      const p = [9000, 0, 0]; const r = zed.pose({ pos: p, rotY: b.ry ?? .25, scale: 1, pose: 'stand', expr: 'happy', eyes: b.eyes || 'happy', mouth: b.mouth || 'S', look: [0, .05], gaze: [0, 0], blink: false,
        handR: { p: b.hand || [.55, 1.12, .32], f: 'g', pole: [.8, -.4, -.2], k: 1 }, handL: hd(-.3, .62, .15, -1) }, t);
      const hp = r.handR.clone().add(V(...(b.po || [0, .09, .04]))); PR.place('pill', [hp.x, hp.y, hp.z], .3, b.ps || 10);
      const hdv = r.head.clone(); R.run(S.core.cam, fr(hdv, { dist: b.dist || .92, yaw: b.yaw ?? .15, dy: b.dy ?? .05, fov: b.fov || 30, screen: b.screen || [.45, .36] }), 0);
      return { focus: hdv, fx: { dof: { farK: 0, nearK: 0, maxBlur: 0 }, fog: { enabled: false } } }; } });
    // C (920): Zed tiny on the flake, Biscuit's nose sniffing from the right, higher 3/4
    const mkC = (st, c) => res.push({ start: st, name: 'THUMB C', fx: 'interiorWarm', fn: (T, t) => { PR.useMacro(t, thumbMood); mwalls.visible = true;
      const zp = mp(0, .035, 0);
      let dg = dogTh(t, mp(1.2, 0, -6.9), c.dry ?? -1.3, { pitch: c.pitch ?? .62, sniff: 1.4, mouth: 'closed', eyes: 'open', expr: 'neutral', gaze: [0, -.6] });
      const tgt = V(...mp(...(c.nt || [.42, .09, -.05]))), off = tgt.clone().sub(dg.nose); biscuit.root.position.add(off); biscuit.root.updateMatrixWorld(true);
      const z = zpose({ pos: zp, rotY: c.zry ?? .9, pose: 'stand', lean: -.1, handL: hd(-.4, 1.2, .25, -1), handR: hd(.42, 1.25, .25), expr: 'panic', eyes: 'wide', mouth: 'O', sweat: 1, look: [c.lx ?? -.5, .15], gaze: [c.gx ?? -.8, .2], blink: false }, t, zs);
      zsh([zp[0], O.y + .002, zp[2]], zs, { opacity: .9 });
      R.run(S.core.cam, fr(z.head, { dist: c.dist || .75, yaw: c.yaw ?? -.55, dy: c.dy ?? .3, fov: c.fov || 40, screen: c.screen || [.38, .55] }), 0);
      return { focus: z.head, fx: { dof: { farK: .15, nearK: .2, maxBlur: 4 } } }; } });
    mkC(920, { nt: [.8, .3, -1.1], dry: -.8, dist: .55, yaw: .45, dy: .2, screen: [.33, .62] });
  }
  return res;
}
