# SHORTS_QA_REGELN.md
## Ergänzung zu docs/SHORTS_REGIE.md · dauerhafte Regeln der Qualitätssicherung (Creator-Entscheidung 2026-12-14)

Gilt für jeden neuen Short zusätzlich zu `docs/SHORTS_REGIE.md`. Werkzeug: `.claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py`.

| Regel | Was Claude tut | Technisch umgesetzt durch |
|---|---|---|
| 1 Prüfbilder selbst öffnen | Jeden erzeugten Bogen (Kontaktbogen, Karten, Proben-Streifen, `qa/dense/*.jpg`, `final_transitions.jpg`) selbst mit dem Read-Tool öffnen und analysieren. Keine Delegation des Ansehens ohne eigene Gegenprüfung. | Instruktion; `gate --stage final` verlangt pro Szene eigene Beobachtungen |
| 2 Konkrete Beobachtung pro Szene | In `BEOBACHTUNGEN.md` je Szene: Zeitcode + was sichtbar ist (Motiv, Bildposition, Kontakt/Sockel, Licht/Fokus, Bewegung, Fehler). "sieht gut aus", "passt", "ok" zählen nicht. | `gate`: jede Zeile braucht Zeitcode, ≥ 8 Wörter, keine Pauschalfloskel; Szene ohne Beobachtung = nicht freigegeben |
| 3 Adaptive Prüfdichte | Ruhige Sekunden 1-2 Bilder/s, dynamische 6-12 Bilder/s (nach Bilddifferenz), Aufprall und jeder Kamera-Verdacht frameweise (rote Kacheln). | `regie_qa.py dense` (`impacts` in qa_plan.json, Verdachtsfenster aus camcheck) |
| 4 Kamera mathematisch prüfen | Pro Frame ohne Rendern: Geschwindigkeits-, Positions-, Brennweitensprünge, Hänger/Doppelbild, Geisterbild-Risiko, Near-Clipping, Kamera in/hinter Objekt, Fokus auf leerer Tiefe, Fokussprung. Jeder Treffer ist ein Verdacht und wird frameweise am Bild bestätigt oder verworfen. | `templates/scripts/camcheck.cjs` (GPU-Probe 72x128) + `regie_qa.py camcheck`; Doppelbilder im Video in `dense` |
| 5 Externer Review-Export | Nach jedem vollständigen Export automatisch 720p mit Ton, < 30 MB, für Creator/ChatGPT/Handy; als Paket für ChatGPT `regie_qa.py reviewpack` (TEAM_WORKFLOW Phase 4). | `regie_qa.py final` / `review` / `check` → `qa/<folge>_review_720p.mp4` (+ Kopie nach `review_copy_dir`) |
| 6 Ungeprüft kennzeichnen | Was Claude nicht zuverlässig beurteilen kann, bleibt **ungeprüft** oder **extern**: Ton hören (U1), Echtzeit-Synchronität (U2), Bewegungsfluss zwischen den Abtastbildern (U3), Wirkung/Humor/Spannung (U4), Handy-Display-Farbe (U5), Flimmern in Bewegung (U6). Messwerte dazu sind Hinweise, kein Beleg. | `QA.md` U1-U6 vorbelegt; `gate` lehnt "belegt" dort ab |
| 7 Sparsam prüfen | Ein Befehl `regie_qa.py check` für alle automatischen Prüfungen; nichts doppelt erzeugen (Stills, camcheck, dense, Review werden nur bei geändertem Video/Plan neu gebaut); kleine Kacheln (135x240, frameweise 180x320); Budget `dense_budget` (Standard 480 Bilder, ~30k Tokens für 60 s); jeden Bogen genau einmal ansehen; nach einer Korrektur nur die betroffenen Zeitcodes neu rendern und vergleichen (`compare`); keine Komplettdurchläufe für eine bessere Zahl; Subagenten nur für unabhängige Arbeit, nie zum bloßen Nochmal-Ansehen; Render-Proben in 360x640. | Caching in `stills`, `camcheck`, `dense`, `review`; Token-Schätzung in `qa/dense/index.md` |
| 8 Externe kreative Endabnahme | Claude meldet höchstens "technisch freigegeben". Unabhängige Bewertung: ChatGPT am Review-Paket (X1); finale Freigabe: Creator (X2). Claude setzt X1/X2 nie selbst auf "extern abgenommen", nur nach Rückmeldung. | `QA.md` X1/X2; `gate --stage final` meldet "finale Freigabe durch den Creator (X2) ausstehend" |

### Ablauf nach dem ersten vollständigen Render
1. `python regie_qa.py check shorts/<folge>/qa_plan.json <export.mp4>` (Export-Specs, Review-720p, camcheck, dense; ~40 s für 60 s Video).
2. `qa/camcheck.md` lesen, dann alle Bögen aus `qa/dense/index.md` und `qa/final_transitions.jpg` je einmal öffnen.
3. Pro Szene Beobachtungen in `BEOBACHTUNGEN.md`; Verdachtsfälle bestätigen/verwerfen; QA.md T1-T3, K1-K9, P-Fälle.
4. Mängel über das Korrekturprotokoll (eine Änderung, gleiche Frames, `compare`), danach nur betroffene Zeitcodes neu prüfen.
5. `regie_qa.py reviewpack` → `gate --stage review` → Paket an ChatGPT (X1) → eine Korrekturrunde → `gate --stage final` → Creator-Freigabe (X2).

### Was die Mathematik nicht kann (ehrlich)
- Puppenhaus-Schnitte über Material-Clipping-Ebenen sieht die GPU-Probe nicht (mögliche Fehlalarme "Near-Clipping"/"In Objekt").
- Fokus-Check prüft "trifft die Schärfeebene eine sichtbare Fläche", nicht "liegt sie auf dem richtigen Kopf" (dafür story-spezifisch `blur_probe.cjs`).
- Geplante Schnitte und Zeitsprünge erzeugen Sprung-Treffer: in `qa_plan.json` unter `cuts` / `planned_jumps` eintragen.
- Bewegungsfluss in Echtzeit bleibt U3 (Abtastung zeigt Einzelbilder, kein Ruckelgefühl).
