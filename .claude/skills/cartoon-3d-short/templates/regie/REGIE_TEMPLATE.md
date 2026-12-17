# REGIE – <Folge> (finaler Produktionsplan, Phase 2)
Regeln: `docs/SHORTS_REGIE.md` (Teil I). Alle Zeiten = Zeit im fertigen Video. Jedes Feld mit einer KONKRETEN Entscheidung füllen
(kein "<…>" stehen lassen; `regie_qa.py gate` prüft das). Projektwerte zuerst ermitteln: FPS, Format, Dauer, Renderbefehle, PRE.

## Grunddaten
- **Titel:** <How/Why-Titel>
- **Kernfrage:** <welche Frage beantwortet der Short>
- **Überraschende Antwort:** <ein Satz, sachlich geprüft>
- **Emotionale Entwicklung:** <z. B. Neugier → Staunen → Schmunzeln>
- **Technik:** <fps, Ausgabeformat, Dauer, PRE, Story-Datei, Renderbefehl>

## Hook (Abschnitt 1, Schritt 2-3)
- **Frage der ersten drei Sekunden:** <ein Satz>
- **Antwort-Ereignis:** <welches sichtbare Ereignis liefert die Antwort>
- **Eröffnung 1:** 0 s <Standbild> · bis 1 s <Veränderung> · bis 3 s <Enthüllung>
- **Eröffnung 2:** 0 s <Standbild> · bis 1 s <Veränderung> · bis 3 s <Enthüllung>
- **Gewählte Eröffnung:** <1 oder 2 + Grund: Silhouette, verständliche Handlung, Eigenständigkeit, Anschluss>  (keine Brettübersicht/Titelsequenz als Automatik)
- **Erste Sekunde stumm:** <was erkennt man ohne Ton und Text>
- **Hook-Mechanismus:** <welcher aus SHORTS_REGIE "Hook-Werkzeugkasten": unsinnige Handlung, Gegenstand, Größe, Konsequenz, Rätsel …>
- **Vier Hook-Fragen:** sieht <…> · versteht sofort <…> · Frage <…> · nächste Sekunde, weil <…>

## Erzählbogen (Regie-Update V2, SHORTS_REGIE Abschnitt 1, 4-7, 10; Werkzeugkasten, "entfällt: Grund" erlaubt)
- **Spannungsbögen:** <Zeit · Schritt des Rasters (Problem, Lösungsversuch, Komplikation, Entdeckung, Konsequenz) – mind. zwei Bögen>
- **Mini-Reveals / Vorbote / Callback:** <Zeit · was wird enthüllt, worauf wird zurückgegriffen>
- **Strecke ohne Veränderung:** <längster Abschnitt ohne neue Information, Zeitcode + wie gekürzt oder gefüllt>
- **Größenebenen:** <Wechsel L1-L6 mit Zeit und Motiv, z. B. 12 s L4 → L6>
- **Diorama-Mechanik / Reveal:** <welches Modell öffnet sich wie, Zeit; Zusammenhang außen → innen sichtbar>
- **Experiment / Vergleich:** <Methode, gleiche Bedingungen, einzige Variable – oder entfällt: Grund>
- **Lebendige Welt:** <Hintergrundbewegung je Ort, drei Tiefenebenen>
- **Lichtstimmungen:** <Zeit · Stimmung (Neugier, Gefahr, Entdeckung, Geheimnis, Erfolg) · Umsetzung>
- **Nebenhandlung / Humor:** <Gag, Zeit, Callback>
- **Ende:** <Antwort auf die Hook-Frage + zusätzliche Erkenntnis, Mittel (Callback, Loop, Größen-Reveal), letztes Bild>
- **Reveal-Klang:** <Diorama-Signaturklang an welcher Stelle – oder entfällt>

