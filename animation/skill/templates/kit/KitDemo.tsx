// KitDemo: contact sheet of the v2 effect library + caption spec (verification only).
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen } from "../bridge/toon";
import * as F from "./fx2";
import { Captions, groupWords } from "./Captions";

const Cell: React.FC<{ size: number; draw: (p: Pen) => void; label: string }> = ({ size, draw, label }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current!.getContext("2d")!; g.clearRect(0, 0, size, size); draw(new Pen(g)); });
  return <div style={{ width: 340, height: 360, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <canvas ref={ref} width={size} height={size} style={{ width: 300, height: 300, background: "rgba(255,255,255,0.06)", borderRadius: 12 }} />
    <div style={{ color: "#fff", font: "600 26px Inter, Arial" }}>{label}</div></div>;
};
const words = [{ w: "He", s: 0, e: 0.2 }, { w: "poured", s: 0.2, e: 0.5 }, { w: "oil", s: 0.5, e: 0.7 }, { w: "on", s: 0.7, e: 0.8 }, { w: "the", s: 0.8, e: 0.9 }, { w: "sea.", s: 0.9, e: 1.3 }];

export const KitDemo: React.FC = () => {
  const f = useCurrentFrame(), t = (f % 30) / 30, over = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = over.current!.getContext("2d")!; g.clearRect(0, 0, 1080, 1920);
    F.fxGodRays(g, 1080, 700, 1, "#adaffa", 30, 0.45);
    F.fxRain(g, 1080, 700, f);
    F.fxSpeedlines(g, 1080, 700, f);
    F.fxGlow(g, 900, 120, 110, "rgba(255,220,150,0.8)", f);
  });
  const cells: [string, number, (p: Pen) => void][] = [
    ["sweat", 300, (p) => F.fxSweat(p, 0.3)],
    ["puff dust", 400, (p) => F.fxPuff2(p, 0.4, "dust")],
    ["anger steam", 400, (p) => F.fxPuff2(p, 0.3, "steam", true)],
    ["sparks", 500, (p) => F.fxSparks(p, 0.35)],
    ["boom f14", 800, (p) => F.fxBoomToon(p, 14 / 40)],
    ["boom f24", 800, (p) => F.fxBoomToon(p, 24 / 40)],
    ["rings", 600, (p) => F.fxRings(p, 0.4)],
    ["zzz", 300, (p) => F.fxZzz(p, t)],
    ["sign", 800, (p) => F.makeSign(p.g, "NO GAMBLING", "賭博禁止")],
  ];
  return <AbsoluteFill style={{ background: "linear-gradient(#0d3397, #3f5db3)" }}>
    <canvas ref={over} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
    <div style={{ position: "absolute", top: 720, left: 30, width: 1040, display: "flex", flexWrap: "wrap" }}>
      {cells.map(([l, s, d]) => <Cell key={l} size={s} draw={d} label={l} />)}
    </div>
    <Captions groups={groupWords(words)} />
  </AbsoluteFill>;
};
