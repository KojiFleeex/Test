# REGIE_BRIEFING – pigeon
Übergabe von Claude (Technical Director) an ChatGPT (Regie). Standard: SHORTS_REGIE.md (Diorama auf Gartentisch draußen,
eigene Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly, Sonne/Spiegelungen). Bitte antworte mit einem
Regiekonzept: Hook-Varianten, Szenen-/Shotplan mit Zeitmarken, Kamera, Schauspiel, Licht, Sound, Thumbnail, Verbesserungen.
Dazu (Regie-Update V2): Spannungsbögen und Mini-Reveals, Diorama-Mechanik/Reveal, Größenebenen, Nebenhandlung, Ende/Callback.
Seit Eiffel (Creator: technisch gut, aber eher langweilig) zuerst: **Unterhaltungswert vor Technik** (Abschnitt 0 + 11).
Blöcke zwischen AUTO-Markern erzeugt `regie_qa.py briefing` (nicht von Hand ändern).

## 0. Themenprüfung (SHORTS_REGIE "Unterhaltungswert vor Technik", vor jeder Produktion)
| Frage | Antwort (konkret) |
|---|---|
| Würde ein Fremder freiwillig weiterschauen? Warum? | Ja: Satz 1 stellt ein Paradox (500 Soldaten, gerettet von einem Vogel) und eine tickende Gefahr – die eigenen Granaten. |
| Überraschende oder ungewöhnliche Situation? | Die Soldaten werden von der EIGENEN Artillerie beschossen; die einzige Rettung ist die letzte Brieftaube im Korb. |
| Frage, deren Antwort man unbedingt wissen will? | Schafft es der verwundete Vogel nach Hause, bevor die Granaten alle treffen? |
| Konflikt, Problem oder Rätsel? | Doppelte Falle (Deutsche ringsum + eigene Granaten), Fehlversuche mit den ersten Tauben, Beschuss auf den letzten Vogel. |
| Visuelles Potenzial (was passiert sichtbar)? | Waldschlucht als Diorama, Erdfontänen rücken näher, Taubenkorb leert sich, Zettel am Bein, Flug über das ganze Brett bis zum Schlag (Taubenhaus). |
| Unterhaltsame Geschichte mit handelnden Figuren möglich? | Ja: Major (schreibt, wirft Tauben hoch), Funker ohne Funk, Soldaten ducken sich; Taube als Held; Brieftaubenwart am Schlag liest den Zettel und rennt los. |
| Ist die Auflösung befriedigend? | Ja: Granaten verstummen, 194 laufen heraus, Pointe: der Retter passt in eine Hand (Callback auf Satz 1). |
| Schwächste Antwort + stärkere Alternativthemen (falls nötig) | Ton: ernster als bisher (Krieg, Verwundung). Gegenmittel: keine Gewaltbilder, Humor über Figurenhandlung (z. B. Taube, die vom Korb weg zurück zum Major flattert), Spielzeug-Diorama. Alternativen geprüft und vom Creator abgewählt: Emu War, Great Stink. |

## 1. Thema und Skript
- **Titel:** How A Pigeon Saved 194 Soldiers
- **Kernfrage / überraschende Antwort:** Wie rettet ein Vogel ein umzingeltes Bataillon? – Brieftauben finden immer heim; Cher Ami flog verwundet mit dem Zettel „stoppt das Feuer“ zum Schlag, kurz danach schwieg die eigene Artillerie.
- **Quellen:** Wikipedia „Cher Ami“ + „Lost Battalion (World War I)“ (2026-12-17 gelesen), Details und bewusst weggelassene Mythen in `SCRIPT.md` (kein verlorenes Auge, kein Holzbein, keine „25 Meilen in 25 Minuten“).
<!-- AUTO:skript -->
Quelle: `SCRIPT.md`

# "How A Pigeon Saved 194 Soldiers" - Cher Ami, script v1 (2026-12-17)
Format: ~40-45 s vertical bloky short, one narrator (Algenib), ~3.7 words/s. Dialog/written line with speech tag (CREATIVE_MEMORY 2026-12-16).

## Sources
- CA = https://en.wikipedia.org/wiki/Cher_Ami (read in full 2026-12-17)
- LB = https://en.wikipedia.org/wiki/Lost_Battalion_(World_War_I) (read 2026-12-17)
- Smithsonian object page (si.edu nmah_425415) returned 403, not read; museum facts only via CA.

