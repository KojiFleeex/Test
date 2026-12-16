# ANIMATION_LIBRARY.md
Wiederverwendbare Animationen, Kamerafahrten, Gesichtsausdrücke, Physik-Effekte und Übergänge. Pfade relativ zu
`.claude/skills/cartoon-3d-short/templates/engine_v2/v2/`. Status: **bewährt** (in einer Folge gut gelesen) · **Modul** (im
gemeinsamen Code) · **Story** (nur in einer Story, zum Kopieren) · **vermeiden**. Abfrage: `regie_qa.py kb kamera|mimik|physik|übergang`.

## Kamerafahrten
| Technik | Wo | Status | Einsatz / Regel |
|---|---|---|---|
| `camTrack` mit Kriechen im End-Key, Hold-Bögen (.2°/f Orbit + 12 % Push) | `stories/ice.js` `camTrack` | bewährt, Story (OFFEN: nach camera.js) | Standard-Kamera jeder Folge; keine toten Halte, kein Sprung an Keys |
| Burst-Ease (3-f-Rampe, exp. Abklingen) | `stories/pisa.js` `burst` | bewährt, Story | statt outExpo für schnelle Starts |
| `hold`, `move`, `flyThrough`, `drone`, `follow`, `orbit`, `whipPan`, `crane`, `dollyZoom`, `sequence`, `withShake` | `camera.js` | Modul | Bausteine; `auditRig` vor dem Render; `sequence` blendet Bewegtes |
| Log-Sturzflug ins Brett / Rausflug (`logMix` + smootherstep) | `stories/bigben.js` | bewährt, Story | Größenwechsel; nie automatischer Einstieg (SHORTS_REGIE) |
| Ultraweitwinkel "0.5" (vFOV ~100, Kniehöhe neben Figur, near ≤ .05) | `stories/molasses.js` | bewährt, Story | 3-4 pro Minute, Figur im Vordergrund, Objekt ragt nach oben |
| Rack Focus Figur → Figur (11 f s5, landet auf dem Wort) | molasses.js `dofAt` | bewährt, Story | 2-3 pro Folge, an Blick/Wort koppeln |
| Makro-Close-up bei Erklärsätzen (kleine Schärfezone, Label auf Fokusdistanz) | molasses.js `CUF` | bewährt, Story | Erklärung; danach Wide zur Orientierung; CUF-Band nie auf große Figur (ganzer Shot unscharf) |
| Snap-Zoom-Punches auf Treffern | molasses.js `punches` | Story | Aufprall-Akzente, sparsam |
| Kamera fliegt durch Zifferblatt-Glas | bigben.js + `fx.flash()` | bewährt, Story | Ortswechsel ohne Schnitt (Weißblitz 6/9 f) |
| Kamera fix bei Flucht (nur schwenken) | Pisa | Regel | folgende Kamera lässt Läufer "stehen" (9:16) |
| Aus Grube/Raum erst steigen, dann wegfliegen | Pisa | Regel | sonst schneidet die Kamera die Kante [CM-08] |
| Orbit um runde Objekte | Pisa | vermeiden | liest sich als Standbild → Kran/Höhenwechsel; erlaubt nur als kontrollierter Orbit mit Höhenwechsel/Parallaxe und neuer Information am Ende (SHORTS_REGIE §5, Update V2) |
| Streifende Kamera über eine Plattenkante (Kamera fast in der Fläche, vFOV 28-30, Fokusband breit) | copper.js Keys 1106-1249 | bewährt (Copper V2, Vorher/Nachher `shorts/copper/qa/v2/08`) | Oberfläche/Schicht lesbar machen; Bewegungsrichtung der Teilchen gleich der Folgeszene |
| Kamera-Key als Funktion `(f) => S(...)` | copper.js `SMB`, `JPOR` | bewährt | NUR aus reinen Posen (`where/head`), nie aus `handPos` (Vorframe-Zustand, [CM-29]) |

