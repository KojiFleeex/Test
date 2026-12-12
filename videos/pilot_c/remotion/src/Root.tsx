import React from 'react';
import { Composition } from 'remotion';
import { FPS, H, TOTAL, W } from './shots';
import { Main } from './Main';

// Single composition. Test stills per shot: node scripts/stills.mjs S6 (maps local shot frames to absolute frames).
export const Root: React.FC = () => (
  <Composition id="PilotC" component={Main as any} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ audio: true, captions: true }} />
);
