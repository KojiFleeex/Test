// Shared layout for S3b (pieces drop into the bronze bowl) and S4 (bowl is flung, pieces land in a basket).
import React from 'react';
import * as THREE from 'three';
import { BOWL, BASKET, Piece, Puddle, Drop, Strand, arc, splat, bounce, slimeMat } from './brain_tissue';
import { rng } from '../core/cam';

/** bowl sits on the table next to Norm's crown */
export const BOWL_POS: THREE.Vector3Tuple = [0.17, 0, -0.22];
/** basket on the studio floor beside the table (floor y = -0.9) */
export const BASKET_POS: THREE.Vector3Tuple = [0.78, -0.9, -0.2];

export type PieceDef = { seed: number; size: number; rest: THREE.Vector3Tuple; rot: THREE.Vector3Tuple; land: number; from: THREE.Vector3Tuple };
/** rest positions are relative to the bowl origin. land = S3b local frame of impact */
export const PIECES: PieceDef[] = (() => {
  const r = rng(404);
  const rests: THREE.Vector3Tuple[] = [[-0.018, 0.022, 0.012], [0.026, 0.024, -0.014], [0.004, 0.026, -0.03], [-0.006, 0.046, -0.002], [0.03, 0.044, 0.02], [-0.03, 0.03, -0.022]];
  const lands = [4, 9, 13, 18, 25, 30];
  const sizes = [0.028, 0.024, 0.022, 0.026, 0.02, 0.019];
  return rests.map((rest, i) => ({
    seed: 21 + i * 7, size: sizes[i], rest, land: lands[i],
    rot: [r() * 6, r() * 6, r() * 6] as THREE.Vector3Tuple,
    from: [rest[0] + (r() - 0.5) * 0.03, 0.42, rest[2] + (r() - 0.5) * 0.03] as THREE.Vector3Tuple,
  }));
})();

/** piece state in bowl space during S3b (falling -> splat -> rest) */
export function pieceInBowl(p: PieceDef, f: number) {
  const fall = 7; // frames of fall
  const f0 = p.land - fall;
  if (f < f0) return null;
  if (f < p.land) {
    const a = arc(p.from, p.rest, f0, p.land, f, 9.8);
    const k = (p.land - f) / 24;
    return { pos: a.pos, vel: a.vel, rot: [p.rot[0] + k * 9, p.rot[1] + k * 4, p.rot[2] + k * 6] as THREE.Vector3Tuple, squash: 1 + Math.min(0.25, (f - f0) * 0.04), landed: false };
  }
  const b = bounce(f, p.land, 0.006, 9, 30);
  const sq = splat(f, p.land, 0.42, 0.25);
  return { pos: [p.rest[0], p.rest[1] + b - (1 - sq) * p.size * 0.5, p.rest[2]] as THREE.Vector3Tuple, vel: [0, 0, 0] as THREE.Vector3Tuple, rot: p.rot, squash: sq, landed: true };
}

/** blood splash droplets for an impact at fi, in bowl space */
export const Splash: React.FC<{ f: number; fi: number; at: THREE.Vector3Tuple; seed: number; n?: number; floorY?: number; spread?: number }> =
  ({ f, fi, at, seed, n = 6, floorY = 0.012, spread = 0.05 }) => {
  if (f < fi || f > fi + 10) return null;
  const r = rng(seed);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ang = r() * Math.PI * 2, d = spread * (0.5 + r()), up = 0.02 + r() * 0.03, T = 5 + Math.floor(r() * 4);
        const end: THREE.Vector3Tuple = [at[0] + Math.cos(ang) * d, floorY, at[2] + Math.sin(ang) * d];
        // apex height controls g: g = 8*up/T^2 (T in s)
        const Ts = T / 24; const g = (8 * up) / (Ts * Ts);
        if (f > fi + T) return null;
        const a = arc([at[0], at[1], at[2]], end, fi, fi + T, f, g);
        return <Drop key={i} position={a.pos} vel={[a.vel[0] * 0.2, a.vel[1] * 0.2, a.vel[2] * 0.2]} r={0.0016 + r() * 0.0016} />;
      })}
    </>
  );
};

/** the bowl contents (pieces + puddle + strands) at the end of S3b; used as the start state of S4 */
export const BowlContents: React.FC<{ f: number; strands?: boolean }> = ({ f, strands = true }) => {
  const landed = PIECES.filter((p) => f >= p.land);
  const grow = Math.min(1, 0.35 + landed.length * 0.13 + 0.02 * Math.max(0, f - 4) * 0.3);
  const slime = slimeMat();
  return (
    <>
      <Puddle seed={3} radius={0.058} grow={grow} position={[0, BOWL.inner + 0.0008, 0]} thick={0.004} />
      {PIECES.map((p, i) => {
        const s = pieceInBowl(p, f);
        if (!s) return null;
        return (
          <group key={i}>
            <Piece seed={p.seed} size={p.size} position={s.pos} rotation={s.rot} squash={s.squash} />
            {!s.landed && <Drop position={[s.pos[0] + 0.003, s.pos[1] + p.size * 0.9, s.pos[2]]} vel={[0, 2.5, 0]} r={0.0022} />}
            <Splash f={f} fi={p.land} at={[p.rest[0], p.rest[1] - p.size * 0.4, p.rest[2]]} seed={p.seed} />
          </group>
        );
      })}
      {strands && landed.length >= 2 && (
        <Strand a={[PIECES[0].rest[0] + 0.01, PIECES[0].rest[1] + 0.008, PIECES[0].rest[2]]} b={[PIECES[1].rest[0] - 0.01, PIECES[1].rest[1] + 0.006, PIECES[1].rest[2]]} sag={0.008} r={0.0008} mat={slime} />
      )}
      {strands && landed.length >= 4 && (
        <Strand a={[PIECES[3].rest[0], PIECES[3].rest[1] + 0.004, PIECES[3].rest[2] + 0.01]} b={[PIECES[2].rest[0], PIECES[2].rest[1] + 0.008, PIECES[2].rest[2] - 0.004]} sag={0.006} r={0.0007} mat={slime} />
      )}
    </>
  );
};

export { BASKET };
