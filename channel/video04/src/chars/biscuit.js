// BISCUIT — Mrs. Plum's small fluffy dog (~.42 m tall incl. ears, ~.55 m long). OWNER: W05_CHARS.
// Apricot scalloped fluff (displaced icospheres -> round tufts on the silhouette, inked by the outline pass), cream muzzle /
// chest / paws, floppy ears, curled pom tail, glossy 3D button eyes, teal collar (Zed's teal) with a gold tag.
//
// build(ctx) -> { root, pose(p, t), info:{height, headY, walkCycle}, anchors:{grab, head, mouth}, rig, presets }
// pose(p, t) — pure function of (p, t), sets root.visible = true. All keys optional:
//   pos [x,y,z] floor point under the belly (pose 'carried': pos = the belly centre itself, e.g. a holder's pose().hold),
//   rotY rad (faces +z at 0)
//   pose 'stand' | {stand:.5, sit:.5} | from/to + k or t0/dur (damped spring w/ overshoot, same as the humans)
//     stand     idle: breathing, slow tail wag, panting tongue
//     walk      trot (diagonal pairs), phase = distance / info.walkCycle (default t * 2.2), bob + tail wag
//     sit       sits on its haunches, front legs straight
//     happy     bouncing on the spot, ^ ^ eyes, tongue out, fast wag
//     react     startled hop (ears fly up, eyes wide, bark mouth)
//     bark      planted, mouth snaps open/shut on twos
//     crawl     10G: belly on the ground, legs paddle, ears flat, determined
//     lie_flat  10G: squashed into a rug (S09 "That is a rug"), legs splayed, ears spread, squeezed eyes, tongue out
//     carried   held like a purse: body level, legs dangle and swing a little, happy face (pos = belly centre)
//   expr 'neutral'|'happy'|'sad'|'surprised'|'pain'|'determined'
//   eyes 'open'|'half'|'closed'|'happy'|'wide'|'squeeze'   blink true|false
//   mouth 'closed'|'pant'|'open'|'bark'|'talk' (talk/bark flap on twos)   gaze [x,y] -1..1 (pupils + head)
//   wag 0..2 tail wag speed multiplier, tremble 0..1, sag 0..1 (10G: ears + head + jowls droop, body lower), flat 0..1,
//   look [yaw, pitch] rad added to the head, shadow 0..1 (built-in contact shadow), hit time|[times] squash
// anchors.grab = belly centre (Object3D, for hands/props); pose() returns { head, mouth, grab } world Vector3s.
import { toonKit } from './nutmeg.js';
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core);
const { THREE, V, PI, T, mesh, clamp, lerp, hash } = K; const TAU = PI * 2;
const FUR = '#f0a85a', FURD = '#d98a3e', CREAM = '#fbe3bd', NOSE = '#4a2a1e', TEAL = '#178592', GOLD = '#f2c23a', TONGUE = '#ef6f86';
const furM = T(FUR), furD = T(FURD), creamM = T(CREAM);
// scalloped fluff: unit icosphere pushed out into round tufts around fixed directions
const DIRS = []; for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; DIRS.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
function fluff(amp = .13, det = 4, seed = 0) { const g = new THREE.IcosahedronGeometry(1, Math.min(6, det + 2)) /* W06 R3: +2 subdivisions for macro close-ups */, p = g.attributes.position, n = V(0, 0, 0);
  const D = DIRS.map((d, i) => d.clone().applyAxisAngle(V(.3, 1, .2).normalize(), seed + i * .07));
  for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); let m = 0; for (const d of D) { const c = (n.dot(d) - .82) / .18; if (c > 0) m = Math.max(m, Math.sqrt(c)); }
    const r = 1 + amp * m; p.setXYZ(i, n.x * r, n.y * r, n.z * r); }
  g.computeVertexNormals(); return g; }
