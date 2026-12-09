import React from 'react';

// Krog, "hand-drawn" flat version (monke-like simplicity):
// flat fills, thick uniform black outline, only a few interior lines, almost no shading.
// Design follows the ChatGPT sheet: bald + tuft, bar brow, long nose, two lower fangs,
// bone necklace, yellow polka-dot tank pelt with jagged hem, huge arms/fists, short legs, fur boots.
// Front 3/4 view, facing right. viewBox 0 0 600 700, feet at y≈660.

export const F = {
	ink: '#1A1A1A',
	skin: '#E9A774',
	skinShade: '#D18F5E',
	brow: '#3A2618',
	pelt: '#EDD54A',
	dot: '#7B5029',
	boot: '#8B5A2B',
	fur: '#A4703E',
	bone: '#F3EBD3',
	club: '#8A4F27',
	rock: '#9C9892',
	bg: '#F8F4D6',
};

const LW = 8; // outline
const IW = 4.5; // interior lines
type Pt = [number, number];

export type FArm = 'hang' | 'club' | 'scratch' | 'point' | 'thumb' | 'shrug' | 'fistUp' | 'wave' | 'chin';
export type FMouth = 'flat' | 'grin' | 'open' | 'frown' | 'smirk';
export type FEyes = 'normal' | 'wide' | 'side' | 'up' | 'closed' | 'squint';

export type KrogFlatProps = {
	right?: FArm; // arm on the viewer's right (his left), the "gesture" arm
	left?: 'hang' | 'shrug' | 'fistUp' | 'scratch'; // arm on the viewer's left
	mouth?: FMouth;
	eyes?: FEyes;
	brow?: 'normal' | 'angry' | 'worried' | 'raised';
	shades?: boolean;
	glasses?: boolean;
	sit?: boolean;
	flip?: boolean;
	bob?: number;
	blink?: number;
};

// closed smooth outline around a polyline with per-point radii
const blob = (pts: Pt[], rs: number[]): string => {
	const n = pts.length;
	const nrm: Pt[] = pts.map((_, i) => {
		const a = pts[Math.max(0, i - 1)];
		const b = pts[Math.min(n - 1, i + 1)];
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const L = Math.hypot(dx, dy) || 1;
		return [-dy / L, dx / L];
	});
	const unit = (v: Pt): Pt => {
		const L = Math.hypot(v[0], v[1]) || 1;
		return [v[0] / L, v[1] / L];
	};
	const sd = unit([pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]]);
	const ed = unit([pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]]);
	const cap = (c: Pt, dir: Pt, no: Pt, r: number, s: number): Pt => [c[0] + dir[0] * r * 0.92 + s * no[0] * r * 0.55, c[1] + dir[1] * r * 0.92 + s * no[1] * r * 0.55];
	const L = pts.map((p, i) => [p[0] + nrm[i][0] * rs[i], p[1] + nrm[i][1] * rs[i]] as Pt);
	const R = pts.map((p, i) => [p[0] - nrm[i][0] * rs[i], p[1] - nrm[i][1] * rs[i]] as Pt).reverse();
	const loop: Pt[] = [
		...L,
		cap(pts[n - 1], ed, nrm[n - 1], rs[n - 1], 1),
		cap(pts[n - 1], ed, nrm[n - 1], rs[n - 1], -1),
		...R,
		cap(pts[0], sd, nrm[0], rs[0], -1),
		cap(pts[0], sd, nrm[0], rs[0], 1),
	];
	const m = loop.length;
	let d = `M${loop[0][0].toFixed(1)},${loop[0][1].toFixed(1)} `;
	for (let i = 0; i < m; i++) {
		const p0 = loop[(i - 1 + m) % m];
		const p1 = loop[i];
		const p2 = loop[(i + 1) % m];
		const p3 = loop[(i + 2) % m];
		d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} `;
	}
	return d + 'Z';
};

const P: React.FC<{d: string; fill: string; w?: number}> = ({d, fill, w = LW}) => (
	<path d={d} fill={fill} stroke={F.ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
);
const Line: React.FC<{d: string; w?: number; c?: string}> = ({d, w = IW, c = F.ink}) => (
	<path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
);

type HandKind = 'fist' | 'point' | 'thumb' | 'open' | 'grip';
/** hand drawn in a local frame: wrist at (0,0) pointing along +y (rotate to aim). */
const Hand: React.FC<{at: Pt; rot: number; kind: HandKind; s?: number; mirror?: boolean}> = ({at, rot, kind, s = 1, mirror}) => (
	<g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${mirror ? -s : s} ${s})`}>
		{kind === 'open' ? (
			<g>
				{[
					[-30, 30, -46, 84],
					[-12, 34, -16, 96],
					[8, 34, 12, 98],
					[26, 30, 36, 88],
				].map(([a, b, c, e], i) => (
					<P key={i} d={blob([[a, b], [c, e]], [11, 10])} fill={F.skin} />
				))}
				<P d={blob([[-30, 10], [-58, 40]], [12, 11])} fill={F.skin} />
				<P d="M-40,0 C-44,30 -36,56 0,58 C36,58 44,30 40,0 C30,-10 -30,-10 -40,0 Z" fill={F.skin} />
			</g>
		) : (
			<g>
				{kind === 'point' && <P d={blob([[10, 44], [16, 108]], [13, 12])} fill={F.skin} />}
				{kind === 'thumb' && <P d={blob([[-30, 30], [-62, 6]], [14, 13])} fill={F.skin} />}
				<P d="M-46,4 C-56,40 -44,82 0,84 C44,84 56,40 46,4 C34,-10 -34,-10 -46,4 Z" fill={F.skin} />
				{/* finger lines */}
				<Line d="M-30,62 C-26,74 -18,78 -10,76 M-6,66 C-2,78 8,80 14,76 M18,62 C22,72 30,74 36,68" />
				{kind !== 'thumb' && <Line d="M-38,30 C-26,24 -14,28 -8,40" />}
			</g>
		)}
	</g>
);

