// dump_warp.mjs <story.js> <out.json> - exports a story's SHOTS + warp table (voice frame -> story frame) for sound/caption scripts
import fs from "fs"; import { makeWarp, rateKnots } from "./v2/timewarp.js";
const [, , story, out] = process.argv; const src = fs.readFileSync(story, "utf8");
const a = src.indexOf("const HIT"), b = src.indexOf("const WARP");
const K = JSON.parse(/export const K = (?:strict\()?(\{.*?\})/s.exec(fs.readFileSync("v2/stories/pigeon_keys.js", "utf8"))[1]);
const END = +/export const PRE = 3, END = (\d+)/.exec(src)[1];
const T = { hit: K.hit };
const body = src.slice(a, b).replace(/export const /g, "const ");
const r = new Function("T", "rateKnots", "END", body + "; return { SHOTS, VHIT };")(T, rateKnots, END);
const W = makeWarp(r.SHOTS.map((s) => s.g));
fs.writeFileSync(out, JSON.stringify({ END, shots: r.SHOTS.map((s) => ({ id: s.id, v: s.v, g: s.g, low: !!s.low })), W: Array.from({ length: END + 1 }, (_, v) => +W(v).toFixed(3)), report: W.report(END) }));
console.log(W.report(END).map((x, i) => `${r.SHOTS[i].id} ${x.f0}-${x.f1} g ${x.g0.toFixed(0)}-${x.g1.toFixed(0)} rate ${x.minRate}-${x.maxRate}`).join("\n"));
