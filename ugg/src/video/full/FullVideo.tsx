import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './shot_timing.json';
import {SHOTS_A} from './shots_A';
import {SHOTS_B} from './shots_B';
import {SHOTS_C} from './shots_C';
import {SHOTS_D} from './shots_D';
import {BG, T} from './common';
import '../../fonts';

export const FPS = 30;
export const FULL_TOTAL = Math.ceil(timing.total * FPS);
const ALL: Record<string, React.FC> = {...SHOTS_A, ...SHOTS_B, ...SHOTS_C, ...SHOTS_D};
// shot -> [sfx, delay frames, volume]; builders may add entries via SFX_* exports later
const SFX: Record<string, [string, number, number]> = (timing as any).sfx ?? {};

// voice = folder in public/voice/<name>/ holding narration.wav (swap voices by rebuilding timing for another folder)
export const FullVideo: React.FC<{voice?: string | null}> = ({voice = timing.voice}) => (
	<AbsoluteFill style={{background: '#F8F4D6'}}>
		{timing.shots.map((s, i) => {
			const from = Math.round(s.start * FPS);
			const next = timing.shots[i + 1];
			const to = next ? Math.round(next.start * FPS) : FULL_TOTAL;
			const C = ALL[s.k];
			return (
				<Sequence key={s.k} from={from} durationInFrames={Math.max(1, to - from)} name={s.k}>
					{C ? <C /> : <BG><T text={`TODO ${s.k}`} /></BG>}
					{SFX[s.k] && (
						<Sequence from={SFX[s.k][1]}>
							<Audio src={staticFile(`sfx/${SFX[s.k][0]}.wav`)} volume={SFX[s.k][2]} />
						</Sequence>
					)}
				</Sequence>
			);
		})}
		{voice && <Audio src={staticFile(`voice/${voice}/narration.wav`)} />}
	</AbsoluteFill>
);
