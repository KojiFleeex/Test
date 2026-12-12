// Canopic jars (honey alabaster with painted hieroglyph panel) + the four god-head lids:
// human (Imsety, liver), baboon (Hapy, lungs), jackal (Duamutef, stomach), falcon (Qebehsenuef, intestines).
// Jar: base at y = 0, rim top at JAR_H, faces +Z. Lid: origin at the flange bottom (sits on y = JAR_H), faces +Z.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { fbm, labelTex, lin, noiseTex } from '../core/tex';
import { rng } from '../core/cam';
import { sweepGeo } from './organs_anatomy';

export const JAR_H = 0.35;
export const MOUTH_R = 0.066;
export type LidKind = 'human' | 'baboon' | 'jackal' | 'falcon';

const PROFILE: [number, number][] = [
  [0, 0], [0.055, 0], [0.064, 0.006], [0.064, 0.016], [0.07, 0.05], [0.088, 0.13], [0.104, 0.21], [0.11, 0.26],
  [0.106, 0.295], [0.094, 0.318], [0.082, 0.33], [0.08, 0.336], [0.084, 0.338], [0.085, 0.346], [0.08, 0.35],
  [0.07, 0.35], [0.066, 0.344], [0.064, 0.3], [0.06, 0.22], [0, 0.215],
];

function glyph(g: CanvasRenderingContext2D, kind: number, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  switch (kind % 7) {
    case 0: // ankh
      g.beginPath(); g.ellipse(0, -28, 13, 17, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(0, -11); g.lineTo(0, 40); g.moveTo(-24, 0); g.lineTo(24, 0); g.stroke(); break;
    case 1: // eye
      g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(0, -24, 32, 0); g.quadraticCurveTo(0, 18, -32, 0); g.stroke();
      g.beginPath(); g.arc(0, -2, 8, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-6, 10); g.lineTo(-10, 34); g.moveTo(10, 8); g.quadraticCurveTo(26, 30, 14, 36); g.stroke(); break;
    case 2: // water
      for (let r = 0; r < 3; r++) { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(-33 + i * 11, -18 + r * 18 + (i % 2 ? -7 : 7)); g.stroke(); } break;
    case 3: // bird
      g.beginPath(); g.ellipse(0, 4, 22, 13, -0.2, 0, 7); g.fill();
      g.beginPath(); g.arc(18, -16, 9, 0, 7); g.fill();
      g.beginPath(); g.moveTo(25, -16); g.lineTo(36, -12); g.moveTo(-6, 16); g.lineTo(-8, 36); g.moveTo(6, 16); g.lineTo(8, 36); g.moveTo(-20, 8); g.lineTo(-38, 20); g.stroke(); break;
    case 4: // reed
      g.beginPath(); g.moveTo(0, 38); g.lineTo(0, -30); g.stroke();
      g.beginPath(); g.ellipse(-8, -14, 8, 24, 0.3, 0, 7); g.fill(); break;
    case 5: // sun disk
      g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill();
      g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke(); break;
    default: // seated figure-ish / loaf
      g.beginPath(); g.moveTo(-30, 20); g.quadraticCurveTo(0, -30, 30, 20); g.closePath(); g.fill(); break;
  }
  g.restore();
}

/** honey alabaster with veins + painted bands + hieroglyph column at u = 0.5 */
function jarTex(seed: number) {
  return labelTex('jar' + seed, 2048, 1024, (g) => {
    const W = 2048, H = 1024;
    const d = fbm(256, seed, 4, 5), d2 = fbm(256, seed + 3, 12, 3);
    const img = g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = d[((y >> 2) & 255) * 256 + ((x >> 3) & 255)];
      const n2 = d2[((y >> 1) & 255) * 256 + ((x >> 2) & 255)];
      const band = 0.5 + 0.5 * Math.sin(y * 0.035 + n * 22);
      const vein = Math.pow(1 - Math.abs(Math.sin(y * 0.02 + n * 30 + n2 * 4)), 14);
      const k = 0.55 + 0.45 * band;
      const r = 196 * k + 30 * n2 - 70 * vein, gg = 150 * k + 22 * n2 - 60 * vein, b = 95 * k + 12 * n2 - 40 * vein;
      img.data.set([r, gg, b, 255], (y * W + x) * 4);
    }
    g.putImageData(img, 0, 0);
    const Y = (h: number) => (1 - h / JAR_H) * H; // jar height -> canvas y
    // painted bands
    const bands: [number, number, string][] = [[0.3, 0.012, '#1d3f86'], [0.287, 0.006, '#a8321e'], [0.279, 0.005, '#1d3f86'], [0.03, 0.01, '#1d3f86'], [0.02, 0.004, '#a8321e']];
    for (const [h, t, c] of bands) { g.fillStyle = c; g.fillRect(0, Y(h + t / 2), W, (t / JAR_H) * H); }
    // glyph column (two columns) centred on u = 0.5
    const top = Y(0.262), bot = Y(0.06), cx = W / 2;
    g.fillStyle = 'rgba(236,214,170,0.55)'; g.fillRect(cx - 190, top, 380, bot - top);
    g.strokeStyle = '#1d3f86'; g.lineWidth = 9;
    for (const x of [cx - 190, cx, cx + 190]) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }
    g.beginPath(); g.moveTo(cx - 190, top); g.lineTo(cx + 190, top); g.moveTo(cx - 190, bot); g.lineTo(cx + 190, bot); g.stroke();
    const r = rng(seed * 13 + 1);
    const cols = ['#14244a', '#a8321e', '#1d3f86', '#14244a'];
    for (let c = 0; c < 2; c++) for (let i = 0; i < 5; i++) {
      const col = cols[Math.floor(r() * cols.length)];
      g.fillStyle = col; g.strokeStyle = col;
      glyph(g, Math.floor(r() * 7), cx - 95 + c * 190, top + 70 + i * ((bot - top - 100) / 4.3), 1.35);
    }
  });
}

