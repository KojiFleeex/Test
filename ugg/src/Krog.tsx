import React from 'react';

// Krog the caveman, v2. Style target: chunky game-cartoon look — dark-brown ink,
// peach skin with 3-tone cel shading (light from top-left), "inflated" muscle forms,
// gigantic forearms, small low head with heavy brow, short legs, yellow spotted pelt.
// Own features: hair tuft, lower fang, bone necklace. 3/4 view facing right.
// viewBox 0 0 640 680, feet at y≈650. `flip` faces left.

export const K = {
	ink: '#24150B',
	skinHi: '#FFD9A6',
	skin: '#F4BC7C',
	skinShade: '#D9935A',
	skinDeep: '#B5703E',
	brow: '#3B2618',
	pelt: '#EBD54E',
	peltShade: '#CDAE38',
	peltDeep: '#A88A2A',
	spot: '#7A5228',
	boot: '#8A5A2E',
	bootShade: '#6A4120',
	bone: '#F6EDC8',
	boneShade: '#D8C995',
	club: '#8E4F2A',
	clubShade: '#663619',
	bg: '#F8F4D6',
};

const OW = 6.5; // outline width
type Pt = [number, number];

export type KArm = 'hang' | 'club' | 'scratch' | 'point' | 'thumb' | 'shrug' | 'fist' | 'wave';
export type KMouth = 'pout' | 'grin' | 'open' | 'frown' | 'smirk';
export type KEyes = 'normal' | 'wide' | 'squint' | 'closed' | 'up';
export type KrogProps = {
	arm?: KArm;
	farArm?: 'hang' | 'shrug' | 'fist';
	mouth?: KMouth;
	eyes?: KEyes;
	brow?: 'normal' | 'angry' | 'worried' | 'raised';
	shades?: boolean;
	glasses?: boolean;
	flip?: boolean;
	bob?: number;
	blink?: number;
};

let _id = 0;
const useUid = () => React.useMemo(() => `kr${++_id}`, []);

/** Shape with fill, optional cel-shade/highlight paths clipped inside it, and an ink outline on top. */
const Shape: React.FC<{d: string; fill: string; shades?: {d: string; fill: string}[]; lines?: string; lineColor?: string; ow?: number}> = ({
	d,
	fill,
	shades = [],
	lines,
	lineColor = K.ink,
	ow = OW,
}) => {
	const id = useUid();
	return (
		<g>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={fill} />
			<g clipPath={`url(#${id})`}>
				{shades.map((s, i) => (
					<path key={i} d={s.d} fill={s.fill} />
				))}
				{lines && <path d={lines} stroke={lineColor} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />}
			</g>
			<path d={d} fill="none" stroke={K.ink} strokeWidth={ow} strokeLinejoin="round" strokeLinecap="round" />
		</g>
	);
};

