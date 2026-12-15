# REVIEW – eiffel
Review-Paket von Claude (Technical Director) für ChatGPT (unabhängige Prüfung). Bitte antworte mit einer PRIORISIERTEN
Verbesserungsliste: Nr · Zeitcode · Problem · Vorschlag · Wichtigkeit (hoch/mittel/gering). Blöcke zwischen AUTO-Markern
erzeugt `regie_qa.py reviewpack`.

## Dateien im Paket
<!-- AUTO:dateien -->
- `REVIEW.md`
- `eiffel_review_720p.mp4`
- `kontaktbogen.jpg`
- `thumb_1.png`
- `thumb_2.png`
- `thumb_3.png`
- `thumbs_karten.jpg`
<!-- /AUTO -->

## Technische Daten
<!-- AUTO:specs -->
| Merkmal | Ist | Soll | |
|---|---|---|---|
| Format | 1080x1920 | 1080x1920 | ok |
| Bildrate | 30.000 | 30 | ok |
| Länge | 39.97 s | 39.87 | ok |
| Tonspur | 48000 Hz 2ch | vorhanden | ok |
| Ende letztes Wort | 39.00 s, danach 0.97 s | 0,3-3 s Nachlauf | ok |
| Lautheit | -14.1 LUFS | ca. -14 | |
| Tonlücken < -50 dB vor Sprechende | keine | keine | ok |
<!-- /AUTO -->

## Ehrliche Selbsteinschätzung (keine Note)
- **Stärkster Moment:** 36,2-39,5 s · Rückfahrt von der Lupe über den ganzen Turm bis zum Brett neben dem riesigen Marmeladenglas: die Antwort ("giant jar lid, the sun is the hot water") ist ein einziges Bild, danach schließt die Holz-Iris auf Frame 0 (Loop).
- **Stärken:** 0,0-3,0 s · Frage entsteht ohne Ton: Punkt in der Messlupe steigt über die Kerbe und biegt seitlich ab. 8,4-9,7 s · Sandschleife wächst sichtbar zur Tagesschleife, Klammer "≈ 15 cm". 20,3-22,5 s · Glas-Experiment: heißes Wasser, Deckel löst sich, Helfer springt jubelnd. 23,0-26,7 s · Sonnenseite ocker / Schattenseite blau macht die Ursache am selben Turm sichtbar. 33,6-35,2 s · Winter: Schnee, Punkt sinkt genau zurück auf die Kerbe.
- **Schwächen:** 28,8-29,2 s · das Kippen der Spitze ("tips") ist klein nur als leichte Verschiebung lesbar, die Lupe ist in dieser Einstellung winzig. 0,0-3,3 s · der Eiffelturm selbst ist im Hook nur als Spitze erkennbar; wer ihn erkennt, sieht ihn erst ab 3,5 s. 11,4-11,5 s · Reißschwenk vom Windrad zur Turmseite sehr schnell (bis 40 % Bildhöhe pro Frame). 7,7-8,3 s · steiler Kippschwenk über die Goldkante in die Sand-Draufsicht, ca. 0,5 s verwischt. 18,1-20,3 s · Helfer am Glas ist teils von der Seite zu sehen, sein Gesicht nur halb.

## Bekannte technische Schwächen
- 0-39,97 s · Stimme = lokaler VoiceStudio-Klon "Bloky Algenib", Creator: leises Hintergrundgeräusch und ein abgehacktes Wort · Gemini-Kontingent war leer · Neuaufnahme mit echtem Gemini-Algenib möglich (Wortzeiten und Effekte hängen an words.json, ein Lauf von gen_keys.py + sound.py + Mux, Bild bleibt).
- 23,0-29,3 s · Längenunterschied der Turmkanten bewusst übertrieben (didaktisch), real sind es Millimeter · Absicht; Untertitel nennt "millimeters".
- 15,9 s F477 · Kamera streift beim Burst 1 Frame ein Grasbüschel (grüne Fläche) · bewusst als Vordergrund-Wipe belassen.
- Thumbnails `thumb_1-3.png` stammen aus dem Export (mit Untertiteln); die eigens gerenderten Thumbnail-Szenen liegen als `thumb_A.png` ("TALLER IN SUMMER?") und `thumb_B.png` ("MOVING?") bei, Vergleich in `feed_vergleich.png`.
- Behoben in diesem Durchgang (Teilrender, vorher/nachher in qa/patch_*): Touristin vom Baum verdeckt (15,3 s), Helfer winzig am Glas (18,4 s), Helfer am Bildrand abgeschnitten (20,5 s), leerer Rasen bei "the Eiffel Tower" (35,8-37,0 s), Iris als brauner Donut (39,7 s), Untertitel auf dem Kopf des Ingenieurs (1,7 / 30,8 s).

