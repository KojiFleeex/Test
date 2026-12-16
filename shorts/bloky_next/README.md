# bloky_next · Qualitätstest und Engine-Weiterentwicklung (2026-12-16)
Lies zuerst `ENGINE_AUDIT.md`, dann `ENTSCHEIDUNGSLOG.md`, `QA.md`, `REGIE_TEST_TORTE.md`, `REFERENZ_EIGENANALYSE.md`.
Code: `.claude/skills/cartoon-3d-short/templates/engine_v2/v2/{bakery.js, charv2.js, stories/torte.js, stories/gazetest.js}`, Proben `engine_v2/probe_*.cjs`.
Render: `cd templates/engine_v2 && bash run_seq.sh t_story.html out_torte_A 0 239 "story=torte&cam=A"` (`cam=B`, `mat=neutral`); 1080 p: `node seq.cjs _run_t_story.html out 0 239 1080 1920 "story=torte&cam=B"`.
Ton: `audio/build_audio.py` (Rohzeilen `raw_*.wav` aus VoiceStudio, lokal, nicht im Git) → `torte_lips.js`; `audio/mix_sfx.py`.
Medien (nicht im Git): Videos in `C:\\Users\\ionli\\Videos\\bloky\\torte_*`, Prüfbilder `qa/*.jpg|mp4` lokal in diesem Ordner.
