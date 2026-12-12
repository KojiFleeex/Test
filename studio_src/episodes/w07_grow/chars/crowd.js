// CROWD — cheap instanced background townsfolk (OWNER: W05_CHARS). Same toon look (2-step toon material, ink outlines from
// the engine pass, dot eyes + brows on bean heads), but every body part is ONE InstancedMesh for the whole crowd:
// ~14 instances per person, 10 draw calls total, max 48 people. Recolourable per person (instanceColor).
//
// build(ctx) -> { root, pose(p, t), info, palette, grid(n, o) }
// pose(p, t): pure function of (p, t). p.people = [ person, ... ] (unused slots are hidden). person keys (all optional):
//   pos [x,y,z] floor point (crawl: between the knees; flat: FEET at pos, head toward +z), rotY rad (faces +z at 0)
//   variant 0 tall/thin | 1 round/stout | 2 kid | 3 granny (bun, hunched)          scale (1)
//   state 'stand' | 'walk' | 'wave' | 'strain' (10G buckled, hands on knees) | 'crawl' (10G) | 'flat' (10G, squashed prone)
//   phase s (time offset, de-syncs idles/cycles; default from the slot index), speed (cycle rate mult, default 1)
//   colors { shirt, pants, skin, hair, shoe } (any subset; defaults: deterministic pick from `palette` per slot)
//   eyes 'open' | 'squeeze' (default: squeeze for strain/flat, open otherwise)
// grid(n, { origin:[x,y,z], cols, dx, dz, state, rotY, jitter, seed }) -> people[] helper for quick street fills.
// Motion is on twos (12 fps) like the hero characters. Contact shadows: one instanced blob per person.
export default function build(ctx) {
const core = ctx.core; const { THREE, V, hash } = core; const PI = Math.PI, TAU = PI * 2;
const MAX = 64;   // w07: 64 people, + helmets/caps (soldiers), states run + cheer
const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TM = () => new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: grad });
const root = new THREE.Group(); root.name = 'crowd'; core.scene.add(root);
const lat = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// unit geometries
const G = {
  torso: lat([[.001, 0], [.85, 0], [1, .12], [1, .55], [.9, .82], [.6, .97], [.001, 1]], 18),
  head: new THREE.SphereGeometry(1, 18, 14),
  hair: (() => { const g = new THREE.SphereGeometry(1.08, 18, 10, PI / 2 + PI * .3, PI * 1.4, 0, PI * .62); const t = new THREE.SphereGeometry(1.085, 18, 6, 0, TAU, 0, PI * .3);
    const m = new THREE.BufferGeometry(), a = [g, t].map(x => x.toNonIndexed()); const pos = [], nor = []; for (const x of a) { pos.push(...x.attributes.position.array); nor.push(...x.attributes.normal.array); }
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return m; })(),
  limb: new THREE.CapsuleGeometry(1, 2, 4, 10),
  ball: new THREE.SphereGeometry(1, 12, 9),
  shoe: new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, PI * .55),
  blob: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2),
  helmet: (() => { const a = new THREE.SphereGeometry(1.16, 18, 9, 0, TAU, 0, PI * .5), b = new THREE.CylinderGeometry(1.32, 1.32, .08, 18); b.translate(0, .02, 0);
    const m = new THREE.BufferGeometry(), xs = [a, b].map(x => x.toNonIndexed()); const pos = [], nor = []; for (const x of xs) { pos.push(...x.attributes.position.array); nor.push(...x.attributes.normal.array); }
    m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return m; })(),
};
const mk = (geo, mat, n, outline = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = true; m.frustumCulled = false;
  if (!outline) m.userData.outline = false; m.setColorAt(0, new THREE.Color('#fff')); root.add(m); return m; };
