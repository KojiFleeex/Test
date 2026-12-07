# v05 "Why Sailors Carried Storm Oil" – Shot-für-Shot-Breakdown (Vergleichsbasis "v5")

Quelle: `src_links/v05.mp4`, 480x854, 30 fps, 1937 Frames = 64,57 s. Wörter: `transcripts/v05_words.json` (246 Wörter, Sprache 0,00–64,42 s, 57,0 s reine Sprechzeit = 88 %, 3,9 Wörter/s).
Methode: Frame-Differenz (120x214, Caption-Band maskiert), Luma-Sprünge, Farneback-Flow, Sichtprüfung alle 0,5 s plus Einzelframe-Fenster an jedem Übergang. Skripte/Rohdaten: `shots_v05/` (`det.py`, `win.py`, `flow.py`, `diff.json`, `flow.npy`).
Frame f = Sekunde x 30. Zeiten "Mitte" = Mitte der Überblendung.

## 0. Kernbefund in 8 Zeilen
1. 18 Shots in 64,6 s (Mittel 3,59 s, Median 3,17 s, min 0,40 s, max 8,50 s); fast jeder Shot ist eine durchgehende Kamerafahrt mit mehreren "Beats" (keine Schnittfolge aus Standbildern).
2. 17 Verbindungen: 14 Crossfades (82 %), 2 harte Schnitte (12 %: f578, f799), 1 Occluder-Wipe (f712–716). Kein Flash-Cut, kein Whip als Übergang, kein Fade-to-Black.
3. Crossfade-Länge: Kern 8–10 Frames (0,27–0,33 s), ease-in/out (S-Kurve: Alpha 0,1→0,9 in ~8 f, Rampe gesamt 10–14 f). Nie länger als ~14 f.
4. Erzählt wird fast 1:1 zum gesprochenen Satz (Bild-Lag 0–7 f, Bild meist 0–0,25 s VOR dem Wort). 22 von 29 Sätzen sind wörtlich illustriert.
5. Tonalität: Tag (blau, sat 155) → Wolken/Sturm (Shot 2–3) → Gag-Rückkehr Tag → Dämmerung/Nebel (S5–S8) → Sturmnacht (S9–S14, sat 190–210, Luma 50–80) → warmer Innenraum (S15, Luma 119) → Makro (S16, Luma 199) → Sturmnacht-Finale mit Lichtstrahlen.
6. Wetter-Effekte sind 2D-Overlays: Regenstriche, Wind-Linien, Blitz-Flash (3 f, Luma +15…+22), Lichtstrahlen (additive Polygone), Explosion als 2D-Rauch-/Feuerball-Sprites.
7. Figuren: Bean-Heads (Stick-Beine, Ink-Outline) 2–4 pro Bild; Hauptfigur Koch ist deadpan (halb geschlossene Lider, Mund zu), Gegenspieler (Kapitän) übertrieben (Mund-Flap, Schweißtropfen).
8. Kein Intro-/Outro-Card: Hook ab Frame 0 (Figur + Handlung), Ende hart auf Explosion (letztes Wort f1933, Video endet f1937).

## 1. Shot-Tabelle (18 Shots)
Bg-Flow = Median Hintergrundbewegung px/Frame @480 px Breite (enthält Wellen/Regen, daher Obergrenze); Luma/Sat = Mittel über den Shot.

