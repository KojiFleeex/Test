# QA – dazzle
Bekannte Fehlerarten mit `[CM-xx]` aus docs/knowledge/COMMON_MISTAKES.md taggen (z. B. "15,37 s Near-Clipping [CM-08]"); `regie_qa.py learn` zählt sie.
Status je Zeile: **belegt** (mit Zeitcode UND Prüfdatei; Beleg = eigene Beobachtung, keine Note) · **Mangel** · **ungeprüft** · **entfällt** (mit Grund).
Ein Blick in den Quellcode belegt keine Bildwirkung. Keine Noten, keine erfundenen Zuschauerreaktionen.
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py gate <folge> --stage full|final` prüft diese Datei.

## Vorabprüfung (vor dem ersten vollständigen Render)
| Prüfung | Status | Zeitcode | Datei/Clip | Beobachtung (wörtlich, was sichtbar ist) | Konsequenz |
|---|---|---|---|---|---|
| V1 Kontaktbogen (Hook 0/0,5/1/2/3 s, A/B/C, kritische Shots) | belegt | 0,0-41,8 s | qa/contact_sheet.jpg | 0-3 s Seitenblick am Rumpf entlang: Maler links-hinten, Offizier mittig am waagrechten Stiel, Pinselkopf an der Bordwand, dunkle Zacke links oben; 3,0 s türkiser Stiel der Malerin diagonal bis zur Reling. 8,6-11,5 s Draufsicht: 8 graue Schiffe in 2x4, sinken nacheinander. 17,0 s Wilkinson links, Malerin rechts, gestreiftes Modell auf der Drehscheibe, helle/dunkle Kulisse. 22,0 s Ring Modell, 24,7/27,0 s Ring echtes Schiff mit Fadenkreuz. 27,8 s Zebraherde füllt Bildmitte. 34,5 s Heck links, weiße Torpedospur links, Matrose + Offizier an der Reling. 39,8 s beide zeigen in entgegengesetzte Richtungen, Schiff rechts oben. Mangel: Zacke bei 1,0 s liest sich eher als Schatten (Navy auf Grau im Halbschatten); 23,0 s Zwischenbild zeigt nur Periskoprohr im Wasser. | Hook-Zacke an ChatGPT als Frage; kein Umbau vor dem Review |
| V2 Empfehlungstest 2 Karten 160x284, erst ohne Text | belegt | 1,0 / 21,4 / 34,5 s | qa/cards.jpg | K1: zwei Bohnenkopf-Figuren auf Holzfloß vor grauer Schiffswand, eine hält eine lange Stange waagrecht an die Wand, Gestreiftes kaum erkennbar. K2: zwei Figuren links/rechts in einem Atelier, Messingrohr in der Mitte, Schiffsmodell mit Streifen dahinter. K3: schwarz-grünes Heck groß, zwei Figuren an der Reling, weiße Strichspur im Wasser links. Keine Karte zeigt sofort "Zebraschiff"; K3 hat die klarste Silhouette (Heck + Spur), in Graustufen trennt sich das Heck gut. | Thumbnail eigens komponieren (thumb_build), Frage an ChatGPT |
| V3 Bewegungsprobe 0-3 s (stumm, dann Ton) | belegt (Bildfolge), Echtzeit U3 | 0,00-3,00 s | qa/probe_hook_frames (F0, F10, F20, F30, F45, F60, F75, F90) | Offizier lehnt sich am Stiel zurück (F20-F45), der Stiel bleibt am Pinselkopf an der Wand; ab F60 kommt die Malerin von rechts hinten, F75 ihr türkiser Stiel steigt diagonal, F90 steht sie neben dem Maler. Sockel bleiben auf dem Floß. Heller Farbtopf unscharf unten links (Vordergrund). Ton nur mit Rohstimme geprüft (mix.wav fehlt noch). | Ton nach dem Mix erneut (U1) |
| V4 Bewegungsprobe schwierigster Moment (Anfang/Wendepunkt/Ende, Kontakt-Nachbarframes) | belegt | 21,8-24,8 s, 33,4-35,6 s | qa/probe_klappe_frames, qa/probe_torpedo_frames | Klappe: F664 Modell im Ring, F668 echtes Schiff im selben Winkel (verdeckter Schnitt hält), F686 Ring öffnet sich, F698-702 Sockelfront mit Schichten, F706-710 Klappe offen, Kajüte darunter, F714 Mütze über den Augen, F726 Kommandant schiebt sie hoch. Torpedo: F1024-1044 Spur gleitet links am Heck vorbei, Matrose und Offizier an der Reling, Heck bleibt im Bild. Mangel: F690-694 kurzer Moment im Wasser ohne klares Motiv. | bleibt; im Review markieren |
| V5 Material, Fokus, Text an Einzelbildern in Zielauflösung | belegt | 00,7 / 22,1 / 34,5 s | thumbs/thumb_A-C.png (1080x1920), qa/patch_1 | in Zielauflösung: Holzmaserung des Floßes, Pinselborsten, Messingrand des Rings scharf; Untertitel nicht geblurrt (nach dem Render eingebrannt) | - |

## Abnahme (docs/SHORTS_REGIE.md Abschnitt 3)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| K1 Ausgangslage erkennbar? (Motiv, Handlung, Maßstab im kleinen Bild) | belegt | 00,0-01,0 s | qa/cards.jpg, dense/S01_hook_1.jpg | Offizier auf Holzfloß drückt langen Pinsel an graue Bordwand, Schiff und Mast groß; Zackenmuster bei 1,0 s erst angedeutet | - |
| K2 Entsteht bis 3 s eine Frage? (Veränderung Anfang → Ende) | belegt | 00,0 → 03,3 s | dense/S01_hook_1.jpg | Anfang: ein Pinsel an grauer Wand; Ende: zweiter türkiser Pinsel diagonal, Navy-Zacken auf der Wand -> Frage: warum bemalen sie ein Kriegsschiff so? | - |
| K3 Erklärung stumm verständlich? (Ursache + Wirkung in zwei vergleichbaren Frames) | belegt | 17,1-17,9 s / 27,0-27,6 s | dense/S06_drehscheibe_1.jpg, S10_vorhalt_frameweise_1.jpg | Ursache: drehendes Zebramodell zeigt keine klare Bugrichtung; Wirkung: Fadenkreuz zielt vor den Bug ins leere Wasser | - |
| K4 Wohin geht der Blick? (Hauptmotiv klein + Graustufen erkennbar) | belegt | 01,0 / 21,4 / 34,5 s | qa/cards.jpg | in Graustufen trennen sich Heck (34,5 s) und Figuren vor Wand (1,0 s); Atelierbild 21,4 s flacher, Figuren klein | Thumbnail eigens |
| K5 Haben die Figuren Gewicht? (Fuß/Sockel/Kontakt vor + nach Bewegung) | belegt | 00,8-01,2 s / 33,0-33,2 s | dense/S01_hook_frameweise_1.jpg, S12_feuer_frameweise_1.jpg | Offizier lehnt sich zurück, Sockel bleibt mit Schatten auf dem Floß; Kommandant drückt Knopf, Sockel ruht; keine schwebenden Sockel gefunden | - |
| K6 Material glaubwürdig? (zwei sichtbare Eigenschaften in Bewegung) | belegt | 15,1-16,3 s / 33,8-34,6 s | dense/S05_bemalen_1.jpg, S13_torpedo_1.jpg | Farbe: Navy-Felder wachsen unter dem Pinselkopf mit Pinselspitze; Wasser: Torpedospur als weiße Blasenkette, Wasserspiegelung des Hecks | - |
| K7 Trägt jede Kamerafahrt etwas bei? (neue Rauminfo oder Reaktion) | belegt | 27,8-32,3 s / 22,9-23,7 s | qa/v2_vorher_nachher.jpg, dense/S11_zebras_*.jpg | V2: Zebra-Fahrt folgt dem Knickohr-Zebra, Herde überholt (neue Handlung statt Verfolgung); Klappenübergang 6 Frames kürzer, Wasserbild 23,0 s nur noch 3 Frames | VERBESSERUNG 2, 11 |
| K8 Marke sichtbar? (Handlung, die vom Brett/Miniaturmaßstab abhängt) | belegt | 22,1-24,7 s | dense/S09_ring_klappe_1.jpg | Modell im Ring wird per verdecktem Schnitt zum echten Schiff, Sockelklappe des Dioramas fällt und zeigt die Kajüte darunter | - |
| K9 Text und Ton? (im fertigen Clip: Verständlichkeit, Synchronität, Überdeckung) | belegt (Bild); Ton ungeprüft U1 | 00,0-41,0 s | captions_1080.ass, final_transitions.jpg | Untertitel bei 0,235 H unter den Gesichtern, in keiner Szene über einem Gesicht; Farbwörter camouflage/hide (Ocker), stripes/zebras (Türkis), torpedo/fires (Rot) | Ton hören bleibt U1 |
| F1 Finaler Export: Übergänge (qa/final_transitions.jpg), Länge, Format, FPS, Tonspur | belegt | 0-41,77 s | qa/final_transitions.jpg, qa/final_export.md | 1080x1920, 30 fps, 41,77 s, AAC 48 kHz; 19 Übergänge gesehen, einziger Fehler F100 behoben | - |

## Regiefragen (Regie-Update V2, SHORTS_REGIE Abschnitt 3; Beleg = sichtbare Beobachtung, Wirkung selbst bleibt U4)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| R1 Hook: erstes Bild stumm neugierig, Handlung ab Frame 1 erkennbar? (Frame 0 + Karte 160x284) | belegt | 00,0 s | qa/card_K1.png, dense/S01_hook_1.jpg | Frame 0: Offizier mit Stiel am Rumpf, Handlung (Drücken) ab F2; Karte zeigt Figur+Wand, Zebra-Muster klein noch nicht lesbar | - |
| R2 Story: Situation ändert sich laufend, Ursache → Handlung → Folge → Reaktion sichtbar, wichtige Infos demonstriert? (längste Strecke ohne Veränderung nennen) | belegt | 03,3-38,7 s | BEOBACHTUNGEN.md | Lappen-Gag, Sinken, Malen, Drehen, Ringblick, Klappe, Feuer, Fehlschuss, Erleichterung = Ursache → Handlung → Folge → Reaktion; längste Strecke ohne Neues 27,8-32,3 s | s. K7 |
| R3 Kamera: jede Fahrt mit Funktion, verschiedene Perspektiven/Größenebenen, Orientierung erhalten, Lesbarkeitshalte? | belegt | 0-41,8 s | final_transitions.jpg | Perspektiven: Seitenblick am Rumpf, Totale, Draufsicht, Atelier, Ring-POV, Kajüte, Heck, Makro Notizbuch; Orientierung über Ring-Schnitt erhalten | - |
| R4 Figuren: handeln aktiv, reagieren auf die Umgebung, Emotion in 160x284 erkennbar? | belegt | 05,0-08,5 / 17,1 / 21,4 / 33,0 / 37,4 s | dense/* | Offizier wischt mit Lappen, Malerin übermalt und dreht, Wilkinson schiebt ihre Hand weg, beide zeigen entgegengesetzt, Kommandant drückt Knopf, Offizier erleichtert | - |
| R5 Welt: Hintergrund lebt, ohne die Handlung zu überlagern; Atmosphäre/Licht stützt die Geschichte? | belegt | 03,4 / 27,8 / 33,8 s | dense/S02, S11, S13 | Wasser mit Spiegelung, ziehende Wolken, Kai mit Flagge und Haus; Hintergrund überlagert die Handlung nicht | - |
| R6 Originalität: Moment, der nur mit unserem Diorama geht, eigener Höhepunkt, BLOKY ohne Logo erkennbar (welche Merkmale)? | belegt | 22,1-24,7 s | dense/S09_ring_klappe_1.jpg | Modell-Ring-Schnitt und fallende Sockelklappe gehen nur im Diorama; BLOKY: Bohnenköpfe auf Sockeln, goldener Rand der Drehscheibe, Holztisch | - |
| R7 Ende: Hook-Versprechen eingelöst, gestaltetes letztes Bild, keine Verlängerung? | belegt | 38,8-41,7 s | dense/S16_ende_loop_1.jpg | V2: Figuren groß links/rechts, Schiff dazwischen, gegensätzliches Zeigen auf "they hid where it was going", Blickwechsel, Pinselwisch zurück in den Hook; Wirkung extern (U4) | VERBESSERUNG 3 |

## Qualitätsdimensionen getrennt (Creator-Feedback Eiffel 2026-12-15; keine Note, kein Durchschnitt)
Technik gleicht keinen schwachen Unterhaltungswert aus. D4-D6 sind Wirkung: Claude trägt konkrete Beobachtungen ein, Status bleibt
**ungeprüft** bis ChatGPT/Creator urteilen (wie U4); ein bekannter Mangel dort wird vor technischem Feinschliff behoben.
| Dimension | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| D1 Technische Qualität (T1-T3, K, F) | belegt | 0-41,77 s | qa/final_export.md, qa/camcheck.md | V2: 1080x1920, 30 fps, 41,77 s, -14,0 LUFS, Stimme Faktor 1,00, letztes Wort 40,92 s; camcheck neu nur F948 (geplanter Halt) | - |
| D2 Visuelle Qualität (Komposition, Licht, Material) | belegt | 11,7-14,5 / 27,8-32,3 / 38,8-41 s | qa/v2_vorher_nachher.jpg | V2: Atelier enger, Zebra-Bild gefüllt, Endbild mit großen Figuren; Rest: Wilkinson 14,4 s kurz am Rand, Hand am Rand 40,4 s (gering) | VERBESSERUNG 3, 6 |
| D3 Verständlichkeit (stumm verständlich, Bildbeweis je Satz) | belegt | 17,1-17,9 / 27,0-27,6 s | dense/S06, S10 | Prinzip stumm lesbar: drehendes Modell + Fadenkreuz zielt vor den Bug | - |
| D4 Unterhaltungswert (Handlung statt Faktenreihe, Figuren aktiv [CM-32]) | ungeprüft | | | | ChatGPT / Creator |
| D5 Neugier und Spannung (offene Fragen, Swipe-Stellen) | ungeprüft | | | | ChatGPT / Creator |
| D6 Emotionale Beteiligung | ungeprüft | | | | ChatGPT / Creator |
| D7 Originalität (nur mit unserem Diorama, eigener Höhepunkt) | belegt | 22,1-24,6 s | dense/S09 | Ring-Schnitt Modell→Schiff und fallende Sockelklappe als Diorama-Höhepunkt; Wirkung U4 extern | ChatGPT / Creator |

## Automatische Messungen (`regie_qa.py check <plan> <video>`)
| Prüfung | Status | Zeitcode | Datei | Ergebnis | Konsequenz |
|---|---|---|---|---|---|
| T1 Kamera-Mathematik: Geschwindigkeits-/Positions-/Brennweitensprünge, Hänger, Clipping, in/hinter Objekt, Fokus | belegt | 03,3 / 22,9-23,9 / 27,0 s | qa/camcheck.md | Positionssprung F100 = Burst-Zwischenbild, behoben per Schnitt (patch_1); Geschwindigkeitssprünge F686-717 = Ring öffnet + Klappe (geplant), F811/816 = Vorhalt-Ruck (geplant); Fokus daneben F703-739, F971-1009 am Bild verworfen (Kommandant scharf); Geisterbild-Risiko F700-716 im Bild ohne Doppelkontur | keine weitere Änderung |
| T2 Adaptive Prüfbögen gesehen (ruhig 2/s, dynamisch 6-12/s, Aufprall/Verdacht frameweise), Beobachtungen in BEOBACHTUNGEN.md | belegt | 0-41,8 s | qa/dense/index.md, final_transitions.jpg | alle 16 Szenen-Bögen und der Übergangsbogen einmal angesehen, Beobachtungen je Szene in BEOBACHTUNGEN.md, 4 Szenen mit Mangel | Mängel ans Review |
| T3 Review-Export 720p mit Ton < 30 MB erstellt | belegt | 41,77 s | qa/dazzle_review_720p.mp4, dazzle_v6_review_720p.mp4 | V6: 720x1280, 9,6 MB; 1080er 22,9 MB, 1253 Frames, 48 kHz; V5: 8,1 MB; Export -14,0 LUFS, Stimmfaktor 1,00, Stichwörter wild/norman/what/tell/going im Soll | - |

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
| X1 Unabhängiger Review durch ChatGPT (review_paket.zip → CHATGPT_REVIEW.md) | extern abgenommen (ChatGPT V6, 2026-12-15: „Freigabe nach einer kleinen Korrektur“, Korrektur Nr. 1 in V6b umgesetzt) | | review/REVIEW.md, CHATGPT_REVIEW.md | Review des First Take erhalten (13 Punkte, umgesetzt in VERBESSERUNG.md). V2-Review erhalten (CHATGPT_REVIEW_V2.md, 2026-12-15): "Ja, technisch" veröffentlichungsreif, empfiehlt aber V3 (Zebras neu modellieren + auf ~2 s kürzen mit Match-Cut, Höhepunkt 32,3-35,4 s als animierte Zeitlupe, Materialien/Texturen); gelöst: Versenken, Zeigegeste, Klappe, Bleistift, Lappen-Callback, Schlussbild; teilweise: Hook, Lappen-Gag, Höhepunkt; offen: Atelier, Zebras. Neuer Mangel: linke Zeigehand bei 40,5 s am Bildrand | VERBESSERUNG.md, CHATGPT_REVIEW_V2.md · V3 (2026-12-15) umgesetzt nach CHATGPT_REVIEW_V2, Review-Export qa/dazzle_review_720p.mp4 bereit · V3-Review erhalten (CHATGPT_REVIEW_V3.md): "grundsätzlich ja", aber V4 empfohlen (1 mitfahrende Zeitlupe 31,7-35,5 s, 2 Wilkinson-Karten 11,7-14,5 s, 3 Wasser, 4 Hook-Muster, 5 Figurenüberlagerung/Wiese) · V4 (2026-12-15) umgesetzt (VERBESSERUNG.md V4: Verfolgungs-Zeitlupe, Rollos im Atelier, Wasser, Hook-Posen, Reling, Wiese), Review-Export qa/dazzle_review_720p.mp4 bereit · V4-Review erhalten (CHATGPT_REVIEW_V4.md): "veröffentlichungsreif", empfiehlt aber eine letzte V5 (1 Reling-Reaktion: Kran sanfter auslaufen, beide ganz im Bild, Mütze 10-14 Frames lesbar, Matrose klammert, versetzte Reaktionen; 2 Schiffsverluste 8,6-11,5 s als Hafenbuchhalter-Handlung; 3 Atelier: Figuren nicht im Tisch, weißes Rollo heller); Zebras/Wasser/Wiese/Material einfrieren |
| X2 Finale Freigabe durch den Creator | extern abgenommen (2026-12-15; Creator: „Ja, V6b final“) | | dazzle_v6b_1080.mp4 (Kopie in Videos\bloky) | Finale Version V6b | |

Pro Szene konkrete Beobachtungen: `BEOBACHTUNGEN.md` (entsteht mit `regie_qa.py dense`; Gate lehnt 'sieht gut aus' ab).

## Prüffälle aus früheren Folgen (nur konkret beobachtete, wiederkehrende Fehler)
| Prüffall | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| P1 Gesichter lesbar: Kopf groß genug, kein Hinterkopf bei Zeilen über die Person, Hut verdeckt keine Brauen (Molasses v4) | belegt | 37,4 / 24,2 / 21,4 s | dense/S15, S09, S08 | Gesichter von Offizier, Kommandant, Wilkinson und Malerin frontal oder 3/4, Mützen über den Brauen; 32,3-33,2 s Kommandant im Profil halb vom Okular verdeckt | - |
| P2 Schilder/Zahlen/Untertitel nie geblurrt, nie bewegungsverwischt (Molasses v5) | belegt | 0-41 s | dense/* | Untertitel immer scharf (eingebrannt nach dem Render), keine Schilder/Zahlen im Bild | - |
| P3 Kein weißer/schwarzer Frame durch Pop mit scale 0 (Ice) | belegt | 0-41,8 s | qa/final_export.md | kein weißer oder schwarzer Einzelframe; schwarze Fläche nur als gewollter Ring-Rahmen 19,6-27,7 s | - |
| P4 Kamera fliegt nicht durch Wände/Objekte, kein Near-Clipping (Ice, Pisa) | belegt | 0-41,8 s | qa/camcheck.md | camcheck: kein Near-Clipping, keine Kamera in Objekt; Klappe 23,4 s im Bild ohne Durchfliegen | - |
| P5 Höchstens 3 Objekt-Wipes, keiner deckend auf einem Schlüsselwort (Ice) | belegt | 41,0-41,5 s | dense/S16_ende_loop_1.jpg | ein Objekt-Wipe (Pinselbahn) nach dem letzten Wort, nicht deckend auf einem Schlüsselwort | - |
| P6 Requisiten auf dem Tisch, Sockel schweben nicht, Kontaktschatten da (Molasses v4, Boston-Vorschau) | belegt | 00,8 / 17,1 / 33,0 s | dense/S01, S06, S12 | Sockel stehen auf Floß, Tisch und Kajütenboden mit Kontaktschatten | - |
| P7 Jede Sinneinheit hat ihr eigenes Bild, kein leeres Makro (Ice) | belegt | 27,8-32,3 s | dense/S11_zebras_*.jpg | V2: "herd of zebras run" = Zebra vorn + Herde hinten, "so many stripes" = Streifen füllen das Bild, "which way" = Zebra schaut links/rechts | VERBESSERUNG 2 |
| P8 Mimik passt zur Zeile (Ice: Grinsen bei "melts away") | belegt | 08,5 / 21,4 / 34,3 / 37,9 s | dense/* | Ekel beim Lappen, Verwirrung beim Zeigen, Schreck beim Torpedo, Lächeln auf "crews" | - |
| P9 Kein Kamerasprung an Keys, kein Licht-/Schatten-Pop beim Preset-Wechsel (Ice camTrack, Pisa) | belegt | 03,3 s | qa/patch_1/vorher_nachher.jpg | einziger Key-Sprung F100 (Burst) durch harten Schnitt ersetzt; kein Licht-Pop an Schnitten im Übergangsbogen | - |
| P10 Unschärfe nur gezielt: Fokus auf dem echten Kopf, kein Ganzbild-Blur (Molasses v5, Pisa) | belegt | 18,1 / 35,5 s | dense/S06, S14 | Unschärfe nur im Vordergrund (Periskop, Wilkinsons Mütze), Hauptmotiv scharf; kein Ganzbild-Blur | - |
| P11 Musik leise unter der Stimme, kein Rauschen/Raumton (Big Ben, Norm Films) | ungeprüft (U1) | - | qa/final_export.md | Musik gemessen 19,4 LU unter der Stimme, -14,0 LUFS gesamt; gehört nicht | - |
| P12 Flut/Stoff liest sich nicht als Boden, Schlamm oder senkrechte Wand (Boston) | entfällt | - | - | keine Flut/kein zäher Stoff; Farbe liest sich als Fläche auf dem Rumpf (15,1-16,3 s) | - |
| P13 Beweis-Shot: erst intaktes Objekt/Gegenstück, dann Veränderung am SELBEN Objekt, dann Reaktion; Beweis ≥ 0,7 s scharf neben dem Gesicht (Copper, CM-26) | belegt | 15,1-17,9 s | dense/S05, S06 | graues Modell intakt → Zacken gemalt am selben Modell → Drehung zeigt Wirkung; Modell > 0,7 s scharf | - |
| P14 Schilder/Labels über ihre ganze Wortzeit (Anfang/Mitte/Ende per Pick-Render) über der Untertitelzone (≤ 60 % Höhe), nicht verdeckt, nicht angeschnitten (Copper, CM-27) | entfällt | - | - | keine Schilder/Labels im Bild | - |
| P15 Schnittmodelle öffnen deckend im Schnitt, keine halbtransparente Platte; Labels in DOF-Fenstern mit depthWrite (Copper, CM-16/CM-12) | belegt | 23,4-23,7 s | dense/S09_ring_klappe_frameweise_1.jpg | Sockelklappe öffnet deckend, keine halbtransparente Platte | - |
| P16 Pro Satz: sichtbare Änderung, Blickziel und Beleg-Frame in der Tabelle; Schlüsselbilder in Handygröße (180×320) geprüft, bevor Hintergrund modelliert wird (Copper V2) | belegt | 0-41 s | REGIE.md, BEOBACHTUNGEN.md | pro Satz sichtbare Änderung im Plan, Beleg-Frames in BEOBACHTUNGEN; Ausnahme Zebra-Strecke s. P7 | - |
| P17 Pick-Render einzelner Frames = Sequenzrender (Kamera/Fokus ohne Vorframe-Zustand, CM-29) | belegt | 03,2-03,5 s | qa/patch_1/vorher_nachher.jpg | Teilrender F96/F104 Differenz 0,0 zum Sequenzrender | - |
| P18 Jede Figurenpointe: Gesicht, auslösende Handlung und Reaktion im selben Bild oder unmittelbar nacheinander lesbar (kein Rücken, kein Requisit vor dem Gesicht) (Dazzle, CM-32) | belegt | 07,23 s F217 / 35,10 s F1053 | dense/S02_lappen_1.jpg, dense/S13_zeitlupe_torpedo_frameweise_2.jpg | V2 behoben: Hook 0-3 s beide Gesichter zur Kamera, Lappen 38 s über der Stirn, Ende groß; offen: Lappen-Gag 5,7-8,5 s Offizier mit dem Rücken zur Kamera, Empörung kaum lesbar · V5b: Lappen-Pointe 07,23 s F217 Offizier frontal mit Deadpan-Gesicht (Reiben davor von hinten ist die Handlung, nicht die Pointe); Mützen-Pointe 35,03–35,43 s beide Gesichter frontal, Reaktion ≈ 12 Frames; ChatGPT V5 ohne Einwand | VERBESSERUNG 5 |
| P19 Gehaltene Requisiten in Armreichweite; Wortmarken nur aus `K` (unbekannter Schlüssel → Fehler statt NaN-Kamera) (Dazzle, CM-06/CM-17) | belegt | 07,2-08,5 s | qa/v2_vorher_nachher.jpg | Lappen bei 8,0 s in der Hand; `K.which` (fehlte) gab im Pick-Render weiße Bilder, behoben + K jetzt strikt | VERBESSERUNG Nebenbefund |

## Korrekturprotokoll
Ursache benennen → EINE gezielte Änderung → dieselben Frames, gleicher Zeitcode + Seed neu rendern → `regie_qa.py compare`.
Nur übernehmen, wenn das Problem sichtbar kleiner ist und nichts Wichtigeres leidet. Nach 2 erfolglosen Varianten: Inszenierung
vereinfachen oder Perspektive wechseln. Keine Komplettdurchläufe für eine höhere Zahl.

| Nr | Zeitcode | Mangel | Ursache | Änderung | Vorher/Nachher-Datei | Ergebnis |
|---|---|---|---|---|---|---|
| V6-1 | 32,03–32,17 s | Kapitän dreht beim Seitenblick den ganzen Kopf ins Profil | `look` führt den Kopf mit | `headLook` zur Linse, nur Pupillen folgen `eyeT` | qa/patch_v6qa_kapitaen/vorher_nachher.jpg (Teilrender verworfen, Shot F951–991 neu) | Kopf frontal, Augen wandern; übernommen |
| V6-2 | 37,93–38,23 s | Lappen schwebt neben dem Sockel ohne Handkontakt | Ziel `paintP` außerhalb der Armreichweite, Lappen an Zielpunkt statt Hand | Lappen folgt `anchor("handA")`, Ziel auf dem Schanzkleid | qa/patch_v6qa_lappen/vorher_nachher.jpg (Teilrender verworfen, Shot F1119–1160 neu) | Lappen in der Hand, Stirnwischen an der Schläfe; übernommen |
| V6-3 | Teilrender-Grenzen | `patch` mitten im Shot erzeugt Zustandssprünge (Matrose, Arme bei 37,6 / 39,0 s) | Engine-Bewegungszustand hängt von früheren Frames ab | Nachrender nur von Schnitt zu Schnitt, Originale zurückkopiert | qa/v6qa_shots_vorher/ | konsekutive Differenzen neu/alt gleich; übernommen |
| V6b-1 | 19,6–20,8 s | Türkis-schwarze Form im Ringblick (ChatGPT V6 Nr. 1) | Malerin steht seit V6 vor der Studio-Ringkamera | im Ringblick ausgeblendet | review_v6b/korrektur_1_periskop_v6_vs_v6b.mp4 | Flanke frei; übernommen |
| V6b-2 | 13,5–15,3 s | Einfall der Malerin zu spät (Nr. 2) | Idee erst in der Nahaufnahme, Pinsel verschwand beim Gehen | Blick auf sinkenden Arm, Pinsel kippt vor "So", Borsten/Nassglanz | review_v6b/korrektur_2_malerin_einfall_v6_vs_v6b.mp4 | übernommen |
| V6b-3 | 37,9–38,7 s | Tuch zu spät an der Stirn (Nr. 3) | Kontakt erst 5 Frames vor dem Schnitt | Griff 5 f früher, 9 f Gleitkontakt, seitlich ab | review_v6b/korrektur_3_stirn_wischen_v6_vs_v6b.mp4 | übernommen |

## Abschlussbericht an den Creator
- Stärkster Moment (Zeitcode):
- Gewählter Vorschauframe (Zeitcode + was man sieht):
- Belegte Änderungen:
- Ungeprüft / offen:
- Dateien: Kontaktbogen, Karten, Proben, finaler Export


**V5 (2026-12-15):** `dazzle_v5_1080.mp4` + `qa/dazzle_review_720p.mp4` (10,1 MB). Umgesetzt laut `VERBESSERUNG.md` V5, Beobachtungen in `BEOBACHTUNGEN.md` V5, Vergleich `qa/v5_vorher_nachher.jpg`. X1: ChatGPT-Review V5 erhalten (`CHATGPT_REVIEW_V5.md`): „veröffentlichungsreif, Freigabe erteilt“; optional Hook-Zacken im ersten Frame, Blickwechsel an der Reling länger, Verlustbuch größer. X2 (Creator) offen.

**V5b (2026-12-15):** `dazzle_v5b_1080.mp4` + `qa/dazzle_review_720p.mp4` (10,1 MB): optionaler Feinschliff aus dem V5-Review (Hook-Zacken ab Frame 0, Mütze 5 Frames früher, längerer Blickwechsel). Vergleich `qa/v5b_vorher_nachher.jpg`. X2: Creator-Freigabe 2026-12-15 („Ja, V5b final“).

**V6 (2026-12-15):** `dazzle_v6_1080.mp4` (22,9 MB) + `dazzle_v6_review_720p.mp4` (9,6 MB) nach Regiebriefing `BLOKY_DAZZLE_V6_START.md`. Änderungen: `V6_CHANGELOG.md`; Beobachtungen: `BEOBACHTUNGEN.md` V6; Liefermaterial: `review_v6/` (3 Proben V5b|V6, 2 Kontaktbögen, Untertitel 180×320). Zwei Mängel nach Sichtprüfung per Shot-Nachrender behoben (V6-1, V6-2). X1/X2 für V6 ausstehend.

**V6b (2026-12-15):** `dazzle_v6b_1080.mp4` + 720p-Review: Korrekturrunde aus `CHATGPT_REVIEW_V6.md` (Nr. 1–3 umgesetzt, Materialprobe teilweise), Details `VERBESSERUNG.md` V6b. X2: vom Creator als finale Version freigegeben (2026-12-15).

**V7 (2026-12-15):** `dazzle_v7_1080.mp4` (25,8 MB, 1253 Frames, 41,77 s) + `qa/dazzle_review_720p.mp4` (11,6 MB) nach Briefing
`v7/BLOKY_DAZZLE_V7.md`. Änderungen `V7_CHANGELOG.md`, Beobachtungen `BEOBACHTUNGEN.md` V7, Vergleich `v7/vergleich/dazzle_v6b_vs_v7_szenen.mp4`
(10 Szenen, V6b links, V7 rechts, mit V7-Ton) und `v7/vergleich/dazzle_v7_loop_3x.mp4`. V7-Korrekturen: weiße Diagonale 14,5–15 s
(Rollo-Schnur gestreckt aus dem Ideen-Shot) → Schnur ab Frame 436 in Ruhelage, Vorher/Nachher-Prüfbild belegt. Ungeprüft: Ton (U1),
Echtzeitfluss und Loop in Echtzeit (U3), Handy-Display (U5), stummes Verständnis auf Handygröße (nur in 135×240-Bögen geprüft).
X1 (ChatGPT) und X2 (Creator) für V7 ausstehend; V6b bleibt bis dahin die freigegebene Version.

**V7b (2026-12-15):** `dazzle_v7b_1080.mp4` (25,9 MB, 1253 Frames, 41,77 s) + `qa/dazzle_review_720p.mp4`. Nacharbeit aller offenen
V7-Stellen (Liste `V7_CHANGELOG.md` V7b), Augen-Einschub behalten und ausgearbeitet (Creator). Vergleich `v7/vergleich/dazzle_v7_vs_v7b.mp4`,
Loop `v7/vergleich/dazzle_v7b_loop_3x.mp4`. Restmängel: 16,1 s Miniatur-Faden kaum sichtbar; 32,70 s halbe Lider für ein Bild als dunklere
Scheiben. Ungeprüft: Ton (U1), Echtzeitfluss und Loop (U3), Handy-Display (U5). X1 (ChatGPT) und X2 (Creator) für V7b ausstehend.

