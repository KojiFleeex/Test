# Shot-für-Shot-Breakdown v02 ("The Job Nobody Wants in Japan", 60,5 s, 30 fps, 1815 Frames, 480x854)

Methode: Histogramm-/Pixel-Differenz pro Frame (Captionzone maskiert) für Übergänge, Farneback-Optical-Flow
(120x212, Median über Frame, Caption maskiert) für Kamera, Sichtprüfung von Sheets alle 0,5 s plus Einzelframes an
jedem Übergang, Transkript `transcripts/v02_words.json` (225 Wörter, 3,7 Wörter/s). Zeiten = Mitte der Überblendung.
Kamerawerte aus Flow sind grob (Figurenbewegung verfälscht, Einheit: Zoom in %/s Maßstab, Pan in % Bildbreite/s;
Zoom + = Push-in). Material: `shots_v02/sheet_*.png`, `hook.png`, `ev0/ev1.png` (Übergangsstreifen), `a1-a4.png`, `flow.json`.

## 1. Übergänge (alle 19 sind Überblendungen, KEIN harter Schnitt im ganzen Video)

| # | Frames (Start-Ende) | Länge | Art |
|---|---|---|---|
| 1>2 | 69-77 | 9 f | Crossfade, Unschärfe-Übergang: der Hook-Knopf bleibt als Match-Objekt stehen, Boss-Schreibtisch mit gleichem Knopf blendet drüber |
| 2>3 | 135-144 | 10 f | Crossfade (dunkel-warm zu weiß) |
| 3>4 | 233-239 | 7 f | Crossfade, Kamera fährt dabei durch die Tür |
| 4>5 | 281-286 | 6 f | Crossfade (Tray/Schreibtisch zu Uhr) |
| 5>6 | 411-416 | 6 f | Crossfade |
| 6>7 | 482-487 | 6 f | Crossfade |
| 7>8 | 522-527 | 6 f | Crossfade |
| 8>9 | 575-579 | 5 f | Crossfade (Telefon blendet in Gesicht, das Telefon bleibt Match-Objekt) |
| 9>10 | 600-606 | 7 f | Crossfade |
| 10>11 | 640-648 | 9 f | Crossfade, Dutch-Overhead zu Weitwinkel-Büro |
| 11>12 | 769-773 | 5 f | Zoom-Through: Kamera fährt in das Handy-Display (Inbox 0, weißer Grund), weißer Grund geht in Bilderrahmen über; fast ein harter Schnitt |
| 12>13 | 858-867 | 10 f | Crossfade auf Kalender, danach Follow-Object: Kalenderblätter reißen ab und fallen, Kamera schwenkt rechts über Wand zur Tür |
| 13>14 | 998-1006 | 9 f | Crossfade |
| 14>15 | 1091-1097 | 7 f | Crossfade (Tag zu Nacht, stärkster Farbsprung) |
| 15>16 | 1183-1191 | 9 f | Crossfade |
| 16>17 | 1274-1283 | 10 f | Crossfade |
| 17>18 | 1356-1361 | 6 f | Crossfade |
| 18>19 | 1425-1431 | 7 f | Crossfade |
| 19>20 | 1483-1493 | 11 f | Crossfade (hell zu blauer Abend) |

Länge: Median 7 f (0,23 s), Mittel 7,6 f, Min 5, Max 11. Crossfades werden NIE länger als 11 f (0,37 s). Innerhalb von Shots
(Kamera-Events, keine Schnitte): Whip-Tilt (Frame 36-39, Auswurf nach oben, Spitze ~80 % Bildhöhe/s), Tilt zurück (64-69),
Follow-Object (Kalenderblätter 880-890), Vordergrund-Wipe (Figur schiebt sich durch Bild bei ~1545).
Blur-Einstieg: Frames 0-5 Defokus/Zoom-Slam (Fokuszug von unscharf auf scharf in 5 f).

## 2. Shot-Tabelle (20 Shots, Grenzen = Mitte der Überblendung)

Literalität: 3 = Bild zeigt Wort wörtlich, 2 = illustrativ/verwandt, 1 = Metapher/Stimmung.
Farbe = mittlere RGB der oberen 55 % des Bildes, S = mittlere Sättigung.

