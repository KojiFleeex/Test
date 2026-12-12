// W07 "What If You Doubled in Size Every Night?" — assembler (PRODUCTION). Phase-1 look-book lives in world_book.js.
// Sets live at separate origins and are shown one at a time; look.js lights every frame from an HDRI plate.
// Shot files (shots/*.js) receive S: build(S) -> [{ start, name, fx (LOOK preset), cut, fn(T, t) }], same contract as w06:
//   timing   S.Ls/Le/W/We/gap/cue (cues.js on vo_lines.json + words.json; NEVER hard-code seconds)
//   sets     S.sets.{city, house, harbour, bedroom, control, park, coast, sky, stage}, S.dt (downtown extras), S.M (machines)
//            S.use(key, t) -> hides every set/char/machine/fx, shows that set; then set.set({...}), S.L.mood(name, {...})
//   chars    S.chars.{zed, mom, pete, brock, biscuit, crowd, vex, commander, anchor}; S.zedAt(scale) slow-motion time for giants
//   camera   camkit: S.glide/move/keys/orbit/follow/impact/flash, S.cam(rig, T, layer) (also runs L.frame for the rim light)
//   fx       S.L (look.js: mood, lamps, contact, rays, dust), S.G (gfx.js: birds, haze, sparks, ring, steam, beam, tub),
//            S.fx.text.callout(...) (text.js), S.fx.mg (mg.js)
//   misc     S.at(set, [x,y,z]) set-local -> world array, S.V(x,y,z), S.face(p, target) -> rotY, S.sfx(name, t, db)
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import * as LD from '../../engine3d/lookdev.js';
import buildLook from './look.js';
import buildZed from './chars/zed.js';
import buildCity from './sets/city.js';
import buildMachines from './sets/machines.js';
import buildHouse from './sets/house.js';
import extendDowntown from './sets/downtown.js';
import buildHarbour from './sets/harbour.js';
import buildPlaces from './sets/places.js';
import { WBK } from './chars/zed_model.js';
import makeCues from './cues.js'; import makeCamkit from './camkit.js'; import buildText from './text.js'; import buildMg from './mg.js'; import getHud from './hud.js';
import buildGfx from './gfx.js'; import shotPilot from './shots/pilot.js'; import shotDay3 from './shots/day3.js'; import shotDay45 from './shots/day45.js'; import shotDay68 from './shots/day68.js';
import buildMom from './chars/mom.js'; import buildPete from './chars/pete.js'; import buildBrock from './chars/brock.js'; import buildBiscuit from './chars/biscuit.js';
import buildCrowd from './chars/crowd.js'; import buildVex from './chars/vex.js'; import buildCommander from './chars/commander.js'; import buildAnchor from './chars/anchor.js';
export const TL = window.TL;
const load = async f => (await fetch(new URL(f, import.meta.url))).json();
const [WORDS, VO, VOENV] = await Promise.all([load('./words.json'), load('./vo_lines.json'), load('./vo_env.json').catch(() => null)]);   // P8: real VO lip-sync envelope
const cue = makeCues(WORDS, VO, VOENV);
const LAST = 65;                                     // pilot S01-S09 (lines 1-19) + Day 3 block S10-S14 (lines 20-28)
TL.duration = cue.Le(LAST) + 3;
const { THREE, scene, cam } = core;
const ctx = { core, R, DUR: TL.duration };
const Q = new URLSearchParams(location.search);

