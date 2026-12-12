// W07 DAY 6-8 BLOCK S27-S33 (VO lines 49-65): blue hour on the bay (112 m), the "Timber" faint + dust wave, waking up lying flat,
// Day 7 ocean sunrise (224 m island: buoyancy, Brock's paddleboard, Pete's boat), Day 8 golden cloud sea (448 m, FANTASY).
// Coast set (local, origin (0,0,1500)): beach x < 0 rising inland, sea x > 0 at y -0.3. Sky set: cloud deck y ~300.
// Placeholder VO until the real one arrives; all times cue-anchored.
export default function build(S) {
  const { sets, chars: C, L, G, M, V } = S; const { coast, sky } = sets;
  const PI = Math.PI, SS = S.SS, seg = S.seg, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const TX = S.fx.text, MG = S.fx.mg, K = MG.kit;
  const tag = (str, t, t0, t1, o = {}) => TX.callout(str, t - t0, t1 - t0, Object.assign({ style: 'tag', size: 58, in: 'type', at: /^DAY \d/.test(str) ? [.05, .1] : [.05, .19], align: 'left', hold: 'none' }, o));
  const say = who => t => S.cue.mouth(t, who);
  const CW = p => S.at(coast, p), SW = p => S.at(sky, p), Hs = (x, z) => coast.H(x, z);
  const hold = (t, th, n = 2) => t < th ? t : t < th + n / 24 ? th : t - n / 24;
  const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const Z112 = 112 / 1.55, Z224 = 224 / 1.55, Z448 = 448 / 1.55;
  // sea look (same recipe as the S01 water: dark, reflective, glitter path toward the key light)
  const sea = (o = {}) => { const U = coast.water.U, q = Object.assign({ deep: '#0a1e36', shal: '#1a4a5a', dk: .3, glit: 2.4, foam: .3, env: .4, rough: .03, glitCol: '#ffb060' }, o);
    const sun = L.key.position.clone().sub(L.key.target.position).normalize();
    U.uDeep.value.set(q.deep); U.uShal.value.set(q.shal); U.uDk.value = q.dk; U.uGlit.value = q.glit; U.uFoam.value = q.foam; U.uSunW.value.set(sun.x, sun.y, sun.z).normalize(); U.uGlitCol.value.set(q.glitCol);
    coast.water.mat.envMapIntensity = q.env; coast.water.mat.roughness = q.rough; coast.water.mat.specularIntensity = q.spec ?? .25; };
  const look = (name, tgt, o) => L.mood(name, Object.assign({ tgt: V(...tgt), r: 160 }, o));

  const s27 = S.Le(48) + 2.5, s28 = S.gap(50), s29 = S.Ls(53) - .6, s30 = S.gap(54), s31 = S.gap(56), s32 = S.gap(59), s33 = S.gap(61), sEnd = S.Le(65) + 3;
  const shots = [];
  // P7 cartoon dust wave: opaque cel billows (no ghosting) rolling from the impact line toward the lens; lives in the coast set, off unless S28 asks
  const dustG = new S.THREE.Group(); coast.group.add(dustG); dustG.visible = false;
  const dustM = [new S.THREE.MeshStandardMaterial({ color: '#efd8ae', roughness: 1 }), new S.THREE.MeshStandardMaterial({ color: '#dcbc8a', roughness: 1 })];
  const dustB = [...Array(48)].map((_, i) => { const m = new S.THREE.Mesh(new S.THREE.IcosahedronGeometry(1, 2), dustM[i % 2]); dustG.add(m); return m; });
  const dustOff = () => { dustG.visible = false; };
  const dustWave = (a, t) => { dustG.visible = a > 0 && a < 5; if (!dustG.visible) return; const fade = 1 - SS(cl((a - 3) / 2));
    dustB.forEach((m, i) => { const back = i >= 36, r = back ? 0 : i % 3, u = ((back ? i - 36 : Math.floor(i / 3)) + .5 * hsh(i)) / (back ? 12 : 12), h = hsh(i * 7.7);
      const x = ZX - 4 - u * 106, z = back ? 12 + a * 10 * (.8 + .4 * h) : -(6 + a * (46 - r * 13) * (.85 + .3 * h)), rad = (back ? 6 : 2.6 + a * 2.3 * (1 - r * .2)) * (.6 + .8 * h) * fade;
      const lp = [x, Hs(x, z) + rad * .5 + Math.sin(a * 3 + i) * .3, z]; m.position.set(lp[0], lp[1], lp[2]); m.scale.set(rad * 1.5, rad * .72, rad * 1.2); m.rotation.set(h * 3, i, 0); }); };
  const BEACH = [[-50, 0, -146], [-38, 0, -140], [-58, 0, -132], [-30, 0, -128], [-46, 0, -122], [-22, 0, -140], [-64, 0, -150], [-34, 0, -112]];   // umbrellas near the lens
  const ZX = 12;   // Zed stands in the shallows at x 12, z 0 (Day 6)

  // ================= S27 Day 6 blue hour -> first light: 112 m in the bay; blood must climb 19 m =================
  {
    const D = s28 - s27;
    const CX = -270, CZ = -100;   // P10: eye-level lens (1.7 m) on the beach ~300 m from Zed, a person + umbrella beside us for scale
    const rig = S.keys([[0, { pos: CW([CX, Hs(CX, CZ) + 1.7, CZ]), look: CW([ZX, 52, 0]), fov: 64 }], [D, { pos: CW([CX + 4, Hs(CX + 4, CZ + 1.5) + 1.7, CZ + 1.5]), look: CW([ZX, 54, 0]), fov: 62 }]]);
    shots.push({ start: s27, name: 'S27 day 6 dawn', fx: 'w7GoldenFar', fn(T, t) {
      S.use('coast', t); dustOff(); coast.set({ buoys: [{ p: [60, -.3, -50] }, { p: [90, -.3, 40] }], umbs: [[CX + 4, 0, CZ + 3], [CX + 26, 0, CZ - 6], [CX + 60, 0, CZ + 14], ...BEACH.slice(0, 6)], tower: [-44, 0, -136, .5], city: 2.2 });
      const k = SS(seg(t, s27, s28)); look('dawn', CW([ZX, 0, 0]), { az: 55, el: 5, keyCol: '#FFB27A', keyI: lerp(3.8, 4.4, k), exp: lerp(.86, .92, k), bg: .62, env: .6, con: 1.24, sat: 1.5, coolFill: .9, rimK: 1.25, tint: [1.03, .99, .98], bloomS: .18 });   // P9: dawn, not blue hour
      sea({ deep: '#1a2d58', shal: '#3a5a88', glit: lerp(2.2, 3.0, k), glitCol: '#ffb070' });
      const zp = CW([ZX, -.6, 0]); C.zed.pose({ blinkT: t, pos: zp, rotY: S.face([ZX, 0, 0], [-64, 0, -166]) + .18, scale: Z112, pose: 'stand', expr: 'happy', mouth: 'S', gaze: [.1, .1] }, S.zedT(t, 112));   // P9: within ~10-15 deg of frontal (tuft reads as a bolt, not ears)
      coast.rings([{ x: zp[0] - 3, z: zp[2] - 5, t0: s27, speed: 3 }, { x: zp[0] - 3, z: zp[2] + 5, t0: s27 + 1.2, speed: 3 }]); coast.bodies([{ x: zp[0], z: zp[2], r: 12 }]);
      L.lamps([{ p: CW([-60, 90, -60]), col: '#ffd890', I: 65000, d: 260 }, { p: CW([-30, 112, -36]), col: '#fff2e8', I: 60000, d: 140 }, { p: CW([-40, 12, -140]), col: '#ffc890', I: 900, d: 40 }]);   // P11: face fill ~.6 from the lens side   // warm key fill from the lens side + cool blue-hour bounce
      G.haze({ c: zp, h: 70, r: 40, col: '#e2c8b4', a: .16, n: 8, front: -40 });   // P11: aerial haze, densest low (reads distant + huge), head stays clear
      C.crowd.pose({ people: [{ pos: CW([CX + 7, Hs(CX + 7, CZ - 1.2), CZ - 1.2]), rotY: S.face([CX + 7, 0, CZ - 1.2], [ZX, 0, 0]), state: 'stand', variant: 1, phase: 0 },
        ...[...Array(27)].map((_, i) => { const x = CX + 30 + (i % 9) * 22 + hsh(i) * 8, z = CZ + 20 + Math.floor(i / 9) * 14 + hsh(i * 3) * 6; return { pos: CW([x, Hs(x, z), z]), rotY: S.face([x, 0, z], [ZX, 0, 0]), state: i % 3 ? 'cheer' : 'wave', variant: i % 4, phase: i * .37 }; })] }, t);
      G.birds([...Array(6)].map((_, i) => ({ p: CW([-48 + i * 3 + T * 2, 9 + Math.sin(i) * 2, -150 + i * 2]), s: .9, ph: T * 3 + i * .4 })));
      L.dust({ on: true, c: CW([0, 6, -20]), r: 60, n: 160, size: .25, col: '#ffd8b0', a: .3, t, fall: .3 });
      tag('DAY 6  |  112 m  |  18,350 t', t, S.Ls(49) + .1, s28 - .1);
      tag('A FOOTBALL PITCH, STANDING UP', t, S.W(49, 'football') - .1, S.Le(49) + .6, { at: [.05, .19], size: 46 });
      // MG blood column: heart -> brain, giraffe and sauropod for scale; pressure gauge climbs to x17
      { const a0 = S.Ls(50) - .1;
        MG.insert(t - a0, s28 - .05 - a0, { layout: 'pip', corner: 'tr', pipScale: 0.38, trans: 'pop' }, ['#2a0a2a', '#4a1440'], (g, l) => { K.label(g, 'BLOOD MUST CLIMB', 960, 120, 110, 'white');
          const cols = [['HUMAN', .3, 1, K.C.grn], ['GIRAFFE', 2, 2, K.C.yel], ['ZED', 19, 17, K.C.red]];
          cols.forEach(([nm, m, x, col], i) => { const bx = 400 + i * 560, k = cl((l - .3 - i * .5) / .8), hh = 560 * Math.min(1, Math.log(1 + m * 3) / Math.log(58)) * k;
            g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(bx - 60, 850 - 530, 120, 530);
            if (k > 0) K.cel(g, K.rrP(bx - 60, 850 - hh * .95, 120, hh * .95, 30), col, null, { off: 6, lw: 5 });
            K.label(g, nm, bx, 935, 92, 'white'); if (k >= 1) K.label(g, `{y:x${x}}`, bx + (i === 2 ? -170 : 0), Math.max(300, 880 - hh - 90), 170, 'white'); }); }); }
      tag('BLOOD PRESSURE x17  |  GIRAFFE x2', t, S.W(50, 'seventeen') - .1, s28 - .1, { at: [.05, .88], size: 46 });
      S.sfx('waves', s27); S.sfx('seagulls', s27 + .5); S.sfx('heartbeat_rise', S.Ls(50));
      S.cam(rig, T); coast.update(t, S.core.cam);
      return { focus: V(zp[0], 60, zp[2]) }; } });
  }

  // ================= S28 the faint: sway (camera wobbles), stiff fall backwards in overcranked time, "Timber", huge dust wave =================
  {
    const D = s29 - s28, tFall = S.Le(51) + .1, tLand = tFall + 2.9;   // 112 m board fall ~ sqrt(size) slow
    const YW = p => { const a = .7, dx = p[0] - ZX, dz = p[2]; return [ZX + dx * Math.cos(a) - dz * Math.sin(a), p[1], dx * Math.sin(a) + dz * Math.cos(a)]; };   // P11: yaw 38 deg to a 3/4 view (eye + brow show)
    const rig = S.keys([[0, { pos: CW(YW([-44, 4.2, -175])), look: CW(YW([-20, 52, 0])), fov: 64 }], [tLand - s28, { pos: CW(YW([-50, 10, -180])), look: CW(YW([-40, 22, 0])), fov: 64 }], [D, { pos: CW(YW([-56, 16, -195])), look: CW(YW([-45, 10, 0])), fov: 62 }]]);
    shots.push({ start: s28, name: 'S28 day 6 timber', fx: 'w7GoldenFar', fn(T, t0) {
      S.use('coast', t0); const t = hold(t0, tLand, 2); coast.set({ umbs: BEACH.map(([x, y, z]) => [x + 6, y, z - 14]), tower: [-38, 0, -150, .4] });
      look('sunset', CW([-30, 0, 0]), { az: -20, el: 5, keyI: 4.8, exp: .86, bg: .5, env: .55, con: 1.22, sat: 1.42, coolFill: 1.4, rimK: 1.25, tint: [1.0, .96, 1.04], bloomS: .18 });
      sea({ deep: '#0a1e40', shal: '#244a70', glit: 2.6 });
      const k = cl((t - tFall) / (tLand - tFall)), fallA = PI / 2 * k * k * (1 + .02 * Math.sin(k * 9));   // accelerating topple
      const sway = t < tFall ? Math.sin((t - s28) * 2.2) * .07 * SS(seg(t, s28, tFall)) : 0;
      const zp = CW([ZX, -.6 - 19 * k ** 4, 0]);
      const zr = C.zed.pose({ blinkT: t, pos: zp, rotY: PI / 2, scale: Z112, pose: t < tFall ? 'stand' : 'stiff_fall', fallA, fallDir: -1, lean: sway, look: [sway * 2, .1], expr: 'neutral', eyes: t < S.Ls(51) - .3 ? 'half' : 'glazed', mouth: say('zed')(t), sag: .3 }, S.zedT(t, 112));
      L.lamps([{ p: CW([-40, 70, -120]), col: '#ffd8b8', I: 30000, d: 260 }]);
      // dust wave along the body line + sand spray + ring + shore splash
      const a = t0 - tLand;
      dustWave(a, t0);
      coast.rings([{ x: zp[0], z: zp[2], t0: tLand, speed: 12 }]);
      C.crowd.pose({ people: [...Array(24)].map((_, i) => { const x = -24 - (i % 6) * 4 - hsh(i) * 2, z = -138 - Math.floor(i / 6) * 4 - (t > S.Ls(51) ? (t - S.Ls(51)) * 6 : 0); return { pos: CW([x, Hs(x, z), z]), rotY: t > S.Ls(51) ? PI : PI / 2, state: t > S.Ls(51) ? 'run' : 'stand', variant: i % 4, phase: i * .3, speed: 1.4 }; }) }, t);
      if (t > S.W(51, 'spinning') - .4 && t < tLand) MG.insert(t - S.W(51, 'spinning') + .4, 2.8, { layout: 'pip', corner: 'tr', pipScale: .36, trans: 'pop' }, ['#1a1030', '#2a1850'], (g, l) => {
        K.brainIcon(g, 960, 430, 2.0, K.C.pink, l > 1.2 ? 1 : 0); K.label(g, l > 1.2 ? 'BRAIN BLOOD: {r:0}' : 'BRAIN BLOOD', 960, 900, 130, 'white'); });
      if (t0 > S.Ls(52) - .1) TX.callout('TIMBER.', t0 - S.Ls(52) + .1, s29 - S.Ls(52), { style: 'white', in: 'slam', size: 120, at: [.5, .2] });
      S.flash(t0, [tLand], .25);
      const wob = t0 < tFall ? { yaw: 0, pitch: 0, roll: Math.sin((t0 - s28) * 1.8) * .035 * SS(seg(t0, s28, tFall)) } : S.impact(t0, tLand, .045);
      S.sfx('woozy_tone', S.Ls(51) - .3); S.sfx('wood_creak', tFall); S.sfx('huge_thud', tLand); S.sfx('dust_roar', tLand + .1);
      S.cam(rig, t0 - s28, wob); coast.update(t0, S.core.cam);
      return { focus: zr.head }; } });
  }

  // ================= S29 waking up lying flat: low dolly across the sand to his face; tiny crowd on his chest =================
  {
    const D = s30 - s29;
    shots.push({ start: s29, name: 'S29 day 6 lying flat', fx: 'w7GoldenFar', fn(T, t) {
      S.use('coast', t); dustOff(); look('golden', CW([-50, 0, 0]), { az: -25, el: 9, keyI: 5.4, exp: 1.0, con: 1.2, sat: 1.38, coolFill: 1.2, rimK: 1.1, bloomS: .18 }); sea({});
      const zp = CW([ZX, -19.6, 0]), lift = SS(seg(t, S.W(53, 'lying') - .2, S.W(53, 'lying') + .8));
      const zr = C.zed.pose({ blinkT: t, pos: zp, rotY: PI / 2, scale: Z112, pose: 'stiff_fall', fallA: PI / 2, fallDir: -1, look: [0, .4 * lift], expr: 'happy', eyes: t < S.Ls(53) - .2 ? 'closed' : 'open', mouth: say('zed')(t), blink: true }, S.zedT(t, 112));
      const hd = zr.head.clone();
      const tCut = 199.7, cB = t >= tCut;   // P11: cut at 3:19.7 to a lens on the chest side so the face reads upright
      const rig = !cB ? S.keys([[0, { pos: [hd.x - 30, hd.y + 70, hd.z - 70], look: [hd.x + 16, hd.y, hd.z], fov: 50 }], [tCut - s29, { pos: [hd.x - 25, hd.y + 65, hd.z - 61], look: [hd.x + 15, hd.y, hd.z], fov: 50 }]])
        : S.keys([[0, { pos: [hd.x + 62, hd.y + 58, hd.z - 46], look: [hd.x - 2, hd.y + 4, hd.z], fov: 50 }], [D, { pos: [hd.x + 56, hd.y + 54, hd.z - 40], look: [hd.x - 2, hd.y + 4, hd.z], fov: 48 }]]);
      // tiny crowd + Pete on his chest (chest top ~ under the hoodie strings)
      const cx = hd.x + 34, cy = hd.y - 2;
      // P8 scale cue by his hand: lifeguard tower + beach-goers on the sand (2 m people next to a 7 m glove)
      const hr = zr.handL.clone(), o0 = CW([0, 0, 0]), lx = hr.x - o0[0], lz = hr.z - o0[2] - 9; coast.set({ tower: [lx + 6, 0, lz - 4, .4], umbs: [[lx - 6, 0, lz - 2], [lx + 14, 0, lz - 8]] });
      const nearHand = [...Array(8)].map((_, i) => { const x = lx - 4 + (i % 4) * 3.2 + hsh(i) * 1.5, z = lz - 4 - Math.floor(i / 4) * 3; return { pos: [x + o0[0], Hs(x, z) + o0[1], z + o0[2]], rotY: S.face([x, 0, z], [lx, 0, lz + 9]), state: i % 3 ? 'stand' : 'wave', variant: i % 4, phase: i * .5 }; });
      C.crowd.pose({ people: [...[...Array(10)].map((_, i) => ({ pos: [cx + (i % 5) * 2.4, cy + 1.5, hd.z - 4 + Math.floor(i / 5) * 4], rotY: -PI / 2, state: i % 2 ? 'wave' : 'cheer', variant: i % 4, phase: i * .4 })), ...nearHand] }, t);
      C.pete.pose({ pos: [cx - 3, cy + 1.5, hd.z + 2], rotY: -PI / 2, pose: 'wave', expr: 'happy' }, t);
      L.lamps([{ p: [hd.x + 30, hd.y + 30, hd.z - 50], col: '#fff0d8', I: 9000, d: 120 }]);
      G.birds([...Array(6)].map((_, i) => ({ p: [hd.x + 10 + i * 5, hd.y + 20 + Math.sin(i) * 3, hd.z - 20 + i * 4], s: 1.6, ph: T * 3 + i })));
      { const a0 = S.Ls(54) - .1;
        MG.insert(t - a0, s30 - .05 - a0, { layout: 'pip', corner: 'tr', pipScale: .36, trans: 'pop' }, ['#0a2a1a', '#124030'], (g, l) => {
          const k = SS(cl(l / 1.0)); K.withT(g, 960, 560, 1, 0, () => { g.save(); g.rotate(-PI / 2 * (1 - k)); K.cel(g, K.rrP(-420, -50, 840, 100, 40), K.C.red, null, { off: 6, lw: 5 }); g.restore(); });
          K.label(g, k > .9 ? 'CLIMB {y:~ 0 m}' : 'LYING FLAT', 960, 900, 130, 'white'); if (k > .9) K.label(g, '{g:OK}', 960, 250, 110, 'white'); }); }
      S.sfx('relief_sigh', S.Ls(53) - .2); S.sfx('seagulls', s29);
      S.cam(rig, cB ? t - tCut : T); coast.update(t, S.core.cam);
      return { focus: hd }; } });
  }

  // ---------------- Day 7 helpers: Zed 224 m floating on his back at sea, 4% above the water ----------------
  const FX = 2600, FZ = 0;
  const floatZed = (t, o = {}) => { const zp = CW([FX, -46, FZ]); zp[1] += Math.sin(t * .6) * .4;
    return C.zed.pose(Object.assign({ blinkT: t, pos: zp, rotY: PI / 2, scale: Z224, pose: 'stiff_fall', fallA: PI / 2, fallDir: -1, expr: 'happy', eyes: 'half', mouth: 'S',
      handL: { p: [-1.1, .2, -.7], f: 'g', pole: [-1, 0, 0] }, handR: { p: [1.1, .2, -.7], f: 'g', pole: [1, 0, 0] } }, o), S.zedT(t, 224)); };
  const seaDay7 = (tgt, o = {}) => { look('golden', tgt, Object.assign({ r: 400, az: -12, el: 7, keyI: 5.6, exp: .98, bg: 1, env: .6, con: 1.2, sat: 1.42, coolFill: 1.2, rimK: 1.2, tint: [1.06, .97, .92], bloomS: .2 }, o));
    sea({ deep: '#0a3a66', shal: '#1a6a90', dk: .55, glit: 3.0, foam: .08, spec: .45, glitCol: '#ffb860' }); farCam(); };
  const pin = (str, wp, t, t0, t1, o = {}) => { if (t < t0 || t > t1) return; const v = new S.THREE.Vector3(...wp).project(S.core.cam); if (v.z > 1 || Math.abs(v.x) > .95 || Math.abs(v.y) > .95) return; if (o.dy) { v.y += o.dy; delete o.dy; }
    TX.callout(str, t - t0, t1 - t0, Object.assign({ style: 'tag', size: 34, in: 'pop', at: [(v.x + 1) / 2, (1 - v.y) / 2 - .07], align: 'center', hold: 'none' }, o)); };
  const farCam = () => { const c = S.core.cam; c.near = .3; c.far = 2000; c.updateProjectionMatrix(); };
  // P9 scale cues for Day 7: extra small boats (clones of the coast boat) + helper; hidden unless a shot places them
  const xBoats = [...Array(4)].map(() => { const b = coast.boat.clone(true); b.visible = false; coast.group.add(b); return b; });
  const boatsAt = (list = []) => { const o = CW([0, 0, 0]); xBoats.forEach((b, i) => { const v = list[i]; b.visible = !!v; if (v) { b.position.set(v[0] - o[0], v[1] ?? 0, v[2] - o[2]); b.rotation.set(0, v[3] || 0, 0); b.scale.setScalar(v[4] || 1.2); } }); };
  // P9 Day 8 scale cue: a small airliner (37 m) that flies past the head
  const plane = (() => { const T3 = S.THREE, g = new T3.Group(), wm = new T3.MeshStandardMaterial({ color: '#f2f4f8', roughness: .35, metalness: .2 }), bm = new T3.MeshStandardMaterial({ color: '#2a5bd0', roughness: .4 });
    const fus = new T3.Mesh(new T3.CapsuleGeometry(2, 30, 6, 16).rotateZ(Math.PI / 2), wm); g.add(fus);
    const wing = new T3.Mesh(new T3.BoxGeometry(6, .5, 34), wm); wing.position.set(1, -.6, 0); g.add(wing);
    const tail = new T3.Mesh(new T3.BoxGeometry(4, 7, .5), bm); tail.position.set(-15, 4, 0); g.add(tail);
    const st = new T3.Mesh(new T3.BoxGeometry(3, .4, 12), wm); st.position.set(-15, 1, 0); g.add(st);
    for (const z of [-7, 7]) { const e = new T3.Mesh(new T3.CylinderGeometry(1.1, 1.1, 4, 12).rotateZ(Math.PI / 2), bm); e.position.set(2.5, -2, z); g.add(e); }
    const stripe = new T3.Mesh(new T3.BoxGeometry(28, .6, 4.1), bm); stripe.position.set(0, -.3, 0); g.add(stripe);
    g.visible = false; S.core.scene.add(g); return g; })();
  { const cs0 = coast.set; coast.set = function (p) { boatsAt([]); plane.visible = false; return cs0.call(this, p); }; }

  // ================= S30 Day 7 ocean sunrise: 224 m, the sea holds him (buoyancy board) =================
  {
    const D = s31 - s30;
    shots.push({ start: s30, name: 'S30 day 7 sea', fx: 'w7SunsetFar', fn(T, t) {
      S.use('coast', t); dustOff(); seaDay7(CW([FX, 0, FZ]), { az: 140, el: 7 });
      const zr = floatZed(t, { eyes: t < S.Ls(55) + 1 ? 'squeeze' : 'half' }); const hd0 = zr.head.clone(), mid = hd0.x + 110;
      const rig = S.keys([[0, { pos: [hd0.x + 230, hd0.y + 150, hd0.z - 170], look: [hd0.x - 20, hd0.y + 10, hd0.z + 40], fov: 52 }], [D, { pos: [hd0.x + 200, hd0.y + 125, hd0.z - 145], look: [hd0.x - 20, hd0.y + 10, hd0.z + 40], fov: 50 }]]); const ow = CW([0, 0, 0]); coast.bodies([{ x: CW([FX - 80, 0, 0])[0], z: CW([0, 0, FZ])[2], r: 90 }]);
      coast.rings([{ x: CW([FX, 0, 0])[0], z: CW([0, 0, FZ])[2], t0: s30, speed: 10 }]);
      const hR = zr.handL || zr.handR || hd0, wh = [hR.x + 6, 0, hR.z + 34];   // P10: the whale surfaces right beside Zed's hand
      coast.set({ whale: { p: [wh[0] - ow[0], .5 + Math.sin(t * .9) * .25, wh[2] - ow[2]], ry: 2.2, s: 1.8 } });
      L.lamps([{ p: [hd0.x + 200, hd0.y + 160, hd0.z - 160], col: '#fff0e0', I: 60000, d: 300 }]);
      G.birds([...Array(7)].map((_, i) => ({ p: [hd0.x + 196 - i * 2.2 - T * 2, hd0.y + 128 + Math.sin(i * 2) * 1.2, hd0.z - 140 + i * 1.6], s: .9, ph: T * 3 + i * .4 })));
      tag('DAY 7  |  224 m  |  146,800 t', t, S.Ls(55) + .1, s31 - .1);
      { const a0 = S.Ls(56) - .1;
        MG.insert(t - a0, s31 - .05 - a0, { layout: 'pip', corner: 'tr', pipScale: 0.38, trans: 'pop' }, ['#06305a', '#0c4a7a'], (g, l) => { K.label(g, 'BUOYANCY', 960, 130, 130, 'white');
          const k = SS(cl((l - .3) / .8)), k2 = SS(cl((l - 1.0) / .8));
          K.cel(g, K.ellP(960, 430, 330, 80), '#ffffff', '#cfd6ee', { off: 6 }); g.fillStyle = 'rgba(60,180,255,.35)'; g.fillRect(500, 440, 920, 160);
          if (k > 0 && K.arrow) K.arrow(g, 760, 300, 760, 300 - 120 * k, 50, K.C.red); if (k2 > 0 && K.arrow) K.arrow(g, 1160, 600, 1160, 600 - 150 * k2, 50, K.C.sky);
          K.label(g, '{r:WEIGHT}', 560, 250, 100, 'white'); K.label(g, '{c:WATER PUSH}', 1300, 680, 100, 'white');
          const k3 = SS(cl((l - 2.2) / .8)); if (k3 > 0) { K.label(g, 'BLUE WHALE', 640, 890, 100, 'white'); K.label(g, '{c:190 t}', 1300, 890, 170, 'white'); } }); }
      S.sfx('huge_splash', s30); S.sfx('whale_song', S.Ls(56)); S.sfx('relief_sigh', S.Le(55));
      S.cam(rig, T); coast.update(t, S.core.cam); pin('BLUE WHALE  25 m  ▼', [wh[0], 7, wh[2]], t, s30 + 1, S.Ls(56) - .1);
      { const sp = (t * .7) % 1; G.puffs([...Array(6)].map((_, i) => ({ p: [wh[0] + (i - 2.5) * .8, 2 + sp * 9 + i, wh[2]], s: 2.5 + sp * 3, a: .75 * (1 - sp), col: '#ffffff' }))); }   // spout marks the whale
      return { focus: zr.head }; } });
  }

  // ================= S31 the island: slow orbit at belly height, Brock on a paddleboard, gulls on his nose =================
  {
    const D = s32 - s31;
    shots.push({ start: s31, name: 'S31 day 7 island', fx: 'w7SunsetFar', fn(T, t) {
      S.use('coast', t); dustOff(); seaDay7(CW([FX - 60, 0, FZ]));
      const zr = floatZed(t, { eyes: 'happy', expr: 'happy', mouth: say('zed')(t) }); const hd = zr.head.clone();
      coast.bodies([{ x: CW([FX - 80, 0, 0])[0], z: CW([0, 0, FZ])[2], r: 90 }]);
      // Brock rides the wake off the belly (belly ~ 70 m from the head toward the feet)
      const bx = hd.x + 95 + (t - s31) * 1.5, bz = hd.z - 78, by = .55 + Math.sin(t * 1.4) * .12;
      const cp = [bx - 40, 11, bz - 100];
      C.brock.pose({ pos: [bx, by + .12, bz], rotY: S.face([bx, 0, bz], t > S.Le(58) + .2 ? [bx - 5, 0, bz - 8] : [bx - 12, 0, bz - 6]), pose: t > S.Ls(59) - .3 ? 'flex' : 'stand', expr: 'happy', mouth: say('brock')(t) }, t);
      G.birds([...Array(6)].map((_, i) => ({ p: [cp[0] + 3 + i * 2.2 + T * 1.5, cp[1] + 1.5 + Math.sin(T * 2 + i) * .5, cp[2] + 14 + i * 1.5], s: .9, ph: T * 3 + i })));
      // P9: A = high wide (Zed's whole 224 m body, boats + a surfacing whale + Brock's board as scale) / B = Brock close on his paddleboard for his line
      const tB = S.Le(58) + .2, cx = hd.x + 110, wh = [hd.x + 172, -.2, hd.z - 98];
      { const o = CW([0, 0, 0]); coast.set({ paddle: { p: [bx - o[0], by, bz - o[2]], ry: .4 }, buoys: [{ p: [cp[0] + 5 - o[0], -.3, cp[2] + 16 - o[2]] }], whale: { p: [wh[0] - o[0], wh[1] + Math.sin(t * .8) * .3, wh[2] - o[2]], ry: 2.9, s: 1.8 } }); }
      boatsAt([[hd.x + 40, .2, hd.z - 140, .6], [hd.x + 205, .2, hd.z - 125, 2.2], [hd.x + 260, .2, hd.z + 60, 1.2], [hd.x - 30, .2, hd.z - 60, -.4]]);
      const rig = t < tB ? S.keys([[0, { pos: [hd.x + 213, 2, hd.z - 142], look: [hd.x + 150, 16, hd.z - 5], fov: 64 }], [tB - s31, { pos: [hd.x + 211, 2, hd.z - 140], look: [hd.x + 150, 17, hd.z - 5], fov: 62 }]])   // P10: lens 2 m above the water, 8 m boat ~17 m away
        : S.keys([[0, { pos: [bx - 3.6, 2.3, bz - 6], look: [bx + .6, 1.9, bz + 4], fov: 42 }], [D, { pos: [bx - 3.2, 2.2, bz - 5.3], look: [bx + .6, 1.9, bz + 4], fov: 40 }]]);
      L.lamps([{ p: [bx - 30, 60, bz - 80], col: '#ffe0c0', I: 30000, d: 200 }]);
      tag('ABOVE WATER ~4%  =  6,000 m³  (2.4 OLYMPIC POOLS)', t, S.W(58, 'Four') - .1, s32 - .1, { at: [.05, .19], size: 44 });
      { const a0 = S.W(58, 'Four') - .1; MG.insert(t - a0, S.Le(58) + .6 - a0, { layout: 'pip', corner: 'tr', pipScale: .36, trans: 'pop' }, ['#06305a', '#0c4a7a'], (g, l) => {
          const k = SS(cl(l / .8)); K.cel(g, K.rrP(760, 200, 400, 680 * k, 30), '#1d6fb8', null, { off: 6, lw: 5 }); K.cel(g, K.rrP(760, 160, 400, 40, 14), K.C.yel, null, { off: 4, lw: 4 });
          K.label(g, '96%', 1470, 560, 150, 'white'); K.label(g, '{y:4%}', 1470, 200, 150, 'white'); }); }
      if (t > S.Ls(59) - .1) TX.callout('ISLAND GAINS!', t - S.Ls(59) + .1, s32 - S.Ls(59), { style: 'white', in: 'pop', size: 84, at: [.62, .3] });
      S.sfx('gentle_waves', s31); S.sfx('paddle_splash', S.Ls(59) - .4);
      S.cam(rig, t < tB ? T : t - tB); coast.update(t, S.core.cam);
      if (t < tB) { pin('BOAT  8 m  ▼', [hd.x + 205, 8, hd.z - 125], t, s31 + .6, tB, { dy: .02 }); pin('BLUE WHALE  25 m  ▼', [wh[0], 6, wh[2]], t, s31 + .9, tB, { dy: -.12 }); }
      return { focus: V(bx, by + 2, bz) }; } });
  }

  // ================= S32 Pete's boat at Zed's fingertip: the same box, now a peppercorn =================
  {
    const D = s33 - s32;
    shots.push({ start: s32, name: 'S32 day 7 pete boat', fx: 'w7SunsetFar', fn(T, t) {
      S.use('coast', t); dustOff(); seaDay7(CW([FX - 120, 0, FZ - 90]));
      const zr = floatZed(t, { eyes: 'open', gaze: [.6, -.4], handR: { p: [1.15, .25, -.55], f: 'g', pole: [1, 0, 0] } }); const hr = zr.handR.clone();
      const o = CW([0, 0, 0]), bp = [hr.x - 6 + (s33 - t) * 1.2, -.25 + Math.sin(t * 2) * .15, hr.z - 26];
      coast.set({ boat: { p: [bp[0] - o[0], bp[1], bp[2] - o[2]], ry: PI } });
      C.pete.pose({ pos: [bp[0] - 1.5, bp[1] + .62, bp[2]], rotY: S.face(bp, [hr.x, 0, hr.z]), pose: 'offer', expr: 'happy', mouth: say('pete')(t) }, t);
      C.biscuit.pose({ pos: [bp[0] - 2.9, bp[1] + .62, bp[2] + .3], rotY: S.face(bp, [hr.x, 0, hr.z]), pose: 'happy' }, t);
      const hz = zr.head, lx = hr.x + (hz.x - hr.x) * .3, lz = hr.z + (hz.z - hr.z) * .3, cq = [hr.x - 78, 9, hr.z - 178]; const rig = S.keys([[0, { pos: cq, look: [lx, 12, lz], fov: 48 }], [D, { pos: [cq[0] + 6, cq[1] - .4, cq[2] + 10], look: [lx, 11, lz], fov: 45 }]]);   // P10: wider so the head stays inside the safe area
      L.lamps([{ p: [hr.x - 40, 50, hr.z - 90], col: '#ffe8d0', I: 26000, d: 200 }]);
      G.birds([...Array(5)].map((_, i) => ({ p: [cq[0] + 4 + i * 2 + T * 1.2, cq[1] + 2 + Math.sin(T * 2 + i) * .4, cq[2] + 13 + i * 1.3], s: .8, ph: T * 3 + i })));
      tag('BOX: 3 mm  (A PEPPERCORN)', t, S.Le(60) - .4, s33 - .1, { at: [.05, .19], size: 50 });
      { const a0 = S.W(61, 'Inside') - .1; MG.insert(t - a0, s33 - .05 - a0, { layout: 'pip', corner: 'tr', pipScale: .36, trans: 'pop' }, ['#0a2440', '#143a60'], (g, l) => {   // P8: VO 61 'Inside: an oxygen mask'
          const k = SS(cl(l / .5)); K.withT(g, 960, 500, .6 + .4 * k, 0, () => { K.cel(g, K.ellP(0, 0, 230, 190), '#e8f4ff', '#b8c8e0', { off: 8 }); K.cel(g, K.ellP(0, 30, 120, 90), '#9fd8ff', null, { off: 4, lw: 5 });
            g.strokeStyle = '#1a1420'; g.lineWidth = 16; g.beginPath(); g.moveTo(-230, -20); g.quadraticCurveTo(-420, -260, 0, -300); g.quadraticCurveTo(420, -260, 230, -20); g.stroke();
            g.strokeStyle = K.C.grn; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 190); g.bezierCurveTo(0, 330, 260, 300, 330, 420); g.stroke(); });
          K.label(g, 'O₂  MASK', 960, 950, 130, 'white'); }); }
      if (t > S.W(61, 'oxygen') - .2) TX.callout('OXYGEN MASK?!', t - S.W(61, 'oxygen') + .2, s33 - S.W(61, 'oxygen'), { style: 'stamp', in: 'stamp', size: 74, at: [.42, .34] });
      S.sfx('motor_putter', s32); S.sfx('box_rattle', S.W(61, 'Inside'));
      S.cam(rig, T); coast.update(t, S.core.cam); pin('PETE + BIG BOX  ▼', [bp[0], 4, bp[2]], t, s32 + .3, s33 - .1);
      return { focus: V(bp[0], 1.5, bp[2]) }; } });
  }

  // ================= S33 Day 8 tease: 448 m, head + shoulders above a golden cloud sea (FANTASY: stands up) =================
  {
    const D = sEnd - s33, tPush = S.Ls(64) - .8;
    const rig = S.keys([[0, { pos: SW([-420, 298, -260]), look: SW([0, 400, 0]), fov: 50 }], [tPush - s33, { pos: SW([-300, 352, -230]), look: SW([0, 405, 0]), fov: 50 }], [D, { pos: SW([-150, 410, -120]), look: SW([0, 412, 0]), fov: 44 }]]);
    shots.push({ start: s33, name: 'S33 day 8 cloud sea', fx: 'w7SkyGold', fn(T, t) {
      S.use('sky', t); sky.set({ stars: .15, col: '#ffd6a0', shade: '#6a5aa0', under: '#a07a9a' });
      look('sunset', SW([0, 380, 0]), { r: 260, az: 55, el: 4, keyI: 6.0, keyCol: '#fff0e0', exp: .84, bg: .85, env: .6, con: 1.24, sat: 1.2, coolFill: 1.8, rimK: 2.25, tint: [1.0, .98, .97], bloomS: .2 });   // P11: rim x1.5 (white head vs white sky)
      const zp = SW([0, 140, 0]); sky.set({ stars: .1, col: '#F4EDE6', shade: '#9AA6C0', under: '#c4cad8', haze: '#efe6e0', sun: L.key.position.clone().sub(L.key.target.position) });
      const zr = C.zed.pose({ blinkT: t, pos: zp, rotY: -PI / 2 - .7, scale: Z448, pose: 'stand', expr: t > S.Ls(64) - .3 ? 'pain' : 'neutral', eyes: 'open', mouth: say('zed')(t), tremble: t > S.Ls(64) - .5 ? .5 : 0, blush: .4, gaze: [-.2, .1] }, S.zedT(t, 448));
      L.dust({ on: true, c: zr.head, r: 70, n: 160, size: .6, col: '#e8f4ff', a: .3, t, fall: .3 });   // ice crystals (P10: thinner, no grey veil on the head)
      L.lamps([{ p: SW([-260, 470, -200]), col: '#eef3ff', I: 360000, d: 700 }]);
      tag('DAY 8  |  448 m  |  1.17 Mt  |  -30 °C  |  AIR 95%', t, S.Ls(62) + .1, sEnd - .3);
      if (t > S.W(62, 'clouds') - .1) TX.callout('FANTASY: STANDS UP', t - S.W(62, 'clouds') + .1, 2.6, { style: 'stamp', in: 'stamp', size: 64, at: [.72, .82] });
      { const a0 = S.W(63, 'twelve') - .4;
        MG.insert(t - a0, S.Le(63) + .4 - a0, { layout: 'pip', corner: 'tr', pipScale: 0.36, trans: 'pop' }, ['#0a1a3a', '#14305a'], (g, l) => { const k = SS(cl(l / 1.4)); K.cel(g, K.rrP(300, 150, 130, 700, 65), '#ffffff', '#cfd6ee', { off: 6 }); K.cel(g, K.circP(365, 900, 120), K.C.red, null, { off: 6 });
          K.cel(g, K.rrP(330, 190 + 600 * k * .8, 70, 700 - 600 * k * .8, 35), K.C.red, null, { off: 0, lw: 0 });
          K.label(g, '{c:-30 °C}', 1150, 300, 190, 'white'); K.label(g, k > .9 ? 'DAY 12: 7 KM' : 'DAY 8: 448 M', 1150, 560, 110, 'white'); K.label(g, k > .9 ? 'AIR {r:40%}' : 'AIR 95%', 1150, 780, 110, 'white'); }); }
      if (t > S.Ls(65) - .1) TX.callout('"Wear a hat, sweetie."', t - S.Ls(65) + .1, sEnd - S.Ls(65), { style: 'white', in: 'type', size: 54, at: [.42, .9] });
      S.sfx('high_wind', s33); S.sfx('low_rumble', s33 + .5); S.sfx('end_sting', S.Le(65) + .3);
      // P9: crane UP out of the cloud deck to reveal the head (tuft always in frame), airliner for scale, Mom inset on line 65
      const h = zr.head, tUp = s33 + 3.2, R2 = S.keys([[0, { pos: [h.x - 470, h.y - 95, h.z - 300], look: [h.x, h.y - 20, h.z], fov: 56 }],   // P10: starts above the deck (no see-through fade)
        [tUp - s33, { pos: [h.x - 560, h.y - 20, h.z - 360], look: [h.x, h.y + 55, h.z], fov: 54 }],
        [tPush - s33, { pos: [h.x - 530, h.y - 5, h.z - 340], look: [h.x, h.y + 60, h.z], fov: 52 }], [D, { pos: [h.x - 470, h.y + 5, h.z - 300], look: [h.x, h.y + 62, h.z], fov: 52 }]]);
      // P11: cut every 2.5 s: WIDE (waist-deep in cloud, airliner ~8 % of frame width crossing his ear, parallax) -> LOW (looking up) -> MEDIUM
      const ry0 = -PI / 2 - .7, fx = Math.sin(ry0), fz = Math.cos(ry0), lx = -fz, lz = fx, seg = Math.min(7, Math.floor((t - s33) / 2.5)), kk = (t - s33 - seg * 2.5) / 2.5, kind = seg % 3;
      const C3 = (a, b, c) => [h.x + fx * a + lx * b, h.y + c, h.z + fz * a + lz * b];
      let cst; if (kind === 0) { const sd = seg === 0 ? -1 : 1; cst = { pos: C3(880 - 30 * kk, sd * (260 + 60 * kk), -60), look: C3(0, sd * 40, -110), fov: 40 }; }
        else if (kind === 1) { cst = { pos: C3(360 - 15 * kk, -150, -150), look: C3(0, -10, 0), fov: 56 - 3 * kk }; }
        else { cst = { pos: C3(540 - 40 * kk, 150, 10), look: C3(0, 0, 20), fov: 44 }; }
      { plane.visible = kind === 0; const cp = new S.THREE.Vector3(...cst.pos), ear = new S.THREE.Vector3(...C3(0, (seg === 0 ? -1 : 1) * 120, 10)), dir = ear.clone().sub(cp).normalize();   // plane 230 m from the lens
        const ls = seg === 0 ? 1 : -1, pp = cp.clone().addScaledVector(dir, 230).add(new S.THREE.Vector3(lx * ls * (-95 + 76 * kk), 0, lz * ls * (-95 + 76 * kk)));
        plane.position.copy(pp); plane.rotation.set(0, Math.atan2(-lz * ls, lx * ls), -.06); plane.scale.setScalar(1); }
      if (kind === 0) pin('AIRLINER  37 m  ▼', [plane.position.x, plane.position.y + 9, plane.position.z], t, s33 + seg * 2.5 + .3, s33 + seg * 2.5 + 2.4);
      if (t > S.Ls(65) - .5 && t < S.Le(65) + 1.6) { const cvM = S.portrait('mom', t, { dist: 1.0, y: 1.45, fov: 30 }), a0 = S.Ls(65) - .5;
        MG.insert(t - a0, S.Le(65) + 1.6 - a0, { layout: 'pip', corner: 'br', pipScale: .3, trans: 'pop' }, ['#5a2a10', '#7a3a18'], (g, l) => { g.save(); g.beginPath(); g.roundRect(560, 140, 800, 800, 60); g.clip(); g.drawImage(cvM, 560, 140, 800, 800); g.restore();
          K.label(g, 'MOM', 960, 1010, 70, 'white'); }); }
      { const c = S.core.cam; c.near = .5; c.far = 2600; c.updateProjectionMatrix(); }
      S.cam(S.keys([[0, cst]]), 0); sky.update(t, S.core.cam);
      return { focus: zr.head }; } });
  }
  return shots;
}