| # | Frames | Zeit (s) | Länge | Join am Ende | Kamera (Größe / Höhe / Bewegung) | Bg-Flow | Luma/Sat | Ort / Tageszeit / Farbe | Figuren | Wörter (Zeit) |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0–181 | 0,00–6,03 | 6,03 | Crossfade f176–186 | siehe Beats 1a–1f: Halbnah → Tilt-down Follow-Oil → Pan-Reveal → Push-in → Halbtotale statisch; Höhe leicht Untersicht, tiefer werdend | 6,0 (Spitze 26) | 112/157 | Deck + Meer, sonniger Tag, Primär-Blau + Rot/Orange | Koch (1) dann 4 Piraten + Hund | "He poured cooking oil into the sea. With a pirate ship so close behind them, he could hear the pirates laughing." (0,0–5,3) |
| 2 | 181–387 | 6,03–12,90 | 6,87 | Crossfade f379–392 (Mitte 387) | Zweier Halbnah, Augenhöhe, Hold ~3,8 s, dann Push-in 1,5 s, dann Pull-back/Crane-up nach rechts | 3,9 (Spitze 12) | 123/139 | Deck, Tag; ab f345 Himmel verdunkelt (Luma 129→103) | Kapitän + Koch (2) | "His captain grabs him … making soup? But he doesn't even look up. He just points at the black clouds." (5,62–12,62) |
| 3 | 387–496 | 12,90–16,53 | 3,63 | Crossfade f490–503 (Mitte 496) | Nah-Zweier (MCU), Untersicht, fast statisch (Flow 0,7), minimaler Push | 0,7 | 118/140 | Sturmhimmel dunkelblau/grau, gedämpft | Kapitän (schreit, Schweißtropfen) + Koch (Augen zu) | "Steer into the storm. The captain yells that they'll never survive it." (13,16–16,36) |
| 4 | 496–566 | 16,53–18,87 | 2,33 | Crossfade f558–574 (Mitte 566) | Halbtotale Koch allein, tiefer Winkel, langsame Orbit-Drift nach links/unten; f557–566 Tilt-down Follow-Oil | 3,2 (Spitze 39) | 130/155 | Wieder strahlender Tag (Gag: Sturm nur im Kopf des Kapitäns) | Koch (1) | "And all he gets back is, Trust the oil." (16,42–18,46) |
| 5 | 566–578 | 18,87–19,27 | 0,40 | HARTER Schnitt f578 | Halbnah, Augenhöhe, Pan/Whip nach links unten (9 px/f) | 9,2 | 82/151 | Piratendeck, Dämmerung/Nebel, Rot/Blau | Pirat mit Papagei-Hut (1) | "But then, a grappling hook" (18,66→) |
| 6 | 578–683 | 19,27–22,77 | 3,50 | Crossfade f676–690 (Mitte 683) | Totale Schiffheck → Flug über Deck (f586–596) → Schwenk entlang Reling mit Roll ~10° → Hold Untersicht Kapitän am Steuer | 3,3 (Spitze 27) | 114/143 | Dämmerung, Nebel/Dunst, warme Holztöne gegen Blau | Koch winzig (hinten), Kapitän am Steuerrad (2) | "…clangs off the railing. So the captain turns the wheel, and the pirates" (20,0–23,0) |
| 7 | 683–714 | 22,77–23,80 | 1,03 | Occluder-Wipe f712–716 | Untersicht (fast Bodenhöhe), Halbnah-Zweier, Push-in/Tilt-up | 4,0 (Spitze 14) | 100/148 | Pirat-Deck, Dämmerung, warmes Gelb von Humpen | 2 lachende Piraten mit Humpen | "couldn't be happier." (23,2–24,0) |
| 8 | 714–799 | 23,80–26,63 | 2,83 | HARTER Schnitt f799 (Cut-on-Action, Kanonenrohr) | Halbnah/Nah, tiefer Winkel, langsamer Push-in, ab f786 schneller Push in Gesicht (Zoom 2x in 12 f) | 0,9 (Spitze 14) | 117/143 | Dämmerung, dunkle Wolkenwand am Horizont | Piratenkapitän + Papagei-Pirat (2), Kanone (Prop) | "Why waste a cannonball when the storm will do it for free?" (24,2–26,62) |
| 9 | 799–814 | 26,63–27,13 | 0,50 | Crossfade f806–817 (Mitte 814) | Meereshöhe, Dolly vorwärts (dy 4,5 px/f), Kanonenrohr im Vordergrund unten links | 2,5 | 102/158 | Nacht/Sturm beginnt, tiefes Blau + weiße Gischt-Streifen | 0 (Schiff weit) | "Deeper" (26,88) |
| 10 | 814–896 | 27,13–29,87 | 2,73 | Crossfade f892–903 (Mitte 896) | Totale/Halbtotale Seitenansicht, Augenhöhe, statisch; Wellenband steigt im Hintergrund | 2,0 | 77/197 | Sturmnacht, Blau (sat 197), Regenlinien, 2 Blitze (f866–869, f889–892) | Mannschaft winzig (nur Schiff) | "in, the waves get taller than the mast. And the crew is" (27,2–29,9) |
| 11 | 896–924 | 29,87–30,80 | 0,93 | Crossfade f917–931 (Mitte 924) | Hochwinkel ~45° auf Deck, Halbtotale, langsame Drift | 2,4 | 105/159 | Nacht, Laternen gelb, Blau/Gelb-Kontrast | Kapitän, Matrose am Steuer, angebunden (2) | "tying themselves" (29,5–30,6) |
| 12 | 924–1101 | 30,80–36,70 | 5,90 | Crossfade f1097–1106 (Mitte 1101) | Halbnah Koch → Topf-Swing durch Vordergrund → Orbit/Arc von oben → Pull-out außen am Rumpf, Rolls 15–25° (Dutch, schiffsmotiviert) | 5,5 (Spitze 20) | 82/172 | Sturmnacht, Laternen/Blitz-Blau, Gold-Streifen Ölspur im Wasser | Koch, Gelbregenjacken-Matrose (2), Crew winzig | "anything bolted down. But he's still pouring. A little at a time. Always on the side the wind is coming from." (30,5–36,4) |
| 13 | 1101–1172 | 36,70–39,07 | 2,37 | Crossfade f1165–1180 (Mitte 1172) | Wurmperspektive (Bodenhöhe), Totale Schiffsrumpf, leichtes Mitschwenken dem Schwinger (dx −3,4) | 6,0 | 51/210 | Dunkelste Stelle des Videos (Luma 44–69), Nachtblau/Schwarzbraun | 4–5 kleine Piraten, 1 schwingt an Seil (Close im Anschnitt, schockierter Blick) | "Then the pirates swing into board. And up ahead," (36,68–38,8) |
| 14 | 1172–1285 | 39,07–42,83 | 3,77 | Crossfade f1282–1293 (Mitte 1285) | Totale, Augenhöhe, VÖLLIG statisch (21 % der Frames exakt identisch) | 0,35 | 78/188 | Nacht-Meer, flache Horizontlinie, 2 Schiffe mit Türkis-/Orange-Lampen, 3 Blitze (f1181, f1219, f1259) | 0 | "a wave big enough to swallow both ships rises out of the dark." (38,56–42,7) |
| 15 | 1285–1496 | 42,83–49,87 | 7,03 | Crossfade f1491–1500 (Mitte 1496) | Start Nah Bullauge/Kessel → Pan rechts → Halbnah/Nah, Push-in (Zoom ~1,6x über 150 f), Augenhöhe | 3,4 (Spitze 21) | 119/152 | Innenraum Kombüse, warmes Holz/Kupfer (Orange/Gelb), Bullauge zeigt Sturm | Koch (1) | "You see, sailors really carried oil just for this. They called it storm oil. Ever blown on a bowl of soup? The broth ripples," (42,9–49,5) |
| 16 | 1496–1573 | 49,87–52,43 | 2,57 | Zoom-Through-Dissolve f1571–1578 | Draufsicht 90°, Push-in 1→3x (≈1,4 %/Frame), Makro-Zoom in die Suppe | 6,0 | 199/162 | Holztisch Orange + Gold-Suppe, hellster Shot (Luma 156–226) | 0 (nur Schale) | "But the oily spots stay perfectly smooth. Because your breath" (49,8–52,9) |
| 17 | 1573–1682 | 52,43–56,07 | 3,63 | Crossfade f1674–1687 (Mitte 1682) | Halbtotale, Meereshöhe, leichte Drift (dx −3,4), Schiff links | 4,2 | 85/190 | Sturmnacht, goldener Ölfleck unter Rumpf, weiße Windlinien | 0 (Schiff) | "can't grab them. And a wave can't crash if the wind can't grab it." (53,0–55,96) |
| 18 | 1682–1937 | 56,07–64,57 | 8,50 | Ende (Video endet auf Explosion) | Totale, tief; Schiff steigt auf Welle (Roll ~20°), Close auf Schiff f1796, Pull-back-Reveal Riesenwelle f1812–1830, Hold, Collapse | 2,2 (Spitze 15) | 81/194 | Sturmnacht + Lichtstrahlen oben links (ab f1785), Blau/Weiß, Explosion Orange/Weiß | 0 (2 Schiffe) | "So when the wave reaches … sets it down. And 50 yards behind, it curls over and drops straight onto the pirate's deck." (56,02–64,42) |

