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

## Projekt
- Inhalt: Kurzvideos (Geschichte/Wissen) als `.mp4`, dazu `content_calendar.md` und `rebrand_strategy.md`.
- **Krog-Kanal (Hauptprojekt, `ugg/`): vor jedem neuen Video zuerst `ugg/PLAYBOOK.md` lesen** – kompletter Ablauf (Skript → Kostüm → Stimme → 3 Builder-Agenten → Render → Upload-Paket), Befehle, Stimmen-Setup, Thumbnail-Regeln. Ideen: `ugg/IDEAS.md`.
- Das fertige Video nur schicken, wenn der User danach fragt; das Upload-Paket (Titel, Beschreibung, Thumbnails) immer.

## Lieferung bei jedem fertigen Video (immer)
Zusätzlich zum Video immer mitliefern (per SendUserFile): **Titel** (monke-Formel), **Beschreibung mit Kapitel-Timestamps**, **Thumbnail** (PNG im monke-Stil). Ablage: `ugg/publish/<video>.md` + `<video>_thumbnail.png`. Details: `ugg/LEARNINGS.md`.
