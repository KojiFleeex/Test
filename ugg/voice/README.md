# Voice – separat & austauschbar

Bild und Stimme sind getrennt. Die Schnitte richten sich automatisch nach der Stimme.

## Aktuelle Stimme: `gemini` (Gemini 3.8 Flash TTS)
- Erzähler: Voice `Charon`, Krog: Voice `Algenib`, jeweils mit Style-Prompt.
- Erzeugt in 5 Requests (4× Erzähler, 1× Krog), danach per Whisper in 61 Zeilen geschnitten: `voice/split_chunks.py`.
- Archiv: `voice/tracks/gemini/`. Zurück zu Qwen: `python3 voice/build_voice.py qwen <ordner-mit-qwen-zeilen> ...`.

## Alternative Stimme: `qwen`
- Qwen3-TTS 1.7B (Apache-2.0), lokal auf CPU, zwei Sprecher:
  - Erzähler: warm, tief, trocken-sarkastisch (~133 Hz)
  - Krog: tiefer Bass, rau (~134 Hz)
- Archiv (FLAC) liegt in `voice/tracks/qwen/`: `narration.flac` und `lines/<id>.flac`, je eine Datei pro Zeile aus `src/video/full/segments.json`.

## Andere Stimme einsetzen (z. B. ElevenLabs, eigene Aufnahme)
1. Pro Zeile aus `src/video/full/segments.json` eine Datei `<id>.wav` in einen Ordner legen, z. B. `h01.wav` … `z03.wav`, 61 Stück. Speaker und Text stehen im JSON.
2. Stimme bauen:
   ```bash
   python3 voice/build_voice.py <name> <ordner> --whisper-lib <pfad-zu-faster-whisper> [--tempo 1.05]
   ```
   Das Skript erzeugt:
   - `public/voice/<name>/narration.wav` (gemastert, −16 LUFS)
   - die Einzelzeilen
   - `src/video/full/shot_timing.json`: neue Schnittzeiten per Whisper-Wortabgleich; SFX bleiben erhalten.
3. Rendern:
   ```bash
   npx remotion render src/index.ts Full out/video.mp4 --crf=20
   ```

Nur Ton tauschen, ohne neues Timing (Video ohne Stimme + neue Spur):
```bash
ffmpeg -i out/krog_rome_full_novoice.mp4 -i neue_stimme.wav -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0[a]" -map 0:v -map "[a]" -c:v copy out/video.mp4
```
Das passt nur, wenn die neue Spur dasselbe Timing hat. Sonst Schritt 2 nehmen.

## Qwen neu generieren
`voice/gen_qwen.py design <dir>` erstellt die Referenzstimmen. `voice/gen_qwen.py clone <dir> src/video/full/segments.json [ids…]` erzeugt alle oder einzelne Zeilen.
