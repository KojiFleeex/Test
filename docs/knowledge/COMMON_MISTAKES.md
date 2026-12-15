# COMMON_MISTAKES.md
Wiederkehrende Fehler und wie sie VOR dem Render verhindert werden. Phase 1 lesen, Phase 3 vor dem Vollrender als Checkliste.
Befunde in QA.md / BEOBACHTUNGEN.md mit `[CM-xx]` taggen; `regie_qa.py learn` zählt Vorkommen. Ab 2 Vorkommen gilt:
Ursache beheben (Spalte "Ursache behoben"), nicht nur das Symptom.
Spalten: **Vorkommen** = Folgen mit Befund · **Vorbeugung** = was vor dem Render getan wird · **Prüfung** = womit es auffällt ·
**Ursache behoben** = ja (wo) / teilweise / OFFEN.

## Bild und Komposition
| ID | Fehler | Vorkommen | Vorbeugung vor dem Render | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-01 | Hook ohne erkennbares Motiv: Brettübersicht/Titel als Einstieg, Figur verlässt in 0-3 s das Bild | Molasses v1-v6 (Brett), Ice (01,2-02,4 s) | REGIE.md zwei Eröffnungen; 0/0,5/1/2/3 s im Kontaktbogen; Figur in allen Hook-Frames per NDC-Projektion innerhalb \|x\|<0,8 | `stills`+`sheet`, Probe 0-3 s, `gate` (Probe 0-3 s Pflicht) | teilweise (Gate erzwingt Probe, nicht die Bildwirkung) |
| CM-02 | Vorschauframe unlesbar: Figur angeschnitten, Ursache fehlt, braune Wand | Boston-Karte, Ice 02,0 s und 33,0 s | 3 Kandidaten in qa_plan, Karte 160x284 ohne Text, wörtlich beschreiben | `cards`, `reviewpack` (Graustufen) | teilweise (Werkzeug da, Komposition bleibt Handarbeit) |
| CM-03 | Sinneinheit ohne eigenes Bild / leeres Makro (nur Bretter, Schnee, Kiste) | Ice R1 ("$4,500", "100 tons"), Ice 16,8 s Schuppentür, Molasses (lange statische Halte), copper| Shotliste pro Sinneinheit mit Bildbeweis in REGIE.md | Kontaktbogen Szenenanfang/-mitte/-ende | ja, organisatorisch (Copper V2: REGIE_TEMPLATE pro Satz Änderung/Blick/Beleg-Frame, `gate` verlangt `f <nr>` je Sinneinheit) |
| CM-04 | Gesichter zu klein, Hinterkopf auf Zeilen über die Person, Hut über den Brauen | Pisa, Molasses v3/v4, Ice, copper| Kopf ≥ 10 % Bildhöhe in Figurenshots; `faceCam`; Mützen höher (stick3d v10) | Karten + dense-Bögen | teilweise (stick3d Mützen; Kamera bleibt Story) |
| CM-05 | Figuren/Labels am Bildrand abgeschnitten (9:16 nur ~17-30° horizontal) | Pisa, Big Ben, Molasses (Anwalt), Ice (Händler Kalkutta), copper, eiffel, dazzle| Platzierung per `project()` über ALLE Frames des Shots; Label-`fit`-Pass (≤ 82 % Breite), Eiffel (Endbild 36,6-39,5 s), Dazzle (Endbild-Figuren < 10 % Höhe, Thumbnail-A-V2-Versuche am Rand) | Probe mit NDC; dense | ja (Werkzeug `regie_qa.py ndc` rechnet Bildlage vor dem Render; Label-fit Story-lokal) |
| CM-06 | Requisiten unlesbar (Grundkörper, Schwamm = Brot) oder schwebend/über der Tischkante | Pisa, Molasses v4 (Waage) | Silhouette + Farbe prüfen; Box3 gegen `buildOutdoor({table})` | Stills in Zielauflösung | teilweise |
| CM-26 | Veränderung ohne Vorher-Zustand: Schaden/Effekt nur am Ende gezeigt, kein intaktes Vergleichsobjekt, Beweisstück zu klein/abgewandt | Copper (33,5-35,2 s Bolzen: nur Kopf, Jack dreht sich weg) | Regel „intakt → Veränderung am SELBEN Objekt → Reaktion“: intaktes Gegenstück im selben Bild, Beweis ≥ 0,7 s scharf in 3/4 neben dem Gesicht, außerhalb der Untertitelzone | Kontaktbogen Beweis-Shot; Karte 160x284 | teilweise (Regel VISUAL_STANDARDS; Prüffall P13; Copper FX.bolt `intact`) |
| CM-27 | Schild/Label wandert während einer Kran-/Fahrtbewegung in die Untertitelzone (~62-72 % Höhe) | Copper (50,4-50,8 s „ALMOST 400“) | Schild-Bildhöhe per NDC über ALLE Frames seiner Sprechzeit ≤ 60 %; lieber nach hinten/oben als größer | Pick-Render Anfang/Mitte/Ende der Wortzeit | teilweise (Copper V2: Schilder nebeneinander 40-55 % belegt, Mindeststandard + P14; automatischer NDC-Check OFFEN) |

