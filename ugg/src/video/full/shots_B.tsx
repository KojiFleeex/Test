import React from 'react';
// Builder group B. Every key = shot id from shots.json.  Chapters p1 (Emperor Roulette) + p2 (Fake Gold).
import {BG, Med, Close, T, Label, Arrow, Pop, Krog, Word, Rock, Roman, Tomb, Throne, Coin, Board, Sym, At, Stamp, F, HAND, BIG, INK} from './common';
import type {KrogFlatProps} from './common';

const LW = 8;
const GOLD = '#E8B923';
const RED = '#C8202A';
const BERRY = '#6A3D9A';
const EMP: KrogFlatProps = {costume: 'emperor', hat: 'crown'};

// screen position of a point (px,py) in Krog's 600x700 viewBox, for a Krog placed with x / y(feet) / h
const kp = (x: number, y: number, h: number, px: number, py: number, flip = false): [number, number] => {
	const s = h / 700;
	return [x - 300 * s + (flip ? 600 - px : px) * s, y - 665 * s + py * s];
};

// full-canvas svg layer
const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// ---------- local props ----------
const MiniCrown: React.FC<{x: number; y: number; w?: number; rot?: number}> = ({x, y, w = 60, rot = 0}) => {
	const k = w / 100;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
			<path d="M-50,30 L-54,-28 L-26,0 L0,-40 L26,0 L54,-28 L50,30 Z" fill={GOLD} stroke={INK} strokeWidth={LW / k > 14 ? 14 : 8 / k} />
		</g>
	);
};

const Gauge: React.FC<{x: number; y: number; w?: number; v: number; label?: string}> = ({x, y, w = 560, v, label}) => {
	const k = w / 500;
	const cx = 250;
	const cy = 250;
	const r = 190;
	const pt = (deg: number, rr = r) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy - rr * Math.sin((deg * Math.PI) / 180)];
	const arc = (a1: number, a2: number) => {
		const [x1, y1] = pt(a1);
		const [x2, y2] = pt(a2);
		return `M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`;
	};
	const ang = 180 - v * 180;
	const [nx, ny] = pt(ang, 165);
	return (
		<g transform={`translate(${x - 250 * k} ${y - 250 * k}) scale(${k})`}>
			<path d="M20,250 A230,230 0 0 1 480,250 Z" fill="white" stroke="#2D6CC0" strokeWidth={22} />
			<path d="M20,250 A230,230 0 0 1 480,250 Z" fill="none" stroke={INK} strokeWidth={6} />
			<path d={arc(180, 120)} fill="none" stroke="#D9574A" strokeWidth={46} strokeLinecap="butt" />
			<path d={arc(120, 60)} fill="none" stroke="#FFD23F" strokeWidth={46} strokeLinecap="butt" />
			<path d={arc(60, 0)} fill="none" stroke="#5DB04A" strokeWidth={46} strokeLinecap="butt" />
			<path d={`M${cx},${cy} L${nx},${ny}`} stroke={INK} strokeWidth={14} />
			<circle cx={cx} cy={cy} r={20} fill={INK} />
			{label && (
				<text x={250} y={330} textAnchor="middle" fontFamily={HAND} fontSize={68} fill={INK}>
					{label}
				</text>
			)}
		</g>
	);
};

// Krog seen from behind (over-the-shoulder). svg 1000x800, placed by top-left.
const BackKrog: React.FC<{x: number; y: number; s?: number; hat?: boolean; tilt?: number}> = ({x, y, s = 1, hat = true, tilt = 0}) => (
	<svg width={1000 * s} height={800 * s} viewBox="0 0 1000 800" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		<circle cx={110} cy={560} r={170} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<circle cx={890} cy={560} r={170} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M60,900 C60,560 220,440 500,440 C780,440 940,560 940,900 Z" fill="#7B3FA0" stroke={INK} strokeWidth={LW} />
		<path d="M190,500 C330,620 520,760 640,900" fill="none" stroke={GOLD} strokeWidth={34} />
		<g transform={`rotate(${tilt} 500 320)`}>
			<ellipse cx={268} cy={320} rx={58} ry={74} fill={F.skin} stroke={INK} strokeWidth={LW} />
			<ellipse cx={732} cy={320} rx={58} ry={74} fill={F.skin} stroke={INK} strokeWidth={LW} />
			<path d="M262,300 q18,20 0,44 M738,300 q-18,20 0,44" fill="none" stroke={INK} strokeWidth={6} />
			<circle cx={500} cy={300} r={210} fill={F.skin} stroke={INK} strokeWidth={LW} />
			<path d="M340,430 C420,470 580,470 660,430 L640,470 C560,500 440,500 360,470 Z" fill={F.brow} stroke={INK} strokeWidth={6} />
			<path d="M440,520 q30,-14 60,0 q30,-14 60,0" fill="none" stroke={INK} strokeWidth={6} />
			{hat ? (
				<path d="M370,120 L360,20 L415,70 L450,-10 L500,60 L550,-10 L585,70 L640,20 L630,120 C560,100 440,100 370,120 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
			) : (
				<path d="M470,95 L455,40 M500,92 L500,30 M530,95 L545,40" stroke={INK} strokeWidth={10} />
			)}
		</g>
	</svg>
);

const Balloon: React.FC<{x: number; y: number; c: string; to: [number, number]}> = ({x, y, c, to}) => (
	<g>
		<path d={`M${x},${y + 95} C${x + 30},${y + 250} ${to[0] - 40},${to[1] - 200} ${to[0]},${to[1]}`} fill="none" stroke={INK} strokeWidth={4} />
		<ellipse cx={x} cy={y} rx={78} ry={95} fill={c} stroke={INK} strokeWidth={LW} />
		<path d={`M${x - 12},${y + 95} L${x + 12},${y + 95} L${x},${y + 82} Z`} fill={c} stroke={INK} strokeWidth={5} />
		<path d={`M${x - 40},${y - 40} q10,-25 32,-32`} fill="none" stroke="white" strokeWidth={10} />
	</g>
);

