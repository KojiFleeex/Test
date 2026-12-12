import upgradeVoid from '../sets/inside.js';   // P1: real inside-Zed set for Body cutaways
import installStation from '../sets/station.js';   // P5: space-station module + floating astronaut (S15 zero-G cutaway)
import buildProps5 from './props_act2.js';        // P5: camera layers, comparison silhouettes, ripples, dust rings
// ACT 2 — S09..S15 (VO lines 19-33) — OWNER: ACT2. Contract: build(S) -> [ { start, name, fx, fn(T, t) } ].
// All times from S.Ls / S.Le / S.W / S.We / S.gap (vo_lines.json + words.json). Act 2 runs from S.gap(18) to S.gap(33) (ACT3).
// Continuity in: kitchen WEEK 1 (act1). Continuity out (S15 end): park outdoor gym, day, YEAR 1, Zed super strong (thick legs),
// town g10 = 1 everywhere; the school bus + one yellow car are only borrowed inside S15 (restored every frame).
// Local extras owned here (all hidden / restored by wrapping S.fx.reset, so nothing leaks into other shots):
//   cup (coffee in Zed's left fist), birds (2 songbirds + 1 pigeon), sled (+ 3 ropes), sparkles (pooled star sprites),
//   bark legs (Zed's leg material swap), thick legs (leg bone x/z scale after pose; legIK resets it on every pose),
//   borrowed town car (T.cars[2]) + bus (T.bus) transforms.
export default function build(S) {
  upgradeVoid(S); const ST = installStation(S), astro = S.chars.astro, P5 = buildProps5(S);
  const { lay, punch, whipIn, whipOut, ahead, silhouette, ripples, dustRing } = P5;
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
  // P6: two giant bark trunks for the heart cutaway (Zed's legs seen from the inside)
  const trunks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.5, .62, 6, 18), barkM[0]); m.castShadow = true; core.scene.add(m); extras.push(m); m.visible = false; return m; });
  // borrowed town vehicles
  const car = T.cars[2], bus = T.bus;
  const keep = [car, bus].map(C => ({ C, p: C.g.position.clone(), r: C.g.rotation.clone() }));
  const placeV = (C, wp, ry) => { C.g.position.copy(C.g.parent.worldToLocal(wp.clone())); C.g.rotation.set(0, ry, 0); };   // world point -> parent-local
  const reset0 = fx.reset;
  fx.reset = (...a) => { P5.hideAll(); for (const e of extras) e.visible = false; for (const m of SP) m.visible = false; spN = 0; bark(false);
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
  const dogPose = (t) => biscuit.pose({ pos: pBiscuit, rotY: .35, from: 'crawl', to: 'lie_flat', t0: tPlant - .03, dur: .16, flat: SS(seg(t, tPlant - .03, tPlant + .06)), eyes: t >= tPlant ? 'squeeze' : 'half',
    expr: t >= tPlant ? 'pain' : 'determined', hit: tPlant, tremble: .4, sag: .8 }, t);
  const plumPose = (t, o = {}) => plum.pose(Object.assign({ pos: pPlum, rotY: -.25, pose: 'polite_flat', mouth: cue.mouth(t, 'plum'), lieLook: .6 }, o), t);
  const street9 = (t, z = {}) => { T.set({ time: 'day', g10: 1, shadowR: z.shadowR }); S.use('T', t, { mood: { vig: .46, hemi: .3 } }); crowd.pose({ people: streetPeople(t, gap(18), CROWD9) }, t); spinWheels(t); };
  const spinWheels = t => T.cars.forEach((C, ci) => C.wheels && C.wheels.forEach(([wg], i) => { wg.rotation.z = (1.2 + .5 * ci) * (1 - Math.exp(-(t - gap(18)) * .35)) / .35 * Math.exp(-(t - gap(18)) * .05) + i; }));   // P2: crushed-car wheels idle-spin + damp
  const FOC9 = { dof: { farK: .85, nearK: 1.5, maxBlur: 17 } };   // P2: isolate the focus character in the busy street

  add(gap(18), 'S09a watch a pro', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-16, 9.5, 5.2), look: tw(1.5, .2, -.8), fov: 44 }], [d * .45, { pos: tw(-5.5, 2.4, 3.3), look: tw(2.6, .35, -.3), fov: 42 }],
      [d * .8, { pos: tw(BX - 3.2, 1.05, 3.4), look: tw(BX + .9, .35, -.1), fov: 42 }], [d + .3, { pos: tw(BX - 2.6, .95, 3.5), look: tw(BX + 1.0, .35, -.1), fov: 42 }]]);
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
      fx.speedLines([0, -1], t, .8 * seg(t, tPlant - .2, tPlant) * (1 - seg(t, tPlant + .05, tPlant + .25)), { center: A3(g), mode: 'radial', clear: .14 });   // P5: drop focus lines
      dustRing(g, t, tPlant + .02, 1.1, { color: '#c8b8a8' }); sparkles(hb.clone().add(V(0, .3, 0)), t, tPlant + .02, { n: 8, r: .6, size: .25, color: '#ffe040', seed: 31 });
      S.lights.focus(hb); S.cam(rig, Tm, lay(S.impact(t, tPlant, .03), punch(t, tWatch, 3, .3))); return { focus: hb, fx: Tm > d * .5 ? FOC9 : T.fxWide };
    };
  });
  add(gap(19), 'S09b lying on biscuit', 'exteriorDay', d => {
    // P6: medium shot on Mrs. Plum (speaker), Brock + the dog in the mid-ground; slow arc, no foreground figure
    const rig = S.glide({ p: A3(V(...pPlum).add(V(-.35, .3, .2))), dist: 3.4, yaw: 1.25, dy: .45, screen: [.6, .56], fov: 40 }, { dist: 2.9, yaw: 1.0, dy: .35 }, 0, d + .3);
    return (Tm, t) => {
      street9(t);
      const rb9 = brockPose(t, { mouth: 'S' }); brockStars(t, rb9); const rd = dogPose(t); const rp = plumPose(t, { lookAt: headOf(rb9) });
      if (t > W(20, 'Biscuit')) TX.callout('BISCUIT', t - W(20, 'Biscuit'), Le(20) - W(20, 'Biscuit') + .6, { style: 'tag', size: 60, anchor: rd.head.clone(), offset: [-240, -200] });
      TX.callout('{p:"Brock, dear..."}', t - Ls(20), W(20, 'Biscuit') - Ls(20), { style: 'white', size: 62, at: [.7, .84], in: 'pop' });
      const c = rd.head.clone().lerp(rp.head, .5); S.lights.focus(c); S.cam(rig, Tm); return { focus: rp.head.clone(), fx: FOC9 };
    };
  });
  add(gap(20), 'S09c that is a rug', 'exteriorDay', d => {
    return (Tm, t) => {
      street9(t);
      const rb = brockPose(t, { mouth: cue.mouth(t, 'brock', 'X') }); brockStars(t, rb); const rd = dogPose(t); plumPose(t, { mouth: 'S', lookAt: headOf(rb) });
      // P6: close-up of Biscuit's squashed head poking out from under Brock (low, slow push-in)
      const dh = rd.head.clone(), rig = S.glide({ p: A3(dh.clone().add(V(-.15, .05, 0))), dist: 1.7, yaw: .45, dy: .12, screen: [.5, .6], fov: 38 }, { dist: 1.35, yaw: .6, dy: .1 }, 0, d + .3);
      const hb = headOf(rb);
      if (t > W(21, 'rug')) TX.callout('{r:NOT} A RUG', t - W(21, 'rug'), d - (W(21, 'rug') - gap(20)), { style: 'white', size: 74, anchor: rd.head.clone(), offset: [260, -230], in: 'pop', hold: 'wiggle' });
      TX.callout('(muffled)', t - Ls(21), W(21, 'rug') - Ls(21), { style: 'tag', size: 46, at: [.24, .14] });
      S.sfx('groan', Ls(21) - .2); fx.dustPuff(V(...pBiscuit).add(V(.3, 0, .2)), t, W(21, 'rug'), .45, { chips: false, life: .8 });
      S.lights.focus(dh); S.cam(rig, Tm, lay(punch(t, W(21, 'rug'), 2.5), S.impact(t, W(21, 'rug'), .006))); return { focus: dh };
    };
  });
  add(gap(21), 'S09d biceps huge balance zero', 'exteriorDay', d => {
    const c = tw(BX + .9, RY, bZ);
    const rig = S.orbit({ c, r: [5.2, 2.7], a0: -.45, a1: .35, h0: 1.6, h1: .55, t0: 0, t1: d + .3, fov: 40, look: [0, .35, 0] });   // P8: arcing push-in onto Brock
    const tB = W(22, 'Biceps'), tZ = W(22, 'Balance');
    return (Tm, t) => {
      street9(t);
      const tFl = tZ + .25, up = seg(t, tB + .3, tZ) * (1 - seg(t, tZ, tFl));   // P5: tries to push up (biceps bulge) ... balance zero -> flops again
      const rb = brockPose(t, { mouth: 'O', hipY: .12 * SS(up), hit: [tPlant, tFl], hitAmp: 1.6, tremble: .5 + .8 * up }); brockStars(t, rb); dogPose(t); plumPose(t, { mouth: 'S', eyes: 'closed' });
      { const g2 = tv(BX + 1.3, RY, bZ); fx.dustPuff(g2, t, tFl, .9); fx.shockLines(g2, t, tFl, { size: .7, rays: false }); }
      if (t > tB) sparkles(brock.rig.arms[1].lo.getWorldPosition(V(0, 0, 0)), t, tB + .05, { n: 8, r: .35, size: .22, seed: 41 });
      const arm = brock.anchors.handR.getWorldPosition(V(0, 0, 0)).lerp(brock.anchors.chest.getWorldPosition(V(0, 0, 0)), .5);
      if (t > tB) TX.callout('BICEPS: {g:HUGE}', t - tB, d - (tB - gap(21)), { style: 'white', size: 78, anchor: brock.rig.arms[1].lo.getWorldPosition(V(0, 0, 0)), pinAt: [.2, .13], in: 'pop' });   // P2: leader onto the bicep
      let hit = 0; if (t > tZ) hit = TX.callout('BALANCE: {r:ZERO}', t - tZ, d - (tZ - gap(21)), { style: 'yellow', size: 110, at: [.5, .84], in: 'slam' }).hit || 0;
      S.flash(t, [tZ + hit]); S.sfx('bonk', tZ + hit); S.sfx('body_fall', tFl); S.sfx('sparkle', tB + .05);
      const hb = headOf(rb); S.lights.focus(hb); S.cam(rig, Tm, lay(S.impact(t, tZ + hit, .014), punch(t, tB, 2.5), punch(t, tZ, 2.5))); return { focus: hb, fx: FOC9 };
    };
  });

  // ===================== S10 (line 23) porch: Pete crawls up, noses the bell, box flattens him =====================
  add(gap(22), 'S10 package fragile', 'exteriorDay', d => {
    const tBell = Ls(23) + .05, tF = W(23, 'fragile') + .1;
    const rig = S.keys([[0, { pos: h(2.6, 3.0, 10.2), look: h(-3.3, 1.0, 4.7), fov: 44 }], [d * .6, { pos: h(-2.6, 1.9, 9.4), look: h(-3.3, .8, 4.9), fov: 42 }], [d + .3, { pos: h(-5.0, 1.55, 8.4), look: h(-3.4, .65, 4.95), fov: 40 }]]);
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
      fx.dustPuff(g, t, tF, 1.0); fx.shockLines(g, t, tF, { size: .7 }); fx.floorCracks(g.clone().setY(FG + .01), t, tF, { size: .8, seed: 5 });   // P5: porch boards crack
      fx.dustPuff(g.clone().add(V(.5, 0, .3)), t, tF + .03, .6, { chips: true, color: '#c89a5a', life: .8 }); fx.dustPuff(g.clone().add(V(-.5, 0, -.2)), t, tF + .05, .6, { chips: true, color: '#c89a5a', life: .8 });
      fx.speedLines([0, -1], t, .7 * seg(t, tF - .15, tF) * (1 - seg(t, tF + .02, tF + .2)), { center: A3(g), mode: 'radial', clear: .16 });
      if (t > tF) TX.callout('FRAGILE', t - tF, d - (tF - gap(22)) + .2, { style: 'stamp', in: 'stamp', size: 120, at: [.3, .22], tilt: [0, 0, -9] });
      S.flash(t, [tF]); S.sfx('metal_ping', tBell); S.sfx('body_fall', tF); S.sfx('pizza_box', tF);
      const c = hv(-3.3, .9, 4.9); S.lights.focus(c); S.cam(rig, Tm, lay(S.impact(t, tF, .022), punch(t, tF, 3.5), whipIn(Tm, 0, -.4))); return { focus: c };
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
    const rig = S.glide({ p: A3(zBv.clone().add(V(0, .45, 0))), dist: 9.5, yaw: -1.0, dy: 6.8, screen: [.3, .55], fov: 44 }, { dist: 5.0, yaw: -.4, dy: .9, screen: [.26, .62], fov: 40 }, 0, d + .3);
    return (Tm, t) => {
      const tl = Tm < .6; T.set({ time: 'day', g10: 1, shadowR: 24 }); S.use('T', t);   // P5: time-lapse strobe
      if (Tm < .9) fx.seasonsParticles('petals', t, { center: A3(ahead(rig(Tm), 3)), size: [5, 3.2, 2], count: 50, wind: 1.6, scale: 1.6 });
      const kneel = t >= tK;
      const r = zed.pose(Object.assign({ pos: zB, rotY: .35, eyes: 'squeeze', expr: 'determined', sag: .4, dense: .2, tremble: .7, sweat: .8, mouth: 'X' },
        kneel ? { from: 'crawl', to: 'kneel', t0: tK, dur: .7 } : { pose: 'crawl', phase: 0 }), t);
      zshadow(zB, 1.1, { sz: 1.4 });
      const hd = headOf(r);
      TX.callout('MONTH 1', Tm - .1, d + .1, { in: 'whip', at: [.04, .1], align: 'left', size: 120 });
      MG.wolff(t - (tM - .15), s11b - tM + .25, { layout: 'full', inDur: .4, a: .5, b: W(24, 'stressed') - tM + .4, bonePct: 400, fantasy: false, title: 'MUSCLE + BONE' });
      for (const [w, sd] of [[tK, 1], [W(24, 'thicken'), 2]]) { fx.shockLines(zBv.clone().add(V(0, .05, 0)), t, w, { size: .55, color: '#8aff6a' }); sparkles(zBv.clone().add(V(0, .5, 0)), t, w, { n: 8, r: .6, color: '#c8ff8a', seed: sd }); }
      fx.sweatDrops(hd, t, gap(23) + .2, true, { floorY: 0, r: .3, count: 3 });
      fx.dustPuff(zBv, t, tK + .1, .8); fx.floorCracks(zBv, t, W(24, 'thicken'), { size: .7, seed: 9 });
      S.sfx('whoosh', gap(23)); S.sfx('strain', tK); S.sfx('joint_crack', W(24, 'thicken'));
      S.lights.focus(hd); S.cam(rig, Tm, lay(S.impact(t, W(24, 'thicken'), .008), punch(t, tK, 2))); return Tm < 1.2 ? { focus: hd, fx: T.fxWide } : { focus: hd };
    };
  });
  add(s11b, "S11b wolff's law", 'exteriorDay', d => {
    const rig = S.orbit({ c: zB, r: [4.4, 3.8], a0: -.4, a1: .1, h0: 1.25, h1: 1.8, t0: 0, t1: d + .3, fov: 40, look: [0, .5, 0] });   // P6: 3/4 side so the folded legs read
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
        fx.shockLines(zBv.clone().add(V(0, .02, 0)), t, w, { size: .9, color: '#ffe060', burst: false, rays: false }); sparkles(zBv.clone().add(V(0, 1.1, 0)), t, w, { n: 10, r: .8, seed: sd }); S.sfx('joint_crack', w); }
      S.sfx('sparkle', tGrow0);
      dustRing(zBv, t, W(24, 'lot'), .8); fx.floorCracks(zBv, t, W(24, 'lot'), { size: 1.0, seed: 4 });
      fx.speedLines([0, 1], t, .7 * seg(t, W(24, 'lot') - .05, W(24, 'lot') + .05) * (1 - seg(t, W(24, 'lot') + .2, W(24, 'lot') + .6)), { center: A3(hd), mode: 'radial', clear: .2 });
      S.lights.focus(hd); S.cam(rig, Tm, lay(punch(t, W(24, 'lot'), 3.5), S.impact(t, W(24, 'lot'), .012))); return { focus: hd };
    };
  });
  // birds landing on the thighs (S11c-e): fly in from the right, perch on the front of each thigh
  const perch = (i) => { const l = zed.rig.legs[i], a = l.th.getWorldPosition(V(0, 0, 0)), b = l.sh.getWorldPosition(V(0, 0, 0));
    const f = V(Math.sin(.35), 0, Math.cos(.35)); return a.lerp(b, .55).addScaledVector(f, .13).add(V(0, .02, 0)); };
  const birdsLand = (t, tl) => birds.forEach((b, i) => { const p = perch(i), t0 = tl - .9 + i * .15, k = clamp((t - t0) / (tl + i * .15 - t0));
    if (t < t0) return; const from = p.clone().add(V(2.4 + i, .35 + i * .15, -1.2)), q = from.lerp(p, out3(k)); q.y += Math.sin(PI * k) * .15;
    b.set(q, .35 + (k < 1 ? -1.2 : (i ? -.4 : .5)), k < 1 ? 1 : 0, t + i, k >= 1 ? 1 : 0); });
  add(gap(24), 'S11c i am standing', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-1.0, .3, -20.9), look: tw(.6, 1.0, -24.4), fov: 44 }], [d * .5, { pos: tw(-2.1, 1.5, -20.5), look: tw(.55, 1.05, -24.4), fov: 42 }],
      [d + .3, { pos: tw(-3.2, 3.2, -20.4), look: tw(.6, .9, -24.5), fov: 40 }]]);
    // P7: "Somebody film this" -> phone POV: frame-filling viewfinder, Zed posing proudly, slow push-in
    const tPOV = W(25, 'Somebody') + .4, fz = V(Math.sin(.35), 0, Math.cos(.35));
    const pov = S.move({ pos: A3(zBv.clone().addScaledVector(fz, 3.3).add(V(.25, 1.15, 0))), look: A3(zBv.clone().add(V(0, .95, 0))), fov: 42 },
      { pos: A3(zBv.clone().addScaledVector(fz, 2.7).add(V(.15, 1.1, 0))), look: A3(zBv.clone().add(V(0, 1.0, 0))), fov: 40 }, 0, 2.2);
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      if (t >= tPOV) { const r = zed.pose({ pos: zB, rotY: .35, from: 'stand', to: 'flex', t0: tPOV + .05, dur: .5, expr: 'happy', eyes: 'open', mouth: cue.mouth(t, 'zed', 'W'), lean: .03 * Math.sin((t - tPOV) * 3) }, t);
        thick(legK(t)); zshadow(zB, 1.2); birdsLand(t, tLand); const hd = headOf(r);
        sparkles(hd.clone().add(V(0, .4, 0)), t, tPOV + .4, { n: 10, r: .7, seed: 12 });
        P5.phoneUI(t, tPOV, (t - tPOV) / .2); S.sfx('ui_blip', tPOV); S.sfx('ding', tPOV + .05, -6);
        S.lights.focus(hd); S.cam(pov, t - tPOV, punch(t, W(25, 'film'), 2)); return { focus: hd }; }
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
      dustRing(zBv, t, tStand + .28, .75); fx.floorCracks(zBv, t, tStand + .28, { size: .8, seed: 6 });   // P5: the push-up lands hard
      S.sfx('wood_creak', tStand); S.sfx('joint_crack', tStand + .3); S.sfx('sparkle', tStand + .3); S.sfx('whoosh', tLand - .6); S.sfx('thud_heavy', tStand + .28);
      S.lights.focus(hd); S.cam(rig, Tm, lay(S.impact(t, tStand + .28, .014), punch(t, W(25, 'film'), 2))); return { focus: hd };
    };
  });
  const s11e = W(26, 'legs') - .15;
  add(gap(25), 'S11d body knocks on wood', 'interiorWarm', d => {
    const c = [VS.anchors.centre.x, 0, VS.anchors.centre.z], tk = W(26, 'Boss') + .12;
    // P6: new angle for the heart set: low worm's-eye from behind/beside the Body, tilting UP the two giant bark trunks
    const rig = S.keys([[0, { pos: [c[0] + 1.5, .25, c[2] + .7], look: [c[0] - .25, .4, c[2] - .5], fov: 44 }], [d * .55, { pos: [c[0] + 1.35, .18, c[2] + .85], look: [c[0] - .35, 1.3, c[2] - .9], fov: 48 }],
      [d + .3, { pos: [c[0] + 1.2, .14, c[2] + 1.0], look: [c[0] - .45, 2.8, c[2] - 1.2], fov: 52 }]]);   // tilt up the trunk after the knock
    return (Tm, t) => {
      S.use('V', t);
      for (let i = 0; i < 2; i++) { const m = trunks[i]; m.visible = true; m.position.set(c[0] - .55 + i * 1.35, 3, c[2] - 1.25 - .25 * i); }
      // knock knock on "bark": two quick leans into the trunk, each with a wood chip puff
      const kn = [tk, tk + .22], lean = kn.reduce((a, k0) => a + .35 * Math.max(0, Math.sin(clamp((t - k0 + .08) / .2) * PI)), 0);
      const look = t > tk + .45 ? 1 : 0;
      body.pose({ pos: c, rotY: PI - .55, eyes: t > tk + .4 ? 'half' : 'wide', brow: t > tk + .4 ? 'smug' : 'raised', mouth: cue.mouth(t, 'body', 'O'), gaze: [0, look], gT: Tm, bob: .3, pump: true, lean }, t);
      const hd = V(c[0], .35, c[2]), knockP = V(c[0] - .15, .45, c[2] - .7);
      kn.forEach((k0, i) => { fx.dustPuff(knockP, t, k0, .3, { chips: true, color: '#b07a48', life: .6 }); if (t > k0) TX.callout(i ? 'KNOCK!' : 'KNOCK', t - k0, d - (k0 - gap(25)), { style: 'orange', size: 70, at: [.3 + .2 * i, .3 + .1 * i], in: 'pop', hold: 'wiggle' }); S.sfx('wood_crack', k0, -6); });
      fx.seasonsParticles('leaves', t, { center: [c[0] + .2, 2.4, c[2] - .3], size: [3, 4, 1.6], count: 18, wind: .6, scale: 1.2 });
      if (t > tk + .5) TX.callout('100 % {g:ORGANIC}', t - tk - .5, d - (tk + .5 - gap(25)), { style: 'tag', size: 50, at: [.72, .86] });
      S.sfx('whoosh', gap(25));
      S.lights.focus(hd); S.cam(rig, Tm, lay(S.impact(t, tk, .006), S.impact(t, tk + .22, .006), whipIn(Tm, 0, .4))); return { focus: hd };
    };
  });
  add(s11e, 'S11e legs have bark', 'exteriorDay', d => {
    const rig = S.keys([[0, { pos: tw(-.9, .45, -21.5), look: tw(.5, .7, -24.4), fov: 44 }], [d * .45, { pos: tw(-1.6, 1.1, -21.1), look: tw(.5, .85, -24.4), fov: 42 }], [d + .3, { pos: tw(-1.7, 1.25, -21.5), look: tw(.5, .85, -24.4), fov: 40 }]]);
    const tb = W(26, 'bark');
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); S.use('T', t);
      zed.pose({ pos: zB, rotY: .35, from: 'stand', to: 'flex', t0: s11e + .2, dur: .5, expr: 'happy', eyes: 'open', mouth: 'W', lean: .03 * Math.sin(t * 5) }, t);
      thick(legK(t)); barkGrow(t, s11e);
      zshadow(zB, 1.2);
      birdsLand(t, tLand);
      const leg = zed.rig.legs[1].sh.getWorldPosition(V(0, 0, 0));
      if (t > tb) TX.callout('{o:BARK}', t - tb, d - (tb - s11e) + .1, { style: 'white', size: 90, anchor: leg, offset: [280, -120], in: 'pop', hold: 'wiggle' });
      S.sfx('wood_creak', s11e + .1); sparkles(leg, t, tb, { n: 8, r: .5, size: .22, color: '#d8ff9a', seed: 51 });
      S.lights.focus(leg); S.cam(rig, Tm, punch(t, tb, 3)); return { focus: leg };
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
    const s0 = gap(26), tC = tMay - .5;
    const crane = S.keys([[0, { pos: [0, 0, 0], look: [0, 0, 0] }], [1, { pos: [-1.5, 3.2, 3.0], look: [.8, -.1, 0] }], [2.4, { pos: [-3.5, 8.5, 9.0], look: [2.0, -.4, 0] }]]);
    const rig = T2 => { const t = s0 + T2, x = zedX12(t), kc = clamp((t - tC) / 2.4) * 2.4;
      const base = S.R.state([600 + x - 1.6, .75, 4.3], [600 + x + .9, .85, ZZ], 42), c2 = kc > 0 ? crane(kc) : null;
      return c2 ? S.R.state(base.pos.map((v, i) => v + c2.pos[i]), base.look.map((v, i) => v + c2.look[i]), 42) : base; };
    return (Tm, t) => {
      const tl = Tm < .55; T.set({ time: 'day', g10: 1, shadowR: 30 }); S.use('T', t);   // P5: time-lapse into MONTH 6
      crowd.pose({ people: streetPeople(t, gap(26), CROWD12) }, t);
      if (Tm < .9) fx.seasonsParticles('leaves', t, { center: A3(ahead(rig(Tm), 3)), size: [5, 3.2, 2], count: 40, wind: 1.8, scale: 1.4 });
      const r = zedStroll(t);
      brock.pose({ pos: tw(-3.0, RY, -2.4), rotY: PI / 2, pose: 'crawl', phase: t * .5, sag: .6, tremble: .3, expr: 'pain', eyes: 'half', stars: true }, t);
      plum.pose({ pos: pPlum12, rotY: -PI / 2, pose: 'polite_flat', lieLook: .6, mouth: 'S' }, t);
      biscuit.pose({ pos: pDog12, rotY: -1.2, pose: 'lie_flat', eyes: 'half', sag: .8 }, t);
      const hd = headOf(r);
      TX.callout('MONTH 6', Tm - .1, d + .1, { in: 'whip', at: [.04, .12], align: 'left', size: 120 });
      if (t > W(27, 'Everyone')) TX.callout('EVERYONE: {r:CRAWLS}', t - W(27, 'Everyone'), W(27, 'Mayor') - W(27, 'Everyone'), { style: 'white', size: 60, at: [.27, .86], in: 'pop' });
      if (t > W(27, 'Zed')) TX.callout('ZED: {g:STROLLS}', t - W(27, 'Zed'), W(27, 'Mayor') - W(27, 'Zed'), { style: 'white', size: 60, at: [.76, .86], in: 'pop' });
      if (t > tMay) TX.callout('MAYOR OF THE STREET', t - tMay, d - (tMay - gap(26)) + .1, { style: 'yellow', size: 104, at: [.5, .78], in: 'slam' });
      if (t > tPr) TX.callout('(PROBABLY)', t - tPr, d - (tPr - gap(26)) + .1, { style: 'tag', size: 56, at: [.5, .9] });
      const tip = hd.clone().add(V(0, .5, 0));
      sparkles(tip, t, gap(26), { n: 6, r: .3, loop: true, life: .8, size: .2 });
      if (t > tMay) sparkles(tip, t, tMay, { n: 14, r: .9, life: 1.2, seed: 3, size: .35 });
      S.flash(t, [tMay + .15], .12); S.sfx('whoosh', gap(26)); S.sfx('footsteps_light', gap(26) + .3); S.sfx('sting_brass', tMay); S.sfx('sparkle', tMay + .1);
      S.lights.focus(hd); S.cam(rig, Tm, punch(t, W(27, 'strolls'), 2)); return Tm > d * .6 ? { focus: hd, fx: T.fxWide } : { focus: hd };
    };
  });
  const plumUp = (t, o = {}) => plum.pose(Object.assign({ pos: pPlumK, rotY: -PI / 2, pose: 'hand_up', hipY: -.42, sag: .7, tremble: 1, sweat: 1, mouth: cue.mouth(t, 'plum'), expr: 'happy', eyes: 'squeeze' }, o), t);
  add(gap(27), 'S12b carry biscuit', 'exteriorDay', d => {
    const tUp = Ls(28) - .1;
    const rig = S.orbit({ c: tw(ZX + .6, RY, ZZ - .2), r: [3.9, 3.5], a0: .25, a1: .7, h0: 1.5, h1: .9, t0: 0, t1: d + .3, fov: 40, look: [0, .75, 0] });
    return (Tm, t) => {
      street12(t);
      const r = zedStroll(t, { look: [0, .25], eyes: 'open', expr: 'neutral' });
      const up = t >= tUp;
      const rp = up ? plumUp(t, { pose: undefined, from: 'polite_flat', to: 'hand_up', t0: tUp, dur: .6, pos: L3(pPlum12, pPlumK, SS(seg(t, tUp, tUp + .5))) }) : plum.pose({ pos: pPlum12, rotY: -PI / 2, pose: 'polite_flat', lieLook: .6, mouth: 'S' }, t);
      if (up) biscuit.pose({ pos: A3(rp.hold.clone().add(V(0, -.02, 0))), rotY: PI, pose: 'carried', expr: 'happy', eyes: 'happy', sag: .4, tremble: .5 }, t);
      else biscuit.pose({ pos: pDog12, rotY: -1.2, pose: 'lie_flat', eyes: 'half', sag: .8 }, t);
      if (up) fx.sweatDrops(rp.head.clone(), t, tUp + .3, false, { r: .2, count: 3, floorY: SW });
      if (t > W(28, 'Biscuit')) TX.callout('{p:"Carry Biscuit?"}', t - W(28, 'Biscuit'), d - (W(28, 'Biscuit') - gap(27)) + .1, { style: 'white', size: 66, at: [.72, .84], in: 'pop' });
      if (up) fx.dustPuff(V(...pPlumK), t, tUp + .35, .45, { chips: false });
      const c = r.head.clone().lerp(rp.head, .5); S.lights.focus(c); S.cam(rig, Tm, punch(t, W(28, 'Biscuit'), 2)); return { focus: c };
    };
  });
  const tGrab = W(29, 'Easy') - .1;
  const holdDog = (rz) => A3(rz.handR.clone().add(V(0, .1, 0)));
  add(gap(28), 'S12c easy', 'exteriorDay', d => {
    const rig = S.glide({ p: tw(ZX + .5, .85, ZZ + .2), dist: 3.6, yaw: .95, dy: .05, screen: [.45, .54], fov: 40 }, { dist: 3.0, yaw: 1.2 }, 0, d + .3);
    return (Tm, t) => {
      street12(t);
      const k = SS(seg(t, tGrab, tGrab + .35));
      const r = zedStroll(t, { look: [0, .15], eyes: 'half', expr: 'happy', mouth: cue.mouth(t, 'zed', 'S'), handR: { p: [L(.15, .5, k), L(.55, .62, k), L(.55, .3, k)], pole: [1, -.5, 0] } });
      const rp = t < tGrab + .2 ? plumUp(t) : plum.pose({ pos: pPlumK, rotY: -PI / 2, from: 'hand_up', to: 'strain_stand', hipY: -.42 * (1 - seg(t, tGrab + .2, tGrab + .7)), t0: tGrab + .2, dur: .5, mouth: 'S', expr: 'happy', eyes: 'happy', sag: .7, tremble: .6, sweat: .8 }, t);
      const p0 = rp.hold.clone(), p1 = V(...holdDog(r)), bp = t < tGrab ? p0 : p0.lerp(p1, k);
      biscuit.pose({ pos: A3(bp), rotY: L(PI, .35 + 1.4, k), pose: 'carried', expr: 'happy', eyes: 'happy', wag: 1.5 }, t);
      if (t > Ls(29)) TX.callout('"EASY."', t - Ls(29), d - (Ls(29) - gap(28)) + .1, { style: 'white', size: 100, at: [.3, .2], in: 'pop' });
      sparkles(r.head.clone().add(V(0, .5, 0)), t, tGrab + .2, { n: 8, r: .5, seed: 9 });
      S.sfx('sparkle', tGrab + .2); S.sfx('grab', tGrab + .1); fx.shockLines(V(...holdDog(r)), t, tGrab + .3, { size: .45, color: '#ffe060', rays: false });
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm, punch(t, Ls(29), 3)); return { focus: hd };
    };
  });

  // ===================== S13 (line 30) low-angle hero: purse dog =====================
  add(gap(29), 'S13 purse dog', 'exteriorDay', d => {
    const c = tw(ZX, RY, ZZ);
    // P5: low-angle hero orbit, wide enough for the 200 kg comparison: a glowing male-lion silhouette (≈200 kg) pops up beside Zed
    const rig = S.orbit({ c, r: [3.8, 3.4], a0: .4, a1: -.1, h0: .16, h1: .36, t0: 0, t1: d + .3, fov: 52, look: [-.85, .9, -.2] });
    const tK = W(30, 'Biscuit'), tP = W(30, 'Purse'), tLion = W(30, 'two') - .05, pLion = tv(ZX - 2.3, RY, ZZ - .5);
    return (Tm, t) => {
      street12(t);
      const r = zedStroll(t, { rotY: .35, expr: 'happy', eyes: t > tP ? 'closed' : 'half', handR: { p: [.5, .6, .3], pole: [1, -.5, 0] }, handL: { p: [-.42, .68 + .06 * seg(t, tP, tP + .3), .18], pole: [-1, -.5, 0] } });
      const rd = biscuit.pose({ pos: holdDog(r), rotY: .35 + 1.4, pose: 'carried', expr: 'happy', eyes: 'happy', wag: 2 }, t);
      plum.pose({ pos: pPlumK, rotY: -PI / 2 + .6, pose: 'strain_stand', mouth: 'O', eyes: 'wide', expr: 'surprised', sag: .7, tremble: .5 }, t);
      const hd = headOf(r);
      if (t > tK) TX.callout('BISCUIT: # kg', t - tK, W(30, 'Zed') - tK + .1, { in: 'count', count: { from: 20, to: 200, dur: Math.max(1.4, W(30, 'Zed') - tK - .8), delay: .35, steps: [20, 100, 200] }, style: 'white', size: 80, at: [.24, .14], hold: 'shake', sub: 'FELT WEIGHT AT 10G' });
      if (t > tP) TX.callout('PURSE DOG', t - tP, d - (tP - gap(29)) + .1, { style: 'stamp', in: 'stamp', size: 120, at: [.5, .84], tilt: [0, 0, -7] });
      TX.callout('20 kg', t - gap(29) - .3, tK - gap(29) + .2, { style: 'tag', size: 54, anchor: rd.head.clone(), offset: [260, -150] });
      sparkles(hd.clone().add(V(0, .5, 0)), t, gap(29), { n: 6, r: .35, loop: true, life: .8 });
      if (t > tP) sparkles(rd.head, t, tP, { n: 8, r: .35, seed: 4 });
      const lk = seg(t, tLion, tLion + .4) * (1 - SS(seg(t, tP - .05, tP + .25)));
      silhouette('lion', pLion, lk, rig(Tm).pos, { h: 1.65 });
      if (lk > .5) { sparkles(pLion.clone().add(V(0, .8, 0)), t, tLion, { n: 10, r: 1.2, size: .3, seed: 61 }); }
      if (t > tLion + .25 && t < tP) TX.callout('200 kg ≈ {o:1 MALE LION}', t - tLion - .25, tP - tLion - .2, { style: 'tag', size: 48, anchor: pLion.clone().add(V(.3, 1.35, 0)), offset: [-120, -150], in: 'pop' });
      fx.dustPuff(pLion.clone().add(V(.4, 0, 0)), t, tLion + .2, .7, { chips: false });
      S.sfx('drop_plop', tP); S.sfx('sparkle', tP); S.sfx('bass_hit', tLion + .2); S.sfx('reverse_whoosh', tP - .1);
      S.lights.focus(hd); S.cam(rig, Tm, lay(punch(t, tLion, 2), punch(t, tP, 3), S.impact(t, tLion + .2, .008))); return { focus: hd };
    };
  });

  // ===================== S14 (lines 31-32) sled delivery, finger flick, box into the pond =====================
  const sledStop = W(31, 'Zed'), sX0 = -11, sXs = -3.8, sZ = -4.7;
  const sledX = t => L(sX0, sXs, SS(seg(t, gap(30) - .6, sledStop)));
  const tFlick = W(32, 'Thanks') + .15, tB1 = tFlick + .22, tB2 = tB1 + .36;   // P5: faster flight so the splash reads before the cut
  const zP = tw(-3.8, 0, -6.55), pB1 = tv(1.5, RY + .17, 1.2), pPond = tv(13, .14, 25);
  const boxPath = (t, p0) => { if (t < tB1) { const k = seg(t, tFlick, tB1); const p = p0.clone().lerp(pB1, k); p.y += Math.sin(PI * k) * 2.2; return p; }
    const k = seg(t, tB1, tB2); const p = pB1.clone().lerp(pPond, k); p.y += Math.sin(PI * k) * 4.0 - .25 * seg(t, tB2, tB2 + .4); return p; };
  const pullers = (t) => { const x = sledX(t), mv = t < sledStop ? 1 : .15;
    return [0, 1, 2].map(i => ({ pos: tw(x + 2.9 + (i === 1 ? 1.0 : 0), SW, sZ + (i - 1) * .55), rotY: PI / 2, variant: [0, 1, 3][i], state: 'crawl', phase: [0, .93, .41][i], speed: mv * [1, 1.13, .9][i] })); };
  let box0 = null;
  const sledScene = (t, o = {}) => {
    T.set({ time: 'day', g10: 1, shadowR: o.shadowR }); S.use('T', t);
    const x = sledX(t), sp = [600 + x, SW, sZ];
    sled.visible = true; sled.position.set(...sp); sled.rotation.set(0, PI / 2, 0); sled.scale.set(1.15, 1, 1.9);   // P7: deck long enough for crawling Pete
    const P = pullers(t); crowd.pose({ people: P }, t);
    P.forEach((q, i) => stick(ropes[i], [sp[0] + 1.18, .36, sp[2] + (i - 1) * .2], [q.pos[0] + .15, .5, q.pos[2]]));
    const flicked = t >= tFlick;
    const rp = pete.pose({ pos: [sp[0] - .05, SW + .235, sp[2]], rotY: PI / 2 + (t > sledStop ? -.6 : 0), pose: 'crawl_box', phase: 0, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy', sweat: .8, sag: .5, tremble: .4,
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
      return S.R.state(L3([600 + x + 1.2, 1.5, 1.6], tw(-2.0, 1.9, .9), k), L3([600 + x + 1.4, .45, -4.8], tw(-3.6, .85, -5.5), k), 42); };   // P7: road-side tracking, pullers mid-ground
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
      if (t < sledStop) fx.dustPuff(tv(sledX(t) - .7, SW, sZ), t, Math.floor((t - gap(30)) / .25) * .25 + gap(30), .35, { chips: false, life: .6 });   // P5: runners kick up dust
      sparkles(V(...A3(r.handR)), t, tFlick, { n: 8, r: .4, size: .22, seed: 71 });
      const c = hd.clone().lerp(rp.head, .4); S.lights.focus(c); S.cam(rig, Tm, lay(S.impact(t, tFlick, .012), punch(t, tFlick, 2.5), whipOut(Tm, d, .55, .2))); return { focus: c };
    };
  });
  add(W(32, 'Pete') - .05, 'S14b into the pond', 'exteriorDay', d => {
    const rig = S.move({ pos: tw(4.5, 4.8, 33.5), look: tw(8.2, 1.4, 17), fov: 44 }, { pos: tw(7.0, 3.6, 32.5), look: tw(12.0, .7, 23.5), fov: 42 }, 0, d + .3);
    const s0 = W(32, 'Pete') - .05;
    return (Tm, t) => {
      sledScene(t, { shadowR: 30 });
      zed.pose({ pos: zP, rotY: .3, pose: 'stand', expr: 'happy', handL: { p: [-.18, .75, .2] } }, t); cup.visible = true;
      fx.dustPuff(pB1.clone().setY(RY), t, tB1, .6);
      fx.heavyWater(pPond.clone().setY(.1), t, tB2, { floorY: .04, g: 9.8, count: 7, size: 1.4, v: [0, 5, 0] });
      fx.shockLines(pPond.clone().setY(.06), t, tB2, { size: 1.3, color: '#c8f0ff', rays: false });
      ripples(pPond.clone().setY(.06), t, tB2, { n: 4, r: 2.6, life: 1.2 }); fx.dustPuff(pPond.clone().setY(.08), t, tB2, 1.0, { chips: false, color: '#dff6ff', life: .7 });
      sparkles(pPond.clone().setY(.8), t, tB2, { n: 10, r: 1.0, size: .3, color: '#c8f4ff', seed: 81, rise: .6 });
      fx.dustPuff(pB1.clone().setY(RY), t, tB1, .5, { chips: true }); fx.shockLines(pB1.clone().setY(RY), t, tB1, { size: .5, rays: false });
      if (t > tB2) TX.callout('PLOP.', t - tB2, d - (tB2 - s0) + .15, { style: 'cyan', size: 120, at: [.5, .2], in: 'drop' });
      S.sfx('bonk', tB1); S.sfx('splash', tB2); S.sfx('drop_plop', tB2); S.sfx('water_pour_heavy', tB2 + .05, -8);
      const c = pPond.clone(); S.lights.focus(c); S.cam(rig, Tm, lay(whipIn(Tm, 0, .55, .2), S.impact(t, tB2, .012))); return { focus: c, fx: T.fxWide };
    };
  });

  // ===================== S15 (line 33) YEAR 1 montage: street car press -> park (neighbours, pigeon) -> SPACE STATION -> bus bench =====================
  // P5: bigger montage + 2 new locations (street car lift, space-station zero-G cutaway). Cuts on word boundaries of line 33.
  const gymZ = tw(19.6, 0, 12.6);
  const s15a = Ls(33) - .05, s15b = W(33, 'neighbours') - .1, s15c = W(33, 'confused') - .3, s15d = W(33, 'Astronauts') - .15, s15e = W(33, 'Zed', 1) - .12;
  const parkSet = (t, o = {}) => { T.set(Object.assign({ time: 'day', g10: 1, carCrush: [1, 1, 0, 1, 1] }, o)); S.use('T', t); };
  // --- S15a: STREET — Zed clean-and-jerks the yellow parked car (car[2], its own spot x -22 south lane), neighbours crawl past ---
  const carSpot = tw(-22, RY, 2.45), zCar = tw(-19.4, RY, 2.3), latL = V(-1, 0, 0);   // Zed faces north (camera on the north sidewalk)
  const CROWD15 = [{ p: [-27.5, RY, -.6], state: 'crawl', var: 1 }, { p: [-15.5, RY, -.4], state: 'crawl', rotY: -PI / 2, var: 2 }, { p: [-25, SW, 4.6], state: 'flat', rotY: PI / 2, var: 3 },
    { p: [-14.5, SW, 4.8], state: 'crawl', rotY: -PI / 2, var: 0 }, { p: [-17.2, RY, -1.6], state: 'strain', rotY: -.5, var: 1 }, { p: [-13.5, SW, -4.6], state: 'crawl', var: 2 }, { p: [-29, SW, -4.8], state: 'flat', rotY: 0, var: 0 }];
  add(s15a, 'S15a street car press', 'exteriorDay', d => {
    const tDip = W(33, 'Zed') - .3, tUp = W(33, 'lifts') - .05, tTop = W(33, 'cars') - .05;
    const rig = S.keys([[0, { pos: tw(-18.9, .6, -3.0), look: tw(-21.0, 1.2, 2.3), fov: 48 }], [d * .55, { pos: tw(-19.8, .55, -3.2), look: tw(-21.0, 1.9, 2.3), fov: 50 }],
      [d + .3, { pos: tw(-20.9, .5, -3.4), look: tw(-21.0, 2.3, 2.3), fov: 54 }]]);   // P6: low angle, tilting up with the lift
    return (Tm, t) => {
      // time-lapse into YEAR 1: day/night strobe on twos + snow flurry for the first .55 s
      const tl = Tm < .5, ph = Math.floor(Tm * 12) % 4;
      T.set({ time: 'day', g10: 1, carCrush: [1, 1, 0, 1, 1], shadowR: 22 }); S.use('T', t);
      crowd.pose({ people: streetPeople(t, s15a, CROWD15) }, t);
      // anticipation squat (hand down to the bumper) -> snatch overhead with overshoot -> pump
      const dip = SS(seg(t, tDip, tDip + .35)), up = seg(t, tUp, tTop), os = t > tTop ? Math.sin(clamp((t - tTop) / .45) * PI) * Math.exp(-(t - tTop) * 3) : 0;
      const pump = t > tTop + .4 ? .06 * Math.sin((t - tTop - .4) * 7) : 0;
      const hy = L(L(1.0, .5, dip), 2.6, out3(up)) + .1 * os + pump, hx = L(-.5, -.66, up);
      const r = zed.pose({ pos: zCar, rotY: PI, pose: 'stand', expr: up > 0 ? 'determined' : 'happy', eyes: up > .9 ? 'half' : 'open', mouth: up > 0 && up < 1 ? 'X' : 'S',
        hipY: -.16 * dip * (1 - out3(up)) + .02 * os, lean: .12 * dip * (1 - up) - .05 * up,
        handR: { p: [-hx, hy, .05], pole: [1, -.2, 0] }, handL: { p: [-.32, .85 + .2 * up, .12], pole: [-1, -.4, 0] }, fistL: 1, fistR: 1 }, t);
      thick(1.85); zshadow(zCar, 1.25);
      const hl = r.handR.clone(), lift = t >= tUp;
      const cc = lift ? hl.clone().addScaledVector(latL, 1.95).add(V(0, -.2, 0)) : V(...carSpot);
      if (lift) cc.lerp(V(...carSpot), 1 - out3(seg(t, tUp, tUp + .18)));
      placeV(car, cc, PI); if (lift) car.g.rotation.set(0, PI, -.08 * os + .05 * (1 - up) - pump * .4);
      fx.contactShadow([cc.x, RY + .01, cc.z], 2.6, { sx: 1.6, opacity: .45, lift: Math.max(0, cc.y - RY) });
      const g = tv(-19.4, RY, 2.3);
      dustRing(g, t, tTop, 1.0); fx.floorCracks(g, t, tTop, { size: 1.1, seed: 3 }); fx.dustPuff(V(...carSpot), t, tUp, 1.2, { chips: true });
      fx.shockLines(hl, t, tTop + .02, { size: .9, color: '#ffe060', burst: true, rays: true });
      sparkles(hl.clone().add(V(0, .4, 0)), t, tTop, { n: 14, r: 1.5, size: .36, seed: 5, life: 1.0 });
      if (Tm < .7) fx.seasonsParticles('snow', t, { center: A3(ahead(rig(Tm), 3.2)), size: [5, 3.4, 2], count: 140, wind: 1.4 });
      const hd = headOf(r);
      TX.callout('YEAR 1', Tm - .05, d + .1, { in: 'whip', at: [.04, .12], align: 'left', size: 104 });
      const hit = t > tTop ? (TX.callout('STRENGTH {r:x10}', t - tTop, d - (tTop - s15a) + .1, { style: 'yellow', size: 100, at: [.66, .87], in: 'slam' }).hit || 0) : 0;
      S.flash(t, [tTop + hit], .15); S.sfx('whoosh', s15a); S.sfx('strain', tDip); S.sfx('metal_ping', tUp); S.sfx('bass_hit', tTop + hit); S.sfx('thud_heavy', tTop);
      S.lights.focus(hd); S.cam(rig, Tm, lay(S.impact(t, tTop, .02), punch(t, tTop, 3))); return { focus: hd, fx: T.fxWide };
    };
  });
  // --- S15b: PARK — piggyback neighbours, tracking dolly with the gym rig passing in the foreground ---
  add(s15b, 'S15b lifts neighbours', 'exteriorDay', d => {
    const x0 = 13.6, vz = 1.1;
    const rig = T2 => { const x = x0 + vz * T2; return S.R.state([600 + x + 3.6 - .4 * T2, .8 + .3 * SS(seg(T2, 0, d)), 12.6 + 4.6], [600 + x + .2, 1.05, 12.6], 42); };
    return (Tm, t) => {
      parkSet(t);
      const x = x0 + vz * Tm, ph = (x - x0) / STRIDE;
      const r = zed.pose(Object.assign({ pos: tw(x, 0, 12.6), rotY: PI / 2, pose: 'stand', expr: 'happy', eyes: 'half', handL: { p: [-.5, .78, .1], pole: [0, -1, 0] }, handR: { p: [.5, .78, .1], pole: [0, -1, 0] } }, zwalk(ph, .2)), t);
      thick(1.85); zshadow(tw(x, 0, 12.6), 1);
      const pL = r.handL, pR = r.handR, bob = .03 * Math.sin(ph * 2 * PI * 2);
      crowd.pose({ people: [{ pos: [pL.x, pL.y + .02 + bob, pL.z], rotY: PI / 2 - .4, variant: 1, state: 'wave', scale: .85, phase: .3 }, { pos: [pR.x, pR.y + .02 - bob, pR.z], rotY: PI / 2 + .4, variant: 2, state: 'wave', scale: .95, phase: 1.1 },
        { pos: tw(x + 3.2, 0, 13.6), rotY: -PI / 2, variant: 3, state: 'flat' }, { pos: tw(x - 3, 0, 11.4), rotY: PI / 2, variant: 0, state: 'crawl', speed: .8 }] }, t);
      const hd = headOf(r);
      fx.speedLines([-1, 0], t, .45, { clear: .3, density: .6 });
      TX.callout('NEIGHBOURS: {g:2}', t - s15b, d + .1, { style: 'tag', size: 56, at: [.5, .86] });
      S.sfx('footsteps_light', s15b + .1); S.sfx('whoosh', s15b);
      S.lights.focus(hd); S.cam(rig, Tm, whipIn(Tm, 0, -.45)); return { focus: hd };
    };
  });
  // --- S15c: pigeon lands on the tuft (flaps in, feathers), slow push-in ---
  add(s15c, 'S15c confused pigeon', 'exteriorDay', d => {
    const zp = tw(17.5, 0, 12.6), tLand = s15c + .35;
    const rig = S.glide({ p: tw(17.5, 1.25, 12.6), dist: 4.6, yaw: .5, dy: .25, screen: [.5, .56], fov: 38 }, { dist: 3.5, yaw: .3, dy: .1 }, 0, d + .3);
    return (Tm, t) => {
      parkSet(t);
      const look = t > tLand ? -.15 - .05 * Math.exp(-(t - tLand) * 6) : 0;
      const r = zed.pose({ pos: zp, rotY: .2, pose: 'stand', expr: 'skeptical', eyes: 'open', gaze: [0, t > tLand ? 1 : .4], look: [0, look], hipY: t > tLand ? -.03 * Math.exp(-(t - tLand) * 5) : 0, handL: { p: [-.3, .62, .12] }, handR: { p: [.3, .62, .12] } }, t);
      thick(1.85); zshadow(zp, 1);
      const tf = zed.rig.tuft; tf.updateWorldMatrix(true, true); const tip = (tf.children[0] || tf).localToWorld(V(-.1, .44, 0)), perchP = tip.clone().add(V(0, -.05, 0));
      const k = seg(t, s15c - .05, tLand), from = perchP.clone().add(V(1.6, 1.1, .6)), pp = from.lerp(perchP, out3(k)); pp.y += Math.sin(PI * k) * .25;
      const settle = t > tLand ? Math.exp(-(t - tLand) * 7) * Math.sin((t - tLand) * 30) * .03 : 0; pp.y -= settle;
      pigeon.set(pp, k < 1 ? -1.0 : .5 + .4 * Math.sin(Math.floor(t * 4)), k < 1 ? 1 : Math.max(0, 1 - (t - tLand) * 4), t, k >= 1 ? 1 : 0);
      if (t > tLand) sparkles(perchP, t, tLand, { n: 6, r: .35, color: '#ffffff', size: .14, rise: -.3, seed: 21, life: .8 });
      TX.callout('?', t - tLand - .05, d + .1, { style: 'white', size: 120, anchor: tip.clone().add(V(0, .3, 0)), offset: [170, -110], in: 'pop', hold: 'wiggle', leader: false });
      if (t > W(33, 'pigeon')) TX.callout('VERY CONFUSED PIGEON', t - W(33, 'pigeon'), d - (W(33, 'pigeon') - s15c) + .1, { style: 'tag', size: 46, at: [.66, .9] });
      S.sfx('pigeon_flap', s15c); S.sfx('ui_blip', tLand + .1);
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm, lay(whipIn(Tm, 0, .4), S.impact(t, tLand, .006))); return { focus: tip };
    };
  });
  // --- S15d: NEW LOCATION — space station: astronaut floats, x-ray bones thin out, label ≈1–1.5 % bone / month ---
  add(s15d, 'S15d space station zero G', 'interiorWarm', d => {
    const c = ST.origin.clone(), aP = c.clone().add(V(-.1, -1.05, -.55));
    const rig = S.keys([[0, { pos: [c.x - 2.5, c.y + .3, c.z + 1.6], look: [c.x + .4, c.y - .3, c.z - 1.2], fov: 48 }], [d * .55, { pos: [c.x - 1.9, c.y + .1, c.z + 1.7], look: [c.x + .4, c.y - .3, c.z - 1.2], fov: 47 }],
      [d + .3, { pos: [c.x - 1.4, c.y, c.z + 1.75], look: [c.x + .45, c.y - .3, c.z - 1.2], fov: 46 }]]);
    const tB = W(33, 'bone'), tX0 = W(33, 'lose') - .3;
    return (Tm, t) => {
      ST.set({ t0: s15d }); S.use('ST', t);
      const fl = Tm, bob = V(.05 * Math.sin(fl * .9), .08 * Math.sin(fl * 1.2), 0);
      const p = aP.clone().add(bob).add(V(.08 * fl, 0, 0));
      const ra = astro.pose({ pos: A3(p), rotY: -.35 + .12 * Math.sin(fl * .7), pose: 'float', float: { roll: .25 + .12 * fl, pitch: -.15 + .04 * Math.sin(fl) }, eyes: t > tB ? 'wide' : 'open', expr: 'surprised', mouth: 'O',
        footL: { p: [-.1, .02 + .06 * Math.sin(fl * 1.4), -.05], plant: 0 }, footR: { p: [.12, .1 + .06 * Math.sin(fl * 1.4 + 1), .06], plant: 0 } }, t);
      // x-ray scan: bones appear, then visibly thin (fantasy shorthand for the real slow loss)
      const hd = ra.head.clone();
      TX.callout('ZERO G', t - s15d - .15, d + .1, { in: 'whip', at: [.04, .12], align: 'left', size: 92, style: 'cyan' });
      if (t > tB - .05) TX.callout('BONE {r:−1–1.5 %} / MONTH', t - tB + .05, d - (tB - s15d) + .1, { style: 'white', size: 60, anchor: hd.clone().add(V(0, -.55, 0)), pinAt: [.7, .84], in: 'pop', sub: 'REAL ASTRONAUTS · MUSCLE SHRINKS TOO' });
      S.sfx('whoosh_big', s15d); S.sfx('ui_blip', tX0); S.sfx('counter_click', tB);
      S.lights.focus(hd); S.cam(rig, Tm, whipIn(Tm, 0, .5, .25)); return { focus: hd };
    };
  });
  // --- S15e: PARK — bench-pressing the school bus, chart pip: Zed's line rises, astronaut line falls ("does the reverse") ---
  add(s15e, 'S15e bench press bus + chart', 'exteriorDay', d => {
    const bp = tw(21.5, .56, 11.95);
    const rig = S.move({ pos: tw(19.0, .95, 16.0), look: tw(20.8, .95, 11.9), fov: 46 }, { pos: tw(19.3, 1.0, 15.5), look: tw(20.8, 1.0, 11.9), fov: 44 }, 0, d + .3);   // P8: low side angle, clear of the tyre (23,13.8) and posts   // P8: low side angle, no posts in the path
    const tR = W(33, 'reverse');
    return (Tm, t) => {
      parkSet(t, { busCrush: 0 });
      const pr = .5 + .5 * Math.cos((t - s15e) * 2 * PI * .9), hy = .45 + .3 * pr;
      const r = zed.pose({ pos: bp, rotY: 0, pose: 'lie_back', eyes: 'half', expr: 'happy', mouth: 'S', handL: { p: [-.3, hy, -1.0], pole: [-1, 0, 0] }, handR: { p: [.3, hy, -1.0], pole: [1, 0, 0] } }, t);
      thick(1.85);
      const hm = r.handL.clone().lerp(r.handR, .5);
      placeV(bus, hm.clone().add(V(0, -.28, 1.0)), 0);
      fx.contactShadow([hm.x, 0, hm.z], 5, { sx: 2, opacity: .5, lift: hm.y });
      const tCh = s15e + .6; MG.growthChart(t - tCh, d - .5, { layout: 'full', astro: true, a: .15, b: Math.max(.7, tR - tCh + .1), badge: 'x10', title: 'STRENGTH OVER TIME', inDur: .25 });   // P6: full-frame, readable
      const top = Math.floor((t - s15e) * .9 + .5) / .9 + s15e;   // each lock-out
      if (t > s15e + .2) { fx.shockLines(hm.clone().add(V(0, .4, .6)), t, top, { size: .9, color: '#ffe060', rays: false }); sparkles(hm.clone().add(V(0, .6, .8)), t, top, { n: 8, r: 1.2, size: .3, seed: 7 }); }
      if (t > tR) { fx.shockLines(hm, t, tR, { size: 1.6, color: '#ffe060' }); sparkles(hm, t, tR, { n: 16, r: 1.8, size: .4, seed: 8 }); }
      S.sfx('metal_ping', s15e + .3); S.sfx('sting_brass', tR);
      const hd = headOf(r); S.lights.focus(hd); S.cam(rig, Tm, lay(whipIn(Tm, 0, -.5), punch(t, tR, 3))); return { focus: hd };
    };
  });

  // ---------- THUMBNAIL stills (only with ?thumb in the URL; never in the video) ----------
  if (typeof location !== 'undefined' && location.search.includes('thumb')) {
    const zT = tw(-19.4, RY, 2.3), latX = V(1, 0, 0);
    // A (900): 10G day 1 -- Zed squashed face-down on the street, glazed panic, cracks
    add(900, 'THUMB A crushed', 'exteriorDay', d => (Tm, t) => {
      T.set({ time: 'day', g10: 1, carCrush: [1, 1, 0, 1, 1], shadowR: 22 }); S.use('T', t);
      crowd.pose({ people: streetPeople(t, 900, CROWD15.filter(q => q.p[2] > 3 || q.p[0] < -24)) }, t);
      const r = zed.pose({ pos: zT, rotY: PI, pose: 'lie_back', dense: .8, sag: 1, eyes: 'wide', expr: 'panic', mouth: 'O', sweat: 1, tremble: 0, gaze: [0, 0] }, t);
      const hd = headOf(r); fx.floorCracks(tv(-19.4, RY, 1.2), t, t - 1, { size: 1.6, seed: 4 });
      const k = { pos: [hd.x + .3, hd.y + 1.45, hd.z - 1.0], look: [hd.x, hd.y, hd.z + .05], fov: 46 }; const rig = S.move(k, k, 0, 1);
      S.lights.focus(hd); S.cam(rig, 0, null); return { focus: hd };
    });
    // B (910 bus / 920 car): YEAR 1 -- Zed holds it overhead, smug, neighbours crawl behind
    const lift = (start, C, len) => add(start, 'THUMB lift', 'exteriorDay', d => (Tm, t) => {
      T.set({ time: 'day', g10: 1, carCrush: [1, 1, 0, 1, 1], busCrush: 0, shadowR: 22 }); S.use('T', t);
      crowd.pose({ people: streetPeople(t, 900, CROWD15.filter(q => q.p[2] > 3 || q.p[0] < -24)) }, t);
      const r0y = zed.pose({ pos: zT, rotY: PI, pose: 'jump', jumpH: 0 }, t).handR.y + .1;
      const r = zed.pose({ pos: zT, rotY: PI, pose: 'jump', jumpH: 0, ceilY: r0y + .25, expr: 'happy', eyes: 'half', mouth: 'S', gaze: [0, 0], fistL: 1, fistR: 1 }, t);
      thick(1.85); zshadow(zT, 1.25);
      const hR = r.handR.clone().lerp(r.handL, .5); hR.y = Math.max(r.handR.y, r.handL.y); placeV(C, hR.clone().add(V(-.35, .3, 0)), PI); C.g.rotation.set(0, PI, -.05);
      fx.contactShadow([hR.x, RY + .01, hR.z], len, { sx: 1.6, opacity: .4, lift: hR.y });
      const g = tv(-19.4, RY, 2.3); fx.floorCracks(g, t, t - .4, { size: 1.4, seed: 3 }); dustRing(g, t, t - .25, 1.2);
      fx.shockLines(hR, t, t - .06, { size: 1.1, color: '#ffe060', burst: true, rays: true }); sparkles(hR.clone().add(V(0, .5, 0)), t, t - .3, { n: 16, r: 1.6, size: .4, seed: 5, life: 1.0 });
      const hd = headOf(r);
      const k = { pos: tw(-19.15, .3, .35), look: tw(-19.4, 1.75, 2.3), fov: 72 }; const rig = S.move(k, k, 0, 1);
      S.lights.focus(hd); S.cam(rig, 0, null); return { focus: hd, fx: T.fxWide };
    });
    lift(910, bus, 6); lift(920, car, 3);
    // C (930-939): character turnaround for a reference sheet. 930 front, 931 3/4, 932 side, 933 back, 934 happy, 935 panic, 936 determined, 937 flex
    const TA = [[0, {}], [.65, {}], [PI / 2, {}], [PI, {}], [0, { expr: 'happy', mouth: 'S' }], [0, { expr: 'panic', eyes: 'wide', mouth: 'O', sweat: 1 }], [0, { expr: 'determined', mouth: 'X' }], [0, { pose: 'flex', expr: 'happy', mouth: 'S' }]];
    TA.forEach(([ry, o], i) => add(930 + i, 'THUMB turn', 'exteriorDay', d => (Tm, t) => {
      T.set({ time: 'day', g10: 1, shadowR: 22 }); S.use('T', t);
      S.sets.T.group.visible = false; S.sets.H.group.visible = false; S.core.scene.background = new S.THREE.Color('#dfe9f2'); S.core.scene.fog = null;
      const p = tw(10, SW, -30);
      const r = zed.pose(Object.assign({ pos: p, rotY: ry, pose: 'stand', expr: 'neutral', eyes: 'open', mouth: 'S', blink: false, gaze: [0, 0] }, o), t);
      zshadow(p, 1.1); const hd = headOf(r);
      const k = { pos: [p[0], 1.15, p[2] + 4.6], look: [p[0], .98, p[2]], fov: 15.5 }; const rig = S.move(k, k, 0, 1);
      S.lights.focus(hd); S.cam(rig, 0, null); return { focus: hd };
    }));
  }

  // ---------- finalize: durations from the next start (last shot runs to gap(33) = ACT3 start) ----------
  shots.sort((a, b) => a.start - b.start);
  return shots.map((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : gap(33); const fn = s.make(end - s.start);
    return { start: s.start, name: s.name, fx: s.fx, fn }; });
}