| # | Zeit s (Frame) | Dauer | Gesprochen | Kamera | Licht / Farbe | Figuren | Props / Effekte / Text | Lit. |
|---|---|---|---|---|---|---|---|---|
| 1 | 0,00-2,43 (0-73) | 2,43 | "It's impossible to get fired in Japan, but" | Zoom-Slam + Dolly-In auf roten Knopf (0-6 f, 160 %/s), leicht untersichtig; dann Whip-Tilt hoch (36-39) folgt der Figur, Fall zurück, Tilt runter zum Knopf. Eine durchgehende Einstellung, Weitwinkel, Hintergrund unscharf | Abendblau mit orangem Fensterlicht links, RGB 87/100/171, S 0,62 | 1: Angestellter im Stuhl; Pose: Arme hoch, Ausdruck: Panik, danach starr, Mund offen | Knopf "FIRE EMPLOYEE" mit Warnstreifen, Hammer (schwarzer Kopf, gelber Ring) schlägt zu, Funken/Rauchwolke unten, Schleudersitz, Deckenplatte fliegt weg (Frame 45-48) | 3 (Wortwitz "fired" = Feuerknopf + Rauswurf) |
| 2 | 2,43-4,67 (73-140) | 2,23 | "companies found something way worse. Imagine" | Medium-Closeup, leichter Push (16 %/s), Drift links, Hintergrund stark unscharf (Tiefenunschärfe), Tilt von Knopf auf Boss | warmes Braun/Holz, RGB 133/88/72, S 0,57; Kanji-Schriftrolle | 1: Boss; Grinsen mit zusammengebissenen Zähnen, Schlüsselanhänger "STORAGE" in der Hand | roter Knopf bleibt (Match zu Shot 1), Rollbild 誠 | 2 |
| 3 | 4,67-7,87 (140-236) | 3,20 | "your boss walks you past your desk to a tiny room with no" | Folgefahrt von vorn, Weitwinkel (fast Fisheye), Hochwinkel ca. 20 Grad, Pan rechts 14 %/s, am Ende Schub zur Tür (Spitzen 88 %/s) | Tageslicht weiß, RGB 202/207/213, S 0,12; Kontrast kräftig blauer Teppich | 2 (Boss + Neuer), Schreiten, Boss ruhig lächelnd; Statisten am Rand | Großraumbüro, Katze-Figur, Tür mit Schild "CAREER DEVELOPMENT ROOM" (Text im Bild) | 3 |
| 4 | 7,87-9,45 (236-284) | 1,58 | "computer and no work. Just" | Hochwinkel, Rolldrift ca. +5 Grad/s, Push-in 22 %/s auf Ablage, Pan links 23 %/s | grüner Ziegelraum, RGB 122/164/133, S 0,34, Licht von oben, kein Sonnenstrahl | 0 | leerer Schreibtisch, Tray "TO DO" mit Spinnennetz, Klebeband-Umrisse (wo Monitor wäre) | 3 |
| 5 | 9,45-13,78 (284-414) | 4,33 | "a ticking clock and a guy with his feet up, scrolling ... on vacation. Your" | Start Extreme Closeup Uhr (Zeiger tickt), Pull-back/Tilt-down (Spitze 49 %H/s) enthüllt die Figur, dann ruhig; bei ca. 12,5 s tritt Boss von rechts ein | grüner Raum, gelber diagonaler Lichtstrahl (Sonne durchs Fenster), RGB 139/170/115, S 0,41 | 1 (Dauerbewohner, Beine hoch, entspannt) + ab 12,5 s Boss (beugt sich vor) | Wanduhr, Handy, Karton, orange Box | 3 |
| 6 | 13,78-16,15 (414-485) | 2,37 | "new job, your boss says, is nothing. Just" | frontal, leichter Push 13 %/s, Tilt runter 5 %/s, Tür als Rahmen | kühles Grau-Blau, RGB 152/172/176, S 0,25 | 1: Boss, strahlend lächelnd, Zähne; hält rote Box | rote Geschenkbox (leer = "nichts") hebt er hoch, Tür aufgehalten | 2 |
| 7 | 16,15-17,48 (485-525) | 1,33 | "sit here until six, and" | Over-the-Shoulder; Hinterkopf (halb schwarz) im Vordergrund, Boss in Tür im Hintergrund (Tiefenstaffelung), Push 14 %/s | grünlich, RGB 134/167/152 | 2: Neuer (Rücken/Kopf), Boss lächelt winkend | Kalender "MON 7", Pakete | 3 |
| 8 | 17,48-19,23 (525-577) | 1,75 | "you're thinking, wait, I'm getting paid" | Hochwinkel über Schreibtisch, Push-in 34 %/s + Tilt-down 8 %/s auf Handy | RGB 144/169/159 | 0 (nur Hände/Beine) | Handy mit Lohn "+$4,800" (Text im Bild), Klebeband-Umrisse | 3 |
| 9 | 19,23-20,10 (577-603) | 0,87 | "for this? At" | Extremes Closeup Gesicht, Push 12 %/s, das Handy bleibt Match-Objekt | RGB 139/163/124 | 1: Neuer; Ausdruck: weite Augen, dann breites Grinsen | Handy | 3 |
| 10 | 20,10-21,47 (603-644) | 1,37 | "first, it's paradise." | Dutch-Overhead (ca. 25 Grad Kippung, Roll +8,7 Grad/s), Push 9,5 %/s | RGB 119/150/158, S 0,41; Gelbstrahl | 2: beide mit Sonnenbrille, Seite an Seite, liegen/entspannt | Sonnenbrillen-Sprites, gelbes Lichtfeld (Paradies-Gag) | 2 |
| 11 | 21,47-25,70 (644-771) | 4,23 | "Then, your co-workers start staring when you walk past. The emails stop, and your" | Weitwinkel hinter Figur Hochwinkel, folgt dem Gehen; ab ca. 24,0 s: Handy füllt Bild, Zoom-Through (Spitze 142 %/s) | Tageslicht weiß, RGB 206/209/216, S 0,11; Teppich Kobaltblau | ca. 8 Kollegen, Köpfe drehen, Starren (große Brillenaugen); vorne Neuer mit Handy | "KEN"-Becher, Katze, Inbox (0) Handy-UI mit Netz im Briefkasten | 3 |
| 12 | 25,70-28,75 (771-863) | 3,05 | "old desk already has someone else's family photos on it. Every" | beginnt Bilderrahmen vollformatig, Pull-back (-21 %/s) enthüllt Schreibtisch, Figur, dann Wide | weiß-blau, RGB 202/204/208, S 0,12 | 2: Fremder am alten Platz (zufrieden), Neuer am Rand verblüfft | Familienfoto mit Fuji im Rahmen, Pflanze | 3 |
| 13 | 28,75-33,40 (863-1002) | 4,65 | "Friday, your boss pops his head in with a big smile to ask how you're enjoying your new role. Still," | 3 Beats: (a) Kalender statisch, Seiten klappen ab (28,9-29,6); (b) Pan rechts über Wand zur Tür (Spitze -112 %B/s), Boss schaut herein; (c) Push-in/Dolly auf Boss-Gesicht bis Gesicht 70 % des Bilds füllt (30,0-33,3) | oliv, RGB 188/172/128, S 0,37, gelber Lichtstrahl | 1: Boss; Grinsen wächst (Zähne, geschlossene Augen), Pose: Kopf um Türrahmen | Kalender "NOV FRI 4 / 11 / 18 / 25" (4 Wochen in 1 s), fallende Papierseiten | 3 |
| 14 | 33,40-36,47 (1002-1094) | 3,07 | "the guy in the corner has been doing this for three years and looks" | Hochwinkel, Orbit/Pull-out um Schreibtisch (Parallax), danach Dolly weg | Oliv-gelb, RGB 151/149/68, S 0,59, gelbe Lichtfläche an Wand | 1: Dauerbewohner, Beine auf Tisch, Augen zu, Lächeln | Uhr, Regal | 3 |
| 15 | 36,47-39,57 (1094-1187) | 3,10 | "happier than anyone in the building. So, if they want to pay you to do" | Start Closeup beleuchtetes Fenster, Pull-back (Spitze -127 %/s) zeigt Hochhausfassade, dann stehen; ruhige hohe Frontalansicht | Nacht/Dämmerung, RGB 51/78/166, S 0,75; Skyline rosa-violett; ein Fenster orange | 1 sichtbar im Fenster (+ winzige Silhouetten) | Taube auf Sims, Skyline, ein einziges warmes Fenster | 2 |
| 16 | 39,57-42,62 (1187-1279) | 3,05 | "nothing, fine, you kick your feet up right next to him. Then," | Zweier-Closeup, Push-in 16 %/s (bis Gesichter im Bild 60 %), niedrigerer Winkel | grün-blau, RGB 128/142/128 | 2 nebeneinander, Füße hoch, trinken Saft mit Strohhalm, Ausdruck zufrieden | Getränke, Uhr (zeigt 6) | 3 |
| 17 | 42,62-45,28 (1279-1359) | 2,67 | "one Monday, you walk in, and he's gone. His" | Pan rechts folgt Tür/Figur (Spitze -138 %B/s), leichter Push | RGB 107/162/175, S 0,44 | 1: Neuer, kommt rein, schaut | Kalender "MON 28", Tür | 3 |
| 18 | 45,28-47,60 (1359-1428) | 2,32 | "chair is pushed in, his desk is cleared, and" | Push-in 14 %/s, Roll -4 Grad/s, Hochwinkel | kühles Blaugrün, RGB 88/127/143 | 0 | leerer Tisch mit 2 Kaffeeringen, Stuhl zugeschoben, Bücherregal | 3 |
| 19 | 47,60-49,60 (1428-1488) | 2,00 | "nobody will tell you where he went. You see," | frontal Weitwinkel Aufstellung der Kollegen (stehen in Reihe), Push 45 %/s Richtung Tür, Figur geht durch Tür, Fahrt zur Tür (Zoom-Through) | hell weiß, RGB 192/207/214 | 5-6 Kollegen reglos in Reihe (Blick starr), 1 Neuer geht | Schild "CAREER DEVELOPMENT ROOM" kehrt zurück (Motiv-Callback) | 2 |
| 20 | 49,60-60,50 (1488-1815) | 10,90 | "Japanese law makes it almost impossible ... no law against making them miserable. So, they take away your work and your friends, and just wait, because nobody can do nothing forever." | Langer Take: 5-10 %/s Drift/Push, Tracking rechts mit dem Boss, Vordergrund-Wipe bei 51,4 s; Beats: Feueralarm (49,8-51,4), Boss spricht (51,4-58), Reveal Tür (58-60,5) mit Push-in durchs Fenster | Abend/Nacht, kobaltblau mit warmem orangem Wandlicht-Pool, RGB 127/114/149, S 0,43 | 1: Boss (Zähne, zusammengepresste Grinsen); 1 Mini-Figur im Fenster am Ende | roter Feueralarm "LABOR LAW" (Callback zum Knopf), Sicherungskasten, Glückskatze, Pinnwand, Tür "CAREER DEVELOPMENT ROOM" | 2 (Metapher in Ton, aber Callback-Props) |

