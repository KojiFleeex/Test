# v06 Shot-für-Shot: "The Window That Breaks Japans Gambling Law" (45,03 s, 1351 Frames, 480x854, 30 fps)

Methode: Frame-Differenz (96x171) + Sicht von Frames alle 0,5 s + 160x284-Streifen um jede Übergangsstelle (Ordner `shots_v06/tr/*.jpg`)
+ Kamerabewegung per LK-Optical-Flow/Affine (Skript `shots_v06/cam.py`, Captions-Zeile maskiert). Frames 0-basiert.
ACHTUNG: `transcripts/v06_words.json` existierte nicht (Ordner leer, Stand 10:47 UTC). Gesprochene Wörter = eingeblendete Captions
(Stichprobe 0,5 s), Wortzeiten daher auf ca. +-0,25 s. Wörter/s und Wortzahl unten sind Schätzungen.
Kamerawerte: tx/ty in Bildbreite/-höhe pro s, Zoom in %/s (+ = Push-in), Rotation in Grad/s.

## 1. Kernbefund in einer Zeile
13 Shots, 12 Crossfades (3-6 Frames, Median 5), **0 harte Schnitte, 0 Whip-Pans, 0 Flash-Schnitte**. Jeder Ortswechsel = Crossfade,
oft mit gleichzeitig weiterlaufender Kamerabewegung. Mittlere Shot-Länge 3,46 s (Median 2,78), Ausreißer 10,15 s.

## 2. Shot-Tabelle
Zeiten: Shot-Mitte der Überblendung als Grenze. XF = Crossfade (Frames, Länge). "Wörtl." = wie wörtlich das Bild den Satz zeigt (1 = nur Stimmung, 5 = jedes Wort).

| # | Frames | Sekunden (Dauer) | Ort / Inhalt | Wörter (Caption) | Wörtl. |
|---|---|---|---|---|---|
| 1 | 0-60 | 0,00-2,00 (2,00) | Gasse, Nacht, Hinterhof | Gambling illegal Japan. (Yet) | 2 |
| 2 | 60-139 | 2,00-4,63 (2,63) | Neonstraße -> Vogelperspektive | there's a gambling hall almost every street | 4 |
| 3 | 139-242 | 4,63-8,07 (3,43) | Pachinko-Halle, Gang entlang | inside, thousands machines flashing screaming, while people | 5 |
| 4 | 242-314,5 | 8,07-10,48 (2,42) | Halle, Gang seitlich, Eimerträger | carry buckets full of balls. Police | 5 |
| 5 | 314,5-415,5 | 10,48-13,85 (3,37) | Eingang "Prize Hall", Polizist | stroll past the door, nobody ever arrested | 5 |
| 6 | 415,5-494 | 13,85-16,47 (2,62) | Halle, Spielautomat 777, Tourist | So you win yourself, and cash it in. | 5 |
| 7 | 494-565,5 | 16,47-18,85 (2,38) | Prize Counter, Totale | But [at] the counter, give [you a] single yen. | 4 |
| 8 | 565,5-722,5 | 18,85-24,08 (5,23) | Prize Counter, Halbnah (Gegenschnitt-artig, anderer Cam-Setup) | Instead you can [get] cookies, chocolate, bottle shampoo, few tiny plastic tokens. | 5 |
| 9 | 722,5-809,5 | 24,08-26,98 (2,90) | Ausgangstür "Thank you" | The guy in front takes tokens, straight outside. | 5 |
| 10 | 809,5-1114 | 26,98-37,13 (10,15) | Nachtgasse, Fenster-Kiosk | You follow him around the corner, little window, a wall, sign. You [see] that window part of gambling hall. Technically a separate shop... buy those exact tokens | 4 |
| 11 | 1114-1224,5 | 37,13-40,82 (3,68) | Halleneingang außen, Warteschlange | only [takes] out prizes. So the hall [sells] prizes; the shop is just buying | 5 |
| 12 | 1224,5-1308 | 40,82-43,60 (2,78) | Kiosk-Nahaufnahme, Hand | He slides tokens through a hand, over cash, | 5 |
| 13 | 1308-1351 | 43,60-45,03 (1,43) | Gasse, Tableau mit Polizist | and on paper. Nobody gambled. | 5 |

Crossfades (Frames, jeweils komplett gemessen): 58-62 (5), 137-141 (5, mit senkrechtem Türrahmen-Streifen im Mischbild), 241-244 (4),
312-317 (6), 413-418 (6), 492-496 (5), 563-568 (6), 721-724 (4), 807-812 (6), 1112-1116 (5), 1223-1226 (4), 1306-1310 (5).
Median 5 Frames = 0,17 s. (Altes Wissen: 6-8 Frames; hier kürzer und lineares Alpha ohne Blur/Flash.)

