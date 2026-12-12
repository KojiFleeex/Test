// S8 – "Seventy days later, you're done."
// Time-skip: the camera whips in mid-move over Norm, now a fully wrapped mummy (badge still on). The last strip
// wraps round his chest (cloth SFX @626 = local 5). On "done" a comedic settle: the mummy squashes like a pressed
// button, the badge glints (ding feel) and the camera snaps a little closer.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table } from '../core/Norm';
import { Mummy } from '../props/mummy_wrap';
import { localWord } from '../shots';
import { CamKey, kf } from '../core/cam';
import { ThumbsUp } from '../props/thumbs_up';

export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const done = localWord('S8', 'done') - 1;
  const cam: CamKey[] = [
    { f: 0, pos: [0.5, 1.55, 2.55], look: [0, 0.06, 0.8], fov: 36 },
    { f: 16, pos: [0.55, 1.1, 1.75], look: [0, 0.1, 0.55], fov: 34, ease: 'out' },
    { f: done - 1, pos: [0.55, 0.95, 1.45], look: [0, 0.12, 0.42], fov: 33, ease: 'out' },
    { f: done + 5, pos: [0.36, 0.8, 1.02], look: [0.02, 0.12, 0.17], fov: 30, ease: 'snap' },
    { f: 49, pos: [0.35, 0.78, 0.98], look: [0.02, 0.12, 0.16], fov: 29.5, ease: 'linear' },
  ];
  const wrap = kf(f, [[0, 0.15], [9, 1, 'out']]);
  const squash = kf(f, [[done - 1, 1], [done + 1, 0.93, 'out'], [done + 5, 1.025, 'inout'], [done + 9, 1, 'inout']]);
  // running gag: a wrapped hand pops up from the crossed arms with a thumbs-up right after the settle
  const thumb = kf(f, [[done + 6, 0], [done + 9, 1.15, 'out'], [done + 12, 1, 'inout']]);
  const glint = kf(f, [[done, 0], [done + 1, 1, 'out'], [done + 6, 0, 'inout']]);
  return (
    <Studio cam={cam} bokeh={1.6} seed={8} keyDir={[1.0, 2.2, 1.6]} floor={false} glowY={0.6}>
      <Table />
      <Mummy finalWrap={wrap} squash={squash} glint={glint} />
      {thumb > 0.001 && (
        <group position={[0.17, 0.24 + 0.06 * Math.min(1, thumb), 0.4]} rotation={[-0.5, 0.5, 0]} scale={0.6}>
          <ThumbsUp pop={thumb} arm={0.12} wiggle={Math.sin(f * 0.9) * 0.25 * Math.min(1, thumb)} />
        </group>
      )}
    </Studio>
  );
};
