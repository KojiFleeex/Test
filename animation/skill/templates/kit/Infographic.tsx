// Infographic kit: DepthScale, Strata, Corkboard, LowerTitle. SVG, deterministic, props-driven.
// Rules: full-screen painted diagram, ink outlines, <=5 labels, 75-90 f, ONE movement, dissolve 6-8 f.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const INK = "#241726";
export const CYAN = "#7de8d0";
const FONT = "InfoInter";
const W = 1080, H = 1920;

const useFont = () => {
  const [h] = useState(() => delayRender("info-font"));
  useEffect(() => {
    const ff = new FontFace(FONT, `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" });
    ff.load().then((f) => { (document.fonts as any).add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.inOut(Easing.cubic);
const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixc = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };

// Shared frame: dissolve in/out + progress 0..1 over the duration (or explicit override).
const useShot = (progress?: number, dissolve = 7) => {
  useFont();
  const f = useCurrentFrame(), { durationInFrames: D } = useVideoConfig();
  const alpha = Math.min(clamp01(f / dissolve), clamp01((D - 1 - f) / dissolve));
  const p = progress ?? clamp01(f / (D - 1));
  return { f, D, alpha, p };
};

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: "start" | "middle" | "end"; spacing?: number }> =
  ({ x, y, text, color = "#fff4dc", size = 70, anchor = "start", spacing = 0.05 }) => (
    <text x={x} y={y} textAnchor={anchor} fontFamily={`${FONT}, Inter, Arial`} fontWeight={800} fontSize={size}
      letterSpacing={size * spacing} fill={color} stroke={INK} strokeWidth={size * 0.12} strokeLinejoin="round"
      style={{ paintOrder: "stroke" }}>{text}</text>);

const Ruler: React.FC<{ x: number; h: number; step?: number }> = ({ x, h, step = 40 }) => (
  <g>
    <line x1={x} y1={0} x2={x} y2={h} stroke="#d9c7a8" strokeOpacity={0.55} strokeWidth={5} />
    {Array.from({ length: Math.floor(h / step) + 1 }, (_, i) => (
      <line key={i} x1={x} x2={x + (i % 5 === 0 ? 34 : 18)} y1={i * step} y2={i * step} stroke="#d9c7a8" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />))}
  </g>);

const wavy = (y: number, amp: number, per: number, ph: number, x0 = -40, x1 = W + 40) => {
  let d = ""; for (let x = x0; x <= x1; x += 16) d += `${x === x0 ? "M" : "L"}${x},${(y + Math.sin(x / per * 6.283 + ph) * amp).toFixed(1)} `; return d;
};

// ---------------------------------------------------------------- DepthScale
export type Layer = { label?: string; color: string; labelColor?: string };
export type DepthScaleProps = {
  layers: Layer[]; wave?: boolean; progress?: number; worldHeight?: number; waveColor?: string; title?: string;
};
export const DepthScale: React.FC<DepthScaleProps> = ({ layers, wave = true, progress, worldHeight = 3000, waveColor = CYAN }) => {
  const { f, alpha, p } = useShot(progress);
  const n = layers.length, lh = worldHeight / n, e = ease(p);
  const camY = -e * (worldHeight - H);
  const headY = H * 0.5 + e * (worldHeight - H) * 1.0 - 0 ; // head follows the camera (screen middle)
  const midY = (i: number) => lh * (i + 0.5);
  const WX = 880; // wave centre x
  // wave points up to head
  const pts: string[] = [];
  const seg = (y: number) => { const t = clamp01(y / worldHeight) * n, i = Math.min(n - 1, Math.floor(t));
    return { amp: 14 + 40 * (i / Math.max(1, n - 1)), per: 14 + 90 * (i / Math.max(1, n - 1)) ** 1.5, i }; };
  for (let y = 0; y <= headY; y += 4) {
    const { amp, per, i } = seg(y); const burst = i === 1 && n > 3 ? 1 : 0;
    const x = WX + Math.sin(y / per * 6.283) * amp + (burst ? (hash(y) - 0.5) * 50 : 0);
    pts.push(`${pts.length ? "L" : "M"}${x.toFixed(1)},${y}`);
  }
  const fade = (i: number) => 1 - 0.7 * (i / Math.max(1, n - 1)) * 0;
  return (
    <AbsoluteFill style={{ background: INK, opacity: alpha }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="ds-g" x1="0" y1="0" x2="0" y2="1">
            {layers.map((l, i) => <React.Fragment key={i}>
              <stop offset={(i + 0.25) / n} stopColor={l.color} /><stop offset={(i + 0.75) / n} stopColor={l.color} /></React.Fragment>)}
          </linearGradient>
          <linearGradient id="ds-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></linearGradient>
          <filter id="ds-glow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="3400"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <g transform={`translate(0 ${camY})`}>
          <rect x={0} y={0} width={W} height={worldHeight} fill="url(#ds-g)" />
          <rect x={0} y={0} width={W} height={worldHeight} fill="url(#ds-v)" />
          {/* soft light rays in the top layer */}
          {[0, 1, 2, 3].map((i) => <polygon key={i} fill="#fff" opacity={0.07}
            points={`${150 + i * 230 + Math.sin(f / 40 + i) * 20},0 ${230 + i * 230 + Math.sin(f / 40 + i) * 20},0 ${60 + i * 230},${lh * 0.9} ${-30 + i * 230},${lh * 0.9}`} />)}
          {/* dashed layer boundaries */}
          {layers.slice(1).map((_, i) => <path key={i} d={wavy(lh * (i + 1), 10, 150, f / 20 + i)} fill="none" stroke={INK} strokeWidth={14} opacity={0.9} />)}
          {layers.slice(1).map((_, i) => <path key={"d" + i} d={wavy(lh * (i + 1), 10, 150, f / 20 + i)} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} strokeDasharray="26 20" strokeDashoffset={-f * 2} />)}
          <Ruler x={120} h={worldHeight} />
          {layers.slice(0, 5).map((l, i) => l.label ? <Label key={i} x={170} y={midY(i) + 24} text={l.label} color={l.labelColor ?? "#fff4dc"} size={l.label.length > 9 ? 62 : 76} /> : null)}
          {wave && pts.length > 1 && <>
            <path d={pts.join(" ")} fill="none" stroke={waveColor} strokeWidth={22} opacity={0.5} filter="url(#ds-glow)" />
            <path d={pts.join(" ")} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
            <path d={pts.join(" ")} fill="none" stroke={waveColor} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={WX + Math.sin(headY / seg(headY).per * 6.283) * seg(headY).amp} cy={headY} r={14} fill="#eaffff" stroke={INK} strokeWidth={5} />
          </>}
        </g>
      </svg>
    </AbsoluteFill>);
};

// ---------------------------------------------------------------- Strata
export type StrataProps = { layers: Layer[]; crack?: boolean; progress?: number; crackColor?: string };
export const Strata: React.FC<StrataProps> = ({ layers, crack = true, progress, crackColor = "#fff2a8" }) => {
  const { f, alpha, p } = useShot(progress);
  const n = layers.length, top = 380, bot = 1700, lh = (bot - top) / n;
  const cp = clamp01((p - 0.15) / 0.6);
  const cx = 540, pts: [number, number][] = [];
  for (let y = top - 40; y <= bot; y += 30) pts.push([cx + (hash(y * 0.37) - 0.5) * 110 + Math.sin(y / 90) * 40, y]);
  const k = Math.max(2, Math.round(pts.length * ease(cp)));
  const d = pts.slice(0, k).map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
  return (
    <AbsoluteFill style={{ background: "#f0d9a8", opacity: alpha }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs><filter id="st-glow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="2200"><feGaussianBlur stdDeviation="10" /></filter>
          <pattern id="st-h" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="26" stroke={INK} strokeOpacity={0.12} strokeWidth={4} /></pattern>
          <clipPath id="st-c"><rect x={60} y={top - 20} width={W - 120} height={bot - top + 20} rx={18} /></clipPath></defs>
        <rect x={0} y={0} width={W} height={top - 20} fill="#9ad0e8" />
        <g clipPath="url(#st-c)" transform={`translate(0 ${(1 - ease(clamp01(p * 6))) * 18})`}>
          {layers.map((l, i) => <g key={i}>
            <path d={`${wavy(top + lh * i, 14, 260, i * 1.7, 40, W - 40)} L${W},${bot + 40} L0,${bot + 40} Z`} fill={l.color} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d={`${wavy(top + lh * i, 14, 260, i * 1.7, 40, W - 40)} L${W},${bot + 40} L0,${bot + 40} Z`} fill="url(#st-h)" />
            {Array.from({ length: 5 }, (_, j) => <ellipse key={j} cx={150 + hash(i * 9 + j) * 780} cy={top + lh * i + 60 + hash(i * 5 + j + 3) * (lh - 120)} rx={16 + hash(j + i) * 20} ry={10 + hash(j * 3 + i) * 10}
              fill={mixc(l.color, "#000000", 0.18)} stroke={INK} strokeWidth={5} />)}
          </g>)}
          {crack && cp > 0 && <>
            <path d={d} fill="none" stroke={crackColor} strokeWidth={46} opacity={0.55} filter="url(#st-glow)" />
            <path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
            <path d={d} fill="none" stroke={crackColor} strokeWidth={8} strokeLinejoin="round" />
          </>}
        </g>
        <rect x={60} y={top - 20} width={W - 120} height={bot - top + 20} rx={18} fill="none" stroke={INK} strokeWidth={12} />
        {layers.slice(0, 5).map((l, i) => l.label ? <Label key={i} x={110} y={top + lh * i + lh / 2 + 22} text={l.label} color={l.labelColor ?? "#fff"} size={58} /> : null)}
      </svg>
    </AbsoluteFill>);
};

// ---------------------------------------------------------------- Corkboard
export type Card = { title: string; icon?: string };
export type CorkboardProps = { cards: Card[]; links?: [number, number][]; progress?: number; zoomTo?: number };

const Icon: React.FC<{ name?: string }> = ({ name }) => {
  const s = { fill: "none", stroke: INK, strokeWidth: 8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "key": return <g {...s}><circle cx={-24} cy={0} r={22} /><path d="M-2 0H48M32 0V20M46 0V16" /></g>;
    case "gear": return <g {...s}><circle r={20} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={-30} x2={0} y2={-46} transform={`rotate(${i * 45})`} />)}<circle r={36} /></g>;
    case "cup": return <g {...s}><path d="M-34 -24H26V16Q26 36 -4 36Q-34 36 -34 16Z" /><path d="M26 -14H40Q48 -14 48 0Q48 12 26 12" /></g>;
    case "magnet": return <g {...s}><path d="M-34 36V-6A34 34 0 0 1 34 -6V36" strokeWidth={22} stroke={INK} /><path d="M-34 36V-6A34 34 0 0 1 34 -6V36" strokeWidth={10} stroke="#d83a3a" /></g>;
    case "fish": return <g {...s}><path d="M-44 0Q-10 -34 28 0Q-10 34 -44 0ZM28 0L52 -20V20Z" /><circle cx={-24} cy={-4} r={3} /></g>;
    case "boot": return <g {...s}><path d="M-22 -40H8V10L44 22V40H-22Z" /></g>;
    default: return <g {...s}><path d="M0 -40L12 -12L42 -12L18 8L26 38L0 20L-26 38L-18 8L-42 -12L-12 -12Z" /></g>;
  }
};

export const Corkboard: React.FC<CorkboardProps> = ({ cards, links = [], progress, zoomTo = 1.4 }) => {
  const { f, D, alpha, p } = useShot(progress);
  const n = cards.length, cols = 2;
  const pos = cards.map((_, i) => {
    const r = Math.floor(i / cols), c = i % cols, rows = Math.ceil(n / cols);
    const stagger = r % 2 ? 40 : -40;
    return { x: 540 + (c - 0.5) * 420 + stagger + (hash(i + 1) - 0.5) * 50, y: 960 + (r - (rows - 1) / 2) * 420 + (hash(i + 7) - 0.5) * 60, rot: (hash(i + 3) - 0.5) * 14 };
  });
  const z = 1 + (zoomTo - 1) * ease(p);
  const t0 = 10, per = 6; // threads start at frame 10, 6 f each, one after another
  return (
    <AbsoluteFill style={{ background: "#b57c45", opacity: alpha }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="ck-n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 0.9 -0.25" /></filter>
          <radialGradient id="ck-v" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient>
          <filter id="ck-s"><feDropShadow dx="8" dy="10" stdDeviation="7" floodColor="#000" floodOpacity="0.4" /></filter>
        </defs>
        <g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#c48f55" />
          <rect x={-300} y={-300} width={W + 600} height={H + 600} filter="url(#ck-n)" />
          {cards.map((c, i) => { const q = pos[i]; return (
            <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.rot})`}>
              <g filter="url(#ck-s)"><rect x={-150} y={-190} width={300} height={380} rx={8} fill="#f3ead6" stroke={INK} strokeWidth={8} /></g>
              <rect x={-126} y={-150} width={252} height={230} rx={6} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="10 8" />
              <g transform="translate(0 -36) scale(1.5)"><Icon name={c.icon} /></g>
              <Label x={0} y={140} text={c.title} color="#241726" size={38} anchor="middle" spacing={0.06} />
              <circle cx={0} cy={-178} r={15} fill="#d83a3a" stroke={INK} strokeWidth={5} /><circle cx={-5} cy={-184} r={4} fill="#fff" opacity={0.85} />
            </g>); })}
          {links.map(([a, b], k) => {
            const t = clamp01((f - t0 - k * per) / per); if (t <= 0) return null;
            const A = { x: pos[a].x, y: pos[a].y - 178 }, B = { x: pos[b].x, y: pos[b].y - 178 };
            const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 + 70;
            const pt = (u: number) => ({ x: (1 - u) ** 2 * A.x + 2 * u * (1 - u) * mx + u * u * B.x, y: (1 - u) ** 2 * A.y + 2 * u * (1 - u) * my + u * u * B.y });
            const m = 16, d = Array.from({ length: m + 1 }, (_, i) => { const q = pt(t * i / m); return `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(" ");
            return <g key={k}><path d={d} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={10} transform="translate(5 8)" strokeLinecap="round" />
              <path d={d} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d={d} fill="none" stroke="#e2453c" strokeWidth={5} strokeLinecap="round" /></g>; })}
        </g>
        <rect width={W} height={H} fill="url(#ck-v)" />
      </svg>
    </AbsoluteFill>);
};

// ---------------------------------------------------------------- LowerTitle (28 f)
export const LowerTitle: React.FC<{ text: string; color?: string; y?: number }> = ({ text, color = "#e9eaff", y = 1620 }) => {
  useFont();
  const f = useCurrentFrame(), D = 28;
  const a = Math.min(clamp01(f / 4), clamp01((D - 1 - f) / 4));
  return (
    <AbsoluteFill style={{ opacity: a, pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <text x={W / 2 + 4} y={y + 6} textAnchor="middle" fontFamily={`${FONT}, Inter, Arial`} fontWeight={800} fontSize={120} letterSpacing={9} fill="#000" opacity={0.35} stroke="#000" strokeWidth={22}>{text}</text>
        <text x={W / 2} y={y} textAnchor="middle" fontFamily={`${FONT}, Inter, Arial`} fontWeight={800} fontSize={120} letterSpacing={9} fill={color} stroke={INK} strokeWidth={20} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>{text}</text>
      </svg>
    </AbsoluteFill>);
};
