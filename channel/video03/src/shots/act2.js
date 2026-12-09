import upgradeVoid from '../sets/inside.js';   // P1: real inside-Zed set for Body cutaways
// ACT 2 — S09..S15 (VO lines 19-33) — OWNER: ACT2. Contract: build(S) -> [ { start, name, fx, fn(T, t) } ].
// All times from S.Ls / S.Le / S.W / S.We / S.gap (vo_lines.json + words.json). Act 2 runs from S.gap(18) to S.gap(33) (ACT3).
// Continuity in: kitchen WEEK 1 (act1). Continuity out (S15 end): park outdoor gym, day, YEAR 1, Zed super strong (thick legs),
// town g10 = 1 everywhere; the school bus + one yellow car are only borrowed inside S15 (restored every frame).
// Local extras owned here (all hidden / restored by wrapping S.fx.reset, so nothing leaks into other shots):
//   cup (coffee in Zed's left fist), birds (2 songbirds + 1 pigeon), sled (+ 3 ropes), sparkles (pooled star sprites),
//   bark legs (Zed's leg material swap), thick legs (leg bone x/z scale after pose; legIK resets it on every pose),
//   borrowed town car (T.cars[2]) + bus (T.bus) transforms.
export default function build(S) {
  upgradeVoid(S);
  const { V, sets: { H, T, V: VS }, chars: { zed, body, pete, brock, plum, biscuit, crowd }, fx, cue, THREE, core } = S;
  const TX = fx.text, MG = fx.mg, PI = Math.PI;
  const { Ls, Le, W, We, gap, seg, SS, L, L3, clamp } = S;
  const h = (x, y, z) => [600 + x, y, -15 + z], hv = (x, y, z) => V(600 + x, y, -15 + z);   // house-local -> world
  const tw = (x, y, z) => [600 + x, y, z], tv = (x, y, z) => V(600 + x, y, z);               // town-local -> world
  const RY = -.12, SW = .02, FG = .45;                                                       // road / sidewalk / porch floor y
  const zshadow = (p, s = 1, o) => fx.contactShadow(p, s, o);
  const A3 = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
  const out3 = x => 1 - Math.pow(1 - clamp(x), 3);

  // ======================= local props =======================
  const TM = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, emissive: c, emissiveIntensity: .32 }, o));
  const mk = (geo, mat, par, p = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; par.add(m); return m; };
  const extras = [];
  // coffee cup (Zed, S12-S14): paper cup with teal sleeve + white lid, child of Zed's left fist
  const cup = new THREE.Group(); zed.anchors.handL.add(cup); extras.push(cup);
  { mk(new THREE.CylinderGeometry(.06, .045, .16, 16), TM('#f4efe6'), cup, [0, .03, 0]); mk(new THREE.CylinderGeometry(.062, .058, .06, 16), TM('#2ab8a8'), cup, [0, .03, 0]);
    mk(new THREE.CylinderGeometry(.064, .064, .02, 16), TM('#ffffff'), cup, [0, .12, 0]); mk(new THREE.CylinderGeometry(.03, .045, .025, 12), TM('#ffffff'), cup, [0, .14, 0]); }
  cup.scale.setScalar(1.25);
  // birds: round toon songbirds (2) + a grey pigeon. bird.set(pos, rotY, flap 0..1, t, bob 0..1)
  const mkBird = (col, belly, big) => { const g = new THREE.Group(), s = big ? 1.35 : 1; core.scene.add(g); extras.push(g);
    mk(new THREE.SphereGeometry(.1, 14, 10), TM(col), g, [0, .1 * s, 0], [.9 * s, .8 * s, 1.15 * s]);
    mk(new THREE.SphereGeometry(.085, 12, 8), TM(belly), g, [0, .085 * s, .03 * s], [.85 * s, .7 * s, .9 * s]);
    const hd = new THREE.Group(); hd.position.set(0, .19 * s, .07 * s); g.add(hd);
    mk(new THREE.SphereGeometry(.065, 12, 10), TM(col), hd, [0, 0, 0], [s, s, s]);
    if (big) mk(new THREE.TorusGeometry(.055, .018, 6, 14), TM('#4ac0a0'), hd, [0, -.05 * s, -.005], [s, s, s]).rotation.x = PI / 2;
    mk(new THREE.ConeGeometry(.022, .07, 8), TM('#ffb020'), hd, [0, -.005, .085 * s], [s, s, s]).rotation.x = PI / 2;
    for (const sx of [-1, 1]) { mk(new THREE.SphereGeometry(.018, 8, 6), TM('#ffffff'), hd, [sx * .035 * s, .018 * s, .05 * s]);
      mk(new THREE.SphereGeometry(.011, 8, 6), TM('#150c08'), hd, [sx * .039 * s, .02 * s, .064 * s]); }
    const wings = [-1, 1].map(sx => { const w = new THREE.Group(); w.position.set(sx * .075 * s, .13 * s, 0); g.add(w);
      mk(new THREE.SphereGeometry(.07, 10, 6), TM(col), w, [sx * .05 * s, 0, -.01], [1.1 * s, .3 * s, .8 * s]); return w; });
    mk(new THREE.ConeGeometry(.05, .12, 6), TM(col), g, [0, .12 * s, -.14 * s], [s, .4 * s, s]).rotation.x = -PI / 2 - .4;
    for (const sx of [-1, 1]) mk(new THREE.CylinderGeometry(.008, .008, .06, 5), TM('#ff9a20'), g, [sx * .03 * s, .02, 0]);
    g.visible = false;
    return { g, hd, set(p, ry, flap, t, bob = 0) { g.visible = true; g.position.set(...A3(p)); g.rotation.set(0, ry, 0);
      const f = flap * Math.sin(Math.floor(t * 24) / 24 * 50); wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (flap * .9 + f * .9); });
      hd.rotation.set(bob * Math.sin(Math.floor(t * 12) / 12 * 9) * .35, bob * Math.sin(t * 3) * .5, 0); } }; };
  const birds = [mkBird('#ff7a3a', '#ffe0a0'), mkBird('#3a9aff', '#e8f4ff')], pigeon = mkBird('#c4c8d8', '#eef0f8', true);
  // sled (S14): wooden deck on red runners + 3 ropes
  const sled = new THREE.Group(); core.scene.add(sled); extras.push(sled);
  { const wd = TM('#c88a4a'); for (let i = 0; i < 5; i++) mk(new THREE.BoxGeometry(.9, .04, .2), wd, sled, [0, .2, -.44 + i * .22]);
    for (const sx of [-1, 1]) { mk(new THREE.BoxGeometry(.06, .06, 1.25), TM('#e83a3a'), sled, [sx * .38, .03, 0]);
      const cv = mk(new THREE.TorusGeometry(.12, .03, 6, 10, PI / 2), TM('#e83a3a'), sled, [sx * .38, .15, .62]); cv.rotation.y = PI / 2;
      for (const z of [-.4, .3]) mk(new THREE.BoxGeometry(.05, .14, .05), TM('#b03030'), sled, [sx * .38, .11, z]); } }
  const ropeM = TM('#e8d8a0'), ropes = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1, 5), ropeM); core.scene.add(m); extras.push(m); return m; });
  const stick = (m, a, b) => { const pa = V(...A3(a)), pb = V(...A3(b)), d = pb.clone().sub(pa); m.visible = true; m.position.copy(pa).add(pb).multiplyScalar(.5);
    m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  // sparkles: pooled additive 4-point star sprites. sparkles(pos, t, t0, {n, r, life, color, size, rise, loop, seed})
  const starTex = core.canvasTex(128, 128, (g, w, hh) => { const c = w / 2; const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.18, 'rgba(255,255,220,.6)'); gr.addColorStop(1, 'rgba(255,255,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(c, 2); g.quadraticCurveTo(c + 6, c - 6, w - 2, c); g.quadraticCurveTo(c + 6, c + 6, c, hh - 2); g.quadraticCurveTo(c - 6, c + 6, 2, c); g.quadraticCurveTo(c - 6, c - 6, c, 2); g.fill(); });
  const SP = []; for (let i = 0; i < 48; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: '#fff2a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.userData.noOutline = true; m.userData.outline = false; m.visible = false; core.scene.add(m); SP.push(m); }
  let spN = 0;
  const sparkles = (pos, t, t0, o = {}) => { const n = o.n || 8, life = o.life || 1.1, r = o.r || .5, P0 = V(...A3(pos));
    for (let i = 0; i < n; i++) { const st = t0 + (o.loop ? ((i / n) * life) : 0); let a = t - st; if (o.loop) { if (t < t0) continue; a = ((a % life) + life) % life; } if (a < 0 || a > life || spN >= SP.length) continue;
      const m = SP[spN++], hh = core.hash(i * 7.3 + (o.seed || 0)), th = hh * PI * 2, ph = core.hash(i * 3.1 + 1 + (o.seed || 0)) * PI - PI / 2, k = a / life;
      const rr = r * (.35 + .65 * out3(k * 2)); m.visible = true;
      m.position.set(P0.x + Math.cos(th) * Math.cos(ph) * rr, P0.y + Math.sin(ph) * rr * .7 + (o.rise ?? .25) * k, P0.z + Math.sin(th) * Math.cos(ph) * rr);
      const tw2 = Math.floor(t * 12) % 2 ? 1 : .75, sz = (o.size || .22) * Math.sin(PI * Math.min(1, k * 1.4)) * tw2 * (.6 + .6 * core.hash(i + 9));
      m.scale.set(sz, sz, 1); m.material.color.set(o.color || '#fff2a0'); m.material.rotation = hh * 2; } };
  // bark legs
  const legM0 = zed.rig.legs.map(l => l.sm.material);
  const barkTex = core.canvasTex(128, 256, (g, w, hh) => { g.fillStyle = '#8a5a32'; g.fillRect(0, 0, w, hh);
    for (let i = 0; i < 26; i++) { const x = core.hash(i) * w; g.strokeStyle = i % 3 ? '#5a3418' : '#a87648'; g.lineWidth = 3 + core.hash(i + 4) * 5; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= hh; y += 32) g.lineTo(x + (core.hash(i * 13 + y) - .5) * 14, y); g.stroke(); }
    for (let i = 0; i < 5; i++) { g.strokeStyle = '#4a2a12'; g.lineWidth = 3; g.beginPath(); g.ellipse(core.hash(i + 30) * w, core.hash(i + 40) * hh, 7, 12, 0, 0, PI * 2); g.stroke(); } }, [3, 1]);
  const barkM = legM0.map(m => { const b = m.clone(); b.map = barkTex; b.color = new THREE.Color('#ffffff'); b.needsUpdate = true; return b; });
  const bark = on => zed.rig.legs.forEach((l, i) => { l.sm.material = on ? barkM[i] : legM0[i]; });
  // P2: bark grows in (left leg, right leg ~4 frames later), flickering on twos while it spreads, splinters + creak
  const barkGrow = (t, t0) => { const q = Math.floor((t - t0) * 12); zed.rig.legs.forEach((l, i) => { const a = t - t0 - i * .13; l.sm.material = a > .32 || (a > 0 && q % 2 === 0) ? barkM[i] : legM0[i]; });
    zed.rig.legs.forEach((l, i) => fx.dustPuff(l.sh.getWorldPosition(V(0, 0, 0)).setY(.05), t, t0 + i * .13, .35, { chips: true, color: '#b07a48', life: .7 })); S.sfx('wood_creak', t0); };
  const thick = k => zed.rig.legs.forEach(l => { for (const b of [l.th, l.sh]) { b.scale.x = k; b.scale.z = k; } });
  // borrowed town vehicles
  const car = T.cars[2], bus = T.bus;
  const keep = [car, bus].map(C => ({ C, p: C.g.position.clone(), r: C.g.rotation.clone() }));
  const placeV = (C, wp, ry) => { C.g.position.copy(C.g.parent.worldToLocal(wp.clone())); C.g.rotation.set(0, ry, 0); };   // world point -> parent-local
  const reset0 = fx.reset;
  fx.reset = (...a) => { for (const e of extras) e.visible = false; for (const m of SP) m.visible = false; spN = 0; bark(false);
    for (const k of keep) { k.C.g.position.copy(k.p); k.C.g.rotation.copy(k.r); } T.cars.forEach(C => C.wheels && C.wheels.forEach(([wg]) => { wg.rotation.z = 0; })); return reset0(...a); };

  // ======================= helpers =======================
  const shots = [];
  const add = (start, name, fxp, make) => shots.push({ start, name, fx: fxp, make });
  // Zed stroll: feet overrides on 'stand' (Zed's floor frame), ~.6 m per cycle
  const STRIDE = .6;
  const zwalk = (ph, amp = .15) => { const th = 2 * PI * ph, f = (sx, a) => ({ p: [sx * .09, .09 + .075 * Math.max(0, Math.cos(a)), amp * Math.sin(a)], plant: Math.cos(a) < 0 ? 1 : .2 });
    return { footL: f(-1, th), footR: f(1, th + PI), hipY: -.03 * Math.abs(Math.cos(th)) }; };
  const headOf = r => r.head.clone();
  // 10G street extras: crawlers inch along their facing direction, flat / strain people stay put
  // P2: de-synced NPC crawls — irrational phase offsets (≈6-18 frames apart) + per-person cadence; root speed follows cadence (no slide)
  const streetPeople = (t, t0, list) => list.map((q, i) => { const sp = .82 + .36 * ((i * .618 + .3) % 1), s = q.state === 'crawl' ? (q.v ?? .25) * sp : 0, ry = q.rotY ?? PI / 2;
    return { pos: [q.p[0] + 600 + Math.sin(ry) * s * (t - t0), q.p[1], q.p[2] + Math.cos(ry) * s * (t - t0)], rotY: ry, variant: q.var ?? i % 4, state: q.state, phase: ((i * 1.618 + .17 * i * i) % 1) * 1.7, speed: sp }; });
  const CROWD9 = [
    { p: [-9, SW, -4.6], state: 'crawl' }, { p: [-6.5, SW, -5.0], state: 'flat', rotY: PI / 2 }, { p: [-3.5, SW, -4.4], state: 'crawl', var: 2 }, { p: [9, SW, -4.7], state: 'crawl', var: 3 },
    { p: [12, SW, -5.0], state: 'flat', rotY: -PI / 2 }, { p: [-8, SW, 4.6], state: 'crawl', rotY: -PI / 2, var: 1 }, { p: [-2, SW, 4.9], state: 'flat', rotY: 0, var: 0 },
    { p: [1.5, SW, 4.5], state: 'crawl', var: 3, rotY: -PI / 2 }, { p: [8.5, SW, 4.7], state: 'strain', rotY: 0, var: 1 }, { p: [11, RY, 1.8], state: 'crawl', rotY: -PI / 2, var: 2 },
    { p: [-6, RY, 1.5], state: 'crawl', var: 0 }, { p: [-11, RY, -1.6], state: 'flat', rotY: PI / 2, var: 1 }, { p: [14.5, RY, -1.2], state: 'crawl', rotY: -PI / 2, var: 0 },
  ];

  // ===================== S09 (lines 19-22) street: everyone crawls, Brock "watch a pro" -> face plant on Biscuit =====================
  const bZ = .3, bX0 = 2.2;                                       // Brock crawl lane (road, +x)
  const tWatch = W(19, 'Watch'), tPlant = W(19, 'pro') + .25;
  const brockX = t => bX0 + .3 * Math.max(0, Math.min(t, tWatch) - gap(18));
  const BX = brockX(tWatch);                                       // where Brock stops
  const pBiscuit = tw(BX + 1.25, RY, bZ + .05), pPlum = tw(BX + 2.3, RY, bZ - 1.7);
  const zedX9 = t => -1.3 + .12 * (t - gap(18));
  const brockPose = (t, extra = {}) => { const planted = t >= tPlant - .12;
    const p = planted ? { from: 'flex', to: 'face_plant', t0: tPlant - .12, dur: .22, stars: t > tPlant + .1, starsSpin: 1.4, eyes: 'dizzy', sweat: .6, tremble: .4 + .5 * (Math.sin(t * 9.3) > .92 ? 1 : 0), hit: tPlant, hitAmp: 1.5 }   // P3: contact squash + idle twitch
      : t >= tWatch ? { from: 'crawl', to: 'flex', t0: tWatch, dur: .45, tremble: .9 + .8 * seg(t, tPlant - .45, tPlant - .12), hit: tPlant - .24, hitAmp: 2.2, sweat: 1,   /* P4: vertical squash before the plant */ sag: .6 + .7 * seg(t, tPlant - .45, tPlant - .12),   // P3: knee buckle before the plant
           expr: 'smug', eyes: 'half' }
        : { pose: 'crawl', phase: (t - gap(18)) * .9, sag: .5, tremble: .3, expr: 'smug', sweat: .5 };
    return brock.pose(Object.assign({ pos: tw(t >= tWatch ? BX : brockX(t), RY, bZ), rotY: PI / 2, mouth: cue.mouth(t, 'brock') }, p, extra), t); };
  const brockStars = (t, r) => { if (t > tPlant + .1) sparkles(r.head.clone().add(V(0, .45, 0)), t, tPlant + .1, { n: 5, r: .3, loop: true, life: .7, rise: .05, color: '#ffe040', size: .2, seed: 11 }); };
  const dogPose = (t) => biscuit.pose({ pos: pBiscuit, rotY: -.9, from: 'crawl', to: 'lie_flat', t0: tPlant - .03, dur: .16, flat: SS(seg(t, tPlant - .03, tPlant + .06)), eyes: t >= tPlant ? 'squeeze' : 'half',
    expr: t >= tPlant ? 'pain' : 'determined', hit: tPlant, tremble: .4, sag: .8 }, t);
  const plumPose = (t, o = {}) => plum.pose(Object.assign({ pos: pPlum, rotY: -.25, pose: 'polite_flat', mouth: cue.mouth(t, 'plum'), lieLook: .6 }, o), t);
  const street9 = (t, z = {}) => { T.set({ time: 'day', g10: 1, shadowR: z.shadowR }); S.use('T', t, { mood: { vig: .46, hemi: .3 } }); crowd.pose({ people: streetPeople(t, gap(18), CROWD9) }, t); spinWheels(t); };
  const spinWheels = t => T.cars.forEach((C, ci) => C.wheels && C.wheels.forEach(([wg], i) => { wg.rotation.z = (1.2 + .5 * ci) * (1 - Math.exp(-(t - gap(18)) * .35)) / .35 * Math.exp(-(t - gap(18)) * .05) + i; }));   // P2: crushed-car wheels idle-spin + damp
  const FOC9 = { dof: { farK: .85, nearK: 1.5, maxBlur: 17 } };   // P2: isolate the focus character in the busy street

  add(gap(18), 'S09a watch a pro', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-15, 7.5, 2.2), look: tw(2.5, .2, -.6), fov: 42 }], [d * .55, { pos: tw(-4.8, 2.7, .9), look: tw(2.8, .3, -.2), fov: 38 }],
      [d + .3, { pos: tw(BX - 1.7, .75, 2.9), look: tw(BX + .9, .35, .1), fov: 38 }]]);
    return (Tm, t) => {
      street9(t, { shadowR: 26 });
      const r = brockPose(t), hb = headOf(r);
      dogPose(t); plumPose(t, { mouth: 'S' });
      const zx = zedX9(t), rz = zed.pose({ pos: tw(zx, RY, -1.0), rotY: PI / 2, pose: 'crawl', phase: (t - gap(18)) * .8, eyes: 'half', expr: 'skeptical', sag: .5, dense: .3, tremble: .3, sweat: .5 }, t);
      zshadow(tw(zx + .3, RY, -1.0), 1, { sx: 1.5 });
      if (t > W(19, 'noodle')) TX.callout('NOODLE?', t - W(19, 'noodle'), tWatch - W(19, 'noodle') + .1, { style: 'tag', size: 56, anchor: rz.head.clone().add(V(0, .3, 0)), offset: [-220, -140] });
      if (t > tWatch) TX.callout('{r:"PRO"}', t - tWatch, tPlant - tWatch, { style: 'white', size: 90, anchor: hb.clone().add(V(0, .4, 0)), offset: [200, -160], in: 'pop', hold: 'shake' });
      const g = tv(BX + 1.3, RY, bZ);
      fx.dustPuff(g, t, tPlant, 1.3); fx.shockLines(g, t, tPlant, { size: .9 }); fx.floorCracks(g, t, tPlant, { size: .9 });
      fx.shockLines(g, t, tPlant + .03, { size: 1.8, up: .2, burst: false, rays: false }); fx.dustPuff(g.clone().add(V(-.5, 0, .25)), t, tPlant + .04, 1.0); fx.dustPuff(g.clone().add(V(.55, 0, -.2)), t, tPlant + .06, 1.1);   // P1: dust ring + spray
      if (t > tPlant) TX.callout('SPLAT!', t - tPlant, d - (tPlant - gap(18)) + .2, { style: 'red', in: 'slam', size: 150, at: [.72, .2], hold: 'shake' });
      if (t > tWatch && t < tPlant) fx.sweatDrops(hb, t, tWatch + .1, false, { r: .2, count: 3, floorY: RY });
      S.flash(t, [tPlant]); S.sfx('crawl_scrape', gap(18) + .2); S.sfx('strain', tWatch); S.sfx('body_fall', tPlant); S.sfx('thud_heavy', tPlant); S.sfx('bass_hit', tPlant);
      S.lights.focus(hb); S.cam(rig, Tm, S.impact(t, tPlant, .028)); return { focus: hb, fx: Tm > d * .5 ? FOC9 : T.fxWide };
    };
  });
  add(gap(19), 'S09b lying on biscuit', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(BX + 4.0, .42, 2.8), look: tw(BX + 1.6, .3, -.1), fov: 38 }], [d + .3, { pos: tw(BX + 2.8, .36, 3.2), look: tw(BX + 1.5, .28, 0), fov: 36 }]]);
    return (Tm, t) => {
      street9(t);
      const rb9 = brockPose(t, { mouth: 'S' }); brockStars(t, rb9); const rd = dogPose(t); const rp = plumPose(t, { lookAt: headOf(rb9) });
      if (t > W(20, 'Biscuit')) TX.callout('BISCUIT', t - W(20, 'Biscuit'), Le(20) - W(20, 'Biscuit') + .6, { style: 'tag', size: 60, anchor: rd.head.clone(), offset: [-240, -200] });
      TX.callout('{p:"Brock, dear..."}', t - Ls(20), W(20, 'Biscuit') - Ls(20), { style: 'white', size: 62, at: [.7, .84], in: 'pop' });
      const c = rd.head.clone().lerp(rp.head, .5); S.lights.focus(c); S.cam(rig, Tm); return { focus: rp.head.clone(), fx: FOC9 };
    };
  });
  add(gap(20), 'S09c that is a rug', 'exteriorDay', d => {
    const rig = S.glide({ p: A3(V(...pBiscuit).add(V(-.2, .3, 0))), dist: 2.6, yaw: .15, dy: .25, screen: [.5, .56], fov: 36 }, { dist: 2.0, yaw: .45, dy: .18 }, 0, d + .3);
    return (Tm, t) => {
      street9(t);
      const rb = brockPose(t, { mouth: cue.mouth(t, 'brock', 'X') }); brockStars(t, rb); const rd = dogPose(t); plumPose(t, { mouth: 'S', lookAt: headOf(rb) });
      const hb = headOf(rb);
      if (t > W(21, 'rug')) TX.callout('{r:NOT} A RUG', t - W(21, 'rug'), d - (W(21, 'rug') - gap(20)), { style: 'white', size: 74, anchor: rd.head.clone(), offset: [230, -190], in: 'pop', hold: 'wiggle' });
      TX.callout('(muffled)', t - Ls(21), W(21, 'rug') - Ls(21), { style: 'tag', size: 46, anchor: hb, offset: [-260, -170] });
      S.sfx('groan', Ls(21) - .2);
      S.lights.focus(hb); S.cam(rig, Tm); return { focus: hb, fx: FOC9 };
    };
  });
  add(gap(21), 'S09d biceps huge balance zero', 'exteriorDay', d => {
    const c = tw(BX + .9, RY, bZ);
    const rig = S.orbit({ c, r: [4.4, 3.6], a0: -.2, a1: .55, h0: 1.4, h1: .9, t0: 0, t1: d + .3, fov: 38, look: [0, .45, 0] });
    const tB = W(22, 'Biceps'), tZ = W(22, 'Balance');
    return (Tm, t) => {
      street9(t);
      const rb = brockPose(t, { mouth: 'O' }); brockStars(t, rb); dogPose(t); plumPose(t, { mouth: 'S', eyes: 'closed' });
      const arm = brock.anchors.handR.getWorldPosition(V(0, 0, 0)).lerp(brock.anchors.chest.getWorldPosition(V(0, 0, 0)), .5);
      if (t > tB) TX.callout('BICEPS: {g:HUGE}', t - tB, d - (tB - gap(21)), { style: 'white', size: 78, anchor: brock.rig.arms[1].lo.getWorldPosition(V(0, 0, 0)), pinAt: [.2, .13], in: 'pop' });   // P2: leader onto the bicep
      let hit = 0; if (t > tZ) hit = TX.callout('BALANCE: {r:ZERO}', t - tZ, d - (tZ - gap(21)), { style: 'yellow', size: 110, at: [.5, .84], in: 'slam' }).hit || 0;
      S.flash(t, [tZ + hit]); S.sfx('bonk', tZ + hit);
      const hb = headOf(rb); S.lights.focus(hb); S.cam(rig, Tm, S.impact(t, tZ + hit, .01)); return { focus: hb, fx: FOC9 };
    };
  });

  // ===================== S10 (line 23) porch: Pete crawls up, noses the bell, box flattens him =====================
  add(gap(22), 'S10 package fragile', 'exteriorDay', d => {
    const tBell = Ls(23) + .05, tF = W(23, 'fragile') + .1;
    const rig = S.keys([[0, { pos: h(1.0, 1.75, 8.5), look: h(-3.3, .9, 4.7), fov: 42 }], [d + .3, { pos: h(-.9, 1.2, 8.0), look: h(-3.35, .75, 4.85), fov: 38 }]]);
    const bell = hv(-2.95, FG + 1.25, 4.06);
    return (Tm, t) => {
      H.set({ time: 'day', view: 'exterior', porchHole: 1, stairHits: 14 }); T.set({ time: 'day', g10: 1 }); S.use('H', t);
      const flat = t >= tF - .05;
      pete.pose(Object.assign({ pos: h(-3.45, FG, L(5.25, 5.1, SS(seg(t, tF - .05, tF + .2)))), rotY: PI - .35 + .33 * SS(seg(t, tF - .1, tF + .2)),   // P4: falls straight along the deck, legs clear of the rail
        mouth: cue.mouth(t, 'pete', 'W'), boxDamage: flat ? 2 : 1, sweat: .7, expr: 'happy' },
        flat ? { from: 'crawl_box', to: 'flattened', t0: tF - .05, dur: .18, boxSquash: Math.max(0, 1 - (t - tF) * 3), eyes: 'dizzy', hit: tF }
          : { pose: 'crawl_box', phase: (t - gap(22)) * .5, look: [-.3, -.55 * seg(t, tBell - .35, tBell)], tremble: .5, sag: .4 }), t);
      if (t > tBell) TX.callout('DING-DONG', t - tBell, tF - tBell + .1, { style: 'cyan', size: 70, anchor: bell, offset: [240, -150], in: 'pop', hold: 'wiggle' });
      sparkles(bell, t, tBell, { n: 6, r: .2, life: .6, size: .16 });
      const g = hv(-3.45, FG, 4.9);
      fx.dustPuff(g, t, tF, 1.0); fx.shockLines(g, t, tF, { size: .7 });
      if (t > tF) TX.callout('FRAGILE', t - tF, d - (tF - gap(22)) + .2, { style: 'stamp', in: 'stamp', size: 120, at: [.3, .22], tilt: [0, 0, -9] });
      S.flash(t, [tF]); S.sfx('metal_ping', tBell); S.sfx('body_fall', tF); S.sfx('pizza_box', tF);
      const c = hv(-3.3, .9, 4.9); S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tF, .014)); return { focus: c };
    };
  });

  // ===================== S11 (lines 24-26) backyard, MONTH 1: Wolff's law, Zed stands, birds, legs have bark =====================
  const zB = tw(.5, 0, -24.4), zBv = V(...zB);
  const tGrow0 = W(24, 'Zed'), tGrow1 = We(24, 'lot');
  const legK = t => 1 + .85 * SS(seg(t, tGrow0, tGrow1));
  const tStand = W(25, 'am') - .15, tLand = W(25, 'film');
  const s11b = W(24, "That's") - .1;
  add(gap(23), 'S11a month one', 'exteriorDay', d => {
    const tM = W(24, 'Muscles'), tK = W(24, 'grow');
    const rig = S.glide({ p: A3(zBv.clone().add(V(0, .45, 0))), dist: 9, yaw: -.9, dy: 7, screen: [.3, .55], fov: 44 }, { dist: 3.2, yaw: -.4, dy: .45, screen: [.26, .62], fov: 40 }, 0, d + .3);
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      const kneel = t >= tK;
      const r = zed.pose(Object.assign({ pos: zB, rotY: .35, eyes: 'squeeze', expr: 'determined', sag: .4, dense: .2, tremble: .7, sweat: .8, mouth: 'X' },
        kneel ? { from: 'crawl', to: 'kneel', t0: tK, dur: .7 } : { pose: 'crawl', phase: 0 }), t);
      zshadow(zB, 1.1, { sz: 1.4 });
      const hd = headOf(r);
      TX.callout('MONTH 1', Tm - .1, d + .1, { in: 'type', at: [.04, .88], align: 'left', size: 120 });
      MG.wolff(t - (tM - .15), s11b - tM + .25, { layout: 'split', side: 'right', inDur: .6, a: .5, b: W(24, 'stressed') - tM + .4, bonePct: 400, fantasy: false, title: 'MUSCLE + BONE' });
      for (const [w, sd] of [[tK, 1], [W(24, 'thicken'), 2]]) { fx.shockLines(zBv.clone().add(V(0, .05, 0)), t, w, { size: .55, color: '#8aff6a' }); sparkles(zBv.clone().add(V(0, .5, 0)), t, w, { n: 8, r: .6, color: '#c8ff8a', seed: sd }); }
      fx.sweatDrops(hd, t, gap(23) + .2, true, { floorY: 0, r: .3, count: 3 });
      S.sfx('strain', tK); S.sfx('joint_crack', W(24, 'thicken'));
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(s11b, "S11b wolff's law", 'exteriorDay', d => {
    const rig = S.orbit({ c: zB, r: [3.6, 3.0], a0: .3, a1: -.6, h0: .55, h1: .45, t0: 0, t1: d + .3, fov: 38, look: [0, .65, 0] });
    const tL = W(24, "Wolff's"), tR = W(24, 'Real');
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      const up = t >= tGrow0;
      const r = zed.pose(Object.assign({ pos: zB, rotY: .35, eyes: up ? 'wide' : 'squeeze', expr: up ? 'happy' : 'determined', sag: up ? .1 : .35, tremble: up ? .4 : .7, sweat: .7, mouth: up ? 'W' : 'X' },
        up ? { from: 'kneel', to: 'knees_buckle', buckle: .8, t0: tGrow0, dur: .8 } : { pose: 'kneel' }), t);
      thick(legK(t));
      zshadow(zB, 1.1);
      const hd = headOf(r);
      if (t > tL) TX.callout("WOLFF'S LAW", t - tL, tR - tL + .1, { style: 'tag', size: 70, at: [.5, .14] });
      if (t > tR) TX.callout('REAL BODIES: {g:+ a few %}', t - tR, tGrow0 - tR + .05, { style: 'white', size: 74, at: [.5, .84], in: 'pop' });
      if (t > tGrow0) TX.callout('+400% {g:BONE DENSITY}', t - tGrow0, d - (tGrow0 - s11b) + .1, { style: 'yellow', size: 96, at: [.5, .86], in: 'slam' });
      if (t > tGrow0) TX.callout('FANTASY', t - tGrow0 - .5, d - (tGrow0 - s11b) - .4, { style: 'stamp', in: 'stamp', size: 84, at: [.85, .09], tilt: [0, 0, 8] });
      for (const [w, sd] of [[tGrow0, 3], [W(24, 'gains'), 4], [W(24, 'lot'), 5]]) {
        fx.shockLines(zBv.clone().add(V(0, .3, 0)), t, w, { size: .7, color: '#ffe060' }); sparkles(zBv.clone().add(V(0, .4, 0)), t, w, { n: 10, r: .7, seed: sd }); S.sfx('joint_crack', w); }
      S.sfx('sparkle', tGrow0);
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  // birds landing on the thighs (S11c-e): fly in from the right, perch on the front of each thigh
  const perch = (i) => { const l = zed.rig.legs[i], a = l.th.getWorldPosition(V(0, 0, 0)), b = l.sh.getWorldPosition(V(0, 0, 0));
    const f = V(Math.sin(.35), 0, Math.cos(.35)); return a.lerp(b, .55).addScaledVector(f, .13).add(V(0, .02, 0)); };
  const birdsLand = (t, tl) => birds.forEach((b, i) => { const p = perch(i), t0 = tl - .9 + i * .15, k = clamp((t - t0) / (tl + i * .15 - t0));
    if (t < t0) return; const from = p.clone().add(V(2.4 + i, .35 + i * .15, -1.2)), q = from.lerp(p, out3(k)); q.y += Math.sin(PI * k) * .15;
    b.set(q, .35 + (k < 1 ? -1.2 : (i ? -.4 : .5)), k < 1 ? 1 : 0, t + i, k >= 1 ? 1 : 0); });
  add(gap(24), 'S11c i am standing', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-.6, .35, -21.4), look: tw(.6, .9, -24.4), fov: 42 }], [d * .55, { pos: tw(-1.4, 1.1, -20.7), look: tw(.55, 1.0, -24.4), fov: 40 }],
      [d + .3, { pos: tw(-2.2, 2.0, -20.2), look: tw(.6, .95, -24.5), fov: 38 }]]);
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      const st = t >= tStand, wob = st ? Math.sin((t - tStand) * 9) * .12 * Math.exp(-(t - tStand) * .9) : 0;
      const r = zed.pose(Object.assign({ pos: zB, rotY: .35, eyes: st ? 'open' : 'squeeze', expr: st ? 'happy' : 'determined', mouth: cue.mouth(t, 'zed', 'W'), sweat: .4, tremble: st ? .25 : .5, lean: wob },
        st ? { from: 'knees_buckle', to: 'stand', buckle: 1, t0: tStand, dur: .8, handL: { p: [-.55, .95 + wob, .1], k: .7 }, handR: { p: [.55, .95 - wob, .1], k: .7 } } : { pose: 'knees_buckle', buckle: .8 + .2 * SS(seg(t, tStand - .3, tStand)), hipY: -.06 * SS(seg(t, tStand - .3, tStand)) }), t);   // P4: deep crouch anticipation before the push up
      sparkles(zBv.clone().add(V(0, .5, 0)), t, gap(24) - .3, { n: 12, r: .9, seed: 9, life: 1.0 }); fx.shockLines(zBv.clone().add(V(0, .3, 0)), t, gap(24) - .35, { size: .8, color: '#ffe060', burst: false });   // P2: aura dissipates
      thick(legK(t));
      zshadow(zB, 1.2);
      birdsLand(t, tLand);
      const hd = headOf(r);
      fx.shockLines(zBv.clone().add(V(0, .05, 0)), t, tStand + .3, { size: .9, color: '#ffe060' }); sparkles(hd, t, tStand + .3, { n: 12, r: .8, seed: 6 });
      if (t > W(25, 'standing')) TX.callout('STANDING!', t - W(25, 'standing'), W(25, 'Somebody') - W(25, 'standing') + .2, { style: 'green', size: 100, at: [.5, .18], in: 'pop', hold: 'wiggle', outline: 1.7 });
      if (t > W(25, 'film')) TX.callout('REC', t - W(25, 'film'), d - (W(25, 'film') - gap(24)) + .1, { style: 'red', size: 64, at: [.86, .1], hold: 'pulse' });
      S.sfx('wood_creak', tStand); S.sfx('joint_crack', tStand + .3); S.sfx('sparkle', tStand + .3); S.sfx('whoosh', tLand - .6);
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  const s11e = W(26, 'legs') - .15;
  add(gap(25), 'S11d body awed', 'interiorWarm', d => {
    const c = [VS.anchors.centre.x, 0, VS.anchors.centre.z];
    const rig = S.glide({ p: [c[0], .32, c[2]], dist: 2.3, yaw: -.3, dy: .15, screen: [.5, .55], fov: 38 }, { dist: 1.6, yaw: -.1, dy: .1 }, 0, d + .3);
    return (Tm, t) => {
      S.use('V', t);
      body.pose({ pos: c, rotY: .2, eyes: 'wide', brow: 'raised', mouth: cue.mouth(t, 'body', 'O'), gT: Tm, bob: .3, pump: true }, t);
      const hd = V(c[0], .35, c[2]);
      sparkles(hd, t, gap(25), { n: 8, r: .45, loop: true, life: .9, seed: 2 });
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(s11e, 'S11e legs have bark', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-.5, .55, -22.2), look: tw(.5, .6, -24.4), fov: 46 }], [d * .45, { pos: tw(-1.2, 1.3, -21.6), look: tw(.5, .82, -24.4), fov: 42 }], [d + .3, { pos: tw(-1.5, 1.4, -21.3), look: tw(.5, .85, -24.4), fov: 42 }]]);
    const tb = W(26, 'bark');
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      zed.pose({ pos: zB, rotY: .35, from: 'stand', to: 'flex', t0: s11e + .2, dur: .5, expr: 'happy', eyes: 'open', mouth: 'W', lean: .03 * Math.sin(t * 5) }, t);
      thick(legK(t)); barkGrow(t, s11e);
      zshadow(zB, 1.2);
      birdsLand(t, tLand);
      const leg = zed.rig.legs[1].sh.getWorldPosition(V(0, 0, 0));
      if (t > tb) TX.callout('{o:BARK}', t - tb, d - (tb - s11e) + .1, { style: 'white', size: 90, anchor: leg, offset: [280, -120], in: 'pop', hold: 'wiggle' });
      S.sfx('wood_creak', s11e + .1);
      S.lights.focus(leg); S.cam(rig, Tm); return { focus: leg };
    };
  });

  // ===================== S12 (lines 27-29) MONTH 6: everyone crawls, Zed strolls with coffee, Plum hands up Biscuit =====================
  const zx12 = -6.5, zv = .85, zStop = gap(27) - .2;                 // Zed strolls +x along the road and stops at Plum
  const zedX12 = t => zx12 + zv * (Math.min(t, zStop) - gap(26)), ZX = zedX12(zStop);
  const pPlum12 = tw(ZX + 2.25, RY, -1.0), pPlumK = tw(ZX + 1.0, RY, -1.0), ZZ = -.25, pDog12 = tw(ZX + 2.6, RY, -.2);
  const CROWD12 = [
    { p: [-12, RY, -1.8], state: 'crawl' }, { p: [-8.5, SW, 5.0], state: 'crawl', rotY: PI / 2, var: 1 }, { p: [-7.5, RY, -2.2], state: 'flat', rotY: PI / 2 + .3, var: 2 },
    { p: [-4.5, RY, -2.8], state: 'crawl', rotY: -PI / 2, var: 3 }, { p: [-1.5, RY, -1.9], state: 'crawl', rotY: -PI / 2, var: 0 }, { p: [3.5, RY, 1.4], state: 'flat', rotY: -PI / 2, var: 1 },
    { p: [5, RY, -1.6], state: 'crawl', var: 2 }, { p: [7.5, RY, .8], state: 'crawl', rotY: -PI / 2, var: 3 }, { p: [-10, SW, -4.6], state: 'crawl', var: 0 }, { p: [-5, SW, -4.9], state: 'flat', rotY: PI / 2, var: 1 },
    { p: [1, SW, -4.5], state: 'crawl', var: 2 }, { p: [6, SW, -4.8], state: 'strain', rotY: PI, var: 3 }, { p: [-8, SW, 4.6], state: 'crawl', rotY: -PI / 2, var: 1 }, { p: [-2.5, SW, 4.8], state: 'flat', rotY: 0, var: 0 },
    { p: [3, SW, 4.5], state: 'crawl', rotY: -PI / 2, var: 3 }, { p: [9, SW, 4.7], state: 'crawl', var: 2 }, { p: [10.5, RY, -1.2], state: 'flat', rotY: PI / 2, var: 0 },
  ];
  const street12 = (t, o = {}) => { T.set({ time: 'day', g10: 1, shadowR: o.shadowR }); S.use('T', t); crowd.pose({ people: streetPeople(t, gap(26), CROWD12) }, t); };
  const zedStroll = (t, o = {}) => { const x = zedX12(t), walking = t < zStop, ph = (x - zx12) / STRIDE, wk = walking ? zwalk(ph) : {};
    const r = zed.pose(Object.assign({ pos: tw(x, RY, ZZ), rotY: PI / 2, pose: 'stand', expr: 'happy', eyes: 'half', mouth: cue.mouth(t, 'zed', 'S'), handL: { p: [-.2, .74, .22], pole: [-1, -.5, 0] } }, wk, o), t);
    cup.visible = true; zshadow(tw(x, RY, ZZ), 1); return r; };
  add(gap(26), 'S12a month six', 'exteriorDay', d => {
    const tMay = W(27, 'Mayor'), tPr = W(27, 'Probably');
    const rig = S.keys([[0, { pos: tw(-11.5, .55, 3.4), look: tw(-6.2, .7, -.4), fov: 40 }], [d * .45, { pos: tw(-9.4, 1.6, 5.0), look: tw(-4.8, .8, -.2), fov: 40 }],
      [d + .3, { pos: tw(-8.5, 9.5, 12.5), look: tw(-2.3, .4, -.5), fov: 40 }]]);
    return (Tm, t) => {
      street12(t, { shadowR: 30 });
      const r = zedStroll(t);
      brock.pose({ pos: tw(-3.0, RY, -2.4), rotY: PI / 2, pose: 'crawl', phase: t * .5, sag: .6, tremble: .3, expr: 'pain', eyes: 'half', stars: true }, t);
      plum.pose({ pos: pPlum12, rotY: -PI / 2, pose: 'polite_flat', lieLook: .6, mouth: 'S' }, t);
      biscuit.pose({ pos: pDog12, rotY: -1.2, pose: 'lie_flat', eyes: 'half', sag: .8 }, t);
      const hd = headOf(r);
      TX.callout('MONTH 6', Tm - .1, d + .1, { in: 'type', at: [.04, .12], align: 'left', size: 120 });
      if (t > W(27, 'Everyone')) TX.callout('EVERYONE: {r:CRAWLS}', t - W(27, 'Everyone'), W(27, 'Mayor') - W(27, 'Everyone'), { style: 'white', size: 60, at: [.27, .86], in: 'pop' });
      if (t > W(27, 'Zed')) TX.callout('ZED: {g:STROLLS}', t - W(27, 'Zed'), W(27, 'Mayor') - W(27, 'Zed'), { style: 'white', size: 60, at: [.76, .86], in: 'pop' });
      if (t > tMay) TX.callout('MAYOR OF THE STREET', t - tMay, d - (tMay - gap(26)) + .1, { style: 'yellow', size: 104, at: [.5, .78], in: 'slam' });
      if (t > tPr) TX.callout('(PROBABLY)', t - tPr, d - (tPr - gap(26)) + .1, { style: 'tag', size: 56, at: [.5, .9] });
      const tip = hd.clone().add(V(0, .5, 0));
      sparkles(tip, t, gap(26), { n: 6, r: .3, loop: true, life: .8, size: .2 });
      if (t > tMay) sparkles(tip, t, tMay, { n: 14, r: .9, life: 1.2, seed: 3, size: .35 });
      S.flash(t, [tMay + .15], .12); S.sfx('footsteps_light', gap(26) + .3); S.sfx('sting_brass', tMay); S.sfx('sparkle', tMay + .1);
      S.lights.focus(hd); S.cam(rig, Tm); return Tm > d * .6 ? { focus: hd, fx: T.fxWide } : { focus: hd };
    };
  });
  const plumUp = (t, o = {}) => plum.pose(Object.assign({ pos: pPlumK, rotY: -PI / 2, pose: 'hand_up', hipY: -.42, sag: .7, tremble: 1, sweat: 1, mouth: cue.mouth(t, 'plum'), expr: 'happy', eyes: 'squeeze' }, o), t);
  add(gap(27), 'S12b carry biscuit', 'exteriorDay', d => {
    const tUp = Ls(28) - .1;
    const rig = S.glide({ p: tw(ZX + .55, .75, ZZ + .3), dist: 3.8, yaw: .55, dy: .1, screen: [.5, .56], fov: 38 }, { dist: 3.2, yaw: .75, dy: .05 }, 0, d + .3);
    return (Tm, t) => {
      street12(t);
      const r = zedStroll(t, { look: [0, .25], eyes: 'open', expr: 'neutral' });
      const up = t >= tUp;
      const rp = up ? plumUp(t, { pose: undefined, from: 'polite_flat', to: 'hand_up', t0: tUp, dur: .6, pos: L3(pPlum12, pPlumK, SS(seg(t, tUp, tUp + .5))) }) : plum.pose({ pos: pPlum12, rotY: -PI / 2, pose: 'polite_flat', lieLook: .6, mouth: 'S' }, t);
      if (up) biscuit.pose({ pos: A3(rp.hold.clone().add(V(0, -.02, 0))), rotY: PI, pose: 'carried', expr: 'happy', eyes: 'happy', sag: .4, tremble: .5 }, t);
      else biscuit.pose({ pos: pDog12, rotY: -1.2, pose: 'lie_flat', eyes: 'half', sag: .8 }, t);
      if (up) fx.sweatDrops(rp.head.clone(), t, tUp + .3, false, { r: .2, count: 3, floorY: SW });
      if (t > W(28, 'Biscuit')) TX.callout('{p:"Carry Biscuit?"}', t - W(28, 'Biscuit'), d - (W(28, 'Biscuit') - gap(27)) + .1, { style: 'white', size: 66, at: [.72, .84], in: 'pop' });
      const c = r.head.clone().lerp(rp.head, .5); S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  const tGrab = W(29, 'Easy') - .1;
  const holdDog = (rz) => A3(rz.handR.clone().add(V(0, .1, 0)));
  add(gap(28), 'S12c easy', 'exteriorDay', d => {
    const rig = S.glide({ p: tw(ZX + .4, .85, ZZ + .2), dist: 2.8, yaw: 1.0, dy: -.05, screen: [.45, .52], fov: 36 }, { dist: 2.3, yaw: 1.25 }, 0, d + .3);
    return (Tm, t) => {
      street12(t);
      const k = SS(seg(t, tGrab, tGrab + .35));
      const r = zedStroll(t, { look: [0, .15], eyes: 'half', expr: 'happy', mouth: cue.mouth(t, 'zed', 'S'), handR: { p: [L(.15, .25, k), L(.55, .78, k), L(.55, .2, k)], pole: [1, -.5, 0] } });
      const rp = t < tGrab + .2 ? plumUp(t) : plum.pose({ pos: pPlumK, rotY: -PI / 2, from: 'hand_up', to: 'strain_stand', hipY: -.42 * (1 - seg(t, tGrab + .2, tGrab + .7)), t0: tGrab + .2, dur: .5, mouth: 'S', expr: 'happy', eyes: 'happy', sag: .7, tremble: .6, sweat: .8 }, t);
      const p0 = rp.hold.clone(), p1 = V(...holdDog(r)), bp = t < tGrab ? p0 : p0.lerp(p1, k);
      biscuit.pose({ pos: A3(bp), rotY: PI + 1.2 * k, pose: 'carried', expr: 'happy', eyes: 'happy', wag: 1.5 }, t);
      if (t > Ls(29)) TX.callout('"EASY."', t - Ls(29), d - (Ls(29) - gap(28)) + .1, { style: 'white', size: 100, at: [.3, .2], in: 'pop' });
      sparkles(r.head.clone().add(V(0, .5, 0)), t, tGrab + .2, { n: 8, r: .5, seed: 9 });
      S.sfx('sparkle', tGrab + .2);
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });

  // ===================== S13 (line 30) low-angle hero: purse dog =====================
  add(gap(29), 'S13 purse dog', 'exteriorDay', d => {
    const c = tw(ZX, RY, ZZ);
    const rig = S.orbit({ c, r: [3.1, 2.5], a0: .55, a1: -.25, h0: .12, h1: .3, t0: 0, t1: d + .3, fov: 40, look: [0, .95, 0] });
    const tK = W(30, 'Biscuit'), tP = W(30, 'Purse');
    return (Tm, t) => {
      street12(t);
      const r = zedStroll(t, { rotY: .35, expr: 'happy', eyes: t > tP ? 'closed' : 'half', handR: { p: [.32, .6, .12], pole: [1, -.5, 0] }, handL: { p: [-.18, .95 + .1 * seg(t, tP, tP + .3), .2], pole: [-1, -.5, 0] } });
      const rd = biscuit.pose({ pos: holdDog(r), rotY: .35 + 1.4, pose: 'carried', expr: 'happy', eyes: 'happy', wag: 2 }, t);
      plum.pose({ pos: pPlumK, rotY: -PI / 2 + .6, pose: 'strain_stand', mouth: 'O', eyes: 'wide', expr: 'surprised', sag: .7, tremble: .5 }, t);
      const hd = headOf(r);
      if (t > tK) TX.callout('BISCUIT: # kg', t - tK, W(30, 'Zed') - tK + .1, { in: 'count', count: { from: 20, to: 200, dur: Math.max(1.4, W(30, 'Zed') - tK - .8), delay: .35, steps: [20, 100, 200] }, style: 'white', size: 80, at: [.24, .14], hold: 'shake', sub: 'FELT WEIGHT AT 10G' });
      if (t > tP) TX.callout('PURSE DOG', t - tP, d - (tP - gap(29)) + .1, { style: 'stamp', in: 'stamp', size: 120, at: [.5, .84], tilt: [0, 0, -7] });
      TX.callout('20 kg', t - gap(29) - .3, tK - gap(29) + .2, { style: 'tag', size: 54, anchor: rd.head.clone(), offset: [260, -150] });
      sparkles(hd.clone().add(V(0, .5, 0)), t, gap(29), { n: 6, r: .35, loop: true, life: .8 });
      if (t > tP) sparkles(rd.head, t, tP, { n: 8, r: .35, seed: 4 });
      S.sfx('drop_plop', tP); S.sfx('sparkle', tP);
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });

  // ===================== S14 (lines 31-32) sled delivery, finger flick, box into the pond =====================
  const sledStop = W(31, 'Zed'), sX0 = -11, sXs = -3.8, sZ = -4.7;
  const sledX = t => L(sX0, sXs, SS(seg(t, gap(30) - .6, sledStop)));
  const tFlick = W(32, 'Thanks') + .15, tB1 = tFlick + .35, tB2 = tB1 + .5;
  const zP = tw(-3.8, 0, -6.55), pB1 = tv(1.5, RY + .17, 1.2), pPond = tv(13, .14, 25);
  const boxPath = (t, p0) => { if (t < tB1) { const k = seg(t, tFlick, tB1); const p = p0.clone().lerp(pB1, k); p.y += Math.sin(PI * k) * 2.2; return p; }
    const k = seg(t, tB1, tB2); const p = pB1.clone().lerp(pPond, k); p.y += Math.sin(PI * k) * 4.0 - .25 * seg(t, tB2, tB2 + .4); return p; };
  const pullers = (t) => { const x = sledX(t), mv = t < sledStop ? 1 : .15;
    return [0, 1, 2].map(i => ({ pos: tw(x + 2.4 + (i === 1 ? 1.0 : 0), SW, sZ + (i - 1) * .55), rotY: PI / 2, variant: [0, 1, 3][i], state: 'crawl', phase: [0, .93, .41][i], speed: mv * [1, 1.13, .9][i] })); };
  let box0 = null;
  const sledScene = (t, o = {}) => {
    T.set({ time: 'day', g10: 1, shadowR: o.shadowR }); S.use('T', t);
    const x = sledX(t), sp = [600 + x, SW, sZ];
    sled.visible = true; sled.position.set(...sp); sled.rotation.set(0, PI / 2, 0);
    const P = pullers(t); crowd.pose({ people: P }, t);
    P.forEach((q, i) => stick(ropes[i], [sp[0] + .62, .36, sp[2] + (i - 1) * .2], [q.pos[0] + .15, .5, q.pos[2]]));
    const flicked = t >= tFlick;
    const rp = pete.pose({ pos: [sp[0] - .1, SW + .22, sp[2]], rotY: PI / 2 + (t > sledStop ? -.6 : 0), pose: 'crawl_box', phase: 0, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy', sweat: .8, sag: .5, tremble: .4,
      boxDamage: 2, box: flicked ? 'free' : 'auto', shadow: 0 }, t);
    const bx = pete.props.box;
    if (!flicked) { bx.updateWorldMatrix(true, false); box0 = bx.getWorldPosition(V(0, 0, 0)); }
    else { const p0 = box0 || V(sp[0], .6, sp[2]), wp = boxPath(t, p0); bx.visible = t < tB2 + .35;
      pete.rig.torso.updateWorldMatrix(true, false); bx.position.copy(pete.rig.torso.worldToLocal(wp.clone()));
      const q = new THREE.Quaternion(); pete.rig.torso.getWorldQuaternion(q); const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler((t - tFlick) * 9, (t - tFlick) * 4, 0));
      bx.quaternion.copy(q.invert().multiply(spin)); bx.scale.set(1, 1, 1);
      if (bx.visible) { const pv = boxPath(t - .04, p0), dv = wp.clone().sub(pv); bx.scale.set(1 + Math.min(.5, dv.length() * .8), 1, 1);   // P2: smear + speed lines + puff trail
        fx.speedLines(dv.clone().normalize(), t, .9 * (1 - seg(t, tB2, tB2 + .3)), { center: wp, clear: .08, density: .8 });
        for (let k = 1; k <= 4; k++) { const tk = tFlick + Math.max(0, Math.floor((t - tFlick) / .09) - k) * .09; if (tk > tFlick) fx.dustPuff(boxPath(tk, p0), t, tk, .25, { chips: false, life: .5, color: '#ffffff' }); } } }
    fx.contactShadow(sp, 1.2, { sx: 1.3 });
    return rp;
  };
  add(gap(30), 'S14a sled delivery', 'exteriorDay', d => {
    const s0 = gap(30);
    const rig = T2 => { const t = s0 + T2, x = sledX(t), k = SS(seg(t, sledStop - .5, sledStop + 1.0));
      return S.R.state(L3([600 + x + 1.6, 1.5, .6], tw(-2.2, 1.9, -.6), k), L3([600 + x + 1.0, .5, -4.7], tw(-3.8, .8, -5.4), k), 40); };
    return (Tm, t) => {
      const rp = sledScene(t);
      const fl = SS(seg(t, tFlick - .35, tFlick)), af = seg(t, tFlick, tFlick + .25);
      const r = zed.pose({ pos: zP, rotY: -.15, pose: 'stand', expr: t > Ls(32) ? 'happy' : 'neutral', eyes: 'half', mouth: cue.mouth(t, 'zed', 'S'),
        handR: { p: [.18, L(.6, .55, fl) + .1 * af, L(.15, .62, fl)], pole: [1, -.4, 0] }, handL: { p: [-.18, .75, .2] } }, t);
      cup.visible = true; zshadow(zP, 1);
      const hd = headOf(r);
      if (t > Ls(31)) TX.callout('SAME BOX', t - Ls(31), Le(31) - Ls(31) + .3, { style: 'tag', size: 58, anchor: box0 || rp.head, offset: [-260, -190] });
      if (t > tFlick) TX.callout('FLICK!', t - tFlick, d - (tFlick - gap(30)) + .1, { style: 'yellow', size: 110, at: [.66, .22], in: 'pop' });
      fx.shockLines(V(...A3(r.handR)), t, tFlick, { size: .35, burst: true, rays: true, color: '#ffffff' });
      S.flash(t, [tFlick], .12); S.sfx('wood_creak', gap(30) + .2); S.sfx('crawl_scrape', gap(30) + .4); S.sfx('metal_ping', tFlick); S.sfx('whoosh', tFlick + .02);
      const c = hd.clone().lerp(rp.head, .4); S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tFlick, .008)); return { focus: c };
    };
  });
  add(W(32, 'Pete') - .05, 'S14b into the pond', 'exteriorDay', d => {
    const rig = S.move({ pos: tw(5.5, 5.5, 33), look: tw(9.2, 1.2, 18), fov: 44 }, { pos: tw(7.5, 4.2, 32.0), look: tw(11.0, .8, 22), fov: 40 }, 0, d + .3);
    const s0 = W(32, 'Pete') - .05;
    return (Tm, t) => {
      sledScene(t, { shadowR: 30 });
      zed.pose({ pos: zP, rotY: .3, pose: 'stand', expr: 'happy', handL: { p: [-.18, .75, .2] } }, t); cup.visible = true;
      fx.dustPuff(pB1.clone().setY(RY), t, tB1, .6);
      fx.heavyWater(pPond.clone().setY(.1), t, tB2, { floorY: .04, g: 9.8, count: 7, size: 1.4, v: [0, 5, 0] });
      fx.shockLines(pPond.clone().setY(.06), t, tB2, { size: 1.3, color: '#c8f0ff', rays: false });
      if (t > tB2) TX.callout('PLOP.', t - tB2, d - (tB2 - s0) + .15, { style: 'cyan', size: 120, at: [.5, .2], in: 'drop' });
      S.sfx('bonk', tB1); S.sfx('drop_plop', tB2); S.sfx('water_pour_heavy', tB2 + .05, -8);
      const c = pPond.clone(); S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });

  // ===================== S15 (line 33) YEAR 1 training montage at the park gym =====================
  const gymZ = tw(19.6, 0, 12.6);
  const s15a = Ls(33) - .05, s15b = W(33, 'neighbours') - .1, s15c = W(33, 'confused') - .3, s15d = W(33, 'Astronauts') - .15;
  const parkSet = (t, o = {}) => { T.set(Object.assign({ time: 'day', g10: 1, carCrush: [1, 1, 0, 1, 1] }, o)); S.use('T', t); };
  add(s15a, 'S15a lifts cars', 'exteriorDay', d => {
    const zr = -.5, lat = V(Math.cos(zr), 0, -Math.sin(zr));
    const rig = S.orbit({ c: A3(V(...gymZ).addScaledVector(lat, 1.5)), r: [7.4, 6.4], a0: -.85, a1: -.3, h0: .5, h1: 1.1, t0: 0, t1: d + .3, fov: 40, look: [0, 1.3, 0] });
    const tS = W(33, 'one');
    return (Tm, t) => {
      parkSet(t);
      const pr = .5 + .5 * Math.cos((t - s15a) * 2 * PI * 1.1), hy = 1.25 + .25 * pr;
      const r = zed.pose({ pos: gymZ, rotY: zr, pose: 'stand', expr: 'determined', eyes: 'half', mouth: 'S', handR: { p: [.42, hy, .05], pole: [1, -.3, 0] }, handL: { p: [-.25, .7, .15], pole: [-1, 0, 0] }, fistL: 1, hipY: -.04 * pr, lean: -.05 }, t);
      thick(1.85); zshadow(gymZ, 1.2);
      const hm = r.handR.clone(), cc = hm.clone().addScaledVector(lat, 2.0); cc.y = hm.y - .27 + .04;
      placeV(car, cc, zr);
      fx.contactShadow([cc.x, 0, cc.z], 2.6, { sx: 1.6, opacity: .45 });
      const hd = headOf(r);
      TX.callout('YEAR 1', Tm - .05, d + .1, { in: 'type', at: [.04, .12], align: 'left', size: 120 });
      const hit = t > tS ? (TX.callout('STRENGTH {r:x10}', t - tS, d - (tS - s15a) + .1, { style: 'yellow', size: 120, at: [.62, .84], in: 'slam' }).hit || 0) : 0;
      S.flash(t, [tS + hit], .15); S.sfx('bass_hit', tS + hit); S.sfx('metal_ping', s15a + .2);
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(s15b, 'S15b lifts neighbours', 'exteriorDay', d => {
    const x0 = 14.2, rig = S.follow(S.glide({ p: tw(x0, 1.2, 12.6), dist: 6.0, yaw: 1.15, dy: .2, screen: [.5, .54], fov: 40 }, { yaw: .85 }, 0, d + .3), T2 => [.9 * T2, 0, 0]);
    return (Tm, t) => {
      parkSet(t);
      const x = x0 + .9 * Tm, ph = (x - x0) / STRIDE;
      const r = zed.pose(Object.assign({ pos: tw(x, 0, 12.6), rotY: PI / 2, pose: 'stand', expr: 'happy', eyes: 'half', handL: { p: [-.5, .78, .1], pole: [0, -1, 0] }, handR: { p: [.5, .78, .1], pole: [0, -1, 0] } }, zwalk(ph)), t);
      thick(1.85); zshadow(tw(x, 0, 12.6), 1);
      const pL = r.handL, pR = r.handR;
      crowd.pose({ people: [{ pos: [pL.x, pL.y + .02, pL.z], rotY: PI / 2 - .4, variant: 1, state: 'wave', scale: .85 }, { pos: [pR.x, pR.y + .02, pR.z], rotY: PI / 2 + .4, variant: 2, state: 'wave', scale: .95 }] }, t);
      const hd = headOf(r);
      TX.callout('NEIGHBOURS: {g:2}', t - s15b, d + .1, { style: 'tag', size: 60, at: [.5, .84] });
      S.sfx('footsteps_light', s15b + .1);
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });
  add(s15c, 'S15c confused pigeon', 'exteriorDay', d => {
    const zp = tw(17.5, 0, 12.6);
    const rig = S.glide({ p: tw(17.5, 1.35, 12.6), dist: 3.6, yaw: .45, dy: .05, screen: [.5, .5], fov: 38 }, { dist: 3.1, yaw: .25 }, 0, d + .3);
    return (Tm, t) => {
      parkSet(t);
      const r = zed.pose({ pos: zp, rotY: .2, pose: 'stand', expr: 'skeptical', eyes: 'open', gaze: [0, 1], look: [0, -.15], handL: { p: [-.3, .62, .12] }, handR: { p: [.3, .62, .12] } }, t);
      thick(1.85); zshadow(zp, 1);
      const tf = zed.rig.tuft; tf.updateWorldMatrix(true, true); const tip = (tf.children[0] || tf).localToWorld(V(-.1, .44, 0));
      pigeon.set(tip.clone().add(V(0, -.05, 0)), .5 + .4 * Math.sin(Math.floor(t * 4)), 0, t, 1);
      TX.callout('?', t - s15c - .1, d + .1, { style: 'white', size: 140, anchor: tip.clone().add(V(0, .3, 0)), offset: [170, -110], in: 'pop', hold: 'wiggle', leader: false });
      if (t > W(33, 'pigeon')) TX.callout('VERY CONFUSED PIGEON', t - W(33, 'pigeon'), d - (W(33, 'pigeon') - s15c) + .1, { style: 'tag', size: 48, at: [.66, .9] });
      S.sfx('ui_blip', s15c + .1);
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm); return { focus: tip };
    };
  });
  add(s15d, 'S15d bench press bus + chart', 'exteriorDay', d => {
    const bp = tw(21.5, .56, 11.95);
    const rig = S.orbit({ c: tw(21.5, .9, 10.6), r: [3.7, 3.2], a0: PI + .65, a1: PI + .3, h0: 2.7, h1: 3.1, t0: 0, t1: d + .3, fov: 44, look: [0, .1, .5] });
    const tR = W(33, 'reverse');
    return (Tm, t) => {
      parkSet(t, { busCrush: 0 });
      const pr = .5 + .5 * Math.cos((t - s15d) * 2 * PI * .7), hy = .45 + .3 * pr;
      const r = zed.pose({ pos: bp, rotY: 0, pose: 'lie_back', eyes: 'half', expr: 'happy', mouth: 'S', handL: { p: [-.3, hy, -1.0], pole: [-1, 0, 0] }, handR: { p: [.3, hy, -1.0], pole: [1, 0, 0] } }, t);
      thick(1.85);
      const hm = r.handL.clone().lerp(r.handR, .5);
      placeV(bus, hm.clone().add(V(0, -.28, 1.0)), 0);   // P4: bus chassis clears the barbell plates
      fx.contactShadow([hm.x, 0, hm.z], 5, { sx: 2, opacity: .5 });
      MG.growthChart(t - s15d - .1, d + .1, { layout: 'pip', corner: 'tr', pipScale: .44, astro: true, a: .4, b: tR - s15d - .2, badge: 'x10', title: 'STRENGTH' });
      if (t > tR) { fx.shockLines(hm, t, tR, { size: 1.4, color: '#ffe060' }); sparkles(hm, t, tR, { n: 14, r: 1.6, size: .4, seed: 7 }); }
      S.sfx('metal_ping', s15d + .3); S.sfx('sting_brass', tR);
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });

  // ---------- finalize: durations from the next start (last shot runs to gap(33) = ACT3 start) ----------
  shots.sort((a, b) => a.start - b.start);
  return shots.map((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : gap(33); const fn = s.make(end - s.start);
    return { start: s.start, name: s.name, fx: s.fx, fn }; });
}
