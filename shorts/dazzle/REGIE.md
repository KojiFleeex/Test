# REGIE – dazzle (finaler Produktionsplan, Phase 2)
Regeln: `docs/SHORTS_REGIE.md` (Teil I). Zeiten = Video-Sekunden (Stimme beginnt bei 0,1 s, PRE = 3 Frames). Beleg-Frames = Videoframes (30 fps).
Creator-Entscheidung 2026-12-15: **keine Riesenhände** – Wilkinson und die Malerin zeigen als Figuren (ersetzt ChatGPT 20,9 s und 38,8 s).

## Grunddaten
- **Titel:** Why Warships Were Painted Like Zebras
- **Kernfrage:** Warum malte Großbritannien 1917 seine Kriegsschiffe absichtlich auffällig an?
- **Überraschende Antwort:** Die Streifen sollten das Schiff nicht verstecken, sondern dem U-Boot-Kommandanten den Kurs verschleiern, den er für den Vorhalt schätzen musste (Wirkung historisch nie bewiesen).
- **Emotionale Entwicklung:** Belustigung (Offizier gegen Pinsel) → Ernst (Schiffe sinken) → Wettstreit (Malerin gegen Wilkinson) → Spannung (Kommandant zielt) → Erleichterung (Torpedo vorbei, Offizier atmet aus) → Schmunzeln (Wilkinson zeigt falsch).
- **Technik:** 30 fps, 1080x1920, Dauer 1253 Frames = 41,77 s (Stimme 0,1-40,9 s, 25 stumme Loop-Frames), PRE 3, Story `v2/stories/dazzle.js` + `dazzleworld.js` + `dazzlecast.js` + `stories/dazzle_layout.js` (Keys aus `gen_keys.py`), Render `bash run_seq.sh t_story.html out_dazzle 0 1252 "story=dazzle"`, Ton `sound.py` → `mix.wav`.

## Hook (Abschnitt 1, Schritt 2-3)
- **Frage der ersten drei Sekunden:** Warum malen zwei Leute ein graues Kriegsschiff mit riesigen schwarz-weißen Zacken an, während ein Offizier verzweifelt versucht, sie zu stoppen?
- **Antwort-Ereignis:** 33,7 s: der Torpedo gleitet hinter dem Heck des gestreiften Schiffs vorbei, weil der Kommandant den Kurs falsch geschätzt hat.
- **Eröffnung 1:** 0 s Breitseite, schwarze Bürste verlässt diagonal die halbe Zacke, Offizier packt den Stiel · bis 1 s Offizier stoppt den Pinsel und lächelt · bis 3 s von rechts zieht die Malerin mit doppelt breiter Bürste eine helle Gegenfläche, Offizier hängt noch am ersten Stiel (ChatGPT A).
- **Eröffnung 2:** 0 s Offizier hält eine graue Farbkarte ans graue Schiff · bis 1 s ein schwarzer Streifen saust an der Karte vorbei · bis 3 s nur ein graues Rechteck bleibt, die Malerin tupft es zu (ChatGPT B).
- **Gewählte Eröffnung:** 1 – stärkste Silhouette (Stiel als Diagonale, Offizier als Gegengewicht), Handlung ab Frame 0 ohne Ton lesbar, der Pinsel kommt als Loop-Wischer zurück.
- **Erste Sekunde stumm:** riesige schwarze Zacke auf grauem Rumpf, ein Maler zieht den Pinsel, ein Offizier mit Mütze hält den Stiel fest.
- **Hook-Mechanismus:** scheinbar unsinnige Handlung + Figur tut sichtbar etwas Seltsames (Kriegsschiff wird knallig bemalt, Offizier ringt mit dem Pinsel).
- **Vier Hook-Fragen:** sieht ein Kriegsschiff, das gestreift wird, und einen Mann, der es verhindern will · versteht sofort "das ist Absicht und jemand ist dagegen" · Frage: "Wer gewinnt, und warum macht man so etwas?" · nächste Sekunde, weil die zweite, noch breitere Bürste von rechts kommt.

