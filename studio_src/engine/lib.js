// ===== Core helpers + the channel mascot "Sprout" =====
// A cream bean-head in a green hoodie with a sprout on his head.
// The sprout grows as he improves -> visual signature of the channel.

const C = {
  ink: '#151515', skin: '#F3E3C3', skinShade: '#DCC7A2', hoodie: '#3E8A5E', hoodieDark: '#2F6B48',
  pants: '#2A2B33', leaf: '#74C94C', leafDark: '#4E9A30', yellow: '#FFD93B', red: '#FF4B4B',
  pink: '#FF5FA2', white: '#FFFFFF', bag: '#9A7FB0'
};
var W = (typeof FW !== "undefined") ? FW : 1080, H = (typeof FH !== "undefined") ? FH : 1920;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, d) => clamp((t - a) / d);
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const backOut = k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const elastic = k => k === 0 ? 0 : k === 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * (2 * Math.PI) / 3) + 1;
const lerp2 = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
function mixHex(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp(pa >> 16, pb >> 16, k)), g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, k)), bl = Math.round(lerp(pa & 255, pb & 255, k));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}
function gray(hex) { const p = parseInt(hex.slice(1), 16); const l = Math.round(0.3 * (p >> 16) + 0.59 * ((p >> 8) & 255) + 0.11 * (p & 255)); return mixHex('#000000', '#ffffff', l / 255); }
const g = (tr, inner, extra = '') => `<g transform="${tr}" ${extra}>${inner}</g>`;

// ---------- face ----------
const EXPR = {
  neutral:    { lid: 0.1, brow: 0, browY: 0, mouth: 'line' },
  tired:      { lid: 0.5, brow: -10, browY: 4, mouth: 'down', bags: 1 },
  dead:       { lid: 0.62, brow: -6, browY: 6, mouth: 'wobble', bags: 1.4, pupil: 0.7 },
  shocked:    { lid: 0, eye: 1.18, brow: -6, browY: -16, mouth: 'O', pupil: 0.65, sweat: 1 },
  sad:        { lid: 0.25, brow: -20, browY: 0, mouth: 'frown' },
  determined: { lid: 0.3, brow: 22, browY: 6, mouth: 'tight' },
  happy:      { lid: 0, brow: -6, browY: -8, mouth: 'grin', blush: 1 },
  calm:       { closed: 1, brow: -4, browY: -4, mouth: 'smile', blush: .6 },
  bored:      { lid: 0.55, brow: 0, browY: 4, mouth: 'flat' },
  confused:   { lid: 0.05, brow: 0, browY: 0, mouth: 'squiggle', oneBrow: 1 },
  smirk:      { lid: 0.2, brow: 8, browY: 2, mouth: 'smirk' },
  relieved:   { closed: 1, brow: -12, browY: -2, mouth: 'smile' },
};

