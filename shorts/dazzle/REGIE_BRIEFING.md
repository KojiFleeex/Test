# REGIE_BRIEFING – dazzle
Übergabe von Claude (Technical Director) an ChatGPT (Regie). Standard: SHORTS_REGIE.md (Diorama auf Gartentisch draußen,
eigene Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly, Sonne/Spiegelungen). Bitte antworte mit einem
Regiekonzept: Hook-Varianten, Szenen-/Shotplan mit Zeitmarken, Kamera, Schauspiel, Licht, Sound, Thumbnail, Verbesserungen.
Dazu (Regie-Update V2): Spannungsbögen und Mini-Reveals, Diorama-Mechanik/Reveal, Größenebenen, Nebenhandlung, Ende/Callback.
Seit Eiffel (Creator: technisch gut, aber eher langweilig) zuerst: **Unterhaltungswert vor Technik** (Abschnitt 0 + 11).
Blöcke zwischen AUTO-Markern erzeugt `regie_qa.py briefing` (nicht von Hand ändern).

## 0. Themenprüfung (SHORTS_REGIE "Unterhaltungswert vor Technik", vor jeder Produktion)
| Frage | Antwort (konkret) |
|---|---|
| Würde ein Fremder freiwillig weiterschauen? Warum? | Ja: ein Kriegsschiff, das absichtlich in knallige Zickzack-Streifen gemalt wird, sieht nach einem Fehler aus. Man will wissen, wer so etwas tut und warum. |
| Überraschende oder ungewöhnliche Situation? | Tarnung, die das Schiff auffälliger macht; Künstler (meist Kunststudentinnen) statt Ingenieure entwerfen sie an Holzmodellen. |
| Frage, deren Antwort man unbedingt wissen will? | "Wenn es nicht verstecken soll, was soll es dann?" Die Antwort kommt erst im Schussmoment. |
| Konflikt, Problem oder Rätsel? | Echter Gegenspieler: U-Boot-Kommandant am Periskop, der Kurs und Vorhalt schätzen muss. Duell Maler gegen Kommandant, ohne dass sie sich je sehen. |
| Visuelles Potenzial (was passiert sichtbar)? | Sehr hoch: Streifen werden aufgemalt, Modelle drehen sich auf der Drehscheibe, Periskop-Blick, Torpedo zieht hinter dem Heck vorbei, Zebraherde, graues gegen gestreiftes Schiff im direkten Vergleich. |
| Unterhaltsame Geschichte mit handelnden Figuren möglich? | Ja: Maler auf dem Gerüst, Offizier mit Fernglas (Deadpan), Wilkinson mit Fehlversuch (Schiff "verstecken" klappt nicht), Malerinnen am Modell, Kommandant, der rät, schießt und danebenliegt, Matrosen, die dem Torpedo nachwinken. |
| Ist die Auflösung befriedigend? | Ja: Pointe dreht die falsche Annahme um ("never hid the ship, they hid where it was going") und schließt an Zeile 3 an. Ehrlicher Zusatz: Wirkung nie bewiesen, Crews fühlten sich sicherer. |
| Schwächste Antwort + stärkere Alternativthemen (falls nötig) | Schwächste Stelle: der Mittelteil "Modelle + Periskop" (14,6-21,8 s) droht zur Werkstatt-Erklärung zu werden → dort Fehlversuch + Diorama-Drehscheibe als Höhepunkt. Kein Themenwechsel nötig. |

## 1. Thema und Skript
- **Titel:** Why Warships Were Painted Like Zebras · **Länge: ~41,7 s (VO 40,9 s, Creator-Vorgabe 30-45 s), Stimme Gemini Algenib**
- **Kernfrage / überraschende Antwort:** Warum malt man ein Kriegsschiff auffällig an? Dazzle sollte nie verstecken, sondern dem U-Boot-Kommandanten Kurs (und Tempo) unlesbar machen, damit er falsch vorhält. Ob es wirkte, ließ sich nie beweisen.
- **Quellen:** Wikipedia "Dazzle camouflage" + "Norman Wilkinson (artist)", TIME (2016), Western Front Association (2025), Scott-Samuel et al. 2011 (PLOS ONE). Details, Vorbehalte und NOT USED in SCRIPT.md. Der Kommandant ist eine "imagine"-Figur; der Fehlschuss ist dramatisiert, kein dokumentierter Einzelfall.
<!-- AUTO:skript -->
Quelle: `SCRIPT.md`

