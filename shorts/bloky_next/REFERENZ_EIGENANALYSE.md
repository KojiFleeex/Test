# Referenz-Eigenanalyse (2026-12-16) · was ich selbst gemessen und gesehen habe

Quelle: die drei Referenzfilme und `dazzle_v7b_1080.mp4`, dazu `BLOKY_REFERENZANALYSE.md` und `BLOKY_Bildwechsel.csv` (nur gezielt gelesen).
Methode: Kontaktbögen 1 Bild/s über jeden Film (alle drei Referenzen + V7b), ein dichter Bogen (8 B/s) für Skiflugzeug 3,5-9 s,
automatische Schnitterkennung `ffmpeg scene > 0,28`. **Grenzen:** Schnitterkennung übersieht Schnitte zwischen ähnlichen Bildern
(Mauer, Deck), Schnittlängen sind deshalb Untergrenzen; kein Ton gehört; keine Zuschauerdaten; Herkunft der Filme unbekannt.

## 1 · Nachgerechnet (stimmt mit der Vorlage überein)
- Bildzahlen: 2232 + 2300 + 1945 + 1253 = 7730 ✓. Dauern Pirat 74,4 s, Ski 76,7 s, Zebra 64,8 s, V7b 41,8 s ✓ (Vorlage: 74,5 für Pirat, Rundung).
- Referenzen 480 × 854 bei 30 fps, **V7b 1080p**: die Referenzen wirken durch Aufbau, nicht durch Pixel.

## 2 · Neu gemessen (nicht in der Vorlage)
| Film | Schnitte (grob) | pro 10 s | Median Einstellung | Längste Einstellung |
|---|---:|---:|---:|---:|
| Skiflugzeug | 54 | 7,0 | 1,2 s | 5,4 s |
| Zebra | 20 | 3,1 | 1,8 s | 23,4 s (Wand-Malsequenz, Kamera + Spiel, ohne erkannten Schnitt) |
| Pirat | 18 | 2,4 | 1,7 s | 17,6 s (Deck, Käse-Lager) |
| V7b | 24 | 5,7 | 1,4 s | 4,0 s |
**Lesart:** Das Skiflugzeug (stärkste Dramaturgie laut Vorlage) schneidet am häufigsten, Zebra und Pirat tragen dagegen lange Strecken mit
Kamerabewegung und Figurenspiel. Beides geht. **Kein pauschales „schneller schneiden"**; entscheidend ist, was jede Einstellung ändert.
Vermutung, nicht belegt: die langen Strecken funktionieren, weil sich in ihnen ein Gesicht oder eine Hand sichtbar ändert.

## 3 · Was ich in den Bildern sehe und für BLOKY übernehme
1. **Gesichter füllen früh das Bild.** Zebra 7,2-11,5 s und Ski 5,5-8 s: der Gegenspieler hat einen Kopf von 40-60 % der Bildhöhe, die
   Hauptfigur bleibt klein daneben. Größenkontrast zweier Gesichter ist die Beziehung. → Umgesetzt im Test: Tobis Kopf füllt 3-5 s.
2. **Figuren wechseln das Gesicht alle 0,3-0,4 s** (Ski dicht, 8 B/s: neutral → Augen weit → Kneifen → Mund-O → Grinsen innerhalb 1,5 s).
   Nicht jedes Gesicht ist neu, aber Brauen, Lider und Mund bewegen sich gestaffelt. → Test: `faces` im Takt der Handlung.
3. **Augen sind weiß mit Pupille.** Die Blickrichtung wird am Pupillenversatz gelesen, nicht an der Kopfdrehung. Deshalb hat jede Referenzfigur
   weiße Augäpfel mit schwarzer Kontur. BLOKYs frühere schwarze Ovale zeigen den Blick schlecht → neuer Augenstil `face.eyes: "white"`.
4. **Starke, dicke Kontur und markante Silhouetten**: Mütze, Schnurrbart, Schal je Rolle. → Mara: Baskenmütze/Schürze, Tobi: Wollmütze/Schürze mit Fleck.
5. **Ein Ort pro Film hat einen eigenen Farbcharakter** (Skiplatz kalt, Funkraum warm, Käselager bernstein, Sturm blau). → Test hat ein Fenster-Kühl
   gegen Raum-Warm; ein Szenenwechsel mit Farbwechsel steht noch aus (Backlog).
6. **Vordergrundobjekte verdecken kurz** (Rad, Seil, Ski) und geben Tiefe; die Kamera steht oft knapp über dem Boden. → Test: Kamera A startet auf Kuchenhöhe.
7. **Der Gegenstand der Erklärung ist detailliert modelliert** (Seilwicklung, Käserad mit Schnitt, Rumpfnähte). → Torte: ungleiche Böden, Kamm-Struktur,
   Perlkranz, Zuckerblumen, Delle mit Rand und Creme-Kragen am Halm.

## 4 · Wo V7b lernt (eigene Sichtung, deckt sich weitgehend mit der Vorlage)
- Figuren sind klein und ruhig (Bögen 1-30 s); die ausdrucksstarken Nahaufnahmen kommen spät (Kapitän ~32 s). Die Referenzen setzen sie im ersten Drittel.
- Gesichter von V7b: schwarze Ringaugen, wenig Brauenspiel, Kopf bleibt Kugel → mit `charv2` (Zeichenebene, Lider, Brauen, 26 Ausdrücke) lösbar.
- Hände: Kugel am Arm, kein Griff. Referenzen zeigen Hand-an-Objekt-Kontakt (Seil, Schaufel, Kiste). → Test: Finger, Griff am Halm.

## 5 · Nicht belegt, bewusst offen
Ton (Sprecher, Musik, Geräusche der Referenzen) · Zuschauerbindung · Produktionswerkzeug · historische Behauptungen.
