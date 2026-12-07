# v07 "Your Brains Secret Idea Zone" - Shot-Breakdown (39,07 s, 1172 Frames, 30 fps, 480x854)

Methode: Frame-Differenz (60x106 Graustufen, alle 1172 Frames), Sichtprüfung alle 0,5 s plus Detail-Sheets an jedem Übergang (Ordner `shots_v07/`: `sheet_0-5.jpg` = 0,5-s-Raster, `tr_a-h.jpg`/`d1-2.jpg` = Übergänge, `diff.py`).
Transkript `v07_words.json` lag zur Zeit der Analyse NICHT vor. Wörter stammen aus den eingebrannten Captions (Wort-für-Wort-Segmentierung per Maske, ±0,1 s); Lücken mit "?" markiert.

Kernbefund vorab: Fast KEINE harten Schnitte. Von 12 Szenenwechseln sind 9 Kreuzblenden (Dissolve 6-10 Frames), 1 Match-Cut (Auge -> Pupille = Korkwand), 1 Wisch-Reveal (X-Ray-Scanline), 1 echter Hard Cut (f536). Dazu kontinuierliche Kamerafahrten innerhalb der Szenen. Es ist ein Wechsel zwischen 3D-Bühne (Glühbirnen-Spot) und 4 "Konzept-Welten" (Röntgen, Edison-Labor, Unterwasser-Infografik, Korkwand, Aufzug).

## 1. Shot-Tabelle

Zeit s / Frame (inkl. Start, exklusive End). Kamera: Größe, Höhe, Bewegung.

