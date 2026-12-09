// mg.js — motion-graphic inserts (infographics) in the toon look (OWNER: MG). Reachable as S.fx.mg (fxlib.js).
// Replaces the owl-scientist explanations. Flat 2-tone cel shading (shadow crescent away from a top-left light),
// thick ink lines (#150c08), hard drop shadows, saturated palette matched to the 3D sets, all labels drawn with the
// text.js painter (same chunky rounded font as the callouts). Drawn in the HUD overlay after the post chain (crisp).
//
// EVERY INSERT:  MG.<name>(lt, dur, o)   lt = local time (s) since the insert starts, dur = total life (s).
//   Build-in during the first ~.4 s (+ staggered element builds), hold with subtle motion, build-out in the last o.outDur
//   (default .35 s). Nothing is drawn outside 0..dur. Pure function of (lt, dur, o). Call after S.use() every frame.
//   Common options:
//     o.layout  'full' (default: fills the frame, own backdrop) | 'pip' (framed panel in a corner) | 'split' (right or
//               left half, slanted ink divider, the 3D shot stays visible on the other half) | {x,y,w,h} px rect (16:9)
//     o.corner  pip corner 'tr' (default) | 'tl' | 'br' | 'bl'      o.pipScale pip width / screen width (default .46)
//     o.side    split side 'right' (default) | 'left'
//     o.trans   entrance/exit: 'whip' (default for full: smears in from the side with speed streaks) | 'wipe'
//               (diagonal wipe with striped leading edge) | 'pop' (default for pip/split: scale with overshoot) | 'cut'
//     o.dir     whip direction +1 (enters from the right, default) | -1     o.inDur (.38) o.outDur (.35)
//     o.bg      backdrop colours [base, rays] (each insert has its own default)     o.title string | false
//     o.z       HUD layer (default 10; callouts are 20, full-frame transitions 40)
//   Content is designed on a 1920x1080 board, important parts inside the central 1600x900 (split/pip scale it down).
//
// INSERTS (+ their own options)
//   gMeter(lt,dur,o)       G-meter gauge. from=1,to=10,max=10, a=.55,b=1.7 (needle sweep window, local s), value(lt)
//                          overrides; unit 'G', dec 0; marks [{v, label, color, plate}] flags on the dial; title.
//                          Needle overshoots + settles, jitters on twos in the red zone, lamp blinks, readout counts.
//                          10 -> 1 (S17): {from:10, to:1}.
//   kgScale(lt,dur,o)      balance scale + rolling kg counter. left 'zed'|'pizza'|'glass'|'dog'|'human',
//                          right 'horse'|'dumbbell'|null, from=70,to=700 (left weight), rightKg=700, dec=0, a=.6,b=2.0,
//                          unit 'kg', badge '= 1 HORSE' (pops once balanced; false = none), title.
//   bloodColumn(lt,dur,o)  x-ray side cut: heart pumps a blood column 30 cm up to the brain. g (number) or g0=1,g1=10
//                          ramped over a=.8..b=2.2. Column falls as g rises, brain dims + '!', pressure gauge to red,
//                          '30 cm' dimension, blood-weight counter 'x1'->'x10' with an anvil drop.
//   factCard(lt,dur,o)     kind 'pilot' (jet, tunnel vision, 9G = SECONDS) | 'stapp' (rocket sled, 46G = 1 SECOND).
//                          cx (board x of the card centre, default 960), head, big, line, note override the texts.
//   gFacts(lt,dur,o)       S05 board: pilot card (at 0) + Stapp card (at t2=1.4) side by side, verdict banner
//                          'REAL LIFE: LIGHTS OUT' (t3=3.0), red 'FANTASY' stamp + 'OUR FANTASY: ZED ADAPTS' (t4=4.2).
//   growthChart(lt,dur,o)  strength over time DAY 1 .. YEAR 1. progress(lt) 0..1 or a=.5,b=3.2; astro=true adds the
//                          falling astronaut line; labels [...5]; zed / astroV value arrays; badge 'x10'.
//   wolff(lt,dur,o)        bone + muscle cross-sections thickening under pumping load arrows. k(lt) or a=.6,b=2.8;
//                          bonePct=400 counter, fantasy=true tags it 'FANTASY (real: a few %)'.
//   astroVsZed(lt,dur,o)   0G astronaut (bone/muscle bars shrinking) VS 10G Zed (bars growing, Zed bulks up).
//   jumpCompare(lt,dur,o)  house + metre ruler; normal human hops 0.5 m, Zed arcs 5 m to roof height (loops).
//   fallRuler(lt,dur,o)    1 m ruler + small Zed  '='  10 m building (S06).
// TRANSITIONS (full-frame cover; put the hard cut of the 3D shot at lt = 0)
//   whip(lt, o)  active for lt in [-.22, .22] (o.half): inked striped slab + speed streaks sweep across and fully
//                cover the frame around lt = 0. o.dir +1/-1, o.colors [edge, mid, core].
//   wipe(lt, o)  same, slower and more diagonal, active in [-.32, .32].
// TOOLKIT  MG.insert(lt,dur,o,bg,draw(g, lt, kout)) for custom boards; MG.kit = cel/line/arrow/label/tag/icons/gauge.
// Usage:  const MG = S.fx.mg;  MG.gMeter(T - 1.2, 6, { layout: 'pip', to: 10 });  MG.whip(T - 1.2);
import getHud from './hud.js';
import buildText, { INK } from './text.js';
let MG = null;
export default function build(ctx) {
if (MG) return MG;
const core = ctx.core; const hud = getHud(core); const TX = buildText(ctx); const { W, H } = hud;
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const backOut = (x, s = 2.2) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3), easeIn = x => Math.pow(clamp(x), 3);
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const ap = (lt, a, d = .35) => clamp((lt - a) / d);                 // progress of a sub-build
const pop = (lt, a, d = .32) => backOut(ap(lt, a, d), 2.4);          // scale-in with overshoot
const twos = t => Math.floor(t * 12 + 1e-6) / 12;
const spring = (x, w = 14, z = 5) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(w * x);
// palette (matched to the sets: navy walls, orange bed, teal hoodie, pink heart, yellow tuft)
const C = { ink: INK, cream: '#fff4e0', creamS: '#e8d2b4', yel: '#ffd23a', yelS: '#f29a12', ora: '#ff8a24', oraS: '#d8571a',
  red: '#ff4038', redS: '#c81e33', pink: '#ff6fae', pinkS: '#d93d8c', teal: '#20c9bd', tealS: '#118a8e', blue: '#3a7bff', blueS: '#2448c4',
  navy: '#1c2470', navyS: '#121650', grn: '#62dc4e', grnS: '#2f9e3c', purp: '#7a4dff', purpS: '#4f2bc0', grey: '#a9b0c8', greyS: '#717a9a',
  white: '#ffffff', whiteS: '#cfd6ee', brown: '#a86232', brownS: '#6d3a1c', sky: '#59c8ff', skyS: '#2b8fd6' };

// ---------- toon 2D kit ----------
const P2 = () => new Path2D();
const rrP = (x, y, w, h, r) => { const p = P2(); r = Math.max(0, Math.min(r, w / 2, h / 2)); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
const circP = (x, y, r) => { const p = P2(); p.arc(x, y, Math.max(.1, r), 0, TAU); return p; };
const ellP = (x, y, rx, ry, rot = 0) => { const p = P2(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); return p; };
const polyP = (pts, close = true) => { const p = P2(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); return p; };
// cel(g, path, base, shade, o): drop shadow + shade fill + base fill shifted toward the light (=> shadow crescent
// bottom-right) + ink outline + optional gloss path
function cel(g, path, base, shade, o = {}) {
  const lw = o.lw ?? 7, off = o.off ?? 11;
  if (o.shadow !== false) { g.save(); g.translate(o.sx ?? 9, o.sy ?? 12); g.fillStyle = 'rgba(21,12,8,.33)'; g.fill(path); g.restore(); }
  g.save(); g.clip(path); g.fillStyle = shade || base; g.fill(path); g.translate(-off * .7, -off); g.fillStyle = base; g.fill(path); g.restore();
  if (o.gloss) { g.save(); g.clip(path); g.globalAlpha *= .55; g.fillStyle = '#fff'; g.fill(o.gloss); g.restore(); }
  if (lw > 0) { g.lineWidth = lw; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.stroke(path); }
}
function line(g, pts, w, col, inkW = 7) { const p = polyP(pts, false); g.lineCap = g.lineJoin = 'round'; if (inkW) { g.lineWidth = w + inkW * 2; g.strokeStyle = C.ink; g.stroke(p); } g.lineWidth = w; g.strokeStyle = col; g.stroke(p); }
function arrow(g, x0, y0, x1, y1, w, col, head = 2.6) {   // inked block arrow from (x0,y0) to tip (x1,y1)
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hl = Math.min(L * .55, w * head * .9), hw = w * head * .62;
  g.save(); g.translate(x0, y0); g.rotate(a);
  const p = polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -hw], [L, 0], [L - hl, hw], [L - hl, w / 2], [0, w / 2]]);
  cel(g, p, col, shadeOf(col), { off: w * .18, lw: 6 }); g.restore();
}
const shadeCache = {};
function shadeOf(hex) { if (shadeCache[hex]) return shadeCache[hex]; const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  r = Math.round(r * .72 + 30 * .28); gg = Math.round(gg * .66 + 14 * .34); b = Math.round(b * .78 + 90 * .22); return shadeCache[hex] = `rgb(${r},${gg},${b})`; }
const label = (g, s, x, y, px, style = 'yellow', o = {}) => TX.paint(g, s, x, y, px, style, o);
const tag = (g, s, x, y, px, o = {}) => TX.paint(g, s, x, y, px, 'tag', o);
function smallText(g, s, x, y, px, col = C.ink, align = 'center') { g.font = `700 ${px}px ${TX.FONT}`; g.fontStretch = 'expanded'; g.letterSpacing = '0px'; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function withT(g, x, y, s = 1, rot = 0, f) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s !== 1) g.scale(s, s); f(); g.restore(); }

