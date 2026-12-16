# Arbeitsweise für Claude

## Sprache
- Antworte auf Deutsch, kurz und direkt.

## Modell-Routing (Usage sparen, Qualität halten)

Schätze vor jeder Aufgabe kurz ein, wie schwer sie ist, und wähle danach:

| Stufe | Beispiele | Wer macht es |
|---|---|---|
| **Leicht** | Dateien suchen/auflisten, Text umformatieren, Tippfehler, einfache Umbenennungen, Webseite zusammenfassen | Direkt selbst, wenn klein. Bei größerem Umfang: Subagent mit `model: haiku` |
| **Mittel** | Skripte schreiben, Feature umsetzen, Content-Texte/Skripte entwerfen, Recherche über mehrere Quellen | Subagent mit `model: sonnet`, wenn die Aufgabe groß und klar abgegrenzt ist; sonst direkt |
| **Schwer** | Planung, Strategie, Architektur, kniffliche Bugs, finale Qualitätsprüfung | Hauptsitzung selbst (kein Subagent) |

### Feste Zuordnung für dieses Projekt
- **Schreiben → Sonnet**: Video-Skripte, Titel, Beschreibungen, Content-Kalender, Strategie-Texte, Recherche-Notizen. Läuft die Sitzung auf Opus, wird das Schreiben an einen Subagenten mit `model: sonnet` abgegeben; Opus prüft nur kurz das Ergebnis.
- **Videos erstellen → Opus**: Planung und Umsetzung der Videos (Szenen, 3D/Remotion-Code, Rendering, Fehlersuche) macht die Opus-Hauptsitzung selbst. Mechanische Teilschritte darin (z. B. Dateien umbenennen, Assets suchen) dürfen an `model: haiku` gehen.
- Ist eine Aufgabe gemischt (z. B. Skript schreiben + Video bauen): erst Skript per Sonnet, dann Video in Opus.

Regeln:
- Kleine Aufgaben (unter ~5 Minuten Arbeit) **nicht** abgeben: der Overhead eines Subagenten ist dann teurer als die Arbeit selbst.
- Subagenten bekommen einen vollständigen, eigenständigen Auftrag (Ziel, Dateien, gewünschtes Ergebnisformat), damit sie nicht unnötig suchen.
- Mehrere unabhängige Teilaufgaben parallel an Subagenten geben.
- Ergebnisse von Subagenten immer selbst prüfen, bevor sie als fertig gelten.
- Bei Bedarf kurz sagen, welche Stufe gewählt wurde (eine Zeile, kein Bericht).

## Effizienz
- Nur die Teile von Dateien lesen, die gebraucht werden; große Dateien (z. B. `.mp4`) nie komplett lesen.
- Keine langen Zusammenfassungen am Ende, keine Wiederholung von bereits Gesagtem.
- Unabhängige Tool-Aufrufe gleichzeitig ausführen.

## Regie für neue Shorts
> **Regie für neue Shorts**  
> Lies vor Konzept, Code und Render eines neuen Shorts @docs/SHORTS_REGIE.md vollständig. Erstelle zuerst den szenenspezifischen Regieplan und die drei Schlüsselbilder. Prüfe die gerenderten Bilder und kurzen Bewegungsproben vor dem ersten vollständigen Export. Dokumentiere konkrete sichtbare Befunde mit Zeitcode. Eine höhere Selbstbewertung gilt nie als Nachweis einer Verbesserung. Bei fehlender Sichtprüfung melde „ungeprüft“. Boston bleibt unverändert.

Ergänzende QA-Regeln (Creator 2026-12-14, gelten immer mit): @docs/SHORTS_QA_REGELN.md — Prüfbilder selbst öffnen, konkrete
Beobachtung pro Szene, Prüfdichte 6-12 Bilder/s bei Dynamik und frameweise bei Aufprall, Kamera-Mathematik, automatischer
720p-Review-Export mit Ton, Nicht-Beurteilbares als „ungeprüft“, sparsamer Prüfprozess, kreative Endabnahme bleibt extern.

## Bildregie (Creator/ChatGPT 2026-12-16, gilt dauerhaft)
Wiederkehrende Bildregeln für Perspektive (≥ 4 bewusste 0,5×-Perspektiven pro Folge), Tiefenschärfe, Licht und Farbe, Schauspiel und Abnahme (Vergleichsbilder aus akzeptierten Szenen, Shotplan-Zeile pro wichtigem Shot, bewegte Vorschau vor dem teuren Render, geplantes neben tatsächlichem Bild im Review): @docs/BILDREGIE.md. Verlinke sie im nächsten Review.

## Team-Workflow für Shorts (Creator 2026-12-14, gilt dauerhaft)
Drei Rollen: Creator = Creative Director + finale Freigabe · ChatGPT = Regie + unabhängige Qualitätsprüfung · Claude Code =
Technical Director + Animator (Umsetzung, 3D, Animation, Physik, Material, Licht, Render, technische QA). Sechs Phasen:
REGIE_BRIEFING.md → ChatGPT-Konzept abgleichen (widersprechen erlaubt, begründen) → First Take mit Sichtprüfung → Review-Paket
für ChatGPT → höchstens EINE gezielte Korrekturrunde (Teilrender, Vorher/Nachher) → Wissen aktualisieren.
Details: @docs/TEAM_WORKFLOW.md
Claude bewertet sich nie mit Noten und setzt externe Schritte (QA X1 ChatGPT-Review, X2 Creator-Freigabe) nie selbst.

