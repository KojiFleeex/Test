# ENGINE_AUDIT · kritische Prüfung der BLOKY-Engine (2026-12-16)

Prüfgegenstand: `templates/engine_v2/v2/*` (18 000 Zeilen), Figuren `stick3d.js` (v11, Standard bis Dazzle V7b) und `charv2.js` (V2, bisher ohne Abnahme).
Methode: Code gelesen, Referenz-Tests gerendert (Blicktest, Erreichbarkeitsprobe, Kamera-Projektion), Torte-Test A/B. Keine Noten.

## 1 · Befunde (Ist-Zustand vor dem Test)
| Bereich | Befund | Folge |
|---|---|---|
| Figur Kopf/Gesicht (`stick3d`) | Gesicht = Einzelflächen (Ringaugen, Mund-Meshes) auf der Kugel, feste Augenrotation ±0,32, Braue = ein Quader pro Seite | im Profil schweben/kippen Züge, Brauen nur als Winkel, Gaze nur als Pupillenversatz im Ring |
| Figur Kopf/Gesicht (`charv2`) | **Zeichenebene** (Canvas auf Vorderschale, folgt der Kopfform), Ausdrücke 26, Lider, Braue getrennt je Seite, Blickziel im Raum, Blinzeln gesteuert | deckt die Wunschliste der Startdatei weitgehend ab; **Augen schwarze Ovale mit Mini-Glanz: Blick schlecht lesbar** |
| Hände | Kugel + Daumen, Griff nur „Hand an Seitenpunkt des Objekts" | kein Fingerspiel, kein Greifen an definierten Punkten, Handfläche zeigt nirgends hin |
| Lippen | gestufte Mundformen aus Pegel (stick3d) / nur Ausdruck (charv2) | Silben nicht an echte Tonspur gebunden |
| Kleidung | Lathe-Hüllen, Hut-/Krawattennachlauf | keine Schürze, keine Bänder mit eigener Verzögerung |
| Kamera | `camTrack` (Keys, Burst, Drift) seit Copper V2 | Schnitte nur als `cut`-Key mit Standdrift; **Fokus** nur per story-eigenem `dofAt`; kein Hilfsmittel für Blickkopplung |
| Materialien | pro Folge neu geschrieben (Rumpf, Wasser, Kupfer) | **kein gemeinsames Material-Set** für Creme, Holz, Papier, Stoff |
| Welt | Folgenmodule (`dazzleworld` …) | kein wiederverwendbarer Innenraum |
| Prüfwerkzeuge | `regie_qa.py`, `camcheck.cjs`, `stills.cjs` | **keine Projektions- und Erreichbarkeitsprobe**; Layout wurde bisher per Render geraten |