## Spannung (Skript-Regel, Creator 2026-12-17, VOR der Aufnahme; STYLE_BIBLE "Tension rule", gate prüft)
- **Hook 1**: <absurd wirkende Handlung in einem Satz>
- **Hook 2**: <Alternative>
- **Hook 3**: <Alternative>
- **Gewählter Hook und Grund**: <...>
- **Handlung**: <was tut die Figur im ersten Bild?>
- **Warum falsch**: <warum wirkt es absurd / ist das Naheliegende unmöglich?>
- **Zuschauerfrage**: <welche Frage bleibt offen?>
- **Hinweis wann**: <Zeitcode + Bild, das einen Hinweis gibt>
- **Bedrohung vor dem Ziel**: <Zeitcode + was das Ziel erschwert>
- **Letzte Handlung antwortet**: <letztes Bild, sichtbare Folge, keine Moral>
- **Mechanismus dieser Folge**: <anders als die letzte Folge; keine erfundene Wendung; Unsicheres als "As the story goes">

## Zuschauerprüfung (nach Skript und Storyboard, VOR jeder Animation; SHORTS_REGIE "Unterhaltungswert vor Technik", gate prüft)
- **Themenprüfung:** <Ergebnis der 7 Fragen aus REGIE_BRIEFING Abschnitt 0 in einem Satz; schwächste Antwort und was dagegen getan wird>
- **Figuren als Schauspieler:** <wer tut was mit welchem Gegenstand, welcher Fehler/Fehlversuch, wer reagiert auf wen – Zeitcodes>
- **Figuren erleben das Problem** (Dazzle V5, ChatGPT): <pro Hauptfigur ihr Ziel in der Szene · wo sie das Problem selbst erlebt · wo sie scheitert · was sie als Lösung probiert>
- **Reaktionszeit + erstes Bild:** <jede Pointe/Reaktion ≥ 10 Frames vor dem nächsten Schnitt (Zeitcodes) · Frame 0 zeigt das Thema als erkennbare Form, nicht nur als Fläche>
- **Stärkster Moment:** <Zeit · was passiert · warum bleibt er im Gedächtnis>
- **Drei langweiligste Stellen + Verbesserung:** <1) Zeit · warum langweilig · Änderung im Plan; 2) …; 3) …>
- **Unterhaltungs-Dimensionen (Plan):** Unterhaltungswert <Beobachtung> · Neugier/Spannung <…> · Emotion <…> · Originalität <…>
| Beat (Zeit) | Warum jetzt weiterschauen? | Was will er als Nächstes wissen? | Was passiert sichtbar (Handlung, nicht nur Kamera)? | Emotion | Kürzbar? | Swipe-Risiko |
|---|---|---|---|---|---|---|
| 0–3 s | | | | | | |

## Schlüsselbilder (vor dem Szenencode festlegen, Zeiten auch in qa_plan.json)
- **Schlüsselbild A (Rätsel):** <Zeit · Motiv · Bildposition · Kamera>
- **Schlüsselbild B (Mechanismus):** <Zeit · …>
- **Schlüsselbild C (überraschende Folge):** <Zeit · …>
- **Vorschau (echter Moment im Clip):** <Zeit · warum funktioniert er klein>

## Gestaltung
- **Maßstab (Objekt):** <welches Objekt liefert den Größenvergleich>
- **Beweis-Detail:** <welches Detail beweist die Erklärung>
- **Farben (drei dominante):** <Umgebung / Motivkontrast / Akzent, Hex>
- **Hauptlicht / Gegenlicht:** <Richtung, Farbe>
- **Material Hauptobjekt / Bewegungsrichtung:** <…>
- **Riskanteste Bewegung + Probe:** <Bewegung · Zeitfenster der Probe>
- **Nur mit Miniaturbrett:** <welche Szene geht nur mit unserem Brett>
- **Neue Technik:** <mind. eine neue, stilpassende Technik aus dem Backlog in docs/knowledge/ANIMATION_LIBRARY.md – welche, wo, Zeitcode>
- **Vorwissen genutzt:** <relevante COMMON_MISTAKES-IDs und Referenzszenen (refs/<id>), gegen die verglichen wird>
- **Räumliche Skizze:** <Anordnung der Orte auf dem Brett, Kamerawege>

## Sinneinheiten (eine Zeile pro Einheit, Zeit als Zahl am Zeilenanfang)
| Zeit / VO-Wort | Sichtbare Veränderung | Hauptmotiv + Bildposition | Kamera Start → Ende, Höhe, FOV, Fokus | Vordergrund / Tiefe | Mimik, Kontakt, Physik | Licht, Ton, Text | Sichtbarer Abnahmetest + Beleg-Frame (f) |
|---|---|---|---|---|---|---|---|
| 0–1 s | | | | | | | |

