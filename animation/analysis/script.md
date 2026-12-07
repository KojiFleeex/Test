# SKRIPT-FORMEL und CAPTIONS (7 Videos v01-v07)
Quellen: transcripts/v0N_words.json (Wortzeiten, ASR-Auflösung ~0,02 s), Frames 480x854/30 fps. Rohdaten/Skripte: analysis/script/ (sent.json, v0N_cap.json, v0N_segs.json, cap.py, capstat.py). Keine Inhalte kopiert, nur Struktur/Zahlen.

## TEIL A - SKRIPT

### A1. Grundzahlen (pro Video)
| Video | Dauer s | Wörter | Wörter/s | Sätze | Ø Wörter/Satz | Median | längster Satz | Kurzsätze (≤6 w) | Pausen >0,25 s (Summe) |
|---|---|---|---|---|---|---|---|---|---|
| v01 | 64,8 | 235 | 3,63 | 21 | 11,2 | 10 | 21 | 7 | 3,6 s (12x) |
| v02 | 60,2 | 225 | 3,74 | 15 | 15,0 | 17 | 21 | 1 | 5,0 s (15x) |
| v03 | 66,5 | 245 | 3,69 | 12 | 20,4 | 17 | 41 | 0 | 3,5 s (11x) |
| v04 | 64,9 | 218 | 3,36 | 19 | 11,5 | 9 | 24 | 4 | 2,9 s (10x) |
| v05 | 64,4 | 246 | 3,82 | 27 | 9,1 | 9 | 19 | 8 | 2,5 s (7x) |
| v06 | 45,0 | 161 | 3,58 | 11 | 14,6 | 15 | 21 | 0 | 3,8 s (11x) |
| v07 | 38,6 | 145 | 3,75 | 10 | 14,5 | 12 | 26 | 2 | 2,7 s (8x) |
| Gesamt | | 1475 | Ø 3,65 (3,36-3,82) | 115 | Ø 12,8, Median 11 | | 41 | | max. Pause 0,62 s |

- Sprecher beginnt bei t=0,00 s in 7/7 (kein Intro). Video endet auf dem letzten Wort (Rest <0,2 s). Kein CTA, keine Frage am Ende, keine Moral.
- Zielformel Wortzahl = Dauer x 3,65 (55 s = 200 w, 40 s = 146 w, 65 s = 235 w).
- Rhythmus: Wechsel lange Sätze (17-24 w, Mechanismus/Setting) und Kurzsätze (1-6 w, Pointen: "See?", "Then another.", "Rail touching rail.", "Steer into the storm."). v05 (schnellster, 27 Sätze, 8 Kurzsätze) hat die höchste Wörter/s und die meiste Dialogdynamik; v03 (12 Sätze, Ø 20 w, kein Kurzsatz) ist am ruhigsten/"erzählerisch".

### A2. Beat-Zerlegung (Wörter / Sekunden / % der Laufzeit)
Beat-Schlüssel: H=Hook, S=Setting, E=Eskalation, M=Mystery/Wendefrage, P=Pivot, A=Analogie, X=Payoff/Twist.

**v01 (64,8 s, 3. Person, Vergangenheit)**
| Beat | Sätze | Zeit | Wörter | Notiz |
|---|---|---|---|---|
| H | 0-1 | 0,0-7,1 | 25 | merkwürdige Handlung + Zitat ("...run!") + Gelächter-Reaktion |
| S | 2-3 | 7,3-17,5 | 40 | "You see" hier = Exposition, nicht Pivot; Gegenseite macht sich lustig |
| E1 | 4-8 | 17,8-32,7 | 55 | "nichts passiert", Spott ("most expensive toy"), Außenseiter-Verbannung |
| E2 | 9-15 | 33,0-45,7 | 47 | es passiert doch; 2 Dialogzeilen, Wachen lachen ihn weg |
| M | 16 | 45,9-48,3 | 10 | "next morning ... rubble" (Folge zuerst, Ursache später) |
| P/X1 | 17-18 | 48,6-58,0 | 35 | Mechanismus ohne "You see" (74 %) |
| X2 | 19-20 | 58,0-64,8 | 23 | Skalierung ("One ... All eight ...") |

