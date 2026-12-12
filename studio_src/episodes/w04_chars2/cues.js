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
  };
}
