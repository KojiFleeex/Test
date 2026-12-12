// S5b – "Liver, lungs, stomach and intestines go straight into jars."
// Machine-gun montage: hard cut 1 frame before each organ plop (SFX 366/376/390/402), the organ slaps into the mouth of
// its canopic jar and sits there (readable, in focus), the god-head lid slams down on the clack (374/384/398/410).
// Then a pull-out to the four jars lined up; camera punch + synced hop on "jars".
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { CamKey, V3, clamp01, kf, rng } from '../core/cam';
import { localWord } from '../shots';
import { Organ, ORGAN_H } from '../props/organs_anatomy';
import { CanopicJar, JAR_H, Lid, LidKind } from '../props/organs_jars';
import { M } from '../core/Norm';

type OrganKind = keyof typeof ORGAN_H;
const SEQ: { organ: OrganKind; lid: LidKind; from: number; plop: number; clack: number; side: number }[] = [
  { organ: 'liver', lid: 'human', from: 0, plop: 1, clack: 9, side: 1 },
  { organ: 'lungs', lid: 'baboon', from: 10, plop: 11, clack: 19, side: -1 },
  { organ: 'stomach', lid: 'jackal', from: 23, plop: 25, clack: 33, side: 1 },
  { organ: 'intestines', lid: 'falcon', from: 35, plop: 37, clack: 45, side: -1 },
];
const LINEUP = 48;
const ROT: Record<OrganKind, V3> = { liver: [0.15, 0.25, 0], lungs: [0, -0.2, 0], stomach: [0.05, -0.1, 0.1], intestines: [-0.9, 0.3, 0] };

/** organ + jar + lid animation for one montage shot; t = frames since cut */
const JarShot: React.FC<{ s: (typeof SEQ)[number]; f: number }> = ({ s, f }) => {
  const h = ORGAN_H[s.organ];
  const rest = JAR_H + h * 0.55;
  const tp = f - s.plop, tc = f - s.clack;
  // lid: slams from above in the last 3 frames before the clack (accelerating)
  const lidY = tc >= 0 ? JAR_H + 0.012 * Math.max(0, Math.sin(tc * 1.3)) * Math.exp(-tc * 0.5) : JAR_H + 0.42 * Math.pow(clamp01(-tc / 3.2), 2) + (tc < -3.2 ? 5 : 0);
  // organ: falls in, squashes on plop, wobbles, then the lid shoves it down into the jar
  let oy = tp < 0 ? rest + 0.07 * -tp + 0.03 : rest;
  oy = Math.min(oy, lidY - 0.03 - h); // the lid shoves it in
  const wob = tp >= 0 ? Math.sin(tp * 1.9) * Math.exp(-tp * 0.42) : 0;
  const sq = tp >= 0 ? 1 - 0.22 * wob : 1.06;
  const sqx = 1 / Math.sqrt(sq);
  // jar squash on clack
  const js = tc >= 0 ? 1 - 0.05 * Math.sin(tc * 1.6) * Math.exp(-tc * 0.6) : 1;
  // splash droplets on plop
  const r = rng(7 + s.from);
  const drops = Array.from({ length: 9 }, () => ({ a: r() * Math.PI * 2, v: 0.25 + r() * 0.3, up: 0.35 + r() * 0.4, sz: 0.004 + r() * 0.005 }));
  const dt = tp / 24;
  const blood = React.useMemo(() => M.blood(), []);
  return (
    <group>
      <group scale={[1 / Math.sqrt(js), js, 1 / Math.sqrt(js)]}>
        <CanopicJar seed={s.from + 2} />
      </group>
      {oy > JAR_H - h * 1.4 && (
        <group position={[0, oy * js, 0]} rotation={ROT[s.organ]} scale={[sqx, sq, sqx]}>
          <Organ kind={s.organ} />
        </group>
      )}
      <group position={[0, lidY * js, 0]} rotation={[0, s.side * 0.12, 0]}>
        <Lid kind={s.lid} />
      </group>
      {tp >= 0 && tp < 7 && drops.map((d, i) => (
        <mesh key={i} material={blood} position={[Math.cos(d.a) * (0.07 + d.v * dt), JAR_H + 0.02 + d.up * dt - 4.9 * dt * dt, Math.sin(d.a) * (0.07 + d.v * dt)]} scale={d.sz}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      ))}
    </group>
  );
};

