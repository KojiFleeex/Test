# Effekte, 2D-Overlays, Infografiken, Text im Bild (v01-v07)

Ordner mit Belegen: `analysis/effects/` (`sheets/` = alle Videos in 0,5-s-Schritten mit Zeitstempel, `strips/` = 30-fps-Streifen
einzelner Effekte, Label `fN` = Frame-Offset, `crops/` = 50 Einzelframes pro Effekt, `strip.py`, `crops.py`, `mk.py` = Skripte).

## 0. Methode und Grenzen (ehrlich)
- Transkripte (`analysis/transcripts/`) waren leer, deshalb kommen die Wortbezuege aus den eingebrannten Captions (Wort steht im Sheet-Bild).
- Alle Videos in 0,5-s-Schritten durchgesehen (`sheets/vN_k.jpg`, 8x5 Bilder je 20 s). Fuer ~20 Schluesseleffekte zusaetzlich 30-fps-Streifen
  (jedes 2. Frame, bei Splash/Sparks) -> Dauer in Frames dort **gemessen**; alle anderen Dauern sind aus dem 0,5-s-Raster **geschaetzt** (+-8 Frames) und mit `~` markiert.
- Hex-Werte: mit `*` = k-means auf dem Frame gemessen, mit `~` = nach Augenmass geschaetzt. Pixelgroessen beziehen sich auf 480x854.
- Zeitstempel in s; 1 Frame = 33,3 ms.

