// S3b – "(comes out) in pieces."
// Close on a bronze bowl beside Norm's head: wet torn brain pieces drop in one after another (one lands on "pieces"),
// each splats (squash + wobble), flicks blood droplets and grows the puddle; slime strands trail and bridge the pieces.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { NormOnTable } from '../core/Norm';
import { CamKey } from '../core/cam';
import { localWord } from '../shots';
import { BronzeBowl } from '../props/brain_tissue';
import { BOWL_POS, BowlContents } from '../props/brain_bowl';

const B = BOWL_POS;
const add = (o: number[]): [number, number, number] => [B[0] + o[0], B[1] + o[1], B[2] + o[2]];

export const S3b: React.FC = () => {
  const f = useCurrentFrame();
  const pieces = localWord('S3b', 'pieces'); // ~20
  const cam: CamKey[] = [
    { f: 0, pos: add([0.56, 0.5, 0.46]), look: add([0, 0.075, 0]), fov: 24 },
    { f: pieces - 2, pos: add([0.45, 0.41, 0.38]), look: add([0, 0.05, 0]), fov: 24, ease: 'out' },
    { f: pieces + 2, pos: add([0.44, 0.4, 0.37]), look: add([0, 0.045, 0]), fov: 19.5, ease: 'snap' },
    { f: 40, pos: add([0.41, 0.37, 0.36]), look: add([0, 0.04, 0]), fov: 19, ease: 'linear' },
  ];
  // tiny camera kick on each impact
  return (
    <Studio cam={cam} bokeh={1.2} focusRange={0.45} saturation={0.22} contrast={0.14} keyDir={[1.0, 2.2, 0.8]} rim={1.2} glowY={0.62}>
      <NormOnTable badge={false} />
      <BronzeBowl position={B}>
        <BowlContents f={f} />
      </BronzeBowl>
    </Studio>
  );
};