## 3. Skript-Struktur (Zeitanteile)

| Teil | Zeit | Dauer | Anteil | Shots |
|---|---|---|---|---|
| Hook (Paradox: unmöglich zu feuern, Firmen finden Schlimmeres) | 0,0-4,7 | 4,7 s | 7,7 % | 1-2 |
| Setting (Boss führt in den Raum, leerer Schreibtisch, Uhr, Typ mit Handy) | 4,7-13,8 | 9,1 s | 15 % | 3-5 |
| Eskalation A: Job "nichts" + bezahlt + Paradies | 13,8-21,5 | 7,7 s | 13 % | 6-10 |
| Eskalation B (Pivot ins Negative): Kollegen starren, Mails stop, Foto, Freitagsfrage | 21,5-33,4 | 11,9 s | 20 % | 11-13 |
| Gegenmodell + Falle (glücklicher Dauerbewohner, "füß hoch") | 33,4-42,6 | 9,2 s | 15 % | 14-16 |
| Twist-Beat (Montag, er ist weg, Schreibtisch leer) | 42,6-49,6 | 7,0 s | 12 % | 17-19 |
| Erklärung (Gesetz: nicht feuern, aber elend machen) | 49,6-57,3 | 7,7 s | 13 % | 20 a |
| Payoff/Ausklang ("nobody can do nothing forever" + Tür-Reveal) | 57,3-60,5 | 3,2 s | 5 % | 20 b |

