# QA – eiffel
Bekannte Fehlerarten mit `[CM-xx]` aus docs/knowledge/COMMON_MISTAKES.md taggen (z. B. "15,37 s Near-Clipping [CM-08]"); `regie_qa.py learn` zählt sie.
Status je Zeile: **belegt** (mit Zeitcode UND Prüfdatei; Beleg = eigene Beobachtung, keine Note) · **Mangel** · **ungeprüft** · **entfällt** (mit Grund).
Ein Blick in den Quellcode belegt keine Bildwirkung. Keine Noten, keine erfundenen Zuschauerreaktionen.
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py gate <folge> --stage full|final` prüft diese Datei.

## Vorabprüfung (vor dem ersten vollständigen Render)
| Prüfung | Status | Zeitcode | Datei/Clip | Beobachtung (wörtlich, was sichtbar ist) | Konsequenz |
|---|---|---|---|---|---|
| V1 Kontaktbogen (Hook 0/0,5/1/2/3 s, A/B/C, kritische Shots) | belegt | 0,0-35,2 s | qa/contact_sheet.jpg | 0-3 s: Holz-Messlupe rechts oben mit rotem Punkt auf der schwarzen Kerbe, Antenne mit Trikolore links, Ingenieur mit Brille auf der Plattform unten; Punkt steigt über die Kerbe (1,0-2,0 s) und biegt bei 3,0 s nach rechts. 2,8 s (A) Punkt erst knapp rechts der Linie. 6,5 s Totale Turm + Mast. 9,2 s Sandschleife + Klammer "≈ 15 cm". 22,1 s Helfer auf rotem Deckel, weiße Marken versetzt. 26,4 s (B) links ocker, rechts blau schraffiert. 29,3 s (C) dunkles Gitter, ockerne Kante links, blaue rechts. 34,7 s Schnee auf Deck, Punkt zurück auf Kerbe | A: Seitwärtsbewegung auf "weird" vorgezogen (Vertrag tipN, K.weird-3..+9); C: Kippen 0,9 → 1,9 verstärkt, Vergleich out_ef_c/cmp.jpg (Spitze sichtbar rechts unter der Lupe) |
| V2 Empfehlungstest 2 Karten 160x284, erst ohne Text | belegt | 2,8 / 9,2 / 38,8 s | qa/cards.jpg | K1: "runde Holz-Messuhr mit rotem Punkt über einer schwarzen Linie, kleine Figur mit Brille auf einem Geländer, Fahnenmast" – Eiffelturm selbst NICHT erkennbar. K2: "helle Fläche mit brauner Schlangenlinie, Klammer mit ≈15 cm" – abstrakt. K3: "Miniatur-Paris mit Eiffelturm auf Holzkiste, rotes Marmeladenglas daneben auf Holztisch" – sofort lesbar, Größenvergleich klar | Thumbnail: eigene Szene statt K1 roh (thumbs/feed_vergleich.png), Wahl als Frage an ChatGPT |
| V3 Bewegungsprobe 0-3 s (stumm, dann Ton) | belegt (stumm; Ton ungeprüft, mix.wav fehlt noch) | 0,0-3,3 s | qa/probe_hook_stumm.mp4, qa/strip_hook.jpg | Jedes 6. Bild: Punkt ruht auf der Kerbe (0-0,4 s), steigt gleichmäßig bis 1,8 s, wandert ab 2,7 s mit kurzer roter Spur nach rechts; Ingenieur dreht den Kopf mit; Kamera schiebt ruhig ohne Sprung | keine |
| V4 Bewegungsprobe schwierigster Moment (Anfang/Wendepunkt/Ende, Kontakt-Nachbarframes) | belegt | 6,3-9,9 s; 26,5-30,1 s | qa/probe_sand_stumm.mp4, qa/probe_kippen_stumm.mp4, qa/strip_sand.jpg, qa/strip_kippen.jpg | Sand: Totale → Flug hinab an den Hebel, Touristin mit Windrad zieht ihn (Hand am Knauf), dann steiler, verwischter Schwenk über die Goldkante in die Draufsicht (ca. 7,4-7,7 s), Schleife wächst in 6 Stufen bis fast geschlossen, Klammer erscheint auf "15". Kippen: Wärmefarben gehen ins dunkle Gitter mit ockerner/blauer Randkante über; Spitze kippte vor der Korrektur kaum sichtbar | Kippen verstärkt (s. V1); Schwenk 7,4-7,7 s als Frage an ChatGPT (Kipp-Schwenk akzeptabel oder Schnitt?) |
| V5 Material, Fokus, Text an Einzelbildern in Zielauflösung | belegt | 2,8 / 9,2 / 22,1 / 29,3 s | out_ef_p2, out_ef_c/cmp.jpg (540x960) | Lupenschrift MOTION MAGNIFIED scharf lesbar, Holzmaserung am Rahmen, Deckelrippen und weiße Marken scharf, Klammertext '≈ 15 cm' scharf, Turmgitter ohne Treppeneffekt | keine |

## Abnahme (docs/SHORTS_REGIE.md Abschnitt 3)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| K1 Ausgangslage erkennbar? (Motiv, Handlung, Maßstab im kleinen Bild) | belegt | 0,0 s | qa/cards.jpg K1, qa/dense/S01_hook_lupe_1.jpg | Lupe mit Punkt auf Linie, Ingenieur mit Klemmbrett auf dem Deck, Turmspitze mit Trikolore; der Turm selbst ist im Hook nur als Spitze sichtbar | Totale folgt bei 3,5 s; Frage an ChatGPT |
| K2 Entsteht bis 3 s eine Frage? (Veränderung Anfang → Ende) | belegt | 0,0 → 3,0 s | qa/strip_hook.jpg | Punkt steigt über die Kerbe und biegt bei 2,7 s nach rechts ab, Ingenieur dreht den Kopf | keine |
| K3 Erklärung stumm verständlich? (Ursache + Wirkung in zwei vergleichbaren Frames) | belegt | 23,0 / 26,4 / 29,3 s | qa/dense/S10-S12 | links ocker (Sonne) / rechts blau (Schatten), dann Gitter mit ockerner längerer und blauer kürzerer Kante, Spitze neigt sich zur Schattenseite; Glas-Vergleich 20-22 s: Deckel löst sich nach heißem Wasser | Kippen bei 29 s klein lesbar, Frage an ChatGPT |
| K4 Wohin geht der Blick? (Hauptmotiv klein + Graustufen erkennbar) | belegt | 2,8 / 9,2 / 38,8 s | qa/cards.jpg (Graustufen) | Lupenkreis und Schleife bleiben in Graustufen klar; Reveal: Turm, Brett und Glas als drei getrennte Formen | keine |
| K5 Haben die Figuren Gewicht? (Fuß/Sockel/Kontakt vor + nach Bewegung) | belegt | 15,0 / 22,2 s | qa/dense/S06_schieben_frameweise_1.jpg, S09_deckel_plopp_frameweise_1.jpg | Touristin: Sockel steht auf dem Sandweg, Körper lehnt ins Bein; Helfer: Sprung auf 'loose', Sockel landet wieder auf dem Deckel mit Schatten | keine |
| K6 Material glaubwürdig? (zwei sichtbare Eigenschaften in Bewegung) | belegt | 17,6 / 21,0 s | qa/dense/S07, S09 | Metall: Niete glänzt mit Lichtpunkt, Schiene matt dunkel; Deckel: glänzendes Rot mit Rippen und Spiegelung, Glas durchscheinend mit Marmelade | keine |
| K7 Trägt jede Kamerafahrt etwas bei? (neue Rauminfo oder Reaktion) | belegt | 11,4 / 35,8 s | BEOBACHTUNGEN S04/S15 | 35,8-37,0 s Fahrt über leeren Rasen (behoben, Turm bleibt im Bild); 11,4-11,5 s Reißschwenk sehr schnell, durch Böe motiviert | Reißschwenk: ChatGPT V1 'Wind-Schwenk behalten' |
| K8 Marke sichtbar? (Handlung, die vom Brett/Miniaturmaßstab abhängt) | belegt | 7,3 / 9,2 / 38,4 s | qa/dense/S03, S15 | Touristin zieht Hebel an der Goldkante, Sandschublade fährt aus dem Brett; Reveal: Turm auf dem Brett neben riesigem Marmeladenglas auf dem Gartentisch | keine |
| K9 Text und Ton? (im fertigen Clip: Verständlichkeit, Synchronität, Überdeckung) | belegt (Bild); Ton ungeprüft U1 | 1,7 / 30,8 s | qa/eiffel_review_720p.mp4, captions_1080.ass | Untertitel lagen in Hook-Einstellungen auf Kopfhöhe des Ingenieurs; nach Absenkung (0,235 H) unter der Figur auf dem Geländer | Ton hören bleibt U1/U2 |
| F1 Finaler Export: Übergänge (qa/final_transitions.jpg), Länge, Format, FPS, Tonspur | belegt | 0-39,97 s | qa/final_export.md, qa/final_transitions.jpg | V2 eiffel_v2_1080.mp4: 1080x1920, 30 fps, 39,97 s, AAC 48 kHz stereo, -14,0 LUFS; Sprachprüfung: Stimme 24 kHz korrekt resampelt, Zeitmaßstab 1,00, Stichwörter tower/circle/under/longer/water im Soll, letztes Wort 'water' endet 39,08 s (Soll 39,10) [CM-30]; V1 hatte Faktor 0,50 | keine |

## Regiefragen (Regie-Update V2, SHORTS_REGIE Abschnitt 3; Beleg = sichtbare Beobachtung, Wirkung selbst bleibt U4)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| R1 Hook: erstes Bild stumm neugierig, Handlung ab Frame 1 erkennbar? (Frame 0 + Karte 160x284) | belegt | 0,0-3,3 s | qa/dense/S01_hook_lupe_1.jpg, engine_v2/rv_hook_card.png | V2: Frame 0 ganzer Turm links + Lupen-Einsatz rechts oben mit Linie zur Spitze; Punkt steigt ab 0,4 s und wandert ab 2,7 s seitlich; auf 160x284 Bogen, Spitze und Punkt getrennt erkennbar (ChatGPT Nr. 3) | keine |
| R2 Story: Situation ändert sich laufend, Ursache → Handlung → Folge → Reaktion sichtbar, wichtige Infos demonstriert? (längste Strecke ohne Veränderung nennen) | belegt | 6,5 / 15,0 / 20,0 / 22,2 / 34,5 s | BEOBACHTUNGEN | Hebel ziehen → Sand zeichnet Schleife; Schieben ohne Wirkung (Deadpan); heißes Wasser → Deckel löst sich → Sprung; Winter → Punkt zurück auf die Kerbe | keine |
| R3 Kamera: jede Fahrt mit Funktion, verschiedene Perspektiven/Größenebenen, Orientierung erhalten, Lesbarkeitshalte? | belegt | Szenenliste | qa/dense/* | L3 Plattform, L2 Totale, L5 Sand-Draufsicht, L3 Bodenhöhe Ultraweit, L5 Niet-Makro, L4 Glas, L1 Reveal; Halte ≥ 0,7 s auf Lupe (13-14,6 s), Schleife (8,4-9,7 s), Turmfarben (23-26 s) | keine |
| R4 Figuren: handeln aktiv, reagieren auf die Umgebung, Emotion in 160x284 erkennbar? | belegt | 15,0 / 22,2 / 31,7 s | qa/dense/S06, S09, S13 | Touristin drückt angestrengt, Helfer jubelt mit offenem Mund, Ingenieur hakt ab; Gesichter in 135x240-Kacheln erkennbar | keine |
| R5 Welt: Hintergrund lebt, ohne die Handlung zu überlagern; Atmosphäre/Licht stützt die Geschichte? | belegt | 4,0-6,5 / 20,4 / 34,0 s | qa/dense/S02_totale_sonne_1.jpg, S08, S14 | Wolken ziehen, Windrad dreht, Dampf vom Kessel, Seine mit Spiegelung, Schnee im Winter; nichts überdeckt die Handlung | keine |
| R6 Originalität: Moment, der nur mit unserem Diorama geht, eigener Höhepunkt, BLOKY ohne Logo erkennbar (welche Merkmale)? | belegt | 7,7-9,7 / 36-39,5 s | qa/dense/S03, S15 | Sandschublade fährt aus dem Brettrand, Reveal Turm auf Brett neben riesigem Marmeladenglas, Holz-Iris als Lupenring; Bohnenköpfe auf runden Sockeln, Goldrand | keine |
| R7 Ende: Hook-Versprechen eingelöst, gestaltetes letztes Bild, keine Verlängerung? | belegt | 38,3-39,97 s | qa/dense/S15_reveal_glas_2.jpg | V2: Turm komplett links, Glas groß rechts vorn, 1,0 s Halt, Dampf auf 'hot water', Iris schließt und öffnet auf den Hook (Frame 0); Kesselausguss ragt rechts oben leicht ins Bild | keine |

## Automatische Messungen (`regie_qa.py check <plan> <video>`)
| Prüfung | Status | Zeitcode | Datei | Ergebnis | Konsequenz |
|---|---|---|---|---|---|
| T1 Kamera-Mathematik: Geschwindigkeits-/Positions-/Brennweitensprünge, Hänger, Clipping, in/hinter Objekt, Fokus | Mangel (gering) | 15,87 s F476-477 | qa/camcheck.md, qa/dense/S06_schieben_frameweise_1.jpg | V2: Sprünge nur an Schnitten 10,0 / 14,8 / 18,2 / 29,17 s (geplant) und Bursts ohne Doppelbild; In-Objekt F476-477 bestätigt: Grashalm der Wiese 1 Frame im Reißschwenk (ChatGPT Nr. 7, niedrig) | offen, Wiese in outdoor.js nicht angefasst |
| T2 Adaptive Prüfbögen gesehen (ruhig 2/s, dynamisch 6-12/s, Aufprall/Verdacht frameweise), Beobachtungen in BEOBACHTUNGEN.md | belegt | 0,0-39,97 s, alle 15 Szenen | qa/dense/index.md, BEOBACHTUNGEN.md | alle Bögen und frameweise Bögen einmal geöffnet, Beobachtungen pro Szene eingetragen | keine |
| T3 Review-Export 720p mit Ton < 30 MB erstellt | belegt | 0-39,97 s | qa/eiffel_review_720p.mp4 | V2 720p mit korrigierter Tonspur (check) | keine |

## Technisch nicht zuverlässig beurteilbar (bleibt ungeprüft oder extern, nie "belegt" durch Claude)
| Bereich | Status | Ersatzmessung | Datei | Hinweis | Wer prüft |
|---|---|---|---|---|---|
| U1 Ton hören: Verständlichkeit, Mischung, Rauschen, Musikwirkung | ungeprüft | LUFS, Tonlücken, Ende letztes Wort | qa/final_export.md | | ChatGPT / Creator |
| U2 Lippen-/Bild-Ton-Synchronität in Echtzeit | ungeprüft | Wortzeiten vs. Frames | | | Creator |
| U3 Bewegungsfluss in Echtzeit, Ruckeln zwischen den Abtastbildern | ungeprüft | camcheck, Doppelbilder, Stichproben | qa/camcheck.md | | Creator ChatGPT V2: 1080p-Master einmal in Echtzeit prüfen (Schwenks, 15,87 s, Gitterflimmern, Loop) → Creator |
| U4 Wirkung: Humor, Spannung, Emotion beim Zuschauer | ungeprüft | - | | | ChatGPT / Creator |
| U5 Farbe/Helligkeit auf dem Handy-Display | ungeprüft | lookcheck-Werte | | | Creator |
| U6 Flimmern/Aliasing, das nur in Bewegung auffällt | ungeprüft | Frame-Differenzen | | | Creator |

## Externe Prüfung und Freigabe (bleiben immer externe Schritte, Claude setzt sie nie selbst)
| Schritt | Status | Datum | Datei | Rückmeldung | Konsequenz |
|---|---|---|---|---|---|
| X1 Unabhängiger Review durch ChatGPT (review_paket.zip → CHATGPT_REVIEW.md) | extern abgenommen (V2) | | CHATGPT_REVIEW.md, CHATGPT_REVIEW_V2.md | V1-Review umgesetzt; V2: „Empfehlung zur Veröffentlichung nach kurzem Mastercheck“, 4 Feinschliffpunkte (3 umgesetzt, 1 bedingt entfallen) | VERBESSERUNG.md |
| X2 Finale Freigabe durch den Creator | extern abgenommen | 2026-12-15 | eiffel_v3_1080.mp4, qa/eiffel_review_720p.mp4 | Creator: „Freigegeben, abschließen“ (V3 nach ChatGPT-Abnahme V2) | Phase 6 |

Pro Szene konkrete Beobachtungen: `BEOBACHTUNGEN.md` (entsteht mit `regie_qa.py dense`; Gate lehnt 'sieht gut aus' ab).

## Prüffälle aus früheren Folgen (nur konkret beobachtete, wiederkehrende Fehler)
| Prüffall | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| P1 Gesichter lesbar: Kopf groß genug, kein Hinterkopf bei Zeilen über die Person, Hut verdeckt keine Brauen (Molasses v4) | belegt | 15,0 / 22,2 / 31,7 s | qa/dense/S06, S09, S13 | Gesichter von Touristin, Helfer und Ingenieur von vorn oder 3/4, Mützen über den Augen ohne Brauen zu verdecken; 18,5 s Helfer teils seitlich | keine |
| P2 Schilder/Zahlen/Untertitel nie geblurrt, nie bewegungsverwischt (Molasses v5) | belegt | 8,4-9,7 s | qa/dense/S03 | Klammer '≈ 15 cm' und Untertitel in der Sand-Draufsicht scharf, nur im Kippschwenk 7,7-8,3 s verwischt (Klammer dort noch nicht sichtbar) | keine |
| P3 Kein weißer/schwarzer Frame durch Pop mit scale 0 (Ice) | belegt | 0-39,97 s | qa/final_export.md, qa/dense/* | kein weißer oder schwarzer Frame in den Bögen und Übergängen, Iris 39,5 s deckt mit Holzfläche | keine |
| P4 Kamera fliegt nicht durch Wände/Objekte, kein Near-Clipping (Ice, Pisa) | belegt | 15,90 s F477 | qa/camcheck.md, S06_schieben_frameweise_1.jpg | camcheck meldet In-Objekt F477: Kamera streift beim Burst ein Grasbüschel im Vordergrund, sichtbar als grüne Fläche für 1 Frame, kein Wanddurchflug | als Vordergrund-Wipe akzeptiert |
| P5 Höchstens 3 Objekt-Wipes, keiner deckend auf einem Schlüsselwort (Ice) | belegt | 15,87 s / 39,5 s | qa/dense/S06, S15 | ein kurzer Vordergrund-Wipe (Gras, 1 Frame) und die Iris am Ende, keiner deckend auf einem Schlüsselwort | keine |
| P6 Requisiten auf dem Tisch, Sockel schweben nicht, Kontaktschatten da (Molasses v4, Boston-Vorschau) | belegt | 15,0 / 22,2 / 38,5 s | qa/dense/S06, S09, S15 | Sockel stehen mit Kontaktschatten auf Sandweg und Deckel; Glas und Kessel stehen auf dem Tisch mit Schatten | keine |
| P7 Jede Sinneinheit hat ihr eigenes Bild, kein leeres Makro (Ice) | belegt | alle Sinneinheiten | REGIE.md Sinneinheiten + BEOBACHTUNGEN | jede Sinneinheit hat eigenes Bild; leerer Rasen 35,8-37,0 s behoben | keine |
| P8 Mimik passt zur Zeile (Ice: Grinsen bei "melts away") | belegt | 15,0 / 22,2 / 34,5 s | qa/dense/S06, S09, S14 | angestrengt beim Schieben, Jubel beim Lösen des Deckels, frierend im Winter | keine |
| P9 Kein Kamerasprung an Keys, kein Licht-/Schatten-Pop beim Preset-Wechsel (Ice camTrack, Pisa) | belegt | alle Keys | qa/camcheck.md | Sprünge nur an geplanten Schnitten 10,0 / 14,8 / 18,2 s; kein Licht-Pop zwischen Sommer und Winter (Grade blendet über) | keine |
| P10 Unschärfe nur gezielt: Fokus auf dem echten Kopf, kein Ganzbild-Blur (Molasses v5, Pisa) | belegt | 7,3-7,7 s und 10,1-12,1 s | qa/camcheck.md, S03/S04_frameweise | camcheck 'Fokus daneben' = Schärfe auf kleiner Figur (Touristin) bei weitem Hintergrund; im Bild sind Touristin und Hebel scharf, verworfen | keine |
| P11 Musik leise unter der Stimme, kein Rauschen/Raumton (Big Ben, Norm Films) | ungeprüft | 0-39,97 s | mix.wav | Messung: Musik 19,3 LU unter der Stimme, -3 dB Duck auf Wörtern; Hören bleibt U1 | Creator hört |
| P12 Flut/Stoff liest sich nicht als Boden, Schlamm oder senkrechte Wand (Boston) | entfällt |  |  | kein Flut/Stoff-Hauptdarsteller; Sand und Wasser sind Nebenelemente |  |
| P13 Beweis-Shot: erst intaktes Objekt/Gegenstück, dann Veränderung am SELBEN Objekt, dann Reaktion; Beweis ≥ 0,7 s scharf neben dem Gesicht (Copper, CM-26) | belegt | 16,0-18,1 / 20,3-22,5 s | qa/dense/S07, S09 | Niete erst an der Marke, dann daneben am selben Prüfrahmen; Deckel erst fest, dann gelöst mit Sprung des Helfers | keine |
| P14 Schilder/Labels über ihre ganze Wortzeit (Anfang/Mitte/Ende per Pick-Render) über der Untertitelzone (≤ 60 % Höhe), nicht verdeckt, nicht angeschnitten (Copper, CM-27) | belegt | 8,4-9,7 s | qa/dense/S03 | Klammer '≈ 15 cm' über der Untertitelzone, ganze Wortzeit sichtbar, nicht verdeckt | keine |
| P15 Schnittmodelle öffnen deckend im Schnitt, keine halbtransparente Platte; Labels in DOF-Fenstern mit depthWrite (Copper, CM-16/CM-12) | entfällt |  |  | kein Schnittmodell in dieser Folge |  |
| P16 Pro Satz: sichtbare Änderung, Blickziel und Beleg-Frame in der Tabelle; Schlüsselbilder in Handygröße (180×320) geprüft, bevor Hintergrund modelliert wird (Copper V2) | belegt | REGIE.md | REGIE.md, qa/cards.jpg | Sinneinheiten-Tabelle mit Beleg-Frame, Schlüsselbilder als Karten geprüft | keine |
| P17 Pick-Render einzelner Frames = Sequenzrender (Kamera/Fokus ohne Vorframe-Zustand, CM-29) | belegt | alle Teilrender | qa/patch_* | Kamerakorrekturen per Pick-Render geprüft und als Sequenz-Teilrender übernommen; dense-Bögen der Sequenz zeigen dieselbe Rahmung wie die Picks | keine |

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
