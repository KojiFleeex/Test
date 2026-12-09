import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KrogFlat, KrogFlatProps, F} from './KrogFlat';

export const flatPoses: [string, KrogFlatProps][] = [
	['neutral', {}],
	['club', {right: 'club', mouth: 'smirk'}],
	['confused', {left: 'scratch', eyes: 'side', brow: 'worried', mouth: 'o'}],
	['chapter card', {right: 'point', shades: true, mouth: 'smirk'}],
	['verdict', {right: 'thumb', mouth: 'grin', brow: 'raised'}],
	['shrug', {right: 'shrug', left: 'shrug', eyes: 'up', mouth: 'flat', brow: 'raised'}],
	['angry', {right: 'fistUp', left: 'fistUp', brow: 'angry', mouth: 'open', eyes: 'wide'}],
	['hello', {right: 'wave', mouth: 'grin'}],
	['thinking', {right: 'chin', sit: true, eyes: 'up', brow: 'worried', mouth: 'flat'}],
	['professor', {right: 'point', glasses: true, brow: 'raised', mouth: 'open'}],
];

export const FlatSheet: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, flexDirection: 'row', flexWrap: 'wrap', padding: 10}}>
		{flatPoses.map(([name, p]) => (
			<div key={name} style={{width: '20%', height: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{width: 340, height: 420}}>
					<KrogFlat {...p} />
				</div>
				<div style={{fontFamily: 'Comic Sans MS, sans-serif', fontSize: 26, color: F.ink}}>{name}</div>
			</div>
		))}
	</AbsoluteFill>
);
