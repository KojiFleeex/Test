import React from 'react';
// Builder group A: chapters "hook" (h..) and "reframe" (r..). Every key = shot id from shots.json.
import {BG, Med, Close, T, Label, RedX, Arrow, Road, Cave, Sign, Krog, Word, Column, Fire, Rock, Roman, Bubble, MedMap, Laurel, Board, Sym, At, Skyline, Pop, F, HAND, BIG, INK} from './common';
import type {KrogFlatProps} from './common';

const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// rotate/scale a child around its bottom centre, bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
	<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

const Tumbleweed: React.FC = () => (
	<Svg w={160} h={140}>
		<circle cx={80} cy={70} r={58} fill="#D9B56A" stroke={INK} strokeWidth={7} />
		<path d="M40,50 C70,30 110,40 120,80 M35,90 C60,110 100,110 125,70 M60,25 C50,60 70,100 100,120 M110,30 C90,60 60,90 40,95" fill="none" stroke={INK} strokeWidth={5} />
	</Svg>
);

const CaveHut: React.FC = () => (
	<Svg w={640} h={460}>
		<path d="M20,456 C10,300 90,120 260,60 C400,10 560,110 610,260 C630,330 630,400 624,456 Z" fill="#A88B6A" stroke={INK} strokeWidth={LW} />
		<path d="M200,456 C200,330 250,250 320,250 C390,250 440,330 440,456 Z" fill="#3A2A1E" stroke={INK} strokeWidth={LW} />
		<path d="M110,200 l40,-20 M500,170 l30,30" stroke={INK} strokeWidth={6} />
	</Svg>
);

const PostSign: React.FC<{lines: string[]; w?: number; size?: number; post?: number; berries?: boolean}> = ({lines, w = 420, size = 64, post = 260, berries}) => {
	const bh = lines.length * size * 1.1 + 50 + (berries ? 50 : 0);
	return (
		<div style={{position: 'relative', width: w, height: bh + post}}>
			<svg width={w} height={bh + post} style={{position: 'absolute', overflow: 'visible'}}>
				<rect x={w / 2 - 16} y={bh - 10} width={32} height={post + 10} fill={F.club} stroke={INK} strokeWidth={LW} />
				<path d={`M10,12 L${w - 10},4 L${w - 4},${bh - 6} L6,${bh} Z`} fill="#E9C98F" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				{berries && [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={w / 2 - 105 + i * 35} cy={bh - 45} r={14} fill="#B3264B" stroke={INK} strokeWidth={4} />)}
			</svg>
			<div style={{position: 'absolute', left: 0, top: 22, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: HAND, fontSize: size, lineHeight: 1.1, color: INK}}>
				{lines.map((l) => <div key={l}>{l}</div>)}
			</div>
		</div>
	);
};

const Dust: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={260 * s} height={140 * s} viewBox="0 0 260 140" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,136 C-6,120 10,84 44,90 C40,50 90,40 110,66 C120,30 180,30 186,70 C220,56 256,90 236,136 Z" fill="#E6E1D3" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
	</svg>
);

const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={80 * s} height={80 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);

const Crown: React.FC<{w?: number}> = ({w = 180}) => (
	<svg width={w} height={w * 0.5} viewBox="0 0 180 90" style={{display: 'block', overflow: 'visible'}}>
		<path d="M10,86 L4,8 L48,46 L90,2 L132,46 L176,8 L170,86 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<circle cx={90} cy={62} r={10} fill={RED} stroke={INK} strokeWidth={4} />
	</svg>
);

const Dagger: React.FC = () => (
	<Svg w={60} h={200}>
		<path d="M30,4 L44,120 L16,120 Z" fill="#D8D8D8" stroke={INK} strokeWidth={6} />
		<rect x={4} y={118} width={52} height={16} rx={6} fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={20} y={134} width={20} height={56} rx={6} fill={F.club} stroke={INK} strokeWidth={6} />
	</Svg>
);

