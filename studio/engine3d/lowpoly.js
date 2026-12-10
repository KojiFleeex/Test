// ===== Low-poly cast style (our own look) =====
// Same card format as cast.js (512 x 1024 SVG, feet ≈ y1005, same HEAD/BODY/POSES/HANDS geometry so every
// world, prop and camera framing keeps working), but every part is a faceted polygon "gem":
//   flat base fill -> fan-triangulated facet overlay lit by a fixed key light (upper-left-front) -> dark hue-ink
//   outline with mitred corners. Faces/limbs use straight segments only (no curves, no blur).
// Entry: lpSVG(r, expr, pose, P, o) — called by cast.js charSVG() when the cast style is 'lowpoly'.

const INK = '#1B1820';
const SKIN = '#F6CDA2';
const ANGRY = '#E0574A';
const MOUTH_IN = '#5A1A1A', TONGUE = '#E46A6A';
const CX = 256;
const HEAD = { cx: 256, cy: 262, rx: 166, ry: 156 };
const BODY = { top: 384, bot: 748 };
const SY = 468;
const L = (() => { const v = [-0.48, -0.62, 0.62]; const n = Math.hypot(...v); return v.map(c => c / n); })();

const f = (n) => Math.round(n * 10) / 10;
const pts = (P) => P.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1))));
  return '#' + [m(r), m(g), m(b)].map(c => c.toString(16).padStart(2, '0')).join('');
}
function hsh(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function seedOf(str) { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; }
const inkOf = (c) => shade(c, .32);
const poly = (P, fill, extra = '') => `<polygon points="${pts(P)}" fill="${fill}" ${extra}/>`;
const stroke = (w, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="5"`;
const line = (P, w, c = INK, cap = 'butt') => `<polyline points="${pts(P)}" fill="none" ${stroke(w, c)} stroke-linecap="${cap}"/>`;
const ring = (cx, cy, rx, ry, n, rot = 0, jit = 0, seed = 1) => [...Array(n)].map((_, i) => {
  const a = rot + i / n * Math.PI * 2, j = 1 + (hsh(seed * 13 + i) - .5) * jit;
  return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j];
});
const hexE = (x, y, rx, ry) => [[x, y - ry], [x + rx, y - ry * .45], [x + rx, y + ry * .45], [x, y + ry], [x - rx, y + ry * .45], [x - rx, y - ry * .45]];

// ---------- facet overlay: fan triangulation of a (roughly convex) polygon, lit like a low-poly dome ----------
function facets(P, o = {}) {
  const n = P.length;
  const c = o.c || [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n];
  const R = P.reduce((s, p) => s + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / n;
  const depth = (o.depth ?? .8) * R, k = o.inner ?? .52, seed = o.seed ?? 3;
  const sh = [(o.shift ?? .1) * L[0] * R, (o.shift ?? .1) * L[1] * R];
  const V = (p, z) => [p[0], p[1], z];
  const outer = P.map(p => V(p, 0));
  const inner = P.map(p => V([c[0] + (p[0] - c[0]) * k + sh[0], c[1] + (p[1] - c[1]) * k + sh[1]], depth * .78));
  const apex = V([c[0] + sh[0] * 1.4, c[1] + sh[1] * 1.4], depth);
  const T = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    T.push([outer[i], outer[j], inner[j]], [outer[i], inner[j], inner[i]], [inner[i], inner[j], apex]);
  }
  const hi = o.hi ?? .42, lo = o.lo ?? .5, hiCol = o.hiCol || '#FFFFFF', loCol = o.loCol || '#3A1430';
  let s = '';
  T.forEach((t, i) => {
    const a = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], b = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]];
    let nn = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    if (nn[2] < 0) nn = nn.map(v => -v);
    const m = Math.hypot(...nn) || 1; nn = nn.map(v => v / m);
    const d = nn[0] * L[0] + nn[1] * L[1] + nn[2] * L[2] - L[2] * .92 + (hsh(seed * 31 + i) - .5) * .09;
    const al = d > 0 ? Math.min(.5, d * hi * 1.6) : Math.min(.62, -d * lo * 1.6);
    if (al < .015) return;
    s += `<polygon points="${pts(t)}" fill="${d > 0 ? hiCol : loCol}" fill-opacity="${al.toFixed(3)}"/>`;
  });
  return s;
}
// one faceted gem part: base + facets + outline
function gem(P, fill, o = {}) {
  return poly(P, fill) + facets(P, o) + (o.noInk ? '' : `<polygon points="${pts(P)}" fill="none" ${stroke(o.w ?? 7, o.ink || inkOf(fill))}/>`);
}
// faceted limb: dark ink, colour, lit upper-left edge strip, polyline with mitred knees/elbows
function limb(P, col, w = 24) {
  const off = P.map(p => [p[0] - w * .2, p[1] - w * .12]);
  return line(P, w + 11, inkOf(col)) + line(P, w, col) + line(off, w * .32, shade(col, 1.28)) +
    line(P.map(p => [p[0] + w * .24, p[1] + w * .1]), w * .26, shade(col, .74));
}
function hand(x, y, skin, r = 31) {
  const P = ring(x, y, r, r * .95, 6, Math.PI / 6);
  return gem(P, skin, { depth: .9, w: 7, seed: Math.round(x + y) });
}

// ---------- body silhouette (convex octagon; dress flares out) ----------
function bodyPts(hw, top, bot, flare) {
  const bw = hw + flare;
  return [[CX - hw * .6, top], [CX + hw * .6, top], [CX + hw, top + 74], [CX + bw, bot - 86], [CX + bw * .74, bot], [CX - bw * .74, bot], [CX - bw, bot - 86], [CX - hw, top + 74]];
}

// ---------- costume details (flat polygons, shaded afterwards by the body facets) ----------
function costume(r, bot) {
  const hw = r.hw, c = r.coat, dk = shade(c, .68), T = BODY.top, B = bot;
  const dia = (x, y, rr, col) => poly([[x, y - rr], [x + rr, y], [x, y + rr], [x - rr, y]], col, stroke(3));
  let s = '';
  switch (r.costume) {
    case 'robe':
      s += poly([[CX - 34, T], [CX + 34, T], [CX + 44, B + 10], [CX - 44, B + 10]], '#FFFFFF');
      s += poly([[CX - hw - 20, B - 70], [CX - 40, B - 46], [CX + 40, B - 46], [CX + hw + 20, B - 70], [CX + hw + 20, B + 10], [CX - hw - 20, B + 10]], '#FFFFFF', stroke(5));
      for (const [x, y] of [[-14, 470], [14, 540], [-12, 610], [12, 680], [-70, 722], [-20, 735], [40, 732], [88, 720]]) s += dia(CX + x, y + 7, 7, INK);
      s += line([[CX - 88, T + 34], [CX - 44, T + 100], [CX, T + 118], [CX + 44, T + 100], [CX + 88, T + 34]], 9, '#F2C230');
      s += poly(hexE(CX, T + 110, 22, 22), '#F2C230', stroke(5)) + dia(CX, T + 110, 9, '#D7263D');
      break;
    case 'kaftan':
      s += poly([[CX - 30, T], [CX + 30, T], [CX + 52, B + 10], [CX - 52, B + 10]], shade(c, 1.35));
      s += line([[CX - 30, T], [CX - 52, B + 10]], 16, r.trim) + line([[CX + 30, T], [CX + 52, B + 10]], 16, r.trim);
      s += poly([[CX - hw - 10, T + 170], [CX, T + 190], [CX + hw + 10, T + 170], [CX + hw + 10, T + 226], [CX, T + 246], [CX - hw - 10, T + 226]], '#2E6FB8', stroke(6));
      s += line([[CX - hw - 10, T + 198], [CX, T + 218], [CX + hw + 10, T + 198]], 8, r.trim);
      s += line([[CX - hw - 10, B - 40], [CX, B - 20], [CX + hw + 10, B - 40]], 12, r.trim);
      break;
    case 'doublet':
      s += poly([[CX - hw - 10, B - 132], [CX + hw + 10, B - 132], [CX + hw + 10, B - 108], [CX - hw - 10, B - 108]], dk, stroke(5));
      s += poly([[CX - 46, T + 6], [CX + 46, T + 6], [CX + 30, T + 36], [CX, T + 52], [CX - 30, T + 36]], '#FFFFFF', stroke(5));
      s += line([[CX - hw + 6, T + 70], [CX + hw - 4, B - 140]], 34, r.sash);
      s += poly(hexE(CX - 50, T + 140, 15, 15), '#F2C230', stroke(4));
      for (let i = 0; i < 3; i++) s += dia(CX + 4, T + 230 + i * 44, 8, '#F2C230');
      break;
    case 'tabard':
      s += poly(bodyPts(hw, T, B, 0), '#8A919B');
      for (let y = T + 40; y < B - 10; y += 26) s += line([[CX - hw, y], [CX + hw, y]], 3, '#6B727C');
      s += poly([[CX - 72, T + 18], [CX + 72, T + 18], [CX + 78, B - 30], [CX, B - 4], [CX - 78, B - 30]], c, stroke(6));
      s += line([[CX - 72, T + 40], [CX + 72, T + 40]], 10, dk);
      s += poly(ring(CX, T + 160, 34, 34, 8, Math.PI / 8), '#F2C230', stroke(5));
      s += poly(ring(CX, T + 160, 20, 20, 5, -Math.PI / 2).flatMap((p, i, a) => [p, [CX + (p[0] - CX) * .45 + (a[(i + 1) % 5][0] - CX) * .45, T + 160 + (p[1] - T - 160) * .45 + (a[(i + 1) % 5][1] - T - 160) * .45]]), c, stroke(3));
      s += poly([[CX - hw - 10, B - 120], [CX + hw + 10, B - 120], [CX + hw + 10, B - 100], [CX - hw - 10, B - 100]], '#4A2E1C');
      s += poly([[CX - 18, B - 124], [CX + 18, B - 124], [CX + 18, B - 96], [CX - 18, B - 96]], '#C9CED6', stroke(4));
      break;
    case 'labcoat':
      s += poly([[CX - 40, T], [CX + 40, T], [CX + 30, B], [CX - 30, B]], '#E9DFC9');
      s += line([[CX - 40, T + 10], [CX - 30, B - 10]], 7) + line([[CX + 40, T + 10], [CX + 30, B - 10]], 7);
      s += poly([[CX - 40, T + 8], [CX - 80, T + 110], [CX - 36, T + 120]], dk, stroke(5)) + poly([[CX + 40, T + 8], [CX + 80, T + 110], [CX + 36, T + 120]], dk, stroke(5));
      s += poly([[CX - 26, T + 30], [CX, T + 44], [CX + 26, T + 30], [CX + 26, T + 60], [CX, T + 46], [CX - 26, T + 60]], '#B8324A', stroke(4));
      for (let i = 0; i < 4; i++) s += dia(CX, T + 110 + i * 50, 6, INK);
      s += poly([[CX + 50, T + 150], [CX + 94, T + 150], [CX + 94, T + 190], [CX + 50, T + 190]], dk, stroke(5));
      s += line([[CX + 62, T + 150], [CX + 62, T + 114]], 7, '#2E6FD0') + line([[CX + 78, T + 150], [CX + 82, T + 122]], 6);
      break;
    case 'apron':
      s += poly([[CX - 58, T + 70], [CX + 58, T + 70], [CX + 72, B - 20], [CX, B + 2], [CX - 72, B - 20]], '#F4F1EA', stroke(6));
      s += line([[CX - 58, T + 72], [CX - hw + 10, T + 20]], 12, '#F4F1EA') + line([[CX + 58, T + 72], [CX + hw - 10, T + 20]], 12, '#F4F1EA');
      s += line([[CX - hw, T + 210], [CX + hw, T + 210]], 7);
      s += poly([[CX - 34, T + 240], [CX + 34, T + 240], [CX + 34, T + 288], [CX - 34, T + 288]], 'none', stroke(5));
      s += line([[CX - 30, T + 6], [CX, T + 34], [CX + 30, T + 6]], 6);
      s += poly([[CX - 12, T + 244], [CX - 12, T + 218], [CX - 24, T + 198], [CX + 24, T + 198], [CX + 12, T + 218], [CX + 12, T + 244]], '#7FD6E8', stroke(4));
      break;
    case 'frock':
      s += poly([[CX - 44, T + 4], [CX, T + 40], [CX + 44, T + 4], [CX + 34, B - 4], [CX - 34, B - 4]], '#FFFFFF');
      s += line([[CX - 44, T + 6], [CX - 34, B - 4]], 7) + line([[CX + 44, T + 6], [CX + 34, B - 4]], 7);
      s += line([[CX - 54, T + 6], [CX - 44, B - 4]], 4, r.trim) + line([[CX + 54, T + 6], [CX + 44, B - 4]], 4, r.trim);
      s += poly([[CX - 30, T + 20], [CX - 14, T + 64], [CX, T + 100], [CX + 14, T + 64], [CX + 30, T + 20]], '#FFFFFF', stroke(4));
      s += line([[CX - 16, T + 48], [CX, T + 58], [CX + 16, T + 48]], 4) + line([[CX - 10, T + 72], [CX, T + 80], [CX + 10, T + 72]], 4);
      for (let i = 0; i < 4; i++) s += dia(CX - 56, T + 130 + i * 48, 8, r.trim) + dia(CX + 56, T + 130 + i * 48, 8, r.trim);
      s += line([[CX - hw + 14, B - 150], [CX - hw + 42, B - 160], [CX - hw + 68, B - 144]], 6) + line([[CX + hw - 14, B - 150], [CX + hw - 42, B - 160], [CX + hw - 68, B - 144]], 6);
      break;
    case 'fatigues': { // S08 1940s field uniform: open collar, 4 patch pockets, belt with buckle, buttons, rank stripes
      s += poly([[CX - 40, T + 4], [CX, T + 46], [CX + 40, T + 4], [CX + 26, T + 4], [CX, T + 26], [CX - 26, T + 4]], '#E8DEC0');
      s += line([[CX - 46, T + 4], [CX, T + 52], [CX + 46, T + 4]], 8, dk);
      for (const sd of [-1, 1]) { s += poly([[CX + sd * 30, T + 96], [CX + sd * 86, T + 96], [CX + sd * 86, T + 150], [CX + sd * 30, T + 150]], shade(c, 1.08), stroke(4)) + line([[CX + sd * 26, T + 96], [CX + sd * 90, T + 96]], 10, dk);
        s += poly([[CX + sd * 34, B - 130], [CX + sd * 92, B - 130], [CX + sd * 92, B - 60], [CX + sd * 34, B - 60]], shade(c, 1.08), stroke(4)) + line([[CX + sd * 30, B - 130], [CX + sd * 96, B - 130]], 10, dk); }
      s += line([[CX, T + 50], [CX, B - 6]], 4, dk); for (let i = 0; i < 4; i++) s += dia(CX, T + 80 + i * 56, 6, '#3A3220');
      s += poly([[CX - hw - 8, B - 176], [CX + hw + 8, B - 176], [CX + hw + 8, B - 150], [CX - hw - 8, B - 150]], r.belt || '#B8A878', stroke(4)) + poly([[CX - 18, B - 180], [CX + 18, B - 180], [CX + 18, B - 146], [CX - 18, B - 146]], '#C9B05A', stroke(4));
      if (r.stripes) for (let i = 0; i < r.stripes; i++) s += line([[CX - hw + 6, T + 70 + i * 14], [CX - hw + 26, T + 58 + i * 14], [CX - hw + 46, T + 70 + i * 14]], 6, '#E8C04A');
      if (r.medals) for (let i = 0; i < r.medals; i++) s += poly([[CX + 34 + (i % 3) * 18, T + 70 + Math.floor(i / 3) * 14], [CX + 50 + (i % 3) * 18, T + 70 + Math.floor(i / 3) * 14], [CX + 50 + (i % 3) * 18, T + 80 + Math.floor(i / 3) * 14], [CX + 34 + (i % 3) * 18, T + 80 + Math.floor(i / 3) * 14]], ['#C8202A', '#2A6AC8', '#E8C04A', '#2A8A4A'][i % 4], stroke(2));
      break; }
    case 'dress':
      s += line([[CX - 56, T + 14], [CX - 24, T + 44], [CX + 24, T + 44], [CX + 56, T + 14]], 16, r.trim);
      for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, x = CX - 50 + 100 * t, y = T + 16 + 46 * (1 - Math.pow(2 * t - 1, 2)); s += dia(x, y + 14, 8, '#FFFFFF'); }
      s += line([[CX - hw, T + 170], [CX, T + 186], [CX + hw, T + 170]], 18, '#B8324A');
      s += poly([[CX - 18, T + 176], [CX - 48, T + 154], [CX - 48, T + 198]], '#B8324A', stroke(4)) + poly([[CX + 18, T + 176], [CX + 48, T + 154], [CX + 48, T + 198]], '#B8324A', stroke(4)) + poly(hexE(CX, T + 178, 12, 12), '#B8324A', stroke(4));
      for (const [x, y] of [[-80, 640], [-20, 600], [50, 650], [90, 590], [-60, 560], [10, 700], [-110, 700], [110, 690]]) s += poly([[CX + x, y - 9], [CX + x + 9, y], [CX + x, y + 9], [CX + x - 9, y]], shade(c, 1.45));
      s += line([[CX - hw - 40, B - 40], [CX, B - 16], [CX + hw + 40, B - 40]], 12, r.trim);
      break;
  }
  return s;
}

// ---------- hair ----------
function hairBack(r, sd0) {
  const { cx, cy } = HEAD; let s = '';
  if (r.wig) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++)
    s += gem(ring(cx + sd * (166 + (i % 2) * 8), cy - 40 + i * 50, 40, 38, 6, i * .4, .15, sd0 + i), r.hair, { depth: .9, seed: sd0 + i * 7 + sd });
  if (r.queue) s += limb([[cx + 120, cy + 60], [cx + 182, cy + 130], [cx + 160, cy + 220]], r.hair, 18) +
    poly([[cx + 170, cy + 150], [cx + 140, cy + 140], [cx + 146, cy + 170]], INK) + poly([[cx + 170, cy + 150], [cx + 200, cy + 142], [cx + 192, cy + 170]], INK);
  if (r.tall) {
    s += gem(ring(cx, cy - 146, 114, 100, 9, .2, .12, sd0), r.hair, { depth: 1, seed: sd0 });
    s += poly([[cx + 70, cy - 222], [cx + 110, cy - 246], [cx + 116, cy - 206]], '#E45C8C', stroke(5)) + poly([[cx + 70, cy - 222], [cx + 114, cy - 212], [cx + 90, cy - 182]], '#E45C8C', stroke(5)) + poly(hexE(cx + 72, cy - 220, 11, 11), '#E45C8C', stroke(4));
  }
  if (r.bun) s += gem(ring(cx, cy - 162, 46, 44, 7, .3, .1, sd0), r.hair, { depth: 1, seed: sd0 });
  return s;
}
function hairFront(r) {
  const { cx, cy, rx, ry } = HEAD; let s = '';
  if (r.tufts) {
    for (const sd of [-1, 1]) s += gem([[cx + sd * 120, cy - 122], [cx + sd * 190, cy - 92], [cx + sd * 200, cy - 30], [cx + sd * 214, cy + 30], [cx + sd * 170, cy + 36], [cx + sd * 132, cy - 20]], r.hair, { depth: .7, seed: 40 + sd });
    s += line([[cx - 20, cy - ry + 4], [cx - 4, cy - ry - 30], [cx + 12, cy - ry - 14], [cx + 34, cy - ry - 30]], 8);
  }
  if (r.fringe || r.bun) s += gem([[cx - rx + 16, cy - 46], [cx - rx + 28, cy - ry + 26], [cx - 70, cy - ry - 8], [cx + 70, cy - ry - 8], [cx + rx - 28, cy - ry + 26], [cx + rx - 16, cy - 46], [cx + 96, cy - 104], [cx + 52, cy - 80], [cx + 8, cy - 100], [cx - 46, cy - 82], [cx - 100, cy - 108]], r.hair, { depth: .5, seed: 9, c: [cx, cy - ry + 20] });
  if ((r.hat === 'crown' || r.hat === 'tricorn' || r.hat === 'bicorn') && !r.wig)
    for (const sd of [-1, 1]) s += gem([[cx + sd * (rx - 30), cy - 112], [cx + sd * (rx + 6), cy - 40], [cx + sd * (rx - 8), cy - 18], [cx + sd * (rx - 44), cy - 56]], r.hair, { depth: .5, seed: 11 + sd, w: 6 });
  return s;
}

// ---------- hats ----------
function hat(r) {
  const { cx, cy, ry } = HEAD, top = cy - ry;
  const dia = (x, y, rr, col) => poly([[x, y - rr], [x + rr, y], [x, y + rr], [x - rr, y]], col, stroke(5));
  switch (r.hat) {
    case 'turban':
      return gem([[cx - 168, top + 74], [cx - 184, top + 6], [cx - 140, top - 62], [cx - 66, top - 104], [cx + 20, top - 118], [cx + 102, top - 94], [cx + 160, top - 48], [cx + 184, top + 16], [cx + 168, top + 74], [cx + 80, top + 50], [cx, top + 44], [cx - 90, top + 52]], '#F4EEDC', { depth: .9, seed: 21, c: [cx, top - 10] }) +
        line([[cx - 160, top + 30], [cx - 40, top - 20], [cx + 150, top - 50]], 8, '#C9BFA4') + line([[cx - 150, top - 10], [cx - 10, top - 70], [cx + 120, top - 84]], 8, '#C9BFA4') +
        gem([[cx + 6, top - 60], [cx - 4, top - 150], [cx + 70, top - 204], [cx + 40, top - 128], [cx + 30, top - 60]], '#FFFFFF', { depth: .6, seed: 22, w: 6 }) +
        gem(hexE(cx + 14, top - 40, 26, 32), '#D7263D', { depth: 1, seed: 23, w: 6 });
    case 'crown':
      return gem([[cx - 104, top + 56], [cx - 116, top - 56], [cx - 56, top - 6], [cx, top - 86], [cx + 56, top - 6], [cx + 116, top - 56], [cx + 104, top + 56], [cx, top + 70]], '#F4C531', { depth: .5, seed: 24, c: [cx, top + 20] }) +
        line([[cx - 106, top + 26], [cx, top + 40], [cx + 106, top + 26]], 6) +
        dia(cx, top + 18, 17, '#D7263D') + dia(cx - 64, top + 16, 12, '#2E86DE') + dia(cx + 64, top + 16, 12, '#2E86DE') +
        [[-116, -56], [0, -86], [116, -56]].map(([x, y]) => poly(hexE(cx + x, top + y, 11, 11), '#F4C531', stroke(5))).join('');
    case 'beret':
      return gem([[cx - 150, top + 40], [cx - 140, top - 20], [cx - 60, top - 54], [cx + 60, top - 52], [cx + 150, top - 20], [cx + 160, top + 30], [cx + 20, top + 60]], '#7A1F3D', { depth: .6, seed: 25 }) +
        line([[cx - 146, top + 40], [cx + 10, top + 62], [cx + 160, top + 30]], 10, '#F0B531') +
        gem([[cx + 70, top + 10], [cx + 120, top - 70], [cx + 226, top - 92], [cx + 170, top - 30], [cx + 96, top + 14]], '#FFFFFF', { depth: .5, seed: 26, w: 6 }) + poly(hexE(cx + 80, top + 18, 14, 14), '#F0B531', stroke(5));
    case 'kettle':
      return gem([[cx - 150, top + 70], [cx - 140, top - 20], [cx - 80, top - 62], [cx, top - 72], [cx + 80, top - 62], [cx + 140, top - 20], [cx + 150, top + 70]], '#AEB5BF', { depth: .9, seed: 27, hi: .7 }) +
        gem([[cx - 214, top + 86], [cx - 100, top + 54], [cx + 100, top + 54], [cx + 214, top + 86], [cx + 160, top + 98], [cx, top + 78], [cx - 160, top + 98]], '#C9CED6', { depth: .3, seed: 28, w: 6 }) +
        line([[cx, top - 70], [cx, top + 50]], 7) + gem([[cx - 6, top - 68], [cx + 20, top - 108], [cx + 96, top - 100], [cx + 34, top - 64]], '#D2352B', { depth: .5, seed: 29, w: 6 });
    case 'goggles':
      return line([[cx - 162, top + 50], [cx - 60, top + 26], [cx + 60, top + 26], [cx + 162, top + 50]], 30) + line([[cx - 162, top + 50], [cx - 60, top + 26], [cx + 60, top + 26], [cx + 162, top + 50]], 16, '#5A3A22') +
        [-54, 54].map(x => gem(ring(cx + x, top + 34, 40, 40, 8, Math.PI / 8), '#C9CED6', { depth: .5, seed: 30 + x, w: 7 }) + gem(ring(cx + x, top + 34, 24, 24, 6, 0), '#7FD6E8', { depth: .8, seed: 31 + x, w: 5 })).join('');
    case 'tricorn':
      return gem([[cx - 196, top + 64], [cx - 160, top - 20], [cx - 80, top - 56], [cx, top - 50], [cx + 80, top - 56], [cx + 160, top - 20], [cx + 196, top + 64], [cx + 110, top + 24], [cx, top + 46], [cx - 110, top + 24]], '#2A2A36', { depth: .6, seed: 32, hi: .5, c: [cx, top + 6] }) +
        line([[cx - 170, top + 44], [cx - 110, top + 12], [cx, top + 32], [cx + 110, top + 12], [cx + 170, top + 44]], 8, '#F2D27A') + poly(hexE(cx - 100, top + 10, 18, 18), '#FFFFFF', stroke(5));
    case 'hardhat':  // S04 modern engineer's safety helmet
      return gem([[cx - 150, top + 50], [cx - 140, top - 30], [cx - 90, top - 92], [cx, top - 112], [cx + 90, top - 92], [cx + 140, top - 30], [cx + 150, top + 50]], '#F2C21E', { depth: .6, seed: 41, hi: .5 }) +
        line([[cx, top - 108], [cx, top + 40]], 18, '#D9A814') +
        gem([[cx - 196, top + 70], [cx - 150, top + 40], [cx + 150, top + 40], [cx + 196, top + 70], [cx + 150, top + 88], [cx - 150, top + 88]], '#E8B416', { depth: .3, seed: 42, w: 6 });
    case 'wreath':   // S04 laurel wreath (Roman)
      return [-1, 1].map(sd => [0, 1, 2, 3, 4].map(i => { const a = .2 + i * .3, x = cx + sd * (60 + 70 * Math.sin(a)), y = top + 70 - 90 * Math.sin(a) + i * 4;
        return gem([[x, y - 26], [x + sd * 34, y - 8], [x, y + 12], [x - sd * 10, y - 6]], i % 2 ? '#5E9A3A' : '#4A8A30', { depth: .4, seed: 43 + i, w: 5 }); }).join('')).join('');
    case 'cap':      // S04 Roman worker's felt cap
      return gem([[cx - 140, top + 50], [cx - 130, top - 20], [cx - 60, top - 76], [cx + 30, top - 88], [cx + 110, top - 50], [cx + 140, top + 10], [cx + 140, top + 50]], '#B8642E', { depth: .6, seed: 44, hi: .45 }) +
        line([[cx - 140, top + 40], [cx + 140, top + 40]], 16, '#8A4420');
    case 'feathers': // S05 Rapa Nui feather headband (hau)
      return line([[cx - 150, top + 56], [cx, top + 34], [cx + 150, top + 56]], 26, '#C9342F') +
        [-3, -2, -1, 0, 1, 2, 3].map(i => { const x = cx + i * 40, y = top + 40 - (3 - Math.abs(i)) * 8; const c = ['#F4EEDC', '#2A2A33', '#F2C230', '#F4EEDC', '#F2C230', '#2A2A33', '#F4EEDC'][i + 3];
          return gem([[x - 16, y], [x - 8 + i * 6, y - 110 + Math.abs(i) * 14], [x + 4 + i * 8, y - 128 + Math.abs(i) * 14], [x + 16, y]], c, { depth: .4, seed: 50 + i, w: 5 }); }).join('');
    case 'sunhat':   // S05 archaeologist's wide sun hat
      return gem([[cx - 118, top + 50], [cx - 104, top - 52], [cx, top - 74], [cx + 104, top - 52], [cx + 118, top + 50]], '#D8C08A', { depth: .6, seed: 51, hi: .45 }) +
        line([[cx - 116, top + 18], [cx + 116, top + 18]], 18, '#6A4A2A') +
        gem([[cx - 250, top + 86], [cx - 130, top + 40], [cx + 130, top + 40], [cx + 250, top + 86], [cx + 150, top + 100], [cx - 150, top + 100]], '#E6D09A', { depth: .3, seed: 52, w: 6 });
    case 'pith':     // S05 explorer's pith helmet
      return gem([[cx - 140, top + 52], [cx - 130, top - 40], [cx - 70, top - 96], [cx, top - 110], [cx + 70, top - 96], [cx + 130, top - 40], [cx + 140, top + 52]], '#EDE4CC', { depth: .6, seed: 53, hi: .5 }) +
        line([[cx - 138, top + 22], [cx + 138, top + 22]], 16, '#8A6A3E') +
        gem([[cx - 200, top + 76], [cx - 140, top + 44], [cx + 140, top + 44], [cx + 200, top + 76], [cx + 140, top + 92], [cx - 140, top + 92]], '#E0D6B8', { depth: .3, seed: 54, w: 6 });
    case 'boater':   // S06 1900s straw boater
      return gem([[cx - 120, top + 46], [cx - 112, top - 30], [cx + 112, top - 30], [cx + 120, top + 46]], '#E8CC7A', { depth: .5, seed: 55, hi: .45 }) +
        line([[cx - 116, top + 16], [cx + 116, top + 16]], 22, '#2A3A6A') +
        gem([[cx - 220, top + 66], [cx - 120, top + 40], [cx + 120, top + 40], [cx + 220, top + 66], [cx + 130, top + 84], [cx - 130, top + 84]], '#F0D88A', { depth: .3, seed: 56, w: 6 });
    case 'fedora': {  // S07 1920s fedora (hatC overrides the felt colour), pinched crown + band
      const c = r.hatC || '#4A4A52';
      return gem([[cx - 120, top + 50], [cx - 116, top - 30], [cx - 60, top - 70], [cx - 14, top - 50], [cx + 14, top - 50], [cx + 60, top - 70], [cx + 116, top - 30], [cx + 120, top + 50]], c, { depth: .6, seed: 61, hi: .5 }) +
        line([[cx - 118, top + 20], [cx + 118, top + 20]], 18, r.bandC || '#1E1A1A') +
        gem([[cx - 200, top + 74], [cx - 120, top + 42], [cx + 120, top + 42], [cx + 200, top + 60], [cx + 130, top + 86], [cx - 130, top + 90]], c, { depth: .3, seed: 62, w: 6 }); }
    case 'kepi':      // S07 French gendarme kepi: navy, flat top, red band, black peak
      return gem([[cx - 110, top + 50], [cx - 100, top - 60], [cx + 100, top - 60], [cx + 110, top + 50]], '#1E2A5A', { depth: .5, seed: 63, hi: .45 }) +
        line([[cx - 108, top + 26], [cx + 108, top + 26]], 22, '#B8352E') + poly(hexE(cx, top - 10, 16, 16), '#F2D27A', stroke(5)) +
        gem([[cx - 120, top + 50], [cx + 120, top + 50], [cx + 150, top + 84], [cx - 150, top + 84]], '#16161A', { depth: .3, seed: 64, w: 6 });
    case 'cloche':    // S07 1920s bell-shaped cloche + ribbon flower
      return gem([[cx - 162, top + 96], [cx - 156, top - 10], [cx - 96, top - 70], [cx, top - 82], [cx + 96, top - 70], [cx + 156, top - 10], [cx + 162, top + 96], [cx + 100, top + 70], [cx - 100, top + 70]], r.hatC || '#8A3A5A', { depth: .7, seed: 65, hi: .5 }) +
        line([[cx - 156, top + 40], [cx + 156, top + 40]], 16, '#F2ECDC') + gem(ring(cx + 110, top + 36, 26, 26, 6, 0), '#F2C230', { depth: .8, seed: 66, w: 5 });
    case 'chauffeur': // S07 peaked cap (porter / driver / conductor), hatC colour
      return gem([[cx - 130, top + 50], [cx - 140, top - 30], [cx + 140, top - 30], [cx + 130, top + 50]], r.hatC || '#2A2A33', { depth: .5, seed: 67 }) + line([[cx - 128, top + 30], [cx + 128, top + 30]], 12, '#C9A24A') +
        gem([[cx - 130, top + 50], [cx + 130, top + 50], [cx + 160, top + 82], [cx - 150, top + 80]], '#16161A', { depth: .3, seed: 68, w: 6 });
    case 'm1': case 'm1gen': {  // S08 US M1 helmet (olive dome, rim, chin strap; m1gen = general's stars)
      const c = r.hatC || '#5E6B3A';
      let h = gem([[cx - 150, top + 66], [cx - 146, top - 10], [cx - 104, top - 70], [cx - 40, top - 96], [cx + 40, top - 96], [cx + 104, top - 70], [cx + 146, top - 10], [cx + 150, top + 66]], c, { depth: .7, seed: 71, hi: .55 }) +
        gem([[cx - 176, top + 84], [cx - 150, top + 54], [cx + 150, top + 54], [cx + 176, top + 84], [cx + 150, top + 98], [cx - 150, top + 98]], shade(c, .82), { depth: .3, seed: 72, w: 6 }) +
        line([[cx - 150, top + 96], [cx - 160, cy + 90]], 7, '#3A3A22') + line([[cx + 150, top + 96], [cx + 160, cy + 90]], 7, '#3A3A22');
      if (r.net) for (let i = -3; i <= 3; i++) h += line([[cx + i * 40, top - 90 + Math.abs(i) * 12], [cx + i * 44, top + 52]], 3, shade(c, .7));
      if (r.hat === 'm1gen') for (let i = -1; i <= 1; i++) h += poly(ring(cx + i * 54, top - 18, 22, 22, 5, -Math.PI / 2).flatMap((pp, k, a) => [pp, [cx + i * 54 + ((pp[0] - cx - i * 54) + (a[(k + 1) % 5][0] - cx - i * 54)) * .22, top - 18 + ((pp[1] - top + 18) + (a[(k + 1) % 5][1] - top + 18)) * .22]]), '#F2F0E4', stroke(4));
      return h; }
    case 'stahl':     // S08 grey steel helmet (flared neck guard), no insignia
      return gem([[cx - 140, top + 60], [cx - 138, top - 20], [cx - 90, top - 82], [cx, top - 98], [cx + 90, top - 82], [cx + 138, top - 20], [cx + 140, top + 60]], r.hatC || '#6A7068', { depth: .7, seed: 73, hi: .55 }) +
        gem([[cx - 196, top + 112], [cx - 140, top + 50], [cx + 140, top + 50], [cx + 196, top + 112], [cx + 150, top + 100], [cx - 150, top + 100]], shade(r.hatC || '#6A7068', .8), { depth: .3, seed: 74, w: 6 });
    case 'garrison':  // S08 side cap (folded)
      return gem([[cx - 120, top + 52], [cx - 104, top - 18], [cx + 70, top - 40], [cx + 122, top + 30], [cx + 120, top + 52]], r.hatC || '#6A6A44', { depth: .5, seed: 75 }) + line([[cx - 116, top + 36], [cx + 118, top + 36]], 8, shade(r.hatC || '#6A6A44', .7));
    case 'headset':   // S08 radio headphones over the hair
      return line([[cx - 182, cy - 10], [cx - 150, top - 30], [cx, top - 70], [cx + 150, top - 30], [cx + 182, cy - 10]], 16, '#2A2A26') +
        gem(hexE(cx - 186, cy + 10, 34, 50), '#3A3A34', { depth: .6, seed: 76, w: 6 }) + gem(hexE(cx + 186, cy + 10, 34, 50), '#3A3A34', { depth: .6, seed: 77, w: 6 }) +
        line([[cx - 190, cy + 50], [cx - 150, cy + 150], [cx - 60, cy + 196]], 8, '#2A2A26') + poly(hexE(cx - 52, cy + 198, 16, 16), '#2A2A26');
    case 'flatcap':   // S08 cloth flat cap
      return gem([[cx - 140, top + 56], [cx - 130, top - 10], [cx - 40, top - 50], [cx + 120, top - 40], [cx + 150, top + 30], [cx + 210, top + 70], [cx + 140, top + 80], [cx - 140, top + 76]], r.hatC || '#7A6A54', { depth: .6, seed: 78 });
    case 'bowler':   // S06 bowler / derby hat
      return gem([[cx - 118, top + 50], [cx - 112, top - 20], [cx - 70, top - 76], [cx, top - 88], [cx + 70, top - 76], [cx + 112, top - 20], [cx + 118, top + 50]], '#2A2630', { depth: .6, seed: 57, hi: .5 }) +
        line([[cx - 114, top + 22], [cx + 114, top + 22]], 14, '#5A4A3A') +
        gem([[cx - 170, top + 70], [cx - 118, top + 44], [cx + 118, top + 44], [cx + 170, top + 70], [cx + 118, top + 84], [cx - 118, top + 84]], '#2A2630', { depth: .3, seed: 58, w: 6 });
    case 'tophat':   // S03 Victorian stovepipe
      return gem([[cx - 112, top + 40], [cx - 100, top - 150], [cx - 92, top - 168], [cx + 92, top - 168], [cx + 100, top - 150], [cx + 112, top + 40]], '#2A2630', { depth: .6, seed: 35, hi: .5 }) +
        line([[cx - 108, top + 6], [cx + 108, top + 6]], 22, '#8A2D3A') +
        gem([[cx - 200, top + 62], [cx - 120, top + 30], [cx + 120, top + 30], [cx + 200, top + 62], [cx + 120, top + 70], [cx - 120, top + 70]], '#2A2630', { depth: .3, seed: 36, w: 6 });
    case 'visor':    // S03 telegraph operator's green eyeshade
      return line([[cx - 170, top + 56], [cx, top + 30], [cx + 170, top + 56]], 26, '#2A2A2A') +
        gem([[cx - 150, top + 60], [cx - 60, top + 40], [cx + 60, top + 40], [cx + 150, top + 60], [cx + 120, top + 128], [cx, top + 112], [cx - 120, top + 128]], '#3FAF6B', { depth: .4, seed: 37, w: 6 });
    case 'slouch':   // S03 miner's wide-brim felt hat
      return gem([[cx - 120, top + 50], [cx - 112, top - 44], [cx - 40, top - 82], [cx, top - 62], [cx + 40, top - 82], [cx + 112, top - 44], [cx + 120, top + 50]], '#8A6A3E', { depth: .6, seed: 38, hi: .45 }) +
        line([[cx - 118, top + 20], [cx + 118, top + 20]], 16, '#4A3622') +
        gem([[cx - 236, top + 84], [cx - 130, top + 40], [cx + 130, top + 40], [cx + 236, top + 84], [cx + 140, top + 96], [cx - 140, top + 96]], '#9A7A4A', { depth: .3, seed: 39, w: 6 });
    case 'bicorn':
      return gem([[cx - 210, top + 50], [cx - 120, top - 12], [cx, top - 74], [cx + 120, top - 12], [cx + 210, top + 50], [cx, top + 32]], '#3B2A4A', { depth: .5, seed: 33, hi: .5, c: [cx, top + 4] }) +
        line([[cx - 190, top + 40], [cx, top + 20], [cx + 190, top + 40]], 9, '#F2D27A') +
        gem([[cx - 150, top + 20], [cx - 176, top - 40], [cx - 140, top - 62], [cx - 110, top + 10]], '#F4F1EA', { depth: .5, seed: 34, w: 6 }) +
        poly([[cx - 24, top - 20], [cx + 24, top - 20], [cx + 24, top + 6], [cx - 24, top + 6]], '#F2D27A', stroke(5));
  }
  return '';
}

// ---------- face ----------
function face(expr, r, o, skinC) {
  const { cx, cy } = HEAD;
  const ex = 62, ey = cy + 14, by = cy - 40, my = cy + 90;
  const angry = expr === 'angry';
  let s = '';
  const wEye = (x, y, px, py) => poly(ring(x, y, 25, 30, 8, Math.PI / 8), '#FFFFFF', stroke(r.specs ? 3 : 6)) + poly(ring(x + px, y + 3 + py, 14, 20, 8, Math.PI / 8), INK);
  const hl = (x, y) => poly([[x - 8, y - 12], [x, y - 12], [x - 4, y - 4]], '#FFFFFF');
  const eye = (x, sd) => {
    switch (expr) {
      case 'laugh': return line([[x - 24, ey + 8], [x, ey - 14], [x + 24, ey + 8]], 11);
      case 'sleepy': return line([[x - 22, ey + 2], [x, ey + 11], [x + 22, ey + 2]], 10);
      case 'shocked': return poly(hexE(x, ey - 6, 30, 33), '#FFFFFF', stroke(7)) + poly([[x - sd * 3 - 7, ey - 11], [x - sd * 3 + 7, ey - 11], [x - sd * 3 + 7, ey + 3], [x - sd * 3 - 7, ey + 3]], INK);
      case 'smug': return poly([[x - 22, ey - 2], [x + 22, ey - 2], [x + 14, ey + 20], [x - 14, ey + 20]], INK) + line([[x - 28, ey - 4], [x + 28, ey - 4]], 8);
      case 'worried': return wEye(x, ey + 2, 0, -3) + hl(x + 3, ey + 2);
      case 'sad': return wEye(x, ey + 4, 0, 3) + poly([[x - 26, ey - 26], [x + 26, ey - 26], [x + 26, ey - 8], [x - 26, ey - 8]], skinC) + line([[x - 26, ey - 8], [x + 26, ey - 8]], 7);
      case 'happy': return wEye(x, ey, 0, 0) + hl(x + 3, ey + 2);
      // --- S07 expression pass ---
      case 'excited': return poly(ring(x, ey - 4, 31, 35, 8, Math.PI / 8), '#FFFFFF', stroke(6)) + poly(ring(x, ey, 17, 23, 8, Math.PI / 8), INK) + hl(x + 4, ey + 1) + poly(hexE(x + 6, ey + 10, 4, 4), '#FFFFFF');
      case 'surprised': return poly(ring(x, ey - 4, 29, 34, 8, Math.PI / 8), '#FFFFFF', stroke(6)) + poly(ring(x, ey - 2, 10, 14, 8, Math.PI / 8), INK);
      case 'scared': return poly(hexE(x, ey - 4, 30, 34), '#FFFFFF', stroke(6)) + poly(hexE(x - sd * 2, ey - 2, 6, 8), INK);
      case 'determined': { const yi = ey - 4, yo = ey - 16;
        return wEye(x, ey + 2, -sd * 3, 2) + poly([[x - 34, ey - 44], [x + 34, ey - 44], [x + 34, sd > 0 ? yo : yi], [x - 34, sd > 0 ? yi : yo]], skinC) + line([[x - 28, sd > 0 ? yi : yo], [x + 28, sd > 0 ? yo : yi]], 9); }
      case 'exhausted': { const yi = ey - 4, yo = ey + 6;
        return wEye(x, ey + 2, 0, 6) + poly([[x - 34, ey - 44], [x + 34, ey - 44], [x + 34, sd > 0 ? yo : yi], [x - 34, sd > 0 ? yi : yo]], skinC) + line([[x - 28, sd > 0 ? yi : yo], [x + 28, sd > 0 ? yo : yi]], 8); }
      case 'dizzy': { const rot0 = o.fx === '2' ? Math.PI : 0; return line([...Array(19)].map((_, i) => { const a = rot0 + sd * i / 18 * Math.PI * 4, rr = 3 + i * 1.3; return [x + Math.cos(a) * rr, ey + Math.sin(a) * rr]; }), 6); }
      case 'suspicious': return poly([[x - 26, ey - 6], [x + 26, ey - 6], [x + 24, ey + 10], [x - 24, ey + 10]], '#FFFFFF', stroke(6)) + poly([[x + 6, ey - 5], [x + 20, ey - 5], [x + 20, ey + 9], [x + 6, ey + 9]], INK) + line([[x - 30, ey - 8], [x + 30, ey - 8]], 10);
      case 'proud': return line([[x - 22, ey + 6], [x, ey - 8], [x + 22, ey + 6]], 9);
      case 'disgusted': return sd > 0 ? line([[x - 22, ey - 10], [x + 18, ey], [x - 22, ey + 10]], 9) : wEye(x, ey, 0, 0);
      default: return wEye(x, ey, 0, 0);
    }
  };
  const gz = { L: [-13, 0], R: [13, 0], U: [0, -9], D: [0, 9] }[o.eyes] || [0, 0];
  const closedEyes = expr === 'laugh' || expr === 'sleepy' || expr === 'proud' || expr === 'dizzy';
  if (o.eyes === 'closed' && !closedEyes) {
    for (const sd of [-1, 1]) { const x = cx + sd * ex, tilt = angry ? sd * -6 : 0; s += line([[x - 24, ey + 2 - tilt], [x, ey + 10], [x + 24, ey + 2 + tilt]], 9); }
  } else if (angry) {
    for (const sd of [-1, 1]) { const x = cx + sd * ex, inner = x - sd * 20, outer = x + sd * 20; s += poly([[outer, ey - 14], [inner, ey - 2], [inner, ey + 12], [x, ey + 20], [outer, ey + 10]], INK); }
  } else s += `<g transform="translate(${gz[0]},${gz[1]})">` + eye(cx - ex, -1) + eye(cx + ex, 1) + `</g>`;
  if (o.eyes === 'half' && !closedEyes) for (const sd of [-1, 1]) {
    const x = cx + sd * ex, h = expr === 'shocked' ? 44 : 30, yl = expr === 'shocked' ? ey - 4 : ey;
    s += poly([[x - 36, yl - h], [x + 36, yl - h], [x + 36, yl], [x - 36, yl]], skinC) + line([[x - 26, yl], [x + 26, yl]], 8);
  }
  const BR = { neutral: [6, -2], happy: [-10, -6], laugh: [-14, -10], shocked: [-34, -28], smug: null, angry: [26, -10], worried: [-20, 8], sad: [-16, 10], sleepy: [8, 6],
    excited: [-28, -24], surprised: [-30, -26], scared: [-30, 8], determined: [20, -8], exhausted: [-12, 12], dizzy: [-6, 4], suspicious: null, proud: [-16, -12], disgusted: null }[expr] || [4, 0];
  const bf = o.eyes === 'B' ? -16 : 0;   // brow flash on stressed words (act() sets eyes 'B')
  const brow = (sd, bi, bo) => { bi += bf; bo += bf; const xi = cx + sd * 26, xo = cx + sd * 92; return poly([[xi, by + bi - 10], [(xi + xo) / 2, by + (bi + bo) / 2 - 18], [xo, by + bo - 7], [xo - sd * 4, by + bo + 9], [(xi + xo) / 2, by + (bi + bo) / 2 + 2], [xi, by + bi + 10]], INK); };
  s += BR ? brow(-1, ...BR) + brow(1, ...BR) : expr === 'suspicious' ? brow(-1, 16, 6) + brow(1, -20, -28) : expr === 'disgusted' ? brow(-1, 2, -8) + brow(1, 22, 4) : brow(-1, 6, 4) + brow(1, -24, -30);

  const m = 10;
  if (o.mouth) s += talkMouth(expr, o.mouth, cx, my);
  else switch (expr) {
    case 'neutral': s += (o.smile ? line([[cx - 26, my - 2], [cx, my + 7], [cx + 26, my - 2]], 10) : line([[cx - 34, my + 4], [cx, my - 1], [cx + 34, my + 4]], 11)); break;
    case 'sleepy': s += poly(hexE(cx + 6, my, 12, 9), INK); break;
    case 'sad': s += line([[cx - 30, my + 10], [cx, my - 4], [cx + 30, my + 10]], m); break;
    case 'happy': s += line([[cx - 40, my - 10], [cx - 14, my + 10], [cx + 14, my + 10], [cx + 40, my - 10]], m); break;
    case 'smug': s += line([[cx - 30, my + 6], [cx + 10, my + 8], [cx + 38, my - 14]], m); break;
    case 'worried': s += line([[cx - 34, my + 4], [cx - 25, my - 4], [cx - 17, my + 4], [cx - 8, my - 4], [cx, my + 4], [cx + 8, my - 4], [cx + 17, my + 4], [cx + 25, my - 4], [cx + 34, my + 4]], 7); break;
    case 'shocked': s += poly(hexE(cx, my + 10, 20, 27), MOUTH_IN, stroke(7)) + poly(hexE(cx, my + 26, 10, 6), TONGUE); break;
    case 'laugh': {
      const w = 62, top = my - 22, bot = my + 52;
      const P = [[cx - w, top], [cx + w, top], [cx + w * .62, bot - 14], [cx, bot], [cx - w * .62, bot - 14]];
      s += poly(P, MOUTH_IN) + poly([[cx - w + 4, top + 3], [cx + w - 4, top + 3], [cx + w - 10, top + 20], [cx - w + 10, top + 20]], '#FFFFFF') +
        poly([[cx - 30, bot - 18], [cx + 30, bot - 18], [cx + 18, bot - 4], [cx - 18, bot - 4]], TONGUE) + `<polygon points="${pts(P)}" fill="none" ${stroke(9)}/>`;
      break;
    }
    case 'excited': case 'surprised': if (expr === 'surprised') { s += poly(hexE(cx, my + 8, 13, 16), MOUTH_IN, stroke(7)); break; } {
      const P = [[cx - 48, my - 16], [cx + 48, my - 16], [cx + 32, my + 24], [cx, my + 36], [cx - 32, my + 24]];
      s += poly(P, MOUTH_IN) + poly([[cx - 44, my - 13], [cx + 44, my - 13], [cx + 38, my - 2], [cx - 38, my - 2]], '#FFFFFF') + poly([[cx - 20, my + 18], [cx + 20, my + 18], [cx + 10, my + 32], [cx - 10, my + 32]], TONGUE) + `<polygon points="${pts(P)}" fill="none" ${stroke(9)}/>`; break; }
    case 'determined': s += line([[cx - 32, my + 6], [cx - 20, my + 2], [cx + 20, my + 2], [cx + 32, my + 6]], 10) + line([[cx - 38, my - 2], [cx - 32, my + 8]], 6) + line([[cx + 38, my - 2], [cx + 32, my + 8]], 6); break;
    case 'exhausted': s += poly(hexE(cx, my + 10, 24, 18), MOUTH_IN, stroke(7)) + `<g>${poly([[cx - 2, my + 16], [cx + 18, my + 16], [cx + 22, my + 46], [cx + 10, my + 56], [cx, my + 46]], TONGUE, stroke(5))}</g>`; break;
    case 'dizzy': s += line([[cx - 38, my + 4], [cx - 24, my - 8], [cx - 8, my + 8], [cx + 8, my - 6], [cx + 24, my + 8], [cx + 38, my - 4]], 9); break;
    case 'scared': { const w = 50, h = 30, y0 = my - 10;
      s += poly([[cx - w, y0 + 4], [cx + w, y0], [cx + w - 4, y0 + h], [cx - w + 4, y0 + h + 2]], '#FFFFFF', stroke(8)) + line([[cx - w + 4, y0 + 16], [cx - 25, y0 + 10], [cx, y0 + 20], [cx + 25, y0 + 10], [cx + w - 4, y0 + 15]], 5); break; }
    case 'suspicious': s += line([[cx - 16, my + 6], [cx + 12, my + 4], [cx + 34, my - 4]], 10); break;
    case 'proud': s += line([[cx - 42, my - 10], [cx - 16, my + 8], [cx + 16, my + 8], [cx + 42, my - 10]], 10) + line([[cx - 48, my - 16], [cx - 40, my - 6]], 6) + line([[cx + 48, my - 16], [cx + 40, my - 6]], 6); break;
    case 'disgusted': s += line([[cx - 36, my + 8], [cx - 16, my - 2], [cx + 2, my + 10], [cx + 20, my - 2], [cx + 38, my + 12]], 9); break;
    case 'angry': {
      const w = 46, h = 40, y0 = my - 16;
      s += poly([[cx - w, y0], [cx + w, y0], [cx + w, y0 + h], [cx - w, y0 + h]], '#FFFFFF', stroke(8));
      s += line([[cx - w, y0 + h / 2], [cx + w, y0 + h / 2]], 5) + [-23, 0, 23].map(d => line([[cx + d, y0], [cx + d, y0 + h]], 5)).join('');
      break;
    }
  }
  if (r.beard) s += gem([[cx - 122, cy + 40], [cx - 112, cy + 130], [cx - 60, cy + 196], [cx, cy + 238], [cx + 60, cy + 196], [cx + 112, cy + 130], [cx + 122, cy + 40], [cx + 84, my + 20], [cx + 40, my + 38], [cx - 40, my + 38], [cx - 84, my + 20]], r.hair, { depth: .6, seed: 51, c: [cx, cy + 170] });
  if (r.stache === 'curl') s += gem([[cx, my - 30], [cx - 34, my - 46], [cx - 66, my - 28], [cx - 96, my - 38], [cx - 84, my - 4], [cx - 52, my - 8], [cx, my - 20], [cx + 52, my - 8], [cx + 84, my - 4], [cx + 96, my - 38], [cx + 66, my - 28], [cx + 34, my - 46]], r.hair, { depth: .3, seed: 52, w: 5, c: [cx, my - 24] });
  if (r.stache === 'thin') s += line([[cx - 48, my - 30], [cx - 20, my - 42], [cx, my - 36], [cx + 20, my - 42], [cx + 48, my - 30]], 9);
  if (r.stubble) for (const [x, y] of [[-70, 40], [-56, 56], [-84, 60], [70, 42], [58, 58], [84, 62], [-40, 70], [40, 72], [-24, 92], [24, 92]])
    s += poly([[cx + x, cy + y + 27], [cx + x + 3, cy + y + 30], [cx + x, cy + y + 33], [cx + x - 3, cy + y + 30]], INK, 'opacity=".55"');
  if (r.specs) {
    for (const sd of [-1, 1]) s += poly(ring(cx + sd * ex, ey - 2, 40, 38, 6, 0), '#FFFFFF', `fill-opacity=".18" ${stroke(7)}`);
    s += line([[cx - 20, ey - 8], [cx, ey - 16], [cx + 20, ey - 8]], 6);
  }
  if (expr === 'exhausted' || expr === 'scared') for (const sd of [-1, 1]) s += poly([[cx + sd * 100 - 22, cy + 52], [cx + sd * 100 + 22, cy + 52]].concat([[cx + sd * 100, cy + 58]]), '#8FB8E8', 'opacity=".5"');
  if (/^(laugh|happy|excited|proud)$/.test(expr)) for (const sd of [-1, 1]) s += poly([[cx + sd * 100 - 24, cy + 50], [cx + sd * 100, cy + 38], [cx + sd * 100 + 24, cy + 50], [cx + sd * 100, cy + 62]], '#F07F7F', 'opacity=".6"');
  return s;
}
function talkMouth(expr, k, cx, my) {
  if (expr === 'angry') {
    const d = { X: [44, 26, 0], S: [46, 34, 6], W: [52, 46, 14], O: [40, 52, 18], L: [54, 60, 24] }[k] || [44, 26, 0];
    const [w, h, gap] = d, y0 = my - 16, th = (h - gap) / 2;
    let s = poly([[cx - w, y0], [cx + w, y0], [cx + w, y0 + h], [cx - w, y0 + h]], '#FFFFFF', stroke(8));
    if (gap) s += poly([[cx - w + 5, y0 + th], [cx + w - 5, y0 + th], [cx + w - 5, y0 + th + gap], [cx - w + 5, y0 + th + gap]], MOUTH_IN);
    s += [-w / 2, 0, w / 2].map(dx => line([[cx + dx, y0], [cx + dx, y0 + th]], 5) + line([[cx + dx, y0 + h - th], [cx + dx, y0 + h]], 5)).join('');
    if (!gap) s += line([[cx - w, y0 + h / 2], [cx + w, y0 + h / 2]], 5);
    return s;
  }
  const smiley = /^(happy|laugh|smug|excited|proud)$/.test(expr), sad = /^(sad|worried|exhausted|scared)$/.test(expr);
  switch (k) {
    case 'X':
      if (smiley) return line([[cx - 34, my - 6], [cx - 10, my + 8], [cx + 10, my + 8], [cx + 34, my - 6]], 10);
      if (sad) return line([[cx - 26, my + 8], [cx, my - 3], [cx + 26, my + 8]], 10);
      if (expr === 'shocked') return poly(hexE(cx, my + 6, 11, 13), MOUTH_IN, stroke(7));
      return line([[cx - 22, my + 2], [cx + 22, my + 2]], 10);
    case 'S': { const c = smiley ? 6 : sad ? -4 : 0; return poly([[cx - 26, my - c], [cx, my - 4], [cx + 26, my - c], [cx + 10, my + 10 + c], [cx - 10, my + 10 + c]], MOUTH_IN, stroke(7)); }
    case 'W': {
      const w = 40, top = my - 10 - (smiley ? 6 : 0), bot = my + 24, c = smiley ? 10 : sad ? -6 : 0;
      const P = [[cx - w, top + c], [cx, top - c * .3], [cx + w, top + c], [cx + w * .55, bot], [cx - w * .55, bot]];
      return poly(P, MOUTH_IN) + poly([[cx - 18, bot - 10], [cx + 18, bot - 10], [cx + 12, bot - 2], [cx - 12, bot - 2]], TONGUE) + line([[cx - w + 8, top + c + 4], [cx, top + 3], [cx + w - 8, top + c + 4]], 9, '#FFFFFF') + `<polygon points="${pts(P)}" fill="none" ${stroke(8)}/>`;
    }
    case 'O': return poly(hexE(cx, my + 8, 19, 25), MOUTH_IN, stroke(8)) + poly(hexE(cx, my + 22, 10, 6), TONGUE);
    case 'L': {
      const w = smiley ? 50 : 34, top = my - 18, bot = my + 46;
      const P = smiley ? [[cx - w, top], [cx + w, top], [cx + w * .6, bot - 12], [cx, bot], [cx - w * .6, bot - 12]] : [[cx, top], [cx + w, top + 14], [cx + w * .9, bot - 14], [cx, bot], [cx - w * .9, bot - 14], [cx - w, top + 14]];
      return poly(P, MOUTH_IN) + poly([[cx - w * .5, bot - 18], [cx + w * .5, bot - 18], [cx + w * .3, bot - 4], [cx - w * .3, bot - 4]], TONGUE) + line([[cx - w * .7, top + 8], [cx, top + 3], [cx + w * .7, top + 8]], 9, '#FFFFFF') + `<polygon points="${pts(P)}" fill="none" ${stroke(9)}/>`;
    }
  }
  return '';
}

// ---------- extras ----------
function puff(x, y, k = 1) {
  return [[0, 0, 30], [28, -12, 24], [-26, -8, 22], [6, -30, 22]].map(([a, b, rr], i) => gem(ring(x + a * k, y + b * k, rr * k, rr * k, 6, i * .5), '#FFFFFF', { depth: .8, seed: 60 + i, w: 6, ink: INK })).join('');
}
function extras(expr, fx = '') {
  const { cx, cy, rx, ry } = HEAD, p2 = fx === '2';
  const drop = (dx, dy) => gem([[cx + 140 + dx, cy - 56 + dy], [cx + 158 + dx, cy - 14 + dy], [cx + 140 + dx, cy + 6 + dy], [cx + 122 + dx, cy - 14 + dy]], '#8FD3FF', { depth: .8, seed: 70, w: 6, ink: INK });
  const ln = (P, w = 8) => line(P, w, INK, 'square');
  if (expr === 'angry' && p2) return puff(cx - rx - 30, cy - ry + 20, 1.25) + puff(cx + rx + 28, cy - ry + 66, .8) + puff(cx + rx + 44, cy - ry - 10, .55);
  if (expr === 'angry') return puff(cx - rx - 14, cy - ry + 50, 1.05) + puff(cx + rx + 14, cy - ry + 40, 1.05);
  if (expr === 'worried') return p2 ? drop(4, 34) : drop(0, 0);
  if (expr === 'laugh') return [-1, 1].map(sd => p2
    ? ln([[cx + sd * (rx + 26), cy - 52], [cx + sd * (rx + 56), cy - 72]]) + ln([[cx + sd * (rx + 32), cy + 6], [cx + sd * (rx + 68), cy + 10]]) + ln([[cx + sd * (rx + 22), cy + 52], [cx + sd * (rx + 50), cy + 72]])
    : ln([[cx + sd * (rx + 18), cy - 40], [cx + sd * (rx + 44), cy - 54]]) + ln([[cx + sd * (rx + 24), cy], [cx + sd * (rx + 54), cy]]) + ln([[cx + sd * (rx + 18), cy + 40], [cx + sd * (rx + 44), cy + 54]])).join('');
  if (expr === 'shocked') return [-1, 1].map(sd => p2
    ? ln([[cx + sd * (rx - 4), cy - ry - 14], [cx + sd * (rx + 18), cy - ry - 48]]) + ln([[cx + sd * (rx + 24), cy - ry + 30], [cx + sd * (rx + 60), cy - ry + 12]])
    : ln([[cx + sd * (rx - 10), cy - ry - 4], [cx + sd * (rx + 8), cy - ry - 32]]) + ln([[cx + sd * (rx + 16), cy - ry + 34], [cx + sd * (rx + 46), cy - ry + 18]])).join('');
  const star = (x, y, k, col = '#FFE36A') => gem([[x, y - 26 * k], [x + 8 * k, y - 8 * k], [x + 26 * k, y], [x + 8 * k, y + 8 * k], [x, y + 26 * k], [x - 8 * k, y + 8 * k], [x - 26 * k, y], [x - 8 * k, y - 8 * k]], col, { depth: .6, seed: 80, w: 5, ink: INK });
  if (expr === 'excited') return p2 ? star(cx - rx - 22, cy - ry + 30, .9) + star(cx + rx + 30, cy - ry + 80, .6) : star(cx - rx - 10, cy - ry + 60, .6) + star(cx + rx + 20, cy - ry + 30, .9);
  if (expr === 'proud') return p2 ? star(cx + rx + 26, cy - ry + 26, .8) : star(cx + rx + 18, cy - ry + 40, .55);
  if (expr === 'dizzy') return [0, 1, 2].map(i => { const a = i / 3 * Math.PI * 2 + (p2 ? Math.PI / 3 : 0); return star(cx + Math.cos(a) * 150, cy - ry - 10 + Math.sin(a) * 34, .55, i % 2 ? '#FFFFFF' : '#FFE36A'); }).join('');
  if (expr === 'exhausted') return p2 ? drop(4, 40) + drop(-300, 30) : drop(0, 0) + drop(-296, -6);
  if (expr === 'scared') return (p2 ? drop(4, 30) : drop(0, 0)) + [-1, 1].map(sd => p2
    ? ln([[cx + sd * (rx + 14), cy - 30], [cx + sd * (rx + 30), cy - 20], [cx + sd * (rx + 22), cy - 6], [cx + sd * (rx + 38), cy + 6]], 7)
    : ln([[cx + sd * (rx + 10), cy - 24], [cx + sd * (rx + 26), cy - 14], [cx + sd * (rx + 18), cy], [cx + sd * (rx + 34), cy + 12]], 7)).join('');
  if (expr === 'sleepy') return `<text x="${cx + rx - 10}" y="${cy - ry + 10}" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="54" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">z</text>`;
  return '';
}

// ---------- main ----------
export function lpSVG(r, role, expr, pose, P, o = {}) {
  const legs = o.legs || '';
  const { cx, cy, rx, ry } = HEAD;
  const seed = seedOf(role);
  const angry = expr === 'angry';
  const SKINS = ['#FDD6AA', '#F7CC9C', '#FFDFBE', '#F2C49A', '#FAD3B0'];
  const skin = angry ? ANGRY : (r.skin || SKINS[seed % SKINS.length]);
  const dress = r.costume === 'dress', robe = r.costume === 'robe';
  const hw = r.hw, flare = dress ? 54 : robe ? 14 : 0;
  const bot = dress ? BODY.bot + 30 : BODY.bot;
  const body = bodyPts(hw, BODY.top, bot, flare);
  // head: 11-gon, narrower jaw, per-role irregularity (every character gets its own head cut)
  const headP = [...Array(11)].map((_, i) => {
    const a = -Math.PI / 2 + i / 11 * Math.PI * 2 + (hsh(seed + i) - .5) * .12;
    let x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    if (y > 0) x *= 1 - .2 * Math.pow(y / ry, 2);
    const j = 1 + (hsh(seed * 3 + i) - .5) * .06;
    return [cx + x * j, cy + y * j];
  });
  let s = '';
  // legs + shoes
  const lx = 48, legTop = bot - 30, footY = 992;
  const gait = /^[gr][0-7]$/.test(legs), run = legs[0] === 'r', ph = gait ? +legs[1] / 8 * Math.PI * 2 : 0;
  for (const sd of [-1, 1]) {
    const x0 = cx + sd * lx;
    let x1 = cx + sd * (lx + 6), fy = footY, kx = x0 + sd * 8, ky = (legTop + footY) / 2, rot = 0;
    if (gait) {   // 8-phase cycle: this leg lifts while sin(psi) > 0, plants spread while |cos| is large
      const psi = ph + (sd < 0 ? 0 : Math.PI), u = Math.max(0, Math.sin(psi)), c = Math.abs(Math.cos(psi)) * (1 - u);
      const lift = run ? 104 : 60, mid = (legTop + footY) / 2;
      x1 = cx + sd * (lx + 6 + (run ? 30 : 24) * c - 12 * u);
      fy = footY - lift * u - (run ? 16 * (1 - Math.abs(Math.sin(psi))) : 0);   // run: flight phase, both feet up at the switch
      kx = x0 + sd * (8 + (run ? 86 : 64) * u + 16 * c + (run ? 10 : 0));
      ky = mid + ((run ? legTop + 70 : legTop + 92) - mid) * u;
      rot = -sd * (run ? 22 : 14) * u;
    }
    if (legs === 'w1') { x1 = cx + sd * (lx + 44); kx = x0 + sd * 26; }
    const up = (legs === 'w2' && sd === -1) || (legs === 'w3' && sd === 1);
    if (up) { x1 = cx + sd * (lx - 6); fy = footY - 62; kx = x0 + sd * 70; ky = legTop + 90; }
    else if (legs === 'w2' || legs === 'w3') { x1 = cx + sd * (lx - 4); kx = x0 - sd * 6; }
    s += limb([[x0, legTop], [kx, ky], [x1, fy - 14]], /^#(F2F2F2|EDEDED|F2F2F2)$/i.test(r.legs) ? '#E6E1D2' : r.legs, 24);
    s += `<g transform="rotate(${f(rot)} ${f(x1)} ${f(fy)})">` + gem([[x1 - sd * 18, fy - 22], [x1 + sd * 18, fy - 24], [x1 + sd * 46, fy - 4], [x1 + sd * 40, fy + 10], [x1 - sd * 18, fy + 10]], r.shoe, { depth: .5, seed: seed + sd, w: 6 }) + '</g>';
  }
  s += hairBack(r, seed);
  // body
  s += `<defs><clipPath id="lpb"><polygon points="${pts(body)}"/></clipPath></defs>` + poly(body, r.coat) + `<g clip-path="url(#lpb)">${costume(r, bot)}</g>` + facets(body, { depth: .7, seed, hi: .3, lo: .4, c: [cx, (BODY.top + bot) / 2 - 20] }) + `<polygon points="${pts(body)}" fill="none" ${stroke(10, inkOf(r.coat))}/>`;
  // arms: faceted sleeves in the coat colour, hexagon hands
  const shL = [cx - hw + 18, SY], shR = [cx + hw - 18, SY];
  s += limb([shL, P.Le, P.L], r.coat, 26) + limb([shR, P.Re, P.R], r.coat, 26);
  s += hand(P.L[0], P.L[1], skin) + hand(P.R[0], P.R[1], skin);
  // head
  s += poly(headP, skin) + facets(headP, { depth: .95, seed, hi: .38, lo: .22, inner: .5, shift: .16, loCol: '#8A3A2A' }) + `<polygon points="${pts(headP)}" fill="none" ${stroke(11, inkOf(skin))}/>`;
  s += hairFront(r);
  s += face(expr, r, { ...o, smile: seed % 3 === 0 }, skin);
  if (r.monocle) s += `<g>${poly(ring(CX + 62, HEAD.cy + 14, 36, 36, 10, 0), '#FFFFFF', 'fill-opacity=".2" ' + stroke(6))}${line([[CX + 96, HEAD.cy + 26], [CX + 120, HEAD.cy + 120], [CX + 110, HEAD.cy + 220]], 3, '#C9A24A')}</g>`;
  s += hat(r);
  if (pose === 'think' || pose === 'cheeks' || pose === 'pinch' || pose === 'fists' || pose === 'swing_up' || pose === 'salute' || pose === 'listen' || pose === 'shush')
    s += (pose === 'cheeks' || pose === 'fists' ? hand(P.L[0], P.L[1], skin) : '') + hand(P.R[0], P.R[1], skin);
  s += extras(expr, o.fx);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="1024" viewBox="0 0 512 1024">${s}</svg>`;
}