const root = new THREE.Group(); root.name = 'biscuit'; core.scene.add(root);
const sq = new THREE.Group(); root.add(sq);
const body = new THREE.Group(); sq.add(body);          // pivot = belly centre
const HB = .19;
mesh(body, fluff(.14, 4, 0), furM, [0, 0, 0], [.17, .15, .23]);
mesh(body, fluff(.06, 3, 1), creamM, [0, -.02, .14], [.12, .12, .1]);                // chest bib (R9: soft scallops, no zigzag)
mesh(body, fluff(.16, 3, 2), furD, [0, .1, -.06], [.12, .06, .14]);                   // back tuft
// tail: short stalk + curled pom
const tail = new THREE.Group(); tail.position.set(0, .1, -.2); body.add(tail);
mesh(tail, new THREE.CapsuleGeometry(.03, .06, 4, 8), furM, [0, .04, -.01], [1, 1, 1], [-.5, 0, 0]);
mesh(tail, fluff(.2, 3, 3), creamM, [0, .1, .01], [.075, .075, .075]);
// legs: pivot at the body, capsule + cream paw
const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => { const g = new THREE.Group(); g.position.set(sx * .085, -.07, sz * .12); body.add(g);
  mesh(g, new THREE.CapsuleGeometry(.038, .06, 4, 10), furM, [0, -.05, 0]);
  const paw = mesh(g, fluff(.15, 2, 4 + i), creamM, [0, -.11, .015], [.045, .032, .055]);
  return { g, sx, sz, paw }; });
// head
const neck = new THREE.Group(); neck.position.set(0, .07, .16); body.add(neck);
const head = new THREE.Group(); head.position.set(0, .1, .06); neck.add(head);
// R8 LOOK (w06): lower ~35 % of the head (muzzle/jaw/cheeks) multiply-shaded toward #D9772A so the face has form, not a flat card
const uHeadInv = { value: new THREE.Matrix4() }, _hs = (m) => { m.onBeforeCompile = sh => { sh.uniforms.uHeadInv = uHeadInv;
    sh.vertexShader = 'uniform mat4 uHeadInv;\nvarying float vHY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvHY = (uHeadInv * modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'varying float vHY;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight *= mix(vec3(1.0), vec3(.85, .47, .16), .6 * (1.0 - smoothstep(-.065, -.025, vHY)));\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'bisHeadShade'; return m; };
const furH = _hs(T(FUR)), creamH = _hs(T(CREAM));
const _hsUpd = (o) => { o.onBeforeRender = () => uHeadInv.value.copy(head.matrixWorld).invert(); return o; };
_hsUpd(mesh(head, fluff(.14, 4, 5), furH, [0, 0, 0], [.15, .135, .135]));
mesh(head, fluff(.2, 3, 6), creamM, [0, .1, .0], [.09, .055, .08]);                    // top-knot
const muz = new THREE.Group(); muz.position.set(0, -.04, .11); head.add(muz);
_hsUpd(mesh(muz, new THREE.SphereGeometry(1, 20, 14), creamH, [0, 0, 0], [.072, .052, .06]));
for (const sx of [-1, 1]) _hsUpd(mesh(muz, new THREE.SphereGeometry(1, 14, 10), creamH, [sx * .03, -.012, .03], [.034, .03, .03]));
const noseG = new THREE.SphereGeometry(1, 24, 16); { const q = noseG.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) * (1 - .32 * (1 - y) / 2)); } noseG.computeVertexNormals(); }   // R8: heart/triangle dog nose, not a round 'eye'
const nose = mesh(muz, noseG, T(NOSE), [0, .018, .058], [.032, .017, .02]);
for (const sx of [-1, 1]) { const ns = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#0e0806' })); ns.position.set(sx * .42, -.25, .93); ns.scale.set(.26, .14, .1); ns.rotation.z = sx * -.5; ns.userData.outline = false; nose.add(ns); }   // nostrils
const nhi = new THREE.Mesh(new THREE.SphereGeometry(.0026, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff6ee', transparent: true, opacity: .85 })); nhi.position.set(-.01, .03, .074); nhi.scale.set(2.6, .7, 1);   /* R9: wet streak highlight */ nhi.userData.outline = false; muz.add(nhi);
const jaw = new THREE.Group(); jaw.position.set(0, -.028, .0); muz.add(jaw);
_hsUpd(mesh(jaw, new THREE.SphereGeometry(1, 14, 10), creamH, [0, -.012, .02], [.045, .02, .04]));
const mouthIn = mesh(jaw, new THREE.SphereGeometry(1, 14, 10), T('#5a1222'), [0, .002, .022], [.04, .012, .035]);
const tongue = new THREE.Group(); tongue.position.set(0, -.005, .045); jaw.add(tongue);
mesh(tongue, new THREE.CapsuleGeometry(.018, .035, 10, 24), T(TONGUE), [0, -.025, .01], [1, 1, .72], [.4, 0, 0]);   // W06 R4: rounded, not a flat slab
mesh(tongue, new THREE.CapsuleGeometry(.0035, .03, 6, 10), T('#c84a66'), [0, -.024, .0225], [1, 1, .6], [.4, 0, 0]);   // centre groove (2nd tone)
{ const sal = new THREE.Mesh(new THREE.CylinderGeometry(.0018, .0012, .05, 8), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: .75 })); sal.position.set(.008, -.068, .02); sal.userData.outline = false; tongue.add(sal);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.0035, 10, 8), sal.material); drop.position.set(.008, -.094, .02); drop.userData.outline = false; tongue.add(drop); }
const _ed = new THREE.Vector3(), _ep = new THREE.Vector3(), _ec = new THREE.Vector3();
// eyes: glossy buttons + arc variants for closed / happy / squeezed
const eyes = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .062, .04, .13); g.rotation.y = sx * .3; head.add(g);
  const ball = mesh(g, new THREE.SphereGeometry(1, 36, 28), T('#130c14'), [0, 0, 0], [.03, .035, .022]);
  const hl = [[-.009, .012, .0185, .009], [.009, -.011, .0185, .0045], [.004, .017, .017, .0035]].map(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); m.position.set(x, y, z); m.scale.z = .25; m.userData.outline = false; g.add(m);
    // W06 R4: catchlights are flat decals on the ball front and fade out when the eye turns away (never float outside the head silhouette)
    m.onBeforeRender = (r, sc, cam) => { g.getWorldDirection(_ed); m.getWorldPosition(_ep); _ec.setFromMatrixPosition(cam.matrixWorld).sub(_ep).normalize(); const d = _ed.dot(_ec); m.material.opacity = Math.max(0, Math.min(1, (d - .5) / .2)); };
    return m; });
  const arc = mesh(g, new THREE.TorusGeometry(.022, .0055, 6, 14, PI), T('#130c14'), [0, 0, .012], [1, 1, .6]);
  const lid = mesh(g, new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, PI * .5), furM, [0, .0, .002], [.031, .034, .024]);
  const brow = mesh(head, fluff(.2, 2, 7 + sx), furD, [sx * .064, .09, .125], [.03, .014, .018]);
  return { g, ball, hl, arc, lid, brow, sx }; });
