import React from 'react';
// Builder group D: p5 (Huns domino), recap, outro. Every key = shot id from shots.json.
import {BG, T, Label, RedX, Road, Cave, Pile, Pop, Krog, Word, Rock, Roman, Bubble, MedMap, Throne, Board, Sym, At, Skyline, F, HAND, BIG, INK} from './common';
import type {KrogFlatProps} from './common';

const LW = 8;
const GREEN = '#3E9E3E';
const RED = '#C8202A';

// ---------- framing helpers ----------
// Krog placed by feet (x,y) with height h; kp() maps a point of Krog's 600x700 viewBox to the screen.
type KP = {x: number; y: number; h: number; flip?: boolean};
const kp = (k: KP, vx: number, vy: number): [number, number] => {
	const s = k.h / 700;
	const left = k.x - (k.h * 600) / 700 / 2;
	const top = k.y - (k.h * 665) / 700;
	return [left + (k.flip ? 600 - vx : vx) * s, top + vy * s];
};
const K: React.FC<KP & {p?: KrogFlatProps; talk?: boolean}> = ({x, y, h, flip, p = {}, talk}) => <Krog x={x} y={y} h={h} talk={talk} p={{...p, flip: flip ?? p.flip}} />;

const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{overflow: 'visible', display: 'block'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// ---------- local props ----------
// Hun on a horse, facing left. viewBox 320x300, hooves at y≈295. sil = draw as a flat silhouette.
const HunRider: React.FC<{h?: number; flip?: boolean; sil?: string}> = ({h = 300, flip, sil}) => {
	const c = (col: string) => sil ?? col;
	const st = sil ?? INK;
	const leg = (d: string) => (
		<g>
			<path d={d} fill="none" stroke={st} strokeWidth={30} />
			<path d={d} fill="none" stroke={c('#8B5A2B')} strokeWidth={16} />
		</g>
	);
	return (
		<Svg w={(h * 320) / 300} h={h} vb="0 0 320 300">
			<g transform={flip ? 'translate(320 0) scale(-1 1)' : undefined}>
				<path d="M262,130 C300,140 310,190 296,230" fill="none" stroke={st} strokeWidth={22} />
				<path d="M262,130 C300,140 310,190 296,230" fill="none" stroke={c('#3A2618')} strokeWidth={10} />
				{leg('M110,175 L60,215 L40,250')}
				{leg('M230,175 L270,230 L292,262')}
				{leg('M130,180 L120,240 L110,288')}
				{leg('M215,182 L222,240 L232,288')}
				<ellipse cx={170} cy={145} rx={105} ry={50} fill={c('#8B5A2B')} stroke={st} strokeWidth={LW} />
				<path d="M70,150 L48,80 L95,62 L120,120 Z" fill={c('#8B5A2B')} stroke={st} strokeWidth={LW} />
				<ellipse cx={42} cy={92} rx={42} ry={24} transform="rotate(35 42 92)" fill={c('#8B5A2B')} stroke={st} strokeWidth={LW} />
				<path d="M92,62 C110,80 118,100 124,118" fill="none" stroke={c('#3A2618')} strokeWidth={14} />
				{!sil && <circle cx={50} cy={78} r={6} fill={INK} />}
				{/* rider */}
				<path d="M160,140 L150,200" stroke={st} strokeWidth={30} />
				<path d="M160,140 L150,200" stroke={c('#B07A45')} strokeWidth={16} />
				<path d="M128,128 C122,62 200,52 206,122 Z" fill={c('#B07A45')} stroke={st} strokeWidth={LW} />
				<path d="M140,86 L60,62" stroke={st} strokeWidth={22} />
				<path d="M140,86 L60,62" stroke={c(F.skin)} strokeWidth={10} />
				<path d="M10,44 L230,96" stroke={c('#8A4F27')} strokeWidth={9} />
				<path d="M10,44 L34,36 L28,58 Z" fill={c('#C9C9C9')} stroke={st} strokeWidth={5} />
				<circle cx={166} cy={42} r={30} fill={c(F.skin)} stroke={st} strokeWidth={LW} />
				<path d="M134,40 C128,0 206,0 200,40 L190,30 L180,40 L168,28 L156,40 L144,28 Z" fill={c('#6B4A2B')} stroke={st} strokeWidth={6} />
				{!sil && (
					<g>
						<circle cx={152} cy={48} r={4.5} fill={INK} />
						<path d="M144,38 L160,44" stroke={INK} strokeWidth={5} />
						<path d="M146,62 Q154,56 162,62" fill="none" stroke={INK} strokeWidth={5} />
					</g>
				)}
			</g>
		</Svg>
	);
};

// Krog seen from behind (for over-the-shoulder shots). viewBox 600x700 like KrogFlat.
const KrogBack: React.FC<{w: number; armsUp?: boolean}> = ({w, armsUp}) => {
	const arm = (d: string) => (
		<g>
			<path d={d} fill="none" stroke={INK} strokeWidth={116} />
			<path d={d} fill="none" stroke={F.skin} strokeWidth={100} />
		</g>
	);
	const la = armsUp ? 'M170,290 C120,230 100,160 100,90' : 'M170,290 C110,340 100,440 112,530';
	const ra = armsUp ? 'M430,290 C480,230 500,160 500,90' : 'M430,290 C490,340 500,440 488,530';
	const lf: [number, number] = armsUp ? [100, 70] : [112, 560];
	const rf: [number, number] = armsUp ? [500, 70] : [488, 560];
	return (
		<Svg w={w} h={(w * 700) / 600} vb="0 0 600 700">
			{arm(la)}
			{arm(ra)}
			<path d="M140,330 C150,230 450,230 460,330 L478,700 L122,700 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
			<path d="M150,380 L430,262 C452,280 462,300 464,330 L478,700 L122,700 Z" fill={F.pelt} stroke={INK} strokeWidth={LW} />
			{[[230, 470], [360, 400], [330, 580], [420, 520], [200, 620]].map(([x, y], i) => (
				<ellipse key={i} cx={x} cy={y} rx={22} ry={16} fill={F.dot} />
			))}
			{[lf, rf].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={58} fill={F.skin} stroke={INK} strokeWidth={LW} />
			))}
			<ellipse cx={208} cy={232} rx={24} ry={32} fill={F.skin} stroke={INK} strokeWidth={LW} />
			<ellipse cx={392} cy={232} rx={24} ry={32} fill={F.skin} stroke={INK} strokeWidth={LW} />
			<path d="M212,230 C204,140 250,110 300,110 C350,110 396,140 388,230 C390,280 350,300 300,300 C250,300 210,280 212,230 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
			<path d="M288,114 L278,86 M300,112 L302,82 M312,114 L324,88" stroke={F.brow} strokeWidth={9} />
		</Svg>
	);
};

