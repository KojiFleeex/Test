// Pilot C – "Why Egyptians Threw Away The Brain?"  24 fps, 782 frames (voice: Adam, 32.6 s)
// Frame ranges are absolute; each scene component gets a LOCAL frame (0 = shot start) via useCurrentFrame().
export const FPS = 24;
export const TOTAL = 800; // +18 f: Norm's muffled "It's fine." after the last line
export const W = 1080;
export const H = 1920;

export type ShotId = 'S1' | 'S2' | 'S3a' | 'S3b' | 'S4' | 'S5a' | 'S5b' | 'S6' | 'S7' | 'S8' | 'S9' | 'S10';
export const SHOTS: { id: ShotId; from: number; to: number; text: string }[] = [
  { id: 'S1', from: 0, to: 105, text: "If you wake up on this table in ancient Egypt, you're about to lose your brain." },
  { id: 'S2', from: 106, to: 164, text: 'First, a long hook goes up your nose.' },
  { id: 'S3a', from: 165, to: 210, text: 'It cracks through a thin bone, and your brain comes out' },
  { id: 'S3b', from: 211, to: 251, text: 'in pieces.' },
  { id: 'S4', from: 252, to: 318, text: 'Then they throw it away, because they thought it was useless.' },
  { id: 'S5a', from: 319, to: 364, text: 'Next, a cut in your left side.' },
  { id: 'S5b', from: 365, to: 452, text: 'Liver, lungs, stomach and intestines go straight into jars.' },
  { id: 'S6', from: 453, to: 522, text: 'But the heart stays, because they believed it did the thinking.' },
  { id: 'S7', from: 523, to: 620, text: "Then you're buried in natron, a natural salt, for forty days." },
  { id: 'S8', from: 621, to: 669, text: "Seventy days later, you're done." },
  { id: 'S9', from: 670, to: 723, text: 'Norm left a one-star review.' },
  { id: 'S10', from: 724, to: 799, text: "Egypt still hasn't replied." },
];
export const shot = (id: ShotId) => SHOTS.find((s) => s.id === id)!;
export const len = (id: ShotId) => shot(id).to - shot(id).from + 1;

// word timings (seconds) -> absolute frame of a word; use for hits: wordFrame('brain') - 1
import words from '../public/words.json';
export const WORDS = words as { w: string; s: number; e: number }[];
export const wordFrame = (w: string, nth = 0) => {
  const NUM: Record<string, string> = { forty: '40', seventy: '70' };
  const want = NUM[w.toLowerCase()] ?? w.toLowerCase();
  const hits = WORDS.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9-]/g, '') === want);
  const h = hits[nth] ?? hits[0];
  return h ? Math.round(h.s * FPS) : 0;
};
// same, relative to a shot start (for use inside a scene)
// searches the word inside the shot first (words like "brain"/"they" occur several times), then globally
export const localWord = (id: ShotId, w: string, nth = 0) => {
  const s = shot(id);
  const NUM: Record<string, string> = { forty: '40', seventy: '70' };
  const want = NUM[w.toLowerCase()] ?? w.toLowerCase();
  const inShot = WORDS.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9-]/g, '') === want)
    .map((x) => Math.round(x.s * FPS)).filter((fr) => fr >= s.from - 6 && fr <= s.to);
  const fr = inShot[nth] ?? inShot[0] ?? wordFrame(w, nth);
  return fr - s.from;
};