// ears: pivot at the top side of the head, hang down
const ears = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .12, .06, -.01); head.add(g);
  mesh(g, fluff(.18, 3, 9 + sx), furD, [sx * .02, -.075, 0], [.05, .095, .04]); return { g, sx }; });
// collar + tag
mesh(neck, new THREE.TorusGeometry(.1, .016, 8, 28), T(TEAL), [0, .06, .02], [1, 1, .9], [PI / 2 + .5, 0, 0]);
const tag = mesh(neck, new THREE.CylinderGeometry(.018, .018, .006, 14), T(GOLD), [0, -.01, .12], [1, 1, 1], [PI / 2 - .3, 0, 0]);
// contact shadow
const shTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.85)'); gr.addColorStop(.75, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, color: '#0a0518', transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
blob.userData.outline = false; blob.userData.noOutline = true; blob.renderOrder = 1; root.add(blob);
const grab = new THREE.Group(); body.add(grab);

// ---------- presets: channels ----------
// body [x,y,z] offset of the belly centre above pos, bodyR [pitch, yaw, roll], sq [sxz, sy], head [pitch, yaw, roll], ears [rx, rz] (+rz = flare out),
// legs: 4 x [rx, rz, dy] (front-left, front-right, back-left, back-right), tail [lift, wagAmp, wagHz], jaw 0..1, tongue 0..1, face {eyes, expr, mouth}
const base = () => ({ body: [0, HB, 0], bodyR: [0, 0, 0], sq: [1, 1], head: [0, 0, 0], ears: [0, 0], legs: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], tail: [0, .35, 1.2], jaw: .25, tongue: 1, tremble: 0, flat: 0,
  face: { eyes: 'open', expr: 'happy', mouth: 'pant' } });