// ---------- icons (origin = bottom centre unless noted) ----------
function zedIcon(g, x, y, s = 1, o = {}) {   // Zed: white bean head, yellow lightning tuft, teal hoodie (matches the 3D model), ~280 tall
  withT(g, x, y, s, o.rot || 0, () => {
    const mus = o.muscle || 0;
    const legW = 13 + 10 * mus;
    cel(g, rrP(-26 - mus * 6, -70, legW, 70, 7), '#2f2d44', '#1d1b2e', { lw: 5, off: 4 });
    cel(g, rrP(13 - mus * 4, -70, legW, 70, 7), '#2f2d44', '#1d1b2e', { lw: 5, off: 4 });
    cel(g, ellP(-20 - mus * 3, -2, 20 + mus * 4, 9), '#f3f0ea', '#c9c3d5', { lw: 5, off: 3, shadow: false });
    cel(g, ellP(20 + mus * 3, -2, 20 + mus * 4, 9), '#f3f0ea', '#c9c3d5', { lw: 5, off: 3, shadow: false });
    const bw = 76 + 26 * mus;
    cel(g, rrP(-bw / 2 - 22 - 10 * mus, -142, 26 + 16 * mus, 66, 13 + 6 * mus), '#22a39b', '#146461', { lw: 5, off: 5 });   // arms
    cel(g, rrP(bw / 2 - 4, -142, 26 + 16 * mus, 66, 13 + 6 * mus), '#22a39b', '#146461', { lw: 5, off: 5 });
    cel(g, rrP(-bw / 2, -150, bw, 86, 26), '#22a39b', '#146461', { lw: 6, off: 9 });
    cel(g, circP(-bw / 2 - 9 - 2 * mus, -76, 12 + 4 * mus), '#f3f0ea', '#c9c3d5', { lw: 5, off: 3, shadow: false });
    cel(g, circP(bw / 2 + 9 + 2 * mus, -76, 12 + 4 * mus), '#f3f0ea', '#c9c3d5', { lw: 5, off: 3, shadow: false });
    const tuft = polyP([[-6, -232], [22, -276], [12, -250], [34, -262], [6, -214], [14, -236]]);
    cel(g, tuft, C.yel, C.yelS, { lw: 5, off: 5 });
    cel(g, ellP(0, -190, 44, 52), '#f4f1ea', '#c8c1d4', { lw: 6, off: 10, gloss: ellP(-16, -214, 12, 8, -.5) });
    for (const ex of [-15, 15]) { g.beginPath(); g.arc(ex, -194, 11, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke();
      g.beginPath(); g.arc(ex + 2, -193, 6, 0, TAU); g.fillStyle = '#c0242c'; g.fill(); g.beginPath(); g.arc(ex + 2, -193, 3, 0, TAU); g.fillStyle = C.ink; g.fill(); }
    g.lineWidth = 4; g.strokeStyle = C.ink; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, -212); g.lineTo(-6, -209); g.moveTo(26, -212); g.lineTo(6, -209); g.stroke();
    g.beginPath(); if (o.smile) g.arc(0, -172, 11, .25, PI - .25); else { g.moveTo(-8, -164); g.lineTo(8, -164); } g.stroke();
  });
}
function humanIcon(g, x, y, s = 1, col = C.grey) {   // generic bean person (normal human), ~220 tall
  withT(g, x, y, s, 0, () => {
    cel(g, rrP(-22, -66, 16, 66, 7), '#3a3d55', '#24263a', { lw: 5, off: 4 }); cel(g, rrP(6, -66, 16, 66, 7), '#3a3d55', '#24263a', { lw: 5, off: 4 });
    cel(g, rrP(-34, -140, 68, 82, 24), col, shadeOf(col), { lw: 6, off: 8 });
    cel(g, ellP(0, -178, 34, 40), '#ffd9b8', '#e0a882', { lw: 6, off: 8 });
    g.fillStyle = C.ink; g.beginPath(); g.arc(-11, -182, 4.5, 0, TAU); g.arc(11, -182, 4.5, 0, TAU); g.fill();
  });
}
function horseIcon(g, x, y, s = 1, col = '#b0683a') {   // side view, faces right; origin bottom centre (~330 wide, 290 tall)
  withT(g, x, y, s, 0, () => {
    const sh = shadeOf(col), DK = '#3b2a22', DKS = '#241812';
    const legs = [-95, -62, 62, 95];
    legs.forEach((lx, i) => cel(g, rrP(lx - 11, -120, 22, 120, 8), i % 2 ? sh : col, shadeOf(sh), { lw: 6, off: 4 }));
    legs.forEach(lx => cel(g, rrP(lx - 14, -16, 28, 16, 4), DK, DKS, { lw: 5, off: 2, shadow: false }));
    const tail = P2(); tail.moveTo(-125, -160); tail.quadraticCurveTo(-190, -150, -175, -60); tail.quadraticCurveTo(-150, -120, -118, -140); tail.closePath(); cel(g, tail, DK, DKS, { lw: 6, off: 4 });
    const neck = polyP([[70, -170], [120, -250], [158, -246], [118, -150]]);
    cel(g, neck, col, sh); cel(g, ellP(0, -140, 130, 52), col, sh); cel(g, ellP(160, -232, 50, 26, .55), col, sh);
    cel(g, polyP([[78, -178], [118, -262], [140, -262], [100, -170]]), DK, DKS, { lw: 5, off: 3, shadow: false });
    cel(g, polyP([[136, -258], [146, -292], [158, -256]]), col, sh, { lw: 5, off: 2, shadow: false });
    g.fillStyle = C.ink; g.beginPath(); g.arc(165, -244, 6, 0, TAU); g.fill();
    g.lineWidth = 5; g.strokeStyle = C.ink; g.lineCap = 'round'; g.beginPath(); g.moveTo(150, -258); g.lineTo(178, -250); g.stroke();   // grumpy brow
  });
}
function pizzaIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {
  cel(g, polyP([[-70, -10], [70, -10], [0, -150]]), '#ffcf4a', '#f29a12');
  cel(g, rrP(-78, -26, 156, 26, 12), '#e0903c', '#a8582a', { shadow: false });
  [[-20, -60], [18, -48], [0, -100]].forEach(([a, b]) => cel(g, circP(a, b, 13), C.red, C.redS, { lw: 5, off: 3, shadow: false })); }); }
function glassIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {
  const gl = polyP([[-48, -160], [48, -160], [38, 0], [-38, 0]]);
  g.save(); g.clip(gl); g.fillStyle = '#d9f4ff'; g.fill(gl); g.fillStyle = C.sky; g.fillRect(-60, -120, 120, 130); g.fillStyle = C.skyS; g.fillRect(10, -120, 60, 130); g.restore();
  g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(gl); g.globalAlpha = .7; g.fillStyle = '#fff'; g.fillRect(-34, -150, 10, 120); g.globalAlpha = 1; }); }
function dumbbellIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {
  cel(g, rrP(-80, -54, 160, 18, 8), '#c6ccdd', '#7f88a6'); [-1, 1].forEach(k => cel(g, rrP(k * 70 - 22, -90, 44, 90, 12), '#3b3f58', '#22243a')); }); }
function dogIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {
  const col = '#f2c48a', sh = '#c98c52';
  [-40, -20, 24, 44].forEach(lx => cel(g, rrP(lx - 8, -46, 16, 46, 6), col, sh, { lw: 5, off: 3 }));
  cel(g, ellP(0, -60, 70, 32), col, sh); cel(g, ellP(66, -92, 34, 28), col, sh);
  cel(g, ellP(52, -112, 12, 22, -.4), '#7a4a2a', '#4e2c16', { lw: 5, off: 3, shadow: false });
  g.fillStyle = C.ink; g.beginPath(); g.arc(78, -98, 5, 0, TAU); g.arc(98, -88, 6, 0, TAU); g.fill(); }); }
function jetIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {   // centre origin, faces right, ~460 wide
  const body = P2(); body.moveTo(-170, -6); body.lineTo(120, -18); body.quadraticCurveTo(200, -6, 210, 4); body.quadraticCurveTo(190, 18, 120, 22); body.lineTo(-170, 18); body.closePath();
  cel(g, polyP([[-30, -6], [30, -8], [-70, -66], [-100, -66]]), '#8e9ab8', '#5d6684', { lw: 6, off: 6 });
  cel(g, polyP([[-170, -6], [-120, -6], [-160, -84], [-190, -84]]), '#b8c2dc', '#7c86a6', { lw: 6, off: 6 });
  cel(g, body, '#d3dbef', '#8f99b8', { lw: 7, off: 9 }); cel(g, polyP([[-40, 6], [40, 6], [-60, 96], [-100, 96]]), '#b8c2dc', '#7c86a6', { lw: 6, off: 6 });
  cel(g, ellP(110, -18, 46, 16, -.08), C.sky, C.skyS, { lw: 6, off: 5, shadow: false, gloss: ellP(100, -26, 20, 5) });
  cel(g, polyP([[-172, -4], [-250, 6], [-172, 16]]), C.ora, C.red, { lw: 5, off: 4, shadow: false });
  cel(g, polyP([[-172, 0], [-214, 6], [-172, 12]]), C.yel, C.yelS, { lw: 0, off: 2, shadow: false }); }); }