## Kamera und Bewegung
| ID | Fehler | Vorkommen | Vorbeugung vor dem Render | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-07 | Kamerasprung an Keys (Kriechen springt zurück, outExpo-1.-Frame, gelerpter Blickpunkt) | Snow Rail, Pisa (39 Sprünge), Molasses camTrack, Ice 15,07 s | `camTrack` aus `stories/ice.js` kopieren, Burst-Ease, Blickrichtung slerpen; geplante Schnitte in `cuts` | `camcheck` (Geschwindigkeits-/Positionssprung) | ja (Copper-Abschluss: `camTrack` + `burstEase` in `camera.js`, neue Stories importieren statt kopieren) |
| CM-08 | Kamera durch Wände/Objekte, Near-Clipping | Snow Rail (Schienen), Pisa (Grubenkante), Ice (Gefängnis, 15,37 s `ice_paint`), copper, eiffel, dazzle| Flugbahnen gegen Region-Boxen; near ≤ .05 nur bei Ultraweitwinkel; aus Gruben erst steigen | `camcheck` (Near-Clipping, In/hinter Objekt) | ja (Prüfung automatisch, 15 s/Short) |
| CM-09 | Licht-/Schatten-Pop beim Preset- oder Lampenwechsel (liest sich als Schnitt) | Pisa, Snow Rail (Schattenbereich) | Presets 12 f überblenden, shadowFocus/Radius gleiten | `camcheck` meldet keine Licht-Pops → dense + motion_profile | teilweise (Regel; keine Licht-Mathematik) |
| CM-10 | Zu viele/zu lange deckende Wipes, Weißblitze auf Schlüsselwörtern | Ice (14 Schal-Wipes), Big Ben (Flash, akzeptiert) | max. 3 Objekt-Wipes ≤ 6 f, nie auf Schlüsselwort; sonst Flug ≥ 30 f | dense (100 % deckende Kacheln), camcheck | OFFEN (keine automatische Wipe-Zählung) |
| CM-11 | Tote Halte / Standbild-Gefühl oder umgekehrt unruhige Kamera | Pisa (hold 49 %), Big Ben, Molasses v3 (Frame-Diff 17 vs 9) | Halte orbiten .2°/f + Push, Drift ≤ .8°; hold ~20 % | `motion_profile.py` (Messhilfe), dense | ja (camTrack Hold-Bögen) |
| CM-28 | Eingebautes Kriechen/Bogen auf "linear"/"hold"-Keys schiebt die Figur aus dem Bild bzw. die Kamera in den Kopf | Copper V2 (Hook/Ende, 1884) | Bei gerahmten Halten `noCreep` (5. Element = 1) setzen; Figur per Pick-Render an Anfang/Mitte/Ende prüfen | Pick-Render, camcheck | teilweise (Flag da, Default unverändert) |
| CM-29 | Kamera-/Fokusfunktion liest Figurenzustand (`handPos`) → im Pick-/Teilrender veralteter Wert aus dem Vorframe, falscher Ausschnitt | Copper V2 Schmiede 58,5 s | Kamera/Fokus nur aus reinen Posen (`where`, `head`, SPOT); Hände erst nach `act` lesen (FX, Glint) | Pick-Render einzelner Frames ≠ Sequenz | ja (Regel in ANIMATION_LIBRARY) |

