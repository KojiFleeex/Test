# REGIE_BRIEFING – copper
Übergabe von Claude (Technical Director) an ChatGPT (Regie). Standard: SHORTS_REGIE.md (Diorama auf Gartentisch draußen,
eigene Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly, Sonne/Spiegelungen). Bitte antworte mit einem
Regiekonzept: Hook-Varianten, Szenen-/Shotplan mit Zeitmarken, Kamera, Schauspiel, Licht, Sound, Thumbnail, Verbesserungen.
Blöcke zwischen AUTO-Markern erzeugt `regie_qa.py briefing` (nicht von Hand ändern).

## 1. Thema und Skript
- **Titel:** Why Old Ships Wore Copper Pants
- **Kernfrage / überraschende Antwort:** Warum bekamen Holzkriegsschiffe einen Kupfer-Unterboden? Weil ein holzfressender Muschelwurm die Rümpfe zerbohrte und Bewuchs sie bremste; Kupfer gibt einen giftigen, sich ständig ablösenden Film ab, an dem nichts haften bleibt. Haken: Kupfer + Eisen im Salzwasser = Batterie, die Eisenbolzen frisst.
- **Quellen:** Wikipedia Copper sheathing, Shipworm, HMS Alarm (1758); alle Behauptungen in SCRIPT.md mit Quelle, Unsicheres weggelassen.
<!-- AUTO:skript -->
Quelle: `SCRIPT.md`

# "Why Old Ships Wore Copper Pants" - copper sheathing, script v1 (2026-12-14)
Format: ~62 s vertical bloky short (outdoor diorama), one narrator, captions on, ~3.7 words/s.

## Sources
- CS = https://en.wikipedia.org/wiki/Copper_sheathing (fetched, full)
- SW = https://en.wikipedia.org/wiki/Shipworm (fetched, first ~40k chars verbatim)
- HA = https://en.wikipedia.org/wiki/HMS_Alarm_(1758) (fetched, full)

## Facts
- VERIFIED (CS/HA): 1761 the 32-gun frigate HMS Alarm had her entire bottom coppered, first fully copper-sheathed RN hull.
- VERIFIED (SW): shipworms = bivalve molluscs ("more akin to clams"), rasp tunnels into wood with their shells, adults 10-15 cm; "termites of the sea".
- VERIFIED (CS): before copper: tar + pitch ("black stuff"), whale oil/rosin/brimstone ("white stuff"), hair/yarn/paper ("soft stuff"), expendable wood sheathing for the worm to attack; weed grew fast and slowed ships.
- VERIFIED (HA): after two years in the West Indies Alarm was beached; copper protected the hull from worm and prevented weed.
- VERIFIED (CS): copper reacted with the iron bolts, "rendering many bolts nearly useless"; galvanic reaction between copper and iron.
  CAUTION: HA says iron NAILS, resurvey 1776; CS says bolts, copper removed 1766. Script stays date-free here ("iron bolts near the copper").
- VERIFIED (CS/HA): copper in seawater forms a poisonous, slightly soluble oxychloride film that washes away, so marine life cannot attach.
- VERIFIED (CS): 1769 first hull with copper-alloy bolts; 1786 Admiralty re-bolts the navy with copper-zinc bolts.
- VERIFIED (CS): by 1781: 82 ships of the line + 14 fifty-gun ships + 115 frigates + 182 unrated = 393 coppered ("almost four hundred").
- VERIFIED (CS): coppering let the navy stay at sea much longer without cleaning/repairs.
- VERIFIED (CS): newly coppered ships used successfully by Rodney at the Battle of the Saintes, 1782.
- VERIFIED (CS): "copper-bottomed" still means a safe venture (origin sentence has [citation needed] -> script only says it is still used).
- NOT USED: exact speed gain (no figure in sources), Columbus and shipworm (not found), Dutch dikes (unverified), William Forbes (not found).

