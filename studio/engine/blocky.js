// ===== "Sprout" v2 – original blocky / voxel-style mascot =====
// Square head, pixel face, messy dark-brown block hair, green hoodie,
// and the channel signature: a pixel sprout that grows as he improves.

const BC = {
  skin: '#F2C9A0', skinSide: '#D4A47A', hair: '#C8632B', hairSide: '#9A4A1E', brow: '#6B2C0E',
  hoodie: '#3E8A5E', hoodieSide: '#2C6A45', pants: '#34364A', pantsSide: '#25263A',
  shoe: '#EDEDED', ink: '#141414', eye: '#FFFFFF', pupil: '#1E2A44', mouth: '#5A2A1E',
  leaf: '#6CC24A', leafDark: '#3E8A2A'
};

// block with a little 3D side to read as voxel (side to the right, top lighter)
function block(x, y, w, h, col, side, depth = 14, stroke = 7) {
  return `<path d="M${x + w},${y} L${x + w + depth},${y - depth * .6} L${x + w + depth},${y + h - depth * .6} L${x + w},${y + h}Z" fill="${side}" stroke="${BC.ink}" stroke-width="${stroke}" stroke-linejoin="round"/>` +
    `<path d="M${x},${y} L${x + depth},${y - depth * .6} L${x + w + depth},${y - depth * .6} L${x + w},${y}Z" fill="${mixHex(col, '#ffffff', .18)}" stroke="${BC.ink}" stroke-width="${stroke}" stroke-linejoin="round"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="${BC.ink}" stroke-width="${stroke}" stroke-linejoin="round"/>`;
}
const px = (x, y, w, h, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;

// pixel face; head is 240x240 centered at 0,0. 1 "pixel" = 20px
const BEXPR = {
  neutral:    { eyeH: 2, brow: 0, mouth: 'line' },
  tired:      { eyeH: 1, brow: -1, mouth: 'down', bags: 1 },
  dead:       { eyeH: 1, brow: -1, mouth: 'wobble', bags: 1 },
  shocked:    { eyeH: 3, brow: 2, mouth: 'O', smallPupil: 1 },
  sad:        { eyeH: 2, brow: -1, mouth: 'frown' },
  determined: { eyeH: 1.5, brow: 1, mouth: 'tight' },
  happy:      { eyeH: 2, brow: 0, mouth: 'grin', blush: 1 },
  calm:       { closed: 1, brow: 0, mouth: 'smile' },
  bored:      { eyeH: 1, brow: 0, mouth: 'flat' },
  confused:   { eyeH: 2, brow: 0, mouth: 'side', oneBrow: 1 },
  smirk:      { eyeH: 1.5, brow: .5, mouth: 'smirk' },
  relieved:   { closed: 1, brow: -1, mouth: 'smile' },
};

function bface({ expr = 'neutral', look = [0, 0], blink = 0 }) {
  const e = BEXPR[expr] || BEXPR.neutral, P = 20;
  let s = '';
  for (const side of [-1, 1]) {
    const cx = side * 50;
    if (e.closed || blink > .5) {
      s += px(cx - 30, 0, 60, 10, BC.ink);
    } else {
      const h = e.eyeH * P;
      s += `<rect x="${cx - 30}" y="${10 - h}" width="60" height="${h}" fill="${BC.eye}" stroke="${BC.ink}" stroke-width="5"/>`;
      const pw = e.smallPupil ? 18 : 26, ph = Math.min(h - 4, e.smallPupil ? 18 : 30);
      const pxo = cx - pw / 2 + look[0] * 12, pyo = 10 - h / 2 - ph / 2 + look[1] * Math.max(0, (h - ph) / 2);
      s += px(pxo, pyo, pw, ph, BC.pupil) + px(pxo + 3, pyo + 3, 7, 7, '#fff');
    }
    if (e.bags) s += px(cx - 24, 18, 48, 8, '#9C6B8A');
    // brows: stepped pixel brows; brow>0 angry(inner low), <0 sad(inner high)
    let by = 10 - (e.closed ? 2 : e.eyeH) * P - 26 - (e.brow === 2 ? 14 : 0);
    if (e.oneBrow && side === 1) by -= 16;
    const inner = side === -1 ? cx + 4 : cx - 34, outer = side === -1 ? cx - 34 : cx + 4;
    const tilt = (e.brow === 2 ? 0 : e.brow) * 16;
    s += px(outer, by - tilt * .5, 32, 16, BC.brow) + px(inner, by + tilt * .5, 32, 16, BC.brow);
  }
  const my = 62;
  const m = e.mouth;
  if (m === 'line') s += px(-30, my, 60, 12, BC.mouth);
  if (m === 'tight') s += px(-24, my, 48, 10, BC.mouth);
  if (m === 'flat') s += px(-20, my + 4, 40, 10, BC.mouth);
  if (m === 'down') s += px(-30, my + 10, 14, 10, BC.mouth) + px(-18, my, 36, 10, BC.mouth) + px(16, my + 10, 14, 10, BC.mouth);
  if (m === 'frown') s += px(-40, my + 16, 16, 12, BC.mouth) + px(-26, my + 4, 52, 12, BC.mouth) + px(24, my + 16, 16, 12, BC.mouth);
  if (m === 'smile') s += px(-40, my - 4, 16, 12, BC.mouth) + px(-26, my + 8, 52, 12, BC.mouth) + px(24, my - 4, 16, 12, BC.mouth);
  if (m === 'smirk') s += px(-26, my + 6, 40, 10, BC.mouth) + px(12, my - 4, 18, 10, BC.mouth);
  if (m === 'side') s += px(-10, my + 4, 40, 10, BC.mouth);
  if (m === 'wobble') s += px(-36, my + 6, 14, 10, BC.mouth) + px(-22, my, 14, 10, BC.mouth) + px(-8, my + 6, 14, 10, BC.mouth) + px(6, my, 14, 10, BC.mouth) + px(20, my + 6, 14, 10, BC.mouth);
  if (m === 'O') s += `<rect x="-20" y="${my - 6}" width="40" height="44" fill="${BC.mouth}" stroke="${BC.ink}" stroke-width="5"/>`;
  if (m === 'grin') s += `<rect x="-46" y="${my - 6}" width="92" height="40" fill="${BC.mouth}" stroke="${BC.ink}" stroke-width="5"/>` + px(-40, my - 3, 80, 12, '#fff') + px(-20, my + 20, 40, 11, '#E86A6A');
  if (e.blush) s += px(-104, 30, 30, 14, '#F07C7C') + px(74, 30, 30, 14, '#F07C7C');
  return s;
}

function bleaf(gw, t) {
  if (gw <= 0) return '';
  const P = 12, h = Math.round(2 + 6 * gw) * P, sway = Math.sin(t * 2.1) * 4;
  let s = `<rect x="-6" y="${-h}" width="12" height="${h}" fill="${BC.leafDark}" stroke="${BC.ink}" stroke-width="4"/>`;
  const L = Math.round(1 + 3 * gw); // leaf size in pixels
  const leafPix = (dir) => {
    let o = '';
    for (let i = 0; i < L; i++) for (let j = 0; j <= Math.min(i, L - 1 - i + 1); j++)
      o += px(dir * (8 + i * P) - (dir < 0 ? P : 0), -h - j * P + 4, P, P, j === 0 && i === L - 1 ? BC.leafDark : BC.leaf);
    return `<g stroke="${BC.ink}" stroke-width="3">${o}</g>`;
  };
  s += leafPix(-1) + leafPix(1);
  if (gw > .8) s += px(-6, -h - 26, 12, 22, BC.leaf);
  return g(`rotate(${sway})`, s);
}

function bhead({ expr, look, blink, leafG = 0, t = 0, lit = 0 }) {
  let s = '';
  s += g('translate(10,-128)', bleaf(leafG, t));
  // head block 240x240 centered
  s += block(-120, -120, 240, 240, BC.skin, BC.skinSide, 22, 9);
  // hair: top + jagged fringe + sides (original messy cut)
  s += `<path d="M-120,-120 L120,-120 L120,-70 L96,-70 L96,-52 L60,-52 L60,-74 L26,-74 L26,-58 L-14,-58 L-14,-78 L-54,-78 L-54,-60 L-92,-60 L-92,-40 L-120,-40Z" fill="${BC.hair}" stroke="${BC.ink}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M120,-120 L142,-133 L142,-60 L120,-70Z" fill="${BC.hairSide}" stroke="${BC.ink}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M-120,-120 L-98,-133 L142,-133 L120,-120Z" fill="${mixHex(BC.hair, '#fff', .12)}" stroke="${BC.ink}" stroke-width="7" stroke-linejoin="round"/>`;
  s += g('translate(0,10)', bface({ expr, look, blink }));
  if (lit > 0) s += `<rect x="-120" y="-120" width="240" height="240" fill="url(#phoneLit)" opacity="${lit}"/>`;
  return s;
}

function blimb(sx, sy, ang, len, wd, col, side, endCol, endLen) {
  // rectangle limb rotated around (sx,sy); ang in deg, 0 = straight down
  return g(`translate(${sx},${sy}) rotate(${ang})`,
    block(-wd / 2, 0, wd, len - endLen, col, side, 10, 7) + block(-wd / 2, len - endLen, wd, endLen, endCol, mixHex(endCol, '#000', .2), 10, 7));
}

const BPOSES = {
  idle: { L: -6, R: 6 }, fists: { L: 140, R: -140 }, phone: { L: -6, R: -150 }, shrug: { L: 120, R: -120 },
  throw: { L: -10, R: -200 }, cheer: { L: 160, R: -160 }, dust: { L: -40, R: 40 }, hips: { L: -28, R: 28 }, point: { L: -6, R: -95 },
  wave: { L: -6, R: -160 },
};

// Full body. (x,y) = floor between feet. Height ~ 760 at s=1
function blocky(o) {
  const { x = 960, y = 980, s = 1, expr = 'neutral', look = [0, 0], blink = 0, leafG = .2, t = 0, lit = 0,
    pose = 'idle', arms = null, phone = null, flip = false, bob = 1, walk = 0 } = o;
  const A = arms || BPOSES[pose] || BPOSES.idle;
  const by = Math.sin(t * 3) * 4 * bob;
  const lw = walk ? Math.sin(t * 9) * 24 : 0;
  let out = '';
  out += blimb(-38, -250, lw, 250, 76, BC.pants, BC.pantsSide, BC.shoe, 40);
  out += blimb(38, -250, -lw, 250, 76, BC.pants, BC.pantsSide, BC.shoe, 40);
  let up = '';
  const armL = blimb(-110, -500, A.L + (walk ? -lw : 0), 240, 70, BC.hoodie, BC.hoodieSide, BC.skin, 56);
  const armR = blimb(110, -500, A.R + (walk ? lw : 0), 240, 70, BC.hoodie, BC.hoodieSide, BC.skin, 56);
  up += armL;
  up += block(-112, -510, 224, 270, BC.hoodie, BC.hoodieSide, 22, 9);
  up += `<rect x="-60" y="-350" width="120" height="70" fill="${BC.hoodieSide}" stroke="${BC.ink}" stroke-width="6"/>`;
  up += px(-30, -508, 10, 60, '#EDEDED') + px(20, -508, 10, 60, '#EDEDED');
  up += armR;
  if (phone) {
    const a = (A.R) * Math.PI / 180;
    const hx = 110 - Math.sin(a) * 210, hy = -500 + Math.cos(a) * 210;
    up += phoneObj({ x: hx - 10, y: hy - 70, s: .5, screen: phone, rot: 4, t });
  }
  up += g('translate(0,-640)', bhead({ expr, look, blink, leafG, t, lit }));
  out += g(`translate(0,${by})`, up);
  return g(`translate(${x},${y}) scale(${flip ? -s : s},${s})`, out);
}

function blockyHead(o) {
  const { x = 960, y = 540, s = 1, expr = 'neutral', look = [0, 0], blink = 0, leafG = .2, t = 0, lit = 0, rot = 0 } = o;
  return g(`translate(${x},${y}) rotate(${rot}) scale(${s})`, bhead({ expr, look, blink, leafG, t, lit }));
}