| # | Zeit s | Frames | Länge | Übergang rein | Kamera | Inhalt / Text (Captions) |
|---|---|---|---|---|---|---|
| A1 | 0,00-0,93 | 0-28 | 0,93 | Start | Nahaufnahme (Kopf = 75 % Bildbreite, schneidet unten), Untersicht (Birne oben im Bild). Pull-back + Crane-up: Kopf schrumpft auf ~37 % Breite in 28 Frames (Frame-Diff 13-18 = schnellste Bewegung des Videos), Ease-out | "If you fall asleep" |
| A2 | 0,93-2,67 | 28-80 | 1,73 | fließend | Medium-wide, Untersicht, praktisch statisch (Diff <3), minimale Drift | "holding steel balls," Figur schläft (Augen als zwei Striche), Kugeln auf Tellern auf Hockern |
| A3 | 2,67-3,93 | 80-118 | 1,27 | fließend | Dolly-in zurück zu Medium/Close, Diff 12-16, Tilt leicht up | "you might wake up a genius," Mimik: Augen auf+Brille (f80-88, "erschrocken"), dann Lächeln-Smirk (f92+) |
| B | 3,93-10,60 | 118-318 | 6,67 | Dissolve ~6 f (f116-122, Doppelbelichtung bei "see.") | NEUER Kamerastandpunkt: Medium-wide, leicht erhöht (Augenhöhe ~Brust), 3/4 von vorn-links. Langsamer Orbit/Push (Diff 3-6) bis f270, dann Dolly-in auf CU bis f318 | "see. First, you put metal plates on the floor, sit down above them. Hold a steel ball in each hand." Pose: sitzt auf Stuhl, Arme zeigen Teller (f120-200), Lächeln mit geschlossenen Augen (f195-215), Glanz-Stern ("sparkle") an Kugel f240-270. Ab f285 CU, Skeptik-Brauen "Then you just" |
| C | 10,60-12,33 | 318-370 | 1,73 | Dissolve ~8 f (f318-326) | **POV von oben** (Hochwinkel, Blick auf eigenen Schoß/Hände, Kugeln in den Händen, blauer Bauch unten). Konzentrische Teppich-Ringe als Bühnenboden, Fish-Eye-artige Wölbung. Langsames Schwenken nach oben (f326->364: Bildkante rückt von oben herunter = Vignette wird zur Blende, dunkle Hälfte oben wächst) | "let yourself drift off. Now, here's" |
| D | 12,33-17,87 | 370-536 | 5,53 | Dissolve 3 f (f370-373) + Scanline | Medium-wide frontal, Bühnenhöhe, Pull-back (Kopf bleibt oben, Birne darüber), danach statisch. Dunkler, Spot weg, Dielenboden (dunkelbraun) | X-Ray-Reveal: cyan Scanline läuft f373-380 Kopf->Füße (Figur wird transparent, Gehirn + Skelett-/Nervenlinie). "the weird part. The second you fall asleep, your hands go limp. The balls smash into the plates, noise" f375-455: Figur nur noch hellblauer Umriss; f450-480 Hände (hellblaue Linien) hängen; f495 Kugel fällt; f496-536 Schallringe um Teller (4 Bögen, weiß 40 %, expandieren und verblassen) |
| E | 17,87-18,77 | 536-563 | 0,90 | **Hard Cut** (f536, Diff 20) | andere Kamera: 3/4 von links, leicht überhöht, Wand + Bühne sichtbar, Stuhl schräg; langsame Rotation | "jolts you awake." Nervenlinie leuchtet gelb-weiß entlang Rückgrat von Gehirn zu Teller (f536-556), Wellenringe am Kopf (f552), danach Wisch-Reveal: Scanline läuft rückwärts hoch (f556-563), Figur wird wieder opak |
| F | 18,77-20,67 | 563-620 | 1,90 | Wisch (Scanline f563 oben aus dem Bild) | CU-Push: Kopf von 45 % auf 85 % Breite, Untersicht, Spot wieder an | Gesicht erst "Brille+Schnurrbart" (f566-578, Schreck), dann Genervt-Brauen+Frown (f585-620); 3 kurze Zitterlinien (Vibration) am Kopf f575-600. "Sounds the worst nap ever." |
| G | 20,67-23,90 | 620-717 | 3,23 | Dissolve ~10 f (f615-628) | Andere Welt: warmes Edison-Labor (Regale, Grammophon, Glühbirne, Schild "MENLO PARK LABORATORY"). Start CU (Kopf 75 %), Pull-back f628->f640, dann Medium-wide, Augenhöhe, Hold; Pose sitzt, Beine über Kreuz, Wink (f690-717) | "But Thomas Edison used it ... purpose. That's because right" (Zeilen 20,6-23,9) |
| H1 | 23,90-24,70 | 717-741 | 0,80 | Dissolve ~8 f (Ghost von AWAKE/LIGHT SLEEP schon in f715 sichtbar) | 2D-Infografik, Zoom: Figur sitzt an Wasseroberfläche, Kamera zoomt zurück (Skala 1,0 -> 0,5) | "before sleep," (siehe Abschnitt 3) |
| H2 | 24,70-26,50 | 741-795 | 1,80 | fließend | Tiefenachse sichtbar, Wellenlinie erscheint, Kamera zoomt wieder rein (0,5 -> 1,3) und folgt der sinkenden Figur | "your brain hits a strange halfway" |
| H3 | 26,50-28,43 | 795-853 | 1,93 | fließend | Kamera dive auf Figur-Kopf: Schulter-CU (f795) -> Kopf-CU (f810, Kopf 90 % Breite) -> Augen-CU (f825-850) | "state called hypnagogia" + Titel "HYPNAGOGIA" f818-852 |
| I | 28,43-28,80 | 853-863 | 0,33 | **Match-Cut/Zoom-Through** | Zoom in die Iris: Iris-Radial-Streifen füllen Bild (f857), Pupille = kreisrundes Loch (f860, Korkfarbe), Kork schwillt aus der Pupille auf | "starts connecting" |
| J | 28,80-31,50 | 863-945 | 2,70 | Pupillen-Wipe | Top-down-Flatlay Korkwand, Zoom-out + Pan nach unten (Key-Karte groß -> Übersicht), ab f915 Push auf Karte "MAGNET CAR" (kippt leicht), Wipe-Tiefenschärfe (Karten am Rand unscharf) | "ideas it would [?] you're ... Normally" |
| K | 31,50-36,33 | 945-1090 | 4,83 | Dissolve ~8 f (f942-950) | Frontal-symmetrischer Blick in Aufzug/Foyer (Zifferblatt "A L D" oben, Falttür, lila Leinwand mit HYPNAGOGIA + Magnet-Car-Blaupause). Statisch (Diff <2), Figur sitzt mittig. Rot-Teppich unten | "you sink right past it, forget everything. [Kugeln] crash yanks you out in the middle of it." Beats: Sinken (f975-1010, Leinwand wird dunkel, "DEEP SLEEP" scheint durch), Schreck-Beat f1020-1050 (Augen weit, Schweißtropfen, Schallringe zweimal), Grinsen f1065-1080 |
| L | 36,33-39,07 | 1090-1172 | 2,73 | Dissolve ~6 f (f1088-1094, Ghost-Gesicht) | Zurück in Hero-Bühne, Untersicht, CU-Push dann Pull-back mit Tilt up (Notizzettel oben rechts) | "So you wake up holding the idea instead of balls." Figur hält Magnet-Car-Notizblock hoch, breites Grinsen (Zähne), am Ende Smirk. Kugeln glitzern (Sparkle) auf Teller |

