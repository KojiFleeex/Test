# REGIE – pigeon (finaler Produktionsplan, Phase 2)
Regeln: `docs/SHORTS_REGIE.md` (Teil I). Alle Zeiten = Zeit im fertigen Video (Voice-Frame f = Zeit·30, Engine-Frame = f + PRE). Vertrag: `stories/pigeon_layout.js`, Wortmarken `pigeon_keys.js` (gen_keys.py). Grundlage: CHATGPT_KONZEPT.md (Abgleich unten).

## Grunddaten
- **Titel:** How A Pigeon Saved 194 Soldiers
- **Kernfrage:** Wie kann ein Vogel 500 eingekesselte Soldaten retten, die von der eigenen Artillerie beschossen werden?
- **Überraschende Antwort:** Brieftauben kennen nur den Weg nach Hause; Cher Ami flog angeschossen mit der Nachricht am fast abgerissenen Bein zum Schlag, kurz danach schwieg die eigene Artillerie (Kausalität nur als „soon“, Quellenlage in SCRIPT.md).
- **Emotionale Entwicklung:** Spannung (alle ducken sich) → Fassungslosigkeit (eigene Granaten) → Hoffnung (Korb) → Bangen (leerer Korb, letzter Vogel) → Schock (Treffer) → Erleichterung (Ast überflogen, Stille) → Wärme (eine Hand).
- **Technik:** 30 fps, 1080x1920 (9:16), 47,9 s = END 1436 Voice-Frames (letztes Wort endet f 1419, 0,57 s Nachlauf [CM-23]), PRE 3, Story `stories/pigeon.js`, Welt `pigeonworld.js`, Cast `pigeoncast.js`, Render `bash run_seq.sh t_story.html out_pigeon 0 1438 "story=pigeon"`.

## Hook (Abschnitt 1, Schritt 2-3)
- **Frage der ersten drei Sekunden:** Warum kommt ausgerechnet ein Vogel aus der Deckung, während sich alle Soldaten ducken?
- **Antwort-Ereignis:** 26,4 s Cher Ami steigt mit der Kapsel am Bein auf, 37,5 s landet er am Schlag, 38,4 s bleibt der nächste Einschlag aus.
- **Eröffnung 1 (ChatGPT A, „alle runter, einer hoch“):** 0 s hinter dem Korbrand kippt ein Soldat rückwärts in Deckung, ein Kamerad zieht ihn am Riemen, links steigt Erde auf, rechts groß ein Taubenauge im Profil · bis 1 s der lose Helm (Delle) kreiselt auf dem Korbrand, die letzten Köpfe verschwinden · bis 3 s Cher Ami richtet sich zwischen Helm und Korb auf, sein heller Hals ragt als Einziger über die Deckung, zwei Augenpaare schauen hoch.
- **Eröffnung 2 (ChatGPT B, versperrter Weg):** 0 s aus dem Graben ein heller Waldweg, ein Soldat sprintet ins Licht · bis 1 s zwei graue Helme tauchen auf, er bremst, der Sockel schiebt Laub · bis 3 s senkrecht hoch zwischen Bäumen, ein Vogel breitet die Flügel aus.
- **Gewählte Eröffnung:** 1. Gegenläufige Bewegung (alles runter, eines hoch) liest sich in 160x284, Handlung ab Frame 0 (Riemenzug), Vogel und Soldaten im selben Bild, der Helm wird Running Gag, Auge/Blick sind identisch mit dem Schlussbild (Loop). Eröffnung 2 erklärt die Falle besser, die übernimmt der Kessel-Shot bei 5,5 s.
- **Erste Sekunde stumm:** Ein Soldat reißt einen anderen in den Graben, ein Helm fliegt, Erde spritzt, groß rechts ein Taubenkopf.
- **Hook-Mechanismus:** unmittelbar bevorstehende Konsequenz (Einschlag) + Figur tut etwas Seltsames (der Vogel bleibt oben) + Größenunterschied (Taubenauge groß, Soldaten klein dahinter).
- **Vier Hook-Fragen:** sieht Soldaten, die sich ducken, Erdfontäne, Taubenkopf · versteht sofort: hier wird geschossen, alle gehen in Deckung · Frage: warum bleibt der Vogel oben? · nächste Sekunde, weil der Helm noch kreiselt und der nächste Einschlag kommt.