## Gesichtsausdrücke und Körpersprache (`stick3d.js`, Bohnenkopf-Figuren)
- **22 Emotionen** (`EMOTIONS`): neutral happy content smug laugh angry determined scared surprised shocked sad deadpan worried
  curious proud nervous strain goofy cocky dazed wince stare. Jede = Mund + Brauen + Augen + Extras (blush, sweat, sweatRing,
  vein, tongue, pupilCross, lookCam) + Körperhaltung (`EMO`: Vorlehnen, Kippen, Nicken).
- **Augen**: open wide half happy x spiral dot, Ringaugen mit Pupille + Glanzpunkt, Lid; Überraschung = Augen HÖHER, kaum breiter
  (breit = "Sonnenbrille").
- **`faces`-Zeitleiste** `[[t, emotion, {eyes, mouth, look, brow}]]`: Mimik poppt auf dem Frame, Körper federt ~6 f, 2 f Squint vor
  Schock, Zwangs-Blinzeln. Wechsel alle 0,8-1,5 s, passend zum Wort; Zuhörer reagieren mit. `beats` = Nicken/Handschlag auf betonten
  Wörtern. `faceCam` .6-.85, `lookCam` wenn die Figur "mit uns redet". **bewährt (Molasses v6)**.
- **Aktionen (Arme)**: idle walk talk point shrug cheer facepalm shock hold push climb think wave sit swing scratch count beat clap
  tada hips holdup eat read shiver rub fan pinch sniff lick paint crumple toss waveoff duck lookup pointup flee flail cling wade pull
  shovel carry bucket hose gavel stuck lift grab scarf fall reach. Jede Sprechzeile = Handlung MIT Requisit (`charprops.js`).
- **LIFE-Schicht**: Arme driften, Geste alle ~7 s, Gewichtsverlagerung, Drehen auf dem Sockel, Zappel-Hüpfer ~3 s ("nie still").
- **Bewegung**: Pose → Halt → schnelle Feder (`spr`, ζ .45, 2,6 Hz); Squash vor Stretch; Gehen = Spielfigur hüpft; Schock = Sprung;
  Holz-"tok" phasengenau auf jeder Landung.
- Fallen: "push" gegenüber einer zweiten Figur liest sich als Abklatschen; Facepalm-Nicken klein halten; jede Pose max. 2x pro Folge.

- **Konflikt zweier Figuren** (Dazzle V2 Hook, ChatGPT): beide Gesichter zur Kamera stellen (zweite Figur kameraseitig NEBEN der ersten,
  `pull` ≈ .6), Konflikt als Ruck → Schreck → Loslassen mit Hüpfer + Zurückfedern beider; nie Rücken zur Linse. Prüffall P18.
- **Überhol-Choreografie** (Dazzle V2 27,8-32,3 s, `dazzle_layout.js zebAt`): ein Held langsam groß vorn, die Masse überholt ZWISCHEN
  Held und Linse (füllt das Bild = "so viele"), danach bleibt der Held stehen und schaut links/rechts (Pointe). Bewährt im Vorher/Nachher.

- **Gag-Timing nach V6-Briefing** (Dazzle V6, extern ungeprüft): Pupillen 2–5 Frames vor dem Kopf (`headLook` hält das alte Ziel);
  starke Pose 7–12 Frames halten; Deadpan = langsame Drehung zur Linse (~9 Frames) + 12 Frames Stillstand; „Lächeln bleibt 2 Frames
  zu lang“ nach einer Störung; Aufgeben = Schultern sacken (`nod`+, `bodyY`−) genau auf dem zweiten Fehlschlag; Hand wischt nach
  dem Wegreißen noch kurz ins Leere (abklingender Sinus ohne Kontakt).
