// W04 "What If You Lived in 10x Gravity?" — assembler (OWNER: orchestrator only).
// Contracts (every module keeps these, see CONTRACTS.md):
//   sets/<x>.js   default build(ctx) -> { group, origin:Vector3, anchors:{name:Vector3 (world)}, mood:{...lights.js preset}, fx:'lookfx preset', update(t) }
//   chars/<c>.js  default build(ctx) -> { root:Object3D, pose(p, t), info:{height, headY} }   (p documented in the char file)
//   shots/actN.js default build(S)   -> [ { start, cut, fx, name, fn(T, t) } ]
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import buildLights from './lights.js';
import buildBedroom from './sets/bedroom.js'; import buildStreet from './sets/street.js'; import buildLab from './sets/lab.js';
import buildZed from './chars/zed.js'; import buildNutmeg from './chars/nutmeg.js'; import buildBody from './chars/body.js';
import buildFx from './fxlib.js'; import makeCamkit from './camkit.js'; import makeCues from './cues.js';
import shotFiles from './shots/index.js';
export const TL = window.TL;
const WORDS = await (await fetch(new URL('./words.json', import.meta.url))).json();
const ctx = { core, R, DUR: TL.duration };
const lights = buildLights(ctx);
const sets = { A: buildBedroom(ctx), B: buildStreet(ctx), C: buildLab(ctx) };
const chars = { zed: buildZed(ctx), nutmeg: buildNutmeg(ctx), body: buildBody(ctx) };
const fx = buildFx(ctx);
const cue = makeCues(WORDS);
const kit = makeCamkit(ctx, lights);
// use(setKey, t, opts): show only that set, park all characters (hidden), apply the set's mood (opts.mood overrides keys).
function use(k, t, o = {}) {
  for (const s in sets) sets[s].group.visible = s === k;
  for (const c in chars) chars[c].root.visible = false;
  fx.reset();
  const st = sets[k]; st.update(t);
  lights.apply(Object.assign({}, st.mood, o.mood || {}), st.origin);
  return st;
}
const S = { core, R, V: core.V, THREE: core.THREE, ctx, sets, chars, lights, fx, cue, use, ...kit };
export function neededCards() { return []; }
export const SHOTS = shotFiles.flatMap(f => f(S)).sort((a, b) => a.start - b.start)
  .map(s => Object.assign({ cut: true, fx: 'interiorWarm', name: '' }, s));
window.SHOTLIST = SHOTS.map(s => ({ start: s.start, name: s.name }));