## Erzählbogen (Regie-Update V2, SHORTS_REGIE Abschnitt 1, 4-7, 10; Werkzeugkasten, "entfällt: Grund" erlaubt)
- **Spannungsbögen:** Bogen 1 Offizier gegen Pinsel: 0-1 s Problem (Zacke), 1 s Lösungsversuch (Stiel stoppen), 1,5 s Komplikation (zweite Bürste), 6,5 s Konsequenz (sein Lappen wird gestreift). Bogen 2 Malerin gegen Wilkinson: 11,6 s Wilkinson scheitert beim Verstecken, 14,4 s sie nimmt ihm das Modell ab, 16,8 s sie schiebt seine Hand von der Drehscheibe, 21,1 s Streit über die Richtung, 39,2 s Auflösung (er zeigte falsch). Bogen 3 Kommandant: 22,5 s Problem (Kurs schätzen), 26,9 s Lösungsversuch (Vorhalt), 28-32 s Komplikation (Zebras: welche Richtung?), 33,0 s Entscheidung, 33,7 s Folge (vorbei), 37,3 s Reaktion (Erleichterung).
- **Mini-Reveals / Vorbote / Callback:** 7,8 s Vorbote: kleines Periskop zieht hinter dem Floß durchs Wasser, der Matrose schaut nach · 8,6 s Periskop taucht vor der Schiffsreihe auf · 22,1 s Reveal im Periskopring: das Holzmodell wird zum echten Schiff auf der Brettsee · 22,8 s die Brettfront klappt auf, darunter sitzt der Kommandant · Callback 37,4 s gestreifter Lappen als Stirntuch · Callback 39,2 s dieselbe Zeigegeste wie 21,1 s, jetzt mit fahrendem Schiff · Loop 40,9 s Bürste wischt über die Linse zurück in Frame 0.
- **Strecke ohne Veränderung:** 24,7-27,8 s Periskopblick auf fahrendes Schiff (3 s Erklärung): gefüllt mit Fadenkreuz, das erst zwischen zwei Richtungen schwankt ("guess its course") und auf "aim ahead" vor den Bug springt; nach 1,6 s Gegenschnitt auf den Kommandanten.
- **Größenebenen:** 0 s L3 Floß + Rumpf → 3,3 s L2 Breitseite → 8,6 s L2 Hafen von oben → 11,6 s L3 Atelier → 14,6 s L5 Pinsel am Modell → 18,5 s L4 Periskop → 22,1 s Ring-Maßstabswechsel Modell (L5) → Schiff (L2) → 22,6 s L6 Kajüte im Brettsockel → 28 s L3 Zebras → 33,7 s L3 Heck → 39,0 s L1 ganzes Brett mit Goldrand.
- **Diorama-Mechanik / Reveal:** 22,5-23,4 s: die vordere Sockelfront unter der Brettsee klappt nach vorn auf (Scharnier unten), dahinter die U-Boot-Kajüte im Brettinneren, das Periskoprohr führt sichtbar nach oben durch die Wasseroberfläche zum Kopf im Wasser; Wasser oben, Kajüte unten im selben Bild (außen → innen).
- **Experiment / Vergleich:** Wilkinsons Fehlversuch 11,6-14,4 s: graues Modell vor heller und dunkler Horizontkulisse, bleibt vor beiden als Silhouette sichtbar (gleiche Kamera, nur der Hintergrund wechselt). A/B "gestreift trifft nicht / grau trifft" entfällt: würde einen Wirksamkeitsbeweis vortäuschen (ChatGPT, Abschnitt 4).
- **Lebendige Welt:** Wasser mit Wellen-Shader und Spiegelung, Möwen über dem Hafen, Rauch aus den Schornsteinen, Kran am Kai schwenkt, Wimpel; Atelier: Lampe, Farbtöpfe; drei Tiefenebenen: Floß/Geländer vorn, Figuren mitte, Kai + Berge + Garten hinten.
- **Lichtstimmungen:** 0-8 s Neugier (helles Tageslicht, Sonne links vorn), 8,6-11,5 s Gefahr (Wolkenschatten über der Brettsee, gedämpfte Sättigung), 11,6-21 s Entdeckung (warmes Lampenlicht im Atelier auf der Drehscheibe), 22,8-33,6 s Geheimnis (Kajüte warme Lampe, kühles Wasser darüber), 37-41 s Erfolg (wärmere Sonne, offene Totale).
- **Nebenhandlung / Humor:** Offizier und der Lappen: 4,8 s wischt er an der Zacke, 6,5 s die Malerin streicht über den Lappen, 7,3 s er hält ihn vor den Rumpf, passt ins Muster, steckt ihn ein; 37,4 s tupft er sich damit die Stirn. Matrose winkt dem Torpedo (34,4 s). Wilkinson zeigt am Ende falsch und klappt den Finger ein (40,0 s).
- **Ende:** beantwortet die Hook-Frage ("sie verbargen, wohin es fuhr") + Zusatz: Wirkung nie bewiesen, aber Mannschaften fühlten sich sicherer; Mittel: Callback der Zeigegeste + Größen-Reveal L1 + Loop über die Bürste; letztes Bild: ganzes Brett, Schiff fährt rechts, Malerin zeigt rechts, Wilkinson senkt den Finger.
- **Reveal-Klang:** Diorama-Signaturklang (Holzklappe + Zahnradratsche) bei 22,5 s (Sockelfront klappt auf); Drehscheiben-Rattern 16,8 s.

