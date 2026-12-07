// faces2.ts — expression catalog v2 (animation/analysis/characters.md). All sizes are fractions of head width W,
// measured on 30 reference heads. No nose, no ears, no catchlights, blush only as a rare option.
// Use inside toon.ts after the head fill: face2(p, cx, cy, W, "smirk", { look: 0.08 }). cy = head centre.
import { Pen, INK } from "../bridge/toon";

type P2 = [number, number];
export type Expr2 = "deadpan" | "smirk" | "stern" | "shock" | "worried" | "happy" | "grin" | "calm" | "cool" | "sweat";
export type FaceOpts = { look?: number; blink?: boolean; ink?: string; skeptic?: boolean; blush?: boolean };

/** v1-v5 style: cool plum ink 5.5 % W. v6/v7 "cozy" style: warm brown ink 8-10 % W, hair #5a3a26. */
export const INK_STYLES = { plum: { ink: "#241726", w: 0.055 }, warm: { ink: "#3e2934", w: 0.09, hair: "#5a3a26" } } as const;

// brow tilt sign: (+left, -right) = inner LOW / outer high (stern); (-left, +right) = inner HIGH (worried).
const brow = (p: Pen, x: number, y: number, len: number, th: number, tilt: number, col: string, bend = 0.06) => {
  // tapered, slightly curved brow: thick inner end 1.0 -> 0.6 outer
  const pts: P2[] = [], n = 10, dir = Math.sign(len) || 1, L = Math.abs(len);
  for (let i = 0; i <= n; i++) {
    const u = i / n, px = x + dir * L * u, py = y + Math.tan(tilt) * L * u * dir - Math.sin(Math.PI * u) * bend * L;
    pts.push([px, py]);
  }
  const g = p.g; g.lineCap = "round";
  for (let i = 0; i < n; i++) p.stroke([pts[i], pts[i + 1]], th * (1 - 0.4 * (i / n)), col);
};

