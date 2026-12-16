# VISUAL_STANDARDS.md
Unsere besten bisherigen visuellen Lösungen. Grundregeln stehen in `docs/SHORTS_REGIE.md` Teil II; hier nur, was sich in
EIGENEN Folgen bewährt hat, mit konkreten Werten. Abfrage: `regie_qa.py kb licht|material|figur|gebäude|perspektive|komposition`.
Neue Werte nur aufnehmen, wenn sie in einer Folge sichtbar besser waren (Vorher/Nachher oder Creator-/ChatGPT-Feedback).

## Beleuchtung
- **Außen-Diorama** (`outdoor.js` `outdoorLook`): blauer Himmel, Sonnenscheibe, Hemisphere-Fill, kühle Tiefen; Himmel #2a66cc /
  #4f8fe0 / #94c3ef (Molasses v4). ~25 % Himmel in Totalen.
- **Sonnen-Azimut** so, dass der Hauptschatten diagonal Richtung Kamera fällt; pro Abschnitt prüfen (`probe_top.cjs`). Zeitraffer-
  Sonne nie hinter das Hauptmotiv.
- **Key/Rim**: warmes Key front-3/4 (`relAz` ~35°) für Figuren; Rim leicht von UNTEN (`sunfx.RimLight`), sonst milchiger Glanz;
  Gegenlicht nur mit warmer Fill vor dem Gesicht (sonst Silhouette). Nacht: Hemisphere 0,8 × nk, Punktlichter pro Szene schalten.
- **Innen/Puppenhaus**: kühles Fensterlicht von hinten + warmes Key, sun 7,5, env .4-.45, sat/contrast 1,16, coolLo .24.
- **Ein Grade pro Folge**, nur Belichtung pro Beat; Presets 12 f überblenden. Bloom nur auf HDR-Quellen. Keine Glühkugeln.