function face({ expr = 'neutral', look = [0, 0], blink = 0, t = 0 }) {
  const e = EXPR[expr] || EXPR.neutral;
  let out = '';
  const eyeS = e.eye || 1;
  for (const side of [-1, 1]) {
    const ex = side * 44, ey = -6;
    if (e.closed) {
      out += `<path d="M${ex - 22},${ey + 4} Q${ex},${ey - 18} ${ex + 22},${ey + 4}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>`;
    } else {
      const open = clamp(1 - blink);
      const rx = 24 * eyeS, ry = 29 * eyeS * Math.max(0.08, open);
      out += `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
      if (open > 0.25) {
        const pr = 12 * (e.pupil || 1);
        out += `<circle cx="${ex + look[0] * 9}" cy="${ey + look[1] * 10 + (e.lid || 0) * 8}" r="${pr}" fill="${C.ink}"/>`;
        out += `<circle cx="${ex + look[0] * 9 - 4}" cy="${ey + look[1] * 10 - 5 + (e.lid || 0) * 8}" r="${pr * 0.3}" fill="#fff"/>`;
      }
      const lid = (e.lid || 0);
      if (lid > 0.02 && open > 0.1) {
        const ly = ey - ry + 2 * ry * lid;
        out += `<path d="M${ex - rx - 4},${ey - ry - 6} L${ex + rx + 4},${ey - ry - 6} L${ex + rx + 4},${ly} Q${ex},${ly + 3} ${ex - rx - 4},${ly} Z" fill="${C.skin}"/>`;
        out += `<path d="M${ex - rx - 2},${ly} Q${ex},${ly + 3} ${ex + rx + 2},${ly}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
      }
      if (e.bags) {
        out += `<path d="M${ex - 18},${ey + ry + 8} Q${ex},${ey + ry + 8 + 10 * e.bags} ${ex + 18},${ey + ry + 8}" fill="none" stroke="${C.bag}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
      }
    }
    // brows
    let ang = (e.brow || 0) * side * -1; // positive brow => inner end down (angry)
    let by = ey - 48 + (e.browY || 0);
    if (e.oneBrow && side === 1) by -= 16;
    out += g(`translate(${ex},${by}) rotate(${ang})`, `<path d="M-22,0 L22,0" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>`);
  }
  // mouth
  const my = 58, m = e.mouth;
  const sw = `stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"`;
  if (m === 'line') out += `<path d="M-20,${my} L20,${my}" ${sw} fill="none"/>`;
  if (m === 'tight') out += `<path d="M-16,${my} Q0,${my - 3} 18,${my - 4}" ${sw} fill="none"/>`;
  if (m === 'down') out += `<path d="M-20,${my + 4} Q0,${my - 6} 20,${my + 4}" ${sw} fill="none"/>`;
  if (m === 'frown') out += `<path d="M-26,${my + 8} Q0,${my - 12} 26,${my + 8}" ${sw} fill="none"/>`;
  if (m === 'flat') out += `<path d="M-14,${my} L16,${my + 2}" ${sw} fill="none"/>`;
  if (m === 'smile') out += `<path d="M-26,${my - 6} Q0,${my + 18} 26,${my - 6}" ${sw} fill="none"/>`;
  if (m === 'smirk') out += `<path d="M-18,${my + 2} Q4,${my + 8} 24,${my - 8}" ${sw} fill="none"/>`;
  if (m === 'wobble') out += `<path d="M-22,${my + 4} q7,-7 11,0 t11,0 t11,0 t11,0" ${sw} fill="none"/>`;
  if (m === 'squiggle') out += `<path d="M-20,${my + 2} q10,-10 20,0 t20,0" ${sw} fill="none"/>`;
  if (m === 'O') out += `<ellipse cx="0" cy="${my + 6}" rx="16" ry="22" fill="#5a1d1d" ${sw}/>`;
  if (m === 'grin') out += `<path d="M-34,${my - 8} Q0,${my - 2} 34,${my - 8} Q30,${my + 34} 0,${my + 34} Q-30,${my + 34} -34,${my - 8} Z" fill="#5a1d1d" ${sw}/><path d="M-16,${my + 26} Q0,${my + 14} 16,${my + 26} Q0,${my + 33} -16,${my + 26}Z" fill="#ff7a7a"/>`;
  if (e.blush) out += `<ellipse cx="-78" cy="40" rx="18" ry="10" fill="#ff8f8f" opacity="${.45 * e.blush}"/><ellipse cx="78" cy="40" rx="18" ry="10" fill="#ff8f8f" opacity="${.45 * e.blush}"/>`;
  if (e.sweat) out += `<path d="M96,-60 q12,22 0,30 q-12,-8 0,-30Z" fill="#8fd3ff" stroke="${C.ink}" stroke-width="4"/>`;
  return out;
}

function leaf(gw, t) {
  if (gw <= 0) return '';
  const h = 18 + 78 * gw, ls = 10 + 44 * gw;
  const sway = Math.sin(t * 2.1) * 5;
  const lf = (rot, s) => g(`translate(0,${-h}) rotate(${rot}) scale(${s})`,
    `<path d="M0,0 C14,-14 40,-16 56,-4 C40,12 14,12 0,0Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="${6 / s}"/><path d="M4,0 L44,-4" stroke="${C.leafDark}" stroke-width="${3 / s}" fill="none"/>`);
  let s = `<path d="M0,0 Q${-6},${-h * .5} 0,${-h}" stroke="${C.leafDark}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0,0 Q${-6},${-h * .5} 0,${-h}" stroke="${C.leaf}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += lf(-28, ls / 56);
  s += g('scale(-1,1)', lf(-28, ls / 56 * .92));
  if (gw > .75) s += g(`translate(0,${-h * .45})`, lf(-50, (ls / 56) * .55 * ((gw - .75) / .25)));
  return g(`rotate(${sway})`, s);
}

function head({ expr, look, blink, leafG = 0, t = 0, lit = 0 }) {
  let s = '';
  s += leaf(leafG, t).replace('<g ', '<g ') ; // stem behind
  s = g('translate(0,-108)', s);
  s += `<ellipse cx="0" cy="0" rx="128" ry="116" fill="${C.skin}" stroke="${C.ink}" stroke-width="10"/>`;
  s += `<path d="M-100,60 Q0,130 100,60 Q60,108 0,110 Q-60,108 -100,60Z" fill="${C.skinShade}" opacity=".55"/>`;
  s += face({ expr, look, blink, t });
  if (lit > 0) s += `<ellipse cx="0" cy="0" rx="124" ry="112" fill="url(#phoneLit)" opacity="${lit}"/>`;
  return s;
}

function arm(sx, sy, hx, hy, side, col) {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2;
  const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  const bend = 26 * side;
  const cx = mx + (-dy / L) * bend * -1, cy = my + (dx / L) * bend * -1;
  const d = `M${sx},${sy} Q${cx},${cy} ${hx},${hy}`;
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="40" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="28" stroke-linecap="round"/>` +
    `<circle cx="${hx}" cy="${hy}" r="20" fill="${C.skin}" stroke="${C.ink}" stroke-width="7"/>`;
}

const POSES = {
  idle: { L: [-96, -88], R: [96, -88] },
  fists: { L: [-118, -205], R: [118, -205] },
  phone: { L: [-96, -88], R: [40, -250] },
  shrug: { L: [-175, -250], R: [175, -250] },
  throw: { L: [-96, -100], R: [175, -330] },
  cheer: { L: [-150, -400], R: [150, -400] },
  dust: { L: [-24, -150], R: [24, -150] },
  hips: { L: [-120, -120], R: [120, -120] },
};

// Full-body character. (x,y) = between the feet.
function sprout(o) {
  const { x = 540, y = 1500, s = 1, expr = 'neutral', look = [0, 0], blink = 0, leafG = .2, t = 0, lit = 0,
    pose = 'idle', hands = null, phone = null, flip = false, bob = 1, rot = 0 } = o;
  const P = hands || POSES[pose] || POSES.idle;
  const by = Math.sin(t * 3) * 4 * bob; // breathing
  let o2 = '';
  // legs + shoes
  o2 += `<path d="M-36,-90 L-42,-8" stroke="${C.ink}" stroke-width="48" stroke-linecap="round"/><path d="M-36,-90 L-42,-8" stroke="${C.pants}" stroke-width="36" stroke-linecap="round"/>`;
  o2 += `<path d="M36,-90 L42,-8" stroke="${C.ink}" stroke-width="48" stroke-linecap="round"/><path d="M36,-90 L42,-8" stroke="${C.pants}" stroke-width="36" stroke-linecap="round"/>`;
  o2 += `<ellipse cx="-50" cy="0" rx="40" ry="20" fill="#f4f4f4" stroke="${C.ink}" stroke-width="7"/><ellipse cx="50" cy="0" rx="40" ry="20" fill="#f4f4f4" stroke="${C.ink}" stroke-width="7"/>`;
  let up = '';
  // torso (hoodie)
  up += `<path d="M-74,-238 Q0,-262 74,-238 L86,-92 Q0,-70 -86,-92 Z" fill="${C.hoodie}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>`;
  up += `<path d="M-40,-140 L40,-140 L46,-100 L-46,-100Z" fill="${C.hoodieDark}" stroke="${C.ink}" stroke-width="5"/>`;
  up += `<path d="M-14,-236 L-18,-190 M14,-236 L18,-190" stroke="#e9e9e9" stroke-width="5" stroke-linecap="round"/>`;
  up += arm(-64, -222, P.L[0], P.L[1], -1, C.hoodie);
  up += arm(64, -222, P.R[0], P.R[1], 1, C.hoodie);
  if (phone) up += phoneObj({ x: P.R[0] + 4, y: P.R[1] - 46, s: 0.62, screen: phone, rot: 6, t });
  up += g('translate(0,-350)', head({ expr, look, blink, leafG, t, lit }));
  o2 += g(`translate(0,${by})`, up);
  return g(`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`, o2);
}

// Just the head (for close-ups). (x,y) = head center
function sproutHead(o) {
  const { x = 540, y = 900, s = 1, expr = 'neutral', look = [0, 0], blink = 0, leafG = .2, t = 0, lit = 0, rot = 0 } = o;
  return g(`translate(${x},${y}) rotate(${rot}) scale(${s})`, head({ expr, look, blink, leafG, t, lit }));
}

// blink cycle helper
function blinkAt(t, seed = 0) {
  const period = 3.1 + hash(seed) * 1.5;
  const ph = (t + seed * 0.7) % period;
  return ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0;
}

// ---------- props ----------
function phoneObj({ x, y, s = 1, rot = 0, screen = 'glow', t = 0, extra = '' }) {
  // base phone size 300 x 560
  let sc = '';
  const sx = -130, sy = -255, sw = 260, sh = 510;
  if (typeof screen === 'function') sc = screen(sx, sy, sw, sh);
  else if (screen === 'glow') sc = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26" fill="url(#screenGlow)"/>`;
  else if (screen === 'dark') sc = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26" fill="#22252e"/>`;
  else if (screen === 'back') sc = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26" fill="#2d3040"/><circle cx="-80" cy="-200" r="22" fill="#111" stroke="#444" stroke-width="5"/>`;
  return g(`translate(${x},${y}) rotate(${rot}) scale(${s})`,
    `<rect x="-150" y="-280" width="300" height="560" rx="44" fill="#1c1d24" stroke="${C.ink}" stroke-width="10"/>` +
    `<clipPath id="scr${Math.round(x)}_${Math.round(y)}"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="26"/></clipPath>` +
    `<g clip-path="url(#scr${Math.round(x)}_${Math.round(y)})">${sc}</g>` +
    (screen !== 'back' ? `<rect x="-36" y="-268" width="72" height="12" rx="6" fill="#0b0b0f"/>` : '') + extra);
}

function heart(x, y, s, col = C.red) {
  return g(`translate(${x},${y}) scale(${s})`, `<path d="M0,30 C-50,-5 -40,-45 -18,-45 C-6,-45 0,-36 0,-28 C0,-36 6,-45 18,-45 C40,-45 50,-5 0,30Z" fill="${col}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`);
}
function star(x, y, s, col = C.yellow) {
  let p = '';
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = -Math.PI / 2 + i * Math.PI / 5; p += `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)} `; }
  return g(`translate(${x},${y}) scale(${s})`, `<polygon points="${p}" fill="${col}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`);
}
function flame(x, y, s, col = '#FF8A1F') {
  return g(`translate(${x},${y}) scale(${s})`, `<path d="M0,40 C-38,40 -42,0 -20,-20 C-16,-4 -6,-2 -6,-10 C-6,-30 10,-40 8,-52 C30,-36 44,-6 36,14 C30,32 18,40 0,40Z" fill="${col}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M0,34 C-14,34 -16,18 -6,8 C-2,16 8,14 6,4 C18,14 16,34 0,34Z" fill="${C.yellow}"/>`);
}
function playIcon(x, y, s, col = '#4DA3FF') {
  return g(`translate(${x},${y}) scale(${s})`, `<circle r="42" fill="${col}" stroke="${C.ink}" stroke-width="7"/><path d="M-12,-20 L22,0 L-12,20Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`);
}
const SYMS = [heart, star, flame, playIcon];

function badge(n, x, y, k) {
  if (k <= 0) return '';
  const s = backOut(clamp(k));
  return g(`translate(${x},${y}) scale(${s}) rotate(${(1 - clamp(k)) * -20})`,
    `<circle r="92" fill="${C.ink}"/><circle r="80" fill="${C.yellow}" stroke="${C.ink}" stroke-width="8"/>` +
    `<text y="38" text-anchor="middle" font-family="Inter" font-weight="900" font-size="120" fill="${C.ink}">${n}</text>`);
}

function bigText(txt, x, y, size, k, col = '#fff', rot = 0) {
  if (k <= 0) return '';
  const s = backOut(clamp(k));
  return g(`translate(${x},${y}) scale(${s}) rotate(${rot})`,
    `<text text-anchor="middle" font-family="Inter" font-weight="900" font-size="${size}" fill="${col}" stroke="${C.ink}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round" letter-spacing="-2">${txt}</text>`);
}

function rays(cx, cy, t, col = '#ffffff', op = .12, n = 16) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + t * 0.15, a1 = a0 + Math.PI / n;
    s += `<path d="M${cx},${cy} L${cx + 2400 * Math.cos(a0)},${cy + 2400 * Math.sin(a0)} L${cx + 2400 * Math.cos(a1)},${cy + 2400 * Math.sin(a1)}Z" fill="${col}" opacity="${op}"/>`;
  }
  return s;
}