# "Why Warships Were Painted Like Zebras" - WWI dazzle camouflage, script v1 (2026-12-15)
Format: ~41 s vertical bloky short (outdoor diorama), one narrator, ~3.7 words/s, 151 words.

## Sources
- DC = https://en.wikipedia.org/wiki/Dazzle_camouflage (fetched, first 100k of 110k chars; same article also at /wiki/Dazzle_paint)
- NW = https://en.wikipedia.org/wiki/Norman_Wilkinson_(artist) (fetched)
- TM = https://time.com/4292090/dazzle-camouflage-history/ (fetched)
- WFA = https://www.westernfrontassociation.com/news/2025/june/how-effective-was-dazzle-camouflage/ (fetched; Aston re-analysis, no numbers)
- SS = https://pmc.ncbi.nlm.nih.gov/articles/PMC3105982 (Scott-Samuel et al. 2011, PLOS ONE; only search-result summary seen, not fetched) + https://bristol.ac.uk/news/2011/7654.html (same)
- WR = https://wavellroom.com/2019/04/25/dazzling-ships-of-the-first-world-war/ (503 on fetch; only search-result excerpt seen: King anecdote, 1918 committee)
- RA = https://www.royalacademy.org.uk/article/dazzle-ships-and-the-royal-academy (403 on fetch; search excerpt only)
- Not reachable: Imperial War Museums, Royal Museums Greenwich pages (no direct fetch; RMG search gave no page)

