# BLOKY · Regieauftrag an Claude Code für Cher Ami und kommende Folgen

Du bist für Umsetzung UND eigene Sichtprüfung verantwortlich. Dies ist ein Arbeitsauftrag. Ändere das bestehende Projekt, führe die Tests aus und zeige Ergebnisse. Eine neue Planungsdatei allein erfüllt ihn nicht. Keine Veröffentlichung. V2 als Vergleich sichern. Der Creator öffnet Licht, Figuren, Kamera, Fokus und Bewegung erneut. Die alte Begrenzung auf sieben Punkte und das Einfrieren von Licht und Cast sind für diese Arbeit aufgehoben. Stimme, Timing, Musik und 47,97 s beibehalten. Verändere die gelungenen Handlungen nur dort, wo die Inszenierung es erfordert.

## 1 · Zuerst klären, warum frühere Entscheidungen verloren gehen

- Lies die tatsächlichen Projekteinstiege, docs/BILDREGIE.md, SHORTS_REGIE, SHORTS_QA_REGELN, VISUAL_STANDARDS, ANIMATION_LIBRARY, docs/knowledge/INDEX.md, den Figurenkatalog und die Episodenquelle. Suche den früheren Torpedo-Shot im Projekt. Zeige Datei, Zeit und die übertragbare Bewegung. Fehlt die Quelle, sag das und nutze untenstehenden Entwurf als eigene Lösung.
- Verfolge vom Episodenstart bis zum finalen MP4, welches Figurenmodell, Kamera-Preset, Licht, DOF, Bewegungsunschärfe und welcher Encoder wirklich aufgerufen werden. Dokumentiere für jede Abweichung die konkrete Stelle, Ursache, Korrektur und einen Test. Suche nach lokalen Überschreibungen, alten Standardfiguren, deaktivierten Vorschauoptionen, Cache-Treffern und abweichenden Exportpfaden. Nicht als Tatsache übernehmen, bevor der Code es belegt.
- Verankere bewährte Änderungen in den bereits benutzten gemeinsamen Modulen und der vorhandenen Projektanleitung. Verlinke die Bildregie im Einstieg für neue Folgen und im Render-/Reviewablauf. Integriere die Prüfschritte in regie_qa.py oder den tatsächlich benutzten Nachfolger. Keine zweite Sammlung widersprüchlicher Regeln. Pro Folge Zeitfenster neu erzeugen. Einen Test mit einem frischen Episodenstart durchführen, ohne alte Chattexte oder Pigeon-Sonderwerte zu laden. Belege, welche Standards automatisch aktiv wurden.
- Status getrennt führen. „Code geändert“, „gerendert“, „am finalen Bild geprüft“ und „vom Creator abgenommen“ bedeuten Verschiedenes. Offene Punkte ehrlich ausweisen. Keine automatische Creator-Freigabe.

## 2 · Erst drei kurze Bewegungsproben, dann skalieren

Render zuerst 13,7–16,5 s (neue Figuren, Gegenlicht, tiefe Kamera), 28,6–31,1 s (Zeitlupe, Schärfe) und 38,5–40,5 s (Mimik, Gewicht) mit finaler Kamera, Licht, DOF, Bewegungsunschärfe und Ausgabeweg. Gleiche Frames V2 und neu nebeneinander, gleiche Größe. Selbst ansehen, Fehler selbst beheben und erst dann auf weitere Einstellungen übertragen. Keine Wartezeit auf den Creator für Routineentscheidungen. Wenn globale Änderungen den gesamten Film betreffen, alle betroffenen Frames konsistent neu erzeugen. Teilrender nur mit geprüften Anschlüssen.

### Farbe und Licht

In V2 sind Himmel und Blätter stellenweise schon kräftig. Bei 13–16 s verschmelzen Helm und Uniform mit dem Umfeld. Bei 25,4–26,2 s wirken Bauch, Bein und Arm wie eine dunkle Fläche. Bei 33,8–35 s konkurriert der Wald mit der winzigen Taube. Das Ziel ist ein kräftiges, klares Hauptmotiv bei ruhigerem Hintergrund.