- **Entdeckung vor dem Sprecher** (Dazzle V6 Malerin): misst die Schräge mit dem Stiel vor dem Gesicht (ein Auge zu), ein flüssiger
- **Gedanke wird Handlung** (Dazzle V6b, ChatGPT V6): die Idee entsteht sichtbar aus etwas im Bild (Wilkinsons sinkender Arm = die Schräge): Pupillen auf den Auslöser, Kopf +2 Frames, Braue hoch, Blick springt zum Ziel, die Hand stellt die Requisite in genau diesen Winkel, alles VOR dem Stichwort des Sprechers. Beim Aufsetzen spreizen die Borsten 2–3 Frames (`brushProp.set(..., {press})`), beim Abheben federn sie nach; frischer Rand glänzt nass (`paintMask.draw(k, null, {prev})`), bis die Figur prüft. Requisite bleibt durchgehend in der Hand; Handwechsel nur im Schnitt.
  Strich, Prüfen mit geneigtem Kopf; die zweite Figur liegt eine Reaktion hinter ihr.

## Charakter V2 (`charv2.js`, opt-in seit 2026-12-14, Test `stories/chartest_v2.js`, Bogen `shorts/_charakter_v2/`)
Gilt nur für Produktionen, die V2 ausdrücklich nutzen; `stick3d.js` bleibt Standard für alte Folgen. Status: **Creator-Abnahme offen**.
- **Körpertypen** `BODY_TYPES` A Tall&Slim (neugierig) · B Short&Wide (skeptisch) · C Balanced&Round (gelassen) · D Tall&Broad
  (selbstbewusst) · E Small&Compact (nervös). Jede Figur per Silhouette erkennbar: Kopfbreite/-höhe, Rumpf, Beinlänge, Kleidung, Hut.
- **Mimik** `EXPRESSIONS` (26): neutral curious confused suspicious skeptical deadpan smug proud happy content nervous scared terrified
  shocked angry frustrated exhausted disappointed thinking realization determined straining relieved embarrassed laughing unimpressed.
  Kleine schwarze Ovalaugen + Lider (oben/unten), unabhängige Brauen, asymmetrisch über `mods` (`bL/bR/eL/eR/mouth`). Ruhegesicht
  entspannt (kein Dauergrinsen, keine Daueraugen). `face(t, ex, {dur, over})` blendet über `dur` Frames; Blinzeln deterministisch.
- **Phasen** `phases(C, t0, [[pose, frames, opts]…])`: Blick → Absicht → Vorbereitung → Hauptaktion → Überschwingen → Nachfedern.
  Kanal-Verzögerung (Augen → Kopf → Körper → Arme) erzeugt Overlap automatisch. Eases `io out in soft heavy` (`heavy` = Gewicht).
- **Timing bei 30 fps** (`TIMING`, mit `fr(n)` in Sekunden; andere FPS skalieren): Blick 2-4 f · schnelle Mimik 2-5 · Kopfreaktion 3-7
  · Vorbereitung 3-8 · schnelle Hauptaktion 4-10 · Nachfedern 3-6 · Reaktionspause 4-12. Schweres Heben 25-30 f mit `heavy`.
- **Persönlichkeit** `PERSONALITY` (curious skeptical confident nervous deadpan relaxed): Tempo, Überschwingen, Blickhaltezeit,
  Kopf-Mitnahme, Idle-Sakkaden, Zappeln, Blinzelabstand, Reaktionsverzögerung, Grundpose. Unabhängig von Kleidung/Beruf/Epoche.
- **Körpersprache** `POSES` (34, kombinierbar, an Proportionen angepasst): rest, idle_relaxed/curious/nervous, look_up/down/around,
  lean_fwd/back, arms_crossed, hands_hips, hands_back, point, present, shrug, scratch_head, facepalm, thinking, inspect, realization,
  shock_recoil, hide, exhausted, pull, push, carry_heavy, celebrate, walk, run, sneak, jump, stumble, lose_balance. Aufheben = `phases`
  + `grab` (Beispiel Würfel). Füße bleiben bei Standaktionen
  verankert, Gewicht über Knie/Hüfte/Wirbelsäule.
- **Greifen** `grab(prop, {half, at})`: Hände `OBJ` greifen Kontaktpunkte seitlich am Objekt; `at` = Frame, an dem die Hände ankommen
  (Ende des Greif-Schritts); danach folgt das Objekt dem `obj`-Kanal (`{w}` Weltpunkt, `{tf:[x,yFrac,z]}` vor dem Rumpf).
