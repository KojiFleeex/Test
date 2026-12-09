import React from 'react';

// Krog the caveman. Hunched, heavy, gorilla-armed, 3/4 view facing right.
// Cel-shaded flat 2D with thick ink outlines. viewBox 0 0 560 620, feet at y≈600.
// Use `flip` to face left.

export const K = {
	ink: '#1d1611',
	skin: '#E9A870',
	skinShade: '#C9824F',
	skinDeep: '#A9663A',
	pelt: '#EBC44E',
	peltShade: '#CFA233',
	spot: '#7E4E1E',
	boot: '#8C5A2E',
	bootShade: '#6E4220',
	hair: '#3B2416',
	club: '#9A5E2E',
	clubShade: '#74431E',
	bg: '#F8F4D6',
};

const SW = 7;
type Pt = [number, number];

export type KArm = 'hang' | 'club' | 'scratch' | 'point' | 'thumb' | 'shrug' | 'fist' | 'wave';
export type KMouth = 'flat' | 'grin' | 'open' | 'frown' | 'smirk';
export type KEyes = 'normal' | 'wide' | 'squint' | 'closed' | 'up';
export type KrogProps = {
	arm?: KArm; // near arm (the big one in front)
	farArm?: 'hang' | 'shrug' | 'fist';
	mouth?: KMouth;
	eyes?: KEyes;
	brow?: 'normal' | 'angry' | 'worried' | 'raised';
	shades?: boolean;
	glasses?: boolean;
	flip?: boolean;
	bob?: number; // 0..1 idle breathing phase
	blink?: number; // 0..1
};

const uid = (() => {
	let n = 0;
	return () => `k${++n}`;
})();

/** Filled shape with cel shading (light area shifted up-right, shadow below-left) and ink outline. */
const Part: React.FC<{d: string; base: string; shade: string; shift?: Pt; sw?: number}> = ({d, base, shade, shift = [10, -10], sw = SW}) => {
	const id = React.useMemo(uid, []);
	return (
		<g>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={shade} />
			<g clipPath={`url(#${id})`}>
				<path d={d} fill={base} transform={`translate(${shift[0]} ${shift[1]})`} />
			</g>
			<path d={d} fill="none" stroke={K.ink} strokeWidth={sw} strokeLinejoin="round" />
		</g>
	);
};

// tapered limb as a hull of circles along a polyline: radii per point
const hull = (pts: Pt[], rs: number[]): string => {
	let d = '';
	for (let i = 0; i < pts.length - 1; i++) {
		const [x1, y1] = pts[i];
		const [x2, y2] = pts[i + 1];
		const dx = x2 - x1;
		const dy = y2 - y1;
		const L = Math.hypot(dx, dy) || 1;
		const nx = -dy / L;
		const ny = dx / L;
		const a = rs[i];
		const b = rs[i + 1];
		d += `M${x1 + nx * a},${y1 + ny * a} L${x2 + nx * b},${y2 + ny * b} L${x2 - nx * b},${y2 - ny * b} L${x1 - nx * a},${y1 - ny * a} Z `;
	}
	pts.forEach(([x, y], i) => {
		const r = rs[i];
		d += `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z `;
	});
	return d;
};

const Limb: React.FC<{pts: Pt[]; rs: number[]; base?: string; shade?: string}> = ({pts, rs, base = K.skin, shade = K.skinShade}) => {
	const d = hull(pts, rs);
	const inner = hull(
		pts.map(([x, y]) => [x + 5, y - 6] as Pt),
		rs.map((r) => r * 0.72),
	);
	return (
		<g>
			<path d={d} fill={K.ink} stroke={K.ink} strokeWidth={SW * 2} strokeLinejoin="round" />
			<path d={d} fill={shade} />
			<path d={inner} fill={base} />
		</g>
	);
};