Joins gesamt: 14 Crossfade (S1→2, 2→3, 3→4, 4→5, 6→7, 9→10, 10→11, 11→12, 12→13, 13→14, 14→15, 15→16, 16→17, 17→18; S16→17 ist der Zoom-Through-Dissolve), 2 harte Schnitte (S5→6, S8→9), 1 Occluder-Wipe (S7→8).

## 2. Beat-Auflösung innerhalb der langen Shots (Frames)
**S1 (6,0 s, ein einziger kontinuierlicher Kamerapfad)**
- 1a f0–15: statisch, Halbnah Koch gießt Öl aus Kupfertopf, Takelage/Mast hinten, blauer Himmel mit Cartoon-Wolken. d≈4.
- 1b f16–45: Tilt-down + leichter Dolly nach rechts, folgt dem Ölstrahl (gelbe dünne Linie) am Rumpf entlang bis zum Meer. Flow-Spitze 26 px/f bei f24–30.
- 1c f45–67: Kamera ruht tief am Rumpf, Ölstrahl trifft Wasser; 2D-Splash-Sprite (weißer Ring + 8–12 Tropfen-Partikel, ab f47, größter f54–60, klingt bis f70 ab).
- 1d f67–76 (9 f, "Whip-ähnlicher" Pan nach rechts, 27 px/f): Reveal des Piratenschiffs (orange Segel, Totenkopf-Hund).
- 1e f76–126: Push-in Totale→Halbtotale (Schiff wächst ~4x), Luma 135→108 (Schiff beschattet).
- 1f f126–181: statisch (d 1–3), Halbtotale tief, 4 Figuren + Hund im Vordergrund (Ohr/Auge groß, unscharf-weich nicht erkennbar, eher scharf), alle lachen.

**S2 (6,9 s)**: 2a f186–300 Hold (Flow ~1 px/f), nur Mimik: Kapitän Brauen, Mund; 2b f300–345 Push-in auf Koch (Kopf 1,5x größer; "even look up"); 2c f345–380 Pull-back + Crane nach rechts, Rumpf von außen, Segel (rot-weiß) + dunkle Wolken im Bild, Topf kippt, Luma sinkt.

**S12 (5,9 s)**: 12a f927–960 Koch + Gelbjacke, Untersicht, Hintergrund Reling mit Rettungsring; 12b f960–975 Kamera schwingt nach unten, Topf fliegt links ins Bild (Vordergrund-Parallax, Topf füllt 1/3 Breite); 12c f975–1040 Koch gießt, Draufsicht-ähnlicher Winkel (~35° down), Dutch; 12d f1040–1100 Kamera dreht nach außen, Rumpf von der Seite, Ölspur als goldener Streifen im Wasser (Länge ~40 % Bildhöhe).

**S15 (7,0 s)**: 15a f1288–1310 Pan nach rechts (dx hoch, d≈15) vom Bullauge zum Koch; 15b f1310–1385 Hold/langsamer Push; 15c f1385–1420 "STORM OIL"-Dose poppt als 2D-Sprite (rot/weiß, Etikett), Dampf-Partikel; 15d f1425–1496 Push-in auf Koch + Suppenschale, Koch pustet (f1440–1470), Ringe in der Brühe.

**S18 (8,5 s)**: 18a f1682–1740 Schiff klein vor Wellenwand, 18b f1740–1790 Schiff hebt sich (Roll ~20°), 18c f1785 Lichtstrahlen (2–3 breite additive Streifen, Winkel ~25° von oben links) setzen ein, 18d f1796–1810 Close Schiff + Wellenbogen mit weißen Speed-Linien (2D-Linien auf Wellenfläche), 18e f1812–1830 Pull-back: Riesenwelle ragt 60 % Bildhöhe, 18f f1830–1895 Welle kippt über (Vertex-Curl, 2D-Schaumlinien), 18g f1899–1937 Explosion-Sprite: grau-weiße Rauchpuffs (6–8 Polygone, steigen auf ~45 % Bildhöhe), orangegelber Feuerball 3–5 Blobs, Gischt-"Kronen" (f1920+).

