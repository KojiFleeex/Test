// S2 – "First, a long hook goes up your nose."
// Close profile of Norm's nose against the teal void. A long bronze embalming hook slides in from the upper-left frame
// edge, its curled tip glints, and it slips into the nostril on "nose" (nostril rim stretches, tip disappears inside).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { Table, Sheet, Badge } from '../core/Norm';
import { localWord } from '../shots';
import { CamKey, kf } from '../core/cam';
import { HookAt, LyingHeadFlare, NOSTRIL_OUT_UP, NOSTRIL_UP, dirToWorld, upToWorld } from '../props/s1s2_props';

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const hook = localWord('S2', 'hook');  // 17
  const nose = localWord('S2', 'nose');  // 43
  const entry = upToWorld(NOSTRIL_UP);
  const out = dirToWorld(NOSTRIL_OUT_UP);
  // depth < 0: tip still outside (distance from the nostril along the axis)
  const depth = kf(f, [
    [0, -0.32], [hook - 2, -0.2, 'out'], [nose - 8, -0.012, 'out'], [nose - 1, 0.004, 'inout'], [nose + 5, 0.05, 'out'], [58, 0.065, 'out'],
  ]);
  const push = Math.min(1, Math.max(0, (depth + 0.002) / 0.03));
  const n = entry;
  const cam: CamKey[] = [
    { f: 0, pos: [n[0] + 0.21, n[1] + 0.035, n[2] + 0.13], look: [n[0], n[1] + 0.012, n[2] - 0.01], fov: 30 },
    { f: nose - 4, pos: [n[0] + 0.155, n[1] + 0.03, n[2] + 0.095], look: [n[0], n[1] + 0.01, n[2] - 0.008], fov: 30, ease: 'out' },
    { f: nose + 6, pos: [n[0] + 0.12, n[1] + 0.025, n[2] + 0.075], look: [n[0], n[1] + 0.006, n[2] - 0.004], fov: 28, ease: 'snap' },
    { f: 58, pos: [n[0] + 0.115, n[1] + 0.024, n[2] + 0.072], look: [n[0], n[1] + 0.006, n[2] - 0.004], fov: 27, ease: 'linear' },
  ];
  return (
    <Studio cam={cam} bokeh={2.5} focus={entry} keyDir={[1.2, 2.0, 0.6]} floor={false}>
      <Table />
      <Sheet />
      <Badge />
      <LyingHeadFlare push={push} />
      <HookAt entry={entry} out={out} depth={depth} roll={0} />
    </Studio>
  );
};