## Zeitstempel problematischer Szenen (automatisch aus QA, Beobachtungen und Kamera-Mathematik)
<!-- AUTO:probleme -->
- 11,4 / 35,8 s · K7 Trägt jede Kamerafahrt etwas bei? (neue Rauminfo oder Reaktion) · 35,8-37,0 s Fahrt über leeren Rasen (behoben, Turm bleibt im Bild); 11,4-11,5 s Reißschwenk sehr schnell, durch Böe motiviert

Kamera-Mathematik (Verdacht, frameweise geprüft siehe BEOBACHTUNGEN):

| Kategorie | Frames (Zeit) | Wert | Info |
|---|---|---|---|
| Geschwindigkeitssprung | F99-101 (03,30 s-03,37 s) | 8.58 | 3.4->12.0 %/f |
| Geschwindigkeitssprung | F105-105 (03,50 s-03,50 s) | 6.25 | 23.5->17.3 %/f |
| Geschwindigkeitssprung | F197-199 (06,57 s-06,63 s) | 7.57 | 3.8->11.4 %/f |
| Geschwindigkeitssprung | F231-232 (07,70 s-07,73 s) | 3.76 | 1.9->5.7 %/f |
| Geschwindigkeitssprung | F247-249 (08,23 s-08,30 s) | 4.87 | 7.4->2.5 %/f |
| Geschwindigkeitssprung | F342-346 (11,40 s-11,53 s) | 26.34 | 13.7->40.0 %/f |
| Geschwindigkeitssprung | F382-383 (12,73 s-12,77 s) | 4.41 | 6.8->2.4 %/f |
| Geschwindigkeitssprung | F476-482 (15,87 s-16,07 s) | 17.31 | 7.2->24.5 %/f |
| Geschwindigkeitssprung | F524-526 (17,47 s-17,53 s) | 10.88 | 16.9->6.0 %/f |
| Geschwindigkeitssprung | F610-617 (20,33 s-20,57 s) | 50.92 | 24.7->75.6 %/f |
| Geschwindigkeitssprung | F678-685 (22,60 s-22,83 s) | 42.79 | 33.8->76.6 %/f |
| Geschwindigkeitssprung | F905-909 (30,17 s-30,30 s) | 7.49 | 9.9->17.4 %/f |
| In/hinter Objekt | F477-477 (15,90 s-15,90 s) | 0.867 | eiffelWorld |
| Fokus daneben | F219-231 (07,30 s-07,70 s) | 0.013 | nur 1.3 % des Bildes in der Schärfeebene (focus 6.355 m) |
| Fokus daneben | F304-363 (10,13 s-12,10 s) | 0.019 | nur 1.9 % des Bildes in der Schärfeebene (focus 5.494 m) |
<!-- /AUTO -->

