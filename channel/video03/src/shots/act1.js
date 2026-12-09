import upgradeVoid from '../sets/inside.js';   // P1: real inside-Zed set for Body cutaways
import { buildStage, buildCockpit, buildProps } from '../sets/act1_extra.js';   // P5: measuring studio (horse / fall compare) + fighter cockpit
// ACT 1 — S01..S08 (VO lines 1-18) — OWNER: ACT1. Contract: build(S) -> [ { start, name, fx, fn(T, t) } ].
// All times from S.Ls / S.Le / S.W / S.gap (vo_lines.json + words.json). Act 1 ends at S.gap(18) = ACT2's first cut.
// Continuity out (S08 end): kitchen, morning, kitchenSag .6, Zed crawling on the kitchen floor at the waffle (WEEK 1),
// Mom at the stove. Extras owned here: a glowing shockwave ring (S02) parented to the town group, the measuring studio and
// the cockpit (sets/act1_extra.js) — all hidden every frame by wrapping S.fx.reset (so they never leak into other shots).
// P5: bigger motivated camera moves (crane / dolly / orbit / track / whip), impact frames + shakes on every hit, new
// comparisons (Zed vs horse on scales, 1 m @10G vs 10 m @1G drop, pizza / glass vs dumbbells), cockpit G-LOC cutaway.
export default function build(S) {
  upgradeVoid(S);
  const { V, sets: { H, T, V: VS }, chars: { zed, body, mom, pete }, fx, cue, THREE, R } = S;
  const TX = fx.text, MG = fx.mg, PI = Math.PI;
  const { Ls, Le, W, gap, seg, SS, L } = S;
  const h = (x, y, z) => [600 + x, y, -15 + z], hv = (x, y, z) => V(600 + x, y, -15 + z);   // house-local -> world
  const tw = (x, y, z) => [600 + x, y, z];                                                   // town-local -> world
  const FU = 3.4, FG = .45;
  const ease = S.ease;
  const strainBump = (a, dur) => { const u = a / dur; if (u <= 0 || u >= 1.25) return 0;
    if (u < .35) { const x = u / .35; return 1 - Math.exp(-5 * x) * Math.cos(7.5 * x); }
    if (u < .7) return 1 + .035 * Math.sin(a * 55) - .08 * (u - .35);
    if (u < 1) { const x = (u - .7) / .3; return (1 - .08 * .35) * (1 - x * x * x); }
    const x = (u - 1) / .25; return .12 * Math.sin(PI * x) * (1 - x); };
  const crawlPh = (dist, dense = 0, sag = 0) => dist / (.42 * .85 * (1 + .38 * dense + .05 * sag));
  const out = x => 1 - Math.pow(1 - S.clamp(x), 3);
  const spring = (a, w = 14, z = 6) => a <= 0 ? 0 : 1 - Math.exp(-z * a) * Math.cos(w * a);          // 0 -> 1 with overshoot
  const bounce = (a, w = 16, z = 7) => a <= 0 ? 0 : Math.exp(-z * a) * Math.cos(w * a);               // 1 -> 0 decaying wobble

  // ---------- P5 camera layers ----------
  const CAM = (rig, T, ...ls) => R.run(S.core.cam, rig, T, ...ls.filter(Boolean));
  const shk = (t, tHit, amp = .012, decay = .16, o) => (t < tHit || t > tHit + decay * 7) ? null : R.shake(t, tHit, amp, decay, Object.assign({ fovKick: -1.5 }, o));
  // push-in on a punch word: fast tighten, hold, slow release (pure fov offset)
  const pk = (t, t0, deg = -5, up = .16, hold = .6, rel = .7) => { const a = t - t0; if (a < 0) return null;
    return { fov: deg * (1 - Math.pow(1 - Math.min(1, a / up), 3)) * (1 - SS(seg(a, up + hold, up + hold + rel))) }; };
  const whipIn = (T, dir = 1, dur = .26, yaw = .45) => R.whip(T, { mode: 'in', at: 0, dur, yaw: dir * yaw, fovKick: 8 });
  const whipOut = (T, d, dir = 1, dur = .2, yaw = .4) => R.whip(T, { mode: 'out', at: d, dur, yaw: dir * yaw, fovKick: 8 });
  // impact frame: 2 frames of inked radial focus lines + exposure kick (manga impact), call with the hit time
  const impactFrame = (t, tHit, center, o = {}) => { const n = Math.floor((t - tHit) * 30); if (n < 0 || n > 1) return;
    fx.speedLines([0, 1], t, 1.2, { mode: 'radial', center, clear: o.clear ?? .12, density: 1.9, color: n ? '#ffffff' : '#150c08' }); };
  // strain glow: repeating red pulse rings + rays around a straining head
  const strainGlow = (pos, t, t0, t1, o = {}) => { if (t < t0 || t > t1) return; const per = o.per || .42;
    const k = Math.floor((t - t0) / per); fx.shockLines(pos, t, t0 + k * per, { size: o.size || .32, up: 0, burst: true, rays: o.rays ?? true, color: o.color || '#ff5a3a' }); };

  // ---------- shockwave ring (S02) ----------
  const ringTex = S.core.canvasTex(8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.55, 'rgba(160,240,255,.35)'); gr.addColorStop(.92, 'rgba(230,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); });
  const wave = new THREE.Group(); T.group.add(wave); wave.visible = false;
  const wallM = new THREE.MeshBasicMaterial({ map: ringTex, color: '#9ff4ff', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1, true), wallM); wall.position.y = .5; wave.add(wall);
  const flatM = new THREE.MeshBasicMaterial({ color: '#e8ffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const flat = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 96), flatM); flat.rotation.x = -PI / 2; flat.position.y = .15; wave.add(flat);
  for (const m of [wall, flat]) { m.userData.noOutline = true; m.userData.outline = false; m.castShadow = m.receiveShadow = false; }
  // P5 extra locations
  const ST = buildStage(S), CK = buildCockpit(S), PR = buildProps(S);
  const reset0 = fx.reset; fx.reset = (...a) => { wave.visible = false; ST.hide(); CK.hide(); PR.hide(); return reset0(...a); };
  const showWave = (R0, k) => { wave.visible = true; wave.position.set(0, 0, -15); wave.scale.set(R0, 1, R0); wall.scale.y = 7 * (1 - .5 * k); wallM.opacity = 1 - k; flatM.opacity = 1 - k; };
  const useStage = (mode, t) => { S.use(null, t); ST.show(mode); S.lights.apply(ST.mood, ST.O); };
  const useCockpit = (t, o) => { S.use(null, t); CK.show(t, o); S.lights.apply(CK.mood, CK.O); };
  const NOFOG = { fog: { enabled: false } };

  // ---------- helpers ----------
  const shots = [];
  const add = (start, name, fxp, make) => shots.push({ start, name, fx: fxp, make });
  const zshadow = (p, s = 1, o) => fx.contactShadow(p, s, o);
  const bedTopAt = z => H.mattTop(2, z);
  const lieBed = (t, p = {}) => zed.pose(Object.assign({ pos: h(2, bedTopAt(-2.1) - .02, -1.95), pose: 'lie_back', rotY: 0 }, p), t);
  const bodyAt = VS.anchors.centre, bpos = [bodyAt.x, 0, bodyAt.z];

  // ===================== S01 (line 1) bedroom, night: big crane down from the ceiling corner onto sleeping Zed =====================
  add(0, 'S01 meet zed', 'night', d => {
    const tOk = W(1, 'Okay');
    const rig = S.keys([[0, { pos: h(4.9, 5.55, 2.4), look: h(1.8, 3.7, -2.0), fov: 52 }], [d * .5, { pos: h(4.4, 5.3, 1.6), look: h(2.0, 3.9, -2.3), fov: 45 }],
      [d + .4, { pos: h(3.7, 5.0, .9), look: h(2.0, 4.0, -2.6), fov: 40 }]]);
    return (Tm, t) => {
      H.set({ time: 'night', view: 'cutaway', lamps: .45 });
      S.use('H', t, { mood: { exp: 1.15 } });
      const nerv = seg(t, tOk, tOk + .25);
      const snore = .5 + .5 * Math.sin(t * 2.6);
      const r = lieBed(t, { eyes: nerv > 0 ? (nerv < 1 ? 'half' : 'wide') : 'closed', expr: nerv > 0 ? 'panic' : 'neutral', mouth: nerv > 0 ? 'W' : (snore > .6 ? 'O' : 'S'),
        sweat: nerv, gaze: [.4, .3], blink: false, hit: tOk + .05, hitAmp: .6 });
      const head = r.head.clone();
      if (nerv > 0) { fx.sweatDrops(head, t, tOk + .1, false, { r: .3, count: 3, floorY: bedTopAt(-2.4) }); fx.shockLines(head, t, tOk + .02, { size: .35, up: 0, burst: true, rays: true, color: '#9fe8ff' }); }
      TX.callout('ZED  {y:70 kg}', t - W(1, 'Seventy'), Le(1) - W(1, 'Seventy') + .3, { anchor: head.clone().add(V(0, .25, 0)), style: 'tag', size: 54, offset: [280, -150], out: 'fade' });
      if (t > W(1, 'mostly')) TX.callout('mostly {r:nerves}', t - W(1, 'mostly'), Le(1) - W(1, 'mostly') + .4, { style: 'white', size: 64, at: [.72, .76], in: 'drop', hold: 'wiggle', tilt: [0, 0, -4] });
      if (nerv <= 0) TX.callout('Z Z Z', t, gap(1), { style: 'cyan', size: 50, anchor: head.clone().add(V(0, .4 + .08 * Math.sin(t * 2.6), 0)), offset: [-120, -110], leader: false, hold: 'wiggle', in: 'pop' });
      S.sfx('ui_blip', tOk);
      S.lights.focus(head); CAM(rig, Tm, pk(t, tOk, -6), whipOut(Tm, d, 1)); return { focus: head, fx: { dof: { farK: .28, nearK: .8, maxBlur: 8 } } };
    };
  });

  // ===================== S02 (line 2) shockwave over town -> crash into bedroom -> studio: Zed vs horse on scales =====================
  const s02a = gap(1), s02b = W(2, 'Zed') - .15, s02c = W(2, "That's") - .1;
  add(s02a, 'S02a shockwave', 'night', d => {
    const rig = S.orbit({ c: tw(2, 0, -13), r: [50, 32], a0: .7, a1: .02, h0: 30, h1: 13, t0: 0, t1: d + .3, fov: 42, look: [0, 2, 0] });
    const tA = W(2, 'gravity'), tHit = W(2, 'ten'), ka = tA - .2, kb = s02b + .2;
    const tAtR = r => { const x = (r - 4) / 110; return ka + (1 - Math.pow(1 - x, 1 / 3)) * (kb - ka); };   // when the front reaches radius r
    const puffs = []; for (let i = 0; i < 16; i++) { const r = 14 + 52 * S.core.hash(i + 3), a = S.core.hash(i + 9) * PI * 2; puffs.push({ p: tw(Math.cos(a) * r, 0, -15 + Math.sin(a) * r), t0: tAtR(r) }); }
    return (Tm, t) => {
      const k = seg(t, ka, kb), R0 = 4 + 110 * out(k);
      T.set({ time: 'night', g10: 1, front: R0, lean: Math.max(0, 1 - Math.abs(k - .35) * 2.2), shadowR: 60 });
      H.set({ time: 'night', view: 'exterior' });
      S.use('T', t);
      showWave(R0, k);
      const c = V(...tw(0, 0, -15));
      for (const p of puffs) fx.dustPuff(p.p, t, p.t0, 3.2, { color: '#b8b0d8' });   // P5: debris kicked up where the front passes
      fx.speedLines(V(0, -1, 0), t, .5 + .5 * seg(t, tHit - .1, tHit + .2), { mode: 'radial', center: c, clear: .3 });
      const hit = TX.callout('10G', t - (tHit - .15), s02b - tHit + .3, { in: 'slam', size: 220, at: [.5, .22] }).hit || 0, tH = tHit - .15 + hit;
      impactFrame(t, tH, c);
      S.flash(t, [tH]); S.sfx('bass_hit', tH); S.sfx('whoosh_big', tA - .2); S.sfx('impact_boom', tH, -4);
      S.lights.focus(c); CAM(rig, Tm, shk(t, tH, .02, .2), whipOut(Tm, d, -1, .18, .5)); return { focus: c, fx: T.fxWide };
    };
  });
  add(s02b, 'S02b 700 kg', 'night', d => {
    // P5: crash-down from the ceiling onto the bed (crane), settles into a 3/4 wide of the whole bed
    const rig = S.keys([[0, { pos: h(3.3, 5.8, -.9), look: h(2, 3.9, -2.3), fov: 58 }], [.4, { pos: h(3.9, 5.6, 1.6), look: h(2.0, 3.85, -2.3), fov: 46 }],
      [d + .3, { pos: h(4.1, 5.1, 1.2), look: h(2.0, 3.85, -2.4), fov: 42 }]]);
    const tK = W(2, 'seven'), tImp = s02b + .3;
    return (Tm, t) => {
      const sag = SS(seg(t, s02b, tImp)) + .08 * bounce(t - tImp, 18, 8) * (t > tImp ? 1 : 0);
      H.set({ time: 'night', view: 'cutaway', lamps: .25, bedSag: S.clamp(sag) });
      S.use('H', t);
      const r = lieBed(t, { eyes: 'wide', expr: 'panic', sag: S.clamp(sag), dense: .4 * S.clamp(sag), mouth: 'O', hit: tImp, hitAmp: 1.3, tremble: .4, sweat: .7 });
      const head = r.head.clone(), bedC = hv(2, bedTopAt(-2) - .1, -1.9);
      fx.weightArrows(head.clone().add(V(0, .55, 0)), seg(t, s02b + .05, tImp), { t, count: 3 });
      fx.speedLines([0, -1], t, 1 - seg(Tm, .2, .6));
      fx.dustPuff(hv(2, FU, -.9), t, tImp, 1.1); fx.dustPuff(hv(2, FU, -3.1), t, tImp + .03, .8);   // P5: bed legs punch dust
      fx.floorCracks(hv(2, FU, -1.0), t, tImp, { size: .9, seed: 3 }); fx.shockLines(bedC, t, tImp, { size: .9 });
      fx.plasterFall(hv(2.2, 6.0, -1.9), t, tImp + .05, { floorY: bedTopAt(-2), count: 5, size: .7 });
      impactFrame(t, tImp, head);
      fx.sweatDrops(head, t, tImp + .2, false, { r: .3, count: 3, floorY: bedTopAt(-2.4) });
      MG.whip(Tm, { dir: -1 });
      TX.callout('#', t - (tK - .2), s02c - tK + .3, { in: 'count', count: { from: 70, to: 700, dur: 1.2 }, style: 'white', size: 140, at: [.8, .8], align: 'right', hold: 'shake' });
      TX.callout('kg', t - (tK - .2), s02c - tK + .3, { style: 'white', size: 80, at: [.81, .82], align: 'left', in: 'pop' });
      S.flash(t, [tImp]); S.sfx('mattress_creak', s02b + .25); S.sfx('thud_heavy', tImp); for (let i = 0; i < 6; i++) S.sfx('counter_click', tK - .2 + .12 + i * .19, -6 + i * 1.2);
      S.lights.focus(head); CAM(rig, Tm, shk(t, tImp, .022), pk(t, W(2, 'kilos') + .05, -4)); return { focus: head };
    };
  });
  // P5: "That's a horse. A very grumpy horse." — measuring studio: Zed (700 kg at 10G) on one platform scale, a real (grumpy)
  // horse drops onto the other one, both displays read 700 kg; push-in on the horse for "grumpy" (snort + stomp).
  add(s02c, 'S02c zed vs horse', 'night', d => {
    const tH = W(2, 'horse'), tDrop = tH - .42, tG = W(2, 'grumpy'), lH = tH - s02c, lG = tG - s02c;
    const A = ST.at;
    const rig = S.keys([[0, { pos: A(-.9, 1.45, 3.6), look: A(-1.45, 1.05, 0), fov: 40 }], [lH + .05, { pos: A(.2, 2.0, 7.4), look: A(.25, 1.35, 0), fov: 44 }],
      [lG - .1, { pos: A(.4, 2.0, 7.1), look: A(.4, 1.4, 0), fov: 43 }], [d + .3, { pos: A(.6, 2.05, 6.3), look: A(.5, 1.5, 0), fov: 42 }]]);
    return (Tm, t) => {
      useStage('horse', t);
      // Zed: knees buckling on the scale, display rolls 70 -> 700
      const kz = SS(seg(Tm, 0, .55)), zp = ST.anchors.zedScale;
      ST.plates.zed.position.y = .19 - .035 * kz;
      const zv = 70 + 630 * out(seg(Tm, .05, .75)); ST.zedKg(zv, zv > 690);
      const side = seg(t, tG + .2, tG + .5);
      const r = zed.pose({ pos: [zp.x, zp.y - .035 * kz, zp.z], rotY: .3, pose: 'knees_buckle', buckle: .45 + .4 * kz, sag: .4 + .5 * kz, dense: .3 * kz, tremble: .6, sweat: .9,
        eyes: side > .5 ? 'half' : 'squeeze', expr: side > .5 ? 'skeptical' : 'pain', mouth: 'X', look: [.55 * SS(side), 0], hit: tH, hitAmp: .5 }, t);
      zshadow([zp.x, zp.y, zp.z], 1);
      const head = r.head.clone();
      fx.sweatDrops(head, t, s02c + .3, true, { floorY: zp.y, r: .3, count: 3, seed: 7 });
      // horse: drops in at 10 g, squash + rebound on landing, display counts up
      const u = seg(t, tDrop, tH), hy = t < tH ? 7 * (1 - u * u) : 0, a = t - tH;
      const sq = t < tH ? -.25 * u : .85 * bounce(a, 15, 6);
      const look = 1.15 * SS(seg(t, tG - .2, tG + .15)), sn = t > tG + .2 ? Math.exp(-(t - tG - .2) * 5) * Math.abs(Math.sin((t - tG - .2) * 14)) : 0;
      ST.horse({ y: hy, squash: sq, look, snort: sn, stomp: Math.max(0, Math.sin(PI * seg(t, tG + .05, tG + .35))) }, t);
      ST.plates.horse.position.y = .19 - (t > tH ? .03 + .02 * bounce(a) : 0);
      ST.horseKg(t > tH ? 700 * out(seg(t, tH + .05, tH + .5)) : 0, t > tH + .5);
      const hp = ST.anchors.horseScale, hh = ST.horseHead();
      fx.contactShadow([hp.x + .15, hp.y, hp.z], 2.4, { lift: hy, sx: 1.4 });
      if (t < tH) fx.speedLines([0, -1], t, .9 * u);
      fx.dustPuff([hp.x - 1, hp.y, hp.z + .5], t, tH, 1.4); fx.dustPuff([hp.x + 1, hp.y, hp.z + .5], t, tH + .03, 1.2); fx.shockLines(hp, t, tH, { size: 1.6 });
      impactFrame(t, tH, hp);
      fx.dustPuff(hh.clone().add(V(-.35, -.25, .25)), t, tG + .22, .45, { chips: false, color: '#f4ecdc' });   // snort
      fx.dustPuff([hp.x - .7, hp.y, hp.z + .25], t, tG + .3, .6);   // stomp
      TX.callout('ZED  {y:700 kg}', t - s02c - .5, lH - .1, { anchor: head.clone().add(V(0, .3, 0)), style: 'tag', size: 50, offset: [230, -230] });
      if (t > tH + .35) TX.callout('HORSE  {y:700 kg}', t - tH - .35, lG - lH - .3, { anchor: hh.clone().add(V(0, .25, 0)), style: 'tag', size: 50, offset: [230, -120] });
      if (t > tG) TX.callout('(GRUMPY)', t - tG, d - lG, { style: 'stamp', size: 80, at: [.5, .86], in: 'stamp', z: 30 });
      S.flash(t, [tH]); S.sfx('whoosh', tDrop); S.sfx('thud_heavy', tH); S.sfx('bass_hit', tH, -3); S.sfx('ui_blip', tH + .5); S.sfx('whoosh', tG + .2, -6); S.sfx('thud_heavy', tG + .3, -8);
      const c = V(...A(.2, 1.3, 0)); S.lights.focus(c);
      CAM(rig, Tm, whipIn(Tm, 1), shk(t, tH, .02, .18), shk(t, tG + .3, .008), pk(t, tG + .2, -4, .2, 1, .5)); return { focus: Tm > lG ? hh : c, fx: NOFOG };
    };
  });

  // ===================== S03 (line 3) DAY 1: pinned to the mattress, overhead crane -> low hero =====================
  add(gap(2), 'S03 pillow', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(1.7, 6.6, -2.2), look: h(2.0, 3.8, -2.6), fov: 48, roll: .25 }], [d * .45, { pos: h(3.4, 5.6, -.6), look: h(2.0, 3.85, -2.6), fov: 46 }],
      [d + .3, { pos: h(3.6, 4.55, -.7), look: h(2.0, 4.0, -2.8), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 });
      S.use('H', t);
      const r = lieBed(t, { eyes: 'wide', expr: 'pain', sag: .8, dense: .28, mouth: cue.mouth(t, 'zed', 'X'), tremble: .6, sweat: .8, gaze: [0, .6] });
      const head = r.head.clone();
      fx.sweatDrops(head, t, Ls(3) - .2, true, { floorY: H.mattTop(2, -3), r: .3, count: 4 });
      fx.weightArrows(head.clone().add(V(1.0, .15, .1)), seg(Tm, .1, .4) * (1 - seg(Tm, d * .55, d * .7)), { t, count: 2, size: .8 });
      strainGlow(head, t, W(3, 'pillow'), Le(3), { size: .28 });
      TX.callout('DAY 1', Tm - .45, d, { in: 'whip', at: [.05, .12], align: 'left', size: 104 });
      if (t > W(3, 'sitting')) TX.callout('PILLOW = {r:5 kg}', t - W(3, 'sitting'), Le(3) - W(3, 'sitting') + .5, { style: 'tag', size: 52, anchor: head.clone().add(V(0, -.05, -.25)), offset: [320, -60] });
      S.sfx('mattress_creak', Ls(3) + .1); S.sfx('strain', W(3, 'sitting'), -6);
      S.lights.focus(head); CAM(rig, Tm, pk(t, W(3, 'sitting'), -4)); return { focus: head };
    };
  });

  // ===================== S04 (lines 4-5) x-ray dolly into Zed -> The Body pumping uphill =====================
  const s04b = Ls(4) + .9, s04c = W(4, 'Who') - .1;
  add(gap(3), 'S04a xray', 'interiorWarm', d => {
    const rig = S.move({ pos: h(3.4, 4.6, -.7), look: h(2, 3.95, -2.6), fov: 44 }, { pos: h(2.15, 4.35, -2.35), look: h(2, 3.95, -2.75), fov: 40 }, 0, d + .1, ease.inCubic);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      lieBed(t, { eyes: 'squeeze', expr: 'pain', sag: .8, dense: .28, tremble: .5, sweat: .8 });
      fx.xray(zed, .2 + 1.05 * S.SS(S.clamp(Tm / (d * .85))), { t, screen: .7 * S.SS(S.clamp(Tm / .5)) });
      const chest = zed.rig.upper.getWorldPosition(V(0, 0, 0));
      for (let i = 0; i < 3; i++) fx.shockLines(chest, t, gap(3) + .2 + i * .36, { size: .3, up: 0, burst: true, rays: false, color: '#ff4a6a' });   // P5: heartbeat rings
      fx.speedLines(chest, t, seg(Tm, d * .5, d), { mode: 'radial', center: chest, clear: .2 });
      S.sfx('heartbeat_fast', gap(3));
      S.lights.focus(chest); CAM(rig, Tm); return { focus: chest };
    };
  });
  add(s04b, 'S04b body pumps', 'interiorWarm', d => {
    const c = bpos;
    const rig = S.orbit({ c, r: [3.0, 2.2], a0: -.75, a1: -.15, h0: .75, h1: .45, t0: 0, t1: d + .3, fov: 40, look: [.35, .35, 0] });
    return (Tm, t) => {
      S.use('V', t); VS.chute(1.15, 1);
      body.pose({ pos: c, rotY: 1.15, push: true, pushT: t - s04b, sweat: 1, eyes: 'wide', brow: 'worried', mouth: cue.mouth(t, 'body', 'W'), gT: Tm }, t);
      const hd = V(c[0], .45, c[2]);
      fx.sweatDrops(hd, t, s04b + .2, false, { r: .2, count: 3, floorY: 0 });
      strainGlow(hd, t, W(4, 'Ten'), s04c, { size: .25 });
      MG.gMeter(Tm - .3, d - .2, { layout: 'pip', corner: 'tr', from: 1, to: 10, a: W(4, 'Ten') - s04b - .3, b: W(4, 'Ten') - s04b + .9, title: 'BLOOD WEIGHT', unit: 'G' });
      TX.callout('{r:10x} PRESSURE', t - W(4, 'Ten'), s04c - W(4, 'Ten') + .2, { in: 'slam', size: 110, at: [.3, .84], hold: 'shake' });
      if (t > W(4, 'Ten')) VS.alarm(.6, t);
      S.sfx('strain', W(4, 'heavier'), -6);
      S.lights.focus(hd); CAM(rig, Tm, shk(t, W(4, 'heavier'), .01), pk(t, W(4, 'Ten'), -3)); return { focus: hd };
    };
  });
  add(s04c, 'S04c manager', 'interiorWarm', d => {
    const c = bpos, tM = W(5, 'manager');
    const rig = S.glide({ p: [c[0], .32, c[2]], dist: 2.8, yaw: .35, dy: .15, screen: [.5, .55], fov: 38 }, { dist: 1.5, yaw: .05 }, 0, Ls(5) - s04c + .4);
    return (Tm, t) => {
      S.use('V', t);
      const panic = t > Ls(5);
      if (!panic) VS.chute(1.1, 1);
      const al = VS.alarm(panic ? 1 : .6, t);
      body.pose({ pos: c, rotY: panic ? 0 : 1.1, panic, push: !panic, pushT: t - s04b, sweat: 1, eyes: 'wide', brow: panic ? 'angry' : 'worried', mouth: cue.mouth(t, 'body', 'W'), gT: t - Ls(5) }, t);
      const hd = V(c[0], .35, c[2]);
      let hit = 0;
      if (t > tM - .1) hit = TX.callout('MANAGER!', t - (tM - .1), d - (tM - .1 - s04c), { in: 'slam', style: 'red', size: 150, at: [.5, .22], hold: 'shake' }).hit || 0;
      const tHit = tM - .1 + hit;
      if (t > tM - .1) { S.flash(t, [tHit]); fx.shockLines(V(c[0], 0, c[2]), t, tHit, { size: .6, burst: true, rays: true, color: '#ffe060' }); impactFrame(t, tHit, hd);
        fx.speedLines([0, 1], t, .7 * (1 - seg(t, tHit + .2, tHit + .8)), { mode: 'radial', center: hd, clear: .25 }); }
      S.sfx('bass_hit', tHit); S.sfx('ui_blip', Ls(5));
      S.lights.focus(hd); CAM(rig, Tm, t > tM - .1 ? shk(t, tHit, .03) : null, pk(t, tHit, -6, .12, 1));
      return { focus: hd, fx: { tint: [1, 1 - .25 * al, 1 - .25 * al] } };
    };
  });

  // ===================== S05 (lines 6-7) blood column, TEN G drop, lights out, COCKPIT G-LOC cutaway, Stapp, adapts =====================
  const s05a2 = W(6, 'times') - .1, s05b = W(6, 'lights') - .1, s05c = W(6, 'Pilots') - .15, s05c2 = W(6, 'Stapp') - .15, s05d = W(7, 'Real') - .1;
  const ckB = W(6, 'out', 1) + .02, ckC = W(6, 'even') + .02;   // cockpit: strain -> POV black-out -> slumped pilot
  add(gap(5), 'S05a blood column split', 'interiorWarm', d => {
    const rig = S.glide({ p: [bpos[0], .35, bpos[2]], dist: 3.0, yaw: -1.0, dy: .45, screen: [.25, .55], fov: 40 }, { dist: 2.3, yaw: -.55, dy: .25 }, 0, d + .3);
    return (Tm, t) => {
      S.use('V', t); VS.chute(.7, 1);
      body.pose({ pos: bpos, rotY: .7, push: true, pushT: t - gap(5) + 2, sweat: 1, eyes: 'half', brow: 'angry', gT: 1 }, t);
      const hd = V(bpos[0], .4, bpos[2]);
      MG.bloodColumn(Tm, d + .25, { layout: 'full', g0: 1, g1: 10, a: W(6, 'Ten') - gap(5) - .15, b: d - .05, trans: 'whip', zoom: 1.08 + .05 * S.clamp(Tm / d) });
      TX.callout('BRAIN = {c:30 cm} ABOVE HEART', t - W(6, 'thirty'), W(6, 'Ten') - W(6, 'thirty') - .2, { out: 'fade', outDur: .25, style: 'white', size: 56, at: [.38, .94], z: 30, in: 'pop' });
      if (t > W(6, 'Ten') + .05) TX.callout('{r:10x} HEAVIER BLOOD', t - W(6, 'Ten') - .05, d - (W(6, 'Ten') + .05 - gap(5)), { style: 'yellow', size: 64, at: [.38, .94], z: 30, in: 'slam' });
      S.sfx('heartbeat_fast', gap(5));
      S.lights.focus(hd); CAM(rig, Tm); return { focus: hd };
    };
  });
  add(s05a2, 'S05a2 ten g drop', 'interiorWarm', d => {
    const tX = W(6, 'times');
    const rig = S.keys([[0, { pos: [bpos[0] + 2.2, 1.3, bpos[2] + 2.8], look: [bpos[0], .35, bpos[2]], fov: 40 }], [d + .3, { pos: [bpos[0] + .9, .6, bpos[2] + 1.8], look: [bpos[0], .4, bpos[2]], fov: 40 }]]);
    return (Tm, t) => {
      S.use('V', t); VS.chute(-.95, 1);
      const sw = S.clamp((t - tX + .1) / .35), grow = sw <= 0 ? 0 : 1 - Math.exp(-6 * sw) * Math.cos(11 * sw);
      body.pose({ pos: bpos, rotY: -.95, push: true, pushT: t - gap(5) + 2, sweat: 1, eyes: grow > .3 ? 'wide' : 'half', brow: 'worried', mouth: grow > .3 ? 'W' : 'O', gT: 1, lean: .25 * grow }, t);
      const blk = body.rig.block, sc = .66 * (1 + 1.1 * grow); blk.scale.setScalar(sc); blk.position.z += .2 * grow;
      body.rig.body.scale.set(1 + .18 * grow, 1 - .22 * grow, 1 + .18 * grow);
      const al = VS.alarm(S.clamp(sw * 2), t), hd = V(bpos[0], .35, bpos[2]);
      fx.speedLines([0, -1], t, .8 * grow * (1 - S.clamp((t - tX - .4) / .4)));
      fx.dustPuff([bpos[0] + .2, 0, bpos[2] + .3], t, tX + .05, .7); fx.floorCracks([bpos[0] + .2, .01, bpos[2] + .3], t, tX + .05, { size: .6, seed: 5 });
      const hit = TX.callout('BLOOD {r:x10}', t - (tX - .1), d - (tX - .1 - s05a2) + .1, { in: 'slam', size: 140, at: [.66, .2], hold: 'shake' }).hit || 0;
      TX.callout('10G', Tm - .02, d, { style: 'red', size: 100, at: [.12, .14], in: 'pop', hold: 'shake' });
      impactFrame(t, tX - .1 + hit, hd);
      S.flash(t, [tX - .1 + hit]); S.sfx('thud_heavy', tX - .1 + hit); S.sfx('ui_blip', s05a2);
      S.lights.focus(hd); CAM(rig, Tm, shk(t, tX - .1 + hit, .024));
      body.rig.body.updateMatrixWorld(true);
      return { focus: hd, fx: { tint: [1, 1 - .3 * al, 1 - .3 * al] } };
    };
  });
  add(s05b, 'S05b lights out', 'interiorWarm', d => {
    const rig = S.move({ pos: h(2.9, 5.0, -1.0), look: h(2, 3.95, -2.8), fov: 42 }, { pos: h(2.35, 4.6, -1.6), look: h(2, 3.95, -2.9), fov: 36 }, 0, d + .1, ease.inCubic);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const k = seg(Tm, 0, d * .85);
      const r = lieBed(t, { eyes: k > .5 ? 'glazed' : 'tunnel', sag: 1, dense: .5, mouth: 'O', tremble: .3, gaze: [Math.sin(t * 5) * .6, Math.cos(t * 5) * .4] });
      const head = r.head.clone();
      fx.tunnelVision(.95 * ease.inCubic(k));
      TX.callout('LIGHTS OUT', Tm - .02, d + .1, { in: 'slam', style: 'red', size: 130, at: [.5, .78], z: 30 });
      S.sfx('tinnitus', s05b);
      S.lights.focus(head); CAM(rig, Tm); return { focus: head };
    };
  });
  // ---- P5 cockpit: a fighter pilot pulls 9G, greys out (tunnel), blacks out (G-LOC) even in his G-suit ----
  const pilotPose = (t, o) => CK.pilot.pose(Object.assign({ pos: [0, -.33, .22], rotY: PI, pose: 'stand', shadow: 0,
    handR: { p: [-.12, 1.34, .55], f: 'g', k: 1, shape: 'fist' }, handL: { p: [.33, 1.25, .3], f: 'g', k: 1, shape: 'fist' } }, o), t);
  add(s05c, 'S05c1 cockpit strain', 'exteriorDay', d => {
    const A = CK.at;
    const rig = S.keys([[0, { pos: A(1.5, 1.55, -2.5), look: A(0, 1.15, .1), fov: 42, roll: -.1 }], [d + .3, { pos: A(.6, 1.32, -1.65), look: A(0, 1.22, .15), fov: 40, roll: -.03 }]]);
    return (Tm, t) => {
      const gk = SS(seg(Tm, 0, d + .2)), gv = 4 + 4.2 * gk;
      useCockpit(t, { g: gv, roll: .55 + .25 * gk, speed: 70, stick: .3 + .35 * gk });
      const r = pilotPose(t, { expr: 'pain', eyes: 'squeeze', mouth: 'X', sag: .3 + .6 * gk, sweat: gk, tremble: .3 + .6 * gk, lean: -.08 * gk, look: [0, .12 * gk] });
      const head = r.head.clone();
      fx.sweatDrops(head, t, s05c + .2, false, { r: .28, count: 3, floorY: CK.O.y + .7 });
      strainGlow(head, t, s05c + .1, s05c + d, { size: .22, per: .36, rays: false });
      fx.speedLines([0, 0], t, .5 + .4 * gk, { mode: 'radial', center: head, clear: .3 });
      TX.callout('FIGHTER PILOT', Tm - .1, d + .1, { style: 'tag', size: 46, at: [.06, .1], align: 'left', in: 'whip' });
      S.sfx('whoosh_big', s05c); S.sfx('strain', s05c + .3, -4);
      S.lights.focus(head); CAM(rig, Tm, whipIn(Tm, -1), whipOut(Tm, d, 1, .16, .35)); return { focus: head, fx: NOFOG };
    };
  });
  add(ckB, 'S05c2 cockpit POV 9G', 'exteriorDay', d => {
    const A = CK.at, tN = W(6, 'nine');
    const rig = S.keys([[0, { pos: A(0, 1.33, .02), look: A(.15, 1.15, -4), fov: 62, roll: -.05 }], [d + .3, { pos: A(0, 1.3, .0), look: A(-.05, 1.2, -4), fov: 56, roll: .12 }]]);
    return (Tm, t) => {
      const gv = Math.min(9, 8.2 + 1.2 * SS(seg(t, ckB, tN + .15)));
      useCockpit(t, { g: gv, roll: .8 + .2 * SS(seg(Tm, 0, d)), speed: 80, stick: .65 });
      CK.pilot.root.visible = false;
      const k = SS(seg(Tm, .1, d - .05));
      fx.tunnelVision(.15 + .4 * k + .45 * SS(seg(Tm, d - .5, d)));
      fx.blackout(SS(seg(Tm, d - .25, d)));
      const hit = TX.callout('9G', t - (tN - .12), ckC - tN + .2, { in: 'slam', style: 'red', size: 200, at: [.5, .4], hold: 'shake' }).hit || 0;
      TX.callout('= {r:BLACKOUT}', t - (tN + .3), ckC - tN - .2, { style: 'white', size: 70, at: [.5, .6], in: 'pop' });
      S.flash(t, [tN - .12 + hit]); S.sfx('bass_hit', tN - .12 + hit); S.sfx('tinnitus', ckB + .2, -4);
      const c = V(...A(0, 1.2, -3)); S.lights.focus(V(...A(0, 1.2, 0)));
      CAM(rig, Tm, whipIn(Tm, 1, .2, .35), shk(t, tN - .12 + hit, .014), { roll: .02 * Math.sin(t * 23) * k });
      return { focus: c, fx: NOFOG };
    };
  });
  add(ckC, 'S05c3 pilot G-LOC', 'exteriorDay', d => {
    const A = CK.at;
    const rig = S.orbit({ c: A(0, 1.15, .2), r: [2.1, 1.75], a0: PI + .85, a1: PI + .4, h0: .45, h1: .3, t0: 0, t1: d + .3, fov: 40, look: [0, .05, 0] });
    return (Tm, t) => {
      useCockpit(t, { g: 9 - 1.5 * SS(seg(Tm, .3, d)), roll: 1.0 + .1 * Tm, speed: 80, stick: .2 });
      const lol = SS(seg(Tm, 0, .5)), wob = .12 * Math.sin(t * 3.1);
      const r = pilotPose(t, { expr: 'neutral', eyes: 'closed', mouth: 'O', sag: 1, sweat: .6, tremble: 0, lean: -.05, look: [.45 * lol + wob * lol, -.3 * lol] });
      const head = r.head.clone();
      fx.tunnelVision(.55 * (1 - SS(seg(Tm, 0, .5))));
      const suit = CK.pilot.rig && CK.pilot.rig.chest ? CK.pilot.rig.chest.getWorldPosition(V(0, 0, 0)) : head.clone().add(V(0, -.4, 0));
      TX.callout('{g:G-SUIT}  ON', t - ckC - .05, d, { anchor: suit, style: 'tag', size: 48, offset: [260, 90] });
      const hit = TX.callout('G-LOC', t - (ckC + .35), d - .35, { style: 'stamp', in: 'stamp', size: 92, at: [.24, .2], tilt: [0, 0, -8] }).hit || 0;
      TX.callout('z z', t - ckC, d, { style: 'cyan', size: 44, anchor: head.clone().add(V(0, .35, 0)), offset: [-90, -80], leader: false, hold: 'wiggle', in: 'pop' });
      S.sfx('thud_heavy', ckC + .35 + hit, -6);
      S.lights.focus(head); CAM(rig, Tm, shk(t, ckC + .35 + hit, .006)); return { focus: head, fx: NOFOG };
    };
  });
  add(s05c2, 'S05c stapp', 'exteriorDay', d => {
    // P6: the card rides over a rushing sky (clouds + streaks streaming past, slow barrel roll), card tilts in and zooms
    const A = CK.at, rig = S.keys([[0, { pos: A(0, 1.2, 0), look: A(0, 1.0, -6), fov: 70, roll: -.1 }], [d + .3, { pos: A(0, 1.2, 0), look: A(.3, 1.3, -6), fov: 64, roll: .15 }]]);
    return (Tm, t) => {
      useCockpit(t, { g: 1, roll: .3 + .4 * Tm, speed: 140, jet: false });
      fx.speedLines([0, 0], t, .9, { mode: 'radial', center: [.5, .5], clear: .32 });
      const z = .8 + .06 * S.clamp(Tm / d);
      MG.factCard(Tm, d + .2, { kind: 'stapp', trans: 'pop', layout: { x: 960 - 960 * z, y: 540 - 540 * z, w: 1920 * z, h: 1080 * z }, zoom: 1.3 + .1 * S.clamp(Tm / d), race: true });
      S.sfx('rocket_rumble', W(6, 'Stapp'));
      S.lights.focus(V(...A(0, 1, -3))); CAM(rig, Tm, whipIn(Tm, -1, .2, .35)); return { fx: NOFOG };
    };
  });
  add(s05d, 'S05d zed adapts', 'interiorWarm', d => {
    const tC = W(7, 'cheat'), tA = W(7, 'adapts');
    const rig = S.keys([[0, { pos: h(2.0, 6.3, -2.4), look: h(2.0, 3.8, -2.7), fov: 48, roll: -.3 }], [d * .55, { pos: h(3.2, 5.5, -1.7), look: h(2.0, 3.9, -2.8), fov: 44 }],
      [d + .3, { pos: h(3.7, 4.9, -2.2), look: h(2.0, 4.0, -2.95), fov: 42 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const toast = t < tC, k = seg(t, tA - .1, tA + .35);
      const r = lieBed(t, toast ? { eyes: 'glazed', sag: 1, dense: .5, mouth: 'O' } :
        { pose: undefined, from: 'lie_back', to: 'thumbs_up', t0: tA - .15, dur: .5, eyes: k > .5 ? 'open' : 'half', expr: k > .5 ? 'happy' : 'neutral', mouth: k > .5 ? 'W' : 'S', sag: 1 - .4 * k, dense: .5, thumb: k });
      const head = r.head.clone();
      if (toast) { fx.tunnelVision(.55 * S.SS(seg(Tm, 0, .35)) * (1 - S.SS(seg(t, tC - .3, tC)))); TX.callout('ZED = {o:TOAST}', t - W(7, 'toast') + .1, tC - W(7, 'toast') + .2, { style: 'white', size: 104, at: [.5, .2] }); }
      else {
        const hit = TX.callout('FANTASY', t - tC, d - (tC - s05d), { style: 'stamp', in: 'stamp', size: 92, at: [.16, .08], tilt: [0, 0, -10] }).hit || 0;
        TX.callout('OUR FANTASY: {g:ZED ADAPTS}', t - (tA - .1), d - (tA - .1 - s05d), { style: 'white', size: 70, at: [.5, .86], in: 'pop' });
        S.flash(t, [tC + hit]); S.sfx('thud_heavy', tC + hit); S.sfx('sparkle', tA);
        fx.shockLines(head, t, tA, { size: .5, burst: true, rays: true, color: '#ffe060' });
        for (let i = 0; i < 3; i++) fx.shockLines(head.clone().add(V(.35 * Math.cos(i * 2.1), .3 + .1 * i, .35 * Math.sin(i * 2.1))), t, tA + .15 + i * .18, { size: .18, up: 0, burst: true, rays: true, color: '#fff3a0' });   // P5: sparkles
        impactFrame(t, tC + hit, head);
      }
      S.lights.focus(head); CAM(rig, Tm, pk(t, tA, -4)); return { focus: head };
    };
  });

  // ===================== S06 (lines 8-11) Breakfast call, can't lift head, bed snaps, 1 m @10G vs 10 m @1G, Body =====================
  add(gap(7), 'S06a breakfast', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(1.0, 2.2, 5.0), look: h(2.0, 1.25, -2.5), fov: 46 }], [d + .3, { pos: h(1.7, 1.85, 3.4), look: h(2.0, 1.35, -2.6), fov: 42 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway', bedSag: 1, kitchenSag: .5 }); S.use('H', t);
      const sf = H.anchors.stoveFront;
      mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: PI - .5, pose: { cook: .4, talk: .6 }, mouth: cue.mouth(t, 'mom'), expr: 'happy', sag: .25 }, t);
      lieBed(t, { eyes: 'half', sag: 1, dense: .5, mouth: 'S', tremble: .3 });
      if (t > Ls(8)) TX.callout('"Breakfast, sweetie!"', t - Ls(8), Le(8) - Ls(8) + .5, { style: 'pink', size: 64, at: [.3, .86], in: 'pop' });
      const c = V(H.anchors.stoveFront.x, FG + 1.2, H.anchors.stoveFront.z); S.lights.focus(c); CAM(rig, Tm); return { focus: c, fx: { dof: { farK: .15, nearK: .3, maxBlur: 4 } } };
    };
  });
  add(gap(8), "S06b can't lift head", 'interiorWarm', d => {
    const rig = S.glide({ p: h(2.0, 3.95, -2.6), dist: 3.2, yaw: .85, dy: .9, screen: [.45, .52], fov: 40 }, { dist: 2.3, yaw: .4, dy: .5 }, 0, d + .3);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1 }); S.use('H', t);
      const ws = ["Can't", 'lift', 'head'].map(w => W(9, w));
      let up = 0; for (const w of ws) up = Math.max(up, strainBump(t - w + .15, .85) * .22);
      const r = lieBed(t, { pose: 'strain_up', strainMode: 'bed', up, eyes: 'squeeze', expr: 'pain', sag: .9, dense: .4, mouth: cue.mouth(t, 'zed', 'X'), tremble: .8, sweat: 1 });
      const head = r.head.clone();
      fx.sweatDrops(head, t, Ls(9), true, { floorY: H.mattTop(2, -3), r: .3, count: 4, seed: 2 });
      ws.forEach((w, i) => { fx.shockLines(head, t, w + .1, { size: .34 + .06 * i, up: 0, burst: true, rays: true, color: '#ff5a3a' });   // P5: strain glow per effort
        fx.dustPuff(hv(2, bedTopAt(-2.5), -2.5), t, w + .55, .35, { chips: false }); });   // head drops back: pillow puff
      TX.callout('HEAD = {r:50 kg}', t - W(9, 'head'), Le(9) - W(9, 'head') + .5, { style: 'tag', size: 56, anchor: head, offset: [-320, -140] });
      S.sfx('strain', Ls(9)); ws.forEach(w => S.sfx('mattress_creak', w + .55, -8));
      S.lights.focus(head); CAM(rig, Tm, ...ws.map(w => shk(t, w + .55, .005)), pk(t, ws[2], -4)); return { focus: head };
    };
  });
  const tSnap = gap(9) + .25, tLand = tSnap + .5, tCmp = W(10, 'now') - .1;
  add(gap(9), 'S06c bed snaps', 'interiorWarm', d => {
    // P5: wider 3/4 that keeps the whole bed + landing spot in frame, crane drops with Zed
    const rig = S.keys([[0, { pos: h(5.0, 5.6, 2.2), look: h(2.0, 3.85, -1.9), fov: 46 }], [tLand - gap(9), { pos: h(4.7, 5.0, 1.7), look: h(2.0, 3.6, -1.4), fov: 44 }], [d + .3, { pos: h(4.5, 4.8, 1.5), look: h(2.0, 3.55, -1.3), fov: 42 }]]);
    return (Tm, t) => {
      const brk = seg(t, tSnap, tSnap + .25);
      H.set({ time: 'morning', view: 'cutaway+roof', bedSag: 1, bedBreak: brk, floorCrack: seg(t, tLand, tLand + .15) });
      S.use('H', t);
      const k = seg(t, tSnap + .1, tLand), fallen = t >= tLand, ant = seg(t, gap(9), tSnap + .1);
      const pBed = [2, bedTopAt(-2.7) - .04, -1.95], pFloor = [2, FU, -.2];
      const zz = L(pBed[2], pFloor[2], 1 - Math.pow(1 - k, 1.6)) + .12 * Math.sin(PI * .5 * ant) * (1 - k), yy = L(pBed[1], pFloor[1], Math.pow(k, 3.2)) - .05 * Math.sin(PI * ant) * (1 - k) + .42 * Math.sin(PI * Math.min(1, k * 1.25)) * (1 - k);
      const r = zed.pose({ pos: h(2, yy, zz), pose: 'lie_back', eyes: fallen ? 'squeeze' : 'wide', expr: fallen ? 'pain' : 'panic', sag: 1, dense: .6, mouth: fallen ? 'X' : 'O',
        hit: [tLand], hitAmp: 1.4, ones: t < tLand + .3 }, t);
      if (!fallen) { zed.root.rotation.x = -.12 * Math.sin(PI * .5 * ant) * (1 - k) + .45 * Math.sin(PI * k) * (1 - k * .3); zed.root.updateMatrixWorld(true); }
      const head = r.head.clone();
      if (fallen) zshadow(h(2, FU, -.95), 1.3, { sz: 2.2 });
      const g = hv(2, FU, -1.1);
      fx.dustPuff(g, t, tLand, 1.6); fx.shockLines(g, t, tLand, { size: 1.2 }); fx.floorCracks(g, t, tLand, { size: 1.3 });
      fx.plasterFall(hv(2.4, 6.05, -1), t, tLand + .05, { floorY: FU, count: 7 });
      if (!fallen) fx.speedLines([0, -1], t, seg(t, tSnap + .1, tLand));
      fx.dustPuff(hv(2, FU, -2.2), t, tLand + .03, .9); fx.dustPuff(hv(2.7, FU, -1.0), t, tLand + .06, .7); fx.plasterFall(hv(2.2, bedTopAt(-2) - .2, -1.6), t, tSnap, { floorY: FU, count: 6, spread: .5, size: .7, color: '#c08a4a' });
      fx.shockLines(g, t, tLand + .02, { size: 2.0, up: .15, burst: false, rays: false });
      impactFrame(t, tLand, head);
      if (t > tLand) TX.callout('1 m FALL', t - tLand, d - (tLand - gap(9)), { style: 'white', size: 80, at: [.3, .84], in: 'slam' });
      S.flash(t, [tLand]); S.sfx('wood_creak', tSnap - .1); S.sfx('floor_break', tSnap); S.sfx('body_fall', tLand); S.sfx('impact_boom', tLand); S.sfx('thud_heavy', tLand);
      S.lights.focus(head); CAM(rig, Tm, shk(t, tLand, .032, .2), whipOut(Tm, d, 1, .16, .35)); return { focus: head };
    };
  });
  // P5: "A one-metre fall now feels like ten. Ouch." — studio: crash-test dummy drops 10 m at 1G from a tower while Zed drops
  // 1 m at 10G off a crate; both hit the floor at the same instant with the same splat. Crane-down tracks the dummy.
  add(tCmp, 'S06c2 1m vs 10m', 'interiorWarm', d => {
    const A = (x, y, z) => ST.at(x, y, z - 14);
    const a0 = .1, tl = a0 + Math.sqrt(2 * 10 / 9.8), az = tl - Math.sqrt(2 * 1 / 98), tLd = tCmp + tl, tOu = W(10, 'Ouch');
    const dY = a => a < a0 ? 10.12 : a < tl ? 10.12 - .5 * 9.8 * (a - a0) ** 2 * (10.12 / 10) : 0;
    const rig = T0 => { const y = dY(T0), p = SS(S.clamp(1 - y / 10.12)), q = SS(seg(T0, tl, d + .3));
      return R.state([ST.O.x + L(.9, .3, p), Math.max(1.75, y + .9) - .15 * q, ST.O.z - 14 + L(7.0, 7.6, p) - .9 * q],
        [L(1.8, .45, p) + ST.O.x, Math.max(.75, y - .2), ST.O.z - 14], L(46, 44, p) - 2 * q); };
    return (Tm, t) => {
      useStage('fall', t);
      const y = dY(Tm), fk = S.clamp((Tm - a0) / (tl - a0)), la = t - tLd;
      ST.dummy({ y: Math.max(0, y) + (Tm >= tl ? .18 : 0), rot: -PI / 2 * SS(fk) * (Tm < tl ? 1 : 1), arms: Tm > a0 && Tm < tl ? 1 : .2, t, squash: Tm >= tl ? .8 * bounce(la, 14, 6) : 0, pop: t > tOu ? spring(t - tOu, 16, 5) : 0, z: .3 * fk });
      // Zed on the crate: trembling, then steps off and drops at 10 g (stiff, face down)
      const zf = S.clamp((Tm - az) / (tl - az)), zy = Tm < az ? 1 : Tm < tl ? 1 - .5 * 98 * (Tm - az) ** 2 : 0;
      const bp = ST.anchors.blockBase;
      const r = zed.pose({ pos: [bp.x, Math.max(0, zy), bp.z + .45 + .25 * zf], rotY: 0, pose: Tm < az - .25 ? 'knees_buckle' : 'stiff_fall', buckle: .5, fallA: PI / 2 * Math.min(1, Math.max(0, (Tm - az + .25) / (tl - az + .25)) ** 2), fallDir: 1,
        sag: .7, dense: .4, tremble: Tm < az ? .7 : 0, sweat: .8, eyes: Tm < tl ? 'wide' : 'squeeze', expr: Tm < tl ? 'panic' : 'pain', mouth: Tm < tl ? 'O' : 'X', hit: tLd, hitAmp: 1.3, ones: Tm > az - .3 }, t);
      zshadow([bp.x, 0, bp.z + 1.1], 1.2, { lift: Math.max(0, zy), sz: 2 });
      const head = r.head.clone();
      const gD = V(...A(2.2, 0, .8)), gZ = V(...A(-1.4, 0, 1.4));
      for (const gp of [gD, gZ]) { fx.dustPuff(gp, t, tLd, 1.3); fx.shockLines(gp, t, tLd, { size: 1.1 }); fx.floorCracks(gp, t, tLd, { size: 1.1, seed: gp === gD ? 2 : 4 }); fx.plasterFall(gp.clone().add(V(0, .4, 0)), t, tLd, { floorY: 0, count: 4, size: .6, color: '#5d47b8' }); }
      if (Tm > a0 && Tm < tl) fx.speedLines([0, -1], t, .8);
      impactFrame(t, tLd, V(...A(.4, .6, 1)), { clear: .2 });
      TX.callout('10 m  ·  {c:1G}', Tm - .05, tl + .2, { anchor: V(...A(2.2, 10.6, 0)), style: 'tag', size: 50, offset: [-300, -40] });
      TX.callout('1 m  ·  {r:10G}', Tm - (az - .7), d - (az - .7), { anchor: V(...A(-1.4, 1.05, 0)), style: 'tag', size: 50, offset: [-260, -170] });
      if (t > tLd) TX.callout('SAME {r:SPLAT}', t - tLd, d - tl, { in: 'slam', size: 110, at: [.5, .2] });
      if (t > tOu) TX.callout('OUCH', t - tOu, Le(10) - tOu + .5, { style: 'red', size: 90, at: [.72, .5], in: 'pop', hold: 'shake' });
      S.flash(t, [tLd]); S.sfx('whoosh', tCmp + a0); S.sfx('whoosh', tCmp + az, -4); S.sfx('impact_boom', tLd); S.sfx('body_fall', tLd); S.sfx('thud_heavy', tLd); S.sfx('ui_blip', tOu, -4);
      const c = V(...A(.4, Math.max(1, y), 0)); S.lights.focus(c);
      CAM(rig, Tm, whipIn(Tm, 1, .2, .35), shk(t, tLd, .028, .2), pk(t, tOu, -3)); return { focus: Tm > tl ? head : c, fx: NOFOG };
    };
  });
  add(gap(10), 'S06d valves', 'interiorWarm', d => {
    const c = bpos, rig = S.orbit({ c, r: [2.0, 1.45], a0: .85, a1: .05, h0: .5, h1: .38, t0: 0, t1: d + .3, fov: 38, look: [0, .32, 0] });
    return (Tm, t) => {
      S.use('V', t);
      body.pose({ pos: c, rotY: .3, panic: t < W(11, 'felt'), sweat: 1, eyes: 'wide', brow: 'angry', mouth: cue.mouth(t, 'body', 'W'), hit: gap(10) + .1, gT: Tm }, t);
      const hd = V(c[0], .35, c[2]);
      fx.shockLines(V(c[0], 0, c[2]), t, gap(10) + .1, { size: .7 }); fx.dustPuff(V(c[0], 0, c[2]), t, gap(10) + .1, .6, { color: '#ff8aa0' });
      impactFrame(t, gap(10) + .1, hd);
      TX.callout('{p:VALVES!}', t - W(11, 'valves'), Le(11) - W(11, 'valves') + .5, { size: 110, at: [.5, .18], in: 'slam', hold: 'shake' });
      S.sfx('thud_heavy', gap(10) + .1, -4);
      S.lights.focus(hd); CAM(rig, Tm, shk(t, gap(10) + .1, .02), pk(t, W(11, 'valves'), -4)); return { focus: hd };
    };
  });

  // ===================== S07 (lines 12-15) stairs bump-bump-bump, Pete at the door, package through the porch =====================
  const bumps = [0, 1, 2].map(n => W(12, 'Bump', n));
  const s07b = bumps[0] - .55;
  add(gap(11), 'S07a ten-storey', 'interiorWarm', d => {
    // P6: dollhouse side view (left walls hidden): stairs diagonal, Zed at the top (upper third), ghost 10-storey tower
    // grows storey by storey beside the stairs = same height. Slow truck + push-in.
    const rig = S.keys([[0, { pos: h(-2.3, FU + 1.8, -1.2), look: h(-1.0, FU + .1, -3.1), fov: 50 }], [d + .3, { pos: h(-2.0, FU + 2.0, -1.45), look: h(-.95, FU + .2, -3.15), fov: 40 }]]);
    const tT = W(12, 'ten-storey'), tS = W(12, 'adventure');
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'cutaway' }); S.use('H', t);
      const xEdge = H.stepAt(13.6).x - 600 + .95, dMax = -0.2 - xEdge, dRaw = (t - gap(11)) * .27;
      const dist = dRaw < dMax - .25 ? dRaw : dMax - .25 * Math.exp(-(dRaw - (dMax - .25)) / .25), ph = crawlPh(dist, .4, .6);
      const x = -0.2 - dist;
      const r = zed.pose({ pos: h(x, FU, -3.2), rotY: -PI / 2, pose: 'crawl', phase: ph, eyes: 'wide', expr: 'panic', sag: .6, dense: .4, tremble: .1, sweat: .7, look: [.4, -.35] }, t);
      zshadow(h(x - .3, FU, -3.2), 1, { sx: 1.5 });
      const head = r.head.clone();
      fx.sweatDrops(head, t, gap(11) + .3, true, { floorY: FU, r: .3, count: 3, seed: 9 });
      const gk = SS(seg(t, tT - .5, tS + .4));
      PR.ghostTower(h(-3.6, FU + .02, -3.2), gk, { h: .55, w: 1.3, d: 1.1, alpha: 1, num: .32 });
      if (t > tT) TX.callout('14 STEPS × {r:10G} = {c:10 STOREYS}', t - tT, s07b - tT + .2, { style: 'tag', size: 54, at: [.3, .12] });
      for (let i = 0; i < 10; i++) S.sfx('counter_click', tT - .5 + (tS + .4 - tT + .5) * i / 10, -10);
      S.lights.focus(head); CAM(rig, Tm, pk(t, tS, -3), whipOut(Tm, d, -1, .16, .35)); return { focus: head, fx: { dof: { enabled: false } } };
    };
  });
  add(s07b, 'S07b bump bump bump', 'interiorWarm', d => {
    const idx = [13.6, 9, 5, 0], ts = [s07b, ...bumps];
    const at = t => { let i = 0; while (i < 2 && t > ts[i + 1]) i++; const u = seg(t, ts[i] + (i ? .12 : .25), ts[i + 1]); const f = L(idx[i], idx[i + 1], u * u * u);
      return { p: H.stepAt(f), lift: Math.sin(PI * Math.pow(u, .7)) * .14 * (1 - u * u), u }; };
    const recoil = t => bumps.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 11) * Math.sin((t - b) * 34) : 0), 0);
    const rig = T0 => { const f = L(13.6, 0, SS(seg(T0, -.2, d + .2))), p = H.stepAt(f);
      return S.R.state([600 - 9.6, p.y + .6, p.z + .9], [p.x, p.y + .4, p.z], L(34, 40, SS(seg(T0, 0, d)))); };
    return (Tm, t) => {
      const nh = bumps.filter(b => t >= b).length;
      H.set({ time: 'morning', view: 'cutaway', hide: ['leftG', 'leftU'], stairHits: [0, 5, 9, 14][nh] }); S.use('H', t);
      const a = at(t), p = a.p;
      const r = zed.pose({ pos: [p.x + .12, p.y + a.lift, p.z], rotY: -PI / 2, pose: 'sit', seatH: 0, eyes: 'squeeze', expr: 'pain', sag: .5, dense: .3, mouth: t > bumps[2] + .3 ? 'X' : 'O', hit: bumps, hitAmp: 1.6, ones: true, lean: .32 * recoil(t), look: [0, -.45 * recoil(t)] }, t);
      zshadow([p.x, p.y, p.z], .9, { lift: a.lift });
      const head = r.head.clone();
      bumps.forEach((b, n) => { const g = H.stepAt(idx[n + 1]); fx.dustPuff(g, t, b, .8); fx.shockLines(g, t, b, { size: .5 }); fx.floorCracks(g, t, b, { size: .45, seed: n + 1 });
        fx.plasterFall(g.clone().add(V(0, .3, 0)), t, b + .02, { floorY: g.y - .3, count: 3, size: .5, color: '#8a4a2a' });   // P5: splinters
        TX.callout('BUMP!', t - b, (n < 2 ? bumps[n + 1] : b + 1.2) - b, { style: ['yellow', 'orange', 'red'][n], size: 96 + 18 * n, at: [.3 + .2 * n, .2 + .05 * n], in: 'pop', out: 'fade' });
        impactFrame(t, b, head);
        fx.shockLines(g, t, b + .02, { size: .9, up: .1, burst: false, rays: false }); S.sfx('thud_heavy', b); S.sfx('bass_hit', b, -4); });
      fx.speedLines([-.8, -.6], t, a.u > .05 && a.u < .95 ? .8 : 0);
      S.lights.focus(head); CAM(rig, Tm, ...bumps.map((b, n) => shk(t, b, .018 + .006 * n))); return { focus: head };
    };
  });
  const zHall = { pos: h(-3.8, FG, 1.05), rotY: 0, pose: 'lie_front' };
  const pPorch = h(-3.75, FG, 4.75);
  add(gap(12), 'S07c package for zed', 'interiorWarm', d => {
    // P5: low dolly along the floor past Zed (foreground parallax) toward the door, rising to show Pete full body
    const rig = S.keys([[0, { pos: h(-2.0, FG + 2.0, -.4), look: h(-3.9, FG + .7, 3.6), fov: 46 }], [d + .3, { pos: h(-2.2, FG + 1.85, 0), look: h(-3.9, FG + .9, 4.0), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', door: SS(seg(t, gap(12) + .1, gap(12) + .8)), stairHits: 14 }); S.use('H', t);
      const rzH = zed.pose(Object.assign({}, zHall, { eyes: 'half', expr: 'pain', sag: .8, dense: .5 }), t);
      zshadow(h(-3.8, FG, 2.2), 1, { sz: 2 });
      pete.pose({ pos: pPorch, rotY: PI, pose: 'offer', mouth: cue.mouth(t, 'pete', 'W'), expr: 'happy', sag: .35, tremble: .5, sweat: .6, boxDamage: 0, lookAt: rzH.head.clone() }, t);
      if (t > W(13, 'Sign')) TX.callout('SIGN HERE', t - W(13, 'Sign'), Le(13) - W(13, 'Sign') + .6, { style: 'tag', size: 52, anchor: pete.anchors.hold.getWorldPosition(V(0, 0, 0)).add(V(0, -.12, .12)), offset: [300, -60] });
      MG.whip(t - gap(13), { dir: -1 });
      S.sfx('door_open', gap(12) + .1);
      const c = hv(-3.8, FG + 1.2, 3.8); S.lights.focus(c); CAM(rig, Tm); return { focus: c };
    };
  });
  add(gap(13), "S07d can't lift pen", 'interiorWarm', d => {
    // P5: wider — Zed full body on the floor + Pete in the doorway; slow arc above/right of Zed, push-in on "pen"
    const rig = S.keys([[0, { pos: h(-2.3, FG + 2.0, -.2), look: h(-3.8, FG + .4, 2.6), fov: 46 }], [d * .6, { pos: h(-2.2, FG + 1.9, 0), look: h(-3.85, FG + .55, 3.0), fov: 46 }],
      [d + .3, { pos: h(-2.1, FG + 1.75, .1), look: h(-3.9, FG + .85, 3.9), fov: 46 }]]);
    const ws = ["Can't", 'lift', 'pen'].map(w => W(14, w));
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', door: 1, stairHits: 14 }); S.use('H', t);
      MG.whip(Tm, { dir: -1 });
      let up = 0; for (const w of ws) up = Math.max(up, strainBump(t - w + .1, .9));
      const r = zed.pose(Object.assign({}, zHall, { eyes: 'squeeze', expr: 'pain', sag: .8, dense: .5, mouth: cue.mouth(t, 'zed', 'X'), tremble: .5 + .5 * up, sweat: 1,
        handR: { p: [.28, .06 + .1 * up, .5 + .12 * up], f: 'g', k: 1 } }), t);
      zshadow(h(-3.8, FG, 2.2), 1, { sz: 2 });
      const head = r.head.clone();
      pete.pose({ pos: pPorch, rotY: PI, pose: 'offer', mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy', sag: .35, tremble: .5, sweat: .6, lookAt: head.clone() }, t);
      fx.sweatDrops(head, t, Ls(14), true, { floorY: FG, r: .3, count: 3 });
      ws.forEach((w, i) => fx.shockLines(head, t, w, { size: .3 + .05 * i, up: 0, burst: true, rays: true, color: '#ff5a3a' }));
      if (t > W(14, 'pen')) TX.callout('PEN = {r:200 g}', t - W(14, 'pen'), Le(14) - W(14, 'pen') + .5, { style: 'tag', size: 54, at: [.72, .18] });
      S.sfx('strain', Ls(14), -4);
      S.lights.focus(head); CAM(rig, Tm, whipIn(Tm, -1, .2, .3), pk(t, W(14, 'pen'), -4)); return { focus: head };
    };
  });
  const tDrop = W(15, 'leave') - .05, tCrash = tDrop + .28;
  add(gap(14), 'S07e leave it', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: h(-.6, 1.6, 11.2), look: h(-3.7, 1.4, 4.6), fov: 40 }], [d + .3, { pos: h(-2.0, 1.0, 9.2), look: h(-3.8, .95, 4.6), fov: 40 }]]);
    const box = pete.props.box, q = new THREE.Quaternion(), wp = V(0, 0, 0);
    return (Tm, t) => {
      const hole = seg(t, tCrash, tCrash + .12);
      H.set({ time: 'morning', view: 'exterior', door: 1, porchHole: hole }); S.use('H', t);
      const dropped = t >= tDrop;
      pete.pose({ pos: pPorch, rotY: PI - .5, from: 'offer', to: 'shrug', t0: tDrop, dur: .35, mouth: cue.mouth(t, 'pete', 'W'), expr: t > tCrash + .1 ? 'surprised' : 'happy', sag: .35, tremble: .4,
        box: dropped ? 'free' : 'auto', hit: tCrash }, t);
      if (dropped) {
        const ph = H.anchors.porchHole, k = t - tDrop, y = FG + .95 - .5 * 98 * k * k;
        wp.set(ph.x, Math.max(y, ph.y - .6), ph.z); box.visible = y > ph.y - .55;
        pete.rig.torso.updateWorldMatrix(true, false); box.position.copy(pete.rig.torso.worldToLocal(wp.clone()));
        pete.rig.torso.getWorldQuaternion(q); box.quaternion.copy(q.invert()); box.scale.set(1, 1, 1);
        if (y > ph.y) fx.speedLines([0, -1], t, .7);
      }
      const P0 = H.anchors.porchHole;
      fx.dustPuff(P0, t, tCrash, 1.3); fx.shockLines(P0, t, tCrash, { size: .8 });
      fx.plasterFall(P0.clone().add(V(0, .5, 0)), t, tCrash + .01, { floorY: P0.y - .4, count: 6, size: .7, color: '#b07a4a' });   // P5: plank splinters
      impactFrame(t, tCrash, P0);
      if (t > tCrash) TX.callout('FRAGILE', t - tCrash, d - (tCrash - gap(14)), { style: 'stamp', in: 'stamp', size: 120, at: [.27, .25], tilt: [0, 0, 10] });
      S.sfx('floor_break', tCrash); S.sfx('plate_crack', tCrash + .05); S.sfx('thud_heavy', tCrash); fx.shockLines(P0, t, tCrash + .02, { size: 1.5, up: .1, burst: false, rays: false }); fx.floorCracks(P0, t, tCrash, { size: .8, seed: 1 });
      const c = hv(-3.8, 1.2, 4.6); S.lights.focus(c); CAM(rig, Tm, shk(t, tCrash, .026, .18), pk(t, tCrash, -5)); return { focus: c };
    };
  });

  // ===================== S08 (lines 16-18) kitchen: WEEK 1, eating is cardio, Body union, Mom flips =====================
  const wf = H.anchors.waffle, zK = { pos: [wf.x + 1.05, FG, wf.z + .05], rotY: -PI / 2 };
  const s08b = W(16, 'Pizza') - .2;
  add(gap(15), 'S08a week one', 'interiorWarm', d => {
    const rig = S.keys([[0, { pos: h(-.8, FG + 1.9, 3.7), look: h(1.6, FG + .4, 1.0), fov: 48 }], [d + .3, { pos: h(-.3, FG + 1.1, 3.3), look: h(1.4, FG + .45, 1.3), fov: 44 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const dist = .9 * SS(seg(t, gap(15), s08b + .2)), ph = crawlPh(dist, .4, .5), x = zK.pos[0] + .9 - dist, zz = zK.pos[2] + .95 * (1 - SS(dist / .9));
      const r = zed.pose({ pos: [x, FG, zz], rotY: zK.rotY - .5 * (1 - SS(dist / .9)) * 0, pose: 'crawl', phase: ph, eyes: 'half', expr: 'determined', sag: .5, dense: .4, tremble: .08, sweat: .6 }, t);
      zshadow([x - .3, FG, zz], 1.2, { sx: 1.8 });
      const sf = H.anchors.stoveFront;
      mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: PI, pose: 'cook', sag: .25, expr: 'happy' }, t);
      const head = r.head.clone();
      fx.sweatDrops(head, t, gap(15) + .4, true, { floorY: FG, r: .3, count: 3, seed: 11 });
      TX.callout('WEEK 1', Tm - .1, d, { in: 'whip', at: [.05, .12], align: 'left', size: 104 });
      if (t > W(16, 'cardio')) TX.callout('EATING = {r:CARDIO}', t - W(16, 'cardio'), s08b - W(16, 'cardio') + .2, { style: 'white', size: 76, at: [.62, .86], in: 'pop' });
      S.lights.focus(head); CAM(rig, Tm, whipOut(Tm, d, 1, .16, .3)); return { focus: head };
    };
  });
  add(s08b, 'S08b pizza + glass', 'interiorWarm', d => {
    // P5: comparison — pizza slice balances a 1 kg dumbbell, the glass a 2.5 kg one (split MG), 3D: Zed in front-3/4 from the room side
    const tG = W(16, 'Glass') - .1, lG = tG - s08b;
    const rig = S.glide({ p: [zK.pos[0], FG + .55, zK.pos[2]], dist: 2.9, yaw: .78, dy: .45, screen: [.25, .55], fov: 42 }, { dist: 2.4, yaw: .62, dy: .25, fov: 40 }, 0, d + .3);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const glass = t > tG, k = seg(t, tG + .2, tG + 1.4);
      const r = zed.pose({ pos: zK.pos, rotY: .45, pose: glass ? { kneel: .5, drink_tilt: .5 } : { kneel: .5, hold_two_hands: .5 }, drink: k * .6, prop: glass ? 'glass' : 'pizza', droop: 1.2, eyes: 'squeeze', expr: 'pain',
        sag: .6, dense: .4, tremble: 1, sweat: 1, mouth: 'X', hit: tG + .05, hitAmp: .5 }, t);
      zshadow(zK.pos, 1);
      const head = r.head.clone();
      fx.sweatDrops(head, t, s08b + .2, true, { floorY: FG, r: .3, count: 4, seed: 4 });
      strainGlow(head, t, s08b + .2, Le(16), { size: .3, per: .5 });
      if (!glass) MG.kgScale(Tm - .1, lG + .1, { layout: 'split', side: 'right', left: 'pizza', right: 'dumbbell', rightKg: 1, from: .1, to: 1, dec: 1, a: .3, b: 1.1, badge: 'SAME!', title: 'PIZZA SLICE' });
      else MG.kgScale(t - tG, Le(16) - tG + .6, { layout: 'split', side: 'right', left: 'glass', right: 'dumbbell', rightKg: 2.5, from: .25, to: 2.5, dec: 1, a: .35, b: 1.3, badge: 'SAME!', title: 'GLASS OF WATER', trans: 'cut' });
      if (t > W(16, 'One')) TX.callout(glass ? 'GLASS = {r:2.5 kg}' : 'PIZZA = {r:1 kg}', glass ? t - W(16, 'Two') : t - W(16, 'One'), glass ? Le(16) - W(16, 'Two') + .3 : tG - W(16, 'One'), { style: 'yellow', size: 72, at: [.25, .86], in: 'slam' });
      S.sfx('strain', s08b + .3, -6); S.sfx('ui_blip', tG);
      S.lights.focus(head); CAM(rig, Tm, pk(t, W(16, 'One'), -3), pk(t, W(16, 'Two'), -3)); return { focus: head };
    };
  });
  add(gap(16), 'S08c union', 'interiorWarm', d => {
    // P6: low hero angle from the front-right, Body presses a GIANT waffle overhead (strains, wobbles, sinks on "union")
    const c = bpos, tW = W(17, 'waffle'), tU0 = W(17, 'union');
    const rig = S.keys([[0, { pos: [c[0] + 1.9, .12, c[2] + 2.3], look: [c[0], .62, c[2]], fov: 44 }], [d + .3, { pos: [c[0] + .9, .2, c[2] + 1.9], look: [c[0], .66, c[2]], fov: 42 }]]);
    return (Tm, t) => {
      S.use('V', t); VS.alarm(t > tU0 ? 1 : 0, t);
      const up = spring(t - (gap(16) + .1), 9, 4.5), sink = t > tU0 ? .12 * SS(seg(t, tU0, tU0 + .25)) - .04 * bounce(t - tU0 - .25) : 0, wob = .06 * Math.sin(t * 9) * up;
      body.pose({ pos: c, rotY: .35, flex: true, muscular: .35 + .3 * up, sweat: 1, eyes: t > tU0 ? 'wide' : 'half', brow: 'worried', mouth: cue.mouth(t, 'body', 'O'), bob: .15, gT: Tm, lean: wob * .5 }, t);
      PR.waffle([c[0] + .05, .62 + .22 * up - sink, c[2]], .5, 1.05, .5 + wob);
      const hd = V(c[0], .35, c[2]);
      fx.contactShadow([c[0], 0, c[2]], 1.2);
      if (t > tU0) fx.dustPuff([c[0], 0, c[2]], t, tU0 + .1, .6, { color: '#ff8aa0' });
      strainGlow(hd, t, gap(16) + .2, W(17, 'union'), { size: .25, per: .45 });
      TX.callout('WAFFLE = {r:1.5 kg}', t - tW, tU0 - tW, { anchor: V(c[0] + .45, .95, c[2]), style: 'tag', size: 54, offset: [-380, -120] });
      let hit = 0; if (t > W(17, 'union')) hit = TX.callout('UNION!', t - W(17, 'union'), Le(17) - W(17, 'union') + .6, { style: 'red', size: 130, at: [.68, .22], in: 'stamp', hold: 'shake' }).hit || 0;
      const tU = W(17, 'union') + hit; impactFrame(t, tU, hd); S.sfx('thud_heavy', tU, -4);
      S.lights.focus(hd); CAM(rig, Tm, shk(t, tU, .014), pk(t, tU, -4)); return { focus: hd };
    };
  });
  const f1 = W(18, 'Eat') - .1, f2 = W(18, 'Some') - .05, s08e = W(18, 'Well') - .1;
  const momP = () => { const sf = H.anchors.stoveFront; return [sf.x, sf.y, sf.z + .1]; };
  add(gap(17), 'S08d mom flips', 'interiorWarm', d => {
    // P6: medium shot on Mom facing camera, pancake flip on "Eat up", slow dolly-in
    const rig = S.keys([[0, { pos: h(3.6, FG + 1.5, -.6), look: h(2.0, FG + 1.15, -2.75), fov: 40 }], [d + .3, { pos: h(3.3, FG + 1.45, -1.0), look: h(2.0, FG + 1.15, -2.75), fov: 38 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      const r = mom.pose({ pos: momP(), rotY: -.42, pose: 'flip', flipT0: f1, flipH: .55, mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: 'open', sag: .2 }, t);
      const c = r.head.clone().add(V(0, -.35, 0));
      if (t > W(18, 'rush')) TX.callout('"No rush!"', t - W(18, 'rush'), s08e - W(18, 'rush') + .2, { style: 'pink', size: 64, at: [.7, .2], in: 'pop' });
      S.lights.focus(c); CAM(rig, Tm, pk(t, f1 + .3, -2.5)); return { focus: r.head.clone() };
    };
  });
  add(s08e, 'S08e low angle zed', 'interiorWarm', d => {
    // P6: floor-level low angle on Zed crawling at the waffle; Mom's second (huge) flip in the background
    const zp = [wf.x + .62, FG, wf.z + .05];
    const rig = S.keys([[0, { pos: h(-.5, FG + .2, 3.0), look: h(1.2, FG + .55, .4), fov: 44 }], [d + .3, { pos: h(-.25, FG + .28, 2.6), look: h(1.25, FG + .75, .2), fov: 40 }]]);
    return (Tm, t) => {
      H.set({ time: 'morning', view: 'auto', kitchenSag: .6 }); S.use('H', t);
      mom.pose({ pos: momP(), rotY: -.42, pose: 'flip', flipT0: f2, flipH: 1.1, mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: 'happy', sag: .2 }, t);
      const zr = zed.pose({ pos: zp, rotY: -PI / 2, pose: 'crawl', phase: .15 * Math.sin(t * 2), eyes: 'half', expr: 'pain', sag: .6, dense: .4, tremble: .6, sweat: .8, look: [-.5 * SS(seg(t, f2, f2 + .4)), -.15] }, t);
      zshadow([wf.x + .4, FG, wf.z + .05], 1, { sx: 1.5 });
      const head = zr.head.clone();
      fx.sweatDrops(head, t, s08e + .1, true, { floorY: FG, r: .3, count: 3, seed: 13 });
      if (t > W(18, 'rush', 1)) TX.callout('SOME {r:RUSH}', t - W(18, 'rush', 1), Le(18) - W(18, 'rush', 1) + .8, { style: 'white', size: 80, at: [.24, .2], in: 'pop', hold: 'shake' });
      S.lights.focus(head); CAM(rig, Tm, pk(t, W(18, 'rush', 1), -3)); return { focus: head };
    };
  });

  // ---------- finalize: durations from the next start (last shot runs to gap(18) = ACT2 start) ----------
  shots.sort((a, b) => a.start - b.start);
  return shots.map((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : gap(18); const fn = s.make(end - s.start);
    return { start: s.start, name: s.name, fx: s.fx, fn }; });
}