## Erzählbogen (Regie-Update V2, Werkzeugkasten)
- **Spannungsbögen:** Bogen 1 0-11,9 s Problem: eingekesselt (5,5 s), dann eigene Granaten (7,9-11,9 s) · Bogen 2 12,1-20,1 s Lösungsversuch: Tauben, Fehlversuche (14,8 s), Korb leert sich, letzter Vogel · Bogen 3 20,8-32,3 s Komplikation: Schreiben unter Beschuss, Abflug, Treffer, Bein hängt · Bogen 4 32,6-39,5 s Entdeckung: er fliegt weiter, Heimweg über das Brett, Landung, Stille · Auflösung 40,4-47,9 s Auszug, eine Hand.
- **Mini-Reveals / Vorbote / Callback:** Vorbote 0,3 s erste Erdfontäne vor „shells“ · 9,1 s U.S. auf der Kiste neben dem feuernden Geschütz (Reveal: es sind die eigenen) · 17,2 s Stroh bewegt sich im letzten Fach · 32,6 s Steg klappt auf (Weg wird sichtbar) · Callback Helm (0,3 → 11,9 → 40,4 s), Kopfkippen (3,0 s → 19,1 s → 46 s), Auge Frame 0 = letztes Bild.
- **Strecke ohne Veränderung:** 20,8-26,2 s Schreiben (5,4 s): gefüllt mit Stift-Ruck, Erde auf dem Papier, Hand schützt Schrift, Cher Ami steigt selbst auf den Finger; Schnitt Papier → Kapsel bei 24,4 s.
- **Größenebenen:** L5/L4 Taubenkopf + Riemen (0-3 s) → L2 Mulde (3-5,3) → L1 Kessel (5,5) → L3 Schlucht (7,9) → L5 U.S.-Kiste (9,1) → L4/L3 Korb (12,1-16,8) → L5 Augen (17-20) → L6 Papier/Kapsel (20,8-26,2) → L4 Flug (26,4-32,3) → L1 Brett mit Steg (32,6-35) → L4 Schlag (35-38) → L3/L2 Auszug (38,4-44,6) → L4 Hand (44,6-47,9).
- **Diorama-Mechanik / Reveal:** 32,6-35,5 s zwei hochstehende Waldkulissen-Flügel zwischen Schlucht und Taubenschlag klappen wie Buchseiten flach auf den Tisch (Holzscharnier, Messingband), darunter liegt der Holzsteg, über den der Schatten der Taube läuft; derselbe Wald, an dem die Taube gerade vorbeiflog, öffnet sich (kein Schnitt auf ein anderes Modell).
- **Experiment / Vergleich:** entfällt: Geschichte einer Rettung, kein physikalischer Versuch; Vergleich nur als Größenkontrast (Vogel in einer Hand vor der Kolonne) und als Bumerang-Silhouette der Flügel.
- **Lebendige Welt:** Schlucht: Blätter rieseln nach jedem Einschlag, Rauchreste ziehen, Helme am Kamm bewegen sich versetzt, Soldaten in hinteren Reihen ducken sich gestaffelt · Batterie: Rückstoß, Pulverrauch, Bediener · Schlag: andere Tauben auf dem Dach nicken · Garten: Wolkenschatten, Blätter im Wind am Tischrand.
- **Lichtstimmungen:** 0-12 s Gefahr (Sonne flacher von rechts hinten, kühle Schattenmulde, Staub in Lichtstreifen) · 9,1 s Batterie im offenen warmen Licht (Kontrast „die da draußen“) · 17-26 s Nähe (warmer Sonnenpunkt in beiden Augen, Papier warm) · 26-32 s Gefahr im Flug (Wechsel Schatten→Sonne zwischen Stämmen) · 32,6-38 s Entdeckung (heller Holzsteg, warme Wand am Schlag) · 38,4-48 s Erfolg (Staub sinkt, Licht kehrt zurück, Gegenlicht am Schluchtausgang).
- **Nebenhandlung / Humor:** Helm mit Delle: fliegt im Hook ab (0,3 s), Besitzer greift ins Leere (1,5 s), Helm rollt bei 11,9 s in seine Hand zurück, bei 40,4 s schiebt er ihn vorsichtshalber erst am Gewehrschaft über den Rand, ein Blatt landet darauf, dann zieht er seinen Retter vom Anfang heraus und setzt den Helm auf. Einziger komischer Akzent nach dem Treffer ist das Blatt.
- **Ende:** Antwort: der kleinste „Soldat“ hat alle gerettet; zusätzliche Erkenntnis: die ganze Kolonne läuft hinter einem Vogel her, der in eine Hand passt. Mittel: Callback + Loop (Auge auf Frame-0-Position, Flügel streicht über die Linse, unter der Feder zurück auf Frame 0). Letztes Bild: Soldat hält Cher Ami (verbunden) in EINER Hand, dahinter die Kolonne bis über den Bildrand.
- **Reveal-Klang:** 32,6 s Steg-Flügel klappen auf (Holzscharnier + Rastung, gleiche Signatur wie Cats-Bordwand).

