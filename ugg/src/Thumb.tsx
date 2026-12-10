import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/permanent-marker';
import {Krog, Skyline, Column, Coin, Sym, At, F, Roman, Fire} from './video/full/common';
import {BIG} from './fonts';

const INK = '#1E1A17';
const RED = '#C8202A';
const MARKER = "'Permanent Marker', 'Comic Sans MS', sans-serif";

// monke thumbnail rules (see LEARNINGS.md): text is NOT the title, it is a 2-4 word hot take / command
// that completes the title; plain black marker caps, no outline; hero stares at the viewer; cream bg; few props.

const Txt: React.FC<{children: React.ReactNode; x: number; y: number; size: number; rot?: number; color?: string}> = ({children, x, y, size, rot = 0, color = INK}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, fontFamily: MARKER, fontSize: size, color, lineHeight: 0.98, textAlign: 'center', whiteSpace: 'pre'}}>{children}</div>
);

const Tag: React.FC<{text: string; x: number; y: number; rot?: number}> = ({text, x, y, rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: '#fff', border: `7px solid ${INK}`, padding: '4px 26px 0', fontFamily: MARKER, fontSize: 92, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
);

// A: before/after split (monke "WEEK 1 / WEEK 12" format), text = the twist the title withholds
export const ThumbRomeA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 955, top: 430, width: 12, height: 700, background: INK, borderRadius: 6}} />
		{/* 117 AD: peak Rome, smug */}
		<At x={230} y={790} anchor="bottom"><Column h={430} /></At>
		<Krog x={450} y={1150} h={860} p={{eyes: 'normal', brow: 'normal', mouth: 'smirk', hat: 'laurel', costume: 'emperor', right: 'thumb', left: 'hang', shades: true}} />
		<Tag text="117 AD" x={430} y={1000} rot={-2} />
		{/* 476 AD: broke, crown gone, everything burning */}
		<At x={1700} y={1090} anchor="bottom"><Skyline w={700} fire /></At>
		<Krog x={1430} y={1150} h={860} p={{eyes: 'wide', brow: 'worried', mouth: 'frown', costume: 'emperor', right: 'hang', left: 'scratch'}} />
		<At x={1620} y={430}><Sym kind="sweat" s={1.5} /></At>
		<Tag text="476 AD" x={1470} y={1000} rot={2} />
		<Txt x={960} y={170} size={128}>{"IT WASN'T THE\n"}<span style={{color: RED}}>BARBARIANS</span></Txt>
	</AbsoluteFill>
);

// B: one hero dead-centre staring at the viewer, props ringed around him, short command as text
export const ThumbRomeB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<At x={250} y={700}><div style={{position: 'relative', width: 300, height: 260}}>
			{[[60, 200], [150, 210], [240, 195], [105, 140], [195, 140], [150, 80]].map(([x, y], i) => (
				<div key={i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}><Coin s={1.5} /></div>
			))}
		</div></At>
		<Txt x={250} y={900} size={70} rot={-6} color={RED}>FAKE GOLD</Txt>
		<At x={1560} y={1100} anchor="bottom" rot={12}><Column h={520} broken /></At>
		<At x={1600} y={1000} anchor="bottom"><Fire s={1.8} /></At>
		<At x={1780} y={1050} anchor="bottom"><div style={{transform: 'scaleX(-1)'}}><Roman kind="barbarian" h={420} mouth="scream" eyes="angry" arm="up" /></div></At>
		<Krog x={900} y={1250} h={1080} p={{eyes: 'normal', brow: 'normal', mouth: 'flat', hat: 'crown', costume: 'emperor', right: 'hang', left: 'hang'}} />
		<Txt x={960} y={130} size={170}>{"DON'T BE "}<span style={{color: RED}}>ROME</span></Txt>
	</AbsoluteFill>
);

export const ThumbRome = ThumbRomeA;