const LEGL = .11;
const gait = (ph, off, len, lift) => { const u = (((ph + off) % 1) + 1) % 1; if (u < .5) return [len / 2 - len * (u / .5), 0]; const v = (u - .5) / .5, e = v * v * (3 - 2 * v); return [-len / 2 + len * e, lift * Math.sin(PI * v)]; };
const P = {
  stand(p, t) { const c = base(), b = Math.sin(TAU * t * 1.6); c.body = [0, HB + .003 * b, 0]; c.sq = [1 - .01 * b, 1 + .015 * b]; c.head = [-.05, .05 * Math.sin(TAU * t * .3), .05]; return c; },
  walk(p, t) { const c = base(), ph = p.phase ?? t * 2.2, a = TAU * ph, S = .12;
    c.legs = [0, 1, 2, 3].map(i => { const [z, y] = gait(ph, (i === 0 || i === 3) ? 0 : .5, S, .04); return [-Math.atan2(z, LEGL), 0, y]; });
    c.body = [0, HB + .012 * Math.abs(Math.sin(a)), 0]; c.bodyR = [.03 * Math.sin(2 * a), 0, .04 * Math.sin(a)]; c.head = [-.08 + .05 * Math.sin(2 * a), 0, 0]; c.ears = [-.3 * Math.abs(Math.sin(2 * a)), .15];
    c.tail = [.2, .5, 3]; return c; },
  sit(p, t) { const c = P.stand(p, t); c.body = [0, HB + .05, -.03]; c.bodyR = [-.65, 0, 0]; c.head = [.55, .05 * Math.sin(TAU * t * .3), .08];
    c.legs = [[.65, 0, 0], [.65, 0, 0], [-.9, .1, .02], [-.9, -.1, .02]]; c.tail = [-.6, .3, 1.5]; return c; },
  happy(p, t) { const c = P.stand(p, t), hop = Math.abs(Math.sin(TAU * t * 1.8)); c.body = [0, HB + .05 * hop, 0]; c.sq = [1 + .05 * (1 - hop), 1 - .06 * (1 - hop)];
    c.legs = c.legs.map((l, i) => [(i < 2 ? -.3 : .3) * hop, 0, 0]); c.ears = [-.5 * hop, .3]; c.tail = [.4, .7, 5]; c.head = [-.15, 0, .1 * Math.sin(TAU * t * .9)];
    c.face = { eyes: 'happy', expr: 'happy', mouth: 'pant' }; return c; },
  react(p, t) { const c = base(); c.body = [0, HB + .08, -.04]; c.bodyR = [-.25, 0, 0]; c.legs = [[-.5, .2, 0], [-.5, -.2, 0], [.4, .25, 0], [.4, -.25, 0]];
    c.ears = [-1.6, .5]; c.head = [-.2, 0, 0]; c.tail = [.9, .1, 6]; c.face = { eyes: 'wide', expr: 'surprised', mouth: 'bark' }; return c; },
  bark(p, t) { const c = P.stand(p, t); c.head = [-.2, 0, 0]; c.ears = [-.4, .2]; c.tail = [.5, .5, 4]; c.face = { eyes: 'open', expr: 'determined', mouth: 'bark' }; return c; },
  crawl(p, t) { const c = base(), ph = p.phase ?? t * 1.2, a = TAU * ph; c.body = [0, .085, 0]; c.sq = [1.12, .85];
    c.legs = [0, 1, 2, 3].map(i => { const s = Math.sin(a + (i % 2) * PI + (i > 1 ? PI / 2 : 0)); return [i < 2 ? -1.1 + .35 * s : 1.2 + .3 * s, (i % 2 ? -1 : 1) * .7, .0]; });
    c.ears = [.2, .9]; c.head = [-.05, .06 * Math.sin(a), 0]; c.tail = [-.4, .2, 2]; c.tremble = .4; c.face = { eyes: 'open', expr: 'determined', mouth: 'pant' }; return c; },
  lie_flat(p, t) { const c = base(); c.body = [0, .05, 0]; c.flat = 1; c.sq = [1.45, .36];
    c.legs = [[-1.1, 1.25, 0], [-1.1, -1.25, 0], [1.2, 1.25, 0], [1.2, -1.25, 0]]; c.ears = [.3, 1.4]; c.head = [.15, 0, 0]; c.tail = [-.25, .3, 1.6];   // P4: tail curls over the back (no road clipping)
    c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'pant' }; return c; },
  carried(p, t) { const c = base(), sw = Math.sin(TAU * t * .9); c.body = [0, 0, 0]; c.bodyR = [.05, 0, .04 * sw];
    c.legs = [[.25 + .12 * sw, .1, 0], [.25 - .12 * sw, -.1, 0], [.15 - .1 * sw, .1, 0], [.15 + .1 * sw, -.1, 0]]; c.head = [-.1, 0, .1]; c.tail = [.3, .6, 4];
    c.face = { eyes: 'happy', expr: 'happy', mouth: 'pant' }; return c; },
};
// ---------- blending ----------
function springK(u, bounce = .12) { if (u <= 0) return 0; const lb = Math.log(Math.max(1e-3, bounce)), z = -lb / Math.sqrt(PI * PI + lb * lb);
  const wd = PI / .5, w = wd / Math.sqrt(1 - z * z), e = Math.exp(-z * w * u); return 1 - e * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); }