Statistik: 14 Beats (A1-L) in 39,07 s. Länge Mittel 2,8 s, Median 1,8 s, Min 0,33 s (I), Max 6,67 s (B). 3D-Bühne 69 % der Zeit; Infografik 6,5 s (17 %); Korkwand+Auge 3,0 s; Aufzug 4,8 s.
Ohne Unterbeats = 12 "Orte": 4 davon Hero-Bühne (A, B, C, F, L, E - unterschiedliche Kameras auf EINEN Set).

## 2. Licht, Farbe, Vignette (gemessen, ohne Caption-Band)

| Szene | V (0-255) | Sättigung S | Ecke/Mitte (Vignette) | Rot/Blau-Verhältnis |
|---|---|---|---|---|
| A Hero | 72 | 101 | 0,40 | 1,50 (warm) |
| B Hero wide | 73 | 94 | 0,49 | 1,46 |
| C POV | 64 | 132 | 0,16 (stärkste Vignette, quasi Blende) | 1,57 |
| D X-Ray | 68 | 132 | 0,37 | 1,03 (neutral/kühl) |
| E | 78 | 114 | 0,36 | 1,07 |
| F CU | 90 | 92 | 0,32 | 1,28 |
| G Edison | 74 | 201 | 0,43 | 3,47 (Bernstein, sehr warm) |
| H Infografik | 87 | 157 | 0,35 | 0,46 (Cyan/Navy) |
| H3 Gesicht | 134 | 102 | 0,61 | 0,64 |
| J Kork | 164 | 162 | 0,66 | 2,49 (hellste Szene) |
| K Aufzug | 65 | 141 | 0,65 | 1,66 (rot-orange + violett) |
| L Hero-Ende | 81 | 99 | 0,46 | 1,43 |

