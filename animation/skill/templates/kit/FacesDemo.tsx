import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen } from "../bridge/toon";
import { face2, Expr2, hatShadow } from "./faces2";
const EX: Expr2[] = ["deadpan", "smirk", "stern", "shock", "worried", "happy", "grin", "calm", "cool", "sweat"];
export const FacesDemo: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, p = new Pen(g);
    g.fillStyle = "#6d8fc7"; g.fillRect(0, 0, 1080, 1920);
    EX.forEach((e, i) => {
      const cx = 200 + (i % 3) * 340, cy = 220 + Math.floor(i / 3) * 430, W = 260, H = W * 0.88;
      const head: [number, number][] = [];
      for (let k = 0; k < 64; k++) { const a = (k / 64) * Math.PI * 2, s = Math.sin(a); head.push([cx + (W / 2) * Math.cos(a) * (s > 0 ? 1 - 0.12 * s : 1), cy + (H / 2) * s]); }
      p.poly(head, "#ffe2c2", W * 0.055);
      if (e === "stern") { hatShadow(p, head, cy - H / 2, 0.3); p.poly([[cx - W * 0.6, cy - H * 0.38], [cx + W * 0.6, cy - H * 0.38], [cx + W * 0.4, cy - H * 0.75], [cx - W * 0.4, cy - H * 0.75]], "#2b3f7a", W * 0.04); }
      face2(p, cx, cy, W, e, { look: e === "smirk" ? 0.06 : 0 });
      g.fillStyle = "#fff"; g.font = "700 34px Arial"; g.textAlign = "center"; g.fillText(e, cx, cy + H / 2 + 60);
    });
  });
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
