# QA v2: eigene Renders gegen Vergleichsbasis v5 (Stand 2026-12-07)

Geprüft in der Hauptsitzung per Side-by-side: unsere Stills aus `proof/` gegen die Gold-Frames von v05 (`analysis/shots_v05/gold/`, nur lokal).

## Was jetzt passt
- **Sturm-Nacht** (`light: "night"` + `OVERLAY` mit Regen, God-Rays, Blitz): Farbwelt, Sättigung und Wetter treffen v05 (gold_07/08) gut. Die Nacht ist blau und farbig, nicht schwarz.
- **Effekte** (`kit/fx2.ts`): Schweiß, Dampf, Explosion, Ringe, Zzz und Schilder lesen sich im Cartoon-Stil der Referenz.
- **Gesichter** (`kit/faces2.ts`, `face2` in toon.ts): 10 Ausdrücke mit dicken, getaperten Brauen, ohne Glanzpunkte.
- **Meer-Modus**: Schaumbänder machen aus dem Fluss offenes Meer.
- **Infografiken**: Tiefenskala/Strata und Korkwand mit Fäden sind sauber.

## Lücken (nach Wirkung sortiert) und was zu tun ist
1. **Warme Lichtquellen in der Nacht fehlen.** Baustein ist jetzt da: `fxLantern` in fx2.ts plus `glow`-Cue. v05 hat in fast jedem Nacht-Shot 1-2 warme Laternen (#ffcf7a mit Glow) als Kontrast zum Blau. Regel: In 2 von 3 Nacht-Shots eine warme Lichtquelle als Prop plus `glow`-Cue.
2. **Vordergrund und Tiefenunschärfe.** Die Referenz hat in ≥ 50 % der Shots ein unscharfes Vordergrund-Objekt, wir in ca. 1/3 (`FOREGROUND` in story.ts). Pro neuem Video mindestens jeden zweiten Shot planen.
3. **Hero-Props zu klein.** In der Referenz sind Props 1,5-2,5x zu groß (Lupe, Topf, Zeitung). Beim Bauen pro Shot ein Hero-Prop groß und nah setzen.
4. **Kamera.** Die Werte sind in `kit/camera.ts`, die Bridge-CAMS nutzen sie aber noch nicht. Bei neuen Videos ~8 kleine Moves pro 10 s, pushIn 0,3 %/f, 6-f-Crossfades auf Satzanfang.
5. **Ink.** Eingefärbt und dünner (4,2 → 2,4 px). Die Farbe wechselt jetzt automatisch pro Licht (Bridge.tsx: Nacht `#060a2e`, sonst `#1a0a02`). Ink-Breite gegen weitere Gold-Frames prüfen.
6. **Offene Kleinigkeiten:**
   - Behoben: Die Brauen des Kindes liegen jetzt unter der Kappe, der Offizier behält mit `face2` den Schnurrbart.
   - Neu offen: Beim Kind mit Kappe ragt das breite Grinsen (`grin`) über das Kinn. Bei Kappe lieber `smirk` oder `happy` nehmen oder die Zahnreihe verkleinern.
   - `bodySide` mit `face2` ist eingebaut, aber noch nicht gerendert.
   - Die Infografik-Wellenform hat noch keine eigene Burst-Zone.
   - `music_pad.py` ist gemessen, aber noch nicht angehört.

## Bewertung (subjektiv, 10 = Referenz)

| Bereich | v1 (Bridge-Ende) | v2 jetzt |
|---|---|---|
| Farbe Tag | 7 | 7 |
| Nacht/Sturm | – | 7 |
| Effekte | 4 | 7 |
| Figuren/Gesichter | 7 | 7-8 |
| Wasser | 5 | 6-7 (Meer) |
| Kamera/Schnitt | 6 | 6, Ziel 8 sobald camera.ts genutzt wird |
| Audio | 5 | 6-7 (ungehört) |
