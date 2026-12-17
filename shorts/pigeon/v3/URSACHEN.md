# Warum besprochene Qualitätsregeln immer wieder verloren gingen (Cher Ami V3, 2026-12-17)

## Kurzantwort
Die Regeln standen fast alle schon in Dokumenten (rund 3000 Zeilen in SHORTS_REGIE, QA_REGELN, BILDREGIE, knowledge/).
Verloren gingen sie an fünf Stellen, an denen der **Code** einen anderen Weg nahm als der **Text**:
1. **Regel nur als Text, nicht als Standardwert im Modul.** Jede neue Story startete mit den alten Defaults (Figuren ohne
   eigene Silhouette, Kamera-Easing an jedem Key, keine echte Bewegungsunschärfe, unmarkierte Farbangaben) und musste die
   Regel aktiv wieder einbauen. Bei Zeitdruck fiel sie weg.
2. **Story-lokale Lösungen.** Zeitlupe (dazzle `sceneF`, pigeon `slowT`), Bewegungsunschärfe-Abschaltung (`PICK ? 0`) und
   Kamera-Glättung lebten in einzelnen Stories. Die nächste Folge kopierte den Stand einer anderen Story, nicht die Lösung.
3. **Vorschau und Export liefen über verschiedene Pfade.** Bewegungsunschärfe war in Vorschauen abgeschaltet, im Export
   reprojizierte sie nur die Kamera; das Gesehene war nicht das Gelieferte.
4. **Prüfwerkzeug prüfte die Bildregie kaum.** `regie_qa.py` prüfte Länge, Ton, Specs, aber nicht Farbangaben, 0,5×-Shots,
   Skriptspannung; die BILDREGIE-Regeln hatten keinen Gate-Test.
5. **Widerspruch in den Vorlagen.** MASTER_PROMPT/SKILL/STYLE_BIBLE verlangten weiter „You see," + Analogie-Erklärung,
   die Creator-Regel verlangt die offene Frage bis zur Ankunft. Die ältere, ausführlichere Formel gewann.

Dauerhafte Behebung = Regel wird **Standardwert eines gemeinsamen Moduls** oder **automatische Prüfung**, nicht weiterer Text.

## Abweichungen einzeln (Status getrennt)
Statusspalten: **C** = Code geändert · **R** = gerendert · **P** = am finalen Bild geprüft · **A** = vom Creator abgenommen.

