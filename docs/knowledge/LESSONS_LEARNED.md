# LESSONS_LEARNED.md
Fehler, Ursachen und erfolgreiche Lösungen aus ALLEN Produktionen (TEAM_WORKFLOW Phase 6). Nicht komplett laden: in Phase 1 per
`regie_qa.py kb "<thema>"` nur ähnliche Einträge holen. Wiederkehrendes steht verdichtet in `COMMON_MISTAKES.md` (IDs CM-xx),
technische Detailwerte in `.claude/skills/cartoon-3d-short/LEARNINGS.md` (Abschnittsnummern in Klammern).
Format je Produktion: **Fehler → Ursache → Lösung** · **ChatGPT/extern erkannt** · **Wiederverwendbar** · **Für künftige Videos**.

## Vor 2026-12-11 – frühere Pipeline (s01-s12, Hannibal)
- Videos in `Videos\bloky` (s01 Glass Drop … s12, S11 Hannibal). Keine dokumentierten Befunde in diesem System; nicht als
  Qualitätsmaßstab verwenden.

## 2026-12-11 – Snow Rail (v2-Demo, 5 s) (LEARNINGS: Demo)
- Env-Map pro Frame neu gebacken → Neu-Bake bei Kamerawinkel → nur bei Preset-Wechsel backen (50 s → 0,15 s/Frame).
- Kamera taucht durch Schienen → zwei bewegte Rigs über Distanz geblendet → `move(prevRig(f0), …, arc)` mit blend 0. [CM-08]
- Für künftige Videos: Szene-Probleme (Detail, Himmel) am Aufbau lösen, nicht am Grade.

## 2026-12-11/12 – Pisa "The Tower That War Saved" (LEARNINGS: Pisa 1-5)
- 39 Sprünge → harte Preset-Wechsel, outExpo, gelerpter Blickpunkt → Crossfade 12 f, Burst-Ease, Richtungs-Slerp. [CM-07, CM-09]
- "Kein Turmschatten" → Sonne warf Schatten von der Kamera weg → Azimut so, dass der Hauptschatten diagonal zur Kamera fällt.
- Figuren am Rand / hinter Zaun → Platzierung nach Augenmaß → NDC-Projektion über alle Frames. [CM-05]
- Notenschleife 21 Runden, Plateau ~6,3 → Tweaks unsichtbar auf 1-fps-Bögen → echte neue Animation/Assets nötig. [CM-24]
- Wiederverwendbar: `campanile`, `scaffold`, Felder-/Hügel-Terrain, Burst-Ease, Hold-Bögen. Für künftige Videos: Gags mit
  Menschen im Schlussbild; runde Objekte nicht umkreisen (liest sich als Standbild).

## 2026-12-12 – Big Ben "Why Big Ben Runs on Pennies" v1-v8b (LEARNINGS: Big Ben, Look-Wende, (2)-(7))
- "dull, stumpf, leblos" (Creator) → v2-Licht/Grade → Diorama-Look + Spielfiguren (größte Wende, vom Creator gelobt).
- Innenraum liest sich nicht als Modell → nur nahe Kamera → Puppenhaus-Schnitt + 2-3 Keys vor der offenen Front.
- Stimme zu spät, Ganzbild-Blur, Musik zu laut (Creator) → stummer Vorlauf, Tilt-Shift-Band 7,5 % → PRE 3, Blur nur in EMPH,
  Musik -16 LU. [CM-21, CM-12, CM-22]
- Clip-Plane-Bug: `new THREE.Plane(n, c)` hält Referenz auf n; Z-Fighting Turmboden; Lichter als Raum-Kinder doppelt hoch. [CM-19]
- Wiederverwendbar: `clock.js` (Uhrwerk physikalisch korrekt), Uhrdeckel-Übergang, Pop-up-Aufbau, `pennyDrop`, Captions-Skript,
  `cut_gaps.py`. Für künftige Videos: Ein- und Ausgang symmetrisch (raus = umgekehrter Eingang).