Jede Kamerafahrt: "Was weiß ich am Ende dieser Fahrt zusätzlich?" – rein dekorative Fahrten streichen.
Pro Satz drei Antworten (Pflicht seit Copper V2): **was ändert sich sichtbar** · **wohin geht der Blick** (Hauptmotiv) · **welcher
Frame beweist es** (Spalte "Beleg-Frame"). Schlüsselbilder in Handygröße (180×320) prüfen, BEVOR Hintergrund modelliert wird.

## Erstdurchgang-Mindeststandard (aus Copper V1 → V2, jede Zeile mit Vorher/Nachher belegt; ankreuzen oder "entfällt: Grund")
Die Punkte sind Prinzipien, keine Copper-Szenen: aufs Thema übertragen (Kupfer → Hauptmaterial der Folge, Bohrwurm → deren
verborgener Mechanismus). "entfällt: Grund" nur, wenn das Prinzip im Thema keinen Platz hat, Grund in einem Satz.
- [ ] **Hook = Requisit + Figur + Material im selben Bild**, das Requisit kommt am Ende als Loop zurück (letztes Bild = Bild 0). (`refs/copper_v2_hook_hose`)
- [ ] **Verborgener Mechanismus als Schnittmakro** (Schnittfläche, Vorgang wächst sichtbar), dann Schnitt auf die Folge am Objekt. (`refs/copper_v2_bohrmakro`)
- [ ] **Aufzählungen an EINEM festen Objekt**, jedes Element mit eigener Bewegung, Hände greifen zu (keine Requisitenparade). (`refs/copper_v2_werkbank`)
- [ ] **Veränderung über Zeit an fester Kamera** (Zeitraffer an einer Stelle) + **Vergleich zweier gleicher Objekte**, nur eine Variable anders.
- [ ] **Vorbote vor dem Ursachensatz**: ein kleines Teil (Krümel, Tropfen, Funke) fällt von der Ursache, Figur schaut nach, dann hoch.
- [ ] **Beweis-Shot**: intakt → Veränderung am selben Objekt → Reaktion; Vergleichsobjekt unscharf daneben. [CM-26]
- [ ] **Metall** (Kupfer, Messing, Bronze): `reflect.js studioEnv` auf die Hero-Metalle (Glas: kein Preset, [CM-16]), Glanz als `glossBand` auf dem Schlüsselwort, Lichtkante je Platte. (VISUAL_STANDARDS Material)
- [ ] **Schilder** nebeneinander auf 40-55 % Höhe, über ihre ganze Wortzeit per Pick-Render geprüft. [CM-27]
- [ ] **Kamera**: `camera.js camTrack` (nicht kopieren); gerahmte Halte mit `noCreep`; Funktions-Keys nur aus `where/head`. [CM-28] [CM-29]
- [ ] **Übergänge über das Material** (Glanz auf A → Glanz auf B) statt Reißschwenk, wo der Satz zwei Objekte verbindet.
- [ ] **Drei stumme Miniaturen vor dem Vollrender** (160x284, ohne Ton): Welches Objekt verändert sich? Wie wird die Veränderung lesbar? Zeigt das Endbild beide Teile des Vergleichs? Kleine Bewegungen (< 3 % Bildhöhe) nie allein im Totalen: Neutrallinie + Schnitt aufs Messdetail. (ChatGPT Eiffel V2, `refs/eiffel_kippen_lupe`)
- [ ] **Thumbnail-Szene**: Story-`THUMBS` + `?tn=` (`v2/thumb.js`), 2-3 Varianten mit `thumb_build.py`, Feed-Vergleich 180 px angesehen. (VISUAL_STANDARDS Thumbnail)

## Abgleich mit dem ChatGPT-Regiekonzept (CHATGPT_KONZEPT.md)
Jeder wesentliche Vorschlag: übernommen · angepasst (gleichwertige Alternative nennen) · abgelehnt (Grund: Machbarkeit, Wirkung,
Performance). Kleinigkeiten nicht auflisten. Kreative Grundsatzkonflikte als Frage an den Creator.
| Nr | ChatGPT-Vorschlag | Entscheidung | Begründung / Alternative |
|---|---|---|---|