## 3. Übergänge im Detail (Frame-genau)
| Join | Typ | Frames | Länge | Anmerkung |
|---|---|---|---|---|
| S1→2 | Crossfade | f176–186 | ~10 | A: Piraten-Deck (warm) → B: Deck blau; Wort "grabs" f~180 |
| S2→3 | Crossfade | f379–392 | ~11 (Kern 8) | Exterior (Segel/Wolken) → Close-Zweier; Wort "steer" |
| S3→4 | Crossfade | f490–503 | ~12 (Kern 8) | Sturm → Tag (Gag-Wechsel), Wort "and" "all" |
| S4→5 | Crossfade | f558–574 | ~12 (Kern 8, f562–570) | Ölstrahl-Tilt in Pirat überblendet; Kamera bewegt sich weiter |
| S5→6 | Harter Schnitt | f578 | 0 | d=38, Luma 87→115; auf Wort "grappling" (f~578), Cut-on-Action (Hakenwurf) |
| S6→7 | Crossfade | f676–690 | ~10 | Steuer → Piraten; Wort "pirates" |
| S7→8 | Occluder-Wipe | f712–716 | 4 | Kopf eines Piraten (Bandana) wischt durchs Bild als natürliche Maske |
| S8→9 | Harter Schnitt | f799 | 0 | d=41; Gesicht füllt Bild → Kanonenrohr unten links im neuen Shot (Match auf Form), 7 f VOR dem Wort "Deeper" (f806) |
| S9→10 | Crossfade | f806–817 | ~8 | dunkel→dunkel (kaum sichtbar, Diff klein) |
| S10→11 | Crossfade | f892–903 | ~6–8 | Totale Sturm → Deck, Wort "is"/"tying" |
| S11→12 | Crossfade | f917–931 | ~8 | Deck-Hochwinkel → Koch |
| S12→13 | Crossfade | f1097–1106 | ~8 | Seitenansicht Schiff → Schiff von unten, Wort "Then" |
| S13→14 | Crossfade | f1165–1180 | ~6 (Kern), Rampe 10 | Schwinger → ferne Schiffe, Wort "ahead," |
| S14→15 | Crossfade | f1282–1293 | ~8 | Match-Dissolve: Bullauge liegt über den fernen Schiffen (Formmatch) |
| S15→16 | Crossfade | f1491–1500 | ~8 | Koch → Draufsicht Suppe, Wort "but"/"the oily" |
| S16→17 | Zoom-Through-Dissolve | f1571–1578 | ~8 | Suppenoberfläche (Luma 211→90 in 8 f) → Meer, Wort "your breath" |
| S17→18 | Crossfade | f1674–1687 | ~8–10 | Wort "So" |
Zusammenfassung: Crossfade-Kern 8 f (Median), Rampe bis 12–14 f bei Kamerabewegung. Harte Schnitte nur an Aktionspunkten (Hakenwurf; Gesicht→Barrel). Ein Wipe über Vordergrund-Figur. Im Bild laufende Kameramoves (Pan f67–76, Tilt f16–45) ersetzen Schnitte (Follow-Object und Reveal-Pan statt Cut).

## 4. Licht / Tageszeit / Farbstimmung (Zeitleiste)
| Zeit | Stimmung | Luma/Sat (Mittel) |
|---|---|---|
| 0,0–11,5 s | Strahlender Tag, Himmel #1E78F0-Blau, Wolken, Sonne rechts | 112–130 / 139–157 |
| 11,5–16,5 s | Himmel verdunkelt sich zum Sturmgrau/Navy, Wasser bleibt hellblau | 103–118 / 140 |
| 16,5–18,9 s | Gag: wieder Tag (Koch ruhig, Sturm in der Fantasie des Kapitäns) | 130 / 155 |
| 18,9–26,6 s | Dämmerung + Nebel/Dunst, Wolkenwand am Horizont, warme Holztöne | 82–117 / 143–151 |
| 26,6–43 s | Sturmnacht, Blau (Sat 190–210), Luma 51–105, Blitz-Flashes, Laternenpunkte warm | 51–105 / 159–210 |
| 42,8–49,9 s | Innenraum warm, Lampenlicht von oben rechts, Gelb/Orange, Bullauge blaugrün | 119 / 152 |
| 49,9–52,4 s | Makro-Gold, hellster Teil des Videos (Luma ~200) | 199 / 162 |
| 52,4–64,6 s | Sturmnacht zurück + goldener Ölfleck als Farbakzent, Lichtstrahlen (ab 59,5 s) | 81–85 / 190 |

Blitz-Flashes (Luma-Sprünge): f866–869 (28,9 s: 72→94→80→93, Doppelpuls), f889–892 (29,7 s: 72→84→77→84, schwächer), f1181–1183 (39,4 s: 79→106→88→105, Doppelpuls), f1219–1222 (40,6 s: 76→97→82→94), f1259–1262 (42,0 s: 70→87→77→85), zusätzlich f768–770 (25,6 s, Donner-Flash im Dämmerungs-Shot: 119→131→124). Jeder Flash: 2–3 Frames, +12…+22 Luma, Doppelpuls (an, halb, an) mit 1–2 f Abstand, kein Nachleuchten. Rate in der Sturmphase: ~1 Flash pro 3 s.
Dunkelster Moment: S13 (Luma 44–69). Hellster: S16 (Luma 156–226). Dynamik also kein monotones Abdunkeln, sondern Wechsel Hell/Dunkel pro Ortswechsel.

