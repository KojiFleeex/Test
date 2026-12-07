// fx2.ts — effect library v2, measured from 7 reference shorts (animation/analysis/effects.md).
// Same conventions as toon.ts fx*: draw on a square design canvas with a Pen, t = (frame - f0) / durationFrames in 0..1.
// Place them in cast.ts as Fx cards (NOINK layer) or draw them in a screen-space overlay (Overlay2D.tsx).
// Timing table (frames @30 fps) lives in FX_TIMING so story.ts can schedule them on words (start 0-3 f before the word).
import { Pen, INK } from "../bridge/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** easeOutBack: 0 -> ~1.2 overshoot -> 1 (the measured "pop") */
export const popK = (u: number, s = 1.9) => { const x = clamp01(u) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
export const easeOut3 = (u: number) => 1 - (1 - clamp01(u)) ** 3;
/** deterministic random (Remotion renders frames out of order: never use Math.random) */
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** measured durations (frames) and word lead (frames before the trigger word) */
export const FX_TIMING = {
  dissolve: { dur: 8, lead: 0 }, // linear, both shots keep moving
  sweat: { dur: 30, lead: 2 }, // pop 5 f, then slides down + fades
  speedlines: { dur: 10, lead: 0 }, // reseed every 2 f
  puff: { dur: 20, lead: 1 },
  angerSteam: { dur: 24, lead: 4 },
  rings: { dur: 12, lead: 0 }, // 3 arcs, 4 f apart
  sparks: { dur: 14, lead: 0 },
  boomToon: { dur: 40, lead: 0 }, // + shake 4 px decaying over 10 f
  splashCrown: { dur: 35, lead: 0 },
  zzz: { dur: 30, lead: 0 }, // loops
  godRays: { dur: 12, lead: 0 }, // fade-in, then hold
  flashWhite: { dur: 3, lead: 0 }, // before the big payoff only
  sign: { dur: 45, lead: 6 }, // readable prop held 30-60 f, slow push 0.1 %/f
  infographic: { dur: 84, lead: 0 }, // one move only, dissolve in/out
} as const;

// ---------------- A: in every video ----------------

/** A2 sweat drop(s) next to a head, 300 x 300 canvas, drop ~ 0.09 x 0.13 head width. */
export const fxSweat = (p: Pen, t: number, two = true) => {
  const drop = (cx: number, cy: number, u: number) => {
    if (u <= 0) return;
    const s = 0.9 * popK(u * 6), dy = 60 * clamp01((u - 0.17) / 0.83), a = 1 - clamp01((u - 0.6) / 0.4);
    p.g.save(); p.g.globalAlpha = a;
    const w = 34 * s, h = 52 * s, y = cy + dy;
    const pts: P2[] = [[cx, y - h]];
    for (let i = 0; i <= 20; i++) { const b = rad(-20 + (220 * i) / 20); pts.push([cx + w * Math.cos(b), y + w * 0.25 + w * Math.sin(b)]); }
    p.poly(pts, "#bfe3f5", 6);
    p.dot(cx - w * 0.35, y - w * 0.05, w * 0.18, "#ffffff");
    p.g.restore();
  };
  drop(190, 90, t);
  if (two) drop(110, 120, t - 4 / 30);
};

/** A3 flickering speed lines toward the frame centre; draw full-frame (w x h screen canvas). Centre stays clear. */
export const fxSpeedlines = (g: CanvasRenderingContext2D, w: number, h: number, frame: number, alpha = 0.85, n = 22) => {
  const seed = Math.floor(frame / 2), cx = w / 2, cy = h * 0.45, clear = 0.45 * h * 0.5;
  g.save(); g.fillStyle = `rgba(255,255,255,${alpha})`;
  for (let i = 0; i < n; i++) {
    const a = rad((360 * (i + rnd(seed * 31 + i))) / n), R = Math.hypot(w, h) * 0.6;
    const len = (0.25 + 0.15 * rnd(seed * 7 + i)) * R * 1.4, th = (1 + 2 * rnd(seed * 13 + i)) * (w / 480) * 2.2;
    const r0 = Math.max(clear, R - len), x0 = cx + Math.cos(a) * R, y0 = cy + Math.sin(a) * R;
    const x1 = cx + Math.cos(a) * r0, y1 = cy + Math.sin(a) * r0, nx = -Math.sin(a) * th, ny = Math.cos(a) * th;
    g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1, y1); g.lineTo(x0 - nx, y0 - ny); g.closePath(); g.fill();
  }
  g.restore();
};

