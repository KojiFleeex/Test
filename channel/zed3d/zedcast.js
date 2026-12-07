// Zed (protagonist of the "What If" channel) as a layered SVG card. Card 512x1024, feet at y~1005, head centre (256,262).
// Key: 'zed|expr|pose|mouth|eyes'   expr: tired shock hyper | pose: idle drink cheer | mouth: X S W O L | eyes: ''(open) half closed wide L R
const INK = '#241726', W = '#F7F5EF', SH = '#C9C5D6', TEAL = '#17A5A5', TEAL_D = '#0E7F86', PANT = '#3B3466';
const k = (w = 11) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const limb = (pts, w, col) => { const d = 'M' + pts.map(p => p.join(' ')).join(' L'); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const mitt = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${W}" ${k(9)}/>`;
const can = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-26" y="-62" width="52" height="96" rx="9" fill="#39D46A" ${k(9)}/><rect x="-26" y="-40" width="52" height="16" fill="#10351C"/><path d="M4 -22 L-14 12 L0 8 L-8 30 L18 -6 L4 -2 L12 -22Z" fill="#FFD21F" ${k(4)}/><rect x="-14" y="-72" width="28" height="12" rx="4" fill="#C9D2D6" ${k(7)}/></g>`;
const HEAD = 'M256 106 C340 108 424 176 422 276 C420 372 346 424 256 424 C166 424 92 372 90 276 C88 176 172 108 256 106Z';
function eye(cx, cy, st, side, expr) {
  const cl = st === 'closed', half = st === 'half', wide = st === 'wide' || expr === 'hyper' || expr === 'shock';
  const rx = wide ? 46 : 40, ry = cl ? 3 : half ? 20 : wide ? 58 : 38;
  const gx = st === 'L' ? -9 : st === 'R' ? 9 : 0;
  const bag = `<ellipse cx="${cx}" cy="${cy + ry * .75 + 14}" rx="38" ry="13" fill="#5A3C8C" opacity=".55"/>`;
  if (cl) return bag + `<path d="M${cx - rx} ${cy} Q${cx} ${cy + 16} ${cx + rx} ${cy}" fill="none" ${k(9)}/>`;
  const id = 'e' + side;
  return bag + `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="${cx + gx}" cy="${cy + (half ? 8 : 0)}" r="${wide ? 28 : 24}" fill="#E0262B"/><circle cx="${cx + gx}" cy="${cy + (half ? 8 : 0)}" r="9" fill="${INK}"/>`
    + [-18, -6, 6, 18].map(v => `<path d="M${cx + side * rx} ${cy + v} L${cx + side * (rx - 16)} ${cy + v * .5}" stroke="#E0262B" stroke-width="3" opacity=".7"/>`).join('')
    + (half ? `<rect x="${cx - rx - 2}" y="${cy - ry - 2}" width="${rx * 2 + 4}" height="${ry * 1.05}" fill="#E7E3EF"/>` : '') + `</g><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${k(9)}/>`;
}
function brows(expr) {
  const A = { tired: [[148, 196, 226, 204], [286, 204, 364, 196]], shock: [[148, 168, 226, 160], [286, 160, 364, 168]], hyper: [[148, 186, 226, 164], [286, 164, 364, 186]] }[expr] || [[148, 190, 226, 190], [286, 190, 364, 190]];
  return A.map(b => `<path d="M${b[0]} ${b[1]} L${b[2]} ${b[3]}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>`).join('');
}
function mouth(m, expr) {
  if (m === 'O') return `<ellipse cx="256" cy="352" rx="24" ry="30" fill="#5B1A2C" ${k(8)}/>`;
  if (m === 'W') return `<ellipse cx="256" cy="350" rx="38" ry="14" fill="#5B1A2C" ${k(8)}/>`;
  if (m === 'L') return `<path d="M196 336 Q256 420 316 336Z" fill="#5B1A2C" ${k(8)}/><rect x="206" y="337" width="100" height="16" fill="#fff"/>`;
  if (m === 'S') return `<path d="M222 350 Q256 372 290 350" fill="none" ${k(8)}/>`;
  return expr === 'tired' ? `<path d="M222 358 Q256 340 292 360" fill="none" ${k(8)}/>` : `<path d="M222 352 L290 352" fill="none" ${k(8)}/>`;
}
export function zedSVG(key) {
  const [, expr = 'tired', pose = 'idle', mo = '', ey = ''] = key.split('|');
  const arms = pose === 'drink'
    ? limb([[160, 452], [128, 556], [132, 650]], 26, TEAL) + mitt(132, 664) + limb([[352, 452], [420, 520], [330, 376]], 26, TEAL) + can(340, 350, -22) + mitt(332, 384)
    : pose === 'cheer'
      ? limb([[160, 452], [90, 400], [80, 280]], 26, TEAL) + mitt(80, 262) + limb([[352, 452], [422, 400], [432, 280]], 26, TEAL) + mitt(432, 262)
      : limb([[160, 452], [128, 556], [132, 650]], 26, TEAL) + mitt(132, 664) + limb([[352, 452], [384, 556], [380, 650]], 26, TEAL) + mitt(380, 664);
  const legs = limb([[222, 740], [218, 960]], 34, PANT) + limb([[290, 740], [296, 960]], 34, PANT)
    + `<ellipse cx="210" cy="990" rx="48" ry="22" fill="${W}" ${k(9)}/><ellipse cx="304" cy="990" rx="48" ry="22" fill="${W}" ${k(9)}/>`;
  const body = `<path d="M150 752 C126 600 156 450 256 394 C356 450 386 600 362 752Z" fill="${TEAL}" ${k(11)}/><path d="M362 752 C386 600 356 450 306 420 C330 520 330 640 322 752Z" fill="${TEAL_D}" opacity=".55"/>`
    + `<rect x="200" y="640" width="112" height="62" rx="12" fill="${TEAL_D}" ${k(8)}/><path d="M232 430 L226 540 M280 430 L286 540" stroke="#E8F6F4" stroke-width="6" stroke-linecap="round"/><ellipse cx="256" cy="414" rx="72" ry="24" fill="${TEAL_D}" ${k(8)}/>`;
  const tuft = `<path d="M226 122 L246 40 L258 78 L296 -4 L292 74 L324 62 L286 130Z" transform="translate(0 20)" fill="#FFD21F" ${k(9)}/>`;
  const head = `<path d="${HEAD}" fill="${W}" ${k(12)}/><clipPath id="hc"><path d="${HEAD}"/></clipPath><ellipse cx="170" cy="320" rx="130" ry="200" fill="${SH}" opacity=".5" clip-path="url(#hc)"/><path d="${HEAD}" fill="none" ${k(12)}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 512 1064" width="512" height="1064">${legs}${body}${pose === 'drink' ? '' : arms}${tuft}${head}${brows(expr)}${eye(190, 262, ey, -1, expr)}${eye(322, 262, ey, 1, expr)}${mouth(mo, expr)}${pose === 'drink' ? arms : ''}</svg>`;
}
