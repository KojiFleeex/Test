# REGIE – cats (finaler Produktionsplan, Phase 2)
Regeln: `docs/SHORTS_REGIE.md` (Teil I). Alle Zeiten = Zeit im fertigen Video (Voice-Frame f = Zeit·30, Engine-Frame = f + PRE). Vertrag: `stories/cats_layout.js`, Wortmarken `cats_keys.js` (gen_keys.py).

## Grunddaten
- **Titel:** Why Ships Carried Cats
- **Kernfrage:** Warum hat ein Schiff ein Besatzungsmitglied, das nur schläft, und die Crew trägt es sogar an Bord?
- **Überraschende Antwort:** Ratten fraßen Vorräte, Holz und Taue; die Katze schützt das Schiff (Beispiel Simon, HMS Amethyst 1949, erste Katze mit der Dickin Medal).
- **Emotionale Entwicklung:** Schmunzeln (Umweg) → Neugier (Why?) → Ärger über die Ratten → Schadenfreude (Abkürzung) → Respekt (Simon) → warmes Lächeln (ein Auge).
- **Technik:** 30 fps, 1080x1920 (9:16), 43,4 s = 1302 Frames, PRE 3, Story `stories/cats.js`, Welt `catsworld.js`, Cast `catscast.js`, Render `bash run_seq.sh t_story.html out_cats 0 1304 "story=cats"`.

## Hook (Abschnitt 1, Schritt 2-3)
- **Frage der ersten drei Sekunden:** Warum weicht die ganze Crew einer schlafenden Katze aus?
- **Antwort-Ereignis:** Der Kapitän stoppt bei 6,3 s die Abfahrt, bis die Katze an Bord getragen ist (Sänfte), danach die Ratten.
- **Eröffnung 1 (Umweg, ChatGPT A):** 0 s Katze schläft groß auf rotem Kissen am Kai, hinter ihr ziehen zwei Matrosen ein dickes Tau, der vordere blickt nach unten · bis 1 s vorderer macht großen Bogen, hinterer sieht es zu spät, beide Sockel stoßen zusammen · bis 3 s beide ziehen fluchend am straffen Tau, die Katze kippt auf den Rücken, Pfoten oben.
- **Eröffnung 2 (Glocke, ChatGPT B):** 0 s Matrose holt zum Läuten aus, darunter schläft die Katze · bis 1 s Kapitän fängt den Klöppel · bis 3 s Finger an den Lippen, Crew zerrt lautlos am Tau.
- **Gewählte Eröffnung:** 1. Silhouette Katze auf Rot + zwei Matrosen im Zug ist in 160x284 lesbar, Handlung ab Frame 1 (Stoß), der Umweg lässt sich am Ende exakt wiederholen (Loop), keine zusätzliche Requisite.
- **Erste Sekunde stumm:** Zwei Matrosen schleppen ein Tau, einer macht einen Bogen um eine schlafende Katze, der andere rennt in ihn hinein.
- **Hook-Mechanismus:** Figur tut sichtbar etwas Seltsames (Umweg um ein Tier) + unmittelbar bevorstehende Konsequenz (Zusammenstoß).
- **Vier Hook-Fragen:** sieht zwei Matrosen mit Tau, schlafende Katze auf Rot · versteht sofort: die Katze blockiert den Weg und wird trotzdem geschont · Frage: warum darf sie das? · nächste Sekunde, weil der Stoß gleich passiert.