## 2 · Was dieser Test geändert hat (alles opt-in, ältere Folgen unverändert)
| Änderung | Datei | Beleg |
|---|---|---|
| Augenstil `face.eyes: "white"`: weißer Augapfel, schwarze Kontur, wandernde Pupille mit Glanz, Lid/Squeeze/Low wie bisher | `charv2.js` `eyeWhite` | `qa/blicktest_augen_weiss.jpg`: Pupillen folgen Ziel rechts/links/oben/Kamera; Torte B 5,1 s: Maras Blick zu Tobi lesbar |
| Brauen: `inner` / `outer` je Seite (Höhe der Enden einzeln) | `charv2.js` `brow` | Ausdrücke weiter über `rot`/`curve`; neue Felder für Sorge/Skepsis einzeln nutzbar |
| **Silben**: `C.say([[t, "ah"/"oh"/"ee"/"mm"/"rest", dur]])` überschreibt Mundöffnung/-form 2 Frames weich | `charv2.js` `say`/`visemeAt` | Torte 3,0-4,4 s: Mund bewegt sich mit der Tonspur |
| Lippenzeiten **aus der echten Tonspur** (Hüllkurve = Öffnung, Spektralschwerpunkt = Vokalform) | `audio/build_audio.py` → `torte_lips.js` | gilt für jede Sprecherspur |
| **Finger** (`hands: "fingers"`): 4 Kapseln, `handPose(seite, t) → {spread, curl, face}`; Handfläche dreht sich um den Unterarm zum Zielpunkt | `charv2.js` | Torte B 0,27-0,8 s: Hand greift Halm; 5,6 s: Hand mit gespreizten Fingern vor Tobis Augen |
| **Greifen an beliebigem Punkt**: Hand-Spezifikation `{ w: fn }` + Erreichbarkeitsprobe | Story + `probe_reach.cjs` | Lücke Hand–Griffpunkt 0,00-0,04 (max. 0,25 beim schnellen Nachgreifen) |
| **Schürze** mit Latz, Rand, Fleck (Rückblende-Anker) und Bändern mit eigener Verzögerung | `charv2.js` `outfit.apron` | Torte: Fleck auf Tobis Schürze von Frame 0 |
| Blickhöhe wird von der **Augenlinie** gemessen (nicht vom Kopfursprung am Kinn) | `charv2.js` | Gaze-Probe |
| `bakery.js`: **Creme** (Rauigkeit 0,45, Sheen, Dellenfeld mit Rand, bis 8 Dellen, Normalen analytisch), **Holz** (Honig, Maserung, Rauigkeitskarte), **Papierhalm**, **Stoff** (Gewebe-Bump), Torte, Halm + Creme-Kragen, Spritzbeutel + Tropfen, Becher, Tisch, **Raum** (Fenster mit echter Sonnenöffnung, Tür, Regal, Kupfertöpfe), `neutralize()` (Tonmaterial-Vergleich) | `bakery.js` | Torte-Frames, `qa/neutral_vs_licht` |
| Tools: `probe_torte.cjs` (Projektion in NDC), `probe_reach.cjs` (Greifabstand), `probe_gaze.cjs`, `probe_head.cjs` | `templates/engine_v2` | haben das Layoutproblem (Hochformat) in Minuten gezeigt |

## 3 · Was nicht geklärt oder nicht gebaut ist (Backlog, ehrlich)
1. **Brauen/Augen nur Canvas**: Lider heben sich nicht über die Kopfform. Bei 3/4-Ansicht keine eigene Verkürzung des fernen Auges (Planarprojektion). Profil nicht getestet.
2. Hände sind **schwarz wie die Glieder** und groß im Makro; Handschuh-/Hautmaterial offen. Kein Loslass-Gegenspannen (Auftrag Hände), Griff = Kugel plus Finger ohne Fingerkontakt am Halm.
3. **Schnittkante** der Torte (Schwamm im Querschnitt) nicht gebaut; nur ungleiche Böden und Dellen. Das Schnittmodell der 32-39-s-Szene steht aus.
4. Tür-Lichtstreifen, Tablett vor der Linse, Becher-Schwappen (Kamera/Effekt-Tabelle) nicht umgesetzt; Cup nur gepflanzt.
5. Sonne wirkt im Raum mild; Fenster-Kühl gegen Raum-Warm nur angedeutet. Lichtfeinschliff ausdrücklich nach Auftrag erst nach Kamerawahl.
6. Kein Tiefenschärfe-Halo-/Kantentest der Goldkante, kein Bewegungsunschärfe-Ausschluss für Gesichter (mbAt 0,35 global).
7. `charv2` bleibt formal **ohne Creator-Abnahme**; dieser Test ist die Vorlage für die Abnahme. Der Wechsel von `stick3d` auf `charv2` ist Creator-Entscheidung.
8. Ton: provisorische Stimmen (VoiceStudio lokal), keine Musik, keine Raumatmosphäre (Creator-Vorliebe). Nicht gehört.
9. Regeln aus einem einzelnen Messwert wurden **nicht** abgeleitet (Auftrag Punkt 5).