## Zuschauerprüfung (nach Skript und Storyboard, VOR jeder Animation; SHORTS_REGIE "Unterhaltungswert vor Technik", gate prüft)
- **Themenprüfung:** alle 7 Fragen positiv (REGIE_BRIEFING Abschnitt 0); schwächste Antwort war "unterhaltsame Geschichte mit Figuren" für den Mittelteil – dagegen: Wettstreit Malerin gegen Wilkinson (ChatGPT) und Kommandant mit eigener Unsicherheit.
- **Figuren als Schauspieler:** Offizier versucht den Pinsel zu stoppen (0-1,5 s), wischt mit dem Lappen (4,8 s), der Plan geht schief (6,5 s), klammert sich an die Reling (33,7 s), atmet aus (37,4 s) · Malerin malt (1-4 s), überstreicht den Lappen (6,5 s), nimmt Wilkinson das Modell ab (14,4 s), schiebt seine Hand weg (16,8 s), zeigt nach rechts (21,3 s und 39,0 s) · Wilkinson scheitert beim Verstecken (11,6-14,4 s), will die Scheibe stoppen (16,8 s), schaut durchs Periskop (18,6 s), zeigt links (21,1 s), zögert mit dem Stift (36,4 s), klappt den Finger ein (40,0 s) · Kommandant schiebt die Mütze hoch (23,0 s), schaut links/rechts (25,5 s), nickt zu kräftig und feuert (32,9 s) · Matrose bemerkt das Periskop (7,8 s), winkt dem Torpedo (34,4 s).
- **Stärkster Moment:** 33,7-35,5 s · Torpedospur gleitet hinter dem gestreiften Heck vorbei, der Matrose winkt ihr höflich nach, der Offizier zerquetscht die Reling · Antwort auf die Hook-Frage und zwei gegensätzliche Reaktionen in einem Standbild.
- **Drei langweiligste Stellen + Verbesserung:** 1) 6,3-8,5 s · Muster ist verstanden, Rückfahrt bestätigt nur · Lappen-Gag (Streifen landet auf dem Lappen, er passt ins Muster) + Vorbote Periskop bei 7,8 s. 2) 18,5-20,9 s · Gerätewechsel zum Periskop wirkt wie Beginn einer Erklärung · Wettstreit vorher klar (sie schiebt seine Hand weg), im Ring dreht sich das Modell noch und kommt erst bei 20,5 s zur Ruhe, Malerin wartet mit verschränkten Armen. 3) 35,5-38,6 s · gefühlter Abspann nach dem Höhepunkt · kein neuer Schauplatz mit neuen Figuren: nur Wilkinsons zögernder Stift (1,7 s), dann der Offizier mit dem Lappen-Callback (1,4 s).
- **Unterhaltungs-Dimensionen (Plan):** Unterhaltungswert: drei handelnde Paare (Offizier/Malerin, Malerin/Wilkinson, Kommandant/Schiff), kein Beat ohne Handlung · Neugier/Spannung: offene Fragen 0 s (warum), 21,1 s (wer hat recht), 26,9 s (trifft er?), Auflösung erst 33,7 s und 39,2 s · Emotion: sinkende Schiffe ohne Gag-Ton, Erleichterung des Offiziers als Abschluss · Originalität: Modell auf der Drehscheibe wird im Periskopring zur Brettsee, Sockel klappt auf.

