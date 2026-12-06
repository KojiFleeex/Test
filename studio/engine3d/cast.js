// ===== Original 2D cast (SVG) – big round heads, thin limbs, role costumes =====
// viewBox 512 x 1024, feet at y≈1005. Returns an SVG string.
const INK = '#1d1d1d';
const SKIN = '#FBF8F1';

const ROLES = {
  king:   { coat: '#C8302E', coat2: '#8E1E1C', trim: 'ermine', hat: 'crown', hair: '#6B3A1E', wig: true, stache: true, legs: '#2A2230', wide: 1.25 },
  prince: { coat: '#2F5FB3', coat2: '#203F7A', trim: '#F2F2F2', hat: 'feather', hair: '#3A2412', wig: true, legs: '#F0F0F0', wide: 1.0, sash: '#E8B53A' },
  guard:  { coat: '#B33A2E', coat2: '#7E241C', trim: '#A7AEB8', hat: 'helmet', legs: '#2A2B33', wide: 1.1, plate: true },
  sci:    { coat: '#7A5236', coat2: '#563823', trim: '#F2F2F2', hat: null, hair: '#D9D9D9', wig: true, specs: true, legs: '#2B2B2B', wide: 1.0 },
  sci2:   { coat: '#2F6B4F', coat2: '#1F4A36', trim: '#F2F2F2', hat: null, hair: '#EDE6D6', wig: true, legs: '#2B2B2B', wide: 1.0 },
  court1: { coat: '#6E4AA8', coat2: '#4C327A', trim: '#F2E3B3', hat: 'tricorn', hair: '#F0F0F0', wig: true, legs: '#F0F0F0', wide: 1.0 },
  court2: { coat: '#E0A92E', coat2: '#B07F17', trim: '#FFFFFF', hat: null, hair: '#E9D7A8', tallHair: true, dress: true, legs: '#2B2B2B', wide: 1.15 },
  court3: { coat: '#2B9C9C', coat2: '#1E6E6E', trim: '#F2F2F2', hat: 'tricorn', hair: '#5A3A22', wig: true, legs: '#F0F0F0', wide: 1.0 },
};

const POSES = {
  idle:   { L: [150, 760], R: [362, 760] },
  raise:  { L: [230, 140], R: [290, 140] },
  strike: { L: [300, 640], R: [340, 650] },
  hold:   { L: [150, 760], R: [420, 600] },
  laugh:  { L: [215, 690], R: [297, 690] },
  shrug:  { L: [70, 520], R: [442, 520] },
  point:  { L: [150, 760], R: [490, 470] },
  hips:   { L: [140, 650], R: [372, 650] },
  carry:  { L: [330, 560], R: [380, 540] },
};

function limb(x1, y1, x2, y2, bend = 20, w = 15) {
  const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2;
  return `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
}

function face(expr) {
  const cx = 256, cy = 312;
  let s = '';
  const ink = `stroke="${INK}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const E = (x) => {
    if (expr === 'laugh' || expr === 'happy') return `<path d="M${x - 22},${cy + 4} Q${x},${cy - 24} ${x + 22},${cy + 4}" ${ink} stroke-width="11"/>`;
    if (expr === 'shocked') return `<circle cx="${x}" cy="${cy - 4}" r="30" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="${x}" cy="${cy - 4}" r="8" fill="${INK}"/>`;
    if (expr === 'smug') return `<ellipse cx="${x}" cy="${cy + 4}" rx="15" ry="11" fill="${INK}"/><path d="M${x - 24},${cy - 6} L${x + 24},${cy - 6}" ${ink} stroke-width="9"/>`;
    if (expr === 'angry') return `<ellipse cx="${x}" cy="${cy + 2}" rx="14" ry="17" fill="${INK}"/>`;
    return `<ellipse cx="${x}" cy="${cy}" rx="15" ry="20" fill="${INK}"/><circle cx="${x - 5}" cy="${cy - 7}" r="5" fill="#fff"/>`;
  };
  s += E(cx - 58) + E(cx + 58);
  // brows
  const B = { neutral: [0, 0], laugh: [-8, -6], happy: [-8, -6], shocked: [0, -26], smug: [10, 0], angry: [22, 6], worried: [-18, 0] }[expr] || [0, 0];
  for (const sd of [-1, 1]) {
    const x = cx + sd * 58, y = cy - 52 + B[1];
    s += `<path d="M${x - 26},${y + sd * -B[0] * .5 * -1} L${x + 26},${y - sd * -B[0] * .5 * -1}" ${ink} stroke-width="12"/>`;
  }
  const my = cy + 72;
  if (expr === 'neutral' || expr === 'worried') s += `<path d="M${cx - 22},${my + (expr === 'worried' ? 6 : 0)} Q${cx},${my - (expr === 'worried' ? 10 : -2)} ${cx + 22},${my + (expr === 'worried' ? 6 : 0)}" ${ink} stroke-width="9"/>`;
  if (expr === 'smug') s += `<path d="M${cx - 30},${my} Q${cx + 6},${my + 14} ${cx + 34},${my - 14}" ${ink} stroke-width="9"/>`;
  if (expr === 'happy') s += `<path d="M${cx - 36},${my - 8} Q${cx},${my + 28} ${cx + 36},${my - 8}" ${ink} stroke-width="9"/>`;
  if (expr === 'laugh') s += `<path d="M${cx - 52},${my - 18} Q${cx},${my - 6} ${cx + 52},${my - 18} Q${cx + 44},${my + 52} ${cx},${my + 54} Q${cx - 44},${my + 52} ${cx - 52},${my - 18}Z" fill="#4a1414" stroke="${INK}" stroke-width="8"/><path d="M${cx - 44},${my - 14} L${cx + 44},${my - 14} L${cx + 40},${my + 2} L${cx - 40},${my + 2}Z" fill="#fff"/><ellipse cx="${cx}" cy="${my + 36}" rx="22" ry="12" fill="#e86a6a"/>`;
  if (expr === 'shocked') s += `<ellipse cx="${cx}" cy="${my + 10}" rx="20" ry="28" fill="#4a1414" stroke="${INK}" stroke-width="8"/>`;
  if (expr === 'angry') s += `<rect x="${cx - 40}" y="${my - 14}" width="80" height="34" rx="6" fill="#fff" stroke="${INK}" stroke-width="8"/><path d="M${cx - 40},${my + 3} L${cx + 40},${my + 3} M${cx - 14},${my - 14} L${cx - 14},${my + 20} M${cx + 14},${my - 14} L${cx + 14},${my + 20}" stroke="${INK}" stroke-width="5"/>`;
  if (expr === 'worried') s += `<path d="M${cx + 120},${cy - 80} q16,30 0,42 q-16,-12 0,-42Z" fill="#8fd3ff" stroke="${INK}" stroke-width="5"/>`;
  return s;
}

