// MOM — warm, cheerful kitchen mom (~1.68 m). OWNER: W05_CHARS. Curly brown bob + red headband, coral polka-dot dress,
// cream apron with mint trim, red flats. Prop: cast-iron pan + pancake (flip gag).
// This file ALSO exports folkRig(ctx, cfg): the shared humanoid toon rig used by mom / pete / brock / plum (see bottom).
//
// build(ctx) -> { root, pose(p, t), info:{height, headY, walkCycle, crawlCycle}, anchors:{handL, handR, hold, head, chest},
//                 props:{pan, pancake}, rig, presets }
// ============================== POSE API (shared by mom / pete / brock / plum; every key optional) ==============================
// PLACEMENT  pos [x,y,z] m floor point between the feet (crawl: between the knees; lie_flat: FEET at pos, head toward +z),
//            rotY rad (faces +z at 0).
// PRESETS    pose: 'stand' | { stand:.4, talk:.6 } (normalised weights)
//            or from:'stand', to:'crawl' + EITHER k (0..1, you ease it) OR t0 (s) + dur (s, default .6) = damped spring with
//            overshoot (bounce, default .12) and overlapping action (hips lead, torso +.04 s, arms +.06 s, head +.09 s).
//   stand         idle breathing                       walk   planted-feet walk cycle: phase = distance / info.walkCycle
//                                                              (move pos yourself at that rate; default phase = t * .9)
//   talk          gesturing hand + head nods, mouth 'talk' by default (pass mouth: cue.viseme(t, seg) for lip sync)
//   react         surprised flinch back, hands up, eyes wide, mouth O
//   wave          right hand waves above the shoulder (wave speed 'waveHz', default 2.2)
//   strain_stand  10G: knees buckled, torso hunched, hands on thighs, trembles, sweat
//   crawl         10G: all fours, planted hands/knees: phase = distance / info.crawlCycle (default t * .6)
//   lie_flat      10G: pancaked prone, arms splayed, chin on the floor looking forward (lieLook -1..1 turns the cheek)
//   + per-character presets (see each file's header)
// FACE       expr 'neutral'|'happy'|'smug'|'determined'|'pain'|'panic'|'surprised'|'sad'|'angry'
//            eyes 'open'|'half'|'closed'|'wide'|'squeeze'|'happy'(^ ^)|'dizzy'(spirals)   blink true|false (auto every ~3 s)
//            gaze [x,y] -1..1, mouth 'X'|'S'|'O'|'W'|'L'|'talk'|'talk:<seed>' (or a viseme letter from cue.viseme)
//            sweat 0..1, blush 0..1
// GAGS       sag 0..1 (10G: jowls + lids droop, body shortens), tremble 0..1 (2-frame alternation on twos),
//            flat 0..1 (pancake squash; lie_flat brings 1), hit time|[times] impact squash + rebound (hitAmp 1)
// EXTRA      lean rad, look [yaw, pitch] rad on the head, hipY m, ones true (pose on ones instead of twos),
//            handL/handR override { p:[x,y,z], f:'g' (floor frame of pos/rotY) | 'u' (chest local), pole:[x,y,z], k:1, shape }
//            footL/footR override { p:[x,y,z] ankle, plant 0..1, pitch, k }    shadow 0..1 (built-in contact shadow, default 1)
//            hand shapes: shapeL/shapeR 'open'|'fist'|'ball'|'thumb'
// RETURNS    pose() -> { handL, handR, hold, head, mouth } world Vector3s (shared object; copy if you keep it).
// MOM EXTRA  presets: flip (pan in front, flick up at flipT0; pancake arcs flipH m high and lands back, spinning),
//                     cook (stirring idle with the pan), hands_hips (cheerful akimbo)
//            pan true|false (default: on for flip/cook), flipT0 s, flipH m (.45), pancakeOn true (default with pan)
import { toonKit } from './nutmeg.js';

// =====================================================================================================================
// folkRig: shared humanoid toon rig. cfg (metres):
//  name, skin, ankleH, leg:{l1,l2,w (half hip width), r:[top,knee,ankle], mat}, shoe(footGroup, sx, rig),
//  torso:{prof:[[r,y]..] (y=0 at the hip pivot), tz (depth factor), mat}, shoulder:[x,y,z] (chest local, +x side),
//  arm:{l1,l2,r:[top,elbow,wrist], mat, hand:scale, cuff, glove (hand colour)}, neckY, neckZ, head:{r:[rx,ry,rz], kx, kz, y, z, mat},
//  face:{eyeX, eyeY, eyeR:[rx,ry], iris:[dark,mid,light], ir, lashes, browCol, browThick, browDy, mouthY, mouthS, nose:{p,s,col},
//        paint(g, s) extra painted details}, defaults:{expr, mouth}, hangX (extra arm spread), presets(H) -> {name(p,t)},
//  dress(rig) adds clothes/hair/props, skirt: Object3D on rig.hips that should follow the thighs (optional), height, crawlStep, step
// =====================================================================================================================
export function folkRig(ctx, cfg) {
const core = ctx.core; const K = toonKit(core);
const { THREE, V, PI, T: T0, mesh, lathe, clamp, lerp, hash } = K; const TAU = PI * 2;
// colour constancy (Zed's R1 trick): skin + main cloth keep their hue under coloured set keys
const WB = (m, k = .8) => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
  'float _lo = dot(outgoingLight, vec3(.2126,.7152,.0722)), _la = max(dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)), 1e-3);\n' +
  'outgoingLight = mix(outgoingLight, diffuseColor.rgb * (_lo / _la), ' + k.toFixed(2) + ');\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'folkWB' + k; return m; };
const T = (c, o = {}, wb = false) => { const m = T0(c, o); return wb ? WB(m) : m; };
const skinM = T(cfg.skin, {}, true);
const root = new THREE.Group(); root.name = cfg.name; core.scene.add(root);
const sq = new THREE.Group(), tilt = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), chest = new THREE.Group();
root.add(sq); sq.add(tilt); tilt.add(hips); hips.add(torso); torso.add(chest);
const LG = cfg.leg, AR = cfg.arm, HD = cfg.head, FC = cfg.face;
const HIPH = cfg.ankleH + (LG.l1 + LG.l2) * .962;
hips.position.y = HIPH;
// ---------- legs: one skinned tube per leg (thigh + shin bone), shoe on a foot pivot at the ankle ----------
const LL = LG.l1 + LG.l2, [lr0, lr1, lr2] = LG.r;
const legProf = [[.001, -.03], [lr0 * .8, -.028], [lr0, .0], [lr0 * .97, LG.l1 * .5], [lr1, LG.l1], [lr1 * .96, LG.l1 + LG.l2 * .5], [lr2, LL - .01], [lr2 * .7, LL + .012], [.001, LL + .02]];
const legs = [-1, 1].map(sx => { const lim = K.skinLimb(hips, root, LG.prof || legProf, LG.l1, LG.l2, LG.mat, 18);
  const foot = new THREE.Group(); hips.add(foot); cfg.shoe(foot, sx, { T, mesh, K, V, PI, THREE });
  return { ...lim, sx, foot, sock: V(sx * LG.w, 0, 0) }; });
