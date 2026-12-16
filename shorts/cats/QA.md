# QA – cats
Bekannte Fehlerarten mit `[CM-xx]` aus docs/knowledge/COMMON_MISTAKES.md taggen (z. B. "15,37 s Near-Clipping [CM-08]"); `regie_qa.py learn` zählt sie.
Status je Zeile: **belegt** (mit Zeitcode UND Prüfdatei; Beleg = eigene Beobachtung, keine Note) · **Mangel** · **ungeprüft** · **entfällt** (mit Grund).
Ein Blick in den Quellcode belegt keine Bildwirkung. Keine Noten, keine erfundenen Zuschauerreaktionen.
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py gate <folge> --stage full|final` prüft diese Datei.

## Vorabprüfung (vor dem ersten vollständigen Render)
| Prüfung | Status | Zeitcode | Datei/Clip | Beobachtung (wörtlich, was sichtbar ist) | Konsequenz |
|---|---|---|---|---|---|
| V1 Kontaktbogen (Hook 0/0,5/1/2/3 s, A/B/C, kritische Shots) | Mangel | 0-3 s, 18,4 s, 27,6 s, 39,6 s | qa/contact_sheet.jpg | 0,0/0,5/1,0 s: Katze links auf rotem Kissen, zwei Matrosen mit Tau rechts, beide nur ~10 % Bildhöhe, Stoß nicht zu erkennen; 2,0 s Streifen-Matrose neben der Katze, großes Tau im Vordergrund; 3,0 s Katze auf dem Rücken, Pfoten oben. A (0,8 s) wie 0,5 s. B (18,4 s) Knickohr am Tau, Fasern liegen, Ratte angeschnitten. C (27,6 s) Katze sitzt klein am Regal-Ausgang neben Fass. Vorschau 39,6 s Katze klein am Kai. | Hook-Kamera näher, C und Vorschau größer (Korrekturrunde) |
| V2 Empfehlungstest 2 Karten 160x284, erst ohne Text | Mangel | 39,6 s / 27,6 s / 8,0 s | qa/cards.jpg | K1 (39,6 s): Schiffsdeck mit kleiner orangefarbener Katze auf rotem Streifen vor Tau, viel leere Holz- und Grasfläche im unteren Drittel. K2 (27,6 s): großes braunes Fass, kleine orangefarbene Katze rechts davon, zwei Säcke unten rechts, dunkel. K3 (8,0 s): Planke zum Schiff, zwei Figuren tragen etwas Rotes mit Orange. Nur K3 liest sich als Handlung, K1/K2 zeigen Katze zu klein. | Thumbnail-Szene (Auge gegen Knickohr, THUMBS A) bauen, nicht aus dem Export |
| V3 Bewegungsprobe 0-3 s (stumm, dann Ton) | Mangel | 0,0 / 1,0 / 2,97 s | qa/probe_hook_punkte.jpg | Anfang: Figuren klein am Kai, Wendepunkt 1,0 s: Matrosen rechts, Katze links, Stoß nicht lesbar, Ende 2,97 s: Katze groß auf dem Rücken. Echtzeit-Fluss und Ton nicht beurteilt (U2/U3). | Weitwinkel-Hook enger rahmen, Stoß in L3 |
| V4 Bewegungsprobe schwierigster Moment (Anfang/Wendepunkt/Ende, Kontakt-Nachbarframes) | belegt (Standbilder) | 27,13-27,27 s, 25,6 / 27,4 / 28,0 s | qa/probe_abkuerzung_kontakt_816.jpg | Nachbarframes 814-818: Katze sitzt aufrecht am Ausgang rechts vom großen Fass, nur Ohren und Schwanz bewegen sich minimal; Ratte nicht im Bild. 25,6 s Katze am Regal, Koch am Fass; 28,0 s Katze am Ausgang, Ratte links daneben (Knickohr kommt). Sprung selbst nicht frameweise geprüft, Flüssigkeit ungeprüft (U3). | Ratte im selben Bild früher zeigen |
| V5 Material, Fokus, Text an Einzelbildern in Zielauflösung | ungeprüft | | | | |

## Abnahme (docs/SHORTS_REGIE.md Abschnitt 3)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| K1 Ausgangslage erkennbar? (Motiv, Handlung, Maßstab im kleinen Bild) | ungeprüft | | | | |
| K2 Entsteht bis 3 s eine Frage? (Veränderung Anfang → Ende) | ungeprüft | | | | |
| K3 Erklärung stumm verständlich? (Ursache + Wirkung in zwei vergleichbaren Frames) | ungeprüft | | | | |
| K4 Wohin geht der Blick? (Hauptmotiv klein + Graustufen erkennbar) | ungeprüft | | | | |
| K5 Haben die Figuren Gewicht? (Fuß/Sockel/Kontakt vor + nach Bewegung) | ungeprüft | | | | |
| K6 Material glaubwürdig? (zwei sichtbare Eigenschaften in Bewegung) | ungeprüft | | | | |
| K7 Trägt jede Kamerafahrt etwas bei? (neue Rauminfo oder Reaktion) | ungeprüft | | | | |
| K8 Marke sichtbar? (Handlung, die vom Brett/Miniaturmaßstab abhängt) | ungeprüft | | | | |
| K9 Text und Ton? (im fertigen Clip: Verständlichkeit, Synchronität, Überdeckung) | ungeprüft | | | | |
| F1 Finaler Export: Übergänge (qa/final_transitions.jpg), Länge, Format, FPS, Tonspur | ungeprüft | | qa/final_export.md | | |

## Regiefragen (Regie-Update V2, SHORTS_REGIE Abschnitt 3; Beleg = sichtbare Beobachtung, Wirkung selbst bleibt U4)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| R1 Hook: erstes Bild stumm neugierig, Handlung ab Frame 1 erkennbar? (Frame 0 + Karte 160x284) | ungeprüft | | | | |
| R2 Story: Situation ändert sich laufend, Ursache → Handlung → Folge → Reaktion sichtbar, wichtige Infos demonstriert? (längste Strecke ohne Veränderung nennen) | ungeprüft | | | | |
| R3 Kamera: jede Fahrt mit Funktion, verschiedene Perspektiven/Größenebenen, Orientierung erhalten, Lesbarkeitshalte? | ungeprüft | | | | |
| R4 Figuren: handeln aktiv, reagieren auf die Umgebung, Emotion in 160x284 erkennbar? | ungeprüft | | | | |
| R5 Welt: Hintergrund lebt, ohne die Handlung zu überlagern; Atmosphäre/Licht stützt die Geschichte? | ungeprüft | | | | |
| R6 Originalität: Moment, der nur mit unserem Diorama geht, eigener Höhepunkt, BLOKY ohne Logo erkennbar (welche Merkmale)? | ungeprüft | | | | |
| R7 Ende: Hook-Versprechen eingelöst, gestaltetes letztes Bild, keine Verlängerung? | ungeprüft | | | | |

## Qualitätsdimensionen getrennt (Creator-Feedback Eiffel 2026-12-15; keine Note, kein Durchschnitt)
Technik gleicht keinen schwachen Unterhaltungswert aus. D4-D6 sind Wirkung: Claude trägt konkrete Beobachtungen ein, Status bleibt
**ungeprüft** bis ChatGPT/Creator urteilen (wie U4); ein bekannter Mangel dort wird vor technischem Feinschliff behoben.
| Dimension | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| D1 Technische Qualität (T1-T3, K, F) | ungeprüft | | | | |
| D2 Visuelle Qualität (Komposition, Licht, Material) | ungeprüft | | | | |
| D3 Verständlichkeit (stumm verständlich, Bildbeweis je Satz) | ungeprüft | | | | |
| D4 Unterhaltungswert (Handlung statt Faktenreihe, Figuren aktiv [CM-32]) | ungeprüft | | | | ChatGPT / Creator |
| D5 Neugier und Spannung (offene Fragen, Swipe-Stellen) | ungeprüft | | | | ChatGPT / Creator |
| D6 Emotionale Beteiligung | ungeprüft | | | | ChatGPT / Creator |
| D7 Originalität (nur mit unserem Diorama, eigener Höhepunkt) | ungeprüft | | | | |

## Automatische Messungen (`regie_qa.py check <plan> <video>`)
| Prüfung | Status | Zeitcode | Datei | Ergebnis | Konsequenz |
|---|---|---|---|---|---|
| T1 Kamera-Mathematik: Geschwindigkeits-/Positions-/Brennweitensprünge, Hänger, Clipping, in/hinter Objekt, Fokus | ungeprüft | | qa/camcheck.md | jeder Verdacht frameweise am Bild bestätigt oder verworfen | |
| T2 Adaptive Prüfbögen gesehen (ruhig 2/s, dynamisch 6-12/s, Aufprall/Verdacht frameweise), Beobachtungen in BEOBACHTUNGEN.md | ungeprüft | | qa/dense/index.md | | |
| T3 Review-Export 720p mit Ton < 30 MB erstellt | belegt | 0-43,5 s | qa/cats_review_720p.mp4 | 720x1280, 30 fps, 43,5 s, 11 MB, AAC 48 kHz, -14,0 LUFS (final_export.md); Kopie `Videos\bloky\cats_v4_review_720p.mp4` | |

## Technisch nicht zuverlässig beurteilbar (bleibt ungeprüft oder extern, nie "belegt" durch Claude)
| Bereich | Status | Ersatzmessung | Datei | Hinweis | Wer prüft |
|---|---|---|---|---|---|
| U1 Ton hören: Verständlichkeit, Mischung, Rauschen, Musikwirkung | ungeprüft | LUFS, Tonlücken, Ende letztes Wort | qa/final_export.md | | ChatGPT / Creator |
| U2 Lippen-/Bild-Ton-Synchronität in Echtzeit | ungeprüft | Wortzeiten vs. Frames | | | Creator |
| U3 Bewegungsfluss in Echtzeit, Ruckeln zwischen den Abtastbildern | ungeprüft | camcheck, Doppelbilder, Stichproben | qa/camcheck.md | | Creator |
| U4 Wirkung: Humor, Spannung, Emotion beim Zuschauer | ungeprüft | - | | | ChatGPT / Creator |
| U5 Farbe/Helligkeit auf dem Handy-Display | ungeprüft | lookcheck-Werte | | | Creator |
| U6 Flimmern/Aliasing, das nur in Bewegung auffällt | ungeprüft | Frame-Differenzen | | | Creator |

## Externe Prüfung und Freigabe (bleiben immer externe Schritte, Claude setzt sie nie selbst)
| Schritt | Status | Datum | Datei | Rückmeldung | Konsequenz |
|---|---|---|---|---|---|
| X1 Unabhängiger Review durch ChatGPT (review_paket.zip → CHATGPT_REVIEW.md) | extern ausstehend | | review/REVIEW.md | | VERBESSERUNG.md |
| X2 Finale Freigabe durch den Creator | extern ausstehend | | qa/*_review_720p.mp4 | | |

Pro Szene konkrete Beobachtungen: `BEOBACHTUNGEN.md` (entsteht mit `regie_qa.py dense`; Gate lehnt 'sieht gut aus' ab).

## Prüffälle aus früheren Folgen (nur konkret beobachtete, wiederkehrende Fehler)
| Prüffall | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| P1 Gesichter lesbar: Kopf groß genug, kein Hinterkopf bei Zeilen über die Person, Hut verdeckt keine Brauen (Molasses v4) | ungeprüft | | | | |
| P2 Schilder/Zahlen/Untertitel nie geblurrt, nie bewegungsverwischt (Molasses v5) | ungeprüft | | | | |
| P3 Kein weißer/schwarzer Frame durch Pop mit scale 0 (Ice) | ungeprüft | | | | |
| P4 Kamera fliegt nicht durch Wände/Objekte, kein Near-Clipping (Ice, Pisa) | ungeprüft | | | | |
| P5 Höchstens 3 Objekt-Wipes, keiner deckend auf einem Schlüsselwort (Ice) | ungeprüft | | | | |
| P6 Requisiten auf dem Tisch, Sockel schweben nicht, Kontaktschatten da (Molasses v4, Boston-Vorschau) | ungeprüft | | | | |
| P7 Jede Sinneinheit hat ihr eigenes Bild, kein leeres Makro (Ice) | ungeprüft | | | | |
| P8 Mimik passt zur Zeile (Ice: Grinsen bei "melts away") | ungeprüft | | | | |
| P9 Kein Kamerasprung an Keys, kein Licht-/Schatten-Pop beim Preset-Wechsel (Ice camTrack, Pisa) | ungeprüft | | | | |
| P10 Unschärfe nur gezielt: Fokus auf dem echten Kopf, kein Ganzbild-Blur (Molasses v5, Pisa) | ungeprüft | | | | |
| P11 Musik leise unter der Stimme, kein Rauschen/Raumton (Big Ben, Norm Films) | ungeprüft | | | | |
| P12 Flut/Stoff liest sich nicht als Boden, Schlamm oder senkrechte Wand (Boston) | ungeprüft | | | | |
| P13 Beweis-Shot: erst intaktes Objekt/Gegenstück, dann Veränderung am SELBEN Objekt, dann Reaktion; Beweis ≥ 0,7 s scharf neben dem Gesicht (Copper, CM-26) | ungeprüft | | | | |
| P14 Schilder/Labels über ihre ganze Wortzeit (Anfang/Mitte/Ende per Pick-Render) über der Untertitelzone (≤ 60 % Höhe), nicht verdeckt, nicht angeschnitten (Copper, CM-27) | ungeprüft | | | | |
| P15 Schnittmodelle öffnen deckend im Schnitt, keine halbtransparente Platte; Labels in DOF-Fenstern mit depthWrite (Copper, CM-16/CM-12) | ungeprüft | | | | |
| P16 Pro Satz: sichtbare Änderung, Blickziel und Beleg-Frame in der Tabelle; Schlüsselbilder in Handygröße (180×320) geprüft, bevor Hintergrund modelliert wird (Copper V2) | ungeprüft | | | | |
| P17 Pick-Render einzelner Frames = Sequenzrender (Kamera/Fokus ohne Vorframe-Zustand, CM-29) | ungeprüft | | | | |
| P18 Jede Figurenpointe: Gesicht, auslösende Handlung und Reaktion im selben Bild oder unmittelbar nacheinander lesbar (kein Rücken, kein Requisit vor dem Gesicht) (Dazzle, CM-32) | ungeprüft | | | | |
| P19 Gehaltene Requisiten in Armreichweite; Wortmarken nur aus `K` (unbekannter Schlüssel → Fehler statt NaN-Kamera) (Dazzle, CM-06/CM-17) | ungeprüft | | | | |

## Korrekturprotokoll
Ursache benennen → EINE gezielte Änderung → dieselben Frames, gleicher Zeitcode + Seed neu rendern → `regie_qa.py compare`.
Nur übernehmen, wenn das Problem sichtbar kleiner ist und nichts Wichtigeres leidet. Nach 2 erfolglosen Varianten: Inszenierung
vereinfachen oder Perspektive wechseln. Keine Komplettdurchläufe für eine höhere Zahl.

| Nr | Zeitcode | Mangel | Ursache | Änderung | Vorher/Nachher-Datei | Ergebnis |
|---|---|---|---|---|---|---|

## Abschlussbericht an den Creator
- Stärkster Moment (Zeitcode):
- Gewählter Vorschauframe (Zeitcode + was man sieht):
- Belegte Änderungen:
- Ungeprüft / offen:
- Dateien: Kontaktbogen, Karten, Proben, finaler Export
