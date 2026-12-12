#!/bin/bash
# Install faster-whisper into a local lib dir (used by split_chunks.py / build_voice.py) and fetch small.en.
# usage: bash voice/setup_whisper.sh <pylib dir>
set -e
L=$1
[ -d "$L/faster_whisper" ] || pip install -q --target "$L" faster-whisper
HF_HUB_DISABLE_XET=1 PYTHONPATH="$L" python3 -c "from faster_whisper import WhisperModel; WhisperModel('small.en', device='cpu', compute_type='int8'); print('whisper ok')"