## Zuschauerprüfung (nach Skript und Storyboard, VOR jeder Animation)
- **Themenprüfung:** 7 Fragen ja (Paradox Vogel rettet 500, eigene Granaten); schwächste Antwort ist der ernste Ton (Krieg, Verwundung) → keine Gewaltbilder, Treffer nur über drei Federn + Taktbruch, Humor nur im Helm-Gag.
- **Figuren als Schauspieler:** Retter zieht den Gestürzten am Riemen (0-1 s) · Gestürzter greift ins Leere nach dem Helm (1,5 s), fängt ihn bei 11,9 s, hebt ihn am Gewehr (40,4 s) · Späher bricht seinen Ausbruch ab und rutscht zurück (5,5-7,7 s) · Funker zeigt leere Hände, fängt den Späher (6,3 s) · Major zieht den Funker unter den Stamm (8 s), will winken, zieht den Arm ein (10,6 s), öffnet den klemmenden Korb (12,1 s), wirft Tauben (14,8 s), Hand bleibt leer (16,5 s), stoppt den rollenden Stift (21 s), schützt die Schrift (23,5 s), bindet die Kapsel (25 s) · Bediener federt im Rückstoß (9,1 s) · Wart fängt die Taube, liest, Blick schnellt hoch (37,5 s) · Cher Ami: Kopfkippen (3 s), setzt einen Fuß auf den Rand (17,2 s), steigt selbst auf den Finger (24,4 s), fängt sich nach dem Treffer (30,7-32,6 s).
- **Figuren erleben das Problem:** Major: will Hilfe holen → kein Funk, eigene Granaten → Tauben bringen nichts (leere Hand) → letzter Vogel, schreibt unter Beschuss. Gestürzter: verliert den Helm → kriegt ihn zurück → traut sich als Erster wieder hoch. Cher Ami: soll fliegen → wird getroffen → sackt ab → fängt sich am Ast und fliegt weiter. Späher: will raus → Weg zu → rutscht zurück.
- **Reaktionszeit + erstes Bild:** Helm-Griff ins Leere 1,3-1,9 s (≥ 12 Frames) · Major-Arm sinkt 10,6-11,9 s · leere Hand 16,0-16,8 s · Blinzeln 19,1-20,1 s · Treffer-Kippen 28,5-29,4 s mit 13 Frames Zeitlupe · Stille 38,4-40,4 s (2 s Halt) · Pointe Hand 46,0-47,3 s fest. Frame 0 zeigt Taubenkopf + Soldaten + Erdfontäne als erkennbare Formen.
- **Stärkster Moment:** 30,7-32,6 s Kapsel schwingt bis zum Umkehrpunkt, der Ast kommt näher, in der Sprechpause streifen die Schwanzfedern das Laub und der Vogel gewinnt wieder Höhe: der Zuschauer bangt um Nachricht UND Vogel.
- **Drei langweiligste Stellen + Verbesserung:** 1) 0-5,3 s posierender Vogel vor Unschärfe → Riemenzug, Helm kreiselt, Reihen ducken sich, Taube steigt in die Lücke (ChatGPT). 2) 20,8-26,2 s Schreiben/Rollen/Binden → Stift-Ruck, Hand stoppt Stift, Erde aufs Papier, Hand schützt Schrift, Schnitt auf Kapsel, Taube steigt selbst auf den Finger. 3) 32,6-37,3 s Bumerang-Kind unterbricht → kein Kind; Flügel-V + Schattenbogen über den aufklappenden Steg, Schatten läuft die Wand des Schlags hoch.
- **Unterhaltungs-Dimensionen (Plan):** Unterhaltungswert: Helm-Running-Gag, Korb-Zählmontage, Stift-Ruck · Neugier/Spannung: drei Fragen lösen einander ab (Ausweg? hält die Kapsel? kommt noch ein Einschlag?) · Emotion: Blickkontakt Major/Taube, Treffer-Stille, Stille nach dem Beschuss · Originalität: Vogel mit Kapsel als Held vor Bohnenkopf-Soldaten, Steg klappt unter dem Flug auf.