Die Erklärung ist kein Infografik-Block, sondern wird im selben Raum vom Boss gesprochen (Props = Alarm, Sicherungskasten). Es gibt keine Karte/Chart,
kein Diagramm; Infografik-Ersatz sind In-World-Texte (Kalender, Handy-UI, Schilder).

## 4. Statistik

- Shot-Länge (20 Shots): Median 2,55 s, Mittel 3,03 s, Min 0,87 s (Shot 9), Max 10,9 s (Shot 20). Ohne Schlussakt: Median 2,43 s, Mittel 2,61 s.
- 19 Überblendungen in 60,5 s = ein Wechsel alle 3,2 s; inklusive Kamera-Beats ca. 29 Beats, Beat-Median ca. 2,1 s.
- 14 von 20 Shots dauern 1,3-3,2 s; nur 4 Shots > 4 s (4,2-4,7 s, alle mit innerer Kamera-Aktion), 1 Schlussshot 10,9 s.
- Schnittzeitpunkte auf Wortanfänge gelegt: Abstand Überblendungsmitte zum nächsten Wortbeginn im Mittel 0,06 s (17 von 19 Schnitten <= 0,1 s; Max 0,28 s). Kein Schnitt in Sprechpausen außer 2 (21,5 s; 49,6 s).
- Schnitte liegen oft mitten im Satz (an Teilsatz-Grenzen: ", but" / "Imagine" / "Just" / "Your new" / "Every" / "Still,") und nicht erst am Satzende; der neue Shot bringt das folgende Satzobjekt.
- Dialogdichte: 3,7 Wörter/s, ca. 11 Wörter pro Shot (Schlussshot 40+).
- Ortswechsel: 6 Sets: Hook-Raum (blau), Boss-Büro (braun), Großraumbüro (weiß), Grünziegelraum (48 % der Laufzeit, 12 Shots), Gebäude-Außen (Nacht), Flur/Abend (Shot 20). Zwischen den 19 Schnitten sind 9 echte Ortswechsel, 10 Schnitte bleiben im selben Set (anderer Winkel / Nahaufnahme / Prop). Dazu 2 Insert-Welten (Handy-UI, Kalender), die als Zoom-Through/Follow-Object angeschlossen werden.
- Farbtakt: Anteil Grünraum 48 %, Weißbüro 21 %, Blau/Dämmerung 27 %, Braun 4 %. Benachbarte Shots wechseln beim Ortswechsel meist die Dominante (Grün <> Weiß, Tag <> Nacht Shot 14>15 mit S 0,59 > 0,75).
- Einstellungsgrößen (nach Dauer): Closeup/Extremes Closeup (Shots 5a, 9, 13c, 16, 20 teils) ca. 35 %, Medium/Halbtotal ca. 40 %, Weit ca. 25 %. Kameraart: Push-in in 13 von 20 Shots (Median 5-45 %/s, meist 10-20 %/s), Pull-back-Reveal in 5 (Shots 5, 12, 14, 15, 19b), Pan/Tracking in 5, Roll/Dutch in 3 (Shots 4, 10, 18; stärkster ca. 25 Grad in Shot 10).
- Figuren pro Shot: 0 in 3 Shots (4, 8, 18, Props-only), 1 in 9, 2 in 5, Menge (6-8) in 2.
- Literalität: 14 von 20 Shots L3 (Wort = Bild), 5 L2, 1 L1 (Shot 15 Nacht); nach Dauer ca. 62 % L3.
- Caption: Einzelwort-Caption für jedes Wort (225), Wort bleibt bis zum nächsten stehen.