## 1. Kernbefund in 8 Zahlen
1. **Effekt-Dichte**: ~1 Effekt-Ereignis alle 2-3 s. Pro Video ca. 22-35 katalogisierte Ereignisse (v01 ~26, v02 ~28, v03 ~34, v04 ~32, v05 ~30, v06 ~22, v07 ~28; Zaehlung aus Sheets, +-3).
2. **Jedes Video endet auf einem Payoff-Effekt**: v01 Erdbebenspalte + Strata-Infografik (61,5-65 s), v04 Riesenexplosion (64,3 s), v05 Cartoon-Explosion (63,3 s), v03 Wutdampf (65,5 s), v07 Ideen-Karte, v06 Schild "NONE".
3. **Dissolve/Ghost-Crossfade** statt Hartschnitt in allen 7 Videos, 3-6 je Video, **~8 Frames** (v01 33,0 s gemessen: f2 -> f10), lineare Alpha, die Kamerabewegung beider Shots laeuft waehrend des Blends weiter.
4. **Schweisstropfen + Speedlines** zur Schreck-/Stress-Pointe (v01 5,0 s, v02 1,5 s, v03 58-60 s, v05 13,5 s, v07 34,5 s). Speedlines **10 Frames**, Tropfen haelt laenger.
5. **Text im Bild ist diegetisch** (Schild, Zeitung, Kalender, Handy-UI, Wegweiser, Reklame), nie als 2D-Titel, ausser v07 (`HYPNAGOGIA`, 28 Frames) und das Diagramm. 6 von 7 Videos haben mindestens 3 Text-Props.
6. **Zwei Explosions-Stile**: v05 flaches, ink-umrandetes 2D-Cartoon (Wolke + Zackenstern + Feuerball), v04 volumetrisch/pseudo-realistisch (Weissblitz 3 Frames, dann Pilzwolke). Beide **ueber** der 3D-Szene, nicht darin gerendert.
7. **Zustandseffekte am Charakter** (Wut = violette Fuellung + Dampfwolken, X-Ray-Koerper mit Gehirn und Nervenlinie, Kopf-Risse + Scherben) sind 2D-Animation auf der Figurenkarte, nicht Partikel.
8. **Licht**: Sunbeam-/God-Ray-Baender (v02 gelb diagonal, v04 weisse Strahlen, v05 3 Lichtbalken #adaffa*, v07 Lampenkegel), Glow-Halos um Lampen/Fenster/Neon. Meist additiv, weich, 25-60 % Alpha.

## 2. Katalog je Video
Spalten: t = Start (s), Dauer in Frames, Aufbau (S = 2D-Sprite/Karte im 3D-Raum, O = Screen-Overlay, G = 3D-Geometrie/Shader, P = Post), Outline (ja/nein), Wort = gesprochenes/gebranntes Wort zum Zeitpunkt.

### v01 Jar (Empire-Warnung)
| t | Effekt | Dauer | Aufbau | Farben / Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| 0,0-0,5 / 1,0-2,0 | Feuerschale-Glow + Drachenmaul-Glanz (warme Bloom-Scheibe) | ~60 | G + P Bloom | Flamme #ffd24a~, Glow #ffb040~ | Flackern, ohne Outline | "a dragon's" |
| 2,5; 29,5; 33,0; 37,0; 61,5 | Ghost-Dissolve zwischen Orten | 8 (gemessen 33,0) | P/Compositing, 2 Shots ueberlagert | - | linear 0->1 ueber f2-f10 | "the emperor,", "So he", "one", "He ran", "earthquake" |
| **5,0** | **Schweisstropfen + Speedlines** | Speedlines 10 (gemessen), Tropfen >12 | Tropfen = S an Kopf (mitbewegt); Lines = O | Tropfen hellblau #bfe3f5~ + Ink; Lines weiss ~#ffffff, 1-3 px | Lines: alle 1-2 Frames neu wuerfeln, radial von aussen nach innen, laenger an Bildraendern; Tropfen rutscht ~25 px/10 Frames | "run." |
| 20,5 | Ripple-Ringe im Weinbecher (Draufsicht) | ~45 | S/G, duenne Ringe | Rot #7a1c24~, Ringe heller | konzentrisch expandierend | "ripple" |
| 28,5 | Staubwolke hinter Jar (3 weiche Puffs) | ~25 | S, soft | #efe3c4~, 30-50 % Alpha, keine Outline | Scale 0.4->1.2, Fade | "jar" |
| 30,0-31,5 | Sonnenuntergang mit radialen Strahlen (gemalt) | 45 | G/Hintergrund-Mesh | #ffe6a0~ auf Rosa #f08a70~ | langsames Pulsieren | "dragged it" |
| **33,0-37,0** | **ZZZ** (3-4 Z, absteigende Groesse) steigen vom Kopf | ~120, Zyklus ~30 | S Karte | Z dunkelgrau #4a4a6a~ mit Ink, Hintergrund blau | je Z driftet nach oben-links ~40 px, +-10 deg Rotation, Fade am Ende, Z's gestaffelt ~8 Frames | "one night" |
| 36,0 | Fledermaeuse (Sprite) | 20 | S | schwarz | flattern | "all eight" |
| 39,0-40,0 | Schweiss + Gitterlicht | 30 | S | #bfe3f5~ | wie oben | "get out" |
| **46,7-48,0** | **Rauchsaeule + Trümmerteile** | ~40, Rauch bleibt bis 48,5 | S Karten (Rauch) + Partikel | Rauch #fcb783*/#eb9967* (vom Sonnenlicht getoent), Brocken dunkel #643234* | Saeule waechst 0->hoch in 20 Frames, Brocken ballistisch | "was a pile of rubble" |
| 48,0-52,5 | Lampen-Flares im Inneren (weisse Scheiben mit weichem Halo) | 120 | G + P Bloom | #fff6d8~ | stehend, leichtes Pulsieren | "pendulum" |
| 58,5-59,0 | Staub-/Felspuff am Berg | ~20 | S | #c9a07a~ | Puff + 4 Brocken | "a nudge" |
| **61,5-62,0** | **Erdbebenriss + Staubringe + Dissolve** | Staub ~8-20, Riss bleibt | S (Staub), G/Decal (Riss), Dissolve | Riss innen #fddfbd*, mittig #faad90*, aussen #e67c70*, schwarze Ink-Raender | 6 Staubpuffs im Kreis f2-f10, Riss wandert nach vorn (Decal-UV-Scroll) | "biggest earthquake" |
| **62,0-65,0** | **Strata-Infografik (Querschnitt)**: Schichten, Hohlraum, glühender Riss | 87 | G (gemalte Schichtkarte) + Glow | Orange/Cremeweiss/Tuerkis/Violett #5d3b69*, Riss gluehend | statisch, Kamera schwenkt abwaerts | "underneath", "them." |

### v02 Job in Japan
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| **0,0-1,0** | **Hammer auf FIRE-Knopf**: Ink-Strahlenkranz (6-8 spitze Linien) + roter Glow | f12-f14 ~6 (gemessen) | S/O | Linien #1a1a2a~, Glow #ff3a2a~ | Linien pop f12, 4-6 Frames Halt, Kamera-Ruck | "fired" |
| 0-1,0 | "FIRE EMPLOYEE" Knopfschild (Text-Prop) | - | G Textur | Orange #f2a21a~ auf dunkelgrau, Hazard-Streifen | - | "impossible" |
| 1,0-1,5 | Figur schnellt hoch: 3 Vertikal-Speedlines unter dem Stuhl | ~6 | S | #ffffff~ | - | "fired" |
| 1,5; 17,5-19,5 | Schweisstropfen | ~20 | S | #bfe3f5~ | | "Japan," |
| 6,5-7,5 | Tuerschild **CAREER DEVELOPMENT ROOM** + japanische Zeile, mit Klebeband-Ecken | 40 | G Textur | Blau/Rot Text, Weiss #f4f4f0~ | Aufschwingen mit Tuer | "tiny room" |
| 10,5-12,5; 33,5-35,5 | **Sunbeam** gelbes diagonales Lichtband an gruener Wand | 60-90 | G/Additive Karte, Alpha~0.35 | #d5c33e* auf Wand #76ad7b* | statisch | "with feet up" |
| 9,5 | Uhr-Close-up (Ticken) | 30 | G | Rot #d0302a~ | Zeiger tickt 1 Schritt/Frame-Gruppe | "ticking" |
| 17,5-19,5 | Handy-Screen "+$4,850" | 50 | O (Screen auf 3D-Handy) | Bank-UI #1a73e8~, weiss | Fade-in 6 Frames | "getting paid" |
| **24,3-25,8** | **Mail-App "Inbox (0)" + Spinnweb-Briefkasten + "No new mail"** | 45 | O Vollbild-UI | iOS-Look, Blau #3b82f6~, Spinnwebe Ink | Handy fuellt Bild | "no new emails" |
| 28,5-29,5 | Dissolve -> Abreisskalender **NOV FRI 18** | 15 | G Prop mit Textur | Rot-Kopf #e0443a~, Zahl #1a1a1a | Zahl gross, Papier | "Friday," |
| 36,5-39,5 | Nacht-Hochhaus, warmes Fenster-Glow | 90 | G + P Bloom | #ffcf6b~ | statisch | "happier" |
| 49,5-58 | Blaue Nacht-Grade + Lampenkegel | 270 | P Grade + Lichtkarte | #1e3fd0~ / warm #ffd9a0~ | - | "Japanese law" |
| 50,5-51,5 | **FIRE-Alarm + Padlock "LABOR LAW"** blinkende rote Lampe | 40 | G | #e03020~ | Blinken 4 Frames an/aus | "almost impossible" |
| 54,0-55,5 | Anschlagtafel mit Slot-Labels (A/C, LUNCH, WI-FI...) | 45 | G Textur | | Zoom | "miserable" |
| 58,0-58,5 | roter Alarmpunkt ueber Kopf | 15 | S | #ff3030~ | Pop | "wait" |
| 4,5; 13,5; 19,0; 28,5; 45,0; 26,0; 31,0 | Dissolves | je ~8 | P | | | |

### v03 WWI-Baum
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| **0,3-1,3** | **Axt-Splitter** 10-20 Holzchips | ~50 (gemessen f12-f22+) | S/G-Quads | #d9a76a~ / #8a5a3a~ hell/dunkel, Ink-Kante ja | ballistisch, Drehung, f12 Burst | "He cut down" |
| 1,5-2,0 | Splash der Baumkrone im Schlamm | ~25 | S Ringe | Schlamm #6a4a3a~, Ring heller | Ring expandiert | "a fake tree" |
| 6,0-7,5 | Zigarettenrauch/Dampf | ~45 | S | #e8e8e8~ 30 % | | |
| **11,2-12,3** | **Kopf-Treffer**: Muendungsblitz-Funke (gelb, zieht 8 Frames von links nach rechts, f6-f14), **Risse in Ink** auf Kopf (f14-16), **Scherben** 8-10 + **weisser Schockring** (f18-22) | ~24 (gemessen) | S Karte (Risse/Ringe), Scherben = S je Stueck | Funke #ffd86a~, Risse #1a1a2a, Scherben Hautton #f5deb3~ | Ring Scale 0.2->1.6, Alpha 0.8->0 in 6 Frames; Scherben fliegen mit Drehung | "gets shot." |
| 12,5-19,5 | Nacht: Mond-Glow, Laternen-Halos (orange), Nebelschwaden | 200 | G + P | Mond #fff5d0~, Laterne #ffa030~ | | |
| **20,5-23,0** | Ink-Risse in Rinde (gezeichnete Riss-Linie) | 60 | G Textur | schwarz #1a1a2a~ | statisch | "every crack" |
| 25,0-26,0 | Dampf aus Tasse (2 Wellenlinien) | 30 | S | weiss | | "nobody notices" |
| 26,5-27,5 | **Fenster im Bild**: Periskop-Rahmen mit Miniszene | 30 | G + Render-Target | Metall #5a6a7a~ | | "a thing." |
| **29,0-31,0 + 53,0-57,0** | **Cutaway/Querschnitt** unter Erde mit Boden-Strata + Bunker innen (orange #f0a040~) | 60 + 120 | G (Clip-Plane/Box-Schnitt) | Erde #c88a3a~, Risse-Netz-Muster | Kamera faehrt vor dem Schnitt | "20 feet underground" |
| 33,5 | roter Treffer-Spritzer + X-Augen | ~12 | S | #d03030~ | Pop | "So" |
| **41,5-42,0** | **Scharfschuetze: Augen-Glint (4-Zack-Stern), Ink-Risse am Helm (Zickzack-Linien), Bruchstuecke fliegen + Huelse** | 24 (gemessen f14-f22 Risse wachsen) | S + G | Augen #6fd8ff~, Risse #1a1a2a mit weissem Blitz | Risse wachsen Segment fuer Segment 2 Frames pro Segment | "puts 20 rounds" |
| 42,5-43,5 | Kugelflug: Hintergrund-Speedstreaks + Messing-Geschoss | 30 | P Motion-Blur + G | Gold #d9a030~ | Linien in Flugrichtung | "across" |
| 43,5-45,0 | Holz-Splitter-Burst (~30) am Stamm | 40 | S | #e8b878~ | | "flies everywhere" |
| 49,0-49,5 | Einschussloch mit verbrannten Raendern | 20 | G Decal | #3a2a20~, Rand #e0a030~ | | "under bark" |
| **58,5-59,5** | **Schweiss** (gross -> klein) | 30 | S | #bfe3f5~ | | "sits on top" |
| **61,5-62,0** | **Fernglas-/Lupenkreis**: Kreisfenster mit welligem Goldrand, Szene darin gezoomt | ~12 | O (Maske) | Gold #c8a060~ Rand | Scale 0.3->1 in 6 Frames | "tiny holes" |
| **65,5-66,0** | **Wutdampf**: 2 Wolken je Seite, weiss | ~35 | S | #f7f7f2~ + #4b3c47 Ink | Pop 0->1.2->1 in 6 Frames, dann Wobble | "attack." |

### v04 Railroad
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| 0,0-1,5 | Lok-Scheinwerfer-Glow + schwarzer Rauchschweif | 45 | S + G | Rauch #2b2b35~ | | "He sawed" |
| 1,0 | Saege-Funke (Stern) | 5 | S | #fff4c0~ | | "gaps" |
| 10,0 | **Radial-/Zoom-Blur** beim Einflug in Halle | ~10 | P | - | Blur-Staerke 0->1->0 | "country's whole" |
| 10,5-11,5 | **Banner "FIRST LINE IN GETS IT ALL!"** + "UNION" | 45 | G Textur, 3D-Schild | Rot/Violett #7a2a8a~, Gold-Buchstaben | | "business." |
| **17,0-19,5** | **Wut**: violette Fuellung steigt im Kopf (f4 -> f14 = 10 Frames) + 2x3 Dampfwolken pop f16-22 | ~75 | S Kopf-Karte | Fuellung #8a3fd0~ (Violett), Dampf #f7e1e0* Fuellung, #4b3c47* Ink | Fuellung steigt mit leicht wellender Oberflaeche, easeInOut; Wolken Pop easeOutBack 6 Frames, Wobble Periode ~8 Frames | "goes purple" |
| **25,3-26,0** | **Funken**: Stern-Flash f14, 12-15 Funken f16-f22 laengliche Streaks (gold) | ~20 (gemessen) | S/Partikel | #ffd35a~ | fallen mit Schwerkraft + Streak laenger bei Speed | "first." |
| 26,5; 28,5; 29,0 | Lok-Schriftzuege "VANDER...", "RED CANYON SHORT LINE" | 30 | G Textur | Gold auf Gruen/Braun | | |
| 31,5-33,5 | **Zeitung "The Red Mesa Herald - THE CLICKETY CLACK LINE!"** | 60 | G Karte + Textur | Papier #e8dcc0~ | Zoom-in | "clickety clack" |
| 35,0 | Schild "ALL ABOARD!" | 30 | G Textur | | | |
| 36,0-40,0 | Thermometer, Kalender **MAY 1880**, spaeter JULY | 60 | G Props | | | "summer comes" |
| 41,0 | Muenze faellt in Spalt | 15 | G | #c0c8d0~ | | "a coin" |
| **44,5-47,5 + 50,0-52,5 + 56,0-58,0** | **Hitze-Gradient auf der Schiene**: Gelb -> Magenta -> Violett als Schienen-Vertex-Farbe, "Spaltbreite" als Farbbalken | 90 + 75 + 60 | G Shader | #ffe04a~ -> #ff4aa0~ -> #7a3fd0~ | Farbe wandert mit Zeit | "gaps shrinking" |
| 47,0-47,5 | Kreide-Maßzahlen auf Schwellen ("30 1 1") | 15 | G Decal | weiss | | |
| 50,5 | Kontakt-Funken | 10 | S | gold | | "groaning" |
| 57,0-57,5 | **God-Rays + weisse Glanzstreifen auf Schiene** | 30 | O additiv | #ffffff, Alpha 0.5~ | | "gaps finally close" |
| 60,0-64,3 | **Lok-Rauchfahne** (3D-Zylinder-Wolke, volumetrisch, braun) | 130 | G/S | #8a5a3a~ | wird Schlange | "railroad kicks sideways" |
| **64,3-65,0** | **Explosion**: Weissblitz f12-f14 (3 Frames), Feuerball f16-f22, Pilzwolke, fallende Funken | 25+ (gemessen) | O ueber Szene | #fdf2ab*, #fdd771*, #f4a03e* | Blitz-Peak 1 Frame hold, dann Ausbruch | "onto" |

### v05 Storm Oil (Vergleichsbasis)
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| **0,0-2,5** | **Oelstrahl** duenner gelber Strahl vom Topf; **Splash**: f8 Mini-Ring, f12-16 weisse Krone, f18+ Ring-Ellipse + Tropfen | ~35 (gemessen) | S Splash-Karte auf Wasserlinie, Strahl G-Linie | Strahl #e9e24a~, Krone #f9fafb* mit Ink #1a3a5a~ | Krone: Scale 0.4->1 in 6 Frames easeOut, Tropfen ballistisch ~12 Stueck, Ring waechst & fade | "poured... the sea" |
| 2,5-3,5 | Totenkopf-Segel (gemalt) | - | G Textur | #f08a2a Orange~ | | |
| 12,0-12,5; 22,5; 36,5; 42,0-42,5 | Dissolves | je ~8 | P | | | |
| 13,5 | Schweisstropfen am Kapitaen | 20 | S | #bfe3f5~ | | "storm" |
| 19,5 | Haken-Glint | 6 | S | weiss | | "grappling hook" |
| 26,5-31,0 | **Sturm**: Regenstreifen (~60 duenne Diagonalen), Gischt-Weißkappen | 140 | O/P | #cfe0ff~ 40 % | diagonal 8-12 px/Frame | "Deeper in the waves" |
| 34,5-36,0 | **Oel-Spur** leuchtender Streifen im Wasser | 45 | G additiv | #ef8750*, #ffd080~ | verschmiert nach hinten | "wind is from" |
| 39,5-42,0 | Laternen-Glow cyan/orange auf Schiffen | 75 | G/S | #46e0c0~ / #f08a40~ | | "both ships" |
| 43,0-47,5 | Dampf aus Topf/Suppe (3 Wellenlinien) | 40 | S | weiss 60 % | | "soup" |
| **50,0-52,5** | **Brühe-Makro**: konzentrische Ringe + Oel-Blasen (hellgelbe Scheiben mit weissem Glanz) | 75 | G + S | #f5d84a~, #fff6a0~ | Ringe expandieren 1 Ring/8 Frames | "oily... smooth" |
| 53,5-55,5 | Welle bricht nicht (weisse Schaum-Burst-Sprites) | 30 | S | weiss | | "can't crash" |
| 58,0-60,0 | **Wellen-Dom** (blau-transluzent, weisse Handlinien-Bogen als Deko) | 60 | G + Linien | #3a7af0~, Linien #ffffff | Bogen rotieren leicht | "lifts the ship" |
| **59,5-64,5** | **God-Rays**: 3 breite diagonale Lichtbalken von oben links | 150 | O additiv | #adaffa*, Alpha 0.35-0.6~ | statisch, Parallax mit Kamera | "sets it down" |
| **63,0-64,5** | **Cartoon-Explosion** auf dem Piratenschiff: f6-12 weisse Rauchpuffs, f16 gelber 6-Zack-Stern, f18-22 oranger Feuerball, f20+ weisse Rauchsäule, 4 Splash-Kronen | 40 (gemessen) | S ueber Szene | Rauch #d8d6fa*, Orange #f4a03e~, Stern #ffe9a0~, Ink #2a2040~ | Pops easeOutBack, Rauch quillt nach oben | "straight onto deck" |

### v06 Gambling Window
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| 0,0-1,5 | Warmer Lichthalo ueber Imbiss | 45 | G + P Bloom | #ffe9a8~ | Pulsieren | "Gambling" |
| 2,0-3,5 | **Neonschild** (magenta, gelber Pfeil abwaerts), nasse Strassenreflexion | 45 | G + Spiegel | #ff3a9a~, #ffd030~ | Pfeil bobbt ~6 px | "there's gambling" |
| 4,5-9,5 | **Pachinko-Halle**: Deckenleuchten weiss, blinkende Maschinen-Lichter rot/gelb; Preisschilder (¥4 BALL, ¥20 SLOTS) | 150 | G + emissive | Boden #8a1f2a~ | Blinken 4-8 Frames | "flashing, screaming" |
| 10,5-13,5 | **"PRIZE HALL / PACHINKO - SLOTS" + 新台入替 NEW MACHINES**, violetter Glow | 90 | G Textur | Gold #c8a050~ auf #3a1a5a~ | | "past the door" |
| 14,0-15,5 | "777"-Display | 45 | G emissive | #ffd030~ | | "you win" |
| 16,5-19,5 | **PRIZE COUNTER**-Schild, "THANK YOU ありがとう", WELCOME-Matte | 100 | G Textur | Rot #d02a2a~ auf Weiss | | "prize counter" |
| 27,0-37,0 | Vending-Maschine blau #3c7cff~, rote Laterne #e8402c~, Kiosk-Fenster Glow #ffd890~ | 300 | G + Bloom | | Vignette | "window... technically" |
| 41,0-43,5 | "OPEN"-Schild rot, Geldschein-Prop | 75 | G | | | "slides tokens" |
| **43,5-45,0** | **Aufsteller "NONE [check] GAMBLING"** (Mini-Infografik als Checkliste) | 45 | G Textur | #6a4ae0~ Rahmen | | "Nobody gambled." |

### v07 Brain / Idea Zone
| t | Effekt | Dauer | Aufbau | Farben/Outline | Animation | Wort |
|---|---|---|---|---|---|---|
| 0,0-10,0 | **Lampenkegel** (Volumetrik) + Spot-Falloff | 300 | G/Additiv | #f6e2a0~ 12-15 % | statisch | "if you fall asleep" |
| 2,5 | Dissolve | 8 | P | | | |
| **8,1-8,6** | **Glanzstern** auf Stahlkugel (4-Zack) | ~10 (gemessen f2-f10) | S | #ffffff | Scale 0 -> 1 (f4-f8) -> 0.6 | "steel ball" |
| 10,5-12,0 | Tunnel-Zoom durch Teppichringe (Augen driften) | 45 | G + Cam | | | "drift" |
| **12,5-18,0** | **X-Ray-Koerper**: transluzent cyan, Gehirn rosa, Nervenlinie cremeweiss mit wandernder Lichtkugel | 165 | S Karte (Alpha 0.55) | Fill #69a7cc*, Rim #296589*, Gehirn #e89aa6~, Nerv #f2e6b0~ | Lichtimpuls laeuft Wirbelsaeule hinunter in ~20 Frames, 2x | "second you fall asleep" |
| **16,0-17,5** | **Schallringe**: 3 duenne weisse Bögen (Ø wächst), gestaffelt 4 Frames | ~20 | S Karte, Linien 2-3 px | #ffffff alpha 0.8 -> 0 | Radius 0.3->1.2, jeder Ring ~12 Frames, Ease-Out | "smash into the plates" |
| **18,0-18,8** | **Scan-Linie**: horizontaler Cyan-Balken (#7fe0ff~) streicht von unten nach oben, dahinter ist der Koerper opak (X-Ray -> normal) | 12 (gemessen f12-f24) | O + Maske | cyan + Glow | linear, 12 Frames | "awake." |
| 21,0-23,5 | Warmes Bokeh (schwebende Lichtpunkte), Edison-Bibliothek | 75 | S/P | #ffd890~ | langsame Drift | "Edison" |
| **24,0-26,5** | **Schlaftiefen-Infografik** (unter Wasser): vertikales Lineal, Labels AWAKE / LIGHT SLEEP / ? ? ? / DEEP SLEEP / BRAIN WAVES, Cyan-Wellenform (#7de8d0~) mit wachsender Amplitude, schwebende Splitter | 75 | O Vollbild auf Szene | Wasser #205873*, tief #08132e*, Labels weiss/#9ab0ff~ | Figur sinkt, Welle wird groesser pro Stufe | "deep sleep, hypnagogia" |
| 26,5-28,4 | Gesicht unter Wasser mit Kaustik-Netz (weisse Linien 30 %), **Titel "HYPNAGOGIA"** unten, blau | 55; Titel 40 | O Text | Titel #4a7ad8~, Augen #2b6cf0~ | Titel Fade-in 6 Frames | "hypnagogia" |
| **28,5-31,5** | **Korkboard**: Karten mit Icon-Zeichnungen (key, umbrella, fish, boot, gear, duck, truck, magnet, bicycle), rote Faeden, rote Pins, "!!" | 90 | G + Linien | Kork #c8964a~, Faden #c03a2a~ | Zoom/Pan, Faeden verbinden sich Karte -> Karte | "connecting ideas" |
| 31,5-35,5 | Aufzug mit "DEEP SLEEP"-Schild + lila "HYPNAGOGIA"-Rahmen | 120 | G Textur | | | |
| 34,0-34,5 | **Crash-Ringe** (3 Bögen) + Schweiss | 15 | S | weiss | wie Schallringe | "crash" |
| 36,5-38,5 | Notizblock **"MAGNET CAR!"** mit Skizze | 60 | G Prop | | | "idea" |

## 3. Auswertung: Haeufigkeit nach Typ (Sheet-Zaehlung, ca.)
| Typ | v01 | v02 | v03 | v04 | v05 | v06 | v07 | Videos |
|---|---|---|---|---|---|---|---|---|
| Dissolve/Ghost | 5 | 7 | 4 | 3 | 4 | 3 | 2 | 7/7 |
| Schweisstropfen | 2 | 2 | 3 | 0 | 1 | 0 | 1 | 5/7 |
| Speedlines | 1 | 1 | 1 (Kugel) | 0 | 0 | 0 | 0 | 3/7 |
| Rauch/Dampf/Staub | 4 | 0 | 5 | 3 | 2 | 0 | 0 | 5/7 |
| Explosion/Impact | 1 | 1 | 3 | 1 | 1 | 0 | 0 | 5/7 |
| Splash/Welle | 0 | 0 | 1 | 0 | 3 | 0 | 0 | 2/7 |
| Regen | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1/7 |
| God-Rays/Sunbeam/Lichtkegel | 2 | 2 | 0 | 1 | 1 | 0 | 1 | 5/7 |
| Glow/Halo/Bloom (Lampe, Neon, Fenster) | 3 | 3 | 2 | 1 | 2 | 6 | 2 | 7/7 |
| Sparkles/Funken/Glint | 1 | 0 | 2 | 3 | 1 | 0 | 2 | 5/7 |
| Schallringe | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 1/7 |
| X-Ray/Cutaway | 0 | 0 | 2 | 0 | 0 | 0 | 1 | 2/7 |
| Infografik/Diagramm | 1 | 1 | 0 | 1 (Hitze) | 0 | 1 | 2 | 5/7 |
| Schild/Label/Text-Prop | 0 | 8 | 1 | 6 | 0 | 8 | 4 | 5/7 |
| Fragezeichen | 0 | 0 | 0 | 0 | 0 | 0 | 1 ("? ? ?" im Diagramm) | 1/7 |
| Lupe/Kreisfenster | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 1/7 |
| Traum/Wasser-Overlay | 1 (ZZZ) | 0 | 0 | 0 | 0 | 0 | 1 | 2/7 |
| Wut-/Zustandseffekt am Kopf | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 2/7 |

Nicht gesehen in diesen 7 Videos: Musiknoten, Sterne um den Kopf, Schweissperlen-Spray, Feuerball-Muendungsfeuer. (Muzzle-Funke v03 11,2 s ist ein einzelner gelber Streif, kein Mündungsfeuer-Sprite.)

## 4. Abgeleitete Regeln (Timing in Frames @30 fps)
- **Wort-Sync**: Effekt startet auf dem ersten Frame des Triggerworts oder 1-3 Frames davor ("run." -> Speedlines f0, "goes purple" -> Fuellung f4 vor Wort, "gets shot." -> Funke f6 nach Wortstart, Treffer f14).
- **Pop-Kurve** (Dampfwolken, Sterne, Splash-Krone): Scale 0 -> 1.15-1.25 -> 1.0 in 5-6 Frames (easeOutBack), danach Wobble +-5-8 % Periode 8 Frames. Ink-Linie bleibt konstant 2 px (nicht mitskalieren).
- **Burst/Impact**: Peak-Frame hat Maximalgroesse und Kontrast, Abklingen 6-10 Frames Alpha->0; zusammengesetzte Treffer als Kette (Funke 8 Frames -> Risse 2 Frames/Segment -> Scherben + Ring) ueber ~24 Frames.
- **Dissolve** immer 8 Frames, linear, Kamera beider Shots laeuft weiter (kein Freeze).
- **Speedlines** 10 Frames, alle 1-2 Frames neu wuerfeln (flackernd), Dicke 1-3 px, Laenge 25-40 % der Strecke Rand -> Mitte, Alpha ~0.85, **laenger/dichter an Raendern**, Zentrum frei.
- **Glow/Halo**: radiale Scheibe 20-60 px Radius (480-px-Bild), additiv, Farbe leicht heller/waermer als Lichtquelle; Neon bekommt zusaetzlich farbigen Boden-Spiegel.
- **Text-Props sind lesbar gebaut**: Schildhoehe >= 8-10 % der Bildhoehe, Schrift fett, Kontrast hell auf dunkel oder umgekehrt, 1-2 Sprachen (EN + JP-Zeile), Klebeband/Pin-Details; erscheint 30-60 Frames, Kamera zoomt darauf.
- **Infografik**: Vollbild-Diagramm im Weltstil (gemalt, Ink-Linien, wenig Labels, 3-5 Beschriftungen, Zahl/Schicht pro Stufe), 75-90 Frames, **eine** Bewegung (Absenken, Schwenk, wachsende Welle).

## 5. Bauliste "Effekt-Bibliothek" (priorisiert) fuer unseren Stack
Konventionen: Kartenzeichner in `toon.ts` als `fxXxx(p: Pen, t: number /*0..1*/, ...)` nach Muster `fxBurst/fxSplash/fxPuff/fxRing`, Platzierung in `cast.ts` als `out.fx.push({key,cw,ch,draw,x,y,z,w,h})` (alle auf `NOINK`-Layer, `q(u,30)` quantisiert auf 30 fps). Shader/Meshes in `world.ts`; Post in Postpass (nach Ink, vor/mit Lens-Blur, vor Grade). t = (Frame - f0)/Dauer.

### Prioritaet A (in jedem Video, grosser Effekt auf die Wirkung)
**A1. `fxDissolve` (Post-Pass, Shot-Uebergang)**
- 8 Frames, mix(A,B,u), u linear; beide Szenen rendern (2 Render-Targets) oder A als eingefrorenes RT + B live; Kamera von B startet 8 Frames **vor** dem Schnitt. Nicht bei Hartschnitt auf Charakter-Reaktion (v02 hat 7, v06 3). Ziel 3-6 pro Video.

**A2. `fxSweat` (Karte am Kopf, in Figurenkarte gezeichnet)**
- Tropfenform: Kreis + Spitze, Breite ~3,8 % Kartenbreite, Hoehe ~5,5 %, Fuellung #bfe3f5, Ink 2 px, weisser Glanz-Punkt oben links.
- t0-5 Frames Pop (0->1.15->1, easeOutBack), danach 25 Frames nach unten gleiten (~0.5 Tropfenhoehe) und Alpha 1->0; 1-2 Tropfen (zweiter +4 Frames, links). Zeigt Stress/Schock auf Triggerwort.

**A3. `fxSpeedlines` (Screen-Overlay als Karte vor Kamera, `NOINK`)**
- 18-24 Linien, Seed alle 2 Frames neu, Mitte-Frei-Radius 0.45*Bildhoehe, Alpha 0.85, Breite 1-3 px (Spitzenform: dreieckig), 10 Frames, Start auf Wort; Zusaetzlich 3 Vertikal-Linien unter Objekten beim Hochschnellen (v02 1,0 s).

**A4. `fxSmoke` / `fxDust` / `fxSteam`** (Variante von `fxPuff`)
- Puff: 4-7 weiche Kreise (Alpha 0.3-0.5), Scale 0.4->1.2 in 20 Frames, Alpha-Fade am Ende, Drift nach oben 0.4 px/Frame; Farbe aus Tageszeit (Sonnenuntergang #fcb783, Nacht #6a7aa0, neutral #efe3c4). Keine Outline fuer Staub; **Outline ja** (#4b3c47, 2 px) fuer Cartoon-Dampfwolken (Wut), Rauch-Saeule mit 12-16 gestapelten Wolken-Quads, Hoehe waechst in 20 Frames.

**A5. `fxGlow` (Halo + Bloom)**
- Radiale Scheibe additiv, innerer Kern weiss, aussen Lichtfarbe; Pulsieren sin(2pi t / 90) +-8 %. Fuer Lampen, Fenster, Neon, Laternen, Drachenmaul. Zusaetzlich im Post-Pass Bloom threshold 0.85, strength 0.25-0.4.

### Prioritaet B (Payoffs, Treffer)
**B1. `fxHitChain`** (Kopf/Objekt trifft ein Schuss), Gesamt 24 Frames
- f0-8: gelber Funke 20 px laeuft in Schussrichtung (Stern 4-Zack #ffd86a).
- f14-16: Risse als Ink-Polylinie in 3 Segmenten (je 2 Frames), Stroke 2 px #1a1a2a, vom Einschlagspunkt radial.
- f18: weisser Schockring (Scale 0.2->1.6 in 6 Frames, Alpha 0.8->0, Stroke 3 px) + 8-10 Scherben (Polygone aus Objektfarbe + Ink) mit Drehung (+-540 deg/s) und Gravitation; Karte 500x500, Scherben als Mini-Karten.

**B2. `fxBoomToon`** (Explosion im 2D-Stil, v05)
- f0-6 Rauch-Puffs (#d8d6fa, Ink #2a2040, 3 Stueck), f10 Zackenstern (6-8 Spitzen, #ffe9a0, Scale 0.2->1 in 3 Frames, Halt 2), f12-16 Feuerball aus 3-4 ueberlappenden Blobs (#f4a03e, #e8742c, Highlights #ffd24a, Ink 3 px), f14+ weisse Rauchsaeule steigt (80 px in 20 Frames), 3-4 Splash-Kronen/Funken am Boden. Gesamt 40 Frames. Screenshake 4 px, Dauer 10 Frames, Abklingen exp.

**B3. `fxBoomBig`** (Explosion v04, volumetrisch)
- Stufe 1: Weiss-Overlay Alpha 1.0 fuer 3 Frames (f12-14), danach Feuerball aus 40-60 weichen Sprites (#fdf2ab -> #fdd771 -> #f4a03e -> #c04a20) mit Noise-Verwirbelung, Pilzhut + Stiel, Funken-Regen (80 Streaks #ffd35a, fallen 25 Frames). Nur Finale, 1x pro Video. Vor Blitz: Szene 1 Frame halten.

**B4. `fxSparks`** (Funken)
- Stern-Flash f0-2 (Scale 0->1->0.6), danach 12-15 Streaks #ffd35a mit Gravitation g = 0.4 px/Frame², Streak-Laenge = 3 * Geschwindigkeit, Lebensdauer 14 Frames, Alpha-Fade. Fuer Schiene/Saege/Kontakt.

**B5. `fxSplashCrown`** (v05, basiert auf `fxSplash`)
- f0-8 kleiner Ring-Dot, f8-14 Krone (weiss #f9fafb, Ink #1a3a5a 2 px, 5-7 Spitzen) Scale 0.4->1 easeOut, f12-30 12 Tropfenkreise (weiss/gelb), Ring-Ellipse waechst f14-40 und fadet; 1.2-1.5 m breit im Weltmass.

**B6. `fxSplinters`** (Holz/Fels-Chips)
- 10-30 kleine Quads (Hellbraun #d9a76a / dunkel #8a5a3a), Burst f0, ballistisch (v0 2-6 px/Frame, g 0.35), Rotation 360 deg pro 20 Frames, Lebensdauer 30-50 Frames.

### Prioritaet C (Look-Elemente, neu gegenueber Bibel)
**C1. `fxAngerFill` + `fxAngerPuff`** (Karte Kopf): Kreis-Clip, Fuellung #8a3fd0 steigt von Kinn zu Scheitel in 10 Frames (easeInOut, leicht gewellter Meniskus), danach 2x3 Dampfwolken wie A4 (Pop 6 Frames) und Wobble.
**C2. `fxXRay`** (Figurenkarte als Shader): Fill #69a7cc Alpha 0.55, Rim #296589 3 px; innen Gehirn #e89aa6 mit Ink, Nervenlinie #f2e6b0 + wandernder Lichtpunkt (20 Frames pro Durchlauf, 2x); `fxScanReveal`: Cyan-Balken #7fe0ff, 4 px + Glow, 12 Frames von unten nach oben, darunter Karte opak.
**C3. `fxRings`** (Schallringe, erweitert `fxRing`): 3 Bögen (Winkelspanne 130 deg), Stroke 2-3 px weiss, Radius 0.3->1.2 in 12 Frames easeOut, Start versetzt 4 Frames, Alpha 0.8->0.
**C4. `fxZzz`**: 3-4 "Z" (Bold, Ink 2 px, Fuellung #4a4a6a~), Groesse 100/75/55/40 %, steigen 40 px, +-10 deg Rotation, Versatz 8 Frames, Zyklus 30 Frames.
**C5. God-Rays** (`world.ts` oder Overlay): 3 breite additive Baender (Breite 8-14 % Bild, Winkel 25-35 deg, Farbe #adaffa bei Nacht/#ffe6a0 bei Tag, Alpha 0.35-0.6), Parallax mit Kamera, Fade-in 12 Frames. Sunbeam in Innenraeumen: 1 diagonale gelbe Platte #d5c33e Alpha 0.35 an der Wand.
**C6. Hitze-Shader fuer Schienen/Metall** (`world.ts`): `color = mix(#ffe04a, #ff4aa0, h) -> #7a3fd0` ueber Vertex-Attribut `heat` (0..1), animierbar; 1 Farbbalken pro "Spalt".
**C7. Regen** (O, `NOINK`): 60 Diagonalen (Winkel ~20 deg), Alpha 0.4 #cfe0ff, 8-12 px/Frame, Laenge 14-22 px; nur Sturm.
**C8. Lupe/Kreisfenster**: zweite Kamera -> Render-Target, runde Maske mit wellig-goldem Rand (#c8a060, 4 px), Scale 0.3->1 in 6 Frames easeOutBack.

### Prioritaet D (Text/Infografik, hoher Wiedererkennungswert)
**D1. `makeSign(text, lang2, opts)`** (Canvas -> CanvasTexture auf Quad im 3D-Raum): Hoehe >= 9 % Bildhoehe, Fett-Sans, Kontrast, 1 Zeile EN + 1 kleine Zeile JP/Untertitel, Klebeband-Ecken/Pin; Schatten Kontakt-Blob. Pro Video 3-8 (Schilder, Zeitung, Kalender, Bankhandy, Preistafeln). Zeigen 30-60 Frames, Kamera zoomt langsam hinein (0.1 %/Frame).
**D2. `makeInfographic(kind)`**: (a) Strata-Querschnitt (Schichten Orange/Creme/Tuerkis/Violett, leuchtender Riss), (b) Tiefenskala mit Labels + Wellenform (Cyan #7de8d0) – gemalt in Canvas2D auf Vollbild-Karte, 75-90 Frames, **Dissolve rein** (8 Frames), keine Charakter-Animation, 1 Bewegung. Max. 5 Labels (Schrift weiss/#9ab0ff, 4-5 % Bildhoehe).
**D3. `makeCorkboard`**: Karten mit Ink-Icons, rote Faeden (Linien gezeichnet Karte->Karte, 6 Frames pro Faden), Zoom 1.0->1.4 ueber 90 Frames.

### Reihenfolge der Umsetzung
1. A1 Dissolve, A2 Sweat, A3 Speedlines, A4 Smoke/Dust, A5 Glow (zusammen ~80 % der Effekt-Ereignisse).
2. B1 Hit-Chain, B2 Cartoon-Explosion, B4 Sparks, B5 Splash-Krone, B6 Splinters.
3. D1 Sign-Maker + D2 Infografik (viel Wiedererkennung, wenig Aufwand).
4. C5 God-Rays, C1 Wut, C3 Ringe, C4 Zzz, C6 Hitze-Shader, C2 X-Ray, C7 Regen, C8 Lupe.
5. B3 Big Boom zuletzt (nur Finale).

## 6. Vergleich mit STYLE_BIBLE.md, Abschnitt "Effects"
Alt: *"Muzzle fire, glow/aura bursts, sparkles on impact, splash sprites, speed lines, dust puffs, music notes, stars, light shafts; all flat 2D cartoon sprites composited into the 3D scene."*

| Alt | Neu (diese 7 Videos) |
|---|---|
| Glow/Aura-Burst, Sparkles, Splash, Speedlines, Staub, Lichtschäfte: bestaetigt | Zeitwerte jetzt konkret: Speedlines 10 Frames flackernd, Dissolve 8 Frames, Pop 6 Frames easeOutBack, Splash 35 Frames, Explosion 40 Frames, Ring 12 Frames |
| "alle flache 2D-Sprites" | **Falsch/unvollstaendig**: Rauch, Hitze, Feuer (v04), God-Rays, Neon-Spiegelungen, Cutaways sind 3D/Shader/Additiv; v04-Explosion ist volumetrisch |
| Musiknoten, Sterne | in diesen 7 nicht vorhanden |
| - | **Neu**: Schweisstropfen, Wutdampf + violette Fuellung, ZZZ, X-Ray + Scan-Reveal, Schallringe, Kopf-Risse + Scherben, Lupenkreis, Cutaway-Querschnitt, Hitze-Farbverlauf, Regen, Kork-/Strata-/Tiefen-Infografik |
| - | **Neu**: diegetischer Text (Schilder, Zeitung, Kalender, Handy-UI, Banner) als Stilmittel, 3-8 pro Video, 5/7 Videos |
| - | **Neu**: Ghost-Dissolve 3-6x pro Video als Standardübergang (Bibel nannte 6-8 Frame Crossfade, bestaetigt 8) |
| - | **Neu**: Jedes Video endet mit Payoff-Effekt (Explosion/Riss/Dampf/Schild) |

## 7. Top-5 Verbesserungen fuer unsere Pipeline
1. **Effekt-Takt einfuehren**: 1 Effekt-Ereignis je 2-3 s, im Skript pro Satz markiert (Wort + Frame-Offset), plus 1 Payoff am Ende.
2. **A-Paket bauen** (Dissolve 8f, Sweat, Speedlines 10f flackernd, Rauch/Staub, Glow/Bloom): deckt >80 % der Ereignisse, alles Canvas2D-Karten bzw. 1 Post-Shader.
3. **Hit-Chain + Cartoon-Explosion** (B1/B2): Treffer als Kette mit Ink-Rissen, Scherben, Ring; Finale-Explosion mit Pop-Timings.
4. **Sign-Maker + Infografik-Karte** (D1/D2): Text-Props in der Welt statt Overlay; ein Diagramm-Moment pro Video (Strata, Tiefenskala, Checkliste).
5. **Licht als Effekt**: God-Rays (3 Baender), Sunbeam, Lampenkegel, Neon-Glow mit Boden-Spiegel und Hitze-Gradient als Shader-Parameter in `world.ts`; Zustand-Effekte (Wut, X-Ray) als Figurenkarten-Varianten.