## Script v1 (~225 words)
Why did old warships wear copper pants?
In 1761, the Royal Navy covered the whole bottom of a frigate in shiny copper.
Because something was eating their ships.
The shipworm. It looks like a worm, but it's a clam that eats wood.
It drills tunnels through the planks. They're called the termites of the sea.
Ships tried tar, whale oil, hair, even a spare skin of wood for the worms to eat first.
But weed and barnacles grew on everything and slowed the ships down.
So the frigate Alarm put on copper and sailed the warm Caribbean for two years.
When they pulled her up on the beach, the hull was clean. No worms. No weed.
But the iron bolts near the copper were nearly useless.
Wait, so what was the copper doing?
You see, in seawater copper grows a thin poisonous film that keeps washing away, so nothing can hold on. Like trying to stick a note on a wet bar of soap.
But touch copper to iron in salt water, and they act like a tiny battery. The iron gets eaten.
So the navy made new bolts from copper and zinc.
By 1781, almost four hundred ships wore copper, and they could stay at sea far longer without cleaning.
A year later, those copper ships beat the French at the Battle of the Saintes.
Today, a safe plan is still called "copper-bottomed".
Turns out, the best armor for a wooden warship was a pair of copper pants.
<!-- /AUTO -->

## 2. Voiceover mit Zeitmarken
<!-- AUTO:vo -->
Quelle: `words.json` (248 Wörter, Versatz 0.0 s)

| Zeit (Video) | Satz |
|---|---|
| 00,0 s–02,1 s | Why did old warships wear copper pants? |
| 02,3 s–06,3 s | In 1761, the Royal Navy covered the whole bottom of a frigate in shiny copper. |
| 06,7 s–09,2 s | Because something was eating their ships, the shipworm. |
| 09,5 s–12,0 s | It looks like a worm, but it's a clam that eats wood. |
| 12,3 s–13,5 s | It drills tunnels through the planks. |
| 13,7 s–15,1 s | They're called the termites of the sea. |
| 15,5 s–20,0 s | Ships tried tar, whale oil, hair, even a spare skin of wood for the worms to eat first. |
| 20,1 s–23,4 s | But weed and barnacles grew on everything and slowed the ships down. |
| 23,8 s–27,9 s | So the frigate Alarm put on copper and sailed the warm Caribbean for two years. |
| 28,1 s–30,4 s | When they pulled her up on the beach, the hull was clean. |
| 30,6 s–34,1 s | No worms, no weed, but the iron bolts near the copper were nearly useless. |
| 34,3 s–36,0 s | Wait, so what was the copper doing? |
| 36,1 s–41,0 s | You see, in seawater, copper grows a thin, poisonous film that keeps washing away, so nothing can hold on. |
| 41,1 s–47,0 s | Like trying to stick a note on a wet bar of soap, but touch copper to iron in salt water and they act like a tiny battery. |
| 47,2 s–48,4 s | The iron gets eaten. |
| 48,8 s–51,0 s | So the Navy made new bolts from copper and zinc. |
| 51,1 s–56,4 s | By 1781, almost 400 ships wore copper and they could stay at sea far longer without cleaning. |
| 56,6 s–59,5 s | A year later, those copper ships beat the French at the Battle of the Saintes. |
| 59,6 s–61,9 s | Today, a safe plan is still called copper-bottomed. |
| 62,0 s–65,0 s | Turns out the best armor for a wooden warship was a pair of copper pants. |
<!-- /AUTO -->

## 3. Geplante Länge und Format
<!-- AUTO:format -->
- Voiceover: 65.1 s
- Geplante Länge: 65.9 s (VO + Nachlauf)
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
- `city.js` – city.js - Victorian city kit for v2 stories: low arched iron bridge, long Gothic parliament-style range with a
- `clock.js` – clock.js - Gothic clock tower (4 lit dials, belfry, spire), dial face, cast-iron clock movement, pendulum with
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

