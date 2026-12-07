# Brief für alle Agenten: Zed in perfektem 3D-Toon-Anime-Look

## Ziel
Wir bauen den YouTube-Kanal "What If" (Vorbild: Kanal Miko @MikoIf, Video https://www.youtube.com/watch?v=i6uMvou3VYI). Protagonist **Zed**. Wir brauchen den
**perfekten Charakter und Animationsstil** für alle Videos. Look: anime-nahe, ausdrucksstarke Cartoon-Figur, dicke saubere schwarze Outlines,
Cel-Shading mit harten Schatten, gesättigte Farben, dramatisches Licht, echte 3D-Kamerafahrten. NICHT der "Ricks Clips"-Look (keine flachen Karten, keine
kleinen Bohnen-Pappfiguren). Echtes 3D-Modell mit Toon-Shader.

**Zed-Design (Zielbild: `/home/user/Test/channel/clip/zed_thumbnail.webp`, vom Nutzer mit ChatGPT erzeugt):** weißer Bohnenkopf, gelber Blitz-Tuft, rote Augen mit dunklen
Augenringen, türkiser Hoodie, dunkle Hose, weiße Schuhe, Energy-Drink-Dose. Übermüdet, aber getrieben.

## Aktueller Stand (Test, 3 s, hochkant 1080x1920)
Modularer Code in `/home/user/studio/studio/episodes/w03_zed/` (three.js, headless Chromium, Engine in `/home/user/studio/studio/engine3d/`, **Engine-Dateien nur lesen**):
`look.js` (Licht/Grade), `set.js` (Dach bei Nacht), `model.js` (Körper, Rig, Arme mit IK), `face.js` (Augen/Brauen/Münder), `anim.js` (pose(t)),
`fx.js` (Schatten, Burst, Funken), `camera.js` (3 Shots), `world.js` (Assembler, nicht ändern). Ablauf: 0–1 s Zed nickt im Stehen ein; 1.0 s Schreck-Jolt mit Flash;
1.1–2 s trinkt Energy-Drink in 3 Schlucken (1.55/1.70/1.85); 2.0–3 s Koffein-Rausch, Cheer-Pose, Orbit-Kamera.
Beispielbild: `/home/user/studio/studio/episodes/w03_zed/stills/` (nach Render). Nutzer-Kritik am Stand: Charakter sieht sehr schlecht aus, Sound passt nicht, Kamera wackelt zu viel.

## Referenzmaterial (lesen, nicht kopieren)
- `/home/user/Test/channel/STYLE_BIBLE.md` und `/home/user/Test/channel/analyse/*.md` (Gemini-Analysen des Miko-Videos; Zahlen sind ungefähr und teils widersprüchlich).
- `/home/user/Test/channel/chatgpt_bild_prompts.md` (Stilbasis), `/home/user/Test/channel/video01_script.md` (Skript des ersten Videos).
- Ein Gemini-Zugang zum Originalvideo existiert (nur Agent REF), siehe dessen Auftrag.

## Regeln
1. **Eigenes Sandbox-Verzeichnis:** kopiere `w03_zed` nach `/home/user/studio/studio/episodes/w03_<deinrolle>/` und arbeite NUR dort. Bearbeite nur **deine** Datei(en); die anderen bleiben unverändert (Merge macht der Orchestrator).
   Schnittstellen (Exporte/Rückgabewerte) dürfen erweitert, aber nicht umbenannt oder entfernt werden. Neue Hilfsdateien nur mit Präfix deiner Rolle.
2. **Rendern nur Standbilder** (4 CPUs für 10 Agenten): `cd /home/user/studio/studio/engine3d && NODE_PATH=/opt/node22/lib/node_modules node render3d.js w03_<rolle> --still 0.7,1.5,2.5`
   Bilder liegen in `episodes/w03_<rolle>/stills/t<zeit>.png`. Sieh sie dir mit dem Read-Tool an. Maximal ~20 Stills insgesamt, keine Vollrenders, keine parallelen Renders.
   Contact-Sheets mit PIL (Bilder auf 360x640 verkleinern) sparen Aufrufe.
3. Prüfe JS vor dem Rendern mit `node --input-type=module --check < datei.js`.
4. Nichts mit Zugangsdaten in Dateien schreiben. Nichts in `/home/user/Test` committen oder pushen (das macht der Orchestrator). Sprache der Berichte: Deutsch, kurz.
5. Arbeite iterativ: ändern, rendern, ansehen, vergleichen mit Zielbild/Referenz, wieder ändern (mindestens 3 Runden). Ehrlich bewerten, nicht schönreden.
6. Abschlussbericht (max 150 Wörter): was geändert, 1–10 Selbstnote vor/nach, offene Probleme, Pfad deiner Dateien.