export const CanopicJar: React.FC<{ seed?: number }> = ({ seed = 1 }) => {
  const { geo, mat } = useMemo(() => {
    const geo = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 96);
    const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(0.999, p.getY(i) / JAR_H));
    const mat = new THREE.MeshPhysicalMaterial({
      map: jarTex(seed), roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: lin(0.9, 0.6, 0.35),
      bumpMap: noiseTex('jarb', 256, 3, 18, [4, 2], 1.2), bumpScale: 0.25, side: THREE.DoubleSide,
    });
    return { geo, mat };
  }, [seed]);
  return (
    <group>
      <mesh geometry={geo} material={mat} rotation={[0, Math.PI, 0]} castShadow receiveShadow />
      {/* dark interior */}
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.064, 32]} />
        <meshStandardMaterial color="#1a0a05" roughness={1} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ lids
function stripeTex(key: string, vertical: boolean, n: number, c0: string, c1: string) {
  return labelTex('stripe' + key, 512, 512, (g) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? c1 : c0;
      if (vertical) g.fillRect((i * 512) / n, 0, 512 / n + 1, 512); else g.fillRect(0, (i * 512) / n, 512, 512 / n + 1);
    }
  });
}
const paint = (color: string, rough = 0.42, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.35, clearcoatRoughness: 0.25, bumpMap: noiseTex('paintb', 256, 8, 22, [3, 3], 1.1), bumpScale: 0.2, ...extra });

const S = new THREE.SphereGeometry(1, 48, 32);
type MP = { m: THREE.Material; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; g?: THREE.BufferGeometry };
const Parts: React.FC<{ parts: MP[] }> = ({ parts }) => (
  <>{parts.map((x, i) => <mesh key={i} geometry={x.g ?? S} material={x.m} position={x.p} scale={x.s} rotation={x.r ?? [0, 0, 0]} castShadow receiveShadow />)}</>
);