## 2026-12-13 – Molasses / Boston v1-v6 (abgeschlossene Fallstudie, nicht ändern) (LEARNINGS (8)-(13))
- Melasse rot/mauve/milchig → Grade clippt Braun, Clearcoat spiegelt Himmel → weicher Toe in post.js, Werte in VISUAL_STANDARDS. [CM-15]
- Outro-Glitch → Tiefenpuffer (near .1/far 6000) → near an Blickdistanz koppeln. [CM-19]
- 628 Frames mit unscharfer Hauptfigur → CoC-Uniforms nur im Konstruktor, Labels im Blur, Fokus auf Koordinate → im Kern behoben,
  Blur-Probe als Pflicht nach Kamera-/DOF-Änderung. [CM-12, CM-13]
- Waage über der Tischkante, Glas mit Himmels-Schleier (2x). [CM-06, CM-16]
- Vögel eingefroren in Zeitlupe → teilen die Story-Uhr → eigene Echtzeit-Uhr. [CM-20]
- Extern (SHORTS_REGIE-Analyse): Einstieg Brettübersicht, Vorschaukarte unlesbar (braune Wand), Flut liest sich als Boden. [CM-01, CM-02]
- Wiederverwendbar: `outdoor.js`, `buildings1919.js`, `streetlife1919.js`, `charprops.js`, `sunfx.js`, `reflect.js`, stick3d v10,
  SFX-Bibliothek (~490 CC0/CC-BY), Zeitlupe/Rewind als Zeit-Remap.

## 2026-12-13 – Ice "How He Got Rich Selling Ice" (LEARNINGS (14))
- Kamerasprung an jedem linearen Key → Kriechen im camTrack springt zurück → Kriechen in den End-Key einbacken (nur ice.js). [CM-07]
- 14 Schal-Wipes verdecken Schlüsselwörter → max. 3 Wipes ≤ 6 f. [CM-10]
- Zeilen ohne Bild, falsche Mimik ("melts away" mit Grinsen) → Shotliste ohne Bildbeweis pro Sinneinheit. [CM-03]
- Weiße Frames → Pop mit scale 0. [CM-17] · Kamera durchs Gefängnis erst vom Bewerter bemerkt. [CM-08, CM-25]
- Nachträglich mit regie_qa geprüft (2026-12-14): Hook-Figur verlässt das Bild 01,2-02,4 s [CM-01], Vorschau 02,0 s
  angeschnitten [CM-02], Near-Clipping 15,37 s [CM-08], Segel-Wipe 10,03 s deckt 100 % [CM-10], Export endet 0,16 s nach dem
  letzten Wort [CM-23].
- Astra (ChatGPT) erkannt: Eisblock als zweite Hauptfigur, Brett-Reise Winter → Tropen, Hero-Querschnitt, Loop.
- Wiederverwendbar: `iceworld/icefx/icecast` als Muster für Themen-Module, Layout-Vertrag `ice_layout.js`, `camTrack` aus ice.js.

## 2026-12-13/14 – Produktionssystem (keine Videoproduktion)
- SHORTS_REGIE (Sichtprüfung statt Noten), QA-Regeln 1-8 (camcheck, dense, Review-Export), Team-Workflow (6 Phasen), Lernsystem
  (dieses Verzeichnis). Für künftige Videos: Phase 1 beginnt mit COMMON_MISTAKES + CREATIVE_MEMORY.

