import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './shot_timing.json';
import {Shot} from './Shots';
import '../fonts';

export const FPS = 30;
export const TOTAL = Math.ceil(timing.total * FPS);

// shot -> [sfx, delay in frames, volume]
const SFX: Record<string, [string, number, number]> = {s15: ['boom', 2, 0.5], s17: ['stamp', 4, 0.7], s22: ['stamp', 4, 0.7], s24: ['bonk', 0, 0.8], s27: ['whistle', 6, 0.25], s38: ['stamp', 6, 0.7], s09: ['pop', 0, 0.4], s30: ['pop', 0, 0.4], s10: ['bonk', 0, 0.5]};

// hard cuts only (monke style)
export const RomeVideo: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: '#F8F4D6'}}>
		{timing.shots.map((s, i) => {
			const from = Math.round(s.start * FPS);
			const next = timing.shots[i + 1];
			const to = next ? Math.round(next.start * FPS) : TOTAL;
			return (
				<Sequence key={s.k} from={from} durationInFrames={Math.max(1, to - from)} name={s.k}>
					<Shot k={s.k} />
					{audio && SFX[s.k] && (
						<Sequence from={SFX[s.k][1]}>
							<Audio src={staticFile(`sfx/${SFX[s.k][0]}.wav`)} volume={SFX[s.k][2]} />
						</Sequence>
					)}
				</Sequence>
			);
		})}
		{audio && <Audio src={staticFile('rome_vo.wav')} />}
	</AbsoluteFill>
);