## Facts
- VERIFIED (DC, NW): Norman Wilkinson, marine artist, credited with dazzle; first experimental ship HMS Industry, May 1917; dazzle applied to about 400 naval vessels starting August 1917; British Merchant Service adopted it October 1917, Royal Navy shortly after. Term "dazzle painting" coined by Clement Greatorex, April 1917.
- VERIFIED (DC): over 4,000 British merchant ships painted; US Navy adopted it, about 1,256 ships painted 1 Mar - 11 Nov 1918. No ship count is spoken in the script.
- VERIFIED (NW): April 1917 German submarines sank "nearly eight per day". Script: "nearly eight ships a day".
- VERIFIED (DC): Wilkinson's aim: "not to conceal but to make it difficult to estimate a target's range, speed, and heading" (DC gives this as article wording, not a direct Wilkinson quote); Wilkinson's own "primary object": mislead about heading when first sighted, "not so much to cause the enemy to miss his shot when actually in firing position". Script says "guess its course", does NOT say stripes make the torpedo miss as a fact (see CAUTION).
- VERIFIED (NW, DC, TM): naval camouflage unit in basement studios at the Royal Academy (Burlington House); designs tested on small wooden models viewed through a periscope on a turntable; most model designs painted by women from the Royal Academy (DC); TM: 11 female art students plus five male designers; foreman scaled designs up for ships.
- VERIFIED (DC): 1918 Admiralty analysis of shipping losses "couldn't draw clear conclusions"; dazzle ships attacked slightly more often (1.47% vs 1.12% of sailings). Torpedo-hit stats (43% vs 54% sank; 41% vs 52% hit amidships) flagged unreliable in the article itself (dazzle ships larger).
- VERIFIED (TM, WR excerpt): committee after about a year found data "only marginally in its favor" but recommended continuing: cheap, and good for crew morale. Script: "Nobody could prove it worked, but crews felt safer."
- VERIFIED (WFA, SS): Aston re-analysis says earlier (1919 Blodgett) effectiveness "substantially overestimated"; Scott-Samuel 2011: dazzle patterns can distort perceived speed (largest at high speeds, about 7% per DC); no effect for low-contrast or slow patterns. Not spoken as a number.
- SOURCES DISAGREE - COMMITTEE WORDING: WR excerpt "no clear evidence that dazzle painting had ever confused a submarine gunner" vs another source "little impact on rates of attack"; TM "marginally in its favor". Script uses neutral "nobody could prove it worked".
- SOURCES DISAGREE - DAZZLE vs ZEBRA: DC lists "dazzle" among names; the title's "zebra" is a popular comparison, not a historical claim. Script lines use the zebra only as the "You see," comparison.
- CAUTION - KING GEORGE V ANECDOTE: only seen in a search-result excerpt (WR): the king looked through the periscope at a model and guessed "south-by-west", actual "east-by-southeast". One source says he visited in 1917 and endorsed the work; the Royal Academy Biennial piece says "George VI" (apparent error). NOT in the script; if added later, say "reportedly".
- CAUTION - "YOU SEE" COMPARISON: "pick one running zebra out of a striped herd" is analogous (stripes break up outlines, hard to follow one body/direction) and matches the motion-dazzle idea, but whether zebra stripes evolved for that is debated; script does not claim it. A barber pole was rejected (it is an illusion of motion that isn't there, a different effect; would imply a false cause).
- CAUTION - "TORPEDO MUST AIM AHEAD": standard gunnery logic and consistent with DC ("poor firing positions", "ship's speed and direction"); DC gives no sentence about lead angle, so wording is an explanation, not a quote. Fine for a Short, not a cited claim.
- CAUTION - STRIPES COLOUR: early schemes were not only black-and-white (many used blue, green, white, black); script says "wild stripes and zigzags", never "black-and-white".
- NOT USED: "razzle dazzle" origin (DC says only that "razzle dazzle" is the US name; no etymology sourced); John Graham Kerr priority dispute and Wilkinson's 1922 payment (GBP 2,000); U-boat captain quote "best camouflage I have ever seen" (DC, unsourced to a person); US numbers; Thayer experiment; 1940 aircraft test.
- VISUAL IDEA: diorama with a harbour studio: tiny women artists painting wooden ship models with stripes, model on a turntable; periscope view with crosshair over the model, then the captain's eyeball at the eyepiece; dotted aim-ahead line; striped ship in water with a torpedo trail passing behind the stern (miss); striped zebra herd running for the comparison; final shot: the same ship sailing off, the aim line pointing at empty water.
- Imagined U-boat captain (line 9) is a narrative figure ("imagine"), not a claimed historical person.

## Script v2 (final, Claude edit of v1)
Changes vs v1: zebra compari
<!-- /AUTO -->

## 2. Voiceover mit Zeitmarken
<!-- AUTO:vo -->
Quelle: `words.json` (158 Wörter, Versatz 0.1 s)

| Zeit (Video) | Satz |
|---|---|
| 00,1 s–04,4 s | In 1917, Britain painted its warships in wild stripes and zigzags. |
| 04,7 s–08,3 s | It looked like the worst camouflage ever, but it was never meant to hide them. |
| 08,6 s–11,5 s | German U -boats were sinking nearly eight ships a day. |
| 11,6 s–14,5 s | Norman Wilkinson, an artist, knew a ship can't hide at sea. |
| 14,6 s–18,3 s | So his team painted tiny wooden models and spun them on a turntable. |
| 18,5 s–20,9 s | Then they studied them through a periscope, like a submarine would. |
| 21,1 s–21,8 s | What were they looking for? |
| 22,0 s–24,5 s | Imagine a U -boat captain with his eye at the scope. |
| 24,7 s–27,6 s | To hit a moving ship, he must guess its course and aim ahead. |
| 27,8 s–29,7 s | You see, it's like watching a herd of zebras run. |
| 29,7 s–32,1 s | So many stripes, you can't tell which way one is heading. |
| 32,3 s–33,4 s | The captain guesses, he fires. |
| 33,7 s–35,3 s | The torpedo slides past the stern. |
| 35,5 s–36,1 s | Did it really work? |
| 36,3 s–38,6 s | Nobody could ever prove it, but the crews felt safer. |
| 38,8 s–40,9 s | The stripes never hid the ship, they hid where it was going. |
<!-- /AUTO -->

## 3. Geplante Länge und Format
<!-- AUTO:format -->
- Voiceover: 40.9 s
- Geplante Länge: 41.7 s (VO + Nachlauf)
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
- `eiffelcast.js` – eiffelcast.js - CAST + ACTING for "Why The Eiffel Tower Grows In Summer" (shorts/eiffel/REGIE.md). Owner: cast
- `eiffeltower.js` – eiffeltower.js - the 42-cm DIORAMA Eiffel tower for "Why The Eiffel Tower Grows In Summer" (contract: stories/
- `eiffelworld.js` – eiffelworld.js - the WORLD / SET of "Why The Eiffel Tower Grows In Summer": Paris in miniature as an outdoor d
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
- `snow.js` – snow.js - board-wide winter layer as a material patch (Eiffel 2026-12-15, "Neue Technik"). One shared uniform 
- `stick3d.js` – stick3d.js - DIORAMA cast: our own stick figures as game pieces (white bean head with ink, black line body, ON
- `streetlife1919.js` – STREET LIFE 1919 - ground detail, period props and a living miniature board for the Boston North End diorama
- `sunfx.js` – sunfx.js - VISIBLE SUN + lens glare + rim light (2026-12-13, refs green_08/12, shot_2/7: the sun or its white 
- `tabletop.js` – tabletop.js - DIORAMA look kit (2026-12-12, user: "gefällt mir sogar gut"): the story world is a hand-built mo
- `terrain.js` – v2 TERRAIN: stylised "game-engine" landscapes (Segment-Zero-style shorts), plain three.js r170.
- `thumb.js` – thumb.js - THUMBNAIL SYSTEM (since Copper V2, 2026-12-14). Every short gets its own composed thumbnail camera,

Storys als Vorlage: bigben, chartest, chartest_v2, copper, copper_cast, copper_fx, copper_layout, copper_world, demo, diorama, eiffel, eiffel_cast_test, eiffel_keys, eiffel_layout, eiffel_tower_test, eiffel_world_test, handtest, ice, ice_cast, ice_fx, ice_layout, ice_world, molasses, molasses_bld, molasses_cam, molasses_cam2, molasses_chars, molasses_life, molasses_light, molasses_outdoor, pisa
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
| Zeit | Sinneinheit | Bildidee | Bildbeweis |
|---|---|---|---|
| 00,0–04,4 | Hook: Streifen aufmalen | Frame 1: graues Kriegsschiff am Kai, Maler auf Gerüst zieht mit riesigem Pinsel einen schwarzen Zickzack über den Rumpf, zweite Malerin klatscht Weiß daneben. Halb grau, halb Streifen = Vorher/Nachher am selben Objekt [CM-26] | Pinselstrich wächst sichtbar zwischen 0 und 1 s; beide Rumpfhälften im Bild |
| 04,7–08,3 | "worst camouflage ever … never meant to hide" | Offizier am Kai senkt das Fernglas, Deadpan-Blick; Rückfahrt: das fertige Schiff knallt aus der graublauen See heraus. Maler hebt stolz den Daumen | Schiff hebt sich im 160x284-Bild klar vom Meer ab |
| 08,6–11,5 | "eight ships a day" | Hafenuhr dreht einen Tag im Zeitraffer, auf der Brettsee kippen acht kleine graue Schiffe nacheinander durch Klappen im Brett weg; Seefahrer-Figur zählt mit den Fingern mit | Acht Klappen, Uhr = ein Tag |
| 11,6–14,5 | Wilkinson: "a ship can't hide at sea" | Fehlversuch: Wilkinson (Barett, Kittel, Palette) malt ein Modell meergrau, hält es vor die Kulisse, Himmel wechselt hell/dunkel, Silhouette bleibt sichtbar; er zuckt mit den Schultern | Graues Modell bleibt gegen hellen UND dunklen Himmel sichtbar |
| 14,6–18,3 | Modelle + Drehscheibe | Ateliertisch: Malerinnen bemalen winzige Holzmodelle; ein Modell kommt auf die Drehscheibe und dreht sich. Diorama-Mechanik: die Drehscheibe ist ein Teil unseres Bretts | Modell + drehende Scheibe + Pinsel in einem Bild |
| 18,5–21,8 | Periskop + "What were they looking for?" | Wilkinson am Messing-Periskop; POV durch das Okular (runde Maske, Fadenkreuz) auf das drehende Modell. Auf die Frage: kurzer Halt, Kopf hebt sich vom Okular, ratloser Blick | Fadenkreuz + Modell lesbar; Halt ≥ 0,7 s |
| 22,0–24,5 | U-Boot-Kommandant | Größenwechsel (Match Cut): im Okular wird aus dem Modell auf der Drehscheibe das echte Schiff auf See; die Brettsee klappt auf, darunter das U-Boot im Schnitt, Kommandant mit Mütze am Periskop | Gleiches Schiff vor/nach dem Wechsel |
| 24,7–27,6 | "guess its course and aim ahead" | Gestrichelte Ziellinie vom U-Boot zu einem Punkt VOR dem Bug; Kommandant schiebt einen Kursanzeiger auf einer kleinen Plottafel | Ziellinie + Vorhaltepunkt + Schiff gleichzeitig |
| 27,8–32,1 | Zebra-Vergleich | Eine Zebraherde galoppiert quer übers Brett, Pfeile über den Tieren flackern in verschiedene Richtungen; dann A/B: graues Schiff mit klarer Kursrichtung neben gestreiftem Schiff auf identischem Kurs, bei dem man Bug und Heck nicht sofort trennt | Gleiche Kamera, gleicher Kurs, nur die Bemalung unterscheidet sich |
| 32,3–33,4 | "The captain guesses, he fires." | Kommandant kneift ein Auge zu, entschlossenes Nicken, drückt den Hebel; Torpedo verlässt das Rohr mit Blasen | Hebel → Blasen → Torpedo in drei Frames |
| 33,7–35,3 | "slides past the stern" | Zeitlupe: Torpedospur zieht knapp hinter dem Heck vorbei; Matrosen an der Reling lehnen sich vor, einer winkt dem Torpedo nach; Kommandant klappt die Kinnlade herunter | Abstand Torpedo–Heck sichtbar, Reaktion zu sehen |
| 35,5–38,6 | "Did it really work? … crews felt safer" | Admiralitäts-Schreiber mit Papierstapel und Waage, die nicht ausschlägt, zuckt mit den Schultern; Schnitt: Crew an Deck entspannt, klopft auf die Streifen | Waage im Gleichgewicht, Crew lächelt |
| 38,8–40,9 | Payoff "never hid the ship, they hid where it was going" | Aufzug auf L1: ganzes Brett, das gestreifte Schiff dampft davon, die gestrichelte Ziellinie des Kommandanten zeigt auf leeres Wasser. Loop: der Maler aus Frame 1 setzt den letzten Pinselstrich | Schiff und leeres Ziel in einem Bild |

## 7. Vorgeschlagene Kamerafahrten
- 0-4,4 · Ultraweitwinkel neben dem Farbeimer (~95°) → leichter Push am Pinsel entlang · man weiß: das Schiff wird absichtlich bemalt
- 4,7-8,3 · über die Schulter des Offiziers (Fernglas) → Rückfahrt auf L2 · man weiß: das Schiff fällt auf, statt sich zu verstecken
- 18,5-22,0 · Push ins Periskop-Okular → POV → Match Cut Modell → echtes Schiff (L4 → L2) · man weiß: das Modell steht für das echte Schiff, die Prüfer spielen den Feind
- 22,0-24,5 · Kamera taucht unter die aufklappende Brettsee in den U-Boot-Schnitt (L6) · man weiß: wer zielt und wie
- 33,7-35,3 · Zeitlupe knapp über dem Wasser am Heck · man weiß: knapp daneben
- 38,8-40,9 · Aufzug auf L1 · man weiß: die Ziellinie zeigt ins Leere = Antwort auf die Titelfrage

## 8. Besondere Herausforderungen
- Dazzle-Muster auf dem Low-Poly-Rumpf: prozedurale Canvas-Textur, die beim Aufmalen per Maske wächst; muss im 160x284-Bild als Streifen lesbar sein und darf im Zeitraffer nicht flimmern
- Wasser + Torpedospur + Blasen in Zeitlupe (keine echte Fluid-Simulation; Spur als animiertes Mesh/Decal)
- Aufklappende Brettsee mit U-Boot-Schnitt: muss deckend öffnen, kein halbtransparenter Schleier [CM-16]
- Periskop-POV: runde Maske, Fadenkreuz, Glas ohne Schleier; Match Cut Modell → Schiff ohne Sprung [CM-07]
- Zebraherde: neues Low-Poly-Asset im Brettstil, Lauf-Zyklus prozedural
- Relevante Fehler-IDs: CM-32 (Figuren handeln aktiv), CM-01 (Hook-Motiv ab Frame 1), CM-03 (jede Sinneinheit eigenes Bild), CM-26 (intakt → Veränderung am selben Objekt), CM-05 (Ränder im 9:16), CM-10 (max. 3 Wipes), CM-16 (Glas), CM-31 (Wortenden)

## 9. Eigene kreative Ideen von Claude
- **Meta-Diorama als Höhepunkt:** Wilkinsons Team hat tatsächlich Miniaturen auf einer Drehscheibe getestet. Bei uns ist die Drehscheibe ein Teil unseres eigenen Bretts, und im Periskop wird aus dem Modell (Match Cut) das "echte" Schiff auf der Brettsee. Das geht nur mit unserem Diorama
- **Diorama-Mechanik:** Die Brettsee klappt wie ein Deckel auf, darunter liegt das U-Boot im Schnitt (L2 → L6). Schiffsverluste: acht Klappen im Brett
- **Falsche Erwartung zuerst:** Offizier und Wilkinson glauben zuerst an Verstecken (Fehlversuch mit grauem Modell), erst dann kommt die Kurs-Idee
- **Humor durch Handlung:** Deadpan-Offizier mit Fernglas, Maler mit Daumen hoch, Matrose winkt dem Torpedo nach, Kommandant klappt die Kinnlade herunter, Schreiber mit Waage ohne Ausschlag
- **Experiment:** graues gegen gestreiftes Schiff auf gleichem Kurs, gleiche Kamera, nur die Bemalung ändert sich
- **Ende/Loop:** Ziellinie zeigt auf leeres Wasser, dann setzt der Maler aus Frame 1 den letzten Pinselstrich → Loop zum Anfang
- **Thumbnail-Idee:** gestreiftes Schiff groß im Periskop-Fadenkreuz, Kommandanten-Auge im Vordergrund, Schlagwort "WHICH WAY?"

## 10. Offene gestalterische Entscheidungen (bitte konkret beantworten)
1. Farben: historisch meist Blau/Grün/Schwarz/Weiß, Titel und Thumbnail leben aber vom Zebra-Bild. A) Schwarz-Weiß mit wenig Blau (stärker lesbar, nah am Titel) / B) historische Mehrfarben-Muster
2. Ehrlicher Wirkungs-Beat (35,5-38,6 s): A) behalten wie im Skript (glaubwürdig, kleine Pointe mit der Crew) / B) visuell kürzer (nur Waage-Gag) für mehr Tempo
3. U-Boot-Schnitt unter der Brettsee: A) Brettsee klappt auf (Diorama-Mechanik) / B) klassischer Kameraflug unter Wasser
4. Ist der Mittelteil Atelier → Drehscheibe → Periskop (14,6-21,8 s) spannend genug, oder braucht er eine Nebenhandlung (z. B. eine Malerin, die ein Modell falsch herum bemalt)?

## 11. Fragen zum Unterhaltungswert (bitte immer beantworten, auf den Plan bezogen)
1. Ist das Video tatsächlich unterhaltsam?
2. Wo verliert die Geschichte an Spannung (Zeitcode)?
3. Welche Szenen wirken wie ein Schul-Erklärvideo?
4. Sind die Figuren aktiv genug?
5. Welche Handlung würde die Szene interessanter machen?
6. Was würde einen fremden Zuschauer zum Weiterswipen bringen (Zeitcode)?
7. Welcher Moment bleibt nach dem Video im Gedächtnis?
8. Was können wir kreativ besser machen als unsere Referenzen?
Bitte die sieben Dimensionen getrennt einschätzen (technisch · visuell · Verständlichkeit · Unterhaltungswert · Neugier/Spannung ·
Emotion · Originalität); eine starke Technik gleicht keinen schwachen Unterhaltungswert aus.