function weights(p, t, lag = 0) { if (p.from || p.to) { const a = p.from || 'stand', b = p.to || a; let k; if (p.k != null) k = p.k; else if (p.t0 != null) k = springK((t - p.t0 - lag) / (p.dur || .5), p.bounce ?? .15); else k = 1; return a === b ? [[a, 1]] : [[a, 1 - k], [b, k]]; }
  const ps = p.pose || 'stand'; if (typeof ps === 'string') return [[ps, 1]]; const e = Object.entries(ps).filter(([k, w]) => P[k] && w), s = e.reduce((a, [, w]) => a + w, 0) || 1; return e.length ? e.map(([k, w]) => [k, w / s]) : [['stand', 1]]; }
const mix = (W, C, get) => { let r = null; for (const [c, w] of W) { const v = get(C[c]); if (typeof v === 'number') r = (r || 0) + v * w; else if (Array.isArray(v[0])) { r = r || v.map(a => a.map(() => 0)); v.forEach((a, i) => a.forEach((x, j) => r[i][j] += x * w)); } else { r = r || v.map(() => 0); v.forEach((x, i) => r[i] += x * w); } } return r; };
const qz = (t, f = 12) => Math.floor(t * f + 1e-6) / f, tsign = (t) => (Math.floor(t * 12 + 1e-6) % 2 ? 1 : -1);
const out = { head: V(0, 0, 0), mouth: V(0, 0, 0), grab: V(0, 0, 0) };
function pose(p = {}, t = 0) {
  root.visible = true;
  const q = qz(t, p.ones ? 24 : 12);
  const Wb = weights(p, q), Wh = weights(p, q, .08), C = {}; for (const [n] of [...Wb, ...Wh]) if (!C[n]) { if (!P[n]) throw new Error('biscuit: unknown pose ' + n); C[n] = P[n](p, q); }
  const dom = [...Wb].sort((a, b) => b[1] - a[1])[0][0], F = C[dom].face;
  const sag = clamp(p.sag ?? 0), tr = clamp(p.tremble ?? mix(Wb, C, c => c.tremble)), ts = tsign(t) * tr;
  let hs = 0; for (const hh of (p.hit == null ? [] : [].concat(p.hit))) { const d = q - hh; if (d >= 0 && d < 1.2) hs += -.25 * Math.exp(-d * 7) * Math.cos(d * 24); }
  root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(0, p.rotY || 0, 0);
  const bd = mix(Wb, C, c => c.body), br = mix(Wb, C, c => c.bodyR), s2 = mix(Wb, C, c => c.sq), flat = clamp(p.flat ?? mix(Wb, C, c => c.flat));
  const syy = s2[1] * (1 - .12 * sag + hs) * (1 - .55 * (p.flat != null ? Math.max(0, flat - mix(Wb, C, c => c.flat)) : 0)), sxz = s2[0] * (1 + .06 * sag - hs * .5);
  sq.scale.set(sxz, syy, sxz); sq.position.set(0, 0, 0);
  body.position.set(bd[0] + ts * .004, (bd[1] - .03 * sag) / Math.max(.2, syy) * (dom === 'carried' ? 1 : 1), bd[2]); body.rotation.set(br[0], br[1], br[2] + ts * .03);
  if (dom === 'carried' && Wb.length === 1) body.position.y = 0;
  const hd = mix(Wh, C, c => c.head), lk = p.look || [0, 0], gz = p.gaze || [0, 0];
  neck.rotation.set(hd[0] + lk[1] + .3 * sag - gz[1] * .15 - .07 * (p.sniff || 0), hd[1] + lk[0] + gz[0] * .2, hd[2] + ts * .04);
  head.scale.set(1 / sxz * (1 + .1 * flat) * Math.max(1, sxz * .8), 1 / syy * Math.min(1, syy * 1.6), 1 / sxz * Math.max(1, sxz * .8));
  const L = mix(Wb, C, c => c.legs); legs.forEach((l, i) => { l.g.rotation.set(L[i][0], 0, L[i][1]); l.g.position.y = -.07 + L[i][2]; l.g.scale.set(1, 1, 1); });
  const er = mix(Wh, C, c => c.ears), etw = p.earTwitch || 0; ears.forEach(e => e.g.rotation.set(er[0] + .5 * sag - (e.sx > 0 ? .5 : .15) * etw, 0, e.sx * (er[1] - .25 * sag + (e.sx > 0 ? .45 : .12) * etw) + ts * .05));
  { const sn = p.sniff || 0; nose.scale.set(.032 * (1 + .12 * sn), .017 * (1 - .05 * sn), .02 * (1 + .08 * sn));   /* R10: nostril flare 1 -> 1.12 */ }
  const tl = mix(Wb, C, c => c.tail), wag = (p.wag ?? 1) * tl[2];
  tail.rotation.set(-tl[0] + .6 * sag, tl[1] * Math.sin(TAU * q * wag), 0);
  // face
  const ey = p.eyes || F.eyes, xn = p.expr || F.expr; let mk = p.mouth || F.mouth;
  let open = 1, mode = 'ball';
  if (ey === 'closed') mode = 'closed'; else if (ey === 'happy') mode = 'happy'; else if (ey === 'squeeze') mode = 'squeeze'; else if (ey === 'half') open = .55; else if (ey === 'wide') open = 1.25;
  if (mode === 'ball' && ey !== 'wide' && p.blink !== false) { const ph = (q + .7) % 2.7; if (ph < .1) mode = 'closed'; }   // W06 R4: blink = clean 3-frame swap to the closed arc (no partial lid)
  open = Math.min(open, 1 - .45 * sag);
  eyes.forEach((e, i) => { const bl = mode === 'ball'; e.ball.visible = bl; e.hl.forEach(h => h.visible = bl); e.lid.visible = false; e.arc.visible = !bl;
    e.ball.scale.set(.03 * (ey === 'wide' ? 1.15 : 1), .035 * (ey === 'wide' ? 1.15 : Math.max(.55, Math.min(1, open))), .022); e.lid.scale.set(.034, .038, .026); e.lid.rotation.set(-PI / 2 + (1 - open) * 1.6 - .3, 0, 0);
    e.ball.position.set(gz[0] * .006, gz[1] * .006, 0);
    e.arc.rotation.set(0, 0, mode === 'happy' ? 0 : PI); e.arc.position.set(0, mode === 'happy' ? -.008 : .006, .012);
    if (mode === 'squeeze') { e.arc.rotation.set(0, 0, PI + e.sx * .5); }
    const bh = xn === 'surprised' ? .015 : xn === 'sad' || xn === 'pain' ? .004 : xn === 'determined' ? -.008 : .005;
    e.brow.position.set(e.sx * .064, .09 + bh - .01 * sag, .125); e.brow.rotation.set(0, 0, e.sx * (xn === 'sad' || xn === 'pain' ? .5 : xn === 'determined' ? -.5 : .1)); });
  let jw = .25, tg = 1;
  if (mk === 'closed') { jw = 0; tg = 0; } else if (mk === 'open') { jw = .7; tg = .5; } else if (mk === 'bark' || mk === 'talk') { const o = hash(Math.floor(q * 12 + 1e-6) * .77) > .45; jw = o ? .9 : .1; tg = 0; }
  jaw.rotation.set(jw * .7, 0, 0); tongue.visible = tg > 0; tongue.scale.set(1, .6 + .6 * tg + .5 * flat, 1); tongue.rotation.set(.2 + .6 * flat, 0, 0);
  // contact shadow
  root.updateMatrixWorld(true);
  const bw = body.getWorldPosition(V(0, 0, 0)); root.worldToLocal(bw);
  const carried = dom === 'carried';
  blob.visible = !carried && (p.shadow ?? 1) > 0; blob.material.opacity = .6 * (p.shadow ?? 1);
  blob.position.set(bw.x, .014, bw.z); blob.rotation.set(-PI / 2, 0, 0); blob.scale.set(.5 * sxz, .7 * sxz, 1);
  head.getWorldPosition(out.head); muz.getWorldPosition(out.mouth); grab.getWorldPosition(out.grab);
  return out;
}
return { root, pose, info: { height: .42, headY: .38, walkCycle: .24 }, anchors: { grab, head, mouth: muz }, rig: { body, head, neck, legs, ears, tail, eyes, jaw }, presets: Object.keys(P) };
}
