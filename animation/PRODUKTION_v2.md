# Produktionsanleitung v2: nächstes Cartoon-3D-Video

Quellen: `skill/SKILL.md` ("v2 upgrade", "Pipeline"), `skill/references/STYLE_BIBLE_v2.md`, `QA_v2.md`, `analysis/script.md` (A4/A5).
Alle Pfade relativ zu `animation/`. Nur eigene Inhalte, nichts aus Referenz-Skripten.

## 1. Setup (neue Cloud-Sitzung)
```bash
mkdir -p ~/.claude/skills && cp -r animation/skill ~/.claude/skills/cartoon-3d-short
mkdir -p ~/proj && cd ~/proj && npm init -y
npm i remotion@4.0.290 @remotion/cli@4.0.290 @remotion/three@4.0.290 @remotion/bundler@4.0.290 @remotion/renderer@4.0.290 \
  three@0.175.0 @react-three/fiber@9.1.2 @react-three/postprocessing@3.0.4 postprocessing@6.37.2 \
  react@19 react-dom@19 typescript@5.8 @types/react @types/three
```
- [ ] TypeScript 5.8, NICHT 6 (TS 6 bricht den Remotion-Bundler). `npx tsc -v` prüfen.
- [ ] Template: `cp -r ~/.claude/skills/cartoon-3d-short/templates/bridge src/videos/<name>/`
- [ ] Kit: `cp -r ~/.claude/skills/cartoon-3d-short/templates/kit src/videos/kit/` (importiert `../bridge/toon`, Pfad also beibehalten oder Imports anpassen).
- [ ] Neue Composition neben `BridgeShort` in `src/Root.tsx` registrieren (1080x1920, 30 fps), `src/index.ts` als Entry.
- [ ] Skripte: `templates/scripts/{bridge-stills.mjs,sbs_sheet.py,short_qa.py}` nach `scripts/`; Audio: `templates/audio/` nach `~/<name>-short/audio/`.
- [ ] Render-Flags immer: `--gl=swangle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
- [ ] Gold-Frames (`analysis/shots_v05/gold/`) und Referenzvideos sind nur lokal: nie hochladen, nie committen.

## 2. Ablauf pro Video
Nach jedem Schritt speichern. Zeitkonstanten des Bildes festlegen, BEVOR der Sound entsteht.

### 2.1 Thema und Fakten
- [ ] Eine überraschende wahre Geschichte mit physischer Ursache und Wirkung (visuell!).
- [ ] Alltags-Analogie für die Erklärung; Fakten plus Quelle oben in `SCRIPT.md`.
- [ ] Hook-Objekt notieren (für Callback im Schluss).

### 2.2 Skript (A4-Formel, A5-Checkliste)
Hook (0-4 s, 10-16 w) → Reaktion (5-8 w) → Setting (25-40 w) → Eskalation (3-5 Stufen, 90-140 w, 2-3 Dialogzeilen, 1-2 Witze, 1 Scheinsieg) → Mystery (Aussage, ~65-72 %) → Pivot "You see, ..." (67-78 %) → Analogie (optional, <= 30 w) → Payoff (14-25 w, Callback, endet auf Substantiv).
- [ ] Wörter = Sekunden x 3,65 (55 s = 200 w, 65 s = 235 w), +-5 %.
- [ ] Hook <= 16 w, <= 5 s, Wort 1 bei 0,00 s; nennt Handlung, nicht den Mechanismus.
- [ ] Reveal nie vor 60 %, Pivot 67-78 %; Mechanismus <= 3 Sätze / <= 40 w.
- [ ] Ø 11-15 w pro Satz, >= 20 % Kurzsätze (<= 6 w), kein Satz > 26 w außer Reveal.
- [ ] Pausen <= 0,6 s, Summe (> 0,25 s) <= 5 s.
- [ ] Jeder Satz hat einen Bildwechsel und ein sichtbares Verb; Zahlen ausschreiben; keine Figurennamen.
- [ ] Kein Moral-/Frage-/CTA-Ende. Titel nennt das Objekt, nicht die Auflösung.
- [ ] Musik wie im Referenzvideo: beatloses Bett, etwa -14 LU unter der Stimme (Entscheidung vom 07.12.2026).

### 2.3 Stimme und words.json
- [ ] `voice.wav` erzeugen (Skill `free-voice` oder eigene TTS), ein gleichbleibender Ton, Start bei ~0,1 s.
- [ ] `words.json` = `[{"w","s","e"}]` in Sekunden (Speech-to-Text mit Wortzeiten), Zeiten von Hand korrigieren.
- [ ] Länge prüfen: Ende 0,15-0,3 s nach dem letzten Wort. Alles wird auf words.json getaktet.

### 2.4 plan.py (Entwurf)
```bash
python3 src/videos/kit/plan.py words.json [beats.json] --out plan/ --name <name>
```
- `beats.json` optional: `{"hook_end": s, "pivot": s, "payoff": s}` (oder `*_sentence`-Indizes).
- Ergibt `plan.json` + `plan.md`: Shotgrenzen, Moves, Effekte. Trifft nur ~50 % der echten Schnitte: nur Entwurf, nachschärfen.
- [ ] Ziel: 16-20 Shots, Median 2,9-3,2 s, 3-4 lange Shots (6-8,5 s), 3 Reaktionsshots (0,4-1,0 s), nie > 4 s ohne Kamera-Beat.

### 2.5 story.ts
- [ ] `SHOTS`: `{id, a, b, light, crowd, tau}`. Template kennt `light` = `"day" | "golden" | "night"`. Mood-Pfad: day → overcast/day → Erklärung wechselt Ort UND Stimmung (night) → golden/day im Payoff. Weitere `MOODS` (bulb, neon, underwater, ...) stehen in `kit/looks.ts`, sind im Template aber noch nicht verdrahtet.
- [ ] Ort-/Stimmungswechsel ca. alle 9 s; >= 1 Innenraum, >= 1 Makro, dunkelster Shot sichtbar dunkel.
- [ ] `CAMS[id] = [{ f, dur?, cut?, s: f => ({pos, look, fov, roll}) }]` mit `camera.ts`-Helfern: `move(A,B,f,T)` (T 18-40), `pushIn(C,f,0.003)` auf jedem Hold, `pushPunch(C,f,r,fp)` auf Punch-Wörtern, `flipKick`/`kicksAt` auf Impakten, `rumble`, `whip` (0-2 pro Video, vertikal), `craneZoom` (2-3 Reveals), `lightning` (nur Sturm).
- [ ] ~8 kleine Moves pro 10 s; Rolls 2-4°, Dutch 3-8° in ~40 % der Shots, nie in Dialog-Nahaufnahmen.
- [ ] `XFADE`: 6 f Standard, 8 f bei Ort+Stimmungssprung oder bewegter Kamera, nie > 11; Mitte = Satzanfang +-2 f, `xfadeOnWord(wordStart)` liefert den Startframe. Harte Schnitte <= 15 % (max 2: Cut-on-Action). `FLASH_AT` weglassen/neutralisieren: kein Flash nach dem Hook, kein Fade zu Schwarz.
- [ ] `OVERLAY`-Cues (`kit/Overlay2D.tsx`): `rain`, `godRays`, `speedlines`, `glow`, `lightning`, in Frames. In 2 von 3 Nacht-Shots eine warme Lampe (`glow`, #ffcf7a).
- [ ] `FOREGROUND` (+ `DOF`/`dofAt`): in >= 50 % der Shots ein Vordergrundobjekt (15-35 % Fläche, unscharf), pro Shot ein Hero-Prop 1,5-2,5x übergroß.
- [ ] Kopf bei ~44 % Bildhöhe, Horizont 25-33 %, Gesichter nie im Band 62-78 %.
- [ ] Gesichter: `face2: "smirk"` etc. in `bodyFront/bodySide` (Katalog `faces2.ts`, Default `deadpan`).
- [ ] Nacht: Ink-Farbe per `ink.ts set({ color })` auf `#060a2e`.
- [ ] 3-8 lesbare Textprops (`makeSign`, >= 9 % Bildhöhe, 30-60 f), 0-2 Infografiken (`Infographic.tsx`: DepthScale, Strata, Corkboard, LowerTitle; eine Bewegung, 75-90 f).
- [ ] Bild führt das Wort um 0-8 f; Reaktionen landen 0-3 f vor dem Wort.