| Beat (Zeit) | Warum jetzt weiterschauen? | Was will er als Nächstes wissen? | Was passiert sichtbar (Handlung, nicht nur Kamera)? | Emotion | Kürzbar? | Swipe-Risiko |
|---|---|---|---|---|---|---|
| 0–5,3 s | alle ducken sich, ein Vogel kommt hoch | warum bleibt der Vogel oben? | Riemenzug, Helm fliegt, Reihen ducken, Taube steigt | Spannung | nein | mittel bei 0,7 s (nur wenn Vogel posiert) |
| 5,5–7,7 s | letzte Lücke schließt sich | gibt es einen Ausweg? | Helme schließen den Ring, Späher rutscht zurück, Funker leere Hände | Beklemmung | nein | niedrig |
| 7,9–11,9 s | Granaten kommen näher | wer schießt da? | Einschläge am Y-Baum, U.S.-Kiste am feuernden Geschütz, Major zieht den Arm ein | Fassungslosigkeit | nein | niedrig |
| 12,1–16,8 s | Korb springt auf, acht Köpfe | kommt Hilfe? | Deckel springt, Tauben fliegen, Fächer leeren sich, Hand bleibt leer | Hoffnung → Enttäuschung | ja (Montage) | mittel bei 15 s |
| 17,2–20,1 s | nur noch einer | wer ist das? | Stroh bewegt sich, Fuß auf dem Rand, Blinzeln | Zärtlichkeit | nein | mittel bei 18 s |
| 20,8–26,2 s | Schreiben unter Beschuss | schafft er es rechtzeitig? | Stift rollt weg, Hand fängt ihn, Erde aufs Papier, Kapsel klickt, Taube steigt auf den Finger | Hektik | ja | mittel bei 23,2 s |
| 26,4–29,4 s | Schüsse auf den Vogel | wird er getroffen? | Steigflug, Mündungslichter, Splitter, drei Federn, Taktbruch | Schock | nein | niedrig |
| 29,4–32,6 s | Bein hängt, Ast kommt | hält die Kapsel? fliegt er noch? | Kapsel pendelt, Schlaufe hält, Ast, Schwanz streift Laub, wieder Höhe | Bangen → Erleichterung | nein | niedrig |
| 32,6–37,3 s | Brett öffnet sich | kommt er an? | Flügel-V, Steg klappt auf, Schatten läuft zur Hauswand | Staunen | nein | mittel bei 34 s |
| 37,5–40,4 s | Landung, Stille | hört es wirklich auf? | Wart fängt ihn, liest, Staub sinkt, kein Einschlag | Anspannung → Erlösung | nein | niedrig |
| 40,4–44,6 s | erster Kopf über dem Rand | wer kommt heraus? | Helm am Gewehr, Blatt, Kamerad wird herausgezogen, Kolonne | Erleichterung | nein | niedrig |
| 44,6–47,9 s | Pointe | – | eine Hand hält den Vogel vor der Kolonne, Kopfkippen | Wärme | nein | niedrig |

## Schlüsselbilder (vor dem Szenencode festlegen, Zeiten auch in qa_plan.json)
- **Schlüsselbild A (Rätsel):** 2,6 s · Cher Ami aufgerichtet rechts im Bild (Kopf auf 35 % Höhe), loser Helm auf dem Korbrand Mitte, dahinter abgetauchte Reihen, zwei Augenpaare unten links · Kamera Randhöhe, FOV 58.
- **Schlüsselbild B (Mechanismus):** 31,5 s · Kapsel am hängenden Bein im Gegenlicht, Schlaufe hält, Ast unten im Bild · Kamera unter dem Bauch, FOV 52.
- **Schlüsselbild C (überraschende Folge):** 39,0 s · Y-Baum, Staub sinkt, alle Köpfe eingezogen, kein neuer Einschlag (gleiche Achse wie 10,6 s) · FOV 58.
- **Vorschau (echter Moment im Clip):** 46,3 s · Soldat hält Cher Ami in einer Hand, dahinter die Kolonne mit Gewehren; klein lesbar als „Vogel in Hand vor vielen Helmen“.