**v02 (60,2 s, 2. Person "Imagine your boss", Präsens)**
H 0-4,2 s 13 w | S 4,6-19,7 s 59 w (Szene + Satz "wait, I'm getting paid for this?") | E 19,9-42,2 s 90 w (paradise -> Isolation, 4 Eskalationsstufen) | M 42,4-49,0 s 26 w ("he's gone, nobody will tell you") | P 49,2-54,8 s 19 w "You see" bei 82 % | X 54,8-60,2 s 18 w. Keine Analogie.

**v03 (66,5 s, 3. Person, Präsens)**
H 0-3,4 s 16 w | S 3,8-11,9 s 30 w ("You see" = Setting) | E1 12,2-34,3 s 80 w | E2 34,4-47,3 s 48 w (Patrouille/Scharfschütze, "nichts passiert") | P 47,5-49,4 s 7 w "You see, that tree was never wood." bei 71 % | X 49,6-66,5 s 64 w (Reveal in 2 sehr langen Sätzen, 26+38 w). Kein Witz, keine Dialogzeile, keine Analogie. Thriller-Modus.

**v04 (64,9 s, 3. Person, Präsens)**
H 0-3,2 s 9 w | S 3,5-11,4 s 29 w ("You see" = Setting) | E 11,7-35,7 s 82 w (Chef-Dialog, Zeitungsspott) | M 36,0-40,1 s 11 w ("something weird happens") | E3 40,3-47,7 s 29 w (Pseudo-Sieg mit "See? Even your gaps know you were wrong.") | X 47,9-64,9 s 58 w (Gegenstück kippt). Physik (Wärmeausdehnung) wird NIE erklärt, nur gezeigt; kein klassischer Pivot, keine Analogie.

**v05 (64,4 s, 3. Person, Präsens/Mix) - Basis**
H 0-5,3 s 21 w (7-Wort-Satz + Bedrohung) | E 5,6-38,4 s 144 w (16 Sätze, 3-4 Dialogzeilen, Eskalation: Piraten -> Sturm -> Welle) | P 42,9-47,1 s 14 w "You see, sailors really carried oil just for this. They called it storm oil." bei 67 % | A 47,3-53,5 s 23 w ("Ever blown on a bowl of soup?" + 3 Kurzsätze) | Prinzip 53,6-56,0 s 11 w | X 56,0-64,4 s 33 w (Welle trifft die Piraten). Hook-Objekt ("cooking oil") kehrt als "soup" in der Analogie zurück.

**v06 (45,0 s, 2. Person ab Satz 4)**
H 0-4,2 s 14 w (Paradox "X is illegal, yet ...") | S 4,9-13,4 s 28 w | E 13,8-30,1 s 66 w (Du gewinnst, Du folgst dem Typen: Handlungsfaden in 2. Person) | P 30,4-32,8 s 10 w "You see, that window isn't part of ..." bei 68 % | X 32,9-45,0 s 43 w (Erklärung 28 w + Schlusspointe 15 w). Kein Witz-Satz außer trockener Schlusszeile, kein Dialog.

**v07 (38,6 s, 2. Person, Anleitungsform)**
H 0-3,6 s 14 w ("If you ..., you might ...") | S 4,0-13,1 s 36 w (Anleitung, "You see, first," = Aufzählungsmarker) | M 11,8-18,8 s 27 w ("here's the weird part" + Mechanik) | Witz 19,1-20,5 s 6 w "Sounds like the worst nap ever." | Wendung 20,7-22,9 s 10 w ("But Edison ... on purpose") | X-Mechanismus 23,2-33,7 s 35 w ("That's because ...") | Payoff 33,8-38,6 s 23 w (Callback an Hook-Objekt: "idea instead of the balls"). Kein klassisches "You see"-Pivot.