// ---------- torso (chest group carries the pancake squash; clothes go on chest) ----------
const TP = cfg.torso.prof, TZ = cfg.torso.tz;
const torsoR = (y) => { for (let i = 1; i < TP.length; i++) { const [r0, y0] = TP[i - 1], [r1, y1] = TP[i]; if (y <= y1) return r0 + (r1 - r0) * clamp((y - y0) / Math.max(1e-6, y1 - y0)); } return 0; };
const torsoMesh = mesh(chest, lathe(TP, 40), cfg.torso.mat, [0, 0, 0], [1, 1, TZ]);
// ---------- arms: skinned sleeves + glove hands ----------
const SH = cfg.shoulder, AL = AR.l1 + AR.l2, [ar0, ar1, ar2] = AR.r;
const armProf = AR.prof || [[.001, -.04], [ar0 * .75, -.035], [ar0, .0], [ar0 * .97, AR.l1 * .55], [ar1, AR.l1], [ar1 * .95, AR.l1 + AR.l2 * .5], [ar2, AL - .015], [ar2 * .8, AL], [.001, AL + .005]];
const arms = [-1, 1].map(sx => { const lim = K.skinLimb(torso, root, armProf, AR.l1, AR.l2, AR.mat, 18);
  const hand = new THREE.Group(); hand.position.y = AR.l2 + .01; hand.scale.setScalar(AR.hand || .8); lim.lo.add(hand);
  const cuff = AR.cuff || cfg.skin, glove = AR.glove || cfg.skin;
  const open = K.glove(sx, false, cuff, glove), fist = K.glove(sx, true, cuff, glove), ball = K.glove(sx, 'ball', cuff, glove);
  const thumbUp = K.glove(sx, true, cuff, glove);   // fist with the thumb straight up along the forearm axis
  thumbUp.thumb.position.set(sx * .02, .15, -.035); thumbUp.thumb.children[0].rotation.set(0, 0, sx * .1); thumbUp.thumb.children[0].position.set(0, .03, 0); thumbUp.thumb.children[0].scale.set(1.25, 1.7, 1.25);
  for (const o of [open, fist, ball, thumbUp]) { o.h.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === new THREE.Color(glove).getHexString()) m.material = skinM; }); hand.add(o.h); }
  const grip = new THREE.Group(); grip.position.set(0, .07, -.03); hand.add(grip);
  return { ...lim, sx, hand, open, fist, ball, thumbUp, grip }; });
const hold = new THREE.Group(); torso.add(hold);
// ---------- neck + head (bean: tapered ellipsoid) ----------
const neck = new THREE.Group(); neck.position.set(0, cfg.neckY, cfg.neckZ || 0); torso.add(neck);
const head = new THREE.Group(); head.position.set(0, HD.y, HD.z || 0); neck.add(head);
const HR = HD.r, KX = HD.kx ?? .06, KZ = HD.kz ?? .04;
const shape = (x, y, z, inf = 1) => [x * HR[0] * (1 - KX * y) * inf, y * HR[1] * inf, z * HR[2] * (1 - KZ * y) * inf];
const headGeo = (inf = 1, a = [0, TAU, 0, PI], seg = [44, 30]) => { const g = new THREE.SphereGeometry(1, seg[0], seg[1], a[0], a[1], a[2], a[3]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...shape(p.getX(i), p.getY(i), p.getZ(i), inf)); g.computeVertexNormals(); return g; };
const skull = mesh(head, headGeo(), HD.mat || skinM);
const surfZ = (x, y) => { const yn = y / HR[1], rx = HR[0] * (1 - KX * yn), rz = HR[2] * (1 - KZ * yn); return rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - yn * yn)); };
const nrm = (x, y) => { const z = surfZ(x, y), yn = y / HR[1]; return V(x / (HR[0] * (1 - KX * yn)) ** 2, y / HR[1] ** 2, z / (HR[2] * (1 - KZ * yn)) ** 2).normalize(); };
function onHead(o, x, y, off = 0) { const z = surfZ(x, y), n = nrm(x, y); o.position.set(x, y, z).addScaledVector(n, off); o.lookAt(o.position.clone().add(n)); return o; }
function patchGeo(cx, cy, w, h, off, nx = 40, ny = 40) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let x = cx + (i / nx - .5) * w, y = cy + (j / ny - .5) * h;
    const yn = y / HR[1], rx = HR[0] * (1 - KX * yn), r2 = (x / rx) ** 2 + yn * yn; if (r2 > .998) { const s = Math.sqrt(.998 / r2); x *= s; y *= s; }
    const z = surfZ(x, y), n = nrm(x, y); pos.push(x + n.x * off, y + n.y * off, z + n.z * off); uv.push(i / nx, j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// nose (3D, inked) + painted face shell
let nose = null; if (FC.nose) { nose = new THREE.Group(); onHead(nose, FC.nose.p[0], FC.nose.p[1], -.004); head.add(nose);
  mesh(nose, new THREE.SphereGeometry(1, 18, 14), FC.nose.mat || skinM, [0, 0, FC.nose.s[2] * .45], FC.nose.s); }
const FW = HR[0] * 2, FH = HR[1] * 2;
const face = K.canvasRect(0, 0, FW, FH, FC.px || 1300);
const shell = new THREE.Mesh(patchGeo(0, 0, FW, FH, .003, 48, 52), K.decalMat(face.tex, 2)); shell.renderOrder = 2; shell.userData.outline = false; shell.castShadow = false; head.add(shell);
const EYES = [-1, 1].map(sx => ({ sx, cx: sx * FC.eyeX, cy: FC.eyeY, rx: FC.eyeR[0], ry: FC.eyeR[1] }));
const ESC = FC.eyeR[0] / .092;
const STY = { iris: FC.iris, rim: FC.rim || '#1a0a12', ir: FC.ir || .058, pupil: .46 };
// ---------- contact shadow (soft ink blob that follows the body) ----------
const shTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.85)'); gr.addColorStop(.75, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, color: '#0a0518', transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
blob.rotation.x = -PI / 2; blob.userData.outline = false; blob.userData.noOutline = true; blob.renderOrder = 1; root.add(blob);

const rig = { root, sq, tilt, hips, torso, chest, neck, head, skull, legs, arms, hold, shell, nose, T, WB, K, mesh, lathe, V, PI, THREE, skinM, torsoR, TZ, surfZ, onHead, headGeo, patchGeo, HR, cfg, core };
if (cfg.dress) cfg.dress(rig);
const skirt = rig.skirt || null;

// ---------- dims for presets ----------
const SW = SH[0], SHY = SH[1], SHZ = SH[2] || 0, LW = LG.w, L1 = LG.l1, L2 = LG.l2, AH = cfg.ankleH;
const h = { SW, SHY, SHZ, LW, L1, L2, LL, AL, AH, HIPH, HX: cfg.hangX || 0, chestZ: TZ * Math.max(...TP.map(p => p[0])), headTop: HIPH + cfg.neckY + HD.y + HR[1],
  step: cfg.step || .26, cstep: cfg.crawlStep || .18 };
