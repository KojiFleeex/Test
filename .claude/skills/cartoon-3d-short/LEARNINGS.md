# LEARNINGS – technisches Logbuch pro Short (neuester Eintrag unten)

Seit 2026-12-14 ist das projektübergreifende Lernsystem `docs/knowledge/` führend (Index: `docs/knowledge/INDEX.md`). Hier stehen
nur noch technische Detailwerte und Messungen; Fehler/Lösungen/Feedback kommen zusätzlich in die Wissensdateien (`regie_qa.py learn`).

Seit 2026-12-13 gilt `docs/SHORTS_REGIE.md`: Einträge sind KONKRETE BEFUNDE, keine Noten-Messlatte. Ältere Einträge mit
Bewerter-Noten bleiben als Historie stehen; ihre Zahlen sind keine Zielwerte.

Format pro Eintrag (ab Eintrag 15):
## <Datum> – <Titel>
- Stärkster Moment (Zeitcode) · gewählter Vorschauframe (Zeitcode, was man klein sieht)
- Befunde mit Zeitcode: Mangel → Ursache → Änderung → Vorher/Nachher-Datei → übernommen/verworfen
- Ungeprüft geblieben: …
- Technik: short_qa / motion_profile / lookcheck nur als Messhilfe (z. B. cuts, hold %)
- Neuer Prüffall (nur wenn wiederkehrend, dann auch in `templates/regie/QA_TEMPLATE.md`): …
- In den Skill eingebaut: …

## 2026-12-11 – v2-Demo "Snow Rail" (5 s Test, kein Voll-Short)
- Bewerter-Noten: noch keine (Demo vor Einführung des Bewerter-Agenten)
- lookcheck (snow): 7 FIX → 4 FIX nach 3 Runden (offen: Spitzlichter, Detail, Himmelsanteil)
- motion: hold 46 % (Ziel ~20 %), fast 7 % (Ziel 30-40 %), 1 Sprung (Whip-Pan)
- Neu: v2-Renderkern (Licht, Terrain, Props, 2D-Rig, Kamera), lookcheck/motion_profile/voice_env, targets.json
- Bugs: Env-Map wurde pro Frame neu gebacken (50 s/Frame); Schattenbereich sprang (wirkte wie Schnitt);
  Kamera tauchte beim Rig-Übergang durch die Schienen → `move(prevRig(f0), …, arc)` mit blend 0
- Nächstes Mal besser: mehr Kamerabewegung (Ziel-Profil treffen), Szenen dichter füllen (Detail-Wert),
  Weitwinkel nach oben neigen (Himmel 20-30 %), Dampf/Schnee-Partikel fehlen noch

## 2026-12-11 – "The Tower That War Saved" (Pisa, 66,6 s, erster Voll-Short mit v2 + Bewerter-Loop)
- Bewerter-Noten (frische Opus-Agenten, 1-10) R1 → R2 → R3 → final:
  Licht 4→6→5→6 · Schatten 3→5→4→4 · Farbe 4→6→6→6 · Terrain 4→4→4→4 · Hintergrund 4→4→4→5 ·
  Props 5→6→6→7 · Kamerafahrten 4→5→5→6 · Winkel 4→5→5→5 · Bewegung 4→5→6→7 · Figuren-Animation 3→4→5→4
- lookcheck (green): 5 FIX → 0 FIX (alle PASS, detail 4,1 → 6,6 mit Nachschärfen)
- motion: Sprünge 39 → 2; hold 49 % → 20 % (Ref 24); fast 19 % → 24 % (Ref 29); 3,9 Moves/10 s
- Neu verbessert (im Skill): `campanile()` + `scaffold()` Props; GPU-Harness (ANGLE d3d11, 0,15 s/Frame);
  `t_story.html?story=`, `stills.cjs`, `sheet.py`, `scripts/review_sheets.py`; Engine-Hooks `timeAt`/`afterLook`,
  `localClippingEnabled` (Gruben-Schnitt); Vignette milder (.22); Abschnitt "Camera + light continuity" in SKILL.md
  (Richtungs-Slerp, Burst-Ease statt outExpo, Drohnen-Drift, Licht-Crossfade, Lampen mitblenden, aus Grube erst steigen);
  Nachschärfen beim Encode; Turm-Innenräume warm statt schwarz.
- Bugs + Ursache: 39 "Schnitte" = harte Preset-Wechsel (Licht/Lampen in 1 Frame), outExpo (20 % Weg im 1. Frame),
  gelerpter Blickpunkt (180°-Schwenk in 2 Frames), Kamera durch Grubenkante; schwarze "Löcher" im Turm = dunkle Türfüllungen;
  Ranken wuchsen durch Gruppen-Skalierung in die Wand; Sound: `widen()` auf 66-s-Bett → 12 GB (nur auf kurze Events anwenden).
- Ziel ≥ 8 in allen Kategorien NICHT erreicht (Stopp nach 4 Runden). Schwächste: Schatten 4, Terrain 4, Figuren 4.
- Final-Messung (2K): lookcheck ALL PASS (nach Encode-Lift), motion 0 Schnitte, hold 17 %, fast 25 %, 3,8 Moves/10 s; -15 LUFS.
- Bewerter-Streuung: verschiedene frische Bewerter weichen ±1 ab - Trends über Runden zählen, nicht einzelne Noten.
- Nächstes Mal besser (größte offene Lücken laut Bewertern): Terrain als Patchwork-Felder mit Wegen/Baumgruppen statt
  flacher Ebene; Mittelgrund-Ebenen (Dorf, Hecken) vor den Bergen; mehr Figuren im Vordergrund mit Neben-Aktionen
  (Tragen, Zeigen, Reagieren) und Gesichter zur Kamera; eine hohe Luftaufnahme (green_13) statt vieler Turm-Untersichten;
  Requisiten-Gags (Banane, Schwamm) mit Textur/Form statt Grundkörper; Bewegungsunschärfe max .15.
- Größte Hebel laut Abschluss-Bewerter: Kontaktschatten unter JEDER Figur/Prop sichtbar machen; satter Kobalt-Himmel,
  Dunst nur auf Fernbergen; dichtes Set-Dressing ohne sichtbare Asset-Wiederholung; Dialog-Beats mit 3-5 Figuren auf
  Augenhöhe; Neben-Bewegung aller Figuren; kurzes Settle (hold) auf jeder Pointe (Ziel hold ~24 %).

## 2026-12-11 – Pisa v2: echte 3D-Low-Poly-Figuren + Licht (Nutzer: "die Figuren sind 2D, wir hatten doch unsere 3D low poly Figuren")
- Nutzer-Regel: **Standard-Cast = 3D-Low-Poly (`cast3d.js`/`char3d.js`)**, keine 2D-Karten mehr (rig2d nur noch auf Wunsch).
- `char3d.js` (aus Branch keen-davinci, studio/engine3d) + `charanim.js` nach v2 kopiert; `cast3d.js` = Brücke mit der
  rig2d-API -> Story-Umstieg = 1 Import-Zeile. Neue Hüte `beanie`, `hardhat`. envMapIntensity .55 (sonst Schattenseite schwarz).