### A3. Strukturstatistik
| Merkmal | Messwert |
|---|---|
| Hook-Länge | 7 / 9 / 13 / 14 / 14 / 16 / 19 Wörter (Median 14); Dauer 1,7-5,0 s (Ø 3,6). Hook ist immer Satz 1, Sprecher t=0. |
| Hook-Typen | "He + absurde Handlung + Objekt" 4/7 (v01, v03, v04, v05; Figur namenlos, nur "He"); "X is impossible/illegal, yet/but ..." 2/7 (v02, v06); "If you ..., you might ..." 1/7 (v07) |
| Hook-Genauigkeit | Immer konkretes Objekt + Zahl/Ort/Gegensatz; nie das Prinzip. Enthält nie das Erklärwort aus dem Titel als Auflösung. |
| Erzählmodus | 3. Person "He" 4/7 (v01, v03, v04, v05), 2. Person 3/7 (v02 "Imagine your boss", v06 "you win a bucket", v07 "you put two plates"). Tempus: 5x Präsens, v01 Vergangenheit, v05 Mix. |
| "You see" | in 7/7 vorhanden. Echter Mechanismus-Pivot bei 67-82 % der Laufzeit (v02 82, v03 71, v05 67, v06 68). In v01/v03/v04/v07 zusätzlich frühes "You see" bei 5-11 % als Setting-Marker. v01/v04/v07 enthalten den Reveal ohne Marker ("Inside the jar hung...", "That's because..."). Reveal-Beginn insgesamt bei 60-82 % (Median 71 %). |
| Mystery-Frage | nur 2 echte Fragen als Mystery (v01-"Did your frogs..."ist Spott, v02-"wait, I'm getting paid?" Gedanke, v05-"Ever blown on a bowl of soup?" Analogie-Frage). Mystery-Funktion wird meist per Aussage erfüllt: "something weird happens", "the next morning ... rubble", "he's gone", "here's the weird part". Fragen gesamt: 1/1/0/1/3/0/0. |
| Analogie | nur v05 ("bowl of soup") klar; v01-v04, v06, v07 erklären direkt oder zeigen nur. Alte Bibel (20 Videos) hatte häufiger "Ever ...?"; hier 1/7. |
| Dialogzeilen (direkte Rede) | v01 3, v02 2 (inkl. Gedanke), v03 0, v04 2, v05 3-4, v06 0, v07 0. Meist <=12 w, immer in der Eskalation, immer Zweifler/Chef/Kapitän. |
| Witz-Typen | (1) Spott der Gegenseite als Dialog (v01 "toy guy", v04 "Even your gaps know you were wrong", v05 "making soup?"); (2) Understatement/Deadpan (v02 "scrolling like he's on vacation", v07 "Sounds like the worst nap ever", v06 "flashing and screaming"); (3) rhetorische Frage-Pointe (v05 "Why waste a cannonball when the storm will do it for free?"); (4) Running Gag Steigerung (v01 "laughed harder"); (5) trockene Schlusszeile (v02, v06 "on paper, nobody gambles"). v03: 0 Witze. Ø 1,3 Witze/Video, alle in Mitte oder letzte 2 Sätze. |
| Letzte Zeile | 14-38 w, 3,9-9,5 s, Ø ~19 w. Endet: v01 Skalierung/Stakes ("...right underneath them"), v02 ironische These, v03 Beschreibung des Mechanismus-Bildes, v04 visuelle Katastrophe mit Vergleich ("like a snake"), v05 visuelle Retourkutsche (Welle auf Piraten), v06 ironische Pointe, v07 Callback an Hook-Objekt. 0/7 mit Moral, Frage, CTA, "and that's why". |
| Titel-Formel | "The [Adj/Objekt] [That Verb ...]" 3/7 (v01, v03 "The Strangest Tree...", v06 "The Window That ..."), "The Job Nobody Wants in Japan" 1/7, "Why [Subjekt] [überraschendes Verb]" 2/7 (v04, v05), "Your [Ding] [Kategorie]" 1/7 (v07). 4-8 Wörter, benennt das OBJEKT/den Ort, nicht die Aktion/Lösung. Der Hook beschreibt dagegen die Handlung der Figur (konkretes Verb) -> Titel = Kuriositätslücke aufs Thema, Hook = Kuriositätslücke aufs Verhalten; beide lösen nicht auf. |