/** A4 smoke / dust / steam puff, 400 x 400 canvas. tone: day dust, sunset, night; inked=true for cartoon steam. */
export const PUFF_TONES = { dust: "#efe3c4", sunset: "#fcb783", night: "#6a7aa0", steam: "#ffffff", boom: "#d8d6fa" } as const;
export const fxPuff2 = (p: Pen, t: number, tone: keyof typeof PUFF_TONES = "dust", inked = false, seed = 1) => {
  const col = PUFF_TONES[tone], s = 0.4 + 0.8 * easeOut3(t), a = inked ? 1 - clamp01((t - 0.75) / 0.25) : 0.45 * (1 - clamp01((t - 0.5) / 0.5));
  p.g.save(); p.g.globalAlpha = a;
  const n = 5 + Math.floor(rnd(seed) * 3);
  for (let i = 0; i < n; i++) {
    const ang = rad((360 * i) / n + 40 * rnd(seed + i)), d = 70 * s * (0.6 + 0.4 * rnd(seed * 3 + i)), r = (55 + 25 * rnd(seed * 5 + i)) * s;
    p.ell(200 + d * Math.cos(ang), 230 - 40 * t + d * 0.7 * Math.sin(ang), r, r * 0.9, col, inked ? 7 : 0);
  }
  if (inked) p.ell(200, 230 - 40 * t, 70 * s, 62 * s, col, 0); // hide inner ink joins
  p.g.restore();
};

/** A5 additive halo for lamps / windows / neon; draw on a screen canvas with globalCompositeOperation "lighter". */
export const fxGlow = (g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, frame = 0, pulse = true) => {
  const k = pulse ? 1 + 0.08 * Math.sin((2 * Math.PI * frame) / 90) : 1, R = r * k;
  const gr = g.createRadialGradient(x, y, 0, x, y, R);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.18, col); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.55; g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill(); g.restore();
};

// ---------------- B: payoffs / hits ----------------

/** B4 sparks: star flash f0-2, then 14 gravity streaks; 500 x 500 canvas. */
export const fxSparks = (p: Pen, t: number, seed = 3) => {
  const f = t * 14, c = 250;
  if (f < 3) { const k = f < 1 ? f : 1 - 0.4 * (f - 1) / 2; star(p, c, c, 90 * k, 30 * k, 8, "#fff6c8"); }
  const g = p.g; g.save(); g.lineCap = "round"; g.strokeStyle = "#ffd35a"; g.globalAlpha = 1 - clamp01((f - 8) / 6);
  for (let i = 0; i < 14; i++) {
    const a = rad(-170 + 160 * rnd(seed + i)), v = 9 + 9 * rnd(seed * 2 + i);
    const x = c + Math.cos(a) * v * f * 2.2, y = c + Math.sin(a) * v * f * 2.2 + 0.4 * 2.2 * f * f * 2;
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 0.8 * f * 2;
    g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx * 3, y - vy * 3); g.stroke();
  }
  g.restore();
};

const star = (p: Pen, cx: number, cy: number, ro: number, ri: number, n: number, fill: string, ol = 7) => {
  if (ro <= 0.5) return;
  const pts: P2[] = [];
  for (let k = 0; k < 2 * n; k++) { const r = k % 2 ? ri : ro, b = rad((k * 180) / n - 90); pts.push([cx + r * Math.cos(b), cy + r * Math.sin(b)]); }
  p.poly(pts, fill, ol);
};

