import React from 'react';

// Ugg the caveman. Flat 2D, thick black outlines, built from simple shapes so every
// pose stays on-model. viewBox 0 0 400 600, feet at y≈590.

export const C = {
	ink: '#1b1b1b',
	skin: '#D7A27A',
	skinDark: '#BF8660',
	hair: '#3A2417',
	pelt: '#E8963A',
	spot: '#7A4A1C',
	rock: '#9A9690',
	rockDark: '#7C7872',
	bg: '#F8F4D6',
};

const SW = 7; // outline width

type Pt = [number, number];
export type Arm = 'down' | 'scratch' | 'point' | 'thumb' | 'shrug' | 'rock' | 'wave' | 'fist';
export type Mouth = 'flat' | 'smile' | 'grin' | 'open' | 'frown' | 'smirk';
export type Eyes = 'normal' | 'wide' | 'side' | 'up' | 'squint' | 'closed';

export type UggProps = {
	left?: Arm;
	right?: Arm;
	mouth?: Mouth;
	eyes?: Eyes;
	brow?: 'normal' | 'angry' | 'worried' | 'raised';
	shades?: boolean;
	glasses?: boolean;
	/** 0..1 breathing/bob phase for idle motion */
	bob?: number;
	/** blink 0..1 */
	blink?: number;
};