## Gestaltung
- **Maßstab (Objekt):** Soldaten-Spielsteine (1,7) neben der Taube (Körper 0,42, leicht überhöht) und dem Weidenkorb (1,0 breit); Geschütze und Kolonne geben den großen Maßstab.
- **Beweis-Detail:** messingfarbene Kapsel am Bein mit Schlaufe (intakt 25 s → hängt 29,4 s → hält 31 s → Zettel beim Wart 37,8 s) [CM-26].
- **Farben (drei dominante):** Umgebung Tannengrün/Waldboden #2f4a34 / #6b5236 · Motivkontrast Taube Grau mit Petrol-Hals #8c939c / #1f7a7a gegen dunklen Wald · Akzent Messing/Gold der Kapsel #d6a64a (US-Oliv #6b6b3a für Helme, Deutsche Feldgrau #5a6168).
- **Hauptlicht / Gegenlicht:** warme Sonne von rechts hinten (az 60, el 34), kühle offene Schatten in der Mulde; Gegenlicht am Schluchtausgang und am Hals der Taube.
- **Material Hauptobjekt / Bewegungsrichtung:** Federn matt mit Schillerglanz am Hals (Sheen), Messingkapsel (`studioEnv`, `glossBand` auf „message“ 31 s); Flugrichtung im Bild von unten links nach oben rechts (zum Schlag).
- **Riskanteste Bewegung + Probe:** Flug mit Treffer, hängendem Bein und Ast (26,4-32,6 s): Flügelschlag, Pendel der Kapsel, Kamera hinter/unter dem Vogel durch Baumkronen; Probe 26,0-33,0 s mit einfacher Geometrie vor allem anderen.
- **Nur mit Miniaturbrett:** Waldkulissen-Flügel klappen wie Buchseiten auf den Gartentisch und legen den Heimweg (Holzsteg mit Messingband) zum Schlag frei, 32,6-35,5 s.
- **Neue Technik:** prozeduraler Vogelflug (Flügelschlag mit Taktbruch, Gleiten, Kurvenlage) + Pendel-Kapsel an lokalem Gelenk mit begrenztem Winkel + Verfolgungskamera mit Zeitlupe als Zeit-Remap (ANIMATION_LIBRARY Backlog „Tierflug/Verfolgung“); zusätzlich klappbare Kulissenflügel (Diorama-Mechanik).
- **Vorwissen genutzt:** CM-01 (Hook ab Frame 0), CM-03 (Bildbeweis je Sinneinheit), CM-05 (Ränder 9:16), CM-06 (Kapsel an der Hand/am Bein verankert), CM-07/08 (camTrack, kein Clipping durch Baumkronen), CM-12 (Fokus auf Auge), CM-20 (Zeitlupe friert Blätter nicht ein), CM-26 (intakt → Veränderung), CM-32 (Figuren handeln), CM-35 (Tiefe statt Seite), CM-36 (Requisit in abgewandter Hand), CM-39/42 (Handlung nicht verdeckt), CM-43 (Pointe in einem Bild); Referenzszenen `refs/dazzle_beinahe_treffer` (Verfolgungs-Zeitlupe), `refs/dazzle_muetze_reaktion` (Figurenreaktion), `refs/eiffel_hook_lupe` (Makro).
- **Räumliche Skizze:** Schlucht als Mulde links/Mitte (x -42..8, z 4..30, Boden y -2,6), US-Stellungen am vorderen Hang (z 16..26), deutscher Kamm hinten (z 0..4, y +3,5) und an den Flanken, Y-Baum auf dem Muldenboden (x -9, z 11), US-Batterie hinten rechts auf einem Hügel (x 30, z -26), Taubenschlag vorn rechts (x 34, z 26), dazwischen die zwei Kulissenflügel (x 12..30) über dem Steg; Kamerawege: Hook am Korbrand, Kran über den Kessel, Schnitt zur Batterie, Korb/Makros am Majorstand (x -16, z 21), Flug von der Mulde nach rechts oben, Brett-Totale, Schlag, zurück zum Y-Baum, Auszug entlang des Hangs nach vorn.