1. Vergleiche die im Projekt hinterlegten refs/dazzle_v6b_qualitaetsreferenz.jpg, refs/dazzle_muetze_reaktion.jpg und refs/eiffel_hook_lupe.jpg mit entsprechenden neuen Bildern. Die Referenzen sind im Review-ZIP nur genannt. Fehlende Dateien benennen. V2 nicht als neuen Farbstandard übernehmen.
2. Prüfe bei 15,0 / 19,5 / 25,65 / 30,1 / 39,85 / 46,3 s die Kette vom gerenderten RGB-Bild über den Schnitt bis zum dekodierten MP4. V2 meldet bei ffprobe unbekannte Werte für color_range, color_space, color_transfer und color_primaries. Ermittle tatsächliche Quellwerte, prüfe doppelte Gamma-/Tonemapping-Schritte und RGB/YUV-Pegel. Bei bestätigtem SDR-709-Ziel korrekt konvertieren und passend kennzeichnen. Blindes Umetikettieren kann den Fehler verschärfen. Wenn Vorschau und MP4 übereinstimmen, liegt der Hebel im Szenenlicht.
3. Schneller A/B-Test einer Waldszene. Warme gerichtete Sonne von schräg hinten, weiches kühles Fülllicht auf den Augen, klarer heller Saum an Helm und Hals, satteres Oliv und Petrol, warmes Messing. Umgebungslicht dort senken, wo Schatten grau werden. Köpfe neutral mit Zeichnung, Bodenkontakt erhalten. Hintergrund lokal beruhigen, keine pauschale Sättigung über alle Flächen. In Farbe und Graustufen prüfen, ob der Blick zuerst zur Figur geht.

### Fünf geplante 0,5×-Perspektiven, mindestens vier wirksam im Export

0,5× relativ zur Projekt-Normallinse bei gleichem Sensor. FOV-Achse und Hochformat beachten. Ein tiefes Bild allein belegt keine Brennweite. Pro Shot Höhe relativ zum Sockel, effektives FOV, Vordergrund, Kamerapfad und tatsächlichen Exportframe dokumentieren. Gesichter aus den verzerrten Randbereichen halten.

| Zeit | Bewegung und Enthüllung |
|---|---|
| 0–2,2 s | Auf Höhe des Korbrands direkt neben dem Scharnier beginnen. Kurze seitliche Fahrt am unscharfen Geflecht entlang. Cher Amis Auge bleibt sichtbar. Der Deckel öffnet den Blick auf die Soldaten. Keine Holzdiagonale vor einem Gesicht. |
| 6,9–7,7 s | Am Sockel neben dem Stamm. Der Späher lehnt sich ins Bild, entdeckt hinter der Kante Helme und zieht sich zurück. Kamera bleibt tief, sein Gesicht landet vor uns. Keine reine Rückenansicht. |
| 10,8–11,7 s | Bodenhöhe beibehalten. Erdbrocken schnell am nahen Rand vorbei, gestaffelte Soldaten dahinter. Einer verliert kurz das Gleichgewicht. Kein Ganzbildwackeln. U.S. davor vollständig freistellen. |
| 26,6–27,6 s | Aus dem Korb nach oben. Zehen lösen sich vom Rand, der Flügel geht dicht an der Linse vorbei. Erst nach dem Abstoß nach oben schwenken und in gleichbleibender Richtung anschließen. |
| 35,5–37,4 s | Knapp über der Landekante rückwärts mitfahren. Füße greifen, Körper federt nach, Flügel bremsen. Durch ihre Öffnung wird der Wart sichtbar. Kurzer Fokuswechsel zur Reaktion. |

### Flüssige Kamera, die den entscheidenden Moment vollständig zeigt

- Vor jeder Fahrt Anfang, Mitte, Ende und größtes Ausschlagen der Bewegung definieren. Was entdecken wir durch die Bewegung? Bei 9,95 s ist U.S. angeschnitten, bei 15–16 s verdecken Helm und Flügel die Reaktion, bei 25–26 s berührt der Schnabel optisch eine schwarze Kante, bei 38,85–39,55 s sehen wir überwiegend Helm. Kamera seitlich versetzen oder zurücknehmen, bis Auslöser, Blick und Reaktion frei sind.
- Kamera aus einer stabilen Bahn führen. Nicht in jedem Frame die wackelnde Kopfposition als Ziel übernehmen. Position und Blickziel getrennt glätten, kontinuierliche Tangenten über zusammenhängende Keys, Rotation über kürzesten Weg interpolieren. Bei einer Verfolgung Geschwindigkeit an den Anschlüssen erhalten. Kein Abbremsen auf null an jedem Key. Schnitte und gewollte Impulse ausdrücklich kennzeichnen.
- V2-QA meldet Änderungen u. a. F739–740, 861–867, 880, 898, 905, 941, 964–965 und 976. Am jeweiligen Schnitt ±6 Frames prüfen. Das sind Verdachtsstellen, keine bewiesenen Ruckler. Zielpunkt, Bildposition von Auge und Kapsel sowie Hintergrundbewegung getrennt prüfen. Bewegungsunschärfe und Kameraverlauf beim Schnitt zurücksetzen. Einzelrender gegen denselben Frame im Sequenzrender prüfen.
- Pro wichtigem Shot alle Frames mit projizierten Motivgrenzen gegen Bildrand und Untertitelzone prüfen. Für Augen, Schrift, Kapsel und Hände zusätzlich Verdeckung im tatsächlichen Bild kontrollieren. Kein Zwang, immer den ganzen Körper zu zeigen. Das erzählte Detail muss vollständig sichtbar sein.

