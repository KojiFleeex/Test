// Overlay2D.tsx — screen-space effect layer on top of the 3D picture (after the grade), driven by a cue list in story.ts.
// Everything here is flat 2D like the reference: rain, god rays, speed lines, lamp glows, storm lightning.
// Cues are in frames; each cue fades in/out over `fade` frames. Character-attached effects (sweat, steam, sparks, boom)
// stay world cards in cast.ts (they must sit at a depth), this layer is only for full-frame weather/emphasis.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fxRain, fxGodRays, fxSpeedlines, fxGlow } from "./fx2";
import { lightning } from "./camera";

export type OverlayCue =
  | { kind: "rain"; a: number; b: number; n?: number; fade?: number }
  | { kind: "godRays"; a: number; b: number; col?: string; angle?: number; alpha?: number; fade?: number }
  | { kind: "speedlines"; a: number; b: number; alpha?: number } // 10 f on the trigger word
  | { kind: "glow"; a: number; b: number; x: number; y: number; r: number; col: string; fade?: number } // x, y, r in 1080x1920 px
  | { kind: "lightning"; a: number }; // 2 on, 1 off, 2 on; blue-white

const W = 1080, H = 1920;
const env = (f: number, a: number, b: number, fade: number) => Math.max(0, Math.min(1, (f - a + 1) / fade, (b - f) / fade));

export const Overlay2D: React.FC<{ cues: OverlayCue[] }> = ({ cues }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const live = cues.filter((c) => (c.kind === "lightning" ? f >= c.a && f < c.a + 5 : f >= c.a && f < c.b));
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const g = cv.getContext("2d")!; g.clearRect(0, 0, W, H);
    for (const c of live) {
      g.save();
      if (c.kind === "rain") { g.globalAlpha = env(f, c.a, c.b, c.fade ?? 8); fxRain(g, W, H, f, c.n ?? 90); }
      else if (c.kind === "godRays") fxGodRays(g, W, H, env(f, c.a, c.b, c.fade ?? 12), c.col ?? "#adaffa", c.angle ?? 30, c.alpha ?? 0.45);
      else if (c.kind === "speedlines") fxSpeedlines(g, W, H, f, c.alpha ?? 0.85);
      else if (c.kind === "glow") { g.globalAlpha = env(f, c.a, c.b, c.fade ?? 6); fxGlow(g, c.x, c.y, c.r, c.col, f); }
      else if (c.kind === "lightning") { const k = lightning(f, c.a); if (k > 0) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(150,165,230,${0.16 * k})`; g.fillRect(0, 0, W, H); } }
      g.restore();
    }
  });
  if (!live.length) return null;
  return <AbsoluteFill style={{ pointerEvents: "none" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