const FakeCoin: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={220 * s} height={220 * s} viewBox="0 0 220 220" style={{display: 'block', overflow: 'visible'}}>
		<path d="M110,10 A100,100 0 1 1 30,170 L58,150 L40,128 L66,112 L46,88 L22,96 A100,100 0 0 1 110,10 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<circle cx={120} cy={110} r={66} fill="none" stroke="#B88B14" strokeWidth={5} />
		<text x={124} y={128} textAnchor="middle" fontFamily={BIG} fontSize={50} fill={RED} stroke={INK} strokeWidth={3} paintOrder="stroke">FAKE</text>
	</svg>
);

const Horseman: React.FC = () => (
	<Svg w={760} h={820}>
		<path d="M470,330 L250,-30" stroke={INK} strokeWidth={16} />
		<path d="M250,-30 L236,-74 L276,-44 Z" fill="#D8D8D8" stroke={INK} strokeWidth={6} />
		<g fill="#2A2230" stroke={INK} strokeWidth={LW}>
			<path d="M640,420 C720,440 750,540 710,620 C690,540 660,480 620,470 Z" />
			{[210, 300, 520, 600].map((x) => <rect key={x} x={x} y={520} width={46} height={280} rx={14} />)}
			<path d="M190,450 C190,380 300,370 420,372 C540,372 650,380 660,460 C670,540 600,590 420,590 C260,590 190,540 190,450 Z" />
			<path d="M200,470 L270,390 L190,210 L120,240 Z" />
			<path d="M200,214 C170,170 80,180 40,240 C14,280 40,320 86,316 L190,290 Z" />
			<path d="M170,200 L182,140 L204,210 Z" />
			<path d="M360,400 C350,310 380,250 430,250 C480,250 500,310 490,400 Z" />
			<circle cx={430} cy={196} r={54} />
			<path d="M374,186 C374,116 486,116 486,186 Z M430,120 L430,64" />
		</g>
		<circle cx={408} cy={198} r={10} fill="#FF3B2F" />
		<circle cx={440} cy={198} r={10} fill="#FF3B2F" />
		<circle cx={100} cy={246} r={9} fill="#FF3B2F" />
	</Svg>
);

const BigHand3: React.FC = () => (
	<Svg w={520} h={900}>
		{/* forearm from the bottom edge */}
		<path d="M140,900 L170,520 L370,520 L400,900 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		{/* 3 raised fingers */}
		{[[150, 120], [240, 70], [330, 110]].map(([x, top], i) => (
			<rect key={i} x={x} y={top} width={80} height={330} rx={40} fill={F.skin} stroke={INK} strokeWidth={LW} />
		))}
		{/* palm with folded fingers */}
		<path d="M120,300 C110,240 430,240 430,300 L440,470 C440,560 380,590 270,590 C160,590 110,560 110,470 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M380,320 C430,320 450,360 420,380 M370,380 C420,385 430,420 400,440" fill="none" stroke={INK} strokeWidth={6} />
		{/* thumb folded over */}
		<path d="M130,420 C160,380 250,380 290,420 C300,440 280,460 250,452 C210,442 170,446 140,460 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		{['1', '2', '3'].map((n, i) => (
			<text key={n} x={[190, 280, 370][i]} y={[90, 40, 80][i]} textAnchor="middle" fontFamily={HAND} fontSize={64} fill={INK}>{n}</text>
		))}
	</Svg>
);

// Krog seen from behind (OTS), fills lower-left of the frame
const KrogBack: React.FC = () => (
	<Svg w={1100} h={700}>
		{/* shoulders / back in pelt */}
		<path d="M0,700 C0,520 60,380 200,330 C320,290 780,290 900,330 C1040,380 1100,520 1100,700 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M200,700 C220,520 300,420 380,400 L720,400 C800,420 880,520 900,700 Z" fill={F.pelt} stroke={INK} strokeWidth={LW} />
		{[[400, 520], [620, 470], [760, 600], [520, 640], [320, 640]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={18} fill={F.dot} />)}
		{/* head from behind */}
		<path d="M410,40 C330,40 300,120 310,220 C316,300 360,360 550,360 C740,360 784,300 790,220 C800,120 770,40 690,40 C640,10 460,10 410,40 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M300,170 C260,160 250,230 290,250 M800,170 C840,160 850,230 810,250" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M520,30 L506,-14 M550,26 L552,-22 M580,30 L596,-12" stroke={F.brow} strokeWidth={12} />
	</Svg>
);

