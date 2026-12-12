// ACT 1 (0-48.6 s, beats 1-3) — OWNER: ACT1. Contract: build(S) -> [ { start, cut, fx, name, fn(T, t) } ].
// Timing from sentences.txt / words.json (cue.w(i) = start of word i). Bedroom = set A (origin x=0), lab = set C (x=400).
// Continuity for ACT2: at 48.6 Zed lies on his BACK on the bedroom floor, feet at ZFLOOR, head toward -z,
// floor cracks .25 at impactAt ZIMP (= set default floorImpact), eyes glazed, bedSag 1.
export const ZFLOOR = [-.35, 0, .95], ZIMP = [-.35, .55];
export default function build(S) {
  const { V, cue, fx, chars, sets, seg, twos, ones, L, glide } = S;
  const zed = chars.zed, nut = chars.nutmeg, body = chars.body, A = sets.A, C = sets.C;
  const PI = Math.PI, w = i => cue.w(i);
  const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // R1 heave(x): 0..1 progress as n slow efforts (ease-in rise, then a trembling micro-pause that slips back a bit)
  const heave = (x, n = 3) => { x = Math.min(1, Math.max(0, x)); if (x >= 1) return 1; const i = Math.floor(x * n), f = x * n - i;
    const rise = f < .62 ? sm(f / .62) : 1, slip = f < .62 ? 0 : .035 * Math.sin(Math.PI * (f - .62) / .38); return Math.max(0, (i + rise) / n - slip); };
  const spr = (x, f = 14, z = 6) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(f * x);   // damped spring 0->1
  const BED = [-1.85, 0, -.1];                         // lying on the bed: feet here (y from mattTop), head toward -z
  const ST = [ZFLOOR[0], 0, ZFLOOR[2]];                 // standing spot (falls backwards from here)
  const C0 = C.origin.x;
  const HOLO = C.anchors.holoTop, NUTH = [C0 + .4 - 1.0, 0, 1.6 + .45];   // Nutmeg beside the holo table
  const shots = [];
  const shot = (start, name, fn, o = {}) => shots.push({ start, name, fn, cut: true, ...o });
  const run = (rig, T, layer) => S.cam(rig, T, layer);
  const at = (a) => [a.x, a.y, a.z];
  const LIEDY = -.2;
  const lieOnBed = (p, t) => { const y = A.mattTop(BED[0], -.75) + LIEDY; return zed.pose(Object.assign({ pose: 'lie_back', pos: [BED[0], y, BED[2]], rotY: 0 }, p), t); };

  // ---------------- BEAT 1: HOOK ----------------
  // 1 0.00 Totale bedroom, morning, Zed asleep, mattress deep, slow push-in
  { const rig = glide({ p: [-1.6, .55, -.7], dist: 4.6, yaw: .62, dy: 1.25, screen: [.42, .55], fov: 38 },
                      { p: [-1.75, .6, -.8], dist: 3.6, yaw: .55, dy: 1.0, screen: [.42, .55], fov: 38 }, 0, 4.9);
    shot(0, 'hook_wide', (T, t) => { A.set({ time: 'morning', bedSag: .85 }); S.use('A', t);
      const r = lieOnBed({ eyes: 'closed', sag: .5, blink: false }, t);
      const hk = t < w(13) - .03 ? 0 : t < w(13) + .17 ? 1 : 1 - seg(t, w(13) + .17, w(13) + .25);
      fx.horseSilhouette([-1.85, 0, -.8], hk, { height: 2.0, push: .6 });
      S.lights.focus(V(-1.85, .6, -.8)); run(rig, T); return { focus: r.head.clone() }; }); }
  // 2 4.90 MCU face on the pillow (from above the foot end), eyes open on "Meet Zed"
  { const t0 = 4.9, rig = glide({ p: [-1.85, .8, -1.25], dist: 2.3, yaw: .45, dy: 1.25, screen: [.5, .5], fov: 32 },
                                { p: [-1.85, .8, -1.25], dist: 2.05, yaw: .4, dy: 1.12, screen: [.5, .5], fov: 32 }, 0, 6.9 - t0);
    shot(t0, 'horse_meet', (T, t) => { A.set({ time: 'morning', bedSag: .85 }); S.use('A', t);
      const open = t >= w(14) - .07;
      const r = lieOnBed({ eyes: open ? (t < w(14) + .2 ? 'half' : 'open') : 'closed', expr: 'neutral', sag: .6, gaze: [.3, .2], blink: false }, t);
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  // 3 6.90 high 3/4 side: "normally seventy" -> mattress springs back up (relief), one small arrow
  { const t0 = 6.9, rig = glide({ p: [-1.85, .7, -.95], dist: 3.2, yaw: 1.05, dy: 1.0, screen: [.5, .5], fov: 34 },
                                { p: [-1.85, .7, -.95], dist: 2.9, yaw: .98, dy: .95, screen: [.5, .5], fov: 34 }, 0, 9.9 - t0);
    shot(t0, 'seventy', (T, t) => { const k = spr(twos(t) - (w(17) - .05));
      A.set({ time: 'morning', bedSag: L(.85, .12, k) }); S.use('A', t);
      const r = lieOnBed({ eyes: 'open', expr: t > w(17) ? 'happy' : 'neutral', mouth: t > w(17) ? 'S' : 'X', sag: L(.6, 0, k), gaze: [0, .4] }, t);
      fx.weightArrows(r.head.clone().add(V(0, .12, 0)), seg(t, w(19) - .05, w(19) + .2), { t, count: 1, size: .7 });
      S.lights.focus(r.head); run(rig, T, S.impact(t, w(19) + .025, .009)); return { focus: r.head.clone() }; }); }
  // 4 9.90 high from the foot end: "seven hundred" -> arrows slam, mattress crashes, one shake
  { const t0 = 9.9, hit = w(24) + .03, rig = glide({ p: [-1.85, .65, -.9], dist: 2.7, yaw: .05, dy: 1.15, screen: [.5, .52], fov: 34 },
                                                   { p: [-1.85, .65, -.9], dist: 2.2, yaw: .2, dy: 1.0, screen: [.5, .52], fov: 34 }, 0, 13.0 - t0);   // R3: stronger creep, no static hold
    shot(t0, 'seven_hundred', (T, t) => { const k = t < hit ? 0 : spr(ones(t) - hit, 20, 7);
      A.set({ time: 'morning', bedSag: L(.12, 1, k) }); S.use('A', t);
      const pre = t < hit - .06;
      const r = lieOnBed({ eyes: pre ? 'open' : 'wide', expr: pre ? 'happy' : 'pain', mouth: pre ? 'S' : 'O', sag: L(0, 1, k), hit, gaze: [0, .5] }, t);
      fx.weightArrows(r.head.clone().add(V(.62, .3, .15)), seg(t, hit - .06, hit + .14), { t, count: 3, size: .75 });   // R3: contact frame = hit   // R1: beside the head, face stays clear
      S.flash(t, [hit], .15); S.lights.focus(r.head); run(rig, T, S.impact(t, hit, .012)); return { focus: r.head.clone() }; }); }
  // 5 13.00 ECU eyes from above, determined brows on "stand", snap-zoom
  { const t0 = 13.0, ts = w(31) - .08;
    shot(t0, 'determined_ecu', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const det = t >= ts;
      const r = lieOnBed({ eyes: det ? 'open' : 'half', expr: det ? 'determined' : 'neutral', mouth: det ? 'S' : 'X', sag: det ? .4 : 1, gaze: [0, .1], blink: false }, t);
      const z = sm(seg(t, ts, ts + .2)), h = r.head;
      const rig = glide({ p: [h.x, h.y + .05, h.z], dist: 1.45, yaw: .15, dy: 1.05, screen: [.5, .5], fov: 26 },
                        { p: [h.x, h.y + .05, h.z], dist: 1.32, yaw: .12, dy: .95, screen: [.5, .5], fov: 26 }, 0, 2.3);
      const s = rig(T); s.fov = s.fov / (1 + .12 * z);
      S.lights.focus(h); S.cam(s, T); return { focus: h.clone() }; }); }

  // ---------------- BEAT 2: STANDING ----------------
  // 6 15.30 "Bad idea": side MCU, he heaves himself up (strain_up bed)
  { const t0 = 15.3, rig = glide({ p: [-1.85, .95, -.8], dist: 2.6, yaw: 1.05, dy: .1, screen: [.5, .48], fov: 32 },
                                 { p: [-1.85, 1.05, -.75], dist: 2.35, yaw: .95, dy: .1, screen: [.5, .48], fov: 32 }, 0, 17.1 - t0);
    shot(t0, 'bad_idea', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const u = heave(seg(twos(t), w(33) - .08, 17.05));   // R1: 3 slow efforts with micro-pauses + slip-back
      const y = A.mattTop(BED[0], -.75) + LIEDY;
      const r = zed.pose({ pose: 'strain_up', strainMode: 'bed', up: u, pos: [BED[0], y, BED[2]], sweat: .8, tremble: 1, dense: .18 * Math.sin(Math.PI * u), expr: 'pain', eyes: 'squeeze', mouth: 'W' }, t);   // R2: compressed under load
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  const standZ = (t, b, o = {}) => zed.pose(Object.assign({ pose: 'knees_buckle', buckle: b, pos: ST, rotY: 0, sag: .8, eyes: 'half', expr: 'pain', mouth: 'X', sweat: .4 }, o), t);
  const xk = (t, t0) => t < t0 ? 0 : t < t0 + .25 ? .5 : 1;  // x-ray: flicker on twos .25 s, then on
  // 7 17.10 x-ray: head ("brain") then glide down to the chest ("heart")
  { const t0 = 17.1, rig = glide({ p: [ST[0], 1.15, ST[2]], dist: 1.9, yaw: .2, dy: .05, screen: [.5, .45], fov: 30 },
                                 { p: [ST[0], .8, ST[2]], dist: 1.9, yaw: .35, dy: 0, screen: [.5, .45], fov: 30 }, 0, w(43) + .1 - t0);   // R3: creep starts at the cut (was a 1.9 s hold)
    shot(t0, 'xray_brain', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const r = standZ(t, .35, { gaze: [0, .3] }); if (t >= w(36) - .1) fx.xray(zed, 1, { t, wipe: seg(t, w(36) - .1, w(36) + .3) });   // R2: scanline wipe
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  // 8 19.70 low angle 3/4, chest -> head on "uphill"
  { const t0 = 19.7, rig = glide({ p: [ST[0], .8, ST[2]], dist: 2.3, yaw: -.55, dy: -.45, screen: [.5, .5], fov: 32 },
                                 { p: [ST[0], 1.1, ST[2]], dist: 2.2, yaw: -.45, dy: -.5, screen: [.5, .45], fov: 32 }, 0, w(49) + .3 - t0);   // R3: creep starts at the cut (was a 1.3 s hold)
    shot(t0, 'xray_uphill', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const r = standZ(t, .4, { gaze: [0, .6] }); fx.xray(zed, 1, { t });
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  // 9 22.90 low-angle totale: knees buckle on "ten G", heavy sweat drops fall at 10 g
  { const t0 = 22.9, rig = glide({ p: [ST[0], .7, ST[2]], dist: 3.0, yaw: .75, dy: -.25, screen: [.5, .52], fov: 34 },
                                 { p: [ST[0], .7, ST[2]], dist: 2.6, yaw: .68, dy: -.25, screen: [.5, .52], fov: 34 }, 0, 26.9 - t0);
    shot(t0, 'heavier', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const b = L(.4, .85, spr(twos(t) - (w(51) - .06)));
      const r = standZ(t, b, { eyes: 'squeeze', mouth: t > w(51) ? 'W' : 'X', sweat: .9 });
      fx.sweatDrops(r.head, t, w(54) - .1, true, { floorY: 0, r: .3, count: 3 });
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  // 10 26.90 MCU front, tunnel vision closes
  { const t0 = 26.9, rig = glide({ p: [ST[0], 1.12, ST[2]], dist: 2.1, yaw: -.08, dy: -.2, screen: [.5, .48], fov: 30 },
                                 { p: [ST[0], 1.1, ST[2]], dist: 1.75, yaw: .08, dy: -.2, screen: [.5, .48], fov: 30 }, 0, 29.85 - t0);
    shot(t0, 'tunnel', (T, t) => { A.set({ time: 'morning', bedSag: 1 }); S.use('A', t);
      const r = standZ(t, .6, { eyes: 'tunnel', expr: 'pain', sweat: .8, lean: .05 * Math.sin(twos(t) * 2.2) });
      fx.tunnelVision(.85 * sm(seg(t, w(59), w(65) + .1)));
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }
  // 11 29.85 totale profile from -x: he falls like a board, impact on "lights", flash + 1 shake, blackout
  { const t0 = 29.85, f0 = 29.95, hit = w(67) + .07, rig = glide({ p: [ST[0], .6, ST[2] - .55], dist: 3.9, yaw: -1.4, dy: 1.6, screen: [.5, .55], fov: 36 },
                                                              { p: [ST[0], .5, ST[2] - .6], dist: 3.6, yaw: -1.35, dy: 1.6, screen: [.5, .55], fov: 36 }, 0, 32.0 - t0);
    shot(t0, 'board_fall', (T, t) => { A.set({ time: 'morning', bedSag: 1, cracks: t < hit ? 0 : .25 * Math.sqrt(seg(Math.floor(t * 30) / 30, hit, hit + .18)), impactAt: ZIMP });   // R3: cracks grow out S.use('A', t);
      let r; const tt = ones(t);
      // R1: teeter (wobble on twos) then a hard 10 g topple in the last .28 s (cubic), slam + squash on the contact frame
      if (tt < hit) { const tf = hit - .28, wob = tt < tf ? .07 * Math.sin((twos(tt) - f0) * 15) * seg(tt, f0, f0 + .15) : 0;
        const e = Math.pow(seg(tt, tf, hit), 3); r = zed.pose({ pose: 'stiff_fall', fallA: Math.max(0, e * PI / 2 + wob + .04 * seg(tt, f0, tf)), fallDir: -1, pos: ST, ones: true, eyes: 'tunnel' }, t); }
      else r = zed.pose({ pose: 'lie_back', pos: ST, eyes: 'glazed', expr: 'pain', mouth: 'O', hit, hitAmp: 1.6, ones: true }, t);
      fx.tunnelVision(.5 * (1 - seg(t, f0, hit)));   // R2: the fall stays readable
      fx.dustPuff([ST[0], 0, ST[2] - .6], t, hit, 1.3); fx.shockLines([ST[0], 0, ST[2] - .6], t, hit, { size: 1.2 });
      if (t >= hit) fx.floorCracks([ST[0], 0, ST[2] - .7], t, hit, { size: 1.0, seed: 3 });
      { const hb = Math.pow(Math.max(0, Math.sin((t - hit) * Math.PI * 2 * .9)), 6); fx.blackout(sm(seg(t, hit + .05, w(69) + .05)) * (.9 - .12 * hb)); }   // R2: faint scene + slow heartbeat pulse, no dead air
      S.flash(t, [hit], .3); S.lights.focus(V(ST[0], .4, ST[2] - .6));
      run(rig, T, S.impact(t, hit, .024)); return { focus: r.head.clone() }; }); }
  // 12 32.00 back from black: top-down on Zed out cold ("G-LOC"), slow turn
  { const t0 = 32.0, rig = glide({ p: [ST[0], .2, ST[2] - .6], dist: 2.5, yaw: .2, dy: 2.2, screen: [.5, .5], fov: 40 },
                                 { p: [ST[0], .2, ST[2] - .6], dist: 2.1, yaw: .55, dy: 1.95, screen: [.5, .5], fov: 40 }, 0, 34.6 - t0);
    shot(t0, 'gloc_topdown', (T, t) => { A.set({ time: 'morning', bedSag: 1, cracks: .25, impactAt: ZIMP }); S.use('A', t, { mood: { exp: .85, vig: .55 } });
      const r = zed.pose({ pose: 'lie_back', pos: ST, eyes: 'glazed', expr: 'pain', mouth: 'O', sag: .6, blink: false }, t);
      { const hb = Math.pow(Math.max(0, Math.sin((t - 30.55) * Math.PI * 2 * .9)), 6); fx.blackout((1 - sm(seg(t, t0, t0 + .55))) * (.9 - .12 * hb)); }
      S.lights.focus(r.head); run(rig, T); return { focus: r.head.clone() }; }); }

  // ---------------- PILOT CUTAWAY + BEAT 3 (LAB) ----------------
  // 13 34.60 lab totale, low angle: centrifuge (pilot G trainer) spinning hard
  { const t0 = 34.6, cf = C.anchors.centrifuge, rig = glide({ p: [cf.x, 1.2, cf.z], dist: 8.0, yaw: -.22, dy: 2.7, screen: [.5, .5], fov: 44 },
                                                            { p: [cf.x, 1.2, cf.z], dist: 7.5, yaw: -.15, dy: 2.5, screen: [.5, .5], fov: 44 }, 0, 37.2 - t0);   // R2: whole centrifuge in frame, nothing near the lens
    shot(t0, 'centrifuge', (T, t) => { const st = S.use('C', t, { mood: { keyI: 3.0, exp: 1.08, hemi: .6, keyDir: [3, 8, 7], rimAI: 3.0, rimBI: 3.2 } }); st.centrifuge(t * 3.2, 3.2); st.dial(10); st.beam(1);   // R2: strong rims + ceiling beam
      nut.pose({ pos: at(C.anchors.nutmegSpot), rotY: -.6, gesture: 'idle', gaze: [-.6, .3] }, t);
      S.lights.focus(V(cf.x, 1.5, cf.z)); run(rig, T); return { focus: V(cf.x, 1.4, cf.z + 1.2) }; }, { fx: 'night' }); }   // R2: focus on the near half of the ring (pod sharp when it passes)
  // 14 37.20 Nutmeg turns the dial to 9 on "nine"
  { const t0 = 37.2, df = C.anchors.dialFront, ns = C.anchors.nutmegSpot;
    const NP = [df.x + .75, 0, df.z + 1.0];             // Nutmeg in front of the desk, right of the dial, reaching back-up
    const rig = glide({ p: [df.x + .4, 1.1, df.z + .6], dist: 3.0, yaw: .3, dy: .15, screen: [.5, .5], fov: 32 },
                      { p: [df.x + .4, 1.12, df.z + .6], dist: 2.7, yaw: .25, dy: .15, screen: [.5, .5], fov: 32 }, 0, 39.7 - t0);
    shot(t0, 'dial_nine', (T, t) => { const st = S.use('C', t); st.centrifuge(t * 3.2, 3.2);
      const k = spr(ones(t) - (w(83) - .08), 11, 4.5); st.dial(L(10, 9, k));   // R1: smooth spring with visible overshoot
      nut.pose({ pos: NP, rotY: -.25, gesture: 'turn_dial', gT: t - t0, dial: at(df), dialTurn: .45 * k, eyes: 'open', brow: 'raised', mouth: t > w(85) ? 'S' : 'X', gaze: [-.5, 0] }, t);
      const h = nut.rig.head.getWorldPosition(V());
      S.lights.focus(h); run(rig, T); return { focus: h }; }, { fx: 'night' }); }
  const bodyPose = (t, o = {}) => body.pose(Object.assign({ pos: at(HOLO), rotY: 0, count: true, eyes: 'wide', brow: 'worried', countRate: 2, sweat: .8,
    talk: cue.talking(t, 'b3'), mouth: cue.viseme(t, 'b3') || undefined }, o), t);   // R3: word-driven visemes
  const nutAtHolo = (t, o = {}) => nut.pose(Object.assign({ pos: NUTH, rotY: 1.25, gesture: 'idle', eyes: 'open', brow: 'worried', gaze: [.4, .3] }, o), t);
  const bodyHead = () => body.root.localToWorld(V(0, body.info.headY, 0));
  // 15 39.70 over Nutmeg's shoulder: The Body on the holo table, counting "Pump! Pump! Is he awake?!"
  { const t0 = 39.7, rig = glide({ p: [HOLO.x + .05, HOLO.y + .3, HOLO.z], dist: 2.0, yaw: -.75, dy: .2, screen: [.58, .5], fov: 32 },
                                 { p: [HOLO.x + .05, HOLO.y + .3, HOLO.z], dist: 1.8, yaw: -.7, dy: .18, screen: [.58, .5], fov: 32 }, 0, 41.8 - t0);
    shot(t0, 'body_pump', (T, t) => { const st = S.use('C', t); st.centrifuge(t * 3.2, 3.2); st.dial(9); st.holo(false);
      bodyPose(t, { rotY: -.45, gT: t - t0 }); nutAtHolo(t);
      const h = bodyHead(); S.lights.focus(h); run(rig, T); return { focus: h }; }, { fx: 'night' }); }
  // 16 41.80 low-angle MCU The Body: "Why is everything uphill?!"
  { const t0 = 41.8, rig = glide({ p: [HOLO.x, HOLO.y + .3, HOLO.z], dist: 1.15, yaw: .3, dy: -.2, screen: [.5, .5], fov: 30 },
                                 { p: [HOLO.x, HOLO.y + .3, HOLO.z], dist: 1.0, yaw: .25, dy: -.2, screen: [.5, .5], fov: 30 }, 0, 43.4 - t0);
    shot(t0, 'body_uphill', (T, t) => { const st = S.use('C', t); st.centrifuge(t * 3.2, 3.2); st.dial(9); st.holo(false);
      bodyPose(t, { rotY: .2, sweat: 1, panic: true, count: false }); nutAtHolo(t);
      const h = bodyHead(); S.lights.focus(h); run(rig, T); return { focus: h }; }, { fx: 'night' }); }
  // 17 43.40 two-shot: Nutmeg points at the heart, "That is Zed's heart"
  { const t0 = 43.4, rig = glide({ p: [HOLO.x - .45, 1.05, HOLO.z + .2], dist: 3.3, yaw: -.15, dy: .25, screen: [.5, .5], fov: 34 },
                                 { p: [HOLO.x - .45, 1.05, HOLO.z + .2], dist: 2.95, yaw: -.08, dy: .25, screen: [.5, .5], fov: 34 }, 0, 45.45 - t0);
    shot(t0, 'zeds_heart', (T, t) => { const st = S.use('C', t); st.centrifuge(t * 3.2, 3.2); st.dial(9); st.holo(false);
      bodyPose(t, { rotY: -.4 });
      nutAtHolo(t, { rotY: .55, gesture: 'point', gT: t - (w(97) - .08), point: [HOLO.x, HOLO.y + .25, HOLO.z], brow: 'raised', gaze: [.6, .1] });
      const h = bodyHead(); S.lights.focus(h); run(rig, T); return { focus: h }; }, { fx: 'night' }); }
  // 18 45.45 high-angle CU: The Body behind the lead blood drop, pushing, push-in 100 -> 110 %
  { const t0 = 45.45, rig = glide({ p: [HOLO.x + .05, HOLO.y + .22, HOLO.z], dist: 1.9, yaw: -.3, dy: .45, screen: [.5, .45], fov: 30 },
                                  { p: [HOLO.x + .05, HOLO.y + .22, HOLO.z], dist: 1.72, yaw: -.38, dy: .42, screen: [.5, .45], fov: 30 }, 0, 48.6 - t0);
    shot(t0, 'body_push', (T, t) => { const st = S.use('C', t); st.centrifuge(t * 3.2, 3.2); st.dial(9); st.holo(false);
      body.pose({ pos: at(HOLO), rotY: -1.2, push: true, pushT: t - w(101), sweat: 1, eyes: 'wide', brow: 'worried', mouth: 'W' }, t);
      const h = bodyHead(); S.lights.focus(h); run(rig, T); return { focus: h }; }, { fx: 'night' }); }
  return shots;
}