| Beat (Zeit) | Warum jetzt weiterschauen? | Was will er als Nächstes wissen? | Was passiert sichtbar (Handlung, nicht nur Kamera)? | Emotion | Kürzbar? | Swipe-Risiko |
|---|---|---|---|---|---|---|
| 0–3 s | Offizier kämpft gegen einen Pinsel | Warum wird das Schiff so bemalt? | Offizier stoppt Pinsel, zweite Bürste malt weiter | Belustigung | nein | gering |
| 3–8,5 s | Lappen-Gag | Wozu dient es, wenn nicht zum Verstecken? | Offizier wischt, Malerin überstreicht den Lappen, Lappen passt ins Muster | Schmunzeln | Rückfahrt auf 1 s gekürzt | mittel bei 6,3 s |
| 8,5–11,5 s | Bedrohung | Wie wehrt man sich? | Periskop taucht auf, sieben Modellschiffe sinken nacheinander | Ernst | nein | gering |
| 11,6–21 s | Wettstreit | Wer hat recht, die Malerin oder Wilkinson? | Verstecken scheitert, Modell bemalt, Scheibe gedreht, Hand weggeschoben, Periskopblick | Neugier | Periskop 2,4 s knapp | mittel bei 18,5 s |
| 21–22 s | Streit offen | Welche Richtung stimmt? | beide zeigen in entgegengesetzte Richtungen | Spannung | nein | gering |
| 22–28 s | Reveal Sockel | Trifft der Kommandant? | Ring wird Brettsee, Sockel klappt auf, Kommandant zielt, Fadenkreuz springt vor den Bug | Staunen | Fadenkreuz 3 s | mittel bei 25 s |
| 28–32 s | Suchspiel | Wo ist das Zebra mit dem Knickohr? | Zebraherde kreuzt, Knickohr-Zebra taucht am anderen Rand auf | Spaß | nein | gering |
| 32–35,5 s | Schuss | Trifft er? | Kommandant nickt, feuert, Spur gleitet am Heck vorbei, Matrose winkt | Spannung → Erleichterung | nein | gering |
| 35,5–38,6 s | Ehrlichkeit | Hat es wirklich funktioniert? | Wilkinson setzt keinen Haken, Offizier tupft sich mit dem Lappen die Stirn | Nachdenklich | knapp gehalten | mittel bei 35,5 s |
| 38,6–41,7 s | Auflösung | Wer zeigte richtig? | Totale, Schiff fährt nach rechts, Wilkinson senkt den Finger, Bürste wischt zum Loop | Schmunzeln | nein | gering |

## Schlüsselbilder (vor dem Szenencode festlegen, Zeiten auch in qa_plan.json)
- **Schlüsselbild A (Rätsel):** 1,0 s · gestreifter Rumpf füllt obere zwei Drittel, Offizier unten links hängt am Stiel, zweite Bürste dringt von rechts ein · Kamera auf Floßhöhe, FOV 62°.
- **Schlüsselbild B (Mechanismus):** 27,0 s · Periskopring: gestreiftes Schiff fährt nach rechts, Fadenkreuz springt vor den Bug ("aim ahead") · Ring-Vignette, Kamera auf Wasserhöhe, FOV 30°.
- **Schlüsselbild C (überraschende Folge):** 34,5 s · Heck groß links, weiße Torpedospur gleitet durch freies Wasser hinter dem Heck, Matrose winkt, Offizier klammert · L3 leicht erhöht, FOV 54°.
- **Vorschau (echter Moment im Clip):** 1,0 s · Offizier am Stiel + Zacke + zweite Bürste: drei große Formen, lesbar in 160x284.

