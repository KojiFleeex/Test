// W06 PILOT — HUD helpers + custom MG boards (OWNER: W06 builder). make(S) -> {...}. All pure functions of their args.
//   sizeTag(lt, day, num, unit, o)    top-left slim "size ladder" tag: tiny ruler glyph + DAY n + big number + small unit.
//                                     o.from {num, unit} = count from (shrink), o.dur, o.k = ladder fill (height/1.75 m)
//   ruler(lt, base, top, label, o)    slim measuring line anchored in 3D (world base/top points), ticks + label at the top;
//                                     o.side 'left'|'right', o.col, o.dx px offset, o.dur
//   magnifier(lt, dur, at3D, lines, o) round magnifier lens pops in at the projected point, shows enlarged label text
//   ring(lt, at3D, o)                 soft expanding ring in screen space (midnight pulse; no strobe)
//   cubeSplit(lt, dur, o)             MG: cube -> 8 cubes (weight /8), face -> 4 squares (muscle /4), bars strength/kg x2
//   octave(lt, dur, o)                MG: waveform doubling 120 Hz -> 240 Hz + keyboard glissando + EXTRAPOLATION stamp
//   capacity(lt, dur, o)              MG: Zed 1.1 kg x4 = 4.4 kg capacity bar vs toaster 2 kg
//   hookCompare(lt, dur, o)           MG: Zed 1.4 cm = ant  |  Biscuit 28 cm (= 20 Zeds tall)
import getHud from '../hud.js';
export default function make(S) {
const core = S.core, hud = getHud(core), TX = S.fx.text, MG = S.fx.mg, K = MG.kit, C = K.C;
const { W, H } = hud; const PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = x => 1 - Math.pow(1 - cl(x), 3), ei = x => Math.pow(cl(x), 3);
const bo = (x, s = 2.2) => { x = cl(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const HF = TX.FONT || 'MGHead', LF = TX.LFONT || 'MGLabel';
const shadow = (g, b = 14) => { g.shadowColor = 'rgba(6,4,20,.55)'; g.shadowBlur = b; g.shadowOffsetY = 3; };
const fmt = (v, dec) => dec ? v.toFixed(dec) : String(Math.round(v));

// ---------------- size ladder tag ----------------
function sizeTag(lt, day, num, unit, o = {}) {
  const dur = o.dur ?? 1e9; if (!(lt >= 0 && lt <= dur)) return;
  hud.add(25, (g) => {
    const kin = o.noIn ? 1 : o.inDur != null ? Math.min(1, Math.max(0, lt / o.inDur)) : eo(lt / .45), kout = ei((lt - (dur - .3)) / .3);   /* R9: noIn = persistent HUD counter across cuts */ const a = kin * (1 - kout); if (a <= 0) return;
    const x0 = (o.at ? o.at[0] : .035) * W, y0 = (o.at ? o.at[1] : .075) * H;
    g.globalAlpha = a; g.translate(x0 - (o.inDur != null ? 0 : 30) * (1 - kin), y0);
    { /* R18: dark pill behind the whole counter (#1a1a2e @ 60 %, 12 px padding) */ let v0 = num; if (o.from != null) v0 = o.from + (num - o.from) * eo((lt - .25) / .8);
      const s0 = fmt(v0, o.dec ?? (num % 1 ? (num < 10 ? 2 : 1) : 0)); g.font = `860 78px ${HF}`; g.letterSpacing = '0px'; const w0 = g.measureText(s0).width; g.font = `700 48px ${HF}`; const wu = g.measureText(o.unitNow || unit).width;
      g.font = `800 50px ${LF}`; g.letterSpacing = '3px'; const wd = g.measureText(String(day).toUpperCase()).width; g.letterSpacing = '0px';
      const x1 = Math.max(30 + w0 + 10 + wu, 34 + wd) + 12, xL = -6 - 12, yT = -8 - 12, yB = 112 + 12; g.save(); g.fillStyle = 'rgba(26,26,46,.6)'; g.beginPath(); g.roundRect(xL, yT, x1 - xL, yB - yT, 28); g.fill(); g.restore(); }
    // ruler glyph: 1.75 m reference bar + current height fill
    const RH = 96, k = o.k ?? 1, kf = o.kFrom ?? k, kc = kf + (k - kf) * eo((lt - .25) / .7);
    shadow(g, 10); g.fillStyle = 'rgba(14,12,34,.55)'; g.beginPath(); g.roundRect(-6, -8, 12, RH + 16, 6); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-2, 0, 4, RH);
    g.fillStyle = o.col || C.yel; const hh = Math.max(2, RH * kc); g.fillRect(-2.5, RH - hh, 5, hh);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; for (const f of [1, .5, .25, .125]) { g.beginPath(); g.moveTo(5, RH - RH * f); g.lineTo(11, RH - RH * f); g.stroke(); }
    // text
    shadow(g); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.font = `800 50px ${LF}`; g.letterSpacing = "3px"; g.fillStyle = 'rgba(255,255,255,.95)'; g.fillText(String(day).toUpperCase(), 34, 32);   /* R10: DAY label cap height >= 28 px */
    let v = num; if (o.from != null) { const kc2 = eo((lt - .25) / .8); v = o.from + (num - o.from) * kc2; }
    const s = fmt(v, o.dec ?? (num % 1 ? (num < 10 ? 2 : 1) : 0));
    g.letterSpacing = '0px'; g.font = `860 78px ${HF}`; g.fillStyle = '#ffffff'; g.fillText(s, 30, 100); const w = g.measureText(s).width;
    g.font = `700 48px ${HF}`; { const ut = o.unitNow || unit; g.save(); g.shadowColor = 'transparent'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#141024'; g.strokeText(ut, 30 + w + 10, 100); g.restore(); g.fillStyle = o.col || C.yel; g.fillText(ut, 30 + w + 10, 100); }   /* R15: unit 62 % of the number, 2 px dark outline */
    if (false && o.note) { g.font = `600 20px ${LF}`; g.letterSpacing = '3px'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(o.note.toUpperCase(), 34, 132); }
  });
}
// ---------------- 3D-anchored ruler ----------------
function ruler(lt, base, top, label, o = {}) {
  const dur = o.dur ?? 1e9; if (!(lt >= 0 && lt <= dur)) return;
  hud.add(22, (g) => {
    const [bx, by, f1] = hud.project(base), [tx, ty, f2] = hud.project(top); if (!f1 || !f2) return;
    const kin = eo(lt / .5), kout = ei((lt - (dur - .3)) / .3), a = 1 - kout; if (a <= 0) return;
    const side = o.side === 'left' ? -1 : 1, dx = (o.dx ?? 34) * side, col = o.col || '#ffffff';
    const x = bx + dx, yT = by + (ty - by) * kin;
    g.globalAlpha = a; shadow(g, 8); g.strokeStyle = col; g.lineWidth = o.lw ?? 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, by); g.lineTo(x, yT); g.stroke();
    for (const yy of [by, yT]) { g.beginPath(); g.moveTo(x - 12, yy); g.lineTo(x + 12, yy); g.stroke(); }
    if (o.cap && kin > .6) { const [cx, cy, f3] = hud.project(o.cap); if (f3) { const k3 = eo((lt - .45) / .4); g.save(); g.lineWidth = o.lw ?? 3; g.setLineDash([14, 10]); g.strokeStyle = col;   /* R11: cap line at Zed's head height */
      g.beginPath(); g.moveTo(x - 16, cy); g.lineTo(x - 16 + (cx + 40 - (x - 16)) * k3, cy); g.stroke(); g.setLineDash([]); g.restore(); } }
    const n = o.ticks ?? 6; g.lineWidth = 1.5; for (let i = 1; i < n; i++) { const yy = by + (yT - by) * i / n; g.beginPath(); g.moveTo(x - 6, yy); g.lineTo(x + 6, yy); g.stroke(); }
    // dotted guide to the object top
    g.setLineDash([4, 6]); g.lineWidth = 1.5; g.globalAlpha = a * .7; g.beginPath(); g.moveTo(tx, yT); g.lineTo(x, yT); g.stroke(); g.setLineDash([]); g.globalAlpha = a;
    if (kin > .6) { const k2 = bo((lt - .3) / .35); const parts = String(label).split(' '); const big = parts[0], unit = parts.slice(1).join(' ');
      g.save(); g.translate(x + side * 18, yT - 6); g.scale(k2, k2); g.textAlign = side > 0 ? 'left' : 'right'; g.textBaseline = 'middle';
      const px = o.size || 56; g.font = `860 ${px}px ${HF}`; const w = g.measureText(big).width; g.font = `600 ${px * .55}px ${HF}`; const wu = g.measureText(unit).width;
      const sx = side > 0 ? 0 : -(w + wu + 8);
      g.font = `860 ${px}px ${HF}`; g.textAlign = 'left'; g.fillStyle = col; g.fillText(big, sx, 0); g.font = `600 ${px * .55}px ${HF}`; g.fillStyle = o.unitCol || C.yel; g.fillText(unit, sx + w + 8, px * .1);
      if (false && o.sub) { g.font = `700 ${px * .32}px ${LF}`; g.letterSpacing = '4px'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(o.sub.toUpperCase(), sx, px * .7); }
      g.restore(); }
  });
}
// ---------------- magnifier ----------------
function magnifier(lt, dur, at, lines, o = {}) {
  if (!(lt >= 0 && lt <= dur)) return;
  hud.add(24, (g) => {
    const [px, py, f] = hud.project(at); if (!f) return;
    const kin = bo(lt / .45), kout = ei((lt - (dur - .3)) / .3), s = kin * (1 - kout); if (s <= .01) return;
    const R = o.r || 190, cx = (o.at ? o.at[0] * W : px + (o.off ? o.off[0] : 260)), cy = (o.at ? o.at[1] * H : py + (o.off ? o.off[1] : -200));
    // leader from the object to the lens
    g.globalAlpha = cl(lt / .3) * (1 - kout); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.setLineDash([5, 7]); g.beginPath(); g.moveTo(px, py); g.lineTo(cx, cy); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(px, py, 7, 0, 7); g.fillStyle = '#fff'; g.fill();
    g.globalAlpha = 1; g.translate(cx, cy); g.scale(s, s); g.rotate((1 - cl(lt / .45)) * -.2);
    // handle
    shadow(g, 20); g.save(); g.rotate(.75); g.fillStyle = '#2a1a4a'; g.beginPath(); g.roundRect(-16, R - 4, 32, R * .75, 14); g.fill(); g.restore();
    g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowColor = 'transparent';
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
    g.fillStyle = '#fff6e8'; g.fillRect(-R, -R, 2 * R, 2 * R); g.fillStyle = 'rgba(40,20,60,.08)'; for (let i = -6; i < 6; i++) g.fillRect(-R, i * 26, 2 * R, 1);
    const scroll = (o.scroll ?? 30) * Math.max(0, lt - .3);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((ln, i) => { const y = -R * .45 + i * (o.lh || 62) - scroll * .3; const big = [].concat(o.hi ?? 1).includes(i);
      g.font = `${big ? 860 : 700} ${big ? 50 : (o.smallPx || 40)}px ${big ? HF : LF}`; g.letterSpacing = big ? '0px' : (o.smallPx ? '0px' : '2px');   /* R15: smallPx option */ g.fillStyle = big ? '#e8302a' : '#3a2a5a';
      const typed = big ? ln.slice(0, Math.floor(cl((lt - .35 - .4 * i) / .6) * ln.length)) : ln; g.fillText(typed, 0, y); });
    g.restore();
    g.lineWidth = 12; g.strokeStyle = '#2a1a4a'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, R - 8, 0, 7); g.stroke();
    g.globalAlpha = .35; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-R * .45, -R * .5, R * .28, R * .12, -.7, 0, 7); g.fill();
  });
}
// ---------------- soft ring ----------------
function ring(lt, at, o = {}) {
  const life = o.life || 1.1; if (!(lt >= 0 && lt <= life)) return;
  hud.add(18, (g) => { const [px, py, f] = hud.project(at); if (!f) return; const k = lt / life, R = (o.r || 1400) * eo(k);
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const rr = R * (1 - i * .12); if (rr <= 0) continue;
      g.globalAlpha = (1 - k) * (.55 - i * .15); g.lineWidth = (o.w || 26) * (1 - k * .6); g.strokeStyle = o.col || '#a8c8ff'; g.beginPath(); g.ellipse(px, py, rr, rr * (o.flat || .55), 0, 0, 7); g.stroke(); } });
}

