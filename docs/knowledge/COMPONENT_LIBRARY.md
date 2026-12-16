# COMPONENT_LIBRARY.md
Wiederverwendbare technische Komponenten mit Eigenschaften und Einsatz. Volle API-Details: SKILL.md "Modules" und Dateikopf.
Pfade: Module `templates/engine_v2/v2/`, Werkzeuge `templates/scripts/` (unter `.claude/skills/cartoon-3d-short/`).
Status: **stabil** · **Story-lokal → OFFEN** (Lernregel 3: in ein Modul überführen) · **Fallstudie** (nur lesen).
Nach jeder Änderung an einem Modul dieser Liste: `regie_qa.py regress` (Referenzszenen dürfen sich nicht ungewollt ändern).

## Kern
| Komponente | Zweck | Wichtigste API / Eigenschaften | Fallen |
|---|---|---|---|
| `engine.js` | Renderer + Szene + Look + Post + Story | `createEngine(canvas, story, {w,h})` → `{renderFrame, story}`; Hooks `timeAt`, `afterLook`, `S.post`; `ctx.overlay` (nach Post) | Story-Objekt `story` nur für Proben |
| `post.js` | AO → DOF → Motion Blur → God Rays/Bloom → Tonemap → Grade → Vignette | `makePost`, `post.update({focus,range,bokeh,prevVP,mb})`; CoC-Uniforms pro Frame, Schärfezone smoothstep(.4R,R) | range ≥ 3×near |
| `look.js` | Himmel, Sonne mit VSM, IBL, Nebel, Presets | `new Look(r,'day')`, `apply`, `update(cam,focus,radius,t)`, `mat()` | Env nur bei Preset-Wechsel backen |
| `camera.js` | Kamerasprache (hold/move/flyThrough/drone/follow/orbit/whipPan/crane/dollyZoom/sequence) | `camTrack(keys,{end})` + `camS` + `burstEase` (Standard-Keykamera seit Copper V2, Keys `[f, S|fn, ease, burstY, noCreep]`), `sequence(keys)`, `applyCam`, `vpAt`, `auditRig` | outExpo-Sprung im 1. Frame; `camTrack` (ice.js) noch nicht hier |

## Welt
| Komponente | Zweck | API | Einsatz |
|---|---|---|---|
| `tabletop.js` | Diorama-Sockel, Schürze mit Erdschichten, Goldrahmen, Puppenhaus, Penny | `buildTabletop({outdoor,frame})`, `ornateFrame`, `dollhouse`, `tiltShift`, `pennyDrop` | jede Folge |
| `outdoor.js` | Gartentisch draußen, Rasen, Bäume, Zaun, Bergschichten | `buildOutdoor(scene, look, {bounds, tableY, table, avoid})`, `outdoorLook(L)` | Standard seit Molasses v2; `table` setzen [CM-06] |
| `terrain.js` | Hügel, Wege, Biome, Gras, Bäume, Felder, Bergkämme | `makeTerrain`, `scatterGrass/Trees/Rocks`, `makeRidges` | Gras nur im Blickkorridor |
| `buildings1919.js` | detaillierte Stadtgebäude 1900-1920 | `houseRow`, `warehouse`, `shed`, `firehouse`, `courthouse`, `tankSkin({wordU})` | gemerged, schnell |
| `streetlife1919.js` | Pflaster-Shader, Verkehr, Fahnen, Rauch, Vögel, Passanten | `applyGround`, `buildStreetLife(...)`, `LIFE.update(f,T,…,{f})` | vor buildTabletop |
| `props.js` / `city.js` / `clock.js` | Assets (Mauern, Turm, Loks, Wagen, Kisten …), Stadt/Brücke, Uhrturm + Uhrwerk + Raum | siehe SKILL.md | `campanile({color})` bricht den Turm |
| `sunfx.js` / `reflect.js` | sichtbare Sonne/Glare/Rim; planare Spiegelung, nasser Boden, Szene-Env für Metalle | `addSunFlare`, `RimLight`, `PlanarReflection`, `wetGround`, `studioEnv(renderer)` (gemaltes Metall-Env, Copper V2), `glossBand(mat).set(dir,off,pt,k)` (weiches Glanzband), `sceneEnv/envToMetals` | Godrays mit `FL.near` skalieren |
| `fx.js` | Schnee, Feuerwerk, Schwarm, Blitz, Wasser, Label | `.userData.update` | Labels → `ctx.overlay` |