const Fist: React.FC<{at: Pt; r?: number; kind?: 'fist' | 'point' | 'thumb' | 'open'}> = ({at, r = 44, kind = 'fist'}) => {
	const [x, y] = at;
	return (
		<g>
			{kind === 'point' && <Limb pts={[[x + 10, y - 6], [x + 62, y - 14]]} rs={[13, 11]} />}
			{kind === 'thumb' && <Limb pts={[[x - 4, y - 12], [x - 6, y - 60]]} rs={[14, 12]} />}
			{kind === 'open' && (
				<>
					<Limb pts={[[x - 10, y], [x - 30, y - 46]]} rs={[11, 10]} />
					<Limb pts={[[x, y], [x + 2, y - 52]]} rs={[11, 10]} />
					<Limb pts={[[x + 10, y], [x + 32, y - 44]]} rs={[11, 10]} />
				</>
			)}
			<Part d={`M${x - r},${y} a${r},${r * 0.9} 0 1,0 ${2 * r},0 a${r},${r * 0.9} 0 1,0 ${-2 * r},0 Z`} base={K.skin} shade={K.skinShade} shift={[6, -7]} />
			{kind === 'fist' && (
				<path d={`M${x + r * 0.2},${y - r * 0.55} v${r * 0.5} M${x + r * 0.55},${y - r * 0.35} v${r * 0.45}`} stroke={K.ink} strokeWidth={4} strokeLinecap="round" />
			)}
		</g>
	);
};

const Club: React.FC<{from: Pt; to: Pt}> = ({from, to}) => {
	// from = grip (thin end), to = heavy end
	const [x1, y1] = from;
	const [x2, y2] = to;
	const d = hull([[x1, y1], [(x1 * 0.45 + x2 * 0.55), (y1 * 0.45 + y2 * 0.55)], [x2, y2]], [13, 20, 34]);
	const inner = hull([[x1 + 4, y1 - 5], [(x1 * 0.45 + x2 * 0.55) + 4, (y1 * 0.45 + y2 * 0.55) - 5], [x2 + 4, y2 - 5]], [8, 13, 24]);
	return (
		<g>
			<path d={d} fill={K.ink} stroke={K.ink} strokeWidth={SW * 2} strokeLinejoin="round" />
			<path d={d} fill={K.clubShade} />
			<path d={inner} fill={K.club} />
			<circle cx={x2 - 8} cy={y2 + 6} r={4} fill={K.clubShade} />
			<circle cx={x2 + 10} cy={y2 - 8} r={3} fill={K.clubShade} />
		</g>
	);
};

const SHOULDER: Pt = [330, 300];
const FAR_SHOULDER: Pt = [206, 226];

const nearArm = (a: KArm): {pts: Pt[]; rs: number[]; fist: React.ReactNode; club?: React.ReactNode; overHead?: boolean} => {
	const rs = [50, 34, 60]; // shoulder bulk, elbow, huge forearm
	switch (a) {
		case 'club':
			return {
				pts: [SHOULDER, [432, 414], [372, 336]],
				rs,
				fist: <Fist at={[372, 336]} />,
				club: <Club from={[384, 352]} to={[232, 138]} />,
			};
		case 'scratch':
			return {pts: [SHOULDER, [290, 168], [384, 138]], rs, fist: <Fist at={[386, 138]} />, overHead: true};
		case 'point':
			return {pts: [SHOULDER, [430, 424], [544, 404]], rs, fist: <Fist at={[544, 404]} kind="point" />};
		case 'thumb':
			return {pts: [SHOULDER, [438, 460], [540, 424]], rs, fist: <Fist at={[540, 424]} kind="thumb" />};
		case 'shrug':
			return {pts: [SHOULDER, [448, 452], [570, 416]], rs, fist: <Fist at={[570, 416]} kind="open" />};
		case 'wave':
			return {pts: [SHOULDER, [484, 344], [584, 196]], rs, fist: <Fist at={[584, 196]} kind="open" />};
		case 'fist':
			return {pts: [SHOULDER, [470, 392], [596, 344]], rs, fist: <Fist at={[596, 344]} />};
		case 'hang':
		default:
			return {pts: [SHOULDER, [370, 404], [388, 494]], rs, fist: <Fist at={[392, 512]} r={46} />};
	}
};

const farArm = (a: 'hang' | 'shrug' | 'fist'): {pts: Pt[]; fist: React.ReactNode} => {
	switch (a) {
		case 'shrug':
			return {pts: [FAR_SHOULDER, [140, 300], [110, 228]], fist: <Fist at={[110, 228]} kind="open" r={32} />};
		case 'fist':
			return {pts: [FAR_SHOULDER, [138, 260], [140, 180]], fist: <Fist at={[140, 180]} r={32} />};
		case 'hang':
		default:
			return {pts: [FAR_SHOULDER, [168, 336], [176, 432]], fist: <Fist at={[176, 448]} r={36} />};
	}
};

