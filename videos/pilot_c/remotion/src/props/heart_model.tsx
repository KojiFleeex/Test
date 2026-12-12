// Anatomical heart (stylised-glossy, Zack-D-like): ventricle mass with interventricular groove, atria + auricle,
// aorta arch with 3 branches, pulmonary trunk, superior vena cava, coronary arteries/veins, yellow fat in the grooves.
// Built in "heart units" (total height ~1.9, base/vessels toward +Y, front toward +Z); scale the group to size.
// Deterministic geometry (built once), animation only via the `pulse` prop (0 = rest, ~1 = full beat).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { lin, noiseTex } from '../core/tex';

// ---------- deterministic 3D value noise ----------
const hash3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const fx = x - xi, fy = y - yi, fz = z - zi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz);
  const L = (a: number, b: number, t: number) => a + (b - a) * t;
  const h = (i: number, j: number, k: number) => hash3(xi + i, yi + j, zi + k);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), sx), L(h(0, 1, 0), h(1, 1, 0), sx), sy), L(L(h(0, 0, 1), h(1, 0, 1), sx), L(h(0, 1, 1), h(1, 1, 1), sx), sy), sz);
}
export const fbm3 = (x: number, y: number, z: number, oct = 4) => {
  let a = 0.5, s = 0, t = 0;
  for (let o = 0; o < oct; o++) { s += a * vnoise(x, y, z); t += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; }
  return s / t;
};
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// interventricular groove in direction space: d.x ≈ g(d.y) on the front
const grooveX = (y: number) => 0.12 + 0.32 * y;
const AV_Y = 0.5; // atrioventricular (coronary) groove height in direction space

/** ventricle surface point for a unit direction */
function ventricle(d: THREE.Vector3, out = new THREE.Vector3()) {
  let { x, y, z } = d;
  // groove indentation (front + back), AV groove
  const gF = Math.exp(-Math.pow((x - grooveX(y)) / 0.09, 2)) * smooth(-0.1, 0.4, z) * smooth(-0.95, -0.6, y);
  const gB = Math.exp(-Math.pow((x - 0.05) / 0.1, 2)) * smooth(-0.1, 0.4, -z) * smooth(-0.95, -0.6, y);
  const gAV = Math.exp(-Math.pow((y - AV_Y) / 0.08, 2));
  const n = fbm3(x * 2.2 + 3, y * 2.2, z * 2.2, 3) - 0.5;
  const r = 1 - 0.07 * gF - 0.05 * gB - 0.06 * gAV + 0.05 * n;
  x *= r; y *= r; z *= r;
  // shape: broad base, conical apex pointing down and to +x, flattened front-back
  const below = Math.max(0, -y);
  const taper = 1 - 0.62 * Math.pow(below, 1.25);
  x *= 0.78 * taper; z *= 0.6 * taper;
  if (y > 0) y *= 0.62; else y *= 1.08;
  x += 0.3 * below * below; // apex shift
  z += 0.05 * below;
  // right ventricle bulges on the -x front
  x -= 0.05 * smooth(0, 0.6, -d.x) * smooth(0, 0.5, d.z);
  return out.set(x, y - 0.05, z);
}

/** surface point on the ventricle for a direction, pushed outward by `lift` */
function onSurface(dx: number, dy: number, dz: number, lift = 0) {
  const d = new THREE.Vector3(dx, dy, dz).normalize();
  const p = ventricle(d);
  return p.addScaledVector(p.clone().normalize(), lift);
}

function colorize(g: THREE.BufferGeometry, fn: (p: THREE.Vector3, i: number) => THREE.Color) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); const c = fn(p, i); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

const DARK = lin(0.09, 0.002, 0.006), MID = lin(0.34, 0.012, 0.018), PINK = lin(0.6, 0.1, 0.1);
function muscleColor(p: THREE.Vector3, extraDark = 0) {
  const n = fbm3(p.x * 2.2 + 7, p.y * 2.2, p.z * 2.2, 5);
  const fine = fbm3(p.x * 14, p.y * 14 + 3, p.z * 14, 2);
  const streak = 0.5 + 0.5 * Math.sin((p.x * 11 + p.y * 17 + n * 6));
  const t = Math.min(1, Math.max(0, 0.5 + 1.9 * (n - 0.5) + 0.12 * streak + 0.25 * (fine - 0.5) - extraDark));
  const c = t < 0.5 ? DARK.clone().lerp(MID, t * 2) : MID.clone().lerp(PINK, (t - 0.5) * 2);
  return c;
}

