# Prompts für den cartoon-3d-short Skill (v2)

> Für jeden neuen Chat: siehe `MASTER_PROMPT.md` im Repo-Root.

## 1. Neuer Short (Standard)
```
Nutze den Skill cartoon-3d-short (v2). Thema: "<Titel / Story-Idee>".
Standard: docs/SHORTS_REGIE.md. Fakten + Skript zuerst zeigen, nach meinem OK alles durchziehen.
Pflicht: REGIE.md + Schlüsselbilder vor dem Code, Kontaktbogen + Empfehlungskarten + Bewegungsproben vor dem
ersten vollständigen Render, Befunde mit Zeitcode in QA.md, keine Noten. Bericht: stärkster Moment, Vorschauframe,
belegte Änderungen, ungeprüfte Punkte.
```

## 1a. Team-Übergaben (docs/TEAM_WORKFLOW.md)
```
Phase 2: CHATGPT_KONZEPT.md liegt in shorts/<folge>/. Abgleichen, finalen Produktionsplan in REGIE.md, dann First Take bis zum Review-Paket.
```
```
Phase 5: CHATGPT_REVIEW.md liegt in shorts/<folge>/. Jeden Vorschlag in VERBESSERUNG.md bewerten, die wirkungsvollsten per
Teilrender (regie_qa.py patch) umsetzen, Vorher/Nachher zeigen, Review-Export zur Freigabe.
```

## 1b. Einen Mangel gezielt beheben
```
QA-Befund <Zeitcode>: <was sichtbar falsch ist>. Ursache benennen, EINE Änderung, dieselben Frames neu rendern,
regie_qa.py compare zeigen. Nur übernehmen, wenn das Problem sichtbar kleiner ist.
```

## 2. Wenn das Licht/der Look nicht passt
```
Look-Schleife nochmal für Shot(s) <X>: <zu dunkel / zu flach / zu bunt / Schatten braun / zu blockig>.
Ursache am Bild benennen (lookcheck.py/sbs_sheet.py als Messhilfe), gezielt ändern, dieselben Frames neu rendern
und mit regie_qa.py compare vorher/nachher zeigen.
```

## 3. Wenn die Kamera zu statisch / zu hektisch ist
```
Kamera-Check: motion_profile.py auf unser Video und die Referenzen. Ziel: hold ~20 %, fast 30-40 %,
keine harten Schnitte, Ortswechsel als Kamerafahrt (Fly-through / Follow / Whip-Pan).
Passe den sequence()-Plan in der Story an und render die betroffenen Sekunden neu.
```

## 4. Wenn Figuren steif wirken
```
Figuren-Check Shot <X>: mehr Antizipation vor Gesten, Gewichtsverlagerung im Idle, Overshoot,
Hut/Kleidung mit Nachschwingen, Gesten 3-5 Frames vor dem Wort. Kontaktbogen mit 12 Frames zeigen.
```

## Tools, die der Skill dabei benutzt
| Tool | Zweck |
|---|---|
| `scripts/regie_qa.py` | Regieplan/QA anlegen, Briefing für ChatGPT, Kontaktbogen, Empfehlungskarten, Bewegungsproben, Vorher/Nachher, Exportprüfung, Kamera-Mathematik, Prüfbögen, Review-Paket, Teilrender, Reihenfolge-Gate; Lernsystem: kb, refshot, regress, refcompare, learn, analytics |
| `scripts/lookcheck.py` | technische Messhilfe: misst Helligkeit, Kontrast, Sättigung, Schattenfarbe, Detail, Himmel gegen refs/ → konkrete Regler |
| `scripts/motion_profile.py` | misst Kamerasprache (Stillstand, Tempo, Zoom, Schnitte) |
| `scripts/sbs_sheet.py` | Side-by-Side unser Frame vs. Referenz zum Anschauen |
| `scripts/voice_env.py` | Lautstärke pro Frame → Mundbewegung |
| `harness/run_seq.sh` | schnelle Test-Renders ohne Remotion (headless) |
| Skill `eyes` | Video als Agent "anschauen" für die finale Sichtprüfung |
