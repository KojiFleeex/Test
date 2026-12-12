// text.js — on-screen callouts in the house style (OWNER: MG). Also reachable as S.fx.text (attached in fxlib.js).
// Look (P5): see the P5 LOOK note below. Each callout is a textured plane
// with a slight 3D tilt (real perspective)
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
// P5 LOOK (premium motion design): Outfit (heavy geometric sans, OFL) for callouts with weight contrast — numbers 860,
// words 760, units ('kg', 'm', 'G', '%', 'x') at 58 % size / 600 — Inter (OFL) small caps with tracking for tags, subs
// and MG labels. Thin tinted edge instead of the thick ink, subtle 2-4 px extrusion, soft blurred drop shadow, smooth
// vertical fill gradient. Entrances: per-letter stagger with a small overshoot (pop/count/wiggle), motion smear ghosts
// on fast moves (slam/whip/drop), clean fade-scale exits, count values in tabular figures, underline swipe on
// slam/count (o.accent true/false overrides). Tag = dark glass pill + colour dot; stamp = paper sticker, red double rule.
import getHud from './hud.js';
const FONT = 'MGHead', LFONT = 'MGLabel';
{ // load the fonts once (top-level await so they are ready before the first frame)
  const base = new URL('./fonts/', import.meta.url);
  const fs = [new FontFace(FONT, `url(${new URL('Outfit-VF.woff2', base)})`, { weight: '100 900' }),
    new FontFace(LFONT, `url(${new URL('Inter-VF.woff2', base)})`, { weight: '100 900' }),
    new FontFace('MGRound', `url(${new URL('Fredoka-VF.ttf', base)})`, { weight: '300 700', stretch: '75% 125%' })];
  try { await Promise.all(fs.map(f => f.load())); fs.forEach(f => document.fonts.add(f)); } catch (e) { console.error('font load', e); }
}
export const INK = '#150c08';
// fill / shade (bottom of the gradient) / hi (top) / ext (extrusion side) / edge (thin outline, tinted dark)
export const STYLES = {
  yellow: { fill: '#ffd447', shade: '#ffb21e', hi: '#fff3b8', ext: '#c46a0e', edge: '#2a1404' },
  white:  { fill: '#ffffff', shade: '#e4e9fb', hi: '#ffffff', ext: '#7d86b4', edge: '#171a36' },
  red:    { fill: '#ff5a4e', shade: '#f0303e', hi: '#ffb2a6', ext: '#8e1224', edge: '#2c0409' },
  cyan:   { fill: '#6ff1ff', shade: '#2fd0ec', hi: '#e2ffff', ext: '#126a90', edge: '#04202e' },
  green:  { fill: '#8cf56a', shade: '#4fd64a', hi: '#e8ffdc', ext: '#1d7a30', edge: '#06240c' },
  pink:   { fill: '#ff86cf', shade: '#f155ad', hi: '#ffe0f2', ext: '#8e2068', edge: '#2c0620' },
  orange: { fill: '#ffaa3c', shade: '#ff7f1e', hi: '#ffe4bc', ext: '#a2440a', edge: '#2c1002' },
  ink:    { fill: '#2a2036', shade: '#1a1424', hi: '#4a3e5a', ext: '#000000', edge: '#ffffff' },
};
const ALIAS = { y: 'yellow', w: 'white', r: 'red', c: 'cyan', g: 'green', p: 'pink', o: 'orange', k: 'ink' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const backOut = (x, s = 2.2) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const easeIn = x => { x = clamp(x); return x * x * x; };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const twos = t => Math.floor(t * 12 + 1e-6) / 12;
const mix = (hex, t, to = 255) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * t)); return `rgb(${c})`; };

