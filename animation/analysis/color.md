# Farbe, Licht, Grade, Tiefe: 7 Videos gemessen (v01-v07)

Ordner: `analysis/color/` (Skripte `measure.py agg.py sky2.py sharp.py more.py pal_png.py`, Daten `frames_all.csv`, `more.json`, `palettes.json`, Montagen `m_v0N.jpg`, Paletten `palette_<STIMMUNG>.png`, `palettes_overview.png`).
Methode: 20 Frames je Video (Mitte von 20 gleich langen Abschnitten, 140 total, 480x854), Caption-Band (63-78 % Bildhöhe) komplett maskiert. Luma = Rec.709 auf sRGB-codierten Werten (Y'). Dunkelzone = dunkelste 15 % der Pixel mit Y'>=0.06 (Ink ausgeschlossen). Stimmungen von Hand pro Frame zugeordnet (siehe Abschnitt 2); n je Stimmung klein, Werte sind Richtwerte, keine Statistik auf 20 Videos wie der alte Skill.
Grenzen: 20 Stichproben/Video erwischen Crossfades (v01 #5, v02 #9); Sonnen-/Horizontwerte nur dort, wo Himmel sichtbar ist (18 Frames, Horizont von Hand gesetzt); Schärfemaß ist eine Näherung (Abschnitt 6).

## 1. Tonwerte pro Video (Median über 20 Frames)

| Video | Y' mean | Y' median | p2 | p98 | Std | HSV-S | LAB C* p50 | C* p90 | Vignette (Ecke/Mitte, Mittelkarte) |
|---|---|---|---|---|---|---|---|---|---|
| v01 Jar (Tag/Gold/Nacht/Schloss) | 0.42 | 0.43 | 0.12 | 0.89 | 0.19 | 0.45 | 23.7 | 47.9 | 0.71 |
| v02 Job (Büro Leuchtstoff + blaue Nacht) | 0.55 | 0.58 | 0.08 | 0.85 | 0.20 | 0.44 | 29.7 | 61.4 | 0.75 |
| v03 Tree (Schlacht bewölkt/golden) | 0.50 | 0.47 | 0.07 | 0.97 | 0.27 | 0.38 | 18.8 | 36.7 | 0.76 |
| v04 Railroads (Canyon/Tag) | 0.44 | 0.45 | 0.11 | 0.94 | 0.21 | 0.51 | 29.0 | 63.3 | 0.80 |
| v05 Storm Oil (Deck Tag, Sturm-Blau, Kombüse) | 0.40 | 0.32 | 0.04 | 0.99 | 0.26 | 0.63 | 39.9 | 77.6 | 0.67 |
| v06 Pachinko (Neon/Halle) | 0.29 | 0.20 | 0.05 | 0.94 | 0.23 | 0.49 | 23.8 | 43.9 | 0.48 |
| v07 Brain (Glühbirne/Unterwasser) | 0.23 | 0.15 | 0.03 | 0.81 | 0.20 | 0.48 | 9.2 | 28.9 | 0.41 |
| alle 140 Frames | 0.41 | 0.37 | 0.08 | 0.90 | 0.21 | 0.47 | 23.8 | 46.8 | 0.65 |

Lesart: Tag/Gold-Videos (v02/v03/v04) liegen bei Median 0.45-0.58, p2 0.07-0.12 (keine Schwarzflächen). v05 ist das sättigste Video (C* p90 77.6, S .63) wegen Blau-Sturm. v06/v07 sind Nacht/Innen-Videos mit Median 0.15-0.20; v07 hat fast keine Chroma (C* p50 9), weil Braun/Grün-Graublau dominiert.

## 2. Stimmungskatalog (LIGHTS/LOOK-Presets)

Gemessene Werte pro Stimmung (Median über die zugeordneten Frames). Hi = Mittel der hellsten 15 %, Lo = Mittel der dunkelsten 15 % ohne Ink; Hue in Grad, b* aus LAB (positiv = warm, negativ = kalt).

| Stimmung | n Frames (Videos) | Y' mean / med | p2 / p98 | Std | HSV-S | C* p50 / p90 | Hi-Farbe (Licht) | Lo-Farbe (Schatten) | Schwarzpunkt / Weißpunkt | Ecke/Mitte |
|---|---|---|---|---|---|---|---|---|---|---|
| TAG (klar, Meer/Deck/Schiene) | 18 (v01 v04 v05) | .45 / .46 | .06 / .97 | .24 | .51 | 25 / 58 | #d7d8da, b* 0.2 (neutral) | #382232, b* -3 (violett-neutral) | #2c1827 / #e9eaea | .84 |
| BEWOELKT (Schlacht, Tag) | 9 (v03) | .44 / .41 | .10 / .90 | .21 | .37 | 15 / 36 | #c3c7d5, b* -11 (kühl) | #3a2b30, b* -4 | #312025 / #d9dae3 | .73 |
| CANYON (roter Fels, Tag) | 7 (v04) | .48 / .48 | .10 / .95 | .22 | .52 | 30 / 72 | #e5c6ad, b* +19 | #471c21, b* +6 (Bordeaux) | #3d131a / #f5e7db | .75 |
| GOLDEN (Sonnenuntergang) | 14 (v01 v03 v04) | .55 / .59 | .10 / .97 | .29 | .43 | 23 / 44 | #fae9ce, b* +14 (Pfirsich) | #49272b, b* +8 (Weinrot/Violett) | #3c1e24 / #fdf6dc | .82 |
| NACHT_BLAU (Mond/Sturm) | 13 (v01 v05 v02) | .31 / .31 | .10 / .70 | .14 | .70 | 66 / 80 | #7787d8, b* -43 | #19206f, b* -46 | #16185a / #9fa4dd | .73 |
| GLUEHBIRNE (Innen, warm) | 40 (alle) | .33 / .26 | .05 / .87 | .22 | .47 | 20 / 42 | #cdb8a2, b* +15 | #2d1a21, b* +3 | #25131a / #e7d8c6 | .51 |
| NEON (Gasse/Nacht, Schilder) | 11 (v06) | .24 / .18 | .04 / .85 | .20 | .57 | 27 / 44 | #ac959b, b* +4 (rosa) | #161635, b* -20 (Indigo) | #13112c / #d3c6c1 | .38 |
| UNTERWASSER | 3 (v07) | .31 / .34 | .06 / .67 | .18 | .57 | 18 / 27 | #7a9eaf, b* -13 (Teal) | #121a32, b* -20 | #0f152b / #9ab4c7 | .42 |
| BUERO_TAG (Leuchtstoff, hell) | 12 (v02) | .57 / .62 | .09 / .86 | .20 | .38 | 27 / 47 | #d8d4c1, b* -1 | #353c60, b* -23 (Blau!) | #211e30 / #e6ded4 | .91 |

Wichtig: Schatten und Licht haben fast immer **komplementäre Farbtemperatur** (warmes Licht gegen blau-violetten Schatten: Golden Δb* = +14 vs +8 ist weniger dramatisch als es klingt, die Schatten sind weinrot; Büro Δb* = +21 zwischen Licht -1 und Schatten -23). Nur NACHT_BLAU ist monochrom (Licht -43, Schatten -46, Hue 230/234).

### 2.1 Paletten (je 7 Hex, k-means in LAB über alle Pixel der Stimmung ohne Ink/Caption, sortiert dunkel nach hell, Anteil in Klammern)
Die Dateien `palette_<NAME>.png` zeigen Swatches mit Anteil und Messwerten plus 6 Beispielframes. Hinweis: k-means mischt Antialiasing-Kanten in die Mitteltöne, deshalb Akzentfarben (gesättigte Spitzen) separat in 2.2.

- **TAG**: #38242f(Ink/Schatten) #414fa0 (Himmel/Wasser) #774d48 #b85d39 (Holz/Fels warm) #8fa1ce #d89d5a #e2e5e4 (weiß/Karte)
- **BEWOELKT**: #2b202c #4a465d #826149 #6574a5 #be9a70 #96a5cb #e1e1e7
- **CANYON**: #3c2533 #7b2c26 #ce5020 #896572 #f09040 #b89e9c #f3e4d1
- **GOLDEN**: #462229 #764d35 #83587d #ae7e5f #b9b5cb #ecaf81 #f4e5d2
- **NACHT_BLAU**: #0d2b99 #302952 #314dcb #4c508d #917288 #577ae7 #cfc3e3
- **GLUEHBIRNE**: #321f1d #2833a0 #623d31 #986345 #8384a2 #d9a676 #f1dec2
- **NEON**: #1b1f44 #502d26 #323261 #635684 #bc6339 #a491a2 #f1d9bc
- **UNTERWASSER**: #1a192b #2a3149 #2f476a #34637c #477c8c #97aec5 #bdd5e4
- **BUERO_TAG**: #2e2433 #4263b9 #8b7063 #7aa777 #96aad1 #d6bc51 #dfdbde

### 2.2 Akzent- und Sondermarken (von Hand aus den Frames abgelesen / Sky-Messung)
- NEON-Schilder: Magenta ~#e0409a, Cyan ~#30d0e8, Gelb-Orange #ffb030, Boden-Reflex violett #5a3a9a (Nass-Asphalt spiegelt Schilder).
- GLUEHBIRNE Birne: Kern #fff2c8, Hof #d9a676, Raum-Blau im Schatten #2833a0 (v07 Wand grün-grau #2c3a34 / v02 Nacht-Büro blau #1a2a8a).
- UNTERWASSER: Wasserkörper #305673-#3a7083, Lichtstrahl #97aec5, Tiefe #0a1d3e; Figur transluzent blau-weiß #6aa0d0.

## 3. Himmel-Gradient (18 Himmel-Frames, Horizont manuell, Oberkante 0-3 % vs 5-1 % über Horizont)

| Stimmung | Himmel oben | Horizont | Y'-Verhältnis Horizont/oben | Belege |
|---|---|---|---|---|
| TAG klar | #316ac6, #4f8ad1, #6682a9 (tief), blass #9fc6ee | #6da6e9, #cce2e2, #d5e8f9 | 1.2-1.6 (Ø 1.4) | v04_01, v03_02, v05_02, v01_04 |
| BEWOELKT | #7a8bb7 / #777085 | #afbfe3 / #8192be | 0.8-1.3 | v03_00..02 |
| GOLDEN | #9991a6, #6778be, #b8adbc (mauve/violett), oder #ea777d (rot, Sonne im Bild) | #f6cfab, #e7cbab, #f3e4d1, #edc699 (pfirsichblass) | 1.1-1.7 (Ø 1.3) | v01_09/18, v03_11/13/19, v04_18 |
| NACHT_BLAU | #0d3397, #2150bc | #3a5dae, #3f5db3 (nur 1.2-1.9x heller) | 1.2-1.8 | v01_12/13 |

Regel: Oben gesättigt-kühl (Tag: blau S .6-.8; Gold: violett/mauve S .1-.2), Horizont immer heller und entsättigt (Tag: fast weißblau; Gold: pfirsich bis creme #f3e4d1). Goldener Himmel hat keinen orange-roten Verlauf nach oben, sondern Violett -> Peach -> Creme; nur direkt um die Sonne wird er rot-rosa (#ea777d).

Sonnenscheibe (hellste warme Blobs Y'>0.97 im oberen Bild, nur Golden): sichtbar in 4 von 14 Golden-Frames (v01_09 x.68 y.43, v01_14 x.08 y.23, v01_18 x.27 y.26, v01_19 x.20 y.24), Farbe #fff8d8-#fffce6, Fläche 2400-6100 px (= Radius 28-44 px bei 480 breit, 6-9 % Bildbreite). Im Bild y .23-.43 => Sonnen-Elevation relativ zur Kamera etwa +5 bis +15 Grad bei vFOV ~50, Azimut +-25 Grad: also Gegenlicht, bestätigt "backlit low sun".

## 4. Vignette, Bloom, Haze

**Vignette** (Mittel der auf Frame-Mittel normierten Helligkeitskarten, Ecken 12x12 % vs Mitte 24x48 %):

| Stimmung | Ecke/Mitte | Seitenmitte/Mitte | oben/Mitte | unten/Mitte |
|---|---|---|---|---|
| BUERO_TAG | .91 | .99 | 1.07 | .68 |
| TAG | .84 | .88 | .88 | .77 |
| GOLDEN | .82 | 1.10 | 1.09 | .49 |
| CANYON | .75 | .95 | .78 | .87 |
| BEWOELKT | .73 | .95 | 1.06 | .48 |
| NACHT_BLAU | .71 | .93 | .75 | .91 |
| GLUEHBIRNE | .51 | .63 | .71 | .58 |
| UNTERWASSER | .42 | .99 | .63 | .31 |
| NEON | .38 | .56 | .39 | .39 |

Unten/Mitte < 1 in Golden/Bewölkt kommt vor allem von dunklem Boden/Vordergrund, nicht von Vignette. Echte Linsenvignette (Ecken dunkler als Seiten) ist zwischen 0.9 (Tag) und 0.4 (Neon) gestaffelt: je dunkler die Szene, desto stärker. Innenlicht um einen Lichtpunkt (v07 Birne oben Mitte) erzeugt zusätzlich einen Lichtkegel, kein reines Randabdunkeln.

**Bloom/Glow** (hellster kompakter Blob Y'>0.88, S>0.12, Fläche 25-4000 px; Luma Ring 1-2.5 r vs Ring 4-6 r; "Überschuss" = mid - far):

| Stimmung | Blob-Fläche px | Luma Kante | Ring 1-2.5r | Ring 4-6r | Überschuss |
|---|---|---|---|---|---|
| NEON | 550 | .78 | .65 | .40 | **+0.20** |
| NACHT_BLAU (Mond/Lampe) | 370 | .84 | .55 | .39 | **+0.16** |
| GLUEHBIRNE | 870 | .72 | .62 | .42 | **+0.13** |
| GOLDEN (Sonne) | 2060 | .80 | .75 | .65 | +0.10 |
| TAG / BEWOELKT / CANYON | - | - | - | - | 0 bis +0.04 (kein Glow) |

Pro Video (Median Überschuss): v07 0.27, v06 0.14, v04 0.08, v03 0.06, v02 0.05, v01 0.04, v05 0.02. Halo-Breite etwa 1.5-2.5x Blobradius (Birne r ~16 px bei 480 breit => Halo ~40 px = 8 % Bildbreite, bei 1080 ~90 px). Tag/Wolken/weiße Karten blühen nicht. Glühbirnen/Neon sind die einzigen Stimmungen mit sichtbarem Bloom, Sonne ein mittlerer.

**Haze/Nebel** (Band direkt unter dem Horizont, p5-Luma relativ zur Himmelsluma am Horizont; 17 Frames):
- Fernes Band (1-10 % unter Horizont): p5 = 0.34 (Tag) / 0.33 (Gold) / 0.43 (Nacht) des Horizont-Himmels, Median 0.66 / 0.83 / 0.87. D. h. Dunkelstes in der Ferne liegt bei ~1/3 der Horizonthelligkeit (alter Skill: 0.15 gemessen, "lifted 15 %"), Medianton ist 70-90 % der Horizonthelligkeit: starke Fernaufhellung, v. a. Golden und Nacht.
- Nahband (unterste 20 %): p5 0.35 / 0.27 / 0.41, Median 0.68 / 0.39 / 0.88. Tag verändert sich also kaum, Gold wird nach vorne deutlich dunkler (Median 0.83 -> 0.39): Gold braucht Distanz-Verlauf, Tag nicht.
- Sättigung: Oberes Drittel vs unteres Drittel HSV-S: Tag .50 vs .62, Gold .36 vs .49, BEWOELKT .32 vs .40, Nacht .75 vs .78. Oben ist 15-25 % weniger gesättigt (Luftperspektive).

## 5. Farbtemperatur Licht vs. Schatten (Auszug)
Siehe Tabelle 2. Zusätzliche Regeln:
- Tag: Licht neutral-weiß (b* 0), Schatten violett-neutral (a* +15, b* -3), nicht grau, nicht braun.
- Büro Leuchtstoff: Licht neutral-hell, Schatten stark blau (b* -23) = typisch blau-Fill von Fenster/Himmel.
- Golden/Canyon: Schatten rotviolett bis Bordeaux (#49272b / #471c21), nicht braun-oliv.
- Glühbirne: Licht warm (Hi b* +15), Raumschatten fast neutral-dunkel (#2d1a21), aber Hintergrundfläche kühl-blau (Nacht-Büro #2833a0): Warm/Kalt-Trennung läuft über Entfernung zur Lichtquelle.
- Nacht/Neon/Unterwasser: Hi und Lo teilen dieselbe Hue-Familie (Blau 230°, Indigo 240°, Teal 200°); der Kontrast entsteht über Helligkeit, nicht über Temperatur.

## 6. Tiefenunschärfe (Schärfemaß: p98 des Sobel-Gradienten / p97-p3-Luma-Spanne je Region, Ink-Pixel inklusive)

Median je Video, Region: oben / Mitte / unten, dazu Zentrum und Randstreifen, Anteil Frames mit min(oben, unten, Rand)/Zentrum < 0.6:

| Video | oben | mitte | unten | Zentrum | Anteil DOF-Frames | auffällig |
|---|---|---|---|---|---|---|
| v01 | .21 | .24 | .23 | .26 | 25 % | Wide-Shots scharf |
| v02 | .25 | .34 | .27 | .35 | 50 % | v02_16-18 Hintergrund fast leer (oben/Zentrum .07-.24) |
| v03 | .19 | .27 | .22 | .29 | 80 % | Schlacht: glatter Himmel oben macht Verhältnis klein |
| v04 | .20 | .27 | .27 | .28 | 40 % | v04_01 Brückenhintergrund weich (.12) |
| v05 | .25 | .34 | .22 | .37 | 70 % | v05_08/12 Sturm: Fernbereich weich (.08-.11) |
| v06 | .24 | .26 | .14 | .26 | 65 % | Gasse: Boden unten extrem weich (.002 in NEON) |
| v07 | .15 | .20 | .30 | .26 | 65 % | Birne/Hintergrund immer weich (oben/Zentrum .13-.27), Nahfokus-Kleinteile unten scharf |

Interpretation (mit Vorsicht, glatte Himmelsflächen drücken das Maß): In ~45-50 % aller Frames (Schwelle 0.5) ist mindestens ein Randbereich weicher als das Zentrum; stärkster Effekt Nacht (NEON: unten/Zentrum 0.002-0.25, NACHT_BLAU: unten .15 vs Zentrum .27). Tag-Frames (TAG, BUERO_TAG, CANYON) haben Verhältnis 0.7-0.9, also fast keine Tiefenunschärfe: Tag bleibt scharf (konsistent mit altem depth.md "DOF an ~1/3 der Zeit, Weitwinkel scharf"). Neu: In Nacht/Neon/Innen mit Birne ist der Hintergrund fast immer weich (Bokeh der Lichter), nicht nur bei CU.

## 7. Vergleich mit altem Skill (grade.md, lighting.md, depth.md, SKILL.md "Final look values")

| Größe | Alt (20 Videos) | Neu (7 Videos) | Abweichung / Aktion |
|---|---|---|---|
| Tag-Median Y' | 0.571 | TAG .46, BUERO_TAG .62, CANYON .48 | Tag nicht pauschal 0.57: Meer/Himmel-Frames mit viel Blau/Ink sind niedriger. Unser Tag-Ziel 0.50-0.55 ok. |
| Golden-Median | 0.516 | .59 (p98 .97) | Neues Golden etwas heller, mehr Crème-Highlights (Weißpunkt #fdf6dc) |
| Nacht-Median | 0.243 | NACHT_BLAU .31, NEON .18, GLUEHBIRNE .26, UNTERW. .34 | Nacht-Blau-Sturm ist heller und mit 0.70 p98 gedeckelt, kein Weiß; Neon/Birne dunkler mit Highlights bis 0.85-0.87 |
| Schwarzpunkt | (35,19,20) warm | #2c1827 = (44,24,39) Tag, #3c1e24 Gold; Nacht #16185a (22,24,90) | Bestätigt: warm/violett gehoben im Tag, blaue Hebung in Nacht (nicht B=13 wie unsere (2,0,13)) |
| Weißpunkt | (254,251,246) | Tag #e9eaea, Gold #fdf6dc, Nacht #9fa4dd | Nacht hat KEIN Weiß, Weißpunkt = Mittelblau (p98 0.70) |
| LAB C* Tag p50/p90 | 33.8 / 54.9 | TAG 25 / 58, CANYON 30 / 72, BEWOELKT 15 / 36 | Bei klarem Himmel gleich (p90 55-58); Canyon deutlich übersättigt (72), Bewölkt entsättigt (36) |
| Vignette Tag/Gold/Nacht/Innen | .856 / .754 / .461 / .671 | .84 / .82 / .73 (Mond) .38 (Neon) / .51 (Birne) .91 (Büro) | Passt für Tag/Birne. Nacht mit Mond ist weniger vignettiert als alt (.73 statt .46), Neon stärker (.38) |
| Himmel Tag | oben #5e93d9, Horizont #9fb6e6, 1.28x | oben #316ac6-#4f8ad1 (tiefer), Horizont #6da6e9-#d5e8f9 (heller), Ø 1.4x | Neues Ziel: tieferes Blau oben, hellerer entsättigter Horizont: oben #3d78cf, Horizont #cfe3f5 |
| Himmel Gold | oben #9a7e7f, Horizont #ffd18a, 1.55x | oben #9991a6 / #6778be (violett/blau-mauve), Horizont #f6cfab / #f3e4d1 (blasser, weniger gelb), 1.3-1.7x | Horizont creme-pfirsich (#f3e4d1) statt gelb-orange #ffd18a; oben bläulicher möglich |
| Sonnenstand Gold | Gegenlicht az 0-40, el 3-15 | Sonne in 4/14 Frames sichtbar, Elevation relativ Kamera ~5-15°, Azimut +-25° | bestätigt; Scheibe #fffce6, Radius 6-9 % Bildbreite |
| Fog | 25->300 m (Tag), Horizont-Farbe | Ferne p5 bei 0.33-0.40 des Horizonts (Tag und Gold), alt 0.15 | Fog darf ein Drittel Luma-Heben in die Ferne bringen (alt: 15 %), v. a. Golden/Nacht |
| Bloom | nur HDR-Emissive, thr 1.0, int .5 | Überschuss Neon .20, Mond/Lampe .16, Birne .13, Sonne .10, Tag 0 | bestätigt; Intensität pro Preset staffeln (s. unten), Tag aus |
| DOF | an ~1/3 der Zeit, cInf 10-16 px @1080 | ~45 % Frames mit weichem Rand; Tag ~15-20 %, Nacht/Neon/Birne 60-90 % | Neu: preset-abhängig: Nacht-Presets haben immer weichen Hintergrund (cInf ~9-12 auch bei MS) |
| Schatten-Farbe | violett, nie braun | bestätigt: TAG Lo #382232, GOLD #49272b, CANYON #471c21 (Bordeaux), BUERO blau #353c60 | Neu: Büro-Preset mit kobaltblauem Fill |

## 8. Neue / angepasste Presets für `lights.ts` und `grade.ts`

Alle Werte sind Startwerte aus Messung; `lit/shade/lift` sind lineare Multiplikatoren im Format des Day-Presets aus SKILL.md (lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11]) und wurden über das Verhältnis der gemessenen Hi/Lo-Farbe zum Tag-Preset skaliert, dann von Hand geglättet. Nach dem ersten Render per Kalibrierschleife (lighting.md 9.8) auf die Zielhex-Werte (Hi/Lo/Schwarzpunkt) nachziehen. Sonne: az = Winkel um die Blickachse (0 = aus Bild-Richtung, backlit; 180 = hinter der Kamera), el = Erhebung über Horizont.

```ts
// lights.ts Ergänzungen (Camera-relative Sonne, pro Shot eingefroren)
day:        { sun:{az:75, el:48}, lit:[1.58,1.50,1.33], shade:[.30,.29,.36], lift:[.05,.06,.11],
              sky:{top:'#3d78cf', horizon:'#cfe3f5'}, fog:{color:'#cfe3f5', near:25, far:300, haze:.15}, uSat:1.08 },
overcast:   { sun:{az:90, el:62}, lit:[1.27,1.25,1.26], shade:[.32,.45,.38], lift:[.05,.03,.04],
              sky:{top:'#7a8bb7', horizon:'#afbfe3'}, fog:{color:'#a8b4d0', near:15, far:200, haze:.30}, uSat:.80 },   // v03 Schlacht
canyon:     { sun:{az:60, el:35}, lit:[1.82,1.30,.85], shade:[.50,.22,.20], lift:[.06,.01,.02],
              sky:{top:'#4f8ad1', horizon:'#d5e8f9'}, fog:{color:'#e8b896', near:30, far:260, haze:.20}, uSat:1.20 },  // roter Fels: C* p90 72
golden:     { sun:{az:10, el:8}, lit:[2.20,1.77,1.17], shade:[.50,.34,.42 /*violett, nie braun*/], lift:[.07,.02,.05],
              sky:{top:'#8a82b4', horizon:'#f3e4d1'}, sunDisc:{color:'#fffce6', radius:.07}, fog:{color:'#f6cfab', near:20, far:360, haze:.33}, uSat:1.0 },
stormNight: { sun:{az:-50, el:40 /*Mond oben links*/}, lit:[.43,.53,1.30], shade:[.08,.25,1.44], lift:[.01,.01,.15],
              sky:{top:'#0d3397', horizon:'#3f5db3'}, fog:{color:'#3a4fb0', near:10, far:150, haze:.35}, uSat:1.30 },   // C* p50 66
bulb:       { sun:null, key:{type:'point', pos:'above-head', color:'#fff2c8', int:6}, lit:[1.42,1.05,.69], shade:[.19,.16,.14],
              lift:[.02,.01,.025 /*Raum-Blau #2833a0 als Fill*/], fill:{color:'#2833a0', int:.25}, sky:null, fog:{color:'#1a1420', near:5, far:60, haze:.25}, uSat:.95 },
neon:       { sun:null, keys:[{color:'#e0409a'},{color:'#30d0e8'},{color:'#ffb030'}], lit:[.97,.66,.63], shade:[.08,.11,.41], lift:[.005,.005,.04],
              wetFloorReflect:.6, sky:{top:'#10234e', horizon:'#4e4772'}, fog:{color:'#1b1f44', near:8, far:90, haze:.30}, uSat:1.10 },
underwater: { sun:{az:0, el:80 /*Strahlen von oben*/}, lit:[.45,.75,.82], shade:[.08,.16,.36], lift:[.003,.006,.03],
              sky:{top:'#97aec5', horizon:'#34637c'}, fog:{color:'#305673', near:3, far:40, haze:.60}, caustics:true, uSat:.95 },
office:     { sun:null, key:{type:'ceiling-flat', color:'#f4f0e0', int:1.6}, lit:[1.6,1.44,1.02], shade:[.27,.45,.80 /*kobalt-Fill*/], lift:[.017,.014,.038],
              fog:{color:'#e6ded4', near:20, far:120, haze:.08}, uSat:.95 },
```

```ts
// grade.ts (Look pro Preset: lift/gamma/gain als sRGB-Ziele, vignette = Ecke/Mitte, bloom = thr/int/radius)
day:        { blackPt:'#2c1827', whitePt:'#e9eaea', sat:1.08, vignette:.84, bloom:{thr:1.0, int:.00} },
overcast:   { blackPt:'#312025', whitePt:'#d9dae3', sat:.80, vignette:.73, bloom:{thr:1.0, int:.00} },
canyon:     { blackPt:'#3d131a', whitePt:'#f5e7db', sat:1.20, vignette:.75, bloom:{thr:1.0, int:.00} },
golden:     { blackPt:'#3c1e24', whitePt:'#fdf6dc', sat:1.00, vignette:.82, bloom:{thr:1.0, int:.45, radius:.7} },   // Sonnenscheibe
stormNight: { blackPt:'#16185a', whitePt:'#9fa4dd', sat:1.30, vignette:.73, bloom:{thr:.90, int:.55, radius:.6} },    // p98 nur 0.70: Weiß capped
bulb:       { blackPt:'#25131a', whitePt:'#e7d8c6', sat:.95, vignette:.51, bloom:{thr:.85, int:.60, radius:.8} },     // Halo ~8 % Breite
neon:       { blackPt:'#13112c', whitePt:'#d3c6c1', sat:1.10, vignette:.38, bloom:{thr:.80, int:.80, radius:.9} },
underwater: { blackPt:'#0f152b', whitePt:'#9ab4c7', sat:.95, vignette:.42, bloom:{thr:.9, int:.30, radius:.8} },
office:     { blackPt:'#211e30', whitePt:'#e6ded4', sat:.95, vignette:.91, bloom:{thr:1.0, int:.00} },
// DOF-Faustregel (cInf bei 1080): Tag 0-8 (außer CU 12-14), bulb/neon/stormNight/underwater 9-12 auch MS, Hintergrundlichter als Bokeh
```

Neue Presets gegenüber altem Skill: overcast, canyon, stormNight (Blau-Sturm-Nacht mit hoher Sättigung C* 66), bulb (Innenraum), neon, underwater, office. Alt hatte nur day/golden (+ Nacht nur in grade.md).

## 9. Neu gegenüber altem Skill
1. **Nacht ist nicht "dunkel", sondern farbig**: NACHT_BLAU hat Median Y' .31, C* p50 66, p98 nur .70 (kein Weiß). Schwarzpunkt blau #16185a (nicht Null).
2. **Preset-Familie nach Lichtquelle**: Innenräume (Birne .33, Neon .24, Büro .57) haben je eigene Vignette (.51 / .38 / .91) und Bloom (.13 / .20 / 0).
3. **Büro-Fill kobaltblau**: Schatten b* -23 neben neutralem Licht, neue Temperatur-Regel (Warm/Kalt über Lichtquelle, nicht über Himmel).
4. **Canyon/rote Wüste**: C* p90 72, Schatten Bordeaux #471c21, Licht #e5c6ad: stärkstes Sättigungs-Setup, kein Bloom, hohe uSat 1.2.
5. **Golden-Horizont creme #f3e4d1 statt gelb-orange**, oben violett/mauve, Sonnenscheibe #fffce6, 6-9 % Bildbreite, in ~30 % der Golden-Frames im Bild.
6. **Haze weniger extrem als alt gemessen** (Ferne p5 = 0.33-0.40 des Horizonts statt 0.15), aber Golden zeigt starken Nah/Fern-Gradient (Median 0.83 -> 0.39).
7. **DOF ist stimmungsabhängig**: Tag/Büro/Canyon fast scharf (Verhältnis 0.7-0.9), Nacht/Neon/Birne/Unterwasser immer weicher Hintergrund.

## 10. Top-5 Verbesserungen für unsere Pipeline
1. **`lights.ts`: Presets `stormNight`, `bulb`, `neon`, `office`, `canyon`, `overcast`, `underwater` anlegen** (Werte Abschnitt 8) und Story-Beats auf Stimmung statt nur day/golden mappen.
2. **`grade.ts`: Schwarz-/Weißpunkt pro Preset** (nie reines Schwarz; Nacht blau #16185a, Tag #2c1827, Gold #3c1e24; Nacht-Weiß auf #9fa4dd cappen).
3. **Schattenfarbe pro Preset erzwingen**: Tag violett-neutral, Gold weinrot, Canyon bordeaux, Büro kobalt, Nacht monochrom blau; nie Grau/Braun.
4. **Bloom/Vignette stimmungsabhängig**: Bloom 0 (Tag), .45 (Gold), .55-.80 (Nacht/Birne/Neon); Vignette .84/.82/.73/.51/.38/.91 je Preset.
5. **DOF-Tabelle pro Preset** (Tag scharf, Nacht/Birne/Neon Hintergrund-Bokeh mit weichen Lichtscheiben) und Himmel-Gradient mit entsättigtem hellem Horizont (Tag #cfe3f5, Gold #f3e4d1).