const Dagger: React.FC<{x: number; y: number; len?: number; rot?: number}> = ({x, y, len = 220, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<path d={`M0,-22 L${len - 50},-22 L${len},0 L${len - 50},22 L0,22 Z`} fill="#D9D9D9" stroke={INK} strokeWidth={LW} />
		<rect x={-24} y={-52} width={30} height={104} rx={8} fill="#8A4F27" stroke={INK} strokeWidth={LW} />
		<rect x={-120} y={-20} width={100} height={40} rx={10} fill="#8A4F27" stroke={INK} strokeWidth={LW} />
	</g>
);

const Spark: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} stroke="#F28C28" strokeWidth={7} strokeLinecap="round">
		<path d="M0,-50 V-22 M0,22 V50 M-50,0 H-22 M22,0 H50 M-34,-34 l16,16 M34,-34 l-16,16 M-34,34 l16,-16 M34,34 l-16,-16" />
		<circle r={12} fill="#FFD23F" stroke={INK} strokeWidth={5} />
	</g>
);

const Berries: React.FC<{x: number; y: number; n?: number; r?: number}> = ({x, y, n = 3, r = 20}) => {
	const pos = [[0, 0], [-1.7, 0.4], [1.7, 0.4], [-0.85, -1.2], [0.85, -1.2], [0, -2.3]].slice(0, n);
	return (
		<g>
			{pos.map(([dx, dy], i) => (
				<g key={i}>
					<circle cx={x + dx * r} cy={y + dy * r} r={r} fill={BERRY} stroke={INK} strokeWidth={5} />
					<circle cx={x + dx * r - r * 0.35} cy={y + dy * r - r * 0.35} r={r * 0.22} fill="white" />
				</g>
			))}
		</g>
	);
};

const Sack: React.FC<{x: number; y: number; w?: number; label?: string; open?: boolean; size?: number}> = ({x, y, w = 200, label, open, size}) => {
	const k = w / 200;
	return (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			<path d="M-70,-150 C-140,-90 -110,0 0,0 C110,0 140,-90 70,-150 C40,-165 -40,-165 -70,-150 Z" fill="#B07A45" stroke={INK} strokeWidth={8 / k} />
			{open ? null : <path d="M-50,-160 C-30,-200 30,-200 50,-160 M-40,-150 L40,-150" fill="none" stroke={INK} strokeWidth={8 / k} />}
			{label && (
				<text x={0} y={-50} textAnchor="middle" fontFamily={HAND} fontSize={size ?? 56} fill={INK}>
					{label}
				</text>
			)}
		</g>
	);
};

const SparkleStar: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-60 C6,-14 14,-6 60,0 C14,6 6,14 0,60 C-6,14 -14,6 -60,0 C-14,-6 -6,-14 0,-60 Z" fill="white" stroke={INK} strokeWidth={6} />
);

