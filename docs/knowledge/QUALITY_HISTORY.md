# QUALITY_HISTORY.md
Qualitätsentwicklung jeder Produktion mit konkreten visuellen Belegen und externem Feedback. Neueste unten.
**Belege** = Dateien mit Zeitcode. **Extern** = Creator, ChatGPT/Astra. Alte Noten (1-10, frische Bewerter-Agenten) stehen nur
historisch da: subjektiv, Streuung ±1, zwischen Folgen NICHT vergleichbar, kein Ziel (SHORTS_REGIE §15).
Seit 2026-12-14 erzeugt `regie_qa.py learn shorts/<folge>` einen Entwurf aus QA.md, BEOBACHTUNGEN.md, CHATGPT_REVIEW.md,
VERBESSERUNG.md und camcheck.

## Pisa – "The Tower That War Saved" (2026-12-11/12)
- Versionen: 21 Bewertungsrunden, Plateau ~6,3 (historisch).
- Belege: `shorts/pisa/preview_r1..r5.mp4`, `master_crf18.mp4`.
- Extern: Creator "die Figuren sind 2D, wir hatten doch 3D-Figuren" → 3D-Cast.
- Messbar besser: Kamerasprünge 39 → 0 (motion_profile), hold 49 % → 17 %.
- Offen geblieben: Figuren-Animation, Requisiten-Lesbarkeit.

## Big Ben – "Why Big Ben Runs on Pennies" (2026-12-12)
- Versionen v1 → v8b. Größte Wende: Diorama-Look (v1) nach "dull, stumpf, leblos".
- Belege: `shorts/bigben/qa_v3.jpg … qa_v7.jpg`, `look_v3_vorher_nachher.jpg`, `v8_frames.jpg`, `fin_sheet.jpg`;
  Final `Videos\bloky\Why Big Ben Runs on Pennies DIORAMA v8b 2K.mp4`.
- Extern (Creator pro Version): Brett ganz zeigen (v4), Uhr öffnet sich komplett (v4), Vorlauf/Kamera zu schnell (v5),
  "AI-Slop" + leere Hintergründe (v6), Stimme zu spät + Ganzbild-Blur (v7), Blur/Zahnräder/Musik (v8) → "passt erstmal" (v8b).
- Offen: Nacht-Innenraum ohne Außenblick; Schaukelkinder unscharf.

