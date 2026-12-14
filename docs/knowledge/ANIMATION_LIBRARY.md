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
| Orbit um runde Objekte | Pisa | vermeiden | liest sich als Standbild → Kran/Höhenwechsel |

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

## Technik-Backlog (Lernregel 8: pro Folge mindestens eine neue, stilpassende Technik)
Aus SHORTS_REGIE §4/§8/§9 und offenen Punkten; beim Einsatz Status hier nachtragen.
- Sockelphysik (Kippen beim Beschleunigen, Nachrutschen, Einsinken in Flüssigkeit) – Wiedererkennung + Gewicht.
- Mechanische Brett-Elemente: Hebel dreht Zeit zurück, Zahnräder bewegen Landschaft, Straße fährt aus dem Brett, Haus klappt wie Pop-up-Buch.
- Schnittmodell/transparente Schicht für unsichtbare Kräfte (Druck, Wärme, Strömung). EINGESETZT Copper 44-49 s (FX.galvanic: deckend offen im Schnitt, Kontakt-Ring, Labels, Zeitraffer-Abtrag in 2 Stufen).
- Figur nutzt UI als Requisit (schiebt Erklärpfeil, Untertitel als Regenschutz, klettert auf Skala).
- Gegenlicht durch dünne Ränder (Flüssigkeit, Eis, Papier) als Hero-Moment.
- Farbdramaturgie über die Folge (golden/sunset-Beats) – Creator fragen.
- Sinkendes/kippendes Brett als Höhepunkt.
- Hand führt Requisiten nacheinander auf dieselbe Stelle (Wort-synchron, je ein Schub) – ChatGPT Copper Nr. 4, offen.
- Schlacht als EIN Muster lesen: eine Linie, eine Lücke, ein Schiff fährt hindurch (1-1,5 s) – ChatGPT Copper Nr. 5, offen.
- Wandernder Glanzreflex über ein Material auf dem Schlüsselwort (Sprite additiv, Spitze auf dem Wort) – EINGESETZT Copper 1,3-2,1 s.