export const face2 = (p: Pen, cx: number, cy: number, W: number, e: Expr2, o: FaceOpts = {}) => {
  const ink = o.ink ?? INK, lk = (o.look ?? 0) * W, ex = 0.14 * W; // eye spacing 0.28 W centre-centre
  const L: P2 = [cx - ex + lk, cy], R: P2 = [cx + ex + lk, cy];
  const by = cy - 0.19 * W, bl = 0.2 * W, bt = 0.045 * W, my = cy + 0.24 * W;
  const dotEyes = (h = 0.09) => { for (const [x, y] of [L, R]) p.ell(x, y, 0.035 * W, h * W / 2, ink, 0); };
  const dashEyes = (w = 0.16) => { for (const [x, y] of [L, R]) p.stroke([[x - w * W / 2, y], [x + w * W / 2, y]], 0.03 * W, ink); };
  const lidEyes = () => { for (const [x, y] of [L, R]) { p.ell(x, y + 0.01 * W, 0.075 * W, 0.075 * W, "#ffffff", 0.018 * W, 0, 180); p.dot(x + 0.01 * W, y + 0.035 * W, 0.028 * W, ink); p.stroke([[x - 0.085 * W, y + 0.01 * W], [x + 0.085 * W, y + 0.01 * W]], 0.03 * W, ink); } };
  const brows = (tiltL: number, tiltR: number, dy = 0) => {
    brow(p, L[0] + 0.1 * W, by + dy - (o.skeptic ? 0.04 * W : 0), -bl, bt, tiltL, ink);
    brow(p, R[0] - 0.1 * W, by + dy, bl, bt, tiltR, ink);
  };
  const tick = (len = 0.09, tilt = 0) => p.stroke([[cx + lk - len * W / 2, my + tilt * W], [cx + lk + len * W / 2, my - tilt * W]], 0.028 * W, ink);
  const smirkM = () => p.arc(cx + lk + 0.03 * W, my - 0.05 * W, 0.07 * W, 0.05 * W, 20, 150, 0.028 * W, ink);
  const teeth = (w = 0.34, h = 0.12) => {
    const x0 = cx + lk - w * W / 2, y0 = my - h * W / 2, pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([cx + lk - Math.cos(a) * w * W / 2, y0 + Math.sin(a) * h * W * 1.3]); }
    p.poly(pts, "#ffffff", 0.022 * W);
    for (let i = 1; i < 5; i++) p.stroke([[x0 + (w * W * i) / 5, y0 + 0.01 * W], [x0 + (w * W * i) / 5, y0 + h * W * (i === 1 || i === 4 ? 0.9 : 1.2)]], 0.014 * W, ink);
    p.stroke([[x0 + 0.02 * W, y0 + h * W * 0.55], [x0 + w * W - 0.02 * W, y0 + h * W * 0.55]], 0.014 * W, ink);
  };
  if (o.blink && e !== "calm" && e !== "cool") { dashEyes(0.14); brows(0.05, -0.05); tick(); return; }
  switch (e) {
    case "deadpan": lidEyes(); brows(0.04, -0.04, 0.02 * W); tick(); break;
    case "smirk": dotEyes(); brow(p, L[0] + 0.1 * W, by + 0.02 * W, -bl, bt, -0.1, ink); brow(p, R[0] - 0.1 * W, by - 0.04 * W, bl, bt, -0.25, ink); smirkM(); break;
    case "stern": dotEyes(0.07); brows(0.45, -0.45, 0.04 * W); p.arc(cx + lk, my + 0.05 * W, 0.07 * W, 0.04 * W, 200, 340, 0.028 * W, ink); break;
    case "shock": for (const [x, y] of [L, R]) { p.ell(x, y, 0.12 * W, 0.12 * W, "#ffffff", 0.02 * W); p.dot(x, y, 0.025 * W, ink); }
      brows(0.25, -0.25, -0.08 * W); p.ell(cx + lk, my + 0.02 * W, 0.05 * W, 0.07 * W, "#5a1e28", 0.022 * W); break;
    case "worried": dotEyes(0.07); brows(-0.4, 0.4); p.arc(cx + lk, my + 0.06 * W, 0.08 * W, 0.04 * W, 200, 340, 0.028 * W, ink); break;
    case "happy": for (const [x, y] of [L, R]) p.arc(x, y + 0.02 * W, 0.07 * W, 0.06 * W, 180, 360, 0.03 * W, ink);
      brows(0.1, -0.1, -0.02 * W); teeth(0.3, 0.1); break;
    case "grin": dotEyes(); brows(0.12, -0.12, -0.03 * W); teeth(0.36, 0.12); break;
    case "calm": for (const [x, y] of [L, R]) p.arc(x, y, 0.07 * W, 0.05 * W, 0, 180, 0.03 * W, ink); brows(0.05, -0.05); p.ell(cx + lk, my, 0.02 * W, 0.03 * W, ink, 0); break;
    case "cool": { const g = 0.55 * W, h = 0.16 * W, y = cy - 0.01 * W; const pts: P2[] = [];
      for (const [x0, y0, a0] of [[cx + lk + g / 2 - 0.05 * W, y + 0.02 * W, -90], [cx + lk + g / 2 - 0.08 * W, y + h - 0.08 * W, 0], [cx + lk - g / 2 + 0.08 * W, y + h - 0.08 * W, 90], [cx + lk - g / 2 + 0.05 * W, y + 0.02 * W, 180]] as const)
        for (let i = 0; i <= 6; i++) { const a = ((a0 + (90 * i) / 6) * Math.PI) / 180; pts.push([x0 + 0.06 * W * Math.cos(a), y0 + 0.06 * W * Math.sin(a)]); }
      p.poly(pts, "#141121", 0.02 * W); smirkM(); break; }
    case "sweat": lidEyes(); brows(-0.3, 0.3); tick(0.08, 0.01); break;
  }
  if (o.blush) for (const [x] of [L, R]) p.ell(x, my - 0.06 * W, 0.06 * W, 0.03 * W, "rgba(240,110,120,0.35)", 0);
};

/** hat / hair cast shadow on the forehead: -15..-35 % (measured), replaces flat side shading on heads under a brim. */
export const hatShadow = (p: Pen, head: P2[], brimY: number, depth = 0.28, k = 0.25) => {
  let y0 = Infinity, y1 = -Infinity; for (const [, y] of head) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  p.clip(head, () => { p.g.fillStyle = `rgba(60,30,40,${k})`; p.g.fillRect(-1e4, brimY, 2e4, (y1 - y0) * depth); });
};
