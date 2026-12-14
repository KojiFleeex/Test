# QA – copper
Bekannte Fehlerarten mit `[CM-xx]` aus docs/knowledge/COMMON_MISTAKES.md taggen (z. B. "15,37 s Near-Clipping [CM-08]"); `regie_qa.py learn` zählt sie.
Status je Zeile: **belegt** (mit Zeitcode UND Prüfdatei; Beleg = eigene Beobachtung, keine Note) · **Mangel** · **ungeprüft** · **entfällt** (mit Grund).
Ein Blick in den Quellcode belegt keine Bildwirkung. Keine Noten, keine erfundenen Zuschauerreaktionen.
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py gate <folge> --stage full|final` prüft diese Datei.

## Vorabprüfung (vor dem ersten vollständigen Render)
| Prüfung | Status | Zeitcode | Datei/Clip | Beobachtung (wörtlich, was sichtbar ist) | Konsequenz |
|---|---|---|---|---|---|
| V1 Kontaktbogen (Hook 0/0,5/1/2/3 s, A/B/C, kritische Shots) | belegt | 0,0-3,0 s; 13,5-15,7 s; 32,1-35,1 s; 44,2-48,6 s | qa/contact_sheet.jpg | 0,0 s Jack (gestreift, rote Halsbinde) unten links auf Steinkai, Kriegsschiff mit orange-rotem Kupferboden Bildmitte, linkes Scherbein rechts. 2,0 s Schwenk streift Jack an der Wasserkante. 3,0 s Dock mit Schild 1761 und Arbeiter vor Kupferplatten. 13,5-15,7 s Zimmermann hält durchlöchertes Brett, bei 14,9 s bricht es in zwei Teile, 15,7 s Teile am Boden. 44,2 s Seifenstück mit Jack + Notiz. 46,1-48,6 s Schnittmodell Bolzen in Holz/Wasser. Mangel: 33,5-33,9 s Jack dreht der Kamera den Hinterkopf zu (Gesicht weg) [CM-04]; 48,0 s Korrosion erst in den letzten 0,7 s sichtbar. | Gesicht beim Bolzen: Kopfdrehung im Review an ChatGPT; Korrosion früher starten (Phase 5) |
| V2 Empfehlungstest 2 Karten 160x284, erst ohne Text | belegt | 1,8 s / 50,2 s / 63,2 s | qa/cards.jpg | K1: 'Gestreifte Figur am linken Rand vor großem Segelschiff mit rotem Rumpfboden, Holzkran rechts' - Figur halb am Rand angeschnitten [CM-05], Rumpf trennt sich in Graustufen. K2: 'Hafen voller Schiffe, Schild ALMOST 400, Schildkröte vorn' - Anzahl lesbar, keine Figur. K3: 'Gestreifte Hose hängt am Kran vor Schiff' - Figur nur als Rest am linken Rand, Pfosten im Vordergrund. | K1 als Vorschau-Kandidat; Rand-Anschnitt der Figur als Frage an ChatGPT |
| V3 Bewegungsprobe 0-3 s (stumm, dann Ton) | belegt | 0,0-3,0 s | qa/probe_hook_stumm.mp4, qa/probe_hook_punkte.jpg | Abtastung alle 5 Frames: 0-1,3 s ruhige Kamera, Jack dreht Kopf zum Schiff; 1,5-1,8 s Jack hüpft nach vorn (größer im Bild), 2,0-2,3 s Peitschenschwenk über Wasserkante und Himmel ins Dock, 2,5-2,8 s Dock mit Schild 1761 und Arbeiter. Kein schwarzer/leerer Frame. Ton nicht selbst gehört (U1). | Fluss in Echtzeit bleibt U3 |
| V4 Bewegungsprobe schwierigster Moment (Anfang/Wendepunkt/Ende, Kontakt-Nachbarframes) | belegt | 31,5-35,1 s; 44,0-48,7 s | qa/probe_bolzen_stumm.mp4, qa/probe_bolzen_kontakt_1011.jpg, qa/probe_galvanik_stumm.mp4 | Bolzen: frameweise 33,93-34,30 s, Schärfe sitzt nach Rack auf Bolzenloch und Kopf (vorher ganzes Bild unscharf, behoben über breitere Schärfezone). 33,5-33,9 s Hinterkopf statt Gesicht (Mangel). 34,5-34,9 s Loch mit Krümeln neben Jack lesbar. Galvanik: 44,7-47,7 s Bild fast statisch, nur Blasen; rote Korrosion ab 48,0 s. | Bolzen-Kopfdrehung und Galvanik-Timing als bekannte Schwächen ins Review |
| V5 Material, Fokus, Text an Einzelbildern in Zielauflösung | belegt | 37,5 s; 43,4 s; 46,7 s; 50,2 s | out_cu_final f_00900/01300/01400/01505 (1080x1920) | Kupferplatten mit Nieten und Glanz, Seifenstück glatt mit gelber Notiz scharf, Notizschrift als Wellenlinien; Schild ALMOST 400 bei 1080 scharf, nach Versatz nicht mehr von der Insel verdeckt (Testbild 1530) | Schild verschoben, F1501-1536 neu gerendert |

## Abnahme (docs/SHORTS_REGIE.md Abschnitt 3)
| Prüffrage | Status | Zeitcode | Datei/Clip | Konkreter Beleg | Konsequenz |
|---|---|---|---|---|---|
| K1 Ausgangslage erkennbar? (Motiv, Handlung, Maßstab im kleinen Bild) | belegt | 00,0-01,2 s | qa/cards.jpg, dense/S01_hook_1.jpg | klein erkennbar: gestreifte Figur links, Segelschiff mit rotem Kupferboden, Holzkran; Maßstab Figur/Schiff klar | - |
| K2 Entsteht bis 3 s eine Frage? (Veränderung Anfang → Ende) | belegt | 00,0-02,1 s | dense/S01_hook_frameweise_1.jpg | Untertitel 'Why did old warships wear copper pants?', Jack hüpft erschrocken nach vorn, Schwenk ins Dock 1761; Frage entsteht über Text + Kupferboden, nicht über ein Ereignis | Frage an ChatGPT: stärkeres Hook-Ereignis? |
| K3 Erklärung stumm verständlich? (Ursache + Wirkung in zwei vergleichbaren Frames) | belegt | 20,0-20,4 s / 33,1-35,1 s / 44,3-48,6 s | dense/S09_bolzen_1.jpg, dense/S13_batterie_1.jpg, qa/patch_r_bolzen/vn_review.jpg, qa/patch_r_schnitt/vn_review.jpg | Phase 5: 33,1-33,9 s rostiger Sechskant neben hellgrauem intaktem Nachbarn (gleiche Form), 34,1-35,1 s ganzer Bolzen mit eingeschnürtem rostigem Hals neben Jacks Gesicht; 44,3 s Schnittmodell deckend, 45,5-48,6 s Rost am Kontakt, Schaft dünner, Kupfer intakt, Labels IRON/COPPER scharf [CM-26 behoben in dieser Folge] | übernommen (ChatGPT Nr. 1+2) |
| K4 Wohin geht der Blick? (Hauptmotiv klein + Graustufen erkennbar) | belegt | 00,0 s / 50,2 s / 35,5 s | qa/cards.jpg (Graustufen), dense/S10_wait_1.jpg | Graustufen: Rumpf hell/dunkel getrennt, Figur vor Kai; Porträt 35,5 s Gesicht freigestellt; Schwäche 17,5-19,4 s Gegenmittel klein auf leerem Sand [CM-03] | im Review nennen |
| K5 Haben die Figuren Gewicht? (Fuß/Sockel/Kontakt vor + nach Bewegung) | belegt | 14,80-15,10 s; 62,63-63,17 s | dense/S04_bruch_frameweise_1.jpg, S17_hose_loop_1.jpg | Brettteile fallen auf den Sand und bleiben liegen; Sockel stehen mit Kontaktschatten; Jack springt mit Hose ab und landet wieder | - |
| K6 Material glaubwürdig? (zwei sichtbare Eigenschaften in Bewegung) | belegt | 08,9-12,3 s; 37,5-40,5 s; 45,5-48,6 s | dense/S03_planke_wurm_1.jpg, S11_film_1.jpg, S13_batterie_1.jpg | Holz mit Jahresringen und Bohrtunnel, Kupfer mit Nieten und Glanz, Wasser mit Blasen; Film wirkt als Flocken statt Schicht | im Review nennen |
| K7 Trägt jede Kamerafahrt etwas bei? (neue Rauminfo oder Reaktion) | belegt | 15,93 s; 17,2-18,9 s; 20,63 s | dense/S05_gegenmittel_1.jpg, qa/patch_r_konter/vn_review.jpg | Phase 5: ein harter Schnitt auf „Ships“ statt Reißschwenk; Halt je Requisit auf seinem Wort (Fass 17,2 s, Haar 17,8 s, Brett 18,8 s); 20,63 s Zimmermann nicht mehr vor der Linse. Rest: Zimmermanns Arm oben rechts angeschnitten 17,2-17,6 s [CM-05] | übernommen (ChatGPT Nr. 4 teilweise, Nr. 8) |
| K8 Marke sichtbar? (Handlung, die vom Brett/Miniaturmaßstab abhängt) | belegt | 41,77-44,07 s | dense/S12_seife_1.jpg | Jack winzig vor riesigem Seifenstück auf dem Gartentisch, Holzmaserung des Tischs, Größenwechsel lesbar | - |
| K9 Text und Ton? (im fertigen Clip: Verständlichkeit, Synchronität, Überdeckung) | ungeprüft | 0-64,4 s | copper_final_1080.mp4 | Untertitel wortweise sichtbar, überdecken bei 50,4-50,8 s das Schild ALMOST 400; Ton nicht selbst gehört | Creator/ChatGPT hören |
| F1 Finaler Export: Übergänge (qa/final_transitions.jpg), Länge, Format, FPS, Tonspur | belegt | 02,1 / 28,8 / 37,0 / 41,77 / 44,27 / 64,1 s | qa/final_transitions.jpg, qa/final_export.md | 1080x1920, 30 fps, 64,43 s, Ton 48 kHz, -14,0 LUFS, letztes Wort 63,82 s; Übergänge ohne leere Frames, Loop-Endbild = Start | - |

## Automatische Messungen (`regie_qa.py check <plan> <video>`)
| Prüfung | Status | Zeitcode | Datei | Ergebnis | Konsequenz |
|---|---|---|---|---|---|
| T1 Kamera-Mathematik: Geschwindigkeits-/Positions-/Brennweitensprünge, Hänger, Clipping, in/hinter Objekt, Fokus | belegt | 15,93 s; 20,7 s; 37,0 s | qa/camcheck.md | Sprünge 28,8/41,77/44,27 s = geplante Schnitte; 37,0 s Positionssprung = Flug über die Stadt, bestätigt und behoben; 15,93 s Sprung bestätigt (wirkt als Schnitt); Geisterbild-Verdacht in Peitschenschwenks nicht als Doppelbild sichtbar | - |
| T2 Adaptive Prüfbögen gesehen (ruhig 2/s, dynamisch 6-12/s, Aufprall/Verdacht frameweise), Beobachtungen in BEOBACHTUNGEN.md | belegt | 00,0-64,4 s | qa/dense/index.md, BEOBACHTUNGEN.md | alle 17 Szenenbögen + frameweise Bögen einmal angesehen, Beobachtungen pro Szene eingetragen | - |
| T3 Review-Export 720p mit Ton < 30 MB erstellt | belegt | - | qa/copper_review_720p.mp4 | 720p mit Ton, 18,7 MB | - |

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
| X1 Unabhängiger Review durch ChatGPT (review_paket.zip → CHATGPT_REVIEW.md) | extern abgenommen (2026-12-14) | | review/REVIEW.md | CHATGPT_REVIEW.md liegt vor (9 Punkte); Umsetzung in VERBESSERUNG.md | VERBESSERUNG.md |
| X2 Finale Freigabe durch den Creator | extern ausstehend | | qa/*_review_720p.mp4 | | |

Pro Szene konkrete Beobachtungen: `BEOBACHTUNGEN.md` (entsteht mit `regie_qa.py dense`; Gate lehnt 'sieht gut aus' ab).

## Prüffälle aus früheren Folgen (nur konkret beobachtete, wiederkehrende Fehler)
| Prüffall | Status | Zeitcode | Datei/Clip | Beobachtung | Konsequenz |
|---|---|---|---|---|---|
| P1 Gesichter lesbar: Kopf groß genug, kein Hinterkopf bei Zeilen über die Person, Hut verdeckt keine Brauen (Molasses v4) | belegt | 33,07-35,07 s | dense/S09_bolzen_frameweise_1.jpg | Phase 5: Jack dreht sich ab 34,5 s zur Linse, Gesicht frontal/3/4 groß neben dem Bolzen; Hinterkopf nur noch 34,0-34,1 s beim Ziehen [CM-04] | Phase 5 |
| P2 Schilder/Zahlen/Untertitel nie geblurrt, nie bewegungsverwischt (Molasses v5) | belegt | 02,4 s; 49,3 s; 50,3 s | dense/S02_dock1761_1.jpg, S14_flotte_1.jpg | Schilder 1761, 1781, ALMOST 400 scharf und ohne Bewegungsunschärfe; Untertitel immer scharf | - |
| P3 Kein weißer/schwarzer Frame durch Pop mit scale 0 (Ice) | belegt | 16,27 s; 50,03-50,27 s | dense/S05_gegenmittel_frameweise_1.jpg, S14_flotte_1.jpg | Pop-ins (Teerfass, Schild) ohne weißen/schwarzen Frame | - |
| P4 Kamera fliegt nicht durch Wände/Objekte, kein Near-Clipping (Ice, Pisa) | ungeprüft | | | | |
| P5 Höchstens 3 Objekt-Wipes, keiner deckend auf einem Schlüsselwort (Ice) | ungeprüft | | | | |
| P6 Requisiten auf dem Tisch, Sockel schweben nicht, Kontaktschatten da (Molasses v4, Boston-Vorschau) | ungeprüft | | | | |
| P7 Jede Sinneinheit hat ihr eigenes Bild, kein leeres Makro (Ice) | ungeprüft | | | | |
| P8 Mimik passt zur Zeile (Ice: Grinsen bei "melts away") | ungeprüft | | | | |
| P9 Kein Kamerasprung an Keys, kein Licht-/Schatten-Pop beim Preset-Wechsel (Ice camTrack, Pisa) | ungeprüft | | | | |
| P10 Unschärfe nur gezielt: Fokus auf dem echten Kopf, kein Ganzbild-Blur (Molasses v5, Pisa) | ungeprüft | | | | |
| P11 Musik leise unter der Stimme, kein Rauschen/Raumton (Big Ben, Norm Films) | ungeprüft | | | | |
| P12 Flut/Stoff liest sich nicht als Boden, Schlamm oder senkrechte Wand (Boston) | ungeprüft | | | | |

## Korrekturprotokoll
Ursache benennen → EINE gezielte Änderung → dieselben Frames, gleicher Zeitcode + Seed neu rendern → `regie_qa.py compare`.
Nur übernehmen, wenn das Problem sichtbar kleiner ist und nichts Wichtigeres leidet. Nach 2 erfolglosen Varianten: Inszenierung
vereinfachen oder Perspektive wechseln. Keine Komplettdurchläufe für eine höhere Zahl.

| Nr | Zeitcode | Mangel | Ursache | Änderung | Vorher/Nachher-Datei | Ergebnis |
|---|---|---|---|---|---|---|
| 1 | 33,5-35,2 s | Bolzen-Beweis unklar, Gesicht abgewandt | kein Vorher-Zustand, Bolzen nur Kopf, Kamera hinter Jack | intakter Nachbar + ganzer Bolzen mit eingeschnürtem Hals, Jack dreht sich zur Linse, Kamera 3/4 | qa/patch_r_bolzen/vn_review.jpg | sichtbar besser |
| 2 | 44,1-48,7 s | Schnittmodell halbtransparent, Rost erst spät | Front-Platte gleitet mit Transparenz, ironEat zu spät | offen im Schnitt, Ring + Labels, Abtrag ab 45 s; Labels depthWrite (DOF) | qa/patch_r_schnitt/vn_review.jpg | sichtbar besser |
| 3 | 15,93 s / 16,3 s | Reißschwenk, dann zweiter Sprung | Zimmermann wechselt Standort bei v475, Folgekamera springt mit | ein Schnitt auf „Ships“ (v475) | qa/patch_r_konter/vn_review.jpg | ein Schnitt |
| 4 | 17,5-19,4 s | Requisiten klein auf leerer Fläche | Totale FOV 50, lineare Fahrt | Halt je Requisit FOV 38-42 | qa/patch_r_konter/vn_review.jpg | sichtbar besser, Arm-Rest am Rand |
| 5 | 50,37-50,83 s | Schild in der Untertitelzone, „400“ angeschnitten | Kranfahrt schiebt das Schild nach unten | Schild x +1,9 / z −3,7 (zwei Varianten verworfen) | qa/patch_r_schild/vn_review.jpg | über der Zone bis 50,83 s |
| 6 | 1,2-2,0 s | Kupfer im Hook ohne Akzent | – | wandernder Reflex auf den Platten, Spitze auf „pants“ | qa/patch_r_hook/vorher_nachher.jpg | Akzent sichtbar |

## Abschlussbericht an den Creator
- Stärkster Moment (Zeitcode): 14,8-15,7 s Plankenbruch (von ChatGPT bestätigt); neu 33,1-35,1 s Bolzen intakt/rostig
- Gewählter Vorschauframe (Zeitcode + was man sieht): review/thumb_T1_neu_ohne_text.png / _PANTS.png (Hook 1,6 s, eigene Thumbnail-Kamera): staunender Jack ganz im Bild auf dem Kai, breites Kupferband mit Lichtstern; Graustufen: Kupfer trennt sich schwach vom Grau
- Belegte Änderungen: siehe Korrekturtabelle 1-6 und VERBESSERUNG.md (Teilrender, kein Komplettrender)
- Ungeprüft / offen: U1-U6; X2 Creator-Freigabe; ChatGPT Nr. 4 Handschieben, Nr. 5 Saintes (später), Nr. 3 Klopfen (abgelehnt, Begründung VERBESSERUNG)
- Dateien: copper_final_1080.mp4, qa/copper_review_720p.mp4, qa/patch_r_*/, review/thumb_T1_neu_*
