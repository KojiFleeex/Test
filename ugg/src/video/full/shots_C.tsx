import React from 'react';
import {BG, Med, Close, T, Label, RedX, Arrow, Pop, Krog, Word, Fire, Rock, Roman, Bubble, MedMap, Throne, Coin, Calendar, Board, Sym, At, F, HAND, BIG, INK} from './common';
import type {KrogFlatProps} from './common';

// Builder group C: chapters p3 (Rent-a-Army) + p4 (Too Big to Fix).
const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';
const EMP: KrogFlatProps = {costume: 'toga', hat: 'crown'};

// screen position of a point (vx,vy) in Krog's 600x700 viewBox for <Krog x y h>
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const s = h / 700;
	return [x - 300 * s + (flip ? 600 - vx : vx) * s, y - 665 * s + vy * s];
};
// right palm top (shrug) and pointing fingertip
const PALM = [650, 336] as const;

const Svg: React.FC<{w: number; h: number; vb: string; children: React.ReactNode; flip?: boolean}> = ({w, h, vb, children, flip}) => (
	<svg width={w} height={h} viewBox={vb} style={{overflow: 'visible', display: 'block', transform: flip ? 'scaleX(-1)' : undefined}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// ---------- local props ----------
const Bag: React.FC<{s?: number; flat?: boolean; label?: string; down?: boolean}> = ({s = 1, flat, label, down}) => (
	<Svg w={220 * s} h={220 * s} vb="0 0 220 220">
		<g transform={down ? 'rotate(180 110 120)' : undefined}>
			{flat ? (
				<>
					<path d="M20,200 C10,170 40,150 110,150 C180,150 210,170 200,200 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
					<path d="M150,150 C170,130 190,140 196,128" fill="none" stroke={INK} strokeWidth={6} />
				</>
			) : (
				<>
					<path d="M60,70 C0,110 10,210 110,210 C210,210 220,110 160,70 C140,60 80,60 60,70 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
					<path d="M70,62 C60,30 80,20 90,40 C100,20 120,20 130,40 C140,20 160,30 150,62" fill="#B07A45" stroke={INK} strokeWidth={6} />
					<path d="M64,70 C90,82 130,82 156,70" fill="none" stroke={INK} strokeWidth={7} />
				</>
			)}
		</g>
		{label && (
			<text x={110} y={flat ? 190 : 160} textAnchor="middle" fontFamily={HAND} fontSize={flat ? 40 : 46} fill={INK}>
				{label}
			</text>
		)}
	</Svg>
);

const Shield: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={240 * s} h={320 * s} vb="0 0 240 320">
		<rect x={10} y={10} width={220} height={300} rx={30} fill={RED} stroke={INK} strokeWidth={LW} />
		<circle cx={120} cy={160} r={38} fill={GOLD} stroke={INK} strokeWidth={6} />
		<path d="M120,30 V110 M120,210 V290 M30,160 H70 M170,160 H210" stroke={GOLD} strokeWidth={12} />
	</Svg>
);

const Door: React.FC<{sign: string; top?: string}> = ({sign, top}) => (
	<div style={{position: 'relative', width: 520, height: 820}}>
		<svg width={520} height={820} style={{position: 'absolute', overflow: 'visible'}}>
			<path d="M20,820 V120 C20,-20 500,-20 500,120 V820" fill="#8A4F27" stroke={INK} strokeWidth={10} />
			<path d="M60,820 V140 C60,30 460,30 460,140 V820 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
			<path d="M190,60 V820 M330,60 V820" stroke={INK} strokeWidth={5} />
			<circle cx={410} cy={500} r={16} fill={GOLD} stroke={INK} strokeWidth={5} />
			<path d="M260,170 L150,280 M260,170 L370,280" stroke={INK} strokeWidth={5} />
			<circle cx={260} cy={168} r={9} fill={INK} />
			<rect x={100} y={272} width={320} height={190} rx={10} fill="#F3EBD3" stroke={INK} strokeWidth={LW} transform="rotate(-4 260 360)" />
		</svg>
		<div style={{position: 'absolute', left: 100, top: 282, width: 320, height: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: HAND, fontSize: 70, lineHeight: 1, color: INK, transform: 'rotate(-4deg)'}}>
			{sign.split('\n').map((l) => <div key={l}>{l}</div>)}
		</div>
		{top && <div style={{position: 'absolute', left: 0, right: 0, top: -90, textAlign: 'center', fontFamily: HAND, fontSize: 64, color: INK}}>{top}</div>}
	</div>
);

const Desk: React.FC<{w: number; sign?: string}> = ({w, sign}) => (
	<div style={{position: 'relative', width: w, height: 300}}>
		<svg width={w} height={300} style={{position: 'absolute', overflow: 'visible'}}>
			<rect x={0} y={0} width={w} height={46} rx={8} fill="#D39C5C" stroke={INK} strokeWidth={LW} />
			<rect x={30} y={46} width={w - 60} height={300} fill="#B07A45" stroke={INK} strokeWidth={LW} />
		</svg>
		{sign && (
			<div style={{position: 'absolute', left: w / 2, top: 150, transform: 'translate(-50%,-50%) rotate(-2deg)', background: '#F3EBD3', border: `${LW}px solid ${INK}`, borderRadius: 10, padding: '6px 40px', fontFamily: HAND, fontSize: 84, color: INK, whiteSpace: 'nowrap'}}>{sign}</div>
		)}
	</div>
);

const Cricket: React.FC = () => (
	<Svg w={160} h={90} vb="0 0 160 90">
		<path d="M40,80 L20,40 L10,84 M110,80 L140,30 L150,84" fill="none" stroke={INK} strokeWidth={5} />
		<ellipse cx={80} cy={60} rx={52} ry={20} fill="#6DBE45" stroke={INK} strokeWidth={6} />
		<circle cx={30} cy={52} r={16} fill="#6DBE45" stroke={INK} strokeWidth={6} />
		<circle cx={26} cy={48} r={4} fill={INK} />
		<path d="M22,38 C10,10 0,8 -10,4 M30,36 C30,10 24,0 16,-6" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);

const Berries: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={260 * s} h={150 * s} vb="0 0 260 150">
		{[[70, 60], [110, 48], [150, 50], [190, 62], [90, 30], [135, 22], [170, 34]].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={22} fill="#7B3FA0" stroke={INK} strokeWidth={5} />
		))}
		<path d="M10,66 H250 C250,120 200,146 130,146 C60,146 10,120 10,66 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
	</Svg>
);

