// Captions.tsx — OPTIONAL word captions, measured from the reference (animation/analysis/script.md, Teil B).
// Only use when the user asks for captions (default rule of the skill: no captions).
// Spec @1080x1920: heavy bold sans, white, outside black outline 6.5 px, no blur, 73 px, baseline at 71.7 % height,
// centred, groups of 1-3 words (avg 1.8, <= ~20 chars), sentence case WITH , . ? (! -> .), hard swap 0.6 f before
// the word starts, no animation, last group stays on screen to the end.
// Font: put a heavy sans in public/fonts (e.g. Montserrat-ExtraBold.ttf or Inter-ExtraBold.otf) and pass its name.
import React from "react";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Word = { w: string; s: number; e: number }; // seconds, from words.json
export type Group = { text: string; s: number };

const FUNC = /^(a|an|the|to|of|in|on|at|and|or|but|so|he|she|it|we|you|i|his|her|your|my|is|was|are|be|he's|it's|you're|that|this|not|no|for|with|by)$/i;
const bare = (w: string) => w.replace(/[^\w']/g, "");

/** function word + content word stay together, punctuation always closes a group, max 3 words */
export const groupWords = (words: Word[]): Group[] => {
  const out: Group[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) { out.push({ text: cur.map((x) => x.w).join(" "), s: cur[0].s }); cur = []; } };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1], endPunct = /[.,?!]$/.test(w.w);
    const chars = cur.map((x) => x.w).join(" ").length + (next ? next.w.length + 1 : 0);
    const wantMore = !!next && !endPunct && cur.length < 3 && chars <= 20 && FUNC.test(bare(w.w));
    if (!wantMore) flush();
  });
  flush();
  return out;
};

export const Captions: React.FC<{ groups: Group[]; font?: string; fontFile?: string }> = ({ groups, font = "CapFont", fontFile = "fonts/Inter-ExtraBold.otf" }) => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();
  const k = height / 1920, t = (frame + 0.6) / fps;
  let idx = -1;
  for (let i = 0; i < groups.length; i++) { if (groups[i].s <= t) idx = i; else break; }
  if (idx < 0) return null;
  const text = groups[idx].text.replace(/!/g, ".");
  return (
    <>
      <style>{`@font-face{font-family:${font};src:url(${staticFile(fontFile)});font-weight:800;}`}</style>
      <div style={{ position: "absolute", left: 0, width, top: (1376 - 62) * k, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <span style={{
          fontFamily: `${font}, Montserrat, Inter, Arial Black, sans-serif`, fontWeight: 800, fontSize: 73 * k, lineHeight: `${72 * k}px`,
          letterSpacing: "-0.01em", color: "#ffffff", WebkitTextStroke: `${13 * k}px #000000`, paintOrder: "stroke fill",
          whiteSpace: "nowrap", maxWidth: 780 * k,
        }}>{text}</span>
      </div>
    </>
  );
};
