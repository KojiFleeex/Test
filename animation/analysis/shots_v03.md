# v03 "The Strangest Tree of World War I" – Shot-für-Shot (66,73 s, 2002 Frames, 30 fps)

Methode: Frame-Differenz (Top-Bildhälfte, Caption-Band maskiert) + HSV-Histogramm-Sprünge, danach Sichtprüfung alle 0,5 s und an allen Übergängen mit 1/15-s-Sheets (Ordner `analysis/shots_v03/`: s0-s8 = 0,5-s-Sheets, a*/b*/c* = Übergangs-Sheets, `cuts.py`, `sheet.py`). Wort-Zeiten aus `transcripts/v03_words.json` (245 Wörter, Ende 66,46 s).

**Grundbefund:** v03 ist KEIN klassischer Schnitt-Film, sondern eine fast durchgehende, fliegende Kamera. Von 23 Shots sind nur ~4 harte Schnitte; der Rest sind Crossfades (3-8 Frames), Zoom-Throughs und Follow-Object-Fahrten. Die Kamera ist praktisch NIE still (siehe Regel K1).

## 1. Shot-Tabelle

Zeit = Sekunden / Frame (s*30). Übergang = Übergang AM ENDE des Shots in den nächsten.

| # | Start–Ende s | Frames | Dauer s | Satz / Wörter (Zeit) | Ort / Licht | Kamera | Figuren / Props / Effekte | Übergang am Ende |
|---|---|---|---|---|---|---|---|---|
| 1 | 0,00–5,87 | 0–176 | 5,87 | „He cut down a tree on the battlefield, and put a fake one in its place. You see, between the two armies' trenches" (0,0–5,5) | Niemandsland, Tag, Wolkenhimmel hoch, Orange-Blau-Komplementär | 4 Beats in EINER Fahrt: (a) 0-1,1 Low-Angle, Froschperspektive, Baum füllt 70 % Höhe, statisch-leichter Push; (b) 1,1-1,5 schneller Tilt-up/Boom mit dem fliegenden Stamm (Follow-Object, ~12 Frames, Diff 12); (c) 1,5-3,0 Blick auf Zeppelin, der Stamm hängt am Haken, langsamer Tilt-down (Diff 8-18); (d) 3,0-5,87 Pull-back + Hochfahren, Horizont wandert nach unten, Soldat schrumpft | 1 Soldat (Soldatenmütze, Axt, grimmig, dann Hacke/Spaten, ruhig-stolz); Holzsplitter-Partikel (2D-Sprites), Zeppelin als 3D-Prop, Staub | hart (Diff 43, Hist 0,49) |
| 2 | 5,87–9,77 | 176–293 | 3,90 | „a strip of mud where nothing's alive except one dead tree" (5,9–9,5) | britischer Graben, Tag, Gegenlicht links | Tilt-down von Himmel auf Graben (6,0-8,5, ~Diff 10), danach Dolly-in/Hochgucken; Einstellung Halbtotale, leicht erhöht | 2 Soldaten (grau-grüne Helme), gleiche Pose, Gesichter genervt/gelangweilt; Rauchsäulen, Sandsäcke, Leiter | Crossfade ~4 Fr (9,70-9,83) |
| 3 | 9,77–12,53 | 293–376 | 2,76 | „And anybody who sticks his head up out there gets shot." (9,5–12,0) | Graben, Gegenlicht, überbelichteter Himmel (Bloom), warm | fast statisch, Kamera auf Augenhöhe der Figuren, leichter Push-in | 2 Soldaten + Gag: Helm auf Stock wird hochgehalten (Smiley-Helmkopf), Treffer bei 12,0: Splitter/Papierschnipsel-Burst, Helm fliegt weg | Crossfade ~6 Fr (12,43-12,60) |
| 4 | 12,53–16,70 | 376–501 | 4,17 | „So, one night, while his side fires every cannon they've got to cover the noise" (12,2–16,0) | Nacht, kaltblau, Regen/Nässe-Boden mit Spiegelung, Laternen warm | durchgehende Seitwärtsfahrt/Pan über den Boden (Diff 10-14 dauerhaft) von Kanone (12,6) nach rechts; 13,1 Mündungsblitz orange, bei 15,0 Laternenmast wischt ins Bild und Kamera schwenkt zu neuer Figur | Kanonier (angestrengt/Gesicht zusammengekniffen), später Soldat auf Kiste, hält Ohr zu, Lächeln; Mündungsfeuer, Rauchwolke, Hülsen am Boden | Crossfade ~5 Fr (16,60-16,80) |
| 5 | 16,70–20,10 | 501–603 | 3,40 | „he and his men crawl out, saw the real tree down, and put up a copy" (16,4–20,0) | Nacht, Vollmond/Glow oben links, blaues Rim-Light, warmes Lampenlicht am Stamm | Low-Angle, langsamer Push-in/leichter Orbit, Stamm als Dominante | 3 Soldaten (Spannung, Augen weit, Zähne zusammen beim Sägen), Säge mit orangem Rahmen, Lampe; Stamm fällt (19,0 Stumpf von oben) | Follow-Object-Swoop (Kamera folgt Figur) |
| 6 | 20,10–23,30 | 603–699 | 3,20 | „with every crack in the bark painted exactly the same" (20,1–22,8) | Nacht, Mond | schneller Swoop auf einen Soldaten (Close-up, Kopf ~50 % Höhe, 20,5-21,2), Zoom-/Whip an Borke vorbei (21,3), dann Tilt über gefällten Stamm, Dutch-artige Diagonale (21,6-23,3), Makro der Borke | 1 Soldat mit Pinsel (Smirk, Augenbraue hoch, stolz); Makro-Textur Borke (Normalmap sichtbar), roter Farbtupfer | Crossfade ~6 Fr (699-705 / 23,3-23,5), Match-Dissolve Borke Nacht -> Borke Tag |
| 7 | 23,30–25,03 | 699–751 | 1,73 | „By sunrise, the enemy's staring right at it" (23,0–25,1) | Morgen, tiefblauer Himmel, weiße Cumulus, Sonne flach, lange Schatten | Kamera schwenkt von Fake-Baum (rechts Rand) nach links, dann Dolly vorwärts über Stacheldraht (ca. 24,0-25,0 fahrend) | 3 deutsche Soldaten in Reihe über Grabenrand, Augen riesig/Pupillen klein (starren), Sonnenbrille-Gag beim mittleren; Vogel/Ballon im Himmel | hart (Hist 0,27, Diff 15 bei 25,03) |
| 8 | 25,03–27,25 | 751–817 | 2,22 | „and nobody notices a thing. But from that day on" (25,4–27,7) | deutscher Graben, Tag, Cyan-Himmel | Dolly entlang Graben auf Soldat zu (Soldat trinkt Tasse, Dampf), ab 26,2 schneller Vorwärts-Whip am Soldaten vorbei zu Periskop-Kasten (Diff 12-39 bei 26,2-26,4); danach Push auf Periskopfenster | 1-2 Soldaten (gelassen, trinkt); Dampf-Sprites, Periskop zeigt Wüstenlandschaft (Bild im Bild) | Crossfade ~4 Fr (27,2-27,33), Kamera fliegt durch den Boden |
| 9 | 27,25–31,00 | 817–930 | 3,75 | „they plan every attack in a locked bunker 20 feet underground" (28,1–31,5) | Querschnitt-Welt (Schichtenboden) mit Himmel | Abtauchen: Schwenk/Dolly über Boden-Kante, Tilt-down entlang Erdschichten (Bodenprofil in Orange/Braun), zoomt auf Bunker-Fenster (29,0-31,0), Infografik-artig | Bunker als Diorama im Querschnitt; Rauch aus Schornsteinen; 4 winzige Figuren am Tisch | quasi-Zoom-Through in Bunker-Innenraum (Diff 20-27 bei 30,9-31,1, kein echter Schnitt) |
| 10 | 31,00–32,00 | 930–960 | 1,00 | „underground. And somehow" (30,9–32,0) | Bunker innen, warmes Glühbirnenlicht, braun-gelb | Push-in Richtung General (Frontal-Dolly, ~20 % Zoom in 1,0 s) | General (Pickelhaube, Schnurrbart, ernstes Gesicht, dann Stirnrunzeln), 2 Offiziere; Karte/Zinnsoldaten | Crossfade ~7 Fr (31,87-32,10) |
| 11 | 32,00–34,67 | 960–1040 | 2,67 | „the other side is always waiting for them" (32,3–34,3) | Graben Tag, hell, Blau-Weiß | fast statisch, Low-Angle von unten; leichter Drift | Brite mit Plunger-Zünder (Grinsen), Deutscher schaut besorgt aus Loch; 34,5 Explosion: schwarze Rauchwolke + Brocken (2D-Sprite) | Crossfade ~7 Fr (34,57-34,80) |
| 12 | 34,67–37,40 | 1040–1122 | 2,73 | „So their general sends a patrol to check that dead tree. There's" (34,4–37,3) | Bunker innen, warm | statisch zum Tisch, ab 36,9 schneller Push-in auf General -> Karte mit Baum-Figur (Zoom-Through-Ansatz, Diff 20-38 bei 36,4-37,4) | General (Befehlsgeste Arm hoch, Mund offen), 2 Offiziere mit Reaktions-Mikroposen (Augen, Schweißtropfen); Karte mit Pfeilen, Miniatur-Baum | Crossfade ~8 Fr (37,27-37,60) von Karten-Baum zu echtem Baum (Match-Dissolve) |
| 13 | 37,40–40,30 | 1122–1209 | 2,90 | „not one footprint in the mud around it, but just to be sure" (37,3–40,4) | Niemandsland, Tag, tiefe Sonne, Bloom | erst fast still (Baum links, 2 Soldaten in Distanz, 37,6-39,1), 39,2 schneller Fly-by/Whip nach vorn über Matsch (Diff 7-16 bei 39,2-40,2), Horizont tief | 2 Patrouillen-Soldaten (klein, in der Ferne, gelangweilt), Pfützen-Spiegelung | Whip/Fahrt zum nächsten Ort (kontinuierlich) |
| 14 | 40,30–41,40 | 1209–1242 | 1,10 | „their best sniper" (40,4–41,2) | Sniper-Nest, Dämmerlicht, gelb-violett | Anflug aus Tiefflug, Halbtotale -> Dolly-in, Low-Angle auf Sandsäcke | 1 Scharfschütze (weißer Tarnanzug, Maske, Gewehr), Zelte im Hintergrund | Zoom-Through ~3 Fr (1240-1249, Diff 43) |
| 15 | 41,40–42,27 | 1242–1268 | 0,87 | „puts 20 rounds" (41,2–42,2) | Close-up Auge, Cyan Glanz | Extrem-Close-up, statisch, Mini-Vibration | Auge blau, Eisrisse (Zick-Zack-Sprites), Gesteinsbrocken-Partikel (Debris), Hülsen im Bild | hart, mit Flash (Diff 71 bei 42,27, weiße Funkenexplosion) |
| 16 | 42,27–43,70 | 1268–1311 | 1,43 | „into the trunk from across the mud" (42,2–43,6) | Flug über Matsch, goldene Stunde | Kamera folgt Geschoss (Follow-Object), starker Motion-Blur/Speedlines (Zeichen-Streifen), Dutch-Tilt ~10° | Gewehrkugel (Messing, 3D-Prop), weißer Sternen-Muzzle-Flash, Eis-Risse radial | hart/Whip, 43,7 Baum im Bild |
| 17 | 43,70–48,40 | 1311–1452 | 4,70 | „Bark flies everywhere, and nothing happens, just a dead tree. You see," (44,1–48,0) | Tag, warm-gelb, Zeit nach Nachmittag | fast statisch, Low-Angle von hinter Sandsäcken, minimaler Push-in; 44,0-44,5 Splitter-Burst | 2 Soldaten hinter Sandsack-Ring (Reaktion: Augen weit, Kopf einziehen, dann Schulterzucken, genervter Blick, Hand hinterm Kopf/Geste); Rinden-Splitter 2D, Einschussloch | Zoom-Through (Kamera fährt in Einschussloch, Diff 13-28 bei 48,4-49,3) |
| 18 | 48,40–49,70 | 1452–1491 | 1,30 | „that tree was never wood." (48,0–49,6) | wie 17 | Dolly-in zum Soldaten (Close-up „Fragezeichen-Mund"), dann schneller Push in Loch, Makro (Loch füllt ~60 % Höhe) | 1 Soldat Close-up (skeptisch), Einschussloch mit zackigem Rand, dahinter graue Stahlfläche | hart/Whip (Diff 22 bei 49,7-49,9) |
| 19 | 49,70–54,00 | 1491–1620 | 4,30 | „Under the bark, it's a hollow tube of armored steel, with a tunnel underneath" (49,6–53,4) | Tag, warme Abendfarbe | Öffnung: Kamera schwebt/dreht (50,2-50,7), Zeitlupen-Explosionszeichnung des Baums: Rindenhälften klappen auf, Stahlrohr sichtbar; Tilt-down zur Erde (52,8-54,0) Querschnitt | Baum-Sprengzeichnung (Rindensegmente, Stahlrohr 3D, blau), Kanalschacht; Rauch Hintergrund | Kamera sinkt durch Boden (Follow-Object), Diff 10-12 |
| 20 | 54,00–57,45 | 1620–1724 | 3,45 | „running back to his own trench, so nobody ever leaves a footprint." (53,7–57,0) | unterirdischer Gang, Warm-Orange | statisch Querschnitt, minimaler Drift; ab 56,7 schneller Push/Zoom auf Stahlrohr (Diff 14-15 bei 56,7-58,0) | Tunnel mit Holzbohlen, Lampe, winzige Figur läuft darin; Stahlrohr senkt sich | Zoom-Through in das Rohr |
| 21 | 57,45–61,90 | 1724–1857 | 4,45 | „And inside, a soldier sits on a little seat at the top with a pair of binoculars, peeking out through tiny holes in the bark" (57,0–62,3) | Rohr-Innenraum, warmes Gold-Gegenlicht | Medium-Close-up auf Soldaten, langsamer Push-in (Gesicht 25 % -> 55 % Bildhöhe in 4 s), Hochformat-Zylinder-Rahmen | 1 Soldat sitzt auf Sitz, Fernglas: Mimik-Sequenz 58,0 genervt -> 58,5 Augen zu mit Schweißtropfen -> 59,0 Zähne zusammen -> 60,0 erschöpft -> 61,0 Smirk; Hand hält Fernglas, Schweiß-Sprite, Messing-Details | Iris-/Lupen-Zoom-Through (Kreis öffnet sich in Fernglas-Linse, 61,57-61,93 ~11 Fr) |
| 22 | 61,90–65,40 | 1857–1962 | 3,50 | „through tiny holes in the bark, and watching them haul ladders and cannons to the front" (61,5–65,3) | Schlachtfeld, Golden-Hour, warmer Staub | Blick aus dem Baum-Loch: Totale -> Vorwärts-Dolly und leichter Pan folgt marschierenden Truppen (Follow-Object), Diff 8-17 | 5-7 kleine deutsche Soldaten tragen Leiter, ziehen Kanone (Marsch-Zyklus), Ein Graben, Rauchsäulen | hart (Ort/Bild wechselt, 65,4) |
| 23 | 65,40–66,73 | 1962–2002 | 1,33 | „before every attack." (65,4–66,5) | Graben, goldenes Licht | statisch, Mittel-Totale, leichter Push; Ende | 1 General in Pickelhaube, Wut-Dampfwölkchen (2D-Puffs) über Kopf, Faust hoch | Ende (Videoschluss) |