## Figuren und Requisiten
| Komponente | Zweck | API | Status |
|---|---|---|---|
| `stick3d.js` v10 | unsere Bohnenkopf-Spielfiguren | `StickPuppet` (Puppet-API), `faces`, `beats`, `faceCam`, `lookCam`, 22 Emotionen, ~50 Aktionen | stabil, Standard |
|  | ↳ Lider (Dazzle V7b) | volles Lid (≥ 95 %) zeichnet nur den Lidstrich, keine Lidscheibe; Lidscheiben heißen `lidSkin` (Story kann Material tauschen). OFFEN: halbe Lider auf bemalten Köpfen heben sich als Scheibe ab (Dazzle: eigenes Material ×0,88) | |
| `charv2.js` | Figurensystem V2 (opt-in): 5 Körpertypen, organische Bohnenköpfe, 2D-Gesicht als Canvas-Textur, Kleidung (Lathe + Kragen/Knöpfe/Taschen/Gürtel), IK-Gliedmaßen, Hut-/Krawatten-Nachlauf | `new CharV2({type, personality, outfit, hat, tie})`, `.key/.face/.look/.grab/.update(t,cam)`, `phases()`, `BODY_TYPES`, `EXPRESSIONS`, `POSES`, `PERSONALITY`, `TIMING` | neu, Abnahme offen; Test `stories/chartest_v2.js`, Bogen `scripts/charsheet.py` |
| `charprops.js` | Handrequisiten + Fäden + Tropfen | `makeProps(scene).get(name)`, `strands`, `blobs`, `atHand` | stabil |
| `cast3d/char3d/facet3d/rig2d` | ältere Figurenstile | Puppet-API | nur auf Wunsch |
| `icecast/icefx/iceworld.js` | Themen-Module der Ice-Folge | `makeIceCast`, `iceBlock`, `buildIceWorld` | Muster für Themen-Module |

## Story-lokale Lösungen (OFFEN: verallgemeinern)
| Lösung | Wo | Ziel-Modul | Warum |
|---|---|---|---|
| Malmaske-Extras `ex.prev` (nur frischer Rand glänzt), `ex.drips`, `ex.clean` (Stelle sauberwischen + übermalen) | dazzleworld.js `paintMask.draw` | `paint.js` (neu) | jede Folge mit Farbe/Anstrich |
| Loop-Wipe 2 Durchgänge (HUD-Canvas, Stiel im Frame-0-Winkel) | stories/dazzle.js `WIPE` | `fx.js` `loopWipe(opts)` | jede Folge mit Requisit im Hook |
| Helden-Tropfen (clearcoat + drehender Glanz-Sprite) | dazzlecast.js `hdrops` | `fx.js` `heroDrops` | Zeitlupen-Momente |
| ~~`camTrack`~~ ERLEDIGT Copper-Abschluss: `camera.js` `camTrack` (pixelgleich, copper.js nutzt es) | – | `camera.js` | [CM-07]; ältere Stories behalten ihre Kopie (abgeschlossen, nicht anfassen) |
| ~~`burst`-Ease~~ ERLEDIGT: `camera.js` `burstEase` (Key-Ease `"burst"`) | – | `camera.js` | [CM-07] |
| Pop mit Untergrenze 1e-4 | ice.js | gemeinsamer Helfer (`fx.js` `popScale`) | [CM-17] |
| ~~Kupfer-Studio-Env + Glanzband~~ ERLEDIGT: `reflect.js` `studioEnv`, `glossBand` (Beleg: Copper-Regressionsframes pixelgleich, `?glosstest=1` auf der Hose) · OFFEN bleibt die Plattenkante (Lichtkante je Platte) in `copperworld.js plateMat` | copperworld.js | Material-Preset | Plattenmuster ist rumpfspezifisch |
| ~~`noCreep`-Flag~~ ERLEDIGT: 5. Key-Element in `camera.js camTrack` | – | `camera.js` | [CM-28] |
| Label-`fit`-Pass (≤ 82 % Breite, Ränder) | molasses.js | `fx.js` `label` | [CM-05] |
| `dofAt`-Wrapper (Kopf der größten Figur, Rack-Einrasten) | molasses.js | `post.js`/Story-Helfer | [CM-12] |
| Zeit-Remap `SF/WF` (Zeitlupe, Freeze, Rewind); 2. Vorkommen Dazzle V3 `sceneF`/`SLOW` (Tabelle aus Raten, Welt+Figuren in Szenenzeit, Kamera echt) | molasses.js, dazzle_layout.js | eigener Helfer `timewarp.js` (rates → table, inverse) | wiederverwendbar, jetzt zweimal gebaut |
| Zebra-Streifen-Shader (`zebraMat`, `zStripe`, Vertex-Attribute `zs`/`zw`) + Galopp `gallop(t, ph, k, hz)` | dazzleworld.js | `fx.js`/Tier-Modul | jedes gestreifte/gemusterte Tier ohne UV-Naht |
| Rumpf-Material V3: Plattenstöße versetzt, Nietreihen, Dellen (bumpMap), Rauheitskarte mit nassem Glanz frischer Felder, Pinselspuren in Strichrichtung | dazzleworld.js `paintMask` | `materials.js` `hullPlates` | ChatGPT V2: „flach, ohne Textur“ – allgemein für Metallrümpfe |
| Wasser V4: Dünung (Vertex) + Pixel-Riffel in 2 Größen biegen die Normale (Spiegelung bricht über `planarMaterial` distort), tief/flach-Flecken, Schaum an der Rumpf-Wasserlinie (Rechteck-SDF) und um ein Objekt (`uTorp`), Schalter `uWQ` für Vorher/Nachher | dazzleworld.js `buildWater` | `fx.js`/`water.js` | jedes Wasser im Diorama (ChatGPT V3: „getönte Glasplatte“) |
| gemalte Himmelskulisse (Zylinder BackSide) | molasses.js | `tabletop.js` Option | Tiefe in Straßen-Shots |

