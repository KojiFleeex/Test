import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Krog, KrogProps, K} from './Krog';

const poses: [string, KrogProps][] = [
	['neutral', {}],
	['club', {arm: 'club', mouth: 'smirk'}],
	['confused', {arm: 'scratch', eyes: 'up', brow: 'worried', mouth: 'frown'}],
	['chapter card', {arm: 'point', shades: true, mouth: 'smirk'}],
	['professor', {arm: 'point', glasses: true, brow: 'raised', mouth: 'open'}],
	['verdict', {arm: 'thumb', mouth: 'grin'}],
	['shrug', {arm: 'shrug', farArm: 'shrug', brow: 'raised', mouth: 'flat'}],
	['angry', {arm: 'fist', farArm: 'fist', brow: 'angry', mouth: 'open', eyes: 'wide'}],
];

export const KrogSheet: React.FC = () => (
	<AbsoluteFill style={{background: K.bg, flexDirection: 'row', flexWrap: 'wrap', padding: 20}}>
		{poses.map(([name, p]) => (
			<div key={name} style={{width: '25%', height: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{width: 440, height: 430}}>
					<Krog {...p} />
				</div>
				<div style={{fontFamily: 'Comic Sans MS, sans-serif', fontSize: 30, color: K.ink}}>{name}</div>
			</div>
		))}
	</AbsoluteFill>
);