Storys als Vorlage: bigben, chartest, demo, diorama, handtest, ice, ice_cast, ice_fx, ice_layout, ice_world, molasses, molasses_bld, molasses_cam, molasses_cam2, molasses_chars, molasses_life, molasses_light, molasses_outdoor, pisa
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
Welt: EIN Brett auf dem Gartentisch = Hafenbecken mit echtem Wasser (planare Spiegelung), links englische Werft (grau, kühl),
rechts Karibik (Türkis, Palmen, Strand). Hauptdarstellerin: Fregatte *Alarm* (Low-Poly, Fasen, Kupferplatten mit Nieten).
| Zeit | Sinneinheit | Bildidee | Bildbeweis |
|---|---|---|---|
| 0–2,1 s | Hook "copper pants" | Fregatte wird per Flaschenzug aus dem Becken gehievt, Kupferboden taucht tropfend auf, Sonne blitzt; Matrose am Kai macht Doppelblick | Wasserlinie trennt Holz oben / Kupfer unten wie eine Hose |
| 2,3–6,3 s | 1761, ganzer Boden | Werft-Trockendock: Arbeiter nageln Platten, Platten klappen reihenweise wie Dominosteine auf den Rumpf | Platten bedecken sichtbar den ganzen Unterboden |
| 6,7–12,0 s | etwas frisst die Schiffe, Schiffsbohrwurm = Muschel | Kamera taucht durch eine Planke (Schnittmodell), Wurm mit kleiner Doppelschale am Kopf raspelt | Schale am Kopf lesbar ("Muschel"), Holzspäne |
| 12,3–15,1 s | Tunnel, "Termiten des Meeres" | Planke im Querschnitt wie Schweizer Käse, bricht in der Hand eines Zimmermanns | Tunnel sichtbar, Bruch |
| 15,5–20,0 s | Teer, Walöl, Haare, Opferholz | Schnelle Reihe: Teereimer, Ölkanne, Haarbüschel, Zusatzbrett; Wurm frisst das Opferbrett wie einen Snack | Jede Gegenmaßnahme ein eigenes Requisit |
| 20,1–23,4 s | Bewuchs bremst | Zeitraffer: Algen + Seepocken wachsen am Rumpf, Bugwelle wird kleiner, Logleine/Knotenzähler sinkt | Bugwelle vorher/nachher |
| 23,8–27,9 s | Alarm segelt 2 Jahre Karibik | Reise über das Brett von grau-links nach türkis-rechts, Sonne zieht zwei Bögen | Farbwechsel + Palmen |
| 28,1–34,1 s | Strand, sauber; aber Eisenbolzen kaputt | Schiff liegt gekrängt am Strand, Matrosen kratzen: Kupfer glänzt ("No worms. No weed." = zwei Beats); Rack Focus auf rostigen Bolzenkopf, zerbröselt | sauberes Kupfer neben Rostbolzen im selben Bild |
| 34,3–36,0 s | "Wait" | Matrose kratzt sich am Kopf, schaut in die Kamera | Mimik |
| 36,1–43 s | Giftiger Film, Seife | Makro Kupferoberfläche, dünne grünliche Schicht löst sich wie Schuppen; Seepocken-Larve landet, rutscht ab; Schnitt auf RIESIGES Stück Seife auf dem Gartentisch, Figur klebt Zettel, rutscht ab | Abrutschen in beiden Bildern gleich inszeniert |
| 43–48,4 s | Batterie, Eisen wird gefressen | Schnittmodell: Kupferplatte + Eisenbolzen im Salzwasser, Stromfluss als Lichtfaden zwischen beiden; Größenwechsel: echte AA-Batterie vom Gartentisch daneben; Bolzen schrumpft | Bolzen vorher/nachher |
| 48,8–51,0 s | Kupfer-Zink-Bolzen | Schmied hämmert goldgelben Messingbolzen, Funken | Farbe Messing ≠ Eisen |
| 51,1–56,4 s | 1781: fast 400 Schiffe | Aufsteigen: Becken voller Fregatten mit Kupferböden, Reihen glänzen in der Sonne | Menge lesbar |
| 56,6–59,5 s | Saintes 1782 | Schlachtlinie, Pulverdampf, kupferne Rümpfe ziehen an französischer Flagge vorbei (ohne Opfer) | Kupfer sichtbar im Kampf |
| 59,6–61,9 s | "copper-bottomed" | Figur stempelt auf einen Plan "COPPER-BOTTOMED" | Wort einmal groß |
| 62,0–65,0 s | Payoff Hose | Matrose hängt eine winzige Kupferhose an die Leine; zurück zur Hook-Einstellung (Loop) | Loop-Anschluss an 0 s |

