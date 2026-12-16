# REGIE · Qualitätstest "Die Hochzeitstorte" (8 s, 9:16, 30 fps)

Isolierter Engine-Test, **kein redaktionell festgelegter Film**. Auftrag: `Downloads/BLOKY_NEXT_START.md`. Fiktive Spielfiguren,
keine historische Behauptung. Dazzle V7b ist abgeschlossen und wird nicht angefasst.

## 1 · Drehbuch vor Geometrie (die vier Antworten)

| Frage | Antwort |
|---|---|
| Was will die Figur gerade erreichen? | **Konditorin (Mara)** will die Torte tragfähig machen, bevor die Gäste kommen. Sie sticht dafür Stützhalme durch die Creme. |
| Wer hat einen nachvollziehbaren Einwand? | **Helfer (Tobi)** hat sechs Stunden an der Creme gespritzt. Ein Loch im fertigen Kunstwerk ist für ihn Zerstörung. |
| Was tut er deshalb? | Er erstarrt mit der Spritztülle in der Luft, rückt ihr ins Bild, deckt die Augen zu und späht durch die Hand. Er hält die Creme-Ehre, sie arbeitet weiter. |
| Welcher sichtbare Vorgang ändert seine Meinung? | Der **Schnitt ins Modell** (Sek. 32-39 der 45-s-Fassung): die Halme tragen das Gewicht bis zum Brett, die Creme bleibt ruhig. Er schiebt am Ende selbst seinen Becher mit Halm vor. |

## 2 · Drei Einstiege (je mit letztem Shot)

| | Einstieg | Letzter Shot | Verändert das Ende die erste Szene? |
|---|---|---|---|
| **E1 Mensch + unerwartetes Verb** | "She **pushed** a straw straight through a wedding cake." Halm sticht in die Creme, Helfer hält den Atem an. | Schnittmodell: Halme tragen das Gewicht bis zum Brett. | Teilweise: erklärt den Stich, deutet ihn nicht um. |
| **E2 Empörte Antwort zuerst** | "That took me six hours." (Helfer, Blick am Loch) | Gast fragt nach einem Halm, Helfer schiebt **seinen eigenen Becher** dazwischen. | **Ja:** der Halm, der als Zerstörung begann, wird von ihm selbst als Stütze gereicht. |
| **E3 Folge vor Ursache** | Torte steht gerade unter schwerer Obertorte, Helfer starrt auf sechs kleine Löcher. "An hour earlier, she'd pushed six straws in." | Rückblende auf den Halm-Stich, gleicher Standpunkt. | Ja, aber die Pointe sitzt in der Mitte, nicht am Ende. |

**Gewählte Kombination:** Einstieg E1 (Bild und Verb tragen die ersten 3 s, die Handlung ist sofort sichtbar), die Antwort aus E2 als
zweiter Satz (Konflikt am Gesicht des Helfers), **Ende aus E2** (Becher mit Halm). Grund: nur dieses Ende liest die erste Geste
um (Halm = Zerstörung → Halm = Stütze, die er selbst weitergibt). **Becher mit Halm steht deshalb ab dem ersten Auftritt des
Helfers sichtbar auf dem Tisch**, ein alter Cremeklecks sitzt auf seiner Schürze (Rückblende-Anker, Sek. 20-26).

## 3 · Skript der ersten 8 s (provisorischer englischer Ton)
**Regel (Creator 2026-12-16):** Figuren sprechen mit der Erzählerstimme, deshalb trägt **jede Figurenzeile ein Sprecherwort** („…“, he said / she replied). Lippen bewegen sich nur beim Zitat, beim Sprecherwort ist der Mund zu.

| Zeit | Sprecher · Absicht · Betonung | Blickziel | Beobachtbare Folge |
|---|---|---|---|
| 0.0-3.0 | Narrator · neugierig, kompakt · **straw**, **through** | Mara: auf den Halm. Tobi: auf die Berührungsstelle | Halm drückt Delle, Creme-Ring bleibt hängen; Tobi stoppt die Arbeitshand (3 f), Pupillen springen (3 f), Kiefer sinkt, Tülle hoch, Tropfen bleibt zurück |
| 3.0-4.6 | Tobi (Erzählerstimme) · „That took me six hours, **he said**.“ · persönlich beleidigt · **six** | Tobi: Loch; Mara: Halm | Tobi rückt von links nah an die Linse, Tülle noch in der Luft, Tropfen wächst |
| 4.8-6.2 | Mara (Erzählerstimme) · „Then look away, **she replied**.“ · ruhig, beschäftigt · **look** | Mara: kurzer Blick zu Tobi (er reagiert erst auf ihren Blick) | Braue hoch; Tobi deckt die Augen und späht durch die Hand |
| 6.3-8.0 | Narrator · neugierig · **five more** | Mara: Halm; Tobi: durch die Finger | fünf Setzbewegungen im gleichbleibenden Ausschnitt, letzter Kontakt länger gehalten |

Wörter: 9 + 5 + 2 + 4 = 20 inkl. Füllwörter, ca. 2,5 Wörter/s im Erzähler, Dialog langsamer.

## 4 · Zwei Kameralösungen (gleiche Handlung, gleicher Ton)

Startwerte aus dem Auftrag, FOV vertikal. A = räumliche Bewegung, B = Reaktionsschnitt (Schnitte bei 0.8, 3.0, 5.0, 6.3 s).
Umsetzung: `v2/stories/torte.js`, `?cam=A|B`. **Auswahlregel:** Bei welcher Version sieht man zuerst den Fehler, dann den
beleidigten Helfer und schließlich ihre Absicht? Bei Gleichstand gewinnt die einfachere. Ergebnis: siehe `QA.md`.

## 5 · Farben, Licht, Maßstab

- Palette: Elfenbein `#FFF0D5` (Wand, Creme), Petrol `#164653` (Fenster/Schatten/Konditorin-Schürze), Himbeere `#C53A54` (Helfer), Honig `#D99945` (Holz).
- Hauptlicht: tiefe Sonne durch das Fenster links hinten (kühler Himmel im warmen Raum), Rückstrahlung warm vom Tisch.
- Maßstab: Torte (Boden-Ø) ≈ 1,6 Figurenhöhen-Köpfe, Halm Ø ≈ ¼ Handbreite, damit das Loch in der Creme erkennbar bleibt.
- Das Hauptobjekt (Torte) bekommt echte Geometrie: leicht ungleiche Böden, Schnittkante, verdrängte Creme, Creme-Kragen am Halm.

## 6 · Zuschauerprüfung des Tests (Plan, keine Prognose)

- Stärkster Moment: 0.5-1.0 s Halm-Kontakt + Tobis Stoppen. Langweiligste Stellen: 3-5 s (Tobi spricht im Stand → Gegenmittel: Annäherung + Tülle in der Luft + wachsender Tropfen) und 6.3-8 s (fünf gleiche Stiche → Gegenmittel: Rhythmusänderung, letzter Kontakt länger gehalten, Tobi bewegt sich zwischen den Stichen).
- Swipe-Risiko nur als Verdacht: sehr schneller erster Satz; deshalb Lippenbewegung + Kontakt im ersten Bild.