## 2026-12-14 – copper (Why Old Ships Wore Copper Pants)
- Bolzen 33,5-35,2 s unklar → kein Vorher-Zustand, Beweisstück nur ein Kopf, Kamera hinter der Figur → intakter Nachbarbolzen gleicher Form, ganzer Bolzen mit eingeschnürtem Hals, Figur dreht sich zur Linse (3/4-Kamera) [CM-26]
- Schnittmodell 44,1-44,6 s halbtransparent → Front-Platte glitt mit transparentem Material weg → deckend und offen im Schnitt [CM-16]
- COPPER-Label unscharf trotz Fokus → Label ohne depthWrite, DOF las die Tiefe des Hintergrunds hinter transparentem Wasser → depthWrite + alphaTest für Labels in DOF-Fenstern [CM-12]
- Intakter Bolzen las sich blau → metallischer Sechskant spiegelt im Rumpfschatten den Himmel → metalness 0,2 + leichte emissive Eigenfarbe [CM-15]
- Schild 50,4-50,8 s in Untertitelzone → Kranfahrt schiebt es nach unten → Schild nach hinten versetzen, über die ganze Wortzeit per Pick-Render prüfen; zwei Varianten verworfen (Mast verdeckt, Rand) [CM-27]
- Doppelschnitt 15,93/16,3 s → Folgekamera springt beim Standortwechsel der Figur schon mit → Szenenschnitt auf denselben Frame legen [CM-07]
- ChatGPT/extern erkannt: fehlender Vorher-Zustand (allgemeine Regel), Schild in Untertitelzone, Reißschwenk bei 15,9 s – Claude hatte den Bolzen nur als „Gesicht abgewandt“ notiert, nicht als Erklärungsproblem
- Wiederverwendbar: FX.bolt (intact + eaten, copperfx.js), FX.galvanic Labels/Ring, Story-Muster Thumbnail-Kamera `?thumb=x,y,z,lx,ly,lz,fov`
- In Komponenten behoben: copperfx.js (Labels depthWrite, Bolzenmaterialien) · OFFEN: Thumbnail-Kamera und Schild-Prüfung nur in stories/copper.js bzw. manuell
- Für künftige Videos: „intakt → Veränderung am selben Objekt → Reaktion“ (VISUAL_STANDARDS); eine nähere Linse braucht Haltepunkte je Objekt statt linearer Fahrt
- Korrekturrunden: 1 (mit 2 kleinen Nachkorrekturen nach eigenem Vorher/Nachher) · Teilrender statt Komplettrender: ja
- **V2-Lehre (allgemein):** V1 erklärte per Behauptung + Requisit, V2 per sichtbarem Vorgang an EINEM Objekt (Schnittmakro, Werkbank, Zeitraffer, Vorbote). Ursache: Regieplan fragte nicht pro Satz nach Blickziel und Beleg-Frame → jetzt Pflichtspalte + Mindeststandard + gate [CM-03]
- Kupfer wirkte als Ziegel → Env-Capture mit hellem Kai → gemaltes Studio-Env + Glanzband-Shader, jetzt `reflect.js` (Modul)
- Figur rutschte aus gerahmten Halten → eingebautes Kriechen → `noCreep` [CM-28]; Pick-Render zeigte falschen Ausschnitt → Kamera las `handPos` [CM-29]
- camTrack war in 10 Stories kopiert [CM-07] → `camera.js camTrack`, pixelgleich umgestellt
- Vollrender war gerechtfertigt (Material in fast jeder Einstellung); Teilrender bleibt Standard für lokale Fehler

## 2026-12-15 – eiffel (Why The Eiffel Tower Grows In Summer)
- 0-39,97 s Stimme doppelt so schnell/Oktave höher, Sprache endet 19,5 s → 24-kHz-TTS mit `read_wav` roh in den 48-kHz-Mix → `dsp.read_wav_at` + Sprachprüfung im Export (Zeitmaßstab, Stichwörter per faster-whisper, letztes Wort) blockt `gate` [CM-30]
- 0-3,5 s Hook zeigte nur Turmspitze + Skala ("gehört zu irgendeinem Messgerät") → Totale fehlte → ganzer Turm + Lupen-Einsatz mit Linie zur Spitze; nur EIN Messkreis gleichzeitig [CM-01]
- 28,7-30,2 s Kippen im Ganzturm-Shot unsichtbar (Weg 1-2 % der Bildhöhe) → kleine Bewegung im Totalen nie allein zeigen → gestrichelte Neutrallinie + Schnitt aufs Messinstrument (Punkt + Spur)
- 36,6-39,5 s Endbild: Turm links raus, Glas klein → zwei 64 Einheiten entfernte Motive passen im 9:16 nur aus der Achse hinter dem nahen Objekt → Kamera vorab rechnen (NDC-Projektion), nicht probieren [CM-05]
- 39,67 s HUD-Einsatz über der Iris → opakes Iris-Feld wird im Opaque-Pass VOR allen transparenten Overlays gezeichnet, renderOrder wirkt nur innerhalb eines Passes → Overlay-Flächen `transparent: true`
- 14,4 s "still" abgehackt + Klick → Klon-Gate schneidet Wortende in 20 ms; Tick-SFX lag darauf → `dsp.soften_cuts(only=…)`, SFX nie aufs Wortende [CM-31]
- 2x `//`-Kommentar mitten in Einzeiler (TIPJ weg; Syntaxfehler → 10 min Timeout) → `seq.cjs` bricht vor `__ready` sofort ab, `node --check` nach Story-Edits [CM-18]
- ChatGPT/extern erkannt: Tonfehler (Claude hatte nur LUFS/Stille gemessen), Hook-Bezug, Kippen, Endbild, abgehacktes "still". Claude selbst: Iris-Reihenfolge, Grashalm (offen), Schnittkanten-Messung.
- Wiederverwendbar: `dsp.read_wav_at`, `dsp.soften_cuts`, `regie_qa speech_check`, `seq.cjs` Fail-fast; HUD-Einsatz + gestrichelte Neutrallinie (Story-lokal in `stories/eiffel.js`)
- In Komponenten behoben: dsp.py, regie_qa.py (final/reviewpack/gate), seq.cjs · OFFEN: Lupen-Einsatz als Modul (`hudInset`) verallgemeinern
- Für künftige Videos: Totale + Messdetail gleichzeitig im Hook; jeder Export wird gegen die echte Sprachdauer geprüft; Endbild mit zwei Motiven rechnen
- Korrekturrunden: 1 große + 1 Feinschliff · Teilrender statt Komplettrender: ja
- Creator (direkt, nach Freigabe): "eher langweilig" → Ursache (eigene Einschätzung, Vermutung): Thema ohne Konflikt/Gefahr, Erklärung als Faktenreihe, Helfer-Figur reagierte nur (Mimik, Jubel) statt zu handeln; alle Prüfungen waren technisch → Themenprüfung, Zuschauerprüfung, Dimensionen D1-D7, feste Unterhaltungsfragen an ChatGPT [CM-32]