// ---------- layout: lines -> segments (colour) -> tokens (role) -> glyphs ----------
const UNIT = /^(\s?)(kg|cm|mm|km|m|g|G|s|%)(?![A-Za-z])/;
function parse(str, defStyle) {
  return String(str).split('\n').map(line => {
    const segs = []; const re = /\{([a-z]+):([^}]*)\}/g; let i = 0, m;
    while ((m = re.exec(line))) { if (m.index > i) segs.push({ t: line.slice(i, m.index), s: defStyle }); segs.push({ t: m[2], s: ALIAS[m[1]] || m[1] }); i = m.index + m[0].length; }
    if (i < line.length) segs.push({ t: line.slice(i), s: defStyle });
    // tokens: '=' | numbers | units right after a number | 'x' right before a number | words
    const toks = [];
    for (const sg of segs) for (const part of sg.t.split(/(=|[+-]?\d[\d.,:]*)/).filter(x => x)) {
      if (part === '=') { toks.push({ t: '=', s: sg.s, role: 'eq' }); continue; }
      if (/\d/.test(part)) { const pv = toks[toks.length - 1];
        if (pv && pv.role === 'word' && /(^|\s)x$/.test(pv.t)) { pv.t = pv.t.slice(0, -1); toks.push({ t: '×', s: pv.s, role: 'times' }); if (!pv.t) toks.splice(toks.indexOf(pv), 1); }
        toks.push({ t: part, s: sg.s, role: 'num' }); continue; }
      const pv = toks[toks.length - 1], um = pv && pv.role === 'num' ? part.match(UNIT) : null, xm = pv && pv.role === 'num' ? part.match(/^x(?![A-Za-z])/) : null;
      if (xm) { toks.push({ t: '\u00d7', s: sg.s, role: 'times' }); const rest = part.slice(1); if (rest) toks.push({ t: rest, s: sg.s, role: 'word' }); }
      else if (um) { toks.push({ t: um[0], s: sg.s, role: 'unit' }); const rest = part.slice(um[0].length); if (rest) toks.push({ t: rest, s: sg.s, role: 'word' }); }
      else toks.push({ t: part, s: sg.s, role: 'word' });
    }
    return toks;
  });
}
// font per role. kind 'head' (callouts) | 'label' (tags: Inter small caps, tracked)
function roleFont(role, px, kind) {
  if (kind === 'label') {
    if (role === 'num') return { f: `800 ${px * .84}px ${LFONT}, ${FONT}, sans-serif`, ls: px * .02, sz: px * .84 };
    return { f: `650 ${px * .8}px ${LFONT}, ${FONT}, sans-serif`, ls: px * .075, sz: px * .8 };
  }
  if (role === 'num') return { f: `860 ${px}px ${FONT}, ${LFONT}, sans-serif`, ls: px * -.005, sz: px };
  if (role === 'times') return { f: `500 ${px * .78}px ${FONT}, ${LFONT}, sans-serif`, ls: 0, sz: px * .78 };
  if (role === 'unit') return { f: `600 ${px * .6}px ${FONT}, ${LFONT}, sans-serif`, ls: px * .02, sz: px * .58 };
  return { f: `760 ${px}px ${FONT}, ${LFONT}, sans-serif`, ls: px * .012, sz: px };
}
function setF(g, F) { g.font = F.f; g.letterSpacing = `${F.ls.toFixed(2)}px`; g.fontStretch = 'normal'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2; g.textAlign = 'left'; }
const MC = document.createElement('canvas').getContext('2d');
// metrics of a block: { lines:[{glyphs:[{ch,x,w,F,s,role}], w}], w, h, lh, asc, n }
function layout(g, str, px, defStyle, o = {}) {
  const kind = o.kind || 'head', lh = px * (kind === 'label' ? 1.2 : 1.04);
  let n = 0;
  const lines = parse(str, defStyle).map(toks => {
    let x = 0; const glyphs = [];
    toks.forEach((tk, ti) => {
      if (tk.role === 'eq') { const w = px * .66; glyphs.push({ ch: '=', x: x + px * .08, w, F: roleFont('word', px, kind), s: tk.s, role: 'eq', i: n++ }); x += w + px * .16; return; }
      const F = roleFont(tk.role, px, kind); setF(g, F);
      if (tk.role === 'unit' && ti > 0) x += /^\s/.test(tk.t) ? px * .07 : px * .03;
      const chars = [...tk.t];
      const dw = o.tnum && tk.role === 'num' ? Math.max(...'0123456789'.split('').map(d => g.measureText(d).width)) : 0;
      let cx = 0;
      chars.forEach((ch, ci) => {
        const w = g.measureText(ch).width;
        if (dw && /\d/.test(ch)) { glyphs.push({ ch, x: x + cx + (dw - w) / 2, w, F, s: tk.s, role: tk.role, i: n++ }); cx += dw; }
        else if (dw) { glyphs.push({ ch, x: x + cx, w, F, s: tk.s, role: tk.role, i: n++ }); cx += w; }
        else { const x0 = g.measureText(chars.slice(0, ci).join('')).width; glyphs.push({ ch, x: x + x0, w, F, s: tk.s, role: tk.role, i: n++ }); if (ci === chars.length - 1) cx = g.measureText(tk.t).width; }
      });
      x += cx;
      if (tk.role === 'times') x += px * .03;
    });
    if (o.track) glyphs.forEach((q, i) => { q.x += o.track * i; }); x += o.track ? o.track * Math.max(0, glyphs.length - 1) : 0;
    // trailing / leading spaces do not count for centring
    let w = x; const last = glyphs.filter(q => q.ch !== ' ').pop(); if (last) w = last.x + last.w;
    return { glyphs, w: Math.max(1, w) };
  });
  return { lines, w: Math.max(1, ...lines.map(l => l.w)), h: lh * lines.length, lh, asc: px * (kind === 'label' ? .58 : .7), n, px, kind };
}
export function measure(str, px, g0) { return layout(g0 || MC, str, px, 'yellow').w; }