## Erzählbogen (Regie-Update V2, Werkzeugkasten)
- **Spannungsbögen:** 0-8,5 s Problem "Katze arbeitet nie, wird verwöhnt" → Frage "Why?"; 8,9-22,9 s Komplikation Ratten fressen alles (Keks → Fass → Tau → Koch); 22,9-28 s Lösungsversuch der Katze (Abkürzung); 28-38 s größere Konsequenz (Simon unter Beschuss); 38-43,4 s Auflösung (ein Auge, Tau hält).
- **Mini-Reveals / Vorbote / Callback:** 10,4-12,6 s Keks verschwindet rückwärts in die Ritze (Vorbote der Ratten) · 19,2 s Schwanzspitze im Loch · 25,6-28 s Katze wartet schon am Ausgang · 38-42,6 s Callback Tau + Kissen + Umweg, die Kerbe im Tau beweist es.
- **Strecke ohne Veränderung:** 3,3-6,0 s drei Gags hintereinander (schrubben, Ausguck, Nickerchen), gekürzt auf je ~1 s, jeder mit eigener Pointe (Spritzer auf der Nase, Fernrohr nickt weg, Katze rollt um).
- **Größenebenen:** L3 Quai 0-8,5 s → L2 Schiff/Hold-Aufklappen 12,6 s → L5/L6 Rattenhöhe + Tau-Makro 14-19 s → L3/L4 Hold-Querschnitt 25,6 s → L1/L2 Tischrand + Fluss 28 s → L4/L5 Medaille 34 s → L4 Tau 38 s.
- **Diorama-Mechanik / Reveal:** 12,6 s Bordwand klappt nach unten, Hold-Querschnitt wird sichtbar (gleiches Fass, gleicher Keks, gleiches Loch bleiben Anker); 28 s Tischkante: Fluss-Einsatz schiebt sich hinter die Fasskante.
- **Experiment / Vergleich:** entfällt: Thema ist Verhalten (Katze vs. Ratte), kein physikalischer A/B-Versuch; stattdessen intaktes Tau am Anfang gegen genibbeltes Tau mit Kerbe am Ende [CM-26].
- **Lebendige Welt:** Quai: Wellen am Kai, Möwe auf dem Mast, zweiter Matrose trägt Kiste im Hintergrund · Hold: Staubkörner im Lukenlicht, schwingende Lampe · Fluss: Wolkenschatten, Ufer-Baum, Sprühnebel, Wellen.
- **Lichtstimmungen:** 0-8 s Neugier (warmes Tageslicht) · 12-22 s Geheimnis (kühle Hold-Schatten, warmes Lukenlicht) · 22,9-27,2 s Zeitraffer Tag→Abend (Sonne flacher, warme Quelle weich auf kühl überblenden) · 28-38 s Gefahr (bedeckter Fluss, silbrig) · 38 s+ Erfolg (Anfangssonne zurück).
- **Nebenhandlung / Humor:** Blau ärgert sich über den Umweg, salutiert widerwillig bei "Why?", nimmt am Ende die Mütze ab (Callback). Knickohr stiehlt Keks, Krümel, nagt am Tau, schließt am Ende vorsichtig das Maul. Katze schläft in jedem Shot weiter, selbst die Ohren zucken.
- **Ende:** Beantwortet die Hook-Frage (Katze schützt das Tau); zusätzliche Erkenntnis: ein offenes Auge genügt. Mittel: Callback + Loop (Kamera läuft in die Startposition). Letztes Bild = Bild 0.
- **Reveal-Klang:** 12,6 s Bordwand klappt (Holzrastung, Scharnier), gleiche Signatur in jeder Folge.