- Bewährte Abläufe aus dem Test: Würfel heben (A, 10,25-13,3 s), skeptische Spätreaktion (B, 12,15-15 s), Schreck mit Ducken 3 f →
  Streckung + Hop 4 f → Überschwingen → Nachfedern 6 f (E, 15,75-16,5 s).

## Physik-Effekte
| Effekt | Wo | Status | Kern / Regel |
|---|---|---|---|
| Zähe Flut (Höhenfeld-Sheet) + Fäden + Tropfen | molasses.js, `charprops.strands/blobs` | Story (Fallstudie) | Silhouette vor Shader; Lappen, Nebenwellen, abreißende Fäden; Flüssigkeit `receiveShadow=false` |
| Eis (Transmission, Blasen, Kanten-Rauheit), Sägemehl | `icefx.js` `iceBlock`, `makeIceMaterial`, `frostShell` | Modul (Ice) | ior 1,31; Blasen opak; Späne flach gelockt |
| Uhrwerk mit korrektem Zahneingriff, Pendel mit Münzen | `clock.js` `clockMovement`, `pendulum` | Modul | Werk springt pro Pendelschlag, nicht frei laufend |
| Münzfall mit Abpraller + Wobble | `tabletop.js` `pennyDrop` | Modul, bewährt | reine Funktion von f |
| Rücklauf/Rewind mit Wiederaufbau (Teile auf Bögen, gestaffelt, Überschwinger) | molasses.js `REW/WF`, `tankPanels` | Story, bewährt ("Anfang cool") | ≥ 45 f, eingeschwungen, Ziel groß im Bild |
| Zeitlupe/Freeze als Zeit-Remap `SF(f)` | molasses.js | Story, bewährt | Stimme/Kamera auf echtem f; lebende Elemente mit eigener Uhr [CM-20] |
| Schnee, Feuerwerk, Vogelschwarm, Wasser | `fx.js` | Modul | Flocken nahe der Linse ausblenden |
| Straßenleben (Fahrzeuge, Fahnen im Wind, Rauch, Tauben/Möwen, Passanten) | `streetlife1919.js` | Modul | vor buildTabletop bauen (Clip-Planes) |
| Sockelphysik (Kippen, Nachrutschen, Einsinken) | SHORTS_REGIE §8 | OFFEN (nicht implementiert) | Backlog |
| Bohr-Schnittmakro: Holzblock mit offener Schnittfläche, Halbrohr-Tunnel wächst per `setDrawRange` hinter der Muschel, Späne | `copperfx.js` 1b `FX.drill` | bewährt (Copper V2, `qa/v2/03`) | verborgene Bewegung im Material zeigen; Tunnel mit `AlwaysDepth` + Randröhren |
| Zeitraffer-Bewuchs an fester Kamera (Seepocken einzeln → Kolonien → Tang, ungewachsenes auf 1e-4 skaliert) | `copperworld.js` `buildFoul` + moorV2 | bewährt (`qa/v2/05`) | Veränderung über Zeit an EINER Stelle; Kamera steht still |
| Zwillingsrennen: zwei identische Objekte, nur eine Variable verschieden (bewachsen/sauber) | `copperworld.js` `raceX`, `cleanShip` | bewährt (`qa/v2/05`) | Wirkung als Vergleich statt Behauptung; Boje als Ziellinie |
| Mittel-Werkbank: EIN Objekt, Mittel nacheinander, jedes mit eigener Bewegung (streichen, gießen, fallen+pressen, nageln), Hände folgen `gripAt(f)` | `copperfx.js` 2b `FX.remedy` | bewährt (`qa/v2/04`) | Aufzählungen nicht als Requisitenparade; feste Perspektive |
| Erster Krümel als Blickführung: Teil fällt von der Ursache, Figur schaut nach, dann hoch zur Quelle | `copperfx.js` `firstCrumbAt`, Jack-`look` | bewährt (`qa/v2/06`) | Vorbote vor dem Satz, der die Ursache nennt; Krümel ≥ 0,06, langsam (g ≈ .012) |

