// S10 – "Egypt still hasn't replied." + Norm's muffled "It's fine." (voice line @760 = local 36)
// Same card as S9. The owner row slides out; instead of dots Egypt auto-types "Thank you for your feedback!" and
// backspaces it on "hasn't replied" (local ~20-26); the typing dots come back forever. Then the mummy's wrapped
// hand rises into frame with a thumbs-up for the closing "It's fine.", crickets underneath.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table } from '../core/Norm';
import { Mummy } from '../props/mummy_wrap';
import { ReviewCard } from '../props/review_card';
import { ThumbsUp } from '../props/thumbs_up';
import { CARD_POS, CARD_ROT } from './S9';
import { CamKey, kf } from '../core/cam';

const AUTO = 'Thank you for your feedback!';

export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const cam: CamKey[] = [
    { f: 0, pos: [0.19, 1.07, 1.2], look: [0.0, 0.44, 0.1], fov: 30 },
    { f: 10, pos: [0.185, 1.06, 1.18], look: [0.012, 0.425, 0.09], fov: 29.6, ease: 'out' },
    { f: 31, pos: [0.18, 1.05, 1.16], look: [0.016, 0.42, 0.085], fov: 29.2, ease: 'inout' },
    { f: 37, pos: [0.2, 1.02, 1.26], look: [0.03, 0.4, 0.1], fov: 31.5, ease: 'out' },
    { f: 75, pos: [0.195, 1.01, 1.22], look: [0.03, 0.4, 0.1], fov: 31, ease: 'linear' },
  ];
  const reply = kf(f, [[0, 0], [6, 1, 'out']]);
  // auto-reply: pops in whole at 8, backspaced 20 -> 26
  let auto = '';
  if (f >= 8 && f < 26) {
    const keep = f < 20 ? AUTO.length : Math.round(AUTO.length * (1 - (f - 20) / 6));
    auto = AUTO.slice(0, Math.max(1, keep));
  }
  const thumb = kf(f, [[31, 0], [35, 1.12, 'out'], [38, 1, 'inout']]);
  const rise = kf(f, [[31, 0], [36, 1, 'out']]);
  return (
    <Studio cam={cam} bokeh={1.2} bloom={0.35} glowY={0.42} floor={false} focus={CARD_POS} focusRange={0.6} seed={10} contrast={0.14} sway={0.6}>
      <Table />
      <Mummy />
      <group position={CARD_POS} rotation={CARD_ROT}>
        <ReviewCard pop={1} star={1} quote={1} sign={1} starGlow={0} reply={reply} frame={f} autoText={auto} />
      </group>
      {thumb > 0.001 && (
        <group position={[0.15, 0.2 + 0.15 * rise, 0.32]} rotation={[-0.5, 0.15, -0.1]} scale={0.78}>
          <ThumbsUp pop={thumb} arm={0.3} wiggle={f > 38 ? Math.sin((f - 38) * 0.5) * 0.15 : 0} />
        </group>
      )}
    </Studio>
  );
};
