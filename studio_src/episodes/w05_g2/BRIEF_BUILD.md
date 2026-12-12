# Build brief – Video 03 "What If Gravity Was 10x Stronger… But You Got Stronger Every Day?"

Script: SCRIPT.md (read shot list §2 for what your part must support). 16:9 1920x1080, 30 fps.
Engine: /home/user/studio/studio/engine3d (three.js 0.170). Render stills of YOUR sandbox:
`cd /home/user/studio/studio/engine3d && NODE_PATH=/opt/node22/lib/node_modules node render3d.js <your_sandbox> --wide --still 1,2,3`
(stills land in episodes/<sandbox>/stills/). Downscale before viewing (ffmpeg scale=960:-1, or tile several into one sheet) to save tokens.
The sandbox is a copy of the previous episode (w04_gravity): world.js, lights.js (moods), camkit.js, fxlib.js, chars/ (zed.js = Zed, DO NOT CHANGE Zed's look; body.js = The Body heart; nutmeg.js exports toonKit = shared toon materials/ink helpers), sets/ (bedroom, street, lab). Replace shots/index.js with your own TEST shots that show off your work (that file is throwaway).
House style (keep it!): real 3D toon, thick black ink outlines (stylize pass), hard 2-tone cel shading, saturated colours, dramatic key+rim light, contact shadows, smooth cameras. Look at how bedroom.js / zed.js / body.js are built and match their quality and API conventions.

Rules: only edit files you own (listed in your task) inside YOUR sandbox; document the API at the top of each file you create (params, anchors, poses, how to animate with t). Performance: SwiftShader software rendering – keep triangle counts sane, reuse geometries/materials, instancing for crowds/props.
Finish with a ≤150-word reply: files, API summary, still timestamps checked, known gaps. Never print secrets.
