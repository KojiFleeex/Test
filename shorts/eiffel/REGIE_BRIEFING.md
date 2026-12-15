# REGIE_BRIEFING – eiffel
Übergabe von Claude (Technical Director) an ChatGPT (Regie). Standard: SHORTS_REGIE.md (Diorama auf Gartentisch draußen,
eigene Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly, Sonne/Spiegelungen). Bitte antworte mit einem
Regiekonzept: Hook-Varianten, Szenen-/Shotplan mit Zeitmarken, Kamera, Schauspiel, Licht, Sound, Thumbnail, Verbesserungen.
Dazu (Regie-Update V2): Spannungsbögen und Mini-Reveals, Diorama-Mechanik/Reveal, Größenebenen, Nebenhandlung, Ende/Callback.
Blöcke zwischen AUTO-Markern erzeugt `regie_qa.py briefing` (nicht von Hand ändern).

## 1. Thema und Skript
- **Titel:** Why The Eiffel Tower Grows In Summer · **Länge: 30-45 s (Creator-Vorgabe), Skript neugierig mit offenen Schleifen**
- **Kernfrage / überraschende Antwort:** Wie kann ein Eisenturm wachsen und sich bewegen, ohne dass ihn jemand schiebt? Eisen dehnt sich
  bei Wärme aus: die Sonnenseite wird länger als die Schattenseite, die Spitze kippt von der Sonne weg und zieht über den Tag einen
  ~15-cm-Kreis; der ganze Turm wird im Sommer ein paar Millimeter höher und schrumpft im Winter zurück. Alltagsbild: klemmender
  Glasdeckel unter heißem Wasser.
- **Quellen:** Wikipedia "Eiffel Tower" (9 cm Windschwanken, Ausdehnung der Sonnenseite), offizielle Turmseite via Snopes und
  Sortiraparis (15-cm-Kreis, "a few millimeters taller"). Die oft zitierten "12-15 cm höher im Sommer" sind NICHT belegt und kommen
  nicht vor. Details in SCRIPT.md (VERIFIED / CAUTION / NOT USED).
<!-- AUTO:skript -->
Quelle: `SCRIPT.md`

# "Why The Eiffel Tower Grows In Summer" - thermal expansion, script v1 (2026-12-14)
Format: ~39 s vertical bloky short (outdoor diorama), one narrator, ~3.7 words/s, 144 words (creator change: 30-45 s).

## Sources
- WP = https://en.wikipedia.org/wiki/Eiffel_Tower (fetched, first 100k of 267k chars)
- TE = https://www.toureiffel.paris/en/news/history-and-culture/why-does-eiffel-tower-change-size (official; site returned 403 to fetch, only search-result excerpt seen -> figures taken via the secondary quotes below)
- SN = https://www.yahoo.com/news/fact-check-eiffel-tower-grows-120000751.html (Snopes fact check, quotes the official site)
- SP = https://www.sortiraparis.com/en/what-to-visit-in-paris/history-heritage/articles/331658-anecdote-did-you-know-the-eiffel-tower-changes-size-with-the-weather-heat-season (fetched)
- IE = https://interestingengineering.com/culture/the-eiffel-tower-grow-taller-each-summer (fetched)

