// S4 – "Then they throw it away, because they thought it was useless."
// The bronze bowl twitches back (anticipation) and flips itself off the table on "throw": brain pieces and blood
// arc down into a wicker basket on the floor while the camera whips down after them. The bowl clatters upside-down on
// the floor and wobbles out like a coin; the last, biggest piece teeters on the basket rim and plops in on "useless".
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import { Studio } from '../core/Studio';
import { NormOnTable, M } from '../core/Norm';
import { CamKey, kf, rng } from '../core/cam';
import { localWord } from '../shots';
import { BronzeBowl, Basket, Piece, Puddle, Drop, BOWL, arc, splat, bounce } from '../props/brain_tissue';
import { BOWL_POS, BASKET_POS, BASKET, PIECES } from '../props/brain_bowl';

const B = BOWL_POS;
const K = BASKET_POS;
const FLOOR = -0.9;
const BOWL_LAND: THREE.Vector3Tuple = [0.6, FLOOR + 0.06, 0.08];
const BS = 0.72; // basket scale
const JUNK_TOP = BASKET_POS[1] + BASKET.h * BS - 0.035; // the basket is already full of old rags; pieces land on top

/** heap of old rags filling the basket (so the discarded pieces stay visible on top) */
const Rags: React.FC = () => {
  const mat = useMemo(() => { const m = M.linen(); m.color.setRGB(0.16, 0.11, 0.07, THREE.LinearSRGBColorSpace); return m; }, []);
  const lumps = useMemo(() => { const r = rng(61); return Array.from({ length: 7 }, () => ({ p: [K[0] + (r() - 0.5) * 0.08, JUNK_TOP - 0.03 + r() * 0.015, K[2] + (r() - 0.5) * 0.08] as THREE.Vector3Tuple, s: [0.045 + r() * 0.02, 0.025 + r() * 0.01, 0.045 + r() * 0.02] as THREE.Vector3Tuple, ry: r() * 3 })); }, []);
  return (
    <>
      {lumps.map((l, i) => (
        <mesh key={i} material={mat} position={l.p} scale={l.s} rotation={[0, l.ry, 0]} receiveShadow castShadow>
          <icosahedronGeometry args={[1, 3]} />
        </mesh>
      ))}
    </>
  );
};