- Copper `copperfx.js` FX.bolt: Bolzen-Beweis mit intaktem Nachbarn (`userData.intact`, `intactLocal`), ganzer Bolzen gleitet entlang der
  Normalen heraus, Halt über `set(f,{hand, up})` mit Griff am intakten Schaft. OFFEN: als generisches „Beweisstück intakt/beschädigt“-Modul.
- Copper FX.galvanic: deckendes Schnittmodell, Kontakt-Ring, Labels (Canvas, depthWrite) mit Führungslinien, Abtrag in 2 Zeitraffer-Stufen.
- ERLEDIGT (Copper-Thumbnail): `v2/thumb.js` (`thumbVariant`, `thumbLight`, `thumbDof`) + `templates/scripts/thumb_build.py` (Render, Text, Feed-Vergleich Farbe/Grau, `--reuse` für Textänderungen ohne Render). Story liefert `export const THUMBS = { _base, A, B, C }` + `?tn=`-Zweig (Kamera, Prop-Skalierung/-Details, Gesicht über `makeCopperCast({ tn })`). `?thumb=x,…` bleibt als Ad-hoc-Kamera.
| Lupen-Einsatz (HUD) mit Linie zum Messpunkt, eigener großer Punkt, Übergabe an das echte Instrument | eiffel.js `HUD` | `fx.js`/neues `hud.js` `hudInset(tex, target)` | wiederverwendbar für jede Messgröße (Thermometer, Waage, Uhr) |
| Gestrichelte Neutrallinie als Sprite am Objekt | eiffel.js `DSH` | `fx.js` `dashLine` | Vorher-Referenz für kleine Verformungen |
## Werkzeuge (`templates/scripts/`, `templates/engine_v2/`)
| Werkzeug | Zweck |
|---|---|
| `regie_qa.py` | init, briefing, stills/sheet/cards/render/probe/compare, check (final+review+camcheck+dense), reviewpack, patch, gate; Lernsystem: kb, refshot, refcompare, regress, learn, analytics |
| `dsp.read_wav_at` / `dsp.soften_cuts` (`templates/audio/dsp.py`) | jede Mix-Quelle auf SR resamplen [CM-30]; harte Wortenden eines Klons gezielt mit 35-ms-Fade glätten (`only=[(t0,t1)]`) [CM-31] |
| `regie_qa.py` Sprachprüfung (in `final`, `reviewpack` → `review/SPRACHPRUEFUNG.md`) | Stimme decodiert, Zeitmaßstab Export/Stimme per Hüllkurve, 5 Stichwörter + letztes Wort per faster-whisper (`asr_model`), Hinweiszeile harte Wortenden; `gate review/final` blockt bei ABWEICHUNG |
| `regie_qa.py ndc` | NDC-Lage von Weltpunkten für eine Kamera (9:16), Endbild/Komposition ohne Render rechnen [CM-05] |
| `regie_qa.py lint` | meldet Code hinter `//` auf derselben Zeile (still auskommentiert, `node --check` blind) [CM-18] |
| `seq.cjs` Fail-fast | Seitenfehler vor `__ready` (Syntax/Modul) bricht sofort ab statt 10 min Timeout [CM-18] |
| `camcheck.cjs` | Kamera-Mathematik per GPU-Probe (Sprünge, Clipping, In-Objekt, Fokus), 15 s pro Short |
| `stills.cjs` / `seq.cjs` | Einzelframes / Bereiche aus dem echten Renderer |
| `blur_probe.cjs` + `blur_report.py` | Kopf-Schärfe pro Frame |
| `short_qa.py`, `motion_profile.py`, `lookcheck.py` | Messhilfen (leere Frames, Bewegung, Belichtung) – keine Abnahme |
| `shorts/molasses/sfxlib.py` + `sfx_dl/raw/` | Geräusch-Reinigung + Bibliothek (Fallstudie: nur lesen) |
| `shorts/bigben/captions.py`, `cut_gaps.py` | wortweise Untertitel, Pausen kürzen |

