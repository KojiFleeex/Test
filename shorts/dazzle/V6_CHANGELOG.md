# Dazzle V6 – Changelog (Grundlage: Regiebriefing `BLOKY_DAZZLE_V6_START.md`)

Unverändert: englische Aufnahme, Text, Wort-Timing, 1253 Frames / 30 fps / 41,77 s / 1080×1920, Trennung „vorgestellte Szene“
vs. „historisch nicht bewiesen“, Stil (Bohnenköpfe, Sockel mit Goldrand, Gartentisch-Diorama). V5b bleibt erhalten
(`dazzle_v5b_1080.mp4`, Frames `engine_v2/out_dazzle/`, Git-Tag `dazzle-v5b`).
Claude bewertet sich nicht mit Noten; X1 (ChatGPT) und X2 (Creator) stehen aus.

## Was sich geändert hat (Zeit = Videozeit)

### Hook 0–3,33 s (Probe 1)
- Kamera auf beide Figuren (HOOK → HOOKE), Köpfe auf Augenhöhe statt angeschnitten.
- Pinselstiel biegt sich sichtbar als Bogen (Biegung in der senkrechten Ebene), Ruck, Zurückfedern, verschmierte Borsten.
- Zwei dicke Tropfen laufen aus der frischen Farbe über Weiß und bleiben; nur der frische Rand glänzt ~0,3 s (Rauheitsmaske `prev`).
- Offizier: stetiger Übergang beim Loslassen (fällt zurück, stolpert, Hände fliegen hoch), Mütze schwingt nach (`capLag`).
- Malerin tritt erst nach dem Hook auf (verdeckte vorher das Zurückfedern); Matrose aus dem Hook-Bild.
- Ton: trockenes Kratzen → elastischer Ton (synthetisch, `boing`) → nasser Klatscher beim Ruck.

### Lappen-Gag 4,7–8,5 s
- Lappen flach angedrückt, schnelles Schrubben rechts neben ihm (nichts verdeckt ihn mehr).
- Ihr Pinsel kommt von rechts, ein kurzer Strich über die geschrubbte Stelle; er reißt den Lappen weg, die Hand wischt kurz ins Leere.
- Er schaut auf den (jetzt gestreiften) gelben Lappen vor der Brust, dreht sich langsam (9 Frames) zur Kamera, 12 Frames Stillstand.

### Verlustbuch 8,6–11,5 s
- Pro versenktem Modell erst Blick hoch, dann Strich; Modelle 6+7 verschwinden während eines langsamen Strichs (Kopf unten).
- Beim achten: Bleistift bleibt in der Luft, erst Augen hoch, dann Kopf, dann sinkt die Buchhand; der letzte Strich fehlt.

### Rollo 11,7–14,5 s
- Selbstgefällige Pose gehalten, Lächeln bleibt 2 Frames nach dem Rollo-Stopp; Rollo stoppt hart, untere Leiste schwingt einmal.
- Er gibt beim zweiten (dunklen) Rollo auf (Schultern sacken); ihr Blick ist schon beim Pinsel, der sichtbar auf dem Tisch liegt.

### Studio 14,6–21,8 s (Probe 2, wichtigster Umbau)
- PAINT-Kamera auf der freien Seite des Modells, Malerin rechts in 3/4: misst die Schräge mit dem Stiel (ein Auge zu),
  ein flüssiger Strich, prüft mit geneigtem Kopf; Pinsel bleibt unter der Augenlinie.
- Drehscheibe: Schnipp, polierter Messingnagel mit Glanz läuft auf dem Rand mit; Wilkinsons Finger folgt dem Bug und stoppt,
  sie hebt eine Braue; Modell frei.
- Fernrohr: Beugung über Hüfte/Rücken/Nacken (Sockel flach), sie schiebt das Okular das letzte Stück zu ihm; Modell treibt im
  Ring aus und stoppt hörbar (Klick).
- Zeigen: er zuerst, sie 3 Frames später in die Gegenrichtung; danach wechseln nur die Augen.
- Jalousie-Fix: Schnur und Knauf hingen am Weltursprung (Floß) und sind jetzt im Studio.

### 22–33,3 s
- Kapitän duckt den Kopf, wenn die Klappe über ihm öffnet; Klappenton weiches Holz statt Messing.
- Ring: Spiegelung bricht kurz vor dem Schnitt auf (eigener Regler `uBrk`, nur Normalen, kein Schaum).
- Hufe: hohles Echo des letzten Hufs (4 Abgriffe, tiefpassgefiltert).
- Kapitän-Nahaufnahme: offene besorgte Augen am Schnitt, EIN Seitenblick, ruhiger Blick, Brauen ziehen sich auf „guesses“ zusammen.

### Mützen-Gag 33,33–35,5 s (Probe 3)
- Drei verschieden große Glas-Tropfen steigen aus dem Wasser vor dem dunklen Rumpf; die Glanzpunkte drehen sich weiter;
  der größte zieht nah an der Kamera vorbei zur Mütze; die Bildmitte bleibt frei.
- Matrose zieht am Ärmel, die Schulter des Offiziers gibt nach, dann richtet er sich demonstrativ auf (Brust raus).
- Mütze schwebt links vom Mast mit Himmelslücke; Landung ~35,0 s: 2 Frames gestaucht, sitzt danach schief.
- Offizier blinzelt einmal, dann wandern erst die Pupillen zum Matrosen, der Kopf folgt 4 Frames später.
- Ton: tiefer Doppel-Plumps, getrennt davon Rückspritzer und trockenes Stoffgeräusch.

