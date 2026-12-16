# ENTSCHEIDUNGSLOG · Qualitätstest Hochzeitstorte (getrennt vom nächsten Inhaltsbriefing)

Format laut `BLOKY_NEXT_START.md` Punkt 5: erfolgreiche Entscheidung und verworfener Ansatz mit Zeitcode, Grund, Vergleich. Keine Regel aus einem einzelnen Messwert.

## Creator-Entscheidung 2026-12-16
**Kamera A ist die Grundlage der Detailarbeit** (Creator: „A nehmen“), entgegen meiner technischen Empfehlung B (E-01). Korrektur an A danach: Kamera 0,3-2,3 s weiter zurück (fov 64-68, Tobi bleibt komplett im Bild, vorher Gesicht halb geschnitten, 1,07-2,40 s), Rest unverändert. B bleibt als Vergleich erhalten; B-Ideen zum Übernehmen: Nahe auf Tobi bei 3-5 s ist in A bereits drin, Maras Gegenschuss bei 5,0 s (B) fehlt in A.

## Erfolgreich
| ID | Entscheidung | Zeitcode / Beleg | Grund |
|---|---|---|---|
| E-01 | **Kamera B (Reaktionsschnitt)** als Basis; aus A die Zweiereinstellung 5,0-6,1 s als einziges räumliches Element übernehmen | B 0-0,8 Fehler, 0,8-3,0 Helfer, 5,0-5,5 Absicht (`qa/B_180_sheet.jpg`); A 5,0-6,1 beide Figuren (`qa/A_180_sheet.jpg`) | Auswahlregel: B zeigt die Reihenfolge Fehler → beleidigter Helfer → ihre Absicht in drei getrennt lesbaren Bildern; bei 180 × 320 sind Tobis Mund und Pupillen nur in B lesbar. A zeigt die Beziehung beider im selben Bild, verliert dafür 1,1-2,4 s Gesichtslesbarkeit. Gleichstand gilt nicht, B ist klarer und einfacher (statische Haltepunkte). **Hybrid wurde nicht gerendert.** |
| E-02 | Figuren **diagonal in die Tiefe** stellen (Tobi hinten links, Mara vorn rechts), nicht seitlich nebeneinander | A 0,00 vs. erste Fassung (`qa/verworfen/V02...`) | Im 9:16-Bild ist der horizontale Winkel nur 56 % des vertikalen (bei 76° vertikal 47°). Zwei Figuren 2,6 Einheiten auseinander passen erst ab Abstand > 4,5 |
| E-03 | Augenstil **weiß + Pupille** (`face.eyes:"white"`) | `qa/blicktest_augen_weiss.jpg`, B 5,1 s | Blickrichtung ist der Träger der Beziehung („wer reagiert worauf"); schwarze Punkte zeigen sie schwach |
| E-04 | **Finger + Handpose** statt Kugelhand | B 0,27-0,8 (Griff), 5,6-6,1 (Augen) | Griff und Verdecken erzählen den Beat; reine Kugel las sich als Faust am Rohr |
| E-05 | **Probe vor Render**: Projektion (NDC), Greifabstand, Blickwinkel | `probe_torte.cjs`, `probe_reach.cjs`, `probe_gaze.cjs` | Rendern war billig (35 s / 240 f bei 540 p), aber Zahlen zeigten „Hand erreicht den Halm nicht" und „Kopf außerhalb" ohne Bildersuche |
| E-06 | Gepflanzt: Becher mit Halm und Cremeklecks | A 0,00 / B 1,07 | Ende-Requisit für die 45-s-Fassung, schon im ersten Auftritt sichtbar |

| E-07 | Figurenzeilen mit **Erzählerstimme** (Algenib), Unterschied nur durch Betonung | `audio/narr_voice/*`, Lippen neu aus dem Ton (3,0-4,25 / 4,78-5,67 s) | Creator-Regel 2026-12-16; Tobi 1,2 s, Mara 0,9 s, A neu gerendert |

## Verworfen
| ID | Ansatz | Zeitcode / Beleg | Grund | Ersatz |
|---|---|---|---|---|
| V-01 | reine Draufsicht y = 5 m, fov 34 | `qa/verworfen/V01_draufsicht_5m.jpg` | Köpfe beider Figuren füllen die Ränder, Ring klein | Schrägsicht 40 ° von vorn, fov 40 (A/B 6,33 ff.) |
| V-02 | Figuren x = ±1,3 nebeneinander | `qa/verworfen/V02_figuren_nebeneinander.jpg` | Enge Einstellungen zeigen nur eine Figur | E-02 |
| V-03 | Spritzbeutel in der **kamerazugewandten** Hand | `qa/verworfen/V03_beutel_vor_gesicht.jpg` | Beutel/Knoten liegt halb vor Tobis Gesicht | Beutel in der abgewandten Hand, Kamera B2 von links vorn |
| V-04 | Augen verdecken mit `hd y = −0,08` | `qa/verworfen/V04_hand_am_kinn.jpg` | Unterarm quert das Kinn, liest sich als „Hand vor dem Mund" | y = +0,08, x = 0,42, Pol nach außen unten |
| V-05 | durchscheinende Mehlscheibe auf dem Tisch | `qa/verworfen/V05_mehlscheibe_glas.jpg` | wirkt wie Glasplatte | entfernt |
| V-06 | Kamera A verlässt Tobi ab 5,0 s | erste A-Sheet 5,33-6,0 | sein Zuhalten der Augen kommt nie ins Bild | A hält die Zweiereinstellung bis 6,13 s |
| V-07 | B2 von rechts vorn | `qa/verworfen/V03_beutel_vor_gesicht.jpg` | s. V-03 | B2 von links vorn |
| V-08 | Tobi auf Tisch-Seite (x −1,25) mit Mara x +1,34 | `qa/verworfen/V02_figuren_nebeneinander.jpg` | Köpfe über 2 m auseinander, Arme erreichen den Halm nicht (Probe) | Positionen E-02, Arme 0,8 lang |
| V-09 | Drei getrennte Sprecherprofile (Algenib/A jung/E weiblich) | erste Tonfassung | widerspricht der Regel „Charaktere = Erzählerstimme“ | E-07 |
