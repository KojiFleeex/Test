import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/permanent-marker';
import {Krog, Skyline, Column, Coin, Sym, At, F, Roman, Fire, MedMap, Rock} from './video/full/common';
import {BIG} from './fonts';
import {Comb, Helmet} from './video/viking/props';
import {Emu, Truck, Crate, Paper, Medal, LewisGun} from './video/emu/props';
import {Broth, Reeds, Fox, Bread, Baby, Mountain, Shield} from './video/spartan/props';
import {Pyramid, Phone, Mammoth, Timeline, Oxford, AztecTemple, Sphinx} from './video/cleo/props';
import {Fiddle, Drum, Stage, RedShoe, Cathedral} from './video/dance/props';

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


const Crown: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={160 * s} height={110 * s} viewBox="0 0 160 110" style={{overflow: 'visible', transform: `rotate(${rot}deg)`}}>
		<path d="M10,100 L18,20 L50,60 L80,10 L110,60 L142,20 L150,100 Z" fill="#E8B923" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<circle cx={80} cy={78} r={10} fill={RED} stroke={INK} strokeWidth={5} />
	</svg>
);
const Dagger: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={60 * s} height={200 * s} viewBox="0 0 60 200" style={{overflow: 'visible', transform: `rotate(${rot}deg)`}}>
		<path d="M30,5 L42,120 L18,120 Z" fill="#DADADA" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<rect x={6} y={118} width={48} height={14} rx={5} fill="#8B5A2B" stroke={INK} strokeWidth={6} />
		<rect x={22} y={132} width={16} height={55} rx={5} fill="#5A3A1E" stroke={INK} strokeWidth={6} />
	</svg>
);
const Mark: React.FC<{ok?: boolean; s?: number}> = ({ok, s = 1}) => (
	<svg width={70 * s} height={70 * s} viewBox="0 0 70 70">
		<circle cx={35} cy={35} r={32} fill={ok ? '#3BA55C' : RED} stroke="#fff" strokeWidth={5} />
		<path d={ok ? 'M18,36 L30,48 L52,22' : 'M22,22 L48,48 M48,22 L22,48'} stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
	</svg>
);
const RedSign: React.FC<{text: string; x: number; y: number; size?: number; rot?: number}> = ({text, x, y, size = 96, rot = 0}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: RED, border: '8px solid #fff', outline: `6px solid ${INK}`, padding: '10px 28px 4px', fontFamily: MARKER, fontSize: size, color: '#fff', lineHeight: 1, textAlign: 'center', whiteSpace: 'pre'}}>{text}</div>
);

