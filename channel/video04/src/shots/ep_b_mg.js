// W06 FULL part A — MG cards for S09-S17 (OWNER: W06 builder). make(S) -> {...}. Pure functions of (lt, dur, o).
// All boards are designed on 1920x1080 and shown as 'card' (28-35 % width) -> board font 160 = ~48 px on screen.
// Layout rule: title row y <= 200, content 260..1000, every element in its own slot (no overlaps).
//   seesaw(lt,dur,o)      CAT 4 kg vs ZED 137 g, plank tips, x29 badge in its own centre slot          (S09, line 17)
//   jump(lt,dur,o)        JUMP 0.5 m = 2.3 ZEDS: arc from the floor to a shelf, 2.3 ghost Zeds as ruler   (S11, line 20)
//   food(lt,dur,o)        FOOD PER GRAM gauge 1 -> 8, x8 readout                                         (S12, line 22)
//   biscuit(lt,dur,o)     BISCUIT 28 cm = 4.4 m (Zed-scale): dog vs Zed + human ghost                     (S13, line 25)
//   terminal(lt,dur,o)    TERMINAL SPEED: you 200 km/h vs Zed 50 km/h bars                                (S14, line 26)
//   shrew(lt,dur,o)       ZED 2 g = ETRUSCAN SHREW (balance)                                              (S15, line 28)
//   heart(lt,dur,o)       HEART 940 bpm counter + BREATHS 200/min, EXTRAPOLATION tag                      (S15, line 29)
//   berry(lt,dur,o)       x32 STRENGTH/WEIGHT: strawberry 15 g vs ZED LIFTS 67 g                          (S16, line 31)
export default function make(S) {
  const TX = S.fx.text, MG = S.fx.mg, K = MG.kit, C = K.C, PI = Math.PI;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = x => 1 - Math.pow(1 - cl(x), 3);
  const bo = (x, s = 2.2) => { x = cl(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const HF = TX.FONT || 'MGHead', LF = TX.LFONT || 'MGLabel', F = 1 / 30;
  const shadow = (g, b = 10) => { g.shadowColor = 'rgba(6,4,20,.55)'; g.shadowBlur = b; g.shadowOffsetY = 3; };
  const txt = (g, s, x, y, px, col = '#fff', align = 'center', font = HF, wt = 860) => { g.save(); g.font = `${wt} ${px}px ${font}`; g.letterSpacing = '0px'; g.textAlign = align; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = px * .09; g.strokeStyle = C.ink; g.strokeText(s, x, y); shadow(g, 8); g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  const fit = (g, s, px, maxW, font = HF, wt = 860) => { g.font = `${wt} ${px}px ${font}`; const w = g.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
  const title = (g, s, y = 170) => { const px = fit(g, s, 130, 1760, LF, 800); txt(g, s, 960, y, px, '#fff', 'center', LF, 800); };
  const badge = (g, s, x, y, k, px = 260, col = C.yel, rot = -.06) => { if (k <= 0) return; K.withT(g, x, y, k, rot, () => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `860 ${px}px ${HF}`;
    g.lineJoin = 'round'; g.lineWidth = px * .1; g.strokeStyle = C.ink; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0); g.textBaseline = 'alphabetic'; }); };
  const catIcon = (g, x, y, s = 1) => K.withT(g, x, y, s, 0, () => {   // sitting grey tabby, origin bottom centre, ~300 tall
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = C.ink;
    g.fillStyle = '#c0c4d2'; g.beginPath(); g.ellipse(0, -95, 92, 100, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(70, -20); g.quadraticCurveTo(190, -40, 150, -170); g.lineWidth = 22; g.stroke(); g.lineWidth = 14; g.strokeStyle = '#c0c4d2'; g.stroke(); g.strokeStyle = C.ink; g.lineWidth = 7;
    g.fillStyle = '#4a4e5e'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 30, -250); g.lineTo(sx * 70, -300); g.lineTo(sx * 74, -230); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#c0c4d2'; g.beginPath(); g.ellipse(0, -225, 78, 64, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#4a4e62'; for (const xx of [-40, 0, 40]) { g.fillRect(xx - 7, -150, 14, 60); }
    g.fillStyle = '#d8ff4a'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 30, -232, 17, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.ink; g.fillRect(sx * 30 - 3, -248, 6, 32); g.fillStyle = '#d8ff4a'; }
    g.fillStyle = '#d87a8c'; g.beginPath(); g.moveTo(-9, -206); g.lineTo(9, -206); g.lineTo(0, -196); g.closePath(); g.fill(); });
  const shrewIcon = (g, x, y, s = 1) => K.withT(g, x, y, s, 0, () => {   // Etruscan shrew side view, origin bottom centre, faces right, ~120 tall
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = C.ink;
    g.beginPath(); g.moveTo(-120, -40); g.quadraticCurveTo(-210, -30, -250, -10); g.lineWidth = 12; g.stroke(); g.lineWidth = 7;
    g.fillStyle = '#8a6a5a'; g.beginPath(); g.ellipse(-20, -60, 120, 62, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(70, -95); g.quadraticCurveTo(170, -70, 190, -48); g.quadraticCurveTo(150, -30, 70, -25); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e89aa8'; g.beginPath(); g.arc(192, -48, 10, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(50, -112, 26, 22, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = C.ink; g.beginPath(); g.arc(110, -72, 8, 0, 7); g.fill(); for (const xx of [-80, 40]) g.fillRect(xx, -12, 16, 14); });
  const berryIcon = (g, x, y, s = 1) => K.withT(g, x, y, s, 0, () => {   // origin bottom centre, ~260 tall
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = C.ink; g.fillStyle = '#e8303a';
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-150, -90, -120, -230, 0, -220); g.bezierCurveTo(120, -230, 150, -90, 0, 0); g.fill(); g.stroke();
    g.fillStyle = '#ffe680'; for (let i = 0; i < 14; i++) { const a = (i * 2.4) % 6.28, r = 30 + (i * 37) % 60; g.beginPath(); g.ellipse(Math.cos(a) * r * .9, -110 + Math.sin(a) * r * .8, 5, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#3f9a3a'; for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .5; g.beginPath(); g.moveTo(0, -222); g.lineTo(Math.cos(a) * 80, -222 + Math.sin(a) * 40 - 10); g.lineTo(Math.cos(a + .2) * 30, -232); g.closePath(); g.fill(); g.stroke(); } });

  // ---------------- see-saw: CAT 4 kg vs ZED 137 g ----------------
  function seesaw(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.8, .2], trans: 'pop', noRot: true, zoom: .92 }, o), ['#5a3a8a', '#6a45a0'], (g, lt) => {
      txt(g, 'CAT', 420, 170, 120, '#fff', 'center', LF, 800); txt(g, 'ZED', 1500, 170, 120, '#fff', 'center', LF, 800);
      txt(g, '4 kg', 420, 320, 180, C.yel); txt(g, '137 g', 1500, 320, 180, C.yel);
      const tip = .2 * bo((lt - .5) / .45, 3.2), PX = 960, PY = 860;   // cat side (left) slams down, 4 f anticipation lift on the left first
      const ant = lt > .36 && lt < .5 ? -.04 * Math.sin((lt - .36) / .14 * PI) : 0, a = -(tip + ant);
      g.save(); g.lineJoin = 'round'; g.fillStyle = '#ff8a24'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.moveTo(PX - 90, 1000); g.lineTo(PX + 90, 1000); g.lineTo(PX, PY + 10); g.closePath(); g.fill(); g.stroke(); g.restore();
      K.withT(g, PX, PY, 1, a, () => { g.lineJoin = 'round'; g.fillStyle = '#ffd23a'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-640, -26, 1280, 36, 12); g.fill(); g.stroke();
        catIcon(g, -470, -26, 1.25); K.zedIcon(g, 500, -26, .75, {}); });
      if (lt > .95) { const k = bo((lt - .95) / (6 * F)); badge(g, '≈30×', PX, 560, k, 270); }   // own slot: centre column between both ends
    });
  }
  // ---------------- jump 0.5 m = 2.3 Zeds ----------------
  function jump(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.2, .22], trans: 'pop', noRot: true, zoom: .92 }, o), ['#0f5d62', '#137078'], (g, lt) => {
      title(g, 'JUMP 0.5 m');
      const GY = 960, SH = 520, sx = 1260;   // floor y, shelf height (board px), shelf x
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, GY, 1920, 120); g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(0, GY); g.lineTo(1920, GY); g.stroke();
      g.fillStyle = '#e8d2b0'; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(sx, GY - SH, 520, 30, 6); g.fill(); g.stroke(); g.fillRect(sx + 480, GY - SH + 30, 40, SH - 30); g.strokeRect(sx + 480, GY - SH + 30, 40, SH - 30);
      // 2.3 ghost Zeds stacked as a ruler next to the shelf
      const zh = SH / 2.3; for (let i = 0; i < 3; i++) { const a = lt - (.35 + i * 4 * F); if (a < 0) continue; const k = bo(a / (5 * F)); g.save(); g.globalAlpha = .55; if (i === 2) { g.beginPath(); g.rect(sx - 220, GY - SH - 4, 300, zh * .3 + 6); g.clip(); }
        K.zedIcon(g, sx - 90, GY - i * zh, (zh / 280) * k, {}); g.restore(); }
      // arc from the floor (left) to the shelf top
      const p = eo((lt - .2) / .7), x0 = 330, x1 = sx + 200, y1 = GY - SH; g.save(); g.setLineDash([22, 18]); g.lineWidth = 10; g.strokeStyle = '#fff'; g.beginPath();
      for (let i = 0; i <= 40 * p; i++) { const u = i / 40, x = x0 + (x1 - x0) * u, y = GY - 20 + (y1 - 20 - (GY - 20)) * u - 380 * Math.sin(u * PI); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
      { const u = cl(p), x = x0 + (x1 - x0) * u, y = GY + (y1 - GY) * u - 380 * Math.sin(u * PI); K.zedIcon(g, x, y, .55, { smile: u >= 1 }); }
      if (lt > 1.0) { const k = bo((lt - 1.0) / (6 * F)); K.withT(g, 560, 420, k, -.05, () => { txt(g, '≈ 2', 0, 0, 190, C.yel); txt(g, 'ZEDS', 0, 150, 120, '#fff', 'center', LF, 800); }); }
    });
  }
  // ---------------- food per gram x8 ----------------
  function food(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.8, .2], trans: 'pop', noRot: true, zoom: .92 }, o), ['#8a3a1a', '#a04a22'], (g, lt) => {
      title(g, 'FOOD PER GRAM');
      const v = 1 + 7 * bo((lt - .4) / 1.0, 1.4), jit = v > 7.5 ? .08 * Math.sin(Math.floor(lt * 15) * 2.1) : 0;
      K.gauge(g, 640, 640, 300, v + jit, 10, { zones: [[0, .3, C.grn], [.3, .6, C.yel], [.6, 1, C.red]] });
      txt(g, '×' + Math.min(8, Math.max(1, Math.round(v))), 1440, 700, 300, v > 7.5 ? C.yel : '#fff');
      txt(g, 'DAY 4', 1440, 900, 110, '#fff', 'center', LF, 800);
    });
  }
  // ---------------- Biscuit 28 cm = 4.4 m in Zed terms ----------------
  function biscuit(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.2, .22], trans: 'pop', noRot: true, zoom: .92 }, o), ['#3a2a8a', '#45339e'], (g, lt) => {
      title(g, 'BISCUIT 28 cm');
      const GY = 940; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, GY, 1920, 140); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(0, GY); g.lineTo(1920, GY); g.stroke();
      const k1 = bo((lt - .2) / .35); if (k1 > 0) K.withT(g, 560, GY, k1, 0, () => K.dogIcon(g, 0, 0, 4.6));
      const k2 = bo((lt - .35) / .35); if (k2 > 0) K.withT(g, 1180, GY, k2, 0, () => K.zedIcon(g, 0, 0, .52, {}));
      if (lt > .9) { const k = bo((lt - .9) / (6 * F)); K.withT(g, 1500, 520, k, -.05, () => { txt(g, '≈ 4 m', 0, 0, 160, C.yel); txt(g, 'FOR ZED', 0, 130, 100, '#fff', 'center', LF, 800); }); }
    });
  }
  // ---------------- terminal speed ----------------
  function terminal(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.8, .2], trans: 'pop', noRot: true, zoom: .92 }, o), ['#1c2470', '#25307e'], (g, lt) => {
      title(g, 'TOP FALL SPEED');
      const bar = (y, w, col, lab, val, k) => { g.save(); g.lineJoin = 'round'; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(420, y - 70, 1360, 140, 30); g.fill();
        g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.roundRect(420, y - 70, Math.max(60, 1360 * w * k), 140, 30); g.fill(); g.stroke(); g.restore();
        txt(g, lab, 380, y + 40, 110, '#fff', 'right', LF, 800); if (k > .6) txt(g, val, 440 + Math.max(60, 1360 * w * k) + 20 > 1700 ? 1740 : 440 + 1360 * w * k + 30, y + 52, 150, '#fff', 440 + 1360 * w * k + 30 > 1700 ? 'right' : 'left'); };
      bar(460, 1, C.red, 'YOU', '200', eo((lt - .2) / .5)); bar(780, .25, C.grn, 'ZED', '50', eo((lt - .8) / .4));
      txt(g, 'km/h', 1760, 1010, 100, C.yel, 'right', HF, 700);
    });
  }
  // ---------------- Zed 2 g = Etruscan shrew ----------------
  function shrew(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.8, .2], trans: 'pop', noRot: true, zoom: .92 }, o), ['#2f6a3a', '#3a7a44'], (g, lt) => {
      title(g, 'ETRUSCAN SHREW');
      const PX = 960, PY = 820, wob = .05 * Math.exp(-3 * Math.max(0, lt - .5)) * Math.sin(Math.max(0, lt - .5) * 14);   // balance settles level
      g.save(); g.fillStyle = '#ff8a24'; g.strokeStyle = C.ink; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(PX - 80, 1000); g.lineTo(PX + 80, 1000); g.lineTo(PX, PY + 10); g.closePath(); g.fill(); g.stroke(); g.restore();
      K.withT(g, PX, PY, 1, wob, () => { g.lineJoin = 'round'; g.fillStyle = '#ffd23a'; g.strokeStyle = C.ink; g.lineWidth = 8; g.beginPath(); g.roundRect(-640, -26, 1280, 36, 12); g.fill(); g.stroke();
        const k1 = bo((lt - .2) / .3), k2 = bo((lt - .35) / .3); if (k1 > 0) K.withT(g, -460, -26, k1, 0, () => shrewIcon(g, 0, 0, 1.25)); if (k2 > 0) K.withT(g, 480, -26, k2, 0, () => K.zedIcon(g, 0, 0, .6, {})); });
      txt(g, '2 g', 500, 420, 180, C.yel); txt(g, '2 g', 1440, 420, 180, C.yel); txt(g, '=', 960, 420, 180, '#fff');
    });
  }
  // ---------------- heart 940 bpm ----------------
  function heart(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.8, .2], trans: 'pop', noRot: true, zoom: .92 }, o), ['#8a1a3c', '#a02248'], (g, lt) => {
      title(g, 'HEART RATE');
      const bpm = Math.round(70 + 870 * eo((lt - .3) / 1.1)), hz = bpm / 60, ph = (lt * hz) % 1, beat = ph < .25 ? Math.sin(ph / .25 * PI) : 0;
      K.heartIcon(g, 430, 560, 1.9, beat);
      txt(g, String(bpm), 1240, 640, 230, '#fff'); txt(g, 'bpm', 1240, 790, 110, C.yel, 'center', HF, 700);
      txt(g, 'BREATHS 200/min', 960, 990, 96, '#fff', 'center', LF, 800);
    });
  }
  // ---------------- strawberry x32 ----------------
  function berry(lt, dur, o = {}) {
    MG.insert(lt, dur, Object.assign({ layout: 'card', cardW: .32, cardC: [.2, .22], trans: 'pop', noRot: true, zoom: .92 }, o), ['#7a1a30', '#8a2238'], (g, lt) => {
      title(g, '×32 STRENGTH / WEIGHT');
      const GY = 900; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(120, GY); g.lineTo(1800, GY); g.stroke();
      const k1 = bo((lt - .2) / .3); if (k1 > 0) K.withT(g, 400, GY, k1, 0, () => berryIcon(g, 0, 0, 1.3));
      txt(g, '15 g', 400, GY - 380, 160, '#fff');
      // Zed's lift capacity bar grows 0 -> 67 g, passes the 15 g mark
      const v = 67 * eo((lt - .6) / .9), bx = 900, bw = 260, HB = 560, h = HB * v / 67;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(bx, GY - HB, bw, HB); g.fillStyle = C.grn; g.fillRect(bx, GY - h, bw, h); g.lineWidth = 7; g.strokeRect(bx, GY - HB, bw, HB);
      const y15 = GY - HB * 15 / 67; g.setLineDash([16, 12]); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(560, y15); g.lineTo(bx + bw + 30, y15); g.stroke(); g.setLineDash([]);
      txt(g, Math.round(v) + ' g', 1540, GY - 300, 190, v > 66 ? C.yel : '#fff'); txt(g, 'ZED LIFTS', 1540, GY - 120, 110, '#fff', 'center', LF, 800);
    });
  }
  return { seesaw, jump, food, biscuit, terminal, shrew, heart, berry };
}
