# Krog – Lessons learned (pipeline + style)

## Style (from monke study, see ../monke_visual_rules.md)
- One picture per clause, hard cuts on word boundaries, mean shot ~3 s (min ~1.5 s, max ~5 s).
- No camera moves, no wobble, no crossfades. Text = static handwriting, ≤7 words, top centre or as label.
- Flat cream background, no ground strip; 1–2 props say where we are. 1–3 elements per frame.
- Vary framing every cut: medium (Krog head ≥20 % height) / close-up (≥40 %) / insert / wide / card.
- Every abstract noun becomes an object (problems = labelled boulders, crisis = board, money = purse).
- Gag types that work: ironic caption ("residents: 0"), mock UI with exact number ("NOW SERVING #26"),
  undercut (innocent whistling guards next to the body), weight metaphor (emperor under 5 rocks), slapstick (bonk).
- Reaction symbols (??, vein, steam, sweat, stars, zzz) sell emotion cheaply – but must match the pose
  (no zzz on a character with open eyes).

## Bugs we hit (check every round)
- Figures floating (lying bodies must touch the floor), arms of neighbours touching ("polonaise"),
  label/arrow pointing at the wrong thing, stamps covering props, text overlapping the face.
- Repeating the same framing on consecutive shots.
- Map: colour the land, not a blob over the sea; Italy must read as a boot.

## Voice
- Kokoro-clone = sounds AI and too high (≈220 Hz). Fix: clone a REAL human reference
  (LibriTTS-R, CC BY 4.0, male speaker 2803, ≈120 Hz) with Chatterbox-Turbo (MIT).
- Turbo tags: [narration] [dramatic] [sarcastic] [happy] [angry] [surprised] + [sigh] [chuckle] [laugh] [gasp].
- Turbo on CPU ≈ 25–30 s per sentence. Patch librosa to float32 (dtype bug).
- Always verify each clip with Whisper; regenerate with another seed or reword when a word is wrong.
- Master: atempo 1.1 (Turbo reads slow), highpass 70, +2 dB @180 Hz, −2.5 dB @6.5 kHz, comp 3:1, −16 LUFS.

## Pipeline
1. segments.json (t = clean text, tt = tagged TTS text) → gen_turbo.py → assemble.py → master.sh
2. words.py (Whisper word times) → shot_timing.py (shots.json cues) → shot_timing.json
3. Shots.tsx (one component per shot) → stills.mjs + sheet.py → critic agent → fix → render.

## Voice: Qwen3-TTS (v3, Dez 2026)
- Bestes freies Ergebnis bisher: VoiceDesign 1.7B → Referenz pro Sprecher, dann Base 1.7B Clone für Konsistenz über 61 Zeilen.
- Krog-Instruct braucht explizit "very low-pitched, booming bass" – sonst ~225 Hz (zu hoch). Mit: 134 Hz, PESQ 4.26.
- 59/61 Zeilen beim ersten Versuch fehlerfrei (Whisper-Check `tts/verify.py`); Ausreißer: abgeschnittener Satz (x02), Eigenname (Augustulus) → neu generieren reicht.
- CPU: ~1 min pro Zeile ohne Last, 4–7 min wenn parallel Renders laufen → Voice-Jobs nicht parallel zu Render-Agents.
- Narrator kommt natürlich bei ~165 wpm raus → tempo 1.0.
- MedMap: Reich nie als Ellipse clippen (wirkt wie Fleck) – handgezeichnete Fläche + erkennbarer Italien-Stiefel.

## Lieferung: immer komplettes Upload-Paket
Bei jedem fertigen Video zusammen liefern: Video + Titel (monke-Formel: Behauptung, 1 CAPS-Wort, Klammer-Twist) + Beschreibung mit Kapitel-Timestamps (aus `timing.<voice>.json`, Kapitelstart = erste Zeile) + Thumbnail (Composition `Thumb*`, `node thumb.mjs <Id> <out.png>`). Ablage: `ugg/publish/<video>.md` + PNG.
- Bug gefunden: Blinzeln lag auf Frame 0 jeder Sequence → jeder Shot startete mit geschlossenen (eckigen) Augen. Jetzt Frames 70–73 von 96, Lid als Haut-Ellipse mit Bogen.

## Mehrere Videos (ab Video 2, Wikinger)
- Jedes Video hat einen eigenen Ordner `src/video/<name>/` (segments.json, shots.json, shot_timing.json, shots_A..C.tsx, <Name>Video.tsx) und eine eigene Composition.
- Stimme: `python3 voice/build_voice.py gemini <lines> --video <name> --whisper-lib <pylib>` → `public/voice/<name>/gemini/`. Stills: `VIDEO=<name> node fullstills.mjs <out> <prefixe>`.
- Gemini-TTS: Erzähler komplett in EINER Anfrage (≈600 Wörter ok), Krog in einer zweiten → 2 Requests pro Video (Free Tier 10/Tag).
- Ablauf, der funktioniert hat: Skript + Shot-Liste (Sonnet) → Fakten-Check → Stimme → gemeinsame Requisiten/Figuren zuerst (props.tsx, Roman-kinds), dann 3 Builder-Agenten parallel nach Kapiteln → eigene Sichtung der Kontaktbögen → SFX → Render.
- Kostüm-Kontinuität (Hörner → Helm, Dreck → sauber) im Brief an jeden Builder festlegen.