const Head: React.FC<Required<Pick<KrogProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>>> = ({mouth, eyes, brow, shades, glasses, blink}) => {
	const browTilt = brow === 'angry' ? 8 : brow === 'worried' ? -8 : brow === 'raised' ? -4 : 0;
	const browLift = brow === 'raised' ? -10 : 0;
	const eye: Pt = [436, 186];
	const er = eyes === 'wide' ? 13 : 10;
	const lid = Math.max(blink, eyes === 'closed' ? 1 : 0);
	const pupil: Pt = eyes === 'up' ? [1, -5] : [3, 1];
	const mouths: Record<KMouth, React.ReactNode> = {
		flat: <path d="M418,246 Q444,252 470,242" stroke={K.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
		frown: <path d="M420,252 Q446,236 470,250" stroke={K.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
		smirk: <path d="M418,248 Q446,250 474,232" stroke={K.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
		grin: (
			<g>
				<path d="M408,236 Q444,282 480,232 Z" fill="#fff" stroke={K.ink} strokeWidth={6} strokeLinejoin="round" />
				<path d="M424,240 V256 M444,242 V262 M462,238 V254" stroke={K.ink} strokeWidth={3.5} />
			</g>
		),
		open: <path d="M428,236 Q450,228 466,238 Q470,266 448,270 Q426,266 428,236 Z" fill="#5b1f1a" stroke={K.ink} strokeWidth={6} strokeLinejoin="round" />,
	};
	return (
		<g>
			{/* ear */}
			<Part d="M346,186 q-22,6 -18,30 q6,22 30,14 Z" base={K.skin} shade={K.skinShade} />
			{/* skull + heavy jaw */}
			<Part
				d="M350,204 C342,140 376,104 418,104 C458,104 482,132 484,170 C486,196 496,214 490,238 C484,272 452,290 420,288 C380,286 356,252 350,204 Z"
				base={K.skin}
				shade={K.skinShade}
				shift={[10, -10]}
			/>
			{/* stubble on jaw */}
			{[[392, 262], [404, 274], [420, 280], [438, 280], [456, 276], [474, 266], [384, 246], [486, 250]].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={3} fill={K.skinDeep} />
			))}
			{/* tuft of hair on top-back */}
			<path
				d="M366,140 L358,112 L378,122 L382,94 L398,114 L410,88 L420,110 L436,92 L436,118 Q410,108 366,140 Z"
				fill={K.hair}
				stroke={K.ink}
				strokeWidth={SW - 1}
				strokeLinejoin="round"
			/>
			{/* eye */}
			<g>
				<ellipse cx={eye[0]} cy={eye[1]} rx={er} ry={er * 1.05} fill="#fff" stroke={K.ink} strokeWidth={5} />
				{eyes === 'squint' ? (
					<path d={`M${eye[0] - 9},${eye[1]} h18`} stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
				) : (
					<circle cx={eye[0] + pupil[0]} cy={eye[1] + pupil[1]} r={5} fill={K.ink} />
				)}
				{lid > 0 && (
					<rect x={eye[0] - er - 2} y={eye[1] - er - 2} width={2 * er + 4} height={(2 * er + 4) * lid} fill={K.skinShade} stroke={K.ink} strokeWidth={4} />
				)}
			</g>
			{/* brow ridge (protruding) */}
			<g transform={`translate(0 ${browLift}) rotate(${browTilt} 440 166)`}>
				<Part d="M386,170 C398,148 446,142 486,152 C494,160 490,172 480,174 C450,170 420,172 392,182 Z" base={K.skinShade} shade={K.skinDeep} shift={[6, -6]} sw={6} />
				<path d="M400,160 C424,150 456,148 478,154" stroke={K.hair} strokeWidth={9} fill="none" strokeLinecap="round" />
			</g>
			{/* big nose */}
			<Part d="M462,190 C480,182 504,192 504,212 C504,230 484,234 468,228 C456,222 452,198 462,190 Z" base={K.skin} shade={K.skinShade} shift={[5, -6]} sw={6} />
			<path d="M480,222 q8,4 14,-2" stroke={K.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
			{mouths[mouth]}
			{/* underbite tooth (skip when grinning) */}
			{mouth !== 'grin' && mouth !== 'open' && <path d="M452,246 l3,-13 l6,12 Z" fill="#fff" stroke={K.ink} strokeWidth={3.5} strokeLinejoin="round" />}
			{shades && (
				<g>
					<path d="M404,172 H486 V186 Q482,206 456,206 Q426,206 412,194 Z" fill={K.ink} />
					<path d="M372,182 L410,176" stroke={K.ink} strokeWidth={6} />
					<path d="M430,182 h20" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
				</g>
			)}
			{glasses && (
				<g fill="none" stroke={K.ink} strokeWidth={5}>
					<circle cx={eye[0]} cy={eye[1]} r={20} />
					<path d="M416,184 L372,180" />
				</g>
			)}
		</g>
	);
};

export const Krog: React.FC<KrogProps> = ({
	arm = 'hang',
	farArm: far = 'hang',
	mouth = 'flat',
	eyes = 'normal',
	brow = 'normal',
	shades = false,
	glasses = false,
	flip = false,
	bob = 0,
	blink = 0,
}) => {
	const A = nearArm(arm);
	const F = farArm(far);
	const breathe = Math.sin(bob * Math.PI * 2) * 5;
	const peltSpots: Pt[] = [
		[190, 380], [232, 352], [276, 300], [258, 410], [306, 372], [214, 430], [338, 420], [176, 420], [300, 438],
	];
	return (
		<svg viewBox="0 0 640 620" width="100%" height="100%" style={{overflow: 'visible'}}>
			<g transform={flip ? 'translate(640 0) scale(-1 1)' : undefined}>
				{/* legs + boots */}
				<Limb pts={[[230, 430], [222, 506], [230, 552]]} rs={[44, 36, 32]} base={K.skinShade} shade={K.skinDeep} />
				<Limb pts={[[304, 432], [330, 506], [322, 552]]} rs={[46, 38, 34]} />
				<Part d="M184,540 C186,520 266,516 270,540 C276,566 270,592 250,596 L180,596 C164,594 166,560 184,540 Z" base={K.boot} shade={K.bootShade} />
				<Part d="M282,540 C286,518 366,516 372,542 C396,556 404,586 380,598 L282,598 C266,594 270,560 282,540 Z" base={K.boot} shade={K.bootShade} />
				<path d="M192,556 L262,552 M290,558 L364,556" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />

				<g transform={`translate(0 ${breathe})`}>
					{/* far arm, behind body */}
					<Limb pts={F.pts} rs={[34, 32, 40]} base={K.skinShade} shade={K.skinDeep} />
					{F.fist}
					{/* club behind head when resting on shoulder */}
					{A.club}
					{/* hunched torso */}
					<Part
						d="M138,312 C124,206 186,142 268,136 C342,130 392,172 398,236 C404,306 386,384 352,432 C300,466 210,464 168,440 C146,410 142,364 138,312 Z"
						base={K.skin}
						shade={K.skinShade}
						shift={[14, -14]}
					/>
					{/* back muscle line */}
					<path d="M200,190 C228,170 270,168 300,180" stroke={K.skinDeep} strokeWidth={5} fill="none" strokeLinecap="round" />
					{/* pelt tunic, over far shoulder, jagged hem */}
					<Part
						d="M146,336 C180,300 220,250 244,150 L290,154 C300,250 350,320 380,392 L366,452 L340,436 L318,464 L292,442 L266,468 L240,446 L214,468 L188,446 L164,456 L150,420 Z"
						base={K.pelt}
						shade={K.peltShade}
						shift={[10, -10]}
					/>
					{peltSpots.map(([x, y], i) => (
						<ellipse key={i} cx={x} cy={y} rx={12} ry={8} fill={K.spot} transform={`rotate(${i * 41} ${x} ${y})`} />
					))}
					<g transform="translate(456 234) scale(1.12) translate(-420 -200)">
						<Head mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} />
					</g>
					{/* near (big) arm */}
					<Limb pts={A.pts} rs={A.rs} />
					{A.fist}
				</g>
			</g>
		</svg>
	);
};
