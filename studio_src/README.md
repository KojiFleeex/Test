# Sprout Studio – Pipeline für animierte YouTube-Videos

Maskottchen: **Sprout** (Bohnenkopf, grüner Hoodie, Spross auf dem Kopf, der mit jedem Fortschritt wächst).

## Ablauf pro Episode (`episodes/<name>/`)
1. `script.json` – Text, Szenen, Beats, Pausen
2. `python engine/tts.py episodes/<name>` – KI-Stimme (Kokoro, lokal) → `voice.wav` + `timeline.json`
3. `scenes.js` – Animation pro Szene (SVG, synchron zu den Beats)
4. `cues.json` – Soundeffekte + Musik-Stimmung
5. `python engine/audio.py episodes/<name>` – SFX + Musik synthetisieren, Ducking → `mix.wav`
6. `node engine/render.js episodes/<name>` – Frames rendern → `video_noaudio.mp4`
   (Vorschau-Stills: `--still 1.0,5.0`)
7. ffmpeg-Mux + Lautheit −14 LUFS → `out/`

Kokoro-Modell: github.com/thewh1teagle/kokoro-onnx (Release `model-files-v1.0`), Pfad per `KOKORO_DIR`.