### A4. Verbesserte Skript-Vorlage (strukturell, themen-neutral)
Ziel 55-65 s, 3,6 Wörter/s => 200-235 Wörter, 12-25 Sätze.
```
[0.0-4 s | 10-16 w]  HOOK - ein Satz, Fakt-Ton, keine Einleitung.
   Typ A: "He [Verb] [absurdes Objekt] [Detail/Zahl]."   (3. Person, Figur namenlos)
   Typ B: "[Normaler Zustand] is [illegal/impossible], yet/but [Gegenteil]."
   Typ C: "If you [Handlung], you might [Überraschung]."
[4-7 s | 5-8 w]     REAKTION - Spott/Lachen/Zweifel (kurz). Pflicht bei Typ A.
[7-17 s | 25-40 w]   SETTING - "You see, ..." darf hier als Marker stehen. 1 Ort, 1 Gegner/Rivale, 1 Zahl, 1 Einsatz.
[17-45 s | 90-140 w] ESKALATION - 3-5 Stufen, jede Stufe = neues Bild (Szenenwechsel) + Eskalationswort
                      (but / then / so / meanwhile / deeper in). Mind. 2 Dialogzeilen (<=12 w) des Zweiflers,
                      1-2 Witze (Deadpan/Spott/Rhetorikfrage). 1 "Scheinsieg"-Stufe (Held scheint zu verlieren oder Gegner gewinnt).
[~70 % der Zeit]     MYSTERY-BEAT - 1 Satz "something weird happens" / "the next morning ..." / "nobody will tell you where he went" (Folge vor Ursache).
[~70-78 %]           PIVOT - "You see, [kurzer 7-14-w-Satz mit dem Kernfakt]." (Name des Prinzips in <=5 Wörtern)
[+10-15 %, 20-35 w]  ANALOGIE - alltagsnah, 1 Frage + 3 Kurzsätze ("Ever [Alltagshandlung]? [Beobachtung]. But [Kontrast]. Because [Kausal].") 
                      Objekt aus dem Hook als Analogie wiederverwenden (Rückbezug).
[letzte 8-10 s | 14-25 w] PAYOFF - 1-2 Sätze: das Bild, in dem sich die Eskalation entlädt (visuell, konkret, ironisch), endet auf einem Substantiv/Objekt, letzte Silbe = Videoende.
```
Alternative Struktur "Bild statt Erklärung" (v03/v04): Pivot und Analogie weglassen, Reveal als 2 lange Sätze (26-38 w) im letzten Viertel, endet auf Vergleich ("like a snake") - nur wenn das Bild selbsterklärend ist.

### A5. Checkliste (vor Sprachaufnahme/TTS)
1. Satz 1 hat Verb + konkretes Objekt + Gegensatz/Zahl; <= 16 Wörter; kein "Imagine"/"Today"/Name/Jahr als Einleitung.
2. Hook-Dauer <= 5 s; Wort 1 startet bei 0,00 s.
3. Titel nennt Objekt/Thema, NICHT die Auflösung; Hook nennt Handlung, NICHT den Mechanismus.
4. Wörter = Dauer x 3,6 (+-5 %); längste Pause <= 0,6 s, Summe Pausen >0,25 s <= 5 s.
5. Satzlängen: Ø 11-15 w, mind. 20 % Kurzsätze (<= 6 w) als Pointen, kein Satz > 26 w außer im Reveal (max. 2 Sätze bis 40 w).
6. 2-3 Dialogzeilen in der Eskalation (Zweifler), je <= 12 w, ohne Anführungsstriche sprechbar.
7. 1-2 Witze (Deadpan/Spott/rhetorische Frage), mind. einer in der zweiten Hälfte der Eskalation, einer im Schluss möglich.
8. Mystery-Beat bei ~65-72 %; Pivot "You see," bei 67-78 %; Reveal-Beginn nie vor 60 %.
9. Mechanismus in <= 3 Sätzen (<= 40 w) erklärt; wenn Analogie: Alltagsobjekt, <= 30 w, mit Rückbezug zum Hook.
10. Schluss: 14-25 w, konkretes Bild/Ironie/Callback, kein Moral-/CTA-/Frage-Ende, Video endet im Moment des letzten Worts.
11. Jeder Satz = 1 Bildwechsel (Kamera/Szene); Zahlen ausschreiben für TTS ("twenty yards").
12. Keine Namen von Figuren (nur "he"/"the captain"/"your boss") - hält 3D-Figuren generisch.