// big hairy arm + grabbing hand coming in from the top-right corner
const GrabArm: React.FC = () => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		<path d="M2100,180 L1520,700" stroke={INK} strokeWidth={196} />
		<path d="M2100,180 L1520,700" stroke={F.skin} strokeWidth={180} />
		<path d="M2100,180 L1760,480" stroke={INK} strokeWidth={236} />
		<path d="M2100,180 L1760,480" stroke="#8B5A2B" strokeWidth={220} />
		<path d="M1720,560 l-30,-20 M1640,620 l-26,-24" stroke={INK} strokeWidth={5} />
		{/* hand: palm with fingers curling down */}
		<path d="M1560,620 C1470,620 1400,690 1410,760 C1420,820 1480,850 1540,830 C1600,810 1620,740 1600,680 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M${1420 + i * 46},${780 + i * 20} C${1400 + i * 46},${830 + i * 20} ${1410 + i * 46},${870 + i * 18} ${1438 + i * 46},${876 + i * 16}`} fill="none" stroke={INK} strokeWidth={46} />
		))}
		{[0, 1, 2].map((i) => (
			<path key={'f' + i} d={`M${1420 + i * 46},${780 + i * 20} C${1400 + i * 46},${830 + i * 20} ${1410 + i * 46},${870 + i * 18} ${1438 + i * 46},${876 + i * 16}`} fill="none" stroke={F.skin} strokeWidth={30} />
		))}
	</svg>
);

const Pin: React.FC = () => (
	<Svg w={60} h={110} vb="0 0 60 110">
		<path d="M30,50 V106" stroke={INK} strokeWidth={8} />
		<circle cx={30} cy={30} r={26} fill={RED} stroke={INK} strokeWidth={7} />
	</Svg>
);

// Krog seen from behind (over-the-shoulder), occupies the bottom-left of the frame
const KrogBack: React.FC = () => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{/* right arm reaching to the bodyguard */}
		<path d="M800,900 C860,820 900,760 930,720" stroke={INK} strokeWidth={150} />
		<path d="M800,900 C860,820 900,760 930,720" stroke={F.skin} strokeWidth={134} />
		{/* head (back) */}
		<path d="M330,520 C320,600 360,700 380,760" fill="none" />
		<ellipse cx={300} cy={655} rx={40} ry={55} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<ellipse cx={720} cy={655} rx={40} ry={55} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<ellipse cx={510} cy={640} rx={215} ry={230} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M480,415 L470,370 M510,412 L512,364 M540,415 L554,372" stroke={F.brow} strokeWidth={12} />
		<path d="M340,470 L326,370 L390,420 L430,350 L470,410 L510,340 L550,410 L590,350 L630,420 L694,370 L680,470 C600,440 420,440 340,470 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		{/* shoulders + toga */}
		<path d="M-40,1100 C-40,900 60,800 260,790 C380,830 640,830 760,790 C960,800 1060,900 1060,1100 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M40,1100 C60,940 160,860 300,850 C420,880 620,880 720,850 C860,860 960,940 980,1100 Z" fill="#F3EBD3" stroke={INK} strokeWidth={LW} />
		<path d="M140,880 C400,960 600,1020 760,1100" fill="none" stroke={RED} strokeWidth={34} />
	</svg>
);