/** B2 flat inked cartoon explosion, 800 x 800 canvas, 40 frames (+ camera shake 4 px over 10 f in story.ts). */
export const fxBoomToon = (p: Pen, t: number) => {
  const f = t * 40, c = 400;
  // f0-6 three smoke puffs
  for (let i = 0; i < 3; i++) {
    const u = clamp01((f - i * 2) / 12), r = 110 * popK(u) * (1 + 0.15 * clamp01((f - 14) / 26));
    if (u > 0) p.ell(c + (i - 1) * 140, c + 120 - 20 * i % 2, r, r * 0.85, "#d8d6fa", 8);
  }
  // f10 jagged star
  if (f >= 10 && f < 22) star(p, c, c + 40, 330 * popK((f - 10) / 3), 150 * popK((f - 10) / 3), 8, "#ffe9a0", 9);
  // f12-16 fireball blobs
  const fb = clamp01((f - 12) / 4);
  if (fb > 0 && f < 36) {
    const k = popK(fb) * (1 - 0.3 * clamp01((f - 26) / 10));
    p.ell(c - 70, c + 40, 150 * k, 130 * k, "#e8742c", 9);
    p.ell(c + 80, c + 10, 140 * k, 125 * k, "#f4a03e", 9);
    p.ell(c, c - 50, 135 * k, 120 * k, "#f4a03e", 9);
    p.ell(c + 10, c - 20, 70 * k, 60 * k, "#ffd24a", 0);
  }
  // f14+ rising white smoke column
  const sc = clamp01((f - 14) / 20);
  if (sc > 0) for (let i = 0; i < 4; i++) p.ell(c + 30 * Math.sin(i * 2.1), c - 120 - 70 * i * sc - 80 * sc, 90 - 12 * i, 75 - 10 * i, "#f4f4fb", 8);
};

/** C3 sound / impact rings: three arcs (130°), 4 frames apart, 600 x 600 canvas. dir = canvas angle they open toward. */
export const fxRings = (p: Pen, t: number, dir = -90, col = "#ffffff") => {
  const f = t * 20;
  for (let k = 0; k < 3; k++) {
    const u = clamp01((f - 4 * k) / 12);
    if (u <= 0 || u >= 1) continue;
    const r = 300 * (0.3 + 0.9 * easeOut3(u));
    p.g.save(); p.g.globalAlpha = 0.8 * (1 - u);
    p.arc(300, 300 + 120, r, r * 0.55, dir - 65, dir + 65, 9, col);
    p.g.restore();
  }
};

