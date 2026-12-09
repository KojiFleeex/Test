import React from 'react';

// Krog v3, flat "self-drawn" monke-like style.
// Flat fills, thick uniform black outline (8), interior lines only on eyes/mouth/knuckles.
// 3/4 view facing right, hunched: head low and forward between the shoulders.
// viewBox 0 0 600 700, feet at y≈665.

export const F = {
	ink: '#1A1A1A',
	skin: '#E9A36B',
	brow: '#3A2618',
	pelt: '#EDD54A',
	dot: '#7B5029',
	boot: '#8B5A2B',
	fur: '#B07A45',
	bone: '#F3EBD3',
	club: '#8A4F27',
	rock: '#A19C95',
	mouth: '#6B1E1E',
	bg: '#F8F4D6',
};

const LW = 8;
const IW = 5;
type Pt = [number, number];

export type FArm = 'hang' | 'club' | 'point' | 'thumb' | 'shrug' | 'fistUp' | 'wave' | 'chin';
export type FLeft = 'hang' | 'shrug' | 'fistUp' | 'scratch';
export type FMouth = 'flat' | 'grin' | 'open' | 'frown' | 'smirk' | 'o';
export type FEyes = 'normal' | 'wide' | 'side' | 'up' | 'closed' | 'squint' | 'small';
export type FBrow = 'normal' | 'angry' | 'worried' | 'raised';

export type KrogFlatProps = {
	right?: FArm;
	left?: FLeft;
	mouth?: FMouth;
	eyes?: FEyes;
	brow?: FBrow;
	shades?: boolean;
	glasses?: boolean;
	sit?: boolean;
	flip?: boolean;
	bob?: number; // 0..1 idle phase
	blink?: number; // 0..1
	lean?: number; // degrees, body tilt
};

let _n = 0;
const useId = () => React.useMemo(() => `kf${++_n}`, []);

// smooth closed outline around a polyline with per-point radii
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
	const loop: Pt[] = [...L, cap(pts[n - 1], ed, nrm[n - 1], rs[n - 1], 1), cap(pts[n - 1], ed, nrm[n - 1], rs[n - 1], -1), ...R, cap(pts[0], sd, nrm[0], rs[0], -1), cap(pts[0], sd, nrm[0], rs[0], 1)];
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