// Thick outlined tube along points: black wide stroke under skin stroke.
const Limb: React.FC<{pts: Pt[]; w?: number; fill?: string}> = ({pts, w = 48, fill = C.skin}) => {
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
	return (
		<g>
			<path d={d} stroke={C.ink} strokeWidth={w + SW * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		</g>
	);
};

const Hand: React.FC<{at: Pt; kind?: 'fist' | 'point' | 'thumb' | 'open'; dir?: 1 | -1}> = ({at, kind = 'fist', dir = 1}) => {
	const [x, y] = at;
	return (
		<g>
			{kind === 'point' && <Limb pts={[[x, y], [x + 40 * dir, y - 6]]} w={13} />}
			{kind === 'thumb' && <Limb pts={[[x - 4 * dir, y - 8], [x - 6 * dir, y - 44]]} w={14} />}
			{kind === 'open' && (
				<>
					<Limb pts={[[x, y], [x - 14 * dir, y - 34]]} w={11} />
					<Limb pts={[[x, y], [x + 2 * dir, y - 38]]} w={11} />
					<Limb pts={[[x, y], [x + 18 * dir, y - 32]]} w={11} />
				</>
			)}
			<circle cx={x} cy={y} r={30} fill={C.skin} stroke={C.ink} strokeWidth={SW} />
		</g>
	);
};

const Rock: React.FC<{at: Pt}> = ({at: [x, y]}) => (
	<g>
		<path
			d={`M${x - 42},${y + 8} Q${x - 46},${y - 30} ${x - 8},${y - 38} Q${x + 34},${y - 44} ${x + 44},${y - 6} Q${x + 50},${y + 30} ${x + 6},${y + 34} Q${x - 36},${y + 38} ${x - 42},${y + 8} Z`}
			fill={C.rock}
			stroke={C.ink}
			strokeWidth={SW}
			strokeLinejoin="round"
		/>
		<path d={`M${x - 16},${y - 18} q12,-6 22,2 M${x + 14},${y + 12} q10,-2 16,-10`} stroke={C.rockDark} strokeWidth={5} fill="none" strokeLinecap="round" />
	</g>
);

// arm geometry; side = -1 for Ugg's right (viewer left), +1 for Ugg's left (viewer right)
const armFor = (a: Arm, side: 1 | -1): {pts: Pt[]; hand: React.ReactNode; front?: boolean} => {
	const sx = 200 + side * 112; // shoulder x
	const sy = 305;
	const X = (dx: number) => 200 + side * dx;
	switch (a) {
		case 'scratch':
			return {pts: [[sx, sy], [X(150), 225], [X(66), 112]], hand: <Hand at={[X(66), 112]} kind="fist" dir={side} />, front: true};
		case 'point':
			return {pts: [[sx, sy], [X(160), 300], [X(205), 270]], hand: <Hand at={[X(205), 270]} kind="point" dir={side} />};
		case 'thumb':
			return {pts: [[sx, sy], [X(160), 345], [X(162), 268]], hand: <Hand at={[X(162), 268]} kind="thumb" dir={side} />};
		case 'shrug':
			return {pts: [[sx, sy], [X(160), 345], [X(178), 282]], hand: <Hand at={[X(178), 282]} kind="open" dir={side} />};
		case 'wave':
			return {pts: [[sx, sy], [X(170), 250], [X(178), 168]], hand: <Hand at={[X(178), 168]} kind="open" dir={side} />};
		case 'fist':
			return {pts: [[sx, sy], [X(170), 255], [X(150), 185]], hand: <Hand at={[X(150), 185]} kind="fist" dir={side} />};
		case 'rock':
			return {
				pts: [[sx, sy], [X(138), 390], [X(140), 452]],
				hand: (
					<g>
						<Rock at={[X(150), 470]} />
						<Hand at={[X(140), 452]} kind="fist" dir={side} />
					</g>
				),
			};
		case 'down':
		default:
			return {pts: [[sx, sy], [X(128), 392], [X(120), 458]], hand: <Hand at={[X(120), 458]} kind="fist" dir={side} />};
	}
};

const Face: React.FC<Required<Pick<UggProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>>> = ({mouth, eyes, brow, shades, glasses, blink}) => {
	const eyeY = 158;
	const ex = [176, 224];
	const pupil: Pt = eyes === 'side' ? [7, 2] : eyes === 'up' ? [0, -8] : [0, 2];
	const lid = Math.max(blink, eyes === 'closed' ? 1 : 0);
	const r = eyes === 'wide' ? 21 : 17;
	const browPath =
		brow === 'angry'
			? 'M146,124 L196,142 M204,142 L254,124'
			: brow === 'worried'
				? 'M148,138 L196,124 M204,124 L252,138'
				: brow === 'raised'
					? 'M148,124 Q174,108 198,124 M204,132 Q228,124 252,132'
					: 'M146,132 Q200,116 254,132';
	const mouthPath: Record<Mouth, string> = {
		flat: 'M178,232 Q200,236 222,232',
		smile: 'M172,224 Q200,250 228,224',
		grin: 'M168,220 Q200,262 232,220 Z',
		open: 'M186,226 Q200,216 214,226 Q218,248 200,250 Q182,248 186,226 Z',
		frown: 'M176,240 Q200,224 224,240',
		smirk: 'M178,234 Q206,238 226,222',
	};
	return (
		<g>
			{/* eyes */}
			{ex.map((x, i) => (
				<g key={i}>
					<circle cx={x} cy={eyeY} r={r} fill="#fff" stroke={C.ink} strokeWidth={SW - 1} />
					{eyes === 'squint' ? (
						<path d={`M${x - 12},${eyeY} L${x + 12},${eyeY}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
					) : (
						<circle cx={x + pupil[0]} cy={eyeY + pupil[1]} r={6.5} fill={C.ink} />
					)}
					{lid > 0 && (
						<rect x={x - r - 2} y={eyeY - r - 2} width={2 * r + 4} height={(2 * r + 4) * lid} fill={C.skin} stroke={C.ink} strokeWidth={SW - 1} />
					)}
				</g>
			))}
			<path d={browPath} stroke={C.hair} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			{/* nose */}
			<ellipse cx={200} cy={196} rx={19} ry={14} fill={C.skinDark} stroke={C.ink} strokeWidth={SW - 1} />
			{/* mouth */}
			<path
				d={mouthPath[mouth]}
				stroke={C.ink}
				strokeWidth={6}
				fill={mouth === 'grin' ? '#fff' : mouth === 'open' ? '#5a1f1f' : 'none'}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			{shades && (
				<g>
					<path d="M150,146 H197 V164 Q194,180 172,180 Q152,180 150,164 Z" fill={C.ink} />
					<path d="M203,146 H250 V164 Q248,180 228,180 Q206,180 203,164 Z" fill={C.ink} />
					<path d="M144,148 H256" stroke={C.ink} strokeWidth={6} />
					<path d="M158,152 l12,0" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
				</g>
			)}
			{glasses && (
				<g fill="none" stroke={C.ink} strokeWidth={5}>
					<circle cx={176} cy={eyeY} r={22} />
					<circle cx={224} cy={eyeY} r={22} />
					<path d="M198,156 H202" />
				</g>
			)}
		</g>
	);
};

export const Ugg: React.FC<UggProps> = ({
	left = 'down',
	right = 'down',
	mouth = 'flat',
	eyes = 'normal',
	brow = 'normal',
	shades = false,
	glasses = false,
	bob = 0,
	blink = 0,
}) => {
	const L = armFor(left, 1);
	const R = armFor(right, -1);
	const breathe = Math.sin(bob * Math.PI * 2) * 4;
	return (
		<svg viewBox="0 0 400 600" width="100%" height="100%" style={{overflow: 'visible'}}>
			{/* legs */}
			<Limb pts={[[166, 470], [158, 560]]} w={60} />
			<Limb pts={[[234, 470], [242, 560]]} w={60} />
			<ellipse cx={150} cy={578} rx={40} ry={18} fill={C.skin} stroke={C.ink} strokeWidth={SW} />
			<ellipse cx={250} cy={578} rx={40} ry={18} fill={C.skin} stroke={C.ink} strokeWidth={SW} />
			<g transform={`translate(0 ${breathe})`}>
				{/* back arms (normal) */}
				{!L.front && <Limb pts={L.pts} />}
				{!R.front && <Limb pts={R.pts} />}
				{/* torso */}
				<path
					d="M80,322 Q76,252 200,246 Q324,252 320,322 L300,470 Q200,500 100,470 Z"
					fill={C.skin}
					stroke={C.ink}
					strokeWidth={SW}
					strokeLinejoin="round"
				/>
				{/* chest/belly lines */}
				<path d="M150,300 Q176,326 198,304 M202,304 Q224,326 250,300 M200,312 V350" stroke={C.skinDark} strokeWidth={5} fill="none" strokeLinecap="round" />
				{/* pelt tunic over one shoulder, jagged hem */}
				<path
					d="M118,276 Q150,262 172,268 L304,420 L300,478 L276,500 L254,484 L228,506 L204,486 L178,508 L152,486 L126,504 L104,476 L102,400 Z"
					fill={C.pelt}
					stroke={C.ink}
					strokeWidth={SW}
					strokeLinejoin="round"
				/>
				{[
					[140, 330], [180, 360], [130, 420], [200, 430], [250, 450], [160, 470], [230, 400], [110, 370], [270, 470],
				].map(([x, y], i) => (
					<ellipse key={i} cx={x} cy={y} rx={9} ry={6} fill={C.spot} transform={`rotate(${i * 37} ${x} ${y})`} />
				))}
				{/* ears */}
				<ellipse cx={130} cy={178} rx={16} ry={22} fill={C.skin} stroke={C.ink} strokeWidth={SW} />
				<ellipse cx={270} cy={178} rx={16} ry={22} fill={C.skin} stroke={C.ink} strokeWidth={SW} />
				{/* head with heavy jaw */}
				<path
					d="M134,150 Q132,74 200,72 Q268,74 266,150 L262,214 Q250,272 200,274 Q150,272 138,214 Z"
					fill={C.skin}
					stroke={C.ink}
					strokeWidth={SW}
					strokeLinejoin="round"
				/>
				{/* stubble */}
				{[[160, 248], [176, 258], [224, 258], [240, 248], [150, 232], [250, 232], [200, 264]].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={2.6} fill={C.skinDark} />
				))}
				{/* messy hair */}
				<path
					d="M124,150 L118,96 L140,106 L144,62 L170,88 L186,44 L206,80 L228,46 L242,86 L268,62 L270,104 L288,100 L276,152 Q268,108 200,106 Q132,108 124,150 Z"
					fill={C.hair}
					stroke={C.ink}
					strokeWidth={SW}
					strokeLinejoin="round"
				/>
				<Face mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} />
				{/* hands of back arms */}
				{!L.front && L.hand}
				{!R.front && R.hand}
				{/* front arms (cross over head) */}
				{L.front && (
					<>
						<Limb pts={L.pts} />
						{L.hand}
					</>
				)}
				{R.front && (
					<>
						<Limb pts={R.pts} />
						{R.hand}
					</>
				)}
			</g>
		</svg>
	);
};