## 3. Details je Shot

### 1 Gasse (0-2,0 s) - Bookend
- Kamera: Eye-level/leicht tief, Medium-Wide, Push-in 40 %/s + Drift nach links-oben (tx -0,2, ty -0,2/s) = Rechts-Unten-Eintritt, kein Tilt, kein Dutch.
- Licht: Nacht, Luma 79, Sat 0,50, kalt-violett (R-B -8); Fensterkiosk als warmer Bloom-Punkt (weiße Lichtquelle mit Halo), violette Bodenreflexion. Neon ja (violett), Lampenlicht warm.
- Figuren: 3 + Katze. Tourist (orange Jacke, Kamera um den Hals) läuft im Vordergrund links aus dem Bild (nur Oberkörper, Riesenmaßstab, wirft Tiefe); sitzender Mann (grün Hocker, Krawatte, Stirnrunzeln/Traurig-Mund); Älterer auf gelber Kiste (Grinsen, Augen zu, Sonnenbrille-artig). Stehende Posen, bored/deadpan.
- Props: Getränkekisten (rot/gelb), Fahrrad mit Korb, Klimaanlage, Rohre, Pflanze, Katze (Kalikokatze) - alles 3D, keine Texte lesbar.
- Bild illustriert nur Setting: "Gambling illegal Japan" -> verbotene Gasse mit zwielichtigen Typen (Stimmungs-Gag, nicht wörtlich).

### 2 Neonstraße (2,0-4,6 s)
- Kamera: Start Straßenniveau (Low, Weitwinkel, Fluchtpunkt tief), dann **Crane-up/Tilt-down** zur Vogelperspektive (Zoom -30 bis -57 %/s = Zoom-OUT bzw. Rückwärts, tx +0,3-0,5/s, ty +0,2/s, Rotation 4-6 Grad/s = leichter Dutch-Roll beim Aufstieg). Ease: schneller Mittelteil (Frames 80-100), keine Stoppphase.
- Neon-Gag: Frame 72-74: das Pachinko-Schild (Pink, Pfeil nach unten) **schaltet binär an** (Flackern 72 an, 73 aus, 74 an; dann Glow-Pulsieren). Wirkt wie 3-Frame-Flash, ist aber Emissive-Toggle, kein Szenenwechsel.
- Licht: kaltblau (R-B -39), Sat 0,62 (höchste), nasse Straße mit Spiegelungen (Pink/Cyan/Orange), Fenster als orange Punkte, Bokeh-Passanten im Hintergrund.
- Figuren: 2 (Tourist orange, Mann dunkelblau) stehen am rosa Eingang, klein, Blick in Kamera. Hintergrund ~15 Mini-Sprites als Bokeh-Punkte.
- Wörtl.: "gambling almost every street" -> Straße voller Neonschilder, Vogelperspektive zeigt "jede Straße".

### 3 Pachinko-Gang (4,6-8,1 s)
- Übergang 137-141: Mischbild enthält senkrechte Streifen (Türrahmen), Vogelperspektive wird per Crossfade zur Innen-Fluchtpunktperspektive. Kamera kommt aus dem Zoom-out-Zustand in einen **Push-in 95 %/s (erste 0,3 s), dann 50 %/s, bremst auf 23 %/s**. Ab Frame 150 fliegt die Kamera ca. 2 s fast geradeaus durch den Gang (Fluchtpunkt zentriert, Eye-level, 1-Punkt-Perspektive, leichte Rotation -7 Grad/s kurz bei Frame 167).
- Licht: warm (R-B +55), Luma 114 (hellster Teil neben Counter), Leuchtstoffröhren-Decke als Lichtquelle, rotes Teppichmuster (Rauten), rote Hocker, Schwarz/Chrom-Automatenreihen. Rote Lichtpunkte (Warnleuchten/Glow-Partikel) flackern ab 6,5 s ("screaming").
- Figuren: ~14 Sitzende gleich aussehend (Instanzen, verschiedene Haarfarben), Vordergrundfiguren 5,0-6,5 s riesig im Bild (Kamera schiebt sich an ihnen vorbei: Köpfe halb im Bild, Dopplungs-Tiefe), gelangweilte halb geschlossene Lider, Brille bei einigen. Keine Aktion, Starren.
- Props: Textschilder "¥4 PER BALL", "¥20 SLOTS", "ISLAND 9/11", "NEW MACHINES" (englisch+JP lesbar, in 3D auf Automaten).
- Wörtl. 5: "thousands of machines" = Gang mit hunderten Automaten; "flashing/screaming" = rote Glow-Partikel.

