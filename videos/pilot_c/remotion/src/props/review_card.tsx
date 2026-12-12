// Floating review UI in 3D space: rounded white card with a soft drop shadow, 5 stars (only the first is a real gold
// 3D star), quote + signature, and (S10) an owner-response row with a typing bubble whose three dots pulse forever.
// The card is built in its own local plane (x right, y up, facing +Z), 1 unit = 1 m. Pure function of its props.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { labelTex, lin } from '../core/tex';

export const CARD = { w: 0.36, h: 0.215, d: 0.008, r: 0.018 };
const PX = 1024; // canvas width for the card face
const CH = Math.round(PX * CARD.h / CARD.w);
const toM = (px: number) => (px / PX) * CARD.w;

// star centres on the canvas (px)
const STAR_Y = 250, STAR_X0 = 92, STAR_DX = 100, STAR_R = 40;

function starPath(g: CanvasRenderingContext2D, cx: number, cy: number, R: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}
function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

const FONT = 'Segoe UI, Arial, sans-serif';

function baseTex() {
  return labelTex('review_base', PX, CH, (g) => {
    g.clearRect(0, 0, PX, CH);
    // avatar: little wrapped mummy head
    g.save(); g.beginPath(); g.arc(92, 96, 50, 0, 7); g.clip();
    g.fillStyle = '#c9a877'; g.fillRect(40, 44, 110, 110);
    g.strokeStyle = '#8a6a3e'; g.lineWidth = 5;
    for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(30, 52 + i * 14); g.lineTo(160, 46 + i * 14 + (i % 2 ? 8 : -4)); g.stroke(); }
    g.fillStyle = '#3a2a18'; g.fillRect(70, 88, 14, 7); g.fillRect(102, 88, 14, 7);
    g.restore();
    g.fillStyle = '#0d0f12'; g.font = `700 60px ${FONT}`; g.textAlign = 'left'; g.fillText('Norm', 166, 94);
    g.fillStyle = '#2a2e34'; g.font = `500 38px ${FONT}`; g.fillText('Accounts · 1 review', 166, 142);
    g.textAlign = 'right'; g.fillStyle = '#33373d'; g.font = `500 36px ${FONT}`; g.fillText('70 days ago', PX - 56, 94);
    // grey stars
    for (let i = 0; i < 5; i++) {
      starPath(g, STAR_X0 + i * STAR_DX, STAR_Y, STAR_R, STAR_R * 0.45);
      g.fillStyle = '#c4c7cc'; g.fill();
    }
    g.textAlign = 'left'; g.fillStyle = '#33373d'; g.font = `600 36px ${FONT}`; g.fillText('Embalming Hall, Thebes', STAR_X0 + 4 * STAR_DX + 64, STAR_Y + 13);
    // divider
    g.fillStyle = '#e7e8eb'; g.fillRect(56, 312, PX - 112, 3);
  });
}
function quoteTex() {
  return labelTex('review_quote', PX, CH, (g) => {
    g.clearRect(0, 0, PX, CH);
    g.fillStyle = '#08090b'; g.font = `800 80px ${FONT}`; g.textAlign = 'left';
    g.fillText('“Would not die', 52, 408); g.fillText('here again.”', 52, 496);
  });
}
function signTex() {
  return labelTex('review_sign', PX, CH, (g) => {
    g.clearRect(0, 0, PX, CH);
    g.fillStyle = '#30343a'; g.font = `italic 600 46px ${FONT}`; g.textAlign = 'right';
    g.fillText('– Norm, Accounts', PX - 56, 570);
  });
}
function shadowTex() {
  return labelTex('review_shadow', 512, 360, (g) => {
    g.clearRect(0, 0, 512, 360);
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 360);
    (g as any).filter = 'blur(24px)';
    g.fillStyle = '#fff'; rrect(g, 84, 84, 344, 192, 30); g.fill();
  });
}

// reply row (S10)
const RW = 0.3, RH = 0.074;
const RPX = 1024, RPY = Math.round(RPX * RH / RW);
function replyTex() {
  return labelTex('review_reply', RPX, RPY, (g) => {
    g.clearRect(0, 0, RPX, RPY);
    g.fillStyle = '#1c1f24'; g.font = `700 54px ${FONT}`; g.textAlign = 'left';
    g.fillText('Response from owner:', 52, 100);
    g.fillStyle = '#33373d'; g.font = `600 40px ${FONT}`; g.fillText('Egypt (owner)', 52, 170);
  });
}

// auto-reply typed into the owner row, then backspaced (S10 gag). One cached texture per visible length.
function autoTex(txt: string, cursor: boolean) {
  return labelTex('review_auto_' + txt.length + (cursor ? 'c' : ''), RPX, RPY, (g) => {
    g.clearRect(0, 0, RPX, RPY);
    g.fillStyle = '#2a63c9'; g.font = `italic 700 50px ${FONT}`; g.textAlign = 'left';
    g.fillText(txt, 52, 228);
    if (cursor) { const w = g.measureText(txt).width; g.fillRect(52 + w + 6, 188, 6, 50); }
  });
}

function starGeo(R: number, r: number, depth: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    i ? s.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : s.moveTo(rr * Math.cos(a), rr * Math.sin(a));
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.6, bevelSize: R * 0.08, bevelSegments: 3 });
  g.center();
  return g;
}