// C: extreme close-up + mystery object + question (monke "A Rubber Band?")
export const ThumbRomeC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Krog x={560} y={2050} h={2200} p={{eyes: 'side', brow: 'worried', mouth: 'o', costume: 'emperor', hat: 'crown'}} />
		<At x={1500} y={660} rot={-12}><Coin s={4.2} /></At>
		<svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1920} height={1080}>
			{[[1270, 480, 1190, 420], [1250, 660, 1150, 660], [1290, 850, 1200, 910]].map(([a, b, c, d], i) => (
				<path key={i} d={`M${a},${b} L${c},${d}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
			))}
		</svg>
		<Txt x={1500} y={200} size={170} rot={-4}><span style={{WebkitTextStroke: '0px', textShadow: '0 0 0 #fff, 6px 6px 0 #fff, -6px -6px 0 #fff, 6px -6px 0 #fff, -6px 6px 0 #fff'}}>A COIN?</span></Txt>
	</AbsoluteFill>
);

// D: hero + explainer grid with red X / green check + red sign (monke "DO NOT EAT THIS")
export const ThumbRomeD: React.FC = () => {
	const cells: [React.ReactNode, boolean][] = [
		[<Crown s={1.2} />, false],
		[<Coin s={1.8} />, false],
		[<Roman kind="soldier" h={190} />, false],
		[<div style={{width: 230, overflow: 'hidden'}}><MedMap w={230} crack={1} /></div>, false],
		[<Roman kind="barbarian" h={190} mouth="scream" eyes="angry" arm="up" />, false],
		[<Rock s={1.5} />, true],
	];
	return (
		<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 810, top: 40, width: 1080, height: 760, background: '#fff', border: `8px solid ${INK}`, borderRadius: 40}} />
			{cells.map(([el, ok], i) => {
				const cx = 1010 + (i % 3) * 360, cy = 230 + Math.floor(i / 3) * 360;
				return (
					<React.Fragment key={i}>
						<div style={{position: 'absolute', left: cx - 145, top: cy - 145, width: 290, height: 290, borderRadius: '50%', background: '#EFE6C6', border: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{el}</div>
						<div style={{position: 'absolute', left: cx + 80, top: cy - 160}}><Mark ok={ok} s={1.3} /></div>
					</React.Fragment>
				);
			})}
			<Krog x={360} y={1220} h={1050} p={{eyes: 'normal', brow: 'normal', mouth: 'flat', right: 'chin', left: 'hang', glasses: true}} />
			<RedSign text={"ROME DID\nALL 5"} x={1450} y={900} size={110} rot={-3} />
		</AbsoluteFill>
	);
};

// E: shocking number, red accent (monke "10X TESTOSTERONE"), pile of crowns + daggers
export const ThumbRomeE: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		{[[1350, 900, -14], [1520, 930, 10], [1690, 900, -6], [1430, 790, 8], [1610, 790, -12], [1520, 680, 4], [1820, 950, 18], [1220, 960, -20]].map(([x, y, r], i) => (
			<At key={i} x={x} y={y} rot={r}><Crown s={1.4} /></At>
		))}
		<At x={1300} y={610} rot={-30}><Dagger s={1.3} /></At>
		<At x={1760} y={620} rot={28}><Dagger s={1.3} /></At>
		<At x={1880} y={780} rot={70}><Dagger s={1.1} /></At>
		<Krog x={640} y={1230} h={1080} p={{eyes: 'wide', brow: 'worried', mouth: 'frown', costume: 'emperor', hat: 'crown', right: 'hang', left: 'scratch'}} />
		<At x={930} y={470}><Sym kind="sweat" s={1.6} /></At>
		<Txt x={960} y={150} size={150}><span style={{color: RED}}>26</span>{' EMPERORS'}</Txt>
		<Txt x={1520} y={420} size={96} rot={-5}>IN 50 YEARS</Txt>
	</AbsoluteFill>
);

export const ThumbRome = ThumbRomeA;

// ===== v2: based on monke's TOP-12 thumbnails by views (678K–2.9M) =====
// keyword label of 2 words, huge, all black, no red; hero's head overlaps the text; transformation splits; flanking props at head height
const Big: React.FC<{children: React.ReactNode; x: number; y: number; size: number; color?: string}> = ({children, x, y, size, color = INK}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontFamily: MARKER, fontSize: size, color, lineHeight: 0.95, whiteSpace: 'pre', textAlign: 'center', WebkitTextStroke: `${size / 28}px ${color}`}}>{children}</div>
);
const Lbl: React.FC<{text: string; x: number; y: number; flip?: boolean}> = ({text, x, y, flip}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'flex-end', gap: 6, flexDirection: flip ? 'row-reverse' : 'row'}}>
		<span style={{fontFamily: MARKER, fontSize: 80, color: INK, whiteSpace: 'nowrap'}}>{text}</span>
		<svg width={90} height={80} viewBox="0 0 90 80" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
			<path d="M5,20 C45,10 70,25 72,68 M56,52 L72,70 L86,50" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	</div>
);

// V1: LOSER/WINNER transformation ("FIX YOUR BIOLOGY", "NO-NUT-NOV"): giant flexing emperor vs small hunched caveman
export const ThumbRome2A: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={120} size={190}>FALL OF ROME</Big>
		<Krog x={640} y={1250} h={1050} p={{eyes: 'wide', brow: 'raised', mouth: 'grin', costume: 'emperor', hat: 'laurel', right: 'fistUp', left: 'fistUp'}} />
		<Lbl text="117 AD" x={215} y={560} />
		<Krog x={1530} y={1060} h={560} p={{eyes: 'small', brow: 'worried', mouth: 'frown', right: 'hang', left: 'hang'}} />
		<Lbl text="476 AD" x={1640} y={540} flip />
	</AbsoluteFill>
);

// V2: two coloured halves, one word each ("CLEAR | SKIN", "SEX | DRIVE")
export const ThumbRome2B: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#EAF3CF'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#F6D9C2'}} />
		<At x={1740} y={1080} anchor="bottom"><Skyline w={520} fire /></At>
		<Big x={480} y={130} size={210}>ROME</Big>
		<Big x={1440} y={130} size={210}>FELL</Big>
		<Krog x={420} y={1290} h={1100} p={{eyes: 'wide', brow: 'raised', mouth: 'grin', costume: 'emperor', hat: 'laurel', right: 'thumb', left: 'hang'}} />
		<Krog x={1380} y={1290} h={1100} p={{eyes: 'wide', brow: 'worried', mouth: 'o', costume: 'emperor', right: 'hang', left: 'scratch'}} />
		<At x={1560} y={360}><Sym kind="sweat" s={1.6} /></At>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);

// V3: hero centre, deadpan, head pokes into text, props flank at head height ("F*CK WILLPOWER", "self educate", "Wasted youth")
export const ThumbRome2C: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={150} size={190}>ROME SPEEDRUN</Big>
		<At x={170} y={600}><Crown s={1.9} rot={-8} /></At>
		<At x={410} y={640}><Coin s={2.8} /></At>
		<At x={1540} y={620}><div style={{transform: 'scaleX(-1)'}}><Roman kind="barbarian" h={400} mouth="scream" eyes="angry" arm="up" /></div></At>
		<At x={1780} y={610} rot={8}><Fire s={2.0} /></At>
		<Krog x={960} y={1250} h={1200} p={{eyes: 'normal', brow: 'normal', mouth: 'flat', costume: 'emperor', glasses: true, right: 'hang', left: 'hang'}} />
	</AbsoluteFill>
);

// ---------- Vikings (top-12 rules: 2–3 word keyword, all black, hero centre / transformation / halves) ----------
const Tweezers: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={90 * s} height={260 * s} viewBox="0 0 90 260" style={{display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)`}}>
		<path d="M45,10 L14,250 L30,252 L45,40 L60,252 L76,250 Z" fill="#C8A23A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);
const Soap: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={220 * s} height={160 * s} viewBox="0 0 220 160" style={{display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)`}}>
		<rect x={10} y={50} width={200} height={100} rx={30} fill="#F4D58D" stroke={INK} strokeWidth={8} />
		{[[40, 30, 22], [100, 16, 14], [160, 34, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#DDEFF8" stroke={INK} strokeWidth={6} />)}
	</svg>
);
const Spark: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={90 * s} height={90 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);

export const ThumbVikingA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={150} size={190}>VIKING SKINCARE</Big>
		<At x={230} y={610} rot={-12}><Comb w={330} /></At>
		<At x={470} y={700}><Soap s={1.0} rot={8} /></At>
		<At x={1490} y={640}><Tweezers s={1.9} rot={18} /></At>
		<At x={1720} y={620}><Helmet w={300} /></At>
		<Krog x={960} y={1250} h={1200} p={{eyes: 'normal', brow: 'raised', mouth: 'grin', costume: 'viking', right: 'hang', left: 'hang'}} />
		<At x={700} y={470}><Spark s={1.1} /></At>
		<At x={1230} y={430}><Spark s={0.8} /></At>
	</AbsoluteFill>
);

// transformation: tiny smelly "you" vs giant shiny Viking
export const ThumbVikingB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={120} size={190}>HYGIENE MAXXING</Big>
		<Krog x={500} y={1060} h={560} p={{eyes: 'small', brow: 'worried', mouth: 'frown', dirt: true, right: 'hang', left: 'hang'}} />
		<Lbl text="you" x={180} y={560} />
		<Krog x={1300} y={1250} h={1050} p={{eyes: 'wide', brow: 'raised', mouth: 'grin', costume: 'viking', hat: 'viking', right: 'fistUp', left: 'fistUp'}} />
		<Lbl text="viking" x={660} y={420} />
		<At x={1000} y={470}><Spark s={1.1} /></At>
		<At x={1640} y={330}><Spark s={0.9} /></At>
	</AbsoluteFill>
);

// two halves, one word each
export const ThumbVikingC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#E3D9B8'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#D6ECF3'}} />
		<Big x={480} y={130} size={210}>STINKY</Big>
		<Big x={1440} y={130} size={210}>VIKING</Big>
		<Krog x={480} y={1420} h={1100} p={{eyes: 'side', brow: 'worried', mouth: 'o', hat: 'horns', dirt: true, right: 'hang', left: 'hang'}} />
		<Krog x={1440} y={1290} h={1100} p={{eyes: 'normal', brow: 'raised', mouth: 'smirk', costume: 'viking', hat: 'viking', right: 'thumb', left: 'hang'}} />
		<At x={1760} y={430}><Spark s={1.0} /></At>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);

// Spartan A: hero centre, flanking props (broth + reeds left, fox + bread right)
export const ThumbSpartanA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={200}>SPARTAN MODE</Big>
		<Krog x={960} y={1330} h={1120} p={{eyes: 'normal', brow: 'angry', mouth: 'grin', costume: 'spartan', hat: 'spartan', right: 'thumb', hold: 'shield', left: 'hang'}} />
		<At x={290} y={1060} anchor="bottom"><Broth w={440} /></At>
		<At x={1720} y={1070} anchor="bottom"><Fox w={360} angry /></At>
	</AbsoluteFill>
);

// Spartan B: guilty Krog, fox in the cloak, whistling
export const ThumbSpartanB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={190}>DON'T GET CAUGHT</Big>
		<Krog x={1000} y={1290} h={1200} p={{eyes: 'side', brow: 'worried', mouth: 'o', costume: 'spartan', hold: 'fox', right: 'hang', left: 'hang'}} />
		<At x={1440} y={330}><Sym kind="sweat" s={1.4} /></At>
	</AbsoluteFill>
);

// Spartan C: two halves YOU | AGE 7
export const ThumbSpartanC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#F3E2B3'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#E9C9C0'}} />
		<Big x={480} y={130} size={210}>YOU</Big>
		<Big x={1440} y={130} size={210}>AGE 7</Big>
		<Krog x={350} y={1330} h={1000} p={{eyes: 'closed', brow: 'normal', mouth: 'grin', right: 'shrug', left: 'hang', hold: 'rock'}} />
		<Krog x={1330} y={1330} h={1000} p={{eyes: 'wide', brow: 'worried', mouth: 'frown', costume: 'spartan', right: 'shrug', hold: 'bowl', left: 'hang'}} />
		<At x={1120} y={420}><Sym kind="sweat" s={1.2} /></At>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);

const Stamp2: React.FC<{text: string; x: number; y: number; rot?: number; size?: number}> = ({text, x, y, rot = -12, size = 150}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, border: `12px solid ${RED}`, borderRadius: 18, padding: '0 34px', fontFamily: MARKER, fontSize: size, color: RED, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.75)'}}>{text}</div>
);
const SpeechBox: React.FC<{text: string; x: number; y: number; size?: number; tail?: 'left' | 'right'}> = ({text, x, y, size = 200, tail = 'left'}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}>
		<div style={{background: '#fff', border: `10px solid ${INK}`, borderRadius: 40, padding: '10px 60px 0', fontFamily: MARKER, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
		<svg width={120} height={90} style={{position: 'absolute', top: '100%', marginTop: -10, [tail === 'left' ? 'left' : 'right']: 60, overflow: 'visible'}}>
			<path d={tail === 'left' ? 'M10,0 L0,80 L80,0' : 'M110,0 L120,80 L40,0'} fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			<path d={tail === 'left' ? 'M18,-6 L74,-6' : 'M46,-6 L102,-6'} stroke="#fff" strokeWidth={14} />
		</svg>
	</div>
);

// D: the twist, mystery + stamp (curiosity)
export const ThumbSpartanD: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={120} size={190}>BABY CLIFF?</Big>
		<At x={620} y={1060} anchor="bottom"><Mountain w={1040} pit /></At>
		<Stamp2 text="FAKE?" x={700} y={640} size={190} />
		<Krog x={1560} y={1360} h={1000} p={{eyes: 'wide', brow: 'raised', mouth: 'o', costume: 'spartan', right: 'point', left: 'hang', flip: true}} />
	</AbsoluteFill>
);

// E: mock UI with exact number, sad Krog with the ration
export const ThumbSpartanE: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={120} size={200}>DINNER: 1 PEA</Big>
		<Krog x={760} y={1380} h={1080} p={{eyes: 'small', brow: 'worried', mouth: 'frown', costume: 'spartan', right: 'point', left: 'hang'}} />
		<At x={1560} y={660}>
			<svg width={420} height={300} viewBox="0 0 420 300" style={{overflow: 'visible'}}>
				<ellipse cx={150} cy={150} rx={140} ry={100} fill="#C9CED2" stroke={INK} strokeWidth={10} />
				<ellipse cx={150} cy={150} rx={100} ry={66} fill="#AEB4B9" stroke={INK} strokeWidth={6} />
				<path d="M280,180 L420,290" stroke={INK} strokeWidth={36} strokeLinecap="round" />
				<path d="M280,180 L420,290" stroke="#C9CED2" strokeWidth={20} strokeLinecap="round" />
				<circle cx={150} cy={150} r={22} fill="#6DB33F" stroke={INK} strokeWidth={6} />
			</svg>
		</At>
	</AbsoluteFill>
);

// F: transformation split AGE 7 -> AGE 20
export const ThumbSpartanF: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
		<Big x={480} y={120} size={200}>AGE 7</Big>
		<Big x={1440} y={120} size={200}>AGE 20</Big>
		<At x={480} y={1040} anchor="bottom"><Roman kind="spartanBoy" h={720} mouth="o" eyes="wide" /></At>
		<At x={250} y={420}><Sym kind="sweat" s={1.3} /></At>
		<Krog x={1440} y={1330} h={1060} p={{eyes: 'normal', brow: 'angry', mouth: 'grin', costume: 'spartan', hat: 'spartan', right: 'thumb', hold: 'shield', left: 'hang'}} />
	</AbsoluteFill>
);

// G: the laconic burn, king vs one word
export const ThumbSpartanG: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<At x={430} y={1060} anchor="bottom"><Roman kind="king" h={720} eyes="angry" mouth="scream" /></At>
		<At x={640} y={340}><Sym kind="vein" s={1.4} /></At>
		<Krog x={1360} y={1340} h={1040} p={{eyes: 'side', brow: 'normal', mouth: 'smirk', costume: 'spartan', right: 'thumb', left: 'hang'}} />
		<SpeechBox text="IF." x={1080} y={210} size={230} tail="right" />
	</AbsoluteFill>
);

// H: barefoot pain, close-up face + snow
export const ThumbSpartanH: React.FC = () => (
	<AbsoluteFill style={{background: '#DDEBF2', overflow: 'hidden'}}>
		<Big x={960} y={120} size={210}>NO SHOES</Big>
		<div style={{position: 'absolute', left: 0, top: 990, width: 1920, height: 120, background: '#fff', borderTop: `8px solid ${INK}`}} />
		<Krog x={960} y={1035} h={830} p={{eyes: 'squint', brow: 'worried', mouth: 'open', costume: 'spartan', right: 'hang', left: 'hang'}} />
		{[[200, 420], [330, 760], [1650, 380], [1760, 760], [150, 960], [1500, 960], [520, 300], [1420, 280]].map(([x, y], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 110, color: '#fff', WebkitTextStroke: `4px ${INK}`, fontFamily: MARKER}}>*</div>
		))}
		<At x={1230} y={330}><Sym kind="sweat" s={1.5} /></At>
	</AbsoluteFill>
);

// Emu A: hero vs enemy, Krog scared, emu huge and smug
export const ThumbEmuA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={220}>EMU WAR</Big>
		<Krog x={560} y={1320} h={1000} p={{eyes: 'wide', brow: 'worried', mouth: 'o', costume: 'digger', hat: 'slouch', right: 'point', left: 'hang'}} />
		<At x={1430} y={1090} anchor="bottom"><Emu w={560} pose="smug" /></At>
		<At x={260} y={520}><Sym kind="sweat" s={1.4} /></At>
	</AbsoluteFill>
);

// Emu B: mock number, ammo crate vs one smug bird
export const ThumbEmuB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={190}>10 BULLETS EACH</Big>
		<At x={420} y={1030} anchor="bottom"><Crate w={560} label="9,860" /></At>
		<At x={1060} y={1080} anchor="bottom"><Emu w={460} pose="smug" /></At>
		<Krog x={1580} y={1320} h={900} p={{eyes: 'squint', brow: 'worried', mouth: 'frown', costume: 'digger', hat: 'slouch', right: 'chin', left: 'hang'}} />
	</AbsoluteFill>
);

// Emu C: two halves ARMY | EMUS, winner with medal
export const ThumbEmuC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#E3D9B8'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#F3E2B3'}} />
		<Big x={480} y={130} size={210}>ARMY</Big>
		<Big x={1440} y={130} size={210}>EMUS</Big>
		<Krog x={480} y={1360} h={1000} p={{eyes: 'closed', brow: 'worried', mouth: 'frown', costume: 'digger', hat: 'slouch', right: 'hang', left: 'hang'}} />
		<At x={1440} y={1080} anchor="bottom"><Emu w={540} pose="smug" medal /></At>
		<At x={1700} y={420}><Spark s={1.1} /></At>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);

// Emu D: newspaper headline, Krog shocked
export const ThumbEmuD: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={210}>BIRDS WON</Big>
		<At x={620} y={1000} anchor="bottom"><Paper w={900} head="EMUS WIN" /></At>
		<Krog x={1500} y={1330} h={1000} p={{eyes: 'wide', brow: 'raised', mouth: 'open', costume: 'digger', hat: 'slouch', right: 'point', left: 'hang', flip: true}} />
	</AbsoluteFill>
);

// Emu E: bird outruns the truck
export const ThumbEmuE: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={200}>OUTRAN A TRUCK</Big>
		<At x={620} y={1000} anchor="bottom"><div style={{transform: 'rotate(-6deg)'}}><Truck w={900} gun /></div></At>
		<At x={1560} y={1030} anchor="bottom"><Emu w={560} pose="run" flip /></At>
		{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 1210, top: 640 + i * 70, width: 120 - i * 20, height: 12, borderRadius: 6, background: INK}} />)}
	</AbsoluteFill>
);

// Cleo A: hero centre, pyramid left, phone right
export const ThumbCleoA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={210}>TIME IS FAKE</Big>
		<At x={330} y={1060} anchor="bottom"><Pyramid w={600} /></At>
		<Krog x={960} y={1330} h={1000} p={{eyes: 'wide', brow: 'raised', mouth: 'open', costume: 'pharaoh', hat: 'nemes', right: 'point', left: 'hang'}} />
		<At x={1620} y={1000} anchor="bottom"><div style={{transform: 'rotate(8deg)'}}><Phone w={260} /></div></At>
		<At x={1780} y={420}><Spark s={1.1} /></At>
	</AbsoluteFill>
);

// Cleo B: mock numbers on the timeline
export const ThumbCleoB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={165}>CLOSER TO IPHONE</Big>
		<At x={960} y={760}><Timeline w={1640} size={62} pins={[{x: 0, label: 'PYRAMID'}, {x: 0.55, label: 'CLEOPATRA', color: '#E8B923'}, {x: 1, label: 'IPHONE', color: '#2F5FA8'}]} gaps={[{a: 0, b: 1, label: '2,500 YRS'}, {a: 1, b: 2, label: '2,075 YRS', color: RED}]} /></At>
		<At x={330} y={620} anchor="bottom"><Pyramid w={440} /></At>
		<At x={1620} y={620} anchor="bottom"><Phone w={190} /></At>
		<At x={1000} y={630} anchor="bottom"><Roman kind="cleopatra" h={360} mouth="o" eyes="wide" /></At>
	</AbsoluteFill>
);

// Cleo C: mystery stamp - mammoth next to the pyramid
export const ThumbCleoC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={160}>MAMMOTHS SAW IT</Big>
		<At x={1330} y={1040} anchor="bottom"><Pyramid w={720} /></At>
		<At x={560} y={1040} anchor="bottom"><Mammoth w={720} flip /></At>
		<Stamp2 text="REAL" x={1640} y={360} size={150} />
	</AbsoluteFill>
);

// Cleo D: two halves OLD | NEW (Oxford vs Aztec)
export const ThumbCleoD: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#E3D9B8'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#CFE3DC'}} />
		<Big x={480} y={130} size={200}>OLDER</Big>
		<Big x={1440} y={130} size={200}>NEWER</Big>
		<Txt x={480} y={300} size={120} color={RED}>1096</Txt>
		<Txt x={1440} y={300} size={120} color={RED}>1325</Txt>
		<At x={480} y={1040} anchor="bottom"><Oxford w={560} /></At>
		<At x={1440} y={1040} anchor="bottom"><AztecTemple w={680} /></At>
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);

// ---------- Dance plague 1518 ----------
const DK = {costume: 'peasant', hat: 'hood'} as const;
// Dance A: hero dancing mid-kick, musician left, doctor shaking head right
export const ThumbDanceA: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={210}>DANCE PLAGUE</Big>
		<At x={330} y={1060} anchor="bottom"><Roman kind="musician" h={520} mouth="smile" /></At>
		<At x={110} y={1062} anchor="bottom"><Drum w={170} /></At>
		<Krog x={960} y={1330} h={1000} p={{...DK, eyes: 'wide', brow: 'worried', mouth: 'grin', right: 'wave', left: 'fistUp', kick: true, lean: -8}} />
		<At x={1640} y={1060} anchor="bottom"><Roman kind="physician" h={520} eyes="angry" mouth="x" flip /></At>
		<At x={1560} y={520}><Sym kind="sweat" s={1.4} /></At>
	</AbsoluteFill>
);
// Dance B: the absurd cure as a mock prescription
export const ThumbDanceB: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={180}>CURE: DANCE MORE</Big>
		<At x={1180} y={1060} anchor="bottom"><Stage w={1300} /></At>
		<At x={760} y={830} anchor="bottom"><Roman kind="musician" h={360} mouth="smile" /></At>
		<At x={1000} y={830} anchor="bottom"><Drum w={170} /></At>
		<At x={1260} y={830} anchor="bottom"><Roman kind="townswoman" h={360} mouth="o" eyes="wide" arm="up" run /></At>
		<At x={1530} y={830} anchor="bottom"><Roman kind="townsman" h={360} mouth="scream" arm="up" run /></At>
		<Krog x={330} y={1330} h={900} p={{...DK, eyes: 'squint', brow: 'raised', mouth: 'frown', right: 'point', left: 'hang'}} />
	</AbsoluteFill>
);
// Dance C: before/after split, one woman vs a crowd
export const ThumbDanceC: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 955, height: 1080, background: '#E3D9B8'}} />
		<div style={{position: 'absolute', left: 965, top: 0, width: 955, height: 1080, background: '#F3E2B3'}} />
		<Big x={480} y={130} size={200}>DAY 1</Big>
		<Big x={1440} y={130} size={200}>DAY 30</Big>
		<At x={480} y={1040} anchor="bottom"><Roman kind="townswoman" h={640} mouth="smile" arm="up" run /></At>
		{[[1130, 760, 'townsman'], [1330, 760, 'townswoman'], [1540, 760, 'townsman'], [1740, 760, 'townswoman'], [1230, 1060, 'townswoman'], [1440, 1060, 'townsman'], [1660, 1060, 'townswoman']].map(([x, y, k], i) => (
			<At key={i} x={x as number} y={y as number} anchor="bottom"><Roman kind={k as any} h={330} mouth={i % 2 ? 'o' : 'scream'} arm="up" run flip={i % 2 === 1} /></At>
		))}
		<div style={{position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: INK}} />
	</AbsoluteFill>
);
// Dance D: mystery stamp - the red shoes
export const ThumbDanceD: React.FC = () => (
	<AbsoluteFill style={{background: F.bg, overflow: 'hidden'}}>
		<Big x={960} y={125} size={200}>MAGIC SHOES?</Big>
		<At x={620} y={1000} anchor="bottom"><RedShoe w={720} /></At>
		<Krog x={1480} y={1330} h={1000} p={{...DK, eyes: 'wide', brow: 'raised', mouth: 'o', right: 'point', left: 'hang', redshoes: true, flip: true}} />
		<Stamp2 text="CURE?" x={560} y={470} size={150} />
	</AbsoluteFill>
);
