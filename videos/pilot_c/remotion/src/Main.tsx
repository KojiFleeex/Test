import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { SHOTS, ShotId, TOTAL } from './shots';
import { Captions } from './Captions';
import { SFX, MUSIC } from './sfx';
import { S1 } from './scenes/S1';
import { S2 } from './scenes/S2';
import { S3a } from './scenes/S3a';
import { S3b } from './scenes/S3b';
import { S4 } from './scenes/S4';
import { S5a } from './scenes/S5a';
import { S5b } from './scenes/S5b';
import { S6 } from './scenes/S6';
import { S7 } from './scenes/S7';
import { S8 } from './scenes/S8';
import { S9 } from './scenes/S9';
import { S10 } from './scenes/S10';

export const SCENES: Record<ShotId, React.FC> = { S1, S2, S3a, S3b, S4, S5a, S5b, S6, S7, S8, S9, S10 };

export const Main: React.FC<{ audio?: boolean; captions?: boolean }> = ({ audio = true, captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: '#03141a' }}>
    {SHOTS.map((s) => {
      const C = SCENES[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from + 1} name={s.id}>
          <C />
        </Sequence>
      );
    })}
    {captions && <Captions />}
    {audio && (
      <>
        <Audio src={staticFile('voice.wav')} />
        {MUSIC && <Audio src={staticFile(MUSIC.src)} volume={MUSIC.volume} loop={MUSIC.loop} />}
        {SFX.map((x, i) => (
          <Sequence key={i} from={x.frame} durationInFrames={x.duration ?? TOTAL - x.frame} layout="none">
            <Audio src={staticFile(x.src)} volume={x.volume} startFrom={x.trimStart ?? 0} />
          </Sequence>
        ))}
      </>
    )}
  </AbsoluteFill>
);
