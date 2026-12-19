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
	hold?: 'rock' | 'bigRock' | 'coin' | 'sword' | 'torch' | 'scroll' | 'comb' | 'axe' | 'soap' | 'spear' | 'shield' | 'fox' | 'bowl' | 'rifle'; // rock/coin/scroll on right palm (right='shrug'); sword/torch in right fist (right='fistUp'); bigRock over both fists
	hat?: 'laurel' | 'helmet' | 'crown' | 'furhat' | 'horns' | 'viking' | 'spartan' | 'slouch' | 'nemes' | 'hood';
	costume?: 'toga' | 'armor' | 'emperor' | 'viking' | 'spartan' | 'digger' | 'pharaoh' | 'peasant'; // peasant = 1518 wool tunic, rope belt, patch // spartan = red cloak, shaved head
	seat?: string; // colour of the sit rock (e.g. wood for a stump)
	redshoes?: boolean; // red shoes with a white cross (St Vitus cure)
	kick?: boolean; // near leg kicked up (dancing)
	dirt?: boolean; // mud smudges + stink lines + flies // rock on right palm (use right='shrug') or big rock over both fists (fistUp)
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
					<P d="M-46,-8 C-50,-36 -26,-42 0,-40 C28,-38 50,-30 48,-4 C50,26 38,54 2,56 C-36,58 -50,30 -46,-8 Z" fill={F.skin} />
					<Line d="M30,-8 q12,6 2,16 M32,14 q12,6 0,16 M24,34 q10,6 -4,14" />
				</g>
			)}
			{kind === 'fistUp' && (
				// raised fist: knuckles up
				<g>
					<P d="M-48,10 C-50,-24 -28,-44 0,-42 C30,-40 50,-22 48,10 C46,34 28,44 0,44 C-30,44 -46,34 -48,10 Z" fill={F.skin} />
					<Line d="M-28,-24 q8,-9 16,0 M-6,-28 q8,-9 16,0 M16,-24 q7,-8 13,2" />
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
const RSH: Pt = [482, 262];
const LSH: Pt = [138, 262];
const RRS = [72, 52, 42, 64, 40]; // deltoid, upper arm, elbow, popeye forearm, wrist
const LRS = [72, 52, 42, 64, 40];

const rightArm = (a: FArm, sit: boolean): Arm => {
	const S = 1.35; // hand scale (fists ~0.8x head width)
	switch (a) {
		case 'point':
			return {pts: [RSH, [506, 330], [520, 372], [560, 370], [592, 358]], rs: RRS, hand: <Hand at={[616, 356]} kind="point" s={1.2} />};
		case 'thumb':
			return {pts: [RSH, [506, 330], [518, 382], [556, 374], [584, 352]], rs: RRS, hand: <Hand at={[612, 352]} kind="thumb" s={1.25} />};
		case 'shrug':
			return {pts: [RSH, [510, 322], [528, 362], [566, 352], [594, 334]], rs: RRS, hand: <Hand at={[620, 334]} kind="palmUp" s={1.2} />};
		case 'wave':
			return {pts: [RSH, [520, 248], [542, 212], [550, 160], [550, 120]], rs: RRS, hand: <Hand at={[550, 86]} kind="open" s={1.2} />};
		case 'fistUp':
			return {pts: [RSH, [520, 248], [542, 212], [550, 160], [550, 124]], rs: RRS, hand: <Hand at={[550, 84]} kind="fistUp" s={S} />};
		case 'club':
			return {
				pts: [RSH, [520, 248], [542, 212], [550, 160], [550, 124]],
				rs: RRS,
				hand: <Hand at={[550, 84]} kind="fistUp" s={S} />,
				club: (
					<g>
						<P d={blob([[550, 110], [572, 30], [596, -60], [606, -110]], [17, 26, 40, 46])} fill={F.club} />
						<Line d="M560,20 l22,-4 M572,-40 l26,6 M588,-92 l18,-10" w={5} />
					</g>
				),
			};
		case 'chin':
			return sit
				? {pts: [RSH, [512, 370], [470, 452], [436, 420], [416, 392]], rs: RRS, hand: <Hand at={[408, 366]} kind="fistUp" s={1.1} />}
				: {pts: [RSH, [508, 370], [486, 436], [446, 414], [418, 392]], rs: RRS, hand: <Hand at={[408, 366]} kind="fistUp" s={1.1} />};
		case 'hang':
		default:
			return {pts: [RSH, [504, 330], [510, 384], [514, 444], [508, 492]], rs: RRS, hand: <Hand at={[508, 540]} kind="fist" s={S} />};
	}
};
const leftArm = (a: FLeft): Arm => {
	const S = 1.35;
	switch (a) {
		case 'shrug':
			return {pts: [LSH, [110, 322], [92, 362], [54, 352], [26, 334]], rs: LRS, hand: <Hand at={[0, 334]} kind="palmUp" m={-1} s={1.2} />};
		case 'fistUp':
			return {pts: [LSH, [100, 248], [78, 212], [70, 160], [70, 124]], rs: LRS, hand: <Hand at={[70, 84]} kind="fistUp" m={-1} s={S} />};
		case 'scratch':
			return {pts: [LSH, [96, 206], [110, 150], [170, 116], [226, 112]], rs: LRS, hand: <Hand at={[262, 118]} kind="fistUp" m={-1} rot={70} s={1.1} />};
		case 'hang':
		default:
			return {pts: [LSH, [116, 330], [110, 384], [106, 444], [112, 492]], rs: LRS, hand: <Hand at={[112, 540]} kind="fist" m={-1} s={S} />};
	}
};
const ArmDraw: React.FC<{a: Arm}> = ({a}) => (
	<g>
		<P d={blob(a.pts, a.rs)} fill={F.skin} />
		{a.hand}
	</g>
);

// ---------- head ----------
const Head: React.FC<Required<Pick<KrogFlatProps, 'mouth' | 'eyes' | 'brow' | 'shades' | 'glasses' | 'blink'>> & {tuft?: boolean}> = ({mouth, eyes, brow, shades, glasses, blink, tuft = true}) => {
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
		normal: 'M298,160 C326,146 382,146 408,158 L406,190 C380,180 328,180 300,194 Z',
		angry: 'M298,154 C320,160 340,174 352,186 C364,174 386,160 408,152 L408,180 C390,186 368,198 352,210 C336,198 316,186 298,182 Z',
		worried: 'M298,178 C320,166 340,156 352,150 C364,156 386,166 408,176 L408,198 C388,188 366,178 352,174 C338,178 318,190 298,200 Z',
		raised: 'M298,140 C326,126 382,126 408,138 L406,166 C380,156 328,156 300,170 Z',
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
			{tuft && <Line d="M338,120 L330,96 M352,118 L354,92 M366,120 L376,98" w={7} c={F.brow} />}
			{/* eyes */}
			{E.map(([x, y], i) => (
				<g key={i}>
					<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={F.ink} strokeWidth={5} />
					{eyes === 'squint' ? (
						<Line d={`M${x - 10},${y + 2} h20`} w={5} />
					) : (
						<circle cx={x + pup[0]} cy={y + pup[1]} r={6.5} fill={F.ink} />
					)}
					{lid > 0 && (
						<g>
							<ellipse cx={x} cy={y} rx={rx + 2} ry={ry + 2} fill={F.skin} />
							<Line d={`M${x - rx},${y + 2} Q${x},${y + ry * 0.7} ${x + rx},${y + 2}`} w={5} />
						</g>
					)}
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
const Boot: React.FC<{x: number; y: number; m?: 1 | -1; bare?: boolean; red?: boolean}> = ({x, y, m = 1, bare, red}) => red ? (
	<g transform={`translate(${x} ${y}) scale(${m} 1)`}>
		<P d="M-38,0 C-44,26 -46,52 -34,64 C-20,72 30,72 52,68 C78,64 80,44 60,36 C50,32 42,26 40,0 Z" fill="#C8202A" />
		<path d="M8,24 v30 M-6,38 h28" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
	</g>
) : bare ? (
	<g transform={`translate(${x} ${y}) scale(${m} 1)`}>
		<P d="M-34,0 C-40,30 -42,54 -30,64 C-16,72 34,72 58,66 C78,60 74,46 56,42 C46,38 40,28 38,0 Z" fill={F.skin} />
		<Line d="M46,46 v14 M60,48 v12" w={4} />
	</g>
) : (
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
	hold,
	hat,
	costume,
	dirt = false,
	seat,
	redshoes = false,
	kick = false,
}) => {
	const clip = useId();
	const RA = rightArm(right, sit);
	const LA = leftArm(left);
	const br = Math.sin(bob * Math.PI * 2);
	const bodyY = sit ? 56 : 0;
	// wedge torso: shoulders ~1.4x hips, trapezius up to ear level
	const torso = `M118,${300 - br * 2} C108,224 196,${192 - br * 3} 310,${196 - br * 3} C424,${192 - br * 3} 512,224 502,${300 - br * 2} C494,372 456,452 434,530 C376,556 244,556 186,530 C164,452 126,372 118,300 Z`;
	const tunic =
		'M134,300 C150,252 184,232 214,226 C246,266 296,288 330,286 C366,284 402,258 426,226 C458,232 486,256 488,300 L456,520 L440,548 L424,526 L408,560 L384,532 L362,566 L340,536 L314,570 L292,538 L268,566 L246,536 L222,562 L206,530 L186,550 L170,520 Z';
	const dots: [number, number, number][] = [
		[196, 320, 24],
		[290, 342, 14],
		[420, 312, 18],
		[246, 420, 18],
		[352, 412, 26],
		[432, 476, 16],
		[196, 520, 20],
		[318, 548, 22],
	];
	const headT = `translate(0 ${50 - br * 2}) translate(352 286) scale(1.32) translate(-352 -286)`;
	const upper = (
		<g>
			<P d={torso} fill={F.skin} />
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
			{(costume === 'toga' || costume === 'emperor') && (
				<g>
					<path d="M140,300 C200,250 300,236 360,246 C420,240 476,262 490,300 L460,520 C400,546 240,548 172,520 Z" fill={costume === 'emperor' ? '#7B3FA0' : '#F3EBD3'} stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M160,280 C260,330 360,420 430,530" fill="none" stroke={costume === 'emperor' ? '#E8B923' : '#C8202A'} strokeWidth={26} />
					<path d="M160,280 C260,330 360,420 430,530" fill="none" stroke={F.ink} strokeWidth={4} strokeDasharray="1 0" opacity={0.0} />
				</g>
			)}
			{costume === 'armor' && (
				<g>
					<path d="M150,300 C200,250 300,238 360,246 C420,240 470,262 480,300 L452,470 C400,496 240,498 180,470 Z" fill="#C9A13B" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M220,330 C280,350 360,350 410,330 M210,390 C280,410 360,410 420,390" fill="none" stroke={F.ink} strokeWidth={5} />
					{[200, 245, 290, 335, 380, 425].map((x) => <rect key={x} x={x - 18} y={470} width={36} height={80} rx={6} fill="#C8202A" stroke={F.ink} strokeWidth={5} />)}
				</g>
			)}
			{costume === 'viking' && (
				<g>
					<path d="M140,300 C170,250 230,232 262,240 C290,272 370,272 398,240 C430,232 480,256 490,300 L462,540 C400,566 240,566 166,540 Z" fill="#3F6E8C" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M262,240 C290,290 370,290 398,240" fill="none" stroke="#C8A23A" strokeWidth={14} />
					<path d="M262,240 C290,290 370,290 398,240" fill="none" stroke={F.ink} strokeWidth={4} />
					<rect x={168} y={462} width={292} height={34} rx={8} fill="#6B4226" stroke={F.ink} strokeWidth={6} />
					<rect x={296} y={456} width={40} height={46} rx={6} fill="#C8A23A" stroke={F.ink} strokeWidth={5} />
					{/* comb on the belt */}
					<g transform="translate(400 500)">
						<rect x={-26} y={0} width={52} height={20} rx={6} fill="#EADBB8" stroke={F.ink} strokeWidth={4} />
						<path d="M-20,20 v22 M-10,20 v22 M0,20 v22 M10,20 v22 M20,20 v22" stroke={F.ink} strokeWidth={4} />
					</g>
				</g>
			)}
			{costume === 'spartan' && (
				<g>
					<path d="M136,300 C160,250 220,226 262,236 C300,262 360,262 398,236 C440,226 484,252 492,300 L474,540 L446,580 L410,556 L370,588 L330,560 L290,590 L252,558 L214,586 L184,552 L156,560 Z" fill="#B8332B" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M262,236 C250,330 236,430 226,540 M398,236 C410,330 424,430 434,540" fill="none" stroke="#8E2420" strokeWidth={8} />
					<circle cx={262} cy={252} r={16} fill="#C9A13B" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{costume === 'digger' && (
				<g>
					<path d="M140,300 C170,250 230,232 262,240 L330,300 L398,240 C430,232 480,256 490,300 L462,540 C400,566 240,566 166,540 Z" fill="#A8925E" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M262,240 L300,300 L330,300 M398,240 L360,300 L330,300" fill="none" stroke={F.ink} strokeWidth={5} />
					<path d="M330,300 L330,470" stroke={F.ink} strokeWidth={4} />
					{[340, 390, 440].map((y) => <circle key={y} cx={330} cy={y} r={7} fill="#7A6A3A" stroke={F.ink} strokeWidth={3} />)}
					<rect x={206} y={330} width={70} height={60} rx={6} fill="#9A8550" stroke={F.ink} strokeWidth={5} />
					<rect x={384} y={330} width={70} height={60} rx={6} fill="#9A8550" stroke={F.ink} strokeWidth={5} />
					<rect x={168} y={462} width={292} height={30} rx={6} fill="#6B4226" stroke={F.ink} strokeWidth={6} />
					<rect x={308} y={458} width={44} height={38} rx={5} fill="#C9A13B" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{costume === 'pharaoh' && (
				<g>
					<path d="M150,300 C190,254 250,236 300,240 C320,250 340,250 360,240 C410,236 470,254 480,300 L462,540 C400,566 240,566 166,540 Z" fill="#F3EBD3" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M330,470 L300,560 M330,470 L360,560 M330,470 L330,566" fill="none" stroke="#D8CDA8" strokeWidth={5} />
					<rect x={168} y={452} width={292} height={30} rx={6} fill="#E8B923" stroke={F.ink} strokeWidth={6} />
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M${206 - i * 26},${262 + i * 6} C${250 - i * 10},${330 + i * 26} ${410 + i * 10},${330 + i * 26} ${454 + i * 26},${262 + i * 6}`} fill="none" stroke={i === 1 ? '#2F5FA8' : '#E8B923'} strokeWidth={22} />
					))}
					<path d="M154,274 C220,374 440,374 506,274 M232,256 C270,316 390,316 428,256" fill="none" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{costume === 'peasant' && (
				<g>
					<path d="M140,300 C170,250 230,232 262,240 C290,268 370,268 398,240 C430,232 480,256 490,300 L466,548 L440,560 L420,546 L396,566 L370,550 L340,568 L312,550 L286,568 L258,550 L232,566 L206,548 L166,548 Z" fill="#7E8C5A" stroke={F.ink} strokeWidth={LW} strokeLinejoin="round" />
					<path d="M262,240 C290,276 370,276 398,240" fill="none" stroke={F.ink} strokeWidth={5} />
					<path d="M330,262 L330,330 M318,282 h24 M318,306 h24" stroke={F.ink} strokeWidth={4} />
					<path d="M172,470 C260,486 380,486 458,470" fill="none" stroke="#C9A86A" strokeWidth={18} />
					<path d="M172,470 C260,486 380,486 458,470" fill="none" stroke={F.ink} strokeWidth={4} strokeDasharray="10 8" />
					<path d="M300,480 C292,510 286,530 296,548 M312,482 C318,512 328,530 320,546" fill="none" stroke="#C9A86A" strokeWidth={9} strokeLinecap="round" />
					<rect x={392} y={366} width={58} height={50} rx={6} fill="#A88B5A" stroke={F.ink} strokeWidth={5} transform="rotate(8 421 391)" />
					<path d="M398,372 l6,6 M444,374 l-6,6 M398,410 l6,-6 M444,412 l-6,-6" stroke={F.ink} strokeWidth={3} />
				</g>
			)}
			{/* bone necklace (shows under the chin) */}
			<Line d="M262,300 C286,334 310,346 330,346 C352,346 372,330 392,300" w={4} />
			<g transform="translate(330 356) rotate(-10)">
				<P d="M-22,-7 C-30,-18 -14,-24 -10,-12 L10,-12 C14,-24 30,-18 22,-7 C30,0 30,8 22,8 C14,20 4,14 10,8 L-10,8 C-14,20 -30,16 -22,8 C-30,4 -30,-4 -22,-7 Z" fill={F.bone} w={4.5} />
			</g>
			{RA.club}
			{/* arms in front of the torso; head sits between the shoulder balls */}
			{left !== 'scratch' && <ArmDraw a={LA} />}
			{right !== 'chin' && <ArmDraw a={RA} />}
			<g transform={headT}>
				<Head mouth={mouth} eyes={eyes} brow={brow} shades={shades} glasses={glasses} blink={blink} tuft={(!hat || hat === 'laurel') && costume !== 'spartan'} />
				{hat === 'laurel' && (
					<g>
						{[-1, 1].map((d) => (
							<g key={d}>
								<path d={`M352,116 C${352 + d * 40},112 ${352 + d * 66},126 ${352 + d * 72},160`} fill="none" stroke={F.ink} strokeWidth={5} />
								{[0, 1, 2, 3].map((i) => (
									<ellipse key={i} cx={352 + d * (18 + i * 17)} cy={116 + i * 11} rx={13} ry={7} fill="#3E8E3E" stroke={F.ink} strokeWidth={4} transform={`rotate(${d * (20 + i * 18)} ${352 + d * (18 + i * 17)} ${116 + i * 11})`} />
								))}
							</g>
						))}
					</g>
				)}
				{hat === 'helmet' && (
					<g>
						<path d="M312,122 C318,60 386,60 392,122 Z" fill="#C8202A" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
						<path d="M282,168 C276,96 428,96 422,168 L404,160 C400,120 304,120 300,160 Z" fill="#C9A13B" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M284,160 L276,210 L298,214 L300,164 M420,160 L428,210 L406,214 L404,164" fill="#C9A13B" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
					</g>
				)}
				{hat === 'horns' && (
					<g>
						<path d="M290,150 C240,140 214,90 230,40 C246,84 270,104 300,112 Z" fill="#F3EBD3" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M414,150 C464,140 490,90 474,40 C458,84 434,104 404,112 Z" fill="#F3EBD3" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M282,166 C276,84 428,84 422,166 Z" fill="#9AA3AA" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M282,160 C320,150 384,150 422,160" fill="none" stroke={F.ink} strokeWidth={5} />
					</g>
				)}
				{hat === 'viking' && (
					<g>
						<path d="M282,166 C276,84 428,84 422,166 Z" fill="#9AA3AA" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M352,92 L352,164 M284,140 C320,130 384,130 420,140" fill="none" stroke={F.ink} strokeWidth={5} />
						<path d="M342,160 L362,160 L360,214 L344,214 Z" fill="#9AA3AA" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
					</g>
				)}
				{hat === 'spartan' && (
					<g>
						<path d="M300,122 C300,58 404,58 404,122 C386,96 318,96 300,122 Z" fill="#C8202A" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
						<path d="M304,114 v-20 M326,92 v-18 M352,86 v-18 M378,92 v-18 M400,114 v-20" stroke={F.ink} strokeWidth={4} />
						<rect x={344} y={104} width={16} height={18} fill="#8A6A2A" stroke={F.ink} strokeWidth={4} />
						<path d="M280,172 C272,92 432,92 424,172 L424,236 L398,236 L394,190 C380,176 324,176 310,190 L306,236 L280,236 Z" fill="#C9A13B" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M344,180 L360,180 L358,222 L346,222 Z" fill="#C9A13B" stroke={F.ink} strokeWidth={5} strokeLinejoin="round" />
						<path d="M290,140 C320,128 384,128 414,140" fill="none" stroke={F.ink} strokeWidth={4} />
					</g>
				)}
				{hat === 'nemes' && (
					<g>
						<clipPath id={clip + 'n'}><path d="M268,140 C260,66 444,66 436,140 L464,300 L420,300 L422,152 C398,134 306,134 282,152 L284,300 L240,300 Z" /></clipPath>
						<path d="M268,140 C260,66 444,66 436,140 L464,300 L420,300 L422,152 C398,134 306,134 282,152 L284,300 L240,300 Z" fill="#E8B923" />
						<g clipPath={`url(#${clip}n)`} stroke="#2F5FA8" strokeWidth={11} fill="none">
							{[92, 114, 136, 180, 210, 240, 270].map((y) => <path key={y} d={`M220,${y} C300,${y - 14} 404,${y - 14} 484,${y}`} />)}
						</g>
						<path d="M268,140 C260,66 444,66 436,140 L464,300 L420,300 L422,152 C398,134 306,134 282,152 L284,300 L240,300 Z" fill="none" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M352,74 C340,80 344,100 352,108 C360,100 364,80 352,74 Z" fill="#C8202A" stroke={F.ink} strokeWidth={4} />
					</g>
				)}
				{hat === 'hood' && (
					<g>
						<path d="M292,100 C246,64 196,80 178,150 C172,176 192,184 202,164 C214,124 246,110 290,122 Z" fill="#A8402E" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M270,150 C262,58 442,58 434,150 L448,252 C424,266 404,262 416,236 L420,154 C398,128 306,128 284,154 L288,236 C300,262 280,266 256,252 Z" fill="#A8402E" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M286,150 C320,134 384,134 418,150" fill="none" stroke="#7E2E20" strokeWidth={6} />
					</g>
				)}
				{hat === 'slouch' && (
					<g>
						<path d="M230,160 C240,138 300,130 352,130 C420,130 470,140 478,160 C470,176 240,178 230,160 Z" fill="#8F7A4A" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M282,150 C280,90 424,90 422,150 Z" fill="#8F7A4A" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<path d="M352,94 L352,128" stroke={F.ink} strokeWidth={4} />
						<path d="M284,140 C320,132 384,132 420,140" fill="none" stroke="#5A4A2A" strokeWidth={10} />
						<path d="M422,150 C440,110 470,90 478,96 C484,118 470,150 450,160 Z" fill="#8F7A4A" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
						<circle cx={452} cy={130} r={12} fill="#C9A13B" stroke={F.ink} strokeWidth={4} />
					</g>
				)}
				{dirt && (
					<g fill="#7A5C3E" opacity={0.75}>
						<ellipse cx={300} cy={236} rx={16} ry={10} />
						<ellipse cx={402} cy={250} rx={12} ry={8} />
						<ellipse cx={340} cy={190} rx={9} ry={6} />
					</g>
				)}
				{hat === 'crown' && <path d="M300,122 L296,70 L322,96 L338,58 L352,92 L366,58 L382,96 L408,70 L404,122 Z" fill="#E8B923" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />}
				{hat === 'furhat' && <path d="M282,156 C270,90 434,90 422,156 L408,140 L396,154 L382,138 L368,152 L352,136 L336,152 L322,138 L308,154 L296,140 Z" fill="#B07A45" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />}
			</g>
			{left === 'scratch' && <ArmDraw a={LA} />}
			{hold === 'rock' && (
				<g transform="translate(646 300)">
					<P d="M-62,30 C-72,0 -50,-38 -8,-44 C34,-48 66,-22 64,10 C62,34 40,40 0,40 C-30,40 -56,40 -62,30 Z" fill={F.rock} />
					<Line d="M-30,-14 l18,-8 M24,-20 l14,10" w={4} c="#7E7A73" />
				</g>
			)}
			{hold === 'coin' && (
				<g transform="translate(640 296)">
					<circle r={34} fill="#D8D8D8" stroke={F.ink} strokeWidth={6} />
					<circle r={22} fill="none" stroke="#9C9C9C" strokeWidth={4} />
				</g>
			)}
			{hold === 'scroll' && (
				<g transform="translate(640 280) rotate(-10)">
					<rect x={-60} y={-30} width={120} height={56} rx={10} fill={F.bone} stroke={F.ink} strokeWidth={6} />
					<Line d="M-36,-10 h70 M-36,6 h56" w={4} />
				</g>
			)}
			{hold === 'sword' && (
				<g>
					<path d="M538,60 L548,-170 L562,-180 L572,-170 L566,60 Z" fill="#D9D9D9" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
					<rect x={510} y={52} width={84} height={18} rx={6} fill="#8A4F27" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{hold === 'torch' && (
				<g>
					<rect x={540} y={-60} width={22} height={130} fill={F.club} stroke={F.ink} strokeWidth={5} />
					<path d="M551,-60 C510,-70 520,-120 540,-140 C540,-120 552,-118 552,-132 C556,-160 576,-170 570,-200 C600,-170 600,-110 580,-90 C590,-80 578,-62 551,-60 Z" fill="#F28C28" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{hold === 'comb' && (
				<g transform="translate(640 262) rotate(-12)">
					<rect x={-50} y={-30} width={100} height={36} rx={10} fill="#EADBB8" stroke={F.ink} strokeWidth={6} />
					<path d="M-40,6 v40 M-24,6 v40 M-8,6 v40 M8,6 v40 M24,6 v40 M40,6 v40" stroke={F.ink} strokeWidth={6} />
					<rect x={-14} y={-40} width={28} height={20} rx={6} fill="#EADBB8" stroke={F.ink} strokeWidth={5} />
				</g>
			)}
			{hold === 'axe' && (
				<g>
					<rect x={540} y={-180} width={24} height={250} rx={8} fill={F.club} stroke={F.ink} strokeWidth={6} />
					<path d="M560,-170 C620,-190 650,-150 640,-80 C620,-100 590,-104 560,-100 Z" fill="#B9C2C8" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
				</g>
			)}
			{hold === 'soap' && (
				<g transform="translate(640 290) rotate(-8)">
					<rect x={-56} y={-30} width={112} height={56} rx={18} fill="#F4D58D" stroke={F.ink} strokeWidth={6} />
					<circle cx={-40} cy={-50} r={14} fill="#DDEFF8" stroke={F.ink} strokeWidth={4} />
					<circle cx={30} cy={-62} r={10} fill="#DDEFF8" stroke={F.ink} strokeWidth={4} />
				</g>
			)}
			{hold === 'spear' && (
				<g>
					<rect x={542} y={-150} width={18} height={250} rx={6} fill={F.club} stroke={F.ink} strokeWidth={6} />
					<path d="M551,-220 L578,-146 L524,-146 Z" fill="#B9C2C8" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
				</g>
			)}
			{hold === 'shield' && (
				<g transform="translate(150 380)">
					<circle r={150} fill="#C9A13B" stroke={F.ink} strokeWidth={8} />
					<circle r={120} fill="none" stroke={F.ink} strokeWidth={4} />
					<path d="M-58,70 L0,-74 L58,70" fill="none" stroke="#B8332B" strokeWidth={30} strokeLinejoin="round" />
				</g>
			)}
			{hold === 'fox' && (
				<g transform="translate(330 420)">
					<path d="M-70,10 C-80,-40 -50,-70 -40,-96 L-20,-56 C-6,-62 6,-62 20,-56 L40,-96 C50,-70 80,-40 70,10 C50,46 -50,46 -70,10 Z" fill="#E07A2E" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
					<path d="M-34,14 C-20,30 20,30 34,14 C20,40 -20,40 -34,14 Z" fill="#FFF4E0" stroke={F.ink} strokeWidth={4} />
					<circle cx={-24} cy={-14} r={7} fill={F.ink} /><circle cx={24} cy={-14} r={7} fill={F.ink} />
					<ellipse cx={0} cy={14} rx={9} ry={6} fill={F.ink} />
					<path d="M-8,26 l4,10 l4,-10 M4,26 l4,10 l4,-10" fill="#fff" stroke={F.ink} strokeWidth={2} />
				</g>
			)}
			{hold === 'bowl' && (
				<g transform="translate(640 292)">
					<path d="M-74,-14 C-70,40 70,40 74,-14 Z" fill="#8A5A34" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
					<ellipse cx={0} cy={-14} rx={74} ry={16} fill="#2A2420" stroke={F.ink} strokeWidth={6} />
					<path d="M-24,-40 c-12,-14 12,-24 0,-40 M20,-40 c-12,-14 12,-24 0,-40" fill="none" stroke="#9AA3AA" strokeWidth={5} strokeLinecap="round" />
				</g>
			)}
			{hold === 'rifle' && (
				<g transform="translate(560 40) rotate(-20)">
					<rect x={-10} y={-210} width={20} height={150} rx={4} fill="#5A5A5A" stroke={F.ink} strokeWidth={6} />
					<path d="M-18,-70 L18,-70 L26,120 C26,140 -26,140 -26,120 Z" fill="#8A5A34" stroke={F.ink} strokeWidth={6} strokeLinejoin="round" />
					<rect x={-14} y={-40} width={28} height={30} rx={4} fill="#5A5A5A" stroke={F.ink} strokeWidth={4} />
				</g>
			)}
			{hold === 'bigRock' && (
				<g transform="translate(310 -40)">
					<P d="M-300,110 C-320,20 -220,-110 -40,-120 C140,-128 300,-60 300,60 C300,120 220,128 0,128 C-180,128 -290,128 -300,110 Z" fill={F.rock} />
					<Line d="M-160,-30 l50,-20 M120,-60 l40,30 M-20,60 l60,-10" w={5} c="#7E7A73" />
				</g>
			)}
		</g>
	);
	return (
		<svg viewBox="0 0 600 700" width="100%" height="100%" style={{overflow: 'visible'}}>
			<g transform={flip ? 'translate(600 0) scale(-1 1)' : undefined}>
				{sit ? (
					<g>
						{/* big rock, ~1.5x torso width */}
						<P d="M40,640 C24,560 110,500 230,496 C340,492 520,500 560,580 C584,630 540,680 420,684 L150,684 C80,682 50,668 40,640 Z" fill={seat ?? F.rock} />
						<Line d="M150,560 C180,548 214,548 236,556 M420,540 C446,536 470,544 482,556" w={4} c="#6F6A63" />
						<g transform={`translate(0 ${bodyY}) rotate(${lean} 310 560)`}>{upper}</g>
						{/* far leg hangs down the rock front */}
						<P d={blob([[250, 600], [236, 652]], [34, 30])} fill={F.skin} />
						<Boot x={232} y={650} m={-1} bare={costume === 'spartan'} red={redshoes} />
						{/* near thigh horizontal, knee up, shin down */}
						<P d={blob([[340, 590], [420, 580], [478, 572]], [44, 42, 38])} fill={F.skin} />
						<P d={blob([[484, 586], [492, 648]], [32, 28])} fill={F.skin} />
						<Boot x={496} y={648} bare={costume === 'spartan'} red={redshoes} />
						<g transform={`translate(0 ${bodyY})`}>{right === 'chin' && <ArmDraw a={RA} />}</g>
					</g>
				) : (
					<g>
						<P d={blob([[250, 530], [226, 604]], [32, 28])} fill={F.skin} />
						{kick ? (
							<g>
								<P d={blob([[372, 530], [476, 496]], [32, 30])} fill={F.skin} />
								<P d={blob([[484, 500], [548, 548]], [30, 26])} fill={F.skin} />
								<g transform="rotate(-28 556 548)"><Boot x={556} y={540} bare={costume === 'spartan'} red={redshoes} /></g>
							</g>
						) : (
							<P d={blob([[372, 530], [394, 604]], [32, 28])} fill={F.skin} />
						)}
						<Boot x={222} y={600} m={-1} bare={costume === 'spartan'} red={redshoes} />
						{!kick && <Boot x={398} y={600} bare={costume === 'spartan'} red={redshoes} />}
						<g transform={`rotate(${lean} 310 560)`}>
							{upper}
							{right === 'chin' && <ArmDraw a={RA} />}
						</g>
					</g>
				)}
			</g>
			{dirt && (
				<g>
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M${230 + i * 90},70 c-18,-26 18,-44 0,-70 c-18,-26 18,-44 0,-70`} fill="none" stroke="#7FA05A" strokeWidth={9} strokeLinecap="round" />
					))}
					{[[120, 200], [520, 110], [480, 250]].map(([x, y], i) => (
						<g key={i} transform={`translate(${x} ${y})`}>
							<ellipse cx={-10} cy={-12} rx={12} ry={8} fill="#FFFFFF" stroke={F.ink} strokeWidth={3} />
							<ellipse cx={10} cy={-12} rx={12} ry={8} fill="#FFFFFF" stroke={F.ink} strokeWidth={3} />
							<circle r={10} fill={F.ink} />
						</g>
					))}
				</g>
			)}
		</svg>
	);
};
