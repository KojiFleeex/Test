# QA – pigeon
Bekannte Fehlerarten mit `[CM-xx]` aus docs/knowledge/COMMON_MISTAKES.md taggen (z. B. "15,37 s Near-Clipping [CM-08]"); `regie_qa.py learn` zählt sie.
Status je Zeile: **belegt** (mit Zeitcode UND Prüfdatei; Beleg = eigene Beobachtung, keine Note) · **Mangel** · **ungeprüft** · **entfällt** (mit Grund).
Ein Blick in den Quellcode belegt keine Bildwirkung. Keine Noten, keine erfundenen Zuschauerreaktionen.
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py gate <folge> --stage full|final` prüft diese Datei.

## Vorabprüfung (vor dem ersten vollständigen Render)
| Prüfung | Status | Zeitcode | Datei/Clip | Beobachtung (wörtlich, was sichtbar ist) | Konsequenz |
|---|---|---|---|---|---|
| V1 Kontaktbogen (Hook 0/0,5/1/2/3 s, A/B/C, kritische Shots) | belegt | 0–47,9 s | qa/contact_sheet.jpg | 0 s: Korbwand unten, schräger Deckel links oben, Soldaten mit Brodie-Helmen dahinter, noch keine Taube [Hook-Frame 0 schwach]. 0,5 s: Helm fliegt als dunkle Scheibe oben. 1 s: Taubenauge im Deckelspalt. 2,6 s (A): Taubenkopf mit oranger Iris groß unten Mitte. 28,9 s: Taube im Profil vor Laubkugel, Flügel nach unten. 31,5 s (B): Taube fliegt über Lichtung. 39,0 s (C): Stille, Soldaten blicken auf, Korb offen hinten. 46,3 s Vorschau: Wart lacht, verbundene Taube auf der Hand. | Kamera Hook 1,5 s, Taubenaufstieg auf 0,3–1,3 s vorgezogen (vorher 1,2–2,5 s); Stille-Kamera vom Stamm weg versetzt; Steg-Totale tiefer, Blick entlang des Stegs |
| V2 Empfehlungstest 2 Karten 160x284, erst ohne Text | belegt | 46,3 / 17,8 / 27,0 s | qa/cards.jpg | K1: lachender Mann mit Mütze hält eine graue Taube mit grünem Hals vor der Brust, Holzsteg, helle Wand rechts. K2: offener Weidenkorb mit zwei blau-grauen Taubenköpfen, dunkle Figuren oben angeschnitten – Tauben klein, Korb dominiert. K3: besorgter Soldat mit Brille, Taube auf seinem Finger links, Himmel blau. Graustufen: K1 trennt Kopf/Taube gut, K2 matschig. | K1 als Vorschau, K3 als Alternative; K2 verworfen |
| V3 Bewegungsprobe 0-3 s (stumm, dann Ton) | belegt (Bilder), Ton ungeprüft | 0–3 s | qa/probe_hook_punkte.jpg, probe_hook_kontakt_12.jpg | F0 Korb + Deckel + Soldaten; F30 Taubenauge im Spalt zwischen Korbwand und Deckel; F89 Taubenkopf groß mit Iris und Schnabel, Soldat mit Brille dahinter schaut zum Korb. Echtzeit-Fluss und Ton nicht beurteilbar (U2/U3). | Frame 0 noch ohne Taube: Taube steigt ab 0,3 s; offen für Review |
| V4 Bewegungsprobe schwierigster Moment (Anfang/Wendepunkt/Ende, Kontakt-Nachbarframes) | belegt (Bilder) | 26,0 / 28,9 / 33,0 s | qa/probe_held_punkte.jpg, probe_held_kontakt_867.jpg, _972.jpg | F780: Taube von hinten auf dem Kistenrand, Major lächelt dahinter. F867 (Treffer): Taube im Profil, linker Flügel steil nach unten, Feder- und Mündungseffekt im Bild nicht erkennbar [Mangel: Treffer nicht sichtbar lesbar]. F989: Kamera fährt hoch, Laub/Waldplatte vorne, Taube klein. Ende-Probe: F1152 Wart von der Seite, F1380/F1436 Wart mit verbundener Taube vor der Brust. | Treffer-Lesbarkeit als bekannte Schwäche ins Review; Echtzeit U3 |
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
| T3 Review-Export 720p mit Ton < 30 MB erstellt | ungeprüft | | qa/*_review_720p.mp4 | | |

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
