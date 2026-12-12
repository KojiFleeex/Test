# Studio-Quellcode (Backup)
Kopie von /home/user/studio/studio ohne Renders (mp4, stills, segs, stems, node_modules, .bak).
Audio liegt als FLAC (verlustfrei). Zurück nach WAV:
    find . -name '*.flac' -exec sh -c 'ffmpeg -v error -y -i "$1" "${1%.flac}.wav"' _ {} \;
engine3d braucht: cd engine3d && npm install (three, puppeteer).
vo5/ = Stimmaufnahmen + assemble-Tools für Video 05.