// ---------- look ----------
const fog = (color, density, start, max, sunColor = '#000000', o = {}) => ({ fog: Object.assign({ color, density, falloff: .012, start, max, skyFog: 0, sunColor, sunPow: 8 }, o.fog || {}), dof: Object.assign({ farK: .18, nearK: 1, maxBlur: 7 }, o.dof || {}), vignette: { enabled: true, amount: o.vig ?? .14 } });
export const LOOK = {
  outline: { thickness: 3.4, splitWorld: true, worldK: .45, worldThick: .5, lumaAmt: 0, fadeNear: 10, fadeFar: 90, minAlpha: .35, thinFar: .7,
    aoAmt: Q.has('noao') ? 0 : .9, aoRadius: .6, aoBias: .12, aoCharK: .25 },
  toon: false,
  presets: {
    w7Day: fog('#a3c3e8', .0018, 35, .32, '#3a3226'),
    w7Morning: fog('#b8cce6', .0022, 30, .35, '#4a3a26'),
    w7Golden: fog('#d39a6e', .004, 25, .45, '#7a4a1c', { fog: { sunPow: 10 } }),
    w7Sunset: fog('#c07a8a', .0045, 25, .5, '#a0521c', { fog: { sunPow: 12 }, vig: .18 }),
    w7Standoff: fog('#a85a4a', .0005, 140, .14, '#4a2010', { fog: { sunPow: 24 }, dof: { farK: .03, nearK: .5, maxBlur: 3 }, vig: .26 }),
    w7SunsetFar: fog('#d9844e', .0009, 80, .26, '#7a3810', { fog: { sunPow: 14 }, dof: { farK: .05, nearK: .6, maxBlur: 4 }, vig: .2 }),
    w7GoldenFar: fog('#d8a070', .0010, 60, .32, '#8a5a1c', { fog: { sunPow: 10 }, dof: { farK: .06, nearK: .6, maxBlur: 4 } }),
    w7DuskFar: fog('#8a6a9a', .0012, 60, .3, '#a0502a', { fog: { sunPow: 12 }, dof: { farK: .06, nearK: .8, maxBlur: 4 }, vig: .2 }),
    w7Sky: fog('#f0c8b0', .00012, 300, .2, '#a0602a', { fog: { sunPow: 10 }, dof: { farK: .02, nearK: .3, maxBlur: 2 } }),
    w7SkyGold: fog('#e8b08a', .00015, 300, .22, '#9a5a20', { fog: { sunPow: 16 }, dof: { farK: .015, nearK: .25, maxBlur: 2 }, vig: .3 }),
    w7Dusk: fog('#6a5a9a', .005, 20, .5, '#7a3a2a', { vig: .2 }),
    w7Dawn: fog('#e0b49a', .004, 25, .45, '#8a5a2a', { fog: { sunPow: 10 } }),
    w7Night: fog('#1c2540', .007, 15, .55, '#000000', { vig: .2 }),
    w7Interior: fog('#ffe8d0', .0, 50, .0, '#000000', { dof: { farK: .5, nearK: 1.2, maxBlur: 9 }, vig: .18 }),
    w7Control: fog('#120a28', .02, 6, .35, '#000000', { dof: { farK: .45, nearK: 1.2, maxBlur: 10 }, vig: .24 }),
  },
};
export async function afterSetup({ outline }) { LD.toneMap(core, 'aces'); window.OUTLINE = outline;
  // NaN guard right after the scene render: one NaN pixel (degenerate normal / specular) otherwise spreads through the bloom
  // mips into big black blocks. Valid pixels pass through unchanged.
  const { ShaderPass } = await import('three/addons/postprocessing/ShaderPass.js');
  const guard = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); bvec4 bad = bvec4(isnan(c.r) || isinf(c.r), isnan(c.g) || isinf(c.g), isnan(c.b) || isinf(c.b), isnan(c.a)); if (any(bad) || !(c.r >= 0.) || !(c.g >= 0.) || !(c.b >= 0.)) c = vec4(0., 0., 0., 1.); gl_FragColor = vec4(min(c.rgb, vec3(64.)), c.a); }' });
  core.composer.insertPass(guard, 1); }

