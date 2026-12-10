import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Krog, Skyline, Column, Coin, Sym, At, F} from './video/full/common';
import {BIG} from './fonts';

const INK = '#1E1A17';
// monke thumbnail formula: cream bg, 2-3 huge words top, hero big + center, 2-3 props, one red accent
export const ThumbRome: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<At x={420} y={1010} anchor="bottom"><Skyline w={900} fire /></At>
		<At x={1640} y={1080} anchor="bottom" rot={14}><Column h={640} broken /></At>
		<Krog x={930} y={1170} h={930} p={{eyes: 'wide', brow: 'raised', mouth: 'o', hat: 'crown', costume: 'emperor', right: 'shrug', left: 'shrug', hold: 'coin'}} />
		<div style={{position: 'absolute', left: 1300, top: 540, fontFamily: BIG, fontSize: 70, color: '#C8202A', transform: 'rotate(-10deg)'}}>FAKE</div>
		<At x={1170} y={450}><Sym kind="sweat" s={1.4} /></At>
		<div style={{position: 'absolute', top: 18, width: '100%', textAlign: 'center', fontFamily: BIG, fontSize: 190, color: INK, letterSpacing: 4, lineHeight: 1}}>
			WHY ROME <span style={{color: '#C8202A'}}>FELL</span>
		</div>
	</AbsoluteFill>
);
