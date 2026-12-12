# Hintergrundmusik für Bloky Shorts (seit 2026-12-12)

## Stil (Messlatte)
**Referenz = unsere zwei Sonican-Tracks (seit 2026-12-12):**
- `C:\KojiFleeex\Musik\Bloky Pixabay\04 Whimsical Curious Music - Sonican.mp3`: 129 bpm, Schwerpunkt ~890 Hz, -14.8 LUFS
- `C:\KojiFleeex\Musik\Bloky Pixabay\05 Curious Background Music - Sonican.mp3`: 72 bpm, Schwerpunkt ~940 Hz, -14.3 LUFS

Klang: sanft, neugierig, zurückhaltend, leichtes Pizzicato, wenig Percussion, keine Vocals; wenig Ereignisse
(Onset-Dichte ~0.11), damit die Stimme klar vorne bleibt. Neue Tracks werden an DIESEN zwei gemessen:
`python templates/scripts/musiccmp.py "<04>.mp3" "<05>.mp3" <ordner>`.

Nicht mehr Referenz (alt, nur Geschichte): `Simple Pleasantries.mp3`, `I Have a Plan, Mr Norton.mp3` (Lizenz unbekannt)
und "Hide and Sneak" von Fly Guy Five (Epidemic Sound, copyrighted). Alle drei NICHT benutzen.

## Unsere Tracks (vom Nutzer freigegeben, 2026-12-12)
Quelle: Pixabay Music, Pixabay Content License = frei, ohne Credit. Lokal: `C:\KojiFleeex\Musik\Bloky Pixabay\`

| Datei | Künstler | Länge | bpm | Klang | Pixabay-Seite |
|---|---|---|---|---|---|
| 04 Whimsical Curious Music - Sonican.mp3 | Sonican | 0:59 | 129 | sanft, neugierig, Pizzicato | pixabay.com/music/comedy-whimsical-curious-music-60-seconds-636238/ |
| 05 Curious Background Music - Sonican.mp3 | Sonican | 1:05 | 72 | sanft, neugierig, ruhiger | pixabay.com/music/comedy-curious-background-music-634638/ |

- Die Tracks sind kürzer als ein 55-70-s-Short: bei Bedarf ein Stück am Phrasenende loopen (Schnitt auf den Takt, kurzer Crossfade), nicht strecken.
- Die zwei Tracks abwechselnd einsetzen.

### Geschmack des Nutzers (wichtig bei neuen Funden)
- GEWÄHLT: sanft, neugierig, zurückhaltend (Sonican "Curious"/"Whimsical").
- ABGELEHNT (2026-12-12): Kevin MacLeod komplett ("richtig alte Meme-Lieder": Sneaky Snitch, Investigations,
  Scheming Weasel, Fluffing a Duck, Monkeys Spinning Monkeys usw.), außerdem die lauteren, helleren bzw. funkigen,
  jazzigen Pixabay-Tracks (Dramedy Jazz, Detective Jazz, leberch Quirky/Sneaky Quirky, Ernest The Mischievous,
  Retro Quirky Fun, Little Tricks, Mousey McMousekewitz, Funny Comedy, Quirky Funky).
- Der Klangvergleich mit `templates/scripts/musiccmp.py` gegen die ALTEN Referenzen hatte die zwei gewählten Tracks als die UNÄHNLICHSTEN
  eingestuft. Er misst nur Spektrum und Tempo, nicht den Geschmack: höchstens als Vorfilter benutzen, entscheiden muss der Nutzer.
- Keine Tracks, die man als YouTube-Meme-Musik der 2010er wiedererkennt, und keine Pixabay-Tracks mit "Sneaky Snitch" in den Tags (Nachbauten).
- Neue Kandidaten suchen: pixabay.com/music mit "curious", "whimsical curious", "Sonican"; dem Nutzer zum Anhören geben, erst nach Freigabe eintragen.

## Regeln
- **Leise im Hintergrund** (Nutzer, 2026-12-12): Musik integriert ca. 16 LU unter der Stimme (in `sound.py`:
  `music *= dbg(vL - 16.0 - mL)`), dazu -3 dB Duck auf gesprochene Wörter. Man soll sie spüren, nicht hören.
- Musik läuft UNTER der Stimme (siehe Mix in SKILL.md und `templates/audio/cues.md`): Duck auf Sprache, Stopp beim Twist.
- Ein Track pro Short. Den Track nicht in zwei Shorts hintereinander benutzen.
- Kein Song mit Content-ID-Risiko: keine OSTs (Mario, Animal Crossing), keine "non copyright"-Uploads von YouTube,
  kein Epidemic/Artlist ohne Abo.
- Nur Tracks aus "Unsere Tracks" benutzen. Neue Tracks erst nach Freigabe durch den Nutzer eintragen.