## Zuschauerprüfung (VOR jeder Animation)
- **Themenprüfung:** Alle 7 Fragen ja (Paradox "Faulenzer ist unverzichtbar"); schwächste Stelle Mitte 22,9-28 s (Definition "Nachtwächter"), Gegenmaßnahme: Abkürzung der Katze als Handlung im Querschnitt.
- **Figuren als Schauspieler:** Blau weicht aus + stößt zusammen (0-1,3 s), schrubbt und bekommt Spritzer (3,3 s), trägt die Katze die Planke hoch und salutiert zähneknirschend (7,1-8,9 s), zieht am Ende die Mütze (41,5 s) · Ausguck schläft ein und schreckt hoch (4,3 s) · Kapitän stoppt mit flacher Hand und salutiert (6,4-8,5 s) · Koch greift ins leere Fass, drückt den Deckel aufs Loch (19,2-22,9 s) · Katze lässt Futter liegen, springt auf das Regal, wartet (22,9-28 s) · Knickohr stiehlt Keks, nagt, scheitert am offenen Auge.
- **Figuren erleben das Problem:** Blau: will am Kissen vorbei → stößt zusammen → muss die Katze tragen → akzeptiert am Ende. Koch: will Essen → Fass leer → drückt Deckel zu (scheitert, Ratte zieht Krümel ein). Katze: will schlafen → Ratte stört → nimmt die Abkürzung. Ratte: will Keks/Tau → die Katze wartet → zieht Maul zurück.
- **Reaktionszeit + erstes Bild:** Stoß 0,7-1,3 s, Reaktion bis 1,9 s; Koch-Reaktion 20,8-22,6 s; Katzen-Blick vor dem Ausgang 27,2-28 s (≥ 12 Frames Halt); Auge 39,5-40,6 s. Frame 0 zeigt Katze auf Rot + Tau + zwei Matrosen als erkennbare Form.
- **Stärkster Moment:** 25,6-28 s Katze wartet am Ausgang, Ratte kommt rückwärts: Zuschauer sieht beide Wege und entdeckt die Pointe vor den Figuren.
- **Drei langweiligste Stellen + Verbesserung:** 1) 8,9-12,3 s drei Lieferungen → ein rollendes Fass trifft den Sack, Keks rollt über die Tauwindung und wird rückwärts in die Ritze gezogen. 2) 22,9-28 s gehende Katze → Koch bietet Happen an, Katze lässt ihn liegen, nimmt die Abkürzung. 3) 34,4-37,8 s Umhängen und Gähnen → Medaille pendelt, Simon folgt ihr, Blick hängt an Schatten, alle drehen die Köpfe.
- **Unterhaltungs-Dimensionen (Plan):** Unterhaltungswert: Umweg-Stoß, Sänfte, Keks, ein Auge · Neugier/Spannung: "Why?" und danach "wie fängt ein Schläfer einen Dieb?" · Emotion: Simons Schreck, Blaus Respekt · Originalität: aufklappender Hold + eine Katze, die schon am Ausgang wartet.
| Beat (Zeit) | Warum jetzt weiterschauen? | Was will er als Nächstes wissen? | Was passiert sichtbar? | Emotion | Kürzbar? | Swipe-Risiko |
|---|---|---|---|---|---|---|
| 0–3 s | Zusammenstoß direkt vor einer schlafenden Katze | Wer ist das? | Ausweichen, Stoß, Katze kippt auf den Rücken | Schmunzeln | nein | niedrig |
| 3–6,3 s | drei Mini-Pointen | Warum arbeitet nur sie nicht? | Spritzer, Ausguck nickt weg, Katze dreht sich | Schmunzeln | ja (je 1 s) | mittel bei 4 s |
| 6,3–8,9 s | Kapitän hält ein ganzes Schiff an | Warum tragen sie sie? | flache Hand, Sänfte, Salut zähneknirschend | Staunen | nein | niedrig |
| 8,9–12,6 s | Fass rollt, Keks flieht | Wohin rollt der Keks? | Fass trifft Sack, Keks in Ritze | Neugier | ja | mittel bei 9,5 s |
| 12,6–19 s | Hold klappt auf, Ratten überall | Wie viel zerstören sie? | Augen, dicker Dieb, Loch, Tau reißt | Ärger | nein | niedrig |
| 19,2–22,9 s | leeres Fass, Schwanzspitze | Wer ist der Dieb? | Koch greift ins Leere, drückt Deckel zu | Mitgefühl | nein | niedrig |
| 22,9–28 s | Katze lässt Leckerli liegen | Wie fängt sie ihn? | Abkürzung auf dem Regal, wartet am Ausgang | Triumph | nein | niedrig |
| 28–34,4 s | Jahreszahl am bewegten Set | Hält das auch unter Beschuss? | Fluss, Amethyst, Napf rollt, Simon duckt sich, jagt Ratte | Spannung | nein | mittel bei 28 s |
| 34,4–38 s | Medaille pendelt | Was sieht Simon? | Blick an den Schatten, Köpfe drehen sich | Wärme | ja | niedrig |
| 38–43,4 s | gleiche Szene wie 0 s, Knickohr am Tau | Wird das Tau gefressen? | ein Auge geht auf, Ratte schließt das Maul, Mütze ab | Erleichterung | nein | niedrig |

## Schlüsselbilder
- **Schlüsselbild A (Rätsel):** 0,5-1,0 s · Katze auf rotem Kissen unten links, zwei Matrosen im Zug rechts oben dahinter, Tau mit sichtbarer Lücke · Kamera Kissenhöhe, FOV 82.
- **Schlüsselbild B (Mechanismus):** 17,6-19,2 s · Tau-Makro: Knickohr kappt zwei Fasern, die Tauwicklung hält, Gegenlicht · FOV 32.
- **Schlüsselbild C (überraschende Folge):** 27,2-28,0 s · Katze sitzt am Ausgang, Ratte kommt aus dem Fass-Schatten, beide Wege im selben Bild · FOV 46.
- **Vorschau (echter Moment im Clip):** 39,6 s · Katzengesicht oben, ein Auge offen, Knickohr mit offenem Maul vor dem Tau, heller Spalt dazwischen; liest sich klein als Blick-gegen-Dieb.