// core painter. (x,y) = centre of the block. o.reveal = glyphs shown (typewriter), o.caret, o.ca(i) -> {s, dy, a} per-glyph anim
function paintBlock(g, L, px, x, y, o = {}) {
  const align = o.align || 'center', depth = o.depth ?? 1, shadow = o.shadow ?? 1;
  const lw = o.outline === 0 ? 0 : Math.max(1.2, px * .045 * (o.outline ?? 1)), ext = px * .038 * depth;
  const top = y - L.h / 2; let budget = o.reveal ?? 1e9; const items = [];
  L.lines.forEach((ln, li) => {
    const lx = align === 'center' ? x - ln.w / 2 : align === 'left' ? x : x - ln.w;
    const by = top + li * L.lh + L.lh / 2 + L.asc / 2;
    for (const q of ln.glyphs) { if (budget-- <= 0) break; if (q.ch === ' ') continue;
      const A = o.ca ? o.ca(q.i) : null; if (A && A.a <= .01) continue;
      items.push({ ...q, X: lx + q.x, Y: by, st: STYLES[q.s] || STYLES.yellow, A, col: o.color }); }
  });
  if (!items.length && !o.caret) return;
  // one glyph through a draw op, with its per-letter transform
  const glyph = (it, dx, dy, op) => {
    const A = it.A; g.save();
    if (A) { const cx = it.X + it.w / 2 + dx, cy = it.Y + dy; g.translate(cx, cy + (A.dy || 0) * px); if (A.r) g.rotate(A.r); g.scale(A.s, A.s); g.translate(-cx, -cy); g.globalAlpha *= clamp(A.a); }
    setF(g, it.F);
    if (it.role === 'eq') { const h = px * .085, gap = px * .12, cy = it.Y - L.asc * .44 + dy, x0 = it.X + dx;
      for (const k of [-1, 1]) { const p = new Path2D(); const yy = cy + k * gap - h / 2; p.roundRect(x0, yy, it.w, h, h / 2); op === 'f' ? g.fill(p) : g.stroke(p); } }
    else if (op === 'f') g.fillText(it.ch, it.X + dx, it.Y + dy); else g.strokeText(it.ch, it.X + dx, it.Y + dy);
    g.restore();
  };
  // 1 soft drop shadow (blurred, offset down)
  if (shadow > 0) { g.save(); g.shadowColor = `rgba(6,4,20,${.5 * shadow})`; g.shadowBlur = px * .2; g.shadowOffsetY = px * .07 + ext; g.shadowOffsetX = px * .015;
    for (const it of items) { g.fillStyle = g.strokeStyle = it.st.edge; g.lineWidth = lw || 1; if (lw) glyph(it, 0, 0, 's'); glyph(it, 0, 0, 'f'); } g.restore(); }
  // 2 subtle extrusion (edge envelope first, then the side colour)
  const n = depth > 0 ? Math.max(1, Math.ceil(ext / 1.4)) : 0, ex = ext * .18;
  if (n) { g.lineWidth = lw || 1; if (lw) for (const it of items) { g.strokeStyle = it.st.edge; for (let i = n; i >= 1; i--) glyph(it, ex * i / n, ext * i / n, 's'); }
    for (const it of items) { g.fillStyle = it.st.ext; for (let i = n; i >= 1; i--) glyph(it, ex * i / n, ext * i / n, 'f'); } }
  // 3 face: thin tinted edge + smooth vertical gradient
  if (lw) { g.lineWidth = lw; for (const it of items) { g.strokeStyle = it.st.edge; glyph(it, 0, 0, 's'); } }
  for (const it of items) { const st = it.st, gr = g.createLinearGradient(0, it.Y - L.asc * 1.02, 0, it.Y + px * .04);
    gr.addColorStop(0, st.hi); gr.addColorStop(.32, st.fill); gr.addColorStop(.7, st.fill); gr.addColorStop(1, st.shade); g.fillStyle = it.col || gr; glyph(it, 0, 0, 'f'); }
  // typewriter caret: thin bar
  if (o.caret) { const it = items[items.length - 1], st = it ? it.st : STYLES.yellow, cx = it ? it.X + it.w + px * .08 : x, cy = it ? it.Y : y + L.asc / 2;
    g.fillStyle = st.edge; g.fillRect(cx - 2, cy - L.asc - 2, px * .075 + 4, L.asc * 1.12 + 4); g.fillStyle = st.fill; g.fillRect(cx, cy - L.asc, px * .075, L.asc * 1.12); }
}
export function paint(g, str, x, y, px, style = 'yellow', o = {}) {
  if (style === 'tag') return paintTag(g, str, x, y, px, o);
  if (style === 'stamp') return paintStamp(g, str, x, y, px, o.seed || 3);
  const L = layout(g, str, px, style, { tnum: o.tnum });
  g.save(); paintBlock(g, L, px, x, y, o); g.restore(); return { w: L.w, h: L.h };
}
// ---- tag: dark glass pill, colour dot, Inter small caps with tracking ----
const tagSize = (L, px) => ({ pw: L.w + px * 1.55, ph: L.h + px * .5 });
function paintTag(g, str, x, y, px, o = {}) {
  const L = layout(g, str, px, o.textStyle || 'white', { kind: 'label' }); const { pw: pwF, ph } = tagSize(L, px), r = Math.min(ph / 2, px * .7);
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - pwF : x - pwF / 2, y0 = y - ph / 2;
  // P10: the pill grows with the typed text (no empty plate before the letters)
  let pw = pwF; if (o.reveal != null && !/[{\n]/.test(str) && o.reveal < str.length) { const Lr = layout(g, str.slice(0, Math.max(1, o.reveal)), px, o.textStyle || 'white', { kind: 'label' }); pw = Math.min(pwF, tagSize(Lr, px).pw + px * .25); }
  const acc = o.plate ? mix(o.plate, .28) : '#ffd447';
  g.save();
  const p = new Path2D(); p.roundRect(x0, y0, pw, ph, r);
  g.save(); g.shadowColor = 'rgba(4,3,16,.55)'; g.shadowBlur = px * .45; g.shadowOffsetY = px * .1; g.fillStyle = 'rgba(17,15,34,.9)'; g.fill(p); g.restore();
  g.save(); g.clip(p); const gr = g.createLinearGradient(0, y0, 0, y0 + ph); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(.5, 'rgba(255,255,255,.02)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(x0, y0, pw, ph); g.restore();
  g.lineWidth = Math.max(1, px * .035); g.strokeStyle = 'rgba(255,255,255,.2)'; g.stroke(p);
  // accent dot (+ halo)
  const dx = x0 + px * .55, dr = px * .13; g.fillStyle = acc; g.globalAlpha = .28; g.beginPath(); g.arc(dx, y, dr * 2, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(dx, y, dr, 0, 7); g.fill();
  paintBlock(g, L, px, x0 + px * .98 + L.w / 2, y + px * .01, { depth: 0, shadow: 0, outline: 0, reveal: o.reveal, ca: o.ca });
  g.restore(); return { w: pw, h: ph };
}
// ---- stamp: paper sticker with a red double rule, tracked heavy caps, fine grain ----
const stampSize = (L, px) => ({ pw: L.w + px * 1.05, ph: L.h + px * .62 });
function paintStamp(g, str, cx, cy, px, seed = 1) {
  const L = layout(g, String(str).toUpperCase(), px * .86, 'red', { track: px * .07 }); const { pw, ph } = stampSize(L, px), x0 = cx - pw / 2, y0 = cy - ph / 2, RED = '#e5283e';
  g.save();
  const p = new Path2D(); p.roundRect(x0, y0, pw, ph, px * .12);
  g.save(); g.shadowColor = 'rgba(6,4,20,.5)'; g.shadowBlur = px * .35; g.shadowOffsetY = px * .1; g.fillStyle = '#fff8f0'; g.fill(p); g.restore();
  g.lineWidth = px * .075; g.strokeStyle = RED; g.stroke(p);
  const ins = px * .15, p2 = new Path2D(); p2.roundRect(x0 + ins, y0 + ins, pw - 2 * ins, ph - 2 * ins, px * .06); g.lineWidth = px * .028; g.stroke(p2);
  paintBlock(g, L, px * .86, cx, cy + px * .015, { depth: 0, shadow: 0, outline: 0, color: RED });
  // fine grain: punch tiny specks (ink wear)
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 70; i++) { const h1 = hash(seed * 31 + i), h2 = hash(seed * 17 + i * 3.7), h3 = hash(i * 9.1 + seed);
    g.globalAlpha = .25 + .35 * h3; g.beginPath(); g.arc(x0 + h1 * pw, y0 + h2 * ph, px * (.006 + .014 * h3 * h3), 0, 7); g.fill(); }
  g.restore(); return { w: pw, h: ph };
}

let TX = null;
export default function build(ctx) {
  if (TX) return TX;
  const core = ctx.core; const hud = getHud(core); const { W, H } = hud;
  const RES = 1.35;                                      // texture supersampling (headroom for scale-ups)

  function anim(lt, dur, o) {
    const inn = o.in || 'pop', out = o.out || 'pop', od = o.outDur ?? .28, d = o.delay || 0, a = lt - d;
    const tilt = o.tilt || (o.style === 'tag' ? [0, -3, -1] : [3, -7, -2]);
    const r = { s: 1, sx: 1, sy: 1, rx: tilt[0], ry: tilt[1], rz: tilt[2], dx: 0, dy: 0, op: 1, reveal: undefined, caret: false, hit: null, value: null, fx: null, ca: null, blur: 0, acc: 1 };
    if (a < 0) { r.op = 0; return r; }
    // ---- entrance ----
    if (inn === 'pop' || inn === 'wiggle' || inn === 'count' || inn === 'type') {
      const k = clamp(a / .34); r.s = .9 + .1 * backOut(k, 1.8); r.op = clamp(a / .08); r.rz += (1 - easeOut(clamp(a / .45))) * -4;
      if (o.inQuick) { const q = clamp(a / (o.inQuick * 4 / 30)); r.s = .85 + .15 * backOut(q, 1.8); r.op = clamp(a / (2 / 30)); r.rz = tilt[2]; }   // full5: whole-word pop, fully in within 4 f
      else if (inn === 'type') { r.s = 1; r.op = 1; r.reveal = Math.floor(twos(a) * (o.cps || 16)) + 1; r.typeEnd = (o._len || 1) / (o.cps || 16); r.caret = a < r.typeEnd + .05 || (a < r.typeEnd + .7 && Math.floor((a - r.typeEnd) * 6) % 2 === 1); }
      else { const n = Math.max(1, o._len || 1), stg = Math.min(.04, .32 / n), D = .3; r.caEnd = n * stg + D;
        if (a < r.caEnd) { const aq = Math.round(a * 30) / 30; r.caKey = aq; r.ca = i => { const kc = clamp((aq - i * stg) / D); return { s: .35 + .65 * backOut(kc, 2.0), dy: (1 - easeOut(kc)) * .32, a: clamp(kc * 2.5), r: (1 - easeOut(kc)) * -.25 }; }; } }
    } else if (inn === 'slam') {
      const T1 = .16; r.hit = d + T1;
      if (a < T1) { const k = easeIn(a / T1); r.s = 2.6 - 1.6 * k; r.rx = tilt[0] + 30 * (1 - k); r.op = clamp(a / .05); r.dy = -50 * (1 - k); r.blur = 1; }
      else { const b = a - T1; const sq = Math.exp(-b * 15) * Math.cos(b * 30); r.sy = 1 - .13 * sq; r.sx = 1 + .09 * sq; r.fx = { kind: 'slam', age: b }; }
      r.acc = clamp((a - T1 - .04) / .3);
    } else if (inn === 'stamp') {
      const T1 = o.stampT ?? .1, S0 = o.stampFrom ?? 1.9; r.hit = d + T1;   /* R12: configurable slam scale/time */
      if (a < T1) { const k = easeIn(a / T1); r.s = S0 - (S0 - 1) * k; r.op = clamp(a / .04); r.rz = tilt[2] - 5 * (1 - k); r.blur = .6; }
      else { const b = a - T1; r.s = 1 - .045 * Math.exp(-b * 18) * Math.cos(b * 40); r.fx = { kind: 'stamp', age: b, small: true }; }
      r.rx = 0; r.ry = 0;
    } else if (inn === 'drop') {
      const fall = .22; r.hit = d + fall;
      if (a < fall) { const k = a / fall; r.dy = -H * .7 * (1 - k * k); r.sy = 1.08; r.sx = .95; r.blur = 1; }
      else { const b = a - fall; r.dy = -Math.abs(Math.sin(b * 9)) * 60 * Math.exp(-b * 6); const sq = Math.exp(-b * 12); r.sy = 1 - .14 * sq; r.sx = 1 + .1 * sq; r.fx = { kind: 'slam', age: b, small: true }; }
    } else if (inn === 'scale6') {   /* R18: clean 6 f scale-in .8 -> 1.05 -> 1, no smear / ghosts / per-letter stagger */
      const f = a * 30; r.s = f < 4 ? .8 + .25 * easeOut(f / 4) : f < 6 ? 1.05 - .05 * easeOut((f - 4) / 2) : 1; r.op = clamp(a / (2 / 30)); r.blur = 0;
    } else if (inn === 'whip') {
      const k = easeOut(clamp(a / .2)); r.dx = (1 - k) * W * .8; r.sx = 1 + .5 * (1 - k); r.rz += 5 * (1 - k); r.op = clamp(a / .05); if (a < .2) r.blur = 1;
      const b = a - .2; if (b > 0) r.sx *= 1 - .06 * Math.exp(-b * 12) * Math.cos(b * 28);
    }
    if (o.noBlur) r.blur = 0;   /* R19 */
    // ---- counter ----
    if (o.count) { const c = o.count, cd = c.dur ?? 1.1, cdl = c.delay ?? .12; const k = clamp((a - cdl) / cd); let e = 1 - Math.pow(1 - k, 2.2);
      if (c.steps) { const st = c.steps, n = st.length - 1, u = k * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, hold = c.hold ?? .45;   // P1: stall on milestones
        const ff = f < hold ? 0 : (f - hold) / (1 - hold), ee = ff * ff * (3 - 2 * ff), v = k >= 1 ? st[n] : st[i] + (st[i + 1] - st[i]) * ee; e = (v - c.from) / ((c.to - c.from) || 1); }
      r.value = (c.from + (c.to - c.from) * e).toFixed(c.dec || 0);
      const b = a - cdl - cd;
      if (b > 0) r.s *= 1 + .1 * Math.exp(-b * 9) * Math.cos(b * 24);
      r.acc = clamp((a - cdl - cd + .1) / .35);
    }
    // ---- hold ----
    const hold = o.hold || (inn === 'wiggle' ? 'wiggle' : 'float');
    const ht = Math.max(0, a - .3);
    if (hold === 'float') { r.dy += Math.sin(ht * 2.2) * 3; r.rz += Math.sin(ht * 1.3) * .6; r.s *= 1 + .008 * Math.sin(ht * 2.6); }
    else if (hold === 'wiggle') { const q = twos(ht); r.rz += 3 * Math.sin(q * 11); r.sy *= 1 + .025 * Math.sin(q * 22); }
    else if (hold === 'shake') { const q = Math.floor(ht * 12); r.dx += (hash(q) - .5) * 7; r.dy += (hash(q + 9) - .5) * 7; r.rz += (hash(q + 4) - .5) * 2; }
    else if (hold === 'pulse') { r.s *= 1 + .04 * Math.max(0, Math.sin(ht * 7)); }
    // ---- exit ----
    const e0 = dur - od;
    if (lt > e0 && out !== 'none') { const k = clamp((lt - e0) / od);
      if (out === 'pop') { r.s *= 1 - .14 * easeIn(k); r.op *= 1 - easeIn(Math.min(1, k * 1.15)); r.dy -= 14 * easeIn(k); }
      else if (out === 'drop') { r.dy += k * k * H * 1.1; r.rz += k * 25; r.blur = k > .2 ? 1 : 0; }
      else if (out === 'whip') { r.dx -= easeIn(k) * W; r.sx *= 1 + .6 * k; r.blur = k > .1 ? 1 : 0; }
      else if (out === 'fade') r.op *= 1 - k;
      else if (out === 'shrink') r.s *= 1 - easeIn(k);
    }
    return r;
  }

  // impact decoration on the HUD canvas (under the text): thin shock ring, light streaks, soft dust, sparkles
  function impactFX(g, x, y, w, h, f, style) {
    const b = f.age, L = f.small ? .6 : 1; if (b > .5) return;
    const k = b / .5, st = STYLES[style] || STYLES.yellow;
    g.save(); g.translate(x, y + h * .22);
    g.globalAlpha = (1 - k) * .9; g.lineWidth = 5 * (1 - k) + 1; g.strokeStyle = '#fff';
    g.beginPath(); g.ellipse(0, 0, (w * .5 + 240 * easeOut(k)) * L, (h * .3 + 60 * easeOut(k)) * L, 0, 0, 7); g.stroke();
    if (b < .2) { const kk = b / .2; g.lineCap = 'round';
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + hash(i) * .25, r0 = (w * .48 + 30 + 160 * easeOut(kk)) * L, r1 = r0 + (70 + 60 * hash(i + 3)) * L * (1 - kk);
        g.globalAlpha = 1 - kk; g.lineWidth = 3 + 2 * hash(i + 7); g.strokeStyle = i % 3 ? '#ffffff' : st.fill;
        g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * .5); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * .5); g.stroke(); } }
    // soft dust (no outlines)
    g.globalAlpha = .55 * (1 - easeIn(k));
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) { const u = j / 3, e = easeOut(Math.min(1, b / .3));
      const r = (34 - 12 * u) * L * (1 - .5 * easeIn(k)) * Math.min(1, b / .04);
      const px = side * (w * .3 + u * 60 * L + (80 + 60 * u) * L * e), py = h * .18 - 26 * L * u * e;
      const gr = g.createRadialGradient(px, py, 0, px, py, r * 1.4); gr.addColorStop(0, 'rgba(255,248,236,.95)'); gr.addColorStop(1, 'rgba(255,248,236,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 1.4, 0, 7); g.fill(); }
    // sparkles
    g.globalAlpha = 1 - k; g.fillStyle = st.hi;
    for (let i = 0; i < 6; i++) { const a = hash(i * 5.1) * 6.283, rr = (w * .45 + 40 + 180 * easeOut(k) * (.6 + .4 * hash(i))) * L, sx = Math.cos(a) * rr, sy = Math.sin(a) * rr * .45 - 30 * k, s = (10 + 8 * hash(i * 2)) * (1 - k) * L;
      g.beginPath(); g.moveTo(sx, sy - s); g.quadraticCurveTo(sx, sy, sx + s * .4, sy); g.quadraticCurveTo(sx, sy, sx, sy + s); g.quadraticCurveTo(sx, sy, sx - s * .4, sy); g.quadraticCurveTo(sx, sy, sx, sy - s); g.fill(); }
    g.restore();
  }
  function leader(g, x0, y0, x1, y1, k, style) {   // thin leader from label (x0,y0) to target (x1,y1), grown by k, clean end dots
    const st = STYLES[style] || STYLES.white, col = style === 'tag' || style === 'white' || style === 'stamp' ? '#ffffff' : st.fill, xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
    g.save(); g.lineCap = 'round'; g.shadowColor = 'rgba(4,3,16,.6)'; g.shadowBlur = 8; g.shadowOffsetY = 2;
    g.lineWidth = 3.5; g.strokeStyle = col; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x0, y0, 5, 0, 7); g.fill();
    if (k >= 1) { g.lineWidth = 3; g.beginPath(); g.arc(x1, y1, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(x1, y1, 5.5, 0, 7); g.fill(); }
    g.restore();
  }

  function callout(str, lt, dur, o = {}) {
    if (!(lt >= 0 && lt <= dur)) return { hit: null };
    const style = o.style || 'yellow', px = o.size || 150;
    o._len = String(str).replace(/\{[a-z]+:([^}]*)\}/g, '$1').length; const A = anim(lt, dur, o); if (A.op <= 0) return { hit: A.hit };
    const text = A.value != null ? String(str).replace(/#/g, A.value) : String(str);
    const res = RES * (A.s * Math.max(A.sx, A.sy) > 1.4 ? 1.3 : 1);
    const accentOn = o.accent ?? ((o.in === 'slam' || o.in === 'count') && style !== 'tag' && style !== 'stamp');
    const accK = accentOn ? Math.round(easeOut(A.acc) * 24) / 24 : 0;
    hud.add(20, (g) => {
      // screen position
      let x, y, tx = null, ty = null;
      if (o.anchor) { const [ax, ay, front] = hud.project(o.anchor); if (!front) return 'plane'; const off = o.offset || [260, -170]; tx = ax; ty = ay; x = ax + off[0]; y = ay + off[1]; if (o.pinAt) { x = o.pinAt[0] * W; y = o.pinAt[1] * H; }   // P2: o.pinAt [u,v] = fixed screen spot, leader still hits the anchor
      }
      else if (o.px) { x = o.px[0]; y = o.px[1]; } else { const at = o.at || [.5, .2]; x = at[0] * W; y = at[1] * H; }
      // texture
      const p = hud.plane(); const tg = p.g; const fpx = px * res;
      let bw, bh, drawFn;
      const ca = A.ca ? (i => A.ca(i)) : null;
      if (style === 'stamp') { const L = layout(tg, text.toUpperCase(), fpx * .86, 'red', { track: fpx * .07 }); const { pw, ph } = stampSize(L, fpx); bw = pw + fpx * .9; bh = ph + fpx * .9; drawFn = () => paintStamp(tg, text, bw / 2, bh / 2, fpx, o.seed || 3); }
      else if (style === 'tag') { const L = layout(tg, text, fpx, 'white', { kind: 'label' }); const { pw, ph } = tagSize(L, fpx); bw = pw + fpx * 1.0; bh = ph + fpx * 1.0; drawFn = () => paintTag(tg, text, bw / 2, bh / 2 - fpx * .08, fpx, { reveal: A.reveal, plate: o.plate, ca }); }
      else { const L = layout(tg, text, fpx, style, { tnum: !!o.count }); const sub = o.sub ? layout(tg, String(o.sub).toUpperCase(), fpx * .34, 'white', { kind: 'label' }) : null;
        const accH = accentOn ? fpx * .2 : 0;
        bw = Math.max(L.w, sub ? sub.w : 0) + fpx * .9; bh = L.h + (sub ? sub.h + fpx * .14 : 0) + accH + fpx * .7;
        drawFn = () => { const cy = fpx * .3 + L.h / 2;
          if (accentOn && accK > 0) { const ww = L.w * .62, x0 = bw / 2 - ww / 2, yb = cy + L.h / 2 + fpx * .04, hh = fpx * .065, st = STYLES[style] || STYLES.yellow, len = Math.max(hh, ww * accK);
            tg.save(); tg.shadowColor = 'rgba(6,4,20,.45)'; tg.shadowBlur = fpx * .12; tg.shadowOffsetY = fpx * .03; tg.fillStyle = st.fill; tg.beginPath(); tg.roundRect(x0, yb, len, hh, hh / 2); tg.fill(); tg.restore();
            tg.fillStyle = '#fff'; tg.beginPath(); tg.arc(x0 + len - hh / 2, yb + hh / 2, hh * .32, 0, 7); tg.fill(); }
          paintBlock(tg, L, fpx, bw / 2, cy, { reveal: A.reveal, caret: A.caret && o.in === 'type', outline: o.outline, ca });
          if (sub) paintBlock(tg, sub, fpx * .34, bw / 2, cy + L.h / 2 + accH + fpx * .1 + sub.h / 2, { depth: 0, shadow: .8, outline: .6 }); }; }
      const key = [text, style, fpx, A.reveal, A.caret, o.sub, o.seed, o.outline, o.plate, A.caKey, accK].join('|');
      if (hud.prep(p, key, bw, bh)) drawFn();
      const w = bw / res, h = bh / res;
      // o.align: 'at' is the left / right edge of the text; keep the whole callout inside the frame (o.clamp false = off)
      const padX = px * .45, padY = px * .35;
      if (o.align === 'left') x += w / 2 - padX; else if (o.align === 'right') x -= w / 2 - padX;
      // P2 TITLE-SAFE: every callout (incl. entrance scale/squash + tilt) stays inside a 5 % margin.
      let fit = 1;
      if (o.clamp !== false) {
        const mX = W * .05, mY = H * .05, rz = Math.min(.6, Math.abs(A.rz || 0) * Math.PI / 180);
        const tw0 = Math.max(1, w - 2 * padX), th0 = Math.max(1, h - 2 * padY);
        const ex = s0 => (tw0 * Math.cos(rz) + th0 * Math.sin(rz)) * s0 * A.sx / 2, ey = s0 => (th0 * Math.cos(rz) + tw0 * Math.sin(rz)) * s0 * A.sy / 2;
        fit = Math.min(1, (W / 2 - mX) / Math.max(1e-3, ex(A.s)), (H / 2 - mY) / Math.max(1e-3, ey(A.s)));
        const hx = ex(A.s * fit), hy = ey(A.s * fit);
        x = clamp(x, mX + hx, W - mX - hx); y = clamp(y, mY + hy, H - mY - hy);   // dx/dy = entrance slides, not clamped
      }
      x += A.dx; y += A.dy;
      hud.placePlane(p, x, y, bw, bh, { rx: A.rx, ry: A.ry, rz: A.rz, s: A.s * fit / res, sx: A.sx, sy: A.sy, opacity: A.op });
      let drew = false;
      // motion smear: ghosts of the texture back along the velocity (fast entrances / exits)
      if (A.blur > 0) { const B = anim(lt - 1 / 30, dur, o), vx = A.dx - B.dx, vy = A.dy - B.dy, vs = A.s - B.s;
        if (Math.hypot(vx, vy) > 4 || Math.abs(vs) > .02) { for (let j = 4; j >= 1; j--) { const f = j / 4 * .9, s = (A.s - vs * f) * fit, gw = w * s * A.sx, gh = h * s * A.sy;
            g.globalAlpha = A.op * .16 * A.blur * (1 - j / 5); g.drawImage(p.canvas, 0, 0, bw, bh, x - vx * f - gw / 2, y - vy * f - gh / 2, gw, gh); }
          g.globalAlpha = 1; drew = true; } }
      if (A.fx && A.fx.age <= .5 && !o.noHalo) { impactFX(g, x, y, w * A.s, h * A.s, A.fx, style); drew = true; }
      if (tx != null && o.leader !== false) { const k = clamp((lt - (o.delay || 0) - .15) / .22);
        const dx = tx - x, dy = ty - y, hw = w * A.s * .36, hh = h * A.s * .3, sc = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6));
        if (k > 0 && Math.hypot(dx, dy) > Math.hypot(hw, hh)) { g.globalAlpha = A.op; leader(g, x + dx * sc, y + dy * sc, tx, ty, easeOut(k), style); g.globalAlpha = 1; drew = true; } }
      return drew ? undefined : 'plane';
    });
    return { hit: A.hit };
  }
  TX = { callout, paint, measure, STYLES, INK, FONT, LFONT, hud, stamp: paintStamp, tag: paintTag };
  return TX;
}