type Arm = {pts: Pt[]; rs: number[]; hand: React.ReactNode; club?: React.ReactNode; crease?: string};
const RS: Pt = [404, 262]; // right shoulder (viewer right)
const LS: Pt = [196, 262];

const rightArm = (a: FArm): Arm => {
	const rs = [66, 54, 44, 58, 42];
	switch (a) {
		case 'point':
			return {pts: [RS, [438, 330], [452, 380], [500, 372], [548, 352]], rs, hand: <Hand at={[548, 352]} rot={-100} kind="point" />};
		case 'thumb':
			return {pts: [RS, [440, 336], [454, 390], [500, 384], [534, 366]], rs, hand: <Hand at={[536, 366]} rot={-90} kind="thumb" mirror />};
		case 'shrug':
			return {pts: [RS, [446, 330], [470, 372], [520, 352], [556, 320]], rs, hand: <Hand at={[560, 318]} rot={-130} kind="open" s={0.9} />};
		case 'wave':
			return {pts: [RS, [452, 300], [478, 260], [492, 200], [498, 150]], rs, hand: <Hand at={[498, 146]} rot={-180} kind="open" s={0.95} />};
		case 'fistUp':
			return {pts: [RS, [458, 290], [490, 240], [492, 180], [482, 130]], rs, hand: <Hand at={[480, 126]} rot={-190} kind="fist" />};
		case 'club':
			return {
				pts: [RS, [450, 300], [474, 250], [470, 196], [454, 156]],
				rs,
				hand: <Hand at={[452, 152]} rot={-200} kind="fist" />,
				club: <P d={blob([[466, 210], [500, 120], [540, 40]], [14, 22, 36])} fill={F.club} />,
			};
		case 'scratch':
			return {pts: [RS, [452, 236], [460, 170], [420, 120], [380, 96]], rs, hand: <Hand at={[372, 92]} rot={-250} kind="fist" s={0.9} />};
		case 'chin':
			return {pts: [RS, [432, 344], [424, 392], [392, 352], [366, 312]], rs, hand: <Hand at={[362, 306]} rot={-200} kind="fist" s={0.85} />};
		case 'hang':
		default:
			return {pts: [RS, [432, 340], [440, 400], [446, 460], [440, 504]], rs, hand: <Hand at={[440, 504]} rot={-6} kind="fist" />, crease: 'M424,420 C440,428 456,428 468,418'};
	}
};
const leftArm = (a: 'hang' | 'shrug' | 'fistUp' | 'scratch'): Arm => {
	const rs = [70, 58, 48, 62, 44];
	switch (a) {
		case 'shrug':
			return {pts: [LS, [154, 330], [130, 372], [84, 352], [52, 320]], rs, hand: <Hand at={[48, 318]} rot={130} kind="open" s={0.9} mirror />};
		case 'fistUp':
			return {pts: [LS, [142, 290], [110, 240], [108, 180], [118, 130]], rs, hand: <Hand at={[120, 126]} rot={190} kind="fist" mirror />};
		case 'scratch':
			return {pts: [LS, [150, 236], [150, 170], [196, 120], [236, 100]], rs, hand: <Hand at={[244, 96]} rot={250} kind="fist" s={0.9} mirror />};
		case 'hang':
		default:
			return {pts: [LS, [166, 340], [156, 400], [150, 462], [158, 506]], rs, hand: <Hand at={[158, 506]} rot={6} kind="fist" mirror />, crease: 'M134,420 C148,430 164,430 178,420'};
	}
};