## Gestaltung
- **Maßstab (Objekt):** Fass und Tau neben Matrosen und Katze (Katze ~ Hüfthöhe der Matrosen), Ratte = halbe Katze.
- **Beweis-Detail:** Kerbe in der Tauwicklung (genibbelt, aber gehalten) + heller Spalt zwischen Tau und Pfote.
- **Farben (drei dominante):** Umgebung Holzbraun/Wassergrün #7a5a3a / #3f7a80 · Motivkontrast Rot #b3262d (Kissen) gegen Orange #e0872b (Katze) · Akzent Blau #2a5aa8 (Matrose, Tauwicklung).
- **Hauptlicht / Gegenlicht:** warme Sonne von links vorn (az 300, el 40), kühles Himmelslicht; im Hold warmes Lukenlicht von oben links, Gegenlicht auf Fasern.
- **Material Hauptobjekt / Bewegungsrichtung:** Hanftau (geflochten, Fasern), Holz-Fässer; Matrosen laufen im Hook nach links, Kamera folgt; Ratte läuft im Hold nach rechts, Katze diagonal.
- **Riskanteste Bewegung + Probe:** Katzen-Sprung aufs Regal + Ratte um die Fässer in 72 Frames, Probe 25,0-28,4 s (`probes` qa_plan) mit einfachen Körpern vor dem Rest.
- **Nur mit Miniaturbrett:** Bordwand klappt auf und zeigt Hold-Querschnitt, dann Fluss-Einsatz hinter der Fasskante (28 s).
- **Neue Technik:** Rack-Focus-Verfolgung eines Gegenstands durch eine Schnittwand (Keks als Match-on-Action vom Deck in die Ritze und im Hold-Querschnitt weiter, 10,4-14 s); zusätzlich Tag→Nacht-Lichtwechsel über Sonnenpfad ohne Licht-Pop (22,9-27,2 s). Aus ANIMATION_LIBRARY: Match on Action / Größenübergang, Sonnenpfad (`sunPath`).
- **Vorwissen genutzt:** CM-01 (Hook-Motiv ab Frame 0), CM-03 (Bildbeweis je Sinneinheit), CM-05 (Ränder 9:16), CM-07/08 (camTrack, kein Clipping), CM-09 (Licht ohne Pop), CM-16 (Hold-Wand deckend), CM-26 (intaktes Tau zuerst), CM-32 (Figuren handeln), CM-35 (Figuren in die Tiefe staffeln), CM-36 (Requisit in abgewandter Hand), Referenzszenen `dazzle_beinahe_treffer`, `dazzle_muetze_reaktion`.
- **Räumliche Skizze:** Quai Mitte-vorn (x -32..6, z 13..26), Schiff dahinter (z 5), Hold-Dollhouse vorn-rechts (x 11..37, z 14..36), Fluss mit Amethyst vorn-links (x -46..-17, z 22..39), Kamerawege: Hook seitlich am Quai entlang, Schwenk auf Planke, Kran/Abstieg ins Hold, Schnitt am Tischrand zum Fluss, zurück zum Quai.