function tube(points: [number, number, number][], r: number, seg = 64, radial = 24, closed = false, taper?: (t: number) => number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'centripetal');
  const g = new THREE.TubeGeometry(curve, seg, r, radial, closed);
  if (taper) {
    // radial taper: move vertices toward the curve centre
    const pos = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      const c = curve.getPointAt(i / seg); const k = taper(i / seg);
      for (let j = 0; j <= radial; j++) {
        const idx = i * (radial + 1) + j; v.fromBufferAttribute(pos, idx);
        v.sub(c).multiplyScalar(k).add(c); pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
  }
  return { g, curve };
}

export const AnatomicalHeart: React.FC<{ pulse?: number; atrial?: number }> = ({ pulse = 0, atrial = 0 }) => {
  const parts = useMemo(() => {
    const bump = noiseTex('heartbump', 1024, 23, 24, [2, 2], 1.8);
    const wet = (color: THREE.Color | null, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({
      color: color ?? new THREE.Color(1, 1, 1), vertexColors: color === null, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.09,
      sheen: 0.5, sheenColor: lin(0.9, 0.35, 0.35), sheenRoughness: 0.4, bumpMap: bump, bumpScale: 0.9, ...o,
    });
    // ventricles
    const vg = new THREE.SphereGeometry(1, 160, 120);
    { const pos = vg.attributes.position as THREE.BufferAttribute; const d = new THREE.Vector3(), o = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { d.fromBufferAttribute(pos, i).normalize(); ventricle(d, o); pos.setXYZ(i, o.x, o.y, o.z); }
      vg.computeVertexNormals(); }
    colorize(vg, (p) => muscleColor(p, 0.25 * Math.exp(-Math.pow((p.y + 0.05 - AV_Y * 0.62) / 0.12, 2))));
    // atria (lumpy squashed spheres)
    const lumpy = (r: [number, number, number], seed: number, amp = 0.12) => {
      const g = new THREE.SphereGeometry(1, 64, 48); const pos = g.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const n = fbm3(v.x * 1.8 + seed, v.y * 1.8, v.z * 1.8, 3) - 0.5; v.multiplyScalar(1 + amp * n); pos.setXYZ(i, v.x * r[0], v.y * r[1], v.z * r[2]); }
      g.computeVertexNormals(); colorize(g, (p) => muscleColor(p.clone().addScalar(seed), 0.12)); return g;
    };
    const ra = lumpy([0.36, 0.32, 0.34], 11);
    const la = lumpy([0.32, 0.26, 0.3], 19);
    // auricle: flattened wrinkly lobe
    const au = new THREE.SphereGeometry(1, 64, 32);
    { const pos = au.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const a = Math.atan2(v.z, v.x);
        const w = 1 + 0.12 * Math.sin(a * 9) * (1 - Math.abs(v.y)); pos.setXYZ(i, v.x * 0.26 * w, v.y * 0.09, v.z * 0.17 * w); }
      au.computeVertexNormals(); colorize(au, (p) => muscleColor(p.clone().addScalar(4), 0.35)); }

    // great vessels
    const aorta = tube([[-0.04, 0.3, 0.02], [-0.06, 0.72, 0.08], [0.0, 1.02, 0.02], [0.2, 1.1, -0.12], [0.36, 0.95, -0.3], [0.38, 0.55, -0.38], [0.36, 0.1, -0.4]], 0.15, 96, 28);
    const br = [0.36, 0.47, 0.58].map((t, i) => {
      const p = aorta.curve.getPointAt(t);
      return tube([[p.x, p.y, p.z], [p.x - 0.04 + i * 0.03, p.y + 0.22, p.z + 0.02], [p.x - 0.08 + i * 0.07, p.y + 0.5, p.z]], 0.06 - i * 0.006, 24, 16).g;
    });
    const pulm = tube([[0.2, 0.32, 0.24], [0.18, 0.62, 0.2], [0.12, 0.86, 0.06]], 0.13, 48, 24);
    const pulmL = tube([[0.12, 0.84, 0.06], [0.36, 0.9, -0.02], [0.6, 0.82, -0.14]], 0.085, 32, 16).g;
    const pulmR = tube([[0.12, 0.84, 0.06], [-0.1, 0.86, -0.16], [-0.46, 0.8, -0.24]], 0.085, 32, 16).g;
    const svc = tube([[-0.36, 0.45, -0.02], [-0.38, 0.78, -0.04], [-0.36, 1.12, -0.06]], 0.11, 32, 20).g;
    const ivc = tube([[-0.34, 0.2, -0.22], [-0.36, -0.1, -0.3], [-0.36, -0.32, -0.32]], 0.1, 24, 16).g;
    const vesselCol = (base: THREE.Color, seed: number) => (g: THREE.BufferGeometry) => colorize(g, (p) => {
      const n = fbm3(p.x * 5 + seed, p.y * 5, p.z * 5, 3); return base.clone().multiplyScalar(0.7 + 0.6 * n);
    });
    const AO = lin(0.55, 0.08, 0.07), PA = lin(0.18, 0.16, 0.42), VC = lin(0.16, 0.12, 0.36);
    vesselCol(AO, 1)(aorta.g); br.forEach(vesselCol(AO, 2));
    [pulm.g, pulmL, pulmR].forEach(vesselCol(PA, 3)); [svc, ivc].forEach(vesselCol(VC, 4));

    // coronary vessels on the surface
    const path = (dirs: [number, number, number][], lift: number) => dirs.map((d) => onSurface(d[0], d[1], d[2], lift).toArray() as [number, number, number]);
    const front = (x: number, y: number) => [x, y, Math.sqrt(Math.max(0.02, 1 - x * x - y * y))] as [number, number, number];
    const lad: [number, number, number][] = []; for (let y = 0.48; y >= -0.97; y -= 0.1) lad.push(front(grooveX(y) + 0.02 * Math.sin(y * 13), y));
    const av = (from: number, to: number) => { const a: [number, number, number][] = []; for (let t = from; t <= to + 1e-6; t += 0.2) a.push([Math.sin(t) * 0.87, AV_Y - 0.02, Math.cos(t) * 0.87]); return a; };
    const branch = (y0: number, dx: number, len: number) => { const a: [number, number, number][] = []; for (let k = 0; k <= 5; k++) { const y = y0 - k * len / 5; a.push(front(grooveX(y0) + dx * k / 5 + 0.03 * Math.sin(k * 2.1 + y0 * 9), y)); } return a; };
    const art = [
      tube(path(lad, 0.012), 0.03, 80, 10, false, (t) => 1 - 0.6 * t).g,
      tube(path(av(-1.9, -0.25), 0.012), 0.032, 60, 10).g,
      tube(path(av(0.25, 1.8), 0.012), 0.03, 60, 10).g,
      tube(path(branch(0.2, 0.42, 0.55), 0.01), 0.017, 40, 8, false, (t) => 1 - 0.7 * t).g,
      tube(path(branch(-0.15, 0.38, 0.5), 0.01), 0.015, 40, 8, false, (t) => 1 - 0.7 * t).g,
      tube(path(branch(0.05, -0.36, 0.5), 0.01), 0.014, 40, 8, false, (t) => 1 - 0.7 * t).g,
      tube(path(branch(-0.45, 0.3, 0.35), 0.01), 0.012, 30, 8, false, (t) => 1 - 0.7 * t).g,
    ];
    const vein = [
      tube(path(lad.map((d) => [d[0] + 0.07, d[1], d[2]] as [number, number, number]).slice(0, 11), 0.01), 0.022, 60, 8, false, (t) => 1 - 0.6 * t).g,
      tube(path(branch(-0.05, -0.5, 0.65).map((d) => [d[0] - 0.1, d[1], d[2]] as [number, number, number]), 0.01), 0.016, 40, 8, false, (t) => 1 - 0.6 * t).g,
    ];
    // fat lumps along AV groove + upper LAD (instanced)
    const fatPts: { p: THREE.Vector3; s: number }[] = [];
    let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const t = -1.9 + 3.7 * r(); fatPts.push({ p: onSurface(Math.sin(t) * 0.87, AV_Y + (r() - 0.5) * 0.12, Math.cos(t) * 0.87, 0.01), s: 0.05 + 0.05 * r() }); }
    for (let i = 0; i < 12; i++) { const y = 0.45 - r() * 0.7; const d = front(grooveX(y) + (r() - 0.5) * 0.12, y); fatPts.push({ p: onSurface(d[0], d[1], d[2], 0.005), s: 0.035 + 0.04 * r() * (y + 0.4) }); }
    const fatGeo = lumpy([1, 0.6, 1], 31, 0.3);
    colorize(fatGeo, (p) => lin(0.78, 0.55, 0.16).multiplyScalar(0.75 + 0.5 * fbm3(p.x * 4, p.y * 4, p.z * 4, 2)));
    const fatMat = wet(null, { roughness: 0.3, sheenColor: lin(1, 0.8, 0.3), sheen: 0.3, bumpScale: 0.6 });
    const fat = new THREE.InstancedMesh(fatGeo, fatMat, fatPts.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    fatPts.forEach((fp, i) => {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fp.p.clone().normalize());
      m.compose(fp.p, q, new THREE.Vector3(fp.s, fp.s, fp.s)); fat.setMatrixAt(i, m);
    });
    fat.castShadow = true; fat.receiveShadow = true;

    const muscle = wet(null);
    const vessel = wet(null, { roughness: 0.3, side: THREE.DoubleSide, sheenColor: lin(0.9, 0.5, 0.5) });
    const artM = wet(lin(0.55, 0.035, 0.03), { roughness: 0.25, bumpScale: 0.15 });
    const veinM = wet(lin(0.12, 0.08, 0.3), { roughness: 0.25, bumpScale: 0.15, sheenColor: lin(0.4, 0.3, 0.8) });
    return { vg, ra, la, au, aorta: aorta.g, br, pulm: pulm.g, pulmL, pulmR, svc, ivc, art, vein, fat, muscle, vessel, artM, veinM };
  }, []);
  const P = parts;
  const sh = { castShadow: true, receiveShadow: true };
  // beat: ventricles squeeze (narrower, slightly shorter) then rebound; atria do the opposite a little earlier
  const sv = 1 - 0.07 * pulse, sy = 1 - 0.04 * pulse;
  const sa = 1 - 0.08 * atrial;
  return (
    <group>
      <group scale={[sv, sy, sv]}>
        <mesh geometry={P.vg} material={P.muscle} {...sh} />
        {P.art.map((g, i) => <mesh key={'a' + i} geometry={g} material={P.artM} {...sh} />)}
        {P.vein.map((g, i) => <mesh key={'v' + i} geometry={g} material={P.veinM} {...sh} />)}
        <primitive object={P.fat} />
      </group>
      <group scale={[sa, sa, sa]}>
        <mesh geometry={P.ra} material={P.muscle} position={[-0.4, 0.42, -0.02]} {...sh} />
        <mesh geometry={P.la} material={P.muscle} position={[0.24, 0.42, -0.26]} {...sh} />
        <mesh geometry={P.au} material={P.muscle} position={[0.42, 0.46, 0.2]} rotation={[0.3, 0.5, -0.5]} {...sh} />
        <mesh geometry={P.au} material={P.muscle} position={[-0.52, 0.5, 0.18]} rotation={[0.2, -0.6, 0.4]} scale={0.8} {...sh} />
      </group>
      <mesh geometry={P.aorta} material={P.vessel} {...sh} />
      {P.br.map((g, i) => <mesh key={'b' + i} geometry={g} material={P.vessel} {...sh} />)}
      <mesh geometry={P.pulm} material={P.vessel} {...sh} />
      <mesh geometry={P.pulmL} material={P.vessel} {...sh} />
      <mesh geometry={P.pulmR} material={P.vessel} {...sh} />
      <mesh geometry={P.svc} material={P.vessel} {...sh} />
      <mesh geometry={P.ivc} material={P.vessel} {...sh} />
    </group>
  );
};

/** analytic lub-dub: returns {pulse, atrial} for local frame f; beats start at `start`, every `period` frames */
export function heartbeat(f: number, start: number, period = 17) {
  if (f < start - 3) return { pulse: 0, atrial: 0 };
  const ph = ((f - start) % period + period) % period;
  const k = (x: number, w: number) => (x < 0 ? 0 : (x / w) * Math.exp(1 - x / w)); // peak 1 at x = w
  const pulse = k(ph, 1.3) + 0.55 * k(ph - 5, 1.2);
  const atrial = k((ph + 3) % period, 1.5);
  return { pulse, atrial };
}
