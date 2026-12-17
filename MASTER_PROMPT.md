# Master-Prompt für jeden neuen Chat

Kurzform: einfach "erstelle mir ein bloky short (Thema: …)" schreiben, CLAUDE.md löst diesen Prompt automatisch aus.
Oder: alles zwischen den Linien kopieren, in einen neuen Chat einfügen und oben das Thema eintragen
(oder "such selbst ein Thema" stehen lassen). Optional 2-4 Screenshots von Vorbild-Shorts anhängen.
Verbindlicher Standard für jede Folge: `docs/SHORTS_REGIE.md` + `docs/SHORTS_QA_REGELN.md`; Zusammenarbeit nach
`docs/TEAM_WORKFLOW.md` (Creator = Creative Director, ChatGPT = Regie/unabhängige Prüfung, Claude = Technical Director/Animator).
Alle drei werden über CLAUDE.md automatisch geladen.

---

Thema: <hier Thema eintragen – oder: such selbst ein starkes Thema aus content_calendar.md>

Du machst einen neuen Short mit dem Skill `.claude/skills/cartoon-3d-short` (v2). Lies ZUERST `docs/SHORTS_REGIE.md` und
`docs/SHORTS_QA_REGELN.md` vollständig (verbindlicher Produktionsstandard, geht allen älteren Regeln vor), dann `SKILL.md` (Abschnitt
"REGIE + SICHTPRÜFUNG" zuerst), `docs/knowledge/COMMON_MISTAKES.md` + `CREATIVE_MEMORY.md` (immer), ähnliche Folgen per `regie_qa.py kb` und
`references/targets.json`. Ablauf in 6 Phasen nach `docs/TEAM_WORKFLOW.md`; an den zwei Übergaben an ChatGPT HÄLTST du an.
Qualitätsmaßstab: Abschnitt "Aktuelle Qualitätsreferenz" in `docs/knowledge/INDEX.md` (Bogen einmal ansehen). Der First Take
muss mindestens dieses Niveau erreichen; die REGIE.md-Abschnitte *Erstdurchgang-Mindeststandard* und *Erzählbogen*
(Regie-Update V2: Hook-Fragen, Spannungsbögen, Größenebenen, Diorama-Mechanik, Ende) sind Pflicht, QA.md R1-R7 inklusive.
Ziel: ein überzeugender ERSTER vollständiger Schnitt. Kleine Vorabproben statt teurer Komplettdurchläufe.
Boston (Molasses) ist abgeschlossene Fallstudie: keine Boston-Datei ändern, neu rendern oder überschreiben.
Werkzeug: `python .claude/skills/cartoon-3d-short/templates/scripts/regie_qa.py` (kurz: `regie_qa.py`).

## Phase 1 · Pre-Production → REGIE_BRIEFING.md (dann ANHALTEN)
- ZUERST Themenprüfung (Creator-Feedback Eiffel: technisch gut, aber eher langweilig; SHORTS_REGIE "Unterhaltungswert vor Technik"):
  7 Fragen beantworten (REGIE_BRIEFING Abschnitt 0). Schwaches Potenzial → mir 2-3 stärkere Alternativen vorschlagen, nicht produzieren.
- Fakten mit Quellen und Skript nach der **Spannungsregel** (STYLE_BIBLE, Creator 2026-12-17: Satz 1 absurde Handlung, Satz 2 warum das Naheliegende unmöglich ist, jeder Beat Hinweis oder Erschwernis, Frage offen bis zur Ankunft, letztes Bild beantwortet die erste Frage; 3 Hooks + 6 Storyboard-Felder in REGIE.md Abschnitt "Spannung" vor der Aufnahme; kein "You see,"-Erklärsatz vor der Auflösung; 40-70 s ≈ 200-260 Wörter bei ~3,7 W/s) nach STYLE_BIBLE (`.claude/skills/cartoon-3d-short/references/`); Behauptungen und
  Größenverhältnisse prüfen, keine erfundene Kausalität. Skript als `shorts/<folge>/SCRIPT.md`, Stimme (`voice.wav`, `words.json`).
- Stimme (Creator 2026-12-15, ersetzt "Bloky Spark"): **Algenib** wie bei Copper. Erste Wahl Gemini (`free-voice` speak
  `--voice Algenib`, Stil "brisk, upbeat, curious storyteller, quick pace"); ist das Gratis-Kontingent leer, lokaler VoiceStudio-Klon
  "Bloky Algenib" `86afe9ab`: `voicestudio_takes.mjs <voice.txt> <out> 86afe9ab 3 1.1`, dann nur `atempo` auf ~3.7 W/s (Rezept +
  Verbote: `.claude/skills/cartoon-3d-short/LEARNINGS.md` "STIMME SEIT 2026-12-14" und "STIMME 2026-12-15"). VoiceStudio-App muss laufen.
