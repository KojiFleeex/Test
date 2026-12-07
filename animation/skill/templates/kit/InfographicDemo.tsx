import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { DepthScale, Strata, Corkboard, LowerTitle } from "./Infographic";

const layers = [
  { label: "AWAKE", color: "#588d99" }, { label: "LIGHT SLEEP", color: "#1d5c77", labelColor: "#f0ffff" },
  { label: "???", color: "#2a2a70", labelColor: "#fff" }, { label: "DEEP SLEEP", color: "#060e26", labelColor: "#b8c4fa" },
];
const cards = [{ title: "KEY", icon: "key" }, { title: "GEAR", icon: "gear" }, { title: "MAGNET", icon: "magnet" }, { title: "FISH", icon: "fish" }, { title: "CUP", icon: "cup" }, { title: "BOOT", icon: "boot" }];
export const InfographicDemo: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={0} durationInFrames={30}><DepthScale layers={layers} wave /></Sequence>
    <Sequence from={30} durationInFrames={30}><Strata layers={layers.map((l, i) => ({ ...l, color: ["#e8b86a", "#c98a4b", "#8e5a3c", "#4b3040"][i] }))} crack /></Sequence>
    <Sequence from={60} durationInFrames={30}><Corkboard cards={cards} links={[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]} /></Sequence>
    <Sequence from={0} durationInFrames={28}><LowerTitle text="TITLE" /></Sequence>
  </AbsoluteFill>
);