## 5. Figuren, Props, Effekte
- Figurenzahl pro Shot: 1 (S1a, S4, S5, S15), 2 (S2, S3, S6, S7, S8, S11, S12), 4+Hund (S1f), 4–5 kleine (S13), 0 (Ships/Meer in S9, S10, S14, S16, S17, S18: Figuren nur als Punkte).
- Figurentypen: Koch (weiße Mütze, Schürze, deadpan), Marine-Kapitän (blauer Dreispitz mit rot/weißem Abzeichen, Schnurrbart, expressiv), Piratenkapitän (rot, schwarzer Federhut), Pirat mit Bandana, Pirat mit Papagei, Gelbregenjacke. Alle Bean-Head mit Stock-Beinen/Armen, schwarzer Outline.
- Ausdrücke: Koch halb geschlossene Lider + einseitiges Grinsen; Kapitän Mund 3 Zustände (zu / offen schreien / "Zähne zusammen"), Schweißtropfen-Sprite; Piraten "^ ^"-Lachaugen, offener Mund; Schwinger große runde Augen + offener Mund.
- Aktionen: gießen (S1, S4, S12), zeigen/gießen (S2), schreien (S3), Haken werfen (S5), Rad drehen (S6), Humpen heben/lachen (S7), grinsen mit Kanone (S8), Seil festbinden (S11), am Seil schwingen (S13), pusten (S15).
- Props: Kupfertopf (Gelb/Grün-Öl), Ölstrahl (dünne gelbe Linie), Kanone (gelb), Kanonenkugeln-Stapel, Steuerrad, Humpen, Enterhaken, Rettungsring, Laternen, Bullauge, Kessel, Pott, "STORM OIL"-Dose (Text-Prop), Schale mit Suppe. Namensschild "GRAVY BOAT" am Piratenschiff-Heck (Wortwitz).
- Effekte (2D über 3D): Splash-Ring + Tropfen (S1c), Dampf (S15), Ripple-Ringe/Blasen (S16), Regenlinien (diagonal, dünn, weiß-blau, ~40–60 Striche), Windlinien (horizontale Weiß-Dashes, S17/S18), Blitz-Flash + Blitzgabeln (S10), Lichtstrahlen (S18), Gischt-Streifen (S9), Wellenband mit Schaumlinie (S10, S14, S18), Explosion + Rauch + Gischtkronen (S18g), Ölspur (goldener Streifen auf Wasser, S12d, S17).
- Schriftprops: "STORM OIL", "GRAVY BOAT" (nur lesbar in 1–2 Frames).

## 6. Wort-Bild-Synchronität (Literalität)
Skala: 3 = wörtlich + Timing sync (≤ 5 f), 2 = wörtlich aber nur Kontext/Kamera, 1 = Mood/ersatzweise Bild.

| Satz (Zeit) | Bild | Wert |
|---|---|---|
| He poured cooking oil into the sea (0,0–1,74) | Koch gießt, Ölstrahl, Splash ab f47 = "sea" (f44–52) | 3 |
| With a pirate ship so close behind them (1,92–3,9) | Pan-Reveal f67–76 genau auf "pirate ship" (f64–80) | 3 |
| he could hear the pirates laughing (3,9–5,3) | Lachende Piraten ab f126 (Wort "he could" f~118) | 3 |
| His captain grabs him by the collar … soup? (5,62–9,74) | Kapitän + Koch stehen nebeneinander, Griff nicht gezeigt, nur Mimik | 2 |
| But he doesn't even look up (9,94–11,0) | Push-in auf deadpan Koch f300–345 | 3 |
| He just points at the black clouds (11,18–12,62) | Crane-up zu dunklem Himmel f345–380 (Koch zeigt nicht, kippt Topf) | 2 |
| Steer into the storm (13,16–14,0) | Close-Zweier vor Sturmhimmel | 2 |
| The captain yells that they'll never survive it (14,2–16,36) | Kapitän schreit (Mund-Flap) f435–490 | 3 |
| And all he gets back is, Trust the oil (16,42–18,46) | Koch gelassen im Tageslicht, grinst | 3 |
| a grappling hook clangs off the railing (18,66–20,9) | Pirat wirft, Haken-Flug, Reling | 3 |
| So the captain turns the wheel (21,08–22,6) | Kapitän am Steuer | 3 |
| and the pirates couldn't be happier (22,6–24,0) | lachende Piraten mit Humpen | 3 |
| Why waste a cannonball when the storm will do it for free? (24,2–26,62) | Piratenkapitän + Kanone, schaut grinsend | 3 |
| Deeper in, the waves get taller than the mast (26,88–29,18) | Wellenwand höher als Mast (f850+) | 3 |
| the crew is tying themselves to anything bolted down (29,18–32,04) | Crew gebunden f898–921; Koch an Reling f927–960 | 3 |
| But he's still pouring. A little at a time. (32,2–34,4) | Koch gießt langsam | 3 |
| Always on the side the wind is coming from (34,58–36,44) | Außenseite des Schiffs mit Ölspur f1050–1095 | 2 |
| Then the pirates swing into board (36,68–38,36) | Schwinger am Seil f1140–1170 | 3 |
| And up ahead, a wave big enough to swallow both ships rises out of the dark (38,56–42,7) | Wellenband steigt f1217–1281 | 3 |
| You see, sailors really carried oil just for this (42,92–45,6) | Kombüse, Koch rührt (nur Setting) | 1 |
| They called it storm oil (45,8–47,06) | "STORM OIL"-Dose poppt f1385 | 3 |
| Ever blown on a bowl of soup? The broth ripples (47,28–49,48) | Koch pustet, Ringe in Schale | 3 |
| But the oily spots stay perfectly smooth (49,8–51,96) | Draufsicht Ölflecken/Blasen, Zoom-in | 3 |
| Because your breath can't grab them (52,12–53,5) | Zoom-Through ins Meer (Metapher) | 2 |
| And a wave can't crash if the wind can't grab it (53,58–55,96) | Schiff + Windlinien, Ölfleck | 2 |
| So when the wave reaches their oily patch of sea, it just lifts the ship and sets it down (56,02–60,26) | Schiff hebt sich, setzt auf | 3 |
| And 50 yards behind, it curls over and drops straight onto the pirate's deck (60,5–64,42) | Welle kippt, Explosion exakt auf "onto" (f1899–1900) | 3 |
Ergebnis: 21 x 3, 6 x 2, 1 x 1. Bild-Vorlauf typisch 0–0,25 s vor dem Wort (S9 Cut 7 f vor "Deeper"; S2 Push-in beginnt f300 = Wortstart "But" f298).