const ArmDraw: React.FC<{a: Arm}> = ({a}) => (
	<g>
		<P d={blob(a.pts, a.rs)} fill={F.skin} />
		{a.crease && <Line d={a.crease} />}
		{a.hand}
	</g>
);

const Head: React.FC<Required<Pick<KrogFlatProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>>> = ({mouth, eyes, brow, shades, glasses, blink}) => {
	const eyesAt: Pt[] = [
		[298, 142],
		[348, 142],
	];
	const er = eyes === 'wide' ? 15 : 12;
	const pup: Pt = eyes === 'side' ? [5, 1] : eyes === 'up' ? [1, -6] : [2, 2];
	const lid = Math.max(blink, eyes === 'closed' ? 1 : 0);
	const browD =
		brow === 'angry'
			? 'M268,112 L380,132 L376,152 L272,134 Z'
			: brow === 'worried'
				? 'M270,134 L380,112 L382,132 L274,154 Z'
				: brow === 'raised'
					? 'M268,102 C300,92 350,92 382,104 L380,124 C350,114 300,114 270,124 Z'
					: 'M266,114 C300,106 350,106 384,116 L382,140 C350,132 300,132 268,140 Z';
	const mouths: Record<FMouth, React.ReactNode> = {
		flat: <Line d="M298,214 C316,218 338,218 356,212" w={6} />,
		frown: <Line d="M298,220 C316,206 340,206 356,218" w={6} />,
		smirk: <Line d="M296,216 C320,220 342,214 360,200" w={6} />,
		grin: <P d="M288,204 C306,236 348,238 366,200 Z" fill="#fff" w={6} />,
		open: <P d="M300,204 C316,196 342,196 354,206 C356,232 338,242 324,240 C306,238 298,224 300,204 Z" fill="#6B1E1E" w={6} />,
	};
	return (
		<g>
			{/* ear */}
			<P d="M262,148 C240,140 234,174 246,190 C254,200 266,196 268,186 Z" fill={F.skin} />
			<Line d="M256,160 C248,168 250,180 258,184" />
			{/* skull + wide jaw */}
			<P d="M262,160 C254,96 288,62 328,62 C372,62 398,96 396,150 C396,176 402,196 394,214 C384,240 352,250 326,250 C296,250 272,238 266,212 C262,196 264,178 262,160 Z" fill={F.skin} />
			{/* tuft */}
			<Line d="M318,64 L312,42 M328,62 L330,38 M338,64 L348,44" w={6} c={F.brow} />
			{/* eyes */}
			{eyesAt.map(([x, y], i) => (
				<g key={i}>
					<ellipse cx={x} cy={y} rx={er} ry={er} fill="#fff" stroke={F.ink} strokeWidth={5} />
					{eyes === 'squint' ? (
						<Line d={`M${x - 9},${y} h18`} w={5} />
					) : (
						<circle cx={x + pup[0]} cy={y + pup[1]} r={5.5} fill={F.ink} />
					)}
					{lid > 0 && <rect x={x - er - 2} y={y - er - 2} width={2 * er + 4} height={(2 * er + 4) * lid} fill={F.skin} stroke={F.ink} strokeWidth={4} />}
				</g>
			))}
			{/* bar brow */}
			<path d={browD} fill={F.brow} stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
			{/* long nose pointing down-right */}
			<P d="M322,166 C334,156 366,164 380,184 C390,200 380,212 362,210 C342,208 326,194 322,166 Z" fill={F.skin} w={6.5} />
			{mouths[mouth]}
			{/* two lower fangs */}
			{mouth !== 'grin' && mouth !== 'open' && (
				<g>
					<P d="M300,216 l4,-14 l7,14 Z" fill="#fff" w={3.5} />
					<P d="M344,216 l4,-14 l7,14 Z" fill="#fff" w={3.5} />
				</g>
			)}
			{shades && (
				<g>
					<path d="M274,128 H376 L372,144 C368,162 344,164 332,152 L324,152 C312,164 282,162 278,144 Z" fill="#111" stroke={F.ink} strokeWidth={4} strokeLinejoin="round" />
					<Line d="M288,138 l12,-2" w={4} c="#fff" />
				</g>
			)}
			{glasses && (
				<g fill="none" stroke={F.ink} strokeWidth={5}>
					<circle cx={298} cy={142} r={20} />
					<circle cx={348} cy={142} r={20} />
					<path d="M318,142 h10" />
				</g>
			)}
		</g>
	);
};