- **Malmaske: das Dazzle-Muster entsteht Strich für Strich** (Dazzle 0-4,7 s / 14,6-16,4 s, `dazzleworld.js` mask/mmask): Rumpfseite als
  UV-Polygone (`FIELDS` in `dazzle_layout.js`), je Frame Canvas-Maske mit Pinselfront `front(i, k)`, Pinselspitze der Figur folgt der Front
  (`tipPath`). Gleiche Felder auf dem Modell. **bewährt (ChatGPT: Palette/Muster gelobt)**, Story – OFFEN: als Modul `paintmask.js` verallgemeinern.
- **Verdeckter Maßstabswechsel im Periskopring** (Dazzle 22,1 s): Ring-Overlay deckt den Schnitt Modell → echtes Schiff bei gleichem Winkel. bewährt, Story.
- **Animierte Zeitlupe über Szenenzeit** (Dazzle V3, 33,1–35,5 s): `sceneF(f)` (Tabelle aus Raten, `dazzle_layout.js SLOW`)
  bildet echte Frames auf Szenenframes ab; Welt und Figuren laufen mit `fs = sceneF(f)`, die Kamera in Echtzeit. Rate 0,2 in der
  Zeitlupe, Rampe zurück auf 1, harter Schnitt setzt wieder auf echte Zeit. Hängende Tropfen = ballistische Bahnen in Szenenzeit
  (InstancedMesh, klein, halbtransparent; große opake Kugeln lasen sich als weiße Bälle). Ton dazu: Musik raus, Herzschlag,
  Effekte mit Rate 0,5 + Tiefpass, nach der Zeitlupe der Platscher ungefiltert. Zweite Zeit-Remap nach Molasses `SF/WF` →
  COMPONENT_LIBRARY OFFEN. Status: gebaut, extern ungeprüft.
- **Verfolgungs-Zeitlupe** (Dazzle V4, 33,3–35,5 s, Creator: „die Kamera soll dem Torpedo folgen“): EINE durchgehende Fahrt statt
  zwei Schnitte. Objektbahn als Funktion der Szenenzeit (`torpZ(sceneF(f))`), Kamera liest dieselbe Funktion → bleibt beim Objekt,
  egal wie die Rate wechselt. Ablauf: Echtzeit dicht über dem Wasser hinter dem Objekt (Kamerawackeln) → Rate 0,18 genau beim
  Beinahe-Treffer, Kamera hält an und lässt das Objekt vorbeiziehen (Ziel + Gefahr in einem Bild) → Kran zu den Gesichtern →
  Echtzeit + Reaktion → harter Schnitt. Fokus wandert per FOC-Eintrag Objekt → Gesichter, Untertitel in dieser Zeit nach oben.
  Status: gebaut, extern ungeprüft.
- **Gestaffelte Schreckreaktion mit Würde** (Dazzle V5, 34,4–35,5 s, ChatGPT V4): Figur A erschrickt, fasst sich sichtbar (gefasstes
  Gesicht, Körper richtet sich auf) BEVOR die Folge landet (Mütze), blinzelt bei der Landung, dann Seitenblick zu Figur B, die noch
  klammert (Hand am Arm, an A gelehnt, Augen weit). Fallendes Requisit 10–14 Frames frei vor ruhigem Hintergrund (Himmel), nie vor dunklem Mast.
- **Verluste schneller als das Protokoll** (Dazzle V5, 8,6–11,5 s): Figur führt Strichliste, Ereignisabstände schrumpfen (12→3 Frames),
  Striche werden krakeliger, am Ende sinken Buch und Stift, Blick auf die leere Fläche. Macht „sehr viele pro Tag“ ohne Zahl lesbar.
- **Gestreiftes Tier ohne Textur-Naht** (Dazzle V3 Zebras): Streifen per Shader aus Vertex-Attributen `zs` (Streifenkoordinate) und
  `zw` (Breite), im Ruhezustand gesetzt (`zStripe`), fract/smoothstep mit fwidth-Antialiasing; Galopp über Fußfolge
  `OFF=[0.38,0.5,0,0.12]` + Körper-Bob/Nick. Status: gebaut, extern ungeprüft.