// ---------- build ----------
const [L, city, M, house, harbour] = await Promise.all([buildLook(ctx, LD), buildCity(ctx, LD), buildMachines(ctx, LD), buildHouse(ctx, LD), buildHarbour(ctx, LD)]);
const dt = await extendDowntown(city, ctx, LD);
const PL = await buildPlaces(ctx, LD); const { bedroom, control, park, coast, sky } = PL;
const G = await buildGfx(ctx, LD);
L.setWB(WBK);
const zed = buildZed(ctx);
// P10: remember Zed's last head + scale per frame (auto head-safe framing in S.cam)
let ZH = null; { const zp0 = zed.pose; zed.pose = (p, t) => { const r = zp0(p, t); if (r && r.head) ZH = { h: r.head.clone(), s: (p && p.scale) || 1, lie: /lie|stiff_fall/.test(String(p && p.pose)), ry: ((p && p.rotY) || 0) + ((p && p.look && p.look[0]) || 0) }; return r; }; }
let CUR_T = 0;
// P10 COVERAGE: long static holds are split into 45-90 f angles (alternating orbit offsets) with a creeping ~110 % push-in
const HOLDS = [[101.5, 108.3, .25], [143.5, 150], [153.5, 158], [203, 214]];
const COV = [[0, 1, 0], [.42, .84, .06], [-.36, .96, -.03], [.24, .74, .1], [-.48, .9, 0]];
function coverState(st, h, t) { const n = Math.max(2, Math.round((h[1] - h[0]) / 2.6)), len = (h[1] - h[0]) / n, i = Math.min(n - 1, Math.floor((t - h[0]) / len)), k = (t - h[0] - i * len) / len;
  const P = new THREE.Vector3().fromArray(R.vec(st.pos)), Lk = new THREE.Vector3().fromArray(R.vec(st.look)), d = P.clone().sub(Lk), [yo, df, dy] = COV[i % COV.length];
  const r = Math.hypot(d.x, d.z); let a0 = Math.atan2(d.x, d.z), yy = yo * (h[2] ?? 1);
  if (ZH && yy) { const fx = Math.sin(ZH.ry), fz = Math.cos(ZH.ry), sc = y => { const aa = a0 + y; return (Lk.x + Math.sin(aa) * r - ZH.h.x) * fx + (Lk.z + Math.cos(aa) * r - ZH.h.z) * fz; };
    if (sc(-yy) > sc(yy)) yy = -yy; }   // P10: orbit toward Zed's face side (no blank back-of-head disc)
  const a = a0 + yy, RR = r * df / (1 + .1 * k), Y = d.y * df / (1 + .1 * k) + dy * r;
  return R.state([Lk.x + Math.sin(a) * RR, Lk.y + Y, Lk.z + Math.cos(a) * RR], [Lk.x, Lk.y, Lk.z], st.fov, st.roll || 0); }
// P10 HEAD-SAFE: if Zed's head/tuft leaves the 90 % safe area, dolly the camera back (max x1.8) until it fits
const _v = new THREE.Vector3();
function headFrac() { if (ZH.lie || (cam.position.x - ZH.h.x) * Math.sin(ZH.ry) + (cam.position.z - ZH.h.z) * Math.cos(ZH.ry) > 0) return 0;   // only for rear / over-shoulder views
  const s = ZH.s * .85; _v.set(ZH.h.x, ZH.h.y + .95 * s, ZH.h.z).project(cam); const y1 = _v.y; _v.set(ZH.h.x, ZH.h.y - .42 * s, ZH.h.z).project(cam); return Math.abs(y1 - _v.y) / 2; }   // head+tuft height / frame height
function headSafe() { if (!ZH || !zed.root.visible) return; const h = ZH.h, s = ZH.s * .85, pts = [[0, ZH.lie ? .45 : .95, 0], [0, -.42, 0], [.42, .2, 0], [-.42, .2, 0], [0, .2, .42], [0, .2, -.42]].map(o => new THREE.Vector3(h.x + o[0] * s, h.y + o[1] * s, h.z + o[2] * s));
  _v.copy(h).project(cam); if (_v.z > 1 || Math.abs(_v.x) > 1.35 || Math.abs(_v.y) > 1.35) return;   // P10: also rescue heads whose centre sits just outside the frame
  const fw = new THREE.Vector3(); cam.getWorldDirection(fw); fw.y = 0; if (fw.lengthSq() < 1e-4) return; fw.normalize(); const p0 = cam.position.clone();
  for (let it = 0; it < 14; it++) { cam.updateMatrixWorld(); const ok = pts.every(p => { _v.copy(p).project(cam); return _v.z < 1 && Math.abs(_v.x) <= .9 && Math.abs(_v.y) <= .9; }) && headFrac() <= .27; if (ok) return;
    const dist = cam.position.distanceTo(h); if (cam.position.distanceTo(p0) > dist * .45 + 1e-6 && it > 0) return; cam.position.addScaledVector(fw, -dist * .06); } }
LD.charLook(zed.root, { rimPow: 3, skip: m => (m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '').startsWith('zedCelFlat') });
// neutral look-dev stage (asset turntable): big PBR asphalt yard far from the sets
const stage = (() => { const group = new THREE.Group(); group.position.set(0, 0, 5000); scene.add(group);
  const TX = new URL('../../assets/cc0/tex', import.meta.url).href;
  const g = new THREE.Mesh(LD.worldUV(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), 6), LD.pbr(TX, 'asphalt_02', { repeat: [1, 1] })); g.receiveShadow = true; group.add(g);
  return { group }; })();
