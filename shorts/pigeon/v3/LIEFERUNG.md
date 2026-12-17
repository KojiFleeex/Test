# Cher Ami V3 · Lieferung nach START_HIER §6 (2026-12-17)
Keine Selbstabnahme. X1 (ChatGPT) und X2 (Creator) offen. V2 (`pigeon_v2_1080.mp4`, Tag `pigeon-v2`) unverändert.

| Punkt | Datei | Stand |
|---|---|---|
| Vollständiger Export | `pigeon_v3_1080.mp4` (1080×1920, 30 fps, 47,7 s, BT.709 getaggt), ohne Untertitel `pigeon_v3_nocap.mp4` | gerendert, am Bild geprüft |
| Review-Kopie 720p mit Ton | `qa/pigeon_v3_review_720p.mp4` (9,7 MB) | erzeugt |
| Story zuerst | `voice_v3.txt`, `words.json`, `REGIE_V3.md` (Spannung: 3 Hooks, 6 Felder, Faktenformulierung) | erledigt |
| Vorher/Nachher-Proben V2 ↔ V3 | `qa/probes/p1_korb_abfluege.mp4`, `p2_treffer.mp4`, `p3_landung_stille.mp4` (+ `_vergleich.jpg`, `_v3_12fps.jpg`) | erzeugt, Bögen angesehen |
| Cast-Vergleich alt/neu mit IDs | `cast_v2_v3.jpg` (Farbe + Graustufen) | geprüft; Funker/Bediener noch ähnlich |
| 4 tiefe Shots dokumentiert | 5 Stück: `qa/low/tiefe_shots.jpg`, Einträge in `qa_plan_v3.json low_shots` und im Bildcheck-Protokoll | aus dem MP4 belegt |
| RGB ↔ MP4 | `qa/rgb_vs_mp4.jpg` + `.md` (15,0 / 19,5 / 25,65 / 30,1 / 39,85 / 46,3 s): 1–2 Stufen dunkler, Sättigung gleich | geprüft |
| Farbe gegen Referenzen | `farb_referenzen.jpg` (Dazzle V6b, Dazzle Mütze, Eiffel Lupe): V3 dunkler/erdiger | Mangel dokumentiert |
| Licht A/B + Graustufen | `licht_AB.jpg` (B gewählt) | geprüft |
| Verschluss 90° ↔ 144°, ohne / DOF / final | `shutter_90_144.jpg` (v838: beide glatt, 144° etwas weicher am Flügel), `fx_vergleich.jpg` | geprüft |
| Bildcheck des Auftrags | `pigeon_v3_1080_Bildcheck_79f77d52a83a_b9f5047c.json/.html`, `--check` Exit 0 | Nachweise eingetragen |
| Ursachenanalyse | `URSACHEN.md` (11 Abweichungen, Status C/R/P/A getrennt, Fresh-Episode-Test) | erledigt |
| Beobachtungen pro Szene | `BEOBACHTUNGEN.md` (alle 42 Bögen selbst geöffnet) | erledigt |

## Geänderte gemeinsame Dateien und ihr Test
| Datei | Änderung | Test |
|---|---|---|
| `engine_v2/v2/engine.js` | Verschluss 144°, `maxN 24`, `minN 4` [CM-44/51]; Gesichtssperre setzen | `fix_shutter_minN_v560.jpg`, `shutter_90_144.jpg`, Regressionslauf (unten) |
| `engine_v2/v2/stick3d.js` | `spec.width` [CM-47]; Gesicht/Kopf an Bildmitte [CM-51] | Cast-Blatt; Export 18–19 s |
| `engine_v2/v2/timewarp.js` (neu) | eine Zeitkurve für Welt + Cast [CM-45] | `warp.json` Raten, Bogen hit |
| `engine_v2/v2/camera.js` | `camShots` Catmull-Rom [CM-46] | camcheck: Geschwindigkeitssprünge nur noch am Treffer F821–827 |
| `engine_v2/v2/pigeoncast.js` | Silhouetten/Kit, `LOOKS_V2`, `makeCastMember` | `cast_v2_v3.jpg` |
| `engine_v2/dump_warp.mjs` (neu) | Zeitkurve für Ton/QA exportieren | `warp.json` |
| `templates/scripts/regie_qa.py` | `mux` mit BT.709-Tags, Farbangaben-, 0,5×- und Spannungs-Prüfung [CM-48/49/50] | Fresh-Episode-Test (URSACHEN); `check` an V3 meldete ABWEICHUNG bis zum Beleg, danach ok |
| `templates/regie/REGIE_TEMPLATE.md`, `qa_plan_template.json` | Abschnitt Spannung, `low_shots` | `gate` meldet leere Felder |
| `STYLE_BIBLE.md`, `MASTER_PROMPT.md`, `SKILL.md`, `docs/SHORTS_REGIE.md` | Spannungsregel statt „You see,“-Formel [CM-50] | Textprüfung |
| `docs/knowledge/COMMON_MISTAKES.md` | CM-44 … CM-51 | — |

**Regression** (`regie_qa.py regress`, `qa/regress.log`, Bild `docs/knowledge/refs/_regress/regress.jpg`): 11 Referenzszenen, 7 unverändert
(u. a. alle Eiffel- und Copper-Bruch-Szenen), 4 verändert. `copper_v2_bohrmakro` Differenz 2,19 nur an Kanten bewegter Späne (passt
zum neuen Verschluss). Die drei Dazzle-Szenen (10,9–28,1) sind global dunkler/blauer; seit dem Referenzdatum 2026-12-15 gibt es die
Commits Dazzle V7/V7b („Ortsfarben, Fensterlicht“). *Vermutung:* Ursache ist die Dazzle-Story, nicht die V3-Module. Nicht per
Gegenrender belegt. Keine Referenz mit `--accept` übernommen: die Entscheidung bleibt beim Creator.

## Schlimmste verbleibende Szene
**Treffer und Weiterflug 27,3–34,0 s:** Der hochgeklappte Flügel liest sich als weiße „Wurst“ mit dunkler Spitze über und unter dem Körper (gleich in V2, also Modellproblem des Flügels). Der Einschlag selbst ist nicht als Explosion erkennbar, bei F826 gibt es einen Ruck.
Danach: Hook 0–2,4 s (Deckel und Einschlag nicht im Bild, also sind Story-Beat 1 und das Ende-Echo „Deckel still“ nicht sichtbar). Weitere offene Punkte: Kapsel schwebt 23,3–23,7 s, Scout 7,0–7,4 s grün verdeckt, Gesamtbild dunkler als die Referenzen.

## Ungeprüft
U1 Ton hören (viele SFX-Spitzen über Stimme −6 dB laut `sound3.py`) · U2 Lippen/Ton synchron in Echtzeit · U3 Bewegungsfluss zwischen Abtastbildern · U4 Wirkung/Spannung · U5 Handy-Farbe · Zeitraffer-Raten Hook 0,58 / eye 1,32 / home 1,41 nicht in Echtzeit beurteilt.