## Materialien (bewährte Werte)
| Material | Werte | Quelle |
|---|---|---|
| Melasse/dunkle zähe Flüssigkeit | color #3a2412 / #423a14, emissive #3a220e ×1,0 bzw. #322c0c, roughness .26, KEIN clearcoat, receiveShadow false | Molasses v2/v4 |
| Eis | MeshPhysical transmission, ior 1,31, Kanten-Rauheitskarte, Blasen opak | Ice |
| Wasser bei tiefer Kamera gegen die Sonne | roughness ≥ 0,2 im Shot und gespiegelte Sonnenscheibe aus, sonst blitzt ein ausgefressener Glanzpunkt zwischen den Figuren | Dazzle V7b (1,0 s / 39,8 s) |
| Glas | opacity ≤ .12, envMapIntensity ≤ .25, kein clearcoat; Inhalt kräftig + emissive | Molasses [CM-16] |
| Gold (Rahmen) | metalness .55 + clearcoat (nicht 1 → spiegelt dunkel) | Big Ben v6 |
| Metall im Gegenlicht | metalness 0 + leichtes Emissive (sonst schwarz) | Molasses |
| Münze/Messing | metal .7, rough .22; `envToMetals` mit Szene-Env | Big Ben, reflect.js |
| Mahagoni-Tisch | feine Streifen (repeat 2,4 × 13), nicht zu satt | Big Ben v6 |
| Ziegel | Textur + Bump, variierende Steine, Fensterrahmen mit Sims/Sturz | buildings1919.js |
| Kupferbeplankung (Rumpf, Requisit) | metalness .95, roughness .3 (Gruppen .26/.3/.35), helle Ober-/Vorderkante je Platte (+28 %), feine Kratzer, Nieten dezent; Env = Studio-Canvas (Himmelsverlauf → breiter heller Horizont → dunkler Kai) per PMREM statt echter Hafen-Capture (heller Boden macht Kupfer flach); Glanz als breites weiches Band im Shader (`uSwA/uSwP`), kein Sprite | Copper V2 (`qa/v2/01`, `02`): Ziegel-Look weg |
| Teer/dunkle Beschichtung bei flachem Blick | roughness ≥ .6, envMapIntensity ≤ .1, braunes Emissive (#1c0c04 × .6); sonst spiegelt sie blauen Himmel und liest sich als Farbe | Copper V2 Werkbank |

## Figuren
- Bohnenkopf-Spielfiguren (`stick3d.js` v10), EIN Farbakzent pro Rolle, Sockel mit Kontaktschatten (Radial-Alpha).
- Lesbarkeit: Kopf ≥ 10 % Bildhöhe in ≥ 60 % der Laufzeit, Mützen höher (Brauen sichtbar), 3/4 zur Kamera, Gruppen ≥ 3-4 Figuren
  auf Augenhöhe in Dialogen. Rolle über Silhouette/Requisit (SHORTS_REGIE §8). Mimik-Werte: ANIMATION_LIBRARY.
- **Figuren V2** (`charv2.js`, nur wenn eine Produktion V2 wählt): weiße matte Bohnenköpfe mit dunkler Kontur und warmer Schattierung,
  kein Glanzpunkt im Gesicht; Hutkrempe nie über den Brauen (Modul begrenzt das); dominante Outfitfarbe pro Figur; dunkler Sockel
  `#26222a` mit Goldrand `#e0b456`. Prüfen wie im Test: Karten 160×284 farbig + Graustufen (`charsheet.py`), Silhouetten nebeneinander.

## Gebäude und Set
- `buildings1919.js`: Mietshausreihen mit Ziegel + Bump, Fenster mit Sims/Sturz, Gesims, Feuertreppen, Läden mit Markise; pro
  Material gemerged (schnell). `floors`-Option hält Sichtachsen frei.
- `clock.js` `roomDressing`: Vertäfelung, Rohre, Regale, Werkzeugwand, Bodenkram – Vorbild für "kein leerer Hintergrund".
- Detail entlang der Kamerawege, drei Detailstufen (SHORTS_REGIE §7); keine sichtbare Asset-Wiederholung.

## Perspektive und Komposition
- **Erstes Bild = Thema als Form** (Dazzle V5b, ChatGPT V5): ein Muster/Phänomen, um das es geht, muss im Frame 0 als erkennbare Form (2–3 Zacken, Kontur) sichtbar sein, nicht als einzelne Fläche; eine noch leere Fläche für die laufende Handlung daneben lassen.
- FOV-Tabelle SHORTS_REGIE §5. Bewährt: Figuren-CUs vFOV 45-55 nah statt Tele; Ultraweitwinkel ~100 in Kniehöhe.
- 9:16: bei fov 30 nur ~17° horizontal → Figurengruppen eng (≤ 3,5 m bei 17 m Abstand); Platzierung per NDC prüfen.
- **Zwei weit entfernte Motive in einem Bild** (Eiffel-Endbild: Turm + Glas 64 Einheiten auseinander): Kamera auf die Achse hinter/seitlich des nahen Objekts, fernes Motiv klein-ganz oben links, nahes groß vorn rechts; vorab mit `regie_qa.py ndc` rechnen (Ziel |x| ≤ 0,9), nicht per Probe-Render suchen [CM-05].
- 5 Ebenen (Vordergrund unscharf → Motiv → Interaktion → Umgebung → Ferne); Vordergrund nicht als angeschnittener Klumpen.
- Totale des Bretts: Blickrichtung fast frontal (az 12-25°), Abstand = halbe Breite / 0,205 bei fov 40.
- Untertitel: Segoe UI Black, H × .05, Kontur fs × .12, auf ~71 % Höhe, bleiben bis zum nächsten Wort; Gesicht/Ursache frei halten.
- **Pro Satz: Änderung · Blick · Beleg-Frame** → Pflichtspalte + Mindeststandard in `templates/regie/REGIE_TEMPLATE.md` (dort gepflegt).
- Schilder einer Kranfahrt **nebeneinander** in derselben Tiefe, Kamera so weit zurück, dass sie auf 40-55 % Höhe stehen (Copper V2 52 s, [CM-27]).

- **Figurenpointe lesbar** (ChatGPT-Review Dazzle, allgemein): Gesicht, auslösende Handlung und Reaktion im selben Bild oder direkt
  nacheinander; kein Rücken, kein Requisit vor dem Gesicht (Lappen über die Stirn statt über den Mund). QA P18 [CM-32].
- **Endbild mit Figuren**: Figuren ≥ 1/3 Bildhöhe links/rechts, Motiv (Schiff) zwischen ihnen in der Tiefe; Endkamera auf Figurenhöhe
  5-6 Einheiten vor ihnen, vFOV ~56 (Dazzle V2 38,8-41 s, `ENDCAM`). Vorher: Totale mit Figuren < 10 % Höhe [CM-05].
- **Draufsicht** macht Objekte zu Kästen: für Silhouetten (Schiffe, Fahrzeuge) schräg ≥ 30° von der Senkrechten (Dazzle V2 Versenken).

- **Intakt → Veränderung → Reaktion** (ChatGPT-Review Copper, allgemein): erst das unbeschädigte Objekt (oder ein intaktes Gegenstück im
  selben Bild), dann dieselbe Veränderung am SELBEN Objekt, dann die Reaktion der Figur. Beweisstück neben dem Gesicht in 3/4, ≥ 0,7 s
  scharf (Fokusband Gesicht + Objekt gemeinsam), außerhalb der Untertitelzone. Beispiel: Copper 33-36 s Bolzen.
- **Schnittmodelle** öffnen im Schnitt, nicht durch eine gleitende/halbtransparente Platte; Kontaktstelle mit ruhigem Ring (kein Blitz),
  zwei Labels mit Führungslinie direkt an den Materialien (Copper 44-49 s).

## Thumbnail (seit Copper V2, Vorher/Nachher `shorts/copper/thumbs/feed_vergleich.png`)
Jede Folge bekommt eine **eigene Thumbnail-Szene** (`v2/thumb.js` + Story-`THUMBS` + `?tn=<id>`), unabhängig von der Videokamera.
Sie zeigt einen echten Moment des Clips, darf aber Objektgrößen, Pose, Mimik, Licht und Kamera ändern; Stil bleibt (Modelle,
2D-Gesichter, Diorama, Grade). Bau + Vergleich: `templates/scripts/thumb_build.py` (Vorschau 360×640 → ansehen → `--final`).
- **Figur + Hauptobjekt füllen gemeinsam ~70 % der Karte.** Videoframe (Figur ganz, Sockel, viel Boden) war bei 180 px nur „Matrose neben kleinem orangem Ding“.
- **Bohnenkopf = großer Kopf:** „ab der Hüfte“ geht im 9:16 nur, wenn das Objekt **diagonal unter/vor dem Kinn** liegt (Gesicht oben links, Objekt unten rechts), nicht neben dem Kopf (sonst angeschnitten oder Totale). Kamera leicht von vorn-links, ~2,3 Einheiten, vFOV 42-50, Rollen ±1-4°.
- **Bauwerk als Hauptmotiv** (Eiffel, ChatGPT V2 gewählt): tiefe Kamera, obere Silhouette vor ruhigem blauem Himmel, Baum/Unruhe nur unten; Frage-Text oben in den freien Himmel.
- Objekt 35-55 % größer als im Video; **Blick (Pupillen per `look: [x, y]`) zeigt sichtbar aufs Objekt**, Mund „oh“, Brauen asymmetrisch; kein Schock-Grinsen.
- Material fürs Thumbnail: etwas tieferer Grundton, roughness ~.24, weiches `glossBand` diagonal, Nieten im **Objektton statt Messing** (kein Goldlook), Flicken, dunkler Saum, 2-3 feine Kratzer.
- Licht: schwache warme Fülle von der Kameraseite (entfernt den Grünstich auf weißen Köpfen) + warme Kante von hinten, **kein Flare, kein Glow**; Hintergrund mit leichtem DOF, Schiff/Ort an Silhouette erkennbar.
- Text (nur eine Variante): max. 2 Zeilen, Segoe UI Black weiß/gelb, schwarze Kontur, oben über Himmel, **nicht auf Hut/Gesicht** (Abstand prüfen).
- **Hand sichtbar am Objekt:** Griffpunkt an die Bund-/Objektecke legen (`grip` in THUMBS), Versatz NACH allen Details anwenden (sonst schweben Säume/Nieten daneben). Etwas Abstand zwischen Mund und Objekt.
- **Gesicht und Objekt gleichzeitig scharf:** Fokus auf die Mitte zwischen Kopf und Objekt (`focusBoth`, range ~.3), Hintergrund bokeh ~2,4.
- **Grünstich weg:** Fülllicht flach von vorn (`fillUp` ~3 statt 18). Copper D: Gesicht von RGB 198/195/174 auf 220/214/199.
- **Kamera aus gemessenen Positionen rechnen** (`pdbg=1` loggt `[tn]` Kopf + Objekt-BBox): Breite der Motivbox × 16/9 = Bildhöhe, daraus Abstand/FOV. Drei geschätzte Kameras verfehlten (angeschnitten).
- **Untersicht mit Text** (Creator-Wahl Copper D): Kamera unter Kopfhöhe (Roll −4°), Schrift ~8 % schmaler (`--text-width 0.72`), deutlicher Himmel zwischen Schrift und Hut.
- Prüfen bei 180 px Breite in Farbe UND Graustufen (Feed-Vergleich): Objekt erkennbar, Emotion lesbar, Frage entsteht. Die Wahl trifft extern (ChatGPT/Creator).

## Referenzszenen (beste eigene Szenen, mit Parametern)
Gesichert mit `regie_qa.py refshot` → `docs/knowledge/refs/<id>.jpg` + `<id>.json` (Kamera, Licht, DOF, Material der größten
Flächen, Story-/Engine-Hash). Neue Produktionen damit vergleichen: `regie_qa.py refcompare`; Regressionsschutz: `regie_qa.py regress`.
Eine Szene kommt hierher, wenn Creator oder ChatGPT sie ausdrücklich gelobt haben oder sie im Vorher/Nachher klar gewonnen hat.
<!-- AUTO:refs (von regie_qa.py refshot gepflegt) -->
| ID | Bild | Folge / Zeit | Tags | Warum gut | Kamera (fov, Fokus) | Licht | Hauptmaterial |
|---|---|---|---|---|---|---|---|
| copper_bolzen_vorher_nachher | `refs/copper_bolzen_vorher_nachher.jpg` | copper 34,9 s F1047 | figur, beweis, material, closeup | Phase 5 Vorher/Nachher-Gewinn: rostiger Bolzen neben dem Gesicht, intakter Nachbar vorher im Bild (qa/patch_r_bolzen) | fov 42, Fokus 3.003 | day sunEl 32 exp 1 | copperPlates 45 %: MeshStandardMaterial #ffffff r0.28 m0.85 |
| copper_plankenbruch | `refs/copper_plankenbruch.jpg` | copper 15,0 s F450 | figur, bruch, holz, requisit, closeup | ChatGPT-Review: stärkste Szene 14,8-15,7 s, Zimmermann zeigt das zerfressene Brett, das in der Hand bricht | fov 42.622, Fokus 4.302 | day sunEl 32 exp 1 | terrain 28 %: MeshStandardMaterial #ffffff r0.9 m0 |
| copper_v2_bohrmakro | `refs/copper_v2_bohrmakro.jpg` | copper 13,3 s F399 | makro, schnitt, mechanismus, holz, tier | Copper V2 Vorher/Nachher qa/v2/03: Tunnel waechst sichtbar im Schnittholz | fov 30, Fokus 0.784 | day sunEl 32 exp 1 | drill 100 %: MeshStandardMaterial #fff0dc r0.82 m0 |
| copper_v2_hook_hose | `refs/copper_v2_hook_hose.jpg` | copper 00,9 s F27 | hook, figur, requisit, metall, loop | Copper V2 Vorher/Nachher qa/v2/01: Requisit neben dem Gesicht, Kupfer mit Glanzband statt Ziegel-Look | fov 50, Fokus 10.818 | day sunEl 32 exp 1 | alarm 22 %: MeshStandardMaterial #ffffff r0.55 m0 |
| copper_v2_werkbank | `refs/copper_v2_werkbank.jpg` | copper 18,3 s F549 | figur, requisit, aufzaehlung, holz, closeup | Copper V2 Vorher/Nachher qa/v2/04: ein Brett, jedes Mittel mit eigener Bewegung | fov 39.514, Fokus 3.887 | day sunEl 32 exp 1 | remedy 30 %: MeshStandardMaterial #5e3e24 r0.85 m0 |
| dazzle_beinahe_treffer | `refs/dazzle_beinahe_treffer.jpg` | dazzle 34,1 s F1023 | hoehepunkt, zeitlupe, kamera, wasser | ChatGPT V5: staerkste Sequenz, Torpedo unten + Crew oben in einem Bild, mitfahrende Kamera | fov 61.576, Fokus 5.812 | day sunEl 40 exp 1 | ship 38 %: MeshStandardMaterial #ffffff r1 m0 |
| dazzle_muetze_reaktion | `refs/dazzle_muetze_reaktion.jpg` | dazzle 35,1 s F1053 | figuren, reaktion, humor | ChatGPT V5: gestaffelte Reaktion, gefasster Offizier mit schwebender Muetze, klammernder Matrose | fov 45, Fokus 5.231 | day sunEl 40 exp 1 | ship 38 %: MeshStandardMaterial #ffffff r1 m0 |
| dazzle_ring_klappe | `refs/dazzle_ring_klappe.jpg` | dazzle 23,8 s F713 | diorama, reveal, klappe, figur, innenraum | ChatGPT-Review dazzle: Diorama-Öffnung (Sockelklappe, Kapitän in der Kabine) ausdrücklich gelobt | fov 47.862, Fokus 5.598 | day sunEl 40 exp 1 | cabin 100 %: MeshStandardMaterial #5d6a66 r0.6 m0.4 |
| eiffel_endbild | `refs/eiffel_endbild.jpg` | eiffel 38,8 s F1164 | endbild, zwei-motive, komposition | ChatGPT V2: Endbild belassen, Turm + Glas lesbar | fov 57, Fokus 75.661 | day sunEl 38 exp 1 | outdoor 36 %: MeshStandardMaterial #d9c8b8 r0.6 m0 |
| eiffel_hook_lupe | `refs/eiffel_hook_lupe.jpg` | eiffel 01,5 s F45 | hook, messinstrument, totale, hud | ChatGPT V2 + Creator-Freigabe: Totale + Lupen-Einsatz, Linie zur Spitze | fov 46, Fokus 67.515 | day sunEl 38 exp 1 | ground 10 %: MeshStandardMaterial #ffffff r0.92 m0 |
| eiffel_kippen_lupe | `refs/eiffel_kippen_lupe.jpg` | eiffel 30,0 s F900 | messinstrument, kleine-bewegung, schnitt | ChatGPT V2: Kippen stumm lesbar (Neutrallinie + Lupe) | fov 40, Fokus 11.909 | day sunEl 38 exp 1 | lupe 18 %: MeshStandardMaterial #ffffff r0.5 m0 |
<!-- /AUTO -->

## Nächste Generation (Torte-Test 2026-12-16)
- **Hochformat-Geometrie [CM-35]:** horizontaler Bildwinkel = 2·atan(tan(fovV/2)·0,5625). Bei fovV 76° nur 47°, bei 40° nur 23°. Zwei Figuren, 2,6 Einheiten auseinander, brauchen Abstand ≥ 4,5. **Staffeln in die Tiefe**, nicht nebeneinander; Enge Einstellungen zeigen eine Figur, die zweite als unscharfen Vordergrund (Maras Kopf in A 0,0-1,3 s).
- **Materialwerte, die im Torte-Test funktionierten** (`bakery.js`): Creme `MeshPhysical` roughness 0,45 + sheen 0,35 + clearcoat 0,12, Dellenfeld mit Rand und Creme-Kragen am Halmfuß; Holz honig mit Rauigkeitskarte (0,56 Mittel); Papierhalm roughness 0,82 diagonal gestreift; Stoff 0,86 mit Gewebe-Bump 0,35; Perlkranz als InstancedMesh. Vergleich neutral/Licht: `shorts/bloky_next/qa/neutral_vs_licht_B_f14_f26.jpg`.
- **Gesicht in der Nahaufnahme:** Kopf 40-60 % der Bildhöhe trägt den Einwand (Tobi 3,2-4,5 s). Kamerahöhe auf Augenhöhe der gezeigten Figur, nicht über ihr (sonst sieht man Mütze statt Gesicht: Torte A 2,9 s).
- **Beleuchtung innen:** `golden` mit `relAz: undefined` (absolute Sonnenrichtung) durch eine echte Fensteröffnung; mild. Gesichter ohne Kantenlicht, Backlog.
- **Planung per Zahlen:** `probe_torte.cjs` (NDC der Schlüsselpunkte), `probe_reach.cjs`, `probe_gaze.cjs`, `probe_head.cjs` vor dem ersten Bildbogen. Rendern ist billig (240 f 540p = 35 s), Raten ist teurer als Messen.