function bubbles(t, t0, x0, y0, n, col = C.pink) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const st = t0 + i * 0.12;
    const k = (t - st) / 1.6;
    if (k < 0 || k > 1) continue;
    const x = x0 + (hash(i) - .5) * 360 + Math.sin(k * 9 + i) * 20;
    const y = y0 - k * 700;
    const r = 14 + hash(i + 9) * 26;
    s += `<g opacity="${1 - k * k}"><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${C.ink}" stroke-width="5"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .28}" fill="#fff" opacity=".8"/></g>`;
  }
  return s;
}

function sparkles(t, cx, cy, rad, n, t0) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t - t0) * 1.3 + hash(i)) % 1;
    if (t < t0) continue;
    const a = hash(i + 3) * Math.PI * 2, r = rad * (0.5 + hash(i + 7) * 0.6);
    const sc = Math.sin(ph * Math.PI) * (0.5 + hash(i + 1) * .6);
    s += g(`translate(${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}) scale(${sc})`,
      `<path d="M0,-30 Q4,-4 30,0 Q4,4 0,30 Q-4,4 -30,0 Q-4,-4 0,-30Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="4"/>`);
  }
  return s;
}

function vignette(op = .55) {
  return `<rect width="${W}" height="${H}" fill="url(#vig)" opacity="${op}"/>`;
}