### Schärfe und Bewegungsunschärfe trennen

Im Flug bei 29,6–30,8 s verschmieren Auge und Körper, während die Baumformen gut konkurrieren. Fokusebene an das führende Auge legen, die Kamera seitlich parallel zur Taube führen, Bein und Auge durch Ausrichtung in eine passende gemeinsame Schärfezone bringen. Vorne einzelne weiche Elemente für Tiefe, hinter der Figur deutlich weichere Baumkronen. Bei 18,5–20,5 s beide Blickpartner lesbar lassen. Beim Schreiben erst Stift, dann „stop it.“ vollständig zeigen. Untertitel zuletzt scharf auflegen.

Bewegungsunschärfe aus korrekten zeitlichen Samples oder Bewegungsvektoren. Für den Flug 90° und 144° Verschlusswinkel als Tests vergleichen. Flügelspitzen und vorbeiziehender Wald dürfen verwischen. Auge, Schnabel, Kapsel und Schrift müssen im entscheidenden Moment stabil bleiben. Keine Bildverdopplung. Drei Vergleichsframes plus bewegter Clip, jeweils ohne Effekt, nur mit DOF, dann final.

## 3 · Besetzung und Schauspiel

Zeige zu Beginn das tatsächlich geladene alte und neue Figurenmodell nebeneinander. Prüfe Konstruktor, Asset-ID und aktive Varianten für jede Rolle. Verwende die gebauten neuen Varianten. Fehlen sie im Projekt, melde den Befund und nutze vorhandene kompatible Rig-Varianten. Neue Figuren müssen aus Umriss und Haltung erkennbar sein. Keine zufälligen Änderungen zwischen Schnitten.

| Rolle | Silhouette und Haltung | Eigenes Verhalten |
|---|---|---|
| Major | kompakt, markante Brauen, tief sitzender Helm mit freier Blickachse | Kontrolliert den Korb, zählt mit den Augen mit, hält beim letzten Vogel kurz inne. |
| Späher | schmal, leicht nach vorn geneigt, Helm leicht schief | Blick springt voraus, Kopf folgt, Oberkörper zieht nach, beim Rückzug rutscht der Helm nach. |
| Erfahrener Soldat | breiter, tiefer Schwerpunkt, andere Ausrüstung | Reagiert früh, fängt einen jüngeren Kameraden am Arm auf. |
| Jüngerer Soldat | aufrechter, größerer Abstand zwischen Augen und Helmkante | Zuckt später zusammen, hält die Luft an und sucht Blickkontakt. |
| Wart | andere Kopfbedeckung und Körperproportionen, ruhige Hände | Erwartet eine normale Landung, entdeckt die Kapsel, beugt sich vor und greift vorsichtig zu. |

Nutze bei 30 fps als Ausgangspunkt 2–3 Frames Blickvorlauf, 3–6 Frames bis der Kopf folgt und ein kurzes Nachschwingen. Variiere Timing nach Gewicht und Dringlichkeit. Zum Greifen Gewicht verlagern, Schulter mitnehmen, Kontakt halten, erst dann zurückziehen. Bei 25,15–25,55 s darf die Rolle nicht allein zur Kapsel schweben. Beim Gehen Standfuß oder Sockel verankern, Schwerpunkt über die Stützseite führen, freie Seite nachholen. Keine synchronen Kopfwippen und kein permanentes Leerlaufwackeln.

13–17 s Abflüge staffeln. Der Major verfolgt zwei Tauben, eine streift den Helm, er schiebt ihn aus der Sicht und sieht die letzte. 38,5–40,5 s Ducken schräg von vorn, mindestens ein Auge frei. Erwarteter Knall bleibt aus, Lid öffnet sich, Schultern sinken, Blick zum Nachbarn. 40,6–42,6 s wirkt der hohe Helm am langen dünnen Arm vom Körper gelöst. Armreichweite, Handkontakt und Fallbahn prüfen, dann den Helm kontrolliert an die Brust führen. 42,9–44,6 s ein erschöpfter Soldat stolpert, sein Nachbar fängt ihn ab. Zwei andere gehen unterschiedlich schnell weiter. Gleiche Figuren wie im Einstieg wiedererkennen.

## 4 · Zeitlupe mit der Taube

