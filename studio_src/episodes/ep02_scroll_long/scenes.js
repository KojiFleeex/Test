// Episode 2 — "Why You Can't Stop Scrolling (And How to Actually Quit)"  (16:9 long-form)
// Mascot: blocky Sprout (engine/blocky.js). Canvas 1920x1080, floor at y=930.

const FLOOR = 930;
const CX = 960;

// ---------- shared props ----------
function floorRect(col, top = FLOOR) {
  return `<rect x="0" y="${top}" width="${W}" height="${H - top}" fill="${col}"/><line x1="0" y1="${top}" x2="${W}" y2="${top}" stroke="${C.ink}" stroke-width="8"/>`;
}
function pixelGrid(col, op = .08, size = 80) {
  let s = '';
  for (let x = 0; x < W; x += size) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${col}" stroke-width="2" opacity="${op}"/>`;
  for (let y = 0; y < H; y += size) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${col}" stroke-width="2" opacity="${op}"/>`;
  return s;
}
function clockFace(x, y, txt, s = 1) {
  return g(`translate(${x},${y}) scale(${s})`,
    `<rect x="-150" y="-70" width="300" height="140" rx="20" fill="#1a1a1f" stroke="${C.ink}" stroke-width="9"/>` +
    `<text y="36" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="104" fill="#ff3b3b" style="filter:drop-shadow(0 0 14px #ff2020)">${txt}</text>`);
}
function feedScreen(t, speed = 900, sat = 1) {
  return (sx, sy, sw, sh) => {
    let s = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#101218"/>`;
    const cols = ['#FF5FA2', '#4DA3FF', '#FFD93B', '#74C94C', '#FF8A1F', '#A66BFF'];
    const ch = 230, off = (t * speed) % ch;
    for (let i = -1; i < 4; i++) {
      const y = sy + 14 + i * ch - off + ch;
      const idx = Math.abs(Math.floor(i + (t * speed) / ch)) % cols.length;
      const col = sat < 1 ? mixHex(gray(cols[idx]), cols[idx], sat) : cols[idx];
      s += `<rect x="${sx + 14}" y="${y}" width="${sw - 28}" height="150" rx="10" fill="${col}"/>`;
      s += `<rect x="${sx + 14}" y="${y + 162}" width="${(sw - 28) * .8}" height="16" rx="4" fill="#3a3d4a"/>`;
      s += `<path d="M${sx + sw / 2 - 18},${y + 50} L${sx + sw / 2 + 22},${y + 75} L${sx + sw / 2 - 18},${y + 100}Z" fill="#fff" opacity=".85"/>`;
    }
    return s;
  };
}
function cardScreen(col, inner) {
  return (sx, sy, sw, sh) => `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#101218"/><rect x="${sx + 14}" y="${sy + 60}" width="${sw - 28}" height="${sh - 120}" rx="10" fill="${col}"/>` + inner;
}
function notif(x, y, txt, k, col = C.red) {
  if (k <= 0) return '';
  return g(`translate(${x},${y}) scale(${backOut(clamp(k))})`, `<rect x="-44" y="-44" width="88" height="88" rx="14" fill="${col}" stroke="${C.ink}" stroke-width="7"/><text y="15" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${txt.length > 2 ? 30 : 42}" fill="#fff">${txt}</text>`);
}
function hpBar(x, y, w, label, val, col, k = 1) {
  if (k <= 0) return '';
  return g(`translate(${x},${y}) scale(${backOut(clamp(k))})`,
    `<text x="0" y="-18" font-family="Inter" font-weight="900" font-size="44" fill="#fff" stroke="${C.ink}" stroke-width="9" paint-order="stroke">${label}</text>` +
    `<rect x="0" y="0" width="${w}" height="44" fill="#222" stroke="${C.ink}" stroke-width="8"/>` +
    `<rect x="6" y="6" width="${Math.max(0, (w - 12) * val)}" height="32" fill="${col}"/>` +
    `<rect x="6" y="6" width="${Math.max(0, (w - 12) * val)}" height="10" fill="#fff" opacity=".35"/>`);
}
function stamp(txt, x, y, k, col = C.red, rot = -10, size = 90) {
  if (k <= 0) return '';
  const s = 1 + 1.5 * (1 - easeOut(clamp(k)));
  return g(`translate(${x},${y}) rotate(${rot}) scale(${s})`, `<g opacity="${clamp(k * 3)}"><rect x="${-txt.length * size * .34 - 30}" y="${-size * .85}" width="${txt.length * size * .68 + 60}" height="${size * 1.2}" fill="none" stroke="${col}" stroke-width="12"/>` +
    `<text y="${size * .1}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${size}" fill="${col}">${txt}</text></g>`);
}
function bookIcon(x, y, s, col = '#4DA3FF') {
  return g(`translate(${x},${y}) scale(${s})`, block(-60, -80, 120, 160, col, mixHex(col, '#000', .3), 18, 8) + `<rect x="-40" y="-50" width="80" height="14" fill="#fff" opacity=".8"/><rect x="-40" y="-26" width="56" height="12" fill="#fff" opacity=".6"/><rect x="-60" y="56" width="120" height="16" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`);
}
function noteIcon(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, block(-60, -80, 120, 160, '#FFFFFF', '#CFCFCF', 18, 8) + [0, 1, 2, 3].map(i => `<rect x="-40" y="${-50 + i * 30}" width="${i % 2 ? 60 : 80}" height="10" fill="#9DB4D0"/>`).join('') +
    g('translate(50,10) rotate(35)', `<rect x="-12" y="-90" width="24" height="150" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/><path d="M-12,60 L0,86 L12,60Z" fill="${BC.skin}" stroke="${C.ink}" stroke-width="6"/>`));
}
function dumbbell(x, y, s, col = '#5C6270') {
  return g(`translate(${x},${y}) scale(${s})`, `<rect x="-70" y="-10" width="140" height="20" fill="#9AA0AA" stroke="${C.ink}" stroke-width="6"/>` + block(-110, -55, 40, 110, col, mixHex(col, '#000', .3), 12, 7) + block(70, -55, 40, 110, col, mixHex(col, '#000', .3), 12, 7));
}
function talkIcon(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, `<rect x="-90" y="-80" width="120" height="80" fill="#74C94C" stroke="${C.ink}" stroke-width="7"/><path d="M-70,0 L-70,24 L-46,0Z" fill="#74C94C" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>` +
    `<rect x="-10" y="-20" width="120" height="80" fill="#FFD93B" stroke="${C.ink}" stroke-width="7"/><path d="M90,60 L90,84 L66,60Z" fill="#FFD93B" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`);
}
function trophy(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, `<path d="M-50,-70 L50,-70 L40,0 Q0,30 -40,0Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="7"/><rect x="-12" y="14" width="24" height="40" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/><rect x="-44" y="50" width="88" height="22" fill="#8B5A2B" stroke="${C.ink}" stroke-width="6"/>`);
}
function palm(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, `<rect x="-90" y="40" width="180" height="40" fill="#F5D98B" stroke="${C.ink}" stroke-width="6"/><rect x="-10" y="-70" width="20" height="112" fill="#8B5A2B" stroke="${C.ink}" stroke-width="6"/>` +
    [-1, 1].map(d => `<path d="M0,-70 Q${d * 50},-110 ${d * 90},-60 Q${d * 50},-80 0,-70Z" fill="#4E9A30" stroke="${C.ink}" stroke-width="6"/>`).join(''));
}
function carIcon(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, `<path d="M-100,20 L-80,-20 L-40,-50 L40,-50 L70,-20 L100,-10 L100,30 L-100,30Z" fill="${C.red}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><rect x="-30" y="-40" width="60" height="26" fill="#BFE6FF" stroke="${C.ink}" stroke-width="5"/><rect x="-80" y="18" width="40" height="40" fill="#222" stroke="${C.ink}" stroke-width="6"/><rect x="40" y="18" width="40" height="40" fill="#222" stroke="${C.ink}" stroke-width="6"/>`);
}
function trashBin(x, y, s) {
  return g(`translate(${x},${y}) scale(${s})`, block(-70, -90, 140, 170, '#7A8290', '#59606C', 16, 8) + `<rect x="-86" y="-112" width="172" height="26" fill="#9AA0AA" stroke="${C.ink}" stroke-width="7"/>` + [-30, 0, 30].map(d => `<rect x="${d - 5}" y="-60" width="10" height="110" fill="#59606C"/>`).join(''));
}
function pixelBrain(x, y, s, col = '#FF8FB8', k = 1) {
  const P = 30;
  const rows = ['..xxxx.xxx..', '.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '...xxxxxx...', '.....xx.....'];
  let o = '';
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    if (ch === 'x') o += `<rect x="${(i - 6) * P}" y="${(j - 4) * P}" width="${P}" height="${P}" fill="${(i + j) % 3 === 0 ? mixHex(col, '#000', .12) : col}"/>`;
  }));
  o += `<path d="M0,-120 L0,60" stroke="${mixHex(col, '#000', .3)}" stroke-width="8"/>`;
  return g(`translate(${x},${y}) scale(${s * backOut(clamp(k))})`, `<g stroke="${C.ink}" stroke-width="3">${o}</g>`);
}
function giftBox(x, y, s, open = 0, shake = 0, t = 0) {
  const r = shake ? Math.sin(t * 30) * 6 * shake : 0;
  return g(`translate(${x},${y}) rotate(${r}) scale(${s})`, block(-90, -60, 180, 140, '#A66BFF', '#7B48CF', 18, 8) + `<rect x="-16" y="-60" width="32" height="140" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/>` +
    g(`translate(${-100},${-60}) rotate(${-open * 40})`, block(0, -40, 200, 40, '#B98BFF', '#7B48CF', 18, 8)));
}
function ruleCard(n, title, k, bg = '#FFD93B') {
  // full-screen chapter card, slides in
  if (k <= 0) return '';
  const x = lerp(W, 0, easeOut(clamp(k)));
  return g(`translate(${x},0)`, `<rect width="${W}" height="${H}" fill="${bg}"/>` + pixelGrid('#000', .06) +
    g(`translate(${CX},380)`, `<rect x="-130" y="-130" width="260" height="260" fill="${C.ink}"/><rect x="-115" y="-115" width="230" height="230" fill="#fff" stroke="${C.ink}" stroke-width="8"/><text y="70" text-anchor="middle" font-family="Inter" font-weight="900" font-size="200" fill="${C.ink}">${n}</text>`) +
    `<text x="${CX}" y="720" text-anchor="middle" font-family="Inter" font-weight="900" font-size="120" fill="#fff" stroke="${C.ink}" stroke-width="22" paint-order="stroke" stroke-linejoin="round">${title}</text>`);
}
function door(x, closeK, col = '#9c6b43') {
  const dw = lerp(40, 300, closeK);
  return `<rect x="${x}" y="${FLOOR - 640}" width="300" height="640" fill="#2a2333" stroke="${C.ink}" stroke-width="12"/>` +
    `<rect x="${x + 300 - dw}" y="${FLOOR - 640}" width="${dw}" height="640" fill="${col}" stroke="${C.ink}" stroke-width="10"/>` +
    (closeK > .9 ? `<rect x="${x + 30}" y="${FLOOR - 330}" width="26" height="26" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/>` : '');
}
function appGrid(sat, t, hide = []) {
  const apps = ['#FF5FA2', '#FF4B4B', '#FFD93B', '#74C94C', '#4DA3FF', '#A66BFF', '#FF8A1F', '#22C3B6', '#FF5FA2', '#4DA3FF', '#FFD93B', '#74C94C'];
  return (sx, sy, sw, sh) => {
    let r = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${mixHex('#3a3a3a', '#1d2b4a', sat)}"/>`;
    apps.forEach((col, i) => {
      if (hide.includes(i)) return;
      const cx = -82 + (i % 3) * 82, cy = -170 + Math.floor(i / 3) * 100;
      const wig = sat > .5 ? Math.sin(t * 8 + i) * 4 : 0;
      r += `<rect x="${cx - 30}" y="${cy - 30 + wig}" width="60" height="60" rx="10" fill="${mixHex(gray(col), col, sat)}" stroke="${C.ink}" stroke-width="5"/>`;
    });
    return r;
  };
}
function bt(c, key) { return c.B[key]; }
function wordAt(c, segKey, word) {
  // absolute-in-scene time of the first word that contains `word` in segment scene.beat
  const seg = TL.segments.find(s => s.scene === c.name && s.beat === segKey);
  const w = seg && seg.words.find(w => w.w.toLowerCase().includes(word));
  return w ? w.start - c.sceneStart : 0;
}