- Ohne `heading` drehen sich 3D-Figuren 3/4 zur Kamera (2D-Karten schauten immer in die Linse - sonst Rücken/Profil).
- 3D-Figuren sind kleiner/schmaler als Karten: Zäune/Props verdecken sie -> Stellplätze prüfen (Bauer hinter Zaun).
- Gegenlicht nachts: kleine warme Key-PointLight vor der Figur, sonst ist das Gesicht eine Silhouette.
- Licht v2: Himmel kobalt (#1b58cc/#4a8be2), Sonne 32° (lange klare Schatten), shadowSoft 2.2, envI .62, fog .0009,
  Bergringe hazeNear .25/hazeFar .55 -> Berge nicht mehr milchig (Abschluss-Bewerter Runde 4: "sky milky, mountains washed out").
- motion_profile bei 540 px meldet schnelle Fahrten über kontrastreiche Steine als "cuts" (42) - per Frame-Paar prüfen:
  es waren durchgehende Fahrten; am 2K-Endvideo messen.
- Bewerter (frisch, Opus) mit 3D-Cast + neuem Licht: Licht 6 · Schatten 4 · Farbe 6 · Terrain 5 · Hintergrund 6 · Props 6 ·
  Kamerafahrten 5 · Winkel 5 · Bewegung 6 · Figuren-Animation 4 (vorher 6/4/6/4/5/7/6/5/7/4 - Streuung ±1).
  lookcheck ALL PASS (Encode: unsharp + milder curves + colorbalance rh -.04 bh +.03), motion 1 Sprung, -15 LUFS.
- Offen laut Bewerter: Turm-Schlagschatten im Weitwinkel nicht lesbar (Schattenkamera-Radius zu klein für Totale ->
  shadowRadius je Shot an Bildgröße koppeln), dunkle Frames 28 s / 31-32 s / Nacht-Grube, Posen-Wiederholung
  (Arme-auf/T-Pose) -> pro Short eine Posenliste, jede Pose max. 2x; 61-64 s Standbild durch Orbit ersetzen.

## 2026-12-12 – Pisa Runde 3 (Schatten, dunkle Frames, Posen, Orbit)
- "Kein Turmschatten" war KEIN Render-Fehler: `probe_top.cjs f out.png` (Draufsicht nach dem Frame) zeigte den Schatten lang
  hinter dem Turm - die Sonne (Az 38/82) warf ihn von der Kamera weg. Regel: **Sonnen-Azimut so wählen, dass der Hauptschatten
  diagonal Richtung Kamera fällt** (hier Az 112 bei Kamera +Z) und shadowFocus in Schattenrichtung schieben.
- Aber: Figuren-Szenen nahe dem Turm dann im Turmschatten -> pro Abschnitt Sonne prüfen (Ingenieure: Az 58).
- Zeitraffer-Sonnenschwenk nie hinter das Hauptmotiv (Frame 28 s war fast schwarz): Sinus um die Licht-Seite statt Vollkreis.
- cast3d: VARIANTS - gleiche Story-Aktion -> je Figur andere Pose (seed), Talk-Lean, Shrug-Kopfneigung, `lookAtWorld` für Blickkontakt.
- Debug-Tools: `probe.cjs` (PROBE='js' -> JSON je Frame, z. B. Licht/Schattenkamera), `probe_top.cjs` (Schatten-Draufsicht);
  t_story.html exportiert `window.__eng`.
- Ergebnis Runde 3 (frischer Bewerter): Licht 6 · Schatten 5 · Farbe 5 · Terrain 5 · Hintergrund 4 · Props 7 · Kamerafahrten 6 ·
  Winkel 5 · Bewegung 6 · Figuren 5 (Runde 2: 6/4/6/5/6/6/5/5/6/4). motion 0 Sprünge, lookcheck ALL PASS
  (Encode: unsharp + curves + colorbalance rh+.04 bh-.04 + hue=s=.85; eq=saturation wirkte NICHT auf lookcheck-sat).
- Nächstes Mal (Bewerter): Gras limettiger/heller, Schatten blau-grau statt schwarz, Mittelgrund mit Feldern/Wegen/Fluss,
  runde grüne Hügel statt blasser Sägezahn-Berge, weniger Untersicht-Turm (Luftbild/Over-Shoulder), Gruppen ≥4 Figuren.

## 2026-12-12 – Pisa Runde 4/5
- Runde 4 (Felder, runde Hügel, Luftbild, echte Nacht, aufgehellte Schatten): frischer Bewerter
  Licht 6 · Schatten 6 · Farbe 6 · Terrain 6 · Hintergrund 6 · Props 6 · Kamerafahrten 6 · Winkel 5 · Bewegung 7 · Figuren 5
  (Ø 5,9 statt 5,4). motion 0 Sprünge, lookcheck ALL PASS mit Encode-colorbalance rs+.08/bs-.10 (Schatten sonst zu blau).
- terrain.js: `palette.fields = { r0, cell }` = Feld-Flickenteppich ab Radius r0 im meadow-Biom; `makeRidges({ round: true })`
  = sanfte Hügel; Ridge-Ambient folgt der Sonne (Hügel werden nachts dunkel).
- Nacht wirkte "wie Tag": der Gruben-Fülllicht (PointLight ohne Schatten) beleuchtete die Turmwand - Punktlichter pro Szene
  abschalten, nicht nur per Tag/Nacht.
- 9:16-Falle: Bei 44° vertikalem FOV ist das Bild in 7 m Abstand nur ~3 m breit -> Figurengruppen enger stellen
  (probe.cjs mit project() zeigt NDC-x > 1 = außerhalb).
- Runde 5: Vignette .22 -> .12, Nacht heller/blauer, mehr Bewegung in Halte-Shots, Ingenieure vor die Plattform.
- Runde 6 (1 Bewerter): Ø 5,8 - Runde 7 (2 Bewerter, Mittel): Ø 6,1 (A 5,8 / B 6,4). **Ein Bewerter schwankt ±1 ->
  ab jetzt immer 2 parallel und mitteln.** Plateau ~6: die Bewerter nennen immer wieder grau-blauen Schleier,
  wiederholte Jubel-Pose, zu wenig Halte-Momente auf Gag-Pointen, Requisiten "lesbar machen" (Schwamm = Brot).
- Encode-Kurve mit S-Form (`0/0.03 0.15/0.15 0.5/0.49 0.8/0.84 1/1`) gibt mehr Kontrast/weiße Lichter und bleibt ALL PASS.
- Requisiten müssen per Silhouette/Farbe sofort lesbar sein: Schwamm = gelb + grüne Scheuerschicht; Banane = Sommersprossen.
- 9:16: Kamera, die Läufern folgt, lässt sie "stehen" - für Fluchten Kamera fix, nur schwenken.
- Runden 8-10 (je 2 Bewerter): Ø 6,2 / 6,2 / 6,2 - Plateau. Kleine Licht-/Kamera-Tweaks bewegen den Mittelwert kaum;
  konstant schwach: Figuren-Animation (5), Kamerawinkel/-fahrten (6), Props (6).
- Erkenntnisse: Orbit um einen RUNDEN Turm liest sich als Standbild (alle Seiten gleich) -> Kran/Höhe ändern.
  Goldlicht von hinten = schwarze Silhouetten -> Sonne hinter die Kamera. Gegen-Kamera-Schwenk mit Läufern = "stehen".
- **Code-Falle (2x passiert):** `// Kommentar` mitten in einer langen Einzeiler-Zeile kommentiert den Rest aus
  (Syntaxfehler bzw. stilles `col.push` weg -> schwarze Banane). Kommentare nur ans ZEILENENDE nach dem letzten Statement.
  Immer `node --check` vor dem Rendern.
- cast3d: BEATS = Gesten-Wechsel alle 1,4 s bei idle/talk; asymmetrische Posen cheer1/cheer2/reachOne/thinkPoint.
- Runden 11-21 (je 2 Opus-Bewerter, Ø): 6,2 / 6,35 / 6,2 / 6,15 / 6,15 / 6,2 / **6,4** / 6,2 / **6,45** / 6,35.
  Was wirklich Punkte brachte: Holds auf Pointen (hold 11,9 -> 15,8 %), Menschen IN Turm-Schlussbilder
  (Touristen-"Turm stützen"-Gag), lesbare Night-Fill (Hemisphere 0,8*nk), warme Fill gegen Silhouetten.
  Kaum Wirkung: Feintuning von Licht/Grade/Posen-Timing, das auf 1-fps-Sheets nicht sichtbar ist.
- **Placement-Regel:** Figuren in einem Shot nie per Augenmaß setzen - Kandidatenpunkte mit
  `PROBE='...new V(...).project(window.__eng.camera)...' node probe.cjs` auf NDC projizieren (|x|<0.8, y>-0.85)
  und dabei ALLE Frames des Shots prüfen (Kamera-Drift/Creep verschiebt den Bildausschnitt).
  Kamera mit Pitch nach oben schneidet nahe Figuren ab: für "Figur + hoher Turm" Look-Target senken + fov 52.
- **Pose-Lesbarkeit:** "push" von hinten/gegenüber einer zweiten Figur liest sich als Faust-Abklatschen.
  Für Gags: eigene Pose (holdUp = beide Arme schräg vorn-oben), Figur zum Objekt drehen, Partner seitlich.
- campanile({color}) bricht den Turm (unsichtbar) - Farbe nicht über diesen Parameter ändern.
- Aufhell-Licht hebt Y_p10 -> lookcheck FIX; im Encode den Kurven-Fuß senken (0/0.03 0.15/0.145) statt neu rendern.
- Plateau ~6,3: Restliche Bewerter-Punkte (Figuren 5, Props 6) brauchen echte neue Animation/Assets
  (Laufzyklus mit Squash, Props in jedem Shot, wiederholte Pit-Inserts durch neue Einstellungen ersetzen) - nicht Tweaks.

## 2026-12-12 – Neuer Figurenstil FACET (Nutzer: "Figuren verbessern, eigener Low-Poly-Stil nach Referenz")
- Referenz: Low-Poly-Modefigur (privat, nicht kopiert). Übernommen: erwachsene Proportionen, harte Facetten mit
  Tonwert-Jitter pro Dreieck (Vertex-Colors), Kleidung in Schichten, Falten über mehr Lathe-Ringe + Jitter.
  Eigenes: etwas großer Kopf (~5,7 Köpfe) mit kleinem lesbarem Gesicht, Farbakzent (Kordeln), Fäustlinge.
- `v2/facet3d.js` baut dasselbe Rig wie char3d.person -> act()/Puppet unverändert; Kopf in Nominal-Einheiten
  gebaut und als Gruppe skaliert (KH .46), so passen Gesichts-Offsets und geteilte Hüte (`addHat`) ohne Umbau.
- Fallen: Schulterkugeln außerhalb der Jacke lesen sich als Polster -> Ärmel oben als Kuppel, Gelenk IN der Jacke.
  Bauchkugel nur klein (r .125*G, flach), sonst drückt sie durch die offene Jacke und verdeckt die Kordeln.
  Gesicht: Wangen-Kugeln = Warzen, große Nasen-Pyramide = Schnabel -> weglassen bzw. kleiner Keil.
  Kleine Gesichter brauchen Übertreibung: in act() FX-Gain nur für facet (Brauen x1,9, Augen-Ausdruck x1,8, Münder x1,3).
- Offen: in Totalen bleiben Gesichter klein -> über Kamera/Close-ups in der Story lösen, nicht über die Figur.

## 2026-12-12 – "Pocket Change" (Big Ben, Pennies am Pendel) – erster Innenraum-Short
- Neue Module: `clock.js` (Uhrturm mit Maßwerk-Haut, Uhrwerk, Pendel mit Münzen/Marker/Geist-Ring, Uhrenraum),
  `city.js` (Brücke, Parlament, Bus, Schaukel, Ufer), `fx.js` (Schnee, Feuerwerk, Vogelschwarm, Blitz, Wasser, Label).
- Ortswechsel ohne Schnitt: Kamera fliegt durchs Zifferblatt-Glas, weißer `flash()` vor der Linse kaschiert
  Szene-/Licht-Wechsel (6 f hoch, 9 f runter). Funktioniert gut; Bewerter stören sich nicht an den Weißframes.
- Stimme: `cut_gaps.py` (Pausen auf 0,16 s) + atempo 1.03 bringt 76 s Rohstimme auf 61,5 s ohne Hast.
- Bewertung (je 2 Opus-Bewerter, Ø): R1 4,2 -> R2 5,5 -> R3 5,8 -> R4 **6,3**. Größte Sprünge:
  1) **Hold-Bögen** in `camTrack`: jedes "linear"-Halte-Segment orbitet 0,15°/f um sein Ziel, der nächste Move baut
     den Versatz ab -> hold 40,6 % -> 17 % ohne neue Keys (Kamerafahrten 3,5 -> 7).
  2) Innenraum: env runter (0,85 -> 0,45), Kontrast hoch, Sättigung 0,84, neutralere Ziegel -> kein Rosa-Schleier.
  3) Bugs der Bewerter: zu enge Gesichts-Close-ups, Labels/Tafeln angeschnitten, Schnee im Innenraum.
- Allgemeine Fixes im Skill: weicher Kontaktschatten (Radial-Alpha statt harter 14-Eck-Scheibe) in char3d/facet3d;
  Labels `depthTest:false` und kamerarelativ aus `rigF(f)` platzieren (nicht `cm` -> hinkt einen Frame);
  Schneeflocken nahe der Linse ausblenden (sonst "Mond-Sechsecke"); Vögel mit Kopf/Schnabel/Schwanz, beim Sitzen
  seitlich (`face`) - frontal gesehen lesen sie sich als Perlenkette.
- Falle: `stills.cjs` braucht die Seite MIT Importmap (`_run_t_story.html`, von run_seq.sh erzeugt), sonst hängt es
  10 min auf `__ready` ("Failed to resolve module specifier three").
- Falle: Kopf-Heading per `f < X ? a : undefined` springt -> immer mit `lerp(.., sm(..))` überblenden (Pops 736/761 weg).
- Plateau ~6,3 wie bei Pisa. Konstant schwach: Figuren-Animation 5 (Posen halten 60-90 f), Schatten 5,5,
  Terrain 5 (Story fast nur innen). sky_blue/detail-FIX in lookcheck strukturell (Innenraum-Story) - Messung gegen
  Außen-Referenzen ist hier nur bedingt sinnvoll; nächstes Mal ein Innen-Biome in targets.json anlegen.
- Nächstes Mal: Gesten-Wechsel alle 20-30 f in Dialogen, mehr Außenanteil (Hook/Outro länger, Drohne über Stadt),
  Schatten-Spot von Anfang an im Innenraum (`keySpot`, castShadow 2048).

## 2026-12-12 – Look-Wende: v3-Licht, dann DIORAMA (Nutzer: "dull, stumpf, leblos" -> Diorama "gefällt mir sogar gut")
- Diagnose Big Ben gegen refs (lookcheck): Schatten milchig (p10 .22 vs .16), Lichter orange (hi_warm .13 vs .03),
  kaum Detail/Kontur. Reines ffmpeg-Grading macht es SCHLIMMER (Grünstich, Rauschen) -> Fix gehört in den Renderer.
- **v3-Look** (`?v3=0` = alt): ACES statt AgX (AgX liest sich grau/pastell), AO-Farbe dunkel-warm statt Nebel-Tönung,
  Vignette .3, Innenraum env .4 + kamerarelatives Key (40°, warm) + Rim (155°, kühl) ohne Schatten, Wände ×.76,
  Figuren mit Inverted-Hull-Kontur (cast3d `addInk`, mergeVertices für glatte Normalen, `noOutline` respektieren).
  Runden: ACES überzieht Holz/Haut orange -> Grade sat .9, gain [.93,.99,1.08], warmHi -.1; halbe Schritte nach Overshoot.
- **DIORAMA** (`?dio=1`, `v2/tabletop.js`, aktuelle Richtung): Welt = Modell auf Werkstatttisch. Sockel per Clip-Planes,
  Schürze mit Erdschichten (Oberkante = Terrainprofil), Fluss-Anschnitt als Harz, Tisch/Wände/Fenster/Farbtöpfe/Bleistift
  als Maßstab. Tilt-Shift: Fokus = Kamera->Look-Distanz, Band 9 % (außen, bokeh 5,5) / 14 % (innen, 3,4).
  Figuren: eigene Strich-Spielfiguren `stick3d.js` (weißer Bohnenkopf mit Kontur, Strichkörper, EIN Farbakzent pro Rolle
  = Schal + Hut, runder Holzsockel mit Messingrand); `StickPuppet` = gleiche API wie Puppet, cast3d schaltet bei __DIO um.
  Laufen = ganze Figur hüpft (Spielfigur), Jubel = Sprünge.
- Kamera: Start auf dem Tisch weit, Sturzflug INS Modell (rigD f<62); Ende fliegt RAUS auf den Tisch, ein echter Penny
  fällt neben London ("kept by pocket change"). Das liest den Miniatur-Effekt am stärksten.
- Fallen: Außen-Presets haben Dunst -> bei Diorama-Distanzen alles Milch: fogDensity 0. Blauer Himmels-env färbt den
  Tisch lila, Golden-Grade färbt alles rot -> env = warmer Werkstatt-Ton, neutrales Grade (`dioramaLook`).
  Kamera-Hermite durch Halte-Keys überschießt (zeigt nur Gras) -> Tangente 0 an Halte-Keys (`hold:true`).
  Hochformat: horizontales FOV nur ~17° bei fov 30 -> Figuren eng stellen (≤3,5 m Abstand bei 17 m Distanz).
  Straßen-Decal liegt über dem Terrain -> Sockel +0,16 m. Penny/Metall wirkt im dunklen env schwarz -> metal .7, rough .22.