## Unschärfe, Fokus, Text
| ID | Fehler | Vorkommen | Vorbeugung vor dem Render | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-12 | Ganzbild-Blur / Hauptfigur unscharf (Tilt-Shift-Band zu eng, Fokus auf fester Koordinate) | Pisa, Big Ben v7, Molasses v4 (628 Frames) | Blur nur in EMPH/CHR-Fenstern; Fokus `anchor("head")`; range ≥ 3×near | `blur_probe.cjs` + `blur_report.py`, camcheck (Fokus daneben) | ja (post.js CoC-Uniforms + Schärfezone im Kern) |
| CM-13 | Labels/Schilder/Untertitel geblurrt oder bewegungsverwischt | Molasses v4, copper| Labels nur in `ctx.overlay` | Stills mit Bewegung | ja (engine.js overlay) |
| CM-14 | Bewegungsunschärfe zu stark (Schlieren) | Pisa (.5), Molasses v4 | mb ≤ .38, gedämpft bei großen Figuren | camcheck (Geisterbild-Risiko) | teilweise |

## Material, Farbe, Technik
| ID | Fehler | Vorkommen | Vorbeugung vor dem Render | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-15 | Farbe kippt unter dem Grade (Melasse rot/mauve/milchig, Metall im Gegenlicht schwarz) | Molasses v1-v4, Big Ben (Penny) | Material als Still unter 2 Lichtlagen prüfen; Werte aus VISUAL_STANDARDS | Stills + lookcheck (Messhilfe) | ja für Grade (weicher Toe in post.js), Materialwerte dokumentiert |
| CM-16 | Glas/transparente Fläche legt Schleier über den Inhalt (auch: Schnittmodell öffnet per halbtransparenter Platte) | Molasses (Waage, Thermometer) 2x, Copper (44,1-44,6 s Schnittmodell) | Glas opacity ≤ .12, envMapIntensity ≤ .25, kein clearcoat; Füllung emissive | Still | teilweise (Copper: copperfx Schnittmodell öffnet deckend, Labels depthWrite; Prüffall P15; gemeinsames Glas-Preset OFFEN) |
| CM-17 | Komplett weiße/schwarze Frames durch Pop mit scale 0 | Ice, Dazzle (undefinierte Wortmarke `K.which` → NaN-Kamera → weiße Pick-Bilder) | Pop ab 1e-4 | `short_qa.py` (leere Frames), dense | ja für Wortmarken: `gen_keys.py` erzeugt `K`/`KE` als strikten Proxy (unbekannter Name → Fehler); Pop-scale weiter offen |
| CM-18 | `// Kommentar` mitten in Einzeiler kommentiert Rest aus (still kaputt) | Pisa 2x, Big Ben 2x, Eiffel 2x (TIPJ auskommentiert → ReferenceError; Syntaxfehler → 10 min Render-Timeout), dazzle| Kommentare bei Skript-Ersetzungen nur als `/* */`; nach jeder Story-Änderung `node --check v2/stories/<folge>.js`, Dazzle 1x (Inline-Kommentar in Python-Ersetzung, sofort per `node --check`) | `node --check`; `seq.cjs` bricht bei Seitenfehler vor `__ready` sofort ab (statt Timeout) | ja (seq.cjs Fail-fast 2026-12-15) + Regel |
| CM-19 | Tiefenpuffer-Glitch / Z-Fighting bei großen Distanzen oder deckungsgleichen Flächen | Molasses (Outro), Big Ben (Fleckenboden) | near = clamp(lookDist*.015, .1, 25); Flächen 0,05 versetzen | Outro-Frames in Zielauflösung | ja (outdoor.js `OD.update`) |
| CM-20 | Zeitlupe/Freeze friert Dinge ein, die weiterleben sollen (Vögel) | Molasses v6 | eigene Echtzeit-Uhr für lebende Elemente | Probe über das Freeze-Fenster | ja (streetlife1919 Vogeluhr) |