const A3 = (a) => V(a[0], a[1], a[2]);
const qz = (t, f = 12) => Math.floor(t * f + 1e-6) / f;
// P2: hand-driven k (0..1) gets ease-in/out with a little anticipation + overshoot; parts lag slightly (overlap). p.kLinear = off
const easeIOB = (x, lag = 0) => { x = Math.max(0, Math.min(1, (x - lag * 1.5) / (1 - lag * 1.5))); const c = 1.25 * 1.2; return x < .5 ? (Math.pow(2 * x, 2) * ((c + 1) * 2 * x - c)) / 2 : (Math.pow(2 * x - 2, 2) * ((c + 1) * (x * 2 - 2) + c) + 2) / 2; };
function springK(u, bounce = .12) { if (u <= 0) return 0; const lb = Math.log(Math.max(1e-3, bounce)), z = -lb / Math.sqrt(PI * PI + lb * lb);
  const wd = PI / .5, w = wd / Math.sqrt(1 - z * z), e = Math.exp(-z * w * u); return 1 - e * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); }
const tsign = (t) => (Math.floor(t * 12 + 1e-6) % 2 ? 1 : -1), tamp = (t) => .75 + .5 * hash(Math.floor(t * 12 + 1e-6) * 1.37);
const hang = (sx, y = -.93, z = .03) => ({ f: 'w', p: [sx * (SW + .035 + h.HX), y * AL, z], pole: [sx * .25, 0, -1] });
const planted = (sx, z = 0, x = 0) => ({ f: 'g', p: [sx * LW + x, AH, z], pole: [sx * .08, 0, 1], plant: 1, pitch: 0 });
const D = cfg.defaults || {};
function base() { return { tilt: { r: [0, 0, 0], piv: [0, 0, 0], at: [0, 0, 0] }, hip: [0, 0, 0], hipR: [0, 0, 0], up: [0, 0, 0], head: [0, 0, 0], flat: 0,
  hands: [hang(-1), hang(1)], feet: [planted(-1), planted(1)], tremble: 0, face: { eyes: 'open', expr: D.expr || 'neutral', mouth: D.mouth || 'S', sweat: 0 } }; }
const gait = (ph, off, len, lift) => { const u = (((ph + off) % 1) + 1) % 1; if (u < .5) return [len / 2 - len * (u / .5), 0, 1];
  const v = (u - .5) / .5, e = v * v * (3 - 2 * v); return [-len / 2 + len * e, lift * Math.sin(PI * v), 0]; };
const P = {
  stand(p, t) { const c = base(), b = Math.sin(TAU * t / 2.6); c.up = [.02 + .012 * b, 0, 0]; c.hip = [0, -.004 * b, 0]; c.head = [-.02 - .01 * b, 0, 0]; return c; },
  walk(p, t) { const c = base(), ph = p.phase ?? t * .9, a = TAU * ph, S = h.step;
    c.feet = [-1, 1].map((sx, i) => { const [z, y, pl] = gait(ph, i * .5, S, .09); return { f: 'g', p: [sx * LW, AH + y, z], pole: [sx * .05, 0, 1], plant: pl, pitch: pl ? 0 : -.25 * Math.sin(PI * (((ph + i * .5) % 1) - .5) * 2) }; });
    c.hip = [0, -.025 * Math.abs(Math.cos(a)) + .01, 0]; c.hipR = [0, .09 * Math.sin(a), 0]; c.up = [.07, -.12 * Math.sin(a), .03 * Math.sin(a)]; c.head = [-.04, .06 * Math.sin(a), 0];
    c.hands = [-1, 1].map((sx, i) => ({ f: 'w', p: [sx * (SW + .05 + h.HX), -.88 * AL, (i ? -1 : 1) * .22 * AL * Math.sin(a) + .04], pole: [sx * .3, 0, -1] }));
    c.face = { eyes: 'open', expr: D.expr || 'happy', mouth: D.mouth || 'S', sweat: 0 }; return c; },
  talk(p, t) { const c = P.stand(p, t), g1 = hash(Math.floor(t * 3) * 1.7), g2 = hash(Math.floor(t * 3) * 3.1);
    c.hands[1] = { f: 'w', p: [SW * .7 + .06 * g2, -AL * .42 + .08 * g1, AL * .5], pole: [1, -.6, -.4], shape: g1 > .6 ? 'open' : 'open' };
    c.head = [-.04 + .05 * Math.sin(TAU * t * 1.6), .06 * (g2 - .5), .05 * (g1 - .5)]; c.up = [.03, .05 * (g1 - .5), 0];
    c.face = { eyes: 'open', expr: D.expr || 'happy', mouth: 'talk', sweat: 0 }; return c; },
  react(p, t) { const c = base(); c.up = [-.2, 0, 0]; c.hip = [0, -.02, -.04]; c.head = [-.12, 0, 0];
    c.hands = [-1, 1].map(sx => ({ f: 'w', p: [sx * (SW + .12), .06, AL * .4], pole: [sx, -.5, -.6], shape: 'open' }));
    c.feet = [planted(-1, -.04), planted(1, .02)]; c.face = { eyes: 'wide', expr: 'surprised', mouth: 'O', sweat: .3 }; return c; },
  wave(p, t) { const c = P.stand(p, t), w = Math.sin(TAU * (p.waveHz || 2.2) * t);
    c.hands[1] = { f: 'w', p: [SW + .3 + .07 * w, AL * .72, .06], pole: [1, -.6, .3], shape: 'open' }; c.up = [0, 0, -.06]; c.head = [-.05, 0, .06];
    c.face = { eyes: 'open', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
  strain_stand(p, t) { const c = base(); c.hip = [0, -.2 * LL, -.04]; c.up = [.38, 0, 0]; c.head = [-.18, 0, 0]; c.tremble = .85;
    c.feet = [planted(-1, .03, -.05), planted(1, .03, .05)]; c.feet[0].pole = [-.6, 0, 1]; c.feet[1].pole = [.6, 0, 1];
    c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * (LW + .08), HIPH * .68, .22], pole: [sx * .8, -.2, -.5] }));
    c.face = { eyes: 'squeeze', expr: 'pain', mouth: 'W', sweat: .6 }; return c; },
  crawl(p, t) { const c = base(), ph = p.phase ?? t * .6, hipY = L1 + .03, ca = clamp((AL * .86 + .05 - hipY) / SHY, .05, .75), a = Math.acos(ca);
    c.tilt = { r: [a, 0, 0], piv: [0, HIPH, 0], at: [0, hipY, 0] };
    c.up = [-.04, .06 * Math.sin(TAU * ph), .04 * Math.sin(TAU * ph)]; c.head = [-a * .95, -.06 * Math.sin(TAU * ph), 0]; c.hipR = [0, 0, -.05 * Math.sin(TAU * ph)];
    const hz = SHY * Math.sin(a) + .04;
    c.hands = [-1, 1].map((sx, i) => { const [z, y] = gait(ph, i * .5, h.cstep, .07); return { f: 'g', p: [sx * (SW + .02 + h.HX * .5), .04 + y, hz + z], pole: [sx * .6, .2, -.8] }; });
    c.feet = [-1, 1].map((sx, i) => { const [z, y, pl] = gait(ph, i * .5 + .5, h.cstep, .03); return { f: 'g', p: [sx * LW * 1.1, AH * .9 + y, -L2 * .92 + z], pole: [0, -1, .35], plant: 0, pitch: 1.35 }; });
    c.tremble = .3; c.face = { eyes: 'open', expr: 'determined', mouth: 'W', sweat: .4 }; return c; },
  lie_flat(p, t) { const c = base(), b = Math.sin(TAU * t / 3), ly = h.chestZ * .62;
    c.tilt = { r: [PI / 2, 0, 0], piv: [0, 0, 0], at: [0, ly, 0] }; c.flat = 1;
    c.up = [0, 0, 0]; c.head = [-1.3 + .02 * b, (p.lieLook || 0) * .9, (p.lieLook || 0) * .35];
    c.hands = [-1, 1].map(sx => ({ f: 'g', p: [sx * (SW + AL * .78), .05, HIPH + SHY * .75], pole: [sx * .2, 1, .3], shape: 'open' }));
    c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * LW * 1.9, .07, .02], pole: [sx * .3, 1, 0], plant: 0, pitch: 1.4 }));
    c.face = { eyes: 'half', expr: 'pain', mouth: 'X', sweat: .2 }; return c; },
};
if (cfg.presets) Object.assign(P, cfg.presets({ P, base, hang, planted, gait, h, rig, springK, clamp, lerp, hash, PI, TAU }));