## Gestaltung
- **Maßstab (Objekt):** Figuren (1,8 Einheiten) neben dem Rumpf (8 Einheiten hoch über Wasser) im Hook; im Atelier das handgroße Modell (3 Einheiten) neben Wilkinson; Goldrand bei 39 s für das ganze Brett.
- **Beweis-Detail:** Torpedospur hinter dem Heck (34,5 s) und das Fadenkreuz, das vor den Bug springt (27,0 s).
- **Farben (drei dominante):** Umgebung Meer/Himmel Petrol-Blau #3f7a78 / #9cc3d8 · Motivkontrast Dazzle gebrochenes Weiß #ece6d6 + fast schwarzes Marineblau #1b2233 (+ 15 % Petrol #3f6b70) · Akzent Ocker #d79a2b (Wilkinsons Ärmel, Messing) und Türkis #2bb3b0 (Malerin).
- **Hauptlicht / Gegenlicht:** Sonne links vorn hoch (Azimut 300°, 40°), warm #ffd9a0; kühles Rimlight #cfe0ff von hinten rechts; Atelier zusätzlich warme Lampe #ffc46a, Kajüte warme Lampe unter kühlem Wasser.
- **Material Hauptobjekt / Bewegungsrichtung:** Rumpf matte Ölfarbe (roughness 0,6, frische Streifen glänzen 0,3), Pinselmaske per Canvas; Schiff fährt immer von links nach rechts (+x).
- **Riskanteste Bewegung + Probe:** Hand am Pinselstiel (Offizier zieht, Maler zieht dagegen) und Pinselspitze auf der Rumpffläche · Probe 0-3,3 s; zweite Probe Sockelklappe + Kajüte 21,8-24,8 s.
- **Nur mit Miniaturbrett:** 22,1-23,4 s: im Periskopring wird das Holzmodell auf der Drehscheibe zur Brettsee, darunter klappt der Sockel auf und zeigt das U-Boot im Brett.
- **Neue Technik:** Malmaske: das Dazzle-Muster entsteht Strich für Strich auf der Rumpftextur (Canvas-Maske je Frame, Polygone mit Fortschritt) 0-4,7 s und 14,6-16,4 s; dazu verdeckter Maßstabswechsel im Periskopring (Modell → Schiff) 22,1 s; aus dem Backlog: "Schnittmodell für Unsichtbares" als aufklappender Sockel 22,5 s.
- **Vorwissen genutzt:** CM-32 (Figuren handeln), CM-01/03 (Hook mit Handlung, Beleg-Frames), CM-05 (Bildlage gerechnet), CM-08 (Kamera nicht in Geometrie), CM-10 (Wipes ≤ 3), CM-16 (kein Metall-Preset auf Glas), CM-18 (`node --check`), CM-26 (Beweis-Shot), CM-27 (keine Schilder), CM-28/29 (camTrack, noCreep), CM-30/31 (Mix-Samplerate, harte Wortenden); Referenzszenen `refs/eiffel_hook_lupe` (Ring-Einsatz), `refs/copper_v2_hook_hose` (Hook Requisit + Figur).
- **Räumliche Skizze:** Brett x -45..45, z -36..40. Hinten (z -36..-10) Kai mit Schuppen und Kran, Schiff längsseits an z -4, Breitseite nach vorn; Malfloß davor (z 1..4). Mitte Brettsee z -10..24, vorn in der Mitte bis zum Rand (Bucht x -13..13). Vorn links (x -45..-13, z 24..40) Wiese mit Zebras; vorn rechts (x 13..45) Atelier als offener Puppenhausraum mit Drehscheibe, Periskop, Horizontkulissen. Kajüte im Sockel unter der Bucht (y -13..-3). Kamerawege: Hook vor dem Floß, Totale schräg von vorn rechts, Atelier von vorn, Ring auf Wasserhöhe, Sockelfront von vorn unten.