const CoinS: React.FC<{x: number; y: number; r?: number; dull?: boolean; rot?: number}> = ({x, y, r = 40, dull, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<circle r={r} fill={dull ? '#8C7D5E' : '#D8D8D8'} stroke={INK} strokeWidth={6} />
		<circle r={r * 0.66} fill="none" stroke={dull ? '#5E6B45' : '#9C9C9C'} strokeWidth={4} />
		{dull && (
			<>
				<circle cx={-r * 0.3} cy={r * 0.25} r={r * 0.12} fill="#5E8A4A" />
				<circle cx={r * 0.35} cy={-r * 0.2} r={r * 0.09} fill="#5E8A4A" />
			</>
		)}
	</g>
);

const Card: React.FC<{n: string; title: string}> = ({n, title}) => (
	<BG>
		<At x={800} y={480}>
			<Board w={1240} h={600}>
				<div style={{fontFamily: BIG, fontSize: 150, color: RED, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>{n}</div>
				<div style={{fontFamily: HAND, fontSize: 140, color: INK, marginTop: -10}}>{title}</div>
			</Board>
		</At>
		<Krog x={1640} y={1400} h={900} p={{right: 'point', shades: true, mouth: 'smirk', flip: true}} />
	</BG>
);

// ---------------- shots ----------------
export const SHOTS_B: Record<string, React.FC> = {
	// ===== P1: Emperor Roulette =====
	a01_1: () => <Card n="#1" title="emperor roulette" />,

	a01_2: () => {
		const [hx, hy] = kp(960, 1100, 900, 345, 276);
		return (
			<BG>
				<Layer>
					{Array.from({length: 12}).map((_, i) => {
						const a = (i * 30 * Math.PI) / 180;
						const b = ((i * 30 + 14) * Math.PI) / 180;
						return <path key={i} d={`M${hx},${hy} L${hx + 1600 * Math.cos(a)},${hy + 1600 * Math.sin(a)} L${hx + 1600 * Math.cos(b)},${hy + 1600 * Math.sin(b)} Z`} fill="#FBE7A1" />;
					})}
				</Layer>
				<Krog x={960} y={1100} h={900} p={{...EMP, sit: true, right: 'thumb', mouth: 'grin', brow: 'raised'}} />
			</BG>
		);
	},

	a01_3: () => (
		<BG>
			<Layer>
				<path d="M-40,600 L520,600 L520,660 L-40,660 Z" fill={RED} stroke={INK} strokeWidth={LW} />
				<circle cx={560} cy={630} r={56} fill={F.skin} stroke={INK} strokeWidth={LW} />
				<Dagger x={640} y={630} len={260} />
			</Layer>
			<Close x={1250} p={{...EMP, eyes: 'side', mouth: 'flat', brow: 'worried'}} />
			<At x={1640} y={560}><Sym kind="sweat" s={0.7} /></At>
			<T text="one small problem" x={960} y={110} />
		</BG>
	),

	a02_1: () => {
		const [tx, ty] = kp(1580, 965, 820, 620, 300, true);
		return (
			<BG>
				<Layer>
					<rect x={-40} y={965} width={1900} height={70} rx={35} fill="#9A958C" stroke={INK} strokeWidth={LW} />
					{[80, 300, 520, 740, 960, 1180, 1400, 1620].map((x) => (
						<circle key={x} cx={x} cy={1000} r={22} fill="#C9C9C9" stroke={INK} strokeWidth={5} />
					))}
					<path d="M60,880 h90 M40,830 h70" stroke={INK} strokeWidth={8} />
				</Layer>
				{[200, 420, 640, 860, 1080].map((x, i) => (
					<At key={x} x={x} y={968} anchor="bottom"><Roman kind="emperor" h={340} mouth="smile" /></At>
				))}
				<Krog x={1580} y={965} h={820} p={{...EMP, right: 'shrug', mouth: 'o', flip: true}} />
				<At x={tx - 40} y={ty - 40} rot={-10}>
					<div style={{background: '#FFE9A8', border: `7px solid ${INK}`, borderRadius: 10, padding: '4px 20px', fontFamily: BIG, fontSize: 64, color: RED}}>#26</div>
				</At>
				<T text="~26 emperors in ~50 years" />
			</BG>
		);
	},

	a02_2: () => (
		<BG>
			<Layer>
				{[340, 650, 960, 1270, 1580].map((x, i) => (
					<MiniCrown key={x} x={x} y={612 + (i % 2) * 6} w={80} rot={i % 2 ? 8 : -6} />
				))}
			</Layer>
			{[340, 650, 960, 1270, 1580].map((x) => (
				<At key={x} x={x} y={1010} anchor="bottom"><Tomb s={2.4} label="RIP" /></At>
			))}
			<Pop x={960} y={330}>
				<div style={{background: '#E9C98F', border: `9px solid ${INK}`, borderRadius: 14, padding: '6px 50px', fontFamily: HAND, fontSize: 120, color: INK}}>retired: 0</div>
			</Pop>
		</BG>
	),

	a03_1: () => (
		<BG>
			<Close x={1220} p={{...EMP, left: 'scratch', mouth: 'open', eyes: 'side', brow: 'worried'}} />
			<At x={1600} y={300}><Sym kind="steam" s={1.2} /></At>
			<Word text={'1, 2, 3...'} x={330} y={380} size={130} />
			<Word text={'26??'} x={330} y={600} size={190} color={RED} />
		</BG>
	),

	a04_1: () => (
		<BG>
			<Layer>
				<Balloon x={1380} y={330} c="#D9574A" to={[1520, 1000]} />
				<Balloon x={1580} y={250} c="#FFD23F" to={[1520, 1000]} />
				<Balloon x={1760} y={380} c="#7EC8E3" to={[1520, 1000]} />
			</Layer>
			<At x={1520} y={1040} anchor="bottom"><Rock s={0.9} /></At>
			<Med x={720} p={{...EMP, right: 'wave', mouth: 'grin', brow: 'raised'}} />
			<T text="day 1" x={300} y={160} size={110} />
		</BG>
	),

	a04_2: () => (
		<BG>
			{[1060, 1340, 1620].map((x) => (
				<At key={x} x={x} y={900} anchor="bottom"><Roman kind="guard" h={560} arm="down" mouth="smile" /></At>
			))}
			<Layer>
				{[1060, 1340, 1620].map((x) => {
					const k = 560 / 300;
					const ox = x - 100 * k;
					const oy = 900 - 560;
					return (
						<g key={x}>
							<Dagger x={ox + 160 * k} y={oy + 230 * k} len={170} rot={-60} />
							<Spark x={ox + 160 * k + 75} y={oy + 230 * k - 110} s={0.8} />
						</g>
					);
				})}
			</Layer>
			<BackKrog x={-180} y={450} s={1.1} />
		</BG>
	),

	a04_3: () => {
		const [cx, cy] = kp(820, 1720, 1520, 352, 40);
		return (
			<BG>
				<Close x={820} p={{...EMP, mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
				<Layer>
					<g transform={`translate(${cx} ${cy + 20}) rotate(8)`}>
						<path d="M-100,0 L0,-280 L100,0 Z" fill="#7EC8E3" stroke={INK} strokeWidth={LW} />
						<path d="M-62,-110 L62,-110 M-30,-200 L30,-200" stroke={RED} strokeWidth={22} />
						<path d="M-100,0 L0,-280 L100,0 Z" fill="none" stroke={INK} strokeWidth={LW} />
						<circle cx={0} cy={-290} r={26} fill="#FFD23F" stroke={INK} strokeWidth={6} />
					</g>
					{[[320, 260, RED], [480, 560, '#5DB04A'], [1500, 640, '#2D6CC0'], [1720, 260, '#FFD23F'], [250, 780, '#FFD23F'], [1650, 900, RED]].map(([x, y, c], i) => (
						<rect key={i} x={x as number} y={y as number} width={34} height={18} rx={4} fill={c as string} stroke={INK} strokeWidth={4} transform={`rotate(${i * 37} ${x} ${y})`} />
					))}
				</Layer>
				<T text="party?" x={1520} y={420} size={130} />
			</BG>
		);
	},

	a05_1: () => {
		const [bx, by] = kp(960, 1040, 640, 622, 300);
		return (
			<BG>
				<At x={330} y={1040} anchor="bottom"><Roman kind="guard" h={500} arm="stab" eyes="angry" mouth="smile" /></At>
				<At x={1650} y={1040} anchor="bottom"><Roman kind="guard" h={500} arm="stab" eyes="angry" mouth="smile" flip /></At>
				<Krog x={960} y={1040} h={640} p={{...EMP, right: 'shrug', mouth: 'open', eyes: 'wide', brow: 'raised'}} />
				<Layer>
					<Berries x={bx} y={by - 70} n={6} r={24} />
					<path d={`M${bx - 115},${by - 50} C${bx - 105},${by + 40} ${bx + 105},${by + 40} ${bx + 115},${by - 50} Z`} fill="#B07A45" stroke={INK} strokeWidth={LW} />
				</Layer>
				<Label text="berries" x={bx + 20} y={by - 200} size={70} />
			</BG>
		);
	},

	a06_1: () => (
		<BG>
			<At x={1400} y={560}>
				<Board w={860} h={440}>
					<div style={{fontFamily: HAND, fontSize: 96, color: INK, textAlign: 'center', lineHeight: 1.05}}>crisis of the<br />third century</div>
				</Board>
			</At>
			<Med x={480} p={{glasses: true, right: 'point', mouth: 'smirk', brow: 'raised'}} />
		</BG>
	),

	a06_2: () => {
		const [bx, by] = kp(1620, 1040, 560, 622, 300 + 56, true);
		return (
			<BG>
				<At x={440} y={1040} anchor="bottom"><Roman kind="general" h={560} arm="out" eyes="angry" mouth="scream" /></At>
				<At x={1000} y={1040} anchor="bottom"><Roman kind="general2" h={560} arm="out" eyes="angry" mouth="scream" flip /></At>
				<Layer>
					<MiniCrown x={720} y={828} w={150} />
					<path d="M560,700 l-40,-30 M560,760 l-60,0 M880,700 l40,-30 M880,760 l60,0" stroke={INK} strokeWidth={8} />
				</Layer>
				<At x={330} y={560}><Sym kind="vein" s={0.7} /></At>
				<At x={1110} y={560}><Sym kind="vein" s={0.7} /></At>
				<Krog x={1620} y={1040} h={560} p={{sit: true, right: 'shrug', mouth: 'smirk', eyes: 'side', flip: true}} />
				<Layer>
					<Berries x={bx} y={by - 22} n={3} r={18} />
				</Layer>
			</BG>
		);
	},

	a07_1: () => {
		return (
			<BG>
				<Krog x={430} y={1050} h={430} p={{right: 'thumb', mouth: 'grin', eyes: 'closed'}} />
				<Krog x={1490} y={1050} h={430} p={{right: 'thumb', mouth: 'grin', eyes: 'closed', flip: true}} />
				<Krog x={960} y={1050} h={620} p={{right: 'fistUp', left: 'fistUp', hold: 'bigRock', mouth: 'grin', brow: 'raised'}} />
				<T text="biggest rock = boss" x={960} y={110} />
			</BG>
		);
	},

	a07_2: () => {
		const rows = [[470, 7], [630, 7], [800, 6], [980, 6]] as const;
		const rocks: [number, number][] = [];
		rows.forEach(([y, n], r) => {
			for (let i = 0; i < n; i++) rocks.push([90 + (r % 2) * 70 + i * 140, y]);
		});
		return (
			<BG>
				{rocks.map(([x, y], i) => (
					<At key={i} x={x} y={y} anchor="bottom"><Rock s={0.9} /></At>
				))}
				<Layer>
					{rocks.map(([x, y], i) => (
						<MiniCrown key={i} x={x} y={y - 98} w={44} rot={(i % 3) * 6 - 6} />
					))}
				</Layer>
				<Med x={1530} p={{right: 'shrug', left: 'shrug', mouth: 'o', eyes: 'wide', brow: 'worried'}} />
				<T text="26 biggest rocks" x={560} y={120} />
			</BG>
		);
	},

	a08_1: () => (
		<BG>
			<Layer>
				<Gauge x={1610} y={800} w={540} v={0.07} label="stability" />
			</Layer>
			<Krog x={520} y={1500} h={1300} p={{...EMP, right: 'point', mouth: 'open', brow: 'angry'}} />
			<At x={860} y={420}><Sym kind="vein" s={0.8} /></At>
		</BG>
	),

	a08_2: () => (
		<BG>
			<Layer>
				{/* coat stand */}
				<rect x={455} y={360} width={30} height={680} rx={10} fill={F.club} stroke={INK} strokeWidth={LW} />
				<path d="M470,1040 L360,1060 M470,1040 L580,1060" stroke={INK} strokeWidth={14} />
				<path d="M470,400 C420,400 400,380 395,350 M470,400 C520,400 540,380 545,350" fill="none" stroke={INK} strokeWidth={12} />
				<circle cx={470} cy={350} r={24} fill={F.club} stroke={INK} strokeWidth={LW} />
				{/* toga draped on the left hook */}
				<path d="M380,350 C330,420 330,560 350,640 L420,630 C410,540 420,430 400,350 Z" fill="#7B3FA0" stroke={INK} strokeWidth={LW} />
				<path d="M370,420 L380,620" stroke={GOLD} strokeWidth={14} />
				{/* crown hanging on the right hook */}
				<MiniCrown x={565} y={385} w={130} rot={10} />
			</Layer>
			<Krog x={1380} y={1050} h={640} p={{mouth: 'smirk', eyes: 'closed', brow: 'raised', lean: 8}} />
			<At x={930} y={760}><Sym kind="motion" s={1.3} /></At>
			<T text="reign: 3 minutes" x={960} y={140} size={110} />
		</BG>
	),

	a09_1: () => (
		<BG>
			<div style={{position: 'absolute', inset: 0, transform: 'rotate(-11deg)', transformOrigin: '1300px 1060px'}}>
				<At x={960} y={1060} anchor="bottom"><Throne s={2.5} /></At>
				<Krog x={960} y={1060} h={880} p={{...EMP, sit: true, mouth: 'o', eyes: 'wide', brow: 'worried', left: 'shrug', right: 'shrug'}} />
			</div>
			<Layer>
				<path d="M520,1000 q-40,-50 -20,-110 M450,1020 q-40,-70 -10,-150 M1420,980 q40,-40 30,-100" fill="none" stroke={INK} strokeWidth={8} />
			</Layer>
			<At x={1450} y={420}><Sym kind="sweat" s={0.8} /></At>
			<T text="throne: ½ the problem" x={960} y={110} />
		</BG>
	),

	a09_2: () => (
		<BG>
			<Layer>
				<g transform="translate(1250 1070)">
					<path d="M-280,-420 C-400,-260 -360,0 0,0 C360,0 400,-260 280,-420 Z" fill="#B07A45" stroke={INK} strokeWidth={LW} />
					<ellipse cx={0} cy={-420} rx={290} ry={80} fill="#3A2618" stroke={INK} strokeWidth={LW} />
					{/* cobweb */}
					<g stroke="#EDEDED" strokeWidth={4} fill="none">
						<path d="M0,-420 L-240,-440 M0,-420 L-120,-480 M0,-420 L120,-482 M0,-420 L240,-445 M0,-420 L200,-380 M0,-420 L-200,-380 M0,-420 L0,-350" />
						<path d="M-80,-428 Q-40,-460 -40,-460 Q40,-470 40,-466 Q90,-440 80,-430 Q60,-400 68,-394 Q0,-370 0,-378 Q-70,-394 -66,-394 Z" />
						<path d="M-160,-434 Q-80,-475 -80,-470 Q80,-482 80,-478 Q170,-445 160,-436 Q140,-388 134,-388 Q0,-360 0,-360 Q-140,-388 -134,-388 Z" />
					</g>
					{/* spider on a thread */}
					<path d="M150,-470 L150,-300" stroke={INK} strokeWidth={4} />
					<g transform="translate(150 -280)" stroke={INK} strokeWidth={5}>
						<path d="M-14,-6 l-30,-18 M-14,4 l-34,0 M-14,12 l-28,18 M14,-6 l30,-18 M14,4 l34,0 M14,12 l28,18" />
						<ellipse rx={22} ry={26} fill={INK} />
						<circle cx={-7} cy={-6} r={5} fill="white" stroke="none" />
						<circle cx={7} cy={-6} r={5} fill="white" stroke="none" />
					</g>
					<text x={0} y={-130} textAnchor="middle" fontFamily={HAND} fontSize={110} fill={INK}>coins: 0</text>
				</g>
			</Layer>
			<BackKrog x={-260} y={420} s={1.1} tilt={12} />
		</BG>
	),

	// ===== P2: Fake Gold =====
	b01_1: () => <Card n="#2" title="fake gold" />,

	b01_2: () => (
		<BG>
			<Layer>
				{/* coin press */}
				<rect x={940} y={880} width={440} height={60} rx={8} fill={F.club} stroke={INK} strokeWidth={LW} />
				<path d="M980,940 V1060 M1340,940 V1060" stroke={INK} strokeWidth={22} />
				<rect x={975} y={420} width={50} height={460} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={1295} y={420} width={50} height={460} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={950} y={400} width={420} height={70} rx={10} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={1145} y={330} width={30} height={420} fill="#9C9C9C" stroke={INK} strokeWidth={6} />
				<path d="M1050,330 H1270" stroke={INK} strokeWidth={22} />
				<rect x={1070} y={740} width={180} height={50} rx={6} fill="#9C9C9C" stroke={INK} strokeWidth={LW} />
				<CoinS x={1160} y={850} r={34} />
				{/* coin mountain */}
				{Array.from({length: 21}).map((_, i) => {
					const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : i < 18 ? 3 : i < 20 ? 4 : 5;
					const start = [0, 6, 11, 15, 18, 20][row];
					const n = [6, 5, 4, 3, 2, 1][row];
					const j = i - start;
					return <CoinS key={i} x={1680 + (j - (n - 1) / 2) * 70} y={1020 - row * 62} r={38} />;
				})}
			</Layer>
			<Med x={480} p={{...EMP, right: 'point', mouth: 'grin', brow: 'raised'}} />
			<T text="more coins, less silver" x={1160} y={130} />
		</BG>
	),

	b01_3: () => {
		const [sx, sy] = kp(820, 1720, 1520, 374, 160);
		return (
			<BG>
				<Close x={820} p={{...EMP, shades: true, right: 'thumb', mouth: 'smirk', brow: 'raised'}} />
				<Layer>
					<SparkleStar x={sx + 40} y={sy - 10} s={0.9} />
				</Layer>
				<T text="big brain move" x={1450} y={300} size={110} />
			</BG>
		);
	},

	b02_1: () => {
		const [cx, cy] = kp(560, 1110, 860, 640, 296);
		return (
			<BG>
				<Med x={560} p={{glasses: true, right: 'shrug', hold: 'coin', mouth: 'smirk', brow: 'raised'}} />
				<Layer>
					<SparkleStar x={cx + 50} y={cy - 60} s={0.6} />
					<Gauge x={1460} y={600} w={620} v={0.93} label="silver" />
				</Layer>
				<T text="silver: ~90%" x={1460} y={150} size={110} />
			</BG>
		);
	},

	b02_2: () => {
		const [px, py] = kp(720, 1040, 700, 620, 300);
		return (
			<BG>
				<Krog x={720} y={1040} h={700} p={{...EMP, right: 'shrug', mouth: 'grin'}} />
				<Layer>
					{/* bucket tipped on the palm */}
					<g transform={`translate(${px + 50} ${py - 100}) rotate(45)`}>
						<path d="M-125,-110 C-60,-200 60,-200 125,-110" fill="none" stroke={INK} strokeWidth={10} />
						<path d="M-125,-110 L125,-110 L100,110 L-100,110 Z" fill="#C9C9C9" stroke={INK} strokeWidth={LW} />
						<ellipse cx={0} cy={-110} rx={125} ry={26} fill="#7E7A73" stroke={INK} strokeWidth={LW} />
						<text x={0} y={-14} textAnchor="middle" fontFamily={HAND} fontSize={64} fill={INK}>cheap</text>
						<text x={0} y={52} textAnchor="middle" fontFamily={HAND} fontSize={64} fill={INK}>metal</text>
					</g>
					{/* grey stream */}
					<path d={`M${px + 140},${py - 175} C${px + 270},${py - 190} ${px + 340},${py - 60} ${px + 340},${py + 140}`} fill="none" stroke={INK} strokeWidth={44} />
					<path d={`M${px + 140},${py - 175} C${px + 270},${py - 190} ${px + 340},${py - 60} ${px + 340},${py + 140}`} fill="none" stroke="#7E7A73" strokeWidth={28} />
					{/* melting pot */}
					<g transform={`translate(${px + 340} 1045)`}>
						<path d="M-120,-20 L-150,30 M120,-20 L150,30" stroke={INK} strokeWidth={14} />
						<path d="M-190,-210 C-200,-40 -110,0 0,0 C110,0 200,-40 190,-210 Z" fill="#3A3A3A" stroke={INK} strokeWidth={LW} />
						<ellipse cx={0} cy={-210} rx={200} ry={44} fill="#F28C28" stroke={INK} strokeWidth={LW} />
						<text x={0} y={-80} textAnchor="middle" fontFamily={HAND} fontSize={70} fill="white">coins</text>
					</g>
				</Layer>
				<T text="secret recipe" x={1150} y={130} />
			</BG>
		);
	},

	b02_3: () => {
		const [cx, cy] = kp(700, 1720, 1520, 640, 296);
		return (
			<BG>
				<Close x={700} p={{...EMP, right: 'shrug', hold: 'coin', eyes: 'squint', mouth: 'flat', brow: 'worried'}} />
				<Layer>
					<CoinS x={cx} y={cy} r={80} dull />
					<Gauge x={1500} y={430} w={640} v={0.04} label="silver: ~5%" />
				</Layer>
			</BG>
		);
	},

	b03_1: () => {
		const [mx, my] = kp(760, 1080, 900, 392, 292);
		return (
			<BG>
				<Krog x={760} y={1080} h={900} p={{...EMP, right: 'chin', eyes: 'squint', mouth: 'o', brow: 'worried'}} />
				<Layer>
					<g transform={`translate(${mx - 6} ${my + 4})`}>
						<circle r={54} fill="#D8D8D8" stroke={INK} strokeWidth={6} />
						<circle r={34} fill="none" stroke="#9C9C9C" strokeWidth={4} />
						<path d="M10,-53 a12,12 0 0 0 22,-2 a12,12 0 0 0 18,16 a12,12 0 0 0 4,24" fill={F.skin} stroke={INK} strokeWidth={5} />
					</g>
				</Layer>
				<Label text="taste: sad" x={1500} y={420} size={100} />
				<Layer>
					<g transform="translate(1500 580)">
						<circle r={60} fill="#FFD23F" stroke={INK} strokeWidth={LW} />
						<circle cx={-20} cy={-14} r={8} fill={INK} />
						<circle cx={20} cy={-14} r={8} fill={INK} />
						<path d="M-26,30 Q0,6 26,30" fill="none" stroke={INK} strokeWidth={7} />
					</g>
				</Layer>
			</BG>
		);
	},

	b03_2: () => (
		<BG>
			<Layer>
				<path d="M1310,0 V150 M1610,0 V150" stroke={INK} strokeWidth={6} />
				<rect x={1240} y={140} width={440} height={140} rx={12} fill="#E9C98F" stroke={INK} strokeWidth={LW} />
				<text x={1460} y={235} textAnchor="middle" fontFamily={BIG} fontSize={66} fill={RED}>NO REFUNDS</text>
			</Layer>
			<At x={1460} y={1060} anchor="bottom"><Roman kind="senator" h={620} mouth="smile" /></At>
			<Med x={540} p={{...EMP, right: 'shrug', hold: 'coin', mouth: 'open', brow: 'angry'}} />
			<At x={820} y={330}><Sym kind="vein" s={0.8} /></At>
		</BG>
	),

	b04_1: () => (
		<BG>
			<Layer>
				{[[200, 160], [470, 380], [290, 640], [600, 120], [140, 900], [1420, 140], [1700, 360], [1520, 620], [1780, 820], [1180, 90], [760, 300], [520, 860]].map(([x, y], i) => (
					<g key={i}>
						<path d={`M${x - 18},${y - 76} v-44 M${x + 18},${y - 76} v-32`} stroke={INK} strokeWidth={6} />
						<CoinS x={x} y={y} r={58} rot={i * 23} />
					</g>
				))}
			</Layer>
			<Close x={1000} p={{...EMP, eyes: 'squint', mouth: 'grin', brow: 'raised'}} />
		</BG>
	),

	b04_2: () => (
		<BG>
			<Layer>
				{/* calendar page */}
				<g transform="translate(560 300)">
					<rect x={-230} y={-140} width={460} height={290} rx={16} fill="white" stroke={INK} strokeWidth={LW} />
					<rect x={-230} y={-140} width={460} height={80} rx={16} fill={RED} stroke={INK} strokeWidth={LW} />
					<text x={0} y={-80} textAnchor="middle" fontFamily={BIG} fontSize={52} fill="white">ROME</text>
					<text x={0} y={80} textAnchor="middle" fontFamily={BIG} fontSize={88} fill={INK}>TUESDAY</text>
				</g>
				{/* bread + very long price tag */}
				<g transform="translate(600 760)">
					<path d="M-230,40 C-250,-80 230,-90 230,30 C230,80 -220,90 -230,40 Z" fill="#D39C5C" stroke={INK} strokeWidth={LW} />
					<path d="M-120,-30 l40,40 M-20,-40 l40,40 M80,-38 l40,40" stroke={INK} strokeWidth={7} />
					<path d="M200,40 C230,100 240,150 220,170" fill="none" stroke={INK} strokeWidth={5} />
					<g transform="translate(0 170) rotate(-3)">
						<rect x={-330} y={0} width={620} height={110} rx={14} fill="white" stroke={INK} strokeWidth={LW} />
						<circle cx={262} cy={55} r={12} fill="none" stroke={INK} strokeWidth={5} />
						<text x={-30} y={78} textAnchor="middle" fontFamily={HAND} fontSize={74} fill={INK}>1,000,000 coins</text>
					</g>
				</g>
			</Layer>
			<Med x={1460} p={{...EMP, mouth: 'o', eyes: 'wide', brow: 'raised', flip: true}} />
		</BG>
	),

	b05_1: () => {
		const [bx, by] = kp(1700, 1060, 600, 622, 300, true);
		return (
			<BG>
				<At x={440} y={1040} anchor="bottom"><Roman kind="senator" h={560} arm="out" mouth="smile" /></At>
				<At x={1080} y={1040} anchor="bottom"><Roman kind="historian" h={560} arm="out" mouth="smile" flip /></At>
				<Layer>
					{/* chicken in left hand */}
					<g transform="translate(650 800)">
						<ellipse cx={0} cy={0} rx={62} ry={48} fill="white" stroke={INK} strokeWidth={LW} />
						<circle cx={50} cy={-46} r={30} fill="white" stroke={INK} strokeWidth={LW} />
						<path d="M40,-78 q8,-22 18,0 q8,-20 16,4" fill={RED} stroke={INK} strokeWidth={5} />
						<path d="M78,-46 l26,8 l-24,8 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />
						<circle cx={56} cy={-52} r={5} fill={INK} />
						<path d="M-20,46 v30 M20,46 v30" stroke={INK} strokeWidth={6} />
					</g>
					{/* wine jug in right hand */}
					<g transform="translate(870 800)">
						<path d="M-40,-90 L40,-90 L36,-60 C90,-30 80,70 0,90 C-80,70 -90,-30 -36,-60 Z" fill="#D9734A" stroke={INK} strokeWidth={LW} />
						<path d="M36,-70 C80,-80 80,-20 50,-20" fill="none" stroke={INK} strokeWidth={LW} />
					</g>
					{/* swap arrows */}
					<path d="M620,640 C680,520 840,520 900,620" fill="none" stroke={INK} strokeWidth={9} />
					<path d="M870,590 L904,628 L912,580" fill="none" stroke={INK} strokeWidth={9} />
					<path d="M900,950 C840,1040 680,1040 620,960" fill="none" stroke={INK} strokeWidth={9} />
					<path d="M650,990 L618,956 L608,1002" fill="none" stroke={INK} strokeWidth={9} />
				</Layer>
				<Krog x={1700} y={1060} h={600} p={{right: 'shrug', mouth: 'smirk', eyes: 'side', flip: true}} />
				<Layer>
					<Berries x={bx} y={by - 20} n={1} r={22} />
				</Layer>
				<T text="barter" x={760} y={150} size={120} />
			</BG>
		);
	},

	b05_2: () => (
		<BG>
			<Layer>
				<rect x={1235} y={700} width={36} height={360} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={1030} y={450} width={450} height={290} rx={14} fill="#E9C98F" stroke={INK} strokeWidth={LW} />
				<text x={1255} y={575} textAnchor="middle" fontFamily={HAND} fontSize={92} fill={INK}>price</text>
				<text x={1255} y={670} textAnchor="middle" fontFamily={HAND} fontSize={92} fill={INK}>limit</text>
			</Layer>
			<At x={1400} y={430} rot={-12}><Stamp text="LAW" size={64} /></At>
			<At x={1730} y={1060} anchor="bottom"><Roman kind="senator" h={520} mouth="o" eyes="dot" /></At>
			<Word text="♪" x={1640} y={420} size={100} />
			<Word text="♪" x={1830} y={380} size={80} />
			<Med x={500} p={{...EMP, right: 'point', mouth: 'grin', brow: 'raised'}} />
			<T text="301 AD" x={1000} y={130} size={110} />
		</BG>
	),

	b05_3: () => (
		<BG>
			<Close x={960} p={{costume: 'emperor', eyes: 'side', mouth: 'flat', brow: 'worried', lean: 4}} />
			<At x={1010} y={470} rot={14}>
				<div style={{position: 'relative', background: '#E9C98F', border: `8px solid ${INK}`, borderRadius: 12, padding: '10px 40px', fontFamily: HAND, fontSize: 84, color: INK}}>
					price limit
					<div style={{position: 'absolute', left: -30, top: -14, width: 90, height: 30, background: '#D8D8D8', border: `4px solid ${INK}`, transform: 'rotate(-30deg)'}} />
					<div style={{position: 'absolute', right: -30, top: -14, width: 90, height: 30, background: '#D8D8D8', border: `4px solid ${INK}`, transform: 'rotate(30deg)'}} />
				</div>
			</At>
			<At x={1430} y={640}><Sym kind="sweat" s={0.7} /></At>
			<T text="mostly did not work." x={960} y={120} />
		</BG>
	),

	b06_1: () => {
		const [px, py] = kp(860, 1110, 860, 622, 300);
		return (
			<BG>
				<Layer>
					<Sack x={270} y={1110} w={360} label="berries" size={60} />
					<Berries x={270} y={835} n={3} r={22} />
				</Layer>
				<Med x={860} p={{right: 'shrug', mouth: 'open', eyes: 'normal', brow: 'raised'}} />
				<Layer>
					<Berries x={px} y={py - 22} n={3} r={20} />
				</Layer>
				<Word text="1... 2... 3!" x={1500} y={420} size={110} />
			</BG>
		);
	},

	b06_2: () => {
		const [px, py] = kp(480, 1080, 820, 622, 300);
		return (
			<BG>
				<Krog x={480} y={1080} h={820} p={{right: 'shrug', mouth: 'open', brow: 'raised'}} />
				<svg width={900} height={760} viewBox="0 0 900 760" style={{position: 'absolute', left: 1000, top: 300, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
					{[340, 460, 640, 760].map((x) => (
						<rect key={x} x={x - 45} y={480} width={90} height={280} rx={30} fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
					))}
					<ellipse cx={560} cy={380} rx={330} ry={250} fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
					<path d="M220,180 C200,80 330,40 380,120" fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
					{/* trunk reaching for the bag */}
					<path d="M180,380 C120,450 40,420 -30,340" fill="none" stroke={INK} strokeWidth={80} />
					<path d="M180,380 C120,450 40,420 -30,340" fill="none" stroke="#8B5A2B" strokeWidth={62} />
					<circle cx={250} cy={300} r={165} fill="#8B5A2B" stroke={INK} strokeWidth={LW} />
					<path d="M130,370 C120,380 80,380 70,375" fill="none" stroke="#8B5A2B" strokeWidth={40} />
					<ellipse cx={360} cy={310} rx={80} ry={115} fill="#6E4420" stroke={INK} strokeWidth={LW} />
					<path d="M175,410 C150,480 80,500 40,470 C90,470 130,450 150,400 Z" fill="white" stroke={INK} strokeWidth={6} />
					<path d="M170,240 Q195,215 220,240" fill="none" stroke={INK} strokeWidth={8} />
					<path d="M200,330 Q235,360 270,330" fill="none" stroke={INK} strokeWidth={7} />
					{/* tie */}
					<path d="M300,450 L340,450 L330,475 Z" fill={RED} stroke={INK} strokeWidth={5} />
					<path d="M318,472 L292,600 L322,640 L346,598 L332,472 Z" fill={RED} stroke={INK} strokeWidth={6} />
					{/* name tag */}
					<rect x={480} y={300} width={300} height={110} rx={10} fill="white" stroke={INK} strokeWidth={6} />
					<text x={630} y={375} textAnchor="middle" fontFamily={HAND} fontSize={66} fill={INK}>LANDLORD</text>
				</svg>
				<Layer>
					<Sack x={px + 40} y={py + 10} w={150} label="7" size={80} />
				</Layer>
				<At x={1150} y={300}><Sym kind="hearts" s={0.9} /></At>
				<T text="rent: 7 berries" x={960} y={110} />
			</BG>
		);
	},

	b07_1: () => {
		const [lx, ly] = kp(960, 1050, 820, 215, 500);
		const [rx, ry] = kp(960, 1050, 820, 420, 500);
		return (
			<BG>
				<Krog x={960} y={1050} h={820} p={{...EMP, right: 'shrug', left: 'shrug', mouth: 'frown', brow: 'worried'}} />
				<Layer>
					{[[lx, ly], [rx, ry]].map(([x, y], i) => (
						<path key={i} d={`M${x - 65},${y - 10} L${x + 65},${y - 10} C${x + 70},${y + 80} ${x + 24},${y + 120} ${x},${y + 120} C${x - 24},${y + 120} ${x - 70},${y + 80} ${x - 65},${y - 10} Z`} fill="white" stroke={INK} strokeWidth={LW} />
					))}
					{/* moth */}
					<g transform="translate(1520 420)">
						<path d="M0,0 C-60,-70 -100,-10 -50,20 C-80,50 -30,70 0,10 C30,70 80,50 50,20 C100,-10 60,-70 0,0 Z" fill="#C9C1B0" stroke={INK} strokeWidth={6} />
						<ellipse rx={10} ry={30} fill="#7E7A73" stroke={INK} strokeWidth={5} />
					</g>
					<path d="M1420,470 q-30,20 -60,0 M1380,520 q-30,20 -60,0" fill="none" stroke={INK} strokeWidth={6} strokeDasharray="4 18" />
				</Layer>
				<T text="money: ½ the problem" x={960} y={110} />
			</BG>
		);
	},

	b07_2: () => (
		<BG>
			<Layer>
				<rect x={925} y={400} width={70} height={420} fill="#D9D9D9" stroke={INK} strokeWidth={LW} />
				<path d="M960,420 V800" stroke="#B0B0B0" strokeWidth={10} />
				<rect x={820} y={370} width={280} height={44} rx={12} fill="#8A4F27" stroke={INK} strokeWidth={LW} />
				<rect x={935} y={250} width={50} height={124} rx={10} fill="#8A4F27" stroke={INK} strokeWidth={LW} />
				<circle cx={960} cy={240} r={32} fill={GOLD} stroke={INK} strokeWidth={LW} />
			</Layer>
			<At x={960} y={1100} anchor="bottom"><Rock s={4} /></At>
			<Word text="?" x={1180} y={300} size={260} color={RED} />
			<T text="who holds the sword?" />
		</BG>
	),
};
// silence unused-import lint in some builds
export const _B_unused = [Arrow, Coin];