### 2.6 Effekt-Takt (`kit/fx2.ts`, `FX_TIMING`)
- [ ] 1 Effekt pro 2-3 s (22-35 pro Video), Start 0-3 f vor dem Triggerwort; deterministisch (`rnd`, nie `Math.random`).
- [ ] Bausteine: `fxSweat`, `fxSpeedlines`, `fxPuff2`, `fxSparks`, `fxBoomToon`, `fxRings`, `fxZzz`, `fxAngerFill`, `fxGlow`, `fxRain`, `fxGodRays`.
- [ ] Payoff-Effekt in den letzten 1,5-3 s, größter des Videos, auf dem letzten Wort (+-1 f), letztes Bild halten, kein Fade.

### 2.7 Stills und Vergleich gegen v05
```bash
node scripts/bridge-stills.mjs out/<name>/x_ 100,400,900 0.5
python scripts/sbs_sheet.py out/<name>/sbs.jpg --ours out/<name>/x_100.jpg --ref analysis/shots_v05/gold/<frame>.jpg
```
- [ ] Je Mood mindestens ein Still gegen passenden Gold-Frame (Nacht: gold_07/08).
- [ ] Prüfen: Farbe (Schatten farbig, nie grau/braun), Ink getönt und dünn, kein Schwarz < Black-Point, Vordergrund, Lesbarkeit der Props.
- [ ] Fixes mit Frame-Nummern notieren, nach Änderung neu stillen. Bei Bedarf Opus-Verifier (1-3 Bilder, <= 200 Wörter).