## Sinneinheiten (eine Zeile pro Einheit, Zeit als Zahl am Zeilenanfang)
| Zeit / VO-Wort | Sichtbare Veränderung | Hauptmotiv + Bildposition | Kamera Start → Ende, Höhe, FOV, Fokus | Vordergrund / Tiefe | Mimik, Kontakt, Physik | Licht, Ton, Text | Sichtbarer Abnahmetest + Beleg-Frame (f) |
|---|---|---|---|---|---|---|---|
| 0,0–1,0 "In 1917" | Bürste verlässt halbe Zacke, Offizier packt Stiel | Zacke Mitte oben, Offizier unten links | Floßhöhe, 62° → leichter Rückzug, Fokus Offizier | Floßkante vorn, Rumpf, Kai | Offizier stemmt sich, Stiel in beiden Händen | Borsten schaben | Griff am Stiel + Zacke in 160x284 · f 30 |
| 1,0–3,3 "Britain painted…" | zweite Bürste zieht helle Fläche | Malerin rechts, Offizier links | seitlich mit, 58° | Rumpf füllt oben | Offizier lächelt, dann Augen nach rechts | breiter Wisch | zweite Fläche entsteht sichtbar · f 75 |
| 3,3–4,7 "stripes and zigzags" | Muster komplett | ganze Breitseite Mitte | Rückzug L2, 50° | Wasser + Spiegelung | Offizier lässt los | zwei Pinselzüge | drei Farbfelder lesbar · f 138 |
| 4,7–6,4 "worst camouflage ever" | Lappen rubbelt an Zacke | Lappen Mitte | Schulterblick L4, 46° | Offiziersschulter unscharf vorn | Lippen gepresst | trockenes Rubbeln | heller Lappen vor Dunkelblau · f 170 |
| 6,4–8,5 "never meant to hide them" | Streifen auf dem Lappen, Lappen passt ins Muster, Periskop zieht hinten | Lappen vor Rumpf Mitte | L3 fest, dann zurück | Matrose rechts schaut aufs Wasser | Offizier hebt/senkt Lappen | Stoffflapp | Lappenstreifen fluchtet mit Rumpf · f 222 |
| 8,6–11,5 "U-boats … eight ships a day" | Periskop taucht auf, sieben Modellschiffe sinken | Schiffsreihe Mitte | von oben 42°, fest | Wasser | Schiffe kippen, versinken mit Spritzern | Wolkenschatten, Musik leise, kein Gag-Ton | sieben gesunken, achtes kippt · f 330 |
| 11,6–14,5 "Wilkinson … can't hide at sea" | graues Modell vor heller, dann dunkler Kulisse | Modell Mitte, Wilkinson links | Atelier L3, 50°, parallel | Farbtöpfe vorn | Wilkinson schiebt, runzelt Stirn; Malerin nimmt ihm das Modell ab | Pappschieber | Modell vor beiden Kulissen sichtbar · f 400 |
| 14,6–16,4 "team painted tiny wooden models" | Muster entsteht auf dem Modell | Modell Mitte | L5 → L3, 44° | Pinselspitze | Malerin malt konzentriert | Tupfer | dieselben drei Farbfelder wie Rumpf · f 470 |
| 16,4–18,5 "spun them on a turntable" | Scheibe dreht, Wilkinson will stoppen, Hand weggeschoben | Drehscheibe Mitte | tief, 80°, dann hoch | Scheibenrand vorn | Malerin schiebt seine Hand mit dem Stiel weg | Rattern | Hand weg vor Kontakt · f 520 |
| 18,5–20,9 "periscope, like a submarine would" | Wilkinson am Periskop, Ringblick aufs drehende Modell | Ring Mitte | L4 → Ringblick 30° | Messingrand | Wilkinson kneift ein Auge zu, Malerin Arme verschränkt | letztes Ticken | Modell im Ring kommt zur Ruhe · f 610 |
| 20,9–22,0 "What were they looking for?" | beide zeigen entgegengesetzt | Wilkinson links, Malerin rechts, Modell Mitte | frontal L3, 48°, 0,7 s fest | Drehscheibe vorn | sein Grinsen weg, ihre Braue hoch | Musik setzt aus, zwei Tipps | zwei Arme in Gegenrichtung · f 643 |
| 22,0–24,7 "Imagine a U-boat captain … scope" | Ring: Modell → echtes Schiff, Sockel klappt auf, Kajüte | Ring, dann Kajüte Mitte unten | Ring 30° → Brettfront, sinkt mit der Klappe, 55° | Klappenkante vorn | Kommandant schiebt Mütze hoch | Holzklappe + Ratsche (Reveal-Klang) | Wasser oben + Kajüte unten im selben Bild · f 705 |
| 24,7–27,8 "To hit a moving ship … aim ahead" | Fadenkreuz schwankt, springt vor den Bug | Ring, Schiff fährt nach rechts | Ringblick 30°, fest | Ringrand | Kommandant schaut links/rechts (Gegenschnitt 26,2 s) | Ticken | Kreuz vor dem Bug · f 810 |
| 27,8–29,7 "like watching a herd of zebras run" | Zebras galoppieren über die Wiese | Knickohr-Zebra Mitte | seitlich mit, 64° | Grashalme vorn | Ohr wippt | Hufe auf Holz | Knickohr erkennbar · f 870 |
| 29,7–32,3 "can't tell which way one is heading" | Herde kreuzt, nur Streifen, Knickohr taucht am anderen Rand auf | Streifenfläche | Kamera hält, 47° | Zebras ziehen nah vorbei | Knickohr-Zebra schaut zurück | Hufe dicht, dann ein Tritt | Richtung nicht lesbar, dann Knickohr rechts · f 950 |
| 32,3–33,7 "The captain guesses, he fires" | Kommandant nickt, drückt Hebel | Gesicht Mitte | L4 42° fest | Periskopgriffe | übertriebenes Nicken, Augen zu | dumpfer Impuls, Musik weg | Nicken + Hebel unten · f 990 |
| 33,7–35,5 "torpedo slides past the stern" | weiße Spur gleitet hinter dem Heck vorbei | Heck links, Spur rechts | L3 54° fest | Reling vorn | Offizier klammert, Matrose winkt | Zischen → Plätschern | Spur hinter dem Heck, Wasser dazwischen · f 1038 |
| 35,5–37,3 "Did it really work? Nobody could ever prove it" | Stift über leerem Kästchen, kein Haken | Notizblatt Mitte | L4 46°, Fokus Stift | Modell unscharf | Wilkinson zögert, legt Stift ab | Papier, Stift rollt | Kästchen bleibt leer · f 1100 |
| 37,3–38,7 "but the crews felt safer" | Offizier löst Hand von der Reling, tupft Stirn mit Lappen | Offizier Mitte | L3 46° | Reling | Ausatmen, Schultern sinken | Musik kehrt zurück | Lappen mit Streifen an der Stirn · f 1145 |
| 38,7–40,9 "never hid the ship, they hid where it was going" | Rückfahrt L1, Schiff fährt nach rechts, Zeigegesten | Brett ganz, Figuren vorn rechts | L2 → L1 50°, ab 39,2 s hoch | Goldrand | Malerin zeigt rechts, Wilkinson links, senkt Finger | Wasser, Fingertipp | Schiff + Figuren + Goldrand getrennt · f 1196 |
| 40,9–41,8 (stumm) | Bürste wischt diagonal über die Linse → Frame 0 | Bürste füllt Bild | verdeckter Wechsel auf Startkamera | Borsten | – | Pinselgeräusch über die Naht | Naht ohne Sprung · f 1240 |

