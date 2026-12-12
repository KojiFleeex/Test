// Stylised-but-anatomical organs for the S5b montage: liver, lungs, stomach, intestines.
// All centred at the origin, "up" = +Y, front = +Z. Wet gloss (clearcoat), SSS-ish red sheen, mottled colour maps.
// Each exports its half-height in ORGAN_H so a scene can rest it on a jar mouth.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { canvasTex, fbm, lin, noiseTex } from '../core/tex';
import { rng } from '../core/cam';

export const ORGAN_H = { liver: 0.06, lungs: 0.13, stomach: 0.09, intestines: 0.06 };

const gauss = (x: number) => Math.exp(-x * x);

/** tube swept along a curve with a variable radius r(t); normals smoothed across the seam */
export function sweepGeo(curve: THREE.Curve<THREE.Vector3>, segs: number, radial: number, r: (t: number) => number,
  flat: [number, number] = [1, 1], vRepeat = 1) {
  const frames = curve.computeFrenetFrames(segs, false);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const P = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; curve.getPointAt(t, P);
    const rr = r(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      N.set(0, 0, 0).addScaledVector(frames.normals[i], Math.cos(a) * flat[0]).addScaledVector(frames.binormals[i], Math.sin(a) * flat[1]);
      pos.push(P.x + rr * N.x, P.y + rr * N.y, P.z + rr * N.z);
      uv.push(j / radial, t * vRepeat);
    }
  }
  const row = radial + 1;
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * row + j, b = a + row;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i <= segs; i++) {
    const a = i * row, b = i * row + radial;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

/** deform a UV sphere vertex by vertex */
function sphereDeform(fn: (v: THREE.Vector3) => void, w = 96, h = 64) {
  const g = new THREE.SphereGeometry(1, w, h);
  const p = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}

const hex = (h: string) => new THREE.Color(h); // sRGB -> linear handled by three

/** mottled wet tissue colour map: c0/c1 blended by fBm, c2 spots, veins in cv */
function tissueTex(key: string, c0: string, c1: string, c2: string, cv: string | null, seed: number, opts: { cells?: number; spots?: number; veins?: number; repeat?: [number, number] } = {}) {
  return canvasTex('tissue' + key, 512, (g, s) => {
    const d = fbm(s, seed, opts.cells ?? 6, 5);
    const d2 = fbm(s, seed + 7, 24, 3);
    const A = hex(c0), B = hex(c1), C = hex(c2);
    // work in sRGB bytes
    const a = [A.r, A.g, A.b].map((x) => x * 255), b = [B.r, B.g, B.b].map((x) => x * 255), c = [C.r, C.g, C.b].map((x) => x * 255);
    const img = g.createImageData(s, s);
    const sp = opts.spots ?? 0.35;
    for (let i = 0; i < d.length; i++) {
      const m = Math.min(1, Math.max(0, (d[i] - 0.5) * 3.2 + 0.5));
      const k = Math.min(1, Math.max(0, (d2[i] - (0.62 - sp * 0.12)) * 6)) * sp;
      img.data.set([0, 1, 2].map((j) => (a[j] * (1 - m) + b[j] * m) * (1 - k) + c[j] * k).concat(255), i * 4);
    }
    g.putImageData(img, 0, 0);
    if (cv) {
      const r = rng(seed * 31 + 5);
      g.strokeStyle = cv; g.lineCap = 'round';
      const n = opts.veins ?? 14;
      for (let i = 0; i < n; i++) {
        let x = r() * s, y = r() * s, ang = r() * Math.PI * 2, w = 2.2 + r() * 2.5;
        g.globalAlpha = 0.35 + r() * 0.35;
        for (let k = 0; k < 26 && w > 0.3; k++) {
          const nx = x + Math.cos(ang) * 9, ny = y + Math.sin(ang) * 9;
          g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
          x = nx; y = ny; ang += (r() - 0.5) * 0.7; w *= 0.93;
          if (r() < 0.12) { // branch
            let bx = x, by = y, ba = ang + (r() < 0.5 ? 0.9 : -0.9), bw = w * 0.6;
            for (let q = 0; q < 8; q++) { const ex = bx + Math.cos(ba) * 7, ey = by + Math.sin(ba) * 7; g.lineWidth = bw; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke(); bx = ex; by = ey; ba += (r() - 0.5) * 0.8; bw *= 0.9; }
          }
        }
      }
      g.globalAlpha = 1;
    }
  }, { srgb: true, repeat: opts.repeat });
}

function wetMat(map: THREE.Texture, bump: THREE.Texture, bumpScale: number, sheen: THREE.Color, rough = 0.34, emissive = lin(0.02, 0.002, 0.002)) {
  return new THREE.MeshPhysicalMaterial({
    map, bumpMap: bump, bumpScale, roughness: rough, roughnessMap: bump,
    clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.9, sheenColor: sheen, sheenRoughness: 0.32,
    emissive, specularIntensity: 0.8,
  });
}

// ---------------------------------------------------------------- LIVER
export const Liver: React.FC = () => {
  const { geo, mat, gb, gbm } = useMemo(() => {
    const geo = sphereDeform((v) => {
      const { x, y, z } = v;
      // wedge: thick right lobe (screen left), thin pointed left lobe
      const t = 1.05 - 0.62 * ((x + 1) / 2);
      let Y = y * 0.062 * t * (y < 0 ? 0.55 : 1);
      let Z = z * 0.072 * (1 - 0.55 * Math.max(0, (x - 0.15) / 0.85));
      const X = x * 0.12;
      // sharp inferior (front) edge
      if (z > 0) Y *= 1 - 0.45 * z * z;
      // falciform notch splits the lobes (front edge + groove on top)
      Z -= 0.016 * gauss((x - 0.12) / 0.09) * Math.max(0, z);
      if (y > 0) Y -= 0.012 * gauss((x - 0.12) / 0.07) * y;
      // lumpy surface
      Y += 0.002 * Math.sin(x * 9 + z * 5) * (y > 0 ? 1 : 0);
      v.set(X, Y, Z);
    });
    const map = tissueTex('liver', '#5a140e', '#8a2a1a', '#3a0806', '#2e0605', 3, { cells: 5, spots: 0.25, veins: 6 });
    const bump = noiseTex('liverb', 256, 41, 14, [2, 2], 1.4);
    const mat = wetMat(map, bump, 0.35, lin(0.9, 0.2, 0.12), 0.3);
    const gb = new THREE.SphereGeometry(1, 32, 24);
    const gbm = new THREE.MeshPhysicalMaterial({ color: '#3f4a12', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: lin(0.7, 0.8, 0.2) });
    return { geo, mat, gb, gbm };
  }, []);
  return (
    <group scale={1.22}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={gb} material={gbm} position={[-0.015, -0.022, 0.052]} scale={[0.014, 0.01, 0.022]} rotation={[0.4, 0, 0]} castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- LUNGS
function lungGeo(side: 1 | -1) {
  return sphereDeform((v) => {
    const { x, y, z } = v; // lateral side = +x (mirrored later)
    let X = x, Z = z;
    // taper to the apex
    const tp = 1 - 0.42 * Math.pow(Math.max(0, (y + 0.1) / 1.1), 2.2);
    X *= tp; Z *= tp;
    // flat medial face
    if (X < 0) X *= 0.42;
    // concave base (diaphragm)
    let Y = y;
    if (y < -0.35) Y = -0.35 + (y + 0.35) * 0.35;
    if (y < 0) Y += 0.16 * Math.max(0, 1 - (x * x + z * z) * 1.4) * Math.max(0, -y);
    // oblique fissure groove
    const fis = gauss((y - (0.15 - 0.55 * z)) / 0.08) * Math.max(0, x);
    const k = 1 - 0.07 * fis;
    // cardiac notch on the left lung (front, medial, lower)
    if (side === -1) Z -= 0.25 * gauss((y + 0.25) / 0.3) * Math.max(0, z) * Math.max(0, 0.4 - X);
    v.set(X * 0.07 * k, Y * 0.115, Z * 0.08 * k);
  }, 72, 64);
}
export const Lungs: React.FC = () => {
  const { gr, gl, mat, trach, bron, tmat } = useMemo(() => {
    const gr = lungGeo(1), gl = lungGeo(-1);
    const map = tissueTex('lungs', '#d98088', '#eaa0a0', '#7a3442', '#b05a6a', 9, { cells: 8, spots: 0.55, veins: 10 });
    const bump = noiseTex('lungb', 256, 77, 48, [2, 2], 2.2);
    const mat = wetMat(map, bump, 0.9, lin(1, 0.35, 0.35), 0.38, lin(0.035, 0.006, 0.008));
    const ring = (t: number) => 1 + 0.12 * Math.max(0, Math.sin(t * Math.PI * 2 * 9));
    const trach = sweepGeo(new THREE.LineCurve3(new THREE.Vector3(0, 0.07, -0.01), new THREE.Vector3(0, 0.17, -0.015)), 60, 24, (t) => 0.016 * ring(t));
    const bc = (s: number) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.075, -0.01), new THREE.Vector3(s * 0.02, 0.05, -0.01), new THREE.Vector3(s * 0.035, 0.045, -0.012));
    const bron = [sweepGeo(bc(1), 30, 16, (t) => 0.012 * (1 - 0.3 * t) * (1 + 0.1 * Math.max(0, Math.sin(t * 30)))), sweepGeo(bc(-1), 30, 16, (t) => 0.012 * (1 - 0.3 * t) * (1 + 0.1 * Math.max(0, Math.sin(t * 30))))];
    const tmap = tissueTex('trach', '#e2b2a4', '#cf9488', '#b5707a', null, 4, { cells: 6, spots: 0.1 });
    const tmat = wetMat(tmap, noiseTex('trachb', 128, 5, 10), 0.2, lin(1, 0.5, 0.45), 0.3);
    return { gr, gl, mat, trach, bron, tmat };
  }, []);
  return (
    <group>
      <mesh geometry={gr} material={mat} position={[-0.05, -0.02, 0]} scale={[-1, 1, 1]} castShadow receiveShadow />
      <mesh geometry={gl} material={mat} position={[0.05, -0.025, 0]} scale={[0.95, 0.95, 0.95]} castShadow receiveShadow />
      <mesh geometry={trach} material={tmat} castShadow />
      {bron.map((g, i) => <mesh key={i} geometry={g} material={tmat} castShadow />)}
    </group>
  );
};

// ---------------------------------------------------------------- STOMACH
export const Stomach: React.FC = () => {
  const { geo, eso, duo, mat } = useMemo(() => {
    // J-shaped centreline: fundus (top left) -> body -> antrum -> pylorus (right, up)
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, 0.09, 0), new THREE.Vector3(-0.055, 0.04, 0.004), new THREE.Vector3(-0.045, -0.025, 0.006),
      new THREE.Vector3(-0.015, -0.06, 0.004), new THREE.Vector3(0.03, -0.062, 0), new THREE.Vector3(0.065, -0.035, -0.004),
      new THREE.Vector3(0.08, 0.0, -0.006), new THREE.Vector3(0.085, 0.02, -0.008),
    ], false, 'centripetal');
    const R = (t: number) => {
      const body = t < 0.5 ? 0.052 - 0.01 * t : 0.047 - 0.07 * (t - 0.5);
      const cap0 = Math.sqrt(Math.min(1, t / 0.13) * (2 - Math.min(1, t / 0.13)));
      const cap1 = Math.sqrt(Math.min(1, (1 - t) / 0.03) * (2 - Math.min(1, (1 - t) / 0.03)));
      const pyl = 1 - 0.25 * gauss((t - 0.9) / 0.04);
      return Math.max(0.006, body) * cap0 * Math.max(0.25, cap1) * pyl * (1 + 0.03 * Math.sin(t * 60));
    };
    const geo = sweepGeo(c, 160, 48, R, [1, 0.78], 2);
    const eso = sweepGeo(new THREE.CatmullRomCurve3([new THREE.Vector3(0.025, 0.125, -0.012), new THREE.Vector3(0.01, 0.085, -0.008), new THREE.Vector3(-0.012, 0.06, -0.004)]), 30, 20, (t) => 0.013 * (1 + 0.5 * t * t) * Math.sqrt(Math.min(1, t / 0.12) * (2 - Math.min(1, t / 0.12))));
    const duo = sweepGeo(new THREE.CatmullRomCurve3([new THREE.Vector3(0.082, 0.012, -0.008), new THREE.Vector3(0.095, 0.035, -0.012), new THREE.Vector3(0.115, 0.04, -0.02)]), 30, 20, (t) => 0.015 * (1 - 0.2 * t) * Math.sqrt(Math.min(1, (1 - t) / 0.15) * (2 - Math.min(1, (1 - t) / 0.15))));
    const map = tissueTex('stomach', '#e08e80', '#f2b0a2', '#b84a50', '#a8343e', 21, { cells: 6, spots: 0.25, veins: 22, repeat: [1, 2] });
    const bump = noiseTex('stomb', 256, 13, 20, [2, 4], 1.4);
    const mat = wetMat(map, bump, 0.45, lin(1, 0.38, 0.3), 0.3);
    return { geo, eso, duo, mat };
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={eso} material={mat} castShadow />
      <mesh geometry={duo} material={mat} castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- INTESTINES
export const Intestines: React.FC = () => {
  const { geo, big, mat, bmat } = useMemo(() => {
    // small intestine: a meandering spherical spiral (dense pile of loops)
    const pts: THREE.Vector3[] = [];
    const N = 520, turns = 8;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const phi = 0.45 + t * (Math.PI - 0.9);
      const th = t * Math.PI * 2 * turns + 0.55 * Math.sin(t * Math.PI * 2 * 19);
      const R = 0.062 + 0.008 * Math.sin(t * Math.PI * 2 * 13);
      pts.push(new THREE.Vector3(R * Math.sin(phi) * Math.cos(th), R * 0.82 * Math.cos(phi), R * Math.sin(phi) * Math.sin(th)));
    }
    // dangling end
    pts.push(new THREE.Vector3(0.07, -0.04, 0.03), new THREE.Vector3(0.09, -0.07, 0.05));
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const cap = (t: number) => Math.sqrt(Math.min(1, t / 0.004)) * Math.sqrt(Math.min(1, (1 - t) / 0.004));
    const geo = sweepGeo(c, 1400, 18, (t) => 0.0135 * cap(t) * (1 + 0.06 * Math.sin(t * 900)), [1, 1], 40);
    // large intestine framing the pile (thicker, haustra bulges)
    const bc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, -0.045, 0.02), new THREE.Vector3(-0.085, 0.02, 0.0), new THREE.Vector3(-0.06, 0.065, -0.01),
      new THREE.Vector3(0.0, 0.08, -0.02), new THREE.Vector3(0.06, 0.065, -0.01), new THREE.Vector3(0.085, 0.02, 0.0), new THREE.Vector3(0.08, -0.04, 0.02),
    ], false, 'centripetal');
    const big = sweepGeo(bc, 200, 24, (t) => 0.021 * (1 + 0.16 * Math.abs(Math.sin(t * Math.PI * 14))) * Math.sqrt(Math.min(1, t / 0.03)) * Math.sqrt(Math.min(1, (1 - t) / 0.03)));
    const map = tissueTex('intest', '#df9a86', '#f0b6a0', '#b5626a', '#b8404a', 33, { cells: 10, spots: 0.2, veins: 18, repeat: [1, 6] });
    const bump = noiseTex('intb', 256, 19, 16, [1, 8], 1.2);
    const mat = wetMat(map, bump, 0.35, lin(1, 0.4, 0.32), 0.28);
    const bmap = tissueTex('colon', '#c98a78', '#dfa48e', '#9a5260', '#a63a46', 35, { cells: 8, spots: 0.2, veins: 14, repeat: [1, 2] });
    const bmat = wetMat(bmap, bump, 0.35, lin(1, 0.4, 0.32), 0.3);
    return { geo, big, mat, bmat };
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={big} material={bmat} castShadow receiveShadow />
    </group>
  );
};

export const Organ: React.FC<{ kind: keyof typeof ORGAN_H }> = ({ kind }) =>
  kind === 'liver' ? <Liver /> : kind === 'lungs' ? <Lungs /> : kind === 'stomach' ? <Stomach /> : <Intestines />;
