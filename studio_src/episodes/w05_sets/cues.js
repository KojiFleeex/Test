// Voice cues from words.json (word index -> time). See sentences.txt for indices.
// cue.w(i)        start time of word i      cue.e(i)  end time of word i
// cue.find('seven hundred') start time of the first matching phrase (case-insensitive, punctuation ignored)
export default function makeCues(W) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, '');
  const toks = W.map(w => norm(w.w));
  return {
    words: W,
    w: i => W[i].s, e: i => W[i].e,
    find(ph, from = 0) { const p = norm(ph).split(' ').filter(Boolean);
      for (let i = from; i < toks.length; i++) if (p.every((x, k) => toks[i + k] === x)) return W[i].s;
      throw new Error('cue not found: ' + ph); },
    // talking(t, seg): true while a word of that voice segment (e.g. 'b3','u9','z9') is being spoken at t
    talking(t, seg) { return W.some(w => w.seg === seg && t >= w.s && t <= w.e); },
    // R3: viseme(t, seg): word-driven lip sync on twos. Letters are spread evenly over the word; M/B/P -> 'X' (closed),
    // a/e/i/y -> 'W' (open), o/u/w -> 'O' (round), other consonants take the shape of the next vowel. null when silent.
    viseme(t, seg) { const tq = Math.floor(t * 12) / 12 + 1 / 24, wd = W.find(w => w.seg === seg && tq >= w.s && tq <= w.e); if (!wd) return null;
      const L = norm(wd.w).replace(/[^a-z]/g, ''); if (!L) return 'X'; const i = Math.min(L.length - 1, Math.floor((tq - wd.s) / Math.max(.01, wd.e - wd.s) * L.length));
      const sh = c => 'mbp'.includes(c) ? 'X' : 'aeiy'.includes(c) ? 'W' : 'ouw'.includes(c) ? 'O' : null;
      if (sh(L[i])) return sh(L[i]); for (let k = i + 1; k < L.length; k++) if ('aeiyouw'.includes(L[k])) return sh(L[k]);
      for (let k = i - 1; k >= 0; k--) if ('aeiyouw'.includes(L[k])) return sh(L[k]); return 'O'; },
  };
}
