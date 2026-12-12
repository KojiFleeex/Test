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
import buildGfx from './gfx.js'; import shotPilot from './test_shots.js';
import buildMom from './chars/mom.js'; import buildPete from './chars/pete.js'; import buildBrock from './chars/brock.js'; import buildBiscuit from './chars/biscuit.js';
import buildCrowd from './chars/crowd.js'; import buildVex from './chars/vex.js'; import buildCommander from './chars/commander.js'; import buildAnchor from './chars/anchor.js';
export const TL = window.TL;
const load = async f => (await fetch(new URL(f, import.meta.url))).json();
const [WORDS, VO] = await Promise.all([load('./words.json'), load('./vo_lines.json')]);
const cue = makeCues(WORDS, VO);
const LAST = 19;                                     // pilot = lines 1-19 (S01-S09)
TL.duration = 200;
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
function use(k) { hud.clear(); G.reset(); harbour.waterLook({}); harbour.boats([]); for (const s in SETS) SETS[s].group.visible = s === k; harbour.water.mesh.visible = k === 'harbour'; coast.water.mesh.visible = k === 'coast'; for (const c in CH) CH[c].root.visible = false; M.hideAll(); L.reset(); }
const setCam = (pos, at, fov) => { cam.position.set(...pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...at); cam.updateMatrixWorld(); L.frame(cam); };
const face = (p, c) => Math.atan2(c[0] - p[0], c[2] - p[2]);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);


// ---------- S: the shot-writer API ----------
const lightsShim = { BASE: { get exposure() { return core.renderer.toneMappingExposure; } } };
const CK = makeCamkit(ctx, lightsShim);
window.SFX = [];
const S = Object.assign({}, CK, {
  core, R, THREE, V: V3, ctx, LD, L, G, M, dt, sets: SETS, chars: CH, cue, TL,
  Ls: cue.Ls, Le: cue.Le, W: cue.W, We: cue.We, gap: cue.gap,
  use(k, t) { use(k); const st = SETS[k]; return st; },
  cam(rig, T, layer) { CK.cam(rig, T, layer); cam.updateMatrixWorld(); L.frame(cam); },
  at: (set, p) => set.W(p).toArray(), face,
  zedT: (t, metres) => t / Math.sqrt(Math.max(1, metres / 1.75)),     // giants move slower: time ∝ sqrt(size)
  fx: { text: TXT, mg: MG },
  sfx(name, t, db = 0) { if (!window.SFX.some(s => s.name === name && Math.abs(s.t - t) < 1e-3)) window.SFX.push({ name, t: +t.toFixed(3), db }); },
});
const ALL = [...shotPilot(S)].sort((a, b) => a.start - b.start);
export const SHOTS = ALL.map(s => Object.assign({ cut: true }, s));
window.SHOTLIST = SHOTS.map(s => ({ start: +s.start.toFixed(2), name: s.name }));
export function neededCards() { return []; }