- Riesenhand (`hand.js`, Daumen-Pinch numerisch gelöst) gebaut, Nutzer mag es OHNE Hand -> nur noch `?hand=1`.
- Offen (nächster Chat): Innenraum (Großteil des Shorts) liest sich noch nicht als Modell -> Puppenhaus-Schnitt
  (offene Wand, Tisch/Werkstatt dahinter sichtbar), stärkerer Tilt-Shift innen; Sitzen/Schaukel ohne Sockel;
  mehr Mimik/Gesten; danach Final in 2K.

## 2026-12-12 (2) – DIORAMA verbessert: Puppenhaus-Innenraum, sitzende Figuren, Mimik
- Innenraum = Puppenhaus (`dollhouse()` in `tabletop.js`): Vorderwand weg, EINE schräge Clip-Ebene schneidet Wände/Decke/
  Zifferblätter (hinten links voll hoch, vorne rechts kniehoch), Schnittflächen als Schaumstoffplatte (BackSide-Zwilling in
  Creme), Sockelbrett + grüne Schneidematte, Riesen-Werkstatt 1:20 (Tasse, Schreibtischlampe, Bleistift, Lineal, Bücher,
  Regale, helles Fenster direkt hinter dem Modell = Gegenlicht).
- Erkenntnis: Ein Schnitt allein bringt nichts, wenn die Kamera nur nah und tief im Raum ist (Bildoberkante trifft die
  Wand bei 2-3 m). Erst 2-3 Kamera-Keys VOR der offenen Front (hoch, ~22 m zurück, fov 40-42) und ein Treppen-Shot durch
  die offene Front verkaufen das Puppenhaus. Dazwischen Kamera nie seitlich außen um die Wand führen (zeigt Regale/Wand-
  Rückseite = Chaos).
- Fallen: `new THREE.Plane(n, c)` speichert eine REFERENZ auf n -> nach `.normalize()` ist n.length() 1, Konstante falsch
  (Schnitt lag über dem Raum, kein Fehler sichtbar). Gecachte Materialien (`P.M`) sind mit dem Außen-Turm geteilt ->
  für Clipping klonen; animierte Materialien (dial glass) auf den Klon umhängen. Lampenkabel enden am Schnitt in der Luft
  -> Hängelampen im Puppenhaus ausblenden. Offene Front zeigt Lücken, die vorher nie im Bild waren (Treppenloch-Rechteck).
- Figuren: Beine mit Hüft-/Kniegelenk, `sit`/`swing` ohne Sockel auf dem Sitz (Origin = Sitzoberkante, Beine pendeln
  mit). Mimik: Augen open/wide/half/happy, Münder grin/smirk/frown/wavy, Schweißtropfen, Wangenröte; Squash-Pop bei jeder
  neuen Aktion, Schock = Sprung; neue Gesten scratch/count/beat/clap/tada. Gesten auf die Wörter gelegt (serious business =
  hips, 4 m/300 kg = tada, Ende = laugh/clap).
- Offen: Nacht-Innenraum ohne Außenblick; Schaukel-Kinder liegen in der Unschärfe.

## 2026-12-12 (3) – v4: Transitions, mehr SFX, Grading (Nutzer: "coole transitions, bessere Soundeffekte, Grading wie Referenzen")
- Transitions passend zur Miniatur-Welt: Zifferblatt klappt wie ein Uhrdeckel auf (Scharnier links, Feder-Überschwinger,
  warmes Licht + Zahnräder dahinter), raus = Fokus-Zieher in die Tilt-Shift-Unschärfe, Pop-up-Buch (Szenerie federt aus dem
  Brett hoch, gestaffelt nach Abstand). Pop-up nur bei Dingen IM Bild: Häuser am Rand sah man nicht -> Parlament, Bäume
  (Instanz-Gruppe nur in y skalieren), Brücke, Busse. Deckel muss sich öffnen, wenn die Kamera schon nah ist, sonst
  verpufft er (DOOR0 pro Übergang).
- Sound: jede Figuren-Hüpf-Landung = Holz-"tok" phasengenau aus der Hüpf-Formel (sin(t*8+seed)=0), Aktionswechsel = kleines
  tok, Schock = boing + Landung, Pop-ups = Karton-Pop, Deckel = Riegel + Scharnier + Anschlag + Zahnräder, Fokus-Zieher =
  Rausch-Swell abwärts + dumpfer Schlag, Münze am Ende = Klang + Abpraller + Euler-Scheibe. SFX +2 dB.
- Grading: Referenzen = klar, satt, blaues Himmelslicht, neutrale Weißtöne; unsere Innenräume waren beige/orange/dunstig.
  Fix: kühles env + Fensterlicht von hinten, sat/contrast 1.16, coolLo .24, weniger Bloom. Falle: offene Puppenhaus-Wand
  lässt die Sonne (14) direkt rein -> Boden überstrahlt -> innen sunI 7.5. Alter Bug gefunden: Lichter als Kinder des
  Raums mit IY-Offset positioniert = doppelt hoch (keySpot bei y 100 statt 54).


## 2026-12-12 (4) – v5: ganzes Brett in Intro/Outro, ganze Uhr öffnet sich, ein Grading, mehr Mimik
Nutzer-Feedback zu v4: "Miniaturbrett von außen: am Anfang und Ende alles sehen", "Kamera fährt in die Uhr -> die komplette
Uhr öffnet sich und drinnen steht schon das Setting", "Grading ab und zu anders", "Figuren brauchen ausdrucksstärkere Mimik
und Bewegungen".
- Intro/Outro: WIDE0/WIDE1 zeigen die GANZE Platte (230 x 330 m) + Tisch. Hochformat: horizontales Halb-FOV = tan(fov/2) *
  9/16 -> Abstand = halbe projizierte Breite / 0.205 bei fov 40 (~780-880 m). Blickrichtung fast frontal (az 12-25°), sonst
  wird die Diagonale zu breit. Sturzflug/Rausflug im LOG-Abstand (`logMix`) + smootherstep: weiter Teil schnell, naher
  langsam, Übergabe an die Shot-Kamera ohne Ruck. Tilt-Shift bei Totalen: range >= 24 % der Distanz, sonst ist die halbe
  Platte Matsch.
- Uhr-Deckel: die ganze Front der Uhrenetage (Steinplatte + Zifferblatt via `piv.attach(dial)`) ist EIN Deckel, Scharnier
  links, Innenseite = Holz + gravierte Messingplatte (Taschenuhr-Deckel). Der Turm wird dahinter mit einer Clip-BOX
  ausgehöhlt (5 Ebenen, `clipIntersection = true`, Materialien klonen) - der echte Uhrenraum steht schon drin, kein Blitz,
  kein Schnitt. Raum sichtbar solange Deckel offen (`roomOn`), Werkstatt-`shop` nur innen. Die Puppenhaus-Schnittebene
  wird erst NACH dem Eintritt abgesenkt (Wände "fahren runter", `cutK`). Von außen gesehen: Raumlichter x0.3, Sonnen-
  schatten eng auf den Raum (`shadowFocus`), Lichtstrahl-Shader ausblenden (alter Zustand = weiße Flecken).
  Deckel schwingt bis ~11 m nach vorn -> Kamera muss rechts kommen bzw. noch weit weg sein.
- Grading gemessen (ffmpeg signalstats pro Sekunde): Zifferblatt-Nahaufnahmen Y 170/sat 17 (milchig), Brücke nachts Y 40,
  Spielplatz Y 70, innen ~125. Fix: EIN gemeinsames Grade in `dioramaLook` (sat 1.15, contrast 1.15, coolLo .2), nur
  Belichtung pro Beat (DUSK .9, PARK 2.5), Werkstattwände emissive .3, Tisch-Holz entsättigt (sonst orange im Intro).
- Figuren (`stick3d.js`): Körpersprache pro Emotion (`EMO`: Vorlehnen/Zurücklehnen, Kopf hoch/runter, Kippen, Lachen
  schüttelt, Angst zittert, Freude hüpft), Squash VOR Stretch bei jeder neuen Aktion (Antizipation), Blinzeln beim Wechsel,
  Kopf-Überschwinger, Lippensync nach Lautstärke (`talkAmp`), Kopfnicken beim Sprechen, Augen-Sakkaden + Gewichts-
  verlagerung im Idle, größere Gesten (Schock = Hände hoch, Zeigen mit Vorlehnen). Fallen: Augen breit skalieren =
  "Sonnenbrille" -> Überraschung = Augen HÖHER, kaum breiter; Brauen nicht über die Mütze heben; Facepalm-Nicken klein
  halten, sonst sieht man nur die Mütze.
- Falle (2x passiert): Python-Ersetzung hängt "// Kommentar" mitten in eine Zeile -> Rest der Zeile auskommentiert (Tisch
  weg, Syntaxfehler). Kommentare in Einzeilern nur als /* */.

## 2026-12-12 (5) – v6: Vorlauf, ruhigere Kamera, Goldrahmen-Brett, Leben auf dem Brett, echter Münzklang, Captions
Nutzer: "Kamera geht am Anfang viel zu schnell in den Turm, generell etwas rasch", Referenzbild = Brett mit verziertem
Goldrahmen (Ecktürme mit Kuppeln, Reliefpaneele, Wappen) auf poliertem Mahagoni, "von noch weiter oben anfangen",
"lebendiger", "Figur soll schon hochgelaufen kommen, wenn die Uhr aufgeht", "Coin-Sound soll nach Coin klingen",
"Captions wie auf den Referenzvideos".
- 2 s VORLAUF vor der Stimme (`export const PRE = 60`, Story-API wird am Ende auf f - PRE gewickelt -> alle Story-
  Frames bleiben in Stimm-Zeit, Vorlauf = negative f). Brett baut sich im Vorlauf per Pop-up auf, Kamera startet bei
  el 60° / 980 m und sinkt, dann Log-Sturzflug bis f 40, Halt vor der Uhr, Deckel geht auf "hiding" auf, Kamera ist bei
  "pennies" drin (Eintritt 66 -> 80). Ton: sound.py baut wie bisher und hängt den Vorlauf vorne an (`prep`).
- Ruhiger: outExpo-Burst -> outCubic, Drift 3.5° -> 2.2°, Halte-Orbit .15 -> .09 °/f, Kicks kleiner.
- `ornateFrame()` in tabletop.js (`buildTabletop({frame: {topY, T}})`): Sockel, Wand, Zierleisten, Paneele mit Rosetten +
  Voluten, Balustrade (InstancedMesh), Kuppeltürme an Ecken + Mitte der Langseiten, Kartusche mit Lilie vorn. Proportion
  wie Referenz erst mit T 12 / Höhe ~26 (Tisch DT -13 -> -22); T 5 las sich als dünne Goldlinie. Gold NICHT metalness 1
  (spiegelt die dunkle Werkstatt -> schwarz), .55 + Clearcoat. Mahagoni: feine Streifen (repeat 2.4 x 13), nicht zu
  dunkel/satt, sonst "rote Rennstreifen".
- Leben (`LIFE` in bigben.js): Boote mittig in den Brückenbögen (Pfeiler alle 26 m) mit Kielwasser + Rauchwölkchen, Autos
  auf den Uferstraßen, 30 Mini-Fußgänger auf den Promenaden, Vogelschwarm um den Turm; alles reine f-Funktionen.
- Falle: Turmflächen bei y 46 lagen exakt auf dem Raumboden -> Z-Fighting = "weißer Fleckenboden" durch den offenen Deckel.
  Clip-Box bis y 45.6, Deckel ab 45.55. Außerdem Sonne x0.45 solange man durch den Deckel schaut.
- Tom läuft die Wendeltreppe ab Deckelöffnung langsam hoch (stairAt u über ~6 s) -> lebendiges Set beim Reinfliegen.
- Münze: echte CC0-Aufnahmen über die Openverse-API (Freesound 510731 "Coin dropped on table 4" + 485743 Coin-Spin-
  Ausklang), lautester Treffer im File auf den Lande-Frame gelegt. Dateien in shorts/bigben/sfx_dl.
- Captions (`shorts/bigben/captions.py` -> ASS, ffmpeg `ass=`): ein Wort pro Event, Mini-Wörter (<= 2 Buchstaben) ans
  nächste geklebt, Segoe UI Bold weiß, dunkle Kontur + leichter Schatten, Größe 3.6 % der Höhe, auf ~71 % Höhe, harte
  Wechsel. Zeiten = words.json + PRE.