## Ton
| ID | Fehler | Vorkommen | Vorbeugung vor dem Render | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-21 | Stimme startet spät (stummer Vorlauf) → Swipe | Big Ben v7 | Stimme ab Frame 1-3 (`PRE ≤ 3`), Bild-Intro unter die Stimme | `final` (Tonlücken), U1 extern | ja (Standard PRE 3) |
| CM-22 | Musik zu laut / Rauschen / Dauerkulisse | Big Ben v6-v8, Norm Films | Musik ≥ 16 LU unter Stimme, SFX-Bus ≥ 6 dB unter Stimme, -14 LUFS | `final` (LUFS), U1 extern | teilweise |
| CM-23 | Export endet zu knapp nach dem letzten Wort | Ice (0,16 s) | ≥ 0,5 s Nachlauf einplanen | `final` (Ende letztes Wort) | ja (Prüfung) |

## Prozess
| ID | Fehler | Vorkommen | Vorbeugung | Prüfung | Ursache behoben |
|---|---|---|---|---|---|
| CM-24 | Notenschleife statt Befund (Plateau ~6,3 trotz 10+ Runden) | Pisa (21 Runden), Big Ben, Molasses, Ice | Abnahme nur mit Befund + Zeitcode; externe Bewertung (ChatGPT) | `gate` (warnt bei x/10) | ja (SHORTS_REGIE + Gate) |
| CM-25 | Fehler fällt erst dem Bewerter/Creator auf, obwohl prüfbar | Ice (Gefängnis-Flug), Molasses (Tischkante) | camcheck + Proben vor dem Vollrender | `gate` Stufe full | ja (Gate) |
| CM-30 | Quelle mit anderer Samplerate roh in den Mix gelegt (24-kHz-TTS als 48 kHz) → Stimme doppelt so schnell und eine Oktave höher, Sprecher endet bei 19,5 s; LUFS, Stilleprüfung und words.json melden nichts | Eiffel V1 (ChatGPT-Review) | Mix-Quellen nur über `dsp.read_wav_at` (resampelt auf SR); `regie_qa final/reviewpack` Sprachprüfung (Dauer, Zeitmaßstab per Hüllkurve, Stichwörter per faster-whisper) blockt `gate` | Tonspur der AUSGELIEFERTEN Datei | ja (dsp.read_wav_at + Gate) |
| CM-31 | Stimmklon/TTS schneidet Wortenden hart ins digitale Nichts (−24 → −74 dB in 20 ms) → Wort klingt abgehackt, ein SFX auf derselben Stelle wird als Klick gehört | Eiffel ("still" 14,4 s, Creator + ChatGPT V2) | Effekte nicht genau auf ein Wortende legen; `dsp.soften_cuts(v, report=…)` listet alle harten Kanten; gemeldete Stellen per `only=[(t0,t1)]` mit 35-ms-Fade glätten, beste Lösung = Neuaufnahme | Hüllkurve 5 ms um die Stelle; Hören (U1) | ja (dsp.soften_cuts + `final`/`reviewpack` listen harte Wortenden als Hinweis) |
| CM-32 | Technisch sauber, aber langweilig: Faktenreihe statt Geschichte, Figuren stehen neben dem erklärten Objekt und wechseln nur die Mimik, neue Kameraperspektive statt neuer Handlung | Eiffel V3 (direktes Creator-Feedback 2026-12-15: "eher langweilig"), dazzle| Themenprüfung vor dem Skript; REGIE.md *Zuschauerprüfung* (Beat-Tabelle, drei langweiligste Stellen, Figuren als Schauspieler) vor jeder Animation; QA D4-D6, Dazzle (ChatGPT: Pointen mit abgewandtem Gesicht im Hook, Lappen vor dem Lächeln, Endfiguren winzig) | `gate` (REGIE Zuschauerprüfung, QA D4-D6 nie 'belegt', Mangel blockt); ChatGPT feste Unterhaltungsfragen; Creator | teilweise (Vorlagen + gate 2026-12-15; Pointen-Prüffall P18 im QA_TEMPLATE 2026-12-15; Dazzle V5b extern „veröffentlichungsreif“ + Creator-Freigabe nach Umbau auf Figurenhandlung (Fehlversuch Atelier, Verlustbuch, gestaffelte Reaktion) → REGIE_TEMPLATE-Felder „Figuren erleben das Problem“ und „Reaktionszeit + erstes Bild“ 2026-12-15; Wirkung nur extern prüfbar) |