function hat(r) {
  const cx = 256;
  if (r.hat === 'crown') return `<path d="M${cx - 110},175 L${cx - 120},60 L${cx - 60},115 L${cx},40 L${cx + 60},115 L${cx + 120},60 L${cx + 110},175Z" fill="#F2C230" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><circle cx="${cx}" cy="140" r="16" fill="#D7263D" stroke="${INK}" stroke-width="5"/><circle cx="${cx - 70}" cy="150" r="10" fill="#2E86DE" stroke="${INK}" stroke-width="4"/><circle cx="${cx + 70}" cy="150" r="10" fill="#2E86DE" stroke="${INK}" stroke-width="4"/>`;
  if (r.hat === 'feather') return `<path d="M${cx - 200},190 Q${cx},120 ${cx + 200},190 Q${cx},215 ${cx - 200},190Z" fill="#2A2A35" stroke="${INK}" stroke-width="8"/><path d="M${cx - 120},175 Q${cx},70 ${cx + 120},175Z" fill="#2A2A35" stroke="${INK}" stroke-width="8"/><path d="M${cx + 60},140 Q${cx + 200},20 ${cx + 230},90 Q${cx + 170},90 ${cx + 80},160Z" fill="#F4F4F4" stroke="${INK}" stroke-width="6"/>`;
  if (r.hat === 'helmet') return `<path d="M${cx - 170},230 Q${cx - 160},80 ${cx},70 Q${cx + 160},80 ${cx + 170},230Z" fill="#A7AEB8" stroke="${INK}" stroke-width="8"/><path d="M${cx - 200},232 L${cx + 200},232" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${cx - 200},232 L${cx + 200},232" stroke="#C9CED6" stroke-width="8" stroke-linecap="round"/><path d="M${cx},70 Q${cx + 20},20 ${cx + 70},30" stroke="#C8302E" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  if (r.hat === 'tricorn') return `<path d="M${cx - 180},200 Q${cx - 120},95 ${cx},110 Q${cx + 120},95 ${cx + 180},200 Q${cx},160 ${cx - 180},200Z" fill="#1F1F28" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${cx - 150},185 Q${cx},150 ${cx + 150},185" stroke="#E8B53A" stroke-width="6" fill="none"/>`;
  return '';
}

function hair(r) {
  const cx = 256;
  let s = '';
  if (r.wig) {
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) s += `<circle cx="${cx + sd * (150 + (i % 2) * 18)}" cy="${250 + i * 50}" r="38" fill="${r.hair}" stroke="${INK}" stroke-width="7"/>`;
  }
  if (r.tallHair) s += `<ellipse cx="${cx}" cy="120" rx="120" ry="110" fill="${r.hair}" stroke="${INK}" stroke-width="8"/><circle cx="${cx + 60}" cy="70" r="20" fill="#FF6FA5" stroke="${INK}" stroke-width="5"/>`;
  return s;
}