## Sinneinheiten (Frames = Voice-Frames; Beleg-Frame f)
| Zeit / VO-Wort | Sichtbare Veränderung | Hauptmotiv + Bildposition | Kamera Start → Ende, Höhe, FOV, Fokus | Vordergrund / Tiefe | Mimik, Kontakt, Physik | Licht, Ton, Text | Sichtbarer Abnahmetest + Beleg-Frame (f) |
|---|---|---|---|---|---|---|---|
| 0–1,0 s "In 1918" | Riemenzug, Helm fliegt, Erde links | Retter + Gestürzter Mitte, Taubenkopf groß rechts | Randhöhe, FOV 92 → 70, mitziehen | Korbrand vorn | Retter stemmt Sockel, Gestürzter kippt | Erde hell vor dunklen Tannen, Riemen knarzt | Riemen + Helm + Taube in einem Bild, f 15 |
| 1,0–3,0 s "500 soldiers … trapped" | Helm kreiselt, Reihen ducken, Taube steigt | Helm Mitte, Taube rechts | FOV 58, Halt am Helm | Korb | Gestürzter greift ins Leere | Halsreflex, Metall eiert | Taube als Einzige über der Deckung, f 78 |
| 3,0–5,3 s "forest … only a bird" | Mulde öffnet sich über die Schulter des Vogels | voll besetzte Mulde | über den Rand steigen, FOV 65 | Taubenschulter | Taube kippt Kopf, Major folgt ihrem Blick | Sonne zwischen zwei Stämmen, Gurren | Kopfkippen + Mulde, f 125 |
| 5,5–7,7 s "Germans … no way out" | Helme schließen die letzte Lücke, Späher rutscht zurück | Ring aus Helmen, Funker | schräg von oben L1 FOV 44 → tief am Hang FOV 75 | Hangkante | Funker zeigt leere Hände, fängt Späher | heller Boden zeichnet den Ring | Ring + leere Hände, f 205 |
| 7,9–9,1 s "Then the shells" | zwei Einschläge, zweiter an der Wurzel des Y-Baums | Y-Baum Mitte | seitlich L2 FOV 55 | Stamm vorn | Major zieht den Funker unter den Stamm | Sonnenkante auf Erdklumpen | Fontäne an der Wurzel, f 262 |
| 9,1–10,4 s "American shells" | Geschütz feuert, U.S. auf der Kiste | Kiste vorn, Rohr | L5 → L3 seitlich, FOV 64 | Kiste | Bediener federt zurück | warmer Blitz, Messing | U.S. lesbar neben feuerndem Rohr, f 300 |
| 10,6–11,9 s "Their own artillery" | gleiche Krone, Einschlag auf unserer Seite | Major, Arm | L3 FOV 49, halbe Armhöhe | U.S.-Ausrüstung vorn | Major will winken, zieht Arm ein; Helm rollt in die Hand des Gestürzten | Streiflicht auf Hand | Arm sinkt, f 345 |
| 12,1–14,4 s "one hope … basket of pigeons" | Deckel springt, acht Köpfe | Korb mittig | Korbhöhe, FOV 82 → 70 | Korbecken | Major weicht aus, ein Vogel schaut ihn an | Deckelschatten wandert weg | 8 Köpfe zählbar, f 420 |
| 14,8–16,8 s "sent them out … no help came" | Fächer leeren sich 8→5→2→1, Rückweg füllt sich mit Erde | Korb, Hand | feste Position FOV 53, Fokus zum Weg | Korb | Hand bleibt leer | Flügelschläge, dumpfer Schlag | leere Fächer + leere Hand, f 495 |
| 17,2–18,7 s "Only one bird was left" | Stroh bewegt sich, Fuß auf dem Rand | letztes Fach | langsam näher FOV 40 | Fachwand | Taube setzt einen Fuß | heller Schnabel im dunklen Fach | ein Vogel, sieben leere Fächer, f 545 |
| 19,1–20,1 s "His name was Cher Ami" | Blickkontakt, Blinzeln | Auge an Auge | L5 FOV 35, beide scharf | – | Major blinzelt, Taube kippt Kopf | Sonnenpunkt in beiden Augen | beide Augen scharf, f 590 |
| 20,8–23,0 s "Our artillery … on us" | Zeile wächst, Ruck, Stift rollt | Papier, Stift | L6 FOV 32, mit Stift | Erde | Handballen stoppt Stift | Blattschatten zittert | Stift gestoppt, f 650 |
| 23,2–24,4 s "For heaven's sake, stop it" | „stop it“ groß, Hand schützt Schrift | Schrift | senkrecht FOV 29 | – | Major drückt den Punkt | Papier warm | „stop it“ lesbar, f 712 |
| 24,4–26,2 s "the major wrote … tied the note to his leg" | Kapsel offen → zu, Taube auf Finger, Schlaufe zieht zu | Kapsel am Bein | L6 → L4 FOV 46 | Finger | Taube beugt sich vor | goldener Reflex, Klick | Kapsel sitzt am Bein, f 778 |
| 26,4–28,4 s "Cher Ami flew up … opened fire" | Steigflug, Mündungslichter am Kamm, Splitter | Taube | knapp hinter Schulter FOV 94 | Stämme | Major geht tief | Schatten → Sonne, zwei Knackser | Taube + Mündungslichter, f 835 |
| 28,5–29,4 s "He was hit in the chest" | drei Brustfedern, Taktbruch, Kippen (Zeitlupe) | Taube im Profil | FOV 50, kurze Zeitlupe | dunkles Grün | Körperspannung weg, Auge offen | Musik + Wind 8 Frames weg, weiches „pff“ | Federn + Kippen, f 868 |
| 29,4–30,7 s "His leg hung by a thread" | Bein hängt, Kapsel pendelt | Bein + Kapsel | unter dem Bauch FOV 48 | Himmel | Flügel sucht Halt | Luft kehrt zurück | hängendes Bein mit Kapsel, f 905 |
| 30,7–32,3 s "with the message still on it" | Kapsel am Umkehrpunkt, Ast kommt | Kapsel → Ast | Fokus Kapsel → Ast FOV 52 | Ast | erster kräftiger Flügelschlag | Messingreflex, Klick wie 25 s | Kapsel hält + Ast, f 945 |
| 32,6–34,8 s "You see … boomerang with wings" | über den Ast, Flügel-V, Steg klappt auf | Taube oben Mitte, Schatten | hochziehen L4 → L1 FOV 57 | Steg | Kurvenlage | klare Schattenform, Holzscharnier | Flügel-V + Schattenbogen + offener Steg, f 1030 |
| 35,0–37,3 s "only knows one way: home … kept flying" | Einflugloch erscheint, Schatten an der Wand | Loch, Taube | am Vogel vorbei aufs Loch FOV 68 | Hauswand | Schlag setzt aus, Wart öffnet Hände | warme Wand, dunkles Loch | Taube vor dem Loch, f 1095 |
| 37,5–38,4 s "He reached his loft" | Landung, Wart stützt, Zettel entfaltet | Hände + Zettel | zwei Einstellungen FOV 43 | Brett | Blick des Warts schnellt hoch | Fensterlicht, Papier | Zettel in der Hand, f 1140 |
| 38,4–39,5 s "and soon the shelling stopped" | Staub sinkt, kein neuer Einschlag | Y-Baum, eingezogene Köpfe | exakt Achse von 10,6 s, FOV 58, Halt bis 40,4 | Stamm | alle warten | Licht kehrt zurück, kein Knall | gleiche Achse, Staub sinkt, f 1180 |
| 40,4–42,4 s "194 men walked out" | Helm am Gewehr, Blatt, Kamerad herausgezogen, Kolonne | Helm, dann Reihe | rückwärts vor der Reihe FOV 72 | Hangkante | vorsichtiger Blick, fester Griff | Gegenlicht am Ausgang, Blatt auf Blech | Helm + Blatt + Griff, f 1235 |
| 42,7–44,6 s "500 soldiers with rifles and cannons" | Reihe zieht vorbei, Geschütz ruht | Gewehrläufe, Kolonne | tief an Sockeln vorbei FOV 78 | Läufe | stützen einander | Sonnenreflex am Lauf | Kolonne + Geschütz, f 1310 |
| 44,6–47,9 s "the one who saved them fit in a single hand" | Soldat hält Cher Ami in einer Hand vor der Kolonne, Kopfkippen, Flügel über Linse | Taube auf der Hand, Kolonne dahinter | L4 FOV 46, ab 46,0 fest, dann kurze Annäherung | Hand | Taube legt Flügel an, kippt den Kopf | Schillerhals, Gurren, Federwischen | Vogel in EINER Hand + Menge, f 1390 |