## Sinneinheiten (Frames = Voice-Frames; Beleg-Frame f)
| Zeit / VO-Wort | Sichtbare Veränderung | Hauptmotiv + Bildposition | Kamera Start → Ende, Höhe, FOV, Fokus | Vordergrund / Tiefe | Mimik, Kontakt, Physik | Licht, Ton, Text | Sichtbarer Abnahmetest + Beleg-Frame (f) |
|---|---|---|---|---|---|---|---|
| 0–1,3 s "Every old … crew member" | Blau weicht aus, Hinter fährt auf, Stoß | Katze unten links, Matrosen oben rechts | seitlich am Quai mitziehen, Kissenhöhe, FOV 82, Fokus Katze+Blau | Tau vorn, Schiffswand hinten | Blau reißt Augen auf, Sockel stoßen | warmes Streiflicht, Seilzug, Doppelklack | Katze + Stoß + Tau lesbar, f 24 |
| 1,3–3,3 s "never touched a rope" | Bogen weiter, Katze rollt auf den Rücken | Katze Pfoten oben, Lücke zwischen Tau und Kissen | leicht anheben, FOV 66 | Matrosen mittig, Schiff hinten | Blau empörter Blick | Segelschatten, Nasenpfiff | Lücke sichtbar, f 80 |
| 3,3–4,3 s "scrubbed the deck" | Spritzer auf Blaus Nase | Blau + Bürste, Katze trocken hinten | Fahrt mit der Bürste, FOV 74 | Bürste vorn | Blau schielt | Glanz nasse Planken, Schrr-plipp | Tropfen auf Nase, f 118 |
| 4,3–5,3 s "stood watch" | Ausguck nickt ein, schreckt hoch | Ausguck oben links, Fernrohr kippt zum Kai | kleiner Schwenk abwärts, FOV 48 | Mast, Segel | Kopf nickt weg | Holzklick | Fernrohr zeigt Kissen, f 140 |
| 5,3–6,4 s "mostly napped" | Pfote über Augen, Planke hebt sich | Katze füllt Kreis | Kreis öffnet sich, FOV 36 | Planke hinten | Bauch hebt sich | Schnarcher, Scharnier | Pfote über Auge, f 164 |
| 6,4–8,5 s "refused … without him" | Kapitän stoppt Planke, Sänfte hoch | Kapitän oben, Sänfte unten | steil über Kapitänsschulter → rückwärts vor Sänfte, FOV 70/86 | Planke diagonal | flache Hand, Salut | Sonnenfleck auf Rot | flache Hand + Sänfte, f 220 |
| 8,5–8,9 s "Why?" | Blau salutiert widerwillig | Blau-Gesicht | fest, FOV 42, Fokus Gesicht | ruhiger Grund | Augenbraue hoch, Blick ins Objektiv | Musik kurz aus | Augenbraue sichtbar, f 255 |
| 8,9–12,6 s "barrels … rope" | Fass rollt, Sack, Keks in Ritze | Fass links, Keks mittig | zurück → dem Keks abwärts folgen, FOV 78→58 | Rampe vorn | Koch rutscht mit | Dauben rumpeln, Keks tickt | Keks vor Ritze, f 330 |
| 12,6–15,5 s "worst enemy … everywhere" | Bordwand klappt, Hold-Querschnitt, Augen in Dunkelheit | Fässer, Augenpaare | zurück und eine Etage tiefer, FOV 64→46 | Fasskanten | Augen blitzen auf | Lukenlicht, Holzrastung | Augenpaare in 3 Verstecken, f 430 |
| 15,7–19,2 s "Rats … ate … gnawed … chewed" | Knickohr auf Keks, Loch im Fass, Tau reißt Fasern | Knickohr, Tauschnitt | fest FOV 54/40/44/32 | Hold-Boden | Backen blähen sich, Faser streift Nase | Quiekser, Knack, Raspeln, Knirsch | Fasern + intakte Wicklung, f 560 |
| 19,2–22,9 s "cook opened … Empty again" | Koch greift ins Leere, Krümel, Pfote zieht ihn ein | Koch + Fass | Blick vom Fassboden hoch FOV 96 → Hand FOV 50 | Fassrand | Schultern sinken, drückt Deckel | Deckel saugt, Plopp | leere Hand + Schwanzspitze, f 640 |
| 22,9–25,6 s "You see, a cat … night guard" | Katze lässt Happen liegen, Ratte schleicht vorbei | Katze + Hand | Fokus Hand → Augen, FOV 55 | Hand vorn | Ohren drehen, Augen öffnen | Abendlicht, Pfotentipp | Happen liegt unberührt, f 735 |
| 25,6–28 s "patrols every corner … all night" | Ratte langer Weg, Katze Abkürzung, wartet | beide Wege gleichzeitig | frontal im Querschnitt, FOV 46, ruhig | Fass 1+2 | Ratte bremst, kehrt um | Trippeln, tiefer Landeton | Katze am Ausgang vor der Ratte, f 810 |
| 28–32,4 s "In 1949 … Amethyst … stuck … fire" | Fluss-Einsatz, Jahreszahl, Wasser steigt, Napf rollt | grauer Rumpf, AMETHYST | Tischrand → Schiff, FOV 58→62 | Ufer-Baum | Matrose fängt sich, Simon duckt sich | bedeckt, ferner Schlag | Name + Jahr + Napf, f 900 |
| 32,4–34,4 s "kept hunting its rats" | Simon zwischen Ratte und Proviant, jagt sie weg | Simon schwarz-weiß | Augenhöhe, Parallelfahrt FOV 72 | Proviant | zögert kurz, setzt nach | weiße Brust, Pfoten | Ratte verlässt Bild, f 990 |
| 34,4–38 s "first cat … Dickin Medal" | Medaille pendelt, Simon folgt, Schatten, Köpfe drehen | Simon + Medaille | behutsam näher FOV 38 → 48 | Hände | Simon richtet sich auf | Metallton | alle Köpfe in einer Richtung, f 1110 |
| 38–40,6 s "laziest sailor … saving the ropes" | Quai wie Frame 0, Blau sieht Knickohr, Katze öffnet ein Auge | Tau + Auge | sinkt auf Tauhöhe FOV 52 | Kissen vorn | Blau erstarrt | Anfangssonne | Auge offen, f 1190 |
| 40,6–43,4 s "never touched … eaten" | Ratte schließt Maul, geht rückwärts, Mütze ab, Loop | Tau mit Kerbe | fest FOV 40 → 60 → 82 | Kissen | Mütze deckt Linse, Katze atmet aus | Surren, Seilspannen | Kerbe + straffes Tau, f 1250 |