### A6. Vergleich mit altem Skill
STYLE_BIBLE.md (20 Videos): Hook 10-16 w -> hier 7-19 (Median 14, 3 von 7 mit <=13). Satzlänge Median 13,5 -> hier Median 11, Ø 12,8, v05 nur 9. Wörter/s 3,5-4,1 (Median 3,7) -> hier 3,36-3,82 (Ø 3,65), bestätigt. Pivot "You see" 14/20 -> hier 7/7 vorhanden, aber nur 4/7 als Mechanismus-Pivot bei 67-82 %, sonst Setting-Marker (5-11 %). Die Bibel sagt "Mystery-Frage ~1/Video": hier meist Aussage, nicht Frage. "1-2 Exaggeration-Witze": bestätigt (Ø 1,3), v03 null. "Everyday Analogie häufig": hier nur 1/7.
templates/SCRIPT_example.md ("Bridge"): ~190 w ohne Dialogzeile, Hook 11 w ok, Pivot "You see" bei ~65 % ok, Analogie (Schaukel) ok, Schluss ironisch ok. Lücken ggü. Referenz: (a) 0 Dialogzeilen (Referenz 2-4), (b) keine Reaktions-/Spottzeile direkt nach dem Hook, (c) kein ausdrücklicher Mystery-Beat vor dem Pivot, (d) nur ~3,3 w/s bei 55 s -> auf 3,65 w/s anheben (200 w), (e) nur Langsätze mittendrin: Kurzsätze (<= 6 w) fehlen fast ganz (Referenz 20 % der Sätze), (f) Hook-Objekt kehrt nicht im Schluss/Analogie zurück (Callback fehlt).

## TEIL B - CAPTIONS (gemessen an Frames)
Messung: Frames über Maske (min-Kanal >225 und schwarz-umrandet) in y 480-720, 7 Videos, alle Frames (13.200 Frames). Detail an v05 t=10 s ("he doesn't", Pixelprofile).