export const Lid: React.FC<{ kind: LidKind }> = ({ kind }) => {
  const parts = useMemo(() => {
    const blue = '#1d3a7a', gold = '#c99a35';
    const stone = paint('#c7a273', 0.45);
    const wigV = new THREE.MeshPhysicalMaterial({ map: stripeTex('wv', true, 28, blue, gold), roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.2 });
    const wigH = new THREE.MeshPhysicalMaterial({ map: stripeTex('wh', false, 10, blue, gold), roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.2 });
    const black = paint('#121010', 0.3), white = paint('#efe6d2', 0.35), goldM = paint(gold, 0.3, { metalness: 0.5 }), red = paint('#a3301e', 0.4);
    const flange = new THREE.CylinderGeometry(0.088, 0.09, 0.016, 64);
    const plug = new THREE.CylinderGeometry(0.063, 0.06, 0.03, 48);
    const bell = new THREE.LatheGeometry([[0.086, 0.014], [0.079, 0.03], [0.066, 0.05], [0.05, 0.065]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
    const cone = new THREE.ConeGeometry(1, 1, 32);
    const base: MP[] = [
      { m: stone, g: flange, p: [0, 0.008, 0], s: [1, 1, 1] },
      { m: stone, g: plug, p: [0, -0.012, 0], s: [1, 1, 1] },
      { m: wigV, g: bell, p: [0, 0, -0.006], s: [1, 1, 1] },
    ];
    const P: MP[] = [];
    const eyes = (y: number, z: number, dx: number, sz = 1, ring?: THREE.Material) => {
      for (const sx of [-1, 1]) {
        if (ring) P.push({ m: ring, p: [sx * dx, y, z - 0.002], s: [0.012 * sz, 0.008 * sz, 0.004], r: [0, sx * 0.35, 0] });
        P.push({ m: white, p: [sx * dx, y, z], s: [0.01 * sz, 0.0058 * sz, 0.004], r: [0, sx * 0.35, 0] });
        P.push({ m: black, p: [sx * dx, y, z + 0.0025], s: [0.0048 * sz, 0.0048 * sz, 0.003] });
        P.push({ m: black, p: [sx * (dx + 0.011 * sz), y - 0.001, z - 0.004], s: [0.008 * sz, 0.0016, 0.002], r: [0, sx * 0.5, sx * -0.15] });
      }
    };
    if (kind === 'human') {
      const skin = paint('#b56c38', 0.45);
      P.push({ m: wigV, p: [0, 0.13, -0.014], s: [0.06, 0.066, 0.056] }); // nemes hood
      for (const sx of [-1, 1]) P.push({ m: wigH, g: new THREE.BoxGeometry(1, 1, 1), p: [sx * 0.046, 0.075, 0.026], s: [0.024, 0.08, 0.014], r: [0.12, 0, sx * -0.12] });
      P.push({ m: skin, p: [0, 0.128, 0.012], s: [0.043, 0.053, 0.045] });
      P.push({ m: wigH, p: [0, 0.165, 0.008], s: [0.05, 0.018, 0.048] }); // brow band
      eyes(0.134, 0.052, 0.017);
      for (const sx of [-1, 1]) P.push({ m: black, p: [sx * 0.017, 0.144, 0.05], s: [0.012, 0.0022, 0.003], r: [0, sx * 0.3, sx * -0.1] });
      P.push({ m: skin, p: [0, 0.12, 0.056], s: [0.0075, 0.013, 0.009] });
      P.push({ m: red, p: [0, 0.1, 0.051], s: [0.012, 0.0045, 0.004] });
      P.push({ m: paint(blue), g: new THREE.CylinderGeometry(0.006, 0.008, 1, 16), p: [0, 0.068, 0.038], s: [1, 0.032, 1], r: [0.2, 0, 0] });
    } else if (kind === 'baboon') {
      const fur = paint('#8c7558', 0.55), dark = paint('#4a362a', 0.4);
      P.push({ m: wigV, p: [0, 0.122, -0.018], s: [0.062, 0.06, 0.052] });
      P.push({ m: fur, p: [0, 0.13, 0.004], s: [0.046, 0.048, 0.044] });
      P.push({ m: fur, p: [0, 0.145, 0.032], s: [0.04, 0.011, 0.016] }); // brow ridge
      P.push({ m: dark, p: [0, 0.112, 0.048], s: [0.025, 0.021, 0.033], r: [0.25, 0, 0] }); // muzzle
      for (const sx of [-1, 1]) {
        P.push({ m: black, p: [sx * 0.008, 0.118, 0.079], s: [0.0045, 0.0035, 0.003] });
        P.push({ m: fur, p: [sx * 0.046, 0.138, -0.002], s: [0.006, 0.014, 0.011] });
      }
      P.push({ m: black, p: [0, 0.099, 0.07], s: [0.014, 0.0025, 0.004], r: [0.3, 0, 0] });
      eyes(0.136, 0.04, 0.016, 0.85);
    } else if (kind === 'jackal') {
      P.push({ m: wigV, p: [0, 0.12, -0.02], s: [0.058, 0.058, 0.05] });
      P.push({ m: black, p: [0, 0.13, 0.0], s: [0.04, 0.042, 0.043] });
      P.push({ m: black, g: cone, p: [0, 0.118, 0.058], s: [0.022, 0.07, 0.018], r: [Math.PI / 2 + 0.12, 0, 0] }); // snout
      P.push({ m: black, p: [0, 0.113, 0.093], s: [0.007, 0.006, 0.006] });
      for (const sx of [-1, 1]) {
        P.push({ m: black, g: cone, p: [sx * 0.022, 0.19, -0.006], s: [0.017, 0.065, 0.008], r: [-0.1, 0, sx * -0.22] });
        P.push({ m: goldM, g: cone, p: [sx * 0.022, 0.185, -0.0015], s: [0.009, 0.045, 0.004], r: [-0.1, 0, sx * -0.22] });
      }
      eyes(0.14, 0.036, 0.018, 0.8, goldM);
      P.push({ m: goldM, g: new THREE.TorusGeometry(0.046, 0.006, 12, 48), p: [0, 0.094, 0.0], s: [1, 1, 1], r: [Math.PI / 2, 0, 0] });
    } else {
      const feather = paint('#b0813a', 0.45), cap = paint('#26304a', 0.4), beak = paint('#e0b040', 0.3);
      P.push({ m: wigV, p: [0, 0.12, -0.018], s: [0.06, 0.058, 0.052] });
      P.push({ m: feather, p: [0, 0.13, 0.004], s: [0.045, 0.046, 0.046] });
      P.push({ m: cap, p: [0, 0.145, -0.002], s: [0.047, 0.036, 0.046] }); // dark crown
      const bc = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.126, 0.03), new THREE.Vector3(0, 0.13, 0.075), new THREE.Vector3(0, 0.1, 0.078));
      P.push({ m: beak, g: sweepGeo(bc, 30, 20, (t) => 0.016 * Math.pow(1 - t, 0.8) + 0.0015), p: [0, 0, 0], s: [1, 1, 1] });
      P.push({ m: black, p: [0, 0.101, 0.077], s: [0.004, 0.006, 0.004] });
      for (const sx of [-1, 1]) {
        P.push({ m: beak, p: [sx * 0.026, 0.137, 0.033], s: [0.012, 0.012, 0.006], r: [0, sx * 0.55, 0] });
        P.push({ m: black, p: [sx * 0.027, 0.137, 0.037], s: [0.0075, 0.0075, 0.004], r: [0, sx * 0.55, 0] });
        P.push({ m: cap, p: [sx * 0.027, 0.112, 0.033], s: [0.005, 0.018, 0.004], r: [0, sx * 0.55, sx * 0.15] }); // malar stripe
      }
    }
    return { base, P };
  }, [kind]);
  return <group><Parts parts={parts.base} /><group position={[0, -0.07, 0]} scale={1.45}><Parts parts={parts.P} /></group></group>;
};
