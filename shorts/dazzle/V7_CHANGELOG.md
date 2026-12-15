# Dazzle V7 · Änderungen gegenüber V6b (Briefing `v7/BLOKY_DAZZLE_V7.md`)

V6b bleibt unverändert erhalten (`dazzle_v6b_1080.mp4`, Frames `engine_v2/out_v6_full`). V7 = `dazzle_v7_1080.mp4`,
Frames `engine_v2/out_v7_full`. Voice, Skript, 1253 Frames / 30 fps, Hochformat, Untertitel-Timing, Goldrand, Sockel, Garten unverändert.
Die Farbprobe (`v7/Dazzle_V7_Farbprobe.mp4`) wurde nur als Stärke-Hinweis genutzt, nicht über die neu beleuchteten Bilder gelegt.

## Shots (Briefing-Tabelle "Kamera und Spiel")
| Zeit | Umsetzung | Abweichung vom Briefing |
|---|---|---|
| 0–3,3 s | Neue Hook-Kamera tief am Steg auf Griffhöhe, Borsten links unten, Stiel diagonal zu den zwei Köpfen; Offizier seitlich versetzt (Köpfe getrennt). Kamera ruhig beim Loslassen. | „Direkt hinter den Borsten“ nicht möglich (Rumpf/Steg im Weg, Gesichter wären winzig): Kamera seitlich-hinter dem Stiel. Gesichter etwas kleiner als in V6b; Köpfe berühren sich um 3,3 s leicht. |
| 3,3–8,5 s | Totale gehalten; neue Lappen-Kamera auf Lappenhöhe seitlich an der Wand (FOV 47–48); kühles Streiflicht (`coolRim`) auf Offiziers-/Kapitänsmantel; Offizier prüft erst das Tuch, dann Publikum. | – |
| 8,6–11,5 s | Neue Schreiber-Kamera schräg oben über Stift zum leerer werdenden Wasser; beim letzten Verlust halber Strich, Spitze bleibt auf dem Papier. | Halber Strich bei Handygröße kaum zu sehen. |
| 11,7–14,5 s | Ab 13,7 s (Frame 411) Schnitt: Wilkinsons sinkender Arm unscharf im Vordergrund, Malerin Dreiviertel (FOV 40) vor Salbei-Fläche; Augen folgen dem Arm, springen zum Modell, Braue, Pinsel kippt, dann Lächeln. | Wilkinson hat keinen Pinsel: sein sinkender Arm ist die Diagonale. |
| 14,5–18,3 s | 15-s-Bild behalten; ab 16,4 s (492) fast senkrechte Draufsicht (FOV 36), Scheibe ~80 % Bildbreite, Hand gibt Impuls und geht. | – |
| 18,3–24,6 s | Kabinendecke abgedunkelt (radiale Maske, Schieferblau), warmer kleiner Wangenreflex 23,5–24,6 s. | – |
| 24,7–27,7 s | Augen-Einschub 25,7–26,2 s (772–785, 14 Frames): Augenprofil, Hell-Dunkel-Streifen (Spotlight mit Streifenmaske) laufen durchs Auge, Pupille stoppt ~779, Licht läuft weiter. | Messingrand praktisch nicht sichtbar (verdeckte Blickrichtung, deshalb ausgeblendet). |
| 27,7–31,7 s | Match-Cut 896/897: Rumpfkante setzt an derselben Bildhöhe und Richtung an wie die letzte Zebra-Streifenkante; gebrochene Wasserkaustik nur im unteren Rumpfdrittel. | Kaustik in Bewegung nur angedeutet (ungeprüft in Echtzeit). |
| 31,7–35,5 s | Mütze eine halbe Breite aus der Mastlinie; Offizier blinzelt bei der Landung; Matrose lässt ~4 Frames später los. | – |
| 35,5–38,8 s | Stift wirft Schatten; Spitze und Schatten nähern sich und gehen auseinander; Kästchen bleibt leer. | Annäherung subtil. |
| 38,8–41,77 s | Neue End-Kamera: Start über der Schulter der Malerin, Fahrt seitlich heraus bis zur Zweierfigur mit Schiff; Malerin schaut zu Wilkinson, prüft ihre Hand, zeigt trotzig weiter. Wisch-Pinsel am Loop auf 18° / 61 % Höhe = Stiel in Frame 0. | Gras bleibt im Finale ~unteres Drittel (Grade „finale“ nimmt Sättigung zurück). |