const Domino: React.FC<{label: string; w?: number; h?: number}> = ({label, w = 170, h = 400}) => (
	<Svg w={w} h={h} vb="0 0 170 400">
		<rect x={4} y={4} width={162} height={392} rx={18} fill="#FFFDF3" stroke={INK} strokeWidth={LW} />
		<line x1={20} y1={200} x2={150} y2={200} stroke={INK} strokeWidth={6} />
		{[[50, 250], [120, 250], [85, 295], [50, 340], [120, 340]].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={13} fill={INK} />
		))}
		<text x={85} y={118} textAnchor="middle" fontFamily={HAND} fontSize={label.length > 4 ? 46 : 54} fill={INK}>{label}</text>
	</Svg>
);

const Check: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={110 * s} h={100 * s} vb="0 0 110 100">
		<path d="M12,52 L42,84 L100,12" fill="none" stroke={INK} strokeWidth={30} />
		<path d="M12,52 L42,84 L100,12" fill="none" stroke={GREEN} strokeWidth={16} />
	</Svg>
);
// green check + caption, centred on x,y
const CheckT: React.FC<{text: string; x: number; y: number; size?: number}> = ({text, x, y, size = 96}) => (
	<At x={x} y={y}>
		<div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap', lineHeight: 1}}>
			<Check s={size / 100} />
			{text}
		</div>
	</At>
);

const BOOKC = ['#C8202A', '#2D6CC0', '#3E8E3E', '#E8B923', '#7B3FA0', '#F28C28'];
const Books: React.FC<{n?: number; w?: number; seed?: number}> = ({n = 6, w = 320, seed = 0}) => {
	const bh = 70;
	return (
		<Svg w={w + 40} h={n * bh + 10} vb={`-20 0 ${w + 40} ${n * bh + 10}`}>
			{Array.from({length: n}).map((_, i) => {
				const bw = w - ((i * 37 + seed * 13) % 60);
				const dx = ((i * 23 + seed * 7) % 30) - 15;
				const y = (n - 1 - i) * bh + 5;
				return (
					<g key={i}>
						<rect x={(w - bw) / 2 + dx} y={y} width={bw} height={bh} rx={8} fill={BOOKC[(i + seed) % 6]} stroke={INK} strokeWidth={7} />
						<line x1={(w - bw) / 2 + dx + 24} y1={y + 18} x2={(w - bw) / 2 + dx + 24} y2={y + bh - 18} stroke={INK} strokeWidth={5} />
					</g>
				);
			})}
		</Svg>
	);
};

// a book stack as an svg <g>, bottom centre at (0,0), growing upwards
const StackG: React.FC<{n: number; w: number; seed: number}> = ({n, w, seed}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const bw = w - ((i * 37 + seed * 13) % 50);
			const dx = ((i * 23 + seed * 7) % 20) - 10;
			const y = -(i + 1) * 70;
			return (
				<g key={i}>
					<rect x={-bw / 2 + dx} y={y} width={bw} height={70} rx={8} fill={BOOKC[(i + seed) % 6]} stroke={INK} strokeWidth={7} />
					<line x1={-bw / 2 + dx + 24} y1={y + 18} x2={-bw / 2 + dx + 24} y2={y + 52} stroke={INK} strokeWidth={5} />
				</g>
			);
		})}
	</g>
);

const Crown: React.FC<{w: number}> = ({w}) => (
	<Svg w={w} h={(w * 76) / 124} vb="290 52 124 76">
		<path d="M300,122 L296,70 L322,96 L338,58 L352,92 L366,58 L382,96 L408,70 L404,122 Z" fill="#E8B923" stroke={INK} strokeWidth={6} />
	</Svg>
);

const Clover: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={200 * s} h={220 * s} vb="0 0 200 220">
		<path d="M100,110 C110,150 120,180 150,210" fill="none" stroke={INK} strokeWidth={18} />
		<path d="M100,110 C110,150 120,180 150,210" fill="none" stroke="#3E8E3E" strokeWidth={8} />
		{[0, 90, 180, 270].map((a) => (
			<path key={a} transform={`rotate(${a + 45} 100 100)`} d="M100,100 C80,80 60,40 90,30 C100,28 104,36 100,46 C96,36 100,28 110,30 C140,40 120,80 100,100 Z" fill="#4CAF50" stroke={INK} strokeWidth={6} />
		))}
	</Svg>
);

const Sack: React.FC<{s?: number; label?: string; upside?: boolean}> = ({s = 1, label = 'empty', upside}) => (
	<Svg w={220 * s} h={230 * s} vb="0 0 220 230">
		<g transform={upside ? 'rotate(180 110 120)' : undefined}>
			<path d="M40,80 C0,140 20,215 110,215 C200,215 220,140 180,80 C150,60 70,60 40,80 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
			<path d="M70,72 C80,40 140,40 150,72" fill="none" stroke={INK} strokeWidth={LW} />
		</g>
		<text x={110} y={upside ? 115 : 160} textAnchor="middle" fontFamily={HAND} fontSize={48} fill={INK}>{label}</text>
	</Svg>
);