## 7. Vorgeschlagene Kamerafahrten
- 0–2 s · Unterwasser knapp unter der Oberfläche → durchbricht die Wasserlinie mit dem aufsteigenden Rumpf · 90° Ultraweit · am Ende: es ist ein Schiff, der Unterboden ist Kupfer.
- 6,7–9 s · Fahrt auf Plankenoberfläche → durch die Planke ins Schnittmodell · 60° → 24° Makro · am Ende: im Holz lebt etwas.
- 23,8–28 s · Verfolgerfahrt hinter dem Heck über das Brett · 55° · am Ende: von England in die Karibik.
- 30–34 s · Rack Focus sauberes Kupfer → Rostbolzen · 30° · am Ende: Problem sitzt im Eisen.
- 41–44 s · Größenwechsel: aus dem Makro aufsteigen bis riesige Seife/Batterie auf dem Gartentisch sichtbar · 35° → 50°.
- 51–56 s · Kranfahrt nach oben über die Flotte · 60° · am Ende: Ausmaß (fast 400).

## 8. Besondere Herausforderungen
- Kupfer-Material unter dem Grade: Metall im Gegenlicht kippt schwarz/rot [CM-15]; Neukupfer, Patina-Grün und Rost klar trennen.
- Wasser mit Wasserlinie, Spiegelung und durchbrechender Kamera (reflect.js planar + Unterwasser-Look; Near-Clipping) [CM-08].
- Neues Hero-Modell Fregatte (Rumpf, Masten, Segel, Takelage) – teuer; Detail nur, wo die Kamera hinschaut. Krängung am Strand.
- Bewuchs-Zeitraffer und sich lösender Film ohne "AI-Slop"-Partikel (Creator: keine Glühkugeln/Nebel).
- Schnittmodelle (Planke, Batterie) lesbar in 160x284 [CM-02, CM-03]; Hook-Motiv in 0-3 s im Bild [CM-01]; Sockel stehen auf Deck/Kai [CM-06].
- Kamerasprünge an Keys: camTrack aus ice.js kopieren [CM-07]; max. 3 Objekt-Wipes [CM-10]; Ende ≥ 0,5 s Nachlauf [CM-23].
- Pulverdampf bei der Schlacht: Rauch dosiert, Silhouetten müssen frei bleiben.

## 9. Eigene kreative Ideen von Claude
- Höhepunkt nur auf dem Brett: Schiff wird wie ein Spielzeug aus dem Becken gehoben, die Wasserlinie wird zum "Gürtel" der Hose.
- Größenwechsel zweimal mit echten Gartentisch-Objekten: Seifenstück (Analogie) und AA-Batterie (Galvanik).
- Humor durch Handlung: Wurm frisst das Opferbrett genüsslich; Matrose hängt am Ende eine Mini-Kupferhose an die Wäscheleine.
- Neue Technik (Backlog): Schnittmodell/transparente Schicht (Planke mit Wurmgängen, Batterie-Schnitt).
- Thumbnail-Kandidat: gehievter Rumpf, glänzender Kupferboden, Matrose davor, Wort "PANTS?".

## 10. Offene gestalterische Entscheidungen (bitte konkret beantworten)
1. Hook: A) Rumpf mit Kupferboden steigt aus dem Wasser (Rätselbild sofort) oder B) Wurm bricht aus einer Planke (Ekel-Hook, Kupfer erst ab 2 s)?
2. Hosen-Gag: A) nur über die Wasserlinie andeuten oder B) sichtbarer Gag (Hosenträger-Taue/Gürtel am Rumpf im Hook und Payoff)?
3. Schiffsbohrwurm: A) realistisch (grau, kleine Doppelschale) oder B) leicht cartoonig mit Augen im Bohnenkopf-Stil?
4. Saintes: A) Schlacht mit Pulverdampf (ohne Opfer) oder B) nur Flotte zieht an französischer Flagge vorbei?
5. Stimme (Gemini Algenib, 65,1 s): bei "hair" (17,4 s) und "Saintes" (59 s) bitte einmal hinhören – die automatische Erkennung hörte "air"/"Sainte" (U1, Claude kann es nicht hören).