### 4 Eimerträger (8,1-10,5 s)
- Kurzer 4-Frame-Crossfade bei 241-244 innerhalb derselben Halle: Kameraposition wechselt von zentriertem Gang (Fluchtpunkt Mitte) auf **diagonalen Seitenblick mit Parallax der roten Hocker** (Vordergrund-Hocker groß, unscharf). Push-in 37-45 %/s, Drift links-oben, am Ende Ease-out (10 %/s).
- Figuren: Eimerträger = schwarzer/roter gestapelter Turm (Sprite, Person verdeckt; nur Beine sichtbar), später mit Oma (Brille) daneben. Steel-Balls als weißliche Kugelhaufen.
- Gag: Eimer ist größer als die Person (Übertreibung "full of balls").
- Wörtl. 5.

### 5 Prize-Hall-Eingang / Polizist (10,5-13,85 s)
- Kamera: Eye-level, Medium-Totale, **fast statisch**: Drift 0,14 -> 0,02 /s (Ease-out nach Crossfade), Zoom +1 %/s. Rotation -3 Grad/s in den ersten 10 Frames (Nachschwingen), danach 0.
- Licht: Außen violett/magenta Neon (Luma 81, R-B +9), Innenraum der Tür warm-gelb (Doppelstimmung Außen kalt/Innen warm = Türrahmen als Bildrahmen). Schilder: "新台入替 NEW MACHINES", "PRIZE HALL / PACHINKO - SLOTS" (lesbares Schild, groß), "7", Glas-Schiebetür.
- Figuren: 2. Polizist (blaue Uniform, Mütze, Handschellen am Gürtel) geht in 3 s von rechts nach links (Walk-Cycle, Sprite-Stand bobbing), Gesicht deadpan, **am Ende (13,0 s) Lächeln mit geschlossenen Augen** = Gag: er grinst an Oma mit Eimer vorbei. Oma mit Eimer zieht in Tür vorbei.
- Wörtl. 5 ("stroll past the door, nobody ever arrested" = Polizist spaziert vorbei).

### 6 Spielautomat / Gewinn (13,85-16,5 s)
- Kamera: Eye-level, Medium, schräge Halle (Automatenreihe diagonal rechts), Zoom -4...-5 %/s (leichtes Zurückziehen), tx -0,07 -> -0,24 /s: **Folgt dem Tourist beim Weggehen** (Follow-Object, Drift in Gehrichtung).
- Figuren: Tourist (orange). Expression-Sequenz in 2,5 s: 14,0 Grinsen (Brille) -> 14,5 zusammengebissene Zähne ("Jubel") -> 15,0 Zähne/Lächeln, hält Tüte -> 15,5 smug, Seitenblick -> 16,0 dreht um (Rückenansicht = nur Haarkappe). Hintergrund: Oma in Rot, links ein Kugelkasten mit Kugelstrom (Partikel: Kugeln "gießen" aus Kasten, Frames 448-456) und Wagen.
- Effekt: Slot-Walzen "777" drehen 415-428 von blau 7-8-9 zu orange 777 mit Glow (Emissive-Wechsel blau->orange), rotes Glühen oben (Lampenflackern).
- Wörtl. 5 ("you win" = 777; "cash it in" = Tüte tragen).

### 7 Prize Counter Totale (16,5-18,85 s)
- Kamera: Eye-level, Totale. **Fahrt auf den Counter zu**: Zoom 27-35 %/s, tx -0,2/s, ty -0,2/s (Push + Arc). Rote Absperrkordel im Vordergrund links (Foreground-Streifen, Blur) streift bei Übergang durchs Bild (Frame 493-497 = Parallaxeffekt, wirkt wie Wischer).
- Licht: **wärmster/hellster Block** (Luma 163, R-B +65, Sat 0,37 = niedrigste), Ladenlicht, Regale aus Süßigkeiten (Pastellfarben).
- Figuren: 2: Tourist (Mundwinkel, Lächeln -> Stirnrunzeln) und Verkäuferin (schwarzer Bob, Fliege, geschlossene Augen lächelnd = Dauer-Lächeln, keine Expression-Änderung). Verkäuferin steht stets frontal.
- Texte: "PRIZE COUNTER" (EN+JP), "THANK YOU ありがとうございました", "WELCOME いらっしゃいませ" (Fußmatte).
- Wörtl. 4. Das Wort "yen" fällt ~18,0 s mit Tourist-Verwirrung (ratlose Augenbraue 18,0).