const Pebble: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={60 * s} h={44 * s} vb="0 0 60 44">
		<path d="M6,36 C0,20 14,6 30,5 C48,4 58,18 55,30 C52,40 40,40 28,40 C16,40 8,40 6,36 Z" fill={F.rock} stroke={INK} strokeWidth={6} />
	</Svg>
);

const Barracks: React.FC = () => (
	<Svg w={520} h={440} vb="0 0 520 440">
		<path d="M30,180 L260,30 L490,180 Z" fill="#C8202A" stroke={INK} strokeWidth={LW} />
		<rect x={60} y={180} width={400} height={255} fill="#EDE3B5" stroke={INK} strokeWidth={LW} />
		<path d="M200,435 V300 C200,250 320,250 320,300 V435 Z" fill="#3A3A3A" stroke={INK} strokeWidth={LW} />
		<path d="M206,300 L260,330 M232,262 L260,330 M290,262 L260,330 M314,300 L260,330 M226,286 Q260,300 294,286 M214,312 Q240,312 260,330" fill="none" stroke="#DDDDDD" strokeWidth={3} />
		<rect x={170} y={196} width={180} height={50} rx={6} fill="#E9C98F" stroke={INK} strokeWidth={6} />
		<text x={260} y={235} textAnchor="middle" fontFamily={HAND} fontSize={44} fill={INK}>ARMY</text>
	</Svg>
);

const Hammer: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={420 * s} h={640 * s} vb="0 0 420 640">
		<rect x={180} y={170} width={60} height={460} rx={20} fill={F.club} stroke={INK} strokeWidth={LW} />
		<rect x={20} y={10} width={380} height={180} rx={24} fill="#9A958C" stroke={INK} strokeWidth={LW} />
		<path d="M60,50 V150 M360,50 V150" stroke="#7E7A73" strokeWidth={10} />
	</Svg>
);

const Pyramid: React.FC = () => (
	<Svg w={300} h={230} vb="0 0 300 230">
		<path d="M10,225 L150,10 L290,225 Z" fill="#E8C66A" stroke={INK} strokeWidth={LW} />
		<path d="M80,118 H220 M45,172 H255" stroke={INK} strokeWidth={5} />
	</Svg>
);
const VikingShip: React.FC = () => (
	<Svg w={320} h={260} vb="0 0 320 260">
		<rect x={154} y={20} width={14} height={160} fill={F.club} stroke={INK} strokeWidth={5} />
		<path d="M90,40 H232 V150 H90 Z" fill="#F3EBD3" stroke={INK} strokeWidth={LW} />
		<path d="M90,70 H232 M90,100 H232 M90,130 H232" stroke={RED} strokeWidth={14} />
		<path d="M10,150 C30,140 40,120 30,100 L60,175 H260 L290,100 C280,120 290,140 310,150 C300,230 20,230 10,150 Z" fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
		{[90, 140, 190, 240].map((x) => <circle key={x} cx={x} cy={192} r={16} fill="#E8B923" stroke={INK} strokeWidth={5} />)}
	</Svg>
);
const Castle: React.FC = () => (
	<Svg w={300} h={260} vb="0 0 300 260">
		<path d="M10,255 V60 H50 V90 H80 V60 H120 V255 Z M180,255 V60 H220 V90 H250 V60 H290 V255 Z" fill="#B9B3AA" stroke={INK} strokeWidth={LW} />
		<rect x={110} y={120} width={80} height={135} fill="#B9B3AA" stroke={INK} strokeWidth={LW} />
		<path d="M128,255 V200 C128,170 172,170 172,200 V255 Z" fill="#3A3A3A" stroke={INK} strokeWidth={6} />
		<path d="M150,120 V60 M150,62 L190,76 L150,90" fill={RED} stroke={INK} strokeWidth={5} />
	</Svg>
);

const Ladder: React.FC<{h: number}> = ({h}) => (
	<Svg w={280} h={h} vb={`0 0 280 ${h}`}>
		{Array.from({length: Math.floor((h - 60) / 120)}).map((_, i) => (
			<rect key={i} x={30} y={h - 90 - i * 120} width={220} height={22} rx={6} fill={F.club} stroke={INK} strokeWidth={6} />
		))}
		<rect x={10} y={0} width={36} height={h} rx={10} fill={F.club} stroke={INK} strokeWidth={LW} />
		<rect x={234} y={0} width={36} height={h} rx={10} fill={F.club} stroke={INK} strokeWidth={LW} />
	</Svg>
);

const Dust: React.FC<{w?: number; h?: number}> = ({w = 600, h = 160}) => (
	<Svg w={w} h={h} vb="0 0 600 160">
		<path d="M30,150 C-10,140 0,90 50,90 C50,40 130,30 160,70 C190,10 300,10 320,60 C360,20 460,30 460,80 C520,60 600,100 570,150 Z" fill="#E3D6B0" stroke={INK} strokeWidth={7} />
	</Svg>
);

const PostSign: React.FC<{w: number; h: number; post?: number; children: React.ReactNode; rot?: number}> = ({w, h, post = 400, children, rot = -2}) => (
	<div style={{position: 'relative', width: w, height: h + post}}>
		<svg width={w} height={h + post} style={{position: 'absolute', overflow: 'visible'}}>
			<rect x={w / 2 - 20} y={h - 20} width={40} height={post + 20} fill={F.club} stroke={INK} strokeWidth={LW} />
			<path d={`M10,14 L${w - 10},4 L${w - 4},${h - 6} L4,${h} Z`} fill="#E9C98F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		</svg>
		<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: HAND, color: INK, lineHeight: 1.05, transform: `rotate(${rot}deg)`}}>{children}</div>
	</div>
);