## 5. Witz-Mechanik im Bild

1. Wörtlicher Wortwitz (Shot 1): "fired" wird als FIRE-Knopf mit Hammer und Schleudersitz gezeigt, 2 s, mit Gummiband-Rückkehr; wiederkehrendes Motiv am Ende (Alarm "LABOR LAW", Shot 20).
2. Leere als Gag: Bild zeigt "nichts" mit Details (Spinnennetz im TO-DO-Tray und im Briefkasten-Icon, tickende Uhr, Klebeband-Umrisse eines fehlenden Monitors). Details sind größer als jede Info; der Betrachter liest den Witz ohne Ton.
3. Gegenüberstellung zweier Ausdrücke: Boss mit durchgängigem Zähne-Grinsen (Höflichkeit/Druck) gegen entspannten Arbeiter (Augen zu, Füße hoch); wiederholt in Shots 2, 6, 13, 20; Grinsen wächst per Push-in (Shot 13).
4. Zeitraffer durch Kalender (4 > 11 > 18 > 25, Blätter fliegen): 4 Wochen in 1 s, derselbe Boss-Besuch "jeden Freitag" = Regel der Wiederholung.
5. Schritt-für-Schritt-Falle mit Kontrastfarbe: Paradies-Gag (Sonnenbrillen, Lichtstrahl, Dutch-Overhead, Shot 10) bei Wärme, dann kalt-weiße Büros mit starrenden Kollegen (Shots 11-12) = Stimmungsumschlag allein durch Licht/Palette.
6. Twist per Leerstelle: "he's gone" = aufgeräumter Tisch mit zwei Kaffeeringen und Stuhl zugeschoben (Shot 18), Kollegen reglos in Reihe (Shot 19) = Schweigen als Bild.
7. Schlusspointe als Callback: Tür-Schild "CAREER DEVELOPMENT ROOM" (Shots 3, 19, 20) und roter Knopf (1, 2, 20) rahmen das Video; letzter Push-in zeigt winzige Figur im Fenster = Loop-Gefühl.