### 8 Prize Counter Halbnah (18,85-24,1 s) - längster "Dialog-Shot" ohne Cut
- Neuer Cam-Setup per 6-Frame-Crossfade (563-568): näher, Tourist links groß (Kopf ~25 % Bildbreite), Verkäuferin rechts, Tresen vorn. Danach Kamera fast eingefroren (Zoom 4-8 %/s, Drift 0,03/s = fast statisch), weiter Zoom auf 8 %/s Mittelteil.
- **Props poppen synchron zum Wort**: 19,5 "cookies" -> grüne Matte + Schachtel "CHOCO"; 20,0 "chocolate" -> weitere Schachtel; 20,5 "bottle" -> blaue Flasche; 21,5 "shampoo" -> Tourist hält Flasche; 22,5 "tiny" -> Flasche in Hand. Sprites mit Pop-In (Scale 0 -> 1.1 -> 1, geschätzt 3-4 Frames).
- Expression-Kette Tourist (Wortgenau): 18,5 Skeptisch-schief; 19,0 Smirk; 20,0-20,5 gelangweilt halb zu; 21,5 Augen weit offen + breites Grinsen (Brillen-Gesicht) = Überraschung/Gier; 22,0 Zähne-Grinsen; 22,5 Auge zu, lächelnd; 23,0-23,5 **Smirk -> Skepsis, Blick zur Seite/ins Publikum** (Punchline-Blick auf "plastic tokens").
- Verkäuferin: durchgehend geschlossenes Lächeln.
- Wörtl. 5 (Aufzählung = je ein Prop pro Wort).

### 9 Ausgang (24,1-27,0 s)
- Kamera: Eye-level, fester Totale, **Zoom 5-13 %/s sehr langsamer Push, tx/ty ~0**. Neue Figur: Typ in lila Hoodie mit Sonnenbrille/Mütze (Beanie) tritt von rechts neben den Tourist: beide Rücken zur Kamera ab 26,0 s.
- Gag: Schiebetür öffnet sich (766-772) und zeigt nächtliche blaue Straße "LUCKY STREET"; die Tür ist die **Brücke zwischen warm/Innen und kalt/Außen**; danach Crossfade 807-812 direkt auf die Gasse (gleiche Tür, andere Seite - Match-Cut per Türrahmen).
- Wörtl. 5.

### 10 Nachtgasse + Fenster (27,0-37,1 s) - 10,15 s, EIN Shot, 3 Kamerabewegungen
- 27,0-28,7: Kamera (Eye-level, Medium Wide) starte am Halleneingang (Prize Hall Schild, Vending Machine blau), **folgt dem lila Typ**: Zoom 29 %/s, tx -0,37 -> -0,23, ty -0,16 (Pan nach rechts-unten, d. h. Kamera schiebt nach rechts). Lila Typ läuft zum Fenster, Tourist folgt (links halb im Bild, Vordergrund-Blur).
- 28,7-30,2: Ruhephase (Zoom 6-10 %/s, Rotation -2 Grad/s = minimaler Dutch-Wackler), Gasse wird wieder identisch zum Bild von Shot 1 (Bookend, nur andere Cam-Position).
- 30,2-37: **zweiter Push-in** auf das Fenster: Start 37 %/s (Frame 928-946), exponentielles Auslaufen auf 2 %/s bis Frame 1100. Tiefenschärfe wechselt (Hintergrund wird unschärfer, Katze im VG unscharf), Fensterlicht Bloom (Halo, weiß-gelb). Total Zoom ca. 2,3-fach.
- Figuren: Tourist (links halb angeschnitten, Rückenansicht -> als Seiten-Foreground-Blur), Lila (Rücken, ab 36,3 s **dreht sich zur Kamera**: Sonnenbrille, Beanie -> Reveal-Gag, flacher Blick), Katze (Gesicht abgewandt, im VG).
- Licht: kaltblau (Luma 70, R-B -29), Fenster als einzige warme Quelle; violette Boden-Reflexion.
- Texte: Kiosk-Schild "OPEN", Lizenz-Schild an der Wand, rote Briefkasten-Box.
- Wörtl. 4: Der Kiosk "ist Teil der Halle" -> Gegenbild: Gasse leer, nichts zu sehen = Pointe bereitet durch 6 s ruhiges Bild. Hier fehlt Bildwechsel pro Wort: das gleiche Fenster 6 s lang (Spannung statt Information).

### 11 Halleneingang außen + Schlange (37,1-40,8 s)
- Kamera: **High-Angle (ca. 25-30 Grad Aufsicht)**, Medium-Wide; Drift langsam: Zoom 5-10 %/s, tx -0,05...-0,11 (Schwenk nach rechts). Neue Perspektive derselben Gasse.
- Figuren (Ablauf): 37,5 Blauhemd-Kunde tritt aus Halle (Lächeln, geschlossene Augen), geht zum Fenster -> 38,5: Warteschlange 4 Figuren (Tourist orange, Lila, Blauer, weiterer) -> Handlung "buying". Alles klein, Kamera sieht Köpfe von oben.
- Licht: Violett/Magenta Neon vom Schild links (Luma 71, R-B -8), rote Laterne rechts (Glow), Boden spiegelt.
- Wörtl. 5 (Kunde bringt Preis zum Fenster = das Wort "prizes").

