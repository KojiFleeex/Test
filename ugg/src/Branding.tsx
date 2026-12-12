import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KrogFlat, KrogFlatProps, F} from './KrogFlat';
import {BIG, HAND} from './fonts';

const K: React.FC<{x: number; y: number; h: number; p: KrogFlatProps; rot?: number; z?: number}> = ({x, y, h, p, rot = 0}) => (
	<div style={{position: 'absolute', left: x - (h * 600) / 700 / 2, top: y - h, width: (h * 600) / 700, height: h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
		<KrogFlat {...p} />
	</div>
);

// 800x800 profile picture: chest-up Krog, grin + raised brow + thumbs up, reads in a circle
export const Profile: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 400 - 330, top: 400 - 330, width: 660, height: 660, borderRadius: '50%', background: '#F2B84B'}} />
		{/* zoom so the head + thumb fill the circle */}
		<div style={{position: 'absolute', left: -250, top: 60, width: 1150, height: 1342}}>
			<KrogFlat right="thumb" mouth="grin" brow="raised" eyes="normal" />
		</div>
	</AbsoluteFill>
);

// 2560x1440 banner. Safe area for all devices: centre 1546x423 (y 508..931).
const Sign: React.FC = () => (
	<div style={{position: 'absolute', left: 1280 - 430, top: 720 - 150, width: 860, height: 300}}>
		<svg viewBox="0 0 860 300" width="860" height="300">
			{/* stone slab */}
			<path d="M40,60 C30,20 120,8 430,10 C740,8 840,24 828,70 L840,230 C846,282 760,292 430,290 C110,292 18,282 26,226 Z" fill="#B9B3AA" stroke={F.ink} strokeWidth={10} strokeLinejoin="round" />
			<path d="M90,250 l40,-12 M700,40 l50,10 M760,240 l30,-20" stroke="#8E887F" strokeWidth={7} strokeLinecap="round" />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 132, color: '#C8202A', letterSpacing: 4, WebkitTextStroke: `8px ${F.ink}`, paintOrder: 'stroke fill', paddingTop: 18}}>
			SUBSCRIBE
		</div>
	</div>
);

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<svg style={{position: 'absolute', left: x, top: y}} width={260 * s} height={120 * s} viewBox="0 0 260 120">
		<path d="M30,100 C0,100 0,60 35,62 C35,25 90,15 110,45 C125,10 190,10 195,50 C240,45 255,100 215,100 Z" fill="#FFFDF2" stroke={F.ink} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);

export const Banner: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		{/* TV-only area: sun, clouds, far hills */}
		<svg style={{position: 'absolute', left: 0, top: 0}} width={2560} height={1440}>
			<circle cx={2250} cy={250} r={120} fill="#F2B84B" stroke={F.ink} strokeWidth={8} />
			<path d="M0,700 C300,520 520,620 760,560 C1000,500 1150,640 1400,580 C1700,500 1900,640 2150,560 C2350,500 2480,560 2560,540 L2560,1440 L0,1440 Z" fill="#E4D9A6" stroke={F.ink} strokeWidth={7} />
			<rect x={0} y={915} width={2560} height={525} fill="#D9C98A" />
			<line x1={0} y1={915} x2={2560} y2={915} stroke={F.ink} strokeWidth={8} />
			<path d="M200,1050 l40,-6 M600,1120 l55,4 M1100,1010 l40,8 M1500,1100 l60,-4 M2000,1040 l45,6 M2350,1130 l40,-8" stroke="#A8975A" strokeWidth={7} strokeLinecap="round" />
		</svg>
		<Cloud x={300} y={150} s={1.2} />
		<Cloud x={1050} y={90} s={0.9} />
		<Cloud x={1700} y={220} s={1} />
		{/* the band 508..931 is what desktop shows: everything important lives there */}
		<K x={190} y={925} h={360} p={{eyes: 'closed', mouth: 'o', lean: -10}} />
		<div style={{position: 'absolute', left: 250, top: 520, fontFamily: HAND, fontSize: 64, color: F.ink, transform: 'rotate(-10deg)'}}>z z Z</div>
		<K x={500} y={925} h={380} p={{right: 'club', mouth: 'smirk', brow: 'angry'}} />
		<K x={800} y={925} h={390} p={{right: 'point', mouth: 'open', brow: 'raised', eyes: 'wide'}} />
		<K x={1760} y={925} h={390} p={{right: 'point', shades: true, mouth: 'smirk', flip: true}} />
		<K x={2070} y={935} h={380} p={{right: 'chin', sit: true, eyes: 'up', brow: 'worried'}} />
		<K x={2380} y={925} h={380} p={{right: 'wave', mouth: 'grin', flip: true}} />
		<div style={{position: 'absolute', left: 1280 - 330, top: 545, width: 660, height: 260}}>
			<svg viewBox="0 0 860 300" width="660" height="260" preserveAspectRatio="none">
				<path d="M40,60 C30,20 120,8 430,10 C740,8 840,24 828,70 L840,230 C846,282 760,292 430,290 C110,292 18,282 26,226 Z" fill="#B9B3AA" stroke={F.ink} strokeWidth={10} strokeLinejoin="round" />
				<path d="M90,250 l40,-12 M700,40 l50,10 M760,240 l30,-20" stroke="#8E887F" strokeWidth={7} strokeLinecap="round" />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 104, color: '#C8202A', letterSpacing: 3, WebkitTextStroke: `7px ${F.ink}`, paintOrder: 'stroke fill', paddingTop: 14}}>
				SUBSCRIBE
			</div>
		</div>
		<div style={{position: 'absolute', left: 0, right: 0, top: 818, textAlign: 'center', fontFamily: HAND, fontSize: 50, color: F.ink}}>history. explained to a caveman.</div>
	</AbsoluteFill>
);