Jede Kamerafahrt: "Was weiß ich am Ende dieser Fahrt zusätzlich?" – rein dekorative Fahrten streichen.
Pro Satz drei Antworten (Pflicht seit Copper V2): **was ändert sich sichtbar** · **wohin geht der Blick** (Hauptmotiv) · **welcher
Frame beweist es** (Spalte "Beleg-Frame"). Schlüsselbilder in Handygröße (180×320) prüfen, BEVOR Hintergrund modelliert wird.

## Erstdurchgang-Mindeststandard (aus Copper V1 → V2, jede Zeile mit Vorher/Nachher belegt; ankreuzen oder "entfällt: Grund")
- [x] **Hook = Requisit + Figur + Material im selben Bild**: Pinsel + Offizier + frische Farbe auf dem Rumpf (0 s); der Pinsel kehrt als Loop-Wischer zurück (40,9 s → Frame 0).
- [x] **Verborgener Mechanismus als Schnittmakro**: aufklappender Sockel mit Kajüte unter der Brettsee (22,5 s) + Periskopring mit Vorhalt-Fadenkreuz (24,7-27,8 s), dann Schnitt auf die Folge am Schiff (33,7 s).
- [ ] **Aufzählungen an EINEM festen Objekt** – entfällt: das Skript enthält keine Aufzählung.
- [x] **Veränderung über Zeit an fester Kamera**: sieben Modellschiffe sinken nacheinander bei fester Draufsicht (8,6-11,5 s); Vergleich zweier gleicher Objekte bewusst nur als Fehlversuch (graues Modell vor zwei Kulissen), kein Wirkungs-A/B (historisch unbewiesen).
- [x] **Vorbote vor dem Ursachensatz**: Periskop zieht bei 7,8 s hinter dem Floß durchs Wasser, Matrose schaut nach, dann "German U-boats" (8,6 s).
- [x] **Beweis-Shot**: intaktes Heck → Spur gleitet vorbei → Reaktion Matrose/Offizier am selben Bild (33,7-35,5 s). [CM-26]
- [x] **Metall**: `reflect.js studioEnv` auf Periskop, Drehscheibenring, Goldrand; kein Glas-Preset [CM-16]; Glanzband (`glossBand`) auf dem Messingring bei "periscope" (19,5 s).
- [ ] **Schilder** – entfällt: keine Schilder oder Wörter im Bild (nur Untertitel), Notizblatt bleibt textlos.
- [x] **Kamera**: `camera.js camTrack` mit `noCreep` auf gerahmten Halten; Funktions-Keys nur aus `where/head`. [CM-28] [CM-29]
- [x] **Übergänge über das Material**: Lappenstreifen → Rumpfstreifen (7,3 s), Modellmuster → Schiffsmuster im Ring (22,1 s), Bürste als Loop-Wischer (40,9 s).
- [x] **Drei stumme Miniaturen vor dem Vollrender** (160x284) bei 1,0 / 21,3 / 34,5 / 39,8 s.
- [x] **Thumbnail-Szene**: Story-`THUMBS` A "Offizier am Stiel" + B "Wer hat recht?" (Figuren zeigen) + `thumb_build.py`, Feed-Vergleich 180 px.