const PARTS = { body: 0, torso: .04, arms: .06, head: .09 };
function weights(p, t, part) {
  if (p.from || p.to) { const a = p.from || 'stand', b = p.to || a; let k;
    if (p.k != null) k = p.kLinear ? p.k : easeIOB(p.k, PARTS[part]); else if (p.t0 != null) k = springK((t - p.t0 - PARTS[part]) / (p.dur || .6), p.bounce ?? .12); else k = 1;
    return a === b ? [[a, 1]] : [[a, 1 - k], [b, k]]; }
  const ps = p.pose || 'stand'; if (typeof ps === 'string') return [[ps, 1]];
  const e = Object.entries(ps).filter(([k, w]) => P[k] && w), s = e.reduce((a, [, w]) => a + w, 0) || 1;
  return e.length ? e.map(([k, w]) => [k, w / s]) : [['stand', 1]];
}
const mix = (W, get) => { let r = null; for (const [c, w] of W) { const v = get(c); if (typeof v === 'number') r = (r || 0) + v * w; else { r = r || v.map(() => 0); v.forEach((x, i) => r[i] += x * w); } } return r; };
// ---------- sag: jowls on skull + face shell (+ nose follows) ----------
const sagGeos = [skull.geometry, shell.geometry].map(g => ({ g, b: Float32Array.from(g.attributes.position.array) }));
let sagLast = -1; const nose0 = nose ? nose.position.clone() : null;
function applySag(s) { s = Math.round(s * 40) / 40; if (s === sagLast) return; sagLast = s;
  for (const { g, b } of sagGeos) { const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) { const x = b[i], y = b[i + 1], z = b[i + 2], yn = y / HR[1], w = Math.pow(clamp((.15 - yn) / 1.1), 1.4), up = clamp((yn - .1) / .9);
      a[i] = x * (1 + .22 * s * w); a[i + 1] = y - s * (.08 * w + .025 * up) * HR[1] * 2; a[i + 2] = z * (1 + .06 * s * w); }
    g.attributes.position.needsUpdate = true; if (g === skull.geometry) g.computeVertexNormals(); g.computeBoundingSphere(); }
  if (nose) nose.position.set(nose0.x, nose0.y - s * .03 * HR[1] * 2, nose0.z); }
// ---------- face state ----------
const EXPR = { neutral: { bh: 0, ba: .05, k: 1, tilt: 0 }, happy: { bh: .012, ba: .14, k: 1, tilt: 0, blush: .35 }, smug: { bh: 0, ba: -.12, k: .62, tilt: .22, asym: 1 },
  determined: { bh: -.012, ba: -.42, k: .86, tilt: .3 }, pain: { bh: .006, ba: .45, k: .8, tilt: -.25 }, panic: { bh: .022, ba: .35, k: 1.3, sweat: .7, shock: 1 },
  surprised: { bh: .028, ba: .08, k: 1.25, shock: 1 }, sad: { bh: .004, ba: .5, k: .85, tilt: -.3 }, angry: { bh: -.014, ba: -.5, k: .9, tilt: .35 } };
