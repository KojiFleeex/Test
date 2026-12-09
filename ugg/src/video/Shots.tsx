import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F, KrogFlatProps} from '../KrogFlat';
import {HAND, BIG} from '../fonts';
import {Pop, Krog, Word, Column, Fire, Rock, Roman, Bubble, MedMap, Laurel, Tomb, Throne, Coin, Calendar, Board, Sym, At, Skyline, Stamp, INK} from './kit';

// Monke rules: flat cream bg, no camera moves, hard cuts, static handwritten text (<=7 words),
// 1-3 elements per frame, Krog head >=20% height (medium) / >=40% (close-up).
export const BG: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = F.bg}) => <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>{children}</AbsoluteFill>;

// framing presets for Krog
export const Med: React.FC<{x?: number; p?: KrogFlatProps}> = ({x = 960, p}) => <Krog x={x} y={1110} h={860} p={p} />;
export const Close: React.FC<{x?: number; p?: KrogFlatProps}> = ({x = 960, p}) => <Krog x={x} y={1720} h={1520} p={p} />;
export const Small: React.FC<{x: number; y?: number; h?: number; p?: KrogFlatProps}> = ({x, y = 1040, h = 480, p}) => <Krog x={x} y={y} h={h} p={p} />;

export const T: React.FC<{text: string; x?: number; y?: number; size?: number; color?: string}> = ({text, x = 960, y = 110, size = 92, color}) => <Word text={text} x={x} y={y} size={size} color={color} />;
export const Label: React.FC<{text: string; x: number; y: number; size?: number}> = ({text, x, y, size = 64}) => <Word text={text} x={x} y={y} size={size} />;
export const RedX: React.FC<{w: number; h: number}> = ({w, h}) => (
	<svg width={w} height={h} style={{overflow: 'visible', display: 'block'}}>
		<path d={`M20,20 L${w - 20},${h - 20} M${w - 20},20 L20,${h - 20}`} stroke="#C8202A" strokeWidth={26} strokeLinecap="round" />
	</svg>
);
export const Arrow: React.FC<{w?: number; rot?: number}> = ({w = 200, rot = 0}) => (
	<svg width={w} height={60} style={{overflow: 'visible', display: 'block', transform: `rotate(${rot}deg)`}}>
		<path d={`M5,30 C${w * 0.4},10 ${w * 0.6},50 ${w - 20},30 M${w - 50},8 L${w - 15},30 L${w - 50},52`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
export const Road: React.FC = () => (
	<svg width={520} height={360} viewBox="0 0 520 360" style={{display: 'block'}}>
		<path d="M20,350 L220,20 L300,20 L500,350 Z" fill="#9A958C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<path d="M260,40 V90 M260,130 V190 M260,240 V320" stroke="#FFD23F" strokeWidth={14} strokeLinecap="round" />
	</svg>
);
export const Cave: React.FC = () => (
	<svg width={1920} height={330} viewBox="0 0 1920 330" style={{position: 'absolute', left: 0, top: 0}}>
		<path d="M0,0 H1920 V230 C1720,300 1500,200 1300,262 C1100,320 900,220 700,270 C500,318 300,226 0,280 Z" fill="#A88B6A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<path d="M860,240 l40,-60 l-30,-40 l50,-60 M1010,250 l-30,-70 l40,-50" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
	</svg>
);
export const Sign: React.FC<{lines: string[]}> = ({lines}) => (
	<div style={{position: 'relative', width: 720, height: 640}}>
		<svg width={720} height={640} style={{position: 'absolute'}}>
			<rect x={340} y={250} width={40} height={390} fill={F.club} stroke={INK} strokeWidth={8} />
			<path d="M40,40 L680,20 L690,280 L30,300 Z" fill="#E9C98F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		</svg>
		<div style={{position: 'absolute', left: 30, top: 40, width: 660, height: 250, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: HAND, fontSize: 82, lineHeight: 1.05, color: INK, transform: 'rotate(-2deg)'}}>
			{lines.map((l) => <div key={l}>{l}</div>)}
		</div>
	</div>
);
export const Pile: React.FC = () => (
	<div style={{position: 'relative', width: 700, height: 460}}>
		{[[100, 300, 1.5], [330, 300, 1.6], [560, 300, 1.4], [220, 160, 1.4], [450, 150, 1.5]].map(([x, y, s], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'}}><Rock s={s} label={String(i + 1)} /></div>
		))}
	</div>
);

// ---------------- shots ----------------
const SHOTS: Record<string, React.FC> = {
	s01: () => (
		<BG>
			<At x={300} y={1010} anchor="bottom"><Column h={420} /></At>
			<At x={1620} y={1010} anchor="bottom"><Column h={420} /></At>
			<Med p={{eyes: 'small'}} />
			<T text="ancient rome" />
		</BG>
	),
	s02: () => (
		<BG>
			<Krog x={700} y={1800} h={1600} p={{right: 'shrug', hold: 'rock', eyes: 'side'}} />
			<Label text="rock" x={1620} y={500} size={100} />
			<At x={1560} y={640} rot={115}><Arrow w={150} /></At>
		</BG>
	),
	s03: () => (
		<BG>
			<At x={960} y={1080} anchor="bottom"><Skyline w={1920} fire /></At>
			<Krog x={1700} y={1100} h={430} p={{right: 'shrug', hold: 'rock', eyes: 'small'}} />
		</BG>
	),
	s04: () => (
		<BG>
			<At x={330} y={700}><Sym kind="motion" s={1.8} /></At>
			<At x={860} y={1060} anchor="bottom" rot={10}><Roman kind="senator" h={700} mouth="scream" eyes="wide" arm="up" run /></At>
			<At x={690} y={1000} anchor="bottom"><Fire s={1} /></At>
			<At x={1060} y={360}><Sym kind="sweat" s={0.7} /></At>
			<Pop x={1460} y={520}><Bubble text="empire is FINE!!" w={620} size={84} /></Pop>
		</BG>
	),
	s05: () => (
		<BG>
			<At x={720} y={1060} anchor="bottom"><Skyline w={1400} /></At>
			<At x={555} y={650} anchor="bottom"><Laurel s={1.4} /></At>
			<Krog x={1580} y={1110} h={800} p={{eyes: 'up', mouth: 'o', brow: 'raised'}} />
			<T text="biggest empire in the world" x={760} />
		</BG>
	),
	s06: () => (
		<BG>
			<Close x={760} p={{right: 'shrug', hold: 'rock', eyes: 'side', mouth: 'flat'}} />
			<At x={1500} y={380}><Sym kind="dots" s={1.2} /></At>
		</BG>
	),
	s07: () => (
		<BG>
			<Close x={820} p={{left: 'scratch', eyes: 'side', brow: 'worried', mouth: 'o'}} />
			<At x={1530} y={300}><Sym kind="qq" s={1.6} /></At>
		</BG>
	),
	s08: () => (
		<BG>
			<At x={1420} y={640} anchor="bottom"><Skyline w={700} fire /></At>
			<At x={1420} y={1060} anchor="bottom"><Road /></At>
			<Med x={560} p={{right: 'thumb', mouth: 'grin', brow: 'raised'}} />
			<T text="road = good" />
		</BG>
	),
	s09: () => (
		<BG>
			<Pop x={960} y={1010}><MedMap w={1500} fill={1} /></Pop>
			<T text="1000+ years" y={95} />
		</BG>
	),
	s10: () => (
		<BG>
			<At x={960} y={560} rot={-4}><MedMap w={1400} fill={1} crack={1} /></At>
			<At x={1500} y={180}><Sym kind="stars" s={1.3} /></At>
			<T text="kaput." x={420} y={110} size={110} />
		</BG>
	),
	s11: () => (
		<BG>
			<At x={520} y={1080} anchor="bottom"><Roman kind="historian" h={760} mouth="scream" eyes="angry" arm="up" /></At>
			<At x={1400} y={1080} anchor="bottom"><Roman kind="historian" h={760} mouth="scream" eyes="angry" arm="up" flip /></At>
			<At x={720} y={380}><Sym kind="vein" s={1.4} /></At>
			<At x={1200} y={370}><Sym kind="steam" s={1.3} /></At>
			<At x={420} y={150}><Bubble text="taxes!" w={380} size={80} /></At>
			<At x={1500} y={150}><Bubble text="plague!" w={380} size={80} tail="right" /></At>
		</BG>
	),
	s12: () => (
		<BG>
			<Krog x={500} y={1110} h={860} p={{glasses: true, mouth: 'grin', brow: 'raised'}} />
			<At x={1400} y={1040} anchor="bottom"><Column h={560} /></At>
			<At x={1560} y={1040} anchor="bottom"><Column h={560} /></At>
			<At x={1480} y={500} anchor="bottom"><Laurel s={2.2} /></At>
			<Label text="dumbest human" x={500} y={110} size={80} />
			<Label text="smartest empire" x={1480} y={110} size={80} />
			<Word text="vs" x={960} y={560} size={130} />
		</BG>
	),
	s12b: () => (
		<BG>
			<Close x={960} p={{glasses: true, brow: 'raised', eyes: 'squint', mouth: 'smirk'}} />
			<T text="hmm." x={1600} y={260} size={120} />
		</BG>
	),
	s13: () => (
		<BG>
			{[1, 2, 3, 4, 5].map((n, i) => (
				<At key={n} x={150 + i * 240} y={[700, 560, 500, 560, 700][i]}><Rock s={2.1} label={String(n)} /></At>
			))}
			<Krog x={1680} y={1110} h={820} p={{right: 'point', mouth: 'open', brow: 'raised', flip: true}} />
			<T text="5 problems" x={780} />
		</BG>
	),
	s14: () => (
		<BG>
			<At x={960} y={1080} anchor="bottom"><Roman kind="emperor" h={800} mouth="smile" /></At>
			<At x={960} y={420} anchor="bottom"><Rock s={1.4} label="1" /></At>
			<Label text="1 problem = fine" x={1550} y={500} size={80} />
		</BG>
	),
	s15: () => (
		<BG>
			<At x={960} y={1050} anchor="bottom">
				<svg width={300} height={90} style={{display: 'block'}}>
					<path d="M60,20 L40,70 M220,20 L250,70" stroke={INK} strokeWidth={14} strokeLinecap="round" />
					<ellipse cx={34} cy={76} rx={30} ry={12} fill="#8B5A2B" stroke={INK} strokeWidth={6} />
					<ellipse cx={258} cy={76} rx={30} ry={12} fill="#8B5A2B" stroke={INK} strokeWidth={6} />
				</svg>
			</At>
			<Pop x={960} y={1000}><div style={{transform: 'scale(1.5)', transformOrigin: '50% 100%'}}><Pile /></div></Pop>
			<At x={1460} y={320}><Sym kind="stars" s={1.4} /></At>
			<Label text="rome" x={420} y={880} size={90} />
			<At x={640} y={960} rot={8}><Arrow w={200} /></At>
			<T text="boom." size={120} />
		</BG>
	),
	s16: () => (
		<BG>
			<Close x={640} p={{right: 'point', glasses: true, brow: 'raised', mouth: 'open'}} />
			<At x={1540} y={800}>
				<Board w={600} h={340}>
					<div style={{fontFamily: HAND, fontSize: 110, color: INK}}>a fix:</div>
				</Board>
			</At>
		</BG>
	),
	s17: () => (
		<BG>
			<At x={960} y={540}>
				<Board w={1200} h={520}>
					<div style={{fontFamily: HAND, fontSize: 120, color: INK}}>rome fell in 1 day</div>
				</Board>
			</At>
			<At x={960} y={555}><div style={{width: 900, height: 16, background: '#C8202A', borderRadius: 8, transform: 'rotate(-3deg)'}} /></At>
			<At x={1450} y={250} rot={-12}><Stamp text="NOPE" size={110} /></At>
		</BG>
	),
	s18: () => (
		<BG>
			<At x={960} y={1000} anchor="bottom">
				<div style={{position: 'relative'}}>
					<Tomb s={3.4} label="" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontFamily: HAND, fontSize: 84, lineHeight: 1.05, color: INK}}>west<br />rome<br />476</div>
				</div>
			</At>
			<T text="end of the west" />
		</BG>
	),
	s19: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<line x1={140} y1={760} x2={1780} y2={760} stroke={INK} strokeWidth={12} strokeLinecap="round" />
				{[300, 650, 1000, 1350].map((x) => <line key={x} x1={x} y1={730} x2={x} y2={790} stroke={INK} strokeWidth={10} />)}
			</svg>
			{['200', '300', '400'].map((l, i) => (
				<React.Fragment key={l}>
					<At x={300 + i * 350} y={745} anchor="bottom"><Fire s={0.9 + i * 0.5} /></At>
					<Label text={l + ' AD'} x={300 + i * 350} y={850} size={70} />
				</React.Fragment>
			))}
			<At x={1520} y={760} anchor="bottom"><Tomb s={1.9} label="476" /></At>
			<T text="trouble: centuries earlier" />
		</BG>
	),
	s20: () => (
		<BG>
			<At x={960} y={590}><MedMap w={1500} split={1} /></At>
			<Label text="west: fell" x={560} y={100} size={90} />
		</BG>
	),
	s21: () => (
		<BG>
			<At x={720} y={1060} anchor="bottom"><Throne s={2.2} /></At>
			<At x={720} y={1060} anchor="bottom"><Roman kind="byzantine" h={560} mouth="smile" /></At>
			<At x={1450} y={560}><Calendar text="1453" s={1.6} /></At>
			<T text="east: lasted till 1453" />
		</BG>
	),
	s22: () => (
		<BG>
			<Med x={640} p={{right: 'club', brow: 'angry', mouth: 'smirk'}} />
			<At x={1460} y={1060} anchor="bottom"><Column h={620} /></At>
			<At x={1470} y={410}><Sym kind="stars" s={0.8} /></At>
			<Label text="1 hit?" x={1460} y={200} size={100} />
			<At x={1460} y={800} rot={-10}><Stamp text="NOPE" size={110} /></At>
		</BG>
	),
	s23: () => (
		<BG>
			<Cave />
			<Med x={960} p={{eyes: 'up', brow: 'worried', mouth: 'frown'}} />
			<At x={1300} y={420}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	s24: () => (
		<BG>
			<Cave />
			<Med x={960} p={{eyes: 'closed', mouth: 'o', brow: 'worried'}} />
			<At x={990} y={385}><Rock s={1.2} /></At>
			<At x={1220} y={430}><Sym kind="stars" s={0.8} /></At>
			<At x={740} y={430}><Sym kind="stars" s={0.8} /></At>
			<T text="one rock" x={370} y={560} />
			<T text="at a time" x={370} y={670} />
		</BG>
	),
	s25: () => (
		<BG>
			<At x={800} y={480}>
				<Board w={1240} h={600}>
					<div style={{fontFamily: BIG, fontSize: 150, color: '#C8202A', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>#1</div>
					<div style={{fontFamily: HAND, fontSize: 140, color: INK, marginTop: -10}}>emperor roulette</div>
				</Board>
			</At>
			<Krog x={1640} y={1400} h={900} p={{right: 'point', shades: true, mouth: 'smirk', flip: true}} />
		</BG>
	),
	s26: () => (
		<BG>
			<At x={680} y={1060} anchor="bottom"><Throne s={2.3} /></At>
			<At x={680} y={1060} anchor="bottom"><Roman kind="emperor" h={560} mouth="smile" /></At>
			<At x={1450} y={560}><Calendar text="2 yrs" s={1.7} /></At>
			<T text="new boss every 2 years" />
		</BG>
	),
	s27: () => (
		<BG>
			<At x={960} y={930} rot={-90}><Roman kind="emperor" h={440} mouth="x" eyes="x" /></At>
			<At x={1260} y={1030} rot={40}><Laurel s={1} /></At>
			<At x={420} y={1070} anchor="bottom"><Roman kind="guard" h={660} mouth="o" /></At>
			<At x={1530} y={1070} anchor="bottom"><Roman kind="guard" h={660} mouth="o" flip /></At>
			<Word text="♪" x={600} y={420} size={110} />
			<Word text="♪" x={1350} y={400} size={110} />
			<T text="his OWN bodyguards" />
		</BG>
	),
	s28: () => (
		<BG>
			<At x={1500} y={1060} anchor="bottom"><Column h={520} broken /></At>
			<At x={1500} y={600} anchor="bottom"><Fire s={1.4} /></At>
			<At x={760} y={1060} anchor="bottom"><Sign lines={['welcome to rome', '(200s AD)']} /></At>
		</BG>
	),
	s29: () => (
		<BG>
			<At x={600} y={560}><Calendar text="235" s={2} /></At>
			<At x={960} y={580}><Arrow w={240} /></At>
			<At x={1320} y={560}><Calendar text="284" s={2} /></At>
			<T text="49 years" y={950} />
		</BG>
	),
	s30: () => (
		<BG>
			{Array.from({length: 26}).map((_, i) => (
				<At key={i} x={150 + (i % 13) * 135} y={(i < 13 ? 640 : 960)} anchor="bottom">
					<Roman kind="emperor" h={280} mouth={i % 5 === 3 ? 'o' : 'smile'} flip={i % 2 === 1} />
				</At>
			))}
			<At x={960} y={170}>
				<div style={{background: INK, border: `8px solid ${INK}`, borderRadius: 16, padding: '10px 40px', fontFamily: HAND, fontSize: 90, color: '#FF4A3D', letterSpacing: 2}}>now serving: #26</div>
			</At>
		</BG>
	),
	s31: () => (
		<BG>
			<At x={600} y={1070} anchor="bottom"><Sign lines={['home for', 'retired emperors']} /></At>
			{[0, 1, 2, 3].map((i) => (
				<At key={i} x={1150 + i * 210} y={1040} anchor="bottom"><Tomb s={1.3} /></At>
			))}
			<Label text="residents: 0" x={600} y={110} size={90} />
		</BG>
	),
	s32: () => (
		<BG>
			<At x={800} y={470}>
				<Board w={1300} h={520}>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK, textAlign: 'center', lineHeight: 1.1}}>the crisis of the<br />third century</div>
				</Board>
			</At>
			<Krog x={1640} y={1080} h={640} p={{right: 'chin', sit: true, eyes: 'up', brow: 'worried', flip: true}} />
		</BG>
	),
	s33: () => (
		<BG>
			<At x={600} y={1070} anchor="bottom"><Roman kind="general" h={620} mouth="smile" arm="up" /></At>
			<At x={1320} y={1070} anchor="bottom"><Roman kind="general2" h={620} mouth="scream" eyes="angry" flip /></At>
			<At x={480} y={230}><Bubble text="me emperor!" w={440} size={76} /></At>
			<At x={1440} y={230}><Bubble text="no, ME!" w={380} size={80} tail="right" /></At>
		</BG>
	),
	s34: () => (
		<BG>
			<At x={420} y={430} rot={-20}><Roman kind="general" h={360} eyes="angry" mouth="scream" arm="stab" /></At>
			<At x={900} y={420} rot={20}><Roman kind="general2" h={360} eyes="angry" mouth="scream" arm="stab" flip /></At>
			<At x={660} y={600}>
				<svg width={1000} height={620} style={{display: 'block', overflow: 'visible'}}>
					<path d="M140,470 C40,450 60,330 160,330 C140,210 300,160 370,230 C420,110 610,120 630,240 C750,190 890,280 820,380 C930,420 890,540 770,530 C720,610 540,610 500,540 C400,610 200,590 180,510 Z" fill="#E8E0C8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
					<path d="M60,200 l80,40 M900,160 l-70,60 M960,500 l-90,-20 M30,560 l90,-30" stroke={INK} strokeWidth={8} strokeLinecap="round" />
				</svg>
			</At>
			<At x={660} y={620}><Sym kind="stars" s={1.4} /></At>
			<At x={1560} y={1070} anchor="bottom" rot={-6}><Roman kind="barbarian" h={760} mouth="smile" run flip={false} /></At>
			<At x={1800} y={900}>
				<svg width={200} height={220} style={{display: 'block'}}>
					<path d="M40,80 C0,140 20,210 100,210 C180,210 200,140 160,80 C140,60 60,60 40,80 Z" fill="#B07A45" stroke={INK} strokeWidth={8} />
					<path d="M60,70 C80,40 120,40 140,70" fill="none" stroke={INK} strokeWidth={8} />
					<text x={100} y={160} textAnchor="middle" fontFamily={HAND} fontSize={44} fill={INK}>loot</text>
				</svg>
			</At>
			<At x={1700} y={370}><Sym kind="sweat" s={0.6} /></At>
			<Label text="the actual enemy" x={1540} y={170} size={72} />
		</BG>
	),
	s35: () => (
		<BG>
			<Med x={960} p={{mouth: 'grin'}} />
			{[260, 520, 1400, 1660].map((x, i) => (
				<Krog key={x} x={x} y={1060} h={340} p={{mouth: 'smirk', flip: i > 1}} />
			))}
			<T text="krog tribe" />
		</BG>
	),
	s36: () => (
		<BG>
			<Krog x={960} y={1560} h={1150} p={{right: 'fistUp', left: 'fistUp', mouth: 'grin', brow: 'raised', hold: 'bigRock'}} />
			<Label text="biggest rock = boss" x={1640} y={930} size={76} />
		</BG>
	),
	s37: () => (
		<BG>
			<Close x={900} p={{right: 'thumb', mouth: 'smirk', brow: 'raised'}} />
			<T text="simple." x={300} y={200} size={110} />
		</BG>
	),
	s38: () => (
		<BG>
			<Krog x={760} y={1300} h={1000} p={{right: 'club', mouth: 'frown', brow: 'angry'}} />
			<At x={960} y={1080} anchor="bottom">
				<svg width={1500} height={300} style={{display: 'block'}}>
					<path d="M20,290 L40,40 C300,10 1200,10 1460,40 L1480,290 Z" fill="#B07A45" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				</svg>
			</At>
			<At x={1400} y={940} rot={-4}>
				<div style={{background: 'white', border: `6px solid ${INK}`, padding: '24px 30px'}}><Stamp text="TOO MANY BOSS" size={78} /></div>
			</At>
			<Label text="krog verdict:" x={1560} y={560} size={90} />
		</BG>
	),
	s39: () => (
		<BG>
			<At x={900} y={1050} anchor="bottom">
				<div style={{position: 'relative', width: 640, height: 736}}>
					<div style={{position: 'absolute', left: 0, top: 0, width: 276, height: 736, overflow: 'hidden'}}><Throne s={2.3} /></div>
					<div style={{position: 'absolute', left: 340, top: 40, width: 276, height: 736, overflow: 'hidden', transform: 'rotate(10deg)', transformOrigin: '0% 100%'}}>
						<div style={{marginLeft: -276}}><Throne s={2.3} /></div>
					</div>
				</div>
			</At>
			<Word text="½" x={1560} y={560} size={260} />
			<T text="only half the problem" />
		</BG>
	),
	s40: () => (
		<BG>
			{[0, 1, 2].map((i) => (
				<React.Fragment key={i}>
					<At x={170 + i * 290} y={1070} anchor="bottom"><Roman kind="soldier" h={560} arm="up" mouth="flat" eyes="angry" /></At>
					<At x={170 + i * 290} y={380}><Bubble text="pay?" w={230} size={70} /></At>
				</React.Fragment>
			))}
			<Krog x={1580} y={1110} h={860} p={{right: 'shrug', eyes: 'side', brow: 'worried', mouth: 'o', flip: true}} />
			<At x={1150} y={760}>
				<svg width={220} height={230} style={{display: 'block'}}>
					<path d="M40,60 C0,120 20,200 110,200 C200,200 220,120 180,60 C150,40 70,40 40,60 Z" fill="#B07A45" stroke={INK} strokeWidth={8} transform="rotate(180 110 120)" />
					<text x={110} y={120} textAnchor="middle" fontFamily={HAND} fontSize={46} fill={INK}>empty</text>
				</svg>
			</At>
			<T text="who pays?" x={1450} y={130} size={120} />
		</BG>
	),
};

export const Shot: React.FC<{k: string}> = ({k}) => {
	const C = SHOTS[k];
	useCurrentFrame();
	return C ? <C /> : <BG><T text={`missing ${k}`} /></BG>;
};
export const SHOT_KEYS = Object.keys(SHOTS);
// keep tree-shaking honest for helpers only used in some shots
export const _unused = [Coin, Fire];