const StoneTV: React.FC = () => (
	<div style={{position: 'relative', width: 820, height: 900}}>
		<svg width={820} height={900} style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
			<rect x={330} y={560} width={160} height={340} fill={F.rock} stroke={INK} strokeWidth={LW} />
			<path d="M20,40 C10,10 800,0 805,40 L812,580 C812,610 10,620 12,580 Z" fill={F.rock} stroke={INK} strokeWidth={LW} />
			<rect x={80} y={70} width={660} height={420} rx={30} fill="#BFE6F2" stroke={INK} strokeWidth={LW} />
			<path d="M120,100 l40,0 M700,460 l-30,10" stroke="white" strokeWidth={10} strokeLinecap="round" />
		</svg>
		<div style={{position: 'absolute', left: 410, top: 470, transform: 'translate(-50%,-100%)'}}><Column h={380} /></div>
		<div style={{position: 'absolute', left: 0, width: 820, top: 498, textAlign: 'center', fontFamily: BIG, fontSize: 62, color: F.bone, WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 3}}>CAVE TV</div>
	</div>
);

// MedMap cut in halves at the west/east split (x=598/1100)
const MapHalf: React.FC<{w: number; side: 'west' | 'east'; split?: number; fill?: number}> = ({w, side, split = 1, fill = 0}) => {
	const cut = (w * 598) / 1100;
	const h = w * 0.55;
	return (
		<div style={{width: side === 'west' ? cut : w - cut, height: h, overflow: 'hidden', position: 'relative'}}>
			<div style={{position: 'absolute', left: side === 'west' ? 0 : -cut, top: 0}}><MedMap w={w} split={split} fill={fill} /></div>
		</div>
	);
};

const SnackTable: React.FC = () => (
	<Svg w={640} h={440}>
		<path d="M80,190 L60,436 M560,190 L580,436" stroke={INK} strokeWidth={22} />
		<path d="M80,190 L60,436 M560,190 L580,436" stroke={F.club} strokeWidth={10} />
		<path d="M20,170 L620,170 L600,260 C560,250 520,280 480,262 C440,280 400,250 360,266 C320,280 280,252 240,266 C200,280 160,252 120,266 C80,280 50,256 36,262 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		{/* grapes */}
		{[[110, 150], [140, 150], [170, 150], [125, 125], [155, 125], [140, 100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={18} fill="#7B3FA0" stroke={INK} strokeWidth={5} />)}
		{/* drumstick */}
		<path d="M260,166 C230,120 260,60 320,70 C380,80 380,150 330,166 Z" fill="#B5652B" stroke={INK} strokeWidth={6} />
		<path d="M330,90 L390,40 M380,30 a12,12 0 1 1 18,14 M392,50 a12,12 0 1 1 6,-20" fill={F.bone} stroke={INK} strokeWidth={6} />
		{/* bread */}
		<path d="M430,166 C420,110 560,100 570,160 Z" fill="#E0A85A" stroke={INK} strokeWidth={6} />
		<path d="M470,130 l10,20 M510,120 l10,22" stroke={INK} strokeWidth={5} />
	</Svg>
);

const Pebble: React.FC<{s?: number}> = ({s = 0.5}) => <Rock s={s} />;

const FallLines: React.FC<{h?: number}> = ({h = 90}) => (
	<Svg w={60} h={h}>
		<path d={`M10,0 V${h} M50,10 V${h - 10}`} stroke={INK} strokeWidth={6} />
	</Svg>
);

const ShakeLines: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={360 * s} height={300 * s} viewBox="0 0 360 300" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,60 C10,110 10,190 40,240 M80,90 C60,120 60,180 80,210 M320,60 C350,110 350,190 320,240 M280,90 C300,120 300,180 280,210" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
	</svg>
);

