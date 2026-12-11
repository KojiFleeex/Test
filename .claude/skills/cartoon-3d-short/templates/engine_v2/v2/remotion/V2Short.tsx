// Remotion wrapper for the v2 engine. No R3F: a plain <canvas> + our own renderer, so the Remotion render is
// the same code path as the headless harness (run_seq.sh) used for look checks.
// Register in src/Root.tsx:
//   <Composition id="MyShort" component={V2Short} durationInFrames={stories.my_short.frames} fps={30}
//                width={1080} height={1920} defaultProps={{ storyPath: "my_short" }} />
// Render (GPU-less machines need ANGLE; on a GPU box use --gl=angle or vulkan/egl as available):
//   npx remotion render src/index.ts MyShort out/my_short/video.mp4 --gl=angle --codec h264 --crf 16 --scale 1.3333 --concurrency 1
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig, Audio, staticFile } from "remotion";
// @ts-ignore plain JS modules
import { createEngine } from "./v2/engine.js";
// @ts-ignore one story module per short (src/stories/index.js re-exports them)
import * as stories from "./stories";

type Engine = { renderFrame: (f: number) => Promise<void> };

export const V2Short: React.FC<{ storyPath: string; audio?: string }> = ({ storyPath, audio }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [boot] = useState(() => delayRender("v2 engine boot", { timeoutInMilliseconds: 300000 }));

  useEffect(() => {
    let alive = true;
    // @ts-ignore
    createEngine(canvas.current!, stories[storyPath], { w: width, h: height }).then((e: Engine) => {
      if (alive) { setEngine(e); continueRender(boot); }
    });
    return () => { alive = false; };
  }, [storyPath, width, height, boot]);

  useEffect(() => {
    if (!engine) return;
    const h = delayRender(`frame ${frame}`, { timeoutInMilliseconds: 120000 });
    engine.renderFrame(frame).then(() => continueRender(h));
  }, [engine, frame]);

  return (
    <AbsoluteFill style={{ background: "#9fc1e8" }}>
      <canvas ref={canvas} width={width} height={height} style={{ width: "100%", height: "100%" }} />
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
