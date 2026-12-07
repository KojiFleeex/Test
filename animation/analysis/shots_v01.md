# v01 "The Ancient Jar That Warned an Empire" - Shot-für-Shot-Breakdown

Quelle: v01.mp4, 480x854, 30 fps, 1945 Frames = 64,83 s, 235 Wörter (Transkript analysis/transcripts/v01_words.json).
Methode: Pixel- und Farbhistogramm-Differenz pro Frame (Skript shots_v01/diff.py, Caption-Zone ausgeblendet), Kontaktbögen alle 0,5 s (sheet_0-4.jpg) und 2-Frame-Streifen an jedem Übergang (m1-m5.jpg, s_a.jpg).
Schnitt-Frame = Mitte des Übergangs. Zeit = Frame/30. Kamera-Zahlen sind Sichtschätzungen (keine Tracking-Messung).

## 1. Übergangs-Inventar (Zahlen)

Insgesamt 26 Shots, 25 Übergänge. Das Material hat nur wenige echte Schnitte: die Kamera selbst führt in viele Shots hinein.

| Art | Anzahl | Frames | Wo (Frame) |
|---|---|---|---|
| Crossfade (Dissolve) | 13 | 4-6 f (Median 5), einmal 9 f | 223(5), 404(6), 534(5), 675(4), 805(5), 889(4), 951(9, Sonnenuntergang->Lager), 991(5), 1113(4), 1213(4), 1379(6, Nacht->Morgen), 1455(6, Rauch->Innenraum), 1749(4) |
| Whip-Pan / Kamera-Wischer (Motion-Blur-Schwenk) | 4 | 5-9 f | 21-29 (zum Drachenkopf), 59-65 (Drachenkopf->Thronsaal), 157-165 (Gesicht->Thronsaal), 1308-1313 (Wache->Tor) |
| Follow-Object / Zoom-Through | 2 | 22 f + 4 f | 590-615: Kamera folgt der Kugel nach unten in den Froschmund, Froschauge (Bernstein) füllt das Bild, harter Wechsel in Weinbecher mit Spiegelung. 1659-1669: Stab "snapped" -> weißer Glow-Flash -> Drachenkiefer |
| Kamerafahrt als Übergang (Pan/Tilt-down, kein Schnitt) | 2 | ca. 15 f | 1780-1795 Berg -> Tilt down -> Landschaft; 1845-1862 Jar -> Tilt in den Boden -> Querschnitt |
| Harter Schnitt | 4 | 1 f | 93, 723, 1169, 1257 |

Wichtig: harte Schnitte nur bei Gleichzeitigkeit/gleicher Kulisse (93: Gegenschnitt Erfinder<->Thronsaal; 723: Bankett->Thron; 1169, 1257: gleicher Ort, nur Größenwechsel). Ortswechsel laufen fast immer über Crossfade (13 von 17 Ortswechseln).

## 2. Shot-Tabelle

Spalten: Nr | Frames (Start-Ende) | Zeit s | Länge s | Übergang rein | Kamera | Licht/Farbe | Figuren | Props/Effekte | Satz (Wort-Zeit) | Wörtlichkeit (1-5)