### 12 Kiosk-Nahaufnahme (40,8-43,6 s)
- Kamera: **Close-Up/Medium Close, Eye-level**, Zoom 10 -> 8 %/s, kaum Drift. Lila Typ bildfüllend links (Kopf >35 % Bildhöhe), Kiosk-Fenster rechts mit "OPEN"-Schild, Maneki-Neko (Winkekatze) als Prop.
- Aktion: 41,0 legt Marke ab; 42,0 Hand durchs Fenster; 43,0 hält Geldschein (¥-Note, Sprite in Hand), 42,5 "over" = Hand streckt sich. 
- Licht: Fensterlicht warm-weiß, kontrastreich, Luma 95, stark vignettiert.
- Wörtl. 5: "slides tokens through a hand, over cash".

### 13 Tableau (43,6-45,03 s)
- Kamera: Medium-Totale auf Tisch/Bürgersteig (Eye-level-tief), **Zoom-Out -4,6 %/s**, leichter Drift (tx +0,03) = einziger Zoom-OUT-Ausklang, ruhig.
- Figuren: 5 Figuren im Gruppenbild: Polizist (blaue Mütze, deadpan) neben **Klemmbrett-Schild "PATROL LOG - GAMBLING: NONE [Häkchen]"** - das Häkchen wird in 1306-1311 **von leer zu gesetztem Haken** (Sprite-Switch/Draw-on, ca. 4 Frames); Lila, Blauer, Oma mit Locken lächelnd (44,5 s), Tourist sitzt mit Flasche auf Stufe.
- Wörtl. 5: Schild = Beweis für "Nobody gambled" (Text im Bild trägt die Pointe, doppelt: Stimme + lesbares Schild).
- Letzte Frame = letztes Wort, kein Outro/Fade/CTA.

## 4. Skript-Struktur (Zeitanteile, aus Captions rekonstruiert)
| Teil | Zeit | Anteil | Inhalt |
|---|---|---|---|
| Hook (Paradox) | 0-4,6 s | 10 % | "Gambling is illegal in Japan. Yet there's a hall on almost every street." (~14 Wörter, Muster "X is illegal, yet ...") |
| Setup / Ort | 4,6-10,5 s | 13 % | Halle: Maschinen, Eimer (Show, kein Erklärtext) |
| Escalation 1: Gesetz wird ignoriert | 10,5-13,9 s | 7 % | Polizei spaziert vorbei (Gag) |
| Escalation 2: Gewinn, Auszahlung | 13,9-24,1 s | 23 % | "you win and cash it in. But [the counter] won't give you a single yen. Instead: cookies, chocolate, shampoo, plastic tokens." |
| Mystery / Verfolgung | 24,1-31 s | 15 % | Ein Typ nimmt Marken, "straight outside", "you follow him around the corner" - Mikro-Neugier statt Frage |
| Mechanismus (Pivot ohne "You see") | 31-37 s | 13 % | "That window is technically a separate shop that just happens to buy those exact tokens." |
| Demonstration | 37-43,6 s | 15 % | Schleife komplett vorgeführt: Preis -> Fenster -> Bargeld |
| Punchline | 43,6-45,03 s | 3 % | "Nobody gambled." (2 Wörter + Gag-Schild) |

Was bei 45 s (statt 60-67 s) weggelassen ist:
- Kein benannter Protagonist, keine Hintergrund-/Geschichtsszene (kein "1948, law passed ..."), keine Zahlen/Statistik, keine Analogie ("Ever ...?"), keine kurzen Dialoge ("Wait, ...?"), keine zweite Pointe, kein "You see,".
- Erklärung = **gelaufene Handlung** (Tourist als Beobachter, "du folgst ihm"). Es gibt genau EINEN Ort-Loop (Gasse -> Halle -> Counter -> Gasse -> Gasse) und der Schluss spiegelt Shot 1 (Bookend: gleiche Gasse, gleicher Kiosk, gleiche Katze/Kisten).
- Wörter: ca. 125-135 in 45 s = ~2,9 Wörter/s (Schätzung, Transkript fehlte; alter Wert 3,7). Viele Pausen/Lücken: Captions bleiben 1-1,5 s auf Satzenden ("Japan.", "balls.", "tokens.") = ruhigeres Tempo und mehr "Luft" für Kamera.
- Satzzahl ca. 8; Satzlänge ca. 15 Wörter.

