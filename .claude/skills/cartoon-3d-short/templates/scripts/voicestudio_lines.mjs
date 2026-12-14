// node voicestudio_lines.mjs <voice.txt> <outDir> <profileId=25e9bd14> [speed=1.2] [gap=0.03]
// Generates each script line separately in VoiceStudio, verifies it by transcription (retry up to 4x), joins with fixed gaps.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const URL = "http://127.0.0.1:3900/mcp/";
const H = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "X-OmniVoice-Client-Id": "claude" };
let sid, id = 1;
async function rpc(body) { const h = { ...H }; if (sid) h["Mcp-Session-Id"] = sid;
  const r = await fetch(URL, { method: "POST", headers: h, body: JSON.stringify(body) }); const t = await r.text(); sid = sid || r.headers.get("mcp-session-id");
  const m = [...t.matchAll(/^data: (.*)$/gm)].map(x => x[1]); return m.length ? JSON.parse(m[m.length - 1]) : (t ? JSON.parse(t) : null); }
async function call(name, args) { const j = await rpc({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } });
  const txt = j?.result?.content?.map(c => c.text ?? "").join("") ?? ""; try { return JSON.parse(txt); } catch { throw new Error(name + ": " + (txt || JSON.stringify(j)).slice(0, 300)); } }
await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "claude", version: "1" } } });
await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });

const [script, out, prof, speed = "1.2", gap = "0.03"] = process.argv.slice(2);
const lines = fs.readFileSync(script, "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const dir = path.join(out, "lines"); fs.mkdirSync(dir, { recursive: true });
const NUM = { "seventeen sixty-one": "1761", "seventeen eighty-one": "1781", "four hundred": "400" };
const norm = s => { s = s.toLowerCase(); for (const [k, v] of Object.entries(NUM)) s = s.replaceAll(k, v); return s.replace(/[^a-z0-9' ]/g, " ").split(/\s+/).filter(Boolean); };
function missing(a, b) { const n = a.length, m = b.length, dp = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  return n - dp[0][0]; }
for (const [i, line] of lines.entries()) {
  let best = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const g = await call("generate_speech", { text: line, profile_id: prof, language: "English", speed: Number(speed), steps: 32, trim_engine_silence: true });
    const raw = path.join(dir, `l${String(i + 1).padStart(2, "0")}_raw.wav`);
    fs.writeFileSync(raw, Buffer.from(g.wav_base64, "base64"));
    const tx = await call("transcribe", { audio_base64: fs.readFileSync(raw).toString("base64"), language: "English" });
    const miss = missing(norm(line), norm(tx.text));
    if (!best || miss < best.miss) { best = { miss, raw, tx: tx.text, attempt }; fs.copyFileSync(raw, raw.replace("_raw", "_best")); }
    if (miss === 0) break;
  }
  console.log(`${i + 1}/${lines.length} try ${best.attempt} miss ${best.miss}${best.miss ? "  HEARD: " + best.tx : ""}`);
}
// Join with soft sentence ends: NEVER hard-trim tails with silenceremove (Creator 2026-12-14: "nach jedem Satzende abgehakt").
// voice_join.py keeps 0.12 s after the last sound > -55 dB with a 0.09 s fade, plus `gap` s silence (default 0.03).
const outWav = path.join(out, "voice_spark.wav");
const here = path.dirname(fileURLToPath(import.meta.url));
const r = spawnSync("python", [path.join(here, "voice_join.py"), dir, outWav, "0.12", "0.09", gap], { encoding: "utf8" });
console.log(r.stdout.trim().split("\n").pop(), r.stderr || "");