- Hero-Bühne: EINE nackte Glühbirne (kugelförmiger Glow, ~25 px Radius, bei Kopfhöhe + 85 % Bildhöhe oben), darunter weicher Lichtkegel (Spot, ~35° breit, ~20 % Deckkraft, sichtbar als Gradient auf der Rückwand), Raum drum herum fällt auf ~15-25 % Helligkeit. Boden: konzentrische Ringe braun/beige/Creme (6-8 Ringe, hoher Kontrast, "Zielscheibe"), der Spot-Kreis ist heller. Wand dunkel olivgrün-grau (#1e2a26), zwei runde Wandtafeln mit Gesichts-Piktogramm rechts.
- Die Birne wandert im Bild als Tiefenanker mit: bei Untersicht ganz oben, bei Hochwinkel (C) weg, in D/E/L oben mit ihrem Glow auf Seil/Draht.
- Farbtemperatur wechselt pro Welt, nicht pro Shot: Hero warm-neutral (3200-4000 K Gefühl, Highlights creme), Röntgen kühl-blau (Figur hellcyan #5ab4e8 Fill ~35 % Alpha, Outline #7fd0ff), Edison bernstein (Gesicht glüht #f5d49a, Birne Hauptlicht, Bokeh-Glühpunkte), Unterwasser teal-navy-lila, Kork warm-hell (diffus, kaum Vignette), Aufzug zwei-farbig: rotes Foyer + violette Leinwand + blasses Blau auf der Figur (Kälte = "sinkt in Tiefschlaf").
- Farbwechsel als Erzählmittel: Figur wird im Aufzug beim Sinken bläulich entsättigt (f975-1035), beim Aufwachen wieder warm (f1065).

## 3. Die 2D-Infografik / Diagramm-Einschübe (Nachbau-Spezifikation)

### 3a. "Brain-Wave-Wassersäule" (H1-H3, 23,9-28,4 s)

Grundidee: Die 3D-Figur wird in eine 2D-Schlaftiefen-Skala gesetzt; Tiefe = Schlaftiefe; Wasser = Bewusstseinsverlust. Alle Elemente liegen in EINER Weltebene und werden mit einer 2D-Kamera (Zoom 0,5-2,5, Pan nur vertikal) bewegt. Kein Schnitt zwischen Übersicht und Kopf-CU.

Layout (Koordinaten 480x854, bei Ausgangs-Zoom ~0,8 f750):
- Oberfläche (Wasserlinie) bei y = 18 % (f750) bzw. 12 % (f780): dünne weiße Wellenlinie (2 px, leicht animierte Sinus, Amplitude 3 px, Periode ~60 px). Darüber: dunkles Bild des Labors (#443935-Dunkelbraun mit unscharfen Regal-Rechtecken). Darunter: Wasser.
- Wasserverlauf vertikal: oben #588d99 (Teal hell) -> #1d5c77 -> lila Band (#2a2a70 bis #122450, y 52-62 %) -> #060e26 / #020a18 (Navy-Schwarz tiefste Stelle). Lila Band = "???"-Zone (Hypnagogie), darum von zwei gestrichelten Wellenlinien begrenzt (weiß 50 %, Strich 8 px/Lücke 6 px, Wellenamplitude 4 px, langsam seitlich driftend).
- Lichtstrahlen (God Rays): 4-5 diagonale weiche Streifen (Alpha 8-12 %, leicht geneigt 10-15 Grad), nur im oberen Drittel, langsam wandernd. Kleine Bläschen/Partikel (1-3 px weiß, Alpha 30-60 %) steigen langsam, in der Tiefe feste Sterne-artige Funkel (Navy).
- Vertikale Skala (Lineal): linker Rand x = 16 % Breite (77 px), 2-3 px breit, Farbe #7a6a58 (braun-grau) mit 40 % Alpha, Ticks alle ~34 px nach rechts (kurz 8 px), alle 5. Tick etwas länger. Läuft über die gesamte Höhe, wird mit Kamera skaliert/gezoomt.
- Labels (Weltkoordinaten, reihen links neben der Skala, rechts-bündig zur Skala + 20 px): "AWAKE", "LIGHT SLEEP", "???", "DEEP SLEEP". Schrift: Fette Grotesk (Montserrat/Poppins SemiBold-Bold Look), Versalien, Laufweite +4 %, Höhe: Großbuchstaben ~22 px bei Kamera-Zoom 1 (Cap-Height = 2,6 % Bildhöhe), Outline/Shadow: 1-2 px dunkler Drop (#000 40 %, 2 px unscharf). Farben: AWAKE creme-weiß (#fff4dc), LIGHT SLEEP weiß-hellcyan (#f0ffff), "? ? ?" weiß mit großem Abstand (Doppelspatium), DEEP SLEEP lavendel (#b8c4fa). Kleine Label "BRAIN WAVES" über der Wellenlinie (9-10 px, weiß 80 %, Laufweite +12 %), nur in der Übersicht (f745-780) sichtbar. Labels sind Tiefen-Ebene HINTER der Figur: die Figur verdeckt "LIGHT SLEEP" (f780: "LIGHT S...P"), Caption liegt davor.
- Tiefen-Positionen (relativ zur Gesamt-Skala, Oberfläche = 0): AWAKE 0 %, LIGHT SLEEP 25 %, ??? 58 % (mitten in der Lila-Zone), DEEP SLEEP 90 %.
- Debris-Zone "???": 12-15 winzige farbige Icons (Schlüssel, Zahnrad, Magnet, Tasse, Ente, Stiefel, Lastwagen; 12-18 px, Pastellfarben Gelb/Orange/Beige, Polaroid-Papierschnipsel) treiben langsam (3-8 px/s) zufällig und rotieren, Alpha 70-100 %. = visuelle Vorschau auf die Korkwand/Ideen.
- Wellenform ("Brain Waves", EEG): Cyan-Linie (#b8f8fb Kern, Glow #4de0cc), 2 px, vertikal (x = 78-90 % Breite), läuft von oben nach unten über die ganze Skala:
  - AWAKE: schnelle, kleine Amplitude (~14 px) Zickzack/Sinus, Periode 12 px (Beta).
  - LIGHT SLEEP: mittlere Amplitude (20 px), Periode 25 px.
  - Hypnagogie-Zone (Lila): 80-120 px lange "Burst"-Strecke mit unregelmäßiger Amplitude (Rauschen, Peaks bis 30 px, Periode 4-8 px, Burst-Look wie EEG-Spikes), Cyan heller. Daneben fallen Debris-Icons genau hier.
  - DEEP SLEEP: sehr langsame große Sinus, Amplitude 45 px, Periode 100 px (Delta), Linie läuft nach unten weg und wird dünner/transparent (Alpha 100 -> 30 %).
  - Animation f745-780: Linie wird von oben nach unten GEZEICHNET (Kopf bewegt sich ~25 px/Frame), Kamera folgt (Pan nach unten). Nach f780 steht sie.
- Figur im Chart: kleine 3D-Cartoonfigur auf Stuhl, 18 % Bildbreite bei Zoom 0,5, "unterwasser" getönt: Haut #b8c8d8 mit weiß-blauem Caustic-Muster (Netzwerk-Linien, 1-2 px, Alpha 25-40 %, wandern), Hemd #2c5ba8 mit Caustics, Haare dunkelgrau-blau statt braun, Outlines bleiben schwarz. Sinkt von Oberfläche (f720) bis 25 % Tiefe (f780), Luftblasen (3-5 Kreise, 6-12 px) steigen vom Kopf (f720-760). Hände halten die Kugeln (blau getönt).

Kamera-Kurve (Skala/Frame, geschätzt aus Labelhöhen): f720 1,0 -> f735 0,7 -> f750 0,45 (Minimum, "BRAIN WAVES" lesbar) -> f765 0,6 -> f780 0,9 -> f795 1,6 (Schulter-CU) -> f810 3,0 (Kopf-CU) -> f825 5 (Augen). Easing in/out, nicht linear.

### 3b. Titel-Lower-Third "HYPNAGOGIA" (27,3-28,4 s)
Erscheint f818-822 (Fade/Pop 4 f, kein Scale-Bounce), geht f849-852 abrupt weg. Position: 83-86 % Bildhöhe, horizontal zentriert (Breite ~320 px = 66 % Bildbreite). Schrift: fette Grotesk, Versalien, Laufweite +8 %, Höhe ~28 px, Fill lavendel-weiß (#e9eaff), dünne dunkelblaue Outline (3 px #1b2a60) + weicher Drop-Shadow. Steht ZUSÄTZLICH zur Caption "hypnagogia" (Caption bei 70 %) -> doppelt = Fachwort-Betonung. Kein Hintergrundbalken.

### 3c. Korkwand-Diagramm (J, 28,8-31,5 s)
- Hintergrund: Kork-Textur (#c08850 -> #a8703c, Körnung 2-4 px, Fleckenrauschen), helle Mitte, Vignette schwach (0,66).
- Karten: Cremeweiß (#f3ead6), 70-110 px breit, Rotation ±3-10°, Drop-Shadow (4 px Offset, Blur 6, 35 %), Rote Pin (6 px Kreis #d83a3a mit Glanzpunkt). Icon: schwarze Strichgrafik (3 px) = Schlüssel, Stiefel, Regenschirm, Fisch, Drachen, Tasse, Ente, Zahnrad, Lastwagen, Magnet, Fahrrad, Rad, Teekanne. Beschriftung unter Icon: dünner Strich, Versalien, Sans (Condensed-Bold), 10-12 px, schwarz.
- Rote Fäden (#c8412e, 1,5 px, leichter Durchhang) zwischen Pins, Alpha 85 %, wachsen im Bild (Zickzack-Netz).
- Hero-Karte "MAGNET CAR": 150 x 200 px, Technische Zeichnung (grüner Lastwagen mit Kranarm, rotem Hufeisen-Magnet, Gelenk-Arm weiß/grau, rote "!!"-Marker oben rechts, Beschriftung "MAGNET CAR" unten, Pin gelb), Karte schwenkt mittig, Kamera Push 1,0 -> 1,6 (f915-945), Nachbarkarten defokussieren. Danach Dissolve in den Aufzug, wo dieselbe Zeichnung (weiß-linienartig) auf lila Leinwand erscheint = Motiv-Wiederholung.
- Kamera: Top-down Flat-Lay, nur Pan/Zoom, Parallax-Ebenen (Karten und Fäden verschiedene Geschwindigkeit, ±8 %).

### 3d. Aufzug-Anzeigen (K)
Zifferblatt-Halbkreis über der Tür (Beschriftung "A L D" = Awake/Light/Deep), Zeiger wandert in 1,5 s von A nach D und zurück. Leinwand: Text "HYPNAGOGIA" oben (klein, 11 px, Laufweite +10 %, weiß 80 %) bei f1020-1090; beim Sinken überlagert dunkler Balken mit Text "DEEP SLEEP" (weiß-lila, durch Gittertür unscharf).

### 3e. Röntgen-Layer (D/E)
Siehe Abschnitt 4: Effekt-Rezept.

## 4. Effekte (Rezepte)

1. **X-Ray / Transparenz-Kopf** (12,3-18,8 s): (a) Scanline = horizontaler Balken 6-10 px hoch, Kern weiß, Glow cyan (#6ad0ff) 40 px Blur, Alpha 90 %, läuft in 8 f von y=Kopfoberkante bis y=Füße (f373-380), zweiter Pass hell-weiß am Boden f378-382. (b) Figur-Fill 30-40 % Alpha Hellblau (#5ab4e8), Outline 3 px #7fd0ff, Haare/Hemd/Gesicht verschwinden; Rest (Gesicht) wird "ausgeblendet" per Maske hinter der Scanline. (c) Gehirn: 2D-Sprite rosa (#e88a9a mit dunklerem Falten-Muster), 30 % der Kopfbreite, plus kleines Zettel-Icon (Kreis + Linie = "Notiz/Pin") am Hirn. (d) Nerven/Rückgrat: Polyline vom Gehirn zum Kugelkontakt, Zustand "schlafend" = grau-violett (#8a7fa8), "wach" = gelb-weiß (#fff0a0) mit Glow, Impuls läuft von Gehirn zu Boden in 12 f (f536-548). (e) Beim Rück-Reveal läuft die Scanline in umgekehrter Richtung (f556-563) und die Figur wird wieder normal gerendert (Maske unterhalb der Linie = Röntgen, oberhalb = normal).
2. **Schallwellen-Ringe**: 3-4 konzentrische Bögen (nur obere Halbkreise), Linie weiß 2 px, Alpha 70 -> 0, Radius 20 -> 90 px in 15 f, Versatz 3 f je Ring; Mittelpunkt = Aufprall-Teller. Beim Schreck (f1020/f1035): Ringe hellblau, zweimal. Kopf-Vibrationslinien (kurze Bögen links/rechts vom Kopf, 3 Stück, f552, f575-600).
3. **Sparkle** (Kugel-Glanz): weißer 4-Zacken-Stern, 18 px, Scale-Pop 0 -> 1 -> 0 in 6-8 f, auf Kugel-Highlight, 2x pro Sekunde (f240-270, f1140-1170).
4. **Unterwasser-Look**: Farbgrade Teal/Navy, Caustic-Overlay (additiv, 25-40 % auf Figur), God Rays, Bläschen, Debris, Wasserlinie. Figur-Textur: blau getönt statt Brauntöne (siehe 3a).
5. **Dissolve** statt Schnitt: lineare Alpha-Mischung 6-10 f, die beide Bilder sichtbar (Doppelbelichtung ~50 % in der Mitte), Kamera des Zielshots läuft schon währenddessen, Caption springt nicht.
6. **Augen-Zoom-Match-Cut**: f853-863: Iris-Radial-Gradient (blau #1f63c8 -> #6fd0ff, 36 radiale Streifen, Glanzpunkt weiß oben links als Rechteck), Zoom 1 -> 12 in 10 f, Pupille wird kreisrundes Loch mit Zielbild (Kork) darin, danach Loch füllt Bild.
7. **Traum-Overlays**: keine Wolken/Blur-Träume; "Traum" = Aufzug + Unterwasser + Korkwand als Metaphern-Welten.

## 5. Figuren (Pose, Mimik, Aktion)

Die eine Figur (braune Haare, blaues Hemd) erscheint in 4 Zuständen: normal (Bühne), transparent/blau (X-Ray), unterwassergetönt (Infografik), blass-blau (Aufzug). Zweite Figur: Edison-Typ (graue Haare, schwarzer Anzug mit Fliege), fast identischer Rig, warm beleuchtet.
Mimik-Katalog (Zeit): Schlafen (Striche, 0-2,6 s), Schreck-Augen mit Brille (2,67-3,0 s; 18,8-19,3 s), Smirk (3,0-4,0 s; 38,5 s), Skeptik/Halb-Lid (4,0-7,0 s), Lächeln mit geschlossenen Augen (6,5-7,3 s), Genervt-Brauen (19,3-20,6 s), Edison-Dösblick (20,7-22,3 s), Edison-Wink (22,8-23,9 s), Augen weit + Schweiß (34,0-35,5 s), Breites Zahn-Grinsen (36,5-38,3 s).
Aktion: fast alle Posen sind Sitzen auf Stuhl, Arme als dünne Stäbe; Handlungen sind sparsam: Kugeln halten (3-10 s), Hände sinken (15 s), Kugel fällt (16 s), Notizblock hochhalten (36,5 s). Kopf-Tilt 3-8° pro Beat, Dauerhaftes leichtes Nicken (Idle ±2°).

## 6. Wörtlich oder nicht (Bild vs. Satz)

Bild illustriert Wort für Wort (Literal): "steel balls" (Kugeln im Bild, 1,0 s), "metal plates" (Teller), "sit down" (Figur sitzt), "hold a steel ball in each hand", "hands go limp" (Hände sinken, 15,0 s), "smash into the plates" (Kugel schlägt, 16,5 s), "noise" (Ringe), "jolts you awake" (Impuls + Scanline), "Thomas Edison" (Wechsel zum Edison), "before sleep / Light sleep / Deep sleep" (Tiefenskala), "hypnagogia" (Titel + Close-up), "connecting ideas" (Korkwand mit Fäden), "magnet car" (Karte), "wake up holding idea instead of balls" (Notizblock statt Kugeln: wörtlich + Pointe).
Metaphorisch: "brain" (Gehirn im transparenten Kopf), "hits a strange halfway state" (Wasser/Lila-Zone mit "???"), "sink right past it" (Aufzug nach unten, Skala A-L-D), "in the middle of it" (Leinwand mit Magnet Car sichtbar, Figur hellblau).
Sehr nah an den Worten (Bild-Wort-Abstand <0,3 s): fast überall; bei "Sounds the worst nap ever" wird die Mimik der Satzaussage gespielt (Genervt-Brauen + Frown).

## 7. Skript-Struktur (Modus)

Kein "Imagine you". Stattdessen "If you ..., you might ... ": Bedingung -> Verheißung (Hook in Satz 1, 3,9 s). Aufbau:
| Zeit | Beat | Funktion |
|---|---|---|
| 0-3,9 s | "If you fall asleep holding steel balls, you might wake up a genius." | Hook (bizarres Versprechen, Fragen offen) |
| 3,9-12,3 s | "See. First, you put metal plates ... hold a steel ball in each hand. Then you just let yourself drift off." | Anleitung (Du-Form, Imperativ, 4 Schritte, "Rezept") |
| 12,3-18,8 s | "Now, here's the weird part. The second you fall asleep, your hands go limp. The balls smash into the plates, the noise jolts you awake." | Wendung/Mechanik, Röntgen-Erklärung |
| 18,8-20,7 s | "Sounds like the worst nap ever." | Pointe / Einwand des Zuschauers (Mini-Gag) |
| 20,7-23,9 s | "But Thomas Edison used it on purpose. That's because right ..." | Autorität (Edison) + Kausalitätsfrage |
| 23,9-28,4 s | "... before sleep, your brain hits a strange halfway state called hypnagogia." | Erklärung (Infografik), Fachwort |
| 28,4-31,5 s | "It starts connecting random ideas. Normally you would ... you're ..." | Mechanismus (Ideen-Netz) |
| 31,5-36,3 s | "... sink right past it, forget everything. But the crash yanks you out in the middle of it." | Problem + Auflösung (Aufzug-Metapher) |
| 36,3-39,1 s | "So you wake up holding the idea instead of balls." | Payoff = Wort-Spiel zur Eröffnung (Hook-Rahmen, Callback "balls") |
~100 gesprochene Wörter, 2,6 Wörter/s (Captions 1 Wort je Einblendung: 112 Captions, Median 0,33 s, 90 % <0,57 s, max 0,87 s). Caption-Position y = 70 % Bildhöhe, zentriert, weiße fette Sans, schwarze Outline ~3 px, Schatten (bei Kork zusätzlich leichter Glow). Captions bleiben auf allen Layern (auch Infografik).
Sprecher: Du-Form; Länge unter 40 s (Brief-Referenzen 61-67 s) = deutlich dichter, kein Mittelteil-Füllmaterial.

## 8. Witz-Mechanik

1. **Wörtlicher Hook/Callback**: "steel balls" (Satz 1) -> "instead of balls" (letzter Satz); Bild kehrt auf identischen Set + identische Kameraposition (Untersicht, CU) zurück, Figur hält jetzt "Idee" statt Kugeln. Rahmen + visuelle Symmetrie.
2. **Einwand-Pointe**: "Sounds the worst nap ever." mit Genervt-Mimik direkt NACH dem Lärm-Moment (Beat 18,8-20,7 s). Zuschauer-Stimme wird von der Figur ausgesprochen.
3. **Aufzug-Metapher + Schreckmoment**: Sinkende Figur (ruhig, 2,5 s Stille) -> Crash (Schallringe + Schweißtropfen-Gesicht, nur 0,5 s) -> Grinsen. Aufbau 3 Beats: Ruhe, Schreck, Triumph; jeweils im selben statischen Shot (kein Schnitt, nur Mimik/Licht ändert sich).
4. **Brillen-/Schnurrbart-Gag** (18,8 s): Kurzer Tonwechsel - Gesicht verwandelt sich in "intellektuellen" Typ, dann in Genervt. Reaktions-Gag ohne Worte, 0,5 s.
5. **Edison-Wink**: der Autoritätsbeat bekommt am Ende einen Wink (Komplizenschaft zum Zuschauer) = Humor-Marker vor dem Erklärteil.

## 9. NEU gegenüber v01-v05 (nach STYLE_BIBLE/Brief; v01-v05 nur über die Sheets verglichen)

- NEU: Infografik-Layer (Wasser-Tiefenskala + Wellenform + Labels) im selben Video, nahtlos mit 3D-Figur kombiniert (Kamera zoomt vom Chart in die Figur).
- NEU: X-Ray-Transparenz mit Scanline-Wisch als Szenenübergang und als Erklärung innerhalb des Körpers (Gehirn-Sprite, Nervenimpuls).
- NEU: Fast ausschließlich Dissolve/Match-Cut statt Cuts (dort Hard Cut bei v01-v05 vermutlich Standard).
- NEU: Match-Cut Auge->Pupille->Korkwand (Zoom-through als Übergang).
- NEU: Zweiter Charakter mit eigenem Welt-Licht (Edison, Bernstein, 201 Sättigung) für Autoritäts-Beat.
- NEU: Metaphern-Welten als Räume (Aufzug, Unterwasser, Korkwand) statt realer Schauplätze; Verweise auf das Hero-Set sind der Rahmen (Anfang/Ende).
- NEU: Titel-Lower-Third (HYPNAGOGIA) zusätzlich zur Caption.
- NEU: Hochwinkel-POV-Shot (C), 1,7 s, der den Zuschauer in die Figur setzt (Blende-Vignette 0,16).
- NEU: Ton/Bild-Synchron: Schallringe sichtbar (Wellen) statt nur Audio.
- Kürzere Länge (39 s statt 61-67) bei höherer Beat-Dichte (14 Beats, Ø 2,8 s).

## 10. Übertragbare Regeln (für cartoon-3d-short)

1. Hero-Set mit EINER Glühbirne als Spot: Birne im Bild sichtbar halten, Spot-Kegel 20 %, Ecken/Mitte = 0,40-0,50, restlicher Raum 15-25 % Luma. Gleiches Set mit anderer Kameraposition = anderer "Ort" (Dissolve 6 f).
2. Pro Welt eigene Farbtemperatur (Rot/Blau-Verhältnis: Hero 1,5, X-Ray 1,0, Edison 3,5, Wasser 0,46, Kork 2,5, Aufzug 1,7). Weltwechsel = Dissolve 6-10 f, nie Cut außer Hard Cut für "Erschrecken" (1x pro Video, f536).
3. Shot-Raster: 14 Beats / 39 s; Min 0,33 s, Median 1,8 s; mindestens EIN Beat >4,5 s ("Hold" mit reiner Mimik-Komik) pro Video; 1 Pull-back-Eröffnung (CU -> wide in 28 f, Ease-out).
4. Infografik-Layer als eigene Szene im Stack: Canvas2D-Weltebene mit Skala + Labels + Wellenform + Figur-Sprite; Kamera = 2D-Transform (Zoom 0,45-5, Ease-in-out), Dauer 4-5 s. Labels in Weltkoordinaten hinter Figur, Captions davor. Siehe Abschnitt 3a (Hex-/px-Werte).
5. X-Ray-Rezept (Abschnitt 4.1) als Pipeline-Pass: Figur zweimal rendern (opak + Outline-Fill 35 %), Scanline-Maske in y; Gehirn-Sprite und Nerven-Polyline als Canvas2D-Overlays.
6. Sound sichtbar machen: Schallringe (3-4 Bögen, 15 f) sync zum SFX.
7. Fachwort doppelt: Caption + Lower-Third (28 px, +8 % Tracking, 85 % Höhe, 1,0 s).
8. Caption: 1 Wort je Einblendung, Median 0,33 s, y = 70 %, ~2,6 Wörter/s Sprechtempo.
9. Rahmen: Letzter Satz wiederholt Hook-Wort ("balls"), letzter Shot = Hero-Set wie Anfang, Figur mit Requisit der Lösung (Notizblock) = visuelle Belohnung.
10. Match-Cut-Rezept für Metaphern-Übergang: Zoom auf Detail (Iris) -> Detail wird Loch -> Zielwelt (Korkwand) wächst aus dem Loch, 10 f.

## 11. Top-5 Verbesserungen für unsere Pipeline
1. Infografik-Szenentyp bauen (Wasser/Tiefenskala + Wellenform + Labels, 2D-Kamera) - größter Neuwert.
2. Dissolve-Übergangssystem 6-10 f mit Doppelbelichtung als Standard statt Cut.
3. X-Ray-Pass (Scanline + Transparenz + Organ-Sprite).
4. Metaphern-Welten-Bibliothek (Aufzug, Korkwand, Unterwasser) mit eigener Farbtemperatur.
5. Rahmen-Struktur im Skript: Hook-Wort -> Callback + Requisit-Wechsel am Ende.