## Shader und Licht
1. Farbe pro Ort (`PLACE`-Grades in `stories/dazzle.js`, Schalter `v6grade=1` für den alten Look): Hafen kühl (petrol), Atelier
   Salbei-Wand `#c9d1b9` + Salbei-Fläche hinter der Malerin im Ideen-Shot, Kabine Schieferblau, Finale klares Tageslicht mit weniger Sättigung.
2. Atelier-Fensterlicht: zwei SpotLights mit Fenstermaske über Wand und Tisch (sf 345–585, 1062–1116), Kante endet vor dem Rollo.
   Hafen: kühle Aufhellung von der Wasserseite (DirectionalLight `#9fc6ff`) + AO ×1,3 (Kontakt unter Sockeln/Füßen).
3. Rauheit: Köpfe 0,72 (vorher 0,55), Stoff 0,86, frischer Lack 0,25 → trocken 0,55.
4. Malglanz durchgehend: pro Fragment Alter seit dem Freilegen (5 Stufen bis 26 Frames ≈ 0,87 s), Rauheit 0,25 → 0,55; Borsten beim
   Ziehen breiter, federn nach dem Loslassen ~5 Frames zurück; Farbfaden zwischen Borsten und Rumpf dehnt sich und reißt (2,7 s);
   dasselbe in Miniatur am Modell (16,1 s). Keine Partikel über Gesichtern.
5. Farbausgabe: Renderer NoToneMapping + sRGB-Ausgabe, Tonemapping (AgX) nur einmal im Post-Pass; `post.js` bekam nur einen neuen
   Uniform `uCoolCol` (Standard = alter fester Wert, regress der anderen Folgen unverändert).

## Ton
Nur zwei neue Klänge, keine Whooshes: Borsten-Rückfedern (2,73 s, Miniatur 16,2 s), leises Auslaufen der Scheibe vor dem Stopp (19,4–20,3 s).
Stimme, Musik, Pausen unverändert; Mix −14 LUFS.

## Technische Korrekturen unterwegs
- Rollo-Schnur blieb nach dem Ideen-Shot gestreckt (weiße Diagonale 14,5–15 s): Schnur/Knauf ab Frame 436 auf Ruhelage.
- Gestreckter Arm wird in `hideAll` zurückgesetzt (kein Übertrag in den nächsten Shot).

## Prüfung (eigene Sichtprüfung, keine Note)
Alle Bögen `qa/dense/*` + `qa/final_transitions.jpg` angesehen, Befunde in `BEOBACHTUNGEN.md` V7. Regress: andere Folgen unverändert;
die drei Dazzle-Referenzbilder weichen gewollt ab (Ortsfarben, Kabine) und bleiben bis zur Freigabe auf V6b.

## Offene Stellen (ehrlich)
- 1,0–1,1 s und 39,8–39,9 s: heller Sonnenglanz auf dem Wasser blitzt kurz zwischen den Figuren auf.
- 0–3,3 s: Gesichter kleiner als in V6b; Köpfe berühren sich um 3,1–3,3 s leicht.
- 13,8–14,5 s: der türkise Arm der Malerin läuft nach links oben aus dem Bild, ihr Pinsel ist im Ideen-Shot kaum zu sehen.
- 16,4–18,4 s: weißer Lampenschirm oben links in der Draufsicht überstrahlt (~10 % der Bildfläche).
- 25,7–26,2 s: Augen-Einschub ohne sichtbaren Messingrand; ob die Blickrichtung beim ersten Sehen klar ist: ungeprüft (Briefing: sonst verwerfen).
- 8,6–11,5 s halber Strich, 16,1 s Miniatur-Faden, 24 s Wangenreflex, 30–31,7 s Kaustik: in Handygröße kaum oder nicht sichtbar.
- 32,6–33,0 s: Augenscheiben des Kapitäns bei zusammengekniffenen Augen als helle Kreise sichtbar (seit V6b).
- Ton (U1), Echtzeitfluss inkl. Loop (U3), Handy-Display (U5): ungeprüft.
