// node tts_line.mjs "<text>" <outfile.wav> [profile=86afe9ab] [speed=1] ["instruct"]  - one line via the local VoiceStudio HTTP endpoint (no base64 in chat)
import fs from "node:fs";
const URL = "http://127.0.0.1:3900/mcp/", H = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "X-OmniVoice-Client-Id": "claude" }; let sid, id = 1;
async function rpc(b) { const h = { ...H }; if (sid) h["Mcp-Session-Id"] = sid; const r = await fetch(URL, { method: "POST", headers: h, body: JSON.stringify(b) }); const t = await r.text(); sid = sid || r.headers.get("mcp-session-id");
  const m = [...t.matchAll(/^data: (.*)$/gm)].map(x => x[1]); return m.length ? JSON.parse(m[m.length - 1]) : (t ? JSON.parse(t) : null); }
await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "claude", version: "1" } } });
await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });
const [text, out, prof = "86afe9ab", speed = "1", instruct] = process.argv.slice(2);
const j = await rpc({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name: "generate_speech", arguments: { text, profile_id: prof, language: "English", speed: Number(speed), steps: 32, trim_engine_silence: true, ...(instruct ? { instruct } : {}) } } });
const g = JSON.parse(j.result.content.map(c => c.text ?? "").join("")); fs.writeFileSync(out, Buffer.from(g.wav_base64, "base64")); console.log(out, g.audio_duration_s);