## 6. Übertragbare Regeln für story.ts (SHOTS / CAMS / XFADE)

SHOTS
1. Länge pro Shot: Ziel 1,3-4,7 s, Median 2,5 s; kürzester Shot ca. 0,9 s (nur für Gesichts-Reaktion/Prop). Genau ein langer Schluss-Take (8-11 s, ca. 18 % der Laufzeit) mit innerer Kamerabewegung und 2-3 Sub-Beats.
2. Shot-Wechsel an Wortanfängen: Mitte der Überblendung = Startzeit eines Wortes (±0,1 s), bevorzugt Teilsatz-Grenzen; ein Shot trägt ca. 7-12 Wörter. In story.ts: `start = word.s * fps - xfade/2`.
3. Hook in den ersten 2,4 s als einzelner durchgehender Gag-Shot mit Knopf/Prop + Aktion (Slam-Zoom, Whip-Tilt); das Hook-Prop bleibt im zweiten Shot als Match-Objekt stehen.
4. Jeder Satzteil bekommt das wörtliche Bild (ca. 70 % der Shots L3), 25 % illustrativ, <= 1 reine Stimmungsshot (Nacht-Außenansicht) zum Atmen.
5. Struktur: Hook 8 %, Setting 15 %, Eskalation A+B 33 %, Gegenmodell 15 %, Twist 12 %, Erklärung 13 %, Payoff 5 %. Erklärung gleiche Location wie Schluss, Props tragen die Regel (kein Chart nötig).
6. Wiederkehrende Motive (2-3 Props/Schilder) in Anfang, Mitte, Ende; Schild/Text im Bild ca. alle 5 s (Kalender, Handy-UI, Türschild, Betrag).
7. Ort pro 3-4 Shots wechseln (9 Wechsel/19 Schnitte), Rest andere Winkel im selben Set; Dominantfarbe beim Ortswechsel wechseln (Tag weiß <> Grün <> Nachtblau).

CAMS
8. Fast jeder Shot bewegt sich: Push-in 10-20 %/s als Standard (13 von 20), 30-45 %/s für Detail-/Reaktionsshots (<= 1,8 s), Pull-back-Reveal (-20 bis -30 %/s) für Enthüllung (Uhr zu Figur, Foto zu Schreibtisch, Fenster zu Fassade).
9. Hochwinkel (ca. 15-25 Grad nach unten) bei Büro-Weitwinkeln, Weitwinkel-Linse stark (FOV ca. 70-80 Grad), Closeups mit unscharfem Hintergrund (Lens-Blur nur bei Closeups hoch).
10. Dutch nur 1-3 mal: ca. 25 Grad + Roll-Drift 5-9 Grad/s bei Gag-Moment ("paradise"); sonst Roll 0-5 Grad/s.
11. Pan/Tracking (Schnitt-Ersatz) 10-25 %B/s mit Follow-Object (fallende Blätter) als Übergangsmotor; Spitzen 90-140 %/s nur in <= 0,3 s.
12. Insert-Welten (Handy-UI, Kalender) per Zoom-Through (Fahrt in das Display bis weißer Grund) anbinden.

XFADE
13. Alle Schnitte Crossfade 5-11 Frames, Standard 6-7 f (0,2-0,25 s); Median 7 f. Kein harter Schnitt. 5 f = fast hart (Zoom-Through, Gesicht), 9-11 f bei Tageszeit-/Farbwechsel (Tag zu Nacht, Hell zu Dunkel, 2>3, 19>20).
14. Kamera läuft in der Überblendung weiter (kein Freeze), Match-Objekt (Knopf, Handy) bleibt an gleicher Bildstelle.
15. Die Überblendungsmitte wird auf die Wortzeit gelegt; nicht auf Satzenden warten.