Die finale Sprechfassung bestimmt alle Zeiten. Hier die Anker der V2 bei 30 fps. Die frühere Torpedo-Szene ist eine Referenz für den Gefühlseffekt. Ein kurzer Moment wird plötzlich groß, das Umfeld zieht vorbei und danach kehrt die Geschwindigkeit mit Konsequenzen zurück.

- 28,60–28,87 s vom hinteren Dreiviertel ins parallel geführte Profil schneiden, Bewegung nach rechts beibehalten, vor dem Schnabel Platz lassen. Himmel statt grüne Krone hinter dem Körper.
- 28,87–29,07 s auf „hit“ ein kurzer trockener Impuls. Auf 25–30 % Simulationsgeschwindigkeit abbremsen. Kopf zieht ein, Auge schließt, Flügel verliert Spannung. Zwei bis drei Federn lösen sich am vorderen Flügelansatz.
- 29,07–29,60 s Kamera zieht in einem kleinen Bogen seitlich leicht voraus. Vordere Feder streicht weich unten vorbei. Die scharfe goldene Kapsel löst sich optisch vom Bauch, das Bein pendelt verzögert nach. Wind und Flügelschlag kurz zurücknehmen. Kein zusätzlicher Schütze.
- 29,60–30,35 s seitliches Profil halten, Kapsel und dünnes Bein mindestens 21 Frames klar getrennt. Kapsel bislang fast so dick wie das ganze Bein lang ist. Gelenk und Befestigung zeigen. Flügelspitze darf den Rand verlassen, Auge und Schnabel bleiben frei.
- 30,35–30,90 s Tempo weich zurückholen. Kamera hält ihre Höhe, Vogel sinkt sichtbar relativ zum Horizont. Vor dem unteren Bildrand fängt ein schwerer Schlag den Fall ab. Anschließend keine symmetrische, sofort gesunde Frontalpose. Blick hebt sich, erste Sicht auf den Schlag, zweiter Kraftaufwand.
- Zeitkurve auf Körper, Flügel, Federn, Bein und Umgebung konsistent anwenden. Kamera separat choreografieren. Neue Subframes aus der Simulation auswerten, keine kopierten Bilder. Audio und Schrift bleiben in Echtzeit. Bei erstem Geräusch und letztem Rückkehrschlag Bild/Ton prüfen.

## 5 · Praktische Eigenkontrolle

Python 3.9+ und ffprobe im PATH. Aus dem entpackten Ordner ausführen, Pfad zur MP4 anpassen.

```sh
python bildcheck.py shorts/pigeon/pigeon_v2_1080.mp4 pigeon.json
python bildcheck.py shorts/pigeon/pigeon_v2_1080.mp4 pigeon.json --check
```

Der erste Lauf schreibt neben der MP4 eine lokale HTML-Prüfseite mit wiederholbaren Ausschnitten und ein JSON-Protokoll. Öffne das HTML direkt neben dem Video. 1× für Wirkung, 0,25× für Fehler, zuletzt ganzer Film mit Ton. Für exakte Frames Decoder verwenden. Bei neuer Sprechfassung zuerst pigeon.json an die echten Zeiten anpassen. Für andere Folgen neue Liste mit eindeutigen IDs als [ID, Startsekunde, Endsekunde, Prüfziel] erstellen.

Für jedes Feld in pruefung nur bei tatsächlicher Sichtprüfung status auf „geprüft“ setzen, beobachtung konkret beschreiben und unter beleg den Pfad zum überprüften Clip oder Bild festhalten. In tiefe_shots für jede belegte Perspektive ein Objekt mit id aus der Shotliste, hoehe, fov, vordergrund und beleg eintragen. Prüfe Belegdateien selbst. --check gibt bei Lücken Exitcode 2 zurück. Die Prüfung kontrolliert Dokumentation und Farbangaben, kann weder echte Modellnutzung noch Bildqualität, Bewegung oder die Wahrheit einer Eintragung beurteilen. Bei fehlender Wiedergabemöglichkeit konkrete Lücke offen lassen. Neue Exporte und Pläne erhalten eigene Protokolle.

## 6 · Übergabe

Liefere den vollständigen neuen Export, einen kurzen Vorher/Nachher-Zusammenschnitt der drei Proben, Cast-Vergleich samt tatsächlichen Modell-IDs, vier belegte Tiefwinkel, Vergleich RGB/MP4 und die geänderten gemeinsamen Projektdateien mit Testresultat. Nenne die schlechteste verbliebene Szene. Keine Eigenfreigabe anhand von vier Einzelbildern. Die drei JPGs im Ordner Bildbelege sind Ausschnitte aus V2 zur Orientierung. Für Farbe und Timing immer die Originaldatei verwenden.