## Facts
- VERIFIED (CA, LB): Oct 2-8 1918, Argonne Forest, Charlevaux Ravine; Major Charles W. Whittlesey; ~554 men (estimates 500-554) surrounded by Germans ("Lost Battalion").
- VERIFIED (CA, LB): Oct 4, own (American) artillery barrage fell on them; cause disputed (wrong coordinates vs. aim).
- VERIFIED (CA): 8 pigeons brought, several sent before; Cher Ami was the last one. Germans fired at him as he rose.
- VERIFIED (CA, LB): note text "We are along the road parallel 276.4. Our artillery is dropping a barrage directly on us. For heavens sake stop it." Tied to his leg.
- VERIFIED (CA): shot in the breast; leg nearly lost ("hanging only by a ligament", later amputated); reached the loft at Rampont; shelling ceased shortly after (causal link = popular account, CA/Blazich hedge -> script says "soon", not "because").
- VERIFIED (CA, LB): 194 men walked out (common figure; script says "walked out", not "rescued").
- VERIFIED (CA): medics saved him; shipped to the US 1919, died June 1919; body in the Smithsonian (NMAH).
- NOT USED: lost eye (CA: photos show no evidence), wooden leg (no source), "25 miles in 25 minutes" (disputed/other flight), Croix de Guerre (other missions), "hen" myth (DNA: male).
- CAUTION: "five hundred" = rounded; "No help came" = earlier pigeons brought no relief (Whittlesey unsure any got through).

## Script v1 (trimmed, ~155 words)
In 1918, five hundred American soldiers were trapped in a forest, and only a bird could save them.
Germans on every side. No radio. No way out.
Then the shells started falling. American shells. Their own artillery was hitting them.
The major had one hope left: a basket of pigeons.
He sent them out, one by one. No help came.
Only one bird was left. His name was Cher Ami.
"Our artillery is dropping a barrage directly on us. For heaven's sake, stop it," the major wrote, and tied the note to his leg.
Cher Ami flew up, and the Germans opened fire.
He was hit in the chest. His leg hung by a thread, with the message still on it.
You see, a homing pigeon is like a boomerang with wings. It only knows one way: home.
So he kept flying.
He reached his loft, and soon the shelling stopped.
194 men walked out of that forest.
Five hundred soldiers with rifles and cannons, and the one who saved them fit in a single hand.
<!-- /AUTO -->

## 2. Voiceover mit Zeitmarken
<!-- AUTO:vo -->
Quelle: `words.json` (172 Wörter, Versatz 0.0 s)

| Zeit (Video) | Satz |
|---|---|
| 00,0 s–05,3 s | In 1918, 500 American soldiers were trapped in a forest and only a bird could save them. |
| 05,5 s–07,7 s | Germans on every side, no radio, no way out. |
| 07,9 s–10,4 s | Then the shells started falling, American shells. |
| 10,6 s–11,9 s | Their own artillery was hitting them. |
| 12,1 s–14,4 s | The major had one hope left, a basket of pigeons. |
| 14,8 s–16,8 s | He sent them out one by one, no help came. |
| 17,2 s–18,7 s | Only one bird was left. |
| 19,1 s–20,1 s | His name was Cherami. |
| 20,8 s–23,0 s | Our artillery is dropping a barrage directly on us. |
| 23,2 s–26,2 s | For heaven's sake, stop it, the major wrote and tied the note to his leg. |
| 26,4 s–28,4 s | Cherami flew up and the Germans opened fire. |
| 28,5 s–29,4 s | He was hit in the chest. |
| 29,4 s–32,3 s | His leg hung by a thread with the message still on it. |
| 32,6 s–34,8 s | You see, a homing pigeon is like a boomerang with wings. |
| 35,0 s–37,3 s | It only knows one way, home, so he kept flying. |
| 37,5 s–39,5 s | He reached his loft and soon the shelling stopped. |
| 40,4 s–42,4 s | 194 men walked out of that forest. |
| 42,7 s–47,3 s | 500 soldiers with rifles and cannons and the one who saved them fit in a single hand. |
<!-- /AUTO -->