| # | Frames | s | Dauer | rein | Kamera | Licht | Figuren | Props/FX | Gesprochen | W |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-24 | 0,00-0,83 | 0,83 | Start (Cold Open, kein Fade) | Halbtotale (MS), Augenhöhe, statisch, dann ab f21 Whip-Pan nach rechts (8 f) | Palastsaal, warm-gold Kerzen, kühles Blau Hintergrund | 1 Erfinder (blauer Rock, Brille-Augen, schiefer Mund, zeigt auf Drachenkopf), Frosch an Fuß | Jar, goldener Drachenkopf, Rosette-Fenster | "He put a bronze ball" (0,00) | 4 |
| 2 | 25-62 | 0,83-2,10 | 1,27 | Whip-Pan | Close-up Drachenkopf, leicht von unten, langsamer Pan nach rechts-unten (ca. 40 px/s), Tiefenunschärfe Feuerschalen | Goldglanz, Orange-Feuer unten | keine; Hand/Stab (Erfinder) legt Kugel in Maul | Kugel im Maul, Feuerschale | "ball in a dragon's mouth" (0,78-1,88) | 5 |
| 3 | 63-92 | 2,10-3,07 | 1,0 (inkl. Whip-out) | Whip-Pan (Fortsetzung) | Totale, tief (Bodenhöhe, Jar-Dach im Vordergrund), Dolly-in langsam | Rot-Gold Thronsaal, Symmetrie | 3 winzige Figuren (Kaiser + 2 Wachen), neutrale Gesichter | Vorhänge, Kandelaber | "and told the Emperor," (2,14-2,82) | 4 |
| 4 | 93-158 | 3,10-5,27 | 2,2 | HARTER Schnitt | MS Erfinder, Augenhöhe, statisch, leichter Push; ab f144 Speedlines (Alarm-Beat) | Wie 1 | Erfinder: Ausdruck wandert flach -> hochgezogene Augenbraue -> Schweißtropfen/Stern-Augen "run!" (f144-156), Arm hoch | Speedlines weiß, Schweißtropfen, Kugel fällt kurz (f126) | "if this ever falls out, run!" (3,40-4,84) | 5 |
| 5 | 159-222 | 5,30-7,40 | 2,13 | Whip-Pan 157-165 | Start extremes CU Gesicht, Schwenk in Thronsaal-Tiefe, dann Dolly-in zum Kaiser, ab f195 statisch Totale/MS | Rotes Thronlicht, blauer Teppich | Kaiser + 2 Wachen: erst ernst, ab f180 "Mund auf", ab f186 alle drei Lach-Poses (gebückt, Augen zu) | Thron, Banner | "The whole court burst out laughing." (5,30-7,28) | 5 (Lachen sichtbar zum Wort "burst") |
| 6 | 223-406 | 7,43-13,53 | 6,13 | Crossfade 5 f | Totale -> sehr langsamer Push-in (ca. 1,15x) mit leichtem Orbit nach rechts (f253-305 stetige Bewegung), ab f330 Tilt-down zum Froschmaul, Kamera wird tiefer, am Ende Frosch-Maul frontal | Warm, Kerzen, Abendgold | keine Figur. 8 Drachen + 8 Frösche um Jar | 8 goldene Drachenköpfe, Frösche (graue 3D-Modelle), Bronze-Jar | "You see, there were eight dragons coiled around a giant bronze jar, each holding a ball over a frog's open mouth." (7,28-12,94) | 5 (Bild folgt Satz: Jar -> Drachen -> Ball -> Froschmaul, im Takt) |
| 7 | 407-536 | 13,57-17,87 | 4,33 | Crossfade 6 f | Große Totale Balkon: Kaiser winzig unten (Bildhöhe ca. 12 %), Kamera Crane-down/Dolly-in, am Ende MS Kaiser (ca. 45 % Bildhöhe) | Hellblauer Tag, Wolken, Berge, Armee mit rotem Teppich | 1 Kaiser, unbeweglich-grimmig (Mundwinkel unten), Drachen-Statuen daneben | Armee-Menge hunderte Mini-Figuren, Fahnen, Stadt | "But the Emperor had the biggest army in the world, and he wasn't about to run from a jar." (13,46-17,26) | 5 (Armee = "biggest army", Maßstab Kaiser klein vs. Armee) |
| 8 | 537-612 | 17,90-20,40 | 2,53 | Crossfade 5 f | MS Erfinder + Jar; ab f590 Follow-Object: Kamera schwenkt schnell nach unten/links (22 f) auf Frosch, Froschauge/Bernstein-Kugel füllt Bild | Palastsaal, Goldlicht, flackernd | Erfinder (Augen groß, Pupillen schrumpfen: "nothing happened") steht hilflos, im Hintergrund kleine Figur grün | Kugel fällt (f555 Staubpuff/Impact-Glow), Frosch, Kugel orange glühend | "Weeks later, a ball fell, but nothing happened." (17,82-20,34) | 5 |
| 9 | 613-676 | 20,43-22,53 | 2,13 | Hard-Cut aus Froschauge (Zoom-Through-Match: Bernstein-Rund -> Becherrund) | CU Becher von oben, Spiegelung Kaiser-Gesicht; ab f626 Pull-back + Tilt-up (14 f) zum Kaiser, MS leicht untersicht | Tiefrot, Bokeh-Glitzer-Partikel | Kaiser (Spiegelbild im Wein, dann live), Grimasse-Mund flach, Augen halbgeschlossen | Becher gold, Wein, Ripple (Ellipse) | "Not even a ripple in the Emperor's wine." (20,34-22,0) | 5 |
| 10 | 677-722 | 22,57-24,07 | 1,53 | Crossfade 4 f | Mitteltotale, Tafel von seitlich, leichte Pan nach rechts | Warmgelb Kerzen, dunkler Saal | 5-6 Figuren, Lachen: Köpfe zurück, Mund weit auf, einer kippt vom Stuhl (f705-720) | Tafel, Braten, Kerzen | "Now they laughed even harder." (22,36-23,50) | 5 (Eskalation: "harder" = Figur fällt vom Stuhl) |
| 11 | 723-806 | 24,10-26,87 | 2,8 | Harter Schnitt | MS Kaiser auf Thron, statisch, sehr leichter Push-in, Augenhöhe | Rot-Gold, symmetrisch | Kaiser: Lachen klingt ab -> Augenrollen/Mund schief (verächtlich), Arm geschwungen | Thron | "The Emperor called it the world's most expensive toy" (24,16-26,22) | 4 (Verachtung statt Spielzeug-Prop; Prop fehlt) |
| 12 | 807-890 | 26,90-29,67 | 2,8 | Crossfade 5 f | Totale Stadttor, symmetrisch, Augenhöhe, statisch/Dolly-in leicht; Erfinder kommt aus Tor-Tiefe nach vorn (Maßstab-Tiefe) | Tag, warm, Sandweg | Erfinder fliegt/rennt aus dem Tor, 4 Stadtleute stehen links/rechts, Jar mit Karren rechts | Sandspuren, Fahnen rot | "and threw the inventor out of the city, jar and all." (26,64-29,10) | 5 |
| 13 | 891-955 | 29,70-31,87 | 2,17 | Crossfade 4 f (Tag->Sonnenuntergang) | Totale Hügel diagonal, Untersicht, Kamera folgt Karren, Sonne hinterm Hügel, Gegenlicht-Strahlen | Orange-Rosa-Violett, God Rays | Erfinder schiebt/zieht Karren mit Jar (Silhouette) | Strahlen, Vögel (f930), Sonne | "So, he dragged it up a hill outside the walls" (29,30-31,62) | 5 |
| 14 | 956-992 | 31,87-33,10 | 1,23 | Crossfade 9 f (länger) | Mitteltotale Lager, Augenhöhe, statisch, kleines Pushin | Goldene Stunde, grün, Schloss rosa im Hintergrund | Erfinder sitzt/steht, 1 Figur, ruhiger Mund | Lagerfeuer, Blaue-Jacke an Wäscheleine, Jar | "and lived there alone." (31,62-32,34) | 4 |
| 15 | 993-1114 | 33,10-37,13 | 4,07 | Crossfade 5 f (Tag -> Nacht) | Starke Untersicht CU-Jar mit Erfinder, dann Dolly-back + Weite (f1050-1110), Schwebende Wiegen-Bewegung | Mondblau, Blau-Violett, Mond oben links | Erfinder (Augen zu, "Z z") schläft aufrecht, wacht bei Ball 2 auf, Augen auf, Panik bei "all eight" | "Z"-Partikel, 3 Kugeln fallen nacheinander (f1022, 1050, 1080) in Froschmäuler, Frösche leuchten | "Then, one night, a ball dropped. Then another. Then all eight at once." (33,04-36,54) | 5 (jeder Satzteil = ein Ball, im Takt) |
| 16 | 1115-1168 | 37,17-38,93 | 1,8 | Crossfade 4 f | Durch Gitterfenster, Totale, Kamera drückt vorwärts (Dolly in), Augenhöhe, statisch | Mond, Fackelgelb | Erfinder klein, rennt Richtung Gitter | Gitter, Fackeln | "He ran to the city gates, screaming" (37,08-38,50) | 4 |
| 17 | 1169-1214 | 38,97-40,47 | 1,53 | HARTER Schnitt (Größensprung) | Gleiche Gitter-Komposition, Erfinder jetzt CU; statisch | wie 16 | Erfinder CU, Schweiß, Mund auf (Schrei), Augen groß | Schweißtropfen | "for everyone to get out." (38,80-39,92) | 5 |
| 18 | 1215-1256 | 40,50-41,87 | 1,4 | Crossfade 4 f | MS Wache auf Mauer, Untersicht, Kamera klein Push; Mauer-Perspektive diagonal | Blau-Violett Mond, Fackel gelb | 1 Wache (Helm, Schnurrbart-Grinse), Arm zur Seite, 1 weitere hinten | Mauer, Turm | "Hey, it's the toy guy! Did your" (40,50-41,90) | 4 |
| 19 | 1257-1310 | 41,90-43,67 | 1,8 | HARTER Schnitt | Wache näher (MS->MCU), statisch | wie 18 | Wache spöttisch, Hand wedelt | - | "frogs get hungry again?" (42,16-42,98) | 3 |
| 20 | 1311-1380 | 43,70-46,0 | 2,33 | Whip-Pan 5 f | Totale Tor von vorn, Augenhöhe, statisch, Erfinder geht weg (gebückt, Laterne) | Mondblau, kühle Schatten | Erfinder, gesenkter Kopf, X-Augen (traurig), geht rückwärts weg | Laterne (Glow), Mondschein | "The guards laughed him all the way back up the hill." (43,46-45,50) | 4 |
| 21 | 1381-1457 | 46,03-48,57 | 2,57 | Crossfade 6 f (Nacht -> Morgen) | Totale Hügel, Jar rechts, Palast klein im Hintergrund, statisch; ab f1405 Kamera Push + leichtes Shake bei Explosion; ab f1420 Dolly-back zeigt Rauchsäule | Sonnenaufgang, Orange-Gold, dann Rauch/Staub gelblich | Erfinder + Jar (klein), Palast explodiert | Explosion (Feuerball, Partikel), Rauchsäule, Trümmerstaub, Vögel | "The next morning, the palace was a pile of rubble." (45,86-48,06) | 5 |
| 22 | 1458-1663 | 48,60-55,43 | 6,87 | Crossfade 6 f (Rauch -> Innenraum) | Vogelperspektive (Top-down) auf Pendel, Kamera dreht langsam (ca. 20 Grad), f1575-1600 Swoop näher, f1605-1650 seitlich auf Pendel + Stab, Kamera folgt der Stoßbewegung | Warmes Gold von innen, Bokeh-Lichter, Rohr-Reflexe | keine Figur | Pendel gold, 8 Stäbe radial, Lampen, Spinne (f1605), Fadenkreuz-Geometrie | "Inside the jar hung a heavy pendulum, with a rod pointing at each dragon. The slightest nudge and the pendulum swung into a rod, the rod snapped" (48,60-55,50) | 5 (jedes Wort sichtbar: Pendel, Stäbe, Schwung) |
| 23 | 1664-1749 | 55,47-58,30 | 2,87 | Whip/Flash 10 f (Stab bricht -> Glow weiß -> Drache) | MS Drachenkopf von unten, Sonne im Hintergrund; Kamera schwebt, ab f1725 folgt der fallenden Kugel nach unten | Gelbes Sonnenlicht, Drachen warm | keine; Frosch unten | Kugel fällt (f1725-1740), Lens-Flare, Staubglitzer | "the dragon's jaw open, and the ball dropped." (55,90-57,64) | 5 |
| 24 | 1750-1787 | 58,33-59,57 | 1,27 | Crossfade 4 f | Mountain Totale, statische Untersicht, Tilt-down ab f1780 | Pfirsich-Himmel | keine | Berg (Gesteinstextur), Dunst | "One ball meant a nudge from far away." (57,98-59,86) | 4 (Berg = "far away", Beben-Spur) |
| 25 | 1788-1850 | 59,60-61,67 | 2,1 | Tilt-down-Fahrt (keine Montage) | Totale Landschaft, Sonne links, Dolly-in auf Jar; Jar zentral, Baum rechts | Goldene Stunde, Sonne, Gras | keine; 8 Drachen + Frösche | Gras-Details, Blumen | "All eight meant the biggest earthquake the empire had ever seen" (60,44-63,22) | 4 |
| 26 | 1851-1944 | 61,70-64,83 | 3,13 | Kamerafahrt/Dissolve ca. 10 f (Tilt in den Boden) | Straßenriss POV -> Tilt-down und Cutaway-Querschnitt (Erdschichten), Pan abwärts langsam | Orange/Magenta/Violett Gradient, leuchtender Riss (Gold) | keine | Infografik-artiger Erdquerschnitt (3D-Cutaway, Linien), glühender Riss, blaue Grundwasserblase | "was right underneath them." (63,60-64,83) | 5 (Satz endet mit Bild des Epizentrums) |