## 7. Skript-Struktur und Zeitanteile
| Abschnitt | Zeit | Dauer | Anteil | Inhalt |
|---|---|---|---|---|
| Hook / Prämisse | 0,0–5,3 s | 5,3 s | 8 % | Absurde Handlung ab f0 (Koch gießt Öl ins Meer, Piraten laufen auf), kein Titel, kein Erklärsatz |
| Konflikt / Straight-Man | 5,6–18,5 s | 13,3 s | 21 % | Kapitän panisch vs. Koch gelassen, 2x Wiederholung ("making soup?" / "Trust the oil") |
| Eskalation | 18,7–42,7 s | 24,2 s | 38 % | Haken, Steuer in den Sturm, Piraten jubeln, Wellen höher, Crew gebunden, Koch gießt weiter, Piraten entern, riesige Welle |
| Erklärung (Fakt) | 42,9–56,0 s | 13,2 s | 20 % | Szenenwechsel Kombüse, Suppen-Analogie (pusten → Ripples → Ölflecken glatt → Wind kann nicht greifen) |
| Payoff | 56,0–64,6 s | 8,6 s | 13 % | Welle hebt unser Schiff, schlägt auf Piraten, Explosion |
Wendepunkt (Fakt-Tonwechsel) bei 42,9 s = 66 % Videolänge; Erklärung ist visuell der ruhigste Innenraum-Block (warm) zwischen zwei Sturm-Blöcken.

Orte / Setting-Wechsel (7): Koch-Deck (Tag) 0–5,3 s und 6–18,5 s → Piratendeck (Dämmerung) 18,7–26,6 s → Sturm-See (Nacht) 26,6–42,7 s, innerhalb davon Koch-Deck-Nacht 30,8–36,7 s → Kombüse 42,9–49,9 s → Bowl-Makro 49,9–52,4 s → Sturm-See Finale 52,4–64,6 s. Neuer Ort alle ~9,3 s (7 Wechsel / 64,6 s) bei Shots alle 3,6 s. Rückkehr zu bekannten Orten: Deck 3x, Sturm-See 3x.

Shot-Längen-Statistik: n=18, Summe 64,57 s, Mittel 3,59 s, Median 3,17 s, Std 2,32 s, min 0,40 s (S5), max 8,50 s (S18). Verteilung: <1 s: 3 Shots (S5, S7, S9) = 5 % der Zeit; 1–3 s: 6 Shots (S4, S8, S10, S11, S13, S16); 3–6 s: 5 Shots; >=6 s: 4 Shots (S1, S2, S15, S18) = 46 % der Zeit. Rhythmus: lang-lang-mittel → Kurzschnitt-Cluster (S5–S9: 4 Shots in 7,9 s bei der Piraten-Reaktion, Beschleunigung vor dem Wetterwechsel) → mittel/lang. Ein "Kamera-Event" (Join) alle 3,8 s.

Captions: 1–3 Wörter pro Karte (Anker: weiß, fett, schwarze Outline, Mitte bei ca. 69 % Bildhöhe ≈ y 590 von 854), Wortwechsel jeweils zum Wortbeginn; Tempo 3,9 Wörter/s.

## 8. Witz-Mechanik
1. Setup (f0): völlig absurde Handlung (Suppe kochen/Öl ins Meer) während Gefahr (Piratenschiff) wächst.
2. Straight-Man vs. Deadpan: Kapitän (Mund-Flap, Schweiß, Brauen) vs. Koch (Lider halb, Mund zu). Der Koch bewegt sich minimal; jede Reaktion über Kamera (Push-in auf Gesicht) statt Mimik.
3. Rule of three in Eskalation: "Trust the oil" → Sturm steuern → Pirat lacht → Sturm tötet sie → Crew gebunden → "he's still pouring" → Pirat entert → Riesenwelle. Das Pouren wird 4x gezeigt (S1, S4, S12, S15 Metapher) und trägt den Running-Gag.
4. Gegner-Dummheit: Piraten freuen sich über Sturm (2,7 s, Kurzschnitt S5–S9) = Dramatic Irony (Zuschauer weiß, Piraten nicht), Pirat verschenkt "Why waste a cannonball" (Selbstüberzeugung vor dem Fall).
5. Pre-laid Visual Gags: Schiff heißt "GRAVY BOAT"; Himmel-Gag (Sturm nur in S3, Rückkehr zu Tag in S4 = Zuschauer nimmt es als Kapitän-POV).
6. Cliffhanger bei 42,7 s ("wave big enough to swallow both ships"), Auflösung erst nach Faktenerklärung (13 s Delay), dann Payoff-Flip: Welle hebt Helden, begräbt Piraten. Explosion überzeichnet Physik (Cartoon-Hyperbel) = Schlussgag ohne Zusatzwort.
7. Fact als Pointe: Wissen (Öl glättet Wellen) wird erst nach dem Gag-Aufbau geliefert (Erklärung 20 %), Analogie "Suppe pusten" mit Makro-Bild als Merkanker.

## 9. 12 Goldstandard-Referenzframes (PNG, 480x854, Pfad `analysis/shots_v05/gold/`)
Messwerte: Luma-Mittel/Std, Sat-Mittel, P2/P98 Luma. "Was macht ihn gut" = Zielwert für Side-by-side.

