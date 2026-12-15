# TEAM_WORKFLOW.md
## Dauerhafter Kooperationsworkflow für unsere animierten YouTube Shorts (Creator-Entscheidung 2026-12-14)

Ziel: einer der hochwertigsten und wiedererkennbarsten animierten Erklärkanäle auf YouTube Shorts.
Verbindlicher Produktionsstandard bleibt `docs/SHORTS_REGIE.md`, ergänzt durch `docs/SHORTS_QA_REGELN.md`.
Werkzeug: `python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py <befehl>` (kurz `regie_qa.py`).

## Rollen
| Wer | Rolle | Entscheidet / liefert |
|---|---|---|
| Creator (Nutzer) | Creative Director und Produzent | Richtung, kreative Entscheidungen, finale Freigabe. Übergibt alle Dateien an ChatGPT und zurück. |
| ChatGPT | Regisseur und unabhängiger Qualitätsprüfer | Regiekonzept, visuelle Analyse, Storytelling, Zuschauerpsychologie, Kamera- und Thumbnail-Konzept, Soundanalyse, unabhängige Bewertung fertiger Versionen. |
| Claude Code | Technical Director und Animator | Technische Umsetzung, Programmierung, 3D-Modellierung, Animation, Physik, Materialien, Licht, Rendering, technische QA, Übergabedokumente. |

Claude bewertet sich nie mit Noten. Die unabhängige Bewertung macht ChatGPT, die Freigabe der Creator.
Übergabe an ChatGPT (Creator 2026-12-15): **ab der Folge NACH Eiffel fragt Claude ChatGPT selbst** im Browser-Fenster der App
(chatgpt.com, Creator angemeldet; Vorgehen: SKILL.md Abschnitt "WORKFLOW"): Briefing bzw. Review-Paket eintragen, Antwort unverändert
als `CHATGPT_KONZEPT.md` / `CHATGPT_REVIEW.md` ablegen, dann weiterarbeiten. Dateien (Video, ZIP) kann das Fenster nicht hochladen: dafür
den Creator bitten, sie anzuhängen. Eiffel selbst übergibt noch der Creator.

## Dateien pro Folge (`shorts/<folge>/`, angelegt mit `regie_qa.py init shorts/<folge>`)
| Datei | Phase | Von | Inhalt |
|---|---|---|---|
| `REGIE_BRIEFING.md` | 1 | Claude | Übergabe an ChatGPT (Skript, VO-Zeitmarken, Assets, Grenzen, Szenen, Kamera, Ideen, offene Fragen) |
| `CHATGPT_KONZEPT.md` | 1→2 | Creator fügt ein | Regiekonzept von ChatGPT, unverändert |
| `REGIE.md` | 2 | Claude | FINALER PRODUKTIONSPLAN: SHORTS_REGIE-Plan + Abgleichtabelle zum ChatGPT-Konzept |
| `qa_plan.json`, `QA.md`, `BEOBACHTUNGEN.md`, `qa/` | 3 | Claude | Prüfplan, Abnahme, Beobachtungen, Prüfdateien |
| `review/` + `review_paket.zip` | 4 | Claude | Review-Paket für ChatGPT (`regie_qa.py reviewpack`) |
| `CHATGPT_REVIEW.md` | 4→5 | Creator fügt ein | Priorisierte Verbesserungsliste von ChatGPT |
| `VERBESSERUNG.md` | 5 | Claude | Bewertung jedes Vorschlags, Entscheidung, Vorher/Nachher |
| `docs/knowledge/*` | 1 + 6 | Claude | Lernsystem: COMMON_MISTAKES, CREATIVE_MEMORY, LESSONS_LEARNED, ANIMATION_LIBRARY, VISUAL_STANDARDS, COMPONENT_LIBRARY, QUALITY_HISTORY, PERFORMANCE_HISTORY, refs/ (Index: `docs/knowledge/INDEX.md`) |

## Grundsatz seit Eiffel (Creator-Feedback 2026-12-15): Unterhaltungswert vor Technik
Eiffel V3 war technisch sauber, wirkte auf den Creator aber eher langweilig. Darum: Themenprüfung vor Phase 1, Zuschauerprüfung in
Phase 2, sieben getrennte Qualitätsdimensionen, feste Unterhaltungsfragen an ChatGPT; Technik gleicht keinen schwachen
Unterhaltungswert aus. Regeln: `docs/SHORTS_REGIE.md` Abschnitt "Unterhaltungswert vor Technik".

## Phase 1 · Pre-Production → `REGIE_BRIEFING.md`
0. **Themenprüfung** (7 Fragen, REGIE_BRIEFING Abschnitt 0) vor Skript und Stimme. Bei schwachem Potenzial dem Creator 2-3 stärkere
   Alternativen vorschlagen und seine Wahl abwarten, statt ein schwaches Thema aufwendig zu produzieren.