| # | Abweichung | Ort | Ursache | Behebung (gemeinsam) | Test | C | R | P | A |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Doppelbilder/Treppen statt Bewegungsunschärfe, Figuren verschmiert | `engine.js` MotionBlurEffect | Nur Kamera-Reprojektion: verfolgte Motive wurden verschmiert, schnelle Flügel blieben scharf; Stories schalteten MB in Vorschauen ab (`pigeon.js mbAt: PICK ? 0`) | **Zeitlicher Verschluss im Engine-Kern** [CM-44]: n Unterbilder in 144° (Standard für jede Story), adaptiv aus Kamera-Pixelbewegung + `motionPx`, `cutAt` verhindert Mischen über Schnitte; gleicher Pfad für Vorschau und Export | Frame 811 (1080): mit 4 Unterbildern Treppen an den Flügelspitzen, mit 24 glatt, Körper scharf | ja | ja | ausstehend | nein |
| 2 | Export blasser/grünstichiger als Vorschau | `regie_qa.py` encode/review, Story-Mux von Hand | x264 ohne Farbangaben: Player raten die Matrix (BT.601 vs 709) | **`regie_qa.py mux`** [CM-48] + `RGB_TO_709`/`TAG_709` in jedem Encode; `final`/`check` meldet fehlende Angaben als ABWEICHUNG | PNG ↔ MP4 an 6 Zeitpunkten: mittlere Abweichung 2,3–3,7 → 1,4–1,8; ffprobe tv/bt709/bt709/bt709 | ja | ja | ausstehend | nein |
| 3 | Figuren nur über Akzentfarbe unterscheidbar | `pigeoncast.js` LOOKS, `stick3d.js` | StickPuppet kannte nur Höhe; neues Figurensystem charv2 wartet auf Abnahme, also blieb der alte Cast | `stick3d` `spec.width` [CM-47]; LOOKS mit Höhe/Breite/Kit/Schürze; Cast-Blatt-Werkzeug `stories/pigeon_castsheet.js` + `makeCastMember` | `v3/cast_v2_v3.jpg` in Graustufen: 5 Hauptrollen unterscheidbar, Funker/Bediener noch ähnlich | ja | ja | teilweise | nein |
| 4 | Zeitlupe uneinheitlich, Körper und Umgebung mit verschiedenen Zeiten | `dazzle_layout sceneF`, `pigeon_layout slowT` | story-lokal, je Folge neu erfunden | **`timewarp.js`** [CM-45]: eine Kurve g = W(v) für alle Weltobjekte, `rateKnots` mit Rampen, `W.report` zeigt Raten je Shot; Ton/Untertitel bleiben Echtzeit; `dump_warp.mjs` gibt dieselbe Kurve an Ton und Prüfung | `v3/warp.json`: Treffer 28→35→40→100 %, keine Sprünge | ja | ja | ausstehend | nein |
| 5 | Kamera ruckt an Keys (V2-Verdachtsframes F739–740, 861–867, 880, 898, 905, 941, 964–965, 976) | `camera.js camTrack` | Easing an jedem Key → Geschwindigkeit fällt an jedem Zwischenkey auf 0 | **`camShots`** [CM-46]: Catmull-Rom getrennt für Position und Ziel, Easing nur an Shot-Rändern, `rig.cuts` | Testfall: konstante Geschwindigkeit durch Zwischenkeys (0,86/1,00/1,16), Schnitt exakt | ja | ja | ausstehend | nein |
| 6 | Hook mit Landschaft, Erklärsatz („boomerang") vor der Ankunft | MASTER_PROMPT, SKILL.md, STYLE_BIBLE, SHORTS_REGIE | alte Skriptformel stand in 4 Vorlagen, die neue Regel nur in Reviews | [CM-50] **Spannungsregel** in allen vier ersetzt; `REGIE_TEMPLATE` Abschnitt „Spannung" (3 Hooks + 6 Felder); `gate` lehnt leere Felder ab und verlangt den Abschnitt für jedes REGIE.md ab 2026-12-17 | Fresh-Episode-Test unten | ja | – | – | nein |
| 7 | 0,5×-Perspektiven geplant, im Export nicht belegt | BILDREGIE nur Text | keine Prüfung | [CM-49] `qa_plan.json` `low_shots` (Höhe, FOV, Vordergrund, Weg, Beleg) → `final`/`check` ABWEICHUNG bei < 4 | im V3-Plan 5 eingetragen | ja | ja | ausstehend | nein |
| 8 | Bilddateien belegten Vorschau-Stand, nicht Export | Prüfroutine | Stills aus PNGs statt aus der MP4 | `bildcheck.py` (Auftrag) an SHA der MP4 gebunden; Prüfstills für V3 aus der MP4 | `bildcheck --check` Exit 0 | – | – | ja | nein |
| 10 | Doppelbild statt Unschärfe bei 2–3 Verschluss-Samples (v560) | `engine.js shutterFor`, `stick3d.js pose` | Sample-Zahl aus Kamerabewegung; bei fast ruhiger Kamera 2 Samples → schnelle Kopfbewegung erscheint doppelt | [CM-51] `SHUTTER.minN 4` (+ vorbeugende Gesichtssperre) | `fix_shutter_minN_v560.jpg` | ja | ja | ja (Export 18,0–19,2 s, kein Verschluss-Doppelbild; Schielbild 18,8 s ist Gesichtsdesign) | nein |
| 11 | Offizier und Bediener auf einer Sichtlinie = „zwei Hüte“ (41–44 s) | `pigeon3.js` order | Bediener-Position aus vorigem Frame geerbt (`toA(bd.object.position)`), nur im durchgehenden Render sichtbar, nicht im Pick-Test [CM-33] | feste Position `BDP` aus der Cast-Formel, Offizier 1,5 m daneben, Kamera neu | `qa/order_final.jpg` aus dem MP4 | ja | ja | ja | nein |
| 9 | Untertitel „Cher" 0,04 s | captions | Whisper trennt Eigennamen | captions3.py fügt „Cher"+„Ami" zusammen | ASS 18,03–19,23 s | ja | ja | ja (Bogen eye: „Cher Ami.“ 18,03–19,17 s) | nein |

## Fresh-Episode-Test (ohne Pigeon-Code)
Durchgeführt 2026-12-17 in einem leeren Testordner (`regie_qa.py init` → `gate --stage full`), ohne Pigeon-Dateien:
- Neue REGIE.md aus der Vorlage enthält den Abschnitt **Spannung**; `gate` meldet alle Spannungsfelder als „nicht ausgefüllt“ → Folge kann ohne Hook-Widerspruch und Antwortbild nicht in den Vollrender. **Bestanden.**
- Neue `qa_plan.json` aus der Vorlage hat `low_shots`; `final`/`check` meldet ABWEICHUNG bei < 4 belegten 0,5×-Shots. **Bestanden** (V3-Plan: 5 Einträge).
- `regie_qa.py mux` auf einen beliebigen Frame-Ordner schreibt tv/bt709/bt709/bt709 und bricht mit Exit 1 ab, wenn Farbangaben fehlen. **Bestanden.**
- Engine-Standards greifen ohne Story-Code: Verschluss 144° mit `minN 4`/`maxN 24`, Gesichtssperre [CM-51] (jede StickPuppet), `camShots`, `timewarp` sind Module, keine Story muss sie einschalten.
- Nicht automatisch prüfbar (bleibt Sichtprüfung): Bildwirkung, Lesbarkeit der Pose, Flügelform im Flug (siehe BEOBACHTUNGEN 27,3–34 s).

## Lehre aus der eigenen Prüfung (2026-12-17)
- Zwei Fehler (Doppelgesicht-Diagnose, zwei Hüte) waren nur im **durchgehenden** Render sichtbar; Einzelbild-Picks starten ohne
  Vorzustand und zeigen ein anderes Bild [CM-33]. Folge: Vergleiche immer im Sequenzmodus ab Shotbeginn rendern, Pick nur zur Kamera.
- Eine falsche Ursache (Verschluss statt Gesichtsdesign) wurde erst durch die Gegenprobe „gleicher Frame, ohne Verschluss, in Sequenz“ erkannt.
