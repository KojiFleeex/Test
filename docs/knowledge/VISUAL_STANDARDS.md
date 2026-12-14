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
| Glas | opacity ≤ .12, envMapIntensity ≤ .25, kein clearcoat; Inhalt kräftig + emissive | Molasses [CM-16] |
| Gold (Rahmen) | metalness .55 + clearcoat (nicht 1 → spiegelt dunkel) | Big Ben v6 |
| Metall im Gegenlicht | metalness 0 + leichtes Emissive (sonst schwarz) | Molasses |
| Münze/Messing | metal .7, rough .22; `envToMetals` mit Szene-Env | Big Ben, reflect.js |
| Mahagoni-Tisch | feine Streifen (repeat 2,4 × 13), nicht zu satt | Big Ben v6 |
| Ziegel | Textur + Bump, variierende Steine, Fensterrahmen mit Sims/Sturz | buildings1919.js |

## Figuren
- Bohnenkopf-Spielfiguren (`stick3d.js` v10), EIN Farbakzent pro Rolle, Sockel mit Kontaktschatten (Radial-Alpha).
- Lesbarkeit: Kopf ≥ 10 % Bildhöhe in ≥ 60 % der Laufzeit, Mützen höher (Brauen sichtbar), 3/4 zur Kamera, Gruppen ≥ 3-4 Figuren
  auf Augenhöhe in Dialogen. Rolle über Silhouette/Requisit (SHORTS_REGIE §8). Mimik-Werte: ANIMATION_LIBRARY.

## Gebäude und Set
- `buildings1919.js`: Mietshausreihen mit Ziegel + Bump, Fenster mit Sims/Sturz, Gesims, Feuertreppen, Läden mit Markise; pro
  Material gemerged (schnell). `floors`-Option hält Sichtachsen frei.
- `clock.js` `roomDressing`: Vertäfelung, Rohre, Regale, Werkzeugwand, Bodenkram – Vorbild für "kein leerer Hintergrund".
- Detail entlang der Kamerawege, drei Detailstufen (SHORTS_REGIE §7); keine sichtbare Asset-Wiederholung.

## Perspektive und Komposition
- FOV-Tabelle SHORTS_REGIE §5. Bewährt: Figuren-CUs vFOV 45-55 nah statt Tele; Ultraweitwinkel ~100 in Kniehöhe.
- 9:16: bei fov 30 nur ~17° horizontal → Figurengruppen eng (≤ 3,5 m bei 17 m Abstand); Platzierung per NDC prüfen.
- 5 Ebenen (Vordergrund unscharf → Motiv → Interaktion → Umgebung → Ferne); Vordergrund nicht als angeschnittener Klumpen.
- Totale des Bretts: Blickrichtung fast frontal (az 12-25°), Abstand = halbe Breite / 0,205 bei fov 40.
- Untertitel: Segoe UI Black, H × .05, Kontur fs × .12, auf ~71 % Höhe, bleiben bis zum nächsten Wort; Gesicht/Ursache frei halten.

- **Intakt → Veränderung → Reaktion** (ChatGPT-Review Copper, allgemein): erst das unbeschädigte Objekt (oder ein intaktes Gegenstück im
  selben Bild), dann dieselbe Veränderung am SELBEN Objekt, dann die Reaktion der Figur. Beweisstück neben dem Gesicht in 3/4, ≥ 0,7 s
  scharf (Fokusband Gesicht + Objekt gemeinsam), außerhalb der Untertitelzone. Beispiel: Copper 33-36 s Bolzen.
- **Schnittmodelle** öffnen im Schnitt, nicht durch eine gleitende/halbtransparente Platte; Kontaktstelle mit ruhigem Ring (kein Blitz),
  zwei Labels mit Führungslinie direkt an den Materialien (Copper 44-49 s).

## Referenzszenen (beste eigene Szenen, mit Parametern)
Gesichert mit `regie_qa.py refshot` → `docs/knowledge/refs/<id>.jpg` + `<id>.json` (Kamera, Licht, DOF, Material der größten
Flächen, Story-/Engine-Hash). Neue Produktionen damit vergleichen: `regie_qa.py refcompare`; Regressionsschutz: `regie_qa.py regress`.
Eine Szene kommt hierher, wenn Creator oder ChatGPT sie ausdrücklich gelobt haben oder sie im Vorher/Nachher klar gewonnen hat.
<!-- AUTO:refs (von regie_qa.py refshot gepflegt) -->
| ID | Bild | Folge / Zeit | Tags | Warum gut | Kamera (fov, Fokus) | Licht | Hauptmaterial |
|---|---|---|---|---|---|---|---|
| copper_bolzen_vorher_nachher | `refs/copper_bolzen_vorher_nachher.jpg` | copper 34,9 s F1047 | figur, beweis, material, closeup | Phase 5 Vorher/Nachher-Gewinn: rostiger Bolzen neben dem Gesicht, intakter Nachbar vorher im Bild (qa/patch_r_bolzen) | fov 42, Fokus 3.003 | day sunEl 32 exp 1 | copperPlates 45 %: MeshStandardMaterial #ffffff r0.28 m0.85 |
| copper_plankenbruch | `refs/copper_plankenbruch.jpg` | copper 15,0 s F450 | figur, bruch, holz, requisit, closeup | ChatGPT-Review: stärkste Szene 14,8-15,7 s, Zimmermann zeigt das zerfressene Brett, das in der Hand bricht | fov 42.622, Fokus 4.302 | day sunEl 32 exp 1 | terrain 28 %: MeshStandardMaterial #ffffff r0.9 m0 |
<!-- /AUTO -->