### Bleistift 35,5–37,4 s
- Bleistift senkt sich entschlossen, schwebt knapp über dem Kästchen, geht zurück; das Kästchen bleibt leer.
- Ton: derselbe Papierkratzer wie im Verlustbuch, nach 2 Frames abgebrochen.

### Stirn-Wischen 37,4–38,8 s (Leitidee)
- Der gelbe Lappen geht zuerst Richtung bemalter Rumpf (wie bei 6 s), stoppt; Blick zum Matrosen; dann wischt er sich an der
  Schläfe die Stirn (Gesicht bleibt frei), Schultern sinken, Lächeln.

### Ende + Loop 38,8–41,77 s
- Beide Figuren näher zur Mitte; sie zeigt zuerst, er antwortet; am Ende schauen beide wieder aufs Schiff.
- Loop-Wipe neu: diagonaler Pinsel, Stiel im Winkel der Stange aus Frame 0; Durchgang 1 malt die Linse zu, nur 2 Frames ganz
  verdeckt (41,33–41,37 s), Durchgang 2 wischt frei, der Hafen erscheint direkt hinter der Borstenkante.

### Ton gesamt
- Mix −14,0 LUFS, True Peak −1,28 dBTP, Musik 19,4 LU unter der Stimme (Vorgabe ≥ 16).
- Mono: kein Pegelverlust (−14,01 LUFS). Effekte erreichen die Stimme nur bei 31,6–32,0 s (Herzschlag) und 34,4 s
  (Zeitlupen-Whoosh), beides V5b-Bestand. **Nur gemessen, nicht gehört.**

## Nach der Sichtprüfung des Vollrenders korrigiert (Shot-Nachrender von Schnitt zu Schnitt)
- 32,0–32,2 s: Kapitän drehte beim Seitenblick den ganzen Kopf ins Profil → Kopf bleibt zur Linse, nur die Augen wandern.
- 37,9–38,2 s: Lappen schwebte neben dem Sockel ohne Handkontakt → Lappen folgt der echten Hand, Ziel auf das Schanzkleid (erreichbar).
- Hinweis Technik: Die Engine hat Bewegungszustand aus früheren Frames. Ein Teilrender mitten im Shot (regie_qa `patch`)
  erzeugte deshalb an den Rändern Sprünge (Matrose, Arme). Nachgerendert wurde darum nur von Schnitt zu Schnitt
  (F951–991, F1119–1160); Frame-zu-Frame-Differenzen neu/alt innerhalb der Shots fast gleich.

## Ehrliche offene Punkte
- **Ton nur gemessen, nicht gehört** (U1): Mix, Mono-Verträglichkeit, Geräusch-Timing. Bei 31,6–32,0 s (Herzschlag) und 34,4 s
  (Whoosh) erreichen Effekte die Stimme (V5b-Bestand, nicht geändert).
- **Loop-Naht** F1252 → F0: gleiche Einstellung, aber Bildsprung etwa doppelt so groß wie ein normaler Frame-Schritt; ob man es
  in Echtzeit als Ruck sieht, ist ungeprüft (U3).
- **Gesäuberte Stelle beim Lappen-Gag** (6,4–7,2 s) ist bei Handygröße kaum sichtbar; der Gag lebt von Bewegung und Mimik.
- **Rollo-Leiste**: das Nachschwingen ist im kleinen Bild nicht erkennbar; Wilkinson bleibt links angeschnitten (wie V5b).
- **Augenschließen am Okular** (19 s) und **Kabinenschatten der Klappe** (23 s): nicht umgesetzt bzw. nicht sichtbar.
- **Zebras** 27,8–30 s: nur Ton geändert (Galopp, Flanke), Bild wie V5b.
- **Offizier-Seitenblick zum Matrosen** 38,0 s dreht den Kopf ins Profil (gewollt, liest sich als "schaut zu ihm"); das halbe
  Gesicht am Kopfrand wirkt im Standbild ungewohnt.
- **Bleistiftabstand** zum Kästchen (36,4 s) nur im 1080-Ausschnitt eindeutig, in Handygröße wirkt er fast aufgesetzt.
- Wirkung (Lächeln beim Offizier, folgt man der Malerin, spürt man die Erleichterung?) kann Claude nicht beurteilen (U4) → Fragen an ChatGPT.

## V6b – Korrekturen nach ChatGPT-Review V6 (`dazzle_v6b_1080.mp4`)
- 19,6–20,8 s: Ringblick frei (Malerin stand vor der Studio-Ringkamera).
- 13,5–15,3 s: Malerin liest die Schräge an Wilkinsons sinkendem Arm, Braue hoch, Pinsel kippt vor „So“, trägt ihn weiter; in der
  Nahaufnahme ein Auge zu, Stiel schräg am Modell; Borsten spreizen/federn, frischer Rand glänzt nass.
- 37,9–38,7 s: Tuch 5 Frames früher, 9 Frames Gleitkontakt an der Stirn, nachhängende Ecke, seitlich ab, Lächeln bis zum Schnitt.
- Offen: gehobene Braue der Malerin in Handygröße kaum lesbar; Materialprobe Tuch in 180×320 ohne sichtbaren Unterschied; Ton nur gemessen.