const SCENES = {
  // ============ HOOK: 2 AM in bed ============
  bed(c) {
    const { t, T, B } = c;
    const flash = T >= B.b && T < B.c;
    const spin = prog(T, B.c, 0.7);
    let clock = '2:00';
    if (flash) clock = '11:00';
    if (T >= B.c) {
      const mins = Math.round(lerp(23 * 60, 26 * 60 + 7, easeInOut(spin)));
      const hh = Math.floor(mins / 60) % 24 || 12, mm = mins % 60;
      clock = `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`;
    }
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    let dayLbl = '';
    if (T >= B.d) { const i = Math.min(4, Math.floor((T - B.d) / .45)); dayLbl = days[i]; clock = '2:07'; }
    const expr = flash ? 'smirk' : T >= B.c + .5 ? 'dead' : 'tired';
    if (T >= B.c && T < B.c + .7) c.cam.shake = 6;
    c.cam.zoom = 1 + T * .008 + (T > B.c + .6 && T < B.d ? easeOut(prog(T, B.c + .6, .5)) * .1 : 0);
    let s = `<rect width="${W}" height="${H}" fill="url(#bgNight)"/>`;
    s += `<rect x="1300" y="110" width="420" height="380" fill="#1d2a52" stroke="${C.ink}" stroke-width="10"/><line x1="1510" y1="110" x2="1510" y2="490" stroke="${C.ink}" stroke-width="8"/><line x1="1300" y1="300" x2="1720" y2="300" stroke="${C.ink}" stroke-width="8"/>`;
    s += `<rect x="1600" y="160" width="70" height="70" fill="#F5EBC8"/><rect x="1625" y="150" width="60" height="60" fill="#1d2a52"/>`;
    for (let i = 0; i < 8; i++) s += `<rect x="${1330 + hash(i) * 150}" y="${140 + hash(i + 4) * 140}" width="8" height="8" fill="#fff" opacity="${.4 + .6 * Math.abs(Math.sin(t * 2 + i))}"/>`;
    s += block(140, 560, 380, 370, '#2a2236', '#1d1726', 22, 10);
    s += clockFace(330, 480, clock, 1);
    // bed
    s += block(620, 640, 1260, 500, '#22305e', '#18224a', 22, 10);
    s += block(700, 560, 360, 120, '#e8e3f2', '#c9c3d8', 18, 9);
    s += blockyHead({ x: 880, y: 520, s: .95, expr, look: [.7, -.6], blink: flash ? blinkAt(t) : 0, leafG: .14, t, lit: .85 });
    s += `<path d="M620,700 L1880,700 L1880,1080 L620,1080Z" fill="#3c4f97" stroke="${C.ink}" stroke-width="10"/>`;
    s += `<path d="M700,820 L1000,820 M1150,880 L1600,880" stroke="#2f3f7d" stroke-width="12"/>`;
    // arm + phone
    s += g('translate(1180,720) rotate(200)', block(-34, 0, 68, 240, BC.hoodie, BC.hoodieSide, 10, 7) + block(-34, 240, 68, 56, BC.skin, BC.skinSide, 10, 7));
    const thumb = Math.sin(t * (flash ? 5 : 9)) * 5;
    s += phoneObj({ x: 1290, y: 360 + thumb, s: .55, rot: -12, screen: 'back' });
    s += `<ellipse cx="1100" cy="450" rx="560" ry="460" fill="url(#glowBlue)" opacity="${.9 + .1 * Math.sin(t * 13)}"/>`;
    if (flash) {
      const k = backOut(prog(T, B.b + .1, .35));
      s += g(`translate(520,200) scale(${k})`, `<rect x="-200" y="-100" width="400" height="180" fill="#fff" stroke="${C.ink}" stroke-width="9"/><path d="M60,80 L100,140 L120,80Z" fill="#fff" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/><rect x="58" y="70" width="64" height="16" fill="#fff"/>` +
        `<text y="-18" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${C.ink}">5 more</text><text y="48" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${C.ink}">minutes</text>`);
    }
    if (dayLbl) s += bigText(dayLbl, 330, 250, 150, prog((T - B.d) % .45, 0, .15), C.yellow, -4) + stamp('AGAIN', 330, 820, prog(T, B.d + 1.2, .25), C.red, -8, 80);
    return s + vignette(.7);
  },

  // ============ Boss fight: designed for you to lose ============
  game(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#1b1430"/>` + pixelGrid('#8c6bff', .12) + rays(1350, 500, t, '#6b3cff', .1);
    s += floorRect('#2a2040');
    const k = easeOut(prog(T, B.b - .2, .6));
    s += phoneObj({ x: lerp(2300, 1380, k), y: 500, s: 1.35, rot: lerp(20, -3, k), screen: feedScreen(t, 1100), t });
    s += blocky({ x: 520, y: FLOOR, s: .78, expr: T < B.b ? 'sad' : 'shocked', pose: 'idle', look: [T < B.b ? 0 : .9, T < B.b ? .8 : -.6], leafG: .14, t, blink: blinkAt(t, 2) });
    if (T >= B.b) {
      const tb = T - B.b;
      s += hpBar(120, 120, 560, 'YOU', lerp(1, .12, easeInOut(prog(tb, 1, 2.6))), '#74C94C', prog(tb, .1, .3));
      s += hpBar(1220, 120, 560, 'PHONE  LV.99', 1, C.red, prog(tb, .3, .3));
      s += stamp('RIGGED', 1380, 900, prog(tb, 2.4, .25), C.red, -8, 90);
      if (tb > .9 && tb < 3.6) c.cam.shake = 1.5;
    }
    c.cam.zoom = 1 + T * .006;
    return s + vignette(.6);
  },

  // ============ Title card: learn the rules, then break them ============
  title(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#121218"/>` + pixelGrid('#ffffff', .05);
    const brk = easeIn(prog(T, B.b + .5, .7));
    const card = (dir) => g(`translate(${CX + dir * brk * 700},${540 + brk * brk * 500}) rotate(${dir * brk * 25})`,
      `<clipPath id="half${dir}"><rect x="${dir < 0 ? -800 : 0}" y="-300" width="800" height="600"/></clipPath><g clip-path="url(#half${dir})">` +
      block(-640, -220, 1280, 440, '#FFD93B', '#C9A800', 26, 12) +
      `<text y="-30" text-anchor="middle" font-family="Inter" font-weight="900" font-size="150" fill="${C.ink}">THE SCROLL</text><text y="120" text-anchor="middle" font-family="Inter" font-weight="900" font-size="110" fill="${C.ink}">GAME · RULES</text></g>`);
    const k = backOut(prog(T, 0, .4));
    s += g(`translate(${CX},540) scale(${k}) translate(${-CX},-540)`, card(-1) + card(1));
    if (T >= B.b + .45) {
      s += rays(CX, 600, t * 2, '#FFD93B', .14);
      s += blocky({ x: CX, y: FLOOR + 60 - Math.sin(prog(T, B.b + .45, .5) * Math.PI) * 120, s: .82, expr: 'determined', pose: 'fists', leafG: .16, t });
    }
    if (T >= B.b + .5 && T < B.b + .9) c.cam.shake = 10;
    return s + vignette(.5);
  },

  // ============ Swipe: maybe boring, maybe hilarious ============
  swipe(c) {
    const { t, T, B } = c;
    const mode = T < B.b ? 'feed' : T < B.c ? 'boring' : 'funny';
    let s = `<rect width="${W}" height="${H}" fill="${mode === 'boring' ? '#6B6E78' : mode === 'funny' ? '#FF8A3C' : '#2E7DD7'}"/>` + pixelGrid('#fff', .08);
    if (mode === 'funny') s += rays(1300, 480, t, '#FFD93B', .22);
    s += floorRect(mode === 'boring' ? '#4A4C55' : '#1F4E8A');
    let scr;
    if (mode === 'feed') {
      const swipe = (T * 1.4) % 1, off = easeInOut(clamp(swipe * 2)) * 300;
      scr = (sx, sy, sw, sh) => `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#101218"/>` +
        `<rect x="${sx + 14}" y="${sy + 60 - off}" width="${sw - 28}" height="${sh - 120}" rx="10" fill="#A66BFF"/><text x="0" y="${30 - off}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="160" fill="#fff">?</text>` +
        `<rect x="${sx + 14}" y="${sy + 60 - off + sh}" width="${sw - 28}" height="${sh - 120}" rx="10" fill="#4DA3FF"/><text x="0" y="${30 - off + sh}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="160" fill="#fff">?</text>`;
    } else if (mode === 'boring') {
      scr = cardScreen('#8A8D96', `<text x="0" y="30" text-anchor="middle" font-family="Inter" font-weight="900" font-size="80" fill="#C9CBD1">zzz</text>`);
    } else {
      scr = cardScreen('#FFD93B', g('translate(0,0)', `<rect x="-80" y="-80" width="160" height="160" fill="#FFB800" stroke="${C.ink}" stroke-width="8"/><rect x="-50" y="-40" width="30" height="20" fill="${C.ink}"/><rect x="20" y="-40" width="30" height="20" fill="${C.ink}"/><rect x="-55" y="10" width="110" height="45" fill="#5a1d1d" stroke="${C.ink}" stroke-width="6"/>`));
    }
    s += phoneObj({ x: 1320, y: 480, s: 1.2, screen: scr, t, rot: mode === 'funny' ? Math.sin(t * 20) * 2 : 0 });
    s += blocky({ x: 560, y: FLOOR, s: .8, expr: mode === 'boring' ? 'bored' : mode === 'funny' ? 'happy' : 'neutral', pose: 'phone', phone: 'glow', look: [.9, -.2], leafG: .14, t, blink: blinkAt(t, 3) });
    if (mode === 'boring') s += bigText('BORING', 1320, 140, 110, prog(T, B.b + .1, .3), '#fff', -4);
    if (mode === 'funny') s += bigText('LOL!!', 1320, 140, 120, prog(T, B.c + .1, .3), C.yellow, 4);
    if (mode === 'funny') c.cam.shake = 1.5;
    c.cam.zoom = 1 + T * .006;
    return s + vignette(.4);
  },

  // ============ "Maybe" is the hook ============
  maybe(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#1E2A44"/>` + pixelGrid('#fff', .06);
    const drop = easeOut(prog(T, .1, .7)), lift = T >= B.b ? easeInOut(prog(T, B.b, .6)) : 0;
    const hookY = lerp(-200, 360, drop) - lift * 220;
    s += `<line x1="${CX}" y1="-10" x2="${CX}" y2="${hookY}" stroke="#ddd" stroke-width="6"/>`;
    s += g(`translate(${CX},${hookY})`, `<path d="M0,0 L0,90 Q0,140 -50,140 Q-90,140 -90,100 L-70,90" fill="none" stroke="#C9CED8" stroke-width="18" stroke-linecap="square"/><path d="M0,0 L0,90 Q0,140 -50,140 Q-90,140 -90,100 L-70,90" fill="none" stroke="${C.ink}" stroke-width="6"/>`);
    const wordY = 600 - lift * 220 + (T < B.b ? Math.sin(t * 3) * 6 : 0);
    s += bigText('MAYBE?', CX, wordY, 240, prog(T, 0, .35), C.yellow, T >= B.b ? Math.sin(t * 6) * 3 : -3);
    if (T >= B.b) {
      s += g(`translate(${CX},860) scale(${backOut(prog(T, B.b + .3, .35))})`, `<rect x="-560" y="-90" width="1120" height="150" fill="#fff" stroke="${C.ink}" stroke-width="10"/><text y="20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="96" fill="${C.ink}">= VARIABLE REWARD</text>`);
    }
    s += blockyHead({ x: 230, y: 860, s: .7, expr: T >= B.b ? 'shocked' : 'confused', look: [1, -1], leafG: .14, t, blink: blinkAt(t, 5) });
    c.cam.zoom = 1 + T * .01;
    return s + vignette(.5);
  },

  // ============ Slot machine ============
  slot(c) {
    const { t, T } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgPurple)"/>` + rays(CX, 480, t, '#ff5fa2', .1, 20);
    const stopAt = [1.6, 1.95, 2.3];
    const reels = [0, 1, 2].map(i => {
      const target = [0, 0, 1][i];
      const pStop = stopAt[i] * 9 + i * 1.3;
      if (T < stopAt[i]) return T * 9 + i * 1.3;
      let N = Math.ceil(pStop) + 2; N += ((target - N) % 4 + 4) % 4;
      return lerp(pStop, N, easeOut(prog(T, stopAt[i], .45)));
    });
    const screen = (sx, sy, sw, sh) => {
      let r = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#2b0f3a"/>`;
      r += `<text x="0" y="${sy + 90}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="${C.yellow}" stroke="${C.ink}" stroke-width="8" paint-order="stroke">JACKPOT?</text>`;
      const rw = 72, rh = 220, y0 = -110;
      for (let i = 0; i < 3; i++) {
        const cx = -82 + i * 82;
        r += `<rect x="${cx - rw / 2}" y="${y0}" width="${rw}" height="${rh}" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
        r += `<clipPath id="reel${i}"><rect x="${cx - rw / 2}" y="${y0}" width="${rw}" height="${rh}"/></clipPath><g clip-path="url(#reel${i})">`;
        const p = reels[i], base = Math.floor(p), fr = p - base;
        for (let j = -1; j <= 1; j++) r += SYMS[((base + j) % 4 + 4) % 4](cx, y0 + rh / 2 + (j - fr) * 100, .6);
        r += `</g>`;
      }
      return r + `<rect x="${sx}" y="${y0 + 100}" width="${sw}" height="6" fill="${C.red}" opacity=".7"/>`;
    };
    const pull = T < .5 ? Math.sin(T / .5 * Math.PI) : 0;
    s += g(`translate(${CX + 230},${430})`, `<rect x="0" y="-10" width="60" height="40" fill="#999" stroke="${C.ink}" stroke-width="8"/>` +
      g(`rotate(${pull * 60})`, `<path d="M40,10 L40,-240" stroke="${C.ink}" stroke-width="30"/><path d="M40,10 L40,-240" stroke="#c9c9c9" stroke-width="16"/><rect x="-6" y="-300" width="92" height="92" fill="${C.red}" stroke="${C.ink}" stroke-width="9"/>`));
    s += phoneObj({ x: CX, y: 500, s: 1.45, screen, t });
    if (T > 2.4) s += bigText('SO CLOSE!', 1560, 260, 100, prog(T, 2.4, .3), C.yellow, -3);
    s += blocky({ x: 330, y: FLOOR + 40, s: .7, expr: T > 2.4 ? 'shocked' : 'tired', pose: 'idle', look: [1, -.6], leafG: .14, t });
    s += blocky({ x: 1600, y: FLOOR + 40, s: .7, expr: T > 2.4 ? 'sad' : 'neutral', pose: 'idle', look: [-1, -.6], leafG: 0, t: t + 1, flip: true });
    c.cam.zoom = 1 + T * .01;
    return s + vignette(.5);
  },

  // ============ Dopamine: expectation, not reward ============
  brain(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#24133A"/>` + pixelGrid('#ff8fb8', .07);
    const phase = T < B.b ? 'reward' : T < B.c ? 'expect' : 'drug';
    let level = .2;
    if (phase === 'reward') level = lerp(.15, .3, prog(T, .8, .5));
    if (phase === 'expect') level = lerp(.3, .95, easeOut(prog(T, B.b, .5))) + Math.sin(t * 20) * .02;
    if (phase === 'drug') level = .8 + Math.sin(t * 6) * .12;
    s += pixelBrain(560, 430, 1.25, '#FF8FB8', prog(T, 0, .35));
    // meter
    s += g('translate(1500,150)', `<rect x="0" y="0" width="140" height="640" fill="#222" stroke="${C.ink}" stroke-width="10"/><rect x="12" y="${12 + 616 * (1 - level)}" width="116" height="${616 * level}" fill="${C.pink}"/><rect x="12" y="${12 + 616 * (1 - level)}" width="116" height="18" fill="#fff" opacity=".5"/>` +
      `<text x="70" y="710" text-anchor="middle" font-family="Inter" font-weight="900" font-size="56" fill="#fff" stroke="${C.ink}" stroke-width="10" paint-order="stroke">DOPAMINE</text>`);
    if (phase === 'reward') { s += giftBox(1040, 700, 1, easeOut(prog(T, .8, .4))); if (T > 1) s += bigText('REWARD', 1040, 480, 70, prog(T, 1, .3), '#fff'); }
    if (phase === 'expect') { s += giftBox(1040, 700, 1, 0, 1, t); s += bigText('?', 1040, 520, 150, prog(T, B.b, .3), C.yellow); s += bubbles(t, c.sceneStart + B.b + .2, 600, 400, 10); }
    if (phase === 'drug') {
      s += bubbles(t, c.sceneStart + B.c, 560, 500, 20);
      s += g(`translate(1040,520) scale(${backOut(prog(T, B.c + .2, .35))})`, `<rect x="-320" y="-110" width="640" height="220" fill="#fff" stroke="${C.ink}" stroke-width="10"/><text y="-12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="80" fill="${C.ink}">SCROLLING</text><text y="80" text-anchor="middle" font-family="Inter" font-weight="900" font-size="80" fill="${C.pink}">= THE DRUG</text>`);
    }
    c.cam.zoom = 1 + T * .006;
    return s + vignette(.55);
  },

  // ============ Worse: everything else gets boring ============
  worse(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="${T < B.b ? '#3A0F14' : '#1E2A44'}"/>` + pixelGrid('#fff', .05);
    if (T < B.b) {
      s += rays(CX, 500, t, '#ff3b3b', .12);
      s += blockyHead({ x: CX, y: 520, s: 1.5, expr: 'shocked', leafG: .14, t });
      if (T < .5) c.cam.shake = 6;
    } else {
      const k = easeInOut(prog(T, B.b + .3, 2.4));
      s += floorRect('#16203A', 860);
      const bar = (x, h, col, label) => block(x - 130, 860 - h, 260, h, col, mixHex(col, '#000', .3), 22, 9) +
        `<text x="${x}" y="${860 - h - 50}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="#fff" stroke="${C.ink}" stroke-width="12" paint-order="stroke">${label}</text>`;
      s += bar(640, lerp(260, 700, k), C.pink, 'PHONE');
      s += bar(1280, lerp(260, 40, k), '#74C94C', 'REAL LIFE');
      s += blockyHead({ x: 1640, y: 480, s: .6, expr: k > .5 ? 'sad' : 'confused', look: [-1, .2], leafG: .14, t });
    }
    c.cam.zoom = 1 + T * .008;
    return s + vignette(.5);
  },

  // ============ List: reading, studying, training, friends ============
  list(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#2E7DD7"/>` + pixelGrid('#fff', .07);
    const items = [['a', bookIcon, 'READING'], ['b', noteIcon, 'STUDYING'], ['c', dumbbell, 'TRAINING'], ['d', talkIcon, 'FRIENDS']];
    items.forEach(([k, fn, lbl], i) => {
      const t0 = B[k]; if (T < t0) return;
      const x = 300 + i * 440, kk = prog(T, t0, .3);
      const grayK = T >= t0 + .6 ? easeInOut(prog(T, t0 + .6, .5)) : 0;
      let icon = fn(0, 0, 1.3);
      s += g(`translate(${x},${430 + Math.sin(t * 2 + i) * 8}) scale(${backOut(kk)})`, `<g style="filter:grayscale(${grayK})">${icon}</g>`);
      s += bigText(lbl, x, 720, 70, kk, grayK > .5 ? '#BFC3CC' : '#fff');
      if (grayK > .5) s += stamp('MEH', x, 430, prog(T, t0 + .9, .2), '#555', -12, 70);
    });
    c.cam.zoom = 1 + T * .008;
    return s + vignette(.4);
  },

  // ============ The bar is too high ============
  bar(c) {
    const { t, T } = c;
    let s = `<rect width="${W}" height="${H}" fill="#87C3F0"/>` + floorRect('#74C94C');
    const barY = lerp(620, -40, easeInOut(prog(T, .3, 2.4)));
    s += block(560, barY - 1000 + 0, 30, 1000 + (FLOOR - barY), '#C9CED8', '#9AA0AA', 10, 7).replace(/^/, '');
    s += block(1330, barY - 1000, 30, 1000 + (FLOOR - barY), '#C9CED8', '#9AA0AA', 10, 7);
    s += block(570, barY - 20, 780, 30, C.pink, '#C2457E', 10, 7);
    s += bigText('PHONE LEVEL', CX, barY - 50, 64, 1, '#fff');
    // real life tries to jump
    const jt = (T % 1.6) / 1.6, jumpH = Math.sin(clamp(jt * 1.6) * Math.PI) * 200;
    const fall = T > 3.2;
    s += g(`translate(${CX},${FLOOR - 70 - (fall ? 0 : jumpH)}) rotate(${fall ? 90 * easeOut(prog(T, 3.2, .3)) : 0})`, block(-110, -70, 220, 140, '#74C94C', '#4E9A30', 18, 8) + `<text y="20" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#fff" stroke="${C.ink}" stroke-width="8" paint-order="stroke">REAL LIFE</text>`);
    s += blocky({ x: 1650, y: FLOOR, s: .62, expr: 'sad', pose: 'shrug', look: [-1, -1], leafG: .14, t });
    c.cam.zoom = 1 + T * .008;
    return s + vignette(.3);
  },

  // ============ The cost: 4h/day = 60 days/year ============
  cost(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#F6EEDC"/>` + pixelGrid('#000', .05);
    if (T < B.b) {
      const fill = easeInOut(prog(T, .4, 1.4)) * (4 / 24);
      const a1 = -Math.PI / 2, a2 = a1 + fill * Math.PI * 2, R = 300;
      s += g(`translate(${CX - 300},500)`, `<circle r="${R + 14}" fill="${C.ink}"/><circle r="${R}" fill="#fff"/>` +
        (fill > 0 ? `<path d="M0,0 L${R * Math.cos(a1)},${R * Math.sin(a1)} A${R},${R} 0 0 1 ${R * Math.cos(a2)},${R * Math.sin(a2)}Z" fill="${C.red}"/>` : '') +
        [...Array(12)].map((_, i) => `<rect x="-8" y="${-R + 10}" width="16" height="40" fill="${C.ink}" transform="rotate(${i * 30})"/>`).join(''));
      s += bigText('4 HOURS', CX + 420, 470, 140, prog(T, 1.2, .3), C.red, -3) + bigText('/ DAY', CX + 420, 620, 100, prog(T, 1.5, .3), C.ink);
    } else {
      // calendar 365 = 25 x 15 grid (375, last 10 hidden)
      const cols = 25, cell = 44, x0 = CX - cols * cell / 2, y0 = 70;
      const red = Math.round(lerp(0, 60, easeOut(prog(T, B.b, 1.4))));
      const fallK = T >= B.d ? prog(T, B.d, 1.0) : 0;
      for (let i = 0; i < 365; i++) {
        const cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell;
        const isRed = i >= 365 - red;
        let dy = 0, op = 1;
        if (isRed && fallK > 0) { const d = clamp(fallK * 1.6 - hash(i) * .6); dy = easeIn(d) * 900; op = 1 - d; }
        s += `<rect x="${cx}" y="${cy + dy}" width="${cell - 8}" height="${cell - 8}" fill="${isRed ? C.red : '#CFC6B4'}" stroke="${C.ink}" stroke-width="3" opacity="${op}"/>`;
      }
      if (T >= B.b && T < B.e) s += bigText(T >= B.c ? '2 MONTHS' : `${red} DAYS`, CX, 870, 110, prog(T, B.b, .3), C.red, -2);
      if (T >= B.d && T < B.e) s += stamp('GONE', CX, 520, prog(T, B.d, .25), C.ink, -10, 160);
      if (T >= B.e) {
        s = `<rect width="${W}" height="${H}" fill="#2C2F3A"/>` + pixelGrid('#fff', .05) + floorRect('#1E2028');
        const scr = (sx, sy, sw, sh) => {
          const i = Math.floor((T - B.e) * 1.6) % 3;
          return `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#FFF3C4"/>` + [trophy, palm, carIcon][i](0, 0, 1.3);
        };
        s += phoneObj({ x: 1250, y: 470, s: 1.15, screen: scr, t });
        const dk = 1 - prog(T, B.e + 1.6, 1.2);
        if (dk > 0) s += g(`translate(520,250) scale(${.6 + .4 * dk})`, `<g opacity="${dk}"><rect x="-200" y="-110" width="400" height="200" fill="#fff" stroke="${C.ink}" stroke-width="9"/><text y="15" text-anchor="middle" font-family="Inter" font-weight="900" font-size="64" fill="${C.ink}">MY DREAM</text></g>`);
        s += blocky({ x: 520, y: FLOOR, s: .72, expr: 'sad', pose: 'phone', phone: 'glow', look: [.9, -.3], leafG: .14, t, lit: .3 });
      }
    }
    c.cam.zoom = 1 + T * .006;
    return s + vignette(.35);
  },

  // ============ Rigged game -> change the rules ============
  rig(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#1b1430"/>` + pixelGrid('#8c6bff', .12) + floorRect('#2a2040');
    if (T < B.c) {
      s += phoneObj({ x: 1380, y: 500, s: 1.35, rot: -3, screen: feedScreen(t, 1100), t });
      s += hpBar(120, 120, 560, 'YOU', .12, '#74C94C') + hpBar(1220, 120, 560, 'PHONE  LV.99', 1, C.red);
      const tapping = T >= B.b;
      s += blocky({ x: 520, y: FLOOR, s: .78, expr: tapping ? 'determined' : 'confused', pose: 'point', arms: tapping ? { L: -6, R: -95 + Math.sin(t * 40) * 12 } : null, look: [1, -.4], leafG: .14, t });
      if (tapping) { s += bigText('PLAY HARDER?', 520, 290, 80, prog(T, B.b, .2), '#fff'); s += stamp('NOPE', 1380, 540, prog(T, B.b + .8, .2), C.red, -8, 120); }
    } else {
      s += rays(CX, 460, t, '#FFD93B', .16);
      const k = backOut(prog(T, B.c, .4));
      s += g(`translate(${CX},440) scale(${k})`, block(-330, -230, 660, 460, '#3E8A5E', '#2C6A45', 24, 12) +
        `<text y="-40" text-anchor="middle" font-family="Inter" font-weight="900" font-size="110" fill="#fff" stroke="${C.ink}" stroke-width="16" paint-order="stroke">NEW</text><text y="100" text-anchor="middle" font-family="Inter" font-weight="900" font-size="110" fill="${C.yellow}" stroke="${C.ink}" stroke-width="16" paint-order="stroke">RULES</text>`);
      s += blocky({ x: 330, y: FLOOR + 30, s: .7, expr: 'smirk', pose: 'fists', leafG: .16, t });
      if (T < B.c + .3) c.cam.shake = 7;
    }
    c.cam.zoom = 1 + T * .006;
    return s + vignette(.55);
  },

  // ============ RULE 1: make it harder to start ============
  r1(c) {
    const { t, T, B } = c;
    let s = '';
    if (T < B.d && T >= B.c) {
      // delete apps
      s = `<rect width="${W}" height="${H}" fill="#2E7DD7"/>` + pixelGrid('#fff', .07) + floorRect('#1F4E8A');
      const tc = T - B.c;
      const fly = [prog(tc, .5, .6), prog(tc, .9, .6)];
      s += phoneObj({ x: 820, y: 470, s: 1.15, screen: appGrid(1, t, fly.map((f, i) => f > 0 ? [0, 5][i] : -1)), t });
      s += trashBin(1500, 800, 1.1);
      fly.forEach((f, i) => {
        if (f <= 0 || f >= 1) return;
        const from = [[820 - 82 * 1.15, 470 - 170 * 1.15], [820 + 82 * 1.15, 470 - 70 * 1.15]][i];
        const x = lerp(from[0], 1500, f), y = lerp(from[1], 680, f) - Math.sin(f * Math.PI) * 300;
        s += `<rect x="${x - 40}" y="${y - 40}" width="80" height="80" rx="10" fill="${['#FF5FA2', '#A66BFF'][i]}" stroke="${C.ink}" stroke-width="6" transform="rotate(${f * 360},${x},${y})"/>`;
      });
      s += bigText('DELETE', 1500, 560, 80, prog(tc, 1.4, .3), C.red, -5);
    } else if (T >= B.d) {
      // every extra step = a choice : staircase
      s = `<rect width="${W}" height="${H}" fill="#87C3F0"/>` + floorRect('#74C94C');
      const steps = ['UNLOCK', 'FIND APP', 'LOG IN'];
      steps.forEach((lb, i) => {
        const x = 700 + i * 300, h = 120 + i * 120;
        s += block(x, FLOOR - h, 300, h, '#C9A26B', '#9C7A4A', 20, 9);
        s += bigText(lb, x + 150, FLOOR - h + 70, 48, prog(T, B.d + .3 + i * .35, .25), '#fff');
      });
      s += phoneObj({ x: 1660, y: FLOOR - 360 - 120, s: .5, screen: 'glow', t });
      s += blocky({ x: 430, y: FLOOR, s: .7, expr: 'smirk', pose: 'hips', look: [1, -.5], leafG: .3, t });
      s += bigText('EVERY STEP = A CHOICE', CX, 150, 90, prog(T, B.d + 1.4, .3), C.yellow);
    } else {
      // door scene
      s = `<rect width="${W}" height="${H}" fill="url(#bgRoom)"/>` + floorRect('#B59A74');
      const tb = T - B.b, fly = prog(tb, .9, .7), closeK = easeIn(prog(tb, 1.75, .25));
      s += `<rect x="1460" y="${FLOOR - 230}" width="180" height="30" fill="#7b5a3c" stroke="${C.ink}" stroke-width="7"/>`;
      if (fly >= 1 && closeK < 1) s += phoneObj({ x: 1550, y: FLOOR - 255, s: .2, rot: 90, screen: 'dark' });
      s += door(1400, closeK);
      if (fly > 0 && fly < 1) s += phoneObj({ x: lerp(760, 1550, fly), y: lerp(420, FLOOR - 255, fly) - Math.sin(fly * Math.PI) * 300, s: .3, rot: fly * 540, screen: 'glow' });
      const pose = T < B.b ? 'phone' : tb < .7 ? 'phone' : tb < 1.2 ? 'throw' : 'dust';
      const arms = pose === 'dust' ? { L: -40 + Math.sin(t * 22) * 15, R: 40 - Math.sin(t * 22) * 15 } : null;
      s += blocky({ x: 620, y: FLOOR, s: .78, expr: closeK > .9 ? 'relieved' : 'determined', pose, arms, phone: pose === 'phone' ? 'glow' : null, look: [1, -.2], leafG: .24, t });
      if (closeK > .9) s += bigText('Zzz', 1560, 230, 100, prog(tb, 2.0, .3), '#fff', -8);
      if (closeK > .95 && tb < 2.2) c.cam.shake = 8;
    }
    s += ruleCard(1, 'MAKE IT HARDER', T < B.b ? prog(T, 0, .4) : 1 - prog(T, B.b, .3) > 0 ? 1 - easeIn(prog(T, B.b, .3)) : 0, '#FF8A3C');
    c.cam.zoom = 1 + T * .004;
    return s + vignette(.35);
  },

  // ============ RULE 2: make it boring ============
  r2(c) {
    const { t, T, B } = c;
    let s = '';
    if (T < B.d) {
      const sat = 1 - easeInOut(prog(T, B.b + .6, .7));
      s = `<rect width="${W}" height="${H}" fill="${mixHex('#55565c', '#2E7DD7', sat)}"/>` + pixelGrid('#fff', .07) + floorRect(mixHex('#3A3B40', '#1F4E8A', sat));
      s += phoneObj({ x: 860, y: 470, s: 1.15, screen: appGrid(sat, t), t });
      if (T >= B.c) {
        const tc = T - B.c;
        const names = ['LIKE', 'SALE!', 'NEW POST', '+12', 'STREAK', 'MOM'];
        names.forEach((n, i) => {
          const k = prog(tc, .1 + i * .15, .2), gone = n !== 'MOM' ? prog(tc, 1.8 + i * .08, .25) : 0;
          if (k <= 0 || gone >= 1) return;
          const x = 1380 + (i % 2) * 250, y = 180 + Math.floor(i / 2) * 170;
          s += g(`translate(${x},${y - gone * 60}) scale(${backOut(k) * (1 - gone)})`, `<rect x="-115" y="-55" width="230" height="110" fill="${n === 'MOM' ? '#74C94C' : '#fff'}" stroke="${C.ink}" stroke-width="7"/><text y="16" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="${C.ink}">${n}</text>`);
        });
        s += bigText('MUTE', 1500, 820, 100, prog(tc, 1.7, .25), C.red, -5);
      }
      s += blockyHead({ x: 300, y: 760, s: .7, expr: sat < .5 ? 'bored' : 'neutral', look: [1, -.5], leafG: .3, t, blink: blinkAt(t, 5) });
      if (T >= B.b + 1.2 && T < B.c) s += bigText('meh.', 300, 520, 110, prog(T, B.b + 1.2, .3), '#fff', -6);
    } else {
      // forgotten phone gathering dust, Sprout walks off
      s = `<rect width="${W}" height="${H}" fill="url(#bgRoom)"/>` + floorRect('#B59A74');
      s += block(260, 700, 420, 40, '#7b5a3c', '#5a4129', 14, 8) + `<rect x="300" y="740" width="30" height="190" fill="#7b5a3c" stroke="${C.ink}" stroke-width="7"/><rect x="610" y="740" width="30" height="190" fill="#7b5a3c" stroke="${C.ink}" stroke-width="7"/>`;
      s += phoneObj({ x: 470, y: 685, s: .22, rot: 90, screen: 'dark' });
      for (let i = 0; i < 10; i++) { const ph = ((t * .4 + hash(i)) % 1); s += `<rect x="${380 + hash(i + 2) * 200}" y="${640 - ph * 120}" width="8" height="8" fill="#fff" opacity="${.6 * Math.sin(ph * Math.PI)}"/>`; }
      s += `<path d="M380,660 L440,600 M400,660 L420,620" stroke="#ddd" stroke-width="3" opacity="${prog(T, B.d + .5, .5)}"/>`;
      const wk = prog(T, B.d + .3, 2.5);
      s += blocky({ x: lerp(900, 1700, wk), y: FLOOR, s: .72, expr: 'happy', pose: 'idle', walk: wk > 0 && wk < 1 ? 1 : 0, look: [1, 0], leafG: .34, t });
      s += bigText('FORGOTTEN', 470, 380, 90, prog(T, B.d + 1, .3), '#fff', -4);
    }
    s += ruleCard(2, 'MAKE IT BORING', T < B.b ? prog(T, 0, .4) : 1 - easeIn(prog(T, B.b, .3)), '#8A8D96');
    c.cam.zoom = 1 + T * .004;
    return s + vignette(.35);
  },

  // ============ RULE 3: replace, don't remove ============
  r3(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#3E8A5E"/>` + pixelGrid('#fff', .07) + floorRect('#2C6A45');
    if (T < B.c) {
      s += pixelBrain(CX, 420, 1.1, '#FF8FB8', prog(T, B.b, .35));
      s += g(`translate(${CX + 260},230) scale(${backOut(prog(T, B.b + .5, .3))})`, `<rect x="-130" y="-60" width="260" height="110" fill="#fff" stroke="${C.ink}" stroke-width="8"/><text y="18" text-anchor="middle" font-family="Inter" font-weight="900" font-size="56" fill="${C.ink}">WANT!</text>`);
      if (T >= B.b) c.cam.shake = 1;
    } else if (T < B.d) {
      const its = [['book', bookIcon, 'BOOK'], ['walk', (x, y, s) => g(`translate(${x},${y}) scale(${s})`, block(-90, -40, 180, 80, '#fff', '#CFCFCF', 14, 8) + `<rect x="-90" y="20" width="180" height="22" fill="${C.red}" stroke="${C.ink}" stroke-width="6"/>`), 'WALK'], ['push', dumbbell, '10 PUSH-UPS']];
      its.forEach(([w, fn, lb], i) => {
        const t0 = wordAt(c, 'c', w); if (T < t0) return;
        const x = 420 + i * 540, k = prog(T, t0, .3);
        s += g(`translate(${x},460) scale(${backOut(k)})`, fn(0, 0, 1.4));
        s += bigText(lb, x, 720, 70, k, C.yellow);
      });
      s += bigText('DECIDE BEFORE', CX, 160, 90, prog(T, B.c, .3), '#fff');
    } else {
      const td = T - B.d;
      const grab = td > 1.2;
      s += phoneObj({ x: 1400, y: 760 + (td < 1.2 ? Math.sin(t * 50) * 6 : 0), s: .5, rot: 90, screen: 'glow' });
      if (td < 1.2) s += bigText('URGE!', 1400, 560, 100, prog(td, .1, .2), C.red, -5);
      s += blocky({ x: 700, y: FLOOR, s: .78, expr: grab ? 'happy' : 'determined', pose: grab ? 'phone' : 'idle', phone: grab ? (sx, sy, sw, sh) => `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#4DA3FF"/><rect x="-90" y="-180" width="180" height="20" fill="#fff"/>` : null, look: [1, 0], leafG: .4, t });
      if (grab) s += bigText('ANSWER READY', 700, 140, 90, prog(td, 1.3, .3), C.yellow);
    }
    s += ruleCard(3, 'REPLACE IT', T < B.b ? prog(T, 0, .4) : 1 - easeIn(prog(T, B.b, .3)), '#74C94C');
    c.cam.zoom = 1 + T * .004;
    return s + vignette(.35);
  },

  // ============ RULE 4: what am I here for? ============
  r4(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#2C4A6B"/>` + rays(CX, 500, t, '#fff', .06) + floorRect('#1F3550');
    const qk = prog(T, wordAt(c, 'b', 'what'), .35);
    const drop = prog(T, B.c + .85, .5);
    if (qk > 0) {
      const txt = T < B.c ? ['WHAT AM I', 'HERE FOR?'] : ['...', ''];
      s += g(`translate(1240,${330 + Math.sin(t * 3) * 8}) scale(${backOut(qk)})`, `<rect x="-62" y="210" width="40" height="40" fill="#fff" stroke="${C.ink}" stroke-width="7"/><rect x="-110" y="270" width="24" height="24" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
        `<rect x="-330" y="-150" width="660" height="330" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` +
        `<text y="${txt[1] ? -10 : 40}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="84" fill="${C.ink}">${txt[0]}</text><text y="84" text-anchor="middle" font-family="Inter" font-weight="900" font-size="84" fill="${C.ink}">${txt[1]}</text>`);
    }
    s += blocky({ x: 760, y: FLOOR, s: .8, expr: T < B.c ? 'confused' : drop > 0 ? 'smirk' : 'neutral', pose: drop > 0 ? 'hips' : 'phone', phone: drop > 0 ? null : 'glow', look: [.6, -1], leafG: .45, t, blink: blinkAt(t, 6) });
    if (drop > 0 && drop < 1) s += phoneObj({ x: 860, y: lerp(380, 1300, easeIn(drop)), s: .45, rot: drop * 140, screen: 'glow' });
    if (drop >= 1 && T < B.c + 1.6) c.cam.shake = 5;
    s += ruleCard(4, 'ASK ONE QUESTION', T < B.b ? prog(T, 0, .4) : 1 - easeIn(prog(T, B.b, .3)), '#A66BFF');
    c.cam.zoom = 1 + T * .004;
    return s + vignette(.4);
  },

  // ============ Days 1 -> 30 ============
  days(c) {
    const { t, T, B } = c;
    const kc = easeInOut(prog(T, B.c - .1, .5)), kd = easeInOut(prog(T, B.d + .6, .8));
    let s = `<rect width="${W}" height="${H}" fill="${mixHex('#45464d', '#2E5C86', kc)}"/>`;
    if (kd > 0) s += `<rect width="${W}" height="${H}" fill="url(#bgSunrise)" opacity="${kd}"/>` + `<rect x="1300" y="${lerp(900, 200, kd)}" width="340" height="340" fill="#FFE08A" stroke="#FFD36B" stroke-width="30" opacity="${kd}"/>` + rays(1470, lerp(1070, 370, kd), t, '#FFF3C4', .2 * kd);
    s += floorRect(mixHex('#2f3035', '#3E8A5E', kd));
    let day = 1;
    if (T >= B.b) day = Math.round(lerp(1, 3, easeOut(prog(T, B.b, .4))));
    if (T >= B.c) day = Math.round(lerp(3, 7, easeOut(prog(T, B.c, .5))));
    if (T >= B.d) day = Math.round(lerp(7, 30, easeOut(prog(T, B.d, 1.4))));
    s += bigText(`DAY ${day}`, CX, 190, 170, 1, kd > .5 ? C.yellow : '#fff');
    const leafG = lerp(.2, .5, kc) + kd * .5;
    let expr = 'sad', pose = 'idle', arms = null;
    if (T >= B.b && T < B.c) { expr = 'confused'; arms = { L: -6, R: 10 + Math.sin(t * 14) * 6 }; }
    if (T >= B.c) expr = 'calm';
    if (T >= B.e) { expr = 'happy'; pose = 'phone'; }
    if (T >= B.g) { pose = 'cheer'; }
    const holding = T >= B.e && T < B.g ? (sx, sy, sw, sh) => `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#4DA3FF"/><rect x="-90" y="-180" width="180" height="20" fill="#fff"/><rect x="-90" y="-140" width="120" height="16" fill="#fff"/>` : null;
    s += blocky({ x: CX, y: FLOOR, s: .78, expr, pose, arms, phone: holding, leafG, t, blink: blinkAt(t, 7), look: [0, T < B.b ? .8 : 0] });
    if (T >= B.b && T < B.c) s += bigText('?', CX + 260, 420, 140, prog(T, B.b + .8, .3), '#fff');
    if (T >= B.f && T < B.g) s += g(`translate(${CX + 420},460) scale(${backOut(prog(T, B.f, .3))})`, `<circle r="110" fill="#fff" stroke="${C.ink}" stroke-width="10"/><circle r="72" fill="${C.red}" stroke="${C.ink}" stroke-width="8"/><circle r="36" fill="#fff" stroke="${C.ink}" stroke-width="8"/>`) + bigText('FOCUS', CX + 420, 650, 80, prog(T, B.f, .3), C.yellow);
    if (T >= B.d) s += sparkles(t, CX, 400, 420, 14, c.sceneStart + B.d);
    c.cam.zoom = 1 + T * .004;
    return s + vignette(.35);
  },

  // ============ Outro + end screen ============
  end(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgSunrise)"/>` + `<rect x="1300" y="200" width="340" height="340" fill="#FFE08A" stroke="#FFD36B" stroke-width="30"/>` + rays(1470, 370, t, '#FFF3C4', .2);
    s += floorRect('#3E8A5E');
    const endscreen = T >= B.d + 1.6;
    if (!endscreen) {
      s += blocky({ x: CX, y: FLOOR, s: .8, expr: T >= B.c ? 'happy' : 'smirk', pose: T >= B.c ? 'wave' : T >= B.b ? 'hips' : 'phone', arms: T >= B.c ? { L: -6, R: -160 + Math.sin(t * 8) * 18 } : null, phone: T < B.b ? 'dark' : null, leafG: 1, t, blink: blinkAt(t, 8) });
      s += bigText('TOOL ✓', 420, 330, 130, prog(T, .3, .3), C.yellow, -3);
      if (T >= B.b) s += bigText('BOSS ✗', 420, 520, 130, prog(T, B.b + .1, .3), '#fff', 3);
      if (T >= B.d) s += bigText('ONE SMALL STEP AT A TIME', CX, 130, 80, prog(T, B.d, .3), '#fff');
      s += sparkles(t, CX, 420, 420, 8, c.sceneStart);
    } else {
      // YouTube end screen layout: 2 video slots + subscribe circle (elements are added in YouTube Studio)
      const k = prog(T, B.d + 1.6, .4);
      s += `<rect width="${W}" height="${H}" fill="#000" opacity="${.35 * k}"/>`;
      s += bigText('WATCH NEXT', CX, 170, 90, k, '#fff');
      s += g(`translate(0,0) scale(1)`, `<rect x="150" y="300" width="720" height="405" fill="#ffffff22" stroke="#fff" stroke-width="6" stroke-dasharray="20 14" opacity="${k}"/><rect x="1050" y="300" width="720" height="405" fill="#ffffff22" stroke="#fff" stroke-width="6" stroke-dasharray="20 14" opacity="${k}"/>`);
      s += blocky({ x: CX, y: FLOOR + 120, s: .45, expr: 'happy', pose: 'wave', arms: { L: -6, R: -160 + Math.sin(t * 8) * 18 }, leafG: 1, t });
    }
    c.cam.zoom = 1 + T * .002;
    return s + vignette(.3);
  },
};