## Lernsystem (Creator 2026-12-14, gilt dauerhaft, projektübergreifend für alle Shorts)
Jede Produktion verbessert das ganze Animationssystem. Wissen in `docs/knowledge/` (8 Dateien + `refs/`), Index und
Lernregeln: @docs/knowledge/INDEX.md — nur Index laden, Details abschnittsweise per `regie_qa.py kb "<stichwort>"`.
Kurz: vor jeder Produktion COMMON_MISTAKES + CREATIVE_MEMORY lesen · ChatGPT-Kritik auf Allgemeingültigkeit prüfen ·
Erfolgreiches in Komponenten überführen · Fehler ab dem 2. Vorkommen an der Ursache beheben (`[CM-xx]`-Tags) · beste Szenen
mit `refshot` sichern, neue Produktionen per `refcompare` dagegen vergleichen · nach Moduländerungen `regress` · pro Folge eine
neue stilpassende Technik · nach jeder Produktion `learn` + `gate --stage abschluss` · Analytics nur aus Creator-Daten, Vermutung ≠ Beweis.

Werkzeug dafür: `.claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py` (init, briefing, stills, sheet, cards, render,
probe, compare, check, review, camcheck, dense, final, reviewpack, patch, gate; Lernsystem: kb, refshot, refcompare,
regress, learn, analytics). Ablauf im Detail: `MASTER_PROMPT.md` und SKILL.md-Abschnitt "REGIE + SICHTPRÜFUNG".
Boston = Molasses-Short (`shorts/molasses/`, `stories/molasses*.js`, `Videos\bloky\molasses_*`, `Why A Wave Of Syrup Hit Boston*`):
nicht ändern, nicht neu rendern, nicht überschreiben.

## Auslöser: "blocky short" / "bloky short" / "3D cartoon short"
Sagt der Nutzer z. B. "erstelle mir ein bloky short" (auch: blocky short, 3D-Cartoon-Short, Short wie sonst):
- Sofort `MASTER_PROMPT.md` (Repo-Root) vollständig befolgen, als hätte der Nutzer ihn eingefügt (6 Phasen nach TEAM_WORKFLOW,
  Halt nach Phase 1 und Phase 4 für die Übergabe an ChatGPT).
- Zuerst `docs/SHORTS_REGIE.md` vollständig lesen, dann `docs/knowledge/COMMON_MISTAKES.md` + `CREATIVE_MEMORY.md`, dann Skill
  `.claude/skills/cartoon-3d-short` (v2); frühere Folgen nur gezielt per `regie_qa.py kb` (konkrete Befunde, KEINE Notenmesslatte).
- Referenzen: `.claude/skills/cartoon-3d-short/refs/` (Frames + Screenshots) und `references/targets.json` (technische Messwerte).
- **Qualitätsmaßstab = letzte Folge** (`docs/knowledge/INDEX.md` Abschnitt "Aktuelle Qualitätsreferenz", zurzeit Dazzle V6b):
  Bogen einmal ansehen, `REGIE_TEMPLATE` *Erstdurchgang-Mindeststandard* in REGIE.md abhaken (gate erzwingt), Kamera/Metall aus
  den Modulen (`camera.js camTrack`, `reflect.js studioEnv/glossBand`), nie aus alten Stories kopieren.
- Kein Thema genannt → selbst ein starkes Thema aus `content_calendar.md` wählen. Jedes Thema (auch ein genanntes) zuerst der
  Themenprüfung unterziehen; bei schwachem Potenzial dem Creator stärkere Alternativen vorschlagen.
- **Unterhaltungswert vor Technik** (Creator-Feedback Eiffel 2026-12-15: technisch gut, aber eher langweilig): sieben Dimensionen
  getrennt (technisch, visuell, Verständlichkeit, Unterhaltung, Neugier/Spannung, Emotion, Originalität), Technik gleicht nichts
  aus; Figuren handeln aktiv; Zuschauerprüfung mit drei langweiligsten Stellen vor jeder Animation. Regeln: SHORTS_REGIE Abschnitt
  "Unterhaltungswert vor Technik"; Vorlagen und `gate` erzwingen es.
- Abnahme = dokumentierte Sichtprüfung (`<folge>/QA.md`), keine Notenschleife, keine Komplettdurchläufe für eine höhere Zahl.
- Am Ende Wissen aktualisieren (`regie_qa.py learn`, `docs/knowledge/`, technische Details zusätzlich in `LEARNINGS.md`),
  wiederkehrende Fehler in den Komponenten beheben, `gate --stage abschluss`, committen, pushen.

## Projekt
- Inhalt: Kurzvideos (Geschichte/Wissen) als `.mp4`, dazu `content_calendar.md` und `rebrand_strategy.md`.

## BLOKY nächste Generation (seit 2026-12-16)
Engine-Weiterentwicklung und Qualitätstest: `shorts/bloky_next/` (ENGINE_AUDIT, ENTSCHEIDUNGSLOG, QA, REGIE_TEST_TORTE, REFERENZ_EIGENANALYSE). Figuren `charv2.js` (weiße Augen, Finger, Silben,
Schürze), Material/Raum `bakery.js`, Prüfwerkzeuge `probe_*.cjs`. Vor einer neuen Folge ENGINE_AUDIT + ENTSCHEIDUNGSLOG lesen. Hochformat: Figuren in die Tiefe staffeln [CM-35].