## Ungeprüfte Qualitätsbereiche
<!-- AUTO:ungeprueft -->
- K1: K1 Ausgangslage erkennbar? (Motiv, Handlung, Maßstab im kleinen Bild) (ungeprüft)
- U1: U1 Ton hören: Verständlichkeit, Mischung, Rauschen, Musikwirkung (ungeprüft)
- U2: U2 Lippen-/Bild-Ton-Synchronität in Echtzeit (ungeprüft)
- U3: U3 Bewegungsfluss in Echtzeit, Ruckeln zwischen den Abtastbildern (ungeprüft)
- U4: U4 Wirkung: Humor, Spannung, Emotion beim Zuschauer (ungeprüft)
- U5: U5 Farbe/Helligkeit auf dem Handy-Display (ungeprüft)
- U6: U6 Flimmern/Aliasing, das nur in Bewegung auffällt (ungeprüft)
- P1: P1 Gesichter lesbar: Kopf groß genug, kein Hinterkopf bei Zeilen über die Person, Hut verdeckt keine Brauen (Molasses v4) (ungeprüft)
- P2: P2 Schilder/Zahlen/Untertitel nie geblurrt, nie bewegungsverwischt (Molasses v5) (ungeprüft)
- P3: P3 Kein weißer/schwarzer Frame durch Pop mit scale 0 (Ice) (ungeprüft)
- P4: P4 Kamera fliegt nicht durch Wände/Objekte, kein Near-Clipping (Ice, Pisa) (ungeprüft)
- P5: P5 Höchstens 3 Objekt-Wipes, keiner deckend auf einem Schlüsselwort (Ice) (ungeprüft)
- P6: P6 Requisiten auf dem Tisch, Sockel schweben nicht, Kontaktschatten da (Molasses v4, Boston-Vorschau) (ungeprüft)
- P7: P7 Jede Sinneinheit hat ihr eigenes Bild, kein leeres Makro (Ice) (ungeprüft)
- P8: P8 Mimik passt zur Zeile (Ice: Grinsen bei "melts away") (ungeprüft)
- P9: P9 Kein Kamerasprung an Keys, kein Licht-/Schatten-Pop beim Preset-Wechsel (Ice camTrack, Pisa) (ungeprüft)
- P10: P10 Unschärfe nur gezielt: Fokus auf dem echten Kopf, kein Ganzbild-Blur (Molasses v5, Pisa) (ungeprüft)
- P11: P11 Musik leise unter der Stimme, kein Rauschen/Raumton (Big Ben, Norm Films) (ungeprüft)
- P12: P12 Flut/Stoff liest sich nicht als Boden, Schlamm oder senkrechte Wand (Boston) (ungeprüft)
- P13: P13 Beweis-Shot: erst intaktes Objekt/Gegenstück, dann Veränderung am SELBEN Objekt, dann Reaktion; Beweis ≥ 0,7 s scharf neben dem Gesicht (Copper, CM-26) (ungeprüft)
- P14: P14 Schilder/Labels über ihre ganze Wortzeit (Anfang/Mitte/Ende per Pick-Render) über der Untertitelzone (≤ 60 % Höhe), nicht verdeckt, nicht angeschnitten (Copper, CM-27) (ungeprüft)
- P15: P15 Schnittmodelle öffnen deckend im Schnitt, keine halbtransparente Platte; Labels in DOF-Fenstern mit depthWrite (Copper, CM-16/CM-12) (ungeprüft)
- P16: P16 Pro Satz: sichtbare Änderung, Blickziel und Beleg-Frame in der Tabelle; Schlüsselbilder in Handygröße (180×320) geprüft, bevor Hintergrund modelliert wird (Copper V2) (ungeprüft)
- P17: P17 Pick-Render einzelner Frames = Sequenzrender (Kamera/Fokus ohne Vorframe-Zustand, CM-29) (ungeprüft)
<!-- /AUTO -->

## Fragen an ChatGPT (unabhängige kreative Einschätzung)
1. 0,0-3,3 s · Reicht der Hook mit Lupe + Ingenieur + Turmspitze, oder muss der ganze Turm schon in Sekunde 1 erkennbar sein (z. B. Lupe als Einblendung über einer Totalen)?
2. 28,8-29,2 s · Das Kippen der Spitze ist klein kaum lesbar. Lieber eine Vergleichslinie (Lot vom ungeheizten Turm) einblenden oder auf die Lupe schneiden, wo der Punkt sichtbar seitlich läuft?
3. 7,7-8,3 s und 11,4-11,5 s · Sind der Kippschwenk über die Goldkante und der schnelle Reißschwenk zur Turmseite als Energie in Ordnung oder zu hart/orientierungslos?
4. Thumbnail · `thumb_A` ("TALLER IN SUMMER?", Lupe + Ingenieur) oder `thumb_B` ("MOVING?", ganzer Turm mit Messmast): welches trägt die Frage in 160x284 besser?
5. 18,1-22,5 s · Liest sich das Glas-Experiment (Helfer auf dem Deckel, Kessel gießt, Deckel springt los) ohne Ton als derselbe Mechanismus wie beim Turm?