let FS = null, lastKey = '';
function faceState(p, t, F, sag) {
  const xn = p.expr || F.expr, ex = EXPR[xn] || EXPR.neutral, ey = p.eyes || F.eyes;
  let k = ex.k, happy = false, dizzy = false, squeeze = false;
  if (ey === 'closed') k = 0; else if (ey === 'squeeze') { k = 0; squeeze = true; } else if (ey === 'half') k = Math.min(k, .55); else if (ey === 'wide') k = 1.3;
  else if (ey === 'happy') happy = true; else if (ey === 'dizzy') dizzy = true;
  if (k > .12 && !happy && !dizzy && p.blink !== false && ey !== 'wide') k = Math.min(k, K.blinkK(t, 3.1, (cfg.blinkOff || 0)));
  k = k > .12 ? Math.min(k, 1 - .4 * sag) : k;
  const gz = p.gaze || [0, 0], shock = (ex.shock || ey === 'wide') && k > .12;
  let mk = p.mouth || F.mouth; if (mk === true) mk = 'talk';
  if (typeof mk === 'string' && mk.startsWith('talk')) mk = K.talkMouth(t, +(mk.split(':')[1] || 0) + (cfg.talkSeed || 0));
  const bh = (ex.bh - .012 * sag) * ESC, ba = ex.ba + .25 * sag;
  return { eye: [0, 1].map(i => ({ k, ix: clamp(gz[0], -1, 1) * .028, iy: clamp(gz[1], -1, 1) * .022 - .012 * sag, tilt: sag > .05 ? -.3 * sag + (ex.tilt || 0) * (1 - sag) : (ex.asym && i === 0 ? -.05 : ex.tilt || 0),
      happy, shock, dizzy, squeeze })),
    brow: [0, 1].map(i => ({ dy: (FC.browDy || ESC * .17) + bh + (ex.asym ? (i === 0 ? .03 * ESC : -.006 * ESC) : 0), rot: ex.asym ? (i === 0 ? .25 : -.25) : ba, s: 1 })),
    mouth: mk, sweat: Math.min(1, p.sweat ?? Math.max(F.sweat || 0, ex.sweat || 0)), blush: p.blush ?? (ex.blush || 0), sag: Math.round(sag * 20) / 20,
    sw: Math.floor(t * 12 + 1e-6) % 7, xn, lashes: !!FC.lashes };
}
function drawSpiral(g, E, ph) { g.save(); g.strokeStyle = K.INK; g.lineWidth = .011 * ESC; g.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 5 + ph, r = (i / 60) * E.rx * .95; const x = E.cx + Math.cos(a) * r * E.sx, y = E.cy + Math.sin(a) * r * (E.ry / E.rx); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
function drawSqueeze(g, E) { const inner = -E.sx, rx = E.rx, ry = E.ry; g.save(); g.strokeStyle = K.INK; g.lineWidth = .017 * ESC; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(E.cx - inner * rx * .85, E.cy + ry * .5); g.lineTo(E.cx + inner * rx * .55, E.cy - .004); g.lineTo(E.cx - inner * rx * .85, E.cy - ry * .45); g.stroke(); g.restore(); }
function drawLashes(g, E, k) { if (k <= .12) return; const out = E.sx, ry = E.ry * Math.min(1, k), x0 = E.cx + out * E.rx * .78, y0 = E.cy + ry * .55;
  g.save(); g.strokeStyle = K.INK; g.lineCap = 'round'; g.lineWidth = .007 * ESC;
  for (let j = 0; j < 3; j++) { const a = .5 + j * .35; g.beginPath(); g.moveTo(x0 - out * j * .012 * ESC, y0 + j * .01 * ESC); g.lineTo(x0 + out * Math.cos(a) * .035 * ESC - out * j * .01 * ESC, y0 + Math.sin(a) * .035 * ESC + j * .012 * ESC); g.stroke(); }
  g.restore(); }
shell.onBeforeRender = () => { if (!FS) return; const key = JSON.stringify(FS); if (key === lastKey) return; lastKey = key; const s = FS;
  face.paint(g => {
    if (FC.under) FC.under(g, s, EYES);
    if (s.blush) K.drawBlush(g, [[-FC.eyeX * 1.05, FC.eyeY - FC.eyeR[1] * 1.35], [FC.eyeX * 1.05, FC.eyeY - FC.eyeR[1] * 1.35]], s.blush, ESC * 1.1);
    EYES.forEach((E, i) => { const st = s.eye[i]; if (st.dizzy) drawSpiral(g, E, s.sw * .9); else if (st.squeeze) drawSqueeze(g, E); else K.drawEye(g, E, st, STY); if (s.lashes && !st.squeeze && !st.dizzy && !st.happy) drawLashes(g, E, st.k); });
    EYES.forEach((E, i) => K.drawBrow(g, E, s.brow[i], FC.browCol || K.INK, FC.browThick || 1));
    g.save(); g.translate(0, FC.mouthY - s.sag * .02); g.scale(FC.mouthS, FC.mouthS * (1 + .2 * s.sag)); K.drawMouth(g, s.mouth, FC.mouthIn); g.restore();
    if (FC.paint) FC.paint(g, s, EYES);
    if (s.sweat > 0) { const ph = (s.sw / 7); K.drawSweat(g, -HR[0] * .72, HR[1] * (.38 - .3 * ph), .024 * ESC, s.sweat); if (s.sweat > .45) K.drawSweat(g, HR[0] * .74, HR[1] * (.2 - .25 * ((s.sw + 3) % 7) / 7), .018 * ESC, s.sweat); }
  }); };
// ---------- IK + pose ----------
const hitsOf = (p) => p.hit == null ? [] : [].concat(p.hit);
function hitSq(p, t) { let s = 0; for (const hh of hitsOf(p)) { const d = t - hh; if (d < 0 || d > 1.2) continue; s += (p.hitAmp ?? 1) * -.2 * Math.exp(-d * 7) * Math.cos(d * 24); } return s; }
const out = { handL: V(0, 0, 0), handR: V(0, 0, 0), hold: V(0, 0, 0), head: V(0, 0, 0), mouth: V(0, 0, 0) };
const _M = new THREE.Matrix4(), _R = new THREE.Matrix4(), _q = new THREE.Quaternion(), RZ = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), PI), XA = V(1, 0, 0), DN = V(0, -1, 0);
const mouthPt = new THREE.Object3D(); mouthPt.position.set(0, FC.mouthY, surfZ(0, FC.mouthY)); head.add(mouthPt);
function pose(p = {}, t = 0) {
  root.visible = true;
  const ones = p.ones || hitsOf(p).some(x => t >= x && t < x + .25), q = qz(t, ones ? 24 : 12);
  const Wb = weights(p, q, 'body'), Wt = weights(p, q, 'torso'), Wa = weights(p, q, 'arms'), Wh = weights(p, q, 'head');
  const C = {}; for (const W of [Wb, Wt, Wa, Wh]) for (const [n] of W) if (!C[n]) { if (!P[n]) throw new Error(cfg.name + ': unknown pose ' + n); C[n] = P[n](p, q); }
  const dom = [...Wb].sort((a, b) => b[1] - a[1])[0][0];
  const sag = clamp(p.sag ?? 0), tr = clamp(p.tremble ?? mix(Wt, c => C[c].tremble)), ts = tsign(t) * tamp(t) * tr, hs = hitSq(p, q);
  const flat = clamp(p.flat ?? mix(Wb, c => C[c].flat), 0, 1.3);
  root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(0, p.rotY || 0, 0);
  sq.scale.set(1 + .05 * sag - hs * .5, 1 - .1 * sag + hs, 1 + .05 * sag - hs * .5);
  const tr3 = mix(Wb, c => C[c].tilt.r), toff = mix(Wb, c => { const Tt = C[c].tilt, pv = A3(Tt.piv).applyEuler(new THREE.Euler(...Tt.r)); return [Tt.at[0] - pv.x, Tt.at[1] - pv.y, Tt.at[2] - pv.z]; });
  tilt.rotation.set(...tr3); tilt.position.set(...toff);
  const hp = mix(Wb, c => C[c].hip), hr = mix(Wb, c => C[c].hipR);
  hips.position.set(hp[0] + ts * .005, HIPH + hp[1] + (p.hipY || 0), hp[2]); hips.rotation.set(...hr);
  const up = mix(Wt, c => C[c].up); torso.rotation.set(up[0] + (p.lean || 0) - hs * .3, up[1], up[2] + ts * .014);
  chest.scale.set(1 + .22 * flat, 1 - .06 * flat - .05 * sag, 1 - .45 * flat);
  const hd = mix(Wh, c => C[c].head), lk = p.look || [0, 0];
  neck.position.set(0, cfg.neckY * (1 - .06 * flat - .05 * sag), (cfg.neckZ || 0) * (1 - .45 * flat));
  neck.rotation.set(hd[0] + lk[1] + .14 * sag - hs * .6, hd[1] + lk[0], hd[2] + ts * .025 + (p.roll || 0));   /* R10: p.roll = head tilt (rad) */
  head.scale.set(1 + .05 * sag + .1 * flat, 1 - .06 * sag - .12 * flat, 1 + .06 * flat);
  applySag(sag);
  tilt.updateMatrix(); hips.updateMatrix(); torso.updateMatrix();
  const Mh = new THREE.Matrix4().multiplyMatrices(tilt.matrix, hips.matrix), Mhi = Mh.clone().invert();
  const Mu = Mh.clone().multiply(torso.matrix), Mui = Mu.clone().invert();
  const Rhi = new THREE.Matrix4().extractRotation(Mhi), Rui = new THREE.Matrix4().extractRotation(Mui), Qhi = new THREE.Quaternion().setFromRotationMatrix(Rhi);
  // legs
  const fo = [p.footL, p.footR];
  legs.forEach((L, i) => { const A = V(0, 0, 0), pole = V(0, 0, 0); let plant = 0, pitch = 0;
    const add = (f, w) => { const tg = A3(f.p), pl = A3(f.pole || [0, 0, 1]); if (f.f !== 'h') { tg.applyMatrix4(Mhi); pl.applyMatrix4(Rhi); } A.addScaledVector(tg, w); pole.addScaledVector(pl, w); plant += (f.plant ?? 0) * w; pitch += (f.pitch ?? 0) * w; };
    for (const [c, w] of Wb) add(C[c].feet[i], w);
    if (fo[i]) { const k = fo[i].k ?? 1; A.multiplyScalar(1 - k); pole.multiplyScalar(1 - k); plant *= 1 - k; pitch *= 1 - k; add({ f: 'g', p: fo[i].p, pole: fo[i].pole || [0, 0, 1], plant: fo[i].plant ?? 1, pitch: fo[i].pitch ?? 0 }, k); }
    const sock = L.sock.clone(); const E = K.ik(L, sock, A, pole.lengthSq() > 1e-6 ? pole : V(0, 0, 1));
    L.foot.position.copy(E);
    const qf = L.lo.quaternion.clone().multiply(RZ).multiply(_q.setFromAxisAngle(XA, pitch));
    const qp = Qhi.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), L.sx * .1));
    L.foot.quaternion.copy(qf).slerp(qp, clamp(plant)); });
  if (skirt) { const d = V(0, 0, 0); legs.forEach(L => d.add(V(0, 1, 0).applyQuaternion(L.up.quaternion))); d.normalize();   // thigh dirs (hips-local)
    const dd = DN.clone().lerp(d, .75).normalize(); skirt.quaternion.setFromUnitVectors(DN, dd); }
  // arms
  const ho = [p.handL, p.handR], shp = [p.shapeL, p.shapeR], shapes = ['open', 'open'];
  const shoulder = (sx) => V(sx * SW * (1 + .22 * flat), SHY * (1 - .06 * flat), SHZ * (1 - .45 * flat));
  const uo = V(0, SHY, SHZ).applyMatrix4(Mu);
  const toU = (f) => { const v = A3(f.p); if (f.f === 'g') return v.applyMatrix4(Mui); if (f.f === 'w') return v.add(uo).applyMatrix4(Mui); return v; };
  const poleU = (f) => { const v = A3(f.pole || [0, 0, -1]); return f.f === 'u' ? v : v.applyMatrix4(Rui); };
  const HT = arms.map((a, i) => { const tg = V(0, 0, 0), pole = V(0, 0, 0); let best = 0;
    for (const [c, w] of Wa) { const f = C[c].hands[i]; tg.addScaledVector(toU(f), w); pole.addScaledVector(poleU(f), w); if (w >= best && f.shape) { best = w; shapes[i] = f.shape; } else if (w > best) { best = w; shapes[i] = 'open'; } }
    if (ho[i]) { const k = ho[i].k ?? 1, f = { f: ho[i].f || 'g', p: ho[i].p, pole: ho[i].pole }; tg.multiplyScalar(1 - k).addScaledVector(toU(f), k); if (ho[i].pole) pole.multiplyScalar(1 - k).addScaledVector(poleU(f), k); if (ho[i].shape) shapes[i] = ho[i].shape; }
    if (shp[i]) shapes[i] = shp[i];
    tg.x += ts * .025 * a.sx; tg.y += ts * .02; tg.z -= ts * .01;
    K.ik(a, shoulder(a.sx), tg, pole.lengthSq() > 1e-6 ? pole : V(0, 0, -1));
    a.open.h.visible = shapes[i] === 'open'; a.fist.h.visible = shapes[i] === 'fist'; a.ball.h.visible = shapes[i] === 'ball'; a.thumbUp.h.visible = shapes[i] === 'thumb';
    return tg; });
  hold.position.copy(HT[0]).add(HT[1]).multiplyScalar(.5); hold.rotation.set(0, 0, 0);
  const F = C[dom].face;
  if (cfg.post) cfg.post(p, q, { dom, C, W: Wb, flat, sag, ts, HT, t });
  root.updateMatrixWorld(true);
  // contact shadow: blob spans hips..head on the ground (lying) or sits under the hips (standing)
  { const hw = hips.getWorldPosition(V(0, 0, 0)), hdw = head.getWorldPosition(V(0, 0, 0)); root.worldToLocal(hw); root.worldToLocal(hdw);
    const lyingK = clamp((Math.abs(tr3[0]) - .3) / 1.1), cx = lerp(hw.x, (hw.x + hdw.x) / 2, lyingK), cz = lerp(hw.z, (hw.z + hdw.z) / 2, lyingK);
    const len = Math.hypot(hdw.x - hw.x, hdw.z - hw.z) * lyingK, wd = (cfg.shadowW || .42) * 1.6 * (1 + .3 * flat);
    blob.visible = (p.shadow ?? 1) > 0; blob.material.opacity = .7 * (p.shadow ?? 1);
    blob.position.set(cx, .014, cz); blob.rotation.set(-PI / 2, 0, Math.atan2(hdw.x - hw.x, hdw.z - hw.z) * lyingK); blob.scale.set(wd, Math.max(wd * .8, len + HIPH * .9 * lyingK + .2 * lyingK), 1); }
  arms[0].grip.getWorldPosition(out.handL); arms[1].grip.getWorldPosition(out.handR); hold.getWorldPosition(out.hold); head.getWorldPosition(out.head); mouthPt.getWorldPosition(out.mouth);
  // P2 eye life: p.lookAt (world [x,y,z] | V3) -> gaze tracks it; plus idle saccades (darts every ~.6-1.4 s, quick 2-frame snap)
  // layered on any gaze, so eyes are never frozen. p.saccade 0 = off (default .22 amplitude; .1 while talking).
  { let gz = p.gaze ? [p.gaze[0], p.gaze[1]] : [0, 0];
    if (p.lookAt) { const tg = Array.isArray(p.lookAt) ? V(...p.lookAt) : p.lookAt.clone(); head.worldToLocal(tg);
      gz = [clamp(Math.atan2(tg.x, Math.max(.05, tg.z)) / .7, -1, 1), clamp(Math.atan2(tg.y, Math.hypot(tg.x, tg.z)) / .5, -1, 1)]; }
    const amp = p.saccade ?? (typeof p.mouth === 'string' && p.mouth.startsWith('talk') ? .1 : .22), sd = (cfg.blinkOff || 0) * 7.3 + 1.1;
    if (amp > 0) { let tt = 0, n = 0; while (n < 40) { const dt = .6 + .8 * hash(n * 2.7 + sd); if (tt + dt > q % 60) break; tt += dt; n++; }
      const a0 = [hash(n * 3.1 + sd) - .5, hash(n * 5.3 + sd) - .5], a1 = [hash((n - 1) * 3.1 + sd) - .5, hash((n - 1) * 5.3 + sd) - .5], k = clamp(((q % 60) - tt) / .07);
      gz = [gz[0] + 2 * amp * lerp(a1[0], a0[0], k), gz[1] + 1.2 * amp * lerp(a1[1], a0[1], k)]; }
    p = Object.assign({}, p, { gaze: gz }); }
  FS = faceState(p, q, F, sag);
  return out;
}
return { root, pose, info: { height: cfg.height || h.headTop, headY: HIPH + cfg.neckY + HD.y, walkCycle: h.step * 2, crawlCycle: h.cstep * 2 },
  anchors: { handL: arms[0].grip, handR: arms[1].grip, hold, head, chest }, rig, presets: Object.keys(P), P, h };
}