## Abgleich mit dem ChatGPT-Regiekonzept (CHATGPT_KONZEPT.md)
| Nr | ChatGPT-Vorschlag | Entscheidung | Begründung / Alternative |
|---|---|---|---|
| 1 | Hook A "zweiter Pinsel" | übernommen | stärkste Silhouette, Handlung ab Frame 0 |
| 2 | Lappen-Gag als Nebenhandlung mit Callback | übernommen | löst langweiligste Stelle 1 |
| 3 | Tagesuhr mit zwei Reihen Schiffchen + Hafenangestellter | angepasst | Periskop taucht in der Brettsee auf, acht Modellschiffe in einer Reihe sinken nacheinander (fester Draufblick); keine Uhr, kein neuer Darsteller, weniger Schaubild ("schulisch"-Risiko) |
| 4 | Wilkinson schiebt Modell vor zwei Kulissen, Malerin nimmt es ab | übernommen | Fehlversuch statt Behauptung |
| 5 | Zwei Studentinnen reichen Modell weiter | angepasst | nur die Malerin (Kostüm konstant türkis), spart eine Figur; Muster entsteht per Malmaske |
| 6 | Malerin schiebt Wilkinsons Hand mit dem Pinselstiel weg | übernommen | ChatGPT: wirksamste Einzeländerung |
| 7 | Riesenhände zeigen in Gegenrichtungen (20,9 s, 24,7 s, 38,8 s) | abgelehnt (Creator 2026-12-15) | Wilkinson und Malerin zeigen als Figuren an der Drehscheibe; Erinnerungs-Hände bei 24,7 s entfallen (Fadenkreuz schwankt stattdessen zwischen zwei Richtungen) |
| 8 | Ring-Übergang Modell → Brettsee, Sockelklappe auf, Kajüte | übernommen | Höhepunkt 22,0 s; Holz → Wasser als verdeckter Schnitt im Ring |
| 9 | Ärmel als Zebraflanke (Match) | angepasst | harter Schnitt aus dem Ring auf die Herde (Ärmel-Match setzt Hände voraus) |
| 10 | Knickohr-Zebra als Suchspiel | übernommen | eigener Suchauftrag für den Zuschauer |
| 11 | Torpedo-Beat mit Matrose winkt + Offizier klammert | übernommen | stärkster Moment |
| 12 | Freeze → Papierfoto, Stift ohne Haken | angepasst | kein eingefrorenes Foto (Renderer rendert jeden Frame neu): Wilkinson im Atelier über einem textlosen Notizblatt mit leerem Kästchen; gleiche Aussage |
| 13 | Offizier löst Hand, tupft Stirn mit gestreiftem Lappen | übernommen | emotionaler Abschluss + Callback |
| 14 | Endbild: Hände + Goldring, Schiff fährt aus ihrer Mitte | angepasst | Totale L1 mit Goldrand, Wilkinson und Malerin vorn rechts zeigen, Schiff fährt nach rechts, er senkt den Finger |
| 15 | Loop über Bürsten-Wisch | übernommen | Bürste als Linsen-Wischer (1 Objekt-Wipe, CM-10 eingehalten) |
| 16 | Kein A/B-Wirksamkeitsvergleich | übernommen | historisch unbewiesen |
| 17 | Farben 45/40/15 (Weiß/Marine/Petrol), drei große Schrägen | übernommen | Wiedererkennung Rumpf ↔ Modell |
| 18 | Sonne links hinten | angepasst | Sonne links vorn hoch für lesbare Gesichter, kühles Rimlight von hinten rechts als Gegenlicht |
| 19 | Thumbnail A ohne Text, B "Wer hat recht?" | angepasst | A übernommen; B mit Figuren statt Händen |
| 20 | Prüfung stumm 160x284 bei 1,0/21,3/34,5/39,8 s | übernommen | als Miniaturtest vor dem Vollrender |