## 2026-12-12 (6) – v7: eigene Musik, Requisiten, Uhr-Übergang, "AI-Slop" raus
Nutzer: Musik = eigener Track (C:/KojiFleeex/Musik/Simple Pleasantries.mp3), Intro-SFX zu laut, "keine Szene mit leerem
Hintergrund, mehr Props, realistischer", "Übergang mit der Uhr schäbig", "man merkt noch, dass es AI-Slop ist".
- Musik: Track ersetzt die Synth-Partitur (sound.py nach `prep`), Fade 0.8/2.5 s, Ducking unter der Stimme, vL - 8 dB.
- Intro-Pops/Whooshes -7..-8 dB.
- `roomDressing()` in clock.js: Holzvertäfelung, Kupferrohre + Halterungen, Kabelrohr + Schaltkasten, Regal mit Gläsern/
  Büchern/beschrifteten Kisten/Ersatzrädern, Lochwand mit Werkzeug, Blaupausen + Kalender + Schild, Mantelhaken, Boden-
  Kram (Werkzeugkiste, Säcke, Fass, Hocker, Besen, Eimer, Zettel, angelehnte Zahnräder), Kettenzug. Frei von Zifferblatt-
  Löchern (|u| < 3.7, y 2.9..10.1), Uhrwerk, Treppe.
- Slop-Merkmale entfernt: Lampen-Glühkugeln (x8 emissiv, Bloom) -> in den Schirm versteckt, x0.35; Staubpartikel 400 ->
  160, nicht mehr toneMapped:false; Zifferblatt innen emissive .32 -> .13 (war weiß ausgebrannt); Schnee 7000 -> 3200 kleiner.
- Uhr-Übergang: Deckel RASTET erst aus (springt 0.35 vor, Licht aus der Fuge), schwingt dann 40 Frames smootherstep
  (kein Gummi-Spring), 1.5 %-Nachknarzen, Staubwolke aus der Fuge. Deckelfront mit Maßwerk-Textur, Zierleisten,
  Goldknäufen und Riegel statt glattem Beige-Block.
- Vorschau in 720p rendern (Nutzerwunsch, schneller); 2K erst nach OK.

## 2026-12-12 (7) – v8: Stimme sofort, Blur nur zum Hervorheben, raus durch die Uhr, Figuren nie still
Nutzer zu v7: "Narrator fängt viel zu spät an -> Zuschauer swipen weg", "manche Szenen alles geblurrt (Blur nur zum
Hervorheben)", "Kamera noch langweilig", "am Ende durch die offene Uhr zurück, Uhr schließt sich", "Musik leiser",
"Figuren dürfen niemals still sein", "realistischer, detaillierter".
- HOOK: Stimme ab Frame 3 (`PRE = 3`). Das ganze Brett ist trotzdem Frame 0, der Log-Sturzflug läuft UNTER dem ersten
  Satz (fr = logMix(1 - s5((f+PRE)/(40+PRE)))). Pop-up-Aufbau gestaucht (`PT(x) = -3 + (x+50)*0.42`), Pop-SFX -4 dB.
  Regel: in Shorts NIE stummer Vorlauf - Bild-Intro immer unter die Stimme legen.
- Blur: Ursache war `tiltShift` (Band 7.5 % der Distanz -> bei 1.4 m Abstand 10 cm scharf = alles Matsch) + Fokus-Zieher
  an jedem Ausgang. Jetzt: Standard sanft (innen range max(1.8, d*.5) bokeh 1.8; außen max(4, d*.28) bokeh 2.8), starkes
  Tilt-Shift NUR in `EMPH`-Fenstern (Schreck, 1859-Schild, Münze, Pennys abnehmen), bokeh * Renderhöhe/1280.
- Ausgänge = umgekehrter Eingang: Wände fahren vor dem Ausgang wieder hoch (`cutK * (1 - sm(b-30, b-6))`), Kamera fährt
  zur offenen Front und schaut IN den Raum (Swap unsichtbar, da der Raum in beiden Modi gleich ist), fährt dann
  rückwärts aus dem Turm, der Deckel schließt s+6..s+32 (`CLOSE`), Sound: Whoosh, Scharnier, Stein-Schlag + Riegel.
  Kollision prüfen: Deckel (11.7 m, Scharnier x -5.85) – Kamera bei x 1-2 muss > 12 m vom Scharnier sein, bevor der
  Deckel ~50° erreicht. Outro-Flug zum Brett startet erst nach dem Zuklappen (1814), Video +30 Frames (Münze wackelt aus).
- Kamera: jeder Halt orbitet .2°/f (statt .09) UND schiebt 12 % zum Blickpunkt (`PUSH`, Offset wird in der nächsten
  Bewegung abgebaut wie beim Orbit), Drift innen .8. Erklärung = Orbit über das Pendel von links nach rechts.
- Figuren (`stick3d.js` LIFE-Schicht über jeder Pose): Arme driften + alle ~7 s eine Geste, Gewichtsverlagerung (ein Knie
  knickt), Figur dreht sich leicht auf dem Sockel, Zappel-Hüpfer alle ~3 s, größere Kopf-Blicke. Bei hold/push halb,
  beim Gehen aus.
- Detail: intern 1080x1920 rendern und mit lanczos auf 720p skalieren (Supersampling, feinere Kanten/Texturen).
- Musik: vL - 12 dB (statt -8).
- v8b (Nutzer: "manchmal noch Blur", "Zahnräder physikalisch richtig", "Musik noch leiser"): bokeh 0 außerhalb `EMPH`
  (auch Totalen), Motion Blur .05. Uhrwerk (`clockMovement`): ein Modul (0.0086) für alle Räder, Ritzel im Teilkreis-
  Abstand 1.02*(Ra+Rb), Winkel = -r*Ta/Tb + Phase (Zahn in Lücke), Hinterrad + Zwischenrad ebenso; das Werk läuft NICHT
  frei, sondern springt pro Pendelschlag (`update(t, 1, PHASE/π)`, Nulldurchgang = Schritt, kurzer Rückprall). Musik vL - 16.

## 2026-12-13 (8) – Molasses-Flut Boston 1919 (Diorama, Story `molasses.js`)
Bewerter: R1 (540p) Licht 5 / Farbe 4 / Tiefe 3 -> R2 5/10 -> R3 5.5/10. Ziel 8 nicht erreicht; 720p an Nutzer.
- Flüssigkeit (Höhenfeld-Sheet 232x226 Segmente, pro Frame neu): Hue-Falle! "#4a1c06" (sattbraun) rendert unter dem warmen
  Diorama-Grade ROT/Ketchup. Lösung: fast neutrale Albedo "#32302a" + Emissive "#3a3420" * .55 (hebt Schattenseiten),
  roughness .26, KEIN clearcoat (spiegelt den hellen Himmel -> grau/silbern). Erst als Still bei 2 Lichtlagen prüfen.
- Flüssigkeit `receiveShadow = false`: Schatten von Häusern/Hochbahn auf dunkler Melasse wurden pechschwarz
  (Y_p10 0.013). Figuren im Sirup brauchen dann keine Kontaktschatten - liest trotzdem.
- Hintergrund: Straßen-Shots sahen die flache Werkstattwand (Bewerter "brauner Void", Tiefe 3/10). Fix wie bei der
  Modellbahn: gemalte Himmelskulisse = offener Zylinder BackSide (Canvas-Verlauf + Wolken + Hügel-Silhouette, keine
  Hochhäuser), Ellipse rx 178 / rz 220 um die Platte, 200 hoch, `visible` nur wenn Kamera INNERHALB der Ellipse und
  y < 75 (sonst steht von oben ein Ring über dem Brett). -> in `tabletop.js` als Option übernehmen.
- Labels: generisches `fit`-Pass nach allen placeL: Breite ≤ 82 % Bildbreite, Rand 10 %, oben 14 % frei
  (Kamera-Basis aus rigD, hw = d*tan(fov/2)*9/16). Kein Label wird mehr abgeschnitten - in jede Story übernehmen.
- Objekte, die eigene clippingPlanes brauchen (Tank-Farblinie), in `scene` statt `world` hängen: buildTabletop
  überschreibt clippingPlanes in clipRoot.
- Metall-Trümmer/Kegeldach mit metalness .5 werden im Gegenlicht schwarze Silhouetten -> metalness 0 + leichtes Emissive.
- Pinsel-Kegel (Spitze im Ursprung) per `quaternion.setFromUnitVectors(Y, dir)` ausrichten; Box3 loggen, wenn er fehlt.
- Offene Punkte für nächstes Mal (Bewerter R3): Wellenfront "Cord-Rüschen" (Höhenfeld-Ripples zu fein -> glatte rollende
  Lippe), Straßenboden ohne Textur, Waage-Shot mit schwarzen Werkstatt-Klötzen dahinter, lange statische Halte
  (240-360, 1200-1290), fehlende Story-Requisiten (Pferde, Schaufeln, Richterbank), Fenster überstrahlt.
- Audio: sfx_gen-Funktionen liefern teils schon Stereo (splash_big, water_bed, babble, hurrah, bird_chirps, breeze) ->
  nie in st()/widen() wickeln; water_bed lang erzeugen sprengt RAM (8 s erzeugen + kacheln).
- Whisper: av.open-Bug (metadata_errors) -> PCM-Array statt Dateiname übergeben. TTS sprach "hard" als "heart":
  Zeile neu erzeugen, nur das Wort einspleißen, mit medium.en gegenprüfen.

## 2026-12-13 (9) – Molasses v2: Team-Umbau (4 parallele Agents) – Brett DRAUSSEN
Nutzer zu v1: "Gebäude zu wenig Textur/Realismus", "zu wenig Props, manches nur Dreiecke/Rechtecke", "Licht wie die
Referenzen fühl ich nicht", "am Ende glitcht das Brett", "Brett soll draußen stehen (Himmel, Sonne, Berge)", "lebendiger",
"Kamera langweilig". Umgesetzt mit 4 Opus-Agents, jeder mit EIGENEN Dateien + eigener Test-Story-Kopie; Lead integriert:
- `v2/outdoor.js` (NEU, Standard ab jetzt): `buildOutdoor(scene, look, {bounds, tableY, avoid})` = Gartentisch, Rasen mit
  Mähstreifen + Blumen, Bäume/Büsche, Lattenzaun, 3 Bergschichten (wandern mit der Kamera = unendlich weit), Dunst;
  `outdoorLook(L)` ersetzt `dioramaLook` (blauer Himmel, Sonnenscheibe, Hemisphere-Fill, kühle Tiefen). `buildTabletop`
  bekommt `outdoor: true` (keine Werkstatt). lookcheck 4/9 -> 7/9 PASS. WIDE1 so wählen, dass ~25 % Himmel im Bild ist.
- OUTRO-GLITCH = Tiefenpuffer, nicht Schatten: near 0.1 / far 6000 -> bei ~900 Abstand nur ~0.5 Einheiten Auflösung, Straßen
  stechen durch die Melasse. Fix in `OD.update`: near = clamp(lookDist*0.015, 0.1, 25). `fitShadow`: normalBias mit
  Frustum skalieren + Mittelpunkt auf Texel snappen (keine schwimmenden Schattenkanten beim Rausfahren).
- `v2/buildings1919.js` (NEU): `houseRow` (3-5-stöckige Mietshäuser, Ziegeltextur+Bump, Fenster mit Sims/Sturz, Gesims,
  Feuertreppen, Läden mit Markise, Dachaufbauten), `warehouse`, `shed`, `firehouse`, `courthouse`, `tankSkin`. Alles
  pro Material gemerged (~125 Meshes statt Tausende) -> SCHNELLER als vorher. `floors`-Option hält Kamera-Sichtachsen frei.
- `v2/streetlife1919.js` (NEU): `applyGround(ter)` (Kopfstein-Shader mit Spurrillen/Schienen, Ziegelgehwege, Höfe) +
  `buildStreetLife(world, {ter, floodH, burst, houses, scene, scatterTrees})` (Lkw/Pferdewagen fahren, Fahnen/Wimpel/
  Wäsche im Wind-Shader, Schornsteinrauch, Tauben/Möwen, Hund, 13 Passanten; nach dem Bruch schwimmen Fässer, Bretter).
  Muss VOR buildTabletop gebaut werden (Clip-Planes).
