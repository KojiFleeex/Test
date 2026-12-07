# Analyse-Brief (für alle Agents)

Ziel: Den Animationsstil der Referenz-Shorts ("Rick-Clips"-Stil: 2D-Cartoonfiguren in bunter 3D-Welt, Ink-Outlines,
Erzähler, Wort-Captions) so genau wie möglich in ZAHLEN und konkreten Regeln zerlegen, damit unsere Pipeline
(Skill `cartoon-3d-short`: three.js + Remotion, Canvas2D-Figuren als Billboards, Ink-Postpass, Lens-Blur, Grade,
synthetischer Sound) künftige Videos in höherer Qualität produziert.

## Material (7 einzigartige Videos, 480x854, 30 fps; nur zur Stil-Analyse, nie veröffentlichen)
- /home/user/Test/animation/src_links/v01.mp4  The Ancient Jar That Warned an Empire (65 s)
- v02.mp4  The Job Nobody Wants in Japan (61 s)
- v03.mp4  The Strangest Tree of World War I (67 s)
- v04.mp4  Why Perfect Railroads Dont Work (65 s)
- v05.mp4  Why Sailors Carried Storm Oil (65 s)  <- VERGLEICHS-BASIS ("v5"), wurde doppelt geschickt
- v06.mp4  The Window That Breaks Japans Gambling Law (45 s)  (neu)
- v07.mp4  Your Brains Secret Idea Zone (39 s)  (neu)
- Übersichtsbögen: /home/user/Test/animation/analysis/frames/v0N_sheet.jpg (alle 3 s ein Bild)
- Transkripte mit Wortzeiten (entstehen gerade, ggf. ein paar Minuten warten): analysis/transcripts/v0N_words.json, v0N.txt
- Bisheriges Wissen (alt, aus 20 anderen Shorts): /root/.claude/skills/cartoon-3d-short/references/STYLE_BIBLE.md
  und references/reports/*.md (motion, depth, textures, characters, lighting, outlines, grade). Pipeline: SKILL.md dort.

## Werkzeuge
python3 (numpy, scipy, PIL, cv2/opencv), ffmpeg/ffprobe. Frames z. B.:
`ffmpeg -v error -ss 12.4 -i v01.mp4 -frames:v 1 x.png`. Captions (weißes fettes Wort mit schwarzem Rand, ca. 60-75 %
Bildhöhe) vor Statistiken maskieren. Eigene Skripte/Crops nur in deinem Ordner analysis/<thema>/.
Nichts installieren außer Notfall. Bilder ansehen mit dem Read-Tool (klein halten, max. ~1500 px).

## Ergebnis
- Schreibe `analysis/<thema>.md`: Zahlen/Tabellen statt Adjektive, Zeitstempel, konkrete Umsetzungs-Regeln
  für unseren Stack (Datei/Parameter/Werte), "Neu gegenüber altem Skill"-Abschnitt, Top-5 Verbesserungen.
- Letzte Nachricht: max. 150 Wörter Zusammenfassung + Pfad.
- HARTE DEADLINE: fertig bis 11:20 UTC (`date`), lieber früher. Nichts außerhalb deines Ordners/deiner .md ändern.
- Story, Figuren und Skripte der Referenz nie kopieren: nur allgemeine Regeln und Zahlen ableiten.