const Mammoth: React.FC<{h?: number; flip?: boolean; cap?: boolean}> = ({h = 500, flip, cap = true}) => (
	<Svg w={h * 1.2} h={h} vb="0 0 600 500" flip={flip}>
		{[[210, 340], [290, 350], [430, 350], [510, 340]].map(([x, y], i) => (
			<rect key={i} x={x - 36} y={y} width={72} height={140} rx={20} fill={i % 3 === 0 ? '#6E4524' : '#8B5A2B'} stroke={INK} strokeWidth={LW} />
		))}
		<ellipse cx={370} cy={250} rx={220} ry={160} fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
		<path d="M300,170 l20,-20 M400,160 l16,-24 M480,200 l24,-14 M440,300 l20,-10" stroke={INK} strokeWidth={5} />
		<path d="M90,250 C40,320 40,400 80,440 C100,456 124,440 112,420" fill="none" stroke={INK} strokeWidth={56} />
		<path d="M90,250 C40,320 40,400 80,440 C100,456 124,440 112,420" fill="none" stroke="#8B5A2B" strokeWidth={40} />
		<circle cx={170} cy={200} r={120} fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
		<ellipse cx={250} cy={220} rx={60} ry={85} fill="#6E4524" stroke={INK} strokeWidth={LW} />
		<path d="M120,300 C90,360 50,370 20,340" fill="none" stroke={INK} strokeWidth={30} />
		<path d="M120,300 C90,360 50,370 20,340" fill="none" stroke={F.bone} strokeWidth={18} />
		<circle cx={130} cy={180} r={13} fill={INK} />
		{cap && (
			<g>
				<path d="M110,96 C116,40 220,40 226,96 Z" fill={RED} stroke={INK} strokeWidth={7} />
				<path d="M96,98 H180" stroke={INK} strokeWidth={14} />
				<circle cx={168} cy={44} r={10} fill={GOLD} stroke={INK} strokeWidth={5} />
			</g>
		)}
	</Svg>
);