- Kamera: jeder Key ist ein bewegter Shot (dolly/orbit als Funktion von f), Übergänge mischen zwei BEWEGTE Shots,
  `"hold"` spielt weiter -> keine toten Halte mehr. Drift um einen Pivot ≤ 20 m vor der Kamera (sonst schwenkt die Kamera bei
  fernem Blickpunkt meterweit in Säulen). Snap-Zoom-`punches` auf Treffern. Variablen nie wie Modul-Konstanten nennen
  (Shot `TH` überschrieb Tankhöhe -> NaN). motion_profile.py misst bei großen texturlosen Flächen falsch (Median-Fluss 0):
  nur Pixel mit Textur messen (out_cam/tex_motion.py).
- Melasse unter outdoorLook neu abgestimmt: color #3a2412, emissive #3a220e × 1.0 (Wand im Gegenlicht nicht schwarz).
- Teamarbeit-Regel: Agents bekommen getrennte Dateien + eine eigene Kopie der Story zum Testen, Lead integriert per
  exakter Snippets aus den Berichten. Lief ohne Konflikte, ~40 min parallel.

## 2026-12-13 (10) – Molasses v3: Figuren spielen den Text, Sonne + Reflexionen, Erklär-Close-ups (Team 3)
Nutzer: "Figuren sollen viel mehr mit ihrer Welt interagieren, passend zum Narrator", "Reflexionen, Sonne sichtbar wie in
den Referenzen", "richtige Close-ups, wenn der Narrator kurz etwas erklärt". Bewerter v2: 6.5/10 (v1 5.5).
- `v2/charprops.js` (NEU): `makeProps(scene).get(name)` (Sandwich, Zeitung, Becher, Stock, Bericht, Pinsel, Eimer,
  Brett, Schaufel, Hammer, Schuh, Schal, Schlauch, Karren, Bank, Leiter, Gerüst, Staffelei, Pult), `strands()`
  (gedehnte Melassefäden zwischen zwei Punkten), `blobs()` (Atemwolken, Spritzer, Tropfen).
  `stick3d.js` +30 Aktionen (eat read shiver rub fan pinch sniff lick paint crumple toss waveoff duck lookup pointup
  flee flail cling wade pull shovel carry bucket hose gavel stuck lift grab scarf fall reach) + Nase optional.
  REGEL: jede Sprechzeile bekommt eine Handlung MIT Requisit; Statisten pro Job (Objekt X), nie ein Stück an zwei Orten.
- Close-ups (ref-Stil): bei jedem Erklär-Satz Makro mit kleiner Schärfezone + Rack-Focus (`CUF`-Fenster in dofAt),
  Labels gleiten auf die Fokusdistanz (nie unscharf). Zwischen Close-ups immer ein Wide zur Orientierung.
  Die Kamera-Agent gibt dem Figuren-Agent die Close-up-ANKERPUNKTE -> Figuren dort platzieren (Lead leitet weiter).
- `v2/sunfx.js` (NEU): `addSunFlare` (HDR-Glare, Tiefen-Sichtbarkeit, Rand-Glühen), `sunPath`, `RimLight`
  (leicht von UNTEN, sonst milchiger Glanz auf allen glänzenden Böden). Godrays mit `FL.near` skalieren (Sonne hinter
  der Kamera = Geister-Strahlen). `v2/reflect.js` (NEU): `PlanarReflection` (Hafen, Melasse), `wetGround` (Pfützen nach
  dem Tauwetter), `sceneEnv`/`envToMetals` (CubeCamera des echten Bretts für Messing/Fenster), Integration per
  `out.post = (post) => ...` NACH dem f-PRE-Wrapper. engine.js: opt-in Hook `S.post(post, ctx)`.
- Glas-Falle (2x passiert: Waage-Gläser, Thermometer): transparentes Glas mit clearcoat/envMap legt einen vollen
  Himmels-Schleier über den Inhalt -> Melasse sah aus wie Milch, Quecksilber rosa. Glas: opacity ≤0.12, envMapIntensity
  ≤0.25, kein clearcoat; Füllung kräftig + emissive (oder MeshBasic).
- Schrift auf runden Objekten: nur EIN Wort und so drehen (`tankSkin({wordU})`), dass der Bildrand nur das Ende abschneidet
  ("MOLASS"), nie den Anfang ("ASSES"!). Mit 4 wordU-Werten an den Tank-Frames testen.

## 2026-12-13 (11) – Molasses v4: Referenz-Vergleich "Second Draw" (30 fps, 4 Analyse- + 4 Umbau-Agents)
Nutzer: Figuren der Referenz "richtig lebendig, flüssig, viele gute Mimiken", Kamera mit "0.5"-Weitwinkel bei Figuren im
Vordergrund, Hintergrund geblurrt, Fokus-Wechsel in derselben Szene, Slomo auf Kugel-Effekten; bei uns stand die Waage auf
der Tischkante. Gemessen (Referenz vs. unser v3): Gesicht lesbar 70 % vs 18 % der Zeit, Figur ≥20 % Bildhöhe 85 % vs 27 %,
starker DOF 33 % vs 9 %, Ultra-Weitwinkel (vFOV ≥80) 18 % vs 0 %, Tele-CUs (vFOV ≤36) 2 % vs 25 %, mittlere Frame-Differenz
9 vs 17 (wir zu unruhig), Sättigung .44 vs .32, Himmel-Sättigung .65 vs .28.
- TISCH: `buildOutdoor` ohne `table`-Option = Default-Tischplatte; Waage (BX 300) lag zu 3/4 über der Kante. Fix:
  `table: [DX0-85, 380, DZ0-80, DZ1+155]`. REGEL: alle Tisch-Requisiten gegen die Tischmaße prüfen (Box3 vs table).
- FIGUREN (`stick3d.js` v10, API kompatibel): Ringaugen mit Pupillen + Glanzpunkt, Lid, Augen x/spiral/dot, Zähne,
  Schweiß-Pop/-Ring, Ader; `faces`-Zeitleiste (Mimik POPPT auf dem Frame, Körper federt ~6 f, 2 f Squint vor Schock,
  Zwangs-Blinzeln), `beats` (Nicken/Handschlag auf betonten Wörtern), `faceCam`, `lookCam`/`look`, Gummi-Arme mit
  Nachschwingen, echtes Gehen, Pose→HALT→schnelle Feder (zustandslose Feder `spr`, ζ .45, 2.6 Hz) statt Sinus-Drift.
  Mützen höher, damit Brauen sichtbar sind. Mimikwechsel alle 0.8-1.5 s, Zuhörer reagieren mit.
- KAMERA: 4 Ultra-Weitwinkel-Shots vFOV 100 ganz tief neben der Figur (near plane ≤0.05 in diesen Fenstern), Character-
  CUs vFOV 45-55 und näher ran statt Tele, `CHR`-Fenster = Hintergrund weich bei jedem Figuren-Shot, 3 Rack-Focus-Two-Shots
  (11 f s5, landet auf dem Wort), ruhigere Drift (.8°), Motion Blur .22 Basis, max .38 + Streifenlänge ≤1.3°/f (.8 =
  unlesbare Schlieren).
- SLOMO als reiner Time-Remap `SF(f)`: Welt läuft auf SF, Kamera/DOF/Labels/Stimme auf echtem f; Abbremsen auf .2x, Freeze
  15 f, danach unauffälliges Aufholen (1.3x vorher, 1.55x in einer Kranfahrt), damit SF(938)=938 und die Stimme synchron
  bleibt. Gesichter/Beats per `W(sf)=SF(sf)/30` umrechnen. Ton: Reverse-Whoosh in den Freeze, Lowpass auf Musik/Atmo,
  Herzschlag, Whoosh + Knall beim Weiterlaufen.
- FARBE: Ursache des "Mauve/Ketchup"-Sirups war post.js (Kontrast clippte dunkles Braun -> Rot, Blau-Lift -> Mauve). Weicher
  Toe in post.js; Sirup #423a14 / Emissive #322c0c, sat 1.38, Himmel #2a66cc/#4f8fe0/#94c3ef.
- MAKRO-DOF-FALLE: ein CUF-Fenster mit kleinem Band auf einer 11-Einheiten-Figur machte den ganzen Shot unscharf (auch mit
  head-Anker) -> Fenster entfernt. Immer ein Still mit und ohne Fenster vergleichen.
- Untertitel: Segoe UI Black, H*0.05, Kontur fs*.12, bleiben bis zum nächsten Wort stehen. Mix -14 LUFS, Stimme +2 dB,
  SFX-Hochpass 45 Hz, Musik bleibt 16 LU unter der Stimme (Nutzerwunsch leise).
- Offen: Gesichter in Totalen zu klein (Thermometer-Reiter, Kind am Tank von hinten), Court-Anwalt halb angeschnitten,
  Pinsel-Shot ~10 f brauner Tank, Cross-Dissolves + Farbdramaturgie (golden/sunset) nicht gemacht; Skript-Tipps der Analyse
  (Hook ohne "In 1919", Fragestellung früher, 2. Person) nicht umgesetzt (Stimme unverändert).

## 2026-12-13 (12) – v5: Text + Figuren falsch geblurrt, Blur-Timing (Nutzer zu v4)
Gemessen statt geschätzt: Probe (`scratchpad/blur/probe.cjs`-Muster: pro Frame rig+update+dofAt, Kopf jeder Figur per
`anchor("head")` in View-Tiefe, CoC wie im postprocessing-Shader) -> v4 hatte 628 Frames, in denen ALLE großen Figuren
unscharf waren. Ursachen + Fixes (alle im Engine-Kern, gelten für jede Story):
1. postprocessing `DepthOfFieldEffect` übernimmt camera.near/far NUR im Konstruktor. Unsere Storys ändern near pro Frame
   (Near-Plane-Fit 0.05..25) -> Tiefe falsch dekodiert -> ganze Frames im Blur. Fix `post.js` update(): cocMaterial
   uniforms cameraNear/cameraFar jedes Frame setzen (nicht copyCameraSettings: das setzt needsUpdate).
2. Labels (Sprites, depthWrite/depthTest false) bekamen Tiefe + Blur + Motion Blur des Hintergrunds. Fix: `engine.js`
   `ctx.overlay` = eigene Szene, wird NACH dem Post gerendert; Story-Labels dorthin (`LAY.add`). Labels nie mehr unscharf.
3. Fokus auf festen Koordinaten verfehlt bewegte Figuren. Fix (molasses.js `out.dofAt`-Wrapper): Charakter-Shots fokussieren
   den Kopf der größten Figur im Bild; Zweierszenen: alle dominanten Figuren in der Schärfezone; Rack/Prop-CUs rasten auf
   einen Kopf ein, wenn der Fokus ruht und ein Kopf in der Nähe ist.
4. Postprocessing-CoC hat KEINE scharfe Zone (smoothstep(0, range)) -> CoC-Shader gepatcht auf smoothstep(0.4R, R);
   range nie < 3x near (sonst negativer focusRange = Shader-Müll, alles unscharf).
5. Blur-Nachlauf: Charakter-Fenster ohne Figur im Bild -> bokeh 0; CU-Fenster, deren Ziel das Bild verlassen hat -> bokeh 0.
6. Motion Blur verschmierte Figuren direkt vor der Linse: mb skaliert mit der größten Figur (×0.25 ab 50 % Bildhöhe).
Ergebnis: 628 -> 149 Frames mit unscharfer Hauptfigur, Rest = gewollte Racks (Ziel scharf erst auf dem Wort) + Prop-Makros.
Regel: nach jeder Kamera-/DOF-Änderung die Probe laufen lassen (30 s, kein Rendern) statt nach Augenmaß.

## 2026-12-13 (13) – v6: Rücklauf-Intro, Vögel, echte SFX (Nutzer: "Anfang cool, aber Animation schlecht")
- REWIND (molasses.js `REW`/`WF`/`Thook`, `tankPanels`, `molUpdate`, Kamera-Spline `HR`): Hook = Welt bei Story 862
  (T 3.2 s) eingefroren; dann Band-Stopp-Ruckler (82-91), Rückfluss s5 (86-120), ruhiges Rückwärts beim Tank-Aufbau,
  schneller Rücklauf des Morgens wenn die Kamera weg ist. Alles, was an T hängt, läuft automatisch rückwärts (Leute stehen
  auf, Fässer/Trümmer fliegen zurück). 12 Wandplatten fliegen auf eigenen Bögen heim (Hopser, Drehung, 6 % Überschwinger,
  Wackler), Dach hebt ab, dreht sich, landet mit Bounce (136), Farbe pellt hoch. Overlay-Akzent: leichte Scanlines + "◀◀".
  REGEL: Rücklauf/Rewind nie unter ~45 Frames, Aufbau gestaffelt (hinten -> vorne), Ziel-Objekt groß im Bild beim Aufbau.