1. Skript, Voiceover, Referenzen lesen; Vorwissen: `docs/knowledge/COMMON_MISTAKES.md` + `CREATIVE_MEMORY.md` komplett, ähnliche
   Folgen/Techniken per `regie_qa.py kb "<thema>"`, bestätigte Muster aus PERFORMANCE_HISTORY. Relevante CM-IDs ins Briefing.
2. `regie_qa.py briefing shorts/<folge>` füllt die Fakten automatisch: Skript, VO mit Satz-Zeitmarken, Länge, wiederverwendbare
   Module/Stories/SFX/Musik, technische Grenzen. Claude ergänzt von Hand: geplante Szenen, vorgeschlagene Kamerafahrten,
   besondere Herausforderungen, eigene kreative Ideen, offene gestalterische Entscheidungen (als konkrete Fragen mit Optionen).
3. Kompakt halten (Ziel: 1-2 Bildschirmseiten plus Skript). Kein Code, keine Renders in dieser Phase.
4. Creator übergibt das Briefing an ChatGPT und legt dessen Antwort als `CHATGPT_KONZEPT.md` ab.

## Phase 2 · Gemeinsame Konzeptentwicklung → `REGIE.md` (finaler Produktionsplan)
- ChatGPT-Konzept vollständig lesen. Jeden wesentlichen Vorschlag in der Abgleichtabelle von REGIE.md einordnen:
  **übernommen** · **angepasst** (mit gleichwertiger Alternative) · **abgelehnt** (mit Begründung: Machbarkeit, Wirkung, Performance).
- Widersprechen ist ausdrücklich erwünscht, wenn Claude eine bessere oder technisch tragfähigere Lösung hat. Keine blinde Zustimmung,
  keine Diskussion um Kleinigkeiten: Kleinigkeiten still übernehmen oder still anpassen.
- Echte kreative Konflikte (Richtung, Ton, Story) entscheidet der Creator: als kurze Frage mit 2-3 Optionen vorlegen.
- **Zuschauerprüfung** vor jeder Animation (REGIE.md Abschnitt *Zuschauerprüfung*, gate prüft): pro Beat Weiterschau-Grund, sichtbare
  Handlung, Emotion, Kürzbarkeit, Swipe-Risiko; stärkster Moment; drei langweiligste Stellen schon im Plan verbessern.
- Danach REGIE.md nach SHORTS_REGIE Abschnitt 1-2 vollständig (inkl. **Neue Technik** und **Vorwissen genutzt**), `qa_plan.json` füllen.
- Bausteine zuerst aus ANIMATION_LIBRARY / VISUAL_STANDARDS / COMPONENT_LIBRARY (per `kb`), erst dann Neues bauen.

## Phase 3 · First Take
- Alle Regieentscheidungen schon beim Szenenaufbau umsetzen. Schwerpunkte: visuelles Storytelling, Bildkomposition,
  Kamerachoreografie, extreme Perspektiven, Vorder-/Mittel-/Hintergrund, Lichtdramaturgie, Materialqualität, Gebäudedetails,
  ausdrucksstarke Charakteranimation, glaubwürdige Physik, Sounddesign, Zuschauerbindung, Thumbnail-Potenzial, Wiedererkennung.
- Aufwendige Simulationen und riskante Bewegungen zuerst als kurze Probe (`regie_qa.py render --probe`).
- Vor dem vollständigen Render die SHORTS_REGIE-Prüfungen: stills/sheet/cards/probe → `gate` (Stufe full).
- Vor dem Vollrender: COMMON_MISTAKES als Checkliste; `regie_qa.py refcompare` der Schlüsselbilder gegen die besten Referenzszenen
  (gleiche Tags) – sichtbar schwächer = jetzt am Aufbau verbessern. Nach jeder Änderung an gemeinsamen Modulen `regie_qa.py regress`.
- Nach dem vollständigen Render: `regie_qa.py check` → Bögen selbst ansehen → BEOBACHTUNGEN.md, QA.md (bekannte Fehler `[CM-xx]` taggen).

## Phase 4 · Externer Review → `review/` + `review_paket.zip`
`regie_qa.py reviewpack shorts/<folge>/qa_plan.json <export.mp4>` erzeugt automatisch:
1. vollständiges 720p-Video mit Ton (< 30 MB)
2. Kontaktbogen der wichtigsten Szenen (Anfang/Mitte/Ende jeder Szene + Schlüsselbilder)
3. drei mögliche Thumbnail-Frames (volle Auflösung + 160x284-Karten in Farbe/Graustufen)
4. `REVIEW.md` mit automatisch eingetragenen Fakten: Specs, Zeitstempel problematischer Szenen (Mängel + Kamera-Verdacht),
   ungeprüfte Qualitätsbereiche, die 8 festen Unterhaltungsfragen + 7 Dimensionen (Vorlage). Claude ergänzt von Hand: ehrliche Selbsteinschätzung (Stärken/Schwächen mit Zeitcode, KEINE
   Note), bekannte technische Schwächen, mindestens 3 konkrete Fragen an ChatGPT (mit Zeitcode, wo es um ein Bild geht).