## Facts
- VERIFIED (WP): "puddle iron (wrought iron)", nickname "La dame de fer"; "weighs 7,300 tonnes" (puddle iron), ~10,100 tonnes total with lifts, shops, antennae.
- VERIFIED (WP): "18,038 pieces were joined using 2.5 million rivets".
- VERIFIED (WP): architectural height 300 m; today 330 m (1,083 ft) with antenna. Script says "three hundred metres of iron". Tallest in the world 1889-1930.
- VERIFIED (WP): top "may shift away from the sun by up to 18 cm" through "thermal expansion of the metal on the side facing the sun"; depends on ambient temperature.
- VERIFIED (SN quoting official site, SP): expansion makes tower "tilt slightly away from the sun"; over a day the top describes a circular curve "approximately 15 centimeters in diameter" (SP: "some 15 centimetres in diameter"). Script: "a circle about fifteen centimetres wide".
- VERIFIED (SP): lean happens when sun hits just one of the four sides -> imbalance -> tilt to the opposite side.
- VERIFIED (IE): lean builds in sunlight and reverses at night, "before evening out again after dark" (script: "after dark, it drifts back").
- VERIFIED (WP): tower "sways by up to 9 cm (3.5 in) in the wind". Used for the "Wait, is that the wind?" beat.
- SOURCES DISAGREE - HEIGHT GAIN: official site via SN and others: "a few millimeters taller" in summer, "loses a few millimeters" in winter. Many aggregators/IE: 12-15 cm seasonal, IE attributes it only to "engineers monitoring the monument" (no study named); SN calls the "6 inches" claim a misreading of the 15 cm sun-circle. SCRIPT USES THE SAFE WORDING: "a few millimetres, says its own website" and does NOT claim 12-15 cm. Do not put "15 cm taller" on screen.
- SANITY CALC (not in script as number): IE gives iron/puddled iron coefficient about 12e-6 per deg C. 300 m x 12e-6 = 3.6 mm per degC. IE's 100 degC winter-summer spread gives 36 cm (IE itself calls it a theoretical upper bound, own calculation). The whole tower is never that uniformly hot/cold, so the official "few mm" per hot day and measured 12-15 cm (unsourced) both lie below the upper bound; no number from this calc is spoken.
- CAUTION: 15 cm is the daily sideways circle (official), WP says up to 18 cm; do not mix with height. Script says "about fifteen centimetres".
- CAUTION: "one side grows longer than the other, so the top tips away" is the standard mechanism, stated by WP/SP/IE in the same terms (sun-side metal expands more).
- NOT USED: 60 tonnes of paint every 7 years and "repainted at least 19 times" (WP, verified, but off-topic for 60 s), height 1889 vs now (WP gives no separate 1889 figure), Eiffel designed for heat (WP only supports wind: "It was wind resistance"; SP says engineers "anticipated climatic constraints", too vague), winter-Paris -20 / summer 40 degC (IE only).
- VISUAL IDEA: winter vs summer tower side by side on the diorama (same camera, a hot sun slider), tiny measuring ruler at the top; second shot: sun circling, top tracing a circle on a glass plate/sand; jar lid under a hot-water tap as the analogy shot; one side of the tower glowing orange, the other blue, top tipping away.
- Imagined engineer in line 6 is a narrative figure ("imagine"), not a claimed historical person.

## Script v2 (final, 144 words; creator change: 30-45 s, curiosity arc; the 230-word v1 is dropped)
Open loops: "And that's not the weird part" / "Is it the wind?" / "So what is pushing it?"; answer held back to "You see,".
Cut as not needed for the arc (still VERIFIED above): 7,300 t, 2.5 million rivets, 300 m, night drift back.
Alternative first lines: "The Eiffel Tower is taller on a hot day than on a cold one." / "In summer, the Eiffel Tower quietly stretches, and nobody notices."
Every summer, the Eiffel Tower gets taller.
And that's not the weird part.
On sunny days, its top slowly leans away from the sun.
Over one day, it traces a circle about fifteen centimetres wide.
Is it the wind?
Wind sways it up to nine centimetres. But today the air is still.
So what is pushing it?
You see, metal grows when it gets hot.
Ever run a stuck jar lid under hot water? The metal stretches, and the lid comes loose.
The sunny side of the tower heats up and stretches. The shady side stays cool and doesn't.
One side grows longer, so the whole top tips away.
Heat all of it, and it stretches taller too, by a few millimetres.
Then winter shrinks it right back.
Turns out, the Eiffel Tower is just a giant jar lid, and the sun is the hot water.
<!-- /AUTO -->

