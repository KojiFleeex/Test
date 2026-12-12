// S7 – "Then you're buried in natron, a natural salt, for forty days."
// High 3/4 view down the body: a natron stream starts pouring on the chest with the SFX (abs 538), a cone heap grows
// and spreads until only Norm's face pokes out. Ease-out push to the face; a papyrus "DAY n" card counts 1 -> 40
// landing on "forty", "40 DAYS" slams on "days".
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table, LyingHead, Sheet } from '../core/Norm';
import { CamKey, camAt } from '../core/cam';
import { lin, linenTex } from '../core/tex';
import { localWord } from '../shots';
import { NatronPile, PourTiming } from '../props/natron_pile';
import { DayCounter } from '../props/natron_counter';
import * as THREE from 'three';

// aged, darker linen so the off-white salt reads against it
const darkLinen = new THREE.MeshStandardMaterial({ color: lin(0.3, 0.19, 0.1), roughness: 0.95, bumpMap: linenTex([14, 14]), bumpScale: 0.25 });

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const salt = localWord('S7', 'salt');   // ~57
  // the transcript has "40" (digits), which wordFrame() strips to '' -> use the days word minus its gap
  const forty = localWord('S7', 'days') - 6; // ~76
  const days = localWord('S7', 'days');   // ~82
  const pour: PourTiming = { start: 15, full: 80, stop: 76 };
  const cam: CamKey[] = [
    { f: 0, pos: [1.0, 1.75, 2.75], look: [0, 0.22, 0.3], fov: 24 },
    { f: 22, pos: [0.88, 1.52, 2.45], look: [0, 0.24, 0.3], fov: 24, ease: 'out' },
    { f: salt + 3, pos: [0.82, 1.42, 2.3], look: [0, 0.25, 0.28], fov: 24, ease: 'linear' },
    { f: forty - 6, pos: [0.42, 0.42, 0.42], look: [0, 0.2, 0.0], fov: 32, ease: 'outExpo' },
    { f: 97, pos: [0.4, 0.405, 0.39], look: [0, 0.205, -0.01], fov: 31, ease: 'linear' },
  ];
  const c = camAt(cam, f);
  return (
    <Studio cam={cam} bokeh={f < salt ? 1 : 2.2} focusRange={0.3} keyDir={[1.6, 1.5, 0.6]} ao={1.3} exposure={0.92}>
      <Table />
      <Sheet material={darkLinen} />
      <LyingHead />
      <NatronPile f={f} t={pour} />
      <DayCounter f={f} pos={[-0.012, 0.283, 0.016]} camPos={c.pos} appear={forty - 9} count0={forty - 8} count1={forty} days={days} size={0.115} />
    </Studio>
  );
};
