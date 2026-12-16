# REGIE_BRIEFING – cats
Übergabe von Claude (Technical Director) an ChatGPT (Regie). Standard: SHORTS_REGIE.md (Diorama auf Gartentisch draußen,
eigene Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly, Sonne/Spiegelungen). Bitte antworte mit einem
Regiekonzept: Hook-Varianten, Szenen-/Shotplan mit Zeitmarken, Kamera, Schauspiel, Licht, Sound, Thumbnail, Verbesserungen.
Dazu (Regie-Update V2): Spannungsbögen und Mini-Reveals, Diorama-Mechanik/Reveal, Größenebenen, Nebenhandlung, Ende/Callback.
Seit Eiffel (Creator: technisch gut, aber eher langweilig) zuerst: **Unterhaltungswert vor Technik** (Abschnitt 0 + 11).
Blöcke zwischen AUTO-Markern erzeugt `regie_qa.py briefing` (nicht von Hand ändern).

## 0. Themenprüfung (SHORTS_REGIE "Unterhaltungswert vor Technik", vor jeder Produktion)
| Frage | Antwort (konkret) |
|---|---|
| Würde ein Fremder freiwillig weiterschauen? Warum? | Ja: ein Besatzungsmitglied, das nie arbeitet und trotzdem unverzichtbar ist, ist ein klares Paradox; Katze = sofort sympathisch. |
| Überraschende oder ungewöhnliche Situation? | Kapitän weigert sich abzulegen, bis die faule Katze an Bord ist. |
| Frage, deren Antwort man unbedingt wissen will? | "Why?" bei 8,5 s: Warum braucht ein Schiff eine Katze, die nur schläft? |
| Konflikt, Problem oder Rätsel? | Ratten gegen Vorräte und Taue; Koch öffnet leere Fässer; Finale: Schiff unter Beschuss und trotzdem Rattenkrieg. |
| Visuelles Potenzial (was passiert sichtbar)? | Hoch: Größenkontrast Ratte/Fass, nagende Ratten am Tau, Katze auf Nachtpatrouille, Diorama wechselt Hafen → Fluss. |
| Unterhaltsame Geschichte mit handelnden Figuren möglich? | Ja: Katze, Koch, Kapitän, Matrosen, Ratten als Gegenspieler; Humor durch Handlung (Katze schläft, alle anderen schuften). |
| Ist die Auflösung befriedigend? | Ja: Callback auf Zeile 1: "never touched a rope" → "kept them from being eaten". |
| Schwächste Antwort + stärkere Alternativthemen (falls nötig) | Schwächste: Mitte (Erklärung 22-28 s) könnte nach Schulvideo klingen; Gegenmaßnahme: Nachtpatrouille als Handlung. Kein Themenwechsel nötig. |