- VÖGEL (`streetlife1919.js`): Ursache = Vögel liefen auf der eingefrorenen Hook-/Flutzeit. Eigene Vogeluhr:
  `LIFE.update(f, T, cm, sd, {f: echtes f, add: Extra-Flutsekunden})` -> fliegen im Hook in Echtzeit weg und im Rücklauf
  rückwärts heim. Flügelschlag 7-8 Hz Tauben / 4.5 Hz Möwen mit großer Amplitude, Gleiten, Querneigung in Kurven,
  Schwärme, Auffliegen bei der Welle. REGEL: jede Animation, die in einer Zeitlupe/Freeze/Rewind weiterleben soll, braucht
  eine eigene Echtzeit-Uhr.
- SFX (`shorts/molasses/sound.py` + `sfxlib.py`): ~490 echte Samples von Openverse (nur CC0/CC BY, `sfx_dl/CREDITS.md`),
  jedes gereinigt (HP/LP, Gate, Trim), SFX-Bus komprimiert + per Voice-Sidechain ≥6 dB unter der Stimme. Kategorien: Schritte/
  Hufe/Tok, Whooshes, Stoff/Papier, Werkzeuge, Menge, Bahn, Pferde, Vögel, Sirup, Knarzen, Label-Pops, Zerstörung,
  Aufbau (Amboss-Klänge pro Wandplatte auf exakten Frames, Nieten-Ticks, Latch + Clunk + Chime beim Dach). `TIMINGS`-Dict
  oben in sound.py = alle animationsabhängigen Zeiten an einer Stelle.

## 2026-12-13 (14) – Neues Short "How He Got Rich Selling Ice" (Frederic Tudor), komplett im Team gebaut
Story `stories/ice.js` + Module `iceworld.js` / `icefx.js` / `icecast.js`, Vertrag `stories/ice_layout.js`, Ton `shorts/ice/`.
Bewerter (frisch, je Runde neu): R1 Licht 7 / Schatten 6 / Farbe 7 / Terrain 6 / Tiefe 6 / Props 6 / Kamerafahrt 5 / Winkel 5 /
Fluss 5 / Figuren 4 / Story 4 -> Final: 7/6/7/6/6/7/6/5/5/4/5 (Ziel 8 nicht erreicht; Hauptkritik: Miniatur kaum lesbar, Figuren
  spielen zu wenig mit dem Körper, Rahmung schneidet Figuren an). lookcheck final 8/9 PASS (detail 4.25 vs 7.9 bleibt FAIL).
motion_profile cuts 213 -> 65 -> 90 -> 51, hold 37.7 % -> 19.5 %.
- TEAM-WORKFLOW, der funktioniert hat: ZUERST ein gemeinsamer Vertrag (`ice_layout.js`: Brett-Grenzen, Regionen, Wasserweg,
  SPOT-Koordinaten, SHOTS-Framefenster aus words.json, HERO/LOOP-Zeitleisten). Dann 4 Agenten PARALLEL auf getrennten Dateien
  (Welt / Hero-Effekte / Figuren+Acting / Ton+Untertitel, je mit eigener Test-Story + Stills), danach EIN Integrator-Agent
  (Story, Kamera, DOF, Licht, Render) und pro Runde ein FRISCHER Bewerter. Erste komplette Vorschau nach ~1,5 h.
- Astra (ChatGPT Work): Regieplan sehr brauchbar (Eisblock als 2. Hauptfigur, ein Brett Winter links -> Tropen rechts,
  Hero-Querschnitt, Loop). ACHTUNG Denkstufe: der Schieberegler im Modellmenü endete bei "Mittel" - die echte Liste
  (Keinen..Max/Ultra/Ausdauernd) steht unter dem Composer, dort wählen.
- STIMME SEIT 2026-12-14 (ersetzt Algenib AB DER FOLGE NACH COPPER; Copper behält Algenib): VoiceStudio-Profil "Bloky Spark" `25e9bd14` (lokal, OmniVoice, RTX 3060,
  MCP http://127.0.0.1:3900/mcp/, App muss laufen). Entstanden als Klon einer Gemini-Design-Stimme (free-voice `design`
  mit Vortragsstil in der Beschreibung, dann `speak` ~17 s, dann VoiceStudio `clone_voice`). VoiceStudio-Design allein
  kennt nur Geschlecht/Alter/Tonlage/Akzent -> klingt flach.
  REZEPT: GANZES Skript AM STÜCK (`templates/scripts/voicestudio_takes.mjs <voice.txt> <out> 25e9bd14 3 1.1`:
  bis 3 Takes, jeder per transcribe gegen das Skript geprüft, bester -> take_best.wav), dann
  `silenceremove` NUR am Anfang + `atempo=<Ist/Ziel>` auf ~3.7 W/s (Copper: 73.0 s -> 66.5 s, Faktor 1.097).
  KEIN rubberband: Creator "Qualität der Stimme nicht mehr so gut"; gemessen -1.6 dB über 6 kHz (dumpf),
  atempo hält die Höhen. Höheres VoiceStudio-speed dämpft ebenfalls (1.15: -1.3 dB HF ggü. 1.1).
  NICHT zeilenweise erzeugen und zusammensetzen (voicestudio_lines.mjs/voice_join.py nur Notlösung): klingt
  "als würde er jede Line einzeln sprechen" (Creator). NICHT speed 1.2 am Stück: OmniVoice legt die Gesamtlänge fest
  (4 Takes je 66.8 s) und verschluckt dann 7-22 Wörter. Satzenden nie hart trimmen ("abgehakt").
  KEINE Inline-Tags ([emphasis], [laughter]): sie zerlegen den Text und erzeugen 0.4-0.6 s Pausen. transcribe nimmt
  nur base64 (< ~2 MB -> 16 kHz mono); bei Last kann es 504 (>300 s) geben -> einfach erneut.
- STIMME 2026-12-15 (Eiffel): Creator "die Stimme gefällt mir doch nicht" -> zurück zu ALGENIB. Gemini-Kontingent leer (alle TTS-Modelle
  bis 09:00 MEZ gesperrt, free tier 10/Tag/Modell) -> lokaler VoiceStudio-Klon "Bloky Algenib" `86afe9ab`: Referenz = Copper
  `voice_raw.wav` 0-19,75 s (reines Gemini-Algenib, 4 Sätze, ref_text aus words_raw.json), geklont per MCP-RPC-Skript
  (clone_voice mit base64; der Pfad-Weg braucht OMNIVOICE_MCP_BASE_PATH). Dann gleiches Rezept wie Spark (takes 3, speed 1.1, atempo).
  Ergebnis: 3 Takes je 39,2 s / 3,73 W/s ohne atempo. Creator: "könnte besser sein" - Hintergrundgeräusch + einmal ein Wort
  abgehackt. Klon = Notlösung; vor dem finalen Mix echtes Gemini-Algenib nehmen (Kontingent ab 09:00 MEZ frei).
- (alt) Stimme gratis: Gemini TTS Algenib, Stil "brisk, upbeat ... quick pace" (ruhiger Stil = 90 s für 230 Wörter!), dann
  `cut_gaps.py` 0.16 + atempo 1.05 -> 63.2 s. faster-whisper auf der GPU scheitert (cublas64_12.dll fehlt) -> CPU int8, medium.en.
- KAMERA-BUG im camTrack (molasses): Kriech-Bewegung (arc + push) pro Segment, die am nächsten Key zurückspringt = Sprung an
  JEDEM linearen Key. Fix in ice.js: Kriechen in den End-Key des Segments einbacken. In künftigen Storys von ice.js kopieren.
- ÜBERGÄNGE: 14 Schal-Wipes (je 8 f deckend, auf Schlüsselwörtern) haben die Wertung gedrückt - sie verdecken das Bild zum Wort.
  REGEL: max. 3 Objekt-Wipes (Hook, "Wait"-Reset, Loop), nie auf einem Schlüsselwort deckend, ≤6 f; sonst echte Flüge ≥30 f
  mit Burst-Ease (3-f-Rampe), Bewegungsunschärfe in Flügen -60 %. Flüge <30 f über das Brett liest motion_profile als Schnitt.
- Jede Zeile braucht ihr EIGENES Bild (Bewerter R1: "$4,500", "100 tons", "Ice King", "free sawdust" ohne Bild = Story 4/10);
  Emotion muss zur Zeile passen (Grinsen bei "melts away" war falsch). Leere Makros (nur Bretter/Schnee) sofort raus.
- Eis: MeshPhysicalMaterial transmission, ior 1.31, Rauheitskarte an den Kanten, Innenblasen opak (transparente verschwinden),
  wirkt auf dunklem Holz dunkler (bricht den Untergrund). Sägemehl: flache halb gelockte Späne + feine Körner, sonst "Nudeln".
- Sign-Pop mit scale 0 = degenerierte Matrix -> komplett weiße Frames. Pop bei k=0 mit scale 1e-4 statt 0.
- Kamera durch Wände (Gefängnis-Flug) fiel erst dem Bewerter auf: vor dem Render jede Flugbahn gegen Region-Boxen prüfen.
- Offen fürs nächste Mal: detail-Metrik (mehr Geometrie/Textur, weniger Weichzeichnung in Weiten), Gefängnis-Flug zu schnell,
  Pappkarton im Kai-Vordergrund 1440-1500, Pferde-Shot mit viel Schnee im Vordergrund, Händler am Bildrand in Kalkutta,
  Astra-Kritik der Vorschau (Video muss der Nutzer im ChatGPT-Fenster anhängen) noch nicht genutzt.

## 2026-12-13 (15) – Produktionsstandard SHORTS_REGIE: Sichtprüfung statt Notenschleife (keine Videoproduktion)
- Nutzer-Entscheidung: `docs/SHORTS_REGIE.md` ist dauerhafter Standard. Boston/Molasses = abgeschlossene Fallstudie, unverändert.
- Alte Schleife lag NICHT im Code, sondern in den Anweisungen: MASTER_PROMPT Schritt 4 (frischer Bewerter, Noten 1-10, bis alle
  ≥ 8 oder 4 Runden, Komplett-Neurender je Runde), SKILL Pipeline 7 ("repeat until lookcheck passes", Messtabelle), PROMPTS 1,
  LEARNINGS-Kopf ("Messlatte"). Ersetzt durch: REGIE.md vor dem Code → Kontaktbogen/Karten/Proben aus dem echten Renderer →
  Gate → Vollrender → QA.md mit belegt/Mangel/ungeprüft/entfällt + Korrekturprotokoll mit Vorher/Nachher.
- Neu: `templates/scripts/regie_qa.py` + Vorlagen `templates/regie/`. Getestet am fertigen Ice-Short (nur gelesen, Ausgabe im
  Scratchpad): 10 Stills 360x640 in 11 s, Hook-Probe 90 Frames in 16 s, Karten, Vergleich, Exportprüfung, Gate positiv/negativ.
- Erste echte Befunde mit dem Werkzeug (Ice, nicht korrigiert, Folge ist fertig): 02,0 s Vorschaukandidat = Eisblock in der
  Sonne, die Figur ist am linken Rand bis auf einen schwarzen Streifen abgeschnitten → Karte liest sich "Eisblock auf Holz", nicht
  "Mann + Eis". 33,0 s Karte = Holzkiste "TUDOR" mit unscharfem Eis dahinter, keine Figur. Export endet 0,16 s nach dem
  letzten Wort laut words.json (+PRE) – per Gehör ungeprüft, ob das Wort abgeschnitten klingt.
- Technische Tests bleiben (short_qa, motion_profile, lookcheck, blur_probe), aber nur als Messhilfe.
- Widersprüche bereinigt: Brettübersicht nicht mehr automatischer Einstieg; "keine harten Schnitte" → Fahrten bevorzugt, Schnitt
  erlaubt, wenn er die Handlung klärt; Brett-/Luftanteil ≤20 % → ~10 % Übersicht + ~15 % Größenwechsel.

## 2026-12-14 (16) – QA-Regeln 1-8: adaptive Prüfdichte, Kamera-Mathematik, Review-Export, externe Endabnahme
- Neu: `docs/SHORTS_QA_REGELN.md` (über CLAUDE.md geladen), `templates/scripts/camcheck.cjs`, `regie_qa.py check|camcheck|dense|review`,
  Gate-Regeln für BEOBACHTUNGEN.md, U1-U6 und X1. `engine.js` gibt `story: S` zurück (nur für Proben, Bild unverändert).
