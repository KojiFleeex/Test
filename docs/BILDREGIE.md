# BILDREGIE.md (Bildregeln für alle Bloky-Shorts, ab 2026-12-16)
Quelle: `BLOKY_Bildregie.md` (Creator/ChatGPT, aus Downloads übernommen, Wortlaut unten unverändert). Gilt zusätzlich zu `SHORTS_REGIE.md` §5-6 und `SHORTS_QA_REGELN.md`; der Cats-Teil ist episodenspezifisch (nur Beleg, nicht als Regel kopieren). Zurückgezogen: die Aussage "danach veröffentlichen" aus den Cats-Reviews. Dieser Auftrag erteilt keine Veröffentlichungsfreigabe.

## Abgleich mit dem Bestand (Claude, 2026-12-16)
- **Neu:** mindestens vier bewusst gewählte 0,5×-Perspektiven (Knie-/Sockel-/Pfotenhöhe) pro Folge dieser Länge; ein weiter Winkel allein zählt nicht · Vergleichsbilder (Tageslicht, Figuren-CU, Makro) aus akzeptierten Szenen vor dem Render · Shotplan-Zeile pro wichtigem Shot (Wer will was? Blick? Reaktion? Kamera zu den Augen? Schärfe? Lichtakzent?) · bewegte Vorschau mit finalem Licht/DOF/Kamera vor dem teuren Render · geplantes und tatsächliches Bild im Review nebeneinander · Farb-/Helligkeitsvergleich an Teilrender-Anschlüssen.
- **Deckt sich schon:** FOV-Tabelle und Ultraweitwinkel in Kniehöhe (SHORTS_REGIE §5), Rack Focus nur zum Hervorheben, kein Ganzbild-Blur (CM-12), Untertitel in `ctx.overlay` nach DOF (CM-13), Randlicht/Sonne/Spiegelung (§6, VISUAL_STANDARDS), Figurenreaktion und Pointe mit Gesicht (CM-32, P18), kein Selbstlob ohne Sichtprüfung.
- **Kein Widerspruch**, aber Präzisierung: "letzte exportierte Folge wird nicht automatisch Maßstab" gilt weiter neben `docs/knowledge/INDEX.md` "Aktuelle Qualitätsreferenz" (nur extern abgenommene Folge, jetzt Dazzle V6b).
- **Referenzen im Projekt (Creator-akzeptiert):** Tageslicht `refs/dazzle_v6b_qualitaetsreferenz.jpg`, Figuren-Nahaufnahme `refs/dazzle_muetze_reaktion.jpg`, Makro `refs/eiffel_hook_lupe.jpg` (Eiffel creator-freigegeben; ein Dazzle-Makro existiert nicht). Fehlende Referenz im Review benennen.

---

# BLOKY · Bildregie für Claude Code

## Was ab jetzt gilt

Lies diese Datei zusammen mit dem Episodenbriefing. Übernimm die wiederkehrenden Bildregeln in die bestehende Projektanleitung und verlinke sie aus dem nächsten Review. Prüfe vorher, welche Regeln und Kamera-Presets es im Projekt bereits gibt. Erhalte funktionierende Einstellungen. Die bisherigen beiden Cats-Reviews beschreiben dieselbe V1. Die Aussage „danach veröffentlichen“ ist zurückgezogen. Dieser Auftrag erteilt keine Veröffentlichungsfreigabe.

## Vor dem Render

Wähle aus einer früheren vom Creator akzeptierten Szene je ein Vergleichsbild für Tageslicht, Figuren-Nahaufnahme und Makro, sofern im Projekt verfügbar. Vergleiche bei gleicher Ausgabegröße. Fehlt eine Referenz, benenne das. Die letzte exportierte Folge wird nicht automatisch zum neuen Maßstab.

Für jeden wichtigen Shot eine Zeile im Shotplan ergänzen. Wer will was? Worauf schaut die Figur? Wie reagiert sie körperlich? Wo steht die Kamera relativ zu ihren Augen? Was ist scharf, was darf verschwimmen? Welcher Lichtakzent trennt das Motiv vom Hintergrund?

## Wiederkehrende Bildregeln