## 1. Thema und Skript
- **Titel:** Why Ships Carried Cats
- **Kernfrage / überraschende Antwort:** Warum schläft ein Besatzungsmitglied nur und ist trotzdem unverzichtbar? Ratten fraßen Vorräte und Taue; die Katze schützt das Schiff, Beispiel Simon (HMS Amethyst 1949).
- **Quellen:** siehe SCRIPT.md (Wikipedia Ship's cat, Simon (cat), PDSA, TIME). Koch-Zeile ist Illustration, kein Zitat.
<!-- AUTO:skript -->
Quelle: `SCRIPT.md`

# "Why Ships Carried Cats" - ship's cats, script v1 (2026-12-16)
Format: ~40 s vertical bloky short, one narrator (Algenib), ~3.7 words/s.

## Sources
- SC = https://en.wikipedia.org/wiki/Ship%27s_cat (search summary): cats carried to kill rodents that ate food/cargo and damaged ropes and wooden parts of ships; Egyptians/Phoenicians already carried them.
- SM = Simon (cat), https://en.wikipedia.org/wiki/Simon_(cat), PDSA https://pdsa.org.uk/get-involved/dm75/the-diligent/simon , TIME https://time.com/5396568/simon-cat-war-medal/ : HMS Amethyst 1948-49, Yangtze Incident April 1949, Dickin Medal citation credits him with ridding the ship of vermin; first cat to receive the Dickin Medal (award date varies by source: 31 July / Aug 1949).
## Facts
- VERIFIED (SC): cats kept for rodent control; rodents ate food and cargo, gnawed ropes and wood.
- VERIFIED (SM): Simon, HMS Amethyst, shot at on the Yangtze 1949, rats, Dickin Medal ("animal Victoria Cross" = PDSA's own comparison). Script says "first cat" (not "only").
- CAUTION: cook's line "Empty again" is an illustrative scene, not a claimed historical quote. "Months" = Amethyst was blocked on the river ~100 days (not spoken as number).
- NOT USED: superstitions (storm-luck), plague, 1975 RN ban, cat passports (sources disagree / popular claims).
- VISUAL IDEA: sleeping cat on a coiled rope; cook with an empty biscuit barrel, rat tail vanishing; rat gnawing a rope end; cat patrolling deck at night, rat freezes; Amethyst-style small warship on a river with splashes, cat on the deck; medal; end on the intact rope with the cat asleep on it.

## Script v1
Every old sailing ship had a crew member who never touched a rope.
He never scrubbed the deck. He never stood watch. He mostly napped.
But captains refused to sail without him.
Why?
A long voyage meant barrels of biscuits, sacks of grain, and miles of rope.
And the ship's worst enemy was small, hungry, and everywhere: rats.
They ate the food. They gnawed the wood. They even chewed the ropes.
The cook opened a barrel and groaned. "Empty again," he said.
You see, a cat is like a night guard who works for scraps.
It patrols every corner, all day and all night.
In 1949, a warship called Amethyst was stuck on a river under fire for months.
A cat named Simon kept hunting its rats.
He became the first cat to win the Dickin Medal, the animal Victoria Cross.
The laziest sailor on board was the one saving the ropes.
He never touched them. He just kept them from being eaten.
<!-- /AUTO -->

## 2. Voiceover mit Zeitmarken
<!-- AUTO:vo -->
Quelle: `words.json` (163 Wörter, Versatz 0.1 s)

| Zeit (Video) | Satz |
|---|---|
| 00,1 s–03,2 s | Every old sailing ship had a crew member who never touched a rope. |
| 03,3 s–04,2 s | He never scrubbed the deck. |
| 04,3 s–05,2 s | He never stood watch. |
| 05,3 s–06,0 s | He mostly napped. |
| 06,4 s–08,3 s | But captains refused to sail without him. |
| 08,5 s–08,7 s | Why? |
| 08,9 s–12,3 s | A long voyage meant barrels of biscuits, sacks of grain, and miles of rope. |
| 12,6 s–15,5 s | And the ship's worst enemy was small, hungry, and everywhere. |
| 15,7 s–15,9 s | Rats. |
| 16,1 s–16,7 s | They ate the food. |
| 16,7 s–17,4 s | They gnawed the wood. |
| 17,6 s–18,9 s | They even chewed the ropes. |
| 19,2 s–20,8 s | The cook opened a barrel and groaned. |
| 21,0 s–22,6 s | Empty again, he said. |
| 22,9 s–25,5 s | You see, a cat is like a night guard who works for scraps. |
| 25,6 s–28,0 s | It patrols every corner, all day and all night. |
| 28,0 s–32,2 s | In 1949, a warship called Amethyst was stuck on a river under fire for months. |
| 32,4 s–34,2 s | A cat named Simon kept hunting its rats. |
| 34,4 s–37,8 s | He became the first cat to win the Dickin Medal, the animal Victoria Cross. |
| 38,0 s–40,5 s | The laziest sailor on board was the one saving the ropes. |
| 40,6 s–41,4 s | He never touched them. |
| 41,5 s–42,6 s | He just kept them from being eaten. |
<!-- /AUTO -->

## 3. Geplante Länge und Format
<!-- AUTO:format -->
- Voiceover: 42.6 s
- Geplante Länge: 43.4 s (VO + Nachlauf)
- Format: 9:16, 1080x1920 gerendert, Auslieferung 2K 1440x2560 + 720p, 30 fps
- Wortweise Untertitel (weiß, dunkle Kontur), Stimme Englisch, Musik leise (≥ 16 LU unter der Stimme)
<!-- /AUTO -->

## 4. Vorhandene wiederverwendbare Assets
<!-- AUTO:assets -->
Module (`templates/engine_v2/v2/`):
- `bakery.js` – bakery.js - BLOKY "next generation" props + materials for the wedding-cake quality test (2026-12-16, shorts/bl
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
- `dazzlecast.js` – dazzlecast.js - CAST + ACTING for "Why Warships Were Painted Like Zebras" (shorts/dazzle/REGIE.md).
- `dazzleworld.js` – dazzleworld.js - the WORLD / SET of "Why Warships Were Painted Like Zebras" (shorts/dazzle/REGIE.md): a 1917 h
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

Storys als Vorlage: bigben, chartest, chartest_v2, copper, copper_cast, copper_fx, copper_layout, copper_world, dazzle, dazzle_keys, dazzle_layout, dazzle_world, demo, diorama, eiffel, eiffel_cast_test, eiffel_keys, eiffel_layout, eiffel_tower_test, eiffel_world_test, gazetest, handtest, ice, ice_cast, ice_fx, ice_layout, ice_world, molasses, molasses_bld, molasses_cam, molasses_cam2, molasses_chars, molasses_life, molasses_light, molasses_outdoor, pisa, torte, torte_lips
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
| 0–3 s | Hook: Ein Schiffsdeck, alle schuften, nur EINER nicht | Katze schläft zusammengerollt auf einem Tau-Haufen, Matrosen steigen drüber, Kamera auf Katzenhöhe, FOV ~75 | Katze + Tau + arbeitende Crew im Bild |
| 3–6 s | drei Gags: schrubben / Wache / Nickerchen | Matrose schrubbt, Ausguck gähnt, Katze rollt sich auf die andere Seite | je ein Bild pro Satz |
| 6–9 s | Kapitän weigert sich | Am Kai: Kapitän stoppt die Laufplanke (Katze fehlt), Matrose rennt los und trägt sie an Bord, Katze schläft weiter. "Why?" | Kapitän-Reaktion + Katze auf Arm |
| 9–12 s | Vorräte | Fässer, Säcke, Taurolle werden verladen (Diorama zeigt das Schiff im Hafen) | Fass, Sack, Tau erkennbar |
| 12–19 s | Gegner Ratten | Kamera taucht in Rattenhöhe (L4/L5): Ratte frisst Keks, nagt Holz, kaut Tau durch | Zahnspuren, Tauenden fransen |
| 19–22 s | Koch | Koch öffnet Fass, leer, Rattenschwanz verschwindet; Achselzucken ("Empty again") | leeres Fass + Schwanz |
| 22–28 s | Nachtwächter-Katze | Zeitraffer Tag→Nacht: Katze patrouilliert, Ratte erstarrt, Katze springt, Ratten fliehen | Ratte erstarrt im Blick der Katze |
| 28–34 s | Amethyst 1949 | Diorama wechselt Hafen → Fluss, graues Kriegsschiff, Wasserfontänen, Katze duckt sich, jagt trotzdem Ratte | Schiff unter Beschuss + Katze + Ratte |
| 34–38 s | Medaille | kleine Medaille wird der Katze umgelegt, Katze gähnt | Medaille am Hals |
| 38–42,6 s | Callback | Deck wie im Hook: Taue heil, Katze schläft auf dem Tau, Matrose steigt wieder drüber | heile Taue = Loop |

## 7. Vorgeschlagene Kamerafahrten
- 0–3 s: Katzenhöhe, langsame Fahrt hoch auf die schuftende Crew (man weiß: alle arbeiten außer ihr).
- 12–19 s: Sturz vom Deck in Rattenhöhe (Größenwechsel L3→L5): man sieht, was die Ratten anrichten.
- 28–34 s: Kamera folgt der Katze, Brett wechselt mechanisch zum Fluss (gleiches Schiff, neues Setting).

## 8. Besondere Herausforderungen
- Katze als Figur: wir haben nur Bohnenkopf-Spielsteine, keine Vierbeiner (siehe Frage 1).
- Ratten klein genug für Maßstab, aber im 9:16-Bild lesbar (dunkle Silhouette auf hellem Holz).
- Tag→Nacht-Zeitraffer ohne Licht-Pop [CM-09]; Tau-Nagen als sichtbare Veränderung [CM-26: intaktes Tau zuerst].
- Hochformat: Katze/Crew in der Tiefe staffeln [CM-35]; Requisiten in abgewandter Hand [CM-36].

## 9. Eigene kreative Ideen von Claude
- Diorama-Mechanik: Schiffsrumpf klappt auf (Querschnitt): Vorratsraum voller Fässer, Ratten huschen, Katze patrouilliert; später Brett-Schiebung Hafen → Fluss.
- Humor: Katze schläft in jedem Shot weiter, selbst unter Beschuss; Kapitän behandelt sie wie einen Offizier.
- Nebenhandlung: eine freche Ratte taucht in Hook und Ende auf (Callback, beim zweiten Sehen belohnend).
- Ende: heile Taue, Katze auf dem Tau = Loop zu Zeile 1.

## 10. Offene gestalterische Entscheidungen (bitte konkret beantworten)
1. Katze: A) Bohnenkopf-Spielstein mit Ohren und Schwanz auf rundem Sockel (Stilkonsistenz) · B) kleiner Low-Poly-4-Beiner. Welche liest sich im Hochformat besser?
2. Simon-Finale (1949, Beschuss): leichter Ton wie geplant oder ernster? (Simon wurde dabei verwundet, wird nicht gezeigt.)
3. Soll die Katze stumm bleiben oder bekommt der Kapitän eine kurze Zeile?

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