Hinweis: Shot 20/21: Kamera zeigt Erfinder nach Gehen, Grenze bei f1381 liegt auf Crossfade-Mitte. Text im Bild: ausschließlich Wort-Captions (weiß, 1-3 Wörter, fest bei y ca. 70 %). Keine Infografik-Schrift, keine Titelkarte, kein End-Card.

## 3. Shot-Längen-Statistik (26 Shots)

- Median 2,15 s, Mittel 2,49 s, Min 0,83 s (Shot 1), Max 6,87 s (Shot 22), P25 1,53 s, P75 2,8 s.
- Verteilung: unter 1,5 s: 6, 1,5-3 s: 15, 3-4 s: 1, mindestens 4 s: 4 (Shots 6, 7, 15, 22).
- Lange Shots sind immer "Objekt-Erklärung" ohne Figur (6: Jar, 22: Pendel) oder Panorama (7).
- Median je Phase: 0-17,8 s (7 Shots): 2,13 s; 17,8-29,1 s (5): 2,53 s; 29,1-48,1 s (9): 1,80 s (schnellste Phase, Eskalation); 48,1-64,9 s (5): 2,87 s (Erklärung).
- Schnitte/Übergänge pro Minute: 25 Übergänge in 64,8 s = 23 pro Minute. Wort pro Shot: 235 Wörter / 26 = 9,0.
- Ortswechsel: 17 (Palast-Saal -> Balkon -> Saal -> Bankett -> Thron -> Stadttor -> Hügel-Sonnenuntergang -> Lager -> Nacht-Lager -> Gitter/Stadttor -> Mauer -> Tor-Nacht -> Hügel-Morgen -> Jar-Innenraum -> Drachen-Außenansicht -> Berg -> Landschaft -> Untergrund). Ca. 1 Ortswechsel pro 3,8 s, Zeit/Tageszeit wird per Farbpalette signalisiert (Gold Palast, Hellblau Balkon, Orange Sonnenuntergang, Mondblau Nacht, Pfirsich Morgen).

