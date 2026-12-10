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
const V: KrogFlatProps[] = [
	{costume: 'viking', hat: 'horns', right: 'fistUp', hold: 'axe', mouth: 'grin'},
	{costume: 'viking', hat: 'viking', right: 'thumb', mouth: 'smirk'},
	{costume: 'viking', right: 'shrug', hold: 'comb', mouth: 'grin'},
	{costume: 'viking', dirt: true, eyes: 'side', mouth: 'frown', brow: 'worried'},
	{dirt: true, right: 'shrug', hold: 'soap', mouth: 'o', eyes: 'wide'},
];
export const VikingSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{V.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
export const CostumeSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{L.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