(Zeiten bei Crossfades = Mitte des Fades; Fade-Längen siehe Tabelle 3.)

## 2. Schnitt-Zusammenfassung

| Übergangsart | Anzahl | Beispiele (s) |
|---|---|---|
| Harter Schnitt | 5 | 5,87; 25,03; 42,27 (mit weißem Flash); 49,7; 65,4 |
| Crossfade 3-8 Frames | 8 | 9,7 (4 Fr); 12,5 (6); 16,7 (5); 23,3 (6, Match-Dissolve Borke); 27,2 (4); 32,0 (7); 34,7 (7); 37,4 (8, Match-Dissolve Karte->Baum) |
| Zoom-Through / Push-in-Übergang | 5 | 31,0 (Bunker-Dive); 41,4 (4 Fr); 48,4 (Einschussloch); 57,0 (Rohr); 61,6-61,9 (Fernglas-Iris, ~11 Fr) |
| Follow-Object / Whip | 4 | 1,1 (Stamm), 20,1 (Soldat-Swoop), 42,3 (Kugel), 39,2 (Fly-by) |

Fades länger als 8 Frames kommen nur beim Iris-Zoom (~11 Fr) vor. Kein Whip-Pan mit Motion-Blur-Wisch im klassischen Sinn; "Whips" sind Kamerafahrten innerhalb einer Welt.