## 4. Skript-Struktur (mit Zeitanteilen)

| Teil | Zeit | Anteil | Shots | Inhalt |
|---|---|---|---|---|
| Hook | 0,0-7,3 s | 11 % | 1-5 | Mitten in der Szene: Erfinder legt Kugel in Drachenmaul, "if this ever falls out, run!", Hof lacht. Behauptung + Lachen in 7 s, Cold Open ohne Intro |
| Setting / Mechanik-Bild | 7,3-17,9 s | 16 % | 6-7 | Jar mit 8 Drachen und Fröschen (Objekt-Showcase 6 s), Kaiser mit Armee ("wasn't about to run") |
| Eskalation 1 (nichts passiert) | 17,9-29,1 s | 17 % | 8-12 | Kugel fällt, kein Ripple, Hof lacht "even harder", Erfinder rausgeworfen |
| Abstieg/Isolation | 29,1-33,1 s | 6 % | 13-14 | Hügel, allein |
| Eskalation 2 (es passiert) | 33,1-46,0 s | 20 % | 15-20 | 3 Kugeln fallen, Warnung, Wachen verspotten ihn |
| Pivot (Payoff-Bild) | 46,0-48,6 s | 4 % | 21 | Palast explodiert "pile of rubble" nach Schnitt "next morning" |
| Erklärung/Analogie | 48,6-60,0 s | 18 % | 22-24 | Pendel/Stäbe/Kiefer, "one ball = nudge from far away" |
| Payoff | 60,0-64,8 s | 7 % | 25-26 | "All eight = biggest earthquake right underneath them" + Querschnitt |