## Übergänge
| Übergang | Wo | Status | Regel |
|---|---|---|---|
| Uhrdeckel: ganze Front klappt wie Taschenuhr auf, Raum steht drin; raus = umgekehrt | bigben.js `DOOR/ENTERS/EXITS/CLOSE` | bewährt (Creator) | Deckel erst öffnen, wenn Kamera nah; Kollision Deckel/Kamera prüfen |
| Puppenhaus-Schnitt fährt runter/hoch (`cutK`) | `tabletop.js` `dollhouse` | Modul | 2-3 Keys vor der offenen Front |
| Pop-up-Aufbau (Szenerie federt aus dem Brett, gestaffelt) | bigben.js `POPS` | bewährt | nur für Dinge im Bild; Pop ab 1e-4 [CM-17] |
| Weißblitz vor der Linse | `fx.flash` | Modul | Szene/Licht-Wechsel bei Glas-Durchflug |
| Objekt-Wipe (Schal, Segel) | ice.js | eingeschränkt | max. 3, ≤ 6 f, nie auf Schlüsselwort [CM-10] |
| Fokus-Zieher als Ausgang | bigben v4 | vermeiden | Creator: Blur nur zum Hervorheben |
| Rewind-Hook | molasses.js | bewährt | siehe Physik |
| Glanz-Übergabe: Glanzlicht auf Objekt A (neuer Bolzen) → nach dem Schnitt dasselbe Glanzlicht auf Objekt B (Hose) | copper.js `glintAt` 1799-1835 (`depthTest` aus) | bewährt (`qa/v2/11`) | verbindet zwei Szenen über das Material |
| Requisiten-Loop: Ende hält dasselbe Requisit wie der Hook, Match-Cut auf das Material, Schnitt zurück ins Eröffnungsbild | copper.js 1810-1930, coppercast `pantsHold` | bewährt (`qa/v2/01`), Echtzeit extern | Loop ohne Fahrt; letztes Bild = Bild 0 |
| Gag-Schnitt durchs Loch: Schnitt aufs Loch, Brett wird zum Auge gehoben, Auge erscheint im Loch | coppercast `plankPose` kT/kP, copper.js 404-440 | bewährt (`qa/v2/03`) | Loch braucht echte Durchbohrung + helle Auskleidung |
| Schnitt aufs Messinstrument: kleine Bewegung im Totalen (gestrichelte Neutrallinie am Objekt) → harter Schnitt auf die Messanzeige, Punkt verlässt die Mittellinie mit Spur | eiffel.js `DASH`, `TIPCUT`, `camR` | bewährt (ChatGPT V2: "Stumm sind die Richtungen klar") | Bewegungen < 3 % Bildhöhe nie allein im Totalen zeigen [Eiffel 28,4-31,4 s] |
| Lupen-Einsatz (HUD): Totale + großes Messdetail gleichzeitig, dünne Linie endet direkt am Messpunkt; Einsatz schrumpft in das echte Instrument und übergibt | eiffel.js `HUD` (Story, OFFEN: Modul `hudInset`) | bewährt (ChatGPT V2) | nur EIN Messkreis gleichzeitig (echtes Instrument solange ausblenden); Punkt ≥ 11 % des Einsatzradius; Overlays `transparent: true`, sonst liegt eine opake Iris darunter |
| Muster-Match-Cut: Zebrastreifen (Kamera-Roll −38°, Streifen schräg wie die Rumpf-Diagonale) → harter Schnitt auf den Rumpf mit gleicher Diagonale → Gleitfahrt mit wanderndem Sonnenlicht | dazzle.js `herdCam`/`hullCam` | V3, extern ungeprüft | Roll in GRAD (camera.js), nicht Radiant |