- `regie_qa.py init shorts/<folge>` (alle Vorlagen), dann `regie_qa.py briefing shorts/<folge>` (Skript, VO-Zeitmarken, Länge,
  Assets, Technik automatisch). Von Hand ergänzen: Szenen, Kamerafahrten, Herausforderungen, eigene Ideen, offene Entscheidungen.
- Ab der Folge nach Eiffel (Creator 2026-12-15): Briefing selbst an ChatGPT geben (Browser-Fenster, TEAM_WORKFLOW "Übergabe an
  ChatGPT"), Antwort als `CHATGPT_KONZEPT.md` ablegen, mir kurz Skript + Konzept zeigen. Bis dahin: Pfad zeigen, ich übergebe.

## Phase 2 · Konzept abgleichen → finaler Produktionsplan REGIE.md
- `CHATGPT_KONZEPT.md` vollständig lesen; Abgleichtabelle in REGIE.md: übernommen / angepasst (gleichwertige Alternative) /
  abgelehnt (Grund). Widersprechen, wenn du eine bessere oder technisch tragfähigere Lösung hast; keine blinde Zustimmung,
  keine Diskussion um Kleinigkeiten. Echte kreative Grundsatzkonflikte als kurze Frage mit Optionen an mich.
- REGIE.md nach SHORTS_REGIE Abschnitt 1-2 vollständig: Frage der ersten 3 s + Antwort-Ereignis, ZWEI Eröffnungen (0/1/3 s)
  mit Wahl (keine Brettübersicht/Titelsequenz als Automatik), Schlüsselbilder A/B/C + Vorschau, Palette, Licht, Maßstab,
  Beweis-Detail, riskanteste Bewegung, Brett-Szene, eine Zeile pro Sinneinheit mit Bildbeweis; jede Kamerafahrt: "Was weiß
  ich am Ende zusätzlich?"
- REGIE.md-Abschnitt **Zuschauerprüfung** VOR jeder Animation: pro Beat Weiterschau-Grund, sichtbare Handlung, Emotion, Kürzbar?,
  Swipe-Risiko; stärkster Moment; drei langweiligste Stellen im Plan verbessern; Figuren handeln (Gegenstände, Fehler, Reaktionen).
- REGIE.md-Felder **Neue Technik** (aus dem Backlog der ANIMATION_LIBRARY) und **Vorwissen genutzt** (CM-IDs, Referenzszenen).
- REGIE.md-Abschnitt **Erstdurchgang-Mindeststandard** (aus Copper V2) abhaken; pro Satz: Änderung · Blick · Beleg-Frame.
- `qa_plan.json` füllen: keyframes, thumb_candidates (3), critical_shots, probes (0-3 s + schwierigster Moment), scenes,
  impacts, cuts/planned_jumps, transitions. Danach ohne weitere Rückfragen bis Phase 4 durcharbeiten.

## Phase 3 · First Take
Eigener Stil bleibt: Diorama auf dem Gartentisch draußen, Bohnenkopf-Figuren auf runden Sockeln, goldener Rand, Low-Poly,
Sonne/Spiegelungen. Bestehende Module und Werkzeuge weiterverwenden. Alle Regieentscheidungen schon beim Szenenaufbau umsetzen
(Storytelling, Komposition, Kamerachoreografie, extreme Perspektiven, 5 Ebenen, Lichtdramaturgie, Material, Gebäudedetails,
Schauspiel, Physik, Sound, Zuschauerbindung, Thumbnail, Wiedererkennung; SHORTS_REGIE Teil II). Aufwendige Simulationen zuerst
als kurze Probe.

Neue Story (`templates/engine_v2/v2/stories/<folge>.js`): Kamera `import { camTrack } from "../camera.js"` (nicht kopieren), Hero-Metall `studioEnv`/`glossBand` aus `reflect.js`.
Sichtprüfung VOR dem vollständigen Render (Pflicht; COMMON_MISTAKES als Checkliste, `regie_qa.py refcompare` gegen die besten
Referenzszenen, nach Moduländerungen `regie_qa.py regress`):
1. `regie_qa.py stills qa_plan.json` (360x640) → `regie_qa.py sheet qa_plan.json` → Kontaktbogen ANSEHEN.
2. `regie_qa.py cards qa_plan.json` → beide Karten ANSEHEN, wörtlich in QA.md V2 schreiben, was sichtbar ist (bei Unklarheit
   Kontur, Größenvergleich, Perspektive ändern, kein Textschild). Danach optional `--title`.
3. `regie_qa.py render qa_plan.json` + `regie_qa.py probe qa_plan.json` → stumm, dann mit Ton; Anfang/Wendepunkt/Ende und
   Kontakt-Nachbarframes ansehen. 4. Material/Fokus/Text in Zielauflösung (`stills --w 1080 --h 1920`).
5. Befunde mit Zeitcode in QA.md V1-V5; Aufbauprobleme jetzt beheben. 6. `regie_qa.py gate shorts/<folge>` → "freigegeben".

Vollständiger Render, dann EIN Befehl: `regie_qa.py check qa_plan.json <video>` (Specs, 720p-Review, Kamera-Mathematik,
adaptive Prüfbögen). `qa/camcheck.md` lesen, jeden Bogen aus `qa/dense/index.md` + `final_transitions.jpg` GENAU EINMAL selbst
öffnen, pro Szene konkrete Beobachtungen in `BEOBACHTUNGEN.md`, Verdachtsfälle frameweise bestätigen/verwerfen, QA.md K1-K9,
P-Fälle, T1-T3. U1-U6 bleiben ungeprüft. Technische Hilfen (`short_qa.py`, `motion_profile.py`, `blur_probe.cjs`,
`lookcheck.py`) sind Messwerte, keine Abnahme. Eine höhere Selbstbewertung ist nie ein Nachweis.

## Phase 4 · Review-Paket für ChatGPT (dann ANHALTEN)
- `regie_qa.py reviewpack qa_plan.json <video>` → `review/` (720p mit Ton, Kontaktbogen, 3 Thumbnails, REVIEW.md) + `review_paket.zip`.
- Eigene Thumbnail-Szene (VISUAL_STANDARDS "Thumbnail"): `THUMBS` + `?tn=` in der Story, `templates/scripts/thumb_build.py` (Vorschau →
  ansehen → `--final`, Varianten A authentisch / B dynamisch / C mit kurzem Text), `feed_vergleich.png` ins Review-Paket.
- Kontaktbogen und Thumbnail-Karten selbst ansehen. REVIEW.md ergänzen: ehrliche Selbsteinschätzung (Stärken/Schwächen mit
  Zeitcode, KEINE Note), bekannte technische Schwächen, mind. 3 konkrete Fragen an ChatGPT.
- `regie_qa.py gate shorts/<folge> --stage review`, dann (ab der Folge nach Eiffel) selbst an ChatGPT geben (Video/ZIP hängt der Creator an), Antwort als
  `CHATGPT_REVIEW.md` ablegen.

## Phase 5 · Gezielte Verbesserung (höchstens EINE größere Korrekturrunde)
- Jeden Vorschlag in `VERBESSERUNG.md` bewerten (visuell, Verständnis, Umsetzbarkeit, Renderaufwand, Credits, Auswirkungen auf
  andere Szenen) und entscheiden; die wirkungsvollsten umsetzen, begründet ablehnen ist erlaubt.
- Nur betroffene Bereiche ändern: `regie_qa.py patch qa_plan.json <frames_dir> --t0 <s> --t1 <s> --id <nr>` (Teilrender +
  Vorher/Nachher), dann nur neu muxen. Komplettrender nur bei grundlegenden Problemen (Grund in VERBESSERUNG.md).
- Korrekturprotokoll: Ursache → EINE gezielte Änderung → gleiche Frames, gleicher Seed → Vergleich ansehen → nur übernehmen,
  wenn sichtbar besser und nichts Wichtigeres leidet. Nach 2 erfolglosen Varianten vereinfachen oder Perspektive wechseln.
- `regie_qa.py check` (nur Geändertes wird neu erzeugt), `gate --stage final` → höchstens "technisch freigegeben".

## Phase 6 · Abschluss und Lernen
- Review-Export (`qa/<folge>_review_720p.mp4`, Handykopie < 30 MB) an mich zur finalen Freigabe (QA X2 erst nach meiner
  Rückmeldung) mit Bericht: stärkster Moment, Vorschauframe, belegte Änderungen, offene Mängel, ungeprüfte Punkte, Links.
  Keine Noten-Tabelle, keine erfundenen Zuschauerreaktionen oder Aufrufprognosen.
- Lernen (Lernregeln `docs/knowledge/INDEX.md`): `regie_qa.py learn shorts/<folge>` → Entwürfe in QUALITY_HISTORY + LESSONS_LEARNED
  ausformulieren, Bibliotheken nachziehen (ANIMATION_LIBRARY, VISUAL_STANDARDS, COMPONENT_LIBRARY, CREATIVE_MEMORY, COMMON_MISTAKES),
  beste Szene mit `refshot` sichern, gemeldete Mehrfach-Fehler an der Ursache beheben (danach `regress`), technische Details
  zusätzlich in `LEARNINGS.md`, `regie_qa.py gate shorts/<folge> --stage abschluss`. Dann committen und pushen.

## Credit-Effizienz
Keine unnötigen Agenten/Parallelaufgaben, keine Selbstbewertungsschleifen, Teilrender statt Komplettrender, unveränderte Dateien
in derselben Phase nicht erneut analysieren, wiederverwendbare Komponenten bevorzugen, kompakte Übergabedokumente.

---