## Nächste Generation (2026-12-16)
| Komponente | Zweck | API | Status |
|---|---|---|---|
| `bakery.js` | Creme/Holz/Papier/Stoff-Material, Torte mit Dellenfeld, Halm + Kragen, Beutel, Becher, Tisch, Raum, `neutralize()` | `creamMat`, `setDents`, `buildCake`, `makeStraw`, `makeCollar`, `makePipingBag`, `makeCup`, `buildTable`, `buildCounter`, `buildRoom`, `neutralize` | Story-Test, Materialien OFFEN: in `materials.js` trennen |
| `charv2.js` Erweiterungen | `face.eyes:"white"`, Brauen `inner/outer`, `say()` Silben, `hands:"fingers"` + `handPose`, `outfit.apron`, Blick von der Augenlinie | siehe ENGINE_AUDIT | opt-in; Abnahme durch Creator offen |
| `stories/torte.js` | Beispiel: reine Greifziele per `{w: fn}`, Reaktionsketten, Kameras A/B, Fokus `FOC`, `?cam=A|B`, `?mat=neutral` | | Fallstudie |
| `stories/gazetest.js` | Blickrichtungstest (Ziel rechts/links/oben/Kamera) | `?eyes=white` | Prüfwerkzeug |
| `audio/build_audio.py`, `audio/mix_sfx.py` (`shorts/bloky_next/audio`) | Sprecherspuren platzieren, Lippen aus der Tonspur, Ereignis-SFX, ducken | | Vorlage |
| `probe_torte.cjs`, `probe_reach.cjs`, `probe_gaze.cjs`, `probe_head.cjs` | NDC-Projektion, Greifabstand, Blickwinkel, Augenlinie | `node probe_x.cjs "frames" "story=..."` | Werkzeug (Story-spezifisch via `story.debug`) |


## Cats (2026-12-16, episodenspezifisch, OFFEN: verallgemeinern)
- `engine_v2/v2/catsworld.js` (Quai, Segelschiff, aufklappbarer Hold mit Platte/Dach, Zugtau `W.tow.set/notch`, Hold-Tau mit Fasern, Keks-Pfad, Fluss + Amethyst, Splashes), `v2/catscast.js` (Katzen/Ratten/Matrosen auf Sockeln, Sänfte, `ropeHands`, `where/head`), `v2/stories/cats.js` + `cats_layout.js` + `cats_keys.js` (gen_keys.py). Fallen: Weltmaße als `W.anchors.barrelR/H` an den Cast, `holdRope`-Anker vorn am Coil, Hold-Platte/Dach für hohe Kameras ausblenden, Querbalken entfernt.
- `engine_v2/where_dump.cjs <story> <namen> <frames>`: lebende Weltpositionen der Figuren (nicht die analytische `where`). Story-Override `?cam=px,py,pz,lx,ly,lz,fov` zum schnellen Probeblick (cats.js; für neue Stories übernehmen).
- Zweites `RimLight` (warm, `#ffd2a0`) für Fellkontur: Hook/Ende, bei dunklem Fell verstärken.