// =====================================================================================================================
// MOM
// =====================================================================================================================
export default function build(ctx) {
const core = ctx.core; const K = toonKit(core); const { THREE, V, PI, clamp } = K;
const SKIN = '#f7c9a6', DRESS = '#e8574d', DRESSD = '#b93a35', APRON = '#fff4dd', MINT = '#5cc8b0', HAIR = '#6a3520', HAIRL = '#8a4a2a', BAND = '#ff4f6d', SHOE = '#d8343e';
const dotTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = DRESS; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe9d6';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((i + (j % 2) * .5) * w / 6 + 10, j * h / 6 + 18, 7, 0, PI * 2); g.fill(); } });
dotTex.wrapS = dotTex.wrapT = THREE.RepeatWrapping; dotTex.repeat.set(3, 2);
const Tm = (c, o) => K.T(c, o);
const dressM = Tm('#ffffff', { map: dotTex });
const legM = Tm('#f2b997');
const cfg = {
  name: 'mom', skin: SKIN, ankleH: .065, height: 1.7, step: .27, crawlStep: .17, shadowW: .5,
  leg: { l1: .3, l2: .3, w: .085, r: [.062, .05, .04], mat: legM },
  shoe(f, sx, { mesh, T }) { const m = T(SHOE); mesh(f, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI * .55), m, [0, -.055, .04], [.055, .06, .1]);
    mesh(f, new THREE.CylinderGeometry(.056, .058, .02, 18), T('#7a1f2a'), [0, -.058, .035], [1, 1, 1.75]);
    mesh(f, new THREE.TorusGeometry(.03, .008, 6, 14), T('#ffd6d6'), [0, -.02, .1], [1, 1, 1], [PI / 2.4, 0, 0]); },
  torso: { prof: [[.001, -.06], [.15, -.06], [.165, .0], [.15, .1], [.128, .2], [.15, .3], [.165, .37], [.155, .43], [.11, .48], [.05, .5], [.001, .505]], tz: .82, mat: dressM },
  shoulder: [.15, .44, 0],
  arm: { l1: .26, l2: .25, r: [.05, .042, .036], mat: Tm(SKIN), hand: .78, cuff: DRESS },
  neckY: .49, head: { r: [.255, .28, .235], kx: .05, kz: .04, y: .25 },
  face: { eyeX: .09, eyeY: .02, eyeR: [.064, .074], iris: ['#123d22', '#2f8a4f', '#8fe07a'], ir: .056, lashes: true, mouthY: -.145, mouthS: .76, browDy: .108, browThick: .85,
    browCol: '#4a2214', nose: { p: [0, -.068], s: [.027, .022, .024] },
    paint(g, s) { g.fillStyle = 'rgba(190,90,60,.55)'; for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(sx * (.125 + (i % 2) * .022), -.058 - Math.floor(i / 2) * .02, .0055, 0, PI * 2); g.fill(); } } },
  defaults: { expr: 'happy', mouth: 'S' },
  dress(r) { const { mesh, lathe, chest, hips, head, T, torsoR, TZ, HR, headGeo, PI } = r;
    // skirt (follows the thighs) + apron skirt panel + waist tie
    const skirt = new THREE.Group(); skirt.position.y = .02; hips.add(skirt); r.skirt = skirt;
    const SK = [[.001, .1], [.155, .1], [.165, .02], [.2, -.12], [.245, -.28], [.255, -.31], [.001, -.31]];
    mesh(skirt, lathe(SK, 40), dressM, [0, 0, 0], [1, 1, .85]);
    mesh(skirt, new THREE.TorusGeometry(.25, .012, 6, 40), Tm(DRESSD), [0, -.305, 0], [1, .85, 1], [PI / 2, 0, 0]);
    const AP = [[.172, .04], [.205, -.1], [.25, -.26], [.262, -.27]];
    mesh(skirt, lathe(AP, 24, -PI * .36, PI * .72), Tm(APRON, { side: THREE.DoubleSide }), [0, 0, 0], [1, 1, .88]);
    mesh(skirt, new THREE.TorusGeometry(.262, .013, 6, 24, PI * .72), Tm(MINT), [0, -.27, 0], [1, .88, 1], [-PI / 2, 0, PI * 1.14]);
    // apron pocket with heart
    { const pk = mesh(skirt, new THREE.BoxGeometry(.13, .09, .012), Tm(APRON), [0, -.16, .205], [1, 1, 1], [-.22, 0, 0]);
      const hs = new THREE.Shape(); hs.moveTo(0, -.02); hs.bezierCurveTo(.03, .0, .03, .03, 0, .018); hs.bezierCurveTo(-.03, .03, -.03, 0, 0, -.02);
      mesh(pk, new THREE.ExtrudeGeometry(hs, { depth: .004, bevelEnabled: false }), Tm(BAND), [0, -.005, .007]); }
    // bib on the chest + straps + waist band with a bow at the back
    mesh(chest, lathe([[torsoR(.08) + .008, .08], [torsoR(.2) + .01, .2], [torsoR(.3) + .01, .3], [torsoR(.36) + .01, .36]], 20, -PI * .22, PI * .44), Tm(APRON, { side: THREE.DoubleSide }), [0, 0, 0], [1, 1, TZ]);
    mesh(chest, new THREE.TorusGeometry(torsoR(.36) * .99, .009, 6, 20, PI * .44), Tm(MINT), [0, .36, 0], [1, TZ, 1], [-PI / 2, 0, PI * 1.28]);
    for (const sx of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(sx * .06, .36, torsoR(.36) * TZ + .006), V(sx * .1, .45, .06), V(sx * .11, .47, -.04), V(sx * .1, .3, -torsoR(.3) * TZ - .008), V(sx * .06, .08, -torsoR(.08) * TZ - .008)]);
      mesh(chest, new THREE.TubeGeometry(c, 20, .011, 6), Tm(MINT)); }
    mesh(chest, new THREE.TorusGeometry(torsoR(.06) + .006, .016, 8, 40), Tm(MINT), [0, .06, 0], [1, TZ, 1], [PI / 2, 0, 0]);
    { const bow = new THREE.Group(); bow.position.set(0, .06, -torsoR(.06) * TZ - .01); chest.add(bow);
      for (const sx of [-1, 1]) { mesh(bow, new THREE.SphereGeometry(1, 12, 8), Tm(MINT), [sx * .04, .01, -.005], [.04, .025, .012], [0, 0, sx * .3]); mesh(bow, new THREE.CapsuleGeometry(.009, .08, 4, 8), Tm(MINT), [sx * .025, -.06, -.008], [1, 1, 1], [0, 0, sx * .25]); }
      mesh(bow, new THREE.SphereGeometry(.014, 10, 8), Tm(MINT)); }
    // puffy short sleeves
    for (const sx of [-1, 1]) mesh(chest, new THREE.SphereGeometry(1, 18, 12), dressM, [sx * .155, .41, 0], [.075, .07, .07]);
    // collar
    mesh(chest, new THREE.TorusGeometry(.07, .016, 8, 28), Tm('#fff8ee'), [0, .485, .0], [1, .85, 1], [PI / 2 - .25, 0, 0]);
    // hair: voluminous bob (back/sides shell + crown), scalloped fringe, flipped-out ends, red headband with a bow
    const hairM = Tm(HAIR, { side: THREE.DoubleSide }), hairL = Tm(HAIRL);
    mesh(head, headGeo(1.11, [PI / 2 + PI * .27, PI * 1.46, 0, PI * .8], [40, 24]), hairM);
    mesh(head, headGeo(1.115, [0, PI * 2, 0, PI * .31], [40, 10]), hairM);
    const lob = new THREE.SphereGeometry(1, 16, 12);
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, x = u * HR[0] * .72, y = HR[1] * (.5 + .1 * u * u) ;
      const o = new THREE.Group(); r.onHead(o, x, y, .012); head.add(o); mesh(o, lob, i % 2 ? hairL : hairM, [0, -.012, 0], [.062, .052, .03], [0, 0, u * .5]); }
    for (let i = 0; i < 9; i++) { const a = -PI * .66 + i / 8 * PI * 1.32, x = Math.sin(a) * HR[0] * 1.12, z = -Math.cos(a) * HR[2] * 1.1;
      mesh(head, lob, i % 2 ? hairL : hairM, [x, -HR[1] * .66, z], [.075, .055, .07], [0, a, (x > 0 ? -1 : 1) * .5]); }
    mesh(head, new THREE.TorusGeometry(1, .05, 8, 40), Tm(BAND), [0, HR[1] * .56, -.03], [HR[0] * .97, HR[2] * .98, .45], [PI / 2 - .3, 0, 0]);
    { const b = new THREE.Group(); b.position.set(HR[0] * .58, HR[1] * .86, -.05); head.add(b);
      for (const sx of [-1, 1]) mesh(b, new THREE.SphereGeometry(1, 12, 8), Tm(BAND), [sx * .05, 0, 0], [.055, .036, .02], [0, 0, sx * .5]); mesh(b, new THREE.SphereGeometry(.022, 10, 8), Tm(BAND)); b.rotation.set(-.4, .5, -.3); }
    // pan + pancake (right hand)
    // pan lives in chest space (handle grip at the origin, handle along +z, dish ahead); pose() puts it at the right fist
    const pan = new THREE.Group(); r.torso.add(pan); pan.visible = false;
    const panIn = new THREE.Group(); pan.add(panIn);
    mesh(panIn, new THREE.CylinderGeometry(.02, .016, .2, 10), Tm('#3a2a22'), [0, 0, .06], [1, 1, 1], [PI / 2, 0, 0]);
    const dish = new THREE.Group(); dish.position.set(0, .0, .3); panIn.add(dish);
    mesh(dish, lathe([[.001, -.02], [.13, -.02], [.15, .015], [.158, .03], [.148, .03], [.13, -.008], [.001, -.008]], 32), Tm('#2b2a33'));
    mesh(dish, new THREE.TorusGeometry(.155, .008, 6, 32), Tm('#55545f'), [0, .03, 0], [1, 1, 1], [PI / 2, 0, 0]);
    const cake = new THREE.Group(); dish.add(cake);
    const cakeIn = new THREE.Group(); cake.add(cakeIn);
    mesh(cakeIn, lathe([[.001, -.014], [.095, -.014], [.11, -.004], [.108, .008], [.09, .016], [.001, .018]], 28), Tm('#f2b04a'));
    mesh(cakeIn, new THREE.CylinderGeometry(.075, .075, .004, 24), Tm('#c97a2a'), [0, .017, 0]);
    mesh(cakeIn, new THREE.BoxGeometry(.035, .02, .035), Tm('#fff0a0'), [.01, .03, 0], [1, 1, 1], [0, .4, 0]);
    r.pan = pan; r.dish = dish; r.cake = cake; r.cakeIn = cakeIn;
  },
  presets({ P, base, hang, planted, h, clamp, PI, TAU }) { return {
    sit(p, t) { const c = P.stand(p, t); c.hip = [0, -.33, -.1]; c.feet = [-1, 1].map(sx => ({ f: 'g', p: [sx * .12, .08, .34], pole: [sx * .1, 0, 1], plant: 1, pitch: 0 })); c.up = [-.1, 0, 0];
      c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .12, .02, .26], pole: [sx, -.2, .3], shape: 'fist' })); return c; },
    hands_hips(p, t) { const c = P.stand(p, t); c.hands = [-1, 1].map(sx => ({ f: 'u', p: [sx * .2, .12, -.02], pole: [sx, .4, .3], shape: 'fist' })); c.head = [-.03, 0, .08]; c.face = { eyes: 'open', expr: 'happy', mouth: 'L', sweat: 0 }; return c; },
    cook(p, t) { const c = P.stand(p, t), a = TAU * t * .8; c.up = [.08, 0, 0]; c.head = [.15, 0, 0];
      c.hands[1] = { f: 'u', p: [.12 + .02 * Math.cos(a), .2, .3 + .02 * Math.sin(a)], pole: [1, -.6, -.2], shape: 'fist' };
      c.hands[0] = { f: 'u', p: [-.17, .12, .14], pole: [-1, -.4, -.3], shape: 'open' }; c.face = { eyes: 'open', expr: 'happy', mouth: 'S', sweat: 0 }; return c; },
    flip(p, t) { const c = P.stand(p, t), d = t - (p.flipT0 ?? 1e9), fd = p.flickDur ?? .35, flick = d >= 0 && d < fd ? Math.sin(PI * d / fd) : 0;   /* R9: flickDur (8 f pan-flip loop) */
      c.up = [.05 - .05 * flick, 0, 0]; c.head = [-.08 - .25 * clamp(d >= 0 ? 1 - Math.abs(d - .45) / .45 : 0), 0, 0];
      c.hands[1] = { f: 'u', p: [.12, .17 + .12 * flick, .3 + .04 * flick], pole: [1, -.6, -.2], shape: 'fist' };
      c.hands[0] = { f: 'u', p: [-.2, .14, .05], pole: [-1, -.3, -.4], shape: 'fist' };
      c.face = { eyes: 'open', expr: 'happy', mouth: d > 0 && d < .9 ? 'O' : 'L', sweat: 0 }; c.flipD = d; return c; },
  }; },
  post(p, t, { dom }) {},
};
const M = folkRig(ctx, cfg), r = M.rig;
const pose0 = M.pose;
function pose(p = {}, t = 0) {
  const o = pose0(p, t);
  const dom = typeof p.pose === 'string' ? p.pose : p.to || p.from || (p.pose ? Object.entries(p.pose).sort((a, b) => b[1] - a[1])[0][0] : 'stand');
  const on = p.pan ?? (dom === 'flip' || dom === 'cook');
  r.pan.visible = !!on;
  if (on) { const q = Math.floor(t * 12 + 1e-6) / 12, d = q - (p.flipT0 ?? -1e9), H = p.flipH ?? .45, T1 = .75;
    const pf = (p.pose === 'flip' || p.to === 'flip') && d >= 0 && d < .35 ? Math.sin(PI * d / .35) : 0;
    r.pan.position.copy(r.torso.worldToLocal(o.handR.clone())).add(new THREE.Vector3(-.02, -.01, 0)); r.pan.rotation.set(-.32 - .45 * pf, -.2, 0);
    r.cake.visible = p.pancakeOn ?? true;
    if (d >= 0 && d < T1) { const u = d / T1; r.cake.position.set(0, .02 + 4 * H * u * (1 - u), .02 * Math.sin(PI * u)); r.cakeIn.rotation.set(TAU1 * u, 0, 0); }
    else { r.cake.position.set(0, .02, 0); r.cakeIn.rotation.set(0, 0, 0); if (d >= T1 && d < T1 + .3) r.cake.scale.set(1 + .25 * Math.exp(-(d - T1) * 12), 1 - .4 * Math.exp(-(d - T1) * 12), 1 + .25 * Math.exp(-(d - T1) * 12)); else r.cake.scale.setScalar(1); }
    r.root.updateMatrixWorld(true); }
  return o;
}
const TAU1 = Math.PI * 2;
return { root: M.root, pose, info: M.info, anchors: M.anchors, props: { pan: r.pan, pancake: r.cake }, rig: r, presets: M.presets };
}