function sledIcon(g, x, y, s = 1, lt = 0) { withT(g, x, y, s, 0, () => {   // rocket sled on rails, faces right, origin rail centre
  line(g, [[-300, 30], [300, 30]], 8, '#c6ccdd', 5);
  for (let i = -6; i <= 6; i++) cel(g, rrP(i * 48 - 8, 38, 16, 18, 3), C.brown, C.brownS, { lw: 4, off: 2, shadow: false });
  const fl = 1 + .18 * Math.sin(twos(lt) * 40);
  cel(g, polyP([[-130, -36], [-130 - 140 * fl, -16], [-130 - 100 * fl, -2], [-130 - 160 * fl, 12], [-130, 16]]), C.ora, C.red, { lw: 6, off: 6, shadow: false });
  cel(g, polyP([[-130, -24], [-130 - 80 * fl, -8], [-130, 6]]), C.yel, C.yelS, { lw: 0, off: 2, shadow: false });
  cel(g, rrP(-140, -50, 120, 72, 16), '#c6ccdd', '#7f88a6', { lw: 6, off: 7 });
  const b = P2(); b.moveTo(-30, -60); b.lineTo(120, -60); b.quadraticCurveTo(190, -40, 190, 10); b.lineTo(-30, 22); b.closePath();
  cel(g, b, C.red, C.redS, { lw: 7, off: 9 });
  cel(g, rrP(30, -100, 70, 50, 14), '#f4f1ea', '#c8c1d4', { lw: 6, off: 6 });
  cel(g, circP(64, -118, 30), '#ffffff', C.whiteS, { lw: 6, off: 6, gloss: ellP(54, -130, 9, 6) });
  cel(g, rrP(66, -128, 30, 16, 6), C.sky, C.skyS, { lw: 4, off: 2, shadow: false });
  cel(g, polyP([[-30, -60], [-60, -96], [-10, -60]]), C.yel, C.yelS, { lw: 5, off: 3 }); }); }
function astronautIcon(g, x, y, s = 1, rot = 0) { withT(g, x, y, s, rot, () => {   // origin ~ hips, ~300 tall
  cel(g, rrP(-54, -10, 40, 90, 18), '#eef1f8', '#b4bcd6', { lw: 6, off: 5 }); cel(g, rrP(14, -10, 40, 90, 18), '#eef1f8', '#b4bcd6', { lw: 6, off: 5 });
  cel(g, rrP(-92, -86, 36, 84, 18), '#eef1f8', '#b4bcd6', { lw: 6, off: 5 }); cel(g, rrP(56, -100, 36, 84, 18), '#eef1f8', '#b4bcd6', { lw: 6, off: 5 });
  cel(g, rrP(-66, -96, 132, 116, 36), '#ffffff', '#bcc4dc', { lw: 7, off: 10 });
  cel(g, rrP(-34, -64, 68, 36, 8), C.ora, C.oraS, { lw: 5, off: 3, shadow: false });
  cel(g, circP(0, -146, 62), '#ffffff', '#bcc4dc', { lw: 7, off: 10 });
  cel(g, ellP(0, -146, 46, 38), '#25306e', '#141a48', { lw: 6, off: 6, shadow: false, gloss: ellP(-16, -162, 16, 9, -.4) }); }); }
function houseIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {   // origin bottom centre, 480 wide, ~610 tall incl. roof
  cel(g, rrP(-200, -420, 400, 420, 6), '#ffc979', '#e0954e', { off: 16 });
  cel(g, rrP(120, -590, 50, 120, 4), '#b2553a', '#7a3324', { off: 6 });
  cel(g, polyP([[-240, -410], [0, -600], [240, -410]]), C.red, C.redS, { off: 14 });
  for (const [wx, wy] of [[-120, -330], [60, -330], [-120, -170]]) { cel(g, rrP(wx, wy, 80, 80, 6), C.sky, C.skyS, { lw: 6, off: 7, gloss: polyP([[wx + 10, wy + 60], [wx + 50, wy + 10], [wx + 62, wy + 10], [wx + 22, wy + 60]]) });
    g.lineWidth = 5; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(wx + 40, wy); g.lineTo(wx + 40, wy + 80); g.moveTo(wx, wy + 40); g.lineTo(wx + 80, wy + 40); g.stroke(); }
  cel(g, rrP(50, -170, 90, 170, 8), C.teal, C.tealS, { lw: 6, off: 7 }); g.fillStyle = C.yel; g.beginPath(); g.arc(120, -85, 7, 0, TAU); g.fill(); }); }
function heartIcon(g, x, y, s = 1, beat = 0) { withT(g, x, y, s * (1 - .08 * beat), 0, () => {   // centre origin, ~180 wide
  const p = P2(); p.moveTo(0, 50); p.bezierCurveTo(-90, -10, -60, -80, 0, -40); p.bezierCurveTo(60, -80, 90, -10, 0, 50); p.closePath();
  cel(g, p, C.pink, C.pinkS, { off: 9, gloss: ellP(-30, -34, 14, 8, -.6) }); }); }
function brainIcon(g, x, y, s = 1, col = C.pink, dim = 0) { withT(g, x, y, s, 0, () => {   // centre origin, ~185 wide
  const c = dim > .5 ? '#9a96a8' : col, sh = dim > .5 ? '#6b6680' : shadeOf(col);
  cel(g, ellP(0, -6, 92, 62), c, sh, { off: 10 });
  g.lineWidth = 5; g.strokeStyle = C.ink; g.lineCap = 'round';
  [[[-60, -20], [-40, -40], [-20, -20]], [[0, -50], [10, -20], [30, -36]], [[40, 0], [60, -14]], [[-40, 20], [-10, 10], [10, 30]], [[0, -6], [-20, 0]]].forEach(pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }); }); }
function anvilIcon(g, x, y, s = 1) { withT(g, x, y, s, 0, () => {   // origin bottom centre
  const p = polyP([[-90, -90], [70, -90], [110, -72], [40, -56], [30, -30], [50, 0], [-50, 0], [-30, -30], [-40, -56], [-90, -70]]);
  cel(g, p, '#5c6584', '#363c56', { off: 10, gloss: polyP([[-80, -86], [60, -86], [60, -80], [-80, -80]]) }); }); }
function timerIcon(g, x, y, s = 1, k = 0) { withT(g, x, y, s, 0, () => {   // stopwatch, centre origin, k = turns of the hand
  cel(g, rrP(-12, -72, 24, 18, 4), '#c6ccdd', '#7f88a6', { lw: 5, off: 3 }); cel(g, circP(0, 0, 56), '#ffffff', C.whiteS, { off: 8 });
  g.save(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 44, -PI / 2, -PI / 2 + TAU * (k % 1)); g.closePath(); g.fillStyle = 'rgba(255,64,56,.35)'; g.fill(); g.restore();
  line(g, [[0, 0], [Math.sin(k * TAU) * 38, -Math.cos(k * TAU) * 38]], 6, C.red, 3); g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); }); }

