import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ugg, UggProps, C} from './Ugg';

const poses: [string, UggProps][] = [
	['neutral + rock', {right: 'rock', mouth: 'flat'}],
	['confused', {right: 'scratch', eyes: 'side', brow: 'worried', mouth: 'frown'}],
	['chapter card', {left: 'point', shades: true, mouth: 'smirk'}],
	['professor', {right: 'point', glasses: true, brow: 'raised', mouth: 'open'}],
	['verdict', {left: 'thumb', mouth: 'grin', brow: 'raised'}],
	['shrug', {left: 'shrug', right: 'shrug', eyes: 'up', mouth: 'flat'}],
	['angry', {left: 'fist', right: 'fist', brow: 'angry', mouth: 'open', eyes: 'wide'}],
	['hello', {right: 'wave', mouth: 'smile'}],
];

export const Sheet: React.FC = () => (
	<AbsoluteFill style={{background: C.bg, flexDirection: 'row', flexWrap: 'wrap', padding: 30}}>
		{poses.map(([name, p]) => (
			<div key={name} style={{width: '25%', height: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{width: 300, height: 450}}>
					<Ugg {...p} />
				</div>
				<div style={{fontFamily: 'Comic Sans MS, sans-serif', fontSize: 30, color: C.ink, marginTop: 6}}>{name}</div>
			</div>
		))}
	</AbsoluteFill>
);
