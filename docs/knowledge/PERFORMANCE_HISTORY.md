# PERFORMANCE_HISTORY.md
YouTube-Analytics der veröffentlichten Shorts – NUR wenn der Creator Daten bereitstellt (Export aus YouTube Studio, Screenshot-
Werte oder ausdrücklich erlaubter Abruf). Claude ruft keine Kanal-Daten auf eigene Initiative ab und erfindet keine Zahlen.

## Regeln für Zusammenhänge (vorsichtig verknüpfen)
- Jede Verknüpfung Daten ↔ kreative Entscheidung bekommt eine Stufe: **Beobachtung** (eine Folge) · **Vermutung** (plausibel,
  nicht getrennt geprüft) · **Muster** (≥ 3 Folgen gleiche Richtung, ähnliche Bedingungen) · **bestätigt** (A/B-Test oder
  gezielte Variation bei sonst gleichen Bedingungen). Nur **Muster/bestätigt** dürfen Regeln in COMMON_MISTAKES oder
  VISUAL_STANDARDS ändern; alles andere bleibt hier.
- Störfaktoren immer nennen: Thema, Titel/Thumbnail, Veröffentlichungszeit, Algorithmus-Ausspielung, Länge, kleine Zahlen.
- Unter ~1.000 Aufrufen keine Schlüsse über Abbruchstellen, nur notieren.
- Abbruchstelle → Szene: `regie_qa.py analytics shorts/<folge> <retention.csv>` ordnet Einbrüche den Szenen/Zeitcodes aus
  qa_plan.json zu und schreibt einen Entwurf mit Stufe "Beobachtung".

## Übersicht (eine Zeile pro Folge)
| Folge | Veröffentlicht | Aufrufe | Ø Wiedergabe | Ø % gesehen | Angesehen vs. weggewischt | Datenstand | Quelle |
|---|---|---|---|---|---|---|---|

## Auffällige Abbruchstellen und Verknüpfungen
| Folge | Zeitcode | Einbruch | Szene / Inhalt dort | Kreative Entscheidung | Stufe | Störfaktoren |
|---|---|---|---|---|---|---|

## Offene Hypothesen zum Abgleich (Stufe: Vermutung, bis Daten kommen)
| Folge | Einschätzung vor Veröffentlichung | Quelle | Abgleich mit Analytics |
|---|---|---|---|
| Eiffel | Creator: "eher langweilig" trotz guter Technik; Vermutung: schwächerer Verlauf als Folgen mit Konflikt/Gefahr | Creator direkt 2026-12-15 | offen (Retention-Kurve, weggewischt-Anteil) |

## Muster über mehrere Folgen
(noch keine Daten)
