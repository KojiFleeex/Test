# Figuren-Design über 7 Videos (v01-v07)

Material: 78 Frames (`characters/raw/`), 30 Kopf-Crops 4x nearest (`characters/crops/h00..h29_*.png`), 8 Ganzkörper-Crops 3x (`crops/body0..7_*.png`), Kontaktbögen `characters/hs0-2.png`, `bodies.png`. Rohmessung: `characters/probe.json` (Skript `probe.py`, Kopfzentren in `heads.json`).
Methode: Strahlen vom Kopfzentrum, Ink = max(RGB)<105. Genauigkeit: W/H ±8 %, Strichstärke ±1.5 px. Haare/Hüte verfälschen Oberkante (H/W dort nur geschätzt). Frames 480x854; W = Kopfbreite in px.

## 1. Messwerte Kopf (30 Köpfe, Auswahl verlässlicher: v1_06, v3_60, v5_09, v5_48, v4_18, v7_09, v7_36, v2_15)
| Größe | Wert | Anmerkung |
|---|---|---|
| H/W (sichtbarer Kopf, ohne Hut) | **0.80-0.95**, Median ~0.88 (v3_60 0.92, v7_36 0.90, v7_09 0.90, v1_06 0.78 unter Hut) | alter Skill 0.93: ok, eher etwas breiter; Heads sind "Kartoffel": Stirn flach/breit, Kinn rund-schmal |
| Kinn | schmaler als Wangen, leicht eiförmig (egg -0.10…-0.15); bei v7 breiter Kiefer, fast kreisrund unten | |
| Krone | bei Haarfiguren gerade-flach bis leicht spitz mit Scheitel-Strich; bei Glatze/Koch rund | |
| Kopf-zu-Körper | Erwachsene **3.3-3.8 Kopfhöhen** (v7-Held auf Stuhl ~3.8, v6-Kunde ~3.5, v4 Kappenmann ~3.0 in Hocke); Nebenfiguren/Kinder 2.8 | Schätzung ±0.3 HH |
| Torso | **Bohne/Kapsel**, Breite 0.65-0.9 W, unten voll rund; Beamte/Kellner Rechteckrock-Bohne (v1 Robe: Glocke bis Boden) | |
| Beine | 1 Ink-Strich 0.04-0.07 W, leicht gebogen, kein Knie; v4/v6 Beine sehr lang (1.5 HH) | |
| Arme | Strich 0.04-0.06 W; Hände = Ink-Punkt 0.06-0.10 W (v2_15 Geschenk, v4_45 Stock); Füße = kurze Haken/Striche 0.25-0.35 W | |
| Ink-Breite Gesicht | **v1-v5: 0.035-0.07 W, Median 0.055** (v1_06 0.056, v3_60 0.058, v5_48 0.05, v4_18 0.049); **v6-v7: 0.08-0.10 W** (v7_36 0.088, v7_33 0.076) | v6/v7 dicker + weicher |
| Dick/Dünn | Oktanten-Mittel z. B. v3_60: unten rechts 15-16 px, oben links 5-7 px (Faktor 2.5); v1_06 unten 22 vs links 4.7 (Faktor 4) | Dickste Stelle 45-90° (unten/unten-rechts) |
| Ink-Farbe | v1-v5 Kern **#1f1721 … #311a20, v5 #220e12-#2f141e (Aubergine-Schwarz)**; v6/v7 Gesicht **#3e2934**, Haare/Kontur braun **#4d3020-#5e3318** | v6/v7: wärmer, heller (Luma ~0.2) |
| Gesicht Fill | weiße Köpfe #ffffff/#fff8fc (v3-v5), cremig #fdf2e0, #f8f8fc (v1); Haut v2 #ffd88d(warm beleuchtet), v6/v7 **#f5d7bf, #f7dac1, #f1d1b6; Schatten #ecd0b9**; Kleine Köpfe gelb #ffe9b0 | |
| Schattierung | Seite weg vom Licht nur **-2…-8 % Luma** (v7_09 L 0.79 / R 0.83, v7_03 0.76/0.84); Hut-Schatten oben auf Stirn **-15…-35 %** (v4_45 T 0.63 vs B 0.96; v5_09) ; kein hartes Cel | |
| Szenenlicht | Köpfe tragen die Lichtfarbe: v7_33 #9ca6da (blau, Luma 0.6), v1_39 #adb7ee, v4_18 lila #b269da (Figur selbst lila), v6_42 #958396. Faktor weißer Kopf in Blaunacht ≈ (0.61, 0.65, 0.85) | Figuren NICHT emissiv, nehmen Farbton an; Luma Nachtszene 0.55-0.6 statt 0.93 |
| Rim-Light | nur bei v1_06/v1_39 (warm), Rest keiner; v7 Rim als schmaler heller Saum rechts | selten |
| Blush | **v1_06 Kaiser: rosa Wangenflecken** (#f6b8c0, r≈0.07 W, 1 von 30 Köpfen); sonst keiner | alter Befund "nie Blush" stimmt zu 97 % |
| Augen-Highlights | **0 von 30** Pupillen mit Catchlight. (v1_39 Schock-Augen: weiße Kreise mit Ring + Punktpupille) | |

## 2. Gesichter (Zahlen ÷ W)
- Augenabstand Mitte-Mitte **0.26-0.32 W** (v7_06 ~0.30, v5_48 0.28, v6_21 0.29). Augenhöhe 0.00…+0.04. Gesicht um 0.05-0.12 W zur Blickrichtung verschoben (v6/v7 3/4-Köpfe 0.1-0.2).
- Punktaugen: ovale schwarze Punkte 0.06-0.08 W breit x 0.08-0.10 hoch, kein Highlight (v2_12, v6_21, v7_06).
- Lidaugen/Dash: flache Striche 0.13-0.18 W breit x 0.03 W (v7_00, v5_14, v4_45), oft + Brauen darüber 0.17-0.22 W lang, 0.04-0.05 W dick, getapert, gebogen.
- Brauen: y -0.17…-0.22 W; Braue einseitig 0.03-0.05 W höher bei "skeptisch" (v6_24, v7_09, v7_03); bei Hut/Haar dürfen Brauen auf Krempe überlappen.
- Mund: sehr klein, 0.07-0.12 W lang, y +0.20…+0.28 W, schräg (Schmunzeln) oder Tick-Bogen; Grinsen 0.3-0.4 W mit weißem Zahnreihen-Kasten (v2_15 Gitter 5x2, v4_18 Gitter) ; Oval-Mund für Staunen (v7_33 "o" 0.04x0.06).
- Nase: nie. Ohren: nie. Hals: keiner.

## 3. Katalog Ausdrücke (alle gesehen)
| Name | Augen | Brauen | Mund | Einsatz |
|---|---|---|---|---|
| deadpan/lidded | zwei flache Dashes (0.16 W) oder halbe Scheibe | gerade/leicht gebogen, 0.2 W | kleiner Tick | Standard, Erzähler-Held v7, Koch v5 |
| smirk | Punkt oder Lid, Blick seitlich | ein Brauen hoch, andere tief | schiefer Bogen 0.12 W nach oben | Pointe, "wissender" Moment (v5_48, v7_06, v6_24) |
| stern/angry | Dash/kleine Punkte | **V-Form innen tief**, dick | Frown-Bogen oder Zahnreihe (v4_18) | Chef, Kaiser, Wut |
| shock | große weiße Kreise mit Ring 0.22-0.26 W, Punktpupille 0.05 | weit hoch | O oder Zahnreihe | Schlüsselmoment (v1_39 Brille-Look, v5_09 Kapitän mit hängenden Brauen) |
| worried | kleine Kreuz/Punkt-Augen | **innen hoch, außen tief** (Dach-Form) | Bogen nach unten / Schnurrbart hängt | v1_45 |
| happy ^ ^ | zwei ∩-Bögen 0.14 W | folgen Bogen | breite D-Form mit Zähnen | v2_03, v2_15, v1_24 Lachen |
| grin big | Punktaugen | hoch | 0.35 W D-Mund + Zähne | v7_03, v6_21, v4_45 rechts |
| eyes-closed calm | zwei Bögen (∪) | ruhig | kleines "o" | Schlaf/Hypnagogia v7_33 |
| sunglasses | schwarze Rundrechteck-Brille 0.55 W breit, oben leicht abgeflacht | – | kleines Lächeln | cool-Rolle v2_21, v6_42 |
| sweat | wie stern/deadpan + **Schweißtropfen** | | | v1_39, v3_60 |
Symbole: Schweißtropfen hellblau #9fd4ff, Ring #1f1721, Größe 0.09x0.13 W, oben seitlich am Kopf; Dampfwolken (v4_18 weiße Wölkchen, 0.4 W) bei Wut; Spiralen/Herzen nicht gesehen; Impact-Linien (Halbkreis-Wellen, v7_36 "yanks") um Objekte.

## 4. Kostüm-Archetypen (nur Regel: 1-2 starke Erkennungsmerkmale pro Figur, Rest neutral)
- Uniform + Dienstmütze/Helm + Schnurrbart (Soldat, Kapitän, Beamter)
- Berufskleidung mit großer Kopfbedeckung (Koch-Toque = 0.9 W hoch, Schirmmütze mit Streifenmuster, Bowler 1.2 W breit)
- Hochformat-Frisur (Topknot, Scheitel-Haarkappe braun, graue Haarkappe mit hellem Verlauf)
- Accessoires: Sonnenbrille, Kamera um den Hals, Namensschild/Krawatte (rot #c8302c)
- Hut sitzt tief, deckt oberes Drittel; Haarkappe = Kopfkontur oben, Scheitelstrich (1 Strich 0.04 W).

## 5. Animationsarten (aus Frame-Serien; Stills ±, keine Vollsequenz)
- Mundbewegung beim Sprechen: nicht erkennbar (Figuren sind Prop-Schauspieler, Erzähler spricht aus Off).
- Blinzeln: Wechsel Punktaugen → Dashes für ~4 Frames (v7 Augen-Close-ups); Lid-Variante bereits permanent.
- Squash/Stretch beim Auftreten/Zeigen (Kunde v6_21 gestreckt), Figuren erscheinen mit kurzem Overshoot-Scale.
- Gehen: Bohne bobbt, Beine alternierend gebeugt (v1_45); Hocke/Sitzen mit gebogenen Strichbeinen (v2, v3_60).
- Gesten: ein Arm hebt Objekt (Handy, Geschenk, Stock), anderer hängt; Kopf kippt 5-20° (v7_09, v4_15).
- Bodenschatten: weicher dunkler Fleck unter Füßen, ~0.9 W x 0.1 W, Alpha 0.3-0.5; bei Sonnenlicht langer Schatten schräg (v3).

## 6. Vergleich alter Skill (characters.md / SKILL.md)
| Punkt | alt | neu (7 Videos) |
|---|---|---|
| h/w | 0.93 | 0.88 Median (0.80-0.95); v7 Kiefer breit/rund |
| Ink Breite | 5 % W | 5.5 % v1-v5; **8-10 % in v6/v7** |
| Ink Farbe | #201628-#2f1d28 | gleich v1-v5; **v6/v7 braun-plum #3e2934, Haare #4d3020-#5e3318** |
| Blush | nie | 1 Mal (Kaiser) – optional "selten" |
| Highlights | nie | 0/30 bestätigt |
| Augenabstand | 0.26 | 0.26-0.32 |
| Kopfhöhen | 3.5 | 3.3-3.8; v7-Held 3.8, Kinder/Nebenfiguren 2.8 |
| Schattierung | weiche Mondsichel -11 % | Seite -2…-8 %, **Hutschatten -15…-35 % auf Stirn** |
| Szenenlicht | grob | Figuren **tinten** mit Lichtfarbe (Blau/Lila-Nacht), Luma 0.55-0.6 |

## 7. Änderungen (konkret)
**toon.ts**
1. `INK = "#241726"` bleibt; neuer Parameter `inkWarm` für "cozy"-Szenen: `INK_WARM = "#4a2e22"`, Hair-Fill `#5a3a26`.
2. Outline `w0 = 0.055*W` (Standard), `0.09*W` bei Warm-Look; Modulation `w(θ) = w0*(1+0.6*cos(θ-64°))` (Faktor ~2.5-3 Dick/Dünn statt 1.9).
3. Kopf `b/a = 0.88±0.05`, egg -0.12, bei `jaw:"wide"` (v7-Held) nBot 2.4, egg -0.05.
4. Haarkappe: Fill `#5a3a26` (braun) / `#8d8d94→#b9b9c0` Verlauf (grau), Scheitelstrich 0.04 W lang 0.25 W, Schatten-Rand unten 0.04 W dunkler.
5. Neue Brauen: `brow(len=0.2W, thick=0.045W, taper 1→0.6, y=-0.19W)`; `skeptic: ein Auge y -0.03W`.
6. Neue Mund-Bibliothek: `tick(0.09W)`, `smirk(0.12W, tilt 12°)`, `teeth(0.34W x 0.12W, Gitter 5x2, Ink 0.015W)`.
7. Sonnenbrille: Rounded-Rect 0.55W x 0.16W, `#141121`, Highlight KEIN.
8. Toque: Höhe 0.9 W, Streifen 6 Stk alpha 0.15; Bowler Breite 1.2 W.
**cast.ts**
- Blink: Dot-Auge → Dash 4 Frames; Kopfkipp ±5-15°; Bodenschatten `ellipse(0.9W x 0.1W, rgba(10,10,20,0.4))` blur 0.05W.
- Squash/Stretch beim Erscheinen: scaleY 1.12→0.94→1.0 in 8 f.
**cardshade.ts**
- Kein Emissiv-Boost; Figurenfarbe = `base * lightColor`, Nacht-Multiplikator weiß-Kopf ≈ (0.61,0.65,0.85), aber Luma-Boden 0.55.
- Schattenseite nur -6 % (mix mit `#e6d0c8`), Hut/Haar-Wurfschatten auf Stirn -25 % (Canvas2D: `ctx.clip(head); ctx.fillStyle="rgba(60,30,40,0.25)"; ctx.fillRect(0,0,2W,0.28*H)`).
- Rim: 0.03 W Saum Gegenlicht-Seite, Farbe Lichtfarbe, alpha 0.45, nur Nachtszenen.

## 8. Top-5
1. Ink-Stil wählbar (kühl-plum 5.5 % W vs. warm-braun 9 % W).
2. Brauen dicker/länger, Münder kleiner, Augen 0.28 W Abstand.
3. Hut-Schatten auf Stirn statt flächiger Schattierung.
4. Szenenlicht tinten Figuren (Blau/Lila), Luma 0.55-0.6 in Nacht.
5. Ausdrucks-Katalog (10 Typen) + seltene Blush-Option; Blinzeln/Squash.