const LINE: { lid: LidKind; organ: OrganKind }[] = [
  { lid: 'human', organ: 'liver' }, { lid: 'baboon', organ: 'lungs' }, { lid: 'jackal', organ: 'stomach' }, { lid: 'falcon', organ: 'intestines' },
];
const jarPos = (i: number): V3 => [-0.36 + i * 0.22, 0, -0.14 + i * 0.09];

export const S5b: React.FC = () => {
  const f = useCurrentFrame();
  const jars = localWord('S5b', 'jars'); // ~70
  const hit = jars - 1;

  if (f < LINEUP) {
    const i = SEQ.filter((x) => f >= x.from).length - 1;
    const s = SEQ[i];
    const t = f - s.from;
    const tc = f - s.clack;
    const shake = tc >= 0 ? 0.006 * Math.sin(tc * 2.7) * Math.exp(-tc * 0.5) : 0;
    const sd = s.side;
    const y0 = JAR_H + 0.1;
    // ease-out push from a slightly wider 3/4 angle, alternating sides per shot
    const k = 1 - Math.pow(1 - clamp01(t / 12), 3);
    const d = 1.16 - 0.12 * k;
    const ang = sd * (0.5 - 0.12 * k);
    const cam: CamKey[] = [{ f: 0, pos: [Math.sin(ang) * d, y0 + 0.36 - 0.06 * k + shake, Math.cos(ang) * d], look: [0, y0 + shake * 0.5, 0], fov: 30 }];
    return (
      <React.Fragment key={'m' + i}><Studio cam={cam} seed={i * 3 + 1} bokeh={1.2} focusRange={0.35} floorY={0} glowY={0.6} keyDir={[sd * 1.0, 2.2, 1.6]} rim={1.3}>
        <JarShot s={s} f={f} />
      </Studio></React.Fragment>
    );
  }

  // lineup: start close on the falcon jar, pull back to reveal the row, punch in on "jars"
  const hop = (i: number) => {
    const t = f - (hit - 4) - i * 0.6;
    return t < 0 ? 0 : t < 4 ? 0.035 * Math.sin((t / 4) * Math.PI) : 0;
  };
  const cam: CamKey[] = [
    { f: LINEUP, pos: [0.5, 0.62, 0.95], look: [0.3, 0.46, 0.13], fov: 30 },
    { f: LINEUP + 12, pos: [1.05, 1.0, 2.25], look: [0.03, 0.36, 0.0], fov: 32, ease: 'outExpo' },
    { f: hit - 3, pos: [1.0, 0.97, 2.15], look: [0.03, 0.36, 0.0], fov: 32, ease: 'linear' },
    { f: hit, pos: [0.86, 0.9, 1.95], look: [0.0, 0.37, 0.0], fov: 31, ease: 'snap' },
    { f: 88, pos: [0.84, 0.89, 1.9], look: [0.0, 0.37, 0.0], fov: 31, ease: 'linear' },
  ];
  return (
    <Studio cam={cam} seed={9} bokeh={1.4} focusRange={0.4} floorY={0} glowY={0.62} keyDir={[1.0, 2.2, 1.5]} rim={1.3}>
      {LINE.map((j, i) => {
        const p = jarPos(i);
        const sq = 1 - 0.06 * kf(f - hit - i * 0.6, [[0, 0], [1, 1, 'linear'], [4, 0, 'out']]);
        return (
          <group key={i} position={p} rotation={[0, 0.3, 0]}>
            <group scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
              <CanopicJar seed={SEQ[i].from + 2} />
              <group position={[0, JAR_H + hop(i), 0]}><Lid kind={j.lid} /></group>
            </group>
          </group>
        );
      })}
    </Studio>
  );
};
