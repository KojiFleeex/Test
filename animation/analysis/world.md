# Welt, Texturen, Materialien, Ink, Komposition (7 Videos, 480x854)

Material: `analysis/world/` (f/ = 133 Frames alle 3 s ab 1,5 s, `crops/` = 51 Crops 3x vergrößert, `mos_1..9.jpg` = Crop-Sheets,
`idx_v0N.jpg` = nummerierte Frame-Sheets, Skripte `crops.py lines.py lines2.py heads.py`, `heads.json`).
Umrechnung 480 -> 1080: x2,25. EW = Äquivalentbreite der Linie (Fläche des Dips / (Hintergrund-12)); FWHM = Halbwertsbreite.
Alle Zahlen aus 480p-H.264, also +-0,5 px Unschärfe; Captions (Zeilen 565-640) maskiert.
Messfehler: Linienmessung ist automatisch (Dip-Detektor), nicht manuell geprüft; Prozentwerte "Vordergrund" sind Augenzählung.

## 1. Ink-Linien

| Fläche (Frame) | EW @1080 | FWHM @1080 | Kernfarbe | Kern-Luma / Umgebung |
|---|---|---|---|---|
| Deck-Fugen Holz, nah (v05_08) | **3,2** | 4,5 | #320400 | 29 / 156 (-82 %) |
| Grüne Ziegelwand Mörtel (v02_04) | 3,6-3,9 | 4,5 | #000200 | 26-42 / 150 |
| Bretterwand Bunker (v03_12) | 3,3 | 4,5 | #290800 | 24 / 91 |
| Sandsäcke Kontur (v03_02/04) | 2,8-3,3 | 4,5 | #270400 | 17-40 / 96-142 |
| Gasse Nacht, Wandkanten (v06_10) | 3,6 | 4,5 | #00042c (Marineblau) | 16 / 48 |
| Fenster-Sprossen Hochhaus (v02_13) | 2,7 | 4,5 | dunkelblau | 28 / 92 |
| Burgmauer fern (v01_09), Turm Nacht (v01_14) | **1,6-1,7** | 4,5 | #392a22 / #221439 | 64-88 / 114-165 (-45 %) |
| Regal/Theke mittel (v06_06) | 1,9 | 4,5 | #341403 | 89 / 166 |
| Tür-Rahmen CU (v02_05) | ~2,3 | 2-3 | #0b0b0b | 11 / 200 |
| Küchenschrank CU (v05_16) | **9** | 11 | #190904 | 14 / 49 |

Regeln (gemessen):
- **Breite hängt vom Abstand/Größe ab, nicht konstant**: mittlere Distanz und Boden/Wand-Texturlinien 3,0-3,9 px; weit/klein (Burg, Turm,
  Regalfächer) 1,6-1,9 px; Nah-Hero-Props im CU (Küchentüren, Dragon-Kontur) 6-9 px. Das alte "konstant ~3 px" gilt nur für Mittelfeld.