## 2026-12-15 – dazzle (Why Warships Were Painted Like Zebras)
- Hook 0-3 s Profile/Rücken im Tauziehen → zweite Figur stand zwischen Linse und erster → kameraseitig daneben, `pull` .6, Ruck + Loslassen [CM-32]
- Endbild 40 s Figuren < 10 % Höhe → Totale aus der Story-Kamera übernommen → eigene Endkamera 5,5 vor den Figuren [CM-05]
- 3,33 s verschmiertes Zwischenbild → 3-Frame-"burst" zwischen zwei Einstellungen → harter Schnitt ("cut") [CM-07]
- Pick-Render weiß → Wortmarke `K.which` gab es nicht (undefined → NaN-Kamera) → `gen_keys.py` erzeugt strikten Proxy [CM-17]
- Lappen 8,0 s ohne Hand → Haltepunkt außer Armreichweite → Haltepunkt in Reichweite (Figur mitführen zeigte nur den Rücken) [CM-06]
- ChatGPT/extern erkannt: Pointen mit abgewandtem Gesicht, Zebra-Strecke ohne Handlung, verspielte Plopps beim Versenken (zu leicht für Todesthema).
- Wiederverwendbar: Überhol-Choreografie `zebAt`, Endkamera-Muster `ENDCAM`, `THUMBS.id.hide`, strikte Wortmarken (gen_keys.py).
- In Komponenten behoben: QA_TEMPLATE P18/P19 · OFFEN: `hide` + strikte Keys sind Story/Folgenskript, noch nicht in thumb.js / gemeinsamem Generator.
- Für künftige Videos: Pointen-Bild (Gesicht + Auslöser + Reaktion) pro Gag schon in den Schlüsselbildern prüfen; Thumbnail-Kamera per Projektion.
- Korrekturrunden: 1 · Teilrender statt Komplettrender: ja (≈ 75 % der Frames, kein Vollrender)
- V2–V5b (Creator wollte weiterarbeiten): ChatGPT V5 „veröffentlichungsreif“. Größter Gewinn kam aus Handlung, nicht aus Technik:
  Atelier-Fehlversuch (Rollos), Verlustbuch statt Draufsicht, mitfahrende Zeitlupe, gestaffelte Reaktion mit schwebender Mütze.
- ChatGPT-Leitsatz V5 (Vermutung bis Analytics): Information wird unterhaltsam, wenn Figuren das Problem selbst erleben, scheitern
  und eine Lösung probieren. Dazu: jede Figur braucht ein Ziel; Reaktionen brauchen eigene Zeit (≥ 10 Frames vor einem Schnitt);
  Figuren reagieren unterschiedlich; das erste Bild verkauft die Besonderheit des Themas (Muster als Form, nicht als Fläche).