## Erstdurchgang-Mindeststandard (jede Zeile belegt oder "entfällt: Grund")
- [x] **Hook = Requisit + Figur + Material im selben Bild** (Tau + Matrose + Katze), das Tau kommt am Ende als Loop zurück (letztes Bild = Bild 0).
- [x] **Verborgener Mechanismus als Schnittmakro:** Tau-Makro 17,6 s, Fasern reißen, die Wicklung hält; danach Schnitt auf die Folge am Objekt (Kerbe 41,5 s).
- [x] **Aufzählung an EINEM festen Objekt:** Hold-Ladung (Fass, Sack, Tau) am selben Kai-Ausgang, jedes Element mit eigener Bewegung (Fass rollt, Sack kippt, Tau liegt gewickelt), Hände greifen zu.
- [ ] entfällt: Zeitraffer-Vergleich zweier gleicher Objekte, Thema ist Verhalten statt Material; ersetzt durch Tag→Nacht-Zeitraffer an einer Stelle (Hold-Querschnitt 22,9-27,2 s).
- [x] **Vorbote vor dem Ursachensatz:** Keks (10,4 s), Schwanzspitze (19,2 s), Augenpaare (14 s) vor "Rats".
- [x] **Beweis-Shot:** intaktes Tau (1 s) → genibbeltes Tau (17,6 s) → Kerbe + straff (41,5 s), Reaktion Blau.
- [ ] entfällt: Metall-Hero (kein Kupfer/Messing als Hauptobjekt); Medaille bekommt Metallglanz mit `studioEnv` (34,4 s).
- [x] **Schilder:** nur "AMETHYST" und "1949" als Hafenschild, 40-55 % Bildhöhe, geprüft per Pick-Render.
- [x] **Kamera:** `camTrack` aus `camera.js`, gerahmte Halte mit `noCreep`, Funktions-Keys nur aus `where/head`.
- [x] **Übergänge über das Material/Handlung:** Stoß → Kamera hoch, Bürstenstiel → Mast, Fernrohrkreis → Katze, Keks → Ritze → Hold, Fasskante → Fluss.
- [x] **Drei stumme Miniaturen vor dem Vollrender** (160x284): Welches Objekt ändert sich (Tau, Keks)? Wie lesbar (Fasern + Spalt)? Endbild zeigt Kerbe + Katze.
- [x] **Thumbnail-Szene:** `THUMBS` + `?tn=` (A Blick, B Ehrengast, C HERO?), Feed-Vergleich 180 px.