const Tablet: React.FC<{w: number; h: number; children?: React.ReactNode; rot?: number}> = ({w, h, children, rot = 0}) => (
	<div style={{position: 'relative', width: w, height: h, transform: `rotate(${rot}deg)`}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M24,10 C${w / 2},0 ${w / 2},6 ${w - 20},12 C${w - 4},30 ${w - 8},${h / 2} ${w - 10},${h - 20} C${w / 2},${h - 4} ${w / 2},${h} 20,${h - 12} C8,${h / 2} 4,40 24,10 Z`} fill="#B9B3AA" stroke={INK} strokeWidth={LW} />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
	</div>
);

const Scissors: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<Svg w={460 * s} h={200 * s} vb="0 0 460 200">
		<g transform={`rotate(${rot} 80 100)`}>
			<path d="M120,90 L450,40 L130,112 Z" fill="#D9D9D9" stroke={INK} strokeWidth={LW} />
			<path d="M120,110 L450,160 L130,88 Z" fill="#D9D9D9" stroke={INK} strokeWidth={LW} />
			<circle cx={60} cy={50} r={44} fill="none" stroke={INK} strokeWidth={26} />
			<circle cx={60} cy={50} r={44} fill="none" stroke={RED} strokeWidth={12} />
			<circle cx={60} cy={150} r={44} fill="none" stroke={INK} strokeWidth={26} />
			<circle cx={60} cy={150} r={44} fill="none" stroke={RED} strokeWidth={12} />
			<circle cx={130} cy={100} r={10} fill={INK} />
		</g>
	</Svg>
);

const CrownProp: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={160 * s} h={90 * s} vb="0 0 160 90">
		<path d="M10,86 L4,16 L44,50 L64,4 L80,46 L96,4 L116,50 L156,16 L150,86 Z" fill={GOLD} stroke={INK} strokeWidth={7} />
	</Svg>
);

const Grave: React.FC<{lines: string[]; s?: number}> = ({lines, s = 1}) => (
	<div style={{position: 'relative', width: 380 * s, height: 480 * s}}>
		<svg width={380 * s} height={480 * s} viewBox="0 0 380 480" style={{position: 'absolute', overflow: 'visible'}}>
			<path d="M20,476 V160 C20,0 360,0 360,160 V476 Z" fill={F.rock} stroke={INK} strokeWidth={LW} />
			<path d="M0,476 H380" stroke={INK} strokeWidth={LW} />
		</svg>
		<div style={{position: 'absolute', left: 0, right: 0, top: 130 * s, textAlign: 'center', fontFamily: HAND, fontSize: 62 * s, lineHeight: 1.15, color: INK}}>
			{lines.map((l) => <div key={l}>{l}</div>)}
		</div>
	</div>
);

const Sock: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={90 * s} h={130 * s} vb="0 0 90 130">
		<path d="M20,6 H70 V80 C70,110 50,124 22,120 C0,116 -2,90 20,84 Z" fill="#F3EBD3" stroke={INK} strokeWidth={7} />
		<path d="M20,26 H70 M20,40 H70" stroke={RED} strokeWidth={8} />
	</Svg>
);

const TableTop: React.FC<{w?: number; legs?: number[]; labels?: string[]; rot?: number; leg?: number}> = ({w = 1000, legs = [300, 300, 300, 300], labels, rot = 0, leg = 60}) => {
	const xs = legs.map((_, i) => 60 + (i * (w - 120)) / (legs.length - 1));
	return (
		<div style={{position: 'relative', width: w, height: 60, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
			<svg width={w} height={60} style={{position: 'absolute', overflow: 'visible'}}>
				{legs.map((l, i) => (
					<rect key={i} x={xs[i] - leg / 2} y={40} width={leg} height={l} fill="#B07A45" stroke={INK} strokeWidth={LW} />
				))}
				<rect x={0} y={0} width={w} height={60} rx={10} fill="#D39C5C" stroke={INK} strokeWidth={LW} />
			</svg>
			{labels &&
				labels.map((t, i) => (
					<div key={t} style={{position: 'absolute', left: xs[i], top: 40 + legs[i] + 40, transform: 'translate(-50%,-50%)', fontFamily: HAND, fontSize: 56, color: INK, whiteSpace: 'nowrap'}}>
						{t}
					</div>
				))}
		</div>
	);
};

const Notes: React.FC<{x: number; y: number}> = ({x, y}) => (
	<>
		<Word text="♪" x={x} y={y} size={100} />
		<Word text="♫" x={x + 90} y={y - 70} size={90} />
	</>
);

const Moth: React.FC = () => (
	<Svg w={160} h={120} vb="0 0 160 120">
		<path d="M80,60 C40,0 0,20 10,60 C0,100 40,110 80,60 Z M80,60 C120,0 160,20 150,60 C160,100 120,110 80,60 Z" fill="#D8D0C0" stroke={INK} strokeWidth={6} />
		<ellipse cx={80} cy={62} rx={10} ry={26} fill="#8A857C" stroke={INK} strokeWidth={5} />
		<path d="M76,38 C70,20 60,14 52,12 M84,38 C90,20 100,14 108,12" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);

// chapter card (recurring layout: board + sunglasses Krog bottom-right)
const Card: React.FC<{n: string; title: string}> = ({n, title}) => (
	<BG>
		<At x={780} y={470}>
			<Board w={1240} h={600}>
				<div style={{fontFamily: BIG, fontSize: 150, color: RED, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>{n}</div>
				<div style={{fontFamily: HAND, fontSize: 140, color: INK, marginTop: -10}}>{title}</div>
			</Board>
		</At>
		<Krog x={1640} y={1400} h={900} p={{right: 'point', shades: true, mouth: 'smirk', flip: true}} />
	</BG>
);

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// ===== p3: Rent-a-Army =====
	c01_1: () => <Card n="#3" title="rent-a-army" />,
	c01_2: () => {
		const [sx, sy] = kp(960, 1110, 860, 112, 520);
		return (
			<BG>
				<Med p={{costume: 'armor', hat: 'helmet', right: 'fistUp', hold: 'sword', mouth: 'grin', brow: 'raised'}} />
				<At x={sx + 10} y={sy}><Shield s={1.05} /></At>
				<T text="roman citizen" x={420} y={160} />
			</BG>
		);
	},
	c01_3: () => (
		<BG>
			<At x={1590} y={1090} anchor="bottom"><Door sign={'gone\nfishing'} top="barracks" /></At>
			<Close x={620} p={{costume: 'armor', hat: 'helmet', right: 'thumb', mouth: 'smirk', brow: 'raised'}} />
		</BG>
	),
	c02_1: () => (
		<BG>
			<Krog x={760} y={1110} h={860} p={{...EMP, mouth: 'flat', brow: 'worried', eyes: 'side'}} />
			<At x={960} y={1080} anchor="bottom"><Desk w={1300} sign="soldiers wanted" /></At>
			<At x={1420} y={795} anchor="bottom"><div style={{transform: "scale(1.6)", transformOrigin: "50% 100%"}}><Cricket /></div></At>
			<Label text="chirp" x={1500} y={650} size={60} />
		</BG>
	),
	c02_2: () => {
		const kinds = ['barbarian', 'soldier', 'barbarian'] as const;
		return (
			<BG>
				<Krog x={400} y={1110} h={820} p={{...EMP, right: 'point', mouth: 'grin'}} />
				{kinds.map((k, i) => {
					const x = 1110 + i * 290;
					const h = [640, 560, 700][i];
					const s = h / 300;
					const flip = i === 2;
					return (
						<React.Fragment key={i}>
							<At x={x} y={1070} anchor="bottom"><Roman kind={k} h={h} arm="up" mouth={i === 1 ? 'flat' : 'smile'} flip={flip} /></At>
							<At x={x + (flip ? 60 : -60) * s} y={1070 - 300 * s + 62 * s}><Coin s={1.15} /></At>
						</React.Fragment>
					);
				})}
				<T text="hired!" x={1440} y={110} />
			</BG>
		);
	},
	c02_3: () => (
		<BG>
			<At x={1420} y={540}>
				<Board w={820} h={500}>
					<div style={{fontFamily: HAND, fontSize: 120, color: INK, lineHeight: 1.05}}>foederati</div>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK, lineHeight: 1.05}}>= allies</div>
				</Board>
			</At>
			<Med x={520} p={{glasses: true, right: 'point', mouth: 'smirk', brow: 'raised'}} />
		</BG>
	),
	c03_1: () => (
		<BG>
			<Krog x={600} y={1070} h={560} p={{eyes: 'up', mouth: 'open', brow: 'raised'}} />
			<At x={1260} y={1075} anchor="bottom"><Roman kind="barbarian" h={1010} mouth="smile" /></At>
			<At x={430} y={420}><Sym kind="qq" s={0.9} /></At>
		</BG>
	),
	c03_2: () => {
		const [bx, by] = kp(600, 1720, 1520, PALM[0], PALM[1]);
		return (
			<BG>
				<Close x={600} p={{right: 'shrug', eyes: 'side', mouth: 'open', brow: 'worried'}} />
				<At x={bx} y={by} anchor="bottom"><Berries s={1.3} /></At>
				<GrabArm />
				<At x={1010} y={520}><Sym kind="sweat" s={0.8} /></At>
			</BG>
		);
	},
	c04_1: () => (
		<BG>
			<Med x={600} p={{right: 'thumb', left: 'shrug', mouth: 'smirk', brow: 'raised'}} />
			<At x={1500} y={1070} anchor="bottom"><Roman kind="soldier" h={760} arm="up" mouth="smile" /></At>
			<At x={1640} y={400}><Sym kind="hearts" s={0.9} /></At>
			<T text="many were loyal" />
		</BG>
	),
	c04_2: () => (
		<BG>
			<At x={500} y={1070} anchor="bottom"><Roman kind="soldier" h={760} arm="out" mouth="flat" eyes="angry" /></At>
			<At x={790} y={800} anchor="center"><Bag s={1.1} down label="" /></At>
			<Label text="empty" x={790} y={960} size={60} />
			<At x={420} y={290}><Sym kind="qq" s={0.9} /></At>
			<Krog x={1460} y={1110} h={860} p={{...EMP, mouth: 'o', eyes: 'wide', brow: 'worried', flip: true}} />
			<At x={1700} y={430}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	c05_1: () => {
		const mx = 1330, my = 580, mw = 1080;
		const k = mw / 1100;
		return (
			<BG>
				<At x={mx} y={my}><MedMap w={mw} fill={1} /></At>
				<At x={mx - mw / 2 + 735 * k} y={my - (mw * 0.55) / 2 + 215 * k} anchor="bottom"><Pin /></At>
				<Med x={420} p={{right: 'point', mouth: 'o', brow: 'raised'}} />
				<T text="adrianople, 378" x={1330} y={130} />
			</BG>
		);
	},
	c05_2: () => (
		<BG>
			<Krog x={470} y={1070} h={760} p={{eyes: 'wide', mouth: 'o', brow: 'worried'}} />
			<At x={480} y={1075} anchor="bottom"><Rock s={4.3} /></At>
			<At x={720} y={430}><Sym kind="sweat" s={0.8} /></At>
			{[0, 1, 2].map((i) => (
				<At key={i} x={1080 + i * 290} y={1070} anchor="bottom"><Roman kind="barbarian" h={[600, 540, 620][i]} run flip arm="stab" mouth="scream" eyes="angry" /></At>
			))}
			<At x={1820} y={560}><Sym kind="motion" s={1.1} /></At>
			<T text="goths" x={1370} y={150} />
		</BG>
	),
	c05_3: () => (
		<BG>
			<Close x={900} p={{eyes: 'closed', mouth: 'frown', left: 'scratch', brow: 'worried'}} />
			<T text="we trained them." y={140} size={110} />
		</BG>
	),
	c06_1: () => (
		<BG>
			<At x={1420} y={1090} anchor="bottom"><Roman kind="guard" h={1000} arm="out" flip mouth="smile" /></At>
			<KrogBack />
			<At x={990} y={680}><Bag s={1.1} /></At>
			<Label text="bodyguard" x={1420} y={110} size={80} />
		</BG>
	),
	c06_2: () => (
		<BG>
			<At x={1560} y={1180} anchor="bottom"><Roman kind="guard" h={1200} mouth="flat" eyes="angry" arm="up" flip /></At>
			<Close x={560} p={{...EMP, mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<At x={1160} y={210}><Bubble text="raise?" w={400} size={96} tail="right" /></At>
		</BG>
	),
	c07_1: () => (
		<BG>
			<Med x={600} p={{mouth: 'open', brow: 'angry'}} />
			<At x={1480} y={1070} anchor="bottom"><Roman kind="soldier" h={780} arm="out" flip mouth="smile" /></At>
			<At x={1110} y={650}><Coin s={1.6} /></At>
			<At x={1110} y={650}><RedX w={200} h={200} /></At>
		</BG>
	),
	c07_2: () => (
		<BG>
			<At x={1500} y={1080} anchor="bottom" rot={16}><Roman kind="barbarian" h={820} eyes="x" mouth="o" /></At>
			<Krog x={560} y={1100} h={900} p={{right: 'fistUp', mouth: 'grin', brow: 'angry'}} />
			{(() => {
				const [fx, fy] = kp(560, 1100, 900, 550, 84);
				return (
					<div style={{position: 'absolute', left: fx, top: fy + 20, transform: 'rotate(112deg)', transformOrigin: '0 0'}}>
						<Krog x={0} y={0} h={600} p={{mouth: 'o', eyes: 'closed', brow: 'worried'}} />
					</div>
				);
			})()}
			<At x={1560} y={200}><Sym kind="stars" s={1.1} /></At>
			<At x={1000} y={140} rot={60}><Sym kind="motion" s={0.9} /></At>
			<T text="weapon: krog" x={420} y={150} size={110} />
		</BG>
	),
	c08_1: () => {
		const mw = 1020, mx = 580, my = 540;
		const k = mw / 1100;
		const spots = [[170, 150], [430, 120], [690, 170], [950, 250], [260, 470], [760, 520], [1040, 470]];
		return (
			<BG>
				<At x={mx} y={my}><MedMap w={mw} fill={1} /></At>
				{spots.map(([x, y], i) => (
					<At key={i} x={mx - mw / 2 + x * k} y={my - (mw * 0.55) / 2 + y * k} anchor="bottom"><Roman kind="soldier" h={86} /></At>
				))}
				<Krog x={1620} y={1110} h={860} p={{right: 'shrug', hold: 'rock', mouth: 'o', brow: 'worried', flip: true}} />
				<T text="spread thin" x={580} y={110} />
			</BG>
		);
	},
	c08_2: () => (
		<BG>
			<At x={960} y={250}><MedMap w={1820} fill={1} /></At>
			<Close x={960} p={{eyes: 'up', mouth: 'o', brow: 'raised'}} />
			<At x={1420} y={560}><Sym kind="sweat" s={0.9} /></At>
		</BG>
	),

	// ===== p4: Too Big to Fix =====
	d01_1: () => <Card n="#4" title="too big to fix" />,
	d01_2: () => {
		const mw = 1560, mx = 960, my = 560;
		const k = mw / 1100;
		const P = (x: number, y: number): [number, number] => [mx - mw / 2 + x * k, my - (mw * 0.55) / 2 + y * k];
		const [bx, by] = P(150, 110);
		const [sx, sy] = P(1060, 380);
		return (
			<BG>
				<At x={mx} y={my}><MedMap w={mw} fill={1} /></At>
				<At x={bx} y={by} anchor="bottom"><Pin /></At>
				<At x={sx} y={sy} anchor="bottom"><Pin /></At>
				<Label text="britain" x={bx} y={by + 50} size={70} />
				<Label text="syria" x={sx - 130} y={sy - 60} size={70} />
				<Krog x={960} y={1100} h={620} p={{right: 'point', left: 'shrug', mouth: 'open', brow: 'raised'}} />
			</BG>
		);
	},
	d01_3: () => {
		const h = 860, x = 640, y = 1110;
		const [hx, hy] = kp(x, y, h, 352, 170);
		return (
			<BG>
				<Krog x={x} y={y} h={h} p={{sit: true, right: 'chin', mouth: 'flat', eyes: 'small', brow: 'normal'}} />
				{/* cobweb from the ceiling down to his head + dangling spider */}
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}} strokeLinecap="round">
					<g stroke={INK} strokeWidth={5} fill="none">
						{[-300, -150, 0, 150, 300].map((d) => <path key={d} d={`M${hx},${hy} L${hx + d * 1.4},-10`} />)}
						{[0.3, 0.55, 0.8].map((t) => (
							<path key={t} d={[-300, -150, 0, 150, 300].map((d, i) => `${i ? 'L' : 'M'}${hx + d * 1.4 * t},${hy - (hy + 10) * t + (i % 2) * 8}`).join(' ')} />
						))}
					</g>
					<line x1={hx + 330} y1={0} x2={hx + 330} y2={330} stroke={INK} strokeWidth={4} />
					<ellipse cx={hx + 330} cy={350} rx={22} ry={26} fill={INK} />
					<path d={`M${hx + 306},${340} l-24,-14 M${hx + 306},${356} l-26,6 M${hx + 354},${340} l24,-14 M${hx + 354},${356} l26,6`} stroke={INK} strokeWidth={5} />
				</svg>
				<At x={1440} y={560}><Calendar text="wk 6" s={2.1} /></At>
				<T text="weeks later..." x={1440} y={150} />
			</BG>
		);
	},
	d02_1: () => {
		const [px, py] = kp(680, 1720, 1520, PALM[0], PALM[1]);
		return (
			<BG>
				<At x={px + 170} y={py + 20} anchor="bottom">
					<Tablet w={520} h={400} rot={-4}>
						<div style={{fontFamily: HAND, fontSize: 92, color: INK, lineHeight: 1}}>group chat</div>
						<div style={{fontFamily: HAND, fontSize: 64, color: INK}}>(50 members)</div>
					</Tablet>
				</At>
				<Close x={680} p={{...EMP, right: 'shrug', mouth: 'o', brow: 'raised'}} />
			</BG>
		);
	},
	d02_2: () => (
		<BG>
			<At x={960} y={545}>
				<Tablet w={1300} h={960}>
					<div style={{position: 'absolute', left: 60, right: 60, top: 40, height: 110, borderBottom: `6px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 90, color: INK}}>empire chat (50)</div>
					<div style={{position: 'absolute', right: 100, top: 200, background: '#6DBE45', border: `${LW}px solid ${INK}`, borderRadius: 40, padding: '10px 50px', fontFamily: BIG, fontSize: 96, color: 'white', WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>HELP!!</div>
					{[0, 1, 2].map((i) => (
						<div key={i} style={{position: 'absolute', left: 110, top: 400 + i * 175, display: 'flex', alignItems: 'center', gap: 34}}>
							<svg width={130} height={130} viewBox="0 0 130 130" style={{overflow: 'visible'}}>
								<path d="M10,130 C10,90 30,80 65,80 C100,80 120,90 120,130 Z" fill={F.bone} stroke={INK} strokeWidth={6} />
								<path d="M30,92 L100,128" stroke={RED} strokeWidth={10} />
								<circle cx={65} cy={50} r={40} fill={F.skin} stroke={INK} strokeWidth={6} />
								<path d="M30,30 C40,0 90,0 100,30" fill="none" stroke="#3E8E3E" strokeWidth={12} strokeDasharray="10 5" />
								<circle cx={52} cy={50} r={5} fill={INK} />
								<circle cx={78} cy={50} r={5} fill={INK} />
								<path d="M54,70 H76" stroke={INK} strokeWidth={5} />
							</svg>
							<div style={{background: 'white', border: `6px solid ${INK}`, borderRadius: 30, padding: '4px 36px', fontFamily: HAND, fontSize: 72, color: '#8A857C'}}>seen</div>
						</div>
					))}
				</Tablet>
			</At>
		</BG>
	),
	d02_3: () => {
		const [cx, cy] = kp(960, 1110, 860, 352, 70);
		return (
			<BG>
				<At x={330} y={1090} anchor="bottom"><Fire s={3.2} /></At>
				<At x={1600} y={1090} anchor="bottom"><Fire s={3.6} /></At>
				<Med x={960} p={{...EMP, eyes: 'closed', mouth: 'smirk'}} />
				<At x={cx} y={cy} anchor="bottom"><Fire s={0.9} /></At>
				<T text="this is fine." y={120} />
			</BG>
		);
	},
	d03_1: () => {
		const [px, py] = kp(560, 1720, 1520, PALM[0], PALM[1]);
		return (
			<BG>
				<At x={1640} y={1120} anchor="bottom"><Mammoth h={760} /></At>
				<Close x={560} p={{right: 'shrug', mouth: 'open', brow: 'raised'}} />
				<At x={px} y={py + 6} anchor="bottom">
					<Tablet w={230} h={170} rot={-6}>
						<div style={{fontFamily: HAND, fontSize: 52, color: INK}}>msg</div>
					</Tablet>
				</At>
			</BG>
		);
	},
	d03_2: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
				<path d="M820,1000 C1000,980 1080,860 980,820 C880,790 900,960 1120,960 C1300,960 1320,880 1420,900" fill="none" stroke={INK} strokeWidth={8} strokeDasharray="4 30" strokeLinecap="round" />
			</svg>
			<Krog x={480} y={1090} h={760} p={{right: 'wave', mouth: 'o', brow: 'worried'}} />
			<At x={1620} y={960} anchor="bottom"><Mammoth h={300} /></At>
			<At x={1640} y={520}><Sym kind="qq" s={1.1} /></At>
			<T text="lost." x={1640} y={150} size={110} />
		</BG>
	),
	d04_1: () => {
		const [hx, hy] = kp(520, 1110, 860, 550, 84);
		return (
			<BG>
				<At x={1400} y={600}><MedMap w={880} fill={1} /></At>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
					<path d="M1400,330 V870" stroke={INK} strokeWidth={8} strokeDasharray="22 16" />
				</svg>
				<div style={{position: 'absolute', left: hx - 66, top: hy - 110, transform: 'rotate(-18deg)', transformOrigin: '66px 110px'}}><Scissors s={1.1} /></div>
				<Med x={520} p={{...EMP, right: 'fistUp', mouth: 'grin', brow: 'raised'}} />
				<T text="split it?" x={1400} y={170} />
			</BG>
		);
	},
	d04_2: () => (
		<BG>
			{[380, 960, 1540].map((x) => (
				<At key={x} x={x} y={1060} anchor="bottom"><Throne s={1.9} /></At>
			))}
			<At x={380} y={1060} anchor="bottom"><Roman kind="emperor" h={500} mouth="smile" /></At>
			<At x={1540} y={1060} anchor="bottom"><Roman kind="emperor" h={500} mouth="smile" flip /></At>
			<Krog x={960} y={1090} h={680} p={{...EMP, costume: 'emperor', mouth: 'smirk', brow: 'raised'}} />
			<T text="shared power" y={110} />
		</BG>
	),
	d04_3: () => {
		const [px, py] = kp(620, 1110, 860, PALM[0], PALM[1]);
		return (
			<BG>
				<Med x={620} p={{costume: 'toga', right: 'shrug', eyes: 'closed', mouth: 'frown', brow: 'worried'}} />
				<At x={px} y={py + 4} anchor="bottom"><CrownProp s={1.2} /></At>
				<At x={1440} y={1060} anchor="bottom"><Grave lines={['theodosius', 'd. 395']} s={1.25} /></At>
			</BG>
		);
	},
	d04_4: () => (
		<BG>
			<At x={960} y={500}><MedMap w={1340} split={1} /></At>
			<Krog x={760} y={1200} h={720} p={{...EMP, flip: true, mouth: 'frown', brow: 'angry'}} />
			<At x={1180} y={1090} anchor="bottom"><Roman kind="byzantine" h={560} mouth="flat" eyes="angry" /></At>
			<Label text="west" x={500} y={300} size={80} />
			<Label text="east" x={1420} y={300} size={80} />
			<T text="395: split" y={90} />
		</BG>
	),
	d05_1: () => (
		<BG>
			<Krog x={420} y={1090} h={780} p={{...EMP, sit: true, mouth: 'frown', eyes: 'side', brow: 'angry'}} />
			<At x={900} y={1060} anchor="bottom"><Bag flat s={2.1} label="west" /></At>
			<At x={1360} y={1060} anchor="bottom"><Bag s={2.4} label="east" /></At>
			<At x={1720} y={1070} anchor="bottom"><Roman kind="byzantine" h={600} mouth="smile" /></At>
			<At x={1360} y={420}><Sym kind="stars" s={0.8} /></At>
		</BG>
	),
	d05_2: () => {
		const [px, py] = kp(720, 1720, 1520, PALM[0], PALM[1]);
		return (
			<BG>
				<Close x={720} p={{...EMP, right: 'shrug', mouth: 'frown', brow: 'worried', eyes: 'side'}} />
				<At x={px + 10} y={py + 30} anchor="bottom"><Bag flat s={1.4} /></At>
				<At x={1600} y={700}><Moth /></At>
				<T text="west: broke" x={1400} y={150} />
			</BG>
		);
	},
	d05_3: () => (
		<BG>
			<Med x={540} p={{...EMP, right: 'wave', mouth: 'open', brow: 'worried'}} />
			<At x={1140} y={230}><Bubble text="HELP!" w={380} size={100} /></At>
			<At x={1620} y={1070} anchor="bottom"><Roman kind="byzantine" h={620} mouth="o" run /></At>
			<Notes x={1780} y={420} />
		</BG>
	),
	d06_1: () => {
		const [px, py] = kp(960, 1000, 400, PALM[0], PALM[1]);
		return (
			<BG bg="#A88B6A">
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
					<path d="M80,1100 C60,500 300,60 960,50 C1620,60 1860,500 1840,1100 Z" fill="#E9DDB5" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					<path d="M300,300 l40,60 M1560,280 l-40,70 M960,120 l10,50" stroke={INK} strokeWidth={7} strokeLinecap="round" />
				</svg>
				<Krog x={960} y={1000} h={400} p={{right: 'shrug', mouth: 'flat', brow: 'worried'}} />
				<At x={px} y={py + 4} anchor="bottom"><Sock s={0.9} /></At>
				<At x={1100} y={500}><Sym kind="qq" s={0.6} /></At>
				<T text="cave too big" y={260} />
			</BG>
		);
	},
	d06_2: () => (
		<BG>
			<Close x={560} p={{right: 'wave', mouth: 'open', brow: 'worried', eyes: 'wide'}} />
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
				{[0, 1, 2].map((i) => (
					<path key={i} d={`M${1120 + i * 70},${800 - i * 50} Q${1160 + i * 80},${900} ${1120 + i * 70},${1000 + i * 50}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
				))}
				<path d="M1540,760 H1860" stroke={INK} strokeWidth={5} strokeLinecap="round" />
			</svg>
			<Krog x={1620} y={762} h={150} p={{}} />
			<Krog x={1770} y={762} h={140} p={{flip: true, right: 'wave'}} />
			<T text="tribe?!" x={1690} y={560} size={90} />
		</BG>
	),
	d07_1: () => (
		<BG>
			<Med x={400} p={{right: 'point', mouth: 'smirk', brow: 'raised'}} />
			<At x={1340} y={460}><TableTop w={900} legs={[260, 180, 300, 150]} labels={['throne', 'money', 'army', 'borders']} rot={-3} /></At>
			<T text="4 weak legs" x={1340} y={130} />
		</BG>
	),
	d07_2: () => {
		const [fx, fy] = kp(600, 1500, 1200, 731, 330);
		return (
			<BG>
				<At x={1560} y={1000}><TableTop w={900} legs={[400, 400]} rot={-7} leg={70} /></At>
				<At x={fx + 170} y={fy + 62} anchor="bottom" rot={-7}><Berries s={1.2} /></At>
				<Krog x={600} y={1500} h={1200} p={{right: 'point', eyes: 'squint', mouth: 'flat', brow: 'worried'}} />
				<At x={940} y={560}><Sym kind="sweat" s={0.8} /></At>
				<At x={1640} y={760} rot={-90}><Sym kind="motion" s={0.8} /></At>
				<At x={1800} y={740} rot={-90}><Sym kind="motion" s={0.8} /></At>
				<T text="table: rome" x={1450} y={200} />
			</BG>
		);
	},
	d07_3: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
				<path d="M1960,1100 L1500,1100 C1530,900 1520,700 1480,580 C1450,500 1380,450 1300,440 C1220,432 1150,400 1160,340 C1170,280 1250,220 1340,170 C1400,130 1450,110 1490,100 L1510,20 L1560,90 L1600,24 L1630,110 C1740,140 1840,230 1960,320 Z" fill="#2B2530" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				<path d="M1660,130 l60,-30 M1720,180 l70,-24 M1780,240 l70,-14 M1830,300 l60,0" stroke="#2B2530" strokeWidth={36} strokeLinecap="round" />
				<circle cx={1450} cy={200} r={20} fill={RED} />
				<ellipse cx={1200} cy={360} rx={14} ry={10} fill="#4A4052" />
				<path d="M1300,700 L1600,700 L1800,1080 L1100,1080 Z" fill="#2B2530" opacity={0.25} />
			</svg>
			<At x={1050} y={760}><TableTop w={560} legs={[260, 200, 280, 180]} rot={-3} leg={50} /></At>
			<Krog x={440} y={1090} h={720} p={{mouth: 'o', eyes: 'wide', brow: 'worried'}} />
			<At x={640} y={380}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
};

export const _unusedC = [Pop, Arrow, Bubble];
