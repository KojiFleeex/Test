// S9 – "Norm left a one-star review."
// The camera floats up from the mummy; a clean review card pops into the air above him (pop SFX @671 = local 1).
// On "one-star" the single gold 3D star punches in; the quote slides up; on the review ding (@702 = local 32)
// the signature lands, the card does a tiny bump and the star flares.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table } from '../core/Norm';
import { Mummy } from '../props/mummy_wrap';
import { ReviewCard } from '../props/review_card';
import { localWord } from '../shots';
import { CamKey, kf, V3 } from '../core/cam';

// shared with S10 (continuity): card hangs above the chest, turned toward the camera path
export const CARD_POS: V3 = [0.0, 0.56, -0.02];
export const CARD_ROT: V3 = [-0.45, 0.15, 0];

export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const one = localWord('S9', 'one') - 1;
  const ding = 32; // absolute 702
  const cam: CamKey[] = [
    { f: 0, pos: [0.27, 0.98, 1.22], look: [0.01, 0.37, 0.16], fov: 31 },
    { f: 12, pos: [0.22, 1.12, 1.3], look: [0.0, 0.43, 0.12], fov: 30, ease: 'out' },
    { f: 54, pos: [0.19, 1.07, 1.2], look: [0.0, 0.44, 0.1], fov: 30, ease: 'linear' },
  ];
  const pop = kf(f, [[0, 0], [5, 1.1, 'out'], [9, 0.97, 'inout'], [12, 1, 'inout'], [ding, 1], [ding + 2, 1.035, 'out'], [ding + 7, 1, 'inout']]);
  const star = kf(f, [[one - 1, 0], [one + 3, 1.3, 'out'], [one + 7, 1, 'inout'], [ding, 1], [ding + 2, 1.2, 'out'], [ding + 6, 1, 'inout']]);
  const quote = kf(f, [[one + 4, 0], [one + 10, 1, 'out']]);
  const sign = kf(f, [[ding - 1, 0], [ding + 3, 1, 'out']]);
  const glow = kf(f, [[one + 1, 0], [one + 3, 1, 'out'], [one + 10, 0.15, 'inout'], [ding, 0.15], [ding + 2, 1, 'out'], [ding + 10, 0.1, 'inout']]);
  return (
    <Studio cam={cam} bokeh={1.2} bloom={0.35} glowY={0.42} floor={false} focus={CARD_POS} focusRange={0.5} seed={9} contrast={0.14}>
      <Table />
      <Mummy />
      <group position={CARD_POS} rotation={CARD_ROT}>
        <ReviewCard pop={pop} star={star} quote={quote} sign={sign} starGlow={glow} />
      </group>
    </Studio>
  );
};