- Fehler → Ursache → Lösung: Atelier-Figuren „im Tisch“ → Position im Scheibenradius → Figuren vor den Rand [CM-06];
  schwarzer Hintergrund → Kommentar verschluckte Canvas-Befehle → Kommentar ans Zeilenende; Figur am Bildrand am Shotende →
  Auto-Push von camTrack + Sprung der Figur → Push aus, Position halten.

## 2026-12-16 – cats ("Why Ships Carried Cats")
- Koch stand IM Fass, Rattenaugen hinter dem Fass unsichtbar, 14-19 s → Welt-Fass r 2,0/h 3,4, Cast rechnete 1,1/1,7 → gemeinsame Anker (`W.anchors.barrelR/H`, `holdRope`, `notch`) und Probebild je Beat [CM-40].
- Ratte nagt "im" Tau, 18,3 s → Anker `holdRope` = Coil-Mittelpunkt, Schnittstelle liegt vorn (+z) → Anker an den sichtbaren Rand, Makro-Probe mit `?cam=` [CM-41].
- Climax 25-28 s, Simon-Jagd 32-34 s, Rattenaugen 14 s nicht lesbar → Handlung hinter Fass/Reling/Querbalken/aufgeklappter Platte → hohe/seitliche Kamera, Platte/Dach/Balken in diesen Shots ausblenden, Bild prüfen [CM-42].
- Ende ohne Pointe in einem Bild → Kerbe am 12 Einheiten entfernten Wickel → Kerbe aufs Zugtau neben der Katze [CM-43].
- Hook nur ein Matrose im Bild → Figuren nebeneinander, 9:16-Breite [CM-35, 3. Vorkommen] → `regie_qa.py ndc` vor dem Cast und Staffelung in die Tiefe.
- Kamera auf Pfotenhöhe (y 0,75, FOV 88) → Tau füllt den Vordergrund, Katze winzig; niedrige Kameras nur dort, wo nichts Dickes davor liegt (Nickerchen seitlich, Hold auf Rattenhöhe).
- ChatGPT/extern erkannt (X1): Climax verdeckt, Simon unsichtbar, Hook-Stoß zu klein, "Why?" auf leerer Planke, Ende ohne gemeinsames Bild; Claude hatte Hook, Climax-Dichte und Ende selbst als Mangel notiert, Simon-Verdeckung und Planke nicht.
- Wiederverwendbar: `engine_v2/where_dump.cjs` (lebende Figurenpositionen), Story-Override `?cam=px,py,pz,lx,ly,lz,fov`, `catsworld.js` (Quai, Segelschiff, aufklappbarer Hold, Fluss), `catscast.js` (Tierfiguren auf Sockel, Ratten, Sänfte), Reaktionsshot relativ zu `head()`.
- In Komponenten behoben: nichts nach `docs`/Modulen verallgemeinert (Welt/Cast sind episodenspezifisch) · OFFEN: Maßvergleich Welt↔Cast automatisch, Verdeckungs-Check in `camcheck`, Pfotenhöhen-Preset.
- Für künftige Videos: Layout-Vertrag + Wortmarken + parallele Agenten funktionieren; danach früh `where_dump`/`?cam=` nutzen; vor Teilrender mit `regie_qa.py patch` statt von Hand; ≥ 4 niedrige Kameras im Plan, nicht erst nachträglich.
- Korrekturrunden: 3 (V2 ChatGPT, V3 + V4 Bildregie, vom Creator über die Ein-Runden-Regel hinaus gewünscht) · Teilrender statt Komplettrender: ja (von Hand, ca. 30 % der Frames je Runde)

## Eintrag pro Produktion (Vorlage; `regie_qa.py learn` erzeugt einen Entwurf)
```
## <Datum> – <Folge> (<Titel>)
- <Fehler, Zeitcode> → <Ursache> → <Lösung> [CM-xx]
- ChatGPT/extern erkannt: <was Claude übersehen hatte>
- Wiederverwendbar: <Komponente/Technik, Datei>
- In Komponenten behoben: <Datei> · OFFEN: <was noch Story-lokal ist>
- Für künftige Videos: <Regel; ggf. nach COMMON_MISTAKES / VISUAL_STANDARDS übernommen>
- Korrekturrunden: <n> · Teilrender statt Komplettrender: <ja/nein>
```
