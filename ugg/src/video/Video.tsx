import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timing from './timing.json';
import {SCENES} from './Scenes';
import '../fonts';

export const FPS = 30;
export const TOTAL = Math.ceil(timing.total * FPS);

export const RomeVideo: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: '#F8F4D6'}}>
		{timing.segs.map((s, i) => {
			const from = i === 0 ? 0 : Math.round(s.start * FPS);
			const next = timing.segs[i + 1];
			const to = next ? Math.round(next.start * FPS) : TOTAL;
			const Scene = SCENES[s.id];
			return (
				<Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
					<Scene d={to - from} />
				</Sequence>
			);
		})}
		{audio && <Audio src={staticFile('rome_vo.wav')} />}
	</AbsoluteFill>
);