Auffällig: Pivot (Zerstörung) kommt erst bei 71 % (46 s). Die Erklärung kommt NACH dem Payoff-Bild (Rückwärts-Erklärung), die Spannung wird also vor dem Wissen gelöst. Erklärung ist der längste Block ohne Figur (Shots 22-26 = 16,4 s ohne Figur, 25 %).

## 5. Witz-Mechanik im Bild

- Lachen als Visual-Gag: 3 Lach-Beats (Hof f186-220, Bankett f678-722, Wachen f1215-1310), jeweils 1,3-2,2 s. Eskalation über Worte "harder": Figur fällt vom Stuhl (f705-720). Der Hof lacht, der Zuschauer weiß später mehr.
- Dramatische Ironie: Kaiser mit riesigem Heer vs. kleiner Bronze-Jar (Shot 7: Kaiser 12 % Bildhöhe, Armee riesig). Dann wechselt Maßstab: Jar groß, Drachen groß (Shot 6, 15, 22).
- "Nichts passiert" wird als Ausdruck der Hilflosigkeit gezeigt (Erfinder Augen groß, Pupillen klein, Shot 8) plus Becher mit 1 Ripple-Bild (Shot 9).
- Bild-Satz-Sync: Satzteile ("Then another." / "Then all eight at once.") entsprechen je 1 Kugel-Event, ein Event alle ca. 0,5-1 s, also Bildaktion folgt Wortrhythmus.
- Figuren-Ausdruck: Augen als Kreise mit Pupille, Mund Linie/Dreieck/offen; Umschwung "ernst -> Schweiß -> Schrei" in 12 Frames (f144-156); Schweißtropfen + Speedlines = Panik-Standard.