## Erstdurchgang-Mindeststandard (jede Zeile belegt oder "entfällt: Grund")
- [x] **Hook = Requisit + Figur + Material im selben Bild:** Korb + Soldaten + Taube (Federn/Hals), Auge und Korbrand kommen am Ende als Loop zurück.
- [x] **Verborgener Mechanismus als Schnittmakro:** Kapsel-Makro 24,4-26,2 s (Zettel rollt in die Kapsel, Schlaufe zieht zu), Folge am selben Objekt 29,4-32,3 s (hängt, hält) und 37,8 s (Zettel beim Wart).
- [x] **Aufzählung an EINEM festen Objekt:** acht Fächer des Korbs, jedes leert sich mit eigener Bewegung (Abflug, Flattern), Hände greifen zu.
- [ ] entfällt: Zeitraffer-Vergleich zweier gleicher Objekte – Rettungsgeschichte ohne Materialvergleich; ersetzt durch feste Achse Y-Baum vorher (10,6 s Einschlag) / nachher (38,4 s Stille).
- [x] **Vorbote vor dem Ursachensatz:** erste Erdfontäne 0,3 s vor „shells“; Stroh bewegt sich 17,2 s vor „His name“.
- [x] **Beweis-Shot:** Kapsel intakt (25 s) → hängt (29,4 s) → hält (31 s) → Zettel beim Wart (37,8 s), Reaktion Wart.
- [x] **Metall:** Messingkapsel und Geschütz mit `reflect.js studioEnv`, `glossBand` auf „message“ (31,3 s).
- [x] **Schilder:** nur „U.S.“ auf der Kiste (L5, 40-55 % Bildhöhe) und die Handschrift „stop it“; per Pick-Render über die Wortzeit geprüft [CM-27].
- [x] **Kamera:** `camTrack` aus `camera.js`, gerahmte Halte mit `noCreep`, Fokus/Kamera nur aus reinen Posen (`where`, `birdPos`) [CM-28/29].
- [x] **Übergänge über Handlung/Form:** Helm verfolgen (1 s), Hand fällt zum Korb (11,9 s), Flügel wischt durch (14,4 s), Papier rollt zur Linse (24,4 s), Ast zieht vorbei (32,3 s), runde Öffnung (37,3 s), Papierweiß als Zeitellipse (38,4 s), Lauf verdeckt Schnitt (44,6 s), Feder über Linse (Loop).
- [x] **Drei stumme Miniaturen vor dem Vollrender** (160x284): Was verändert sich (Kapsel am Bein, Korb leert sich)? Wie lesbar (Messing gegen Himmel, leere Fächer)? Endbild zeigt Vogel + Menge.
- [x] **Thumbnail-Szene:** `THUMBS` + `?tn=` (A eine Hand, B letzter Kopf im Korb „LAST“, C Steigflug mit Kapsel), Feed-Vergleich 180 px.