| Merkmal | Messwert |
|---|---|
| Präsenz | 98,4-99,9 % aller Frames, durchgehend ab Frame 0 bis Ende; nie leere Pausen >3 Frames |
| Font-Charakter | schwere geometrische/humanistische Bold-Sans (Montserrat-ExtraBold/Poppins-ExtraBold-Charakter): Doppelstock-"a", einstöckiges "g", ausgeprägte Gewichtung, enge Laufweite (Buchstaben berühren sich fast, Outline füllt die Lücken). Keine Serifen, nicht kursiv |
| Schriftgröße | Oberlänge ("h") weiß 24 px bei 854 px Höhe (2,8 % der Bildhöhe, 5,0 % der Bildbreite); x-Höhe 17 px (2,0 %); Gesamtbox inkl. Outline 36-44 px (4,3-5,2 % der Höhe). => Cap-Höhe ca. 2,7 % der Bildhöhe, Font-Size ca. 32 px bei 480 w = 6,7 % der Breite => 72-73 px bei 1080x1920 |
| Position vertikal | Oberkante Box 582 px, Unterkante 624 px (Mittelwert über 7 Videos: y0 582-583, y1 624); Baseline y=612 px => 71,7 % von oben; Box-Mitte 603 px = 70,6 % von oben. Horizontal exakt zentriert (x-Mitte 240 px = 50,0 %). Konstant in allen Videos, kein Springen |
| Füllfarbe | reines Weiß #FFFFFF (gemessen 254/254/254) |
| Outline | schwarz #000 (0,0,0), außen: 3 px oben, 3-4 px unten, 2-3 px seitlich bei 480 w => 6-7 px bei 1080 w; Ecken gerundet (round join) |
| Schatten | kein weicher Schatten/Blur nachweisbar (Hintergrund neben Text unverändert); höchstens ~1 px Versatz nach unten (Unterkante der Outline 1 px dicker) => hartes Drop-Shadow 0 2px 0 #000 bei 1080 w möglich, optional |
| Wörter pro Einblendung | Ø 1,65-2,11 (gesamt ~1,8); Verteilung grob: 1 Wort ca. 36 %, 2 Wörter ca. 33 %, 3 Wörter ca. 15 %, >=4 ca. 6 % (Messrauschen möglich); Gruppierung: Funktionswort + Inhaltswort ("a jar.", "Your new", "he doesn't", "a genius,"); Wechsel an Satzzeichen, nie über einen Satzanfang hinweg |
| Einblenddauer | Median 9-13 Frames (0,30-0,43 s), p10 3-5 Frames, p90 20-27 Frames |
| Breite | Median 105-130 px (22-27 % der Breite), p90 170-255 px (35-53 %), Max 345 px (72 %) |
| Timing vs. Wortbeginn | Einblendung bei Wortbeginn: Median -0,6 Frame (also 0-1 Frame VOR dem ASR-Wortstart), p10 -4 Frames, p90 +2 Frames. Interpretation: Gruppenwechsel exakt auf dem ersten Wort der Gruppe, Auflösung des Transkripts +-2 Frames; kein spürbarer Nachlauf |
| Animation | keine: Hartschnitt, bbox-Breite/-Höhe konstant ab dem 1. Frame der Gruppe (z. B. v05 Gruppe f123-132: 86x35 px in jedem Frame). Kein Pop, kein Scale, kein Fade, kein Slide |
| Groß/Klein | Satzfall wie im Skript: Satzanfang groß ("He", "Then", "Imagine"), sonst klein; Eigennamen/ "I" groß; nie komplett VERSAL |
| Interpunktion | sichtbar: Komma, Punkt, Fragezeichen am Ende der letzten Wortgruppe ("again?", "run.", "dropped,"); "!" erscheint als "." in den Stichproben (v01 "guy."), also kann "!" weggelassen/als "." gesetzt werden |
| Hintergrundbezug | keine Box/Balken hinter dem Text; Lesbarkeit nur durch Outline |

### B2. Remotion-Spezifikation (optional, 1080x1920, 30 fps)
Regel im Skill: weiterhin nur auf Wunsch; wenn aktiv, exakt so:
```tsx
// src/Captions.tsx
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Montserrat';
const {fontFamily} = loadFont('normal', {weights: ['800']});   // Alternative: Poppins 800

type W = {w: string; s: number; e: number};          // Sekunden, aus words.json
const FUNC = /^(a|an|the|to|of|in|on|at|and|or|but|so|he|she|it|we|you|i|his|her|your|my|is|was|are|be|he's|it's|you're|that|this|not|no|for|with|by)$/i;

export function group(words: W[]): {text: string; s: number}[] {
  const out: {text: string; s: number}[] = [];
  let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({text: cur.map(x => x.w).join(' '), s: cur[0].s}); cur = []; } };
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const endPunct = /[.,?!]$/.test(words[i].w);
    const next = words[i + 1];
    const wantMore = cur.length < 3 && next && !endPunct &&
      (cur.length === 1 && FUNC.test(words[i].w.replace(/[^\w']/g, '')) ||    // Funktionswort + Inhaltswort
       cur.length === 2 && FUNC.test(words[i].w.replace(/[^\w']/g, '')));
    if (!wantMore) flush();
  }
  flush();
  return out;
}

export const Captions: React.FC<{groups: {text: string; s: number}[]}> = ({groups}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame + 0.6) / fps;                        // 0,6 Frame Vorlauf (gemessen -0,6)
  let idx = -1;
  for (let i = 0; i < groups.length; i++) if (groups[i].s <= t) idx = i; else break;
  if (idx < 0) return null;                             // nach dem Ende bleibt die letzte Gruppe stehen (Referenz: durchgehend)
  const text = groups[idx].text.replace(/!/g, '.');
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: 1314,       // Baseline ca. y=1376 (71,7 %); Feinjustage: Baseline messen
      height: 72, display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
      pointerEvents: 'none',
    }}>
      <span style={{
        fontFamily, fontWeight: 800, fontSize: 73, lineHeight: '72px', letterSpacing: '-0.01em',
        color: '#FFFFFF',
        WebkitTextStroke: '13px #000000',          // zentriert auf der Kontur => 6,5 px sichtbar außen
        paintOrder: 'stroke fill',                  // Füllung über der Kontur
        strokeLinejoin: 'round',
        textShadow: '0 2px 0 #000',                  // optional, hartes 2-px-Schatten
        whiteSpace: 'nowrap', textAlign: 'center',
        maxWidth: 780,                                // Referenz-Max 72 % = 780 px; Gruppen max. 3 Wörter / ca. 20 Zeichen
      }}>{text}</span>
    </div>
  );
};
```
Werte-Tabelle (Referenz 480x854 -> unser 1080x1920, Faktor 2,25): Font-Size 73 px; Outline außen 6,5 px (stroke 13 px mit paint-order); Baseline y=1376 (71,7 %); Box-Mitte y=1356 (70,6 %); Zentrierung exakt 540 px; Hartschnitt ohne Transition; Gruppenwechsel = Wortstart minus 0,6 Frame; Gruppen 1-3 Wörter (Ø 1,8), max. ca. 20 Zeichen; Satzzeichen ,.? sichtbar, ! -> "."; Satzfall; keine Hinterlegung.
Hinweis: Das Font-Metrik-Offset (top:1314) ist aus Montserrat-Werten (Ascent .968/Descent .251) berechnet; in einem Probe-Frame Baseline kontrollieren (Soll-Pixel y=1376), ggf. top anpassen. Fallback ohne paint-order: 8-fach text-shadow Ring mit 6 px Radius.

