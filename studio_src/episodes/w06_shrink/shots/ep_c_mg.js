// W06 FULL part B — MG cards for S18-S25 (OWNER: W06 builder). make(S) -> {...}. Pure functions of (lt, dur, o).
// Same house style as ep_b_mg.js: 1920x1080 board shown as 'card' (28-35 % width), title row y <= 200, content 260..1000.
//   extrap(lt,dur,o)   MAMMAL SIZE chart: human .. mouse .. shrew 4 cm, Zed 2.7 cm below the floor line + EXTRAPOLATION stamp (S18)
//   tension(lt,dur,o)  DROP 50 mg vs ZED 270 mg balance, then SURFACE TENSION ~1.6x pull arrows                       (S19)
//   eyes(lt,dur,o)     SPIDER: 8 sharp vs ZED: 2 blurry (split), EYE 24 mm -> 0.4 mm                                   (S20)
//   lungs(lt,dur,o)    LUNGS vs INSECT TUBES diagram + LUNGS: FANTASY tag                                              (S22)
//   hearing(lt,dur,o)  HEARING bars: adults to ~15 kHz, dog to 45 kHz, Zed's scream marker at 15 kHz                  (S23)
//   jump36(lt,dur,o)   JUMP 0.5 m = 36 ZEDS: stacked mini Zeds ruler                                                    (S24)
//   ladder(lt,dur,o)   size ladder 1.4 cm -> 7 mm -> ... -> 13 µm = ONE CELL (collapses)                                (S25)
export default function make(S) {
  const TX = S.fx.text, MG = S.fx.mg, K = MG.kit, C = K.C, PI = Math.PI, F = 1 / 30;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = x => 1 - Math.pow(1 - cl(x), 3);
  const bo = (x, s = 2.2) => { x = cl(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const HF = TX.FONT || 'MGHead', LF = TX.LFONT || 'MGLabel';
  const shadow = (g, b = 10) => { g.shadowColor = 'rgba(6,4,20,.55)'; g.shadowBlur = b; g.shadowOffsetY = 3; };
  const txt = (g, s, x, y, px, col = '#fff', align = 'center', font = HF, wt = 860) => { g.save(); g.font = `${wt} ${px}px ${font}`; g.textAlign = align; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = px * .09; g.strokeStyle = C.ink; g.strokeText(s, x, y); shadow(g, 8); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  const fit = (g, s, px, maxW, font = HF, wt = 860) => { g.font = `${wt} ${px}px ${font}`; const w = g.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
  const title = (g, s, y = 170) => { const px = fit(g, s, 130, 1760, LF, 800); txt(g, s, 960, y, px, '#fff', 'center', LF, 800); };
  const badge = (g, s, x, y, k, px = 220, col = C.yel, rot = -.06) => { if (k <= 0) return; K.withT(g, x, y, k, rot, () => txt(g, s, 0, px * .35, px, col)); };
  const stamp = (g, s, x, y, lt0, px = 150, rot = -.12) => { if (lt0 <= 0) return; const k = lt0 < 4 * F ? L(2.2, 1, eo(lt0 / (4 * F))) : 1; K.withT(g, x, y, k, rot, () => TX.stamp(g, s, 0, 0, px, 3)); };
  const L = (a, b, k) => a + (b - a) * k;
  const card = (o, def) => Object.assign({ layout: 'card', cardW: .32, trans: 'pop', noRot: true, zoom: .92 }, def, o);
  const floor = (g, y) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, 1920, 1080 - y); g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); };
  const blob = (g, x, y, rx, ry, col) => { g.save(); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  const drop = (g, x, y, r) => { g.save(); g.lineJoin = 'round'; g.fillStyle = '#8fdcff'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y - r * 1.7); g.bezierCurveTo(x + r * 1.1, y - r * .6, x + r, y + r, x, y + r); g.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * .6, x, y - r * 1.7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x - r * .35, y - r * .2, r * .18, r * .3, -.3, 0, 7); g.fill(); g.restore(); };
  const mouse = (g, x, y, s) => K.withT(g, x, y, s, 0, () => { blob(g, 0, -60, 110, 60, '#a9a3b8'); blob(g, 80, -110, 34, 30, '#c4bdd2'); g.fillStyle = C.ink; g.beginPath(); g.arc(112, -78, 8, 0, 7); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(-105, -50); g.quadraticCurveTo(-200, -20, -240, -60); g.stroke(); });

  // ---------------- extrapolation: mammal size chart ----------------
  function extrap(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .2] }), ['#4a2a6a', '#583478'], (g, lt) => {
      title(g, 'SMALLEST MAMMALS');
      const rows = [['MOUSE', '8 cm', 1.0, (x, y) => mouse(g, x, y, .9)], ['SHREW', '4 cm', .5, (x, y) => mouse(g, x, y, .5)]];
      rows.forEach(([n, v, w, ic], i) => { const a = lt - (.25 + i * 5 * F); if (a < 0) return; const k = eo(a / .3), y = 360 + i * 210;
        ic(300, y + 40); g.save(); g.fillStyle = C.teal; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(560, y - 50, 900 * w * k, 90, 20); g.fill(); g.stroke(); g.restore();
        txt(g, n, 600 + 900 * w * k + 30, y + 22, 90, '#fff', 'left', LF, 800); txt(g, v, 1830, y + 24, 100, C.yel, 'right'); });
      const yF = 760; g.save(); g.setLineDash([26, 16]); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(120, yF); g.lineTo(1800, yF); g.stroke(); g.restore();
      txt(g, 'REAL DATA ENDS', 1800, yF - 22, 60, '#fff', 'right', LF, 800);
      const a = lt - .7; if (a > 0) { const k = bo(a / .3); K.withT(g, 300, 990, k * .5, 0, () => K.zedIcon(g, 0, 0, 1, {})); g.save(); g.fillStyle = C.pink; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(560, 880, 900 * .34 * eo(a / .3), 90, 20); g.fill(); g.stroke(); g.restore();
        txt(g, 'ZED', 560 + 306 * eo(a / .3) + 30, 952, 90, '#fff', 'left', LF, 800); txt(g, '2.7 cm', 1830, 954, 100, C.yel, 'right'); }
      stamp(g, 'EXTRAPOLATION', 1000, 620, lt - (o.stampAt ?? 2.9), 150);
    });
  }
  // ---------------- surface tension: drop 50 mg vs Zed 270 mg ----------------
  function tension(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .2] }), ['#0f4f7a', '#145e8e'], (g, lt) => {
      title(g, 'WATER IS GLUE');
      const PX = 960, PY = 560, tip = .16 * bo((lt - .5) / .45, 2) * (1 - eo((lt - 1.4) / .5)), a = tip;   // Zed side heavier, then the film pulls it level
      g.save(); g.fillStyle = '#ff8a24'; g.strokeStyle = C.ink; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(PX - 70, 720); g.lineTo(PX + 70, 720); g.lineTo(PX, PY + 10); g.closePath(); g.fill(); g.stroke(); g.restore();
      K.withT(g, PX, PY, 1, a, () => { g.fillStyle = '#ffd23a'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-600, -24, 1200, 34, 12); g.fill(); g.stroke();
        drop(g, -430, -90, 60); K.zedIcon(g, 440, -24, .5, {}); });
      txt(g, 'DROP 50 mg', 480, 330, 96, '#fff', 'center', LF, 800); txt(g, 'ZED 270 mg', 1440, 330, 96, '#fff', 'center', LF, 800);
      const b = lt - 1.3; if (b > 0) { const k = eo(b / .35); g.save(); g.fillStyle = 'rgba(143,220,255,.35)'; g.strokeStyle = '#8fdcff'; g.lineWidth = 8; g.beginPath(); g.roundRect(380, 800, 1160, 70, 34); g.fill(); g.stroke(); g.restore();
        for (let i = 0; i < 5; i++) K.arrow(g, 520 + i * 220, 700 + 40 * k, 520 + i * 220, 800, 22, C.sky);
        txt(g, 'SURFACE TENSION ≈ 1.6×', 960, 1010, 92, C.yel); }
    });
  }
  // ---------------- eyes: spider sharp vs Zed blurry ----------------
  function eyes(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .2] }), ['#2a2a3a', '#343448'], (g, lt) => {
      title(g, 'EYES THAT SMALL?');
      g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(960, 250); g.lineTo(960, 1000); g.stroke();
      const sharp = (x, y, r) => { blob(g, x, y, r, r, '#1a1420'); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .25, 0, 7); g.fill(); };
      const k1 = bo((lt - .2) / .3); if (k1 > 0) K.withT(g, 480, 560, k1, 0, () => { [[-90, 0, 60], [90, 0, 60], [-190, 40, 38], [190, 40, 38], [-130, -110, 30], [130, -110, 30], [-220, -70, 26], [220, -70, 26]].forEach(([x, y, r]) => sharp(x, y, r)); });
      txt(g, 'SPIDER: 8 SHARP', 480, 860, 84, '#fff', 'center', LF, 800);
      const k2 = bo((lt - .6) / .3); if (k2 > 0) { g.save(); g.filter = `blur(${14 + 4 * Math.sin(lt * 3)}px)`; K.withT(g, 1440, 560, k2, 0, () => { blob(g, -110, 0, 85, 85, '#ffffff'); blob(g, 110, 0, 85, 85, '#ffffff'); blob(g, -100, 10, 40, 40, '#d23a2e'); blob(g, 100, 10, 40, 40, '#d23a2e'); }); g.restore(); }
      txt(g, 'ZED: 2 BLURRY', 1440, 860, 84, '#fff', 'center', LF, 800);
      if (lt > 1.1) { const k = bo((lt - 1.1) / (6 * F)); badge(g, 'EYE 24 mm → 0.4 mm', 960, 950, k * .75, 120); }
    });
  }
  // ---------------- lungs vs insect tubes ----------------
  function lungs(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .22] }), ['#6a1a3a', '#7a2246'], (g, lt) => {
      title(g, 'HOW TINY THINGS BREATHE');
      const k1 = bo((lt - .2) / .3); if (k1 > 0) K.withT(g, 480, 600, k1, 0, () => {   // lungs: two pink lobes + windpipe
        g.lineJoin = 'round'; g.fillStyle = '#ff8fb0'; g.strokeStyle = C.ink; g.lineWidth = 9; const br = 1 + .05 * Math.sin(lt * 5);
        for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 120, 40, 110 * br, 190 * br, sx * .15, 0, 7); g.fill(); g.stroke(); }
        g.fillStyle = '#ffd0dc'; g.fillRect(-18, -260, 36, 170); g.strokeRect(-18, -260, 36, 170); });
      txt(g, 'MAMMAL LUNGS', 480, 900, 80, '#fff', 'center', LF, 800);
      const k2 = bo((lt - .7) / .3); if (k2 > 0) K.withT(g, 1440, 600, k2, 0, () => {   // insect: segmented body + branching air tubes
        g.lineJoin = 'round'; for (let i = 0; i < 3; i++) blob(g, -150 + i * 150, 0, 85, 70, '#7ac060'); g.strokeStyle = '#ffffff'; g.lineWidth = 8;
        const p = eo((lt - .9) / .8); g.beginPath(); g.moveTo(-260, 0); g.lineTo(-260 + 520 * p, 0); g.stroke(); for (let i = 0; i < 6; i++) { const x = -230 + i * 90; if (x > -260 + 520 * p) break; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, -90); g.moveTo(x, 0); g.lineTo(x + 20, 90); g.stroke(); } });
      txt(g, 'INSECT TUBES', 1440, 900, 80, '#fff', 'center', LF, 800);
      if (lt > (o.stampAt ?? 1.6)) stamp(g, 'FANTASY', 520, 470, lt - (o.stampAt ?? 1.6), 120, -.15);
    });
  }
  // ---------------- hearing range ----------------
  function hearing(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .2] }), ['#1c2470', '#25307e'], (g, lt) => {
      title(g, 'WHO HEARS 15 kHz?');
      const X0 = 470, W = 1300, kx = v => X0 + W * v / 45;
      const bar = (y, v, col, lab, k) => { g.save(); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(X0, y - 60, W, 120, 26); g.fill(); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(X0, y - 60, Math.max(50, (kx(v) - X0) * k), 120, 26); g.fill(); g.stroke(); g.restore();
        txt(g, lab, X0 - 30, y + 36, 96, '#fff', 'right', LF, 800); if (k > .9) txt(g, v + ' kHz', Math.min(kx(v) + 24, 1760), y + 40, 100, '#fff', kx(v) + 24 > 1500 ? 'right' : 'left'); };
      bar(440, 15, C.grey, 'MOM', eo((lt - .2) / .5)); bar(720, 45, C.ora, 'DOG', eo((lt - .6) / .6));
      const a = lt - 1.2; if (a > 0) { const x = kx(15), k = eo(a / .25); g.save(); g.strokeStyle = C.pink; g.lineWidth = 12; g.setLineDash([24, 14]); g.beginPath(); g.moveTo(x, 320); g.lineTo(x, 320 + 620 * k); g.stroke(); g.restore();
        txt(g, 'ZED SCREAMS', x, 990, 80, C.pink, 'center', LF, 800); }
    });
  }
  // ---------------- jump 0.5 m = 36 Zeds ----------------
  function jump36(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.2, .22] }), ['#0f5d62', '#137078'], (g, lt) => {
      title(g, 'JUMP 0.5 m');
      const GY = 1000, H = 760, x = 520; floor(g, GY);
      const n = Math.min(36, Math.floor(eo(lt / (6 * F)) * 36.99)), tN = o.tN ?? 1.0;   /* full7: fully built in 6 f (the loop was commented out); '= 36 ZEDS' lands on the word */ for (let i = 0; i < n; i++) { const cx = 190 + (i % 9) * 105, cy = 430 + Math.floor(i / 9) * 160; g.save(); K.zedIcon(g, cx, cy + 60, .5, {}); g.restore(); }   /* full7: 36 Zeds as a 9x4 grid that fills the panel */
      if (lt > tN) { const k = bo((lt - tN) / (4 * F)); K.withT(g, 1480, 600, k, -.05, () => { txt(g, '= 36', 0, 0, 270, C.yel); txt(g, 'ZEDS', 0, 190, 160, '#fff', 'center', LF, 800); }); }
    });
  }
  // ---------------- size ladder down to one cell ----------------
  function ladder(lt, dur, o = {}) {
    MG.insert(lt, dur, card(o, { cardC: [.8, .22] }), ['#2a1a5a', '#33206a'], (g, lt) => {
      title(g, 'WHERE THIS ENDS');
      const rungs = [['DAY 7', '1.4 cm', 1.0], ['DAY 8', '7 mm', .5], ['DAY 10', '1.7 mm', .125], ['DAY 17', '13 µm', .0009]];
      rungs.forEach(([d, v, s], i) => { const a = lt - (.2 + i * (o.step ?? .55)); if (a < 0) return; const k = eo(a / .3), y = 330 + i * 175;
        txt(g, d, 330, y + 30, 90, '#fff', 'right', LF, 800); const r = Math.max(6, 80 * Math.sqrt(s)); K.withT(g, 520, y, k, 0, () => { if (i < 3) K.zedIcon(g, 0, 60, r / 80 * .4, {}); else { blob(g, 0, 0, 40, 32, '#7ae0a0'); blob(g, 6, -2, 14, 12, '#3a8a5a'); } });
        txt(g, v, 720, y + 34, 110, i === 3 ? C.yel : '#fff', 'left'); if (i === 3 && a > .25) badge(g, '= ONE CELL', 1440, y - 10, bo((a - .25) / (6 * F)), 130, C.grn); });
    });
  }
  return { extrap, tension, eyes, lungs, hearing, jump36, ladder };
}