const DEFS = `<defs>
<radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="1"/></radialGradient>
<radialGradient id="phoneLit" cx="70%" cy="15%" r="90%"><stop offset="0%" stop-color="#9fd0ff" stop-opacity=".75"/><stop offset="100%" stop-color="#3a6bff" stop-opacity="0"/></radialGradient>
<radialGradient id="screenGlow" cx="50%" cy="40%" r="80%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#bfe0ff"/><stop offset="100%" stop-color="#6fa8ff"/></radialGradient>
<radialGradient id="glowBlue" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8cc4ff" stop-opacity=".55"/><stop offset="100%" stop-color="#8cc4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="glowWarm" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd36b" stop-opacity=".8"/><stop offset="100%" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="bgWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF8A3C"/><stop offset="100%" stop-color="#C2361F"/></linearGradient>
<linearGradient id="bgSunrise" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6FB7E8"/><stop offset="55%" stop-color="#FFC977"/><stop offset="100%" stop-color="#FF8F5A"/></linearGradient>
<linearGradient id="bgNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0B1022"/><stop offset="100%" stop-color="#151C36"/></linearGradient>
<linearGradient id="bgRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E8DCC6"/><stop offset="100%" stop-color="#D2C2A6"/></linearGradient>
<linearGradient id="bgPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2A1240"/><stop offset="100%" stop-color="#4B1E5E"/></linearGradient>
</defs>`;