## 3. Statistik

| Größe | Wert |
|---|---|
| Shots | 23 |
| Dauer-Median | 2,90 s (87 Fr) |
| Mittelwert | 2,90 s |
| Min / Max | 0,87 s (Auge, #15) / 5,87 s (Eröffnung #1) |
| Quartile | 1,58 s / 3,83 s |
| Shots > 4 s | 5 (#1, #4, #17, #19, #21) |
| Shots < 1,5 s | 6 (#10, #14, #15, #16, #18, #23) |
| Ortswechsel | 19 harte oder weiche Ortswechsel bei 23 Shots (Feld -> Graben A -> Nacht-Stellung -> Nacht-Baum -> Dämmerung -> Graben B -> Querschnitt -> Bunker -> Graben -> Bunker -> Feld -> Sniper -> Baum -> Innen/Tunnel -> Rohr -> Blick -> Graben); nur 12 unterschiedliche Orte, 4 Orte wiederholt (Bunker 3x, Baum-Feld 4x, Graben 3x) |
| Mittlere Zeit pro Ort | ca. 3,5 s |
| Wortrate | 245 Wörter / 66,5 s = 3,7 Wörter/s; Shot-Wechsel im Mittel alle 10,6 Wörter |

Caption-/Sprache-Sync: Shot-Grenzen liegen fast immer auf Satz- oder Nebensatzgrenzen (Satzende + ~0,1-0,4 s): 5,87 (zwischen "trenches," 5,3 und "there's" 5,9), 9,77 (~"And" 9,5), 12,53 ("So," 12,2), 16,70 ("he and his men" 16,4), 23,30 ("By sunrise" 23,0), 25,03 (mitten in "it," 25,1), 27,25 ("But" 26,9), 34,67 ("So their general" 34,4), 37,40 ("There's" 37,1), 40,30 ("their best sniper" 40,4), 41,40, 48,4, 49,7 ("Under the bark" 49,6), 57,45 ("And inside" 57,0), 65,4 ("before"). Der Bildwechsel liegt im Schnitt 0,0-0,3 s NACH Beginn des neuen Satzteils (Bild folgt dem Wort, nie umgekehrt).

## 4. Skript-Struktur

| Abschnitt | Zeit s | Anteil | Inhalt / Bild |
|---|---|---|---|
| Hook | 0,0-3,8 | 5,7 % | „He cut down a tree ... put a fake one in its place": erster Satz ist bereits die Pointe-Behauptung (Baum fällen -> Fälschung). Bild: Axt-Schlag, Stamm fliegt zum Zeppelin, neuer Baum kommt zurück |
| Setting | 3,8-12,2 | 12,6 % | Niemandsland, "strip of mud", ein toter Baum, "anybody who sticks his head up gets shot" -> Gag mit Helm auf Stock |
| Eskalation A (der Plan) | 12,2-26,9 | 22,0 % | Nachts Kanonen-Lärm als Deckung, Fälschen mit Pinsel, Sonnenaufgang, Feind starrt hin -> Plan gelingt |
| Konsequenz/Rätsel | 26,9-34,4 | 11,3 % | "from that day on ... bunker 20 feet underground ... other side is always waiting" (Bild: Querschnitt-Diorama, Plunger-Explosion). Erzeugt Frage "warum?" |
| Eskalation B (Test) | 34,4-47,5 | 19,6 % | General schickt Patrouille, keine Fußspuren, Sniper schießt 20 Schuss, Rinde fliegt, "nothing happens" |
| Pivot | 47,5-49,6 | 3,2 % | „You see, that tree was never wood." (Zoom ins Einschussloch) |
| Erklärung | 49,6-57,0 | 11,1 % | "tube of armored steel", Tunnel zum eigenen Graben, "nobody leaves a footprint" (löst die Fußspuren-Frage von 37,3) |
| Payoff | 57,0-66,7 | 14,6 % | Soldat im Rohr mit Fernglas, späht durch Löcher, Leitern/Kanonen vor dem Angriff; Endbild General (Wut-Puffs) |

Die Story hat KEINE Analogie, sondern ein Bild-Beweisen ("Hohlbaum"). Jede Eskalationsstufe wird durch einen Zähler gehalten: "no footprint" (37,3) -> Auflösung "nobody ever leaves a footprint" (54,8). Wiederkehrender Anker = der Baum (Shots 1, 2, 5, 6, 7, 13, 17-21).

## 5. Wie wörtlich illustriert das Bild?

| Satzteil | Wörtlichkeit |
|---|---|
| "He cut down a tree" (0,0) | 100 %, Axt, fallender Stamm im selben Moment |
| "put a fake one in its place" (2,0-3,1) | 100 %: Zeppelin lässt Stamm herab, exakt an der Stelle ("its place" 3,1 = Stamm landet) |
| "between the two armies' trenches" | 80 %: Totale, Schützengräben links/rechts angedeutet (kleine Stachel-Gitter) |
| "sticks his head up gets shot" | 100 %, mit Gag (Helm auf Stock, Treffer genau bei "shot" 11,5-12,0) |
| "cover the noise" (15,5) | 70 %: Soldat hält sich Ohr zu / lächelt, Kanonen schießen |
| "saw the real tree down" (17,9-18,6) | 100 %, Säge sichtbar, Stamm fällt 19,0 |
| "every crack in the bark painted exactly the same" (20,1-22,8) | 100 %, Pinsel am Riss, Makro der Rinde mit Riss |
| "By sunrise" (23,0) | 100 %, harter Wechsel Nacht -> blauer Morgenhimmel, Match-Dissolve auf Borke |
| "staring right at it" (24,3-25,1) | 100 %, 3 Soldaten starren in die Kamera/zum Baum |
| "nobody notices a thing" | 100 %, Soldat trinkt Tee, schaut weg |
| "bunker 20 feet underground" | 100 %: Boden-Querschnitt, Bunker unter Erde (Infografik-Stil ohne Text) |
| "other side is always waiting for them" | 70 %: Brite mit Zünder + Explosion (Interpretation) |
| "general sends a patrol" | 100 %, Bunker, General zeigt, Karte |
| "not one footprint in the mud" | 90 %: Matsch, Soldaten in der Ferne; keine Fußspuren sichtbar |
| "20 rounds into the trunk" | 100 %: Sniper-Auge -> Schuss -> Geschoss fliegt -> Baum |
| "Bark flies everywhere" (44,1) | 100 %, Splitter-Burst genau zum Wort |
| "tube of armored steel" (50,6-51,9) | 100 %, Rinde klappt auf, Stahlrohr erscheint |
| "tunnel underneath running back to his own trench" | 100 %, Querschnitt zeigt Tunnel zum Graben |
| "soldier sits on a little seat" | 100 %, Sitz sichtbar |
| "pair of binoculars, peeking through tiny holes" | 100 %, Fernglas, Iris-Wischer durchs Loch (Kamera "guckt" literal) |
| "haul ladders and cannons" (63,6-64,4) | 100 %: Leiter und Kanone werden gezeigt, zeitlich exakt |

Durchschnitt ~92 % wörtlich: Bild zeigt fast immer GENAU das Nomen/Verb, das gerade gesprochen wird (Wort-Bild-Lag < 0,3 s). Abstrakte Aussagen ("always waiting for them") bekommen ein einfaches Gag-Bild statt Metapher.

## 6. Witz-Mechanik im Bild

1. **Reaktions-Mikroposen**: Nebenfiguren wechseln alle ~0,4-0,6 s Ausdruck (Augen weit -> Schulterzucken -> skeptisch), z. B. 45,5-48,5 und 35,0-37,0. Hauptfigur wechselt Mimik alle ~0,5-1,0 s (58-61 s: 5 Gesichter in 3 s).
2. **Literal-Gag am Satzende**: Helm auf Stock genau bei "shot"; Schweißtropfen, Sonnenbrille bei "staring"; Wut-Puffs am Schluss.
3. **Größen-Kontrast**: winzige Figur in riesiger Welt (Totale 4-6 s), dann plötzlich Close-up (Auge 41,4; Gesicht 21,0).
4. **Unterbrochene Erwartung**: Sniper-Aufwand (Auge, Eisrisse, Kugel-Flug 3 s) -> "nothing happens, just a dead tree" (Ruhe-Shot 4,7 s, Soldaten zucken mit den Schultern).
5. **Bild-Pointe VOR Erklärung**: Einschussloch-Makro zeigt Stahl 0,3 s vor "steel".

## 7. Neu gegenüber altem Skill (soweit beurteilbar, STYLE_BIBLE nicht neu gelesen)

- Kameras wechseln ständig innerhalb eines Shots (mehrere "Beats" je Shot, oft Follow-Object/Tilt), kaum Standbild-Shots; mittlerer Zeitabstand zwischen Kameraänderungen ~1,5 s.
- Match-Dissolves (Borke Nacht -> Tag; Karten-Baum -> echter Baum) als Zeit-/Ortswechsel statt Schnitt.
- Iris-Zoom durch Fernglas (11 Fr) als Übergang; Zoom-Through in Einschussloch (Makro, 1,3 s).
- Querschnitt-/Diorama-Ansicht (Schichtboden, Bunker unterirdisch) statt Text-Infografik.
- Zwei Fraktionen sind farblich getrennt (Briten oliv/gold, Deutsche grau-blau), Nebenfiguren gleichförmig, Hauptakteur (Sniper) bekommt Spezial-Look (weißer Anzug, blaue Augen).
- Nacht-Look: kaltblau + einzelne warme Lampen + nasser Boden mit Spiegelung; Tag-Look: Orange-Blau, starke Wolken, Bloom bei Gegenlicht.

## 8. Übertragbare Regeln für story.ts (SHOTS / CAMS / XFADE)

1. **Shot-Länge**: Ziel-Median 2,9 s (87 Fr), 25-75 %-Band 1,6-3,8 s, Min ~0,9 s (nur Impact-Close-up), Max ~5,9 s (Eröffnungs-Long-Take). 23 Shots / 67 s = 1 Shot je 2,9 s. Für ein 60-s-Video: 20-22 Shots.
2. **Bild folgt Wort**: Shot-Start = Satzteilanfang + 0-0,3 s; keine Shot-Grenze mitten in einem Wort. SHOTS-Zeiten direkt aus `*_words.json` ableiten (Wort-`s` + 0,1).
3. **Kamera nie still**: jeder Shot bekommt in CAMS mindestens eine Bewegung (Push-in 15-25 % Zoom in 3 s, Tilt, Pan); Ausnahme nur für Gag-Beats (Reaktionen, 2-4 s) mit ~5 % Push. Zusätzlich 1-2 "Fahrt-Shots" pro 10 s mit klarer Richtung (Fly-by, Follow-Object, Zoom-Through).
4. **XFADE-Palette**: Standard = Crossfade 4-8 Frames (Median 6) bei Ort-/Zeitwechsel; harter Schnitt nur 5 von 22 Übergängen (~20 %), v. a. bei Impact (Schuss, mit weißem Flash 1-2 Fr) und Maßstab-Sprung (Totale -> Makro); Iris/Zoom-Through 11-12 Fr als Signatur für "Blick durch Objekt" (Fernglas, Loch, Fenster).
5. **Match-Dissolve** bevorzugen: gleicher Bildinhalt (Borke, Karte->Welt, Tisch) in beiden Shots, Fade 6-8 Fr.
6. **Ortsbudget**: ~12 Orte pro 67 s, einer alle ~3,5 s; Schlüssel-Prop (hier der Baum) in >40 % der Shots, damit Orte zusammenhängen.
7. **Skript-Gerüst** (Zeitanteile): Hook 6 %, Setting 13 %, Eskalation A 22 %, Rätsel/Konsequenz 11 %, Eskalation B 20 %, Pivot 3 % (genau ein Satz, ~2 s), Erklärung 11 %, Payoff 15 %. Pivot-Satz mit Zoom-Through ins Detail (1,3 s) markieren; Erklärung als Aufschlüsselung (Explosionszeichnung/Querschnitt), nicht als Text.
8. **Wörtlichkeit**: ~90 % der Sätze mit 1:1-Bild des Nomens/Verbs, Wort-Bild-Lag < 0,3 s; abstrakte Sätze bekommen einen einfachen Gag-Prop statt Metapher. Effekt-Burst (Splitter/Rauch) exakt auf dem Verb ("flies", "shot").
9. **Gags**: jede Hauptfigur 1 Mimik-Wechsel alle 0,5-1,0 s in Close-ups, Nebenfiguren alle ~0,5 s; Große Totale 4-6 s mit winziger Figur, dann Close-up (50 % Bildhöhe Kopf) für Pointen.
10. **Licht-Sprünge als Zeitwechsel**: Nacht (kaltblau, Mond-Glow, warme Lampen, nasser Boden) -> Morgen (tiefblauer Himmel + Cumulus) per Dissolve; Innenräume warm (Glühbirne); gleicher Baum bleibt Anker.

## 9. Top-5 Verbesserungen für unsere Pipeline

1. In CAMS pro Shot mehrere Keyframes (Beats) statt einer Linearfahrt; Follow-Object-Cams (Kamera folgt Prop/Kugel/Stamm).
2. XFADE mit Ziel-Längen 4-8 Fr plus Match-Dissolve-Option (gleiches Motiv) und Iris-Zoom (11 Fr).
3. Shot-Grenzen automatisch aus Wortzeiten (Satzteilanfang + 0,1 s).
4. Querschnitt-/Diorama-Set (Boden-Schichten) als wiederverwendbares Set für "Erklärung".
5. Pointen-Beat-Bibliothek: Close-up-Mikroposen (5 Gesichter in 3 s), Reaktions-Nebenfiguren, Splitter-/Rauch-Burst auf Verb.

Hinweis: Bild-Kamera-Beschreibungen sind aus Frames/Diff geschätzt (keine Metadaten); Fade-Längen +/- 1 Frame.