- **Perspektive.** In einer Folge dieser Länge mindestens vier bewusst gewählte 0,5×-Perspektiven auf Knie-, Sockel- oder Pfotenhöhe einplanen, wie für BLOKY besprochen. Nah ans Geschehen, Vordergrund mit Tiefe, Gesicht im mittleren Bildbereich. Einen weiten Bildwinkel allein als Nachweis zu zählen ist unzureichend. Dazwischen Makros für wichtige Details, Gesichter für Reaktionen und klare Übersichten für räumliche Tricks. Fahrten folgen einer Handlung oder enthüllen etwas.
- **Tiefenschärfe.** Bei Figuren das führende Auge scharf halten und den Hintergrund sichtbar beruhigen. Bei einer Fokusverlagerung zuerst den Auslöser, dann die Reaktion deutlich zeigen. Bei zwei wichtigen Akteuren beide in der Schärfezone halten. Keine globale Weichzeichnung. Untertitel nach der Tiefenunschärfe einsetzen. Im tatsächlich exportierten Video prüfen, ob der Effekt sichtbar bleibt.
- **Licht und Farbe.** Richtungslicht der Sonne im Freien, kühlere Schatten mit Zeichnung, heller Saum für dunkle Silhouetten, Kontakt zum Boden, kleine bewegte Reflexe am Wasser. Innen warmes Fensterlicht gegen kühlere Schatten. Holz im Hintergrund darf ruhiger sein als Fell und Kleidung. Weiß der Köpfe neutral und strukturiert halten. Bei blassem Export denselben Frame in Vorschau und MP4 vergleichen. Farbraum, Tonemapping, Belichtung und Ausgabe prüfen, bevor die Sättigung verändert wird.
- **Schauspiel.** Blick oder Ohr führt, Körper folgt, Gewicht verlagert sich, Requisite oder Schwanz schwingt nach. Bei jeder Pointe braucht eine Figur eine sichtbare Reaktion. Auch Nebenfiguren verfolgen das Geschehen mit Blicken oder bremsen ihre Arbeit kurz. Aktivität zeitlich versetzen. Ruhige Figuren dürfen bewusst still bleiben. Bei Kontakt den Sockel stabilisieren und die Figur zur Requisite bewegen, bevor der Arm überdehnt wird.
- **Abnahme.** Vor dem teuren Render pro Schlüsselszene eine kurze bewegte Vorschau mit finalem Licht, Schärfentiefe und Kamera ansehen. Für Bewegung stumm in Handygröße, für Farbe und Fokus in Exportauflösung prüfen. Im Review geplantes und tatsächliches Bild nebeneinander dokumentieren. Eine nicht geprüfte Einstellung als offen markieren. Ein fehlerfreier Technikcheck allein reicht für die Bildabnahme nicht.

## Cats · eine Korrekturrunde

Die vier Bereiche aus BLOKY_CATS_V2_Regie.md bleiben der enge Teilrender. Folgende Inszenierung in dieselben Frames integrieren.

| Bereich | Kamera und Schärfe | Licht und Spiel |
|---|---|---|
| F0–41 | Tief neben dem Kissen. Tau diagonal ins Bild, Gesicht und bremsende Sockel sichtbar. Ferne Häuser und Bordwand weich. | Warme Kontur auf orangefarbenem Fell, kühler Schatten unter der Mulde. Erster Matrose bremst, zweiter prallt auf, nur ein Katzenohr zuckt. |
| F756–840 | Ruhige enge Seitenansicht. Regal und unterer Weg gleichzeitig scharf. Vorderes Fass aus der Sichtachse. | Die Ratte vor einem helleren Bodenstreifen führen. Licht am Regal kühlt zum Abend ab. Die Katze setzt sich schon hin, während der Schwanz der Ratte noch hinter dem Fass vorbeihuscht. |
| F972–1030 | Direkt auf Deckhöhe. Simon und Ratte im selben sichtbaren Laufweg, Aufbauten weich. | Heller Rand am schwarzen Fell. Simon zuckt zusammen, fixiert die Ratte und stößt sich ab. Ein Matrose verfolgt den Sprint mit dem Kopf. |
| F1139–1304 | Auf Zahnhöhe beginnen. Fokus von der Kerbe zum Auge, anschließend beide Tiere und Tau zwei Sekunden lesbar halten. Letzte 27 Frames an den neuen Anfang anschließen. | Rot und Sonnenrichtung wie im Hook. Ohr dreht sich, Auge öffnet sich, Unterkiefer klappt zu, Rückzug. Die Katze entspannt sich erst, wenn die Ratte weg ist. |

Beim Anschluss an F42, F755, F841, F971, F1031 und F1138 Farben und Helligkeit mit den unveränderten Bildern vergleichen. Bei Bedarf die ganze Folge im Schnitt behutsam angleichen. Ein Farbpass kann fehlende Lichtführung, Perspektiven und Reaktionen in den übrigen Shots nicht nachholen.

**Offene Lücken dieser begrenzten Runde** — Bei 8,5 s die vorhandene Sänfte statt der leeren Planke halten, falls eine saubere Bildspur vorliegt. Das geplante Fassinnere bei 19,2 s und die Reaktion des Kochs erfordern zusätzliche Szenenframes. Kein vollständiges Erreichen aller Stilziele behaupten, wenn sie außerhalb des vereinbarten Teilrenders liegen.