const SETS = { city, stage, house, harbour, bedroom, control, park, coast, sky };
const CH = { zed, mom: buildMom(ctx), pete: buildPete(ctx), brock: buildBrock(ctx), biscuit: buildBiscuit(ctx), crowd: buildCrowd(ctx), vex: buildVex(ctx), commander: buildCommander(ctx), anchor: buildAnchor(ctx) };
for (const k in CH) if (k !== 'zed') LD.charLook(CH[k].root, { rimPow: 3 });
const hud = getHud(core), TXT = buildText(ctx), MG = buildMg(ctx);
function use(k) { hud.clear(); G.reset(); harbour.waterLook({}); harbour.boats([]); harbour.show({}); coast.set({}); for (const s in SETS) SETS[s].group.visible = s === k; harbour.water.mesh.visible = k === 'harbour'; coast.water.mesh.visible = k === 'coast'; for (const c in CH) CH[c].root.visible = false; M.hideAll(); L.reset(); if (cam.near !== .01 || cam.far !== 400) { cam.near = .01; cam.far = 400; cam.updateProjectionMatrix(); } }
const setCam = (pos, at, fov) => { cam.position.set(...pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...at); cam.updateMatrixWorld(); L.frame(cam); };
const face = (p, c) => Math.atan2(c[0] - p[0], c[2] - p[2]);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);


