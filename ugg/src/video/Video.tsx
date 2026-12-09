import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './shot_timing.json';
import {Shot} from './Shots';
import '../fonts';

export const FPS = 30;
export const TOTAL = Math.ceil(timing.total * FPS);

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
				</Sequence>
			);
		})}
		{audio && <Audio src={staticFile('rome_vo.wav')} />}
	</AbsoluteFill>
);