## 5. Shot-Längen-Statistik
Dauern (s): 2,00 / 2,63 / 3,43 / 2,42 / 3,37 / 2,62 / 2,38 / 5,23 / 2,90 / **10,15** / 3,68 / 2,78 / 1,43
- Mittel 3,46 s, Median 2,78 s, Min 1,43 (Schluss), Max 10,15 (Fenster-Shot). 8 von 13 Shots < 3 s; nur 2 > 4 s (5,2 und 10,2).
- 13 Shots / 0,75 min = **17 Shots/min**. Crossfade-Dichte 12 / 45 s = 0,27 pro s.
- Verteilung: 3 Shots in der Halle (Gesamt 8,5 s), Gasse 3 Shots (+1,4 s Tableau; Gesamt 16,8 s), Counter 2 Shots (7,6 s), Ausgang 1, Fenster/Halle-Außen 3.
- Kamera-Typen (ohne Crossfade): 7 von 13 Shots mit aktivem Push-in > 20 %/s im ersten Drittel, 4 mit Ease-out in die Ruhe (S5, S8, S9, S12), 1 Vogel-Crane (S2), 1 Zoom-out Ausklang (S13).

## 6. Ortswechsel
Gasse (S1) -> Straße (S2) -> Halle innen (S3-6) -> Eingang (S5 vor S6; Außen/Innen-Wechsel S4->S5 per Crossfade) -> Counter (S7-8) -> Ausgang (S9) -> Gasse (S10) -> Eingang außen (S11) -> Kiosk (S12) -> Gasse (S13).
Insgesamt **9 Ortswechsel** (jeder per Crossfade 4-6 Frames), davon 2 Doppelort-Brücken: Türrahmen (S9->S10 Tür öffnet auf nächtliche Straße; S3->S2 Crossfade mit Türstreifen). Innen warm (R-B +41 bis +65, Luma 95-163) vs. Außen kalt (R-B -45 bis -8, Luma 57-81) wird als Farbwechsel pro Ortswechsel eingesetzt: Farbtemperatur = Orts-Signal.

## 7. Licht pro Shot (Messung Bild ohne Caption-Zeile)
| Shot | Luma | Sat | R-B | Stimmung |
|---|---|---|---|---|
| 1 | 79 | .50 | -8 | Violett/Blau + warmer Fensterbloom |
| 2 | 79 | .62 | -39 | Neon-Blau, Pink/Cyan-Spiegelungen |
| 3-4 | 114-122 | .40-.42 | +55 | Orange-Gelb Innen, rote Teppiche |
| 5 | 81 | .55 | +9 | Magenta Außen / warmes Tür-Innen |
| 6 | 95 | .44 | +49 | warm, rote Ränder |
| 7-8 | 163 | .37 | +65 | hellster Block (Shop) |
| 9 | 156 | .36 | +41 | Shop hell |
| 10 | 70 | .53 | -29 | Dunkelblau, 1 warme Fensterquelle |
| 11 | 71 | .57 | -8 | Magenta-Violett |
| 12 | 95 | .49 | -1 | Kiosklicht-Gegenlicht |
| 13 | 57 | .60 | -45 | tiefes Blau (dunkelster Shot), lila Neon-Boden |
Bogen: kalt (Hook) -> warm/hell (Halle, Shop = "Spiel erlaubt/Belohnung") -> kalt/dunkel (Wahrheit in der Gasse). Alle Innenräume sind hell und warm, alle Außenräume Neon-dunkel.

## 8. Witz-Mechanik
1. **Deadpan-Kontrast**: Gelangweilte Gesichter (halb geschlossene Lider) in Pachinko-Gang vs. lautes Neon/"screaming"-Text; Polizist grinst (13,0 s) = einziger Gesichtswechsel mit Pointe.
2. **Übertreibungs-Prop**: Eimer größer als Person (S4).
3. **Aufzählung = Prop-Pop pro Wort** (S8): 5 Items in 4 s.
4. **Ruhe-Blick in die Kamera** (23-24 s, 36,3 s): zwei Smirk/Skeptik-Beats, Kopf zur Kamera = "Publikum-Blick".
5. **Reveal durch Drehen** (36,3 s): Figur steht 6 s mit Rücken zur Kamera; auf "tokens" dreht sie sich, Sonnenbrille + Beanie.
6. **Schilder tragen die Pointe**: "PATROL LOG: GAMBLING NONE [x]" - Häkchen wird live gesetzt (Frame 1306-1311).
7. **Tote Luft statt Witz-Tempo**: S10 lässt 10 s ein ruhiges Bild laufen, damit die Erklärung wirkt; Witze alle ~8 s (13,0 s / 21,5 s / 23,5 s / 36,3 s / 43,6 s).
8. **Bookend**: Anfangs- und Endgasse identisch (nur anderer Kamerawinkel) + gleiche Katze.
Es gibt keine gesprochenen Witze ("Even X was Y"), der Humor ist fast rein visuell.