const hairMat = TM(); hairMat.side = THREE.DoubleSide;
const shTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.85)'); gr.addColorStop(.75, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const I = {
  torso: mk(G.torso, TM(), MAX), head: mk(G.head, TM(), MAX), helmet: mk(G.helmet, TM(), MAX), hair: mk(G.hair, hairMat, MAX), bun: mk(G.ball, TM(), MAX),
  limb: mk(G.limb, TM(), MAX * 8), hand: mk(G.ball, TM(), MAX * 2), shoe: mk(G.shoe, TM(), MAX * 2),
  eye: mk(G.ball, new THREE.MeshBasicMaterial({ color: '#16101c' }), MAX * 4, false),
  blob: (() => { const m = new THREE.InstancedMesh(G.blob, new THREE.MeshBasicMaterial({ map: shTex, color: '#0a0518', transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX);
    m.userData.outline = false; m.userData.noOutline = true; m.renderOrder = 1; m.frustumCulled = false; root.add(m); return m; })(),
};
const palette = {
  shirt: ['#e8574d', '#2a9d8f', '#f4a261', '#6c63ff', '#e76fa2', '#4bb3fd', '#8ac926', '#ffca3a', '#9b5de5', '#ef8354'],
  pants: ['#2b2d42', '#3d405b', '#5c4d7d', '#264653', '#6b4f3a', '#1d3557', '#4a4e69'],
  skin: ['#f6cfae', '#e0a47a', '#b8774e', '#8d5a3b', '#f3d9c8', '#c98b62'],
  hair: ['#2b1d16', '#6a3520', '#d9a441', '#1d1418', '#a0522d', '#e4e6f0', '#3b2a4a'],
  shoe: ['#2a2230', '#7a4a2a', '#f4f4f0', '#c0392b', '#1d3557'],
};
// variant dims: legs LH, torso TL + radius TR, head HR, arm AL, lean (hunch), hair style
const VAR = [
  { LH: .78, TL: .56, TR: .15, HR: .2, AL: .58, lean: .02, bun: 0 },
  { LH: .5, TL: .5, TR: .23, HR: .21, AL: .5, lean: 0, bun: 0 },
  { LH: .38, TL: .34, TR: .13, HR: .2, AL: .36, lean: 0, bun: 0 },
  { LH: .5, TL: .44, TR: .19, HR: .19, AL: .48, lean: .28, bun: 1 },
];
const cnt = {}; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = V(1, 1, 1), Y = V(0, 1, 0), C = new THREE.Color();
const put = (k, m, col) => { const i = cnt[k]++; I[k].setMatrixAt(i, m); if (col) I[k].setColorAt(i, C.set(col)); };
let PM = new THREE.Matrix4();
const local = (p) => p.clone().applyMatrix4(PM);
function seg(a, b, r, col) { const A = local(a), B = local(b), d = B.clone().sub(A), L = d.length(); if (L < 1e-5) return;
  Q.setFromUnitVectors(Y, d.normalize()); M4.compose(A.add(B).multiplyScalar(.5), Q, S3.set(r * PS, L / 4 + r * PS * .2, r * PS)); put('limb', M4, col); }
let PS = 1, PR = new THREE.Quaternion();
function ballAt(k, c, s, col, q = null) { M4.compose(local(c), q ? PR.clone().multiply(q) : PR, S3.set(s[0] * PS, s[1] * PS, s[2] * PS)); put(k, M4, col); }
function person(o, idx, t) {
  const v = VAR[o.variant ?? (idx % 4)] || VAR[0], st = o.state || 'stand', sp = o.speed ?? 1, ph = (o.phase ?? idx * .37) + t * sp, pick = (a, s) => a[Math.floor(hash(idx * 3.17 + s) * a.length) % a.length];
  const cl = Object.assign({ shirt: pick(palette.shirt, 1), pants: pick(palette.pants, 2), skin: pick(palette.skin, 3), hair: pick(palette.hair, 4), shoe: pick(palette.shoe, 5) }, o.colors || {});
  if (o.variant === 3 && !(o.colors && o.colors.hair)) cl.hair = '#e4e6f0';
  PS = o.scale ?? 1; const pos = o.pos || [0, 0, 0];
  PM.compose(V(...pos), new THREE.Quaternion().setFromAxisAngle(Y, o.rotY || 0), V(PS, PS, PS)); PR = new THREE.Quaternion().setFromAxisAngle(Y, o.rotY || 0);
  const { LH, TL, TR, HR, AL } = v, lw = TR * .55, a2 = TAU * ph;
  let hip, u, fwd = V(0, 0, 1), knees, feet, hands, flat = 0, headQ = null, tilt = 0, footPitch = 0;
  if (st === 'crawl') { tilt = 1.18; hip = V(0, LH * .52 + .03, 0); u = V(0, Math.cos(tilt), Math.sin(tilt));
    const g = (off) => { const x = ((ph * .6 + off) % 1 + 1) % 1; return x < .5 ? .09 - .18 * x / .5 : -.09 + .18 * (x - .5) / .5; };
    knees = [-1, 1].map((s, i) => V(s * lw, .06, g(i * .5 + .5) * .5)); feet = [-1, 1].map((s, i) => V(s * lw, .07, -LH * .48 + g(i * .5 + .5) * .5)); footPitch = 1.4; }
  else if (st === 'flat') { flat = 1; hip = V(0, TR * .5, LH * .95); u = V(0, 0, 1);
    knees = [-1, 1].map(s => V(s * lw * 1.5, .06, LH * .5)); feet = [-1, 1].map(s => V(s * lw * 2, .06, .05)); footPitch = 1.5; }
  else if (st === 'strain') { const k = .2; hip = V(0, LH * (1 - k), -.06); tilt = .45 + v.lean; u = V(0, Math.cos(tilt), Math.sin(tilt));
    knees = [-1, 1].map(s => V(s * lw * 1.8, LH * .5, LH * .22)); feet = [-1, 1].map(s => V(s * lw * 1.3, .06, .02)); }
  else { const run = st === 'run' ? 1 : 0, w = st === 'walk' || run ? 1 : 0, sw = Math.sin(a2) * (.22 + .14 * run) * LH * w, bob = st === 'walk' ? .02 * Math.abs(Math.cos(a2)) : .006 * Math.sin(TAU * ph * .4);
    tilt = v.lean + (st === 'walk' ? .06 : 0) + run * .22; hip = V(0, LH + bob - run * .03, 0); u = V(0, Math.cos(tilt), Math.sin(tilt));
    knees = [-1, 1].map((s, i) => V(s * lw, LH * .5, (i ? -sw : sw) * .55 + .02)); feet = [-1, 1].map((s, i) => V(s * lw, .06 + (w && Math.sin(a2 + i * PI) > 0 ? .04 * Math.sin(a2 + i * PI) : 0), i ? -sw : sw)); }
  const neck = hip.clone().addScaledVector(u, TL * (1 - .1 * flat)), shY = neck.clone().addScaledVector(u, -.07);
  const side = V(1, 0, 0), shoulders = [-1, 1].map(s => shY.clone().addScaledVector(side, s * TR * (.9 + .2 * flat)));
  // head: sits on the neck, always upright-ish, faces +z
  const hc = st === 'flat' ? neck.clone().add(V(0, HR * .85, HR * .5)) : st === 'crawl' ? neck.clone().addScaledVector(u, HR * .5).add(V(0, HR * .55, HR * .1)) : neck.clone().addScaledVector(u, HR * .92);
  const hTilt = st === 'strain' ? .25 : st === 'crawl' ? -.1 : 0; headQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(hTilt, st === 'stand' ? .15 * Math.sin(TAU * ph * .13) : 0, 0));
  // arms
  if (st === 'crawl') { const g = (off) => { const x = ((ph * .6 + off) % 1 + 1) % 1; return x < .5 ? .09 - .18 * x / .5 : -.09 + .18 * (x - .5) / .5; };
    hands = [-1, 1].map((s, i) => V(s * (TR + .03), .05, shoulders[0].z + .06 + g(i * .5) * .5)); }
  else if (st === 'flat') hands = [-1, 1].map(s => V(s * (TR + AL * .8), .05, neck.z - .05));
  else if (st === 'strain') hands = [-1, 1].map((s, i) => knees[i].clone().add(V(s * .02, .07, .05)));
  else { const sw = st === 'walk' ? Math.sin(a2) * .2 * AL : .01 * Math.sin(TAU * ph * .4);
    hands = [-1, 1].map((s, i) => shoulders[i].clone().add(V(s * .05, -AL * .95, (i ? sw : -sw) + .03)));
    if (st === 'wave') hands[1] = shoulders[1].clone().add(V(.18 + .06 * Math.sin(TAU * t * 2.4 + idx), AL * .7, .05));
    if (st === 'cheer') hands = [-1, 1].map((s, i) => shoulders[i].clone().add(V(s * (.16 + .05 * Math.sin(TAU * t * 2 + idx + i)), AL * (.8 + .1 * Math.sin(TAU * t * 2.6 + idx * 2 + i)), .04)));
    if (st === 'run') hands = [-1, 1].map((s, i) => shoulders[i].clone().add(V(s * .1, -AL * .6, (i ? 1 : -1) * Math.sin(a2) * .3 * AL + .1))); }
  const tr = (Math.floor(t * 12 + 1e-6) % 2 ? 1 : -1) * (st === 'strain' || st === 'crawl' ? .006 : 0);
  // emit parts
  Q.setFromUnitVectors(Y, u); const tq = PR.clone().multiply(Q);
  M4.compose(local(hip.clone().addScaledVector(u, -.06)), tq, S3.set(TR * (1 + .25 * flat) * PS, (TL + .06) * PS, TR * .85 * (1 - .4 * flat) * PS)); put('torso', M4, cl.shirt);
  M4.compose(local(hc), PR.clone().multiply(headQ), S3.set(HR * PS, HR * 1.08 * (1 - .12 * flat) * PS, HR * .95 * PS)); put('head', M4, cl.skin);
  M4.compose(local(hc), PR.clone().multiply(headQ), S3.set(HR * PS, HR * 1.08 * (1 - .12 * flat) * PS, HR * .95 * PS)); put('hair', M4, cl.hair);
  { const hat = o.hat; if (hat) { M4.compose(local(hc.clone().add(V(0, HR * .2, 0))), PR.clone().multiply(headQ), S3.set(HR * PS, HR * (hat === 'cap' ? .7 : .95) * PS, HR * PS)); put('helmet', M4, o.colors && o.colors.hat || (hat === 'cap' ? '#3b4a2a' : '#4f5a34')); } }
  ballAt('bun', hc.clone().add(V(0, HR * (v.bun ? 1.05 : .2), v.bun ? -HR * .25 : 0)), v.bun ? [HR * .45, HR * .4, HR * .45] : [.001, .001, .001], cl.hair);
  const sq = st === 'strain' || st === 'flat' || o.eyes === 'squeeze';
  for (const s of [-1, 1]) { const e = V(s * HR * .36, HR * .12, HR * .9).applyQuaternion(headQ).add(hc); ballAt('eye', e.clone().add(V(tr, 0, 0)), sq ? [HR * .11, HR * .03, HR * .06] : [HR * .085, HR * .12, HR * .06], null, headQ);
    const b = V(s * HR * .36, HR * .38, HR * .84).applyQuaternion(headQ).add(hc); ballAt('eye', b, [HR * .14, HR * .03, HR * .05], null, new THREE.Quaternion().setFromEuler(new THREE.Euler(hTilt, 0, s * (sq ? .35 : -.08)))); }
  const lr = TR * .36, ar = TR * .3;
  for (let i = 0; i < 2; i++) { seg(hip.clone().add(V((i ? 1 : -1) * lw, .02, 0)), knees[i], lr, cl.pants); seg(knees[i], feet[i], lr * .9, cl.pants);
    const el = shoulders[i].clone().lerp(hands[i], .5).add(V((i ? 1 : -1) * .04, 0, -.04)); seg(shoulders[i], el, ar, cl.shirt); seg(el, hands[i], ar * .9, cl.skin);
    ballAt('hand', hands[i], [ar * 1.35, ar * 1.35, ar * 1.35], cl.skin);
    ballAt('shoe', feet[i].clone().add(V(0, -.05, .04)), [lr * 1.3, lr * 1.3, lr * 2.2], cl.shoe, new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), footPitch)); }
  // shadow
  const sc = st === 'flat' ? [TR * 3.2, LH + TL + HR] : st === 'crawl' ? [TR * 3, TL + LH * .6] : [TR * 3, TR * 2.6], cz = st === 'flat' ? (LH + TL) * .55 : st === 'crawl' ? TL * .4 : 0;
  M4.compose(local(V(0, .015, cz)), PR, S3.set(sc[0] * (o.scale ?? 1), 1, sc[1] * (o.scale ?? 1))); put('blob', M4, null);
}
function pose(p = {}, t = 0) {
  root.visible = true; for (const k in I) cnt[k] = 0;
  const q = Math.floor(t * 12 + 1e-6) / 12;
  (p.people || []).slice(0, MAX).forEach((o, i) => person(o, i, q));
  for (const k in I) { const m = I[k]; m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = cnt[k] > 0; }
}
function grid(n, o = {}) { const org = o.origin || [0, 0, 0], cols = o.cols || 6, dx = o.dx ?? 1.1, dz = o.dz ?? 1.4, j = o.jitter ?? .3, sd = o.seed || 0, out = [];
  for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols);
    out.push({ pos: [org[0] + (c - (cols - 1) / 2) * dx + (hash(i * 1.3 + sd) - .5) * j, org[1], org[2] + r * dz + (hash(i * 2.1 + sd) - .5) * j], rotY: (o.rotY || 0) + (hash(i * 4.7 + sd) - .5) * .5,
      variant: Math.floor(hash(i * 5.3 + sd) * 4), state: o.state || 'stand', phase: hash(i * 7.1 + sd) * 3 }); }
  return out; }
return { root, pose, info: { height: 1.6, max: MAX }, palette, grid, variants: VAR };
}