export type ReviewProps = {
  /** card pop scale (0 = hidden, overshoot allowed) */
  pop: number;
  /** gold star scale 0..1+ */
  star: number;
  /** quote opacity / slide 0..1 */
  quote: number;
  /** signature 0..1 */
  sign: number;
  /** extra glow on the gold star (ding) 0..1 */
  starGlow?: number;
  /** owner response row 0..1 (S10) */
  reply?: number;
  /** local frame for the typing dots */
  frame?: number;
  /** auto-reply text currently visible under the owner name ('' = typing dots) */
  autoText?: string;
};

export const ReviewCard: React.FC<ReviewProps> = ({ pop, star, quote, sign, starGlow = 0, reply = 0, frame = 0, autoText = '' }) => {
  const t = useMemo(() => ({ base: baseTex(), quote: quoteTex(), sign: signTex(), shadow: shadowTex(), reply: replyTex() }), []);
  const cardGeo = useMemo(() => new RoundedBoxGeometry(CARD.w, CARD.h, CARD.d, 5, CARD.r), []);
  const cardMat = useMemo(() => new THREE.MeshStandardMaterial({ color: lin(0.7, 0.7, 0.69), roughness: 0.6, emissive: lin(0.42, 0.42, 0.415), emissiveIntensity: 1 }), []);
  const replyGeo = useMemo(() => new RoundedBoxGeometry(RW, RH, 0.006, 5, 0.014), []);
  const replyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: lin(0.6, 0.63, 0.65), roughness: 0.6, emissive: lin(0.3, 0.32, 0.34), emissiveIntensity: 1 }), []);
  const bubbleGeo = useMemo(() => new RoundedBoxGeometry(0.062, 0.03, 0.006, 5, 0.0145), []);
  const sGeo = useMemo(() => starGeo(toM(STAR_R) * 1.2, toM(STAR_R) * 0.54, 0.0035), []);
  const sMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: lin(0.62, 0.24, 0.0), metalness: 0.3, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: lin(0.5, 0.15, 0.0) }), []);
  sMat.emissiveIntensity = 0.25 + 0.5 * starGlow;
  const face = CARD.d / 2 + 0.0006;
  const sx = -CARD.w / 2 + toM(STAR_X0), sy = CARD.h / 2 - (STAR_Y / CH) * CARD.h;
  const q = Math.max(0, Math.min(1, quote)), sg = Math.max(0, Math.min(1, sign)), rp = Math.max(0, Math.min(1, reply));
  const ry = -CARD.h / 2 - 0.012 - RH / 2;
  return (
    <group scale={Math.max(0.0001, pop)}>
      {/* soft drop shadow, a UI-style blur behind and below */}
      <mesh position={[0.01, -0.03 - (rp > 0 ? (RH + 0.012) * 0.5 * rp : 0), -0.012]} scale={[1, 1 + rp * 0.55, 1]} renderOrder={-1}>
        <planeGeometry args={[CARD.w * 1.45, CARD.h * 1.75]} />
        <meshBasicMaterial color="#000" alphaMap={t.shadow} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={cardGeo} material={cardMat} />
      <mesh position={[0, 0, face]}>
        <planeGeometry args={[CARD.w, CARD.h]} />
        <meshBasicMaterial map={t.base} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.006 * (1 - q), face + 0.0002]}>
        <planeGeometry args={[CARD.w, CARD.h]} />
        <meshBasicMaterial map={t.quote} transparent opacity={q} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, face + 0.0003]}>
        <planeGeometry args={[CARD.w, CARD.h]} />
        <meshBasicMaterial map={t.sign} transparent opacity={sg} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* the one gold star */}
      <mesh geometry={sGeo} material={sMat} position={[sx, sy, face + 0.003]} scale={Math.max(0.0001, star)} rotation={[0, (1 - Math.min(1, star)) * 2.5, 0]} />
      {/* owner response row + typing bubble */}
      {rp > 0.001 && (
        <group position={[-CARD.w / 2 + RW / 2 + 0.03, ry + (1 - rp) * 0.03, 0]} scale={[1, Math.max(0.001, rp), 1]}>
          <mesh geometry={replyGeo} material={replyMat} />
          <mesh position={[0, 0, 0.0036]}>
            <planeGeometry args={[RW, RH]} />
            <meshBasicMaterial map={t.reply} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          {autoText !== '' && (
            <mesh position={[0, 0, 0.0042]}>
              <planeGeometry args={[RW, RH]} />
              <meshBasicMaterial map={autoTex(autoText, Math.floor(frame / 6) % 2 === 0)} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          <group position={[RW / 2 - 0.05, -0.006, 0.004]} visible={autoText === ''}>
            <mesh geometry={bubbleGeo}>
              <meshStandardMaterial color={lin(0.95, 0.95, 0.95)} emissive={lin(0.75, 0.76, 0.78)} roughness={0.5} />
            </mesh>
            {[0, 1, 2].map((i) => {
              // classic typing indicator: each dot rises + brightens in turn, 18-frame cycle (never resolves)
              const ph = ((frame / 18 - i * 0.18) % 1 + 1) % 1;
              const b = Math.max(0, Math.sin(ph * Math.PI * 2)) ** 1.5;
              return (
                <mesh key={i} position={[(i - 1) * 0.0155, 0.004 * b, 0.0045]} scale={0.85 + 0.3 * b}>
                  <sphereGeometry args={[0.0042, 20, 14]} />
                  <meshBasicMaterial color={lin(0.25 + 0.3 * (1 - b), 0.27 + 0.3 * (1 - b), 0.3 + 0.3 * (1 - b))} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        </group>
      )}
    </group>
  );
};