## 9. ANDERS/NEU gegenüber v01-v05 (und altem Skill)
Vergleichsbasis: v05 (Piraten-Schiff: kräftige Primärfarben, Weitwinkel-Außenaufnahmen, mehrere Dialog-Figuren, Effekte wie Explosion/Lichtstrahlen, Wettersturm) laut v05_sheet + STYLE_BIBLE.
1. **Modernes, realistisches Setting statt Fantasy/Historie**: Tokyo-Gassen, Pachinko-Halle, Shop - viele **lesbare EN/JP-Schilder als 3D-Texturen** (PRIZE HALL, ¥4 PER BALL, PRIZE COUNTER, THANK YOU, WELCOME, OPEN, LUCKY STREET, PATROL LOG). Schilder = Teil der Pointe.
2. **0 Hard-Cuts, 0 Whip-Pan, 0 Flash-Cut, 0 Zoom-Through**: nur 12 kurze Crossfades (Median 5 Frames) + Kamerabewegung innerhalb der Shots. Alt: 12/20 Videos mit 0-1 Cuts, "Follow Object", Whip-Pans bei Orts-/Szenenwechsel. Hier ersetzt Crossfade fast alle Orts-Übergänge, nur ein Follow-Object-Move (S6 Tourist, S10 Lila).
3. **Weniger Shots / mehr Verweildauer** (13 Shots, 17/min; ein 10-s-Shot mit 2 Kamera-Phasen). Im alten Material Shot-Dichte nicht in Zahlen vorhanden, aber v05 zeigt in 65 s fast jede 3-s-Probe als eigene Szene (grob >20 Shots).
4. **Wenige Figuren, 1 durchgehende Hauptfigur** (orange Tourist mit Kamera; Hauptfigur wechselt Ausdruck 10x, ist fast in jedem Shot) + 5 Nebenfiguren; kein Dialog-Gespräch, nur Mimik.
5. **Dunkel/Neon-Ästhetik als Hauptlook**: 7 von 13 Shots Nacht/Neon (Luma 57-81), 4 Shots hell-warm Innen (Luma 114-163). Neon nass-spiegelnd (Straße), Pink/Cyan/Gelb-Pfeile auf Schildern. Bloom/Halo um Fensterlicht ist stark (weiß-gelbe Aura).
6. **Instanzen-Menge**: Pachinko-Gang mit >100 Automaten und ~15-20 gleichen Sitzfiguren (Instancing) + riesige Vordergrund-Köpfe (Parallax).
7. **Kurzer 45-s-Skript-Bogen ohne "You see," und ohne Analogie**: Pivot ist ein einzelner Satz ("technically a separate shop"), Rest = Schleife zeigen. Ende auf Wort, plus visuelle Pointe (Schild).
8. **Prop-Pop pro Wort** und **Häkchen setzt sich live** = Sprite-Mikroanimation als Pointe (statt Muzzle/Partikel).
9. **Foreground-Cutout**: Tourist/Katze/Kordel halb angeschnitten und unscharf im Vordergrund als Tiefenrahmen (S1, S7, S10).
10. **Licht-Toggle**: Neon-Schild geht binär an (Frame 72-74), Slot-777 wechselt Farbe - Emissive-Animation als Wortbeat statt Cut.
11. **Captions**: weiß fett mit Rand, 1-3 Wörter, bleiben an Satzenden ~1-1,5 s (statt strikt 1 Wort pro 0,27 s) - Wortrate ~2,9/s statt 3,7/s (Schätzung).