- **Loop-Pinsel-Wipe in 2 Durchgängen** (Dazzle V6 41,0–41,77 s): diagonaler Pinsel, Stiel im Winkel des Requisits aus Frame 0,
  zumalen (ease-in) → versteckter Schnitt → freiwischen (ease-out), nur 2 Frames ganz verdeckt; nächste Szene direkt hinter der Borstenkante.
- **Spiegelung bricht vor dem Schnitt** (Dazzle V6 27,4 s): nur die Normalen-Störung des Wassers hochfahren (`uBrk`), dann Schnitt.

## Diorama-Mechaniken (Markenzeichen seit Regie-Update V2, SHORTS_REGIE §4)
Grundregel: dasselbe Objekt öffnet sich vor der Kamera, der Zusammenhang außen → innen bleibt sichtbar. Status wie oben.
| Mechanik | Vorhanden | Status |
|---|---|---|
| Aufklappendes Gebäude/Objekt (Front klappt auf, Raum steht drin) | bigben.js `DOOR/ENTERS/EXITS/CLOSE` | bewährt (Creator), Story – OFFEN: als Modul verallgemeinern |
| Abnehmbare Fassade / Puppenhaus-Schnitt | `tabletop.js` `dollhouse` (`cutK`) | Modul |
| Animierter Querschnitt / Schnittmodell | `copperfx.js` `FX.galvanic` (deckend offen, Labels, Zeitraffer) | bewährt (Copper), Story |
| Pop-up-Aufbau aus dem Brett | bigben.js `POPS` | bewährt, Story |
| Rücklauf / Miniatur-Zeitraffer | molasses.js Rewind, Copper Zeitraffer-Abtrag | bewährt, Story |
| Gleichzeitige Vergleichsmodelle | Copper Vergleich zweier gleicher Objekte | bewährt, Story |
| Abnehmbares Dach, Explosionsansicht, herausfahrende Modellteile, verschiebbare Bodenschichten, bewegliche Plattform, transparente Schichten, mechanische Verwandlung | – | Backlog; beim ersten Einsatz als Modul bauen (Kandidat: `v2/diorama.js`), dazu gemeinsamer Reveal-Klang (SHORTS_REGIE §10) |

## Technik-Backlog (Lernregel 8: pro Folge mindestens eine neue, stilpassende Technik)
Aus SHORTS_REGIE §4/§8/§9 und offenen Punkten; beim Einsatz Status hier nachtragen.
- Sockelphysik (Kippen beim Beschleunigen, Nachrutschen, Einsinken in Flüssigkeit) – Wiedererkennung + Gewicht.
- Mechanische Brett-Elemente: Hebel dreht Zeit zurück, Zahnräder bewegen Landschaft, Straße fährt aus dem Brett, Haus klappt wie Pop-up-Buch.
- Wärmebild-Schicht (transparente Schicht für unsichtbare Kraft Wärme) als Shader-Overlay auf dem Turm, warme Sonnenseite/kühle Schattenseite – EINGESETZT Eiffel 22,5-30,1 s (eiffel.js); brettweite Schneeschicht nach Normalen `snow.js` – EINGESETZT Eiffel 33,3-35,2 s (Modul).
- Schnittmodell/transparente Schicht für unsichtbare Kräfte (Druck, Wärme, Strömung). EINGESETZT Copper 44-49 s (FX.galvanic: deckend offen im Schnitt, Kontakt-Ring, Labels, Zeitraffer-Abtrag in 2 Stufen).
- Figur nutzt UI als Requisit (schiebt Erklärpfeil, Untertitel als Regenschutz, klettert auf Skala).
- Gegenlicht durch dünne Ränder (Flüssigkeit, Eis, Papier) als Hero-Moment.
- Farbdramaturgie über die Folge (golden/sunset-Beats) – Creator fragen.
- Sinkendes/kippendes Brett als Höhepunkt.
- Hand führt Requisiten nacheinander auf dieselbe Stelle (Wort-synchron, je ein Schub) – ChatGPT Copper Nr. 4, offen.
- Schlacht als EIN Muster lesen: eine Linie, eine Lücke, ein Schiff fährt hindurch (1-1,5 s) – ChatGPT Copper Nr. 5, offen.
- Wandernder Glanzreflex über ein Material auf dem Schlüsselwort (Sprite additiv, Spitze auf dem Wort) – EINGESETZT Copper 1,3-2,1 s.
- Messinstrument als roter Faden (Hook → Erklärung → Callback → Loop über denselben Lupenring) – EINGESETZT Eiffel (Lupe + Iris).
- Kamera (Update V2): Objekt-POV, Top-Down, Reveal-Shot, Parallaxe, extremer Größenübergang L1↔L6, Fahrt durch ein geöffnetes Schnittmodell.
- Übergänge (Update V2): Match on Action, Zoom-Through, gleiche Form/Farbe, fortlaufende Bewegung über den Schnitt (Fall setzt sich fort).
- Sound: wiedererkennbarer Diorama-Reveal-Klang (Holz + Mechanik), in jeder Folge gleich.

