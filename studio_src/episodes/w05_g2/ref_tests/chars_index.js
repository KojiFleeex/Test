// W05_CHARS test lineup (throwaway). Builds the new side characters here (world.js is not ours) and registers them in
// S.chars so S.use() hides them between shots.
//  0 lineup (all side by side)   1 10G row (crawl / lie_flat / strain)   2..6 face close-ups talking (mom, pete, brock, plum,
//  biscuit)   7 specials A (flip, carry, flex, hand_up)   8 specials B (arm_wrestle, crushed, flattened, crowd)   9 crowd street
import buildMom from '../chars/mom.js'; import buildPete from '../chars/pete.js'; import buildBrock from '../chars/brock.js'; import buildPlum from '../chars/plum.js';
import buildBiscuit from '../chars/biscuit.js'; import buildCrowd from '../chars/crowd.js';
const BUILD = { mom: buildMom, pete: buildPete, brock: buildBrock, plum: buildPlum, biscuit: buildBiscuit, crowd: buildCrowd };
export default [S => {
  const { V, R, sets, chars, lights } = S; const PI = Math.PI;
  for (const k in BUILD) chars[k] = BUILD[k](S.ctx);
  const B = sets.B, W = (x, y, z) => [200 + x, y, z];
  const GL = (A, Bv, t0, t1) => T => { const k = R.ease.smoother(Math.min(1, Math.max(0, (T - t0) / (t1 - t0)))); const L = (a, b) => a + (b - a) * k;
    return R.frameAt(A.p.map((v, i) => L(v, Bv.p[i])), { dist: L(A.dist, Bv.dist), yaw: L(A.yaw, Bv.yaw), dy: L(A.dy, Bv.dy), screen: A.screen || [.5, .5], fov: A.fov, aspect: 16 / 9 }); };
  const shots = [];
  const shot = (start, name, camA, camB, fn) => { const rig = GL(camA, camB || camA, start, start + 1); shots.push({ start, name, cut: true, fx: 'exteriorDay', fn(T, t) { S.use('B', t); if (S.table) S.table.visible = false; B.walkers && B.walkers(t, { on: false }); const f = fn(t) || W(-4, 1, 0); S.cam(rig, T); return { focus: V(...f) }; } }); };
  const Z = -.6;
  // 0: lineup
  shot(0, 'lineup', { p: W(-4, .8, Z), dist: 6.4, yaw: 0, dy: .25, fov: 32 }, null, t => {
    chars.zed.pose({ pos: W(-6.2, 0, Z), pose: 'stand' }, t);
    chars.mom.pose({ pos: W(-5.2, 0, Z), pose: 'stand' }, t);
    chars.pete.pose({ pos: W(-4.1, 0, Z), pose: 'carry' }, t);
    chars.brock.pose({ pos: W(-2.8, 0, Z), pose: 'stand' }, t);
    chars.plum.pose({ pos: W(-1.7, 0, Z), pose: 'stand' }, t);
    chars.biscuit.pose({ pos: W(-1.0, 0, Z + .1), rotY: -.5, pose: 'stand' }, t);
    lights.focus(V(...W(-4, 1, Z))); });
  // 1: 10G row
  shot(1, 'g10', { p: W(-4, .35, Z), dist: 5.8, yaw: .3, dy: 1.3, fov: 32 }, null, t => {
    chars.zed.pose({ pos: W(-6.4, 0, Z), pose: 'crawl' }, t);
    chars.mom.pose({ pos: W(-5.4, 0, Z - .6), pose: 'lie_flat', lieLook: .3 }, t);
    chars.pete.pose({ pos: W(-4.2, 0, Z), pose: 'crawl_box', boxDamage: 2 }, t);
    chars.brock.pose({ pos: W(-2.9, 0, Z - .6), pose: 'lie_flat' }, t);
    chars.plum.pose({ pos: W(-1.8, 0, Z), pose: 'crawl' }, t);
    chars.biscuit.pose({ pos: W(-1.0, 0, Z + .2), rotY: -.4, pose: 'lie_flat' }, t);
    lights.focus(V(...W(-4, .3, Z))); });
  const face = (start, name, c, h, pose) => shot(start, name, { p: W(-4, h, Z), dist: 1.4, yaw: .2, dy: .03, fov: 30 }, { p: W(-4, h, Z), dist: 1.3, yaw: .3, dy: .03, fov: 30 }, t => {
    chars[c].pose(Object.assign({ pos: W(-4, 0, Z), pose: 'talk' }, pose || {}), t); lights.focus(V(...W(-4, h, Z))); return W(-4, h, Z + .2); });
  face(2, 'momFace', 'mom', 1.4); face(3, 'peteFace', 'pete', 1.62); face(4, 'brockFace', 'brock', 1.33); face(5, 'plumFace', 'plum', 1.1);
  shot(6, 'biscuitFace', { p: W(-4, .3, Z), dist: 1.0, yaw: .35, dy: .02, fov: 30 }, { p: W(-4, .3, Z), dist: .92, yaw: .45, dy: .02, fov: 30 }, t => {
    chars.biscuit.pose({ pos: W(-4, 0, Z), pose: 'bark' }, t); lights.focus(V(...W(-4, .3, Z))); return W(-4, .3, Z + .1); });
  shot(7, 'specialsA', { p: W(-4, .8, Z), dist: 5.6, yaw: .15, dy: .4, fov: 32 }, null, t => {
    chars.mom.pose({ pos: W(-5.8, 0, Z), pose: 'flip', flipT0: 7.1 }, t);
    chars.pete.pose({ pos: W(-4.6, 0, Z), pose: 'thumbs_up' }, t);
    chars.brock.pose({ pos: W(-3.2, 0, Z), pose: 'flex' }, t);
    const o = chars.plum.pose({ pos: W(-1.9, 0, Z), pose: 'hand_up' }, t);
    chars.biscuit.pose({ pos: [o.hold.x, o.hold.y - .02, o.hold.z], pose: 'carried' }, t);
    lights.focus(V(...W(-4, 1, Z))); });
  shot(8, 'specialsB', { p: W(-4, .4, Z), dist: 5.6, yaw: .35, dy: 1.1, fov: 32 }, null, t => {
    chars.brock.pose({ pos: W(-6, 0, Z), pose: 'arm_wrestle', wrestle: -.4 }, t);
    chars.pete.pose({ pos: W(-4.5, 0, Z - .8), pose: 'flattened', boxDamage: 3 }, t);
    chars.brock.pose({ pos: W(-6, 0, Z), pose: 'arm_wrestle', wrestle: -.4 }, t);
    chars.plum.pose({ pos: W(-2.0, 0, Z - .6), pose: 'polite_flat' }, t);
    chars.biscuit.pose({ pos: W(-1.0, 0, Z), rotY: -.6, pose: 'crawl' }, t);
    chars.mom.pose({ pos: W(-3.3, 0, Z), pose: 'strain_stand', sag: .7 }, t);
    lights.focus(V(...W(-4, .4, Z))); });
  // 9: crowd street — everyone crawls / lies flat, Zed strolls (S12)
  shot(9, 'crowd', { p: W(-4, .6, 1), dist: 8.5, yaw: .25, dy: 2.2, fov: 34 }, null, t => {
    const ppl = chars.crowd.grid(14, { origin: W(-4, 0, -1.6), cols: 7, dx: 1.2, dz: 1.5, state: 'crawl', seed: 2 });
    ppl.forEach((q, i) => { if (i % 3 === 1) q.state = 'flat'; if (i % 5 === 4) q.state = 'strain'; });
    ppl.push({ pos: W(-8, 0, 1.2), variant: 0, state: 'walk' }, { pos: W(-7, 0, 1.0), variant: 2, state: 'wave' }, { pos: W(-.5, 0, 1.2), variant: 3, state: 'stand' }, { pos: W(-1.4, 0, 1.0), variant: 1, state: 'stand' });
    chars.crowd.pose({ people: ppl }, t);
    chars.zed.pose({ pos: W(-4, 0, .6), pose: 'stand' }, t);
    lights.focus(V(...W(-4, .5, 0))); });
  shot(10, 'flipClose', { p: W(-4, 1.2, Z), dist: 2.0, yaw: .5, dy: .1, fov: 30 }, null, t => {
    chars.mom.pose({ pos: W(-4, 0, Z), pose: 'flip', flipT0: 10.2 }, t); lights.focus(V(...W(-4, 1.2, Z))); return W(-4, 1.2, Z); });
  shot(11, 'thumbClose', { p: W(-4, 1.4, Z), dist: 2.0, yaw: -.3, dy: .1, fov: 30 }, null, t => {
    chars.pete.pose({ pos: W(-4, 0, Z), pose: 'thumbs_up' }, t); lights.focus(V(...W(-4, 1.4, Z))); return W(-4, 1.4, Z); });
  // 12: walk row (side view, planted feet: pos advances phase * walkCycle)
  shot(12, 'walk', { p: W(-4, .7, Z), dist: 6.5, yaw: .9, dy: .3, fov: 32 }, null, t => {
    const row = [['mom', -1.8], ['pete', -.6], ['brock', .6], ['plum', 1.6]];
    for (const [c, dz] of row) { const ch = chars[c], ph = (t - 12) * 1.1, d = ph * ch.info.walkCycle; ch.pose({ pos: W(-4 + dz * .0 - 1 + d * 0, 0, Z + dz), rotY: PI / 2, pose: 'walk', phase: ph }, t); }
    chars.biscuit.pose({ pos: W(-4.4, 0, Z + 2.4), rotY: PI / 2, pose: 'walk', phase: (t - 12) * 2.2 }, t);
    lights.focus(V(...W(-4, .8, Z))); });
  // 13: react / wave / strain_stand / talk row
  shot(13, 'acting', { p: W(-4, .8, Z), dist: 5.6, yaw: .1, dy: .3, fov: 32 }, null, t => {
    chars.mom.pose({ pos: W(-5.8, 0, Z), pose: 'wave' }, t);
    chars.pete.pose({ pos: W(-4.6, 0, Z), pose: 'shrug' }, t);
    chars.brock.pose({ pos: W(-3.2, 0, Z), pose: 'strain_stand', sag: .8 }, t);
    chars.plum.pose({ pos: W(-1.9, 0, Z), pose: 'react' }, t);
    chars.biscuit.pose({ pos: W(-1.1, 0, Z + .2), rotY: -.5, pose: 'happy' }, t);
    lights.focus(V(...W(-4, 1, Z))); });
  // 14: purse dog (S13) + crowd side view + biscuit sit
  shot(14, 'purse', { p: W(-4, .8, Z), dist: 5.0, yaw: 1.2, dy: .5, fov: 32 }, null, t => {
    const o = chars.zed.pose({ pos: W(-3.2, 0, Z), rotY: .3, pose: 'stand', handR: { p: [.32, .78, .18], f: 'g', pole: [1, -.5, -.3] } }, t);
    chars.biscuit.pose({ pos: [o.handR.x, o.handR.y + .02, o.handR.z], rotY: .3 + PI / 2, pose: 'carried' }, t);
    chars.crowd.pose({ people: [{ pos: W(-5.5, 0, Z - .8), variant: 0, state: 'crawl' }, { pos: W(-5.6, 0, Z + .8), variant: 1, state: 'flat' }, { pos: W(-4.6, 0, Z + 1.6), variant: 3, state: 'crawl' }, { pos: W(-4.6, 0, Z - 2), variant: 2, state: 'strain' }] }, t);
    chars.plum.pose({ pos: W(-4.3, 0, Z + .4), rotY: .4, pose: 'polite_flat' }, t);
    lights.focus(V(...W(-4, .8, Z))); });
  // 15: arm wrestle vs Zed over a stand-in table (S16) + crushed Brock + crawl_box side + biscuit sit
  const table = new S.THREE.Mesh(new S.THREE.BoxGeometry(.9, .06, .5), new S.THREE.MeshToonMaterial({ color: '#a8743f' })); table.visible = false; S.core.scene.add(table); S.table = table;
  shot(15, 'wrestle', { p: W(-4, .9, Z), dist: 3.2, yaw: 1.35, dy: .2, fov: 32 }, null, t => {
    table.visible = true; table.position.set(...W(-4, .71, Z));
    const b = chars.brock.pose({ pos: W(-4, 0, Z - .62), pose: 'arm_wrestle', wrestle: Math.sin((t - 15) * 4) * .8, tableH: .74 }, t);
    const zp = W(-3.9, 0, Z + .42); chars.zed.pose({ pos: zp, rotY: PI, pose: 'stand', handR: { p: [-(b.handR.x - zp[0]), b.handR.y, -(b.handR.z - zp[2])], f: 'g', pole: [1, -1, -.3] }, expr: 'skeptical', mouth: 'S' }, t);
    lights.focus(V(...W(-4, .9, Z))); });
  shot(16, 'misc', { p: W(-4, .5, Z), dist: 4.6, yaw: 1.1, dy: .9, fov: 32 }, null, t => {
    table.visible = false;
    chars.brock.pose({ pos: W(-5.0, 0, Z - .3), rotY: .6, pose: 'crushed' }, t);
    chars.pete.pose({ pos: W(-3.6, 0, Z + .4), rotY: PI / 2, pose: 'crawl_box', boxDamage: 1 }, t);
    chars.biscuit.pose({ pos: W(-3.6, 0, Z - 1.2), rotY: 1.2, pose: 'sit' }, t);
    lights.focus(V(...W(-4, .4, Z))); });
  return shots;
}];