## 10. Übertragbare Regeln für story.ts
(Frames bei 30 fps; Werte aus den Messungen oben.)
1. **Shot-Raster**: Ziel 13-17 Shots pro 45 s; Dauer pro Shot 2,4-3,7 s als Normalfall, **ein** Anker-Shot 8-10 s für den Mechanismus, **ein** Schluss-Shot 1,4-2 s.
2. **Übergang = Crossfade 5 Frames** (Alpha linear 0 -> 1 über 5 f; Kamera läuft in beiden Shots weiter - nie stoppen). Variation 3-6 f. Kein Hard-Cut, kein Flash nötig; Whip nur bei Ortswechsel, wenn nötig. Mind. 1 Brücke mit Türrahmen/Tür als Match-Element.
3. **Kamera pro Shot**: Standard = Push-in; Startgeschwindigkeit 25-40 %/s Zoom, exp. Ease-out auf 2-8 %/s über ~1,5 s (halbwertszeit ~0,5 s). Einmalig Vogel-Crane mit Roll 4-6 deg/s (Hook). Ein Shot = ein Tempo-Profil, nicht konstant.
4. **Follow-Object nur 2x**: Kamera schiebt (tx 0,2-0,4 Frames/s) in Gehrichtung der Figur, Figur bleibt im 1/3-Punkt.
5. **Tiefe**: Immer 1 Vordergrund-Element halb angeschnitten + DoF-Blur (Katze, Kordel, Tourist-Rücken, rote Hocker), Hintergrund per Lens-Blur wächst über den Shot (Blur-Rampe über 3 s).
6. **Licht-Codes**: Innen = warm (R-B > +40, Luma 110-160, Sat ~0,4), Außen/Neon = kalt (R-B < -8, Luma 55-80, Sat 0,5-0,6). Jede Ortsänderung = Farbtemperatur-Sprung im Grade (kein Cut nötig). Warmquelle (Fenster) = Bloom + Halo-Radius ca. 15 % Bildhöhe.
7. **Neon**: Schilder emissive, 3-Frame-Toggle (an/aus/an) beim ersten Blick (Wortbeat), danach 1,5-Hz-Pulsieren 10-15 %. Nasser Boden: Spiegel-Plane mit 25-40 % Reflexion in Neonfarben.
8. **Figuren**: 1 Hauptfigur durch alle Shots (gleiches Kostüm, ein Prop als Marker: Kamera um den Hals), Nebenfiguren max. 3 pro Shot (ausgenommen Crowd-Instanzen). Ausdruck wechselt alle 0,5-1,5 s (10 Wechsel / 8 s im Counter-Shot); Standardblick: halb geschlossen/deadpan, Peak-Expression nur Zähnegrinsen oder Augen weit. Verkäufer/Statisten behalten **1** Dauerausdruck.
9. **Props pro Wort**: bei Aufzählungen Pop-In-Sprite synchron zum Wort (Scale 0 -> 1,15 -> 1 in 4 f), max. 1 Prop pro 0,5 s. Texte im Bild (Schilder) immer als Textur auf 3D-Fläche, EN + kleine JP/Zweit-Schrift; **Pointe als lesbares Schild** am Schluss (Häkchen setzt sich in 4 f).
10. **Skript-Template 45 s (Wörter ~125)**: Hook (Paradox, 14 Wörter, 4,6 s) -> Ort (6 s) -> Gag/Regelbruch (3,5 s) -> Belohnung/Mechanik Teil 1 (10 s, Aufzählung) -> Verfolgung (7 s) -> Mechanismus in 1-2 Sätzen (6 s) -> Demonstration der Schleife (6,5 s) -> 2-Wort-Punchline (1,5 s). Caption: 1-3 Wörter, auf Satzenden halten.
11. **Bookend**: letzte Szene in derselben Location wie Shot 1 (anderer Winkel, gleiche Nebenfiguren/Tier), spiegelt Hook.
12. **Ruhe-Shot**: 6-10 s ruhiges Bild (kaum Aktion, langsamer Push) an der Stelle, wo die entscheidende Erklärung gesagt wird, mit 1 Reveal-Gag (Figur dreht sich zur Kamera) am Ende.

## 11. Top-5 Verbesserungen für unsere Pipeline
1. **Crossfade-Übergangssystem (5 f) mit weiterlaufenden Kameras**: zwei Szenen parallel rendern, Alpha-Blend; ersetzt Hard-Cuts.
2. **Textur-Schilder (EN + JP) als Canvas-Text auf 3D-Quads** (PRIZE HALL, OPEN, THANK YOU ...) + Glow-Emissive; Pointe auf Schild.
3. **Exponentielle Ease-out-Kamera pro Shot** (Push-in 30-40 %/s -> 2-8 %/s, ~1,5 s) + Foreground-Cutout mit DoF.
4. **Emissive-Toggle-Animationen** (Neon an, Slot 777 orange, Häkchen) als Wortbeats; Bloom/Halo-Pass stärker für Fenster/Neon.
5. **Hauptfigur-Mimik-Bibliothek**: 8-10 Gesichter (deadpan, smirk, skeptisch, Augen weit, Zähne, ein Auge zu, Blick zur Seite, Rücken) + Walk-Cycle + Rückenansicht + Pop-In-Props; Instancing für 15-20 Statisten.

Dateien: Bericht `analysis/shots_v06.md`, Übergangsstreifen `analysis/shots_v06/tr/*.jpg`, Skripte `analysis/shots_v06/{tr.py,cam.py}`, Kontaktbögen `analysis/shots_v06/sheet0-5.jpg`.