// Smooth "inflated" limb: closed path around a polyline with per-point radii (Catmull-Rom smoothed).
const limbPath = (pts: Pt[], rs: number[]): string => {
	const n = pts.length;
	const normals: Pt[] = pts.map((p, i) => {
		const a = pts[Math.max(0, i - 1)];
		const b = pts[Math.min(n - 1, i + 1)];
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const L = Math.hypot(dx, dy) || 1;
		return [-dy / L, dx / L];
	});
	const left = pts.map((p, i) => [p[0] + normals[i][0] * rs[i], p[1] + normals[i][1] * rs[i]] as Pt);
	const right = pts.map((p, i) => [p[0] - normals[i][0] * rs[i], p[1] - normals[i][1] * rs[i]] as Pt).reverse();
	const first = pts[0];
	const last = pts[n - 1];
	const norm = (v: Pt): Pt => {
		const L = Math.hypot(v[0], v[1]) || 1;
		return [v[0] / L, v[1] / L];
	};
	const sd = norm([pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]]);
	const ed = norm([last[0] - pts[n - 2][0], last[1] - pts[n - 2][1]]);
	const cap = (c: Pt, dir: Pt, nrm: Pt, r: number, sgn: number): Pt => [c[0] + dir[0] * r * 0.95 + sgn * nrm[0] * r * 0.5, c[1] + dir[1] * r * 0.95 + sgn * nrm[1] * r * 0.5];
	const loop: Pt[] = [
		...left,
		cap(last, ed, normals[n - 1], rs[n - 1], 1),
		cap(last, ed, normals[n - 1], rs[n - 1], -1),
		...right,
		cap(first, sd, normals[0], rs[0], -1),
		cap(first, sd, normals[0], rs[0], 1),
	];
	const m = loop.length;
	let d = `M${loop[0][0].toFixed(1)},${loop[0][1].toFixed(1)} `;
	for (let i = 0; i < m; i++) {
		const p0 = loop[(i - 1 + m) % m];
		const p1 = loop[i];
		const p2 = loop[(i + 1) % m];
		const p3 = loop[(i + 2) % m];
		const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} `;
	}
	return d + 'Z';
};

/** Muscle limb with cel shading: light toward top-left, shade bottom-right. */
const Muscle: React.FC<{pts: Pt[]; rs: number[]; dark?: boolean}> = ({pts, rs, dark}) => {
	const d = limbPath(pts, rs);
	const lit = limbPath(
		pts.map(([x, y]) => [x - 7, y - 9] as Pt),
		rs.map((r) => r * 0.82),
	);
	const hi = limbPath(
		pts.map(([x, y]) => [x - 12, y - 16] as Pt),
		rs.map((r) => r * 0.38),
	);
	return (
		<Shape
			d={d}
			fill={dark ? K.skinDeep : K.skinShade}
			shades={[{d: lit, fill: dark ? K.skinShade : K.skin}, ...(dark ? [] : [{d: hi, fill: K.skinHi}])]}
		/>
	);
};

/** Big fist. kind adds pointing finger / thumb up / open fingers. */
const Fist: React.FC<{at: Pt; s?: number; kind?: 'fist' | 'point' | 'thumb' | 'open'; rot?: number; dark?: boolean}> = ({at, s = 1, kind = 'fist', rot = 0, dark}) => {
	const [x, y] = at;
	const base = dark ? K.skinShade : K.skin;
	const sh = dark ? K.skinDeep : K.skinShade;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{kind === 'point' && <Muscle pts={[[22, -14], [58, -20], [84, -22]]} rs={[13, 12, 11]} dark={dark} />}
			{kind === 'thumb' && <Muscle pts={[[-6, -26], [-8, -56], [-6, -78]]} rs={[15, 14, 12]} dark={dark} />}
			{kind === 'open' &&
				[
					[-26, -30, -44, -74],
					[-6, -36, -6, -88],
					[16, -32, 30, -80],
				].map(([a, b, c, e], i) => <Muscle key={i} pts={[[a, b], [(a + c) / 2, (b + e) / 2], [c, e]]} rs={[12, 12, 11]} dark={dark} />)}
			<Shape
				d="M-44,-6 C-48,-34 -24,-48 6,-46 C34,-44 50,-26 48,0 C46,26 26,40 0,40 C-26,40 -42,22 -44,-6 Z"
				fill={sh}
				shades={[
					{d: 'M-52,-12 C-54,-40 -28,-56 2,-54 C30,-52 44,-34 40,-8 C36,18 16,28 -6,28 C-30,28 -50,14 -52,-12 Z', fill: base},
					{d: 'M-30,-30 C-24,-40 -8,-42 4,-38 C-6,-30 -20,-24 -30,-30 Z', fill: dark ? K.skin : K.skinHi},
				]}
			/>
			{kind === 'fist' ? (
				<path
					d="M16,-36 C28,-34 34,-26 32,-14 M24,-8 C34,-4 36,8 30,16 M20,20 C28,26 26,34 18,38 M-14,6 C-2,2 10,4 18,12"
					stroke={K.ink}
					strokeWidth={4}
					fill="none"
					strokeLinecap="round"
				/>
			) : (
				<path d="M-14,6 C-2,2 10,4 18,12" stroke={K.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
			)}
		</g>
	);
};

const Club: React.FC<{grip: Pt; tip: Pt}> = ({grip, tip}) => {
	const mid: Pt = [grip[0] * 0.5 + tip[0] * 0.5, grip[1] * 0.5 + tip[1] * 0.5];
	const pre: Pt = [grip[0] * 0.15 + tip[0] * 0.85, grip[1] * 0.15 + tip[1] * 0.85];
	const pts: Pt[] = [grip, mid, pre, tip];
	const rs = [12, 18, 30, 26];
	const d = limbPath(pts, rs);
	const lit = limbPath(
		pts.map(([x, y]) => [x - 5, y - 4] as Pt),
		rs.map((r) => r * 0.6),
	);
	return <Shape d={d} fill={K.clubShade} shades={[{d: lit, fill: K.club}]} />;
};

// ---- arm rigs ----
const SH: Pt = [392, 248]; // near shoulder (deltoid centre)
type Rig = {upper: Pt[]; urs: number[]; fore: Pt[]; frs: number[]; fist: React.ReactNode; club?: React.ReactNode};

const nearRig = (a: KArm): Rig => {
	const urs = [70, 52, 40];
	const frs = [36, 56, 48, 32];
	switch (a) {
		case 'point':
			return {upper: [SH, [430, 320], [446, 372]], urs, fore: [[446, 372], [502, 380], [556, 378], [598, 372]], frs, fist: <Fist at={[622, 368]} kind="point" />};
		case 'thumb':
			return {upper: [SH, [428, 326], [440, 384]], urs, fore: [[440, 384], [506, 388], [560, 370], [598, 350]], frs, fist: <Fist at={[624, 336]} kind="thumb" rot={-10} />};
		case 'shrug':
			return {upper: [SH, [440, 318], [462, 368]], urs, fore: [[462, 368], [528, 376], [588, 360], [628, 346]], frs, fist: <Fist at={[656, 334]} kind="open" />};
		case 'wave':
			return {upper: [SH, [452, 300], [490, 340]], urs, fore: [[490, 340], [560, 322], [612, 276], [640, 222]], frs, fist: <Fist at={[656, 188]} kind="open" />};
		case 'fist':
			return {upper: [SH, [444, 316], [470, 360]], urs, fore: [[470, 360], [544, 352], [610, 318], [646, 288]], frs, fist: <Fist at={[672, 260]} s={1.08} rot={-20} />};
		case 'club':
			return {
				upper: [SH, [436, 322], [452, 376]],
				urs,
				fore: [[452, 376], [522, 368], [584, 340], [622, 318]],
				frs,
				fist: <Fist at={[644, 300]} rot={-30} />,
				club: <Club grip={[640, 340]} tip={[712, 96]} />,
			};
		case 'scratch':
			return {upper: [SH, [356, 190], [338, 136]], urs, fore: [[338, 136], [356, 94], [388, 70], [410, 60]], frs, fist: <Fist at={[426, 52]} rot={200} s={0.95} />};
		case 'hang':
		default:
			return {upper: [SH, [410, 322], [414, 380]], urs, fore: [[414, 380], [428, 430], [440, 478], [446, 512]], frs, fist: <Fist at={[452, 540]} s={1.05} rot={70} />};
	}
};

const FSH: Pt = [214, 258];
const farRig = (a: 'hang' | 'shrug' | 'fist'): Rig => {
	const urs = [52, 44, 36];
	const frs = [32, 50, 44, 30];
	switch (a) {
		case 'shrug':
			return {upper: [FSH, [168, 318], [150, 360]], urs, fore: [[150, 360], [118, 330], [100, 290], [96, 262]], frs, fist: <Fist at={[92, 236]} kind="open" dark s={0.9} />};
		case 'fist':
			return {upper: [FSH, [164, 300], [140, 330]], urs, fore: [[140, 330], [120, 290], [118, 246], [124, 214]], frs, fist: <Fist at={[128, 188]} dark s={0.9} rot={-80} />};
		case 'hang':
		default:
			return {upper: [FSH, [190, 330], [186, 384]], urs, fore: [[186, 384], [176, 432], [172, 478], [176, 508]], frs, fist: <Fist at={[182, 532]} dark s={0.95} rot={80} />};
	}
};

const ArmRig: React.FC<{r: Rig; dark?: boolean}> = ({r, dark}) => (
	<g>
		<Muscle pts={r.upper} rs={r.urs} dark={dark} />
		<Muscle pts={r.fore} rs={r.frs} dark={dark} />
		{r.fist}
	</g>
);

const Head: React.FC<Required<Pick<KrogProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>>> = ({mouth, eyes, brow, shades, glasses, blink}) => {
	const tilt = brow === 'angry' ? 9 : brow === 'worried' ? -10 : brow === 'raised' ? -5 : 0;
	const lift = brow === 'raised' ? -9 : brow === 'worried' ? -4 : 0;
	const eye: Pt = [430, 150];
	const er = eyes === 'wide' ? 12 : 9;
	const lid = Math.max(blink, eyes === 'closed' ? 1 : 0);
	const pupil: Pt = eyes === 'up' ? [1, -4] : [2.5, 1];
	const mouths: Record<KMouth, React.ReactNode> = {
		pout: (
			<g>
				<path d="M436,214 C446,206 462,206 472,214" stroke={K.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
				<path d="M444,222 C452,228 462,226 466,220" stroke={K.skinDeep} strokeWidth={4} fill="none" strokeLinecap="round" />
			</g>
		),
		frown: <path d="M432,222 C444,208 460,208 474,220" stroke={K.ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
		smirk: <path d="M432,218 C448,220 462,214 476,200" stroke={K.ink} strokeWidth={5} fill="none" strokeLinecap="round" />,
		grin: (
			<g>
				<path d="M420,204 C440,236 470,234 486,198 Z" fill="#fff" stroke={K.ink} strokeWidth={5} strokeLinejoin="round" />
				<path d="M438,210 V224 M454,212 V228 M470,208 V222" stroke={K.ink} strokeWidth={3} />
			</g>
		),
		open: <path d="M438,206 C452,198 470,202 476,212 C478,236 458,244 444,236 C434,230 432,214 438,206 Z" fill="#5a1d16" stroke={K.ink} strokeWidth={5} strokeLinejoin="round" />,
	};
	return (
		<g>
			{/* ear */}
			<Shape
				d="M352,148 C330,140 322,168 330,186 C336,200 352,204 360,192 Z"
				fill={K.skinShade}
				shades={[{d: 'M346,150 C330,150 330,170 336,182 C342,190 350,188 354,180 Z', fill: K.skin}]}
				lines="M344,162 C338,170 340,180 348,184"
				lineColor={K.skinDeep}
			/>
			{/* skull: flat top, heavy back */}
			<Shape
				d="M356,150 C350,100 372,70 414,68 C452,66 476,88 480,120 C484,150 486,178 476,200 C464,226 426,238 398,232 C370,226 358,196 356,150 Z"
				fill={K.skinShade}
				shades={[
					{d: 'M348,140 C346,96 372,62 414,60 C450,58 470,86 472,118 C474,146 464,170 444,186 C414,206 368,196 348,140 Z', fill: K.skin},
					{d: 'M386,82 C400,72 428,70 446,78 C430,84 404,90 386,82 Z', fill: K.skinHi},
				]}
			/>
			{/* hair tuft */}
			<path d="M398,70 l-4,-16 M410,68 l2,-18 M422,68 l6,-14 M404,66 l-10,-10 M416,66 l-1,-20" stroke={K.brow} strokeWidth={4.5} strokeLinecap="round" />
			{/* muzzle */}
			<Shape
				d="M410,170 C430,156 476,158 492,180 C504,198 494,226 470,234 C446,240 420,228 412,208 Z"
				fill={K.skinShade}
				shades={[{d: 'M406,164 C428,150 470,150 486,170 C494,184 488,204 468,210 C444,216 418,206 406,164 Z', fill: K.skin}]}
				ow={0}
			/>
			<path d="M452,160 C474,162 486,168 492,180 C504,198 494,226 470,234 C446,240 420,228 410,212" stroke={K.ink} strokeWidth={OW} fill="none" strokeLinecap="round" />
			{[
				[452, 228],
				[466, 226],
				[478, 220],
				[440, 224],
				[486, 210],
				[430, 216],
			].map(([x, y], i) => (
				<circle key={i} cx={x} cy={y} r={2.4} fill={K.skinDeep} />
			))}
			{/* eye */}
			<g>
				<ellipse cx={eye[0]} cy={eye[1]} rx={er} ry={er * 0.95} fill="#fff" stroke={K.ink} strokeWidth={4} />
				{eyes === 'squint' ? (
					<path d={`M${eye[0] - 8},${eye[1] + 1} h16`} stroke={K.ink} strokeWidth={4.5} strokeLinecap="round" />
				) : (
					<circle cx={eye[0] + pupil[0]} cy={eye[1] + pupil[1]} r={4.6} fill={K.ink} />
				)}
				{lid > 0 && <rect x={eye[0] - er - 2} y={eye[1] - er - 2} width={2 * er + 4} height={(2 * er + 4) * lid} fill={K.skinShade} stroke={K.ink} strokeWidth={3.5} />}
			</g>
			{/* brow ridge + bushy brow */}
			<g transform={`translate(0 ${lift}) rotate(${tilt} 440 132)`}>
				<Shape
					d="M398,140 C404,120 446,112 476,122 C486,128 484,140 474,142 C452,138 424,142 404,150 Z"
					fill={K.skinShade}
					shades={[{d: 'M400,134 C410,118 446,110 474,118 C470,126 450,128 420,134 Z', fill: K.skin}]}
					ow={5.5}
				/>
				<path d="M398,132 C414,108 452,100 480,112 C488,118 484,130 474,130 C452,124 428,128 408,142 Z" fill={K.brow} stroke={K.ink} strokeWidth={3} strokeLinejoin="round" />
				<path d="M412,122 l8,-6 M428,116 l8,-4 M446,114 l9,-2 M462,116 l7,0" stroke="#6B4A32" strokeWidth={2.5} strokeLinecap="round" />
			</g>
			{/* nose */}
			<Shape
				d="M454,150 C474,136 506,146 506,170 C506,190 484,196 466,190 C450,184 444,162 454,150 Z"
				fill={K.skinShade}
				shades={[
					{d: 'M450,146 C470,132 500,140 500,162 C500,178 482,184 468,180 C454,174 444,158 450,146 Z', fill: K.skin},
					{d: 'M466,150 C474,146 484,148 488,154 C480,156 472,156 466,150 Z', fill: K.skinHi},
				]}
				ow={5.5}
			/>
			<path d="M482,184 C488,188 494,186 496,180" stroke={K.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
			{mouths[mouth]}
			{(mouth === 'pout' || mouth === 'frown' || mouth === 'smirk') && <path d="M454,214 l3,-14 l7,13 Z" fill="#fff" stroke={K.ink} strokeWidth={3} strokeLinejoin="round" />}
			{shades && (
				<g>
					<path d="M408,136 C430,132 470,132 492,138 L490,150 C486,166 468,170 452,166 C440,170 418,170 412,154 Z" fill="#111" stroke={K.ink} strokeWidth={3} />
					<path d="M420,144 l16,-2" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
					<path d="M410,140 L364,146" stroke="#111" strokeWidth={6} strokeLinecap="round" />
				</g>
			)}
			{glasses && (
				<g fill="none" stroke={K.ink} strokeWidth={4.5}>
					<circle cx={eye[0]} cy={eye[1]} r={18} />
					<path d="M412,148 L364,150" />
				</g>
			)}
		</g>
	);
};

export const Krog: React.FC<KrogProps> = ({
	arm = 'hang',
	farArm: far = 'hang',
	mouth = 'pout',
	eyes = 'normal',
	brow = 'normal',
	shades = false,
	glasses = false,
	flip = false,
	bob = 0,
	blink = 0,
}) => {
	const N = nearRig(arm);
	const F = farRig(far);
	const breathe = Math.sin(bob * Math.PI * 2) * 4;
	const spots: [number, number, number, number][] = [
		[262, 318, 22, 17],
		[322, 290, 17, 14],
		[302, 366, 24, 18],
		[234, 394, 19, 15],
		[356, 414, 21, 16],
		[286, 444, 17, 13],
		[216, 456, 15, 12],
		[380, 344, 15, 12],
		[250, 268, 13, 10],
		[420, 380, 13, 11],
	];
	return (
		<svg viewBox="0 0 740 680" width="100%" height="100%" style={{overflow: 'visible'}}>
			<g transform={flip ? 'translate(740 0) scale(-1 1)' : undefined}>
				{/* legs */}
				<Muscle pts={[[250, 480], [244, 540], [246, 590]]} rs={[40, 34, 28]} dark />
				<Muscle pts={[[330, 486], [344, 544], [346, 592]]} rs={[42, 36, 30]} />
				{/* fur-wrapped feet */}
				{[
					{x: 246, dark: true},
					{x: 350, dark: false},
				].map(({x, dark}, i) => (
					<Shape
						key={i}
						d={`M${x - 40},600 C${x - 46},578 ${x - 26},566 ${x},568 C${x + 26},566 ${x + 46},580 ${x + 52},604 C${x + 72},612 ${x + 78},640 ${x + 56},648 L${x - 34},648 C${x - 54},646 ${x - 54},616 ${x - 40},600 Z`}
						fill={dark ? K.bootShade : K.boot}
						shades={[{d: `M${x - 30},590 C${x - 20},576 ${x + 20},574 ${x + 40},590 C${x + 10},596 ${x - 14},598 ${x - 30},590 Z`, fill: dark ? K.boot : '#A8723F'}]}
						lines={`M${x - 36},612 C${x - 10},604 ${x + 24},606 ${x + 50},616 M${x - 30},630 C${x},624 ${x + 30},626 ${x + 58},634 M${x + 50},648 v-10 M${x + 34},648 v-8`}
						lineColor={K.ink}
					/>
				))}

				<g transform={`translate(0 ${26 + breathe})`}>
					<ArmRig r={F} dark />
					<g transform="translate(-22 32)">{N.club}</g>
					<g transform="translate(320 0) scale(1.1 1) translate(-320 0)">
					{/* trapezius hump */}
					<Shape d="M290,200 C300,150 350,128 400,140 C440,150 462,190 458,236 L300,250 Z" fill={K.skinShade} shades={[{d: 'M286,196 C298,144 350,122 398,132 C430,140 446,170 444,200 C400,190 330,200 286,196 Z', fill: K.skin}]} />
					{/* torso */}
					<Shape
						d="M206,232 C224,180 300,158 366,170 C420,180 452,224 456,290 C460,360 446,432 404,478 C360,516 262,518 222,486 C186,456 176,380 182,320 C186,280 194,254 206,232 Z"
						fill={K.skinShade}
						shades={[
							{d: 'M196,224 C214,170 296,148 362,160 C414,170 440,214 440,280 C440,350 420,410 380,440 C330,470 250,460 216,420 C186,384 180,300 196,224 Z', fill: K.skin},
							{d: 'M250,196 C280,180 330,178 360,190 C330,200 286,206 250,196 Z', fill: K.skinHi},
						]}
					/>
					{/* pelt tunic */}
					<Shape
						d="M196,268 C214,234 242,212 268,196 L304,204 C298,236 318,262 350,280 C390,302 430,320 452,360 C456,400 446,440 430,470 L414,492 L396,478 L384,506 L360,488 L342,512 L322,490 L298,514 L280,490 L256,508 L240,484 L216,496 L206,466 L196,474 C182,430 182,330 196,268 Z"
						fill={K.peltShade}
						shades={[
							{d: 'M190,262 C208,226 240,206 266,190 L300,198 C294,232 312,258 344,276 C384,298 420,316 440,352 C442,392 430,430 412,452 C360,470 280,470 220,450 C190,420 180,320 190,262 Z', fill: K.pelt},
							...spots.map(([x, y, rx, ry]) => ({
								d: `M${x - rx},${y} C${x - rx},${y - ry} ${x + rx},${y - ry * 1.1} ${x + rx},${y} C${x + rx * 1.1},${y + ry} ${x - rx},${y + ry * 1.05} ${x - rx},${y} Z`,
								fill: K.spot,
							})),
						]}
						lines="M232,300 C244,330 246,370 240,410 M300,300 C312,340 318,380 314,430"
						lineColor={K.peltDeep}
					/>
					{/* bone necklace */}
					<path d="M300,206 C318,224 346,234 380,230" stroke={K.ink} strokeWidth={2.5} fill="none" />
					{[
						[316, 214, -20],
						[340, 226, 0],
						[364, 230, 18],
					].map(([x, y, r], i) => (
						<g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
							<Shape
								d="M-16,-5 C-22,-12 -12,-16 -9,-8 L9,-8 C12,-16 22,-12 16,-5 C22,0 22,6 16,6 C12,14 2,12 9,6 L-9,6 C-12,14 -22,10 -16,5 C-22,2 -22,-2 -16,-5 Z"
								fill={K.bone}
								shades={[{d: 'M-20,2 h40 v10 h-40 Z', fill: K.boneShade}]}
								ow={3.5}
							/>
						</g>
					))}
					</g>
					<g transform="translate(78 64) translate(420 150) scale(1.2) translate(-420 -150)">
						<Head mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} />
					</g>
					<g transform="translate(-22 32)">
						<ArmRig r={N} />
					</g>
				</g>
			</g>
		</svg>
	);
};