- camcheck: erst CPU-Raycasts gegen zusammengeführte Meshes -> > 10 min für 300 Frames, abgebrochen. GPU-Probe (72x128, Tiefe +
  Vorder-/Rückseite + Objekt-ID) -> 1905 Frames in 15 s. Fehlalarme beseitigt: Himmelskugel/Tinten-Hüllen (BackSide), God-Ray-Sonne
  (depthWrite false). Fokus "Mitte/Blickziel" gab 11 Fehlalarm-Abschnitte (Story fokussiert Köpfe) -> neu: "Schärfeebene trifft
  keine sichtbare Fläche".
- Test Ice (gelesen, nicht geändert), am Bild bestätigt: 15,37-15,40 s F461-462 schwarzer Keil rechts = Near-Clipping `ice_paint`;
  10,03-10,07 s Segel-Wipe deckt das Bild ganz ab; Hook 01,23-02,40 s Figur wandert links aus dem Bild, 02,23 s nur Eisblock.
  Nicht bestätigt: Fokus-Verdacht 11,43 s (Bild scharf). 15,07 s Sprung = gewollter Übergang -> gehört in `cuts`.
- check auf 63,5 s Video: 38 s, 418 Prüfbilder (~29k Tokens) statt 732 (~67k) vor der Verdachtsfenster-Begrenzung; Review 24,4 MB.

## Copper Phase 5 (2026-12-14) – technische Details
- DOF + transparente Flächen: Labels ohne depthWrite bekommen die Tiefe des Hintergrunds hinter transparentem Wasser → unscharf trotz
  Fokusband. Labels in DOF-Fenstern `depthWrite: true, alphaTest: .05`.
- Metallischer Sechskant im Rumpfschatten spiegelt den Himmel → liest sich blau. Für „sauberes Eisen“ metalness .2, roughness .45,
  emissive = Eigenfarbe .22.
- camTrack „cut“ hält den vorigen Key bis zum Schnittframe. Springt eine Folgekamera (CARP) wegen Standortwechsel der Figur schon früher,
  den Szenenschnitt auf denselben Frame legen (sonst zwei Schnitte in 0,3 s).
- Engere Linse (FOV 38-42) über eine Reihe von Requisiten: Haltepunkte je Requisit auf seinem Wort statt linearer Fahrt (lineare Fahrt
  schnitt das Haar bei 18,4 s an).
- Schild bei Kranfahrt: nach hinten versetzen hebt es im Bild, aber nur bis zur nächsten Schiffsreihe (z −6,5 verdeckt); per Pick-Render
  Anfang/Mitte/Ende der Wortzeit prüfen.
- patch: `vorher/` bleibt bei Wiederholung derselben id das Original (Kopie nur wenn fehlt); eigener Vergleich an Review-Zeitcodes mit
  `regie_qa.py compare <vorher> <nachher> <out> --t ...`, da patch nur Anfang/Mitte/Ende zeigt.


## Copper V2 (2026-12-14) – Regie V2 von ChatGPT umgesetzt, technische Details
- Vollrender war nötig: Kupfer-Shader, Glanzband und Mini-Schiff-Proto wirken in fast jeder Einstellung. V1-Frames bleiben in `out_cu_final`, V2 liegt in `out_cu_v2`. Vorher/Nachher mit `shorts/copper/v2_compare.py`.
- Kupfer: In `stories/copper.js` baut `cuEnv()` ein Canvas-Equirect (Himmelsverlauf, heller Horizont 0,47-0,565, dunkler Kai), umgewandelt per PMREM. Es dient nur als envMap für die Plates und die Hose. Die echte `sceneEnv` (heller Kai) machte das Kupfer flach. `?quayenv=1` / `?noenv=1` zum Vergleich.
- Glanzband: `cuU.uSwA` (Richtung xyz, Offset w) + `uSwP` (Punkt xyz, Stärke w). Emissive `(diffuse·2,2 + warm) · w · exp(−d²/0,03)`. Eine weiße Farbe brennt aus, deshalb mit der Grundfarbe multipliziert.
- camTrack: `"linear"`/`"hold"` bekommen Kriechen + Bogen eingebrannt. Für gerahmte Halte `[f, S, ease, 0, 1]` (noCreep) verwenden [CM-28]. Kamera-Keys dürfen Funktionen `(f) => S()` sein, aber nur aus `head/where` [CM-29].
- `sm`-Signaturen: in `coppercast.js` `sm(x)`, in `copper.js`/`copperfx.js` `sm(a, b, x)`. Ein Verwechseln lässt die Hose „unten kleben“.
- Bohrmakro `FX.drill`: Halbrohr mit `depthFunc: AlwaysDepth`, renderOrder 1, Ränder als Tubes renderOrder 2, Wachstum per `setDrawRange`. Ein Fehler `number is not iterable` (flache Zahlen statt Arrays) hängte den Render auf. `seq.cjs` druckt jetzt den Stack.
- Mittel-Werkbank `FX.remedy` (RB −45/53,55): `gripAt(f)` liefert Hand-Ziele, verdrahtet über `CC.env.remedyGrip`. Die alten Counters (Teer/Haar/Skin) sind 470-622 versteckt, das Ölfass ist als Rahmen links umgesetzt.
- Fleet: `instancedFleet().tint(i, color)` (instanceColor), lockerere Abstände, `s.leave` fährt ab 1596 nach +X. Ein langer Masttop-Wimpel im `miniProto` (rot/weiß) wirkt auf Flotte UND Saintes.
- Glint-Übergabe: Der GLINT-Sprite bekommt 1799-1835 `depthTest = false` (Bolzen im Amboss/Hose verdeckt sonst). Danach wieder true.
- Schmiede-Kamera: Die Hände halten die Bolzen ca. 1 m auseinander entlang z auf y 1,4. Die Frontalkamera steht +3,3 in x vom Kopf, fov 42.
- Offen: Teerrumpf beim Bewuchs liest sich nicht als Holz; Kerbe 48,5 s schwach; weiße französische Wimpel vor Himmel schwach; Arbeiter-Abgang 5,8 s nur angeschnitten.

## Copper Abschluss (2026-12-14) – Komponenten aus V2
- `camera.js` exportiert jetzt `camTrack(keys, { end, arcDeg, push, drift })`, `burstEase`, `camS` (Code identisch zur copper.js-Kopie; copper.js nutzt es mit `end: END`, 6 Pick-Frames pixelgleich). Neue Stories IMPORTIEREN, nicht kopieren. Alte Stories (ice, pisa, bigben, molasses*) behalten ihre Kopie.
- `reflect.js` exportiert `studioEnv(renderer, {stops, clouds, silhouettes})` (Default = Copper-Env) und `glossBand(mat).set(dir, offset, point, strength)` (verkettet onBeforeCompile, eigener Cache-Key). Test: `story=copper&pick=24&glosstest=1`.
- `regie_qa.py gate`: Bei REGIE.md mit Abschnitt „Erstdurchgang-Mindeststandard“ braucht jede Sinneinheit `f <nr>` in der letzten Spalte, und jeder Punkt muss abgehakt oder „entfällt: Grund“ sein (alte Folgen ohne den Abschnitt bleiben unberührt).
- Analyse V1→V2: `shorts/copper/V1_V2_ANALYSE.md`. Neue Refs: `copper_v2_hook_hose|bohrmakro|werkbank`. Die Regressionsbasis ist auf V2 umgestellt.

## Copper Thumbnail (2026-12-14) – eigene Thumbnail-Szene
- `?tn=A|B|C&pick=20` in copper.js: `THUMBS` (Kamera, `pantsScale`, `pantsAt` = Bund relativ zum Kopf, Gesicht, Fill/Glanz/Bokeh). `makeCopperCast({ tn })` setzt im Hook-Fenster Emotion, Gesicht (`look: [x, y]` = Pupillen direkt) und Blickziel (Mitte der Hose).
- Achtung: Die Hosen-BBox liegt ~0,2 rechts vom Griffpunkt (Bund-Ursprung). `pantsAt` x deshalb ~0,2 kleiner wählen als die gewünschte Mitte. Debug: `pdbg=1` loggt `[tn]` mit Hosen-BBox und Kopf.
- 8 Vorschau-Iterationen à 3 Bilder in 360×640 (je ~1 min). Gekippt sind sie bei: zu nah (fov 40, 2,5 m), Dreiviertel von rechts (Hose verdeckt Gesicht), Hose neben dem Kopf (rechts angeschnitten). Gewonnen hat: Hose diagonal unter dem Kinn, Kamera vorn-links.
- `thumb_build.py --reuse` setzt Text/Vergleich neu aus `raw_<id>.png` ohne Render (der Text in C stieß zuerst an den Hut).
- Variante D (Creator-Wahl, final): `THUMBS.D` mit `grip` (Hand am Bund sichtbar), `focusBoth`, `fillUp: 3`, Kamera aus `[tn]`-Messung gerechnet. Fehler unterwegs: Griffversatz vor den Details ließ Säume, Flicken und Nieten neben der Hose schweben (erst bei 1080 sichtbar, in 360×640 übersehen). Deshalb das Finale immer in voller Auflösung ansehen.

## Charakter V2 (2026-12-14) – Figurensystem, technische Details
- `charv2.js` ist eigenständig (stick3d unverändert, alte Folgen unberührt). Gesicht: 512-px-Canvas auf einer Vorderschale aus der
  Kopfgeometrie (planare UV, nur Dreiecke mit z > 0,05·d); neu gezeichnet nur bei geändertem quantisiertem Schlüssel (schnell).
- Seitenkonvention: Gesicht `eL/eR`, `bL/bR` = Bildschirm links/rechts; Hand `hL` = linke Hand der Figur (+x). Hand-Specs "außen = +x".
- Kanal-Übergänge werten den Startwert rekursiv aus (Ease + Überschwingen + Nachfedern), Hand-/Objekt-Specs werden pro Frame im
  Rumpfraum aufgelöst → Hände bleiben beim Vorbeugen am Objekt. Nachlauf (Hut, Krawatte) aus `poseAt(t-0,09)`.
- Hutkrempe tiefer als höchste Braue verdeckte Ausdrücke (Mimik-Bogen v1) → Krempe an Gesichts-Layout gekoppelt (`rim`).
- Schweres Heben: `ease:"in"` mit Überschwingen wirkte wie Hochschnellen (Würfel in 4 f auf Brust) → `heavy` + 30 f, Rumpf-Rücklage
  als eigener Schritt. `grab.at` muss dem Ende des Greif-Schritts entsprechen, sonst springt das Objekt.
- Kameraschnitt + `mbAt` > 0 erzeugte verschmierten Schnittframe (10,00 s) → `mbAt` am Schnittframe 0.
- 720×1280, 570 Frames: ~2 min Render auf RTX 3060; Sheet-Modus `?mode=sheet` (Frames 0-4 Körper, 10-35 Mimik).

## Eiffel (2026-12-15) – "Why The Eiffel Tower Grows In Summer", technische Details
- Story `v2/stories/eiffel.js` + Vertrag `eiffel_layout.js` (CUTS 297/543/872, TIPCUT 872, EXR) + Welt `v2/eiffelworld.js`
  (Lupe mit `tipTrail`, Marmeladenglas `jar.set({lidAngle,hop,glint,heat,grow})`, Kessel mit `steam`). Engine-Frame = Stimmframe + 3.
- Ton [CM-30]: 24-kHz-TTS roh als 48 kHz gemischt -> doppelte Geschwindigkeit. Fix `dsp.read_wav_at`; `regie_qa` Sprachprüfung
  (Hüllkurven-Korrelation Stimme↔Export, 5 Stichwörter + letztes Wort per faster-whisper) blockt `gate review/final`.
- Klon-Schnittkanten [CM-31]: `dsp.soften_cuts(v, report=[], only=[(t0,t1)])`; Erkennung 5-ms-RMS > -36 dB → < -62 dB in 20 ms.
  Die Sprachprüfung listet alle Kanten als Hinweiszeile. Im Eiffel-Klon 24 Kanten; nur "still" (14,345 s) geglättet.
- HUD-Einsatz: Meshes im Kameraraum (Abstand 2, `cm.updateMatrixWorld()` vor dem Setzen), Ziel beim Schrumpfen = projiziertes
  `W.lupe.center()`. Overlays über einer opaken Fläche (Iris) brauchen `transparent:true`: Opaque-Pass zeichnet vor allen
  transparenten Objekten, renderOrder gilt nur innerhalb eines Passes.
