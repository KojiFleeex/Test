# Wissenssystem · Index (wird über CLAUDE.md geladen, bewusst kurz)
Projektübergreifendes Lernsystem (Creator-Entscheidung 2026-12-14). Ziel: Video 10 profitiert von allen Erfahrungen aus 1-9 und
entsteht effizienter. Die Dateien liegen in `docs/knowledge/`. Nur die Abschnitte laden, die die aktuelle Phase braucht:
`python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py kb "<stichwort|regex>"` gibt passende Abschnitte aus allen
Wissensdateien aus, statt ganze Dateien zu lesen.

| Datei | Inhalt | Wann laden |
|---|---|---|
| `COMMON_MISTAKES.md` | wiederkehrende Fehler mit Vorbeugung VOR dem Render, Vorkommen pro Folge, Ursache behoben ja/nein | Phase 1 komplett; Phase 3 vor dem Vollrender als Checkliste |
| `CREATIVE_MEMORY.md` | Präferenzen des Creators, Stil, kreative Entscheidungen, Erfolgsideen | Phase 1 komplett (kurz) |
| `LESSONS_LEARNED.md` | Fehler → Ursache → Lösung pro Produktion | Phase 1: nur die Einträge zu ähnlichen Themen (`kb`) |
| `ANIMATION_LIBRARY.md` | Kamerafahrten, Mimik, Aktionen, Physik-Effekte, Übergänge, Technik-Backlog | Phase 1/2 beim Planen von Szenen (`kb kamera`, `kb mimik` …) |
| `VISUAL_STANDARDS.md` | beste Lösungen für Licht, Material, Figuren, Gebäude, Perspektive, Komposition + Referenzszenen | Phase 2/3 pro Szene (`kb licht`, `kb material` …) |
| `COMPONENT_LIBRARY.md` | technische Module und Werkzeuge mit API, Eigenschaften, Einsatz, Fallen | Phase 3 beim Bauen (`kb <modul>`) |
| `QUALITY_HISTORY.md` | Qualitätsentwicklung jeder Produktion mit Belegen und externem Feedback | Phase 6 schreiben; sonst nur bei Bedarf |
| `PERFORMANCE_HISTORY.md` | YouTube-Analytics (falls geliefert), vorsichtig mit Entscheidungen verknüpft | Phase 1 kurz (bestätigte Muster), sonst bei neuen Daten |
| `refs/` | Referenzszenen (Bild + Kamera/Licht/Material-JSON), Regressionsbasis | `refcompare`, `regress` |

## Aktuelle Qualitätsreferenz = Ausgangspunkt der nächsten Folge (Stand 2026-12-15: Dazzle V6b)
- **Bild:** `refs/dazzle_v6b_qualitaetsreferenz.jpg` (Kontaktbogen 0,2–38,4 s) in Phase 1 EINMAL ansehen; Einzelszenen
  `refs/dazzle_beinahe_treffer` (Höhepunkt), `dazzle_muetze_reaktion` (Figurenreaktion), `dazzle_ring_klappe`. Video: `Videos\bloky\dazzle_v6b_1080.mp4` (nicht im Git).
- **Was es ausmacht (Unterhaltung UND Technik):** Figuren erleben das Problem, scheitern und probieren (Tauziehen, Lappen-Gag,
  Verlustbuch, Rollo-Fehlversuch, gestaffelte Reaktion mit schwebender Mütze); seit V6 eigener Rhythmus je Figur und „Gedanke wird
  Handlung“ (Malerin liest die Schräge am sinkenden Arm, Pinsel kippt vor dem Stichwort); eine durchgehende Verfolgungs-Zeitlupe als
  Höhepunkt; mechanisches Diorama (aufklappender Rumpf); Thema ab Frame 0 als Form sichtbar. Details: `shorts/dazzle/VERBESSERUNG.md` V2–V6b.
- **Status:** extern abgenommen (ChatGPT V6: „Freigabe nach einer kleinen Korrektur“, in V6b umgesetzt; Creator X2 2026-12-15
  „V6b final“). Löst Dazzle V5b ab.
- **Kosten der Qualität:** 7 Versionen (V1–V6b) – Figurenhandlungen (REGIE_TEMPLATE „Figuren erleben das Problem“,
  „Reaktionszeit + erstes Bild“) schon in Phase 2 planen; nach jeder Figurenumstellung POV-Shots prüfen [CM-34].
- Mindeststandard bleibt `REGIE_TEMPLATE.md` *Erstdurchgang-Mindeststandard* (gate erzwingt). Material/Kamera aus den Modulen.
- Eine neue Folge, die extern besser abgenommen wird, ersetzt diesen Abschnitt (alte Referenz streichen, nicht anhäufen).