// ---------- hands (drawn in world orientation at `at`, mirrored with m=-1) ----------
type HandKind = 'fist' | 'fistUp' | 'point' | 'thumb' | 'open' | 'palmUp';
const Hand: React.FC<{at: Pt; kind: HandKind; m?: 1 | -1; s?: number; rot?: number}> = ({at, kind, m = 1, s = 1, rot = 0}) => {
	const body = (
		<g>
			{kind === 'fist' && (
				// hanging fist: knuckles down/facing viewer, thumb across the front
				<g>
					<P d="M-44,-14 C-46,-30 -30,-34 0,-34 C30,-34 46,-30 44,-14 L46,30 C46,52 30,56 0,56 C-30,56 -46,52 -46,30 Z" fill={F.skin} />
					<Line d="M-34,40 q10,12 20,0 M-12,42 q10,12 20,0 M10,40 q10,12 20,0" />
					<P d={blob([[-30, 4], [14, 12]], [12, 11])} fill={F.skin} w={6} />
				</g>
			)}
			{kind === 'fistUp' && (
				// raised fist: knuckles up
				<g>
					<P d="M-46,14 C-46,-8 -30,-40 0,-40 C30,-40 46,-8 46,14 C46,34 30,40 0,40 C-30,40 -46,34 -46,14 Z" fill={F.skin} />
					<Line d="M-34,-20 q10,-12 20,0 M-12,-24 q10,-12 20,0 M10,-20 q10,-12 20,0" />
					<P d={blob([[-30, 6], [14, 0]], [12, 11])} fill={F.skin} w={6} />
				</g>
			)}
			{kind === 'thumb' && (
				// knuckles to the viewer, thumb straight up (1.2x fist height)
				<g>
					<P d={blob([[-24, -20], [-24, -96]], [16, 15])} fill={F.skin} />
					<P d="M-44,-24 C-44,-38 -30,-40 0,-40 C30,-40 46,-36 46,-20 L46,28 C46,42 30,44 0,44 C-30,44 -44,42 -44,28 Z" fill={F.skin} />
					<Line d="M28,-26 q14,6 0,16 M28,-4 q14,6 0,16 M28,18 q14,6 0,16" />
				</g>
			)}
			{kind === 'point' && (
				<g>
					<P d={blob([[20, -18], [72, -22], [96, -22]], [15, 14, 13])} fill={F.skin} />
					<P d="M-44,-20 C-44,-38 -24,-42 6,-40 C34,-38 44,-26 42,-8 C40,14 34,30 6,32 C-24,34 -44,20 -44,-20 Z" fill={F.skin} />
					<Line d="M14,-2 q14,4 18,14 M8,16 q12,2 16,12" />
				</g>
			)}
			{kind === 'open' && (
				// mitten palm + 4 sausage fingers pointing up
				<g>
					{[
						[-30, -30, -40, -78],
						[-10, -36, -12, -92],
						[10, -36, 12, -92],
						[30, -30, 40, -76],
					].map(([a, b, c, e], i) => (
						<P key={i} d={blob([[a, b], [c, e]], [13, 12])} fill={F.skin} />
					))}
					<P d={blob([[-36, 4], [-66, -20]], [14, 13])} fill={F.skin} />
					<P d="M-44,-34 C-44,-46 44,-46 44,-34 L44,8 C44,34 26,44 0,44 C-26,44 -44,34 -44,8 Z" fill={F.skin} />
				</g>
			)}
			{kind === 'palmUp' && (
				// flat hand, palm up, fingers pointing outward (+x)
				<g>
					<P d={blob([[-6, -18], [0, -50]], [12, 11])} fill={F.skin} />
					<P d="M-42,-14 C-42,-26 30,-30 62,-20 C84,-14 86,6 66,12 C36,22 -42,22 -42,8 Z" fill={F.skin} />
					<Line d="M40,-8 h26 M40,4 h22" />
				</g>
			)}
		</g>
	);
	return <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${m * s} ${s})`}>{body}</g>;
};

// ---------- arms ----------
type Arm = {pts: Pt[]; rs: number[]; hand: React.ReactNode; club?: React.ReactNode};
const RSH: Pt = [470, 280];
const LSH: Pt = [170, 262];
const RRS = [62, 44, 38, 58, 36]; // deltoid, upper arm, elbow, popeye forearm, wrist
const LRS = [58, 42, 36, 54, 34];

const rightArm = (a: FArm, sit: boolean): Arm => {
	switch (a) {
		case 'point':
			return {pts: [RSH, [474, 330], [494, 372], [548, 372], [594, 360]], rs: RRS, hand: <Hand at={[612, 360]} kind="point" />};
		case 'thumb':
			return {pts: [RSH, [474, 330], [490, 380], [536, 374], [568, 352]], rs: RRS, hand: <Hand at={[594, 352]} kind="thumb" />};
		case 'shrug':
			return {pts: [RSH, [482, 322], [502, 362], [546, 352], [578, 332]], rs: RRS, hand: <Hand at={[604, 330]} kind="palmUp" />};
		case 'wave':
			return {pts: [RSH, [492, 252], [516, 214], [526, 160], [526, 118]], rs: RRS, hand: <Hand at={[526, 92]} kind="open" />};
		case 'fistUp':
			return {pts: [RSH, [494, 246], [516, 206], [518, 156], [512, 118]], rs: RRS, hand: <Hand at={[512, 86]} kind="fistUp" />};
		case 'club':
			return {
				pts: [RSH, [494, 246], [516, 206], [518, 156], [512, 118]],
				rs: RRS,
				hand: <Hand at={[512, 86]} kind="fistUp" />,
				club: <P d={blob([[512, 100], [540, 40], [566, -10]], [14, 24, 36])} fill={F.club} />,
			};
		case 'chin':
			// elbow resting on the knee (sit) or on the belly, fist under the chin
			return sit
				? {pts: [RSH, [450, 380], [430, 470], [402, 420], [384, 372]], rs: RRS, hand: <Hand at={[380, 340]} kind="fistUp" s={0.85} />}
				: {pts: [RSH, [470, 360], [450, 420], [414, 380], [392, 340]], rs: RRS, hand: <Hand at={[386, 312]} kind="fistUp" s={0.85} />};
		case 'hang':
		default:
			return {pts: [RSH, [470, 330], [478, 382], [486, 446], [482, 500]], rs: RRS, hand: <Hand at={[482, 534]} kind="fist" />};
	}
};
const leftArm = (a: FLeft): Arm => {
	switch (a) {
		case 'shrug':
			return {pts: [LSH, [136, 322], [118, 362], [74, 352], [42, 332]], rs: LRS, hand: <Hand at={[16, 330]} kind="palmUp" m={-1} />};
		case 'fistUp':
			return {pts: [LSH, [124, 246], [102, 206], [100, 156], [106, 118]], rs: LRS, hand: <Hand at={[106, 86]} kind="fistUp" m={-1} />};
		case 'scratch':
			return {pts: [LSH, [128, 214], [140, 152], [190, 112], [238, 100]], rs: LRS, hand: <Hand at={[262, 100]} kind="fistUp" m={-1} rot={70} s={0.85} />};
		case 'hang':
		default:
			return {pts: [LSH, [146, 330], [136, 382], [128, 446], [134, 500]], rs: LRS, hand: <Hand at={[134, 532]} kind="fist" m={-1} />};
	}
};
const ArmDraw: React.FC<{a: Arm}> = ({a}) => (
	<g>
		<P d={blob(a.pts, a.rs)} fill={F.skin} />
		{a.hand}
	</g>
);

// ---------- head ----------
const Head: React.FC<Required<Pick<KrogFlatProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>>> = ({mouth, eyes, brow, shades, glasses, blink}) => {
	const E: Pt[] = [
		[330, 184],
		[374, 184],
	];
	const rx = eyes === 'wide' ? 20 : eyes === 'small' ? 12 : 17;
	const ry = eyes === 'wide' ? 24 : eyes === 'small' ? 14 : 20;
	const pup: Pt = eyes === 'side' ? [7, 2] : eyes === 'up' ? [1, -9] : [3, 3];
	const lid = Math.max(blink, eyes === 'closed' ? 1 : 0);
	// brow sits directly on the eyes (covers their top)
	const browD: Record<FBrow, string> = {
		normal: 'M302,166 C326,152 380,152 404,164 L402,182 C378,174 328,174 304,184 Z',
		angry: 'M302,158 C320,162 340,174 352,184 C364,174 384,162 404,156 L404,174 C388,180 368,190 352,200 C336,190 318,180 302,176 Z',
		worried: 'M302,180 C320,170 340,160 352,154 C364,160 384,170 404,178 L404,194 C386,186 366,176 352,172 C338,176 320,186 302,196 Z',
		raised: 'M302,150 C326,134 380,134 404,146 L402,164 C378,156 328,156 304,166 Z',
	};
	const mouths: Record<FMouth, React.ReactNode> = {
		flat: <Line d="M318,252 C338,258 370,258 392,250" w={6} />,
		frown: <Line d="M318,258 C338,242 372,242 392,256" w={6} />,
		smirk: <Line d="M318,254 C344,260 372,252 394,236" w={6} />,
		grin: (
			<g>
				<P d="M310,238 C326,276 384,278 400,236 C372,246 336,246 310,238 Z" fill="#fff" w={6} />
				<Line d="M334,246 v20 M356,248 v22 M378,246 v20" w={4} />
			</g>
		),
		open: <P d="M320,238 C338,228 374,228 390,240 C398,270 374,288 354,286 C332,284 312,266 320,238 Z" fill={F.mouth} w={6} />,
		o: <P d="M342,244 C350,236 366,236 370,246 C374,262 362,270 354,268 C344,266 338,256 342,244 Z" fill={F.mouth} w={6} />,
	};
	return (
		<g>
			{/* ear (far side) */}
			<P d="M290,196 C266,186 258,222 272,238 C282,248 294,242 296,230 Z" fill={F.skin} />
			{/* dome + wide jaw */}
			<P d="M290,200 C284,150 312,118 352,118 C394,118 420,148 418,192 C426,210 434,228 428,248 C418,274 386,284 352,284 C314,284 284,274 278,250 C272,232 282,216 290,200 Z" fill={F.skin} />
			{/* tuft: 3 thick strokes */}
			<Line d="M338,120 L330,96 M352,118 L354,92 M366,120 L376,98" w={7} c={F.brow} />
			{/* eyes */}
			{E.map(([x, y], i) => (
				<g key={i}>
					<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={F.ink} strokeWidth={5} />
					{eyes === 'squint' ? (
						<Line d={`M${x - 10},${y + 2} h20`} w={5} />
					) : (
						<circle cx={x + pup[0]} cy={y + pup[1]} r={6.5} fill={F.ink} />
					)}
					{lid > 0 && <rect x={x - rx - 3} y={y - ry - 3} width={2 * rx + 6} height={(2 * ry + 6) * lid} fill={F.skin} stroke={F.ink} strokeWidth={4} />}
				</g>
			))}
			{!shades && <path d={browD[brow]} fill={F.brow} stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />}
			{/* nose: below the eye line, hanging */}
			<P d="M350,200 C362,194 384,206 390,224 C394,238 380,244 366,240 C352,236 344,218 350,200 Z" fill={F.skin} w={6} />
			{mouths[mouth]}
			{/* big fangs at the outer jaw */}
			{mouth !== 'grin' && mouth !== 'o' && (
				<g>
					<P d="M312,258 l8,-24 l10,24 Z" fill="#fff" w={4} />
					<P d="M384,256 l8,-24 l10,24 Z" fill="#fff" w={4} />
				</g>
			)}
			{shades && (
				<g>
					<path d="M300,166 H406 L402,186 C398,206 372,208 360,194 L346,194 C334,208 306,206 302,186 Z" fill="#111" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
					<Line d="M314,178 l14,-3" w={5} c="#fff" />
					<Line d="M300,172 L280,178" w={6} c="#111" />
				</g>
			)}
			{glasses && (
				<g fill="none" stroke={F.ink} strokeWidth={5}>
					<circle cx={330} cy={186} r={24} />
					<circle cx={376} cy={186} r={24} />
					<path d="M352,186 h2 M306,184 L286,190" />
				</g>
			)}
		</g>
	);
};

// ---------- legs / boots ----------
const Boot: React.FC<{x: number; y: number; m?: 1 | -1}> = ({x, y, m = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${m} 1)`}>
		<P d="M-38,0 C-44,26 -46,52 -34,64 C-20,72 30,72 52,68 C78,64 80,44 60,36 C50,32 42,26 40,0 Z" fill={F.boot} />
		<P d="M-48,10 C-60,0 -50,-18 -36,-14 C-32,-28 -12,-28 -6,-16 C2,-28 22,-28 26,-14 C38,-24 56,-12 48,4 C58,14 46,26 32,20 C20,30 -2,30 -10,20 C-22,30 -44,26 -48,10 Z" fill={F.fur} />
	</g>
);