## Molasses / Boston – "Why A Wave Of Syrup Hit Boston" (2026-12-13) · abgeschlossene Fallstudie
- Versionen v1 → v6 (+ Astra-V7-Plan, nicht gebaut).
- Belege: `Videos\bloky\molasses_v4/v5/v6_720p.mp4`, `refs/astra_molasses_v7/`; Analyse in `docs/SHORTS_REGIE.md` §11-15.
- Extern: Creator v1 (Texturen, Props, Licht, "draußen"), v2 (Figuren spielen Text, Sonne/Reflexionen, Close-ups), v4 (Referenz
  "Second Draw": Lebendigkeit, 0.5-Weitwinkel, Rack Focus, Zeitlupe), v5 (Text/Figuren geblurrt), v6 ("Anfang cool, Animation
  schlecht"). SHORTS_REGIE (extern): Einstieg, Vorschaukarte, Flut-Lesbarkeit schwach; Wiedererkennung stark.
- Messbar besser: Frames mit unscharfer Hauptfigur 628 → 149 (Blur-Probe v4 → v5).

## Ice – "How He Got Rich Selling Ice" (2026-12-13)
- Version: 1 Final nach 3 Vorschauen (`shorts/ice/ice_p1..p3_540.mp4`, `ice_final_720/1080.mp4`).
- Extern: Astra-Regieplan (Eisblock als 2. Hauptfigur, Brett-Reise). Astra-Kritik der Vorschau nicht genutzt.
- Nachträgliche Sichtprüfung 2026-12-14 (Scratchpad, Werkzeug-Test): Hook 01,2-02,4 s Figur verlässt das Bild; Vorschau 02,0 s
  angeschnitten; 15,37 s Near-Clipping (schwarzer Keil); 10,03 s Segel-Wipe 100 % deckend; Fokus-Verdacht 11,4 s widerlegt.
- Offen: Miniatur-Gefühl, Körper-Acting, Rahmung (Figuren angeschnitten).

## copper – "Why Old Ships Wore Copper Pants" (2026-12-14)
- Versionen: First Take copper_final_1080.mp4 (Phase 3, 64,4 s) → EINE Korrekturrunde (Phase 5) per Teilrender F0-86, F473-646, F864-1108, F1316-1475, F1504-1650 + zwei Nachkorrekturen; kein Komplettrender
- Belege: qa/patch_r_*/vn_review.jpg (Vorher/Nachher an den Review-Zeitcodes), qa/dense/index.md, review/thumb_T1_neu_karten.png
- Extern ChatGPT (X1): stärkste Szenen 8,9-15,7 s (Plankenbruch), 41,8-44,1 s (Seife); Hauptkritik 33,5-35,2 s Bolzen ohne Vorher-Zustand, 44,1-48,7 s Schnittmodell halbtransparent + Rost zu spät, 0-2,1 s Hook ohne Kupferkontakt · übernommen 5, teilweise 2, später 1, abgelehnt 1
- Extern Creator (X2): ausstehend
- Besser als bisher (mit Beleg): Beweis-Shot intakt → rostig am selben Objekt (33,1-35,1 s); Schnittmodell deckend mit Labels (44,3-48,6 s); ein Schnitt statt Reißschwenk (15,93 s) · Schlechter/gleich: Figuren am Bildrand (CM-05, 5 Tags), Saintes unverändert
- Neue Technik: Schnittmodell mit Zeitraffer-Abtrag + Kontakt-Ring; wandernder Glanzreflex auf dem Schlüsselwort · Neue Referenzszene: copper_plankenbruch (refshot)
- Offen: Handschieben der Gegenmittel (ChatGPT Nr. 4), Saintes vereinfachen (Nr. 5), Schild-NDC-Check (CM-27)
- **V2** (Regie V2 von ChatGPT, ein Vollrender, Commit 5a9e2b5): Belege `shorts/copper/qa/v2/01-11` (V1/V2 gleiche Frames), Analyse `shorts/copper/V1_V2_ANALYSE.md`
- Besser mit Beleg: Hook-Requisit + Loop (0,9 s / 63 s), Kupfermaterial (5-7 s), Bohrmakro (12-15 s), Mittel-Werkbank (16-21 s), Zeitraffer + Rennen (21-24 s), Krümel-Vorbote (31,8 s), Schilder nebeneinander (52 s), Glanz-Übergabe (60 s) · Gleich/schwach: Kerbe 48,5 s, weiße Wimpel 56 s, Arbeiter 5,8 s, Teerrumpf
- Neue Referenzszenen: copper_v2_hook_hose, copper_v2_bohrmakro, copper_v2_werkbank · Extern V2: X1/X2 ausstehend

## eiffel – "Why The Eiffel Tower Grows In Summer" (2026-12-15)
- Versionen: First Take `eiffel_v1_1080.mp4` → Korrekturrunde V2 (ChatGPT-Review 1: Ton + 6 Bildpunkte, 746 Frames Teilrender) → Feinschliff V3 (ChatGPT-Abnahme V2, 227 Frames); nie komplett neu gerendert. Master `Videos\bloky\eiffel_v3_1080.mp4`.
- Belege: review/kontaktbogen.jpg, qa/dense/index.md, qa/patch_r_*/vorher_nachher.jpg, qa/patch_v3_*/vorher_nachher.jpg, loop_seam.jpg
- Extern ChatGPT (X1): V1 HOCH: Stimme 2x schnell (0-39,97 s), "tips" unsichtbar (28,7-30,2 s), Hook-Skala ohne Bezug (0-3,5 s), Endbild Turm raus/Glas klein (36,6-39,5 s); V2: "Empfehlung zur Veröffentlichung nach kurzem Mastercheck", Ton verständlich · übernommen 9, angepasst 2 (Endbild über Kamera statt Glas versetzen; Grashalm offen), abgelehnt 2 (Dreiviertelprofil Helfer, Deckelreferenz ohne Neurender)
- Extern Creator (X2): "Freigegeben, abschließen" (V3). Stimme (lokaler Klon) vorher: "könnte besser sein".
- Besser als bisher (mit Beleg): erstes Mal ein Messinstrument als roter Faden (Lupe Hook → Kippen → Winter → Loop); Endbild mit zwei weit entfernten Motiven rechnerisch komponiert (38,2-39,3 s); Ton-Export erstmals automatisch gegen Sprachdauer/Stichwörter geprüft. Schlechter/gleich: Stimme (Klon mit harten Wortenden) unter Copper-Niveau; erster Hook zeigte nur die Spitze (CM-01-nah, erst ChatGPT erkannte es).
- Neue Technik: Lupen-Einsatz (HUD) mit Verbindungslinie zur Totale; gestrichelte Neutrallinie + Schnitt aufs Messinstrument · Neue Referenzszene: eiffel_hook_lupe, eiffel_endbild
- **Direktes Creator-Feedback (nach X2):** "technisch deutlich besser, aber eher langweilig" → Unterhaltungswert ist eine eigene Dimension; diese Folge ist Referenz für Technik/Bild, NICHT für Unterhaltung [CM-32].
- Offen: 15,87 s F476 Grashalm der Wiese 1 Frame im Reißschwenk; Echtzeit-Mastercheck (U3/U6) beim Creator; Neuaufnahme Stimme mit Gemini-Algenib wäre besser.

## dazzle – "Why Warships Were Painted Like Zebras" (2026-12-15)
- Versionen: First Take `dazzle_v1_1080.mp4` (Vollrender + patch_1 Schmierframe 3,33 s) → Korrekturrunde `dazzle_v2_1080.mp4`
  (Teilrender patch_2-5: F0-441, F627-743, F830-968, F1011-1252 ≈ 940/1253 Frames; Ton neu gemischt).
- Belege: review/kontaktbogen.jpg, qa/dense/index.md, qa/patch_*/vorher_nachher.jpg, qa/v2_vorher_nachher.jpg (14 Stellen).
- Extern ChatGPT (X1, First Take): 13 Punkte, Prioritäten Hook 0-3,3 s (Profile, schwaches Tauziehen), Zebras 27,8-32,3 s (4,5 s ohne
  Handlung), Ende 38,8-41 s (Figuren winzig), Zeigegeste 21 s, Lappen 5-8,5 s · umgesetzt 10, teilweise 2, verschoben 1 (Thumbnail A).
  Gelobt: Palette, Licht, Wasser, Drehteller 17 s, Maßstabswechsel 22 s, Diorama-Klappe, Stimme, Musik.
- Extern Creator (X2): ausstehend.
- Besser als bisher (mit Beleg): erste Folge mit Figurenkonflikt ab Frame 0 und Diorama-Klappe als Höhepunkt; Zebra-Überholung und
  großes Endbild im Vorher/Nachher sichtbar besser. Schlechter/gleich: Lappen-Gag (Gesicht abgewandt), Thumbnail A nur V1.
- Neue Technik: Periskop-Ring mit verstecktem Schnitt Modell → Schiff, Sockelklappe als Diorama-Reveal · Neue Referenzszene: dazzle_ring_klappe.
- Offen: Thumbnail A V2, Versteck-Aktion im Atelier, Lappen-Gag mit lesbarem Gesicht.

## cats – "Why Ships Carried Cats" (2026-12-16)
- Versionen: First Take V1 `cats_v1_1080.mp4` → V2 (ChatGPT-Review, Teilrender Hook/Why/Climax/Simon/Ende) → V3 (Bildregie: Randlicht, Deckhöhe, Zahnhöhe) → V4 (niedrige Kameras, Climax-Seitenansicht). Alle in `Videos\bloky`. Teilrender von Hand mit `seq.cjs`, nicht mit `regie_qa.py patch`.
- Belege: review/kontaktbogen.jpg, qa/contact_sheet.jpg, qa/dense/S01_hook_1.jpg + S08_guard_1.jpg (nur zwei von zwölf Bögen geöffnet), qa/bildregie_referenzvergleich.jpg, `BEOBACHTUNGEN.md`.
- Extern ChatGPT (X1): V1: "sympathische Figuren, gute Grundidee, durchgehend unterhaltsam noch nicht"; wichtigste Punkte: Ende 38-43 s (Auge + Ratte + Kerbe zusammen), Climax 25,2-28 s (Abkürzung nicht lesbar, Fass dominiert), Simon 32,4-34,4 s unsichtbar, Hook 0-1,4 s zu klein, "Why?" 8,5 s leere Planke; 6 Punkte, übernommen 3, angepasst 3. Spätere Bildregie-Datei zog "danach veröffentlichen" zurück.
- Extern Creator (X2): nicht erteilt.
- Besser als bisher: erstmals Welt, Cast und Ton von drei Agenten parallel gebaut und zu einem 43-s-Short integriert (Layout-Vertrag `cats_layout.js` + Wortmarken); aufklappbarer Hold + Katzen-Abkürzung als Diorama-Idee. Schlechter/gleich: Handlungen verschwinden hinter Vordergrund (Fass, Reling, Tau), Climax erst nach drei Kameravarianten lesbar; 0,5×-Perspektiven nur 3 von 4; Ton nie gehört.
- Neue Technik: Match-on-Action Keks (Rampe → Ritze → Hold), Sonnenpfad Tag→Abend ohne Licht-Pop, Kamera relativ zu `head()` für Reaktionsshots. Neue Referenzszene: keine gesichert (kein `refshot`, Creator/ChatGPT lobten keinen Moment ausdrücklich).
- Offen: Ton ungehört, Thumbnail mit Ratte, Simon-Jagd teilweise verdeckt, Gate abschluss, X2, Hold-Rattenlauf im Dunkeln.

## Eintrag pro Produktion (Vorlage)
```
## <Folge> – "<Titel>" (<Datum>)
- Versionen: First Take <datei> → Korrekturrunde <datei> (Teilrender: <Bereiche>)
- Belege: review/kontaktbogen.jpg, qa/dense/index.md, qa/patch_*/vorher_nachher.jpg, Referenzvergleich qa/refcompare.jpg
- Extern ChatGPT (X1): <Top-Punkte mit Zeitcode> · übernommen <n>, angepasst <n>, abgelehnt <n>
- Extern Creator (X2): <Freigabe/Zitat>
- Besser als bisher (mit Beleg): <…> · Schlechter/gleich: <…>
- Neue Technik: <…> (Status in ANIMATION_LIBRARY) · Neue Referenzszene: <id>
- Offen: <…>
```

## Qualitätstest "Die Hochzeitstorte" (2026-12-16, isoliert, **kein Film**)
- Auftrag `BLOKY_NEXT_START.md`; Ergebnis in `shorts/bloky_next/` (REGIE_TEST_TORTE, ENGINE_AUDIT, QA, ENTSCHEIDUNGSLOG, REFERENZ_EIGENANALYSE). Videos A/B 1080 + Review 720p in `Videos\bloky`.
- Stärkster Moment: B 0,27-1,33 s (Halm greift, Tobi stoppt, Augen, Mund, Tülle hoch). Technische Entscheidung: Kamera B (E-01).
- Mängel: schwarze Finger, Tischholz, milde Sonne, Makro-Störung B 0-0,8 (`QA.md`). Ton ungeprüft.
- Extern offen: X1/X2. Kein Zuschauerdatum.