## Nächste Generation (Stand 2026-12-16): Engine-Entwicklung `shorts/bloky_next/`
Isolierter Qualitätstest "Die Hochzeitstorte" (8 s, Kamera A/B), **kein Film**. Dazzle V7b ist abgeschlossen. Lesen bei neuer Folge: `shorts/bloky_next/ENGINE_AUDIT.md`
(was die Engine jetzt kann, Backlog), `ENTSCHEIDUNGSLOG.md` (erfolgreich/verworfen mit Zeitcode), `REFERENZ_EIGENANALYSE.md`, QA.md. Neue Fehler CM-35…39, neue Komponenten
in COMPONENT_LIBRARY "Nächste Generation". `charv2` + `bakery.js` sind opt-in, Creator-Abnahme steht aus; der Qualitätsmaßstab oben (Dazzle V6b) bleibt bis dahin gültig.

## Bildregeln (2026-12-16)
Wiederkehrende Perspektiv-, Schärfe-, Licht- und Schauspielregeln mit Vergleichsbild-Pflicht: `docs/BILDREGIE.md` (Abgleich mit dem Bestand am Anfang der Datei). Cats V1/V2 sind das erste Beispiel.

## Allgemein oder videospezifisch (wohin gehört eine Erkenntnis)
- **Allgemein** (gilt für jede Folge): `docs/knowledge/*`, `templates/regie/*`, Module in `engine_v2/v2/*.js` (ohne `stories/`), `regie_qa.py`.
- **Videospezifisch** (nur Beleg/Beispiel, NIE als Regel kopieren): `shorts/<folge>/*` (REGIE, VERBESSERUNG, Analysen),
  `stories/<folge>*.js`, Folgenabschnitte in `LEARNINGS.md` (technische Details, per `kb` oder grep gezielt lesen).

## Lernregeln (dauerhaft)
1. **Vor jeder Produktion** (Phase 1): COMMON_MISTAKES + CREATIVE_MEMORY lesen, ähnliche Einträge per `kb` holen, bestätigte
   Muster aus PERFORMANCE_HISTORY beachten. Im REGIE_BRIEFING unter "Technische Grenzen" die relevanten Fehler-IDs nennen.
2. **Jede ChatGPT-Kritik** (CHATGPT_KONZEPT, CHATGPT_REVIEW) in `VERBESSERUNG.md` zusätzlich einordnen: *einmalig* oder
   *allgemein* → allgemeine Punkte werden Regel (VISUAL_STANDARDS/ANIMATION_LIBRARY), Fehler (COMMON_MISTAKES) oder Komponente.
3. **Erfolgreiche Verbesserungen in Komponenten überführen** (Modul/Preset/regie_qa-Prüfung), nicht nur in der Story lassen.
   Story-lokale Lösungen in COMPONENT_LIBRARY als "OFFEN: verallgemeinern" führen, bis sie im Modul sind.
4. **Mehrfach-Fehler**: Befunde in QA.md/BEOBACHTUNGEN.md mit `[CM-xx]` taggen. Ab dem 2. Vorkommen muss die technische oder
   organisatorische Ursache behoben werden (Komponente, Vorlage, Gate) – `regie_qa.py learn` meldet das.
5. **Gelungene Szenen sichern**: `regie_qa.py refshot` speichert Bild + Kamera, Licht, DOF und Material der größten Bildflächen.
6. **Gegen das Beste vergleichen**: `regie_qa.py refcompare` legt neue Frames neben die besten eigenen Referenzszenen (gleiche Tags).
7. **Nichts verschlechtern**: nach jeder Änderung an gemeinsamen Modulen `regie_qa.py regress` (rendert alle Referenzszenen neu,
   meldet Bildänderungen; Story-Änderung und Engine-Änderung werden getrennt ausgewiesen).
8. **Neue Technik pro Folge**: REGIE.md-Feld "Neue Technik" – mindestens eine neue Technik aus dem Backlog der ANIMATION_LIBRARY,
   die zum Stil passt (Miniaturbrett, Bohnenkopf-Figuren, Sockel, goldener Rand bleiben).
9. **Nach jeder Produktion automatisch** (Phase 6): `regie_qa.py learn shorts/<folge>` (Entwürfe für QUALITY_HISTORY und
   LESSONS_LEARNED, Fehlerzähler) → Entwürfe prüfen und ausformulieren → betroffene Bibliotheken aktualisieren →
   `regie_qa.py gate shorts/<folge> --stage abschluss`.
10. **Einschätzung gegen echte Daten**: sobald Analytics/Zuschauerreaktionen einer Folge vorliegen, die eigene Zuschauerprüfung
    (Swipe-Risiko, langweiligste Stellen, stärkster Moment) damit abgleichen und Abweichungen in PERFORMANCE_HISTORY notieren.
11. **Kompakt halten**: je Eintrag wenige Zeilen, Details per Verweis (LEARNINGS.md-Abschnitt, Datei, Zeitcode); veraltete Regeln
    streichen statt anhäufen. Vermutungen immer als *Vermutung* kennzeichnen, nie als bewiesenen Zusammenhang.