// ---------- panel / layout / transitions ----------
const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const pg = pc.getContext('2d');
function region(o) {
  const L = o.layout || 'full';
  if (L === 'full') return { kind: 'full', x: 0, y: 0, w: W, h: H, s: W / 1920, cx: W / 2, cy: H / 2 };
  if (L === 'pip') { const w = W * (o.pipScale || .46), h = w * 9 / 16, m = W * .028, c = o.corner || 'tr';
    const x = c[1] === 'l' ? m : W - m - w, y = c[0] === 't' ? m * 1.1 : H - m * 1.1 - h; return { kind: 'pip', x, y, w, h, s: w / 1920, cx: x + w / 2, cy: y + h / 2 }; }
  if (L === 'split') { const right = (o.side || 'right') === 'right', w = W * .52, x = right ? W - w : 0;
    return { kind: 'split', right, x, y: 0, w, h: H, s: Math.min(w / 1600, H / 900), cx: x + w / 2 + (right ? W * .015 : -W * .015), cy: H / 2 }; }
  const r = L; return { kind: 'rect', x: r.x, y: r.y, w: r.w, h: r.h, s: r.w / 1920, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
}
function regionPath(R) {
  if (R.kind === 'full') return rrP(-20, -20, W + 40, H + 40, 0);
  if (R.kind === 'split') { const k = W * .05; return R.right ? polyP([[R.x + k * .5, -20], [W + 20, -20], [W + 20, H + 20], [R.x - k * .5, H + 20]]) : polyP([[-20, -20], [R.w + k * .5, -20], [R.w - k * .5, H + 20], [-20, H + 20]]); }
  return rrP(R.x, R.y, R.w, R.h, Math.min(R.w, R.h) * .06);
}
function backdrop(g, R, lt, bg) {
  const [b0, b1] = bg; g.fillStyle = b0; g.fillRect(R.x - 40, R.y - 40, R.w + 80, R.h + 80);
  g.save(); g.translate(R.cx, R.cy + R.h * .08); g.rotate(lt * .06); g.fillStyle = b1; const n = 18, rr = Math.hypot(R.w, R.h);   // slow two-tone sunburst
  for (let i = 0; i < n; i++) { const a = i / n * TAU; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, rr, a, a + TAU / n / 2); g.closePath(); g.fill(); } g.restore();
  g.save(); g.fillStyle = 'rgba(255,255,255,.07)'; const st = 26 * Math.max(.6, R.s);                                          // halftone corners
  for (let y = R.y; y < R.y + R.h; y += st) for (let x = R.x; x < R.x + R.w; x += st) { const u = (x - R.x) / R.w, v = (y - R.y) / R.h; const d = Math.max(0, .55 - Math.hypot(u, v - 1) * .9, .5 - Math.hypot(u - 1, v) * .9); if (d > .02) { g.beginPath(); g.arc(x, y, st * .48 * Math.min(1, d * 2.2), 0, TAU); g.fill(); } }
  g.restore();
  const gr = g.createRadialGradient(R.cx, R.cy, Math.min(R.w, R.h) * .35, R.cx, R.cy, Math.hypot(R.w, R.h) * .62); gr.addColorStop(0, 'rgba(10,6,30,0)'); gr.addColorStop(1, 'rgba(10,6,30,.45)'); g.fillStyle = gr; g.fillRect(R.x - 40, R.y - 40, R.w + 80, R.h + 80);
}
function frame(g, R) {
  if (R.kind === 'full') return;
  const p = regionPath(R); g.lineJoin = 'round';
  g.save(); g.shadowColor = 'rgba(8,4,20,.75)'; g.shadowBlur = 46; g.shadowOffsetX = R.kind === 'split' ? (R.right ? -14 : 14) : 10; g.shadowOffsetY = 12;   // P2: drop shadow isolates the card from the 3D half
  g.lineWidth = 30; g.strokeStyle = C.ink; g.stroke(p); g.restore();
  g.lineWidth = 26; g.strokeStyle = C.ink; g.stroke(p); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(p);
}
// insert(lt, dur, o, bg, draw(g, lt, kout)) — shared build-in / hold / build-out machinery
function insert(lt, dur, o, bg, draw, view = {}) {
  if (!(lt >= 0 && lt <= dur)) return;
  const R = region(o); const tr = o.trans || (R.kind === 'full' ? 'whip' : 'pop'), id = o.inDur ?? .38, od = o.outDur ?? .35, dir = o.dir || 1;
  const kin = tr === 'cut' ? 1 : clamp(lt / id), kout = tr === 'cut' ? 0 : clamp((lt - (dur - od)) / od);
  hud.add(o.z ?? 10, (g) => {
    pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, W, H);
    pg.save(); pg.clip(regionPath(R)); backdrop(pg, R, lt, o.bg || bg);
    const zm = o.zoom ?? view[R.kind] ?? (R.kind === 'pip' ? 1.15 : 1), fx = R.kind === 'full' ? (o.focus || [960, 540])[0] : (o.focus || view.focus || [960, 540])[0], fy = R.kind === 'full' ? (o.focus || [960, 540])[1] : (o.focus || view.focus || [960, 540])[1];   // P1: full inserts can pan via o.focus
    pg.save(); pg.translate(R.cx, R.cy); pg.scale(R.s * zm, R.s * zm); pg.translate(-fx, -fy); draw(pg, lt, kout); pg.restore();
    pg.restore(); frame(pg, R);
    if (tr === 'whip') {
      const entering = kin < 1, e = entering ? easeOut(kin) : easeIn(kout), v = entering ? 1 - kin : kout;
      const span = (R.kind === 'full' ? W : R.w + W * .1) * 1.05, dx = entering ? dir * (1 - e) * span : -dir * e * span;
      if (v > .02 && v < .98) for (let i = 3; i >= 1; i--) { g.globalAlpha = .22; g.drawImage(pc, dx + dir * i * 90 * v * (entering ? 1 : -1), 0); }
      g.globalAlpha = 1; g.drawImage(pc, dx, 0);
      if (v > .02) streaks(g, R, lt, Math.min(1, v * 1.5), dir);
    } else if (tr === 'wipe') {
      const k0 = W * .3;
      if (kout > 0) { const xb = lerp(-k0, W + k0 * 2, easeIn(kout)); g.save(); g.clip(polyP([[xb, 0], [W + k0, 0], [W + k0, H], [xb - k0, H]])); g.drawImage(pc, 0, 0); g.restore(); wipeBars(g, xb, k0, -1); }
      else { const xa = lerp(-k0, W + k0 * 2, easeOut(kin)); g.save(); g.clip(polyP([[-k0 * 2, 0], [xa, 0], [xa - k0, H], [-k0 * 2, H]])); g.drawImage(pc, 0, 0); g.restore(); if (kin < 1) wipeBars(g, xa, k0, 1); }
    } else {
      const s = kin < 1 ? backOut(kin, 2.2) : kout > 0 ? (kout < .3 ? 1 + .06 * kout / .3 : 1.06 * (1 - easeIn((kout - .3) / .7))) : 1;
      if (s > .001) { const ox = R.cx, oy = R.cy; g.translate(ox, oy); g.scale(s, s); g.rotate((1 - Math.min(1, kin * 1.4)) * -.06); g.translate(-ox, -oy);
        if (R.kind !== 'full') { g.save(); g.translate(14, 18); g.globalAlpha = .4; g.fillStyle = C.ink; g.fill(regionPath(R)); g.restore(); }
        g.drawImage(pc, 0, 0); }
    }
  });
}
function streaks(g, R, lt, v, dir) {   // horizontal speed streaks (on ones)
  g.save(); g.lineCap = 'round'; const f = Math.floor(lt * 30);
  for (let i = 0; i < 26; i++) { const y = R.y + hash(i * 3.1 + f) * R.h, len = (200 + 500 * hash(i + f * .37)) * v, x = R.x + hash(i * 7.3 + f * .7) * R.w;
    g.globalAlpha = .9 * v; g.lineWidth = 6 + 10 * hash(i * 1.7); g.strokeStyle = i % 3 ? '#ffffff' : C.yel; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dir * len, y); g.stroke(); }
  g.restore();
}
function wipeBars(g, x, k, d) {   // leading edge of a wipe: three inked diagonal bars
  [C.yel, C.red, C.navy].forEach((c, i) => { const w = 46, a = x - d * i * w * 1.05 - (d < 0 ? w : 0); const p = polyP([[a, 0], [a + w, 0], [a + w - k, H], [a - k, H]]); g.fillStyle = c; g.fill(p); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(p); });
}
// ---------- full-frame transitions around a cut ----------
function slab(lt, o, half, angle) {
  if (!(lt >= -half && lt <= half)) return;
  const dir = o.dir || 1, cols = o.colors || [C.yel, C.red, C.navy];
  hud.add(o.z ?? 40, (g) => {
    const k = (lt + half) / (2 * half), x = -dir * lerp(-1.75, 1.75, sm(k)) * W, sk = W * angle;
    g.save(); g.translate(W / 2 + x, H / 2);
    const band = (w, c, dx) => { const p = polyP([[dx - w / 2 + sk / 2, -H / 2 - 10], [dx + w / 2 + sk / 2, -H / 2 - 10], [dx + w / 2 - sk / 2, H / 2 + 10], [dx - w / 2 - sk / 2, H / 2 + 10]]); g.fillStyle = c; g.fill(p); g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke(p); };
    band(W * 1.45, cols[2], 0);
    for (const sd of [-1, 1]) { band(W * .14, cols[1], sd * W * .8); band(W * .08, cols[0], sd * W * .93); }
    // halftone on the core
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let yy = -H / 2; yy < H / 2; yy += 34) for (let xx = -W * .6; xx < W * .6; xx += 34) { g.beginPath(); g.arc(xx - yy * angle, yy, 8, 0, TAU); g.fill(); }
    g.restore();
    streaks(g, { x: 0, y: 0, w: W, h: H }, lt, Math.max(0, 1 - Math.abs(k - .5) * 1.4), -dir);
  });
}
const whip = (lt, o = {}) => slab(lt, o, o.half ?? .22, .18);
const wipe = (lt, o = {}) => slab(lt, o, o.half ?? .32, .35);

// ================= INSERTS =================
function title(g, s, lt) { if (!s) return; const k = pop(lt, .05, .3); if (k <= 0) return; withT(g, 960, 118, k, (1 - Math.min(1, lt / .4)) * -.08, () => label(g, s, 0, 0, 84, 'white', { depth: .8 })); }

// ---- gauge (shared by gMeter + bloodColumn) ----
function gauge(g, cx, cy, R, v, max, o = {}) {
  const a0 = PI * .8, sweep = PI * 1.4, ang = x => a0 + sweep * clamp(x / max, -.02, 1.04);
  cel(g, circP(cx, cy, R + 44), '#2c3266', '#1a1d45', { off: 16, lw: 9 });
  cel(g, circP(cx, cy, R), C.cream, C.creamS, { off: 14, lw: 7, shadow: false });
  for (const [z0, z1, col] of o.zones || [[0, .3, C.grn], [.3, .6, C.yel], [.6, 1, C.red]]) { g.beginPath(); g.arc(cx, cy, R * .8, a0 + sweep * z0, a0 + sweep * z1); g.lineWidth = R * .16; g.strokeStyle = col; g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = C.ink; g.beginPath(); g.arc(cx, cy, R * .88, a0, a0 + sweep); g.stroke(); g.beginPath(); g.arc(cx, cy, R * .72, a0, a0 + sweep); g.stroke();
  const step = o.step || (max <= 12 ? 1 : max <= 30 ? 5 : 10);
  for (let x = 0; x <= max + 1e-6; x += step / 2) { const a = ang(x), maj = Math.abs(x / step - Math.round(x / step)) < 1e-6, r0 = R * .88, r1 = R * (maj ? .98 : .93);
    g.lineWidth = maj ? 7 : 4; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
    if (maj && R > 150) smallText(g, String(Math.round(x)), cx + Math.cos(a) * R * .56, cy + Math.sin(a) * R * .56, R * .13, C.ink); }
  for (const m of o.marks || []) { const a = ang(m.v), r = R + 70, fx = cx + Math.cos(a) * r, fy = cy + Math.sin(a) * r;
    line(g, [[cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9], [fx, fy]], 6, m.color || C.white, 4); tag(g, m.label, fx + (Math.cos(a) > 0 ? 16 : -16), fy, 34, { align: Math.cos(a) > 0 ? 'left' : 'right', plate: m.plate }); }
  g.save(); g.translate(cx, cy); g.rotate(ang(v));
  cel(g, polyP([[-R * .16, -R * .055], [R * .86, -6], [R * .93, 0], [R * .86, 6], [-R * .16, R * .055]]), C.red, C.redS, { off: 4, lw: 6, sx: 6, sy: 8 }); g.restore();
  cel(g, circP(cx, cy, R * .12), '#3a3f60', '#22263f', { off: 5, lw: 6, gloss: circP(cx - R * .04, cy - R * .04, R * .035) });
}
function gMeter(lt, dur, o = {}) {
  const max = o.max ?? 10, from = o.from ?? 1, to = o.to ?? 10, a = o.a ?? .55, b = o.b ?? 1.7, unit = o.unit ?? 'G';
  insert(lt, dur, o, [C.navy, '#232d86'], (g, lt) => {
    title(g, o.title ?? 'G-FORCE', lt);
    let v; if (o.value) v = o.value(lt); else { const k = clamp((lt - a) / (b - a)); v = from + (to - from) * (k <= 0 ? 0 : spring(k * 1.6, 11, 4.2)); }
    const danger = v / max > .6, q = Math.floor(lt * 12);
    const vd = danger ? v + (hash(q) - .5) * max * .012 : v;
    const sk = pop(lt, 0, .4), shake = danger ? (hash(q + 5) - .5) * 6 : 0;
    withT(g, 960 + shake, 600, sk, 0, () => {
      gauge(g, 0, 0, 330, vd, max, { marks: o.marks });
      const on = danger && Math.floor(lt * 6) % 2 === 0;
      if (on) { g.globalAlpha = .35; g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(300, -300, 74, 0, TAU); g.fill(); g.globalAlpha = 1; }
      cel(g, circP(300, -300, 38), on ? '#ff6a5a' : '#7a2a30', on ? C.red : '#521a20', { off: 6, gloss: circP(290, -312, 10) });
      const vv = o.value ? Math.max(0, v) : clamp(v, Math.min(from, to), Math.max(from, to)), style = danger ? 'red' : vv / max > .3 ? 'yellow' : 'green';
      label(g, `${vv.toFixed(o.dec ?? 0)}${unit}`, 0, 215, 120, style);
    });
  });
}
// ---- balance scale with rolling counter ----
function odometer(g, x, y, v, digits, unit, dec = 0) {   // rolling digits in a dark display, centre (x,y)
  const ch = 96, cw = 66, n = digits + dec, w = n * cw + (dec ? 20 : 0) + 34, uw = TX.measure(unit, 64) + 30, X0 = x - (w + uw) / 2;
  cel(g, rrP(X0, y - ch / 2 - 18, w + uw, ch + 36, 22), '#2b2450', '#1b1638', { off: 10, lw: 8 });
  const V = Math.max(0, v) * Math.pow(10, dec);
  g.save(); g.beginPath(); g.rect(X0 + 16, y - ch / 2, w - 18, ch); g.clip();
  for (let i = 0; i < n; i++) { const pw = Math.pow(10, i), val = V / pw, d = Math.floor(val) % 10;
    const roll = i === 0 ? val - Math.floor(val) : clamp((V % pw) - (pw - 1));
    const dx = X0 + 17 + (n - 1 - i) * cw + (dec && i < dec ? 20 : 0) + cw / 2;
    const lead = i > dec && V < pw;
    for (const [dd, oy] of [[d, -roll * ch], [(d + 1) % 10, (1 - roll) * ch]]) { if (lead && dd === 0 && !(oy < ch * .5 && V >= pw * .9)) continue; label(g, String(dd), dx, y + oy, 82, 'white', { depth: .4, shadow: 0 }); } }
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X0 + 16, y - ch / 2, w - 18, ch * .42);
  g.restore();
  if (dec) { g.fillStyle = '#fff'; g.beginPath(); g.arc(X0 + 17 + (n - dec) * cw + 10, y + 32, 7, 0, TAU); g.fill(); }
  label(g, unit, x + (w + uw) / 2 - uw / 2 - 18, y + 4, 64, 'yellow', { depth: .5 });
}
const ICON = { zed: (g, x, y) => zedIcon(g, x, y, .95), horse: (g, x, y) => horseIcon(g, x, y, .78), pizza: (g, x, y) => pizzaIcon(g, x, y, 1.05),
  glass: (g, x, y) => glassIcon(g, x, y, .95), dog: (g, x, y) => dogIcon(g, x, y, 1.2), dumbbell: (g, x, y) => dumbbellIcon(g, x, y, 1), human: (g, x, y) => humanIcon(g, x, y, 1) };