## 3. Geplante Länge und Format
<!-- AUTO:format -->
- Voiceover: 47.4 s
- Geplante Länge: 48.2 s (VO + Nachlauf)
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
- `catscast.js` – catscast.js - CAST + ACTING for "Why Ships Carried Cats" (shorts/cats/REGIE.md, contract stories/cats_layout.j
- `catsworld.js` – catsworld.js - the WORLD / SET of "Why Ships Carried Cats" (shorts/cats/REGIE.md): a small harbour as an outdo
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

Storys als Vorlage: bigben, cats, cats_cast_test, cats_keys, cats_layout, cats_world, chartest, chartest_v2, copper, copper_cast, copper_fx, copper_layout, copper_world, dazzle, dazzle_keys, dazzle_layout, dazzle_world, demo, diorama, eiffel, eiffel_cast_test, eiffel_keys, eiffel_layout, eiffel_tower_test, eiffel_world_test, gazetest, handtest, ice, ice_cast, ice_fx, ice_layout, ice_world, molasses, molasses_bld, molasses_cam, molasses_cam2, molasses_chars, molasses_life, molasses_light, molasses_outdoor, pisa, torte, torte_lips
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
| 0–5,3 s | Hook: 500 Soldaten gefangen, nur ein Vogel rettet sie | Frame 0: Taube sitzt groß im Vordergrund auf dem Korbrand (L2), dahinter unscharf die Waldschlucht mit Soldaten-Spielsteinen in Schützenlöchern; Rack Focus Taube → Soldaten. Bei „only a bird“ dreht die Taube den Kopf zur Kamera | Taube + Soldaten in einem Bild |
| 5,5–7,7 s | Deutsche ringsum, kein Funk, kein Ausweg | Kamera steigt (L3→L1): Schlucht als Diorama-Kessel, ringsum graue Helme am Hang; Funker klopft auf ein totes Feldtelefon, Kabel hängt durchgeschnitten | Kessel von oben, Kabelende |
| 7,9–11,9 s | Granaten fallen – amerikanische | Erdfontänen am Hang, erst weit, dann näher; Major sieht durchs Fernglas, Gesicht friert: auf den Granaten-Kisten am fernen Geschütz steht „U.S.“ (Schnitt hin und zurück) | Fontäne + Majorreaktion + U.S.-Kiste |
| 12,1–16,8 s | Hoffnung Taubenkorb, Fehlversuche | Major öffnet Korb (8 Tauben), wirft zwei hoch – Zettel, Flattern; Montage: leere Plätze im Korb zählen runter; „No help came“: Major blickt in den leeren Himmel, nächste Fontäne näher | Korb mit leeren Plätzen |
| 17,2–20,1 s | Letzter Vogel: Cher Ami | Korb fast leer, EINE Taube bleibt; Major hebt sie hoch, Blickkontakt (Close-up), Name als kleines Messingschild am Korb | eine Taube in der Hand des Majors |
| 20,8–26,2 s | Die Nachricht | Makro: Bleistift schreibt hektisch, Erde rieselt aufs Papier (Einschlag), Zettel wird in die Kapsel gerollt und ans Bein gebunden; Lippen nur beim Zitat, Mund zu bei „the major wrote“ | Zettel + Kapsel am Bein |
| 26,4–29,4 s | Abflug, Beschuss, Treffer | Taube steigt aus dem Laub, Kamera fliegt mit (Verfolgungsfahrt), Deutsche am Hang zielen, Mündungsblitze; Treffer in Zeitlupe: Federn stieben, Taube sackt ab, fängt sich | Zeitlupe Treffer, Taube fängt sich |
| 29,4–32,3 s | Bein am Faden, Nachricht hängt noch dran | Makro von unten: verletztes Bein baumelt, die Kapsel schwingt mit; keine Wunde/Blut, nur Federn fehlen | Kapsel noch am Bein |
| 32,6–37,3 s | Vergleich: Bumerang mit Flügeln, nur ein Weg: heim | Diorama-Moment: Ein Spielfigur-Kind wirft einen Bumerang, er kehrt zurück (kleines Inset am Brettrand); dann Brett-Übersicht: gepunktete Linie vom Wald zum Taubenschlag, Taube fliegt sie entlang | Bumerang kehrt zurück + Linie zum Schlag |
| 37,5–39,5 s | Ankunft am Schlag, Granaten verstummen | Brieftaubenwart am Taubenschlag fängt die Taube, liest den Zettel, rennt zum Feldtelefon; Schnitt: letzte Fontäne fällt in sich zusammen, Stille, Blätter rieseln | Zettel in der Hand des Warts, stiller Wald |
| 40,4–42,4 s | 194 laufen heraus | Soldaten-Spielsteine kommen aus den Löchern, Reihe läuft aus der Schlucht, Major zuletzt | Reihe Soldaten |
| 42,7–47,3 s | Pointe: passt in eine Hand | Callback auf Frame 0: Soldat hält die verbundene Taube in EINER Hand, hinter ihm die vielen Soldaten mit Gewehren; Taube dreht den Kopf zur Kamera wie im Hook (Loop) | Taube in einer Hand vor der Menge |

## 7. Vorgeschlagene Kamerafahrten
- 0–5,3 s · Taube groß L2 (0,5×-Weitwinkel, Korbrand) → Rack Focus auf Soldaten · FOV 85 · man weiß: Vogel + gefangene Soldaten.
- 5,5–7,7 s · Kranfahrt hoch über die Schlucht → Kessel von oben · FOV 45 · man sieht die Einkesselung.
- 26,4–29,4 s · Verfolgungsfahrt hinter/neben der Taube durch die Baumkronen, Zeitlupe beim Treffer (Zeit-Remap) · Höhepunkt.
- 35–37,3 s · Flug über das ganze Brett vom Wald zum Taubenschlag (Reise über das Brett, wie Ice) · man sieht die Entfernung.

## 8. Besondere Herausforderungen
- Taube als Figur: wir haben nur Bohnenkopf-Spielsteine; Taube muss als eigenes Low-Poly-Tier lesbar sein (grau, Schillerhals, rote Füße), Flügelschlag prozedural.
- Krieg ohne Gewaltbilder: Einschläge als Erdfontänen/Laubregen, keine Verletzten zeigen; Verwundung der Taube nur über Federn + baumelnde Kapsel. Ton bleibt Abenteuer, nicht Grauen.
- Treffer-Zeitlupe ohne eingefrorene Umwelt [CM-20]; Flugverfolgung durch Baumkronen ohne Clipping [CM-08].
- Kapsel am Bein und Bleistiftschrift müssen im Hochformat lesbar sein [CM-06, CM-26]; Soldaten in der Tiefe staffeln [CM-35]; Taube nie hinter Laub verdeckt [CM-42].
- Hook ab Frame 0 stumm verständlich [CM-01]; Pointe-Objekte (Taube in Hand + Menge) in EINEM Bild planen [CM-43].

## 9. Eigene kreative Ideen von Claude
- Diorama-Mechanik: die Schlucht ist eine Mulde im Brett; beim Flug klappt/fährt der Wald-Teil zur Seite und das Brett zeigt die ganze Strecke bis zum Taubenschlag (Maßstab wie eine Landkarte mit Stecknadeln).
- Zähl-Gag: Korb mit 8 Fächern, jedes Fach leert sich sichtbar; bei „Only one bird was left“ wackelt der Korb, nur Cher Ami guckt raus.
- Humor durch Handlung: eine der ersten Tauben will nicht fliegen und läuft zurück zum Major (leichte Note vor dem Ernst).
- Spannung sichtbar machen: jede Fontäne landet näher an der Majorstellung (Distanz als Uhr).
- Ende/Loop: letzte Einstellung spiegelt Frame 0 (Taube dreht den Kopf zur Kamera).
- Neue Technik (Lernregel 8): Vogelflug mit prozeduralen Flügeln + Verfolgungskamera mit Zeitlupe.

## 10. Offene gestalterische Entscheidungen (bitte konkret beantworten)
1. Taube: A) realistisches Low-Poly-Tier (wie die Vögel aus Molasses) · B) Bohnenkopf-Spielstein mit Flügeln auf Sockel (Stil-Konsistenz). Was liest sich besser und bleibt im Stil?
2. Ton des Treffers: A) Zeitlupe mit Federwolke, kurz still · B) schneller Schnitt, nicht verweilen. Wie viel Ernst verträgt der Kanal?
3. Bumerang-Vergleich: A) Spielfigur-Kind mit echtem Bumerang am Brettrand · B) gepunktete Heimlinie auf dem Brett, ohne Bumerang · C) beides.
4. Deutsche Soldaten: A) nur Helmsilhouetten am Hang (gesichtslos) · B) volle Spielsteine. Wir neigen zu A.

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
