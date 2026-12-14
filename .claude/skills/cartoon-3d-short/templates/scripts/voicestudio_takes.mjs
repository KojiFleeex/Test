// node voicestudio_takes.mjs <voice.txt> <outDir> [profileId=25e9bd14] [takes=4] [speed=1.2]
// Whole script in ONE pass per take (natural flow across sentences; Creator 2026-12-14: line-by-line sounds stitched).
// Each take is transcribed (16 kHz copy) and diffed against the script; prints missing words; best take -> take_best.wav.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
const EP = "http://127.0.0.1:3900/mcp/";
const H = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "X-OmniVoice-Client-Id": "claude" };
let sid, id = 1;
async function rpc(body) { const h = { ...H }; if (sid) h["Mcp-Session-Id"] = sid;
  const r = await fetch(EP, { method: "POST", headers: h, body: JSON.stringify(body) }); const t = await r.text(); sid = sid || r.headers.get("mcp-session-id");
  const m = [...t.matchAll(/^data: (.*)$/gm)].map(x => x[1]); return m.length ? JSON.parse(m[m.length - 1]) : (t ? JSON.parse(t) : null); }
async function call(name, args) { const j = await rpc({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } });
  const txt = j?.result?.content?.map(c => c.text ?? "").join("") ?? ""; try { return JSON.parse(txt); } catch { throw new Error(name + ": " + (txt || JSON.stringify(j)).slice(0, 300)); } }
await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "claude", version: "1" } } });
await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });

const [script, out, prof = "25e9bd14", takes = "4", speed = "1.2"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const text = fs.readFileSync(script, "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean).join(" ");
const NUM = { "seventeen sixty-one": "1761", "seventeen eighty-one": "1781", "four hundred": "400", "eighteen": "18", "nineteen": "19" };
const norm = s => { s = s.toLowerCase(); for (const [k, v] of Object.entries(NUM)) s = s.replaceAll(k, v); return s.replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean); };
function diff(a, b) { const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0; const miss = []; while (i < n && j < m) { if (a[i] === b[j]) { i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) miss.push(a[i++]); else j++; }
  return miss.concat(a.slice(i)); }
const words = norm(text);
let best = null;
for (let k = 1; k <= Number(takes); k++) {
  const g = await call("generate_speech", { text, profile_id: prof, language: "English", speed: Number(speed), steps: 32, trim_engine_silence: false });
  const f = path.join(out, `take${k}.wav`); fs.writeFileSync(f, Buffer.from(g.wav_base64, "base64"));
  const f16 = path.join(out, `take${k}_16k.wav`);
  spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", f, "-ar", "16000", "-ac", "1", f16]);
  const tx = await call("transcribe", { audio_base64: fs.readFileSync(f16).toString("base64"), language: "English" });
  fs.unlinkSync(f16);
  const miss = diff(words, norm(tx.text));
  console.log(`take${k}: ${g.audio_duration_s.toFixed(2)} s, ${(words.length / g.audio_duration_s).toFixed(2)} W/s, missing ${miss.length}${miss.length ? ": " + miss.join(" ") : ""}`);
  if (!best || miss.length < best.miss) best = { k, miss: miss.length, f };
  if (miss.length === 0 && k >= 2) break;
}
fs.copyFileSync(best.f, path.join(out, "take_best.wav"));
console.log(`best: take${best.k} (missing ${best.miss}) -> take_best.wav`);
