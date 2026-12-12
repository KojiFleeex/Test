// Generic frame compositor: scenes + camera + karaoke captions + cut flashes.
// Needs globals: TL (timeline.json), SCENES (episode scenes), lib.js helpers.

let SCN = null;
function buildScenes() {
  SCN = [];
  for (const seg of TL.segments) {
    let sc = SCN[SCN.length - 1];
    if (!sc || sc.name !== seg.scene) { sc = { name: seg.scene, start: SCN.length ? seg.start : 0, beats: {} }; SCN.push(sc); }
    if (!(seg.beat in sc.beats)) sc.beats[seg.beat] = seg.start;
  }
  SCN.forEach((sc, i) => {
    sc.end = i + 1 < SCN.length ? SCN[i + 1].start : TL.duration;
    const B = {}; for (const k in sc.beats) B[k] = sc.beats[k] - sc.start; sc.B = B;
  });
  // caption chunks: <=3 words, break after punctuation
  TL.chunks = [];
  TL.segments.forEach((seg, si) => {
    let cur = [];
    seg.words.forEach((w, wi) => {
      cur.push(w);
      const brk = /[.,?!:]$/.test(w.w) || cur.length >= CAPTION_WORDS || wi === seg.words.length - 1;
      if (brk) { TL.chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end, si }); cur = []; }
    });
  });
  TL.chunks.forEach((ch, i) => {
    const nx = TL.chunks[i + 1];
    const segEnd = TL.segments[ch.si].end + 0.25;
    ch.hide = nx ? Math.min(nx.start, Math.max(ch.end + 0.15, nx.start)) : segEnd + 1;
  });
}

function captions(t) {
  const ch = TL.chunks.find(c => t >= c.start && t < c.hide);
  if (!ch) return '';
  const k = backOut(prog(t, ch.start, .12));
  const chars = ch.words.reduce((n, w) => n + w.w.length + 1, 0);
  const size = Math.min(CAPTION_MAX, W * .87 / (chars * 0.56));
  let spans = '';
  ch.words.forEach((w, wi) => {
    const nx = ch.words[wi + 1];
    const active = t >= w.start && (!nx || t < nx.start);
    const txt = w.w.replace(/[.,:]$/, '').replace(/&/g, '&amp;');
    spans += `<tspan fill="${active ? C.yellow : '#fff'}">${txt} </tspan>`;
  });
  return g(`translate(${W / 2},${CAPTION_Y}) scale(${k})`,
    `<text text-anchor="middle" font-family="Inter" font-weight="900" font-size="${size}" stroke="${C.ink}" stroke-width="${size * .21}" paint-order="stroke" stroke-linejoin="round" letter-spacing="-1" style="text-transform:none">${spans}</text>`);
}

let CAPTION_Y = H > W ? 1440 : 1000, CAPTION_MAX = H > W ? 104 : 74, CAPTION_WORDS = H > W ? 3 : 5;
function render(t) {
  if (!SCN) buildScenes();
  let i = SCN.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SCN.length - 1;
  const sc = SCN[i];
  const cam = { zoom: 1, shake: 0 };
  const T = t - sc.start;
  const body = SCENES[sc.name]({ t, T, B: sc.B, D: sc.end - sc.start, cam, sceneStart: sc.start, name: sc.name });
  const punch = i > 0 ? 1 + 0.07 * (1 - easeOut(prog(T, 0, .28))) : 1;
  const z = cam.zoom * punch;
  const sx = cam.shake ? (hash(t * 97) - .5) * 2 * cam.shake : 0, sy = cam.shake ? (hash(t * 53 + 1) - .5) * 2 * cam.shake : 0;
  let out = DEFS + g(`translate(${W / 2 + sx},${H / 2 + sy}) scale(${z}) translate(${-W / 2},${-H / 2})`, body);
  out += captions(t);
  if (i > 0 && T < .12) out += `<rect width="${W}" height="${H}" fill="#fff" opacity="${.35 * (1 - T / .12)}"/>`;
  document.getElementById('svg').innerHTML = out;
}