## Nächste Generation (Torte-Test 2026-12-16; Details `shorts/bloky_next/ENGINE_AUDIT.md`)
- **Blick vor Kopf vor Körper, mit weißen Augen** (`face.eyes:"white"`): Pupille folgt Raumziel (`C.look(t, Vector3|fn)`), Kopf folgt mit `follow`/`hdur`. Beleg: `shorts/bloky_next/qa/blicktest_augen_weiss.jpg`. Halblid (deadpan) verdeckt Pupille bei Blick nach oben, bei Blick-Schlüsselmomenten `open` ≥ 0,7.
- **Reaktionskette 30 fps ab Kontakt** (Torte 0,47 s): 0-2 f Arbeitshand stoppt (sync-Key), 3 f Pupillen springen (`look` +3 f, `big`), 2 f Gesicht „shocked" mit `over` 0,1, 8 f Körper-Recoil, 11-16 f Tülle hoch (Tropfen bleibt, Nachpendeln), 25-30 f Blick zur zweiten Figur. Ein Test, kein Automatismus.
- **Silben aus der Tonspur**: `audio/build_audio.py` → `LIPS` (Hüllkurve = Öffnung, Spektralschwerpunkt = Vokal) → `C.say(LIPS.x)`.
- **Finger** `hands:"fingers"`, `C.handPose = (side,t) => ({spread, curl, face})`; Griff an beliebigem Punkt `hL/hR: { w: () => Vector3 }` (rein, per `NOW.t`), Probe `probe_reach.cjs`.
- **Figur reagiert erst auf den Blick der anderen** (Mara 4,72 s Blick → Tobi 5,3 s Hand): Reaktion beginnt nach der Ankunft des Blicks, nicht mit dem Wort.
- **Ein Gegenstand pro Beat statt Dekor**: Becher mit Halm ab Frame 0 (Ende-Requisit), Fleck auf Schürze (Rückblende-Anker).
- Backlog: Loslassen mit Gegenspannen, Tür-Lichtstreifen, Tablett vor der Linse, Becher-Schwappen, Schnittmodell auf Schiene, Profil-/3/4-Test der Gesichtsebene.


## Cats (2026-12-16)
- **Match-on-Action Keks:** Gegenstand rollt über das Objekt (Tau) in eine Ritze, nächster Schnitt im Schnittmodell am selben Gegenstand (Status: umgesetzt, Wirkung extern nur teilweise bestätigt).
- **Reaktionsshot relativ zu `head(name,f)`** statt fester Koordinate (CM-29 sicher, Blaus "Why?" 8,5 s).
- **Niedrige Kameras, die tragen:** Nickerchen seitlich auf Pfotenhöhe (FOV 72), Hold auf Rattenhöhe (FOV 82), Zahnhöhe am Tau (FOV 74) mit Fokus Kerbe → Auge. Wo ein dickes Objekt davor liegt (Tau), Pfotenhöhe vermeiden.
- **Tag→Abend ohne Pop:** `sunPath` im Hold (Sonne tiefer, Intensität 1 → 0,7) zwischen 22,9 und 27,2 s.