- 9:16-Endbild mit zwei 64 Einheiten entfernten Motiven: Kamera geometrisch gerechnet (`regie_qa.py ndc`), Brute-Force-Suche zu
  langsam. half-hfov = atan(tan(vfov/2)·0,5625).
- `seq.cjs`: Seitenfehler vor `__ready` -> sofortiger Abbruch (Exit 2) statt 10-min-Timeout [CM-18]; Story-Edits mit `node --check`.
- Offen: Grashalm der gemeinsamen Wiese (`outdoor.js`) 1 Frame im Reißschwenk F476; Lupen-Einsatz als Modul `hudInset`.

## Dazzle (2026-12-15) – "Why Warships Were Painted Like Zebras", technische Details
- Dateien: `stories/dazzle.js` (Kamera, Ring, Wischer, THUMBS), `dazzle_layout.js` (Vertrag: K, Felder, Schiff, `zebAt`, `ENDCAM`, `HOOKREL`),
  `dazzleworld.js` (Hafen, Schiff mit Maskenfeldern, Studio, Kabine + Sockelklappe, Zebras), `dazzlecast.js` (Figuren pro Akt), Ton `shorts/dazzle/sound.py`.
- Bemalung: Rumpf-Seitenflächen als UV-Polygone (`FIELDS`) mit Pinselfront `mask.front(i, k)`; dieselben Felder auf dem Studio-Modell (`MODEL_WIN`).
- Periskop-Ring: Studio-Periskop = U-Boot-Sicht × `MODEL_K` um den Drehteller → gleicher Winkel auf Modell und Schiff, versteckter Schnitt bei `RINGCUT`.
- Sockelklappe: Kabine im Sockel, `FLAPK` 0..1 klappt die Front; Kamera-Keys 681 → 686 → 695 → 708 (V2 6 f kürzer).
- Teilrender bis Videoende: `patch --t1 41.77` schreibt einen Frame zu viel (f_01253) → vor dem Muxen löschen (sonst +1 Frame).
- Strikte Wortmarken: `gen_keys.py` exportiert `K`/`KE` als Proxy, der bei unbekanntem Namen wirft ([CM-17]); Vorlage für künftige Folgen.
- Thumbnail-Szenen: `THUMBS.<id>.hide: ["sailor"]` blendet Figuren/Requisiten aus (`C.P[n]` oder `C.props[n].g`).

## Dazzle V3 (2026-12-15) – technische Details
- Zeitlupe über Szenenzeit: `sceneF` als vorberechnete Tabelle (Raten pro Frame aufsummiert); Welt/Figuren mit `fs`, Kamera in Echtzeit; Keys innerhalb der Zeitlupe in der Cast-Logik über `R = sceneF` umrechnen, sonst passieren Aktionen zu früh.
- `camera.js` Roll ist in GRAD (`rotateZ(roll*PI/180)`); -0.62 als Radiant gedacht hatte keine sichtbare Wirkung.
- Hängende Tropfen: groß + opak lesen sich als weiße Bälle; klein (r 0,012–0,06), opacity ~0,6, depthWrite false.
- Kamera-Orbit um ein Gesicht: Kopf dreht mit `heading` weg → statt Orbit die Blickrichtung (`look`) auf die Kamera ziehen + `fc`/`pull` hoch.
- Rumpf-Material: Rauheit als eigene Canvas pro Malframe neu (frische Felder dunkler = glänzend, klingt über 120 Frames ab), Bump statisch.
- `sound.py` K-Regex muss `strict({...}, "K")` der generierten Keys-Datei verstehen ([CM-17]-Wrapper).

## Dazzle V4 (2026-12-15) – technische Details
- `dazzle_layout.js`: `SLOW` neu (cap0/cap1 Kapitän, btn, ship, dec0/dec1 Abbremsen, back0/back1 Rückkehr, end), `rateAt` mit zwei
  Senken (0,22 Kapitän, 0,18 Torpedo). `TORP.tc = sceneF(K.fires + 34)`, `torpZ(sf)` linear in Szenenzeit; Welt, Kamera und Tropfen
  (`fb` = Geburtsframe aus der Bahn) lesen dieselbe Funktion. Kein Keyframe-Torpedo mehr.
- `stories/dazzle.js slowCam`: drei Phasen über `hold = sm(dec0-4, dec1+2)` und `k = sm(CR0, CR1)`; Kran mit Sinus-Bogen gegen
  Durchfahren der Bordwand. CUTS: 958/999/1022 raus, HULL1 = K.heading-5 (948), SLOW.btn, SLOW.ship. FOC-Einträge mit Funktion `(f) => torpAt(f)`.
- `captions.py`: MarginV pro Ereignis (`0,0,{mv}`) statt nur über den Stil; im Fenster 997–1045 `H*0.55`.
- Atelier: `W.blinds` (Gruppe mit `light`/`dark`-Pivot, Skalierung y 0→1 = Rollo fährt herunter, Zugschnur als skalierter Zylinder zum Knauf).
  Figuren mit `heading` auf einen Punkt zwischen Modell und Kamera (3/4) – vorher Rücken zur Kamera.
- Wasser: Fragment-Einschub nach `normal_fragment_maps` (läuft vor `planarMaterial`, das `normal` für die Spiegelung nutzt).
  `diffuseColor`/`roughnessFactor` dort noch änderbar (vor den Lichtern). `vWp = position.xz` reicht, die Ebene liegt in Weltkoordinaten.
- Gras: Ablehnungs-Sampling mit Büschel-Rauschen und Abstand zur Endkamera, `tufts.count = placed`.
- Vorschau-Mux mit verschobenen Untertiteln: Skript `prev.py` (Scratchpad) verschiebt die ASS-Zeiten um t0.

## Dazzle V5 (2026-12-15) – technische Details
- **Canvas-Kommentar-Falle**: ein `// Kommentar` mitten in einer einzeiligen Canvas-Funktion verschluckt die folgenden Befehle
  (`fillStyle/fillRect`) → schwarze Textur ohne Fehler. Kommentare in einzeiligen Zeichenfunktionen nur ans Zeilenende.
- **Papierweiß im Schatten**: `emissiveMap = map`, `emissive #fff`, `emissiveIntensity 0.55` hält eine weiße Fläche hell, auch wenn
  das Sonnenlicht sie nur streift; Kontrast zu grauem Hintergrund ohne Belichtungsänderung.
- **Strichlisten-Prop**: CanvasTexture wird nur neu gezeichnet, wenn sich die Zahl ändert (`lgN`), Krakeligkeit wächst mit dem Index.
  Stiftspitze per Sinus-Strich über die aktuelle Zeile, Hände per `reach` an Buch und Stift.
- **Kamera-Creep abschalten**: `camTrack` backt in Hold/Linear-Segmenten ≥12 Frames automatisch Push + Bogen; 5. Element `1` im
  Key schaltet das ab (nötig, wenn eine Figur nah am Bildrand steht).
- **Weicher Kran-Ausklang**: `k = 1 - (1 - sm(t))^1.6` statt `sm` allein, Start erst nach dem Abbremsen.

## Dazzle V6 (2026-12-15) – technische Details
- **Stielbogen sichtbar machen**: Biegung eines Stiels in der senkrechten Ebene durch den Stiel (`up - d*(d.y)`), nicht seitlich –
  seitliche Biegung liest sich in der 3/4-Kamera als gerader Stab.
- **Nur der frische Rand glänzt**: Rauheitsmaske mit `prev = k(f-9)`: Fläche zwischen altem und neuem Fortschritt dunkel (glänzend),
  Rest zurück auf Basis; gilt für Feld-Masken und Übermal-Streifen (`ex.clean`).
- **Tropfen auf der Malmaske**: dunkle Tropfen über dunklem Feld sind unsichtbar → an die Unterkante über Weiß legen.
- **UV-Raster für Treffer auf der Bordwand**: einmalig `u/v`-Gitter (rote Punkte + Beschriftung) in die Malmaske zeichnen und einen
  Frame rendern; 0,01 u = 0,24 m bei `SHIP.L 24`. Spart Rätselraten, wo eine Handlung auf dem Rumpf liegt.
- **Handlung nicht hinter die Figur legen**: die Wisch-Stelle lag hinter der Schulter des Offiziers → unsichtbar, und der Pinsel
  der Malerin musste vor ihm vorbei. Stelle neben die Figur auf die Seite, von der die zweite Figur kommt.
- **Blick vor Kopf**: `headLook` für 3–5 Frames auf dem alten Ziel halten, `look` schon auf dem neuen (Pupillen zuerst).
- **Hartes Stoppen**: `ramp^1.6` (beschleunigt, kein Ausrollen) + gedämpfte Sinus-Nachschwingung des unteren Teils.
- **Spiegelung aufbrechen**: eigener Uniform-Faktor nur auf die Normalen-Störung (`gv * (1 + uBrk)`), nicht auf Schaum/Farbe.
- **Loop-Wipe mit 2 Durchgängen**: Durchgang 1 malt zu (ease-in `lin^1.6`), versteckter Schnitt, Durchgang 2 wischt frei
  (ease-out) → nur 2 Frames ganz verdeckt; Stiel im Winkel des Requisits aus Frame 0.
- **Tropfen-Helden für Zeitlupe**: 3 transparente Kugeln (clearcoat, opacity 0.55) + additive Glanz-Sprite mit drehendem
  `material.rotation`; Pfad in Welt-Koordinaten entlang der Kranfahrt der Kamera (Kamerapfad vorher per Debug-Log auslesen).
- **CM-18 erneut**: `// …` in einer einzeiligen Funktion verschluckte `m.visible = …` → Loop-Wipe unsichtbar, kein Fehler.
  Neu: `regie_qa.py lint <dateien>`.
- V6 QA nach Vollrender (2026-12-15): (1) `look` dreht bei stick3d den ganzen Kopf; für "nur Augen wandern" `headLook` auf die
  Kamera setzen (Kapitän 32,0 s). (2) Gehaltene Requisite nach `put()` an `fig.anchor("handA")` hängen, nie an den Zielpunkt der
  `reach` (Ziel außerhalb der Armreichweite → Lappen schwebte, 37,9 s) [CM-06]. (3) Engine trägt Bewegungszustand über Frames:
  `patch` mitten im Shot springt an den Rändern → `patch` schnappt jetzt auf die `cuts` [CM-33]. Prüfung: konsekutive
  Frame-Differenzen neu/alt in den ersten 8 Frames des Shots vergleichen (gleich = kein Anlaufsprung).
- V6b (ChatGPT V6, 2026-12-15): (1) POV-/Ringkamera: nach Figurenumstellung im POV-Shot verdeckende Figur ausblenden
  (`Ma.object.visible=false` + gehaltene Requisite) [CM-34]. (2) Requisite ohne `set()` in einem Zweig bleibt am letzten Ort
  stehen bzw. verschwindet → in jedem Zeitzweig setzen; gemeinsame Pose-Funktion (`measure()`) für Shot-Ende und Folgezweig,
  sonst Sprung (V6: Pinsel sprang bei 14,9 s). (3) Kontakt an einer Kugel-Stirn: Punkt auf Kugel r 0,32 um `head()`,
  Elevation 0,9 rad hält Augen frei; Absenken seitlich (−0,5·side), nicht durchs Gesicht. (4) `rag.fold(k)`: Plane um x² wölben.


## CATS "Why Ships Carried Cats" (2026-12-16) - V1 bis V4
Dateien: `shorts/cats/` (SCRIPT, REGIE, CHATGPT_KONZEPT, CHATGPT_REVIEW, VERBESSERUNG, BEOBACHTUNGEN, sound.py, captions.py), Code `v2/catsworld.js`, `catscast.js`, `stories/cats*.js`. Voice Gemini Algenib 42,6 s (3,83 W/s, `cut_gaps.py` 0.16 + atempo 1.05). Bauweise: Layout-Vertrag zuerst, dann Welt/Cast/Ton als parallele Agenten, Integration in `cats.js`. Render: `node seq.cjs _run_t_story.html out 0 1304 1080 1920 "story=cats"` (~0,4 s/Frame, 1305 Frames ~9 min), Teilrender von Hand als Bereiche (`seq.cjs f0 f1`), mux `ffmpeg -vf ass=captions_1080.ass`. Lehren und Fehler: `docs/knowledge/LESSONS_LEARNED.md` (cats) und CM-40…43. Offen: Ton ungehört, Thumbnail mit Ratte, Simon-Jagd teilweise verdeckt, nicht erfüllte 0,5×-Quote, Creator-Freigabe X2.