// ---------- S: the shot-writer API ----------
// P9 VEX SCREEN: live render of the real Vex model into a texture (phone ad / billboards / feeds). Vex poses on a far-off
// studio mark (z -6000) with his own key + rim (zero intensity outside this render), purple studio backdrop, no post.
const vexCam = (() => { const rtL = new THREE.WebGLRenderTarget(1024, 512, { samples: 4 }), rtP = new THREE.WebGLRenderTarget(400, 800, { samples: 4 }); const vc = new THREE.PerspectiveCamera(26, 2, .1, 40);
  const base = new THREE.Vector3(0, 0, -6000), key = new THREE.DirectionalLight('#fff2e6', 0), rim = new THREE.DirectionalLight('#5ff4ff', 0); key.target.position.copy(base); rim.target.position.copy(base);
  scene.add(key, key.target, rim, rim.target);
  const bgs = {}; const bg = (kind) => bgs[kind] || (bgs[kind] = kind === 'adP' ? core.canvasTex(400, 800, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0a5a'); gr.addColorStop(.6, '#7a3cff'); gr.addColorStop(1, '#ff3ad0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.font = `900 ${w * .16}px sans-serif`; g.fillText('GROW-MAX', w / 2, h * .07);
    g.fillStyle = '#fff'; g.font = `bold ${w * .062}px sans-serif`; g.fillText('DOUBLE YOU EVERY NIGHT', w / 2, h * .13);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w * .1, h * .88, w * .8, h * .07); g.fillStyle = '#6a2cff'; g.font = `900 ${w * .08}px sans-serif`; g.fillText('ORDER NOW', w / 2, h * .915); }) : core.canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w * .5, h * .45, 20, w * .5, h * .5, w * .62); gr.addColorStop(0, kind === 'ad' ? '#7a3cff' : '#3a1a6a'); gr.addColorStop(1, '#120620'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,58,208,.35)'; g.lineWidth = 3; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(w / 2 + i * 40, h * .62); g.lineTo(w / 2 + i * 160, h); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kind === 'mom') { const gm = g.createLinearGradient(0, 0, 0, h); gm.addColorStop(0, '#ffe2b0'); gm.addColorStop(1, '#f0a070'); g.fillStyle = gm; g.fillRect(0, 0, w, h); }
    else if (kind === 'ad') { g.fillStyle = '#ffd23a'; g.font = `900 ${h * .17}px sans-serif`; g.fillText('GROW-MAX', w * .2, h * .3); g.fillStyle = '#fff'; g.font = `bold ${h * .07}px sans-serif`; g.fillText('DOUBLE YOU', w * .2, h * .46); g.fillText('EVERY NIGHT', w * .2, h * .55); }
    else { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `900 ${h * .11}px sans-serif`; g.fillText('VEXCORP', w * .16, h * .12); }
  }));
  const rtR = new THREE.WebGLRenderTarget(320, 320), pxR = new Uint8Array(320 * 320 * 4), cvR = document.createElement('canvas'); cvR.width = cvR.height = 320; const gR = cvR.getContext('2d'), idR = gR.createImageData(320, 320);
  const G22 = new Uint8Array(256).map((_, i) => Math.round(255 * Math.pow(i / 255, 1 / 2.2)));
  return { render(t, o = {}) { const who = o.who || 'vex', vex = CH[who], r = core.renderer, P = !!o.portrait, rt = o.read ? rtR : P ? rtP : rtL; vc.aspect = o.read ? 1 : P ? .5 : 2;
    vex.pose(Object.assign(who === 'vex' ? { pos: [base.x, base.y, base.z], rotY: 0, pose: 'talk', expr: 'smug', mouth: cue.mouth(t, 'VEX'), visor: .5 } : { pos: [base.x, base.y, base.z], rotY: 0, pose: 'talk', expr: 'happy', mouth: cue.mouth(t, who) }, o.pose || {}), t); vex.root.visible = true;
    const dx = o.dx ?? -.25; vc.position.set(base.x + dx + .35, base.y + (o.y ?? 1.72), base.z + (o.dist ?? 2.4)); vc.fov = o.fov ?? 26; vc.updateProjectionMatrix(); vc.lookAt(base.x + dx, base.y + (o.y ?? 1.72) - .06, base.z); vc.updateMatrixWorld();
    key.position.set(base.x + 2.5, base.y + 4, base.z + 4); rim.position.set(base.x - 3, base.y + 3, base.z - 3); key.intensity = 3.2; rim.intensity = 2.2;
    const b0 = scene.background, au = r.shadowMap.autoUpdate, tm = scene.environment; scene.background = bg(o.bg || (P ? 'adP' : 'studio')); r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt); r.clear(); r.render(scene, vc); r.setRenderTarget(null);
    scene.background = b0; r.shadowMap.autoUpdate = au; key.intensity = rim.intensity = 0; vex.root.visible = false;
    if (o.read) { r.readRenderTargetPixels(rtR, 0, 0, 320, 320, pxR); const d = idR.data; for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) { const i = ((319 - y) * 320 + x) * 4, j = (y * 320 + x) * 4; d[j] = G22[pxR[i]]; d[j + 1] = G22[pxR[i + 1]]; d[j + 2] = G22[pxR[i + 2]]; d[j + 3] = 255; }
      gR.putImageData(idR, 0, 0); return cvR; }
    return rt.texture; } };
})();
const lightsShim = { BASE: { get exposure() { return core.renderer.toneMappingExposure; } } };
const CK = makeCamkit(ctx, lightsShim);
window.SFX = [];
const S = Object.assign({}, CK, {
  core, R, THREE, V: V3, ctx, LD, L, G, M, dt, sets: SETS, chars: CH, cue, TL,
  Ls: cue.Ls, Le: cue.Le, W: cue.W, We: cue.We, gap: cue.gap,
  use(k, t) { use(k); const st = SETS[k]; return st; },
  cam(rig, T, layer) { const hd = HOLDS.find(h => CUR_T >= h[0] && CUR_T < h[1]); if (hd) { const st = typeof rig === 'function' ? rig(T) : rig; if (st && st.pos && st.look) rig = coverState(st, hd, CUR_T); }
    CK.cam(rig, T, layer); cam.updateMatrixWorld(); headSafe(); cam.updateMatrixWorld(); L.frame(cam); },
  at: (set, p) => set.W(p).toArray(), face, vexScreen: (t, o) => vexCam.render(t, o), portrait: (who, t, o = {}) => vexCam.render(t, Object.assign({ who, read: true, bg: 'mom', dx: 0 }, o)),
  zedT: (t, metres) => t / Math.sqrt(Math.max(1, metres / 1.75)),     // giants move slower: time ∝ sqrt(size)
  fx: { text: TXT, mg: MG },
  sfx(name, t, db = 0) { if (!window.SFX.some(s => s.name === name && Math.abs(s.t - t) < 1e-3)) window.SFX.push({ name, t: +t.toFixed(3), db }); },
});
const ALL = [...shotPilot(S), ...shotDay3(S), ...shotDay45(S), ...shotDay68(S)].sort((a, b) => a.start - b.start);
export const SHOTS = ALL.map(s => Object.assign({ cut: true }, s));
// P9 DAY TAG IN EVERY SHOT: one persistent tag per story day (typed once when the day starts, then held through every cut).
// Shot-level 'DAY …' callouts are suppressed so the label never re-types or doubles.
{ const D0 = 'DAY 0  |  1.75 m  |  70 kg', D2 = 'DAY 2  |  7 m  |  4.5 t', D3 = 'DAY 3  |  14 m  |  36 t', D4 = 'DAY 4  |  28 m  |  287 t', D5 = 'DAY 5  |  56 m  |  2,290 t',
    D6 = 'DAY 6  |  112 m  |  18,350 t', D7 = 'DAY 7  |  224 m  |  146,800 t', D8 = 'DAY 8  |  448 m  |  1.17 Mt  |  -30 °C  |  AIR 95%';
  const DAY = { 1: 'DAY 5  |  56 m', 3: D0, 4: D0, 5: D0, 6: D0, 7: 'DAY 1  |  3.5 m  |  560 kg', 8: D2, 9: D2, 10: D3, 11: D3, 12: D3, 13: D3, 14: D3, 15: D4, 16: D4, 17: D4, 18: D4, 19: D4, 20: D4,
    21: D5, 22: D5, 23: D5, 24: D5, 25: D5, 26: D5, 27: D6, 28: D6, 29: D6, 30: D7, 31: D7, 32: D7, 33: D8 };
  const tc = TXT.callout.bind(TXT); let own = false; TXT.callout = (str, lt, dur, o) => (!own && /^DAY \d/.test(str)) ? { hit: 0 } : tc(str, lt, dur, o);
  const first = {}; SHOTS.forEach((sh, i) => { const n = parseInt(sh.name.slice(1, 3)), lab = DAY[n]; if (!lab) return; if (first[lab] === undefined || i === 0) first[lab] = first[lab] ?? sh.start;
    const nx = SHOTS[i + 1] ? SHOTS[i + 1].start : TL.duration; const fn = sh.fn;
    sh.fn = function (T, t) { const r = fn.call(this, T, t); const t0 = first[lab]; own = true;
      // P11: the counter never blanks or re-types on cuts: the previous day's tag holds, changed digits roll over 12 f
      const SSm = x => x * x * (3 - 2 * x), labs = Object.keys(first).sort((a, b) => first[a] - first[b]), li = labs.indexOf(lab), prev = li > 0 ? labs[li - 1] : null, dt = t - t0;
      // P12: numeric counters interpolate monotonically (log scale) from the old day's values over 12 f; day number switches at the cut
      const parse = L => { const f = L.split('|').map(x => x.trim()), h = f[1] ? parseFloat(f[1]) : NaN; let w = NaN; if (f[2]) { const m = f[2].match(/([\d.,]+)\s*(kg|Mt|t)/); if (m) w = parseFloat(m[1].replace(/,/g, '')) * (m[2] === 'kg' ? 1 : m[2] === 't' ? 1e3 : 1e9); } return { f, h, w }; };
      const fmtH = h => (h < 10 ? h.toFixed(h < 2 ? 2 : 1) : Math.round(h).toLocaleString('en-US')) + ' m';
      const fmtW = w => w < 1e3 ? Math.round(w) + ' kg' : w < 1e9 ? (w < 1e4 ? (w / 1e3).toFixed(1) : Math.round(w / 1e3).toLocaleString('en-US')) + ' t' : (w / 1e9).toFixed(2) + ' Mt';
      let str = lab; if (prev && dt >= 0 && dt < .5) { const A = parse(prev), B = parse(lab), k = SSm(dt / .5), lg = (a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
        if (A.h < B.h) { const f = B.f.slice(); f[1] = fmtH(lg(A.h, B.h)); if (f[2] && A.w > 0 && B.w > 0) f[2] = fmtW(lg(A.w, B.w)); str = f.join('  |  '); } }
      tc(str, 1, 1e4, { style: 'tag', size: lab.length > 34 ? 50 : 58, in: 'none', at: [.05, .1], align: 'left', hold: 'none', out: 'none' }); own = false; return r; }; }); }
SHOTS.forEach(sh => { const f = sh.fn; sh.fn = function (T, t) { CUR_T = t; ZH = null; return f.call(this, T, t); }; });
window.SHOTLIST = SHOTS.map(s => ({ start: +s.start.toFixed(2), name: s.name }));
export function neededCards() { return []; }