- Kante: 10-90 % ca. 1-1,5 px @480 (2-3 px @1080), kein Weichzeichner; Linie ist voll opak und zur Fläche **eingefärbt**: Tag = Braun/Schwarz
  (#000200-#320400), warme Fläche -> warmes Dunkelbraun, Nacht/blau -> Marine (#00042c, #221439), nie reines #000 auf dunkler Fläche.
  Kern-Luma ist 17-30 % der Flächen-Luma bei Nah/Mittel, 45-55 % bei weit.
- **Linien vorhanden**: Silhouetten gegen Himmel/Hintergrund (Segel, Holzmast, Türme), Objektkanten (Schrank, Kiste, Sandsack), Holzfugen
  (v05_08, v03_12, v04_18 hell/dünn), Mörtel (Ziegel, Steinwand), Mullions, Griffe/Nieten (Messing v05_16).
- **Linien fehlen**: Himmel/Wolken, Wasseroberfläche (nur Weißschaum), Canyonfels-Kante gegen Himmel (v04_04: nur Farbsprung), Kiesel,
  Gras, Teppichmuster, Boden-Ringe (v07: Ringe nur Farbfläche), Raum-Ecken Wand/Decke (v02_02), Horizont. Große weiche Lichtkegel/Glow haben keine.
- Bunker-/Bretterlinien sind Teil der Textur, am dünnsten und blassesten bei Gleitwinkel (v04_18: Holzfugen #32050d, dünn, hell-braun).

## 2. Texturen und Materialien (Farben aus k-means, Lab)

| Material | Hauptfarben (Anteil) | L* / C* | Stil |
|---|---|---|---|
| Holzdeck sonnig v05_08 | #dea44d 46 %, #c58b3c 28 %, Schatten #6e4e23 | 71 / 54 | flache Planken, Fuge dunkelbraun, keine Maserung; Schatten fast flach #6e4e23; HF-Rauschen 18 (nur durch Fugen) |
| Holzdeck Pier v04_18 | #7e3f41 68 %, #976376 | 35-48 / 24-29 | rotbraun, viele feine Fugen (EW ~1,5), Streiflicht |
| Bunkerbretter v03_12 | warm #b88b55, Fuge #290800 | ~60 / 40 | Fugen horizontal 3,3 px |
| Küche Wand v05_16 | #fcb762, #fef5b2 (Licht), #c36621 | 79-53 / 54-62 | Clapboard, Kegel-Licht heller |
| Schrank v05_16 | #81330b 73 % | 32 / 50 | flach, Panel-Kontur dick, Messing-Knauf mit 1 Highlight-Punkt |
| Kupfer/Messing (Bullauge, Kessel) | #efaa47, Nieten als Punkte | 75 / 61 | Ring mit Punkt-Nieten, Kontur 4-5 px |
| Gold-Drache v01_19 | #e8b44a Verlauf mit Kontur | ~70 / 60 | gemalt-plastisch, Schuppen als Linienpunkte, gelber Rand-Licht, weißes Specular nur Punkt auf Auge/Nase |
| Rote Hocker v06_03 | #c8201a, flacher hellerer Ellipsen-Fleck | ~35 / 70 | **Specular = gemalte Ellipse**, kein physikalisches |
| Gelbe Schiene v04_14 | #f7d230, weißer Streifen oben | 85 / 90 | Kantenaufhellung 15-20 L*, dunkle Unterseite |
| Gravel/Schotter v04_01 | #866266, Kiesel einzeln gefärbt | 45 / 16 | **dichteste Textur**: einzelne Steine, HF 22; Bruch zu den sonst glatten Flächen |
| Canyon v04_04 | #a3393a, #e6816b, Himmel #78a5e4 | 40-65 / 50 | Schichtstreifen, Sägezahn-Kante, keine Kontur |
| Sandboden v03_10 | #8d7049 89 %, dunkle Pfützenflecken #3a251f | 49 / 27 | Flecken als dunkle Tropfenformen, flache Farbfläche |
| Baumrinde v03_06 | blau-schwarz #2a3550, braun Streifen | | lange vertikale Fasern, Kamm-Linien, Detaildichte hoch (HF) |
| Mauerwerk Burg v01_09 | #cdb8a3 53 %, #9e897d | 76 / 14 | Quader-Raster dünn (1,6 px), Wappen/Banner hohe Sättigung |
| Samt-Thron v01_02 | #7e4822, Knöpfe hell #d89d5b | 36-69 / 38-46 | Capitonné: runde Polster mit Lichtpunkt je Knopf |
| Gras/Garten v01_11 | #55462c / #7f5b35 mit Blumenpunkten | 31-55 / 18-33 | Blätter-Strokes + Blüten-Punkte (rot/weiß/blau), Goldstunde-Ton |
| Teppich Pachinko v06_03 | #420c09, Raute #6d231a | 13-25 / 29-39 | Rautenmuster als Textur, Hocker spiegeln kaum |
| Boden Ringe v07_02 | #341a10 / #70533c / #b68258 | 13-59 | flache konzentrische Ringe, sehr klares Muster |
| Büro-Fliesen v02_07 | #698bc2 89 % | 58 / 32 | Karomuster blau-grau, dünne Fugen |
| Decke Büro v02_02 | #dedbe1 / #f0f0f3 | 88-95 / 1-4 | fast weiß, Deckenraster weich-grau (kein Ink) |
| Glas v02_13 | blau #2552d2, Mullions dunkel | | Innenleben sichtbar, Linien nur an Rahmen, Reflex fehlt |
| Glas Bahnhof v04_12 | Rahmenwerk dünn grau-braun | | Raster 1,5 px, Himmel durch Glas hell, Struktur wie Sprossen |
| Stoff | Segel v05: orange #f08b2c mit Flicken (Punkte), Zeitung Papier-weiß | | Falten als 1-2 weiche Strokes, **keine** Faltenlinien |
| Wasserglas v07_09 | cyan #3aa3b0, Kaustik-Netz weiß 40 % | | Netz aus weißen Konturen (2-4 px), Gradient oben-unten |

Gesamt: gemalt-flache Farbfelder mit **gelegentlichem Fotoreal-Detail**: v03 (Rinde, Sandboden, Wolken), v04 (Kies, Canyon), v01 (Drache,
Schuppen) sind detailreich, Szenen wie v02/v06/v07 Innenräume sind flach. Mittel pro Frame: Detail-Hotspot 1 Stück (Held-Material).
Kein Filmkorn: Himmel HF-Std 0,6, Wand v02 3,9 (nur Wandfugen), Nachthimmel 3,2.

Fugen/Kanten: Holz-Fugen dunkel (-80 % Luma); **Kantenaufhellung/Abnutzung** nur bei Eisenbahnschiene gelb (helle Kante oben),
Planken (v05_08: ein Rand heller +4-8 L*), Messing; sonst keine Abnutzungsflecken.

## 3. Wasser, Himmel, Wolken

- **Wasser Tag (v05_01 nah)**: Basis sehr hell #cef5fe/#8ad8fc/#4bb5f8 (L 71-94, C 14-43), weiße **Schaumflächen 45 %** als zusammenhängende
  horizontale Bänder, aspect 3-6, keine Konturlinie. Weit (v05_03): Meer #d2eefa, Horizont als scharfe Farbkante ohne Linie.
- **Wasser Sturm (v05_09/18/21)**: tiefes Blau #2951d8/#1c3ac5 (L 33-40, C 81-85), Welle als weiche Wellenkamm-Fläche mit hellem Kamm #3b74ed
  (+10 L), vereinzelte Regenstrichen (weiß, 1-2 px x 20-40 px, ~30°), Gischt weiß unscharf, **keine Ink-Konturen**.
  Gradient oben->unten: #3c49ae -> #7e90dd (Nebel) -> #3563e1 -> #2351d4.
- Wasser Ruhe (v05_03): keine Reflexionen, nur Wellenstriche ΔL ~+8.
- **Himmel Tag** (v04_02): #6383c5 (oben) -> #819cd1 -> #95addc, ΔL +16 zum Horizont, C 40-54. Blau satt (#3975d0 C54) nur wenn Himmel gut sichtbar.
- **Himmel Sonnenuntergang** (v01_10): oben #e7747d (C~46) -> #ff9989 -> #ffad90 -> #ffc28e -> #ffda98 (Horizont); Gradient 8-10 Stops,
  **sehr warm**, Sonnenscheibe + Strahlenkranz (konische Strahlen 2-3 % heller), Wolken lila-unterseitig (#8a64a8 Unterseite, #ffe9c8 Krone).
- **Himmel Nacht** (v01_14): #1f56c2 flach C65 + Mond mit Halo; hellblaue Streifenwolken.
- **Wolken v03_02**: Cumulus als Stroke-Bänder, #d7daeb (Licht, L87) / #9ca9cf (Mitte, L69) / bläulicher Schatten, weiche Kanten (Rise 16-20 px),
  Himmel #5187d4 C45; **keine Ink-Linien**. v04_02: flache pillow-Wolken, 2 Töne (#e6ecf8 / #99add8).
- Sturm v05_05: Wolkenwand #36457f flach (95 %), nur kleine Lichter, Wolkenschicht als große Schattenfläche.

## 4. Schatten / Glanz / Dichte

- **Kontaktschatten**: dunkle weiche Fläche unter Objekt mit Kante 1-2 px weich; Deck v05_08: harter dunkler Schatten #6e4e23 (L36) in
  Figurenform, Kante scharf; Pier v04_18: weiche blaue Schlagschatten (Stangen, Stuhl), Gleisbett v04 dunkel. Wand-/Bodenkontakt (AO) weich im
  Innenraum (v02: Möbelkante zu Boden dunkel 20 %), draußen Schlagschatten gerichtet.
- **Specular**: nur gemalt: Rundung Hocker (flacher Ellipsen-Fleck, ΔL +20), Gold/Messing (Streifen + Punkt), Linse v05_03 (weißer Bogen), Glas
  (diagonale Doppelstreifen 4-6 % Fläche). Kein physikalisch weicher Highlight auf Holz/Stein.
- **Detaildichte** (HF-Std 480p): Kies 22, Burgmauer 20, Deck 18 (nur Fugen), Teppich 8, Boden 7, Wand flach 4, Himmel 0,6, Sturmwasser 3,5.
  Regel: 1 Hotspot hoher Dichte (Held), Rest <=8; Nahtexturen schärfer als ferne.
- **Props**: übertriebene Proportionen: Zeitung riesig (v04_11), Messing-Linse (v05_03) halbbildgroß, Kessel/Schüssel überlebensgroß,
  Drachenköpfe/Jar monumental (v01), Schlüssel/Kiste XL; Griffe/Knäufe 2-3x zu groß; Möbel (Tisch, Schreibtisch) ~0,7x normal Höhe mit großem
  Kopf-Verhältnis zur Figur.

## 5. Komposition

- **Kopfhöhe (Kopfmitte, % der Bildhöhe von oben)**, 25 detektierte Köpfe (heads.json): Median **44 %**, IQR 39-49 %, Spanne 32-61 %.
  Kopfdurchmesser 12-28 % der Bildbreite (Weit 12-16 %, Mittel 21 %, CU 26-28 %). Figuren-x: Median 52 % (Zentrum), CU links/rechts
  verschoben 30-65 %. Hauptfigur sitzt auf Drittel-Linie nur selten: Kopf bei 33-45 % = obere Drittel-Linie, Zentrum horizontal.
- **Horizont**: 20-35 % von oben bei Weitaufnahmen (v05 Meer ~25 %, v03 ~28 %, v04 20-35 %), v01 Sonnenuntergang 60-65 % (Hügel).
  Boden/Wasser füllt 65-80 %. Bei Nachtstraße (v06) Fluchtpunkt ~33 %.
- **Caption-Sicherheitszone**: Wortbox ~565-640 px von 854 = **66-75 %** (Mitte 70 %), Text ~25-30 px hoch; Kopf, Gesicht, Augen
  immer **über 60 %** (kein Gesicht im Streifen 62-78 %); Füße/Boden dürfen darunterliegen, meist Boden-Textur.
  Wichtige Props (Schriftzug, Zeitung) bei 20-55 % oder >78 %.
- **Vordergrundelemente** (Augenzählung ca. 130 Frames): ca. **60 %** der Shots (v05 57 %, v03 77 %, v04 71 %, v01 55 %, v06 60 %,
  v02/v07 ~50 %): Sandsäcke, Reling/Mast, Rails, Schrankkante, Kopf/Schulter im Anschnitt, Kessel. Meist an der unteren oder seitlichen Kante,
  unscharf bei DOF, 15-35 % der Bildfläche.
- Die Kamera ist oft **schräg** (Roll 3-8°, besonders v02, v04, v05) und niedrig; Weit mit Bodenfluchtlinien (Schienen, Gang) Richtung 1/3.

## 6. Vergleich mit altem Skill / Neu

| Thema | Alt (textures.md, outlines.md, SKILL.md) | Neu aus 7 Videos |
|---|---|---|
| Ink-Breite Mittel | ~3 px konstant | **3,0-3,9 px** (Mittel), **1,6-1,9 weit**, **6-9 px CU-Hero-Props** -> abstands-/größenabhängig |
| Ink Farbe | #0b0a0c / #030303 | **eingefärbt**: Braun #000200-#320400 (warm), Marine #00042c / Violett #221439 (Nacht) |
| Fugen/Holz | FWHM 3,6-4,8 | 4,5 px FWHM bestätigt; EW 3,2 |
| Wasser | Basis flach-Gradient, Marks selten | + **Schaum 45 % zusammenhängend** nah; Sturm: tiefes Blau, Kamm +10 L*, Regenstrichen |
| Himmel | Day #59abff...; Golden | neu: **8-10-Stop-Sonnenuntergang** rot-pink -> gold, Sonne + konische Strahlen |
| Wolken | 3 Töne, lavendel Unterseite | bestätigt; Sturmwolken als flache dunkle Wand (95 % #36457f) |
| Specular | nicht erfasst | **gemalte Ellipse/Streifen**, kein Phong |
| Vordergrund | ~1/3 der Shots | **~60 %** der Shots |
| Kopfhöhe | nicht | Median 44 %, IQR 39-49 % |
| Texturhierarchie | gleichmäßig flach | **1 Hotspot** hoher Dichte (Kies, Rinde, Drache), Rest flach |

## 7. Konkrete Änderungen (Zahlen)

**ink.ts** (`widthNear/widthFar`, Farbe):
- `widthNear` 5,1 -> **3,6 px @1080** bei 6 m (EW), `widthFar` 3,3 -> **1,7 px** bei 90 m; Zusatz: Props mit Layer `HERO` und Abstand <2 m
  Breite **x2,5 (7-9 px)**.
- Farbe nicht #030303 sondern pro Pixel `mix(#0a0504, albedo*0.18, 0.5)`: Tag warm #1a0a02, Nacht/blau #060a2e; Opazität 1,0 bei <40 m,
  0,55 ab 90 m (Kern-Luma weit 45-55 % der Fläche).
- Crease-Linien x0,8 beibehalten; **Wasser, Himmel, Horizont, Boden-Raster: kein Ink** (`NOINK`-Layer/Material-Flag).

**paint.ts** (`planksHD`, `stoneHD`, `waterNear/Far`, `cloudHD`, `SKY`):
- Fugen Holz: Gap **4,5 px @1080 (= 2 px/2048-Canvas-Textur je 0,25 m)**, Farbe #320400, Fugentiefe -80 % Luma; ein Rand +6 L* Kantenaufhellung.
- Himmel Sonnenuntergang: 8 Stops `#e7747d, #f98683, #ff9989, #ffad90, #ffc28e, #ffd396, #ffda98` (von oben nach Horizont);
  Sonne + 12 konische Strahlen (α 0,05-0,10).
- Wasser Tag: Schaumbänder **45 % Fläche** weiß #cef5fe, aspect 4, Breite 40-120 px, ohne Linie; Sturm: Basis #2951d8/#1c3ac5, Kamm #3b74ed,
  Regenstrichen 1,5x30 px, 30°, α 0,5.
- Wolken: Krone #d7daeb/#e6ecf8, Mitte #9ca9cf, Rand 16-20 px weich, **keine** Ink-Konturen; Sturm: 1 flache Fläche #36457f.
- Neues Material "painted specular": flache Ellipse ΔL +20, 18 % Fläche (Hocker/Metall), Messing: Punkt + Streifen.
- Hotspot-Texturen: Kies/Schotter (Einzelsteine 6-12 px, ΔL 10-20, 400/m²) und Rinde (vertikale Kamm-Strokes) nur an 1 Prop pro Shot.

**build.ts** (Layout/Props):
- Vordergrund-Elemente in **60 %** der Shots (aktuell ~1/3): 15-35 % Fläche, an Unterkante/Seite, DOF-unscharf.
- Props 1,5-2,5x überdimensioniert (Linse, Schüssel, Zeitung, Hocker 1,3x).
- Kopf der Hauptfigur bei **44 %** Bildhöhe (Bereich 35-50 %), nie in 62-78 % (Caption-Zone).

**world.ts** (Horizont, Kamera):
- Horizont bei **25-33 %** von oben (Kamera-Pitch ~ -8 bis -12°), Roll 3-8° in 40 % der Shots; Boden füllt 65-75 %.
- Boden mit Fluchtlinien (Schienen/Fugen) zur oberen Drittel-Linie; AO/Kontaktschatten dunkel 20-35 %, weiche Kante 1-2 px; Draußen-Schlagschatten
  hart (Kante 1 px).

## 8. Top-5 Verbesserungen

1. **Ink-Breite abstandsabhängig** (3,6 -> 1,7 px, CU-Hero 7-9 px) und **eingefärbte** Linien statt #030303.
2. **Texturen flach + 1 Hotspot** pro Shot (Kies/Rinde/Drache), Holzfugen 4,5 px dunkelbraun mit Kantenaufhellung.
3. **Wasser Schaum 45 %** (Tag) und **Sturmwasser** tiefblau mit Kämmen; **8-Stop-Sonnenuntergang** mit Strahlen; Wolken ohne Ink.
4. **Vordergrund in 60 % der Shots** (Kante, unscharf) und Props überproportional; gemalte Specular statt Phong.
5. **Komposition**: Kopf 44 % (35-50), Horizont 25-33 %, Gesichter nie in der Caption-Zone 62-78 %, Roll 3-8°.