## 6. Wörtlichkeit

Bewertung 1-5 pro Shot (siehe Tabelle, Spalte W): Mittel 4,6. 15 von 26 Shots = 5 (Bild zeigt genau das genannte Objekt/Aktion zur Zeit des Wortes), 9 = 4 (Bild zeigt Kontext statt Ding), 1 = 3, keiner unter 3. Nie Abstraktion/Metapher ohne Bildbeleg. Wichtigste Wort-Bild-Synchronstellen: "ball in" (0,78 s) = Kugel im Maul zu f24; "falls" (3,94) = Kugel fällt f126; "burst" (6,06) = Lachen f186; "ripple" (20,88) = Ripple-Becher f617; "pile of rubble" (47,64) = Trümmer f1430; "snapped" (55,50) = Flash f1659; "underneath" (64,16) = Erdquerschnitt f1930.

## 7. Übertragbare Regeln für story.ts (SHOTS / CAMS / XFADE)

1. Shot-Länge: Median 2,1 s (64 Frames), Spanne 0,8-4,3 s, Ausreißer bis 6,9 s nur für "Objekt-Erklärung ohne Figur". SHOTS-Dauern in Frames: Hook 25-65 f, Standard 45-90 f, Showcase 130-200 f. Ziel 20-25 Übergänge pro Minute (0,4 pro s Schnitte inkl. Kamerafahrten).
2. XFADE-Standard 5 f (Bereich 4-6 f); Zeit/Tageszeit-Wechsel (Tag->Sonnenuntergang) länger: 9 f. Harter Schnitt nur bei gleicher Kulisse (Gegenschnitt, Größensprung). Hard-Cut-Quote ca. 15 %, Crossfade-Quote ca. 50 %, Rest Kamera-getragen (Whip/Follow/Tilt). Nie Fade-to-Black, keine Wipes.
3. Whip-Pan-Übergang: 5-9 f, Motion-Blur horizontal, Ziel-Shot startet bereits im Schwenk; zwei Whips (Gesicht -> Raum) = "Reaktion -> Wirkung" (Alarm -> Hof). In CAMS: Start-Pan-Velocity ca. 3x normale, dann ease-out in 8 f.
4. Follow-Object-Zoom-Through: Kamera folgt fallendem Objekt (22 f), füllt Bild mit rundem Objekt (Auge/Kugel), nächster Shot beginnt mit gleichem runden Objekt (Becher) = Match-Cut. 1x pro Video als Highlight-Übergang, nicht öfter.
5. Kamerabewegung ist in nahezu jedem Shot aktiv: statisch nur bei Gag-/Reaktions-Shots (11, 17, 19, 20). Standard: Push-in 1,10-1,15x über Shot-Länge; Dolly durch Gitter/Tor; Tilt-down bei Orts-/Ebenenwechsel. In CAMS pro Shot immer from/to-Paar definieren, nie nur "static".
6. Einstellungsgrößen im Wechsel: Totale (Ort) -> MS (Figur) -> CU (Objekt/Gesicht), nie zwei gleiche Größen hintereinander; 8 von 26 Shots Objekt-CU/Totale ohne Figur (Jar, Pendel, Berg, Becher). Hook beginnt MS, nicht Totale.
7. Tageszeit-Palette als Orts-Code: Gold-Innen (Palast), Hellblau (Balkon/Stadt), Orange-Rosa (Sonnenuntergang), Mondblau/Violett (Nacht), Pfirsich (Morgen). Palettenwechsel immer an Crossfade koppeln.
8. Gag-Struktur: Behauptung (Hook) -> Hof lacht (3 Lach-Beats im Abstand ca. 8-10 s, Länge 1,3-2,2 s) -> Eskalation ("harder", Figur fällt) -> Konsequenz. Lach-Shots mit 4-6 Figuren, mind. 1 mit Extrem-Pose.
9. Bild folgt Wort: Event (Kugel fällt, Rubble, Flash) liegt maximal +-6 f ($\approx$0,2 s) am Schlüsselwort. In story.ts SHOTS aus Wort-Timing berechnen (words.json), nicht per Hand. Satz mit n Teilen = n Bild-Events.
10. Erklärung ohne Figur: 12-16 s Objekt-Choreografie (Draufsicht -> Seitenansicht -> Aktion), Glow/Flash als Aktions-Marker (Weiß 4-10 f), dann Weltmaßstab (Berg -> Landschaft -> Querschnitt) für Payoff. Letzter Shot 3,1 s, Ende hart auf letztem Wort, kein End-Card.
11. Effekt-Sparsamkeit: pro Shot max. 1-2 Zusatz-Effekte (Speedlines, Schweiß, "Z", Rauch, Glow). Keine Text-Infografik, nur Captions.
12. Hook-Regel: Cold Open ohne Intro, 1. Kamerabewegung innerhalb von 0,7 s, erster Gag/Lacher bis 7,3 s (11 % der Länge), erster Ortswechsel bis 13,5 s.

## 8. Unsicherheiten
- Kamera-Zahlen (Tempo, Zoom-Faktor) sind Sichtschätzungen aus 2-3-Frame-Streifen.
- Bei Shot 20/21 und 25/26 liegt die genaue Grenze auf einer Kamerafahrt (kein Schnittframe), +-5 f.
- Crossfade-Längen aus Histogramm-Peaks (4-6 f), +-1 f.
