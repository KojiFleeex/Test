// text.js — on-screen callouts in the house style (OWNER: MG). Also reachable as S.fx.text (attached in fxlib.js).
// Look: chunky rounded bold (Fredoka 700 expanded, fonts/), thick dark ink outline (#150c08), 2-tone cel fill with a
// gloss rim, extruded 3D side + hard drop shadow, slight 3D tilt (real perspective: each callout is a textured plane
// in the HUD overlay, drawn after the whole post chain -> never blurred / outlined / graded).
//
// API  (all pure functions of their arguments; call every frame from a shot fn AFTER S.use(); nothing drawn outside 0..dur)
//   const TX = S.fx.text
//   TX.callout(str, lt, dur, o) -> { hit }    lt = local time (s) since the callout starts, dur = total life (s).
//        Entrance at lt=0, exit occupies the last o.outDur s. Returns hit = local time of the impact frame of the
//        entrance (slam/stamp/drop), use it for S.impact(T, tStart + hit) / S.flash / SFX ('bass_hit', 'thud_heavy').
//     str     text; '\n' = new line; inline colour: '1 m = {r:10 m}' (letters: y yellow, w white, r red, c cyan,
//             g green, p pink, o orange, k ink/dark).
//     o.style 'yellow' (default) | 'white' | 'red' | 'cyan' | 'green' | 'pink' | 'orange' | 'stamp' (red rubber stamp
//             box, distressed, no extrusion) | 'tag' (dark rounded label plate, white text — small info labels)
//     o.size  cap size in px at 1080p (default 150; labels ~70-90)
//     o.at    [u,v] screen fraction of the text centre (default [.5,.2])  |  o.px [x,y] in px
//     o.pinAt [u,v] with o.anchor: text sits at that screen spot, leader line runs to the 3D anchor
//     o.align 'center' (default) | 'left' | 'right': o.at/o.px is then the left / right edge of the text
//     o.clamp default true: TITLE-SAFE (P2) — scaled to fit + pushed inside a 5 % margin (entrance scale/tilt included); false = off
//     o.anchor world point (V3 or [x,y,z]) -> label anchored in 3D: placed at the projection + o.offset [dx,dy] px
//             (default [260,-170]) with an inked leader line + dot pointing at the anchor. o.leader false = no line.
//     o.in    'pop' (default: scale with overshoot) | 'slam' (falls from the camera, 3D tilt flattens, impact frame:
//             squash, shock ring, dust) | 'stamp' (rubber stamp thud, ink specks) | 'type' (typewriter on twos with
//             caret) | 'count' (number counter, see o.count) | 'drop' (falls in at 10 g, bounces) | 'whip' (smears in
//             from the side) | 'wiggle' (pop + permanent wiggle hold)
//     o.count {from, to, dur=1.1, delay=.12, dec=0, steps:[milestones] (stalls on each, hold frac .45)} — every '#' in str is replaced by the running value
//             (e.g. callout('# kg', lt, 3, {in:'count', count:{from:70, to:700}})). Ticks on twos, ends with a punch.
//     o.hold  'float' (default: slow bob + breathe) | 'wiggle' | 'shake' (on twos; danger) | 'pulse' | 'none'
//     o.out   'pop' (default) | 'drop' (falls out at 10 g, tumbles) | 'whip' | 'fade' | 'shrink' | 'none'
//     o.outDur default .28     o.tilt [rx, ry, rz] degrees (default [6,-12,-3]; [0,0,0] = flat)
//     o.sub   small second line under the main text (white, 42 % size), e.g. 'FANTASY'
//     o.cps   typewriter chars per second (default 16)     o.delay start delay (s) inside lt (default 0)
//     o.outline ink outline width multiplier (default 1; e.g. 1.6 for busy backgrounds)
//     o.plate plate colour for style 'tag'     o.seed speck pattern for style 'stamp'
//   TX.paint(g, str, x, y, px, style='yellow', {align:'center'|'left'|'right', depth=1, shadow=1, plate}) -> {w, h}
//        draws a flat (no tilt) callout on any 2D canvas context (mg.js uses it for every label so both match).
//   TX.measure(str, px) -> width in px.     TX.STYLES, TX.INK, TX.FONT for other modules.
// PRESETS (examples used in the script): TX.callout('10G', lt, 2.5, {in:'slam', style:'yellow', size:230})
//   TX.callout('# kg', lt, 3, {in:'count', count:{from:70,to:700}, style:'white'}) | 'DAY 1' {in:'type', at:[.03,.12], align:'left'}
//   '1 m fall = {r:10 m}' {in:'pop'} | 'FRAGILE' {style:'stamp', in:'stamp'} | '+ BONE DENSITY' {style:'green', in:'wiggle'}
//   'ZED  70 kg' {anchor: zedHead, style:'tag', size:56, offset:[330,60]}
import getHud from './hud.js';
const FONT = 'MGRound';
{ // load the fonts once (top-level await so they are ready before the first frame)
  const base = new URL('./fonts/', import.meta.url);
  const f1 = new FontFace(FONT, `url(${new URL('Fredoka-VF.ttf', base)})`, { weight: '300 700', stretch: '75% 125%' });
  const f2 = new FontFace('MGPunch', `url(${new URL('LilitaOne-Regular.ttf', base)})`);
  try { await Promise.all([f1.load(), f2.load()]); document.fonts.add(f1); document.fonts.add(f2); } catch (e) { console.error('font load', e); }
}
export const INK = '#150c08';
export const STYLES = {
  yellow: { fill: '#ffd83a', shade: '#ffaa14', hi: '#fff7c4', ext: '#b85a0c' },
  white:  { fill: '#ffffff', shade: '#d4ddf6', hi: '#ffffff', ext: '#6f7cab' },
  red:    { fill: '#ff4b3e', shade: '#dd1f2e', hi: '#ffb4a4', ext: '#7d0e1d' },
  cyan:   { fill: '#5cf2ff', shade: '#16c2e2', hi: '#dcffff', ext: '#0d5f86' },
  green:  { fill: '#8dff5c', shade: '#3fd03b', hi: '#e6ffd6', ext: '#1a7428' },
  pink:   { fill: '#ff7ccb', shade: '#ee45a6', hi: '#ffdaf0', ext: '#871d63' },
  orange: { fill: '#ffa22e', shade: '#ff7212', hi: '#ffe2b4', ext: '#9c3f08' },
  ink:    { fill: '#2a1c18', shade: '#150c08', hi: '#5a4038', ext: '#000000' },
};
const ALIAS = { y: 'yellow', w: 'white', r: 'red', c: 'cyan', g: 'green', p: 'pink', o: 'orange', k: 'ink' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const backOut = (x, s = 2.2) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const easeIn = x => { x = clamp(x); return x * x * x; };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const spring = (x, w = 16, z = 6) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(w * x);
const twos = t => Math.floor(t * 12 + 1e-6) / 12;
const font = px => `700 ${px}px ${FONT}`;

// ---------- layout: lines -> segments with style ----------
function parse(str, defStyle) {
  return String(str).split('\n').map(line => {
    const segs = []; const re = /\{([a-z]+):([^}]*)\}/g; let i = 0, m;
    while ((m = re.exec(line))) { if (m.index > i) segs.push({ t: line.slice(i, m.index), s: defStyle }); segs.push({ t: m[2], s: ALIAS[m[1]] || m[1] }); i = m.index + m[0].length; }
    if (i < line.length) segs.push({ t: line.slice(i), s: defStyle });
    return segs.flatMap(sg => sg.t.split(/(=)/).filter(x => x).map(x => ({ t: x, s: sg.s, eq: x === '=' })));
  });
}
function setFont(g, px) { g.font = font(px); g.fontStretch = 'expanded'; g.letterSpacing = `${Math.round(px * .02)}px`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2; }
export function measure(str, px, g0) {
  const g = g0 || MC; setFont(g, px);
  return Math.max(...parse(str, 'yellow').map(l => l.reduce((a, s) => a + g.measureText(s.t).width, 0)));
}
const MC = document.createElement('canvas').getContext('2d');
// metrics of a block: { lines:[{segs:[{t,s,x,w}], w}], w, h, lh, asc }
function layout(g, str, px, defStyle) {
  setFont(g, px); const lh = px * 1.08;
  const lines = parse(str, defStyle).map(segs => { let x = 0; const ss = segs.map(s => { const w = g.measureText(s.t).width; const o = { ...s, x, w }; x += w; return o; }); return { segs: ss, w: x }; });
  return { lines, w: Math.max(1, ...lines.map(l => l.w)), h: lh * lines.length, lh, asc: px * .74 };
}
// core painter. (x,y) = centre of the block. reveal = number of characters shown (typewriter), caret = bool.
function paintBlock(g, L, px, x, y, o = {}) {
  const align = o.align || 'center', depth = o.depth ?? 1, shadow = o.shadow ?? 1;
  const lw = px * .2 * (o.outline ?? 1), ext = px * .085 * depth, ex = ext * .28, ey = ext;
  setFont(g, px);
  const top = y - L.h / 2;
  let budget = o.reveal ?? 1e9; const items = [];
  L.lines.forEach((ln, li) => {
    const lx = align === 'center' ? x - ln.w / 2 : align === 'left' ? x : x - ln.w;
    const by = top + li * L.lh + L.lh / 2 + L.asc / 2;
    for (const s of ln.segs) { if (budget <= 0) break; const t = s.t.slice(0, budget); budget -= s.t.length; items.push({ t, x: lx + s.x, y: by, st: STYLES[s.s] || STYLES.yellow, full: t.length === s.t.length, eq: s.eq }); }
  });
  if (!items.length) return;
  const each = f => items.forEach(f);
  // '=' is rebuilt from two hyphens with a wider gap (+ thinner outline) so the thick ink does not fill its gap
  const mD = g.measureText('-'), mE = g.measureText('='), dashC = (mD.actualBoundingBoxAscent - mD.actualBoundingBoxDescent) / 2,
    eqC = (mE.actualBoundingBoxAscent - mE.actualBoundingBoxDescent) / 2, sxD = mE.width / Math.max(1, mD.width) * .95, dd = px * .17;
  const eqDo = (it, X, Y, f) => { if (!it.eq) return f(it.t, X, Y); const lw0 = g.lineWidth; g.lineWidth = lw0 * .72;
    for (const k of [-1, 1]) { g.save(); g.translate(X + mE.width / 2, Y - eqC + dashC + k * dd); g.scale(sxD, 1); f('-', -mD.width / 2, 0); g.restore(); } g.lineWidth = lw0; };
  const ST = (it, X, Y) => eqDo(it, X, Y, (t, x, y) => g.strokeText(t, x, y)), FT = (it, X, Y) => eqDo(it, X, Y, (t, x, y) => g.fillText(t, x, y));
  // 1 hard drop shadow
  if (shadow > 0) { g.save(); g.globalAlpha = .38 * shadow; g.fillStyle = g.strokeStyle = INK; g.lineWidth = lw;
    each(it => { ST(it, it.x + ex + px * .05, it.y + ey + px * .07); FT(it, it.x + ex + px * .05, it.y + ey + px * .07); }); g.restore(); }
  // 2 extrusion (ink envelope + side colour)
  if (depth > 0) {
    const n = Math.max(2, Math.ceil(ext / 2));
    g.strokeStyle = INK; g.lineWidth = lw;
    for (let i = n; i >= 1; i--) each(it => ST(it, it.x + ex * i / n, it.y + ey * i / n));
    for (let i = n; i >= 1; i--) each(it => { g.fillStyle = it.st.ext; FT(it, it.x + ex * i / n, it.y + ey * i / n); });
  }
  // 3 face: ink outline, gloss rim, 2-tone cel fill (hard terminator at 58 % of the cap height)
  g.strokeStyle = INK; g.lineWidth = lw; each(it => ST(it, it.x, it.y));
  each(it => { g.fillStyle = it.st.hi; FT(it, it.x, it.y); });
  each(it => { const gr = g.createLinearGradient(0, it.y - L.asc, 0, it.y); gr.addColorStop(0, it.st.fill); gr.addColorStop(.6, it.st.fill); gr.addColorStop(.6, it.st.shade); gr.addColorStop(1, it.st.shade);
    g.fillStyle = gr; FT(it, it.x, it.y + px * .045); });
  if (o.caret) { const it = items[items.length - 1]; const cx = it.x + g.measureText(it.t).width + px * .06;
    g.fillStyle = INK; g.fillRect(cx - lw * .5, it.y - px * .13 - lw * .5, px * .5 + lw, px * .13 + lw); g.fillStyle = it.st.fill; g.fillRect(cx, it.y - px * .13, px * .5, px * .13); }
}
export function paint(g, str, x, y, px, style = 'yellow', o = {}) {
  if (style === 'tag') return paintTag(g, str, x, y, px, o);
  const L = layout(g, str, px, style);
  const cx = o.align === 'left' ? x : o.align === 'right' ? x : x;
  g.save(); paintBlock(g, L, px, cx, y, o); g.restore(); return { w: L.w, h: L.h };
}
// dark rounded plate with white text (small labels, units, captions inside MG)
function paintTag(g, str, x, y, px, o = {}) {
  const L = layout(g, str, px, o.textStyle || 'white'); const pw = L.w + px * .9, ph = L.h + px * .45, r = ph * .42;
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - pw : x - pw / 2, y0 = y - ph / 2;
  g.save();
  rr(g, x0 + px * .08, y0 + px * .12, pw, ph, r); g.fillStyle = 'rgba(21,12,8,.4)'; g.fill();
  rr(g, x0, y0, pw, ph, r); g.fillStyle = o.plate || '#2b2450'; g.fill(); g.lineWidth = px * .14; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, x0, y0, pw, ph, r); g.clip(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x0, y0, pw, ph * .48); g.restore();
  paintBlock(g, L, px, x0 + pw / 2, y + px * .02, { depth: 0, shadow: 0, outline: .7, reveal: o.reveal });
  g.restore(); return { w: pw, h: ph };
}
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// rubber stamp: red text in a double-line box, distressed (deterministic specks)
function paintStamp(g, str, cx, cy, px, seed = 1) {
  const L = layout(g, str, px, 'red'); const pw = L.w + px * .9, ph = L.h + px * .5, x0 = cx - pw / 2, y0 = cy - ph / 2, RED = '#e3222c';
  g.save();
  g.lineWidth = px * .13; g.strokeStyle = RED; rr(g, x0, y0, pw, ph, px * .16); g.stroke();
  g.lineWidth = px * .05; rr(g, x0 + px * .16, y0 + px * .16, pw - px * .32, ph - px * .32, px * .1); g.stroke();
  setFont(g, px); g.fillStyle = RED;
  L.lines.forEach((ln, li) => { const by = y0 + px * .25 + li * L.lh + L.lh / 2 + L.asc / 2; let x = cx - ln.w / 2; for (const s of ln.segs) { g.fillText(s.t, x, by); x += s.w; } });
  // distress: punch out specks + scratches
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 160; i++) { const h1 = hash(seed * 31 + i), h2 = hash(seed * 17 + i * 3.7), h3 = hash(i * 9.1 + seed);
    g.globalAlpha = .55 + .45 * h3; g.beginPath(); g.arc(x0 + h1 * pw, y0 + h2 * ph, px * (.008 + .03 * h3 * h3), 0, 7); g.fill(); }
  g.lineWidth = px * .02; for (let i = 0; i < 9; i++) { const a = hash(i + seed * 5), b = hash(i * 2.3 + seed); g.globalAlpha = .7; g.beginPath(); g.moveTo(x0 + a * pw, y0 + b * ph); g.lineTo(x0 + a * pw + px * .5, y0 + b * ph + px * .12); g.stroke(); }
  g.restore();
  // ink splats outside the box
  g.save(); g.fillStyle = RED; for (let i = 0; i < 10; i++) { const a = hash(i * 4.1 + seed) * 6.283, d = .56 + .14 * hash(i * 7.7 + seed);
    g.globalAlpha = .85; g.beginPath(); g.arc(cx + Math.cos(a) * pw * d, cy + Math.sin(a) * ph * (d + .15), px * (.02 + .035 * hash(i * 1.3 + seed)), 0, 7); g.fill(); }
  g.restore(); return { w: pw, h: ph };
}