| # | Datei | Typ | Messwerte | Qualitätsmerkmale |
|---|---|---|---|---|
| 1 | `gold_01_t00.50s_f15_chef-pour-medium.png` | Halbnah, Hero | L127/σ74, S154, P2 8/P98 255 | Figur füllt 40 % Bildhöhe, saubere ~3 px Ink-Outline, Gesicht mit Mikro-Ausdruck (halb zu, Mundwinkel), Kupfertopf mit Metall-Spekular + Innenfläche Gelb/Grün, gelber Ölstrahl dünn und scharf, Himmel gesättigtes Blau + 2 Wolken als flache Cartoon-Formen, Hintergrund (Mast/Takelage) weich, Vordergrund-Rumpf rot satt. Hoher Kontrast σ74 |
| 2 | `gold_02_t02.00s_f60_oil-splash-effect.png` | Effekt-Moment | L129/σ68, S167 | 2D-Splash-Sprite (weißer gezackter Ring + 10–15 Tropfen) sitzt auf 3D-Wasser, Rumpf mit Textur-Streifen, Wasser Türkis→Azur-Verlauf, Ölstrahl als einzige gelbe Linie = klare Leserichtung |
| 3 | `gold_03_t03.00s_f90_totale-pirate-ship-day.png` | Totale Tag | L160/σ58, S135 | Zentralobjekt auf 1/3–2/3-Achse, orange Segel mit Tupfen-Textur, Totenkopf-Hund als Emblem, Türme/Inseln in Hellblau-Violett als Tiefenstaffel, helle Wolken, Wasserglanz-Bänder, geringste Sättigung = Luftperspektive |
| 4 | `gold_04_t04.50s_f135_low-deck-dog-foreground.png` | Untersicht, Tiefenstaffel | L88/σ75, S153 | Großer Vordergrund (Hund-Ohr + Auge, ~35 % Fläche) vs. kleine Figuren im Mittelgrund (~8 % Bildhöhe), dunkle Rumpf-Fläche mit schwachem Highlight, Segel + Totenkopf oben als Rahmen, 3 Tiefenebenen + Farbtrennung (Orange/Schwarz/Weiß) |
| 5 | `gold_05_t13.50s_f405_closeup-two-shot-stormsky.png` | Close-up Zweier | L117/σ71, S141 | Zwei Köpfe gegen Sturmhimmel, Mimik-Kontrast (Schweiß + Brauen vs. Deadpan), Holzdeck diagonal unten, Himmel dunkelblau gegen helle Mütze = Silhouette-Pop, Vordergrund-Kante (Holzreling) schneidet unten |
| 6 | `gold_06_t23.50s_f705_pirates-mugs-dusk.png` | Halbnah Gruppe | L107/σ72, S143 | Untersicht (Fußboden-Lattenplanken führen), lachende Figuren groß vorn, Piratenkapitän + Kanone klein hinten (Staffel), warme Planken vs. kühler Dämmerhimmel, Humpen-Detail |
| 7 | `gold_07_t29.50s_f885_storm-totale-lightning.png` | Nacht/Sturm Totale | L72/σ38, S207, P98 169 | Niedriger Kontrast bewusst (P98 169 = kein reines Weiß), Schiff im Wellental, Wellenband mit hellblauer Schaumlinie, 3 Wellenebenen Blau (hell/mittel/dunkel), diagonaler Regen als feine Linien, Blitzgabel rechts |
| 8 | `gold_08_t30.50s_f915_night-deck-highangle.png` | Nacht Hochwinkel | L108/σ57, S163 | Laternen als warme Punkte gegen Blau (Komplementär), Steuerrad als Kreisform, 2 Figuren mit klarer Silhouette, Planken mit Lichtkanten, 45°-Aufsicht erzeugt Tiefe |
| 9 | `gold_09_t47.00s_f1410_galley-interior-warm.png` | Innenraum | L136/σ82, S139 | Warm-Palette (Holz Orange/Gelb, Kupfer), Bullauge mit Sturm als Kontrast, "STORM OIL"-Dose (Text-Prop mit Eigenfarbe Rot/Weiß) als Brennpunkt, Koch zentral, Schärfe vorn, Dampf-Partikel, Vignette-Ecken dunkler |
| 10 | `gold_10_t51.00s_f1530_oil-bowl-topdown-macro.png` | Makro/Effekt | L194/σ38, S166, P2 71 | Draufsicht, extrem weich ausgeleuchtete Gold-Fläche, konzentrische Ripples + Blasen (Ringe, Highlights), Schale mit schwarzer Outline und Hellrand, kein Schwarz im Bild (P2 71 = High-Key) |
| 11 | `gold_11_t61.00s_f1830_wave-arch-godrays.png` | Finale Totale/Effekt | L85/σ47, S194, P98 221 | Riesenwelle als Bogenform mit weißen Strichmustern (Toon-Schaumlinien), diagonale Lichtstrahlen (additive Streifen), zwei Schiffe in Skalenkontrast, Vordergrund-Wasser Blau texturiert, Hierarchie: Welle > Schiff > Strahlen |
| 12 | `gold_12_t64.00s_f1920_explosion-smoke-effect.png` | Effekt-Moment | L92/σ54, S181 | 2D-Explosion (Rauchpuffs hell-lila/weiß + orange-gelber Feuerball mit dunkelroten Kanten), steigt vertikal, Gischtkronen im Vordergrund, Lichtstrahlen weiter aktiv, einzige warme Fläche im blauen Bild = Blickfang |
Hinweis: Frame 7 zeigt zwischen Blitzen (kein Flash-Frame); Flash-Referenzen separat bei f866–869 / f889–892.