## Abgleich mit dem ChatGPT-Regiekonzept (CHATGPT_KONZEPT.md)
| Nr | ChatGPT-Vorschlag | Entscheidung | Begründung / Alternative |
|---|---|---|---|
| 1 | Hook A (Umweg mit Zusammenstoß) | übernommen | passt zu Silhouette und Loop |
| 2 | Katze auf rotem Kissen in Tragmulde, Tau mit sichtbarer Lücke | übernommen | gibt Farbanker + Beweis "never touched a rope" |
| 3 | Sänfte bei "refused" (6,4-8,5 s) | übernommen | macht den Rangunterschied sichtbar |
| 4 | Keks als roter Faden (Fass → Ritze → Hold → Dieb) | übernommen | ersetzt drei gleiche Lieferungen |
| 5 | Hold-Querschnitt durch klappende Bordwand | angepasst | Hold als separates Dollhouse vorn-rechts statt Platte an der Schiffsseite, gleiche Anker (Fass, Loch, Keks) |
| 6 | Katze nimmt die Abkürzung, wartet am Ausgang (Höhepunkt) | übernommen | stärkster Moment, Probe zuerst |
| 7 | Tag→Nacht-Wechsel im Hold 22,9-27,2 s | angepasst | Sonnenpfad statt eigener Lichtquelle, kein Licht-Pop |
| 8 | Hafen→Fluss durch Einsatz hinter Fasskante | angepasst | harter Schnitt an der Fasskante (verdeckt), Fluss-Einsatz steht fest vorn-links |
| 9 | Simon ernster, keine Verletzung, gemeinsame Kopfdrehung | übernommen | passt zum Thema und zum Humor |
| 10 | Katze und Kapitän ohne Dialog | übernommen | Figurenzeile nur beim Koch (Erzählerstimme) |
| 11 | Loop mit 24 Nachlaufframes als negative Zeit der Startanimation | übernommen | END 1302 = 43,4 s |
| 12 | Thumbnail A (Auge + Knickohr) | übernommen | Favorit, B Alternative, C nur HERO? |
| 13 | Knickohr als wiederkehrende Ratte, Matrose Blau als Zeuge | übernommen | Nebenhandlung mit Callback |

## Shotplan-Zeilen Bildregie (Korrekturrunde, docs/BILDREGIE.md; Soll = Wunsch, Ist = V2 gerendert, Stand 2026-12-16)
| Frames | Wer will was · Blick · körperliche Reaktion | Kamera zu den Augen · Schärfe · Lichtakzent (SOLL) | Ist in V2 |
|---|---|---|---|
| F0-41 | Matrose 1 will am Kissen vorbei, blickt nach unten, bremst; Matrose 2 sieht zu spät, prallt auf; Katze: nur ein Ohr zuckt | tief neben dem Kissen (Sockel-/Kissenhöhe), Tau diagonal, ferne Häuser weich; warme Kontur Fell, kühler Schatten unter der Mulde | Kamera y 2,0 (nicht Kissenhöhe), Tau diagonal ja, Katze ~1/5 Bildbreite, zweiter Matrose erst ab ~0,5 s sichtbar; Randlicht/Kontur nicht gezielt gesetzt; Ohrzucken im Cast vorhanden, nicht geprüft |
| F756-840 | Katze will die Ratte am Ausgang abfangen, setzt sich schon hin; Ratte will zum Proviant, bremst, kehrt um | ruhige enge Seitenansicht, Regal und Boden scharf, vorderes Fass aus der Achse; Ratte vor hellem Bodenstreifen, Licht am Regal kühlt ab | durchgehende Fahrt von oben (y 7-9), Fass links im Bild, Ratte erst ab F825 deutlich; kein heller Bodenstreifen, kein DOF-Fenster |
| F972-1030 | Simon will die Ratte vertreiben, zuckt zusammen, fixiert, stößt sich ab; Matrose folgt mit dem Kopf | Deckhöhe, Simon + Ratte im selben Laufweg, Aufbauten weich; heller Rand am schwarzen Fell | Kamera von oben (y 12) statt Deckhöhe; Simon/Ratte sichtbar, Rumpf füllt unteres Bildviertel; kein Randlicht, keine Matrosen-Kopfbewegung geprüft |
| F1139-1304 | Katze öffnet ein Auge, Ratte schließt Kiefer und weicht; Blau stoppt | Zahnhöhe, Fokus Kerbe → Auge, 2 s beide Tiere + Tau scharf; Sonnenrichtung wie Hook | hohe Kamera (y 5,6) von vorn: Katze, Ratte, Kerbe in einem Bild (F1232-1258), ~1 s statt 2 s; kein Fokuswechsel (Fokusfenster nur Cat-Kopf), Schluss an Hook angeschlossen |
