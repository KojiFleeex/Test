#!/bin/bash
# Generate narrator + Krog voice with Gemini TTS (2 requests, free tier 10/day/model).
# usage: bash voice/gemini_voice.sh <workdir with c0.txt c1.txt>
# Needs GEMINI_API_KEY in env OR a network secret for generativelanguage.googleapis.com (header x-goog-api-key).
set -e
W=$1
D=$(dirname "$(find /root/.claude -name voice.py -path '*free-voice*' -not -path '*/.trash/*' | head -1)")
[ -n "$GEMINI_API_KEY" ] || export GEMINI_API_KEY=dummy-replaced-by-proxy
NS="warm, deep American documentary narrator in his forties with dry sarcastic wit, relaxed, playful, natural human pacing, a short pause between paragraphs"
KS="big dim-witted but lovable caveman, very deep gravelly bass voice, slow heavy words in short bursts, loud and comic, a short pause between paragraphs"
cd "$W"
python3 "$D/voice.py" speak --text-file c0.txt --voice Charon --style "$NS" --out c0.wav
python3 "$D/voice.py" speak --text-file c1.txt --voice Algenib --style "$KS" --out c1.wav