## 10. Übertragbare Regeln für `story.ts` (SHOTS / CAMS / XFADE)
**Takt und Struktur**
- Ziel: 18 Shots / 64,6 s (Mittel 3,6 s). Für 60–65-s-Short: 16–20 Shots, Median 3,0–3,5 s, 3–4 lange Shots (6–8,5 s) an Schlüsselstellen (Hook, Erklär-Interior, Finale), 3 Kurzshots (0,4–1,0 s) als Reaktions-Cluster.
- Zeitanteile: Hook 8 % (ca. 5 s), Konflikt 20 %, Eskalation 38 %, Erklärung 20 %, Payoff 13 %. Erklärung genau 2/3 des Videos nach dem Cliffhanger.
- Orts-/Stimmungswechsel ca. alle 9 s (7 pro Video), mind. 1 Innenraum und 1 Makro-Shot pro Video für Hell/Dunkel-Wechsel.
- Hook: ab Frame 0 Figur in Aktion (Handlung und Gag in Satz 1), keine Titelkarte.

**XFADE (Übergänge)**
- Default = Crossfade 8 Frames (Alpha 0,1→0,9 in 8 f), smoothstep; bei laufender Kamera bis 12 f; nie > 14 f. 82 % aller Joins.
- Hart schneiden (0 f) nur 2 pro Video: (a) Cut-on-Action (Wurf/Stoß), (b) Gesicht füllt Bild → nächster Shot beginnt mit Vordergrund-Form am Bildrand (Match-Cut), Schnitt 5–8 f VOR dem nächsten Wort.
- Occluder-Wipe 4 f (Vordergrundfigur wischt durchs Bild) 1x pro Video.
- Match-Dissolve auf Form (Bullauge über Schiffe, Draufsicht-Schale → Meer) als Ortswechsel-Trick, 8 f, Zoom-Through-Dissolve (Push-in bis Fläche = Farbe, dann Alpha-Rampe).
- Überblendung beginnt 5–10 f vor Satzwechsel; Wortbeginn liegt in der Überblendungsmitte.
- Kein Flash-Cut, kein Whip-Transition, kein Fade-to-Black (am Ende stehender Frame auf Effekt-Höhepunkt).

**CAMS (Kamera)**
- Jeder Shot hat eine Bewegung außer 1–2 Hold-Shots (S14 Wellen-Totale, S3 Close-Zweier). Typische Hintergrund-Geschwindigkeit 2–6 px/Frame @480 (≈ 60–180 px/s); Reveal-Pans/Tilts bis 20–26 px/Frame, max 6–10 Frames lang.
- Beats im Shot: Hold (0,5–1,5 s) → Move (0,5–1,5 s) → Hold. Push-in auf deadpan Gesicht, Pull-back/Crane zum Himmel bei "clouds".
- Follow-Object: Kamera folgt Ölstrahl/Seil/Topf-Schwung (Tilt-down 30 f, danach 20 f Ruhe) als "Schnitt-Ersatz".
- Höhen: Untersicht (Boden-/Reling-Niveau) für Piraten-Gruppen und Gegner; Hochwinkel 45° für Deck-Überblick bei Nacht; Draufsicht 90° für Makro; Meereshöhe für Wellen-Totalen; Augenhöhe nur in Interior und Totalen.
- Dutch/Roll: nur in Sturm (S12, S18, S6): 10–25°, immer durch Schiffsneigung motiviert; nie in Dialog-Close-ups.
- Vordergrund-Objekt (Hundeohr, Topf, Kanonenrohr) in 4 von 18 Shots für Parallax und Tiefenstaffel.
- Zoom-Through-Rate Makro: 1→3x in 76 f (≈1,4 %/Frame).

**Effekte / Licht**
- Tag→Sturm→Nacht über die Zeitachse planen (Tabelle Kap. 4); Sat im Sturm 190–210, Luma 50–105; Tag-Shots Luma 110–130, Sat 140–157.
- Blitz-Flash: 2–3 Frames, Luma +12…+22, Doppelpuls (an–halb–an), ~1 pro 3 s im Sturm, passt auf Satzakzente ("Deeper", "mast", "ahead").
- Regen: diagonale Linienpartikel 40–60 Striche; Wind-Linien horizontale Dashes (nur wenn "wind" gesagt wird).
- 2D-Sprite-Effekte nur an Aktionspunkten: Splash (f47, 25 Frames Lebensdauer), Dampf, Schweißtropfen, Prop-Pop (Dose, 6–10 f Scale-In), Explosion (sync auf Schlüsselwort, ±1 f).
- Lichtstrahlen (additive, ~25°) erst im Finale (ab 59,5 s) als Steigerung.

**Wort-Bild**
- 75 % der Sätze wörtlich ilustrieren (Wert 3), Rest als Kontextbild; Schnitt/Crossfade-Mitte auf Wort- oder Satzgrenze; Bild-Vorlauf 0–8 Frames vor dem Wort.
- Pro Satz ≥ 1 sichtbare Aktion (Verb im Bild), bei Faktenerklärung Analogie-Prop (Suppe) mit Makro.
- Captions: 1–3 Wörter, 69 % Bildhöhe, Wechsel am Wortbeginn.

## 11. Zusatzbeobachtungen (Prüfpunkte für Qualitätschecks gegenüber v5)
1. Prüfe Shot-Anzahl (≥ 16) und dass keine 8+ s ohne Kamera-Beat vorkommen (v5: max Hold ohne Bewegung 3,8 s S2a, S14 komplett statisch 3,8 s).
2. Prüfe Crossfade-Länge 8–10 f und Anteil Hartschnitt ≤ 15 %.
3. Prüfe, dass jeder Ortswechsel einen Farbwechsel (Δ Luma ≥ 20 oder Δ Sat ≥ 25) hat; v5: Kombüse 119 vs. Sturm 78, Makro 199.
4. Prüfe Lichtkurve: mindestens 1 Tag, 1 Dämmerung, 1 Nacht + 1 warmer Innenraum, dunkelster Shot Luma ≤ 55, hellster ≥ 190.
5. Prüfe Ink-Outline (~3 px @480) auf allen Figuren und Props in den Gold-Frames 1, 5, 6, 8, 9 gegen Side-by-side.