## Abgleich mit dem ChatGPT-Regiekonzept (CHATGPT_KONZEPT.md)
| Nr | ChatGPT-Vorschlag | Entscheidung | Begründung / Alternative |
|---|---|---|---|
| 1 | Hook A „alle runter, einer hoch“ mit Riemen und losem Helm | übernommen | stärkste stumme Lesart, liefert Running Gag und Loop |
| 2 | Shotplan entlang der Satzfenster (27 Zeilen) | übernommen | Grundlage der Sinneinheiten oben, Zusatzschnitte innerhalb der Sätze bleiben |
| 3 | Schreibszene mit Stift-Ruck, Hand schützt Schrift, Taube steigt selbst auf den Finger | übernommen | löst langweilige Stelle 2 |
| 4 | Bumerang-Kind streichen, Flügel-V + Schattenbogen | übernommen | Kind unterbräche den Flug-Spannungsbogen |
| 5 | Steg klappt wie Buchseite flach auf den Gartentisch | angepasst | zwei hochstehende Waldkulissen-Flügel klappen nach außen auf den Tisch, darunter der Holzsteg; so öffnet sich derselbe Wald, an dem die Taube vorbeifliegt (Diorama-Grundregel „gleiches Objekt öffnet sich“) |
| 6 | Schlussbild: große offene (Menschen-)Hand am Gartentisch | abgelehnt | Creator 2026-12-12: lieber OHNE Riesenhand; Alternative: der Soldat aus dem Hook hält den verbundenen Vogel in EINER Bohnenkopf-Hand vor der Kolonne – wörtlich „fit in a single hand“ und im Maßstab des Bretts |
| 7 | Thumbnail-Favorit „Eine Hand“ | angepasst | gleiche Alternative: Soldatenhand + Vogel groß im Vordergrund, Helme bis zum Horizont |
| 8 | Taube als Low-Poly-Tier (Petrol-Hals, rote Füße, Flügelbinden, Glanzpunkt) | übernommen | eigenes Tiermodell, Menschen bleiben Bohnenköpfe |
| 9 | Treffer knapp in Zeitlupe (4/13/10 Frames), 8 Frames Musik/Wind weg, drei Federn | übernommen | respektvoll, kein Gag |
| 10 | Deutsche nur als Helme/Schultern am Kamm, versetzte Kopfbewegung | übernommen | gesichtslos, kein Feindbild-Gag |
| 11 | Fernglas und durchtrenntes Telefonkabel entfallen; Funker zeigt leere Hände | übernommen | Kabel erklärt den fehlenden Funk nicht |
| 12 | Wart telefoniert nicht, Zeitellipse über Papierweiß | übernommen | keine erfundene Kausalität (Quellenlage „soon“) |
| 13 | Helm-Nebengeschichte (Delle, rollt zurück, am Gewehr hoch, Blatt) | übernommen | einziger komischer Akzent nach dem Treffer |
| 14 | Laufende Taube zurück zum Major streichen | übernommen | würde falsche Erklärung für ausbleibende Hilfe nahelegen |
| 15 | Abnahme: 0-5,3 / 26,4-37,5 / 38,4-48,2 stumm 360x640 vor dem Vollrender | übernommen | als Proben in qa_plan.json |
| 16 | Hintere Reihen instanziert, drei versetzte Duckbewegungen | übernommen | Performance RTX 3060 |
| 17 | Verständlichkeit: wessen Geschütz trifft den Y-Baum? U.S. nah ans Rohr | übernommen | Kiste direkt neben dem feuernden Geschütz, gleiche olivfarbene Helme |
| 18 | 1446 Frames, Nachlauf bis 47,4 s | angepasst | END 1436 (47,9 s): letztes Wort endet 47,3 s, ≥ 0,5 s Nachlauf [CM-23] |

## Nachträge aus dem Bau (Phase 3, 2026-12-17)
- Ende: die Taube liegt verbunden auf der Hand des **Taubenwarts** am Schlag (nicht des Hook-Soldaten); die Kolonne läuft über den Steg Richtung Schlag.
- 7,9 s: **Funker zieht den Späher** am Y-Baum-Loch zurück (statt Major zieht Funker); der Major winkt bei „own artillery“ zur Batterie.
- Einschlag am Y-Baum liegt **neben** dem Baum, nicht an der Wurzel.
- Korbdeckel mit Scharnier **links** (Rückseite bleibt frei für den Major, Vorderseite für die Kamera); Cher Ami steigt schon ab 0,3 s im Deckelspalt auf (Hook-Frage früher).
- Schreibkiste rechts neben dem Korb; Zettel von vorn oben lesbar, Major dahinter mit wenig Vorlage (sonst verdeckt der Helmrand das Papier).
- Stille 38,4–40,4 s: eigene Kamera aus dem Y-Baum-Bereich zurück zum Korb (vorher vom Stamm verdeckt).
- Treffer 28,9 s: Zeitlupe über `slowT`, Aufprall-Puff + fünf Federn; Lesbarkeit im Bild bleibt ein offener Punkt fürs Review.
