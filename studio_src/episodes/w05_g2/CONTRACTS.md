# World API for shot writers (Video 03, episode w05_g2)

Files: `world.js` (assembler, owner ACT1), `shots/act1.js` S01–S08 (lines 1–18), `shots/act2.js`, `shots/act3.js` (other
agents), `shots/index.js` (imports all three; world.js flattens + sorts by `start`). Script: `SCRIPT.md` (§2 shots, §3 VO).
Each act file: `export default function build(S) { return [shot, ...]; }`. Only edit your own act file.

## Shot object
```
{ start, name, fx, fn(T, t) }        // cut defaults to true, fx defaults to 'interiorWarm'
```
- `start` ABSOLUTE seconds, but ALWAYS computed from the VO helpers (`S.Ls(i)`, `S.gap(i)`, …). A shot lasts until the next
  shot's start. Cuts sit on line boundaries ± small offsets.
- `fx` lookfx preset: `'interiorWarm'` | `'exteriorDay'` | `'night'`.
- `fn(T, t)`: `T` = seconds since the shot start, `t` = absolute time. Every frame: set state → `S.use()` → pose chars →
  `S.lights.focus()` → fx/text/mg → `S.cam()` → `return { focus: V3, fx?: {lookfx overrides} }`. Pure function of (T, t), no state.

## Timing (TIMING CONTRACT — never hard-code seconds)
| helper | meaning |
|---|---|
| `S.Ls(i)` / `S.Le(i)` | start / end of VO line i (SCRIPT §3 numbering) |
| `S.W(i, 'word', nth=0)` / `S.We(...)` | start / end of a word (or phrase) in line i, nth = repeat index (`S.W(12,'Bump',2)`) |
| `S.gap(i)` | middle of the pause after line i (good cut point) |
| `S.cue.mouth(t, 'zed')` | lip-sync viseme for that character's OWN lines (keys zed, body, mom, pete, brock, plum), else `'S'` |
| `S.cue.talking(t, i)` / `S.cue.viseme(t, i)` | per-line talking flag / viseme |

Lip sync: `zed.pose({ ..., mouth: S.cue.mouth(t, 'zed') })`, same for every speaker (`body` accepts the same letters).
SFX: `S.sfx('bass_hit', S.W(2,'Tonight'))` registers a cue (names from the SFX list in the sound brief); collected in `window.SFX`.

## Sets
`S.sets.X.set({...})` (full state per frame, BEFORE `S.use`) then `const st = S.use('X', t, { mood })`.
- `H` house.js — origin (600,0,-15). Interior bedroom/stairs/kitchen + porch + roof. Views `'auto'|'cutaway'|'cutaway+roof'|'exterior'`,
  damage states (`bedSag, bedBreak, floorCrack, stairHits, porchHole, kitchenSag, ceilHole, roofHole, burst, flip, door`),
  anchors (`bed, bedroomFloor, stairTop, porch, porchHole, kitchenFloor, waffle, stoveFront, holeCeil, chimneyTop, ...`),
  `H.stepAt(i)`, `H.mattTop(x,z)`, cams (`H.cams.dollhouse`, `bedroomWide`, `kitchenWide`, …).
- `T` town.js — origin (600,0,0). Street, houses, Plum's yard, park/gym, roof deck. `g10` damage, `front` (shockwave radius),
  `tableBreak`, `time`; anchors (`street, crawlLane, plumYard, picnicTable, pond, roofDeck, chimneys[] …`), `T.hop(k)`,
  cams; return `{ fx: S.sets.T.fxWide }` for aerials. H and T are linked: using one shows the other.
- `V` world.js void — origin (900,0,0): pink-red "inside Zed" space with drifting blood cells, for The Body cutaways
  (`S.use('V', t)`, place Body at `S.sets.V.anchors.centre`).
- `S.use(null, t)` = empty black scene (for full-frame MG).
- `S.at(set, [x,y,z])` set-local → world array, `S.ap(v3)` → array.