## 2. Voiceover mit Zeitmarken
<!-- AUTO:vo -->
Quelle: `words.json` (146 Wörter, Versatz 0.0 s)

| Zeit (Video) | Satz |
|---|---|
| 00,0 s–01,8 s | Every summer, the Eiffel Tower gets taller. |
| 02,1 s–03,0 s | And that's not the weird part. |
| 03,3 s–06,3 s | On sunny days, its top slowly leans away from the sun. |
| 06,5 s–09,5 s | Over one day, it traces a circle about 15 centimeters wide. |
| 09,9 s–10,5 s | Is it the wind? |
| 10,7 s–12,3 s | Wind sways it up to 9 centimeters. |
| 13,0 s–14,3 s | But today, the air is still. |
| 14,7 s–15,8 s | So what is pushing it? |
| 16,0 s–17,7 s | You see, metal grows when it gets hot. |
| 18,1 s–20,1 s | Ever run a stuck jar lid under hot water? |
| 20,3 s–22,3 s | The metal stretches, and the lid comes loose. |
| 22,5 s–24,5 s | The sunny side of the tower heats up and stretches. |
| 24,8 s–26,7 s | The shady side stays cool and doesn't. |
| 26,7 s–29,5 s | One side grows longer, so the whole top tips away. |
| 30,1 s–32,8 s | Heat all of it, and it stretches taller, too, by a few millimeters. |
| 33,3 s–34,9 s | Then winter shrinks it right back. |
| 35,2 s–39,0 s | Turns out the Eiffel Tower is just a giant jar lid, and the sun is the hot water. |
<!-- /AUTO -->

## 3. Geplante Länge und Format
<!-- AUTO:format -->
- Voiceover: 39.1 s
- Geplante Länge: 39.9 s (VO + Nachlauf)
- Format: 9:16, 1080x1920 gerendert, Auslieferung 2K 1440x2560 + 720p, 30 fps
- Wortweise Untertitel (weiß, dunkle Kontur), Stimme Englisch, Musik leise (≥ 16 LU unter der Stimme)
<!-- /AUTO -->