export function charSVG(role, expr = 'neutral', pose = 'idle') {
  const r = ROLES[role];
  const P = POSES[pose] || POSES.idle;
  const cx = 256, w = 110 * r.wide;
  let s = '';
  // legs + shoes
  s += limb(220, 780, 214, 990, -4, 15) + limb(292, 780, 298, 990, 4, 15);
  s += `<ellipse cx="200" cy="998" rx="34" ry="16" fill="#2a2a2a" stroke="${INK}" stroke-width="6"/><ellipse cx="312" cy="998" rx="34" ry="16" fill="#2a2a2a" stroke="${INK}" stroke-width="6"/>`;
  // body / costume
  if (r.dress) s += `<path d="M${cx - 70},470 L${cx + 70},470 L${cx + 150},870 Q${cx},900 ${cx - 150},870Z" fill="${r.coat}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${cx - 130},800 Q${cx},830 ${cx + 130},800" stroke="${r.coat2}" stroke-width="12" fill="none"/>`;
  else s += `<path d="M${cx - w * .62},470 Q${cx},450 ${cx + w * .62},470 L${cx + w},800 Q${cx},820 ${cx - w},800Z" fill="${r.coat}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  if (r.trim === 'ermine') {
    s += `<path d="M${cx - w * .62},470 L${cx - 30},800 L${cx + 30},800 L${cx + w * .62},470" fill="none" stroke="#FFFFFF" stroke-width="40"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${cx - 70 + i * 6 + (i % 2) * 120 - 50}" y="${520 + i * 45}" width="8" height="14" fill="${INK}"/>`;
    s += `<path d="M${cx - 60},500 Q${cx},560 ${cx + 60},500" stroke="#F2C230" stroke-width="10" fill="none"/>`;
  } else if (!r.dress) {
    s += `<path d="M${cx},465 L${cx},800" stroke="${r.coat2}" stroke-width="8"/>`;
    s += `<path d="M${cx - 34},462 L${cx},520 L${cx + 34},462Z" fill="${r.trim}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="${cx + 18}" cy="${560 + i * 55}" r="7" fill="#E8B53A" stroke="${INK}" stroke-width="3"/>`;
  }
  if (r.sash) s += `<path d="M${cx - 90},480 L${cx + 100},760" stroke="${r.sash}" stroke-width="26"/>`;
  if (r.plate) s += `<path d="M${cx - 80},500 Q${cx},480 ${cx + 80},500 L${cx + 70},680 Q${cx},710 ${cx - 70},680Z" fill="#B8BFC9" stroke="${INK}" stroke-width="7"/>`;
  // arms + hands
  s += limb(cx - w * .55, 500, P.L[0], P.L[1], -18) + limb(cx + w * .55, 500, P.R[0], P.R[1], 18);
  s += `<circle cx="${P.L[0]}" cy="${P.L[1]}" r="20" fill="${SKIN}" stroke="${INK}" stroke-width="6"/><circle cx="${P.R[0]}" cy="${P.R[1]}" r="20" fill="${SKIN}" stroke="${INK}" stroke-width="6"/>`;
  // head
  s += hair(r);
  const skin = expr === 'angry' ? '#A77BD6' : SKIN;
  s += `<circle cx="${cx}" cy="300" r="176" fill="${skin}" stroke="${INK}" stroke-width="9"/>`;
  s += `<ellipse cx="${cx - 90}" cy="${300 + 70}" rx="26" ry="14" fill="#F5B8B0" opacity=".6"/><ellipse cx="${cx + 90}" cy="${300 + 70}" rx="26" ry="14" fill="#F5B8B0" opacity=".6"/>`;
  s += face(expr);
  if (r.stache) s += `<path d="M${cx - 70},360 Q${cx - 30},330 ${cx},350 Q${cx + 30},330 ${cx + 70},360 Q${cx + 30},372 ${cx},362 Q${cx - 30},372 ${cx - 70},360Z" fill="${r.hair}" stroke="${INK}" stroke-width="5"/>`;
  if (r.specs) s += `<circle cx="${cx - 58}" cy="312" r="40" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="${cx + 58}" cy="312" r="40" fill="none" stroke="${INK}" stroke-width="7"/><path d="M${cx - 18},310 L${cx + 18},310" stroke="${INK}" stroke-width="6"/>`;
  s += hat(r);
  if (expr === 'angry') s += [[-150, 90], [150, 80], [0, 30]].map(([dx, y], i) => `<g transform="translate(${cx + dx},${y})"><circle r="34" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="26" cy="-10" r="26" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="-24" cy="-6" r="24" fill="#fff" stroke="${INK}" stroke-width="5"/></g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="1024" viewBox="0 0 512 1024">${s}</svg>`;
}