/** bowl transform at frame f */
function bowlAt(f: number, throwF: number, landF: number, settleF: number) {
  const e = new THREE.Euler(); let p: THREE.Vector3Tuple = [...B];
  if (f < throwF) {
    // anticipation: twitch back, small hop
    const a = kf(f, [[0, 0], [throwF - 4, 0], [throwF - 1, 0.28, 'out'], [throwF, 0.3]]);
    e.set(0, 0, a); p = [B[0] - a * 0.03, B[1] + Math.max(0, a) * 0.012, B[2]];
  } else if (f < landF) {
    const a = arc([B[0], B[1] + 0.01, B[2]], BOWL_LAND, throwF, landF, f, 9.8);
    p = a.pos;
    const t = (f - throwF) / (landF - throwF);
    e.set(0.4 * Math.sin(t * 3), 0, THREE.MathUtils.lerp(0.3, -3 * Math.PI, 1 - Math.pow(1 - t, 1.6)));
  } else {
    // upside down on the floor, coin-like wobble that speeds up and dies out at settleF
    const u = THREE.MathUtils.clamp((f - landF) / (settleF - landF), 0, 1);
    const amp = 0.32 * Math.pow(1 - u, 1.3);
    const ph = 14 * Math.pow(u, 0.75);
    e.set(amp * Math.cos(ph), 0, -3 * Math.PI + amp * Math.sin(ph));
    p = [BOWL_LAND[0], BOWL_LAND[1] + amp * 0.09 + bounce(f, landF, 0.03, 6, 22), BOWL_LAND[2]];
  }
  return { p, q: new THREE.Quaternion().setFromEuler(e) };
}

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const throwF = localWord('S4', 'throw') + 1;      // ~7: bowl leaves the table
  const useless = localWord('S4', 'useless');        // ~45
  const landF = throwF + 17;                         // bowl hits the floor
  const plop = useless - 1;                          // last piece lands in the basket

  const bowl = bowlAt(f, throwF, landF, useless + 2);

  // pieces: launch from their place in the (twitching) bowl at throwF+1
  const launch = useMemo(() => {
    const b = bowlAt(throwF + 1, throwF, landF, useless + 2);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...b.p), b.q, new THREE.Vector3(1, 1, 1));
    return PIECES.map((p) => new THREE.Vector3(...p.rest).applyMatrix4(m).toArray() as THREE.Vector3Tuple);
  }, [throwF, landF, useless]);
  const pile = useMemo(() => {
    const r = rng(808);
    return PIECES.map((p, i) => {
      const a = r() * Math.PI * 2, d = 0.01 + r() * 0.04;
      return [K[0] + Math.cos(a) * d * 0.9, JUNK_TOP + 0.016 + p.size * 0.5 + (i % 3) * 0.008, K[2] + Math.sin(a) * d * 0.9] as THREE.Vector3Tuple;
    });
  }, []);
  const landAt = [throwF + 12, throwF + 15, throwF + 18, throwF + 21, throwF + 24];
  const RIM: THREE.Vector3Tuple = [K[0] - 0.115, K[1] + (BASKET.h + 0.02) * BS + 0.016, K[2] + 0.05];
  const rimLand = throwF + 18;
  const tip = plop - 5;

  const pieceState = (i: number) => {
    const p = PIECES[i];
    const start = throwF + 1;
    if (f < start) return null; // still in the bowl (drawn inside the bowl group)
    if (i === 0) {
      // the big one: rim -> teeter -> plop
      if (f < rimLand) { const a = arc(launch[i], RIM, start, rimLand, f); return { pos: a.pos, rot: [f * 0.4, f * 0.2, f * 0.3], sq: 1 }; }
      if (f < tip) {
        const w = Math.exp(-(f - rimLand) / 8) * Math.sin((f - rimLand) * 0.9) * 0.35 + 0.15 * Math.max(0, (f - tip + 6) / 6);
        return { pos: [RIM[0], RIM[1] - (1 - splat(f, rimLand, 0.3, 0.2)) * p.size * 0.5, RIM[2]] as THREE.Vector3Tuple, rot: [rimLand * 0.4, rimLand * 0.2, rimLand * 0.3 - w], sq: splat(f, rimLand, 0.3, 0.2) };
      }
      if (f < plop) { const a = arc(RIM, pile[i], tip, plop, f, 9.8); return { pos: a.pos, rot: [rimLand * 0.4 + (f - tip) * 0.2, rimLand * 0.2, rimLand * 0.3 - 0.4 - (f - tip) * 0.25], sq: 1 }; }
      const sq = splat(f, plop, 0.5, 0.3);
      return { pos: [pile[i][0], pile[i][1] - (1 - sq) * p.size * 0.5, pile[i][2]] as THREE.Vector3Tuple, rot: [rimLand * 0.4 + 1, rimLand * 0.2, rimLand * 0.3 - 1.65], sq };
    }
    const L = landAt[i - 1];
    if (f < L) { const a = arc(launch[i], pile[i], start, L, f); const k = (f - start) * 0.35; return { pos: a.pos, rot: [p.rot[0] + k, p.rot[1] + k * 0.6, p.rot[2] + k * 0.8], sq: 1 }; }
    const k = (L - start) * 0.35; const sq = splat(f, L, 0.45, 0.3);
    return { pos: [pile[i][0], pile[i][1] - (1 - sq) * p.size * 0.5 + bounce(f, L, 0.008), pile[i][2]] as THREE.Vector3Tuple, rot: [p.rot[0] + k, p.rot[1] + k * 0.6, p.rot[2] + k * 0.8], sq };
  };

  // blood flung out of the bowl
  const blood = useMemo(() => {
    const r = rng(515);
    return Array.from({ length: 8 }, () => ({ o: [(r() - 0.5) * 0.06, 0.012, (r() - 0.5) * 0.06], end: [K[0] - 0.25 + r() * 0.2, FLOOR + 0.002, K[2] + 0.05 + r() * 0.2], d: 12 + Math.floor(r() * 10), s: 0.002 + r() * 0.003 }));
  }, []);

  const cam: CamKey[] = [
    { f: 0, pos: [B[0] + 0.42, B[1] + 0.34, B[2] + 0.36], look: [B[0], B[1] + 0.04, B[2]], fov: 24 },
    { f: throwF, pos: [B[0] + 0.4, B[1] + 0.33, B[2] + 0.35], look: [B[0], B[1] + 0.045, B[2]], fov: 24, ease: 'linear' },
    { f: throwF + 12, pos: [1.3, 0.3, 1.05], look: [0.6, -0.58, -0.02], fov: 34, ease: 'outExpo' },
    { f: plop - 2, pos: [1.18, 0.02, 0.72], look: [0.68, -0.7, -0.1], fov: 30, ease: 'out' },
    { f: plop + 2, pos: [1.1, -0.04, 0.58], look: [0.74, -0.7, -0.16], fov: 22, ease: 'snap' },
    { f: 66, pos: [1.08, -0.06, 0.55], look: [0.75, -0.7, -0.17], fov: 21, ease: 'linear' },
  ];
  const focus: [number, number, number] | undefined = f < throwF + 4 ? undefined : [0.76, -0.68, -0.18];

  return (
    <Studio cam={cam} bokeh={1.2} focusRange={0.5} focus={focus} saturation={0.22} contrast={0.14} keyDir={[1.2, 2.4, 1.0]} rim={1.2} glowY={0.6}>
      <NormOnTable badge={false} />
      <group position={K} scale={BS}><Basket /></group>
      <BronzeBowl position={bowl.p} quaternion={bowl.q}>
        {f <= throwF + 1 && (
          <>
            <Puddle seed={3} radius={0.058} grow={1} position={[0, BOWL.inner + 0.0008, 0]} thick={0.004} />
            {PIECES.map((p, i) => <Piece key={i} seed={p.seed} size={p.size} position={p.rest} rotation={p.rot} />)}
          </>
        )}
      </BronzeBowl>
      {PIECES.map((p, i) => {
        const s = pieceState(i);
        if (!s) return null;
        return <Piece key={i} seed={p.seed} size={p.size} position={s.pos} rotation={s.rot as THREE.Vector3Tuple} squash={s.sq} />;
      })}
      {/* blood flung out, then little splats on the floor */}
      {blood.map((b, i) => {
        const st = throwF + 1;
        const o: THREE.Vector3Tuple = [launch[0][0] + b.o[0], launch[0][1] + b.o[1], launch[0][2] + b.o[2]];
        if (f < st) return null;
        if (f < st + b.d) { const a = arc(o, b.end as THREE.Vector3Tuple, st, st + b.d, f); return <Drop key={i} position={a.pos} vel={a.vel} r={b.s} />; }
        return <Puddle key={i} seed={40 + i} radius={b.s * 4} grow={Math.min(1, (f - st - b.d + 1) / 3)} position={b.end as THREE.Vector3Tuple} thick={0.0015} />;
      })}
      {/* a little blood pooling in the basket */}
      <Rags />
    </Studio>
  );
};