## 4. Vorhandene wiederverwendbare Assets
<!-- AUTO:assets -->
Module (`templates/engine_v2/v2/`):
- `buildings1919.js` – buildings1919.js - 1919 Boston North End kit for diorama stories: brick tenement rows with shop fronts, stoops
- `camera.js` – v2 CAMERA: continuous "drone / FPV" camera language, measured from the new references (motion_profile.py):
- `cast3d.js` – cast3d.js - drop-in replacement for rig2d.js Puppet: the SAME story API (new Puppet(spec), .object, .update(ca
- `char3d.js` – ===== char3d.js — REAL 3D low-poly cartoon characters (S09+) =====
- `charanim.js` – ===== charanim.js — procedural 2D-card acting, deterministic per time t =====
- `charprops.js` – charprops.js - small hand props + interaction helpers for the stick game pieces (molasses chars pass, v9).
- `charv2.js` – charv2.js - BLOKY CHARACTER SYSTEM V2 (opt-in; stick3d.js stays untouched for older episodes, e.g. Copper/Bost
- `city.js` – city.js - Victorian city kit for v2 stories: low arched iron bridge, long Gothic parliament-style range with a
- `clock.js` – clock.js - Gothic clock tower (4 lit dials, belfry, spire), dial face, cast-iron clock movement, pendulum with
- `coppercast.js` – coppercast.js - CAST + ACTING for "Why Old Ships Wore Copper Pants" (HMS Alarm 1761). Owner: cast builder.
- `copperfx.js` – copperfx.js - HERO EFFECTS / PROPS for "Why Old Ships Wore Copper Pants" (HMS Alarm 1761). three r170, plain E
- `copperworld.js` – copperworld.js - the WHOLE board of "Why Old Ships Wore Copper Pants" (HMS Alarm 1761, copper sheathing) as on
- `engine.js` – v2 ENGINE: one renderer + scene + look + post, driven by a STORY module. Identical code runs in the test harne
- `facet3d.js` – ===== facet3d.js — "FACET" style: our own low-poly look for the 3D cast (2026-12-12) =====
- `fx.js` – fx.js - frame-pure effects for v2 stories (every function of f/t, no state between frames):
- `hand.js` – hand.js - the DIORAMA "giant hand": the maker's hand that reaches into the model and moves the pieces.
- `icecast.js` – icecast.js - CAST + ACTING for "How He Got Rich Selling Ice" (Frederic Tudor). Owner: cast builder.
- `icefx.js` – icefx.js - HERO EFFECTS for "How He Got Rich Selling Ice" (Frederic Tudor). three r170, plain ES module.
- `iceworld.js` – iceworld.js - the WHOLE board of "How He Got Rich Selling Ice" (Frederic Tudor, 1806-1833) as one outdoor dior
- `look.js` – v2 LOOK: soft "game-engine" lighting (measured from the Segment-Zero-style references, 2026-12-11).
- `outdoor.js` – outdoor.js - the DIORAMA board stands OUTSIDE (2026-12-13, user: "Brett soll draußen stehen, Himmel + Sonne se
- `post.js` – v2 POST: AO -> lens DOF -> camera motion blur -> god rays + bloom -> AgX tone map -> split-tone grade -> vigne
- `props.js` – v2 PROPS: bevelled, detail-rich stylized buildings, structures and vehicles (three.js r170, plain ES module).
- `reflect.js` – reflect.js - REAL reflections for the diorama (2026-12-13): planar mirror renders for flat-ish surfaces (harbo
- `rig2d.js` – v2 RIG2D: canvas-drawn 2D puppet with real character animation, shown as a lit camera-facing card in three.js.
- `stick3d.js` – stick3d.js - DIORAMA cast: our own stick figures as game pieces (white bean head with ink, black line body, ON
- `streetlife1919.js` – STREET LIFE 1919 - ground detail, period props and a living miniature board for the Boston North End diorama
- `sunfx.js` – sunfx.js - VISIBLE SUN + lens glare + rim light (2026-12-13, refs green_08/12, shot_2/7: the sun or its white 
- `tabletop.js` – tabletop.js - DIORAMA look kit (2026-12-12, user: "gefällt mir sogar gut"): the story world is a hand-built mo
- `terrain.js` – v2 TERRAIN: stylised "game-engine" landscapes (Segment-Zero-style shorts), plain three.js r170.
- `thumb.js` – thumb.js - THUMBNAIL SYSTEM (since Copper V2, 2026-12-14). Every short gets its own composed thumbnail camera,

Storys als Vorlage: bigben, chartest, chartest_v2, copper, copper_cast, copper_fx, copper_layout, copper_world, demo, diorama, handtest, ice, ice_cast, ice_fx, ice_layout, ice_world, molasses, molasses_bld, molasses_cam, molasses_cam2, molasses_chars, molasses_life, molasses_light, molasses_outdoor, pisa
Geräusch-Bibliothek: 195 bereinigte CC0/CC-BY-Samples (`shorts/molasses/sfx_dl/raw/`, Quellen in CREDITS.md)
Musik: nur freigegebene Tracks aus `references/MUSIC.md` · Figuren: eigene Bohnenkopf-Spielsteine (`stick3d.js`, viele Gesten/Mimiken)
<!-- /AUTO -->

## 5. Technische Möglichkeiten und Grenzen
<!-- AUTO:technik -->
- Engine: three.js r170 (PBR, weiche VSM-Schatten, AO, DOF, Bewegungsunschärfe, Bloom, God Rays, planare Spiegelungen),
  gerendert headless (Playwright/Chromium) auf RTX 3060, ~0,15 s/Frame bei 540x960; alles ist eine reine Funktion des Frames.
- Kamera frei programmierbar (Flüge, Ultraweitwinkel bis ~105°, Makro, Rack Focus, Zeitlupe/Rücklauf als Zeit-Remap).
- Flüssigkeiten/Stoffe: verformbare Meshes + Noise + instanzierte Tropfen + Röhrenfäden; KEINE echte Fluid-Simulation in Echtzeit
  (für wichtige Makros vorberechnet möglich, kostet Zeit). Kein Motion Capture; Figurenanimation prozedural.
- Teure Elemente: dichtes Gras/Partikel, Glas/Transmission, viele Lichter, Spiegelungen. Lange Kamerafahrten durch dichte Städte.
- Nur eigene Figuren, Story, Stimme; Assets nur CC0/CC BY; keine Referenzfiguren oder -szenen nachbauen.
<!-- /AUTO -->

## 6. Geplante Szenen (Claude-Vorschlag)
Welt: EIN Brett auf dem Gartentisch = Champ de Mars im Miniaturformat. Hauptdarsteller: Eiffelturm (Low-Poly-Gitterwerk aus
instanzierten Trägern, Fasen, Nieten, Farbe "Eiffel-Braun"), davor Seine mit planarer Spiegelung, Haussmann-Häuserzeilen, Bäume,
Besucherschlange. Sichtbare Sonne am Himmel = die eigentliche "Kraft" der Geschichte. Auf dem Gartentisch daneben: ein echtes
Marmeladenglas mit Metalldeckel und eine Gießkanne/Kessel (Analogie, Größenwechsel). Hauptfigur: Ingenieur-Spielstein
(Bohnenkopf, Kittel, runde Brille, Messgerät) auf der obersten Plattform; Nebenfiguren: Touristen in der Schlange.
**Ehrlichkeit:** 15 cm an 300 m sind real unsichtbar. Jede Bewegung des Turms ist sichtbar übertrieben und wird über ein
Messinstrument belegt (Messuhr/Lot), nie als echte Größe ausgegeben.

| Zeit (VO) | Sinneinheit | Bildidee | Bildbeweis |
|---|---|---|---|
| 0–1,8 s | Turm wird im Sommer höher | Ab Frame 1: Ultraweit vom Boden, Spitze vor der Sonne; ein riesiger Zollstock vom Gartentisch steht neben dem Turm, die Spitze schiebt sich sichtbar über einen Bleistiftstrich, Ingenieur oben macht einen Doppelblick | Spitze überholt den Strich |
| 1,8–3,0 s | "not the weird part" | Ingenieur nickt zufrieden, dann kippt die Spitze seitlich weg, sein Sockel rutscht ein Stück über die Plattform | Seitliche Bewegung + Reaktion |
| 3,3–6,3 s | Spitze lehnt sich von der Sonne weg | Totale L2: Sonne links, Turmspitze neigt sich nach rechts (übertrieben), Schatten am Boden dreht mit | Sonne und Neigung im selben Bild, gegenläufig |
| 6,5–9,5 s | Kreis von ~15 cm über den Tag | Diorama-Moment: Von der Spitze hängt ein Lot bis in eine Sandschale am Turmfuß; Zeitraffer, Sonne wandert über den Himmel, Schatten fegen über das Brett, das Lot zeichnet eine Kreisbahn in den Sand | Gezeichneter Kreis im Sand |
| 9,9–10,5 s | "Is it the wind?" | Tourist hält ein nasses Fingerchen hoch, Fähnchen am Turm hängt schlaff | Schlaffe Fahne |
| 10,7–14,3 s | Wind = bis 9 cm, heute windstill | Kurzer Vergleich: Fähnchen weht + Turm schwankt (Rückblende, kühleres Licht), dann wieder schlaff, Windrad steht still | Vorher/Nachher Fahne |
| 14,7–15,8 s | "So what is pushing it?" | Ingenieur stemmt sich mit beiden Händen gegen ein Turmbein, nichts passiert, er schaut ratlos in die Kamera | Geste + Mimik |
| 16,0–17,7 s | Metall wächst bei Wärme | Makro L5→L6: Träger mit Nieten, Sonnenlicht wandert darüber, ein Messschieber zeigt, wie der Träger über eine Markierung hinauswächst | Markierung überschritten |
| 18,1–22,3 s | Glasdeckel unter heißem Wasser | Größenwechsel L4: riesiges Marmeladenglas auf dem Gartentisch, Figur zerrt am Deckel, Kessel gießt dampfendes Wasser, Deckel springt auf, Figur kippt auf ihrem Sockel nach hinten | Deckel löst sich nach dem Wasser |
| 22,5–26,7 s | Sonnenseite dehnt sich, Schattenseite kühl | Neue Technik: Wärmebild-Schicht legt sich über den Turm, Sonnenseite orange, Schattenseite blau; gleiche Kamera, Sonne im Bild | Zwei Farben, klare Grenze |
| 26,7–29,5 s | eine Seite länger → Spitze kippt weg | Querschnitt/Explosionsansicht vereinfacht: zwei Turmbeine nebeneinander, das orange wird sichtbar länger, oben kippt die Verbindung weg | Ungleiche Länge sichtbar |
| 30,1–32,8 s | Ganzer Turm wärmer → ein paar mm höher | Ganzer Turm orange, Messuhr auf der Spitze tickt nur ein winziges Stück (Witz: alles für "ein paar Millimeter"), Ingenieur hält Daumen und Zeigefinger fast zusammen | Zeiger + Fingergeste |
| 33,3–34,9 s | Winter schrumpft ihn zurück | Zeitraffer: Schnee rieselt über das Brett, Turm blau, Zeiger zurück, Touristen in Mänteln | Zeiger zurück + Schnee |
| 35,2–39,0 s (+Nachlauf bis 39,9 s) | Payoff: Turm = Glasdeckel, Sonne = heißes Wasser | Größen-Reveal L1: Kamera fährt zurück, Turm steht neben dem Marmeladenglas auf dem Gartentisch, Sonne darüber; Kreis im Sand bleibt sichtbar; Loop zur Eröffnung | Turm + Glas + Sonne in einem Bild |

## 7. Vorgeschlagene Kamerafahrten
- 0–3,0 s · Ultraweit (90°) dicht am Turmfuß, Blick nach oben → Push an der Struktur hoch zur Spitze + Ingenieur · am Ende: die Spitze bewegt sich, oben steht jemand, der es merkt.
- 6,5–9,5 s · Top-Down von oben über der Spitze → langsamer Kran nach unten zur Sandschale · 50° · am Ende: das Lot hat einen Kreis gezeichnet.
- 16,0–17,7 s · Zoom-Through vom Turm in einen einzelnen Träger (L2 → L5) · 60° → 24° · am Ende: das Material selbst wird länger.
- 18,1–22,3 s · Größenwechsel: aus dem Makro zurück und seitlich auf den Gartentisch zum riesigen Glas · 35° → 50°.
- 22,5–29,5 s · ruhiger kontrollierter Orbit mit Höhenwechsel um den Turm (Sonnen- und Schattenseite) · 45° · am Ende: welche Seite warm ist und wohin die Spitze kippt.
- 35,2–39,9 s · Rückfahrt L2 → L1 über das ganze Brett bis Glas + Sonne im Bild · 55° · am Ende: Turm und Glas sind dieselbe Geschichte (Callback).

## 8. Besondere Herausforderungen
- Neues Hero-Modell Eiffelturm: Gitterwerk mit tausenden Trägern (Instancing, Detail nur wo die Kamera hinsieht); Kamera nicht durch das Gitter [CM-08]; Bögen und Plattformen in 160x284 lesbar [CM-02].
- Übertreibung ehrlich zeigen (Messuhr/Lot als Beweis), ohne dass der Turm wie Gummi wirkt; Biegung als glatte Verformung der Gitter-Instanzen.
- Sonnen-Zeitraffer: Schatten und Licht dürfen nicht poppen [CM-09]; Sonne bleibt sichtbar (sunfx), Lot zeichnet sauber in Sand.
- Wärmebild-Schicht ohne "AI-Slop"-Leuchten (Creator: keine Glühkugeln/Nebel); Farben müssen in Graustufen trennbar sein.
- Nur 39,9 s: 15 Sinneinheiten, im Schnitt ~2,7 s, also wenige, klare Bilder; jede Einheit braucht eigenes Bild [CM-03]; Gesichter ≥ 10 % Bildhöhe [CM-04].
- Hook-Motiv in allen Frames 0-3 s im Bild [CM-01]; Kamerasprünge vermeiden, `camTrack` aus `camera.js` [CM-07]; Labels/Messuhr nicht in die Untertitelzone [CM-27]; ≥ 0,5 s Nachlauf [CM-23].

## 9. Eigene kreative Ideen von Claude
- Höhepunkt nur auf dem Brett: Lot von der Turmspitze zeichnet im Sonnen-Zeitraffer einen Kreis in eine Sandschale (Miniatur-Zeitraffer + Beweisstück; zugleich Thumbnail-Kandidat).
- Größenwechsel mit echtem Gartentisch-Gegenstand: Marmeladenglas mit Deckel; am Ende stehen Turm und Glas nebeneinander (Callback).
- Neue Technik (Backlog "transparente Schicht für unsichtbare Kräfte"): Wärmebild-Schicht Sonnenseite/Schattenseite, plus Messuhr als Instrument statt Zahl.
- Humor durch Handlung: Ingenieur schiebt am Turmbein; Tourist testet den Wind mit nassem Finger; Messuhr zeigt nach dem großen Aufwand nur "ein paar Millimeter".
- Lichtstimmung: Neugier (helles Sommerlicht) → Zeitraffer (Sonnenbogen) → kurzer Winter (kühl, Schnee) → warmes Schlussbild.
- Thumbnail-Kandidaten: (1) Turm neigt sich weg von der Sonne, Ingenieur oben klammert sich fest, Wort "MOVING?"; (2) Kreis im Sand mit Lot, Turm im Hintergrund.

## 10. Offene gestalterische Entscheidungen (bitte konkret beantworten)
1. Hook: A) Zollstock neben dem Turm, Spitze schiebt sich über den Strich (Titel wörtlich) oder B) Turm neigt sich sofort von der Sonne weg (stärkere Bewegung, aber Titel "grows" erst durch die Stimme)?
2. Übertreibung kennzeichnen: A) Messuhr/Lot als Beweis genügt oder B) zusätzlich ein kleines Schild "×1000" beim ersten Neigen?
3. Titel: A) "Why The Eiffel Tower Grows In Summer" (passt zu Satz 1) oder B) "Why The Eiffel Tower Leans Away From The Sun" (stärkeres Bild, belegte 15 cm)?
4. Winter-Beat (33,3 s): A) Brettweite Lichtstimmung Winter mit Schnee (Creator-Entscheidung laut CREATIVE_MEMORY) oder B) nur lokal: Thermometer fällt, Turm färbt sich blau?
5. Glas-Analogie: A) auf dem Gartentisch (Größenwechsel, Figur winzig am riesigen Glas) oder B) als kleines Glas in der Miniaturwelt (Figur in Küche)?
6. Stimme: Algenib wie bei Copper, hier als lokaler VoiceStudio-Klon "Bloky Algenib" (Gemini-Kontingent war leer). Creator: "könnte besser sein" (Hintergrundgeräusch, ein Wort abgehackt) → wird vor dem finalen Mix mit dem echten Gemini-Algenib neu aufgenommen; Zeitmarken verschieben sich dabei nur leicht. Bitte trotzdem kurz Ton und Tempo beurteilen (U1).