## NEU GEGENÜBER ALTEM SKILL
- Captions sind quantifiziert: 1-3 Wörter (Ø 1,8), Satzfall MIT Zeichensetzung (alte Bibel: nur "one word, hard swaps"), Position 70,6 % von oben (nicht "lower-middle"), Schrift 73 px @1080, Outline 6,5 px schwarz, kein Schatten-Blur, keine Animation, Wechsel auf Wortbeginn -0,6 Frame.
- Pivot "You see" ist nur in 4/7 echter Mechanismus-Pivot (67-82 %), sonst Setting-Marker bei 5-11 %.
- Reveal-Position 60-82 % (Median 71 %), Mystery meist als Aussage, nicht Frage.
- Dialog (2-4 Zeilen) und Kurzsatz-Anteil (20 %) als messbare Mindestwerte; v03-Modus ("Bild statt Erklärung") als Alternativstruktur.
- Titel/Hook-Trennung: Titel = Objekt/Thema-Lücke, Hook = Handlungs-Lücke.

## TOP-5 VERBESSERUNGEN
1. SCRIPT_example.md um Dialogzeilen (2-3), Reaktionszeile nach dem Hook, expliziten Mystery-Beat bei ~70 % und Callback im Schluss ergänzen; Wortzahl auf 3,65 w/s x Dauer festlegen (55 s = 200 w).
2. Satzrhythmus erzwingen: Ø 11-15 w, 20 % Kurzsätze <= 6 w, Reveal-Sätze bis 40 w nur im letzten Viertel (Checkliste A5 in den Skill übernehmen).
3. Reveal/Pivot bei 67-78 % der Laufzeit legen; Analogie nur 20-30 w mit Hook-Objekt-Rückbezug.
4. Optionale Captions-Komponente mit obiger Spezifikation (Montserrat 800, 73 px, Stroke 6,5 px, Baseline 71,7 %, Hartschnitt, Satzfall mit Zeichensetzung, 1-3 Wörter, Wechsel -0,6 Frame vor Wortbeginn) in templates/ ablegen.
5. Titel und Hook getrennt prüfen: Titel nennt Objekt ("The X That ...", "Why X ..."), Hook beschreibt konkrete Figur-Handlung mit Gegensatz; Schluss immer als Bild/Ironie/Callback, nie als Moral oder CTA.