/** C4 rising Zzz (loops), 300 x 400 canvas. */
export const fxZzz = (p: Pen, t: number) => {
  const g = p.g;
  for (let i = 0; i < 4; i++) {
    const u = ((t + i * 8 / 30) % 1), s = [1, 0.75, 0.55, 0.4][i] * 110;
    g.save(); g.globalAlpha = Math.sin(Math.PI * u);
    g.translate(110 + 30 * i, 330 - 160 * u); g.rotate(rad(10 * Math.sin(i + 6 * u)));
    g.font = `900 ${s}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.lineJoin = "round";
    g.lineWidth = 10; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#e9e9ff"; g.fillText("Z", 0, 0);
    g.restore();
  }
};

/** C1 anger: purple fill rising chin -> crown inside a head contour (pass the head points), then steam puffs via fxPuff2(..., "steam", true). */
export const fxAngerFill = (p: Pen, head: P2[], t: number, col = "#8a3fd0") => {
  let y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
  for (const [x, y] of head) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const u = clamp01(t * 24 / 10), lvl = y1 - (y1 - y0) * (u * u * (3 - 2 * u));
  p.clip(head, () => {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24; pts.push([x, lvl + 6 * Math.sin(i * 0.9 + t * 20)]); }
    p.poly([...pts, [x1, y1 + 10], [x0, y1 + 10]], col, 0);
  });
};

/** C7 rain streaks over the whole screen (storm only), screen canvas. */
export const fxRain = (g: CanvasRenderingContext2D, w: number, h: number, frame: number, n = 60) => {
  g.save(); g.strokeStyle = "rgba(207,224,255,0.4)"; g.lineWidth = Math.max(1, w / 480);
  const a = rad(70), sp = 10 * (w / 480), L = 18 * (w / 480);
  for (let i = 0; i < n; i++) {
    const x = (rnd(i) * w * 1.3 + frame * sp * Math.cos(a)) % (w * 1.3) - w * 0.15, y = (rnd(i + 99) * h + frame * sp * Math.sin(a) * 1.4) % h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * Math.cos(a), y - L * Math.sin(a)); g.stroke();
  }
  g.restore();
};

/** C5 god rays: 3 soft additive bands, screen canvas. night #adaffa, day #ffe6a0; fade-in 12 f. */
export const fxGodRays = (g: CanvasRenderingContext2D, w: number, h: number, t: number, col = "#adaffa", angle = 30, alpha = 0.45, drift = 0) => {
  const a = alpha * clamp01(t);
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    const bw = w * (0.08 + 0.03 * i), x = w * (0.2 + 0.28 * i) + drift;
    g.save(); g.translate(x, -h * 0.05); g.rotate(rad(-angle));
    const gr = g.createLinearGradient(-bw, 0, bw, 0);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a * (0.8 - 0.15 * i); g.fillStyle = gr; g.fillRect(-bw, 0, 2 * bw, h * 1.3);
    g.restore();
  }
  g.restore();
};

// ---------------- D: diegetic text props ----------------

/** D1 readable sign / label prop, 800 x 500 canvas -> CanvasTexture on a quad in the world (unlit material!).
 *  Bold sans, high contrast, optional small second line (e.g. a translation), tape corners. Hold 30-60 f, push 0.1 %/f. */
export const makeSign = (g: CanvasRenderingContext2D, text: string, sub = "", o: { bg?: string; fg?: string; tape?: boolean; w?: number; h?: number } = {}) => {
  const W = o.w ?? 800, H = o.h ?? 500, bg = o.bg ?? "#f6efdc", fg = o.fg ?? "#1d1a22";
  g.save();
  g.fillStyle = INK; roundRect(g, 10, 10, W - 20, H - 20, 26); g.fill();
  g.fillStyle = bg; roundRect(g, 26, 26, W - 52, H - 52, 16); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let size = sub ? H * 0.34 : H * 0.42;
  g.font = `900 ${size}px Arial Black, Arial, sans-serif`;
  while (g.measureText(text).width > W * 0.82 && size > 20) { size *= 0.92; g.font = `900 ${size}px Arial Black, Arial, sans-serif`; }
  g.fillText(text, W / 2, sub ? H * 0.42 : H / 2);
  if (sub) { g.font = `700 ${H * 0.13}px Arial, sans-serif`; g.globalAlpha = 0.75; g.fillText(sub, W / 2, H * 0.74); g.globalAlpha = 1; }
  if (o.tape ?? true) for (const [x, y, r] of [[40, 40, -35], [W - 40, 40, 35]] as const) {
    g.save(); g.translate(x, y); g.rotate(rad(r)); g.fillStyle = "rgba(240,230,190,0.85)"; g.fillRect(-60, -18, 120, 36); g.restore();
  }
  g.restore();
};

const roundRect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};

/** Warm practical light for night shots (QA_v2 gap 1): hanging/standing lantern card, 300 x 500 canvas.
 *  Pair it with an Overlay2D `glow` cue (col "rgba(255,190,90,0.9)", r ~ 0.6 x lantern height on screen) and a
 *  bloom-friendly emissive card. 2 of 3 night shots should carry one warm practical against the blue. */
export const fxLantern = (p: Pen, lit = 1, hanging = true) => {
  const brass = "#c8902e", glass = lit > 0 ? "#ffd27a" : "#9a8a6a";
  if (hanging) p.stroke([[150, 0], [150, 90]], 8);
  p.ell(150, 100, 26, 18, null, 7);                                   // ring
  p.poly([[95, 130], [205, 130], [180, 165], [120, 165]], brass, 8);  // cap
  p.poly([[110, 165], [190, 165], [200, 360], [100, 360]], glass, 8); // glass body
  if (lit > 0) { p.g.save(); p.g.globalAlpha = 0.6 * lit; p.ell(150, 265, 30, 60, "#fff6d8", 0); p.g.restore(); } // flame core
  p.stroke([[150, 165], [150, 360]], 6);                              // frame bars
  p.poly([[90, 360], [210, 360], [200, 395], [100, 395]], brass, 8);  // base
};