const Motion: React.FC<{w?: number; flip?: boolean}> = ({w = 260, flip}) => (
	<Svg w={w} h={180} vb="0 0 260 180">
		<g transform={flip ? 'translate(260 0) scale(-1 1)' : undefined} stroke={INK} strokeWidth={9} fill="none">
			<path d="M10,30 H200 M60,90 H250 M20,150 H180" />
		</g>
	</Svg>
);

const big = (size: number, color = RED): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 20}px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1});

// ---------------- shots ----------------
export const SHOTS_D: Record<string, React.FC> = {
	// #5 chapter card
	e01_1: () => (
		<BG>
			<At x={800} y={480}>
				<Board w={1240} h={600}>
					<div style={big(150)}>#5</div>
					<div style={{fontFamily: HAND, fontSize: 140, color: INK, marginTop: 0}}>the huns domino</div>
				</Board>
			</At>
			<K x={1640} y={1400} h={900} flip p={{right: 'point', shades: true, mouth: 'smirk'}} />
		</BG>
	),
	e01_2: () => (
		<BG bg="#EEE6BC">
			<K x={700} y={1720} h={1520} p={{right: 'point', shades: true, mouth: 'grin', brow: 'raised'}} />
			<T text="last one:" x={1500} y={230} size={110} />
			<T text="the biggest" x={1500} y={360} size={110} />
		</BG>
	),
	e01_3: () => (
		<BG>
			<K x={960} y={1110} h={860} p={{right: 'shrug', left: 'shrug', mouth: 'flat', eyes: 'side'}} />
			<T text="not rome's fault" />
			<Label text="(not directly)" x={1640} y={330} size={66} />
		</BG>
	),
	// Krog: "Krog nervous. Krog hold rock tighter."
	e02_1: () => (
		<BG>
			<K x={820} y={1650} h={1450} talk p={{right: 'shrug', hold: 'rock', eyes: 'side', brow: 'worried', mouth: 'o'}} />
			<At x={1250} y={470}><Sym kind="sweat" s={0.75} /></At>
			<At x={430} y={520}><Sym kind="sweat" s={0.6} /></At>
			<At x={1560} y={640}><Sym kind="hearts" s={0.8} /></At>
		</BG>
	),
	e03_1: () => (
		<BG>
			<K x={470} y={1110} h={860} p={{right: 'point', mouth: 'o', hat: 'helmet', costume: 'armor', brow: 'raised'}} />
			{/* border barrier */}
			<At x={1100} y={1060} anchor="bottom">
				<Svg w={360} h={330} vb="0 0 360 330">
					<rect x={10} y={40} width={44} height={290} rx={8} fill={F.club} stroke={INK} strokeWidth={LW} />
					<rect x={30} y={50} width={320} height={34} rx={10} fill="#FFFDF3" stroke={INK} strokeWidth={LW} />
					{[70, 150, 230, 310].map((x) => <rect key={x} x={x - 18} y={54} width={36} height={26} fill={RED} />)}
					<rect x={30} y={50} width={320} height={34} rx={10} fill="none" stroke={INK} strokeWidth={LW} />
				</Svg>
			</At>
			{[1420, 1600, 1780].map((x, i) => (
				<At key={x} x={x} y={1070} anchor="bottom"><Roman kind="barbarian" h={430} mouth={i === 1 ? 'o' : 'flat'} flip /></At>
			))}
			<T text="376 AD" x={1500} y={130} size={110} />
		</BG>
	),
	e03_2: () => (
		<BG>
			<K x={430} y={1110} h={860} p={{right: 'point', mouth: 'grin', brow: 'raised'}} />
			<At x={905} y={1060} anchor="bottom"><div style={{transform: 'rotate(16deg)', transformOrigin: '100% 100%'}}><Domino label="HUNS" /></div></At>
			<At x={1230} y={1060} anchor="bottom"><div style={{transform: 'rotate(5deg)', transformOrigin: '100% 100%'}}><Domino label="GOTHS" /></div></At>
			<At x={1550} y={1060} anchor="bottom"><Domino label="ROME" /></At>
			<At x={1550} y={540}><Sym kind="sweat" s={0.5} /></At>
			<T text="huns → goths → rome" x={1230} y={130} size={90} />
		</BG>
	),
	e03_3: () => (
		<BG>
			<At x={1360} y={470}><Dust w={1100} h={300} /></At>
			{[1000, 1240, 1480, 1720].map((x, i) => (
				<At key={x} x={x} y={580 + (i % 2) * 24} anchor="bottom"><HunRider h={230} /></At>
			))}
			<At x={480} y={1150}><KrogBack w={1100} /></At>
		</BG>
	),
	// Krog: "Krog see Huns."
	e04_1: () => (
		<BG>
			<At x={1520} y={1090} anchor="bottom"><HunRider h={1000} sil="#5E5A52" /></At>
			<K x={780} y={1720} h={1520} flip talk p={{eyes: 'wide', brow: 'worried', mouth: 'o'}} />
			<At x={1020} y={470}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	// Krog: "Krog run. Krog run very fast."
	e04_2: () => (
		<BG>
			<At x={930} y={700}><Motion w={320} /></At>
			<At x={860} y={1030}><Dust w={260} h={80} /></At>
			<K x={580} y={1060} h={700} flip talk p={{eyes: 'wide', brow: 'worried', mouth: 'open', lean: 24, left: 'fistUp'}} />
			<At x={790} y={330}><Sym kind="sweat" s={0.6} /></At>
			<At x={1380} y={1060} anchor="bottom"><HunRider h={430} /></At>
			<At x={1730} y={1060} anchor="bottom"><HunRider h={430} /></At>
			<At x={1880} y={1000}><Dust w={360} h={110} /></At>
		</BG>
	),
	// Krog: "Krog forget rock."
	e04_3: () => (
		<BG>
			<K x={560} y={1110} h={860} talk p={{right: 'point', eyes: 'wide', brow: 'worried', mouth: 'o'}} />
			<At x={1640} y={1050} anchor="bottom"><Dust w={340} h={80} /></At>
			<At x={1640} y={1040} anchor="bottom"><Rock s={1.2} /></At>
			<T text="ROCK!!" x={1300} y={150} size={140} />
		</BG>
	),
	e05_1: () => (
		<BG>
			<K x={600} y={1720} h={1520} p={{right: 'shrug', mouth: 'grin', costume: 'toga', hat: 'crown', brow: 'raised'}} />
			<At x={1500} y={1080} anchor="bottom">
				<PostSign w={640} h={330} post={450}>
					<div style={{fontSize: 130}}>WELCOME!</div>
					<div style={{fontSize: 36, marginTop: 14}}>*no food. pay extra.</div>
				</PostSign>
			</At>
		</BG>
	),
	e05_2: () => (
		<BG>
			<At x={360} y={1070} anchor="bottom"><Roman kind="barbarian" h={620} mouth="scream" eyes="angry" arm="up" /></At>
			<At x={760} y={1070} anchor="bottom"><Roman kind="barbarian" h={720} mouth="scream" eyes="angry" arm="up" /></At>
			<At x={790} y={410}><Sym kind="steam" s={1.0} /></At>
			<At x={450} y={610}><Sym kind="vein" s={0.8} /></At>
			<Label text="hungry + angry" x={560} y={110} size={84} />
			<At x={1440} y={1110}><KrogBack w={900} armsUp /></At>
		</BG>
	),
	e06_1: () => (
		<BG>
			<At x={700} y={560}>
				<div style={{position: 'relative', width: 1250, height: 687}}>
					<MedMap w={1250} fill={1} />
					<svg width={1250} height={687} viewBox="0 0 1100 605" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round" strokeLinejoin="round" fill="none">
						<defs>
							{['#2D6CC0', '#7B3FA0'].map((c) => (
								<marker key={c} id={'ah' + c.slice(1)} viewBox="0 0 10 10" refX={4} refY={5} markerWidth={3.2} markerHeight={3.2} orient="auto">
									<path d="M0,0 L10,5 L0,10 Z" fill={c} stroke={INK} strokeWidth={1.6} />
								</marker>
							))}
						</defs>
						{[
							['M1000,70 C800,50 560,40 430,60 C300,80 220,130 170,200', '#2D6CC0'],
							['M900,30 C600,10 300,20 130,110 C60,200 90,340 190,440', '#7B3FA0'],
						].map(([d, c], i) => (
							<g key={i}>
								<path d={d} stroke={INK} strokeWidth={26} />
								<path d={d} stroke={c} strokeWidth={14} markerEnd={`url(#ah${c.slice(1)})`} />
							</g>
						))}
					</svg>
					<div style={{position: 'absolute', left: 900, top: 100, fontFamily: HAND, fontSize: 60, color: INK, background: '#FFFDF3', border: `5px solid ${INK}`, borderRadius: 12, padding: '0 14px'}}>goths</div>
					<div style={{position: 'absolute', left: 150, top: 330, fontFamily: HAND, fontSize: 60, color: INK, background: '#FFFDF3', border: `5px solid ${INK}`, borderRadius: 12, padding: '0 14px'}}>vandals</div>
				</div>
			</At>
			<K x={1590} y={1110} h={820} flip p={{right: 'point', mouth: 'o', eyes: 'normal', brow: 'worried'}} />
		</BG>
	),
	e06_2: () => (
		<BG>
			<K x={600} y={1110} h={860} p={{right: 'shrug', mouth: 'frown', brow: 'worried', costume: 'toga', hat: 'crown'}} />
			<At x={1000} y={700} anchor="bottom"><Sack s={1} upside /></At>
			<At x={1520} y={1060} anchor="bottom"><Barracks /></At>
			<T text="no money. no army." />
		</BG>
	),
	// Krog: "Krog hide in cave. Roof still broken."
	e07_1: () => (
		<BG>
			<Cave />
			<K x={960} y={1400} h={1400} talk p={{sit: true, eyes: 'up', brow: 'worried', mouth: 'frown'}} />
			<At x={1000} y={320}><Pebble s={1.3} /></At>
			<At x={1000} y={270}><Svg w={80} h={60}><path d="M20,0 V40 M60,0 V40" stroke={INK} strokeWidth={7} /></Svg></At>
			<At x={1400} y={500}><Sym kind="sweat" s={0.7} /></At>
		</BG>
	),
	e08_1: () => (
		<BG>
			{/* city wall with gate */}
			<At x={960} y={1080} anchor="bottom">
				<Svg w={1920} h={540} vb="0 0 1920 540">
					<path d="M0,540 V60 H70 V20 H150 V60 H260 V20 H340 V60 H450 V20 H530 V60 H640 V20 H720 V60 H830 V20 H910 V60 H1020 V20 H1100 V60 H1210 V20 H1290 V60 H1400 V20 H1480 V60 H1590 V20 H1670 V60 H1780 V20 H1860 V60 H1920 V540 Z" fill="#D9CC94" stroke={INK} strokeWidth={LW} />
					<path d="M1080,540 V300 C1080,160 1380,160 1380,300 V540 Z" fill="#4A4A4A" stroke={INK} strokeWidth={LW} />
					<text x={1230} y={140} textAnchor="middle" fontFamily={HAND} fontSize={70} fill={INK}>ROME</text>
				</Svg>
			</At>
			<At x={1230} y={1075} anchor="bottom"><Roman kind="barbarian" h={330} mouth="smile" /></At>
			<At x={1580} y={890} rot={38}>
				<div style={{background: '#FFFDF3', border: `7px solid ${INK}`, borderRadius: 10, padding: '4px 24px', fontFamily: HAND, fontSize: 64, color: RED}}>CLOSED</div>
			</At>
			<At x={1640} y={760} rot={30}><Svg w={140} h={60}><path d="M10,10 L60,40 M50,0 L120,40" stroke={INK} strokeWidth={7} /></Svg></At>
			<K x={420} y={600} h={500} p={{right: 'shrug', hold: 'rock', mouth: 'o', eyes: 'side', brow: 'worried'}} />
			<T text="410 AD" x={1300} y={130} size={110} />
		</BG>
	),
	e08_2: () => (
		<BG>
			<At x={948} y={40} anchor="center"><div /></At>
			<div style={{position: 'absolute', left: 930, top: 40, width: 36, height: 640, background: F.club, border: `7px solid ${INK}`, borderRadius: 10}} />
			<At x={1340} y={240}>
				<Svg w={760} h={360} vb="0 0 760 360">
					<path d="M0,20 H740 L700,90 L752,150 L690,210 L730,280 L620,340 L540,300 L470,350 L380,310 L0,340 Z" fill="#C8202A" stroke={INK} strokeWidth={LW} />
					<path d="M520,160 L560,130 L600,170 L570,210 L530,200 Z" fill={F.bg} stroke={INK} strokeWidth={6} />
					<text x={290} y={140} textAnchor="middle" fontFamily={HAND} fontSize={96} fill="#FFFDF3">800 years</text>
					<text x={290} y={250} textAnchor="middle" fontFamily={HAND} fontSize={96} fill="#FFFDF3">unbeaten</text>
				</Svg>
			</At>
			<K x={640} y={1110} h={860} p={{right: 'fistUp', mouth: 'frown', brow: 'worried', eyes: 'up'}} />
		</BG>
	),
	// Krog: "If big city can be walked into, city never safe."
	e09_1: () => (
		<BG>
			<At x={1290} y={1060} anchor="bottom">
				<Svg w={720} h={300} vb="0 0 720 300">
					<path d="M40,10 H680 L640,300 H80 Z" fill={F.rock} stroke={INK} strokeWidth={LW} />
				</Svg>
			</At>
			<At x={1290} y={762} anchor="bottom" rot={4}><Skyline w={620} /></At>
			<At x={1660} y={560}><Svg w={60} h={200}><path d="M10,10 C50,60 50,140 10,190" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></Svg></At>
			<At x={1740} y={560}><Svg w={60} h={200}><path d="M10,30 C40,70 40,130 10,170" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></Svg></At>
			<K x={600} y={1080} h={760} talk p={{right: 'point', mouth: 'smirk', brow: 'raised'}} />
			<At x={1320} y={380}><Sym kind="sweat" s={0.6} /></At>
		</BG>
	),
	// Krog: "City just lucky."
	e09_2: () => (
		<BG>
			<K x={760} y={1650} h={1450} talk p={{right: 'shrug', mouth: 'smirk', eyes: 'squint', brow: 'raised'}} />
			<At x={1480} y={790}><Clover s={1.1} /></At>
			<T text="lucky." x={1480} y={260} size={140} />
		</BG>
	),
	e10_1: () => (
		<BG>
			<K x={960} y={1110} h={860} p={{mouth: 'o', costume: 'emperor', brow: 'worried'}} />
			<At x={1030} y={575} anchor="bottom" rot={-6}><Crown w={340} /></At>
			<T text="476 AD" x={960} y={120} size={110} />
			<Label text="emperor, age 16" x={1550} y={330} size={70} />
		</BG>
	),
	e10_2: () => (
		<BG>
			<K x={800} y={1110} h={860} p={{mouth: 'o', eyes: 'wide', costume: 'emperor', brow: 'raised'}} />
			<At x={1380} y={1070} anchor="bottom"><Roman kind="general" h={880} mouth="smile" arm="up" /></At>
			<At x={1160} y={470} anchor="bottom" rot={-12}><Crown w={200} /></At>
			<At x={960} y={360}><Svg w={180} h={90}><path d="M10,80 C40,10 120,0 170,30" fill="none" stroke={INK} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" /></Svg></At>
			<Label text="odoacer" x={1480} y={120} size={80} />
		</BG>
	),
	e10_3: () => (
		<BG>
			<At x={960} y={1040} anchor="bottom"><Throne s={2.4} /></At>
			<At x={700} y={1050} anchor="bottom"><Dust w={320} h={90} /></At>
			<At x={1230} y={1050} anchor="bottom"><Dust w={280} h={80} /></At>
			<At x={1450} y={420} rot={30}>
				<Svg w={90} h={60} vb="0 0 90 60"><path d="M5,30 C25,0 70,0 85,30 C70,60 25,60 5,30 Z" fill="#F28C28" stroke={INK} strokeWidth={6} /><path d="M5,30 H70" stroke={INK} strokeWidth={4} /></Svg>
			</At>
			<At x={1520} y={330}><Svg w={120} h={100}><path d="M10,10 C60,20 20,60 70,90" fill="none" stroke={INK} strokeWidth={5} strokeDasharray="12 12" /></Svg></At>
			<T text="the end." x={960} y={110} size={110} />
		</BG>
	),
	e11_1: () => (
		<BG>
			<At x={300} y={1060} anchor="bottom"><Books n={6} seed={0} /></At>
			<At x={1620} y={1060} anchor="bottom"><Books n={6} seed={3} /></At>
			<Label text="OUTSIDE" x={300} y={560} size={80} />
			<Label text="INSIDE" x={1620} y={560} size={80} />
			<K x={960} y={1110} h={860} p={{right: 'shrug', left: 'shrug', glasses: true, mouth: 'flat', brow: 'raised'}} />
			<At x={1240} y={330}><Sym kind="qq" s={0.7} /></At>
		</BG>
	),
	e11_2: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}} strokeLinejoin="round">
				<g transform="translate(1207 1050) rotate(-14)"><StackG n={7} w={260} seed={4} /></g>
				<g transform="translate(713 1050) rotate(14)"><StackG n={7} w={260} seed={1} /></g>
			</svg>
			<Label text="outside" x={400} y={1000} size={80} />
			<Label text="inside" x={1520} y={1000} size={80} />
			<K x={960} y={585} h={480} p={{right: 'thumb', mouth: 'grin', glasses: true}} />
		</BG>
	),
	x01_1: () => (
		<BG>
			<At x={680} y={530}>
				<Board w={1100} h={760}>
					<div style={{fontFamily: HAND, fontSize: 110, color: INK}}>checklist</div>
					<div style={{display: 'flex', gap: 36, marginTop: 40}}>
						{[1, 2, 3, 4, 5].map((n) => (
							<div key={n} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								<div style={{width: 120, height: 120, background: '#FFFDF3', border: `8px solid ${INK}`, borderRadius: 14}} />
								<div style={{fontFamily: HAND, fontSize: 80, color: INK, marginTop: 6}}>{n}</div>
							</div>
						))}
					</div>
				</Board>
			</At>
			<K x={1620} y={1110} h={860} flip p={{right: 'point', shades: true, mouth: 'grin'}} />
		</BG>
	),
	x01_2: () => (
		<BG>
			{[3, 2, 1, 0].map((i) => (
				<At key={i} x={737 + (i % 2 ? 22 : -14)} y={410 - i * 92} anchor="bottom" rot={i % 2 ? 6 : -5}><Crown w={262} /></At>
			))}
			<K x={640} y={1560} h={1300} p={{hat: 'crown', mouth: 'o', eyes: 'up', brow: 'worried'}} />
			<At x={1050} y={420}><Sym kind="sweat" s={0.6} /></At>
			<CheckT text="1: emperors" x={1480} y={560} size={110} />
		</BG>
	),
	x01_3: () => (
		<BG>
			<K x={1250} y={1110} h={860} p={{right: 'chin', mouth: 'grin', eyes: 'squint', brow: 'angry'}} />
			<At x={1345} y={650}>
				<Svg w={170} h={170} vb="0 0 130 130">
					<path d="M65,5 A60,60 0 1 0 125,65 L108,58 L118,44 L100,38 L106,22 L88,22 Z" fill="#D8D8D8" stroke={INK} strokeWidth={7} />
					<path d="M40,40 L60,70 L48,95" fill="none" stroke={INK} strokeWidth={5} />
				</Svg>
			</At>
			<CheckT text="2: money" x={520} y={300} size={120} />
			<Label text="(broken)" x={520} y={440} size={70} />
		</BG>
	),
	x01_4: () => (
		<BG>
			<K x={620} y={1560} h={1300} p={{right: 'thumb', mouth: 'grin', hat: 'helmet', costume: 'armor', brow: 'raised'}} />
			<At x={1520} y={1080} anchor="bottom">
				<PostSign w={480} h={250} post={460} rot={3}>
					<div style={{fontSize: 84}}>army</div>
					<div style={{fontSize: 84, color: RED}}>for rent</div>
				</PostSign>
			</At>
			<CheckT text="3: army" x={1520} y={150} size={110} />
		</BG>
	),
	x01_5: () => (
		<BG>
			<At x={960} y={600}><MedMap w={1500} fill={1} /></At>
			<K x={860} y={600} h={210} p={{right: 'shrug', left: 'shrug', mouth: 'flat'}} />
			<CheckT text="4: size" x={960} y={95} size={100} />
		</BG>
	),
	x01_6: () => (
		<BG>
			<At x={1230} y={600}><Motion w={260} /></At>
			<K x={760} y={1110} h={860} flip p={{eyes: 'wide', brow: 'worried', mouth: 'open', lean: 24, left: 'fistUp'}} />
			<At x={1060} y={1020}><Dust w={300} h={90} /></At>
			<At x={1700} y={1080} anchor="bottom"><HunRider h={560} /></At>
			<CheckT text="5: huns" x={960} y={110} size={100} />
		</BG>
	),
	x02_1: () => (
		<BG>
			<At x={620} y={620} rot={-20}><Hammer s={1} /></At>
			<At x={620} y={600}><RedX w={560} h={560} /></At>
			<K x={1460} y={1080} h={700} p={{right: 'shrug', left: 'shrug', mouth: 'flat', eyes: 'side'}} />
			<T text="no killing blow" x={1300} y={120} size={100} />
		</BG>
	),
	x02_2: () => (
		<BG>
			{/* balance: left pan (habits) heavy and down, right pan (rome) up */}
			<At x={1500} y={1060} anchor="bottom">
				<Svg w={800} h={640} vb="0 0 700 560">
					<path d="M260,560 L350,500 L440,560 Z" fill={F.club} stroke={INK} strokeWidth={LW} />
					<rect x={336} y={60} width={28} height={450} fill={F.club} stroke={INK} strokeWidth={6} />
					<g transform="rotate(-14 350 60)">
						<rect x={80} y={48} width={540} height={24} rx={10} fill={F.club} stroke={INK} strokeWidth={6} />
					</g>
					<circle cx={350} cy={60} r={20} fill="#E8B923" stroke={INK} strokeWidth={6} />
					{/* left pan hangs from (88,127), right from (612,-5) */}
					<path d="M88,127 L20,300 M88,127 L156,300 M612,-5 L544,170 M612,-5 L680,170" stroke={INK} strokeWidth={5} />
					<path d="M0,300 H176 C170,350 6,350 0,300 Z" fill="#E8B923" stroke={INK} strokeWidth={6} />
					<path d="M524,170 H700 C694,220 530,220 524,170 Z" fill="#E8B923" stroke={INK} strokeWidth={6} />
					{[[30, 290], [70, 285], [110, 290], [150, 290], [50, 262], [92, 255], [132, 262], [72, 232], [112, 230], [92, 205]].map(([x, y], i) => (
						<ellipse key={i} cx={x} cy={y} rx={22} ry={16} fill={F.rock} stroke={INK} strokeWidth={5} />
					))}
					<text x={-80} y={250} textAnchor="middle" fontFamily={HAND} fontSize={60} fill={INK}>habits</text>
					<g transform="translate(588 100)">
						<rect x={10} y={20} width={44} height={50} fill={F.bone} stroke={INK} strokeWidth={5} />
						<rect x={2} y={8} width={60} height={14} fill={F.bone} stroke={INK} strokeWidth={5} />
					</g>
					<text x={612} y={265} textAnchor="middle" fontFamily={HAND} fontSize={60} fill={INK}>rome</text>
				</Svg>
			</At>
			<K x={400} y={1560} h={1300} p={{right: 'shrug', mouth: 'smirk', brow: 'raised', eyes: 'side'}} />
			<At x={1055} y={862}><Pebble s={1.2} /></At>
			<T text="small habits" x={1300} y={130} size={110} />
		</BG>
	),
	// Krog: "Empire not fall from one hit. Fall from small bad habits."
	x03_1: () => (
		<BG>
			<At x={600} y={1040} anchor="bottom"><div style={{transform: 'scale(1.15)', transformOrigin: '50% 100%'}}><Pile /></div></At>
			<K x={1450} y={1100} h={760} talk p={{right: 'thumb', shades: true, mouth: 'grin'}} />
			<T text="not 1 hit. many rocks." x={960} y={120} size={100} />
		</BG>
	),
	// Krog: "Krog now fix roof every day."
	x03_2: () => (
		<BG>
			<At x={690} y={1080} anchor="bottom"><Ladder h={780} /></At>
			<Cave />
			<At x={950} y={225}><Rock s={1} /></At>
			<K x={680} y={911} h={760} talk p={{right: 'fistUp', mouth: 'grin', brow: 'raised'}} />
			<CheckT text="roof: fixed" x={1480} y={640} size={100} />
		</BG>
	),
	z01_1: () => (
		<BG>
			<K x={560} y={1560} h={1300} p={{right: 'point', mouth: 'grin', brow: 'raised'}} />
			<At x={1530} y={900}>
				<div style={{background: RED, border: `9px solid ${INK}`, borderRadius: 30, padding: '20px 54px', ...big(96, '#FFFFFF'), WebkitTextStroke: `5px ${INK}`}}>SUBSCRIBE</div>
			</At>
			<At x={1530} y={520}><Sym kind="hearts" s={1} /></At>
		</BG>
	),
	z01_2: () => {
		const k: KP = {x: 420, y: 1110, h: 860};
		const curls: [number, number][] = [];
		const [cx] = kp(k, 356, 0);
		[[250, 310], [240, 250], [246, 190], [270, 140], [312, 104], [356, 94], [400, 104], [446, 130], [478, 172], [492, 228], [490, 290]].forEach(([vx, vy]) => curls.push(kp(k, vx, vy)));
		return (
			<BG>
				<K {...k} p={{right: 'point', mouth: 'smirk', brow: 'raised'}} />
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
					{curls.map(([x, y], i) => (
						<circle key={i} cx={x} cy={y} r={Math.abs(x - cx) < 60 ? 40 : 46} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
					))}
				</svg>
				<At x={1010} y={940} anchor="bottom"><Pyramid /></At>
				<At x={1360} y={950} anchor="bottom"><VikingShip /></At>
				<At x={1720} y={940} anchor="bottom"><Castle /></At>
				{[1010, 1360, 1720].map((x) => <Word key={x} text="?" x={x} y={580} size={130} />)}
				<T text="pick one" x={1360} y={130} size={110} />
			</BG>
		);
	},
	z01_3: () => (
		<BG>
			<K x={700} y={1720} h={1520} p={{right: 'thumb', mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
			<At x={1500} y={430}>
				<div style={{display: 'flex', alignItems: 'center', gap: 24, background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 24, padding: '24px 36px'}}>
					<div style={{width: 90, height: 90, borderRadius: 45, background: '#E8B923', border: `6px solid ${INK}`}} />
					<div style={{fontFamily: HAND, fontSize: 76, color: INK, whiteSpace: 'nowrap'}}>vikings pls!!</div>
				</div>
			</At>
		</BG>
	),
	// Krog: "Krog walk to next city. Roads good."
	z02_1: () => (
		<BG>
			<At x={430} y={1040} anchor="bottom"><Skyline w={820} fire /></At>
			<At x={1330} y={1080} anchor="bottom"><div style={{transform: 'scale(1.8)', transformOrigin: '50% 100%'}}><Road /></div></At>
			<K x={1330} y={1070} h={700} talk p={{right: 'shrug', hold: 'rock', mouth: 'grin', brow: 'raised'}} />
			<T text="roads: good" x={1330} y={120} size={110} />
		</BG>
	),
	// Krog: "Stay Krog."
	z03_1: () => (
		<BG>
			<K x={720} y={1720} h={1520} talk p={{right: 'thumb', shades: true, mouth: 'grin'}} />
			<T text="stay krog." x={1520} y={330} size={160} />
		</BG>
	),
};

// silence unused-import lint for helpers kept for later tweaks
export const _d = [Pop, Bubble];