export const KrogFlat: React.FC<KrogFlatProps> = ({
	right = 'hang',
	left = 'hang',
	mouth = 'flat',
	eyes = 'normal',
	brow = 'normal',
	shades = false,
	glasses = false,
	sit = false,
	flip = false,
	bob = 0,
	blink = 0,
}) => {
	const RA = rightArm(right);
	const LA = leftArm(left);
	const breathe = Math.sin(bob * Math.PI * 2) * 4;
	const dots: [number, number, number][] = [
		[232, 300, 17],
		[300, 330, 15],
		[372, 300, 16],
		[250, 380, 19],
		[330, 400, 18],
		[396, 376, 15],
		[214, 452, 15],
		[292, 466, 17],
		[370, 460, 16],
	];
	const legY = sit ? 40 : 0;
	return (
		<svg viewBox="0 0 600 700" width="100%" height="100%" style={{overflow: 'visible'}}>
			<g transform={flip ? 'translate(600 0) scale(-1 1)' : undefined}>
				{sit && <P d="M150,600 C140,560 190,540 300,540 C420,540 470,560 462,604 C456,640 410,660 300,660 C190,660 156,640 150,600 Z" fill={F.rock} />}
				{/* legs */}
				<P d={blob([[244, 520], [236, 600 - legY]], [34, 30])} fill={F.skin} />
				<P d={blob([[358, 520], [368, 600 - legY]], [34, 30])} fill={F.skin} />
				{/* boots with fur cuff */}
				{[
					[226, -1],
					[376, 1],
				].map(([x, dir], i) => (
					<g key={i} transform={`translate(${x} ${sit ? 600 - legY - 6 : 594})`}>
						<P d={`M-42,10 C-46,40 -36,62 0,62 L${dir > 0 ? 70 : 40},62 C${dir > 0 ? 84 : 52},62 ${dir > 0 ? 84 : 52},38 ${dir > 0 ? 50 : 30},30 L40,10 Z`} fill={F.boot} />
						<P d="M-46,-6 C-46,-22 46,-22 46,-6 L46,14 C46,26 -46,26 -46,14 Z" fill={F.fur} />
						<Line d="M-30,0 l-4,8 M-12,-2 l-3,10 M6,-2 l0,10 M24,0 l3,9" w={3.5} />
					</g>
				))}

				<g transform={`translate(0 ${legY * 0.6 + breathe})`}>
					{/* torso (mostly covered by pelt) */}
					<P d="M180,262 C176,210 236,186 300,186 C366,186 424,210 420,262 L432,500 C380,530 220,530 168,500 Z" fill={F.skin} />
					{/* pelt tank with jagged hem */}
					<P
						d="M186,250 L236,214 C250,240 270,262 300,272 C330,262 350,240 364,214 L414,250 L430,500 L414,534 L398,512 L384,548 L362,520 L342,552 L322,524 L300,556 L280,524 L260,550 L240,520 L220,546 L204,514 L186,532 L170,500 Z"
						fill={F.pelt}
					/>
					{dots.map(([x, y, r], i) => (
						<circle key={i} cx={x} cy={y} r={r} fill={F.dot} />
					))}
					{/* bone necklace */}
					<Line d="M250,226 C268,262 284,278 300,284 C316,278 332,262 350,226" w={3.5} />
					<g transform="translate(300 292) rotate(-12)">
						<P d="M-22,-7 C-30,-18 -14,-24 -10,-12 L10,-12 C14,-24 30,-18 22,-7 C30,0 30,8 22,8 C14,20 4,14 10,8 L-10,8 C-14,20 -30,16 -22,8 C-30,4 -30,-4 -22,-7 Z" fill={F.bone} w={4} />
					</g>
					{/* club behind the gesture arm */}
					{RA.club}
					{/* arms + head order: arms that go over the head are drawn after it */}
					{left !== 'scratch' && <ArmDraw a={LA} />}
					{right !== 'scratch' && right !== 'chin' && <ArmDraw a={RA} />}
					<g transform="translate(330 170) scale(1.25) translate(-330 -170)">
						<Head mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} />
					</g>
					{left === 'scratch' && <ArmDraw a={LA} />}
					{(right === 'scratch' || right === 'chin') && <ArmDraw a={RA} />}
				</g>
			</g>
		</svg>
	);
};