## Characters
`S.chars.{zed, body, mom, pete, brock, plum, biscuit, crowd}`. `c.pose(p, t)` shows + poses (pure). APIs at the top of each
`chars/*.js`; humans share mom.js's folkRig API (presets stand/walk/talk/react/wave/strain_stand/crawl/lie_flat + own).
Zed: `chars/zed.js` (crawl, lie_back, strain_up, hold_two_hands, sag, dense, tremble, hit …). Tuft is auto-protected (keepTuft).
10G logic: everyone but strong Zed crawls / lies flat / sags (`sag`, `flat`, `tremble`, `sweat`). Always add `S.fx.contactShadow`
for Zed (side chars have built-in shadows).

## Camera (camkit.js)
- `S.glide(A, B, t0, t1)` framing glide: `{ p, dist, yaw, dy, screen:[x,y], fov }` (16:9 aspect handled).
- `S.move(A, B, t0, t1)` between camera states `{ pos, look, fov }` (e.g. `H.cams.kitchenWide`).
- `S.keys([[T0,{pos,look,fov}], [T1,…], …])` smooth multi-key crane/dolly (no stops at inner keys).
- `S.orbit({ c, r, a0, a1, h0, h1, t0, t1, fov, look })`, `S.follow(rig, T => [dx,dy,dz])` for tracking.
- `S.cam(rig, T, S.impact(T, tHit))` runs it; `S.flash(t, [hits])` exposure kick; `S.R.punch(T, t0)` fov punch layer.
- Rules: wides / full body by default, every shot moves (no static hold > 1 s), no handheld, shake only on impacts.

## FX, text, MG
- `S.fx.*` (fxlib.js header): `dustPuff(pos,t,t0,size)`, `shockLines`, `floorCracks`, `sweatDrops(head,t,t0)`, `plasterFall`,
  `speedLines(dir,t,k)`, `weightArrows(head,k,{t})`, `horseSilhouette(pos,k)`, `xray(char,k,{t})`, `tunnelVision(k)`, `blackout(k)`.
- `S.fx.text.callout(str, lt, dur, o)`: `lt` = local time since the callout starts, e.g.
  `S.fx.text.callout('DAY 1', t - S.Ls(3), 2.5, { in:'type', at:[.04,.12], align:'left' })`, styles yellow/white/red/stamp/tag,
  `in:'slam'|'count'|'stamp'|...`, `anchor: worldV3` for labels with a leader line. Returns `{hit}` for impact/flash timing.
- `S.fx.mg.<insert>(lt, dur, o)`: `kgScale, gMeter, bloodColumn, gFacts, fallRuler, wolff, growthChart, astroVsZed, jumpCompare`,
  layouts `'full'|'pip'|'split'`; full-frame transitions `S.fx.mg.whip(t - tCut)` / `wipe`.

## Example shot
```js
export default function build(S) {
  const { H } = S.sets, zed = S.chars.zed;
  const s0 = S.gap(7), s1 = S.gap(8);                       // from the pause after line 7 to the pause after line 8
  const rig = S.move(H.cams.bedroomWide, { pos: S.at(H, [3.2, 4.6, 1.2]), look: S.at(H, [2, 3.8, -2.6]), fov: 46 }, 0, s1 - s0);
  return [{ start: s0, name: 'S06 bed snaps', fx: 'interiorWarm', fn(T, t) {
    H.set({ time: 'morning', bedSag: 1, bedBreak: S.seg(t, S.W(8, 'sweetie'), S.W(8, 'sweetie') + .3) });
    S.use('H', t);
    const r = zed.pose({ pos: S.ap(H.anchors.bed), pose: 'lie_back', sag: 1, mouth: S.cue.mouth(t, 'zed') }, t);
    S.fx.contactShadow(S.ap(H.anchors.bed), 1);
    S.fx.text.callout('1 m = {r:10 m} FALL', t - S.Ls(10), S.Le(10) - S.Ls(10), { in: 'pop' });
    S.lights.focus(r.head); S.cam(rig, T);
    return { focus: r.head };
  } }];
}
```