// ---------------- MG: cube split ----------------
function iso(g, x, y, s, top, left, right) {   // isometric cube, (x,y) = bottom-front corner
  const dx = s * .87, dy = s * .5;
  const P = (pts) => K.polyP(pts);
  const T = P([[x, y - s], [x + dx, y - s - dy], [x, y - s - 2 * dy], [x - dx, y - s - dy]]), L = P([[x, y], [x, y - s], [x - dx, y - s - dy], [x - dx, y - dy]]), R = P([[x, y], [x + dx, y - dy], [x + dx, y - s - dy], [x, y - s]]);
  g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = C.ink;
  for (const [p, c] of [[L, left], [R, right], [T, top]]) { g.fillStyle = c; g.fill(p); g.stroke(p); }
}
function cubeSplit(lt, dur, o = {}) {
  MG.insert(lt, dur, Object.assign({ layout: 'split', side: 'right' }, o), ['#16205a', '#1d2a74'], (g, lt) => {
    const a1 = o.a1 ?? .5, a2 = o.a2 ?? 1.8, a3 = o.a3 ?? 3.2;   // face split, cube split, bars
    // headline
    const kt = eo((lt - .1) / .4); g.globalAlpha = kt; g.textAlign = 'center'; g.font = `860 166px ${LF}`; g.letterSpacing = '4px'; g.fillStyle = '#fff'; g.fillText('HALF THE SIZE', 960, 200);   /* R18: cap height >= 32 px at card width .3 */ g.globalAlpha = 1; g.letterSpacing = '0px';
    // left: face = muscle cross-section, 2x2 squares
    const fx0 = 560, fy0 = 560, S0 = 300, ks = eo((lt - a1) / .5), gap = 18 * ks;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const sz = S0 / 2, x = fx0 - S0 / 2 + i * (sz + gap) - gap / 2, y = fy0 - S0 / 2 + j * (sz + gap) - gap / 2;
      g.fillStyle = (i + j) % 2 ? C.pink : '#ff8fc4'; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, sz, sz, 10); g.fill(); g.stroke(); }
    if (ks > 0) { const k = bo((lt - a1 - .3) / .35); g.save(); g.translate(fx0, fy0 + S0 / 2 + 90); g.scale(k, k); g.textAlign = 'center'; g.font = `860 150px ${HF}`; g.fillStyle = C.pink; g.fillText('÷4', 0, 30);
      g.restore(); }
    // right: cube -> 8 cubes
    const cx = 1360, cy = 720, kc = eo((lt - a2) / .6), Sz = 260;
    if (kc <= 0) iso(g, cx, cy, Sz, '#7fe0d8', '#20c9bd', '#118a8e');
    else { const s = Sz / 2, sp = 26 * kc;
      const order = []; for (let z = 0; z < 2; z++) for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) order.push([x, y, z]);
      order.sort((A, B) => (B[0] + B[2]) - (A[0] + A[2]) || A[1] - B[1]);
      for (const [x, y, z] of order) { const u = s + sp, ox = (x - z) * u * .87, oy = -(x + z) * u * .5 - y * u; iso(g, cx + ox, cy + oy, s, '#7fe0d8', '#20c9bd', '#118a8e'); } }
    if (kc > 0) { const k = bo((lt - a2 - .3) / .35); g.save(); g.translate(cx, cy + 130); g.scale(k, k); g.textAlign = 'center'; g.font = `860 150px ${HF}`; g.fillStyle = C.teal; g.fillText('÷8', 0, 30);
      g.restore(); }
    // bottom banner: strength / weight = x2
    const kb = bo((lt - a3) / .4); if (kb > 0) { g.save(); g.translate(960, 960); g.scale(kb, kb); shadow(g, 18); g.fillStyle = 'rgba(10,8,30,.75)'; g.beginPath(); g.roundRect(-480, -82, 960, 156, 78); g.fill(); g.shadowColor = 'transparent';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 110px ${HF}`; g.fillStyle = '#fff'; g.fillText('¼ ÷ ⅛ =', -150, -4); g.font = `860 150px ${HF}`; g.fillStyle = C.yel; g.fillText('×2', 230, -4);
      g.restore(); }
  });
}
// ---------------- MG: octave ----------------
function octave(lt, dur, o = {}) {
  MG.insert(lt, dur, Object.assign({ layout: 'pip', corner: 'tr', pipScale: .44 }, o), ['#2a1a6e', '#352285'], (g, lt) => {
    const kf = eo((lt - .6) / 1.0), f = 1 + kf;   // frequency multiplier
    // waveform
    g.lineWidth = 10; g.lineCap = 'round'; g.strokeStyle = C.ink; const draw = (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let x = 0; x <= 1300; x += 6) { const y = 380 + Math.sin(x / 1300 * PI * 2 * 3 * f - lt * 9) * 110 * (1 - .15 * kf); x ? g.lineTo(310 + x, y) : g.moveTo(310 + x, y); } g.stroke(); };
    draw(C.ink, 18); draw(kf > .5 ? C.pink : C.teal, 9);
    // Hz counter
    g.textAlign = 'center'; const hz = Math.round(120 * f); g.font = `860 150px ${HF}`; g.fillStyle = '#fff'; g.fillText(String(hz), 880, 700); const w = g.measureText(String(hz)).width;
    g.font = `700 110px ${HF}`; g.fillStyle = C.yel; g.textAlign = 'left'; g.fillText('Hz', 880 + w / 2 + 14, 700);
    // keyboard + glissando dot
    const kx = 420, ky = 790, kw = 1080 / 15; for (let i = 0; i < 15; i++) { g.fillStyle = '#fff'; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.roundRect(kx + i * kw, ky, kw - 4, 170, 8); g.fill(); g.stroke(); }
    for (let i = 0; i < 14; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) { g.fillStyle = C.ink; g.fillRect(kx + (i + 1) * kw - kw * .3, ky, kw * .55, 100); }
    const ki = Math.min(14, Math.floor(kf * 7.999) + 0), dx = kx + (kf * 7) * kw + kw / 2; g.fillStyle = kf < 1 ? C.yel : C.pink; g.beginPath(); g.arc(dx, ky + 140, 18, 0, 7); g.fill();
    g.strokeStyle = C.yel; g.lineWidth = 4; g.beginPath(); g.moveTo(kx + kw / 2, ky - 30); g.quadraticCurveTo(kx + 4 * kw, ky - 120 * kf, dx, ky - 30); g.stroke();
    g.font = `860 128px ${LF}`; g.letterSpacing = '3px'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('+1 OCTAVE / DAY', 960, 200);
  });
}
// ---------------- MG: lift capacity ----------------
function capacity(lt, dur, o = {}) {
  MG.insert(lt, dur, Object.assign({ layout: 'pip', corner: 'tr', pipScale: .42 }, o), ['#0f5d62', '#137078'], (g, lt) => {
    /* R21: 4 Zed icons, 4 f apart (1.1 / 2.2 / 3.3 / 4.4 kg), ends on a big x4 - no running counter */
    g.textAlign = 'center'; g.font = `860 120px ${LF}`; g.letterSpacing = '3px'; g.fillStyle = '#fff'; g.fillText('HIS WEIGHT (kg)', 960, 150); g.letterSpacing = '0px';
    const xs = [170, 470, 770, 1070], t0 = .25, F = 1 / 30;   /* FULL: x4 gets its own slot at x 1600 (no overlap) */
    for (let i = 0; i < 4; i++) { const a = lt - (t0 + i * 4 * F); if (a < 0) continue; const k = bo(Math.min(1, a / (5 * F))), x = xs[i];
      K.withT(g, x, 560, k * .82, 0, () => { g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = 8;
        g.fillStyle = '#1f8a8a'; g.beginPath(); g.roundRect(-70, -10, 140, 170, 40); g.fill(); g.stroke();   // hoodie
        g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(-10, -260); g.lineTo(40, -300); g.lineTo(20, -230); g.lineTo(55, -240); g.lineTo(-5, -170); g.lineTo(10, -225); g.lineTo(-25, -215); g.closePath(); g.fill(); g.stroke();   // tuft
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, -100, 82, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();   // white bean head
        g.fillStyle = C.ink; g.beginPath(); g.arc(-26, -105, 10, 0, 7); g.arc(26, -105, 10, 0, 7); g.fill(); });
      g.globalAlpha = Math.min(1, a / (3 * F)); g.textAlign = 'center'; { const str = ((i + 1) * 1.1).toFixed(1); let fs = 220; g.font = `860 ${fs}px ${HF}`; const mw = g.measureText(str).width; if (mw > 255) { fs = Math.floor(fs * 255 / mw); g.font = `860 ${fs}px ${HF}`; } g.fillStyle = i === 3 ? C.yel : '#fff'; g.fillText(str, x, 960); } g.globalAlpha = 1; }
    const ax = lt - (t0 + 16 * F); if (ax > 0) { const k = bo(Math.min(1, ax / (6 * F))); K.withT(g, 1530, 600, k, -.08, () => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `860 360px ${HF}`; g.lineJoin = 'round'; g.lineWidth = 28; g.strokeStyle = C.ink; g.strokeText('×4', 0, 0); g.fillStyle = C.yel; g.fillText('×4', 0, 0); g.textBaseline = 'alphabetic'; }); }
    // R7: no EASY chip here (the EASY pop follows in the shot)
  });
}
// ---------------- MG: hook comparison ----------------
function hookCompare(lt, dur, o = {}) {
  MG.insert(lt, dur, Object.assign({ layout: 'pip', corner: 'tr', pipScale: .4 }, o), ['#3a2a8a', '#45339e'], (g, lt) => {
    const GY = 700; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, GY, 1920, 300); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(0, GY); g.lineTo(1920, GY); g.stroke();
    // ant + Zed (same height)
    g.textAlign = 'center'; g.font = `860 128px ${LF}`; g.letterSpacing = '0px'; g.fillStyle = '#fff'; g.fillText('ZED = 1 ANT', 480, 170); g.fillText('DOG = 20 ZEDS', 1440, 170);   /* R13: ~30 px caps on screen */ g.letterSpacing = '0px';   /* R12: titles from frame 0 */
    const k1 = bo((lt - 4 / 30) / .3); K.withT(g, 470, GY, k1 * 1.7, 0, () => {
      K.zedIcon(g, -70, 0, .9, {});
      g.fillStyle = '#2a1a14'; for (const [x, r] of [[60, 34], [120, 44], [190, 30]]) { g.beginPath(); g.ellipse(x, -70, r, r * .8, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#2a1a14'; g.lineWidth = 8; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(100 + i * 30, -60); g.lineTo(70 + i * 45, 0); g.stroke(); } g.beginPath(); g.moveTo(205, -90); g.quadraticCurveTo(240, -170, 270, -150); g.stroke(); });
    g.textAlign = 'center'; if (k1 > .5) { g.font = `860 160px ${HF}`; g.fillStyle = '#fff'; g.fillText('1.4', 420, GY + 160); g.font = `700 110px ${HF}`; g.fillStyle = C.yel; g.fillText('cm', 620, GY + 160);
}
    // Biscuit, 20 Zeds tall
    const k2 = bo((lt - 8 / 30) / .3); if (k2 > 0) { K.withT(g, 1540, GY + 40, k2, 0, () => {   /* R13: icon 12 px lower, clear of the label */
      K.dogIcon(g, 0, 0, 5.2);
      const hh = 120 * 5.2 / 20; for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? C.yel : '#fff'; g.fillRect(-420, -(i + 1) * hh, 30, hh - 3); } });
      g.font = `860 160px ${HF}`; g.fillStyle = '#fff'; g.fillText('28', 1300, GY + 160); g.font = `700 110px ${HF}`; g.fillStyle = C.yel; g.fillText('cm', 1480, GY + 160);
}
    g.save(); g.textAlign = 'center'; g.font = `860 128px ${LF}`; g.letterSpacing = '0px'; g.fillStyle = '#fff'; shadow(g, 8); g.fillText('ZED = 1 ANT', 480, 170); g.fillText('DOG = 20 ZEDS', 1440, 170); g.restore();   /* R13: ~30 px caps, drawn on top of the icons */
  });
}
return { sizeTag, ruler, magnifier, ring, cubeSplit, octave, capacity, hookCompare };
}
