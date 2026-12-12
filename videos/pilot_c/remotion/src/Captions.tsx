// 1-3 word captions, white heavy font with dark outline at ~78 % height; punch words yellow + pop (82 -> 100 % in ~90 ms)
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { FPS, WORDS } from './shots';

// Norm's own line at frame 760 (sfx/norm_its_fine.wav), held to the end
const EXTRA_WORDS = [{ w: "It's", s: 760 / 24, e: 767 / 24 }, { w: 'fine.', s: 767 / 24, e: 800 / 24 }];
const PUNCH = new Set(['fine.', 'brain.', 'nose.', 'pieces.', 'useless.', 'jars.', 'thinking.', 'days.', 'done.', 'review.', 'replied.', 'egypt,']);

type Chunk = { s: number; e: number; words: { t: string; punch: boolean }[] };
function chunks(): Chunk[] {
  const ws: { w: string; s: number; e: number }[] = [];
  for (const w of [...WORDS, ...EXTRA_WORDS]) {
    if (w.w.startsWith('-') && ws.length) { ws[ws.length - 1].w += w.w; ws[ws.length - 1].e = w.e; }
    else ws.push({ ...w, w: w.w.replace('Natron', 'natron') });
  }
  const out: { s: number; e: number; ws: typeof ws }[] = []; let cur: typeof ws = [];
  for (const w of ws) {
    cur.push(w);
    const txt = cur.map((x) => x.w).join(' ');
    if (/[.,?!]$/.test(w.w) || cur.length === 3 || txt.length > 13) { out.push({ s: cur[0].s, e: w.e, ws: cur }); cur = []; }
  }
  if (cur.length) out.push({ s: cur[0].s, e: cur[cur.length - 1].e, ws: cur });
  return out.map((c, i) => {
    const next = out[i + 1];
    let e = c.e + 0.12;
    if (next) e = next.s - c.e < 0.45 ? next.s : Math.min(e, next.s);
    return { s: c.s, e, words: c.ws.map((w) => ({ t: w.w.replace(/[.,]$/, ''), punch: PUNCH.has(w.w.toLowerCase()) })) };
  });
}
const CH = chunks();

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender('caption font'));
  useEffect(() => {
    const ff = new FontFace('NFCap', `url(${staticFile('fonts/ariblk.ttf')})`);
    ff.load().then((x) => { (document.fonts as any).add(x); continueRender(handle); }).catch(() => continueRender(handle));
  }, [handle]);
  const t = f / FPS;
  const c = CH.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const age = (t - c.s) * 1000;
  const sc = age >= 90 ? 1 : 0.82 + 0.18 * (age / 90);
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
      <div style={{
        position: 'absolute', top: 1920 * 0.78 - 60, width: 960, textAlign: 'center',
        fontFamily: 'NFCap, Arial Black, sans-serif', fontSize: 86, lineHeight: 1.05, color: 'white',
        WebkitTextStroke: '10px #141414', paintOrder: 'stroke fill', textShadow: '0 6px 10px rgba(0,0,0,0.55)',
        transform: `scale(${sc})`, letterSpacing: 1,
      }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: w.punch ? '#FFD23F' : 'white' }}>{w.t}{i < c.words.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