// crack column for the "5 problems" card
const CrackColumn: React.FC = () => (
	<Svg w={420} h={640}>
		<rect x={30} y={600} width={360} height={36} rx={6} fill={F.bone} stroke={INK} strokeWidth={LW} />
		<rect x={30} y={10} width={360} height={40} rx={6} fill={F.bone} stroke={INK} strokeWidth={LW} />
		<rect x={80} y={50} width={260} height={550} fill={F.bone} stroke={INK} strokeWidth={LW} />
		{[0, 1, 2, 3, 4].map((i) => {
			const y = 110 + i * 100;
			const left = i % 2 === 0;
			return (
				<g key={i}>
					<path d={left ? `M80,${y} l40,10 l-15,20 l45,8` : `M340,${y} l-40,10 l15,20 l-45,8`} fill="none" stroke={INK} strokeWidth={7} />
					<text x={left ? 30 : 390} y={y + 26} textAnchor="middle" fontFamily={BIG} fontSize={76} fill={RED} stroke={INK} strokeWidth={4} paintOrder="stroke">{i + 1}</text>
				</g>
			);
		})}
	</Svg>
);

const kr = (p: KrogFlatProps) => p;

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "Meet Krog."
	h01_1: () => (
		<BG>
			<Med p={{right: 'wave', mouth: 'grin'}} />
			<T text="KROG" size={120} />
		</BG>
	),
	// "Krog is a caveman. Krog owns one rock, one cave"
	h01_2: () => (
		<BG>
			<Base x={1330} y={1050}><CaveHut /></Base>
			<Base x={1610} y={1070}><PostSign lines={['CAVE', 'rent: 7 berries']} w={470} size={68} post={170} berries /></Base>
			<Krog x={560} y={1030} h={760} p={{sit: true, mouth: "grin"}} />
		</BG>
	),
	// "and zero idea why Rome fell."
	h01_3: () => (
		<BG>
			<Close x={620} p={{mouth: 'flat', eyes: 'up'}} />
			<At x={1430} y={330}>
				<Bubble text="" w={720} think tail="left">
					<div style={{marginTop: 30, transform: 'scale(1.7)'}}><Tumbleweed /></div>
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Krog confused."
	h02_1: () => (
		<BG>
			<Krog x={880} y={1070} h={720} p={{left: 'scratch', mouth: 'o', eyes: 'side', brow: 'worried'}} />
			<At x={1330} y={430}><Sym kind="qq" s={1.5} /></At>
			<At x={1420} y={760}>
				<div style={{width: 560, padding: '18px 26px 26px', background: '#fff', border: `8px solid ${INK}`, borderRadius: 26, fontFamily: HAND, color: INK}}>
					<div style={{fontSize: 62, textAlign: 'center'}}>brain loading...</div>
					<div style={{marginTop: 14, height: 56, border: `7px solid ${INK}`, borderRadius: 14, overflow: 'hidden', background: '#EEE'}}>
						<div style={{width: '5%', height: '100%', background: '#84C351', borderRight: `6px solid ${INK}`}} />
					</div>
					<div style={{fontSize: 56, textAlign: 'right', marginTop: 6}}>2%</div>
				</div>
			</At>
		</BG>
	),
	// KROG: "Big city have roads. Roads good."
	h02_2: () => (
		<BG>
			<Base x={1430} y={730}><Skyline w={620} /></Base>
			<Base x={1430} y={1080}><Road /></Base>
			<Med x={560} p={{right: 'point', mouth: 'open', brow: 'raised'}} />
			<T text="ROADS: GOOD" x={1430} y={150} />
		</BG>
	),
	// KROG: "Why city fall down?"
	h02_3: () => (
		<BG>
			<At x={1330} y={930} rot={90}><div style={{transform: 'scale(1.7)'}}><Column h={420} broken /></div></At>
			<Base x={1720} y={1062} rot={-20}><div style={{transform: 'scale(1.5)', transformOrigin: '50% 100%'}}><svg width={140} height={70} style={{display: 'block', overflow: 'visible'}}><path d="M6,40 C6,8 40,14 40,30 L100,30 C100,14 134,8 134,40 Z M6,40 H134 V66 H6 Z" fill={F.bone} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></svg></div></Base>
			<Base x={1500} y={1075}><Dust s={0.9} /></Base>
			<Base x={900} y={1065}><Dust s={0.7} /></Base>
			<Krog x={560} y={1060} h={680} p={{right: 'shrug', left: 'shrug', mouth: 'open', eyes: 'wide', brow: 'worried'}} />
		</BG>
	),
	// "Today Krog plays Roman emperor for exactly one video."
	h03_1: () => (
		<BG>
			<Med p={{right: 'thumb', mouth: 'smirk', brow: 'raised', costume: 'toga', hat: 'laurel'}} />
			<T text="EMPEROR KROG" />
			<Label text="(for 1 video)" x={1560} y={300} size={60} />
		</BG>
	),
	// "Rome lasted over a thousand years and ruled the whole Mediterranean."
	h03_2: () => (
		<BG>
			<At x={640} y={590}><MedMap w={1120} fill={1} /></At>
			<T text="1,000+ YEARS" x={640} y={130} />
			<Krog x={1540} y={1090} h={760} p={{right: 'point', mouth: 'grin', costume: 'toga', hat: 'laurel', flip: true}} />
		</BG>
	),
	// "Then it collapsed,"
	h03_3: () => {
		const [hx, hy] = kp(1380, 1110, 860, 353, 204);
		return (
			<BG>
				<At x={560} y={500} rot={-6}><MedMap w={900} fill={1} crack={1} /></At>
				<At x={900} y={160}><Sym kind="stars" s={1.0} /></At>
				<Krog x={1380} y={1110} h={860} p={{mouth: 'flat', eyes: 'wide', costume: 'toga'}} />
				<At x={hx - 5} y={hy + 5} rot={-22}><Laurel s={2.1} /></At>
			</BG>
		);
	},
	// "and people have argued about why ever since."
	h03_4: () => (
		<BG>
			<Base x={230} y={1070}><Roman kind="historian" h={560} mouth="scream" eyes="angry" arm="up" /></Base>
			<Base x={560} y={1070}><Roman kind="historian" h={560} mouth="scream" eyes="angry" arm="out" /></Base>
			<Base x={1660} y={1070}><Roman kind="historian" h={600} mouth="scream" eyes="angry" arm="up" flip /></Base>
			<At x={330} y={380}><Sym kind="vein" s={0.9} /></At>
			<At x={1500} y={390}><Sym kind="steam" s={1.0} /></At>
			<Krog x={1020} y={1070} h={640} p={{sit: true, mouth: 'smirk', eyes: 'closed'}} />
			<Word text="♪" x={1180} y={360} size={110} />
			<Word text="♪" x={1300} y={280} size={80} />
		</BG>
	),
	// KROG: "Krog hear Rome big."
	h04_1: () => (
		<BG>
			<Base x={1480} y={1080} s={2}><Column h={430} /></Base>
			<T text="ROME" x={1480} y={110} />
			<Med x={560} p={{right: 'point', mouth: 'o', eyes: 'up', brow: 'raised'}} />
		</BG>
	),
	// KROG: "Krog hear Rome fall."
	h04_2: () => (
		<BG>
			<Base x={620} y={1060} rot={10} s={2.2}><Column h={440} broken /></Base>
			<At x={1150} y={160} rot={100}><Sym kind="motion" s={1.0} /></At>
			<At x={1040} y={420}><Pebble s={0.5} /></At>
			<At x={1120} y={600}><Pebble s={0.35} /></At>
			<Krog x={1480} y={1060} h={500} p={{mouth: 'o', eyes: 'up', brow: 'worried', flip: true}} />
		</BG>
	),
	// KROG: "Krog bring rock."
	h04_3: () => {
		const [rx, ry] = kp(700, 1720, 1520, 640, 300);
		return (
			<BG>
				<Close x={700} p={{right: 'shrug', hold: 'rock', mouth: 'grin', brow: 'raised'}} />
				<At x={rx - 160} y={ry - 220}><Sparkle s={1.1} /></At>
				<At x={rx + 170} y={ry - 250}><Sparkle s={0.8} /></At>
				<At x={rx + 210} y={ry - 60}><Sparkle s={0.7} /></At>
				<Label text="ROCK" x={rx} y={ry - 420} size={110} />
				<At x={rx} y={ry - 290} rot={90}><Arrow w={130} /></At>
			</BG>
		);
	},
	// "Here is the thing."
	h05_1: () => (
		<BG>
			<Med p={{right: 'chin', shades: true, mouth: 'smirk'}} />
			<T text="expert mode: ON" y={150} />
		</BG>
	),
	// "Rome did not die from one hit. It had five problems,"
	h05_2: () => (
		<BG>
			<At x={760} y={530}>
				<Board w={1280} h={900}>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK, marginTop: -10}}>5 PROBLEMS</div>
					<div style={{transform: 'scale(0.95)'}}><CrackColumn /></div>
				</Board>
			</At>
			<Krog x={1660} y={1400} h={900} p={{right: 'point', shades: true, mouth: 'grin', flip: true}} />
		</BG>
	),
	// "and each one alone was survivable."
	h05_3: () => (
		<BG>
			<At x={960} y={660}>
				<Svg w={760} h={860}>
					<rect x={0} y={0} width={760} height={860} fill={F.bone} stroke={INK} strokeWidth={10} />
					{[150, 300, 460, 610].map((x) => <line key={x} x1={x} y1={20} x2={x} y2={840} stroke={INK} strokeWidth={6} />)}
					<path d="M0,380 L120,420 L200,370 L320,450 L420,400 L520,470" fill="none" stroke={INK} strokeWidth={10} />
					<g transform="rotate(-18 300 420)">
						<rect x={110} y={370} width={380} height={110} rx={50} fill="#F2C9A0" stroke={INK} strokeWidth={LW} />
						<rect x={240} y={385} width={120} height={80} rx={10} fill="#E3AE80" stroke={INK} strokeWidth={5} />
						{[[160, 405], [180, 445], [420, 405], [440, 445]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={INK} />)}
					</g>
				</Svg>
			</At>
			<T text="SURVIVABLE" y={130} size={100} />
		</BG>
	),
	// "Number one, too many emperors, and most of them got stabbed."
	h06_1: () => {
		const [cx, cy] = kp(1250, 1180, 860, 352, 40);
		return (
			<BG>
				<Krog x={1250} y={1180} h={860} p={{mouth: 'o', eyes: 'wide', brow: 'worried', hat: 'crown'}} />
				{[0, 1, 2, 3].map((i) => (
					<At key={i} x={cx + [14, -10, 18, -6][i]} y={cy - 70 - i * 82} rot={[6, -5, 8, -7][i]}><Crown w={170} /></At>
				))}
				<At x={cx + 70} y={cy - 330} rot={30}><Dagger /></At>
				<At x={cx} y={cy - 140}><ShakeLines s={1.3} /></At>
				<T text="1. TOO MANY EMPERORS" x={560} y={140} size={84} />
			</BG>
		);
	},
	// "Number two, the money turned fake."
	h06_2: () => {
		const [mx, my] = kp(760, 1720, 1520, 356, 298);
		return (
			<BG>
				<Close x={760} p={{mouth: 'o', eyes: 'squint', brow: 'angry'}} />
				<At x={mx + 110} y={my + 20}><FakeCoin s={1.35} /></At>
				<T text="2. FAKE MONEY" x={960} y={140} />
			</BG>
		);
	},
	// "Number three, the army was rented."
	h06_3: () => (
		<BG>
			<Base x={1440} y={1080}><Sign lines={['ARMY FOR RENT', '5 coins / day']} /></Base>
			<Med x={540} p={{right: 'point', mouth: 'grin', hat: 'helmet', costume: 'armor'}} />
			<T text="3. RENTED ARMY" />
		</BG>
	),
	// "Number four, the empire was too big to run."
	h06_4: () => (
		<BG>
			<At x={960} y={620}><MedMap w={1500} fill={1} /></At>
			<Krog x={1180} y={900} h={330} p={{right: 'shrug', left: 'shrug', mouth: 'open', eyes: 'wide', brow: 'worried'}} />
			<At x={1320} y={560}><Sym kind="sweat" s={0.6} /></At>
			<T text="4. TOO BIG" x={960} y={110} />
		</BG>
	),
	// "Number five, something scary showed up from the east."
	h06_5: () => (
		<BG>
			<Base x={1560} y={1120} s={1.2}><Horseman /></Base>
			<Med x={600} p={{mouth: 'o', eyes: 'side', brow: 'worried'}} />
			<At x={860} y={430}><Sym kind="sweat" s={0.8} /></At>
			<T text="5. ???" x={600} y={140} size={110} />
		</BG>
	),
	// KROG: "Krog count. One, two, three,"
	h07_1: () => (
		<BG>
			<Close x={560} p={{mouth: 'o', eyes: 'side'}} />
			<Base x={1440} y={1120} rot={-6}><BigHand3 /></Base>
		</BG>
	),
	// KROG: "many. Krog need more fingers."
	h07_2: () => (
		<BG>
			<Med x={1300} p={{right: 'shrug', left: 'shrug', mouth: 'open', eyes: 'wide', brow: 'worried'}} />
			<Word text="1  2  3" x={520} y={330} size={130} />
			<Word text="MANY" x={520} y={560} size={190} big color={RED} />
		</BG>
	),
	// "Do not worry, Krog."
	h08_1: () => (
		<BG>
			<Close x={860} p={{right: 'thumb', shades: true, mouth: 'smirk'}} />
		</BG>
	),
	// "Stay until the end and you will know why Rome fell."
	h08_2: () => (
		<BG>
			<Base x={1250} y={1080}><StoneTV /></Base>
			<Base x={560} y={1110}><KrogBack /></Base>
		</BG>
	),
	// "First, a correction. Rome did not fall in a day."
	r01_1: () => (
		<BG>
			<At x={1360} y={470}>
				<Board w={980} h={560}>
					<div style={{fontFamily: BIG, fontSize: 104, color: RED, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>CORRECTION</div>
					<div style={{fontFamily: HAND, fontSize: 96, color: INK, marginTop: 10}}>not in 1 day</div>
				</Board>
			</At>
			<Med x={500} p={{right: 'point', glasses: true, mouth: 'smirk', brow: 'raised'}} />
		</BG>
	),
	// "Most historians date the end of the Western empire to the year 476,"
	r01_2: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M-20,240 L1300,900 L1940,900" fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
				<path d="M1560,900 V600" stroke={INK} strokeWidth={10} />
				<path d="M1560,600 L1820,630 L1560,700 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			</svg>
			<Label text="476 AD" x={1560} y={540} size={90} />
			<At x={430} y={300} rot={26.5}><Sym kind="motion" s={1.2} /></At>
			<Base x={760} y={760} rot={26.5}><Krog x={0} y={0} h={520} p={{sit: true, mouth: 'o', eyes: 'wide', brow: 'raised'}} /></Base>
		</BG>
	),
	// "but the trouble started centuries earlier."
	r01_3: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<line x1={80} y1={520} x2={1080} y2={520} stroke={INK} strokeWidth={12} strokeLinecap="round" />
				{[220, 480, 740, 1000].map((x) => <line key={x} x1={x} y1={492} x2={x} y2={548} stroke={INK} strokeWidth={10} />)}
			</svg>
			<Base x={220} y={512}><Fire s={0.9} /></Base>
			<Word text="200s" x={220} y={620} size={110} color={RED} />
			<Label text="476" x={1000} y={600} size={70} />
			<At x={610} y={380} rot={180}><Arrow w={640} /></At>
			<Med x={1440} p={{right: 'point', mouth: 'smirk', brow: 'raised', flip: true}} />
		</BG>
	),
	// "And only the Western half fell."
	r02_1: () => (
		<BG>
			<div style={{position: 'absolute', left: 140, top: 250, transform: 'rotate(-14deg) translate(-20px,60px)', transformOrigin: '100% 0%'}}><MapHalf w={1150} side="west" /></div>
			<div style={{position: 'absolute', left: 140 + (1150 * 598) / 1100, top: 250}}><MapHalf w={1150} side="east" /></div>
			{[[260, 1010], [420, 1040], [560, 1000]].map(([x, y], i) => <At key={i} x={x} y={y}><Pebble s={0.4} /></At>)}
			<Krog x={1650} y={1100} h={760} p={{mouth: 'frown', eyes: 'side', brow: 'worried', flip: true}} />
			<T text="WEST FELL" x={480} y={120} />
		</BG>
	),
	// "The Eastern half, the Byzantine Empire, lasted until 1453."
	r02_2: () => (
		<BG>
			<div style={{position: 'absolute', left: 1330, top: 300}}><MapHalf w={1000} side="east" /></div>
			<At x={1360} y={290}><Sparkle s={1.3} /></At>
			<At x={1700} y={330}><Sparkle s={0.9} /></At>
			<At x={1810} y={840}><Sparkle s={0.8} /></At>
			<Close x={520} p={{right: 'thumb', shades: true, mouth: 'smirk'}} />
			<T text="EAST: 1453" x={1560} y={170} size={104} />
		</BG>
	),
	// KROG: "Krog like east half. East half have snacks."
	r03_1: () => (
		<BG>
			<Base x={1340} y={1070}><SnackTable /></Base>
			<Label text="EAST" x={1340} y={560} size={90} />
			<Krog x={600} y={1070} h={760} p={{sit: true, right: 'thumb', mouth: 'grin', brow: 'raised'}} />
			<At x={1340} y={420}><Sym kind="hearts" s={1.0} /></At>
		</BG>
	),
	// "So Rome did not die in one hit."
	r04_1: () => {
		const [fx, fy] = kp(700, 1720, 1520, 550, 84);
		return (
			<BG>
				<Close x={700} p={{right: 'fistUp', mouth: 'flat', brow: 'angry'}} />
				<At x={fx} y={fy}><RedX w={340} h={340} /></At>
				<T text="ONE HIT? NO" x={500} y={160} />
			</BG>
		);
	},
	// "It died like Krog's cave roof, one small rock at a time."
	r04_2: () => (
		<BG>
			<Cave />
			<At x={800} y={440}><Pebble s={0.65} /></At>
			<At x={800} y={330}><FallLines h={90} /></At>
			<At x={1200} y={540}><Pebble s={0.5} /></At>
			<At x={1200} y={440}><FallLines h={80} /></At>
			<Krog x={960} y={1070} h={600} p={{sit: true, mouth: 'flat', eyes: 'up'}} />
		</BG>
	),
	// KROG: "Ow. Rock."
	r05_1: () => {
		const [hx, hy] = kp(900, 1720, 1520, 356, 114);
		return (
			<BG>
				<Cave />
				<Close x={900} p={{mouth: 'frown', eyes: 'closed', brow: 'worried'}} />
				<Base x={hx} y={hy + 40}><Pebble s={1.1} /></Base>
				<At x={hx + 330} y={hy - 30}><Sym kind="stars" s={1.0} /></At>
								<Word text="OW!" x={380} y={560} size={220} big color={RED} />
			</BG>
		);
	},
	// KROG: "Ow. Another rock."
	r05_2: () => {
		const [hx, hy] = kp(960, 1110, 860, 356, 114);
		return (
			<BG>
				<Cave />
				<Med x={960} p={{mouth: 'open', brow: 'angry', eyes: 'squint'}} />
				<Base x={hx - 65} y={hy + 24}><Pebble s={0.85} /></Base>
				<Base x={hx + 65} y={hy + 24}><Pebble s={0.8} /></Base>
				<Base x={hx} y={hy - 50}><Pebble s={0.75} /></Base>
				<At x={hx + 230} y={hy + 70}><Sym kind="vein" s={0.9} /></At>
			</BG>
		);
	},
	// KROG: "Krog hate roof."
	r05_3: () => {
		const [fx, fy] = kp(760, 1720, 1520, 550, 84);
		return (
			<BG>
				<Cave />
				<Close x={760} p={{right: 'fistUp', mouth: 'open', brow: 'angry', eyes: 'up'}} />
				<At x={fx} y={fy}><ShakeLines s={1.1} /></At>
				<At x={620} y={470}><Sym kind="steam" s={1.0} /></At>
			</BG>
		);
	},
};
export const _unusedA = [Pop, Fire, Roman, kr];
