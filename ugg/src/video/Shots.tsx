import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F, KrogFlatProps} from '../KrogFlat';
import {HAND, BIG} from '../fonts';
import {Pop, Krog, Word, Column, Fire, Rock, Roman, Bubble, MedMap, Laurel, Tomb, Throne, Coin, Calendar, Board, Sym, At, Skyline, Stamp, INK} from './kit';

// Monke rules: flat cream bg, no camera moves, hard cuts, static handwritten text (<=7 words),
// 1-3 elements per frame, Krog head >=20% height (medium) / >=40% (close-up).
const BG: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = F.bg}) => <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>{children}</AbsoluteFill>;

// framing presets for Krog
const Med: React.FC<{x?: number; p?: KrogFlatProps}> = ({x = 960, p}) => <Krog x={x} y={1110} h={860} p={p} />;
const Close: React.FC<{x?: number; p?: KrogFlatProps}> = ({x = 960, p}) => <Krog x={x} y={1720} h={1520} p={p} />;
const Small: React.FC<{x: number; y?: number; h?: number; p?: KrogFlatProps}> = ({x, y = 1040, h = 480, p}) => <Krog x={x} y={y} h={h} p={p} />;

const T: React.FC<{text: string; x?: number; y?: number; size?: number; color?: string}> = ({text, x = 960, y = 110, size = 92, color}) => <Word text={text} x={x} y={y} size={size} color={color} />;
const Label: React.FC<{text: string; x: number; y: number; size?: number}> = ({text, x, y, size = 64}) => <Word text={text} x={x} y={y} size={size} />;
const RedX: React.FC<{w: number; h: number}> = ({w, h}) => (
	<svg width={w} height={h} style={{overflow: 'visible', display: 'block'}}>
		<path d={`M20,20 L${w - 20},${h - 20} M${w - 20},20 L20,${h - 20}`} stroke="#C8202A" strokeWidth={26} strokeLinecap="round" />
	</svg>
);
const Arrow: React.FC<{w?: number; rot?: number}> = ({w = 200, rot = 0}) => (
	<svg width={w} height={60} style={{overflow: 'visible', display: 'block', transform: `rotate(${rot}deg)`}}>
		<path d={`M5,30 C${w * 0.4},10 ${w * 0.6},50 ${w - 20},30 M${w - 50},8 L${w - 15},30 L${w - 50},52`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
const Road: React.FC = () => (
	<svg width={520} height={360} viewBox="0 0 520 360" style={{display: 'block'}}>
		<path d="M20,350 L220,20 L300,20 L500,350 Z" fill="#9A958C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<path d="M260,40 V90 M260,130 V190 M260,240 V320" stroke="#FFD23F" strokeWidth={14} strokeLinecap="round" />
	</svg>
);
const Cave: React.FC = () => (
	<svg width={1920} height={330} viewBox="0 0 1920 330" style={{position: 'absolute', left: 0, top: 0}}>
		<path d="M0,0 H1920 V230 C1720,300 1500,200 1300,262 C1100,320 900,220 700,270 C500,318 300,226 0,280 Z" fill="#A88B6A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<path d="M860,240 l40,-60 l-30,-40 l50,-60 M1010,250 l-30,-70 l40,-50" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
	</svg>
);
const Sign: React.FC<{lines: string[]}> = ({lines}) => (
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
const Pile: React.FC = () => (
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
			<Med x={820} p={{right: 'shrug', hold: 'rock', eyes: 'small'}} />
			<Label text="rock" x={1530} y={330} size={80} />
			<At x={1430} y={420} rot={110}><Arrow w={150} /></At>
		</BG>
	),
	s03: () => (
		<BG>
			<At x={960} y={1060} anchor="bottom"><Skyline w={1900} fire /></At>
			<Krog x={960} y={1160} h={700} p={{eyes: 'small'}} />
			<T text="(on fire)" y={90} />
		</BG>
	),
	s04: () => (
		<BG>
			<At x={420} y={720}><Sym kind="motion" s={1.6} /></At>
			<At x={900} y={1060} anchor="bottom"><Roman kind="senator" h={700} mouth="scream" eyes="wide" arm="up" /></At>
			<At x={770} y={1040} anchor="bottom"><Fire s={0.9} /></At>
			<At x={1100} y={380}><Sym kind="sweat" s={0.7} /></At>
			<Pop x={1460} y={520}><Bubble text="empire is FINE!!" w={620} size={84} /></Pop>
		</BG>
	),
	s05: () => (
		<BG>
			<At x={1180} y={1060} anchor="bottom"><Skyline w={1500} /></At>
			<At x={1120} y={500} anchor="bottom"><Laurel s={2.4} /></At>
			<Small x={260} y={1060} h={520} p={{eyes: 'up', mouth: 'o', brow: 'raised'}} />
			<T text="biggest empire in the world" x={1150} />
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
			<Med x={620} p={{right: 'thumb', mouth: 'grin', brow: 'raised'}} />
			<At x={1420} y={1000} anchor="bottom"><Road /></At>
			<Label text="road" x={1420} y={560} size={80} />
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
			<At x={540} y={1070} anchor="bottom"><Roman kind="historian" h={560} mouth="scream" eyes="angry" arm="up" /></At>
			<At x={1380} y={1070} anchor="bottom"><Roman kind="historian" h={560} mouth="scream" eyes="angry" arm="up" flip /></At>
			<At x={700} y={480}><Sym kind="vein" s={1.4} /></At>
			<At x={1230} y={470}><Sym kind="steam" s={1.3} /></At>
			<At x={420} y={230}><Bubble text="taxes!" w={380} size={80} /></At>
			<At x={1500} y={230}><Bubble text="plague!" w={380} size={80} tail="right" /></At>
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
	s13: () => (
		<BG>
			{[1, 2, 3, 4, 5].map((n, i) => (
				<At key={n} x={330 + i * 315} y={620}><Rock s={1.6} label={String(n)} /></At>
			))}
			<T text="5 problems" />
		</BG>
	),
	s14: () => (
		<BG>
			<At x={960} y={1060} anchor="bottom"><Roman kind="emperor" h={620} mouth="smile" /></At>
			<At x={960} y={545} anchor="bottom"><Rock s={1.2} label="1" /></At>
			<Label text="1 problem = fine" x={1550} y={500} size={80} />
		</BG>
	),
	s15: () => (
		<BG>
			<At x={960} y={1040} anchor="bottom" rot={90}><Roman kind="emperor" h={300} mouth="x" eyes="x" /></At>
			<Pop x={960} y={1020}><div style={{transform: 'scale(1.5)', transformOrigin: '50% 100%'}}><Pile /></div></Pop>
			<Label text="rome" x={260} y={760} size={90} />
			<At x={420} y={800} rot={10}><Arrow w={150} /></At>
			<At x={1460} y={320}><Sym kind="stars" s={1.4} /></At>
			<T text="boom." size={120} />
		</BG>
	),
	s16: () => (
		<BG>
			<Close x={700} p={{right: 'point', glasses: true, brow: 'raised', mouth: 'open'}} />
			<T text="a fix:" x={1500} y={160} size={110} />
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
			<T text="476 AD" />
		</BG>
	),
	s19: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<line x1={140} y1={700} x2={1780} y2={700} stroke={INK} strokeWidth={10} strokeLinecap="round" />
				{[200, 500, 800, 1100, 1400, 1700].map((x) => <line key={x} x1={x} y1={675} x2={x} y2={725} stroke={INK} strokeWidth={8} />)}
			</svg>
			{['200', '300', '400'].map((l, i) => (
				<React.Fragment key={l}>
					<At x={500 + i * 300} y={690} anchor="bottom"><Fire s={0.9} /></At>
					<Label text={l} x={500 + i * 300} y={790} size={60} />
				</React.Fragment>
			))}
			<At x={1550} y={700} anchor="bottom"><Tomb s={1} label="476" /></At>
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
			<Med x={620} p={{right: 'club', brow: 'angry', mouth: 'smirk'}} />
			<At x={1480} y={1040} anchor="bottom"><Column h={600} /></At>
			<Label text="1 hit?" x={1480} y={250} size={100} />
			<At x={1480} y={1000} rot={-10}><Stamp text="NOPE" size={110} /></At>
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
			<At x={1000} y={330}><Rock s={1.2} /></At>
			<At x={1360} y={300}><Sym kind="stars" s={1.1} /></At>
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
			<At x={960} y={1030} anchor="bottom" rot={-80}><Roman kind="emperor" h={520} mouth="x" eyes="x" /></At>
			<At x={430} y={1060} anchor="bottom"><Roman kind="guard" h={620} eyes="angry" arm="stab" /></At>
			<At x={1490} y={1060} anchor="bottom"><Roman kind="guard" h={620} eyes="angry" arm="stab" flip /></At>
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
				<At key={i} x={150 + (i % 13) * 135} y={(i < 13 ? 470 : 800)} anchor="bottom">
					<Roman kind="emperor" h={280} mouth={i % 5 === 3 ? 'o' : 'smile'} flip={i % 2 === 1} />
				</At>
			))}
			<T text="26 emperors" y={100} />
		</BG>
	),
	s31: () => (
		<BG>
			<Med x={420} p={{left: 'shrug', right: 'shrug', eyes: 'up', mouth: 'flat', brow: 'raised'}} />
			{[0, 1, 2, 3].map((i) => (
				<At key={i} x={1080 + i * 210} y={1040} anchor="bottom"><Tomb s={1.25} /></At>
			))}
			<T text="retired: 0" x={1400} y={300} size={110} />
		</BG>
	),
	s32: () => (
		<BG>
			<At x={1100} y={470}>
				<Board w={1300} h={520}>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK, textAlign: 'center', lineHeight: 1.1}}>the crisis of the<br />third century</div>
				</Board>
			</At>
			<Krog x={280} y={1080} h={560} p={{right: 'chin', sit: true, eyes: 'up', brow: 'worried'}} />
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
			<At x={760} y={680}>
				<div style={{position: 'relative', width: 820, height: 560, transform: 'scale(1.45)'}}>
					<svg width={820} height={560} style={{position: 'absolute'}}>
						<path d="M120,420 C40,400 60,300 140,300 C120,200 260,160 320,220 C360,120 520,130 540,230 C640,190 760,260 700,350 C790,380 760,480 660,470 C620,540 460,540 420,480 C340,540 180,520 160,450 Z" fill="#E8E0C8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					</svg>
					<div style={{position: 'absolute', left: 120, top: 130}}><Roman kind="general" h={260} eyes="angry" mouth="scream" arm="stab" /></div>
					<div style={{position: 'absolute', left: 460, top: 160}}><Roman kind="general2" h={240} eyes="angry" mouth="scream" arm="stab" flip /></div>
				</div>
			</At>
			<At x={1560} y={1050} anchor="bottom"><Roman kind="barbarian" h={480} mouth="flat" /></At>
			<At x={1700} y={480}><Sym kind="zzz" s={0.9} /></At>
			<Label text="the actual enemy" x={1520} y={200} size={72} />
			<At x={1520} y={300} rot={90}><Arrow w={130} /></At>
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
			<Krog x={960} y={1230} h={780} p={{right: 'fistUp', left: 'fistUp', mouth: 'grin', brow: 'raised', hold: 'bigRock'}} />
			<Label text="biggest rock" x={960} y={140} size={70} />
			{[300, 1620].map((x, i) => (
				<Krog key={x} x={x} y={1060} h={340} p={{eyes: 'closed', mouth: 'smirk', lean: i ? -18 : 18, flip: i > 0}} />
			))}
			<Label text="= boss" x={1560} y={560} size={90} />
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
			<Close x={620} p={{right: 'hang', mouth: 'frown', brow: 'angry', eyes: 'squint'}} />
			<At x={1000} y={260}><Sym kind="vein" s={1.5} /></At>
			<At x={1420} y={560} rot={-8}><Stamp text="TOO MANY BOSS" size={100} /></At>
			<Label text="krog verdict:" x={1420} y={360} size={80} />
		</BG>
	),
	s39: () => (
		<BG>
			<At x={960} y={1050} anchor="bottom" rot={9}><Throne s={2.4} /></At>
			<At x={600} y={620}><Sym kind="motion" s={1.2} /></At>
			<T text="only half the problem" />
		</BG>
	),
	s40: () => (
		<BG>
			{[0, 1, 2, 3].map((i) => (
				<At key={i} x={220 + i * 270} y={1060} anchor="bottom"><Roman kind="soldier" h={540} arm="out" mouth="flat" /></At>
			))}
			<Krog x={1560} y={1110} h={860} p={{left: 'scratch', eyes: 'side', brow: 'worried', mouth: 'o', flip: true}} />
			<At x={1700} y={260}><Sym kind="qq" s={1} /></At>
			<T text="who pays?" x={720} y={180} size={130} />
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