let TX = null;
export default function build(ctx) {
  if (TX) return TX;
  const core = ctx.core; const hud = getHud(core); const { W, H } = hud;
  const RES = 1.35;                                      // texture supersampling (headroom for scale-ups)

  function anim(lt, dur, o) {
    const inn = o.in || 'pop', out = o.out || 'pop', od = o.outDur ?? .28, d = o.delay || 0, a = lt - d;
    const tilt = o.tilt || [6, -12, -3];
    const r = { s: 1, sx: 1, sy: 1, rx: tilt[0], ry: tilt[1], rz: tilt[2], dx: 0, dy: 0, op: 1, reveal: undefined, caret: false, hit: null, value: null, fx: null };
    if (a < 0) { r.op = 0; return r; }
    // ---- entrance ----
    if (inn === 'pop' || inn === 'wiggle' || inn === 'count' || inn === 'type') {
      const k = clamp(a / .3); r.s = backOut(k, 2.6); r.rz += (1 - easeOut(clamp(a / .4))) * -14; r.sy *= 1 + .12 * Math.sin(clamp(a / .45) * Math.PI) * (1 - clamp(a / .45));
      if (inn === 'type') { r.s = 1; r.reveal = Math.floor(twos(a) * (o.cps || 16)) + 1; r.typeEnd = (o._len || 1) / (o.cps || 16); r.caret = a < r.typeEnd + .05 || (a < r.typeEnd + .7 && Math.floor((a - r.typeEnd) * 6) % 2 === 1); }
    } else if (inn === 'slam') {
      const T1 = .16; r.hit = d + T1;
      if (a < T1) { const k = easeIn(a / T1); r.s = 3.2 - 2.2 * k; r.rx = tilt[0] + 55 * (1 - k); r.op = clamp(a / .05); r.dy = -60 * (1 - k); }
      else { const b = a - T1; const sq = Math.exp(-b * 14) * Math.cos(b * 30); r.sy = 1 - .22 * sq; r.sx = 1 + .16 * sq; r.fx = { kind: 'slam', age: b }; }
    } else if (inn === 'stamp') {
      const T1 = .1; r.hit = d + T1;
      if (a < T1) { const k = easeIn(a / T1); r.s = 2.3 - 1.3 * k; r.op = clamp(a / .04); r.rz = tilt[2] - 6 * (1 - k); }
      else { const b = a - T1; r.s = 1 - .06 * Math.exp(-b * 18) * Math.cos(b * 40); r.fx = { kind: 'stamp', age: b }; }
      r.rx = 0; r.ry = 0;
    } else if (inn === 'drop') {
      const fall = .22; r.hit = d + fall;
      if (a < fall) { const k = a / fall; r.dy = -H * .7 * (1 - k * k); r.sy = 1.15; r.sx = .9; }
      else { const b = a - fall; r.dy = -Math.abs(Math.sin(b * 9)) * 90 * Math.exp(-b * 5); const sq = Math.exp(-b * 12); r.sy = 1 - .25 * sq; r.sx = 1 + .2 * sq; r.fx = { kind: 'slam', age: b, small: true }; }
    } else if (inn === 'whip') {
      const k = easeOut(clamp(a / .2)); r.dx = (1 - k) * W * .8; r.sx = 1 + 1.2 * (1 - k); r.rz += 8 * (1 - k); r.op = clamp(a / .05);
      const b = a - .2; if (b > 0) r.sx *= 1 - .12 * Math.exp(-b * 12) * Math.cos(b * 28);
    }
    // ---- counter ----
    if (o.count) { const c = o.count, cd = c.dur ?? 1.1, cdl = c.delay ?? .12; const k = clamp((twos(a) - cdl) / cd); let e = 1 - Math.pow(1 - k, 2.2);
      if (c.steps) { const st = c.steps, n = st.length - 1, u = k * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, hold = c.hold ?? .45;   // P1: stall on milestones
        const ff = f < hold ? 0 : (f - hold) / (1 - hold), ee = ff * ff * (3 - 2 * ff), v = k >= 1 ? st[n] : st[i] + (st[i + 1] - st[i]) * ee; e = (v - c.from) / ((c.to - c.from) || 1); }
      r.value = (c.from + (c.to - c.from) * e).toFixed(c.dec || 0);
      const b = a - cdl - cd; if (k > 0 && k < 1) r.s *= 1 + .035 * (Math.floor(a * 12) % 2 ? 1 : -1);
      if (b > 0) { r.s *= 1 + .22 * Math.exp(-b * 9) * Math.cos(b * 24); }
    }
    // ---- hold ----
    const hold = o.hold || (inn === 'wiggle' ? 'wiggle' : 'float');
    const ht = Math.max(0, a - .3);
    if (hold === 'float') { r.dy += Math.sin(ht * 2.2) * 5; r.rz += Math.sin(ht * 1.3) * 1.2; r.s *= 1 + .015 * Math.sin(ht * 2.6); }
    else if (hold === 'wiggle') { const q = twos(ht); r.rz += 5 * Math.sin(q * 11); r.sy *= 1 + .04 * Math.sin(q * 22); }
    else if (hold === 'shake') { const q = Math.floor(ht * 12); r.dx += (hash(q) - .5) * 10; r.dy += (hash(q + 9) - .5) * 10; r.rz += (hash(q + 4) - .5) * 3; }
    else if (hold === 'pulse') { r.s *= 1 + .06 * Math.max(0, Math.sin(ht * 7)); }
    // ---- exit ----
    const e0 = dur - od;
    if (lt > e0 && out !== 'none') { const k = clamp((lt - e0) / od);
      if (out === 'pop') { r.s *= k < .3 ? 1 + .15 * (k / .3) : 1.15 * (1 - easeIn((k - .3) / .7)); }
      else if (out === 'drop') { r.dy += k * k * H * 1.1; r.rz += k * 35; }
      else if (out === 'whip') { r.dx -= easeIn(k) * W; r.sx *= 1 + 1.5 * k; }
      else if (out === 'fade') r.op *= 1 - k;
      else if (out === 'shrink') r.s *= 1 - easeIn(k);
    }
    return r;
  }

  // impact decoration drawn on the HUD canvas (under the text): shock ring, ink streaks, dust puffs
  function impactFX(g, x, y, w, h, f, style) {
    const b = f.age, L = f.small ? .6 : 1; if (b > .45) return;
    const k = b / .45, st = STYLES[style] || STYLES.yellow;
    g.save(); g.translate(x, y + h * .25);
    // ring
    g.globalAlpha = 1 - k; g.lineWidth = 14 * (1 - k) + 2; g.strokeStyle = '#fff';
    g.beginPath(); g.ellipse(0, 0, (w * .55 + 260 * easeOut(k)) * L, (h * .35 + 70 * easeOut(k)) * L, 0, 0, 7); g.stroke();
    // radial ink streaks (on ones for 4 frames)
    if (b < .14) { g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + hash(i) * .3, r0 = (w * .5 + 40) * L, r1 = r0 + (120 + 90 * hash(i + 3)) * L;
      g.save(); g.scale(1, .55); g.beginPath(); const c = Math.cos(a), s = Math.sin(a), n = 10 * L;
      g.moveTo(c * r0 - s * n, s * r0 + c * n); g.lineTo(c * r1, s * r1); g.lineTo(c * r0 + s * n, s * r0 - c * n); g.closePath();
      g.fillStyle = i % 2 ? st.fill : '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); } }
    // dust: two merged toon clouds rolling out from the base (all ink outlines first, then the fills -> one silhouette)
    const puffs = [];
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) { const u = j / 3, e = easeOut(Math.min(1, b / .3));
      const r = (40 - 14 * u) * L * (1 - .6 * easeIn(k)) * Math.min(1, b / .04);
      puffs.push([side * (w * .3 + u * 70 * L + (90 + 60 * u) * L * e), h * .2 - 30 * L * u * e + 8 * (hash(j * 3 + side) - .5), r]); }
    g.globalAlpha = 1 - easeIn(k);
    g.fillStyle = INK; for (const [px, py, r] of puffs) { g.beginPath(); g.arc(px, py, r + 5, 0, 7); g.fill(); }
    g.fillStyle = '#f4ead8'; for (const [px, py, r] of puffs) { g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); }
    g.fillStyle = '#d6c6ac'; for (const [px, py, r] of puffs) { g.beginPath(); g.arc(px + r * .22, py + r * .3, r * .62, 0, 7); g.fill(); }
    g.restore();
  }
  function leader(g, x0, y0, x1, y1, k, style) {   // from label (x0,y0) to target (x1,y1), grown by k
    const st = STYLES[style] || STYLES.white, xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
    g.lineCap = 'round'; g.lineWidth = 18; g.strokeStyle = INK; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
    g.lineWidth = 8; g.strokeStyle = st.fill; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
    if (k >= 1) { g.beginPath(); g.arc(x1, y1, 15, 0, 7); g.fillStyle = st.fill; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x1 - 4, y1 - 4, 5, 0, 7); g.fillStyle = '#fff'; g.fill(); }
  }

  function callout(str, lt, dur, o = {}) {
    if (!(lt >= 0 && lt <= dur)) return { hit: null };
    const style = o.style || 'yellow', px = o.size || 150;
    o._len = String(str).replace(/\{[a-z]+:([^}]*)\}/g, '$1').length; const A = anim(lt, dur, o); if (A.op <= 0) return { hit: A.hit };
    const text = A.value != null ? String(str).replace(/#/g, A.value) : String(str);
    const res = RES * (A.s * Math.max(A.sx, A.sy) > 1.4 ? 1.3 : 1);
    hud.add(20, (g) => {
      // screen position
      let x, y, tx = null, ty = null;
      if (o.anchor) { const [ax, ay, front] = hud.project(o.anchor); if (!front) return 'plane'; const off = o.offset || [260, -170]; tx = ax; ty = ay; x = ax + off[0]; y = ay + off[1]; if (o.pinAt) { x = o.pinAt[0] * W; y = o.pinAt[1] * H; }   // P2: o.pinAt [u,v] = fixed screen spot, leader still hits the anchor
      }
      else if (o.px) { x = o.px[0]; y = o.px[1]; } else { const at = o.at || [.5, .2]; x = at[0] * W; y = at[1] * H; }
      // texture
      const p = hud.plane(); const tg = p.g; const fpx = px * res;
      let bw, bh, drawFn;
      if (style === 'stamp') { const L = layout(tg, text, fpx, 'red'); bw = L.w + fpx * 1.5; bh = L.h + fpx * 1.3; drawFn = () => paintStamp(tg, text, bw / 2, bh / 2, fpx, o.seed || 3); }
      else if (style === 'tag') { const L = layout(tg, text, fpx, 'white'); bw = L.w + fpx * 1.4; bh = L.h + fpx * 1.0; drawFn = () => paintTag(tg, text, bw / 2, bh / 2, fpx, { reveal: A.reveal, plate: o.plate }); }
      else { const L = layout(tg, text, fpx, style); const sub = o.sub ? layout(tg, o.sub, fpx * .42, 'white') : null;
        bw = Math.max(L.w, sub ? sub.w : 0) + fpx * .75; bh = L.h + (sub ? sub.h + fpx * .12 : 0) + fpx * .55;
        drawFn = () => { const cy = fpx * .2 + L.h / 2; paintBlock(tg, L, fpx, bw / 2 - fpx * .06, cy, { reveal: A.reveal, caret: A.caret && o.in === 'type', outline: o.outline });
          if (sub) paintBlock(tg, sub, fpx * .42, bw / 2 - fpx * .06, cy + L.h / 2 + fpx * .08 + sub.h / 2, { depth: .8 }); }; }
      const key = [text, style, fpx, A.reveal, A.caret, o.sub, o.seed, o.outline, o.plate].join('|');
      if (hud.prep(p, key, bw, bh)) drawFn();
      const w = bw / res, h = bh / res;
      // o.align: 'at' is the left / right edge of the text; keep the whole callout inside the frame (o.clamp false = off)
      const padX = px * .3, padY = px * .22;
      if (o.align === 'left') x += w / 2 - padX; else if (o.align === 'right') x -= w / 2 - padX;
      // P2 TITLE-SAFE: every callout (incl. entrance scale/squash + tilt) stays inside a 5 % margin. Too big -> scaled down to
      // fit, then the centre is clamped. o.clamp false = off (full-frame gags only).
      let fit = 1;
      if (o.clamp !== false) {
        const mX = W * .05, mY = H * .05, rz = Math.min(.6, Math.abs(A.rz || 0) * Math.PI / 180);
        const tw0 = Math.max(1, w - 2 * padX), th0 = Math.max(1, h - 2 * padY);
        const ex = s0 => (tw0 * Math.cos(rz) + th0 * Math.sin(rz)) * s0 * A.sx / 2, ey = s0 => (th0 * Math.cos(rz) + tw0 * Math.sin(rz)) * s0 * A.sy / 2;
        fit = Math.min(1, (W / 2 - mX) / Math.max(1e-3, ex(A.s)), (H / 2 - mY) / Math.max(1e-3, ey(A.s)));
        const hx = ex(A.s * fit), hy = ey(A.s * fit);
        x = clamp(x, mX + hx, W - mX - hx); y = clamp(y, mY + hy + Math.max(0, -A.dy) * 0, H - mY - hy);   // dx/dy = entrance slides, not clamped
      }
      x += A.dx; y += A.dy;
      hud.placePlane(p, x, y + (o.sub ? 0 : 0), bw, bh, { rx: A.rx, ry: A.ry, rz: A.rz, s: A.s * fit / res, sx: A.sx, sy: A.sy, opacity: A.op });
      // HUD extras (under the planes): impact fx + leader
      let drew = false;
      if (A.fx && A.fx.age <= .45) { impactFX(g, x, y, w * A.s, h * A.s, A.fx, style); drew = true; }
      if (tx != null && o.leader !== false) { const k = clamp((lt - (o.delay || 0) - .15) / .2);
        const dx = tx - x, dy = ty - y, hw = w * A.s * .42, hh = h * A.s * .38, sc = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6));
        if (k > 0 && Math.hypot(dx, dy) > Math.hypot(hw, hh)) { leader(g, x + dx * sc, y + dy * sc, tx, ty, easeOut(k), style); drew = true; } }
      return drew ? undefined : 'plane';
    });
    return { hit: A.hit };
  }
  TX = { callout, paint, measure, STYLES, INK, FONT, hud };
  return TX;
}
