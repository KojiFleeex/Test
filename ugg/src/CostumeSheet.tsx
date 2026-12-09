import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KrogFlat, KrogFlatProps} from './KrogFlat';
const L: KrogFlatProps[] = [
	{costume: 'toga', hat: 'laurel', mouth: 'smirk'},
	{costume: 'emperor', hat: 'crown', right: 'shrug', hold: 'coin', mouth: 'grin'},
	{costume: 'armor', hat: 'helmet', right: 'fistUp', hold: 'sword', brow: 'angry', mouth: 'open'},
	{hat: 'furhat', right: 'fistUp', hold: 'torch', eyes: 'wide', mouth: 'o'},
	{right: 'shrug', hold: 'scroll', glasses: true, mouth: 'open'},
];
export const CostumeSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{L.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