// ---------- body ----------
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
	lean = 0,
}) => {
	const clip = useId();
	const RA = rightArm(right, sit);
	const LA = leftArm(left);
	const breathe = Math.sin(bob * Math.PI * 2);
	const bodyY = sit ? 70 : 0;
	const tunic =
		'M156,268 C180,236 214,226 236,222 C262,256 300,268 330,264 C360,258 392,236 412,214 C440,226 466,250 470,284 L458,520 L440,548 L424,526 L408,560 L384,532 L362,566 L340,536 L314,570 L292,538 L268,566 L246,536 L222,562 L206,530 L186,550 L176,520 Z';
	const dots: [number, number, number][] = [
		[214, 312, 24],
		[300, 330, 14],
		[384, 300, 18],
		[256, 418, 18],
		[352, 410, 26],
		[430, 470, 16],
		[198, 520, 20],
		[318, 548, 22],
	];
	return (
		<svg viewBox="0 0 600 700" width="100%" height="100%" style={{overflow: 'visible'}}>
			<g transform={flip ? 'translate(600 0) scale(-1 1)' : undefined}>
				{sit && <P d="M120,600 C110,548 180,524 300,524 C430,524 496,548 486,604 C478,650 420,676 300,676 C180,676 128,652 120,600 Z" fill={F.rock} />}
				{!sit && (
					<g>
						{/* slightly X-shaped shins, wide stance */}
						<P d={blob([[250, 530], [226, 604]], [32, 28])} fill={F.skin} />
						<P d={blob([[372, 530], [394, 604]], [32, 28])} fill={F.skin} />
						<Boot x={222} y={600} m={-1} />
						<Boot x={398} y={600} />
					</g>
				)}
				<g transform={`translate(0 ${bodyY + breathe * 3}) rotate(${lean} 310 560)`}>
					{/* far arm behind the torso */}
					{left !== 'scratch' && left !== 'fistUp' && <ArmDraw a={LA} />}
					{/* torso: wedge, wide at the shoulders (rises to ear level) */}
					<P
						d={`M150,${290 - breathe * 2} C146,226 210,${196 - breathe * 3} 300,${200 - breathe * 3} C392,${196 - breathe * 3} 470,220 472,${290 - breathe * 2} C474,360 452,450 438,530 C380,556 244,556 186,530 C170,450 154,360 150,290 Z`}
						fill={F.skin}
					/>
					{/* pelt tank */}
					<clipPath id={clip}>
						<path d={tunic} />
					</clipPath>
					<path d={tunic} fill={F.pelt} />
					<g clipPath={`url(#${clip})`}>
						{dots.map(([x, y, r], i) => (
							<ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.88} fill={F.dot} />
						))}
					</g>
					<path d={tunic} fill="none" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					{/* bone necklace */}
					<Line d="M268,254 C290,282 314,292 334,292 C354,290 372,276 388,252" w={4} />
					<g transform="translate(330 300) rotate(-10)">
						<P d="M-22,-7 C-30,-18 -14,-24 -10,-12 L10,-12 C14,-24 30,-18 22,-7 C30,0 30,8 22,8 C14,20 4,14 10,8 L-10,8 C-14,20 -30,16 -22,8 C-30,4 -30,-4 -22,-7 Z" fill={F.bone} w={4.5} />
					</g>
					{(left === 'fistUp') && <ArmDraw a={LA} />}
					{RA.club}
					{/* head sits low between the shoulders */}
					<g transform={`translate(0 ${breathe * -2}) translate(352 286) scale(1.32) translate(-352 -286)`}>
						<Head mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} />
					</g>
					{left === 'scratch' && <ArmDraw a={LA} />}
					{right !== 'chin' && <ArmDraw a={RA} />}
				</g>
				{sit && (
					<g>
						{/* thighs toward the viewer: knees high, shins down */}
						<P d={blob([[248, 560], [236, 620]], [34, 30])} fill={F.skin} />
						<P d={blob([[380, 560], [392, 620]], [34, 30])} fill={F.skin} />
						<P d="M196,548 C196,508 300,500 300,540 C300,580 196,588 196,548 Z" fill={F.skin} />
						<P d="M330,540 C330,500 434,508 434,548 C434,588 330,580 330,540 Z" fill={F.skin} />
						<Boot x={232} y={622} m={-1} />
						<Boot x={394} y={622} />
					</g>
				)}
				{right === 'chin' && (
					<g transform={`translate(0 ${bodyY + breathe * 3})`}>
						<ArmDraw a={RA} />
					</g>
				)}
			</g>
		</svg>
	);
};
