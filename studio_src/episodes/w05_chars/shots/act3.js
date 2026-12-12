// ACT 3 (90.4-141.4 s) — OWNER: ACT3. Beats 7-9 + ending. Contract: build(S) -> [ { start, cut, fx, name, fn(T, t) } ].
// Timing follows sentences.txt / words.json (cue.w(i) = word start). Every shot = hard cut + one smootherstep glide (creep).
// Extras owned by this file (documented per CONTRACTS):
//   * loose feathers (Nutmeg gag, Stapp) + ruffled head tufts parented to nutmeg.rig.head, and a bump on Zed's head
//     (z9). They are hidden every frame by wrapping S.fx.reset (called from S.use), so they never leak into other shots.
//   * centrifuge wind-down uses an integrated angle (lab.spinAngle) so the arm never jumps between shots.
export default function build(S) {
  const { V, THREE, core, cue, seg, twos, ones } = S;
  const ss = S.ease.smoother, clamp = x => Math.min(1, Math.max(0, x)), L = S.L;
  const A = S.sets.A, Z = S.chars.zed, N = S.chars.nutmeg, B = S.chars.body;
  const LX = 400, lw = (x, y, z) => [LX + x, y, z];                       // lab local -> world
  const w = i => cue.w(i);

  // ---------------- extra props (toon, inked by the engine outline pass) ----------------
  const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
  const featherG = new THREE.SphereGeometry(1, 12, 8);
  const mkFeather = (par, col) => { const m = new THREE.Mesh(featherG, toon(col)); m.castShadow = true; m.visible = false; par.add(m); return m; };
  const loose = [0, 1, 2, 3, 4].map(i => mkFeather(core.scene, i % 2 ? '#9a6a44' : '#c8a07a'));
  const tufts = [0, 1, 2].map(i => mkFeather(N.rig.head, i === 1 ? '#c8a07a' : '#9a6a44'));
  const bump = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toon('#ff9a9a')); bump.visible = false; Z.rig.head.add(bump);
  bump.position.set(.2, .3, .06); bump.scale.set(.1, .075, .1);       // head-local (model units), Zed's right side of the crown
  const extras = [...loose, ...tufts, bump];
  // SET_A workaround: a hidden ceiling swaps its crack mesh to the wall ghost material, whose missing userData.u
  // makes bedroom.update() crash on the next frame. Give that ghost material dummy uniforms before every S.use('A').
  const ceilGuard = () => { const c = A.walls && A.walls.ceiling; if (!c || !c.hidden) return;
    c.g.traverse(o => { if (o.isMesh && o.material && !o.material.userData.u) o.material.userData.u = { uReach: { value: 0 }, uW: { value: 1 }, uHole: { value: 0 } }; }); };
  const useA = t => { ceilGuard(); return S.use('A', t); };
  const reset0 = S.fx.reset.bind(S.fx);
  S.fx.reset = (...a) => { const r = reset0(...a); for (const o of extras) o.visible = false; return r; };

  // ---------------- helpers ----------------
  const creep = (Ac, dur, k = .94, extra = {}) => S.glide(Ac, Object.assign({}, Ac, { dist: Ac.dist * k }, extra), 0, dur);
  const SH = [];
  // shot(start, name, set 'A'|'C', camRig, fn(T, t, st) -> focus V3, opt {shake, amp})
  const shot = (start, name, set, cam, fn, opt = {}) => SH.push({ start, name, set, cam, fn, opt });
  const headOf = (ch) => ch.rig.head.getWorldPosition(new THREE.Vector3());
  // lab: centrifuge 1.6 rad/s until the dial turns back, wind-down from T_WD over WD s (integrated angle), then still
  const T_WD = 126.3, WD = 2.5;
  // R1: needle swings with a damped spring (overshoot + settle) instead of an ease
  const dsp = (x, d) => { x = Math.min(1, Math.max(0, x) / d); const c = 1.4 * 1.525;   // R2: ease-in-out with a small overshoot (back)
    return x < .5 ? (Math.pow(2 * x, 2) * ((c + 1) * 2 * x - c)) / 2 : (Math.pow(2 * x - 2, 2) * ((c + 1) * (x * 2 - 2) + c) + 2) / 2; };
  const dialAt = t => t < 134.5 ? 10 - 9 * dsp(ones(t) - 126.1, 1.5) : 1 - .65 * dsp(ones(t) - 134.6, 2.6);
  const dialTurnAt = t => (10 - dialAt(t)) * .16;
  const labState = (st, t) => {
    const a = t < T_WD ? 1.6 * t : 1.6 * T_WD + st.spinAngle(t, T_WD, 1.6, 0, WD);
    st.centrifuge(a, t < T_WD ? 1.6 : 1.6 * (1 - clamp((t - T_WD) / WD)));
    st.dial(dialAt(t));
    st.lights(t < 126 ? 1 : L(1, .55, ss(seg(t, 126.2, 128.4))));
  };
  // Zed's long-term body: time-lapse in 3-frame steps
  const step3 = t => Math.floor(t * 10) / 10;
  const denseAt = t => t < 112.3 ? 0 : clamp((step3(t) - 112.3) / 9.0);
  const seasonAt = t => (Math.floor((t - 112.3) * 10) / 12 + .3) % 1;   // one year per 1.2 s
  const dustAt = t => t < 110.9 ? 0 : t < 112.3 ? .3 * seg(t, 110.9, 112.3) : L(.3, .95, seg(step3(t), 112.3, 121.4));
  const clockAt = t => 7 + Math.max(0, t - 110.9) * 9;
  // Zed lying in bed: feet near the foot end, head toward the pillow (-z)
  const FEET = [-1.85, -.02];
  const bedZed = (t, p) => { const y = A.mattTop(FEET[0], -.75) - .03; return Z.pose(Object.assign({ pos: [FEET[0], y, FEET[1]], rotY: 0 }, p), t); };

  // ====================================== BEAT 7: the twist (lab, chalk board) ======================================
  // 1. lab wide: Nutmeg at the board (stage 1), turns to camera on "twist"
  shot(90.40, 'twist_wide', 'C', creep({ p: lw(3.5, 1.35, -4.8), dist: 4.7, yaw: .5, dy: .25, screen: [.5, .5], fov: 35 }, 2.35, .92),
    (T, t, st) => {
      st.board(1);
      const g = t < 91.47 ? { gesture: 'point', point: lw(3.4, 2.3, -5.85), gT: t - 90.2 } : { gesture: 'explain', gT: t - 91.47, brow: 'raised' };
      N.pose(Object.assign({ pos: lw(3.0, 0, -4.32), rotY: t < 91.47 ? -.1 : .35, mouth: 'X' }, g), t);
      return headOf(N);
    });
  // 2. over-shoulder on the board: the lying man is chalked in (1 -> 2) while Nutmeg points along it
  shot(92.75, 'board_draw', 'C', S.glide({ p: lw(3.95, 1.95, -5.88), dist: 2.9, yaw: -.1, dy: -.15, screen: [.5, .5], fov: 38 },
    { p: lw(4.05, 1.9, -5.88), dist: 2.55, yaw: -.04, dy: -.15, screen: [.5, .5], fov: 38 }, 0, 3.9),
    (T, t, st) => {
      const k = seg(t, 92.95, 95.4); st.board(1 + k);
      N.pose({ pos: lw(2.6, 0, -4.32), rotY: -.25, gesture: 'point', point: lw(3.9 + .8 * ss(k), 1.75, -5.85), gT: t - 92.6, mouth: 'X' }, t);
      return V(LX + 4.05, 1.9, -5.88);
    });
  // 3. MCU Nutmeg: "So humans survive far more G."
  shot(96.65, 'nutmeg_mcu', 'C', creep({ p: lw(3.0, .98, -4.32), dist: 2.1, yaw: -.55, dy: .05, screen: [.42, .45], fov: 35 }, 3.05, .93, { yaw: -.45 }),
    (T, t, st) => {
      st.board(2);
      N.pose({ pos: lw(3.0, 0, -4.32), rotY: -.25, gesture: 'explain', gT: t - (w(219) - .08), brow: t > w(222) - .1 ? 'raised' : undefined, mouth: t > w(223) ? 'S' : 'X' }, t);
      return headOf(N);
    });
  // 4. board close: rocket sled is chalked (2 -> 3), speedlines kick in on "Stapp"
  shot(99.70, 'board_sled', 'C', S.glide({ p: lw(4.9, 1.7, -5.88), dist: 2.9, yaw: .1, dy: -.1, screen: [.5, .5], fov: 35 },
    { p: lw(5.2, 1.55, -5.88), dist: 1.9, yaw: .04, dy: -.1, screen: [.5, .5], fov: 35 }, 0, 3.75),
    (T, t, st) => {
      st.board(2 + seg(t, 99.85, 101.7));
      const k = seg(t, w(231) - .05, w(231) + .25);
      if (k > 0) S.fx.speedLines([1, 0], t, .75 * k, { mode: 'parallel', center: lw(5.25, 1.55, -5.88), clear: .24, density: .55 });
      return V(LX + 5.2, 1.55, -5.88);
    });
  // 5. Nutmeg acts the 46 G: blasted back, feathers fly off (gag), settles ruffled
  const BLAST0 = w(235) - .05, BLAST1 = 105.55;
  shot(103.45, 'nutmeg_blast', 'C', creep({ p: lw(3.0, .72, -4.32), dist: 3.0, yaw: .45, dy: .25, screen: [.5, .52], fov: 35 }, 2.95, .9),
    (T, t, st) => {
      st.board(3);
      const on = t >= BLAST0 && t < BLAST1, after = t >= BLAST1;
      const wob = on ? (Math.floor(t * 12) % 2 ? .04 : -.04) : 0;
      N.pose({ pos: lw(3.0, 0, -4.32), rotY: -.2, gesture: on ? 'idle' : 'explain', gT: on ? 1 : t - (after ? BLAST1 : 103.3),
        lean: on ? -.32 + wob : 0, headTilt: on ? .12 : after ? -.12 : 0, eyes: on ? 'closed' : after ? 'half' : 'wide',
        mouth: on ? 'W' : after ? 'X' : 'O', brow: after ? 'worried' : undefined, sweat: after ? .7 : 0, bob: on ? 0 : .5 }, t);
      if (on) S.fx.speedLines([1, 0], t, ss(seg(t, BLAST0, BLAST0 + .12)), { mode: 'parallel', center: headOf(N), clear: .14, density: 1.3 });
      if (t >= BLAST0) { ruffle(t - BLAST0); featherFly(twos(t), BLAST0); }
      return headOf(N);
    }, { shake: BLAST0, amp: .008 });
  // 6. "For about one second." deadpan beat: ruffled, one finger up, last feathers drift through
  shot(106.40, 'one_second', 'C', creep({ p: lw(3.0, 1.0, -4.32), dist: 1.75, yaw: .4, dy: .02, screen: [.56, .46], fov: 35 }, 2.25, .95),
    (T, t, st) => {
      st.board(3);
      N.pose({ pos: lw(3.0, 0, -4.32), rotY: -.2, gesture: 'explain', gT: t - (w(240) - .1), eyes: 'half', brow: t > w(242) - .08 ? 'raised' : 'worried', mouth: 'X', sweat: .5, bob: 0 }, t);
      ruffle(5); featherFly(twos(t), BLAST0);
      return headOf(N);
    });
  // feather gag helpers (pure functions of time)
  const FD = [[.9, .35, .2, 1.3], [1.2, .55, -.15, .7], [.7, .8, .1, -1.1], [1.05, .2, -.3, 2.1], [.8, .65, .35, -.4]];
  function featherFly(t, t0) {
    const h = headOf(N); const a = t - t0; if (a < 0) return;
    loose.forEach((f, i) => { const d = FD[i];
      const fast = Math.min(a, .45), slow = Math.max(0, a - .45);           // blown off fast, then floats down
      const x = h.x + d[0] * fast * 3.2 + slow * .25 * Math.sin(slow * 2.2 + i), y = h.y + .15 + d[1] * fast * 1.2 - slow * (.22 + .04 * i) + .06 * Math.sin(slow * 4 + i);
      if (y < .05) return;
      f.visible = true; f.position.set(x, y, h.z + d[2] + .09 * Math.sin(slow * 1.3 + i));
      f.scale.set(.014, .004, .05); f.rotation.set(d[3] + a * (i % 2 ? 1 : -1) * (a < .45 ? 9 : 1.8), a * 2 + i, Math.sin(slow * 3 + i) * .9); });
  }
  function ruffle(a) {    // 3 stray tufts sticking out of Nutmeg's head (head-local)
    const k = clamp(a / .15);
    const P = [[.13, .2, .05, .5, 0, -.7], [-.05, .26, .02, -.3, 0, .35], [-.16, .14, .06, .2, 0, 1.1]];
    tufts.forEach((f, i) => { const q = P[i]; f.visible = k > 0; f.position.set(q[0], q[1], q[2]); f.rotation.set(q[3], q[4], q[5]); f.scale.set(.03 * k, .11 * k, .014); });
  }

  // ====================================== BEAT 7b: Zed lies down. Forever. (bedroom) ======================================
  // 7. Zed sits up in bed, lies down on "lies"; mattress sinks, relief
  const LIE0 = w(246) - .08;
  shot(108.65, 'bed_liedown', 'A', creep({ p: [-1.85, .8, -.95], dist: 3.0, yaw: .8, dy: 1.05, screen: [.5, .5], fov: 38 }, 2.15, .93),
    (T, t) => {
      const k = ss(seg(twos(t), LIE0, LIE0 + .5));
      A.set({ time: 'morning', bedSag: L(.45, .9, seg(t, LIE0 + .3, LIE0 + .45)), clock: 7.5 }); useA(t);
      const r = bedZed(t, { from: 'strain_up', to: 'lie_back', k, strainMode: 'bed', up: 1,
        expr: t < LIE0 + .4 ? 'pain' : 'happy', sag: L(.6, 0, k), eyes: t < LIE0 + .4 ? 'half' : 'closed', mouth: t < LIE0 + .4 ? 'X' : 'S', blush: k * .6, sweat: L(.6, 0, k) });
      return r.head.clone();
    });
  // 8. "Forever." thumbs up, camera pulls back, dust starts to gather, clock speeds up
  shot(110.75, 'forever_pull', 'A', S.glide({ p: [-1.85, .7, -.95], dist: 2.3, yaw: .95, dy: .7, screen: [.5, .5], fov: 38 },
    { p: [-1.4, .9, -.7], dist: 5.6, yaw: .7, dy: 1.9, screen: [.5, .5], fov: 40 }, .1, 1.55),
    (T, t) => {
      A.set({ time: 'morning', bedSag: .9, dust: dustAt(t), clock: clockAt(t) }); useA(t);
      const r = bedZed(t, { pose: 'thumbs_up', thumb: clamp((twos(t) - (w(248) - .1)) * 6), armHang: .8, eyes: 'closed', expr: 'happy', mouth: 'S', blush: .5 });
      return r.head.clone();
    });

  // ====================================== BEAT 8: long-term (time-lapse) ======================================
  const lyingTL = (t, o = {}) => { A.set(Object.assign({ time: 'season', season: seasonAt(t), bedSag: .9 + .1 * denseAt(t), dust: dustAt(t), clock: clockAt(t) }, o.set || {})); useA(t);
    return bedZed(t, Object.assign({ pose: 'thumbs_up', thumb: 1, armHang: .8, eyes: 'closed', expr: 'happy', mouth: 'S', dense: denseAt(t), blink: false }, o.zed || {})); };
  // 9. seasons through the window (3-frame steps), Zed widens slowly
  shot(112.30, 'seasons_window', 'A', creep({ p: [-1.0, 1.15, -1.6], dist: 3.7, yaw: .62, dy: .15, screen: [.5, .5], fov: 40 }, 1.25, .95),
    (T, t) => lyingTL(t).head.clone());
  // 10. cutaway lab hologram table: The Body grows muscular, flexes on "bigger"
  shot(113.55, 'body_grows', 'C', creep({ p: lw(.4, 1.2, 1.6), dist: 1.55, yaw: .22, dy: .1, screen: [.5, .48], fov: 35 }, 1.5, .92),
    (T, t, st) => {
      st.holo(false);
      const h = st.anchors.holoTop, m = ss(seg(twos(t), w(253) - .05, w(254)));
      const flex = t >= w(254) - .08;
      B.pose({ pos: [h.x, h.y, h.z], rotY: 0, muscular: m, flex, gT: flex ? t - (w(254) - .08) : undefined, pump: !flex,
        mouth: flex ? 'S' : 'O', brow: flex ? 'smug' : 'raised', eyes: 'open' }, t);
      return V(h.x, h.y + .3, h.z);
    });
  // 11. x-ray: Zed's bones get thicker on "thicker"
  shot(115.05, 'xray_bones', 'A', creep({ p: [-1.85, .62, -.95], dist: 2.4, yaw: .85, dy: 1.15, screen: [.5, .5], fov: 38 }, 1.9, .93),
    (T, t) => {
      const r = lyingTL(t);
      S.fx.xray(Z, 1, { t, wipe: seg(t, 115.05, 115.5), thick: ss(seg(twos(t), w(257) - .08, w(257) + .35)) });   // R2: scanline wipe in
      return r.head.clone();
    });
  // 12. side view time-lapse: "Shorter, stronger" — Zed squashes wider + flatter in steps
  shot(116.95, 'dense_widen', 'A', creep({ p: [-1.85, .7, -.9], dist: 2.9, yaw: 1.5, dy: .55, screen: [.5, .52], fov: 35 }, 2.4, .92),
    (T, t) => lyingTL(t).head.clone());
  // 13. high wide: "permanently horizontal" — dust, cobwebs, seasons keep flicking
  shot(119.35, 'horizontal_wide', 'A', creep({ p: [-1.3, .5, -.8], dist: 5.8, yaw: .55, dy: 4.4, screen: [.5, .5], fov: 40 }, 2.4, .93),
    (T, t) => lyingTL(t).head.clone());
  // 14. "A very dense man." time stops, dry deadpan look into the lens
  shot(121.75, 'dense_man', 'A', creep({ p: [-1.85, .7, -1.15], dist: 2.5, yaw: .18, dy: 1.0, screen: [.5, .5], fov: 35 }, 2.55, .95),
    (T, t) => lyingTL(t, { set: { time: 'day', season: .95, bedSag: 1, dust: .95, clock: 9.2 },
      zed: { dense: 1, eyes: 'half', expr: 'neutral', mouth: 'X', gaze: [0, .3], blink: true } }).head.clone());

  // ====================================== BEAT 9: dial back, bonk, cliffhanger ======================================
  const NUT_DIAL = { pos: lw(2.45, 1.0, -1.15), rotY: -.15 };           // perched on the console right of the dial
  const DIAL_GRIP = lw(2.12, 1.47, -1.25);                           // R3: fist rests on the knob's right rim (outside the ridges), no longer inside the knob
  // 15. u9 "Good news!" Nutmeg MCU, lip-sync
  shot(124.30, 'good_news', 'C', creep({ p: lw(2.5, 1.98, -1.18), dist: 2.0, yaw: -.25, dy: -.05, screen: [.45, .45], fov: 35 }, 1.45, .93),
    (T, t, st) => {
      labState(st, t); const talk = cue.talking(t, 'u9');
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'explain', gT: t - (w(267) - .1), eyes: t < 125.3 ? 'wide' : 'open', brow: 'raised', talk, mouth: talk ? cue.viseme(t, 'u9') : 'S' }), t);
      return headOf(N);
    });
  // 16. "I turned the dial back." hand on the dial 10 -> 1, centrifuge winds down behind, lights dim
  shot(125.75, 'dial_back', 'C', creep({ p: lw(2.2, 1.55, -1.3), dist: 2.7, yaw: -.38, dy: .05, screen: [.5, .5], fov: 35 }, 1.6, .9),
    (T, t, st) => {
      labState(st, t); const talk = cue.talking(t, 'u9');
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'turn_dial', dial: DIAL_GRIP, dialTurn: dialTurnAt(t), gT: t - 125.6, talk, mouth: talk ? cue.viseme(t, 'u9') : 'S', gaze: [-.4, .1] }), t);
      return headOf(N);
    });
  // 16b. insert: the centrifuge winds down, arm lights fade
  shot(127.35, 'centrifuge_down', 'C', creep({ p: lw(-3.2, 1.3, -1.6), dist: 6.2, yaw: .55, dy: .9, screen: [.5, .5], fov: 38 }, 1.0, .95),
    (T, t, st) => { labState(st, t); N.pose(NUT_DIAL, t); return V(LX - 3.2, 1.5, -1.6); });
  // 17-18. bedroom: Zed jumps for joy on the bed (two hops), then the big one: head hits the ceiling at BONK
  const HOPS = [[128.62, .22, .42], [129.30, .3, .48]];            // [takeoff, height, airtime]
  const BIG0 = 130.25, BONK = 130.625;                              // BONK = a frame on ones (24 fps)
  let H_BONK = .9, T_LAND = BONK + Math.sqrt(H_BONK / 4.9);         // H_BONK solved per frame: head top touches the ceiling
  const jumpH = t => {
    for (const [t0, h, d] of HOPS) if (t >= t0 && t < t0 + d) { const u = (t - t0) / d; return 4 * h * u * (1 - u); }
    if (t >= BIG0 && t < BONK) { const u = (t - BIG0) / (BONK - BIG0); return H_BONK * (1 - (1 - u) * (1 - u)); }
    if (t >= BONK) { const d = t - BONK; return Math.max(0, H_BONK - 4.9 * d * d); }
    return 0; };
  const crouch = t => { let c = 0;
    // R1: deeper anticipation squat (.28 s, ease-in) and a heavy landing (hits bottom in 2 frames, slow .4 s recovery)
    for (const t0 of [...HOPS.map(h => h[0]), BIG0]) { const d = t0 - t; if (d > 0 && d < .28) c = Math.max(c, Math.pow(Math.sin((1 - d / .28) * Math.PI * .5), 1.5)); }
    for (const l of [...HOPS.map(([t0, , d]) => t0 + d), T_LAND]) { const d = t - l; if (d >= 0 && d < .48) c = Math.max(c, d < .08 ? d / .08 : 1 - Math.pow((d - .08) / .4, .7)); }
    return c; };
  const jumpZed = (t) => {
    const tq = t >= BIG0 - .2 && t < BONK + 1 ? ones(t) : twos(t);
    const bonked = tq >= BONK;
    A.set({ time: 'day', bedSag: .5, ceilingDent: bonked ? clamp((tq - BONK) * 30) : 0, clock: 10 });
    const y = A.mattTop(-1.85, -.85) - .02, base = { pos: [-1.85, y, -.85], rotY: .45, dense: .3, ceilY: A.anchors.ceilingAboveBed.y };   // R1: tuft bends under the ceiling
    const r0 = Z.pose(Object.assign({ pose: 'jump', jumpH: 0 }, base), BONK);           // solve the bonk height
    H_BONK = A.anchors.ceilingAboveBed.y - (r0.head.y + .36 * .85 * .8); T_LAND = BONK + Math.sqrt(H_BONK / 4.9);
    const h = jumpH(tq), cr = crouch(tq), air = h > .01;
    const tk = [...HOPS.map(h => h[0]), BIG0].filter(x => x <= tq).pop(), dk = tk == null ? 9 : tq - tk;   // R2: mattress springs back after takeoff
    const sagJ = air ? Math.max(0, .35 - .32 * Math.exp(-dk * 6) * Math.cos(dk * 22)) : L(.6, 1, cr);
    A.set({ time: 'day', bedSag: sagJ, ceilingDent: bonked ? clamp((tq - BONK) * 30) : 0, clock: 10 });
    const st = useA(t);
    const r = Z.pose(Object.assign({ pose: air ? 'jump' : { jump: .4 * (1 - cr), stand: .6 * (1 - cr), knees_buckle: cr + 1e-3 }, buckle: cr, jumpH: h, hipY: -cr * .14,
      expr: bonked ? 'pain' : 'happy', eyes: bonked ? 'squeeze' : 'open', mouth: bonked ? 'W' : 'L', hit: BONK, blush: bonked ? 0 : .5 }, base), t);
    S.fx.contactShadow([-1.85, y + .01, -.85], 1, { lift: h });
    if (t >= BONK) S.fx.plasterFall(st.anchors.ceilingAboveBed, t, BONK, { floorY: y, count: 8 });
    S.flash(t, [BONK]);
    return r;
  };
  shot(128.35, 'jump_joy', 'A', creep({ p: [-1.85, 1.3, -.85], dist: 4.4, yaw: .6, dy: .25, screen: [.5, .55], fov: 40 }, 1.85, .94),
    (T, t) => jumpZed(t).head.clone());
  shot(130.20, 'bonk', 'A', creep({ p: [-1.85, 1.95, -.85], dist: 3.0, yaw: .75, dy: -.85, screen: [.5, .42], fov: 45 }, 1.35, .95),
    (T, t) => jumpZed(t).head.clone(), { shake: BONK, amp: .016 });
  // 19. lab: "Normal gravity is a gift." Nutmeg warm, centrifuge still, lights low
  shot(131.45, 'gift', 'C', creep({ p: lw(2.2, 1.45, -1.2), dist: 3.9, yaw: -.3, dy: .15, screen: [.5, .52], fov: 35 }, 2.85, .93),
    (T, t, st) => {
      labState(st, t);
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'explain', stick: false, gT: t - (w(278) - .1), mouth: 'S', eyes: t > w(282) - .05 ? 'half' : 'open' }), t);
      return headOf(N);
    });
  // 20. "Also, this dial goes down to zero." close on the dial: the hand creeps it below 1
  shot(134.30, 'dial_zero', 'C', creep({ p: lw(2.2, 1.62, -1.25), dist: 1.85, yaw: -.32, dy: .05, screen: [.5, .5], fov: 35 }, 1.6, .9, { yaw: -.24, dy: -.04 }),
    (T, t, st) => {
      labState(st, t);
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'turn_dial', dial: DIAL_GRIP, dialTurn: dialTurnAt(t), gT: t - (w(283) - .1), mouth: 'S' }), t);
      return st.anchors.dialFront.clone();
    });
  // 21. smug look into the lens, hand still on the dial
  shot(135.90, 'smug', 'C', creep({ p: lw(2.5, 1.98, -1.18), dist: 1.6, yaw: -.15, dy: -.05, screen: [.42, .45], fov: 35 }, 1.4, .86, { yaw: -.07 }),
    (T, t, st) => {
      labState(st, t);
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'turn_dial', dial: DIAL_GRIP, dialTurn: dialTurnAt(t), gT: 2,
        brow: 'smug', mouth: 'S', eyes: 'half', gaze: [.3, 0], headTilt: .1 }), t);
      return headOf(N);
    });
  // 22. z9: Zed (bump on the head, rubbing it) in the lab: "Wait. What happens at zero?"
  shot(137.25, 'z9_zed', 'C', creep({ p: lw(4.2, 1.15, 1.2), dist: 2.7, yaw: -.35, dy: .05, screen: [.45, .45], fov: 35 }, 3.05, .84, { yaw: -.22 }),   // R3: stronger push + drift (was a near-static 2.5 s)
    (T, t, st) => {
      labState(st, t);
      N.pose(Object.assign({}, NUT_DIAL, { gesture: 'smug', mouth: 'S' }), t);
      const talk = cue.talking(t, 'z9');
      const r = Z.pose({ pos: lw(4.2, 0, 1.2), rotY: -.45, pose: 'rub_head', expr: 'skeptical', eyes: 'open', mouth: talk ? cue.viseme(t, 'z9') : 'X', gaze: [-.25, 0] }, t);
      bump.visible = true;
      return r.head.clone();
    });
  // 23. hard cut to black until the end
  shot(140.30, 'black', 'C', creep({ p: lw(4.2, 1.3, 1.2), dist: 2.2, yaw: -.35, dy: .05, screen: [.45, .45], fov: 35 }, 1.1),
    () => { S.fx.blackout(1); return V(LX + 4.2, 1.3, 1.2); });

  // ---------------- wrap into contract shots ----------------
  return SH.map(s => ({ start: s.start, name: s.name, fx: s.set === 'C' ? 'night' : 'interiorWarm', cut: true, fn(T, t) {
    const st = s.set === 'C' ? S.use('C', t, { mood: { bloomT: 1.35 } }) : null;          // bedroom shots call A.set() + S.use('A') themselves
    const focus = s.fn(T, t, st);
    S.lights.focus(focus);
    const lay = s.opt.shake != null ? S.impact(t, s.opt.shake, s.opt.amp) : null;
    S.cam(s.cam, T, lay);
    return { focus };
  } }));
}
