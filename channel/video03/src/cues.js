// Voice cues + timing helpers (OWNER: world/ACT1). Built from vo_lines.json + words.json (both get re-timed when the real
// VO arrives: NEVER hard-code seconds in shots, always derive them from these helpers).
//   vo_lines.json { total, lines:[{i, spk, text, start, end}] }   words.json [{w, s, e, line}]
//
// LINE TIMING   cue.Ls(i)  start of VO line i (1-based = SCRIPT.md §3 numbering)      cue.Le(i)  end of line i
//               cue.W(i, word, nth=0)  start of `word` in line i (case/punctuation-insensitive; nth = 0-based repeat,
//                                      W(12,'Bump',2) = third "Bump"; phrases work: W(6,'lights out')). Throws if missing.
//               cue.We(i, word, nth=0) end of that word (phrase: end of its last word).
//               cue.gap(i)  middle of the pause after line i = (Le(i)+Ls(i+1))/2  -> natural cut point between lines
//               cue.line(i) raw line object, cue.lines, cue.total (VO end, s)
// TALKING       cue.talking(t, lines)  true while a word of line(s) `lines` (number or array) is spoken at t
//               cue.viseme(t, lines)   lip shape on twos for those lines: 'X' closed (m/b/p) | 'W' open (a/e/i/y) |
//                                      'O' round (o/u/w); null when silent. Feed it to pose({ mouth }).
//               cue.mouth(t, who, rest='S')  viseme over ALL lines of speaker `who` (char key zed|body|mom|pete|brock|plum
//                                      or the vo_lines spk name), else `rest`. => lips only move on the char's OWN lines.
//               cue.speaking(t, who) -> bool     cue.linesOf(who) -> [i, ...]
// LEGACY        cue.w(k)/cue.e(k) start/end of global word index k; cue.find(phrase, from) start of first match anywhere.
export const SPK = { zed: 'ZED', body: 'BODY', mom: 'MOM', pete: 'PETE', brock: 'BROCK', plum: 'MRS. PLUM', narrator: 'NARRATOR' };
export default function makeCues(W, VO) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').replace(/'/g, '');
  const toks = W.map(w => norm(w.w));
  const LINES = {}; for (const l of VO.lines) LINES[l.i] = l;
  const byLine = {}; W.forEach((w, k) => { (byLine[w.line] = byLine[w.line] || []).push(k); });
  const line = i => { const l = LINES[i]; if (!l) throw new Error('cue: no VO line ' + i); return l; };
  const findIn = (i, word, nth = 0) => { const p = norm(word).split(' ').filter(Boolean), ks = byLine[i] || []; let n = 0;
    for (let a = 0; a < ks.length; a++) if (p.every((x, m) => ks[a + m] != null && toks[ks[a + m]] === x)) { if (n++ === nth) return [ks[a], ks[a + p.length - 1]]; }
    throw new Error(`cue: word "${word}" #${nth} not in line ${i}`); };
  const list = l => Array.isArray(l) ? l : [l];
  const who = x => SPK[x] || x;
  const linesOf = x => VO.lines.filter(l => l.spk === who(x)).map(l => l.i);
  const wordAt = (t, ls) => { for (const i of list(ls)) for (const k of byLine[i] || []) { const w = W[k]; if (t >= w.s && t <= w.e) return w; } return null; };
  const sh = c => 'mbp'.includes(c) ? 'X' : 'aeiy'.includes(c) ? 'W' : 'ouw'.includes(c) ? 'O' : null;
  const viseme = (t, ls) => { const tq = Math.floor(t * 12) / 12 + 1 / 24, wd = wordAt(tq, ls); if (!wd) return null;
    const L = norm(wd.w).replace(/[^a-z]/g, ''); if (!L) return 'X'; const i = Math.min(L.length - 1, Math.floor((tq - wd.s) / Math.max(.01, wd.e - wd.s) * L.length));
    if (sh(L[i])) return sh(L[i]); for (let k = i + 1; k < L.length; k++) if ('aeiyouw'.includes(L[k])) return sh(L[k]);
    for (let k = i - 1; k >= 0; k--) if ('aeiyouw'.includes(L[k])) return sh(L[k]); return 'O'; };
  const Ls = i => line(i).start, Le = i => line(i).end;
  return {
    words: W, lines: VO.lines, total: VO.total, line, Ls, Le,
    W: (i, word, nth = 0) => W[findIn(i, word, nth)[0]].s,
    We: (i, word, nth = 0) => W[findIn(i, word, nth)[1]].e,
    gap: i => LINES[i + 1] ? (Le(i) + Ls(i + 1)) / 2 : Le(i) + .4,
    talking: (t, ls) => !!wordAt(t, ls),
    viseme, linesOf,
    speaking: (t, x) => !!wordAt(t, linesOf(x)),
    mouth: (t, x, rest = 'S') => viseme(t, linesOf(x)) || rest,
    w: k => W[k].s, e: k => W[k].e,
    find(ph, from = 0) { const p = norm(ph).split(' ').filter(Boolean);
      for (let i = from; i < toks.length; i++) if (p.every((x, k) => toks[i + k] === x)) return W[i].s;
      throw new Error('cue not found: ' + ph); },
  };
}
