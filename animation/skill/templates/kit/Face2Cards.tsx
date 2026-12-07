// Face2Cards: six toon figures with the face2 catalog (bodyFront({ face2 })). Design space 600x1000 per figure.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, RIFLEMAN, OFFICER, KID, PARENT, townsfolk, Outfit } from "../bridge/toon";
import { Expr2 } from "./faces2";

const CARDS: { o: Outfit; e: Expr2; look?: number; skeptic?: boolean }[] = [
  { o: RIFLEMAN, e: "stern" }, { o: OFFICER, e: "smirk", look: 0.5 }, { o: KID, e: "grin" },
  { o: PARENT, e: "worried" }, { o: townsfolk(0), e: "shock" }, { o: townsfolk(1), e: "deadpan", skeptic: true },
];

export const Face2Cards: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#8fb3e0"; g.fillRect(0, 0, 1080, 1920);
    CARDS.forEach((c, i) => {
      const k = 0.98, x = 20 + (i % 2) * 520, y = 20 + Math.floor(i / 2) * 630;
      g.save(); g.translate(x, y); g.scale(k * 0.62, k * 0.62);
      g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 840, 1000);
      g.translate(0, 0);
      bodyFront(new Pen(g), c.o, { mode: "stand", face2: c.e, look: c.look, skeptic: c.skeptic, facing: 0, seed: i + 1 });
      g.restore();
      g.fillStyle = "#fff"; g.font = "700 30px Arial"; g.textAlign = "center"; g.fillText(c.e, x + 250, y + 610);
    });
  });
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
