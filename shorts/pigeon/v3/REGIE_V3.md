# Cher Ami V3 · Regieplan „Why He Opened a Bird Basket Under Fire“
Grundlage: `v3_auftrag/00_ZUERST_STORY.md` (Vorrang) + `START_HIER.md`. V2 bleibt unverändert (`pigeon_v2_1080.mp4`, Tag `pigeon-v2`, Frames `out_pigeon_v2`).
Story: `engine_v2/v2/stories/pigeon3.js` · Stimme `v3/voice.wav` (47,58 s) · Wortmarken `v3/words.json` · Zeitkurve `v3/warp.json`.

## Spannung (Skript-Regel, vor der Aufnahme festgelegt)
- **Hook 1**: He opened a basket of pigeons because his own army was shelling him. (gewählt)
- **Hook 2**: His own army was shelling him. So he reached for a pigeon.
- **Hook 3**: He tied a note to a pigeon while shells exploded all around him.
- **Gewählter Hook und Grund**: 1 verbindet die sichtbare Handlung (Korb öffnen) und den Widerspruch (eigene Armee) in einem Satz; 3 verrät das Mittel (Brief) zu früh.
- **Handlung**: Der Major reißt im Einschlagsfeuer einen Taubenkorb auf (0,0–2,4 s, Deckel schnellt neben der Linse hoch, Taube blickt auf).
- **Warum falsch**: Unter Beschuss öffnet man keinen Vogelkorb; Satz 2 macht die naheliegende Lösung unmöglich: eingeschlossen, eigene Artillerie trifft sie (Funk fehlt, Läufer kommen nicht durch: Bild Späher 7,0–9,9 s).
- **Zuschauerfrage**: Wie soll ein Vogel die eigenen Geschütze zum Schweigen bringen, und woher weiß er, wohin?
- **Hinweis wann**: 15,8–16,8 s Schild „RAMPONT“ mit Taubenzeichen an einem Schlag, Wart schaut in den Himmel (Hinweis ohne Auflösung); 19,2–22,9 s Position zuerst auf dem Zettel.
- **Bedrohung vor dem Ziel**: 27,0–30,9 s Treffer in Zeitlupe, das Bein mit der Kapsel hängt nur noch am Faden; 32,1–35,9 s „how would it know where to go?“ über endlosem Wald ohne Schlag im Bild.
- **Letzte Handlung antwortet**: Schild wiedererkannt (35,9 s), Wart nimmt den Zettel, Finger findet 276.4 (39,1 s), Offizier senkt den Arm, Leine fällt schlaff, kein Schuss (40,9–44,0 s); gleiche Korbperspektive wie am Anfang: Major zuckt, Deckel bleibt still (44,0–45,7 s); verbundene Taube in der Hand (45,7–47,7 s). Keine Moral, kein Schlusstext.
- **Mechanismus dieser Folge**: scheinbar falsches Werkzeug unter Zeitdruck (Taube statt Waffe/Funk). Keine erfundene Wendung; die entscheidende Botschaft ist laut Smithsonian nicht sicher zuzuordnen → „As the story goes“. Keine Behauptung „Schlag neben dem Hauptquartier“; Schild nennt nur den Ort Rampont (Schlag-Standort laut Überlieferung), „194“ entfällt (kein Kontext im Bild).

## Faktenformulierungen (gegenüber Entwurf geändert)
| Entwurf | Aufnahme | Grund |
|---|---|---|
| Their own gunners had lost track of them. | Then their own artillery started hitting them by mistake. | Kausalität „lost track“ ist zugespitzt; „by mistake“ beschreibt nur das Belegte. |
| The coordinates told them exactly who they were hitting. / The guns fell silent. | The message reached the gunners. And soon after, the guns fell silent. | Keine zusätzliche Kausalsicherheit (Auftrag): zeitliche Folge statt Ursache. |
| — | Tempo 1,0 statt 1,1 | 1,1 (38,6 s) wirkte künstlich schnell; Länge über Story-Pausen in vorhandenen Lücken (build_voice.py). |

## Schnittfolge und Zeitumbau
26 Einstellungen (Tabelle `v3/warp.json` → `report`). Jede Einstellung zeigt die erprobte V2-Handlung zur Story-Zeit g = W(v)
(gemeinsames Modul `timewarp.js`), Schnitte setzen die Zeit neu. Abweichende Raten außerhalb der Zeitlupe: Hook 0,58 (gedehnter
Deckel-Moment), Blick 1,32, Anflug 1,41 (zu prüfen in Bewegung, U3).

## Tiefe 0,5×-Perspektiven (BILDREGIE)
| ID | Zeit | Höhe | FOV | Vordergrund | Weg | Bildmitte |
|---|---|---|---|---|---|---|
| hook / Korb | 0,1–2,4 s | Korbrand +0,62 (≈ Augenhöhe der Tauben) | 80→78° | aufschnappender Deckel links | leichtes Heben, Blick in den Korb | Tauben, Major dahinter |
| scout / Spaeher | 7,0–9,9 s | Sockelhöhe Boden +0,25 | 76→72° | Laub, Boden | Stand, minimaler Vorschub | Späher am Hang |
| gun / Geschuetz | 10,8–12,3 s | Boden +0,3 | 84→80° | Sandsäcke, Erde | leichter Seitwärtszug | Rohr, Schild mit U.S. |
| rise / Start | 25,2–27,0 s | Korbrand −0,02 (aus dem Korb) | 86° | Korbwand | Blick folgt der Taube nach oben | Taube steigt am Major vorbei |
| land / Landung | 37,2–39,1 s | Boden +0,3 | 84→80° | Wand des Schlags | Neigung nach oben | Brett, Taube, Wart greift |

## Zeitlupe (Treffer, Abschnitt 4)
Schnitt ins parallele Profil 8 Frames vor dem Treffer (v815 → Treffer v823). Rate 28 % (6 Fr., Impuls) → 35 % (16 Fr., Bogenvorlauf)
→ 40 % (22 Fr., Kapsel und Bein getrennt) → Rampe 40 → 100 % (16 Fr.) → Echtzeit. Gleiche Kurve für Körper, Flügel, Bein,
Umgebung (eine Warp-Funktion); Verschluss 144° mit echten Unterbildern (engine.js SHUTTER), Ton und Untertitel in Echtzeit.

## Licht A/B (`v3/licht_AB.jpg`, Pick v40 / v410 / v1400, 540×960, Farbe + Graustufen)
- **A** (V2-Licht, Sonne Az 250°, 42° hoch, frontal): Major-Mantel gleichmäßig gelboliv, Gesicht flach, Kopf gegen den Himmel nur über die Tuschelinie getrennt.
- **B** (gewählt; Sonne kamerarelativ 150° von hinten-seitlich, 30° hoch, warmer Rand 4,6 + kühler Aufheller 2,1 zur Augenseite): warmer Saum an Kopf- und Helmkante (v410 rechts), Mantel satter Oliv, Tauben bläulicher/petrol; in Graustufen hebt sich der Major dunkler vom helleren Wald ab. Wart-Gesicht bei v1400 etwas dunkler, bleibt lesbar.
- Offen: Messing/Kapsel im Licht B nicht getrennt geprüft (ungeprüft).