### 2.8 Sound
```bash
python3 audio/music_pad.py --dur <s> --key D --mood curious --seed 7 --out pad.wav   # mood: curious|tense|warm|night
```
- [ ] Musik: beatlos, eine Tonart, -24 LUFS Stem; Gegenstück zu Beat-Marsch (`music.py`) nicht verwenden. Hinweis: `music_pad.py` ist gemessen, aber noch nicht angehört: Probehören.
- [ ] `mix.py` v2: `TARGET_LUFS -16.5`, `CEIL_DBTP -2.0`, `DUCK_DB -1.5` (Release 0,25 s), `MUSIC_TARGET` pro Abschnitt auf ~-14 setzen (Bridge-Werte -9,5..-12 sind veraltet). `timeline.py`/`sfx_gen.py` sind Bridge-spezifisch: Eventtabelle und `T.DUR` anpassen.
- [ ] SFX nur 3-6 pro 60 s, in Wortlücken >= 0,25 s (Stimme-überlagert -6 dB); Übergangs-SFX 6-8 f vor dem Fade. Kein Ambience-Teppich.
- [ ] Mix exakt so lang wie das Video (48 kHz, stereo).

### 2.9 Render + QA
```bash
export TEMP=<großes-Laufwerk>/remotion-tmp TMP=$TEMP
npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1.3333 \
  --gl=swangle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
ffmpeg -i out/<name>/video.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest final.mp4
python scripts/short_qa.py final.mp4 out/<name>/qa shots.json
```
- [ ] Mux mit `-map 0:v:0 -map 1:a:0` (Remotion schreibt stumme Tonspur).
- [ ] `shots.json`: `[{"id","a","b"}, ...]` plus optional `flash`/`xfade`-Listen.
- [ ] QA: keine schwarzen/weißen/eingefrorenen/Pop-Frames, Lautheit -16.5 +-0.5 LUFS, TP <= -2 dBTP, Endstopp 0,15-0,3 s nach letztem Wort. Fehler beheben, neu rendern.
- [ ] Ausgabe 1440x2560 (`--scale 1.3333`); 2K-Render ~4 fps (~10 min für 67 s). Film-Grain bleibt AUS.