function kgScale(lt, dur, o = {}) {
  const from = o.from ?? 70, to = o.to ?? 700, rk = o.rightKg ?? to, a = o.a ?? .6, b = o.b ?? 2.0, dec = o.dec ?? 0, unit = o.unit ?? 'kg';
  insert(lt, dur, o, [C.purpS, '#5a35c8'], (g, lt) => {
    title(g, o.title ?? false, lt);
    const k = clamp((lt - a) / (b - a)), v = from + (to - from) * (1 - Math.pow(1 - k, 2.2));
    const hasR = o.right !== null, bal = hasR ? (v - rk) / Math.max(rk, v) : 0;
    const settle = lt > b ? Math.exp(-(lt - b) * 3.2) * Math.sin((lt - b) * 11) * .17 * (hasR ? 1 : .5) : 0;   // P1: momentum overshoot, ~2 decaying periods
    const th = clamp(bal, -1, 1) * .22 + settle;   // th < 0: right pan lower
    const sIn = pop(lt, 0, .4); if (sIn <= 0) return;
    const PX = 960, PY = 560, ARM = 560;
    withT(g, PX, 980, sIn, 0, () => {
      cel(g, polyP([[-90, 0], [90, 0], [24, -(980 - PY) - 10], [-24, -(980 - PY) - 10]]), '#c6ccdd', '#7f88a6', { off: 14 });
      cel(g, rrP(-170, -20, 340, 40, 16), '#3b3f58', '#22243a', { off: 8 });
    });
    g.save(); g.translate(PX, PY); g.scale(sIn, sIn); g.rotate(-th);
    cel(g, rrP(-ARM - 40, -18, 2 * ARM + 80, 36, 16), C.yel, C.yelS, { off: 10, gloss: rrP(-ARM - 20, -14, 2 * ARM + 40, 8, 4) });
    for (const sd of [-1, 1]) { g.save(); g.translate(sd * ARM, 0); g.rotate(th);
      line(g, [[0, 0], [-190, 250]], 5, '#c6ccdd', 4); line(g, [[0, 0], [190, 250]], 5, '#c6ccdd', 4);
      cel(g, circP(0, 0, 16), '#c6ccdd', '#7f88a6', { lw: 5, off: 3, shadow: false });
      const key = sd < 0 ? (o.left ?? 'zed') : (o.right === undefined ? 'horse' : o.right);
      if (key) { const ik = pop(lt, sd < 0 ? .15 : .35, .3); if (ik > 0) withT(g, 0, 262, ik * (key === 'horse' ? 1.05 : 1.3), 0, () => ICON[key](g, 0, 0)); }
      const pan = P2(); pan.moveTo(-230, 250); pan.lineTo(230, 250); pan.quadraticCurveTo(205, 306, 0, 310); pan.quadraticCurveTo(-205, 306, -230, 250); pan.closePath(); cel(g, pan, '#c6ccdd', '#7f88a6', { off: 8 });
      g.restore(); }
    cel(g, circP(0, 0, 34), '#3b3f58', '#22243a', { off: 6, gloss: circP(-8, -8, 9) });
    g.restore();
    const ck = pop(lt, .25, .3); if (ck > 0) withT(g, 420, 250, ck, 0, () => odometer(g, 0, 0, v, Math.max(1, String(Math.floor(to)).length), unit, dec));
    if (hasR) { const rk2 = pop(lt, .45, .3); if (rk2 > 0) withT(g, 1520, 250, rk2, 0, () => tag(g, `${rk} ${unit}`, 0, 0, 60, { plate: '#6d3a1c' })); }
    if (o.badge !== false && lt > b + .05) { const bk = pop(lt, b + .05, .3); withT(g, 960, 300, bk, -.05, () => label(g, o.badge ?? '= 1 HORSE', 0, 0, 100, 'yellow')); }
  });
}
// ---- blood column cross-section ----
function arrowHead(g, x, y, d) { cel(g, polyP([[x - 20, y + d * 26], [x + 20, y + d * 26], [x, y - d * 4]]), C.white, C.whiteS, { lw: 5, off: 3, shadow: false }); }
function bloodColumn(lt, dur, o = {}) {
  const a = o.a ?? .8, b = o.b ?? 2.2;
  insert(lt, dur, o, ['#5a1240', '#6e1a50'], (g, lt) => {
    title(g, o.title ?? 'HEART → BRAIN', lt);
    const G = typeof o.g === 'number' ? o.g : lerp(o.g0 ?? 1, o.g1 ?? 10, sm((lt - a) / (b - a)));
    const gk = clamp((G - 1) / 9);
    const sIn = pop(lt, 0, .4); if (sIn <= 0) return;
    const beat = Math.max(0, Math.sin(lt * TAU * 1.6)) ** 3, fill = clamp(lerp(1.0, .34, Math.pow(gk, .8)) + beat * .05 * (1 - gk * .5));
    withT(g, 760, 600, sIn * .92, 0, () => {
      const body = P2(); body.moveTo(-170, 460); body.lineTo(-150, 180); body.quadraticCurveTo(-140, 90, -60, 70); body.lineTo(-40, -40);
      body.quadraticCurveTo(-150, -60, -140, -200); body.quadraticCurveTo(-120, -370, 20, -370); body.quadraticCurveTo(150, -360, 160, -230);
      body.lineTo(200, -160); body.lineTo(160, -140); body.quadraticCurveTo(170, -70, 100, -60); body.lineTo(60, -40); body.lineTo(70, 70);
      body.quadraticCurveTo(170, 90, 180, 200); body.lineTo(190, 460); body.closePath();
      cel(g, body, '#3e64e8', '#2a43b8', { off: 18, lw: 9 });
      g.save(); g.clip(body); g.globalAlpha = .18; g.strokeStyle = '#bfe6ff'; g.lineWidth = 3; for (let y = -380; y < 470; y += 26) { g.beginPath(); g.moveTo(-200, y); g.lineTo(220, y); g.stroke(); } g.restore();
      const tubeP = polyP([[10, 210], [14, 60], [0, -60], [4, -170]], false);
      g.lineCap = g.lineJoin = 'round'; g.lineWidth = 64; g.strokeStyle = C.ink; g.stroke(tubeP); g.lineWidth = 44; g.strokeStyle = '#2a1030'; g.stroke(tubeP);
      const yTop = 210 - 380 * fill;
      g.save(); g.beginPath(); g.rect(-100, yTop, 200, 420); g.clip(); g.lineWidth = 40; g.strokeStyle = C.red; g.stroke(tubeP);
        g.setLineDash([46, 110]); g.lineDashOffset = -lt * lerp(520, 160, gk); g.lineWidth = 30; g.strokeStyle = 'rgba(255,214,200,.75)'; g.stroke(tubeP); g.setLineDash([]);   // P1: pulsing wave climbing the vessel
        g.lineWidth = 12; g.strokeStyle = '#ff8a7a'; g.translate(-8, 0); g.stroke(tubeP); g.restore();
      for (let i = 0; i < 6; i++) { const ph = (lt * lerp(.9, .25, gk) + i / 6) % 1, y = 200 - ph * (200 - yTop); if (y < yTop + 12) continue;
        const x = y > 60 ? lerp(10, 14, (210 - y) / 150) : y > -60 ? lerp(14, 0, (60 - y) / 120) : 2, r = lerp(8, 15, gk);
        cel(g, ellP(x, y, r * .8, r), '#ff9a8a', C.red, { lw: 3, off: 2, shadow: false }); }
      const dim = fill < .7;
      brainIcon(g, 10, -250, .95, C.pink, dim ? 1 : 0);
      if (dim && Math.floor(lt * 4) % 2) label(g, '!', 150, -330, 100, 'red');
      heartIcon(g, 14, 250, 1.05, beat);
      const dx = -250; line(g, [[dx, 230], [dx, -210]], 6, C.white, 4); arrowHead(g, dx, -236, -1); arrowHead(g, dx, 256, 1);
      line(g, [[dx - 24, 256], [-50, 256]], 3, C.white, 2); line(g, [[dx - 24, -236], [-70, -236]], 3, C.white, 2);
      withT(g, dx - 62, 10, 1, -PI / 2, () => tag(g, '30 cm', 0, 0, 46));
    });
    const gk2 = pop(lt, .25, .35); if (gk2 > 0) { withT(g, 1380, 360, gk2 * .55, 0, () => gauge(g, 0, 0, 300, lerp(2, 9.6, (() => { const kk = clamp((lt - a) / (b - a)); return kk <= 0 ? 0 : spring(kk * 1.4, 12, 4); })()) + Math.sin(lt * TAU * 1.6) * .25 + (gk > .6 ? (hash(Math.floor(lt * 12)) - .5) * .2 : 0), 10, { step: 2 }));
      withT(g, 1380, 570, gk2, 0, () => label(g, 'PRESSURE', 0, 0, 54, 'white', { depth: .6 })); }
    const wk = pop(lt, .45, .35); if (wk > 0) withT(g, 1380, 820, wk, 0, () => {
      const n = 1 + Math.round(9 * gk), dp = P2(); dp.moveTo(-120, -150); dp.bezierCurveTo(-80, -90, -60, -60, -60, -30); dp.arc(-120, -30, 60, 0, PI); dp.bezierCurveTo(-180, -60, -160, -90, -120, -150); dp.closePath();
      cel(g, dp, C.red, C.redS, { off: 10, gloss: ellP(-140, -40, 12, 18, -.3) });
      label(g, `x${n}`, 70, -20, 110, n > 6 ? 'red' : 'yellow');
      smallText(g, 'BLOOD WEIGHT', -20, 82, 34, '#ffd0e0');
      if (gk > .6) { const dk = clamp((lt - (a + (b - a) * .75)) / .22); if (dk > 0) { g.save(); g.globalAlpha = clamp(dk * 4); withT(g, -120, lerp(-330, -146, easeIn(dk)), .62, 0, () => anvilIcon(g, 0, 0, 1)); g.restore(); } }
    });
  });
}
// ---- fact cards ----
function cardBody(g, lt, cx, col, head, drawIll, big, bigStyle, lineTxt, note, t0 = 0) {
  const k = pop(lt, t0, .36); if (k <= 0) return;
  withT(g, cx, 545, k, (1 - Math.min(1, (lt - t0) / .4)) * .1, () => {
    const w = 700, h = 760, p = rrP(-w / 2, -h / 2, w, h, 40);
    cel(g, p, C.cream, C.creamS, { off: 16, lw: 10 });
    g.save(); g.clip(p); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, 120); g.fillStyle = shadeOf(col); g.fillRect(-w / 2, -h / 2 + 100, w, 20); g.restore();
    g.lineWidth = 8; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-w / 2, -h / 2 + 120); g.lineTo(w / 2, -h / 2 + 120); g.stroke(); g.stroke(p);
    label(g, head, 0, -h / 2 + 62, 52, 'white', { depth: .5 });
    g.save(); const ill = rrP(-w / 2 + 26, -h / 2 + 142, w - 52, 250, 20); g.clip(ill); drawIll(); g.restore(); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(rrP(-w / 2 + 26, -h / 2 + 142, w - 52, 250, 20));
    const bk = pop(lt, t0 + .3, .3); if (bk > 0) withT(g, 0, 128, bk, 0, () => label(g, big, 0, 0, 170, bigStyle));
    const lk = ap(lt, t0 + .55, .3); if (lk > 0) { g.globalAlpha = lk; label(g, lineTxt, 0, 262, 64, 'white', { depth: .6 }); smallText(g, note, 0, 336, 30, '#6a4a40'); g.globalAlpha = 1; }
  });
}
function factCardDraw(g, lt, o, t0 = 0) {
  const lt2 = lt - t0;
  if ((o.kind || 'pilot') === 'pilot') cardBody(g, lt, o.cx ?? 960, C.blue, o.head || 'FIGHTER PILOT', () => {
      g.fillStyle = '#8fd4ff'; g.fillRect(-340, -240, 680, 270);
      for (let i = 0; i < 6; i++) { const xx = 340 - ((lt2 * 1400 + i * 237) % 900); line(g, [[xx, -220 + i * 42], [xx + 160, -220 + i * 42]], 6, '#ffffff', 0); }
      { const u = sm(lt2 / 3.2), jx = lerp(-150, 150, u) + Math.sin(lt * 3) * 10, jy = -105 + Math.sin(lt * 2.3) * 14;   // P1: jet flies across + banks
        withT(g, jx, jy, 1, Math.sin(lt * 1.9) * .1, () => jetIcon(g, 0, 0, .95)); }
      const tv = .5 + .5 * Math.sin(lt * 2.4); g.save(); g.beginPath(); g.rect(-360, -260, 720, 300); g.ellipse(0, -105, 340 - 90 * tv, 150 - 40 * tv, 0, 0, TAU); g.fillStyle = 'rgba(10,6,20,.6)'; g.fill('evenodd'); g.restore();
    }, o.big || '9G', 'red', o.line || '= SECONDS', o.note || 'with G-suit + training, then blackout', t0);
  else cardBody(g, lt, o.cx ?? 960, C.ora, o.head || 'JOHN STAPP, 1954', () => {
      g.fillStyle = '#ffd9a0'; g.fillRect(-360, -260, 720, 300); g.fillStyle = '#e9b06a'; g.fillRect(-360, -70, 720, 140);
      for (let i = 0; i < 4; i++) { const xx = 340 - ((lt2 * 1800 + i * 300) % 900); line(g, [[xx, -200 + i * 36], [xx + 200, -200 + i * 36]], 6, '#ffffff', 0); }
      sledIcon(g, (o.race ? lerp(-330, 170, easeOut(clamp(lt2 / 2.6))) : -10) + Math.sin(twos(lt) * 30) * 4, -110 + Math.sin(twos(lt) * 47) * 3, .9, lt);   // P1: o.race = sled races in
    }, o.big || '46G', 'yellow', o.line || '= 1 SECOND', o.note || 'rocket sled peak (1.4 s), not sustained', t0);
}
function factCard(lt, dur, o = {}) { insert(lt, dur, o, o.kind === 'stapp' ? ['#8a3414', '#a04018'] : [C.navy, '#232d86'], (g, lt) => factCardDraw(g, lt, o)); }
function gFacts(lt, dur, o = {}) {
  const t2 = o.t2 ?? 1.4, t3 = o.t3 ?? 3.0, t4 = o.t4 ?? 4.2;
  insert(lt, dur, o, [C.navy, '#232d86'], (g, lt) => {
    factCardDraw(g, lt, { kind: 'pilot', cx: 560 }, 0); factCardDraw(g, lt, { kind: 'stapp', cx: 1360 }, t2);
    if (lt > t3) { const k = ap(lt, t3, .22); g.save(); g.translate(lerp(-2100, 0, easeOut(k)), 0); g.rotate(-.03);
      cel(g, polyP([[-80, 870], [2000, 830], [2000, 990], [-80, 1030]]), '#1a1030', '#0d0818', { lw: 8, off: 0 });
      label(g, o.verdict || 'REAL LIFE: LIGHTS OUT', 960, 930, 88, 'red'); g.restore(); }
    if (lt > t4) { const k = clamp((lt - t4) / .1), s = k < 1 ? lerp(2.2, 1, easeIn(k)) : 1 - .05 * Math.exp(-(lt - t4 - .1) * 18) * Math.cos((lt - t4) * 40);
      g.globalAlpha = .55; g.fillStyle = C.ink; g.fillRect(-100, -100, 2120, 1280); g.globalAlpha = 1;
      withT(g, 960, 380, s, -.14, () => stampDraw(g, o.stamp || 'FANTASY', 0, 0, 210));
      if (lt > t4 + .35) { const k2 = pop(lt, t4 + .35, .3); withT(g, 960, 720, k2, .03, () => label(g, o.adapt || 'OUR FANTASY: ZED ADAPTS', 0, 0, 84, 'yellow')); } }
  });
}
function stampDraw(g, s, x, y, px) {   // flat rubber stamp (same look as text style 'stamp')
  const w = TX.measure(s, px) + px * .9, h = px * 1.4, RED = '#ff3a3a';
  g.save(); g.translate(x, y);
  g.save(); g.translate(10, 14); g.globalAlpha = .35; g.lineWidth = px * .16; g.strokeStyle = C.ink; g.stroke(rrP(-w / 2, -h / 2, w, h, px * .16)); g.restore();
  g.lineWidth = px * .13; g.strokeStyle = RED; g.stroke(rrP(-w / 2, -h / 2, w, h, px * .16)); g.lineWidth = px * .05; g.stroke(rrP(-w / 2 + px * .16, -h / 2 + px * .16, w - px * .32, h - px * .32, px * .1));
  g.font = `700 ${px}px ${TX.FONT}`; g.fontStretch = 'expanded'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText(s, 0, px * .06);
  g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  // distress: punch specks out of the stamp only (draw specks in the backdrop colour would be wrong) -> dark specks
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(28,36,112,.85)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc((hash(i * 3.3) - .5) * w, (hash(i * 7.1) - .5) * h, px * (.006 + .022 * hash(i * 1.9) ** 2), 0, TAU); g.fill(); } g.restore();
}
// ---- strength-over-time chart ----
function growthChart(lt, dur, o = {}) {
  const labels = o.labels || ['DAY 1', 'WEEK 1', 'MONTH 1', 'MONTH 6', 'YEAR 1'], a = o.a ?? .5, b = o.b ?? 3.2;
  const zedV = o.zed || [1, 1.4, 2.8, 6.2, 10], astV = o.astroV || [1, .96, .88, .8, .75], N = labels.length;
  insert(lt, dur, o, ['#0f5d62', '#137078'], (g, lt) => {
    title(g, o.title ?? 'STRENGTH OVER TIME', lt);
    const X0 = 330, X1 = 1640, Y0 = 860, Y1 = 290, vmax = 11.5;
    const xs = i => lerp(X0 + 70, X1 - 60, i / (N - 1)), ys = v => lerp(Y0, Y1, v / vmax);
    const ak = ap(lt, .1, .35); if (ak <= 0) return;
    cel(g, rrP(X0 - 130, Y1 - 70, X1 - X0 + 200, Y0 - Y1 + 190, 30), '#123e4a', '#0b2a33', { off: 0, lw: 8 });
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.14)'; for (let v = 2; v <= 10; v += 2) { g.beginPath(); g.moveTo(X0, ys(v)); g.lineTo(X0 + (X1 - X0) * ak, ys(v)); g.stroke(); smallText(g, `x${v}`, X0 - 36, ys(v), 28, 'rgba(255,255,255,.6)'); }
    line(g, [[X0, Y0], [X0 + (X1 - X0) * ak, Y0]], 8, C.white, 4); line(g, [[X0, Y0], [X0, Y0 - (Y0 - Y1 + 20) * ak]], 8, C.white, 4);
    labels.forEach((s, i) => { const lk = pop(lt, .2 + i * .08, .25); if (lk > 0) withT(g, xs(i), Y0 + 54, lk, 0, () => tag(g, s, 0, 0, 32)); });
    withT(g, X0 - 92, (Y0 + Y1) / 2, ak, -PI / 2, () => label(g, 'STRENGTH', 0, 0, 44, 'white', { depth: .5 }));
    const prog = o.progress ? clamp(o.progress(lt)) : sm((lt - a) / (b - a));
    const curve = vals => { const pts = []; const n = 80; for (let j = 0; j <= n; j++) { const u = j / n * (N - 1), i = Math.min(N - 2, Math.floor(u)), f = u - i;
      const p0 = vals[Math.max(0, i - 1)], p1 = vals[i], p2 = vals[i + 1], p3 = vals[Math.min(N - 1, i + 2)];
      const v = .5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
      pts.push([lerp(X0 + 70, X1 - 60, u / (N - 1)), ys(v)]); } return pts; };
    const cut = pts => pts.slice(0, Math.max(2, Math.round(prog * (pts.length - 1)) + 1));
    if (prog <= 0) return;
    const zp = cut(curve(zedV));
    g.save(); g.globalAlpha = .2; g.fillStyle = C.yel; g.beginPath(); g.moveTo(zp[0][0], Y0); zp.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(zp[zp.length - 1][0], Y0); g.closePath(); g.fill(); g.restore();
    let tipA = null;
    if (o.astro !== false) { const ap2 = cut(curve(astV)); g.setLineDash([30, 22]); line(g, ap2, 12, C.sky, 6); g.setLineDash([]); tipA = ap2[ap2.length - 1]; }
    line(g, zp, 18, C.yel, 7); const tip = zp[zp.length - 1];
    labels.forEach((s, i) => { if (prog * (N - 1) >= i - .001) { const dk = pop(lt, a + (b - a) * (i / (N - 1)), .25); withT(g, xs(i), ys(zedV[i]), dk, 0, () => cel(g, circP(0, 0, 16), C.white, C.whiteS, { lw: 6, off: 3 })); } });
    if (tipA) { withT(g, tipA[0] + 70, tipA[1] - 70 + Math.sin(lt * 2) * 6, .34, Math.sin(lt * 2) * .2, () => astronautIcon(g, 0, 60, 1));
      if (prog > .55) { const k = pop(lt, a + (b - a) * .55, .3); withT(g, tipA[0] - 180, tipA[1] - 50, k, 0, () => tag(g, 'ASTRONAUT 0G', 0, 0, 30, { plate: C.skyS })); } }
    withT(g, tip[0], tip[1] + 22, .5, Math.sin(lt * 7) * .06, () => zedIcon(g, 0, 0, 1, { muscle: prog, smile: true }));
    if (prog > .35) { const k = pop(lt, a + (b - a) * .35, .3); withT(g, tip[0] - 150, tip[1] - 110, k, 0, () => tag(g, 'ZED 10G', 0, 0, 30, { plate: C.oraS })); }
    if (prog >= 1) { const k = pop(lt, b, .3); withT(g, tip[0] - 250, tip[1] + 70, k, -.08, () => label(g, o.badge || 'x10', 0, 0, 120, 'yellow')); }
  });
}
// ---- Wolff's law: bone + muscle cross-sections ----
function wolff(lt, dur, o = {}) {
  const a = o.a ?? .6, b = o.b ?? 2.8;
  insert(lt, dur, o, ['#2a1a6e', '#352285'], (g, lt) => {
    title(g, o.title ?? "WOLFF'S LAW", lt);
    const k = o.k ? clamp(o.k(lt)) : sm((lt - a) / (b - a)), pump = Math.max(0, Math.sin(lt * TAU * 1.2)) ** 4;
    const ak = pop(lt, .2, .3);
    for (const cx of [620, 1300]) if (ak > 0) for (const dx of [-90, 0, 90]) withT(g, cx + dx, 232 + pump * 18, ak, 0, () => arrow(g, 0, -50, 0, 48, 32, C.red));
    if (ak > 0) withT(g, 960, 230, ak, 0, () => tag(g, '10G LOAD', 0, 0, 34, { plate: C.redS }));
    const bk = pop(lt, 0, .4); if (bk > 0) withT(g, 620, 545, bk, 0, () => {
      const R = lerp(150, 190, k), cort = lerp(26, 84, k), marrow = R - cort;
      cel(g, circP(0, 0, R + 16), '#ff9a8a', '#e0605a', { off: 10, lw: 8 });
      cel(g, circP(0, 0, R), '#fff7ea', '#e6d2b6', { off: 14, lw: 7, shadow: false });
      cel(g, circP(0, 0, marrow), '#ffb25a', '#f08a2e', { off: 10, lw: 6, shadow: false });
      g.save(); g.beginPath(); g.arc(0, 0, marrow, 0, TAU); g.clip();
      g.fillStyle = '#fff7ea'; g.fillRect(-R, -R, 2 * R, 2 * R);                                   // spongy bone: holes close up as k rises
      const st = 30, hr = lerp(13.5, 3.5, k);
      for (let yy = -R; yy <= R; yy += st * .87) for (let xx = -R; xx <= R; xx += st) { const ox = xx + ((Math.round(yy / (st * .87)) & 1) ? st / 2 : 0), j = hash(ox * 1.3 + yy * 7.1);
        g.beginPath(); g.ellipse(ox + (j - .5) * 8, yy, hr * (.8 + .4 * j), hr * (.7 + .4 * hash(j * 9)), j * 3, 0, TAU); g.fillStyle = '#ff9a4a'; g.fill(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); }
      g.restore(); g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.arc(0, 0, marrow, 0, TAU); g.stroke();
    });
    if (bk > 0) withT(g, 620, 820, bk, 0, () => label(g, 'BONE', 0, 0, 70, 'white'));
    const mk = pop(lt, .2, .4); if (mk > 0) withT(g, 1300, 545, mk, 0, () => {
      const R = lerp(160, 205, k), fs = lerp(1, 1.3, k);
      cel(g, circP(0, 0, R), '#ff8fa0', '#e25a74', { off: 14, lw: 8 });
      const fib = [[0, 0], [-62, -40], [62, -40], [-62, 40], [62, 40], [0, -84], [0, 84], [-118, 0], [118, 0], [-100, -96], [100, -96], [-100, 96], [100, 96]];
      g.save(); g.beginPath(); g.arc(0, 0, R - 5, 0, TAU); g.clip();
      fib.forEach(([fx, fy], i) => { const r = 33 * fs * (1 + .06 * hash(i)), X = fx * lerp(1, 1.18, k), Y = fy * lerp(1, 1.18, k); cel(g, circP(X, Y, r), C.red, C.redS, { lw: 5, off: 6, shadow: false, gloss: circP(X - r * .35, Y - r * .35, r * .22) }); });
      g.restore(); g.lineWidth = 8; g.strokeStyle = C.ink; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
    });
    if (mk > 0) withT(g, 1300, 820, mk, 0, () => label(g, 'MUSCLE', 0, 0, 70, 'white'));
    const ck = pop(lt, a, .3); if (ck > 0) withT(g, 960, 915, ck, 0, () => {
      label(g, `+${Math.round((o.bonePct ?? 400) * k)}% BONE DENSITY`, 0, 0, 62, 'green');
      if (o.fantasy !== false && k > .5) { const fk = pop(lt, a + (b - a) * .5, .25); withT(g, 0, 66, fk, -.03, () => tag(g, 'FANTASY (real: a few %)', 0, 0, 30, { plate: C.redS })); } });
  });
}
// ---- astronaut 0G vs Zed 10G ----
function astroVsZed(lt, dur, o = {}) {
  insert(lt, dur, o, ['#18205e', '#1f2a74'], (g, lt) => {
    g.save(); g.fillStyle = '#0d1240'; g.fill(polyP([[-1000, -400], [1010, -400], [910, 1480], [-1000, 1480]]));
    for (let i = 0; i < 46; i++) { const x = hash(i * 2.1) * 900, y = hash(i * 5.3) * 1080, r = 2 + 3 * hash(i); g.globalAlpha = .4 + .6 * Math.abs(Math.sin(lt * 2 + i)); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.globalAlpha = 1; const zr = polyP([[1010, -400], [3000, -400], [3000, 1480], [910, 1480]]); g.fillStyle = '#ff8a24'; g.fill(zr); g.clip(zr);
    g.fillStyle = '#ffa24a'; for (let i = 0; i < 9; i++) { g.save(); g.translate(1440, 640); g.rotate(i / 9 * TAU + lt * .1); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1600, 0, TAU / 18); g.closePath(); g.fill(); g.restore(); }
    g.restore();
    g.lineWidth = 14; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(1010 + 40, -400); g.lineTo(910 - 50, 1480); g.stroke();
    const hk = pop(lt, .05, .3); if (hk > 0) { withT(g, 470, 120, hk, -.03, () => label(g, '0G ASTRONAUT', 0, 0, 72, 'cyan')); withT(g, 1440, 120, hk, .03, () => label(g, '10G ZED', 0, 0, 72, 'yellow')); }
    const ik = pop(lt, .15, .35), k = sm((lt - .7) / 2.2);
    if (ik > 0) { withT(g, 220, 520 + Math.sin(lt * 1.8) * 22, ik * 1.1, Math.sin(lt * 1.1) * .25, () => astronautIcon(g, 0, 60, 1));
      withT(g, 1200, 900, ik * 1.3, 0, () => zedIcon(g, 0, 0, 1, { muscle: k, smile: true })); }
    const bar = (x, y, lab, v, col, up) => { const w = 300, h = 50; tag(g, lab, x, y - 56, 28, { align: 'left' });
      cel(g, rrP(x, y - h / 2, w, h, 24), '#2b2450', '#1b1638', { off: 6, lw: 6 }); if (v > .02) cel(g, rrP(x, y - h / 2, w * v, h, 24), col, shadeOf(col), { off: 8, lw: 6, shadow: false, gloss: rrP(x + 12, y - h / 2 + 7, Math.max(0, w * v - 24), 8, 4) });
      const ak = pop(lt, 1.0, .3); if (ak > 0) withT(g, x + w + 50, y + (up ? 0 : 0), ak, 0, () => up ? arrow(g, 0, 44, 0, -46, 30, C.grn) : arrow(g, 0, -44, 0, 46, 30, C.red)); };
    if (ik > 0) { bar(400, 420, 'BONE', lerp(.75, .55, k), C.white, false); bar(400, 590, 'MUSCLE', lerp(.75, .45, k), C.red, false);
      bar(1450, 420, 'BONE', lerp(.45, 1, k), C.white, true); bar(1450, 590, 'MUSCLE', lerp(.45, 1, k), C.red, true); }
    const nk = ap(lt, 1.2, .3); if (nk > 0) { g.globalAlpha = nk; smallText(g, '-1.5% bone / month', 560, 730, 36, '#bfe6ff'); smallText(g, 'up to -20% muscle', 560, 780, 36, '#bfe6ff');
      smallText(g, 'stronger every day', 1600, 730, 36, C.ink); smallText(g, '(our fantasy)', 1600, 780, 32, '#5a2010'); g.globalAlpha = 1; }
    const vk = pop(lt, .35, .3); if (vk > 0) withT(g, 960, 540 + (lt < 1 ? (Math.floor(lt * 12) % 2 ? 3 : -3) : 0), vk, -.1, () => {
      const p = P2(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 92 : 128, an = i / 24 * TAU; i ? p.lineTo(Math.cos(an) * r, Math.sin(an) * r) : p.moveTo(r, 0); } p.closePath();
      cel(g, p, C.red, C.redS, { off: 14, lw: 9 }); label(g, 'VS', 0, 4, 92, 'yellow'); });
  });
}
// ---- jump height comparison ----
function jumpCompare(lt, dur, o = {}) {
  insert(lt, dur, o, ['#2f8fe0', '#43a2ee'], (g, lt) => {
    title(g, o.title ?? 'ONE JUMP AT 1G', lt);
    const GY = 960, M = 112, RX = 420, HX = 1270, ZX0 = 770, ZX1 = 1000;   // ground y, px per metre
    for (let i = 0; i < 4; i++) { const x = (i * 640 + lt * 25) % 2400 - 300, y = 210 + (i % 2) * 40; cel(g, ellP(x, y, 120, 36), '#ffffff', '#cfe6ff', { lw: 6, off: 8, shadow: false }); }
    g.fillStyle = '#5fd35a'; g.fillRect(-1200, GY, 4300, 800); g.fillStyle = '#3fa63c'; g.fillRect(-1200, GY + 34, 4300, 800); g.lineWidth = 8; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-1200, GY); g.lineTo(3100, GY); g.stroke();
    const hk = pop(lt, .05, .4); if (hk > 0) withT(g, HX, GY, hk, 0, () => houseIcon(g, 0, 0, M * 5.4 / 600));
    const rk = ap(lt, .15, .4); if (rk > 0) { cel(g, rrP(RX - 30, GY - 6 * M * rk, 60, 6 * M * rk, 10), C.yel, C.yelS, { off: 8 });
      for (let m = 0; m <= 6; m++) { if (m * M > 6 * M * rk + 1) break; g.lineWidth = 5; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(RX - 30, GY - m * M); g.lineTo(RX + 6, GY - m * M); g.stroke(); smallText(g, `${m} m`, RX - 78, GY - m * M, 32, '#fff'); } }
    const ik = pop(lt, .3, .3); if (ik <= 0) return;
    g.save(); g.setLineDash([2, 26]); g.lineCap = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.9)';
    g.beginPath(); for (let i = 0; i <= 60; i++) { const f = i / 60; g.lineTo(lerp(ZX0, ZX1, f), GY - 4 * f * (1 - f) * 5 * M - 8); } g.stroke(); g.restore();
    for (const [hh, x1, s, pl] of [[.5, 720, '0.5 m', '#2b2450'], [5, 1180, '5 m', C.oraS]]) { const y = GY - hh * M; g.save(); g.setLineDash([22, 14]); line(g, [[RX + 30, y], [x1, y]], 5, '#fff', 3); g.restore(); withT(g, RX + 110, y - 38, ik, 0, () => tag(g, s, 0, 0, 44, { plate: pl })); }
    const jump = (per, H0) => { if (lt < .6) return { f: 0, h: 0, sq: 0 }; const u = ((lt - .6) % per + per) % per / per, air = .72;
      if (u < air) { const f = u / air; return { f, h: 4 * f * (1 - f) * H0, sq: 0 }; } return { f: 1, h: 0, sq: Math.sin((u - air) / (1 - air) * PI) }; };
    const j1 = jump(1.1, .5); withT(g, 620, GY - j1.h * M, ik * .86, 0, () => { g.scale(1 + .12 * j1.sq, 1 - .12 * j1.sq); humanIcon(g, 0, 0, 1, C.grey); });
    const j2 = jump(2.6, 5); withT(g, lerp(ZX0, ZX1, j2.f), GY - j2.h * M, ik * .64, (j2.f - .5) * (j2.h > 0 ? .5 : 0), () => { g.scale(1 + .12 * j2.sq, 1 - .12 * j2.sq); zedIcon(g, 0, 0, 1, { smile: true, muscle: .6 }); });
    withT(g, 620, GY + 60, ik, 0, () => tag(g, 'NORMAL', 0, 0, 34)); withT(g, ZX0 + 70, GY + 60, ik, 0, () => tag(g, 'ZED', 0, 0, 34, { plate: C.oraS }));
  }, { split: 1.22, focus: [920, 560] });
}
// ---- 1 m fall = 10 m ----
function fallRuler(lt, dur, o = {}) {
  insert(lt, dur, o, ['#3a2a8a', '#45339e'], (g, lt) => {
    title(g, o.title ?? 'A FALL AT 10G', lt);
    const GY = 970, M = 74, BX = 1240;
    g.fillStyle = '#241c50'; g.fillRect(-1200, GY, 4300, 800); g.lineWidth = 8; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-1200, GY); g.lineTo(3100, GY); g.stroke();
    const k1 = pop(lt, .1, .35); if (k1 > 0) withT(g, 620, GY, k1, 0, () => {
      cel(g, rrP(-50, -M, 100, M, 12), C.yel, C.yelS, { off: 6 }); zedIcon(g, 130, 0, 1.55 * M / 280, {});
      line(g, [[-90, 0], [-90, -M]], 5, '#fff', 3); label(g, '1 m', -100, -M - 80, 100, 'yellow'); });
    const hh = 10 * M * easeOut(ap(lt, .5, .6));
    if (hh > 1) withT(g, BX, GY, 1, 0, () => {
      cel(g, rrP(-150, -hh, 300, hh, 8), '#7fa0ff', '#4e6ad6', { off: 16 });
      for (let fl = 0; fl < Math.floor(hh / M); fl++) for (const wx of [-110, -24, 62]) cel(g, rrP(wx, -fl * M - 56, 48, 38, 4), C.yel, C.yelS, { lw: 4, off: 4, shadow: false });
      zedIcon(g, -210, 0, 1.55 * M / 280, {});
      if (hh > 9.9 * M) { const k = pop(lt, 1.1, .3); withT(g, -320, -hh + 70, k, 0, () => label(g, '10 m', 0, 0, 100, 'red')); } });
    const k3 = pop(lt, 1.25, .3); if (k3 > 0) withT(g, 830, 700, k3, -.04, () => label(g, '=', 0, 0, 200, 'white'));
  }, { split: 1.3, focus: [990, 560] });
}

MG = { gMeter, kgScale, bloodColumn, factCard, gFacts, growthChart, wolff, astroVsZed, jumpCompare, fallRuler, whip, wipe, insert,
  kit: { cel, line, arrow, label, tag, smallText, rrP, circP, ellP, polyP, withT, C, zedIcon, humanIcon, horseIcon, jetIcon, sledIcon, astronautIcon, houseIcon, heartIcon, brainIcon, anvilIcon, timerIcon, gauge, pizzaIcon, glassIcon, dogIcon, dumbbellIcon } };
return MG;
}