`regie_qa.py gate shorts/<folge> --stage review` prüft das Paket. Creator übergibt `review_paket.zip` an ChatGPT und legt die
Antwort als `CHATGPT_REVIEW.md` ab.

## Phase 5 · Gezielte Verbesserung → `VERBESSERUNG.md`
- Kritik am Unterhaltungswert (Spannung, Figuren, Schul-Erklärvideo-Szenen) zuerst; technischer Feinschliff danach.
- Jeden Vorschlag bewerten: visuelle Verbesserung, Zuschauerverständnis, Umsetzbarkeit, Renderaufwand (Frames), Creditverbrauch,
  Auswirkungen auf bestehende Szenen → Entscheidung (umsetzen / später / ablehnen mit Grund) + **allgemein?** (→ CM / Standard /
  Bibliothek / Komponente). Erfolgreiche allgemeine Verbesserungen direkt in die Komponente, nicht nur in die Story.
- Die wirkungsvollsten umsetzen. Nur betroffene Bereiche ändern, außer bei grundlegenden Problemen.
- Teilrender statt Komplettrender: `regie_qa.py patch <plan> <frames_dir> --t0 --t1 --id <n>` rendert nur den Bereich neu,
  sichert die alten Frames und legt den Vorher/Nachher-Vergleich an. Danach nur muxen.
- Ziel: höchstens EINE größere Korrekturrunde pro Video. Danach Review-Export an den Creator zur finalen Freigabe (QA X2).

## Phase 6 · Kontinuierliches Lernen → `docs/knowledge/` (Lernregeln: `docs/knowledge/INDEX.md`)
1. `regie_qa.py learn shorts/<folge>`: zählt `[CM-xx]`-Tags in COMMON_MISTAKES, meldet Fehler ab dem 2. Vorkommen mit offener Ursache,
   legt Entwürfe in QUALITY_HISTORY und LESSONS_LEARNED an (Fakten aus QA, ChatGPT-Review, Verbesserung, camcheck, Teilrendern).
2. Entwürfe ausformulieren (Fehler → Ursache → Lösung, was ChatGPT erkannt hat, Belege mit Zeitcode, externes Feedback).
3. Bibliotheken nachziehen: neue/bewährte Technik → ANIMATION_LIBRARY; bewährte Werte → VISUAL_STANDARDS; verallgemeinerte Lösung →
   COMPONENT_LIBRARY; Creator-Feedback → CREATIVE_MEMORY; neue Fehlerart → COMMON_MISTAKES (+ Prüffall in QA_TEMPLATE).
4. Beste Szene(n) mit `regie_qa.py refshot` sichern (nur mit Lob von Creator/ChatGPT oder klarem Vorher/Nachher-Gewinn).
5. Gemeldete Mehrfach-Fehler an der Ursache beheben (Komponente, Vorlage, Gate) – nach Moduländerung `regress`.
6. `regie_qa.py gate shorts/<folge> --stage abschluss`. Analytics später: `regie_qa.py analytics` → PERFORMANCE_HISTORY.

## Credit-Effizienz (gilt in allen Phasen)
- Keine unnötigen Agenten oder Parallelaufgaben; Subagenten nur, wenn eine Aufgabe groß, klar abgegrenzt und unabhängig ist.
- Keine Selbstbewertungsschleifen; Bewertung kommt extern (ChatGPT, Creator).
- Lokale Fehler per Teilrender (`patch`), nie Komplett-Neurender, wenn ein Teilrender technisch ausreicht.
- Unveränderte Dateien innerhalb einer Phase nicht erneut analysieren (regie_qa cached Stills, camcheck, dense, Review).
- Wiederverwendbare Komponenten bevorzugen (`docs/knowledge/COMPONENT_LIBRARY.md`, SKILL.md Modultabelle).
- Wissen nur abschnittsweise laden (`regie_qa.py kb`), nie alle Wissensdateien komplett.
- Übergabedokumente kompakt und informationsreich; generierte Fakten statt Abtippen.
- Aufwendige Simulationen zuerst kurz testen; Proben in 360x640.
- Möglichst hohe Qualität beim ersten Versuch (Phase 2 + Prüfungen vor dem Vollrender).