## 3. Top-15-Regeln (zum Abhaken)
- [ ] 1. Kamera nie still: ~8 Moves/10 s, jeder Hold `pushIn` 0,3 %/f
- [ ] 2. Ortswechsel = 6-8-f-Crossfade, harte Schnitte <= 15 %, kein Flash/Schwarz
- [ ] 3. Stimmung pro Beat, farbige Schatten, Black-Point > 0; Erklärung wechselt Ort UND Stimmung
- [ ] 4. Ink getönt, distanzabhängig (4,2 → 2,4 px; Hero-Props 7-9 px), keine Linie auf Himmel/Wasser/Horizont
- [ ] 5. Vordergrund in >= 50 % der Shots, Props 1,5-2,5x übergroß
- [ ] 6. Kopf bei 44 %, Horizont 25-33 %, Gesichter nie im Band 62-78 %
- [ ] 7. 1 Effekt pro 2-3 s auf dem Wort, Payoff-Effekt am Ende, letztes Bild gehalten
- [ ] 8. Bild spiegelt den Satz (>= 75 % wörtlich), 0-8 f vor dem Wort, Fade-Mitte am Satzanfang
- [ ] 9. Flache Figuren vom Licht getönt, Hutschatten, Bodenschatten
- [ ] 10. Ausdrucks-Katalog: deadpan als Default, dicke Brauen, kleine Münder, keine Glanzpunkte
- [ ] 11. Vertikale Whips ~1/min (0-2), 2-3 Crane-Zooms als Reveal
- [ ] 12. Ein Detail-Hotspot pro Shot, Rest flach, gemalte Spekulare
- [ ] 13. 3-8 lesbare Textprops (>= 9 % Höhe), Infografik mit einer Bewegung
- [ ] 14. Skript: Hook <= 16 w, Reveal 67-78 %, 3,65 w/s, >= 20 % Kurzsätze, 2-3 Dialogzeilen, ironischer Payoff
- [ ] 15. Audio: -16,5 LUFS, beatlose Musik <= -14 LU, Duck -1,5 dB, wenig SFX in Wortlücken, harter Stopp 0,15-0,3 s nach dem letzten Wort

## 4. Bekannte Fallen
- **TypeScript 6 bricht den Remotion-Bundler.** 5.8 pinnen.
- **Kenney-GLBs fehlen:** erzeugt nur 404-Logs, die Szene rendert trotzdem. Kein Handlungsbedarf.
- **Referenzvideos/Frames** (`analysis/shots_v0*/`, Gold-Frames) nie hochladen oder committen; Kanalname nie im Voice-Over.
- Ohne `--gl=swangle` und `--browser-executable=...` rendert Linux/Cloud nicht.
- Ink im selben Effekt-Pass wie DOF wird überschrieben: Ink bleibt eigener Pass vor dem Blur.
- Pixelparameter mit Ausgabehöhe/1920 skalieren; Stills bei 0,5 rendern trotzdem 1080x1920 (R3F dpr >= 1).
- Disk: jeder Bundle kopiert `public/` (~1,3 GB) ins Temp-Verzeichnis: `TEMP`/`TMP` auf großes Laufwerk, alte `remotion-webpack-bundle-*` nach Projektende löschen.
- Scratch-`.ts` in `out/` bricht `tsc`: als `.txt` benennen.
- Schaukel immer mit zwei Seilen; Props < 2 m vor der Linse werden zu Blobs; angeschnittene Büsche lesen sich als grüner Ball; Schilder brauchen unbeleuchtetes Material.
- Golden-Rim nur innen (Kopf/Torso), nie als versetzte Außenkopie.
- Offene v2-Punkte: Kinder-Brauen sitzen auf der Kappe, Offizier verliert mit `face2` den Schnurrbart, `camera.ts` wird von den Bridge-CAMS noch nicht genutzt (im neuen Video direkt einbauen), `FX_TIMING.dissolve` steht auf 8, Empfehlung 6.
- Sub-Agenten schreiben keine Berichtsdateien: ≤150-Wörter-Antwort selbst speichern.
