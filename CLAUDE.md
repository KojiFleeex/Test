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

## Projekt
- Inhalt: Kurzvideos (Geschichte/Wissen) als `.mp4`, dazu `content_calendar.md` und `rebrand_strategy.md`.
