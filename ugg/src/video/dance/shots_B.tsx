import React from 'react';
// Builder group B: proof 3 (doubted death toll, b3..), proof 4 (1374 outbreak + ergot, b4..), proof 5 (mass psychogenic illness + St Vitus, b5..).
import {useCurrentFrame} from 'remotion';
import {BG, Krog, Word, Roman, Sym, At, Pop, Stamp, Board, RedX, Bubble, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Chronicle, Rye, WOOD, DARKWOOD, RED, GOLD, STONE} from './props';

const LW = 8;
const GROUND = 1000;
const GREEN = '#3E9E4E';
const BLUE = '#2D6CC0';
const WATER = '#7EC8E3';
const PAPER = '#FFF6DA';
const PANEL_L = '#E3E3EC';
const PANEL_R = '#F3E6CF';
const MOLD = '#6FA84A';
const ERGOT = '#3A1E3A';

// ---------- local helpers ----------
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (f: number, a: number, b: number) => {
	const t = clamp((f - a) / (b - a));
	return 1 - (1 - t) * (1 - t);
};
const sway = (f: number, amp = 1, period = 40, seed = 0) => Math.sin(((f + seed) / period) * Math.PI * 2) * amp;
const step = (f: number, every = 4) => Math.floor(f / every);

// Krog in 1518 Strasbourg: always peasant tunic + hood
const K = (p: KrogFlatProps = {}): KrogFlatProps => ({costume: 'peasant', hat: 'hood', ...p});

// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};

const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// bottom-centre anchored, rotate/scale around the feet
const Base: React.FC<{x: number; y: number; rot?: number; sx?: number; sy?: number; children: React.ReactNode}> = ({x, y, rot = 0, sx = 1, sy = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${sx},${sy})`, transformOrigin: '50% 100%'}}>{children}</div>
);
// centred pop
const PopC: React.FC<{at?: number; x: number; y: number; children: React.ReactNode; rot?: number}> = ({at = 0, x, y, children, rot = 0}) => (
	<Pop at={at} x={x} y={y} rot={rot} origin="50% 50%">
		<div style={{transform: 'translateY(50%)'}}>{children}</div>
	</Pop>
);

// Roman-style figure placed by feet with an overlay in its 200x300 viewBox
type RP = {kind?: RomanKind; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; flip?: boolean; arm?: 'up' | 'down' | 'out' | 'stab'; run?: boolean};
const RX: React.FC<{x: number; y: number; h: number; r: RP; over?: React.ReactNode; rot?: number; sy?: number}> = ({x, y, h, r, over, rot = 0, sy = 1}) => {
	const s = h / 300;
	const box: React.CSSProperties = {position: 'absolute', left: x - 100 * s, top: y - h, width: 200 * s, height: h};
	return (
		<div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg) scaleY(${sy})`, transformOrigin: `${x}px ${y}px`}}>
			<div style={box}>
				<Roman {...r} h={h} />
			</div>
			{over && (
				<div style={box}>
					<svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
						<g transform={r.flip ? 'translate(200 0) scale(-1 1)' : undefined}>{over}</g>
					</svg>
				</div>
			)}
		</div>
	);
};
// Roman lying on the floor (exhausted). head left by default. y = floor
const Lie: React.FC<{x: number; h: number; r: RP; over?: React.ReactNode; headRight?: boolean; y?: number}> = ({x, h, r, over, headRight, y = GROUND}) => {
	const s = h / 300;
	const cy = y - (headRight ? 60 : 72) * s;
	return (
		<div style={{position: 'absolute', inset: 0, transform: `rotate(${headRight ? 90 : -90}deg)`, transformOrigin: `${x}px ${cy}px`}}>
			<RX x={x} y={cy + h / 2} h={h} r={r} over={over} />
		</div>
	);
};
// screen position of the head centre of a lying Roman
const lieHead = (x: number, h: number, headRight?: boolean, y = GROUND): [number, number] => {
	const s = h / 300;
	return [x + (headRight ? 30 : -30) * s, y - (headRight ? 60 : 72) * s];
};

// ---------- Roman overlays (200x300 viewBox) ----------
const SHUT = (
	<g>
		{[80, 120].map((x) => (
			<g key={x}>
				<circle cx={x} cy={114} r={11} fill={F.skin} />
				<path d={`M${x - 11},112 Q${x},123 ${x + 11},112`} fill="none" stroke={INK} strokeWidth={5} />
			</g>
		))}
	</g>
);
const GLASSES = (
	<g>
		<circle cx={80} cy={114} r={17} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={5} />
		<circle cx={120} cy={114} r={17} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={5} />
		<path d="M97,112 L103,112 M63,110 L46,104" stroke={INK} strokeWidth={5} />
	</g>
);
const BEARD = (
	<g>
		<path d="M48,128 C44,210 156,210 152,128 C140,168 60,168 48,128 Z" fill="#DADADA" stroke={INK} strokeWidth={5} />
		<path d="M84,150 C94,144 106,144 116,150" fill="none" stroke={INK} strokeWidth={6} />
	</g>
);
const HALO = <ellipse cx={100} cy={54} rx={52} ry={14} fill="none" stroke={GOLD} strokeWidth={10} />;
// historian: glasses + beard + one raised eyebrow
const HISTORIAN = (
	<g>
		{BEARD}
		{GLASSES}
		<path d="M64,88 Q80,70 96,86" fill="none" stroke={INK} strokeWidth={6} />
		<path d="M106,96 L134,96" stroke={INK} strokeWidth={6} />
	</g>
);
// shaking-head motion marks around a head at (x,y), radius r
const Shake: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
	const f = useCurrentFrame();
	const on = step(f, 5) % 2 === 0;
	return (
		<Layer>
			<g stroke={INK} strokeWidth={7} fill="none" opacity={0.9}>
				<path d={`M${x - r - 30},${y - r * 0.5} Q${x - r - 60},${y} ${x - r - 30},${y + r * 0.5}`} transform={on ? '' : 'translate(-14 0)'} />
				<path d={`M${x + r + 30},${y - r * 0.5} Q${x + r + 60},${y} ${x + r + 30},${y + r * 0.5}`} transform={on ? 'translate(14 0)' : ''} />
			</g>
		</Layer>
	);
};

// ---------- local props ----------
// title card "PROOF n" (red numbered disc + prop + subtitle)
const ProofCard: React.FC<{n: number; sub: string; children: React.ReactNode}> = ({n, sub, children}) => {
	const f = useCurrentFrame();
	return (
		<BG>
			<Word text={`PROOF ${n}`} y={140} size={130} big color={GOLD} />
			<PopC x={600} y={560} at={2} rot={sway(f, 3, 50)}>
				<Svg w={400} h={400} vb="0 0 420 420">
					<circle cx={210} cy={210} r={190} fill={RED} stroke={INK} strokeWidth={12} />
					<circle cx={210} cy={210} r={150} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="14 18" />
					<text x={210} y={290} textAnchor="middle" fontFamily={BIG} fontSize={240} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">{n}</text>
				</Svg>
			</PopC>
			<Pop x={1320} y={820} at={6}>
				{children}
			</Pop>
			<Word text={sub} x={960} y={960} size={92} at={10} />
		</BG>
	);
};

const Warning: React.FC<{w?: number}> = ({w = 520}) => (
	<Svg w={w} h={w * 0.88} vb="0 0 520 460">
		<path d="M260,20 L500,440 L20,440 Z" fill="#FFD23F" stroke={INK} strokeWidth={16} />
		<path d="M260,150 L260,320" stroke={INK} strokeWidth={40} />
		<circle cx={260} cy={385} r={24} fill={INK} />
	</Svg>
);

// small dancing figure drawn in svg coords: feet at (x,y), size s
const DancerG: React.FC<{x: number; y: number; s?: number; fill?: string; flip?: boolean; kick?: boolean}> = ({x, y, s = 1, fill = INK, flip, kick = true}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={fill} stroke={fill} strokeLinecap="round" strokeLinejoin="round">
		<circle cx={0} cy={-168} r={24} />
		<path d="M-18,-140 C-26,-100 -22,-70 0,-62 C22,-70 26,-100 18,-140 Z" strokeWidth={8} />
		<path d="M-14,-128 L-46,-176 M14,-128 L50,-110" strokeWidth={13} fill="none" />
		{kick ? <path d="M-6,-66 L-12,0 M6,-66 L46,-40" strokeWidth={14} fill="none" /> : <path d="M-6,-66 L-12,0 M6,-66 L12,0" strokeWidth={14} fill="none" />}
	</g>
);

// movie poster "DANCE PLAGUE 2"
const Poster: React.FC<{w?: number}> = ({w = 640}) => (
	<Svg w={w} h={w * 1.4} vb="0 0 640 896">
		<rect x={8} y={8} width={624} height={880} rx={14} fill="#2A2238" stroke={INK} strokeWidth={14} />
		<rect x={34} y={34} width={572} height={828} fill="none" stroke={GOLD} strokeWidth={6} />
		<text x={320} y={150} textAnchor="middle" fontFamily={BIG} fontSize={96} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">DANCE</text>
		<text x={320} y={250} textAnchor="middle" fontFamily={BIG} fontSize={96} fill={GOLD} stroke={INK} strokeWidth={6} paintOrder="stroke">PLAGUE</text>
		<text x={320} y={640} textAnchor="middle" fontFamily={BIG} fontSize={400} fill={RED} stroke={INK} strokeWidth={10} paintOrder="stroke">2</text>
		<DancerG x={120} y={640} s={0.9} fill="#F3EBD3" />
		<DancerG x={520} y={640} s={0.9} fill="#F3EBD3" flip />
		<text x={320} y={750} textAnchor="middle" fontFamily={HAND} fontSize={72} fill="#F3EBD3">STRASBOURG</text>
		<text x={320} y={830} textAnchor="middle" fontFamily={BIG} fontSize={52} fill={GOLD}>1518</text>
	</Svg>
);

// fish for the retelling gag
const Fish: React.FC<{w: number}> = ({w}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 400 200">
		<path d="M300,100 L392,30 L380,100 L392,170 Z" fill="#7FA7C9" stroke={INK} strokeWidth={9} />
		<path d="M20,100 C60,20 240,10 310,100 C240,190 60,180 20,100 Z" fill="#9FC3DD" stroke={INK} strokeWidth={9} />
		<path d="M150,40 C180,10 220,20 240,50 Z" fill="#7FA7C9" stroke={INK} strokeWidth={7} />
		<path d="M120,60 C140,90 140,110 120,140" fill="none" stroke={INK} strokeWidth={6} />
		<circle cx={72} cy={88} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<circle cx={76} cy={88} r={6} fill={INK} />
		<path d="M28,112 C40,118 52,118 60,112" fill="none" stroke={INK} strokeWidth={5} />
	</Svg>
);

// loaf of bread; spots = mould/ergot dots, bite = notch on the left end
const Loaf: React.FC<{w?: number; spots?: string; bite?: boolean}> = ({w = 300, spots, bite}) => (
	<Svg w={w} h={w * 0.56} vb="0 0 300 168">
		<path
			d={bite ? 'M60,150 C30,150 20,130 26,112 C40,112 46,98 40,86 C52,80 52,66 44,58 C60,30 120,16 160,18 C230,20 286,60 286,110 C286,146 250,154 220,154 Z' : 'M60,150 C20,150 10,110 30,80 C60,30 120,16 160,18 C230,20 286,60 286,110 C286,146 250,154 220,154 Z'}
			fill="#D9A25A"
			stroke={INK}
			strokeWidth={9}
		/>
		{[100, 150, 200].map((x) => <path key={x} d={`M${x},50 C${x + 16},62 ${x + 20},80 ${x + 14},96`} fill="none" stroke="#9A6A30" strokeWidth={8} />)}
		{spots && [[80, 110, 11], [130, 70, 9], [176, 118, 13], [232, 84, 10], [250, 128, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={spots} stroke={INK} strokeWidth={4} />)}
	</Svg>
);

// big boulder with a label that fits
const Boulder: React.FC<{w: number; label: string}> = ({w, label}) => (
	<Svg w={w} h={w * 0.66} vb="0 0 300 198">
		<path d="M24,182 C0,130 30,50 100,30 C170,8 262,30 284,100 C300,160 260,190 160,190 C90,192 44,192 24,182 Z" fill={F.rock} stroke={INK} strokeWidth={9} />
		<path d="M70,74 l34,-14 M210,60 l26,18" stroke="#7E7A73" strokeWidth={8} />
		<text x={152} y={140} textAnchor="middle" fontFamily={BIG} fontSize={label.length > 6 ? 46 : 54} fill={F.bone} stroke={INK} strokeWidth={4} paintOrder="stroke">{label}</text>
	</Svg>
);

// mammoth silhouette, facing right
const Mammoth: React.FC<{w?: number}> = ({w = 1000}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 1000 800">
		<path
			d="M130,560 C70,380 170,170 400,140 C560,120 700,170 790,250 C870,300 910,380 895,470 C888,540 880,610 905,700 C912,750 860,760 848,712 C830,640 826,580 805,540 L800,790 L690,790 L680,620 L340,620 L330,790 L220,790 L212,610 C170,610 140,590 130,560 Z"
			fill="#4A3F4F"
			stroke={INK}
			strokeWidth={12}
		/>
		<path d="M250,220 l30,40 M330,180 l20,44 M420,160 l14,46 M520,160 l6,46" stroke="#2E2632" strokeWidth={12} />
		<path d="M832,470 C860,600 960,630 990,540 C950,590 890,580 862,450 Z" fill={F.bone} stroke={INK} strokeWidth={9} />
		<circle cx={800} cy={370} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
		<circle cx={806} cy={370} r={7} fill={INK} />
		<path d="M770,330 L826,346" stroke={INK} strokeWidth={9} />
	</Svg>
);

// green chalkboard
const Chalkboard: React.FC<{w: number; h: number; lines: string[]; size?: number}> = ({w, h, lines, size = 96}) => (
	<div style={{position: 'relative', width: w, height: h, background: '#2F4A3A', border: `14px solid ${DARKWOOD}`, borderRadius: 12, boxSizing: 'border-box', outline: `${LW}px solid ${INK}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: size, lineHeight: 1.05, color: '#F3F3EA'}}>
		{lines.map((l) => <div key={l}>{l}</div>)}
	</div>
);

// medieval pointed shoe (brown, NOT the red cure shoe)
const Shoe: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 260 130">
		<path d="M20,20 C14,70 14,110 34,118 C90,124 190,122 250,96 C258,86 246,78 214,76 C170,72 130,56 116,20 Z" fill="#8B5A2B" stroke={INK} strokeWidth={8} />
		<path d="M20,20 C50,32 90,32 116,20" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);

// little town icon (houses + church tower), bottom centre = ground
const Town: React.FC<{w?: number}> = ({w = 180}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 180 144">
		<path d="M10,140 L10,80 L40,56 L70,80 L70,140 Z" fill="#E9C98F" stroke={INK} strokeWidth={6} />
		<path d="M110,140 L110,70 L140,48 L170,70 L170,140 Z" fill="#E9C98F" stroke={INK} strokeWidth={6} />
		<path d="M70,140 L70,40 L90,6 L110,40 L110,140 Z" fill={STONE} stroke={INK} strokeWidth={6} />
		<path d="M10,80 L40,56 L70,80 Z M110,70 L140,48 L170,70 Z" fill={RED} stroke={INK} strokeWidth={5} />
		<rect x={82} y={70} width={16} height={22} rx={8} fill={INK} />
	</Svg>
);

// lightning bolt
const Bolt: React.FC<{w?: number; color?: string}> = ({w = 90, color = '#FFD23F'}) => (
	<Svg w={w} h={w * 1.8} vb="0 0 100 180">
		<path d="M60,4 L14,96 L48,96 L30,176 L88,70 L54,70 L76,4 Z" fill={color} stroke={INK} strokeWidth={7} />
	</Svg>
);

// spiral symbol
const Spiral: React.FC<{s?: number; rot?: number; color?: string}> = ({s = 1, rot = 0, color = INK}) => (
	<svg width={140 * s} height={140 * s} viewBox="-70 -70 140 140" style={{overflow: 'visible', display: 'block', transform: `rotate(${rot}deg)`}}>
		<path d="M0,0 C0,-10 12,-10 12,0 C12,16 -16,16 -16,0 C-16,-24 24,-24 24,0 C24,32 -30,32 -30,0 C-30,-40 38,-40 38,2 C38,46 -44,48 -46,4" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
	</svg>
);

// four-point sparkle
const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={60 * s} h={60 * s} vb="0 0 60 60">
		<path d="M30,2 C33,22 38,27 58,30 C38,33 33,38 30,58 C27,38 22,33 2,30 C22,27 27,22 30,2 Z" fill="#FFE15A" stroke={INK} strokeWidth={4} />
	</Svg>
);

// music note
const Note: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={70 * s} h={100 * s} vb="0 0 70 100">
		<path d="M24,80 L24,10 L64,2 L64,70" fill="none" stroke={INK} strokeWidth={7} />
		<ellipse cx={14} cy={82} rx={14} ry={10} fill={INK} />
		<ellipse cx={54} cy={72} rx={14} ry={10} fill={INK} />
	</Svg>
);

// ---------- shots ----------
export const SHOTS_B: Record<string, React.FC> = {
	// "Proof three, and this one is a warning label."
	b301_1: () => {
		const f = useCurrentFrame();
		return (
			<ProofCard n={3} sub="WARNING">
				<div style={{transform: `rotate(${sway(f, 3, 30)}deg)`, transformOrigin: '50% 100%'}}>
					<Warning w={540} />
				</div>
			</ProofCard>
		);
	},
	// "You may have heard that around fifteen people died every day."
	b301_2: () => {
		const f = useCurrentFrame();
		const docH = 760;
		const s = docH / 300;
		const [hx, hy] = lieHead(1330, 460);
		return (
			<BG>
				<At x={1330} y={380}>
					<Board w={780} h={380}>
						<div style={{fontFamily: HAND, fontSize: 170, color: INK, lineHeight: 1}}>
							15 / DAY<span style={{color: RED}}>?</span>
						</div>
					</Board>
				</At>
				<RX x={520} y={1050} h={docH} r={{kind: 'physician', mouth: 'flat'}} rot={sway(f, 2.5, 10)} />
				<Shake x={520} y={1050 - docH + 120 * s} r={58 * s} />
				<Lie x={1330} h={460} r={{kind: 'townsman', mouth: 'o'}} />
				<At x={hx} y={hy - 150} rot={f * 4}>
					<Sym kind="stars" s={0.9} />
				</At>
			</BG>
		);
	},
	// "That claim shows up in later sources."
	b301_3: () => (
		<BG>
			<At x={960} y={590}>
				<Chronicle w={1400} head="15/DAY" />
			</At>
			<Layer>
				<path d="M470,700 C440,660 500,630 530,660 C560,620 620,650 600,690 C650,700 640,760 590,756 C590,800 520,800 510,760 C460,780 430,730 470,700 Z" fill={INK} />
				<circle cx={640} cy={790} r={14} fill={INK} />
				<circle cx={420} cy={660} r={9} fill={INK} />
			</Layer>
			<Pop x={1560} y={400} at={6} rot={7}>
				<div style={{width: 420, height: 330, background: '#FFE36B', border: `${LW}px solid ${INK}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 92, lineHeight: 1, color: INK, boxShadow: '8px 10px 0 rgba(0,0,0,0.15)'}}>
					<div>WRITTEN</div>
					<div style={{color: RED}}>LATER</div>
				</div>
			</Pop>
		</BG>
	),
	// "Historians doubt it. A lot."
	b301_4: () => (
		<BG>
			<RX x={700} y={1330} h={1350} r={{kind: 'historian', mouth: 'flat'}} over={HISTORIAN} />
			<Pop x={1440} y={560} at={4} rot={-12} origin="50% 50%">
				<Stamp text="DOUBT" size={170} />
			</Pop>
			<Word text="a lot." x={1460} y={720} size={110} at={28} rot={-6} color={RED} />
		</BG>
	),
	// KROG: "Krog check number. Fifteen sound big."
	b302_1: () => {
		const [hx, hy] = kp(620, 1110, 860, 352, 200);
		return (
			<BG>
				<Krog x={620} y={1110} h={860} talk p={K({right: 'hang', left: 'scratch', mouth: 'frown', eyes: 'squint', brow: 'raised', glasses: true})} />
				<At x={hx + 230} y={hy - 300}>
					<Sym kind="qq" s={0.9} />
				</At>
				<Base x={1430} y={1090}>
					<Svg w={600} h={760} vb="0 0 600 760">
						<rect x={280} y={340} width={40} height={420} fill={DARKWOOD} stroke={INK} strokeWidth={8} />
						<path d="M40,60 L560,40 L570,380 L30,400 Z" fill="#E9C98F" stroke={INK} strokeWidth={10} />
						<text x={300} y={330} textAnchor="middle" fontFamily={BIG} fontSize={280} fill={INK}>15</text>
					</Svg>
				</Base>
			</BG>
		);
	},
	// KROG: "Krog ask for receipt."
	b302_2: () => {
		const f = useCurrentFrame();
		const L = 60 + 820 * ease(f, 0, 12);
		const zig = Array.from({length: 11}, (_, i) => `L${520 - i * 52},${L + (i % 2 ? 22 : 0)}`).join(' ');
		return (
			<BG>
				<Layer>
					<g transform="translate(700 60)">
						<path d={`M0,0 L520,0 L520,${L} ${zig} L0,${L} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
						<g fontFamily={HAND} fill={INK}>
							<text x={260} y={110} textAnchor="middle" fontSize={84}>RECEIPT</text>
							{L > 200 && <path d="M40,160 L480,160" stroke={INK} strokeWidth={5} strokeDasharray="14 12" />}
							{L > 300 && <text x={40} y={270} fontSize={64}>15 / DAY</text>}
							{L > 420 && <text x={40} y={390} fontSize={64}>PROOF:</text>}
							{L > 420 && <path d="M250,392 L480,392" stroke="#9AA3AA" strokeWidth={6} strokeDasharray="4 14" />}
							{L > 560 && <path d="M40,480 L480,480" stroke={INK} strokeWidth={5} strokeDasharray="14 12" />}
						</g>
					</g>
				</Layer>
				<Pop x={960} y={830} at={14} rot={-10} origin="50% 50%">
					<Stamp text="NONE" size={150} />
				</Pop>
			</BG>
		);
	},
	// "The honest version: some dancers may have died of exhaustion, strokes, or heart trouble."
	b303_1: () => {
		const f = useCurrentFrame();
		const dancers: {x: number; kind: RomanKind; headRight?: boolean; sym: 'zzz' | 'stars'}[] = [
			{x: 330, kind: 'townswoman', sym: 'zzz'},
			{x: 830, kind: 'musician', sym: 'stars'},
			{x: 1290, kind: 'townsman', headRight: true, sym: 'zzz'},
		];
		const docH = 560;
		return (
			<BG>
				<Word text="MAYBE SOME" y={120} size={100} />
				{dancers.map((d, i) => {
					const [hx, hy] = lieHead(d.x, 360, d.headRight);
					return (
						<React.Fragment key={d.x}>
							<Lie x={d.x} h={360} headRight={d.headRight} r={{kind: d.kind, mouth: d.sym === 'zzz' ? 'flat' : 'o'}} over={d.sym === 'zzz' ? SHUT : undefined} />
							<Pop x={hx + (d.sym === 'zzz' ? 60 : 0)} y={hy - 70} at={6 + i * 10} rot={d.sym === 'stars' ? sway(f, 10, 20) : 0}>
								<Sym kind={d.sym} s={0.75} />
							</Pop>
						</React.Fragment>
					);
				})}
				<RX x={1700} y={GROUND} h={docH} r={{kind: 'physician', mouth: 'flat', flip: true}} rot={sway(f, 2.5, 10)} />
				<Shake x={1700} y={GROUND - docH + (120 * docH) / 300} r={(58 * docH) / 300} />
			</BG>
		);
	},
	// "How many, nobody knows."
	b303_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Word text="HOW MANY?" y={120} size={100} />
				<At x={960} y={600} rot={sway(f, 3, 40)}>
					<div style={{fontFamily: BIG, fontSize: 640, lineHeight: 1, color: RED, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill'}}>?</div>
				</At>
				{[[480, 420, -16, 4], [1450, 380, 14, 9], [1380, 800, -8, 14]].map(([x, y, r, at]) => (
					<Word key={x} text="?" x={x} y={y} size={200} rot={r} at={at} big color={GOLD} />
				))}
			</BG>
		);
	},
	// "The records from that summer are thin,"
	b303_3: () => (
		<BG>
			<Word text="RECORDS" y={110} size={100} />
			<Base x={960} y={1040} rot={-2}>
				<Svg w={760} h={820} vb="0 0 760 820">
					<path d="M30,20 L730,30 L720,300 L700,330 L728,380 L704,440 L732,520 L700,600 L726,700 L700,800 L60,808 L40,700 L66,620 L30,540 L60,460 L28,380 L52,300 Z" fill="#F3EBD3" stroke={INK} strokeWidth={10} />
					<text x={380} y={110} textAnchor="middle" fontFamily={HAND} fontSize={64} fill={INK}>SUMMER 1518</text>
					{[180, 230, 280, 330].map((y, i) => <path key={y} d={`M90,${y} C250,${y - 10} 450,${y + 8} ${640 - i * 90},${y}`} fill="none" stroke="#B0A588" strokeWidth={9} />)}
				</Svg>
			</Base>
			<Pop x={1000} y={720} at={6} rot={-12} origin="50% 50%">
				<Stamp text="THIN" size={170} />
			</Pop>
		</BG>
	),
	// "and stories got bigger every time someone retold them."
	b303_4: () => {
		const f = useCurrentFrame();
		const grow = 0.55 + 0.45 * ease(f, 10, 30);
		const panel = (x: number, bg: string, children: React.ReactNode) => (
			<div style={{position: 'absolute', left: x, top: 240, width: 820, height: 760, background: bg, border: `${LW + 2}px solid ${INK}`, borderRadius: 28, overflow: 'hidden', boxSizing: 'border-box'}}>{children}</div>
		);
		return (
			<BG>
				<Word text="RETOLD 1x" x={530} y={140} size={96} />
				<Word text="RETOLD 5x" x={1390} y={140} size={96} />
				{panel(120, PANEL_L, <At x={410} y={380}><Fish w={240} /></At>)}
				{panel(980, PANEL_R, (
					<At x={420} y={380}>
						<div style={{transform: `scale(${grow})`}}>
							<Fish w={1200} />
						</div>
					</At>
				))}
			</BG>
		);
	},
	// KROG: "Krog trust source. Source is Krog cousin."
	b305_1: () => {
		const [cx, cy] = kp(1420, 1000, 520, 352, 114, true);
		return (
			<BG>
				<Krog x={700} y={1110} h={860} talk p={K({right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'})} />
				<Krog x={1420} y={1000} h={520} p={{flip: true, hat: 'furhat', eyes: 'squint', mouth: 'smirk', brow: 'angry', right: 'hang', left: 'hang'}} />
				<Word text="cousin" x={cx} y={cy - 170} size={80} at={10} />
				<At x={cx} y={cy - 80} rot={90}>
					<div style={{opacity: 1}}>
						<svg width={110} height={60} style={{overflow: 'visible', display: 'block'}}>
							<path d="M5,30 L80,30 M55,8 L90,30 L55,52" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</div>
				</At>
			</BG>
		);
	},
	// KROG: "Cousin lie."
	b305_2: () => (
		<BG>
			<Base x={960} y={1030}>
				<Svg w={1100} h={820} vb="0 0 1100 820">
					<path d="M60,800 L40,120 C40,30 120,10 200,14 L900,14 C990,10 1060,40 1060,120 L1050,800 Z" fill={F.rock} stroke={INK} strokeWidth={12} />
					<path d="M120,700 l60,-40 l20,50 M960,200 l-50,40 l30,30" fill="none" stroke="#7E7A73" strokeWidth={8} />
					<text x={550} y={220} textAnchor="middle" fontFamily={HAND} fontSize={110} fill="#3A3530">COUSIN SAY:</text>
					<text x={550} y={420} textAnchor="middle" fontFamily={BIG} fontSize={150} fill="#3A3530">50 MAMMOTH</text>
				</Svg>
			</Base>
			<At x={560} y={690}><div style={{transform: 'scale(0.2)'}}><Mammoth w={1000} /></div></At>
			<At x={1360} y={690}><div style={{transform: 'scale(0.2) scaleX(-1)'}}><Mammoth w={1000} /></div></At>
			<Pop x={980} y={1010} at={4} rot={-10} origin="50% 50%">
				<Stamp text="NOT TRUE" size={150} />
			</Pop>
		</BG>
	),
	// "Proof four. This was not the first time."
	b401_1: () => {
		const f = useCurrentFrame();
		const flip = step(f, 8) % 2 === 0;
		return (
			<ProofCard n={4} sub="NOT THE FIRST">
				<Svg w={560} h={440} vb="0 0 560 440">
					<DancerG x={150} y={430} s={2.2} flip={flip} />
					<DancerG x={420} y={430} s={2.2} flip={!flip} />
				</Svg>
			</ProofCard>
		);
	},
	// "In thirteen seventy four, crowds danced through towns along the Rhine, including Aachen."
	b401_2: () => {
		const f = useCurrentFrame();
		const towns: [number, number, number][] = [[300, 470, 4], [760, 420, 14], [1190, 470, 24], [1640, 420, 34]];
		return (
			<BG>
				<Word text="1374" y={110} size={120} big color={GOLD} />
				<Layer>
					<path d="M-40,640 C300,520 520,720 860,620 C1180,530 1400,700 1960,560" fill="none" stroke={INK} strokeWidth={96} />
					<path d="M-40,640 C300,520 520,720 860,620 C1180,530 1400,700 1960,560" fill="none" stroke={WATER} strokeWidth={80} />
					<path d="M200,610 C260,592 300,596 340,606 M1300,640 C1360,656 1420,660 1480,650" fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.8} />
				</Layer>
				<Word text="RHINE" x={1060} y={600} size={64} color={BLUE} rot={-6} />
				{towns.map(([x, y, at]) => (
					<Pop key={x} x={x} y={y} at={at}>
						<Town w={190} />
					</Pop>
				))}
				<Word text="AACHEN" x={300} y={260} size={72} at={4} />
				{Array.from({length: 7}, (_, i) => {
					const x = 120 + i * 150 + f * 4;
					const flip = (step(f, 7) + i) % 2 === 0;
					return (
						<Base key={i} x={x} y={900}>
							<Roman kind={(['townsman', 'townswoman', 'musician'] as RomanKind[])[i % 3]} h={150} run arm="up" flip={flip} />
						</Base>
					);
				})}
			</BG>
		);
	},
	// "Strasbourg was the sequel."
	b401_3: () => (
		<BG>
			<At x={960} y={540}>
				<Poster w={660} />
			</At>
			<Pop x={1550} y={430} at={8} rot={12} origin="50% 50%">
				<div style={{width: 260, height: 260, borderRadius: 130, background: '#FFD23F', border: `${LW}px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 64, color: INK, textAlign: 'center', lineHeight: 1}}>
					NEW!
				</div>
			</Pop>
		</BG>
	),
	// KROG: "Krog hate sequel. Sequel always worse."
	b402_1: () => {
		const f = useCurrentFrame();
		const [hx, hy] = kp(700, 1720, 1520, 352, 200);
		return (
			<BG>
				<Krog x={700} y={1720} h={1520} talk p={K({right: 'hang', left: 'hang', mouth: 'frown', eyes: 'squint', brow: 'angry'})} />
				<At x={hx + 230} y={hy - 300} rot={sway(f, 4, 16)}>
					<Sym kind="vein" s={1.2} />
				</At>
				<At x={1560} y={560}>
					<Poster w={380} />
				</At>
				<Pop x={1560} y={560} at={52} origin="50% 50%">
					<div style={{transform: 'translateY(50%)'}}>
						<RedX w={420} h={540} />
					</div>
				</Pop>
			</BG>
		);
	},
	// KROG: "Krog still watch."
	b402_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<At x={1540} y={470}>
					<Poster w={480} />
				</At>
				<Krog x={760} y={1080} h={820} p={K({right: 'hang', left: 'hang', mouth: 'grin', eyes: 'wide', brow: 'normal', sit: true, seat: WOOD})} />
				<Base x={1080} y={1000}>
					<Svg w={240} h={300} vb="0 0 240 300">
						{[[60, 70], [110, 50], [160, 64], [86, 40], [140, 34], [190, 80], [40, 90]].map(([x, y], i) => (
							<circle key={i} cx={x} cy={y + (i === 2 ? sway(f, 6, 10) : 0)} r={26} fill="#FFF6DA" stroke={INK} strokeWidth={5} />
						))}
						<path d="M20,90 L220,90 L190,296 L50,296 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} />
						{[60, 100, 140, 180].map((x) => <path key={x} d={`M${x},92 L${x - 4 + (x - 120) * -0.1},294`} stroke={RED} strokeWidth={16} />)}
						<path d="M20,90 L220,90 L190,296 L50,296 Z" fill="none" stroke={INK} strokeWidth={8} />
					</Svg>
				</Base>
			</BG>
		);
	},
	// "So what was going on?"
	b403_1: () => {
		const womanH = 470;
		return (
			<BG>
				<Word text="WHAT HAPPENED?" y={120} size={100} />
				<Base x={420} y={GROUND}>
					<Svg w={520} h={680} vb="0 0 520 680">
						<rect x={240} y={420} width={40} height={260} fill={DARKWOOD} stroke={INK} strokeWidth={8} />
						<path d="M30,40 L490,24 L500,440 L20,452 Z" fill="#E9C98F" stroke={INK} strokeWidth={10} />
						<text x={260} y={380} textAnchor="middle" fontFamily={BIG} fontSize={360} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">?</text>
					</Svg>
				</Base>
				<Krog x={960} y={GROUND} h={600} p={K({right: 'shrug', left: 'shrug', mouth: 'flat', eyes: 'side', brow: 'raised'})} />
				<RX x={1330} y={GROUND} h={womanH} r={{kind: 'townswoman', mouth: 'flat', flip: true}} over={SHUT} rot={-14} />
				<At x={1380} y={500}>
					<Sym kind="sweat" s={0.5} />
				</At>
			</BG>
		);
	},
	// "The classic suspect is ergot, a fungus that grows on rye and can poison bread."
	b403_1b: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Word text="SUSPECT: ERGOT" y={110} size={100} />
				<div style={{position: 'absolute', left: 100, top: 200, width: 840, height: 820, background: PANEL_L, border: `${LW + 2}px solid ${INK}`, borderRadius: 28, overflow: 'hidden', boxSizing: 'border-box'}}>
					<svg width={840} height={820} style={{position: 'absolute'}}>
						{[140, 260, 380, 500, 620, 740].map((y) => <path key={y} d={`M0,${y} L840,${y}`} stroke="#9AA3AA" strokeWidth={4} />)}
						{[140, 260, 380, 500, 620, 740].map((y, i) => <text key={y} x={20} y={y - 10} fontFamily={HAND} fontSize={34} fill="#7E8890">{6 - i} ft</text>)}
						<g transform={`translate(420 ${430 + sway(f, 4, 50)})`}>
							<path d="M-70,-270 C-140,-180 -120,120 -40,250 C0,290 50,270 70,200 C110,40 90,-180 30,-280 C10,-310 -40,-310 -70,-270 Z" fill={ERGOT} stroke={INK} strokeWidth={10} />
							<path d="M-40,-200 C-60,-100 -50,60 -10,180" fill="none" stroke="#5A3A5A" strokeWidth={10} />
							<circle cx={-28} cy={-150} r={22} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
							<circle cx={32} cy={-150} r={22} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
							<circle cx={step(f, 20) % 2 ? -20 : -36} cy={-148} r={9} fill={INK} />
							<circle cx={step(f, 20) % 2 ? 40 : 24} cy={-148} r={9} fill={INK} />
							<path d="M-56,-186 L-4,-172 M58,-186 L8,-172" stroke="#E3D6E3" strokeWidth={8} />
							<path d="M-20,-96 C0,-104 20,-104 34,-96" fill="none" stroke="#E3D6E3" strokeWidth={7} />
						</g>
						<rect x={240} y={560} width={360} height={150} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
						<text x={420} y={660} textAnchor="middle" fontFamily={BIG} fontSize={84} fill={INK}>ERGOT</text>
						<path d="M300,560 L380,470 M540,560 L460,470" stroke={INK} strokeWidth={6} />
					</svg>
				</div>
				<div style={{position: 'absolute', left: 980, top: 200, width: 840, height: 820, background: PANEL_R, border: `${LW + 2}px solid ${INK}`, borderRadius: 28, overflow: 'hidden', boxSizing: 'border-box'}}>
					<Pop x={200} y={780} at={20}>
						<Rye w={190} ergot />
					</Pop>
					<Pop x={560} y={720} at={70}>
						<Loaf w={460} spots={ERGOT} />
					</Pop>
					<Word text="rye" x={200} y={100} size={80} at={20} />
					<Word text="bread" x={560} y={340} size={80} at={70} />
				</div>
			</BG>
		);
	},
	// "Ergot can cause hallucinations and painful cramps."
	b403_2: () => {
		const f = useCurrentFrame();
		const flash = step(f, 4) % 2 === 0;
		return (
			<BG>
				<Word text="BAD BREAD" y={110} size={100} />
				<Base x={960} y={1060}>
					<Svg w={900} h={820} vb="0 0 900 820">
						<path d="M120,810 L120,330 C40,300 30,120 200,70 C330,30 570,30 700,70 C870,120 860,300 780,330 L780,810 Z" fill="#9A6A30" stroke={INK} strokeWidth={14} />
						<path d="M160,790 L160,345 C90,310 90,150 230,110 C340,78 560,78 670,110 C810,150 810,310 740,345 L740,790 Z" fill="#F3D9A0" />
						{[[240, 520, 22], [650, 600, 26], [300, 730, 18], [600, 420, 16], [460, 760, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={ERGOT} stroke={INK} strokeWidth={5} />)}
						<path d="M360,600 C400,640 500,640 540,600 C500,580 400,580 360,600 Z" fill={F.mouth} stroke={INK} strokeWidth={8} />
					</Svg>
				</Base>
				<At x={830} y={540}><div style={{background: '#FFFFFF', borderRadius: 80, border: `6px solid ${INK}`}}><Spiral s={1.1} rot={f * 14} /></div></At>
				<At x={1090} y={540}><div style={{background: '#FFFFFF', borderRadius: 80, border: `6px solid ${INK}`}}><Spiral s={1.1} rot={-f * 14} /></div></At>
				<At x={1380} y={280}><Spiral s={1.3} rot={f * 10} color="#8A4FB0" /></At>
				<At x={360} y={560} rot={-14}>{flash && <Bolt w={110} />}</At>
				<At x={1560} y={640} rot={18}>{!flash && <Bolt w={110} />}</At>
				<At x={330} y={830} rot={10}>{!flash && <Bolt w={80} />}</At>
				<At x={1590} y={360} rot={-8}>{flash && <Bolt w={80} />}</At>
			</BG>
		);
	},
	// "The problem? Ergot makes your muscles convulse, not dance in rhythm for hours."
	b404_1: () => {
		const f = useCurrentFrame();
		const jx = step(f, 2) % 2 ? 9 : -9;
		const jr = step(f, 3) % 2 ? 4 : -4;
		const dflip = step(f, 12) % 2 === 0;
		const notes: [number, number, number][] = [[1260, 380, 0], [1730, 320, 10], [1700, 600, 20], [1250, 640, 30]];
		return (
			<BG>
				<Word text="SHAKING" x={480} y={130} size={100} />
				<Word text="DANCING" x={1480} y={130} size={100} />
				<Word text="≠" x={960} y={560} size={260} big color={RED} />
				<RX x={480 + jx} y={GROUND} h={560} r={{kind: 'townsman', mouth: 'scream', eyes: 'wide', arm: step(f, 3) % 2 ? 'out' : 'up'}} rot={jr} />
				<Layer>
					<g stroke={INK} strokeWidth={7} fill="none">
						<path d={`M${220 + jx},400 l-30,20 l30,20 l-30,20 l30,20`} />
						<path d={`M${740 - jx},400 l30,20 l-30,20 l30,20 l-30,20`} />
						<path d={`M${250 - jx},800 l-30,20 l30,20 l-30,20`} />
						<path d={`M${710 + jx},800 l30,20 l-30,20 l30,20`} />
					</g>
				</Layer>
				<Word text="(ergot)" x={480} y={1040} size={60} color="#6B6B6B" />
				<Base x={1480} y={GROUND} rot={dflip ? 6 : -6}>
					<Roman kind="townswoman" h={560} run arm="up" flip={dflip} mouth="smile" />
				</Base>
				{notes.map(([x, y, at]) => (
					<Pop key={x + '-' + y} x={x} y={y + sway(f, 10, 30, at)} at={at}>
						<Note s={1} />
					</Pop>
				))}
				<Word text="(1518)" x={1480} y={1040} size={60} color="#6B6B6B" />
			</BG>
		);
	},
	// "Most historians doubt it."
	b404_2: () => {
		const f = useCurrentFrame();
		const h = 760;
		const s = h / 300;
		return (
			<BG>
				<Word text="MOSTLY DOUBTED" y={110} size={100} />
				<RX x={600} y={1050} h={h} r={{kind: 'historian', mouth: 'flat', arm: 'out'}} over={HISTORIAN} rot={sway(f, 2, 10)} />
				<Shake x={600} y={1050 - h + 120 * s} r={58 * s} />
				<At x={1180} y={700} rot={-4}>
					<Svg w={520} h={380} vb="0 0 520 380">
						<path d="M10,40 L190,40 L220,10 L340,10 L360,40 L510,40 L510,370 L10,370 Z" fill="#E8C35A" stroke={INK} strokeWidth={9} />
						<text x={260} y={130} textAnchor="middle" fontFamily={HAND} fontSize={64} fill={INK}>ERGOT THEORY</text>
					</Svg>
				</At>
				<Pop x={1190} y={880} at={6} rot={-10} origin="50% 50%">
					<Stamp text="NOPE" size={120} />
				</Pop>
			</BG>
		);
	},
	// "Nobody has ever convulsed through a whole polka."
	b404_3: () => {
		const f = useCurrentFrame();
		const draw = ease(f, 2, 18);
		return (
			<BG>
				<Base x={960} y={1040} rot={1.5}>
					<Svg w={1200} h={860} vb="0 0 1200 860">
						<rect x={10} y={10} width={1180} height={840} rx={10} fill="#FFFDF2" stroke={INK} strokeWidth={10} />
						<text x={600} y={140} textAnchor="middle" fontFamily={BIG} fontSize={110} fill={INK}>POLKA</text>
						{[300, 560].map((y0) => (
							<g key={y0}>
								{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M80,${y0 + i * 26} L1120,${y0 + i * 26}`} stroke="#6B6B6B" strokeWidth={4} />)}
								{[180, 300, 420, 560, 680, 820, 940, 1060].map((x, i) => (
									<g key={x}>
										<ellipse cx={x} cy={y0 + 26 + ((i * 37) % 4) * 13} rx={20} ry={14} fill={INK} transform={`rotate(-20 ${x} ${y0 + 26 + ((i * 37) % 4) * 13})`} />
										<path d={`M${x + 18},${y0 + 22 + ((i * 37) % 4) * 13} L${x + 18},${y0 - 60 + ((i * 37) % 4) * 13}`} stroke={INK} strokeWidth={5} />
									</g>
								))}
							</g>
						))}
						<path
							d="M100,420 L180,330 L230,520 L300,300 L360,560 L420,340 L480,600 L540,280 L610,580 L680,320 L740,640 L800,300 L870,560 L940,340 L1000,620 L1100,380"
							fill="none"
							stroke={INK}
							strokeWidth={16}
							pathLength={1}
							strokeDasharray={1}
							strokeDashoffset={1 - draw}
						/>
					</Svg>
				</Base>
				<Pop x={960} y={540} at={20} origin="50% 50%">
					<div style={{transform: 'translateY(50%)'}}>
						<RedX w={700} h={600} />
					</div>
				</Pop>
				<Pop x={1500} y={900} at={24} rot={-10} origin="50% 50%">
					<Stamp text="FAILED" size={110} />
				</Pop>
			</BG>
		);
	},
	// KROG: "Krog eat bad bread once."
	b405_1: () => {
		const f = useCurrentFrame();
		const x = 760, y = 1720, h = 1520;
		const [hx, hy] = kp(x, y, h, 352, 210);
		const [px, py] = kp(x, y, h, 620, 334);
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={K({right: 'shrug', left: 'hang', mouth: 'frown', eyes: 'small', brow: 'worried'})} />
				<Layer>
					<ellipse cx={hx} cy={hy + 30} rx={230} ry={190} fill="#7FD15A" opacity={0.55} style={{mixBlendMode: 'multiply'}} />
				</Layer>
				<At x={hx - 330} y={hy - 140}>
					<Sym kind="sweat" s={0.8} />
				</At>
				<Base x={px} y={py + 10} rot={-8}>
					<Svg w={300} h={300} vb="0 0 300 300">
						<path d="M30,296 L30,110 C0,90 0,20 80,10 C140,2 200,4 240,14 C300,30 300,96 270,110 L270,296 Z" fill="#F3D9A0" stroke={INK} strokeWidth={10} />
						{[[90, 150, 26], [190, 200, 32], [120, 250, 20], [210, 90, 18]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={MOLD} stroke={INK} strokeWidth={5} />)}
					</Svg>
				</Base>
				<Layer>
					<g stroke={MOLD} strokeWidth={8} fill="none">
						<path d={`M${px - 60},${py - 340 + sway(f, 8, 20)} c-20,-30 20,-50 0,-80 c-20,-30 20,-50 0,-80`} />
						<path d={`M${px + 60},${py - 330 + sway(f, 8, 20, 10)} c-20,-30 20,-50 0,-80 c-20,-30 20,-50 0,-80`} />
					</g>
				</Layer>
			</BG>
		);
	},
	// KROG: "Krog not dance. Krog lie down and cry."
	b405_2: () => {
		const f = useCurrentFrame();
		const x = 1180, y = 690, h = 600;
		const [ex, ey] = kp(x, y, h, 330, 200);
		// rotate (ex,ey) by -90 around (x,y): (dx,dy) -> (dy,-dx)
		const tx = x + (ey - y), ty = y - (ex - x);
		return (
			<BG>
				<Base x={960} y={GROUND + 10}>
					<Svg w={1100} h={330} vb="0 0 1100 330">
						<path d="M30,320 C0,240 40,120 160,90 C360,40 760,40 950,80 C1070,110 1100,230 1070,320 Z" fill={F.rock} stroke={INK} strokeWidth={12} />
						<path d="M220,170 l60,-20 M760,140 l50,20 M500,230 l40,10" stroke="#7E7A73" strokeWidth={9} />
					</Svg>
				</Base>
				<div style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)', transformOrigin: `${x}px ${y}px`}}>
					<Krog x={x} y={y} h={h} talk p={K({right: 'hang', left: 'hang', mouth: 'frown', eyes: 'closed', brow: 'worried'})} />
				</div>
				<Layer>
					{Array.from({length: 7}, (_, i) => {
						const t = ((f + i * 6) % 42) / 42;
						return [-1, 1].map((d) => (
							<path key={i + '-' + d} d="M0,-22 C10,-6 14,4 14,10 C14,20 6,26 0,26 C-6,26 -14,20 -14,10 C-14,4 -10,-6 0,-22 Z" fill={WATER} stroke={INK} strokeWidth={4} transform={`translate(${tx + d * 360 * t} ${ty - 60 - 700 * t + 760 * t * t})`} />
						));
					})}
				</Layer>
				<Base x={1640} y={GROUND}>
					<Loaf w={260} spots={MOLD} />
				</Base>
			</BG>
		);
	},
	// "Proof five, the explanation many historians prefer."
	b501_1: () => {
		const f = useCurrentFrame();
		const flash = step(f, 6) % 3 === 0;
		return (
			<ProofCard n={5} sub="STRESS">
				<Svg w={560} h={480} vb="0 0 560 480">
					{flash && <path d="M250,290 L200,390 L250,390 L220,470 L310,360 L260,360 L290,290 Z" fill="#FFD23F" stroke={INK} strokeWidth={8} />}
					<path d="M90,300 C20,300 10,200 80,180 C70,100 170,60 230,110 C260,40 380,40 400,120 C470,100 540,160 500,230 C560,260 530,310 470,300 Z" fill="#8E8A98" stroke={INK} strokeWidth={12} />
					<circle cx={220} cy={200} r={14} fill={INK} />
					<circle cx={330} cy={200} r={14} fill={INK} />
					<path d="M190,160 L240,176 M360,160 L310,176" stroke={INK} strokeWidth={9} />
					<path d="M240,260 C260,240 290,240 310,260" fill="none" stroke={INK} strokeWidth={9} />
					<path d="M440,140 C450,160 456,172 456,180 C456,192 448,198 440,198 C432,198 424,192 424,180 C424,172 430,160 440,140 Z" fill={WATER} stroke={INK} strokeWidth={5} />
				</Svg>
			</ProofCard>
		);
	},
	// "Historian John Waller argues it was probably mass psychogenic illness,"
	b501_2: () => {
		const h = 760;
		return (
			<BG>
				<At x={1270} y={430}>
					<Chalkboard w={1060} h={520} lines={['MASS', 'PSYCHOGENIC', 'ILLNESS']} size={120} />
				</At>
				<RX x={430} y={1050} h={h} r={{kind: 'professor', mouth: 'o', arm: 'out'}} over={GLASSES} />
				<Base x={520} y={1090}>
					<Svg w={360} h={420} vb="0 0 360 420">
						<path d="M20,20 L340,20 L300,416 L60,416 Z" fill={WOOD} stroke={INK} strokeWidth={10} />
						<rect x={0} y={4} width={360} height={36} rx={8} fill={DARKWOOD} stroke={INK} strokeWidth={8} />
						<rect x={70} y={110} width={220} height={90} rx={8} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
						<text x={180} y={170} textAnchor="middle" fontFamily={HAND} fontSize={48} fill={INK}>J. WALLER</text>
					</Svg>
				</Base>
			</BG>
		);
	},
	// "which means stress can make real bodies do real things."
	b501_3: () => {
		const f = useCurrentFrame();
		const up = step(f, 8) % 2 === 0;
		const ang = up ? -28 : 28;
		const px = 1060, py = 860; // lever pivot
		const len = 300;
		const hx = px + Math.sin((ang * Math.PI) / 180) * len;
		const hy = py - Math.cos((ang * Math.PI) / 180) * len;
		return (
			<BG>
				<Word text="STRESS → FEET" y={100} size={96} />
				{/* brain */}
				<At x={520} y={560}>
					<Svg w={720} h={560} vb="0 0 720 560">
						<path d="M120,420 C30,400 20,280 80,230 C40,150 120,60 220,80 C260,20 400,20 440,70 C520,30 640,90 620,190 C700,240 690,380 600,410 C590,480 480,520 420,480 C360,530 230,520 200,470 C160,480 120,460 120,420 Z" fill="#F2A7B5" stroke={INK} strokeWidth={14} />
						<path d="M200,150 C240,190 200,230 250,260 M330,90 C320,150 380,170 350,230 M480,130 C450,180 520,210 500,270 M150,330 C210,320 230,370 290,350 M430,360 C470,320 530,350 560,320" fill="none" stroke="#C96F84" strokeWidth={10} />
						<circle cx={300} cy={300} r={30} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
						<circle cx={420} cy={300} r={30} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
						<circle cx={306} cy={304} r={12} fill={INK} />
						<circle cx={426} cy={304} r={12} fill={INK} />
						<path d="M270,250 L330,266 M450,250 L390,266" stroke={INK} strokeWidth={9} />
						<path d="M320,400 C340,380 380,380 400,400" fill="none" stroke={INK} strokeWidth={9} />
					</Svg>
				</At>
				<At x={170} y={330} rot={-10}><Sym kind="sweat" s={0.7} /></At>
				<At x={880} y={260} rot={14}><Sym kind="sweat" s={0.55} /></At>
				<Layer>
					{/* brain's little arm to the lever handle */}
					<path d={`M830,600 C900,620 ${hx - 60},${hy + 40} ${hx},${hy}`} fill="none" stroke={INK} strokeWidth={22} />
					<path d={`M830,600 C900,620 ${hx - 60},${hy + 40} ${hx},${hy}`} fill="none" stroke="#F2A7B5" strokeWidth={10} />
					{/* lever */}
					<path d={`M${px},${py} L${hx},${hy}`} stroke={INK} strokeWidth={22} />
					<path d={`M${px},${py} L${hx},${hy}`} stroke="#9AA3AA" strokeWidth={10} />
					<circle cx={hx} cy={hy} r={30} fill={RED} stroke={INK} strokeWidth={7} />
					<rect x={px - 110} y={py - 10} width={220} height={150} rx={14} fill="#E8C35A" stroke={INK} strokeWidth={9} />
					<text x={px} y={py + 95} textAnchor="middle" fontFamily={BIG} fontSize={64} fill={INK}>FEET</text>
					{/* rod to the shoe */}
					<path d={`M${px + 110},${py + 70} L1440,${py + 70} L1440,${up ? 760 : 860}`} fill="none" stroke={INK} strokeWidth={10} />
				</Layer>
				<At x={1560} y={up ? 700 : 820} rot={up ? -24 : 0}>
					<Shoe w={340} />
				</At>
			</BG>
		);
	},
	// "And Strasbourg was stressed."
	b502_1: () => {
		const f = useCurrentFrame();
		const a = -80 + 155 * ease(f, 2, 16) + (f > 16 ? (step(f, 2) % 2 ? 3 : -3) : 0);
		const cx = 960, cy = 860, R = 560;
		const arc = (a0: number, a1: number) => {
			const p = (a: number) => [cx + R * Math.sin((a * Math.PI) / 180), cy - R * Math.cos((a * Math.PI) / 180)];
			const [x0, y0] = p(a0);
			const [x1, y1] = p(a1);
			return `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`;
		};
		return (
			<BG>
				<Word text="STRESS: MAX" y={110} size={110} />
				<Layer>
					<path d={`M${cx - R - 50},${cy} A${R + 50},${R + 50} 0 0 1 ${cx + R + 50},${cy} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
					<path d={arc(-86, -30)} fill="none" stroke={GREEN} strokeWidth={70} strokeLinecap="butt" />
					<path d={arc(-30, 30)} fill="none" stroke="#FFD23F" strokeWidth={70} strokeLinecap="butt" />
					<path d={arc(30, 86)} fill="none" stroke={RED} strokeWidth={70} strokeLinecap="butt" />
					<text x={cx + 340} y={cy - 220} textAnchor="middle" fontFamily={BIG} fontSize={72} fill={RED}>MAX</text>
					<g transform={`rotate(${a} ${cx} ${cy})`}>
						<path d={`M${cx - 20},${cy} L${cx},${cy - R + 40} L${cx + 20},${cy} Z`} fill={INK} stroke={INK} strokeWidth={8} />
					</g>
					<circle cx={cx} cy={cy} r={46} fill={RED} stroke={INK} strokeWidth={10} />
				</Layer>
				{f > 16 && (
					<>
						<At x={1560} y={330} rot={sway(f, 5, 12)}><Sym kind="steam" s={1} /></At>
						<At x={380} y={330} rot={sway(f, 5, 12, 6)}><Sym kind="steam" s={1} /></At>
					</>
				)}
			</BG>
		);
	},
	// "Harsh winters, failed harvests, hunger, and disease had battered the region for years."
	b502_2: () => {
		const f = useCurrentFrame();
		const rocks: {label: string; at: number; dx: number; row: number}[] = [
			{label: 'WINTER', at: 4, dx: -170, row: 0},
			{label: 'HARVEST', at: 30, dx: 170, row: 0},
			{label: 'HUNGER', at: 56, dx: 0, row: 1},
			{label: 'DISEASE', at: 80, dx: 0, row: 2},
		];
		const n = rocks.filter((r) => f >= r.at).length;
		const sq = 1 - 0.08 * n;
		const h = 600;
		const s = h / 300;
		const headTop = GROUND - (300 - 62) * s * sq;
		const RW = 340;
		const RH = RW * 0.66 * 0.93;
		return (
			<BG>
				<Word text="FOR YEARS" x={1560} y={420} size={110} rot={-4} />
				<RX x={960} y={GROUND} h={h} r={{kind: 'townsman', mouth: n >= 3 ? 'scream' : 'o', eyes: 'wide', arm: 'up'}} sy={sq} />
				{rocks.map((r) => (
					<Pop key={r.label} x={960 + r.dx} y={headTop + 14 - r.row * RH} at={r.at}>
						<Boulder w={RW} label={r.label} />
					</Pop>
				))}
				{n >= 2 && <At x={1280} y={headTop + 60}><Sym kind="sweat" s={0.6} /></At>}
				{n >= 4 && <At x={640} y={headTop + 40}><Sym kind="sweat" s={0.5} /></At>}
			</BG>
		);
	},
	// KROG: "Krog know stress. Krog stress when mammoth come."
	b503_1: () => {
		const f = useCurrentFrame();
		const [hx, hy] = kp(1260, 1110, 860, 352, 200);
		const rise = 1 - ease(f, 0, 14);
		return (
			<BG>
				<At x={560} y={560 + 300 * rise}>
					<Mammoth w={1060} />
				</At>
				<Krog x={1260} y={1110} h={860} talk p={K({right: 'hang', left: 'hang', mouth: 'open', eyes: 'wide', brow: 'worried'})} />
				<At x={hx - 240} y={hy - 190 + (step(f, 10) % 3) * 12}><Sym kind="sweat" s={0.7} /></At>
				<At x={hx + 280} y={hy - 230 + (step(f, 10) % 2) * 14}><Sym kind="sweat" s={0.55} /></At>
			</BG>
		);
	},
	// KROG: "Krog not dance. Krog scream."
	b503_2: () => {
		const f = useCurrentFrame();
		const j = step(f, 2) % 2 ? 6 : -6;
		const [mx, my] = kp(960, 1720, 1520, 410, 280);
		return (
			<BG>
				<Krog x={960 + j} y={1720} h={1520} p={K({right: 'fistUp', left: 'fistUp', mouth: 'open', eyes: 'closed', brow: 'worried'})} />
				<Layer>
					<g stroke={INK} strokeWidth={10} fill="none">
						{[-40, -15, 10, 35].map((a, i) => {
							const r0 = 300 + (step(f, 3) % 2) * 20;
							const rr = (a * Math.PI) / 180;
							return <path key={i} d={`M${mx + 120 + Math.cos(rr) * r0},${my + Math.sin(rr) * r0} L${mx + 120 + Math.cos(rr) * (r0 + 120)},${my + Math.sin(rr) * (r0 + 120)}`} />;
						})}
					</g>
				</Layer>
			</BG>
		);
	},
	// "Add a local belief in Saint Vitus, said to curse sinners with uncontrollable dancing,"
	b504_1: () => {
		const f = useCurrentFrame();
		const zap = f >= 24;
		const kick = step(f, 5) % 2 === 0;
		return (
			<BG>
				<Word text="DANCE CURSE" y={100} size={100} />
				<div style={{position: 'absolute', left: 300, top: 190, width: 560, height: 680, background: '#3E5C8A', border: `22px solid ${GOLD}`, outline: `${LW}px solid ${INK}`, overflow: 'hidden', boxSizing: 'border-box'}}>
					<RX x={250} y={1000} h={980} r={{kind: 'athenian', mouth: 'smile', arm: 'out'}} over={HALO} />
				</div>
				<div style={{position: 'absolute', left: 400, top: 900, width: 360, height: 100, background: '#F3EBD3', border: `${LW}px solid ${INK}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 64, color: INK}}>ST VITUS</div>
				{zap && (
					<Layer>
						<path d="M870,560 L1010,520 L1060,600 L1200,560 L1250,650 L1390,620" fill="none" stroke={INK} strokeWidth={34} />
						<path d="M870,560 L1010,520 L1060,600 L1200,560 L1250,650 L1390,620" fill="none" stroke="#FFD23F" strokeWidth={18} />
					</Layer>
				)}
				<Layer>
					<g transform="translate(1520 960)" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
						<path d={kick && zap ? 'M-50,-300 L-60,-40' : 'M-50,-300 L-50,-40'} strokeWidth={30} fill="none" />
						<path d={kick && zap ? 'M50,-300 L130,-150' : 'M50,-300 L50,-40'} strokeWidth={30} fill="none" />
						<path d={kick && zap ? 'M-60,-40 L-60,-40' : ''} />
						<rect x={-90} y={-380} width={180} height={100} rx={20} fill="#8A6A44" strokeWidth={9} />
					</g>
				</Layer>
				<At x={kick && zap ? 1460 : 1470} y={930}><Shoe w={140} /></At>
				<At x={kick && zap ? 1680 : 1570} y={kick && zap ? 790 : 930} rot={kick && zap ? -40 : 0}><Shoe w={140} /></At>
				{zap && <At x={1740} y={700} rot={sway(f, 8, 16)}><Sym kind="motion" s={0.6} /></At>}
				<Word text="sinner" x={1520} y={1040} size={56} color="#6B6B6B" />
			</BG>
		);
	},
	// "and you get a perfect recipe."
	b504_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Base x={620} y={1000} rot={-3}>
					<div style={{width: 720, height: 820, background: '#FFFFFF', border: `${LW}px solid ${INK}`, borderRadius: 14, boxSizing: 'border-box', padding: '40px 60px', fontFamily: HAND, fontSize: 84, lineHeight: 1.25, color: INK}}>
						<div style={{fontFamily: BIG, fontSize: 80, color: RED, textAlign: 'center', marginBottom: 20}}>RECIPE: PANIC</div>
						<div>1 hunger</div>
						<div>1 fear</div>
						<div>1 saint</div>
						<div>stir!</div>
					</div>
				</Base>
				<Base x={1430} y={GROUND}>
					<Svg w={640} h={520} vb="0 0 640 520">
						{[[220, 150], [330, 110], [430, 160], [280, 70]].map(([x, y], i) => (
							<circle key={i} cx={x} cy={y - ((f * 3 + i * 20) % 60)} r={22 + (i % 2) * 8} fill="#B8E07A" stroke={INK} strokeWidth={6} />
						))}
						<path d="M420,40 L560,-120" stroke={DARKWOOD} strokeWidth={22} />
						<path d="M60,200 C40,420 160,500 320,500 C480,500 600,420 580,200 Z" fill="#3A3530" stroke={INK} strokeWidth={12} />
						<ellipse cx={320} cy={200} rx={270} ry={50} fill="#8FC24A" stroke={INK} strokeWidth={12} />
						<path d="M120,500 L100,520 M520,500 L540,520" stroke={INK} strokeWidth={14} />
					</Svg>
				</Base>
			</BG>
		);
	},
	// "If you believe a saint can make you dance, a brain under pressure may just obey."
	b504_3: () => {
		const f = useCurrentFrame();
		const twitch = f >= 70 && step(f, 5) % 2 === 0;
		return (
			<BG>
				<RX x={620} y={1060} h={1000} r={{kind: 'townswoman', mouth: 'o', eyes: 'wide', run: twitch}} />
				{f >= 70 && (
					<Layer>
						<g stroke={INK} strokeWidth={7} fill="none">
							<path d={`M${twitch ? 360 : 380},960 l-50,-10 M${twitch ? 350 : 370},1010 l-60,0`} />
							<path d={`M${twitch ? 900 : 880},960 l50,-10 M${twitch ? 910 : 890},1010 l60,0`} />
						</g>
					</Layer>
				)}
				<At x={1360} y={360}>
					<Bubble text="" w={760} think tail="left">
						<div style={{position: 'relative', width: 300, height: 360}}>
							<RX x={150} y={380} h={340} r={{kind: 'athenian', mouth: 'smile', arm: 'out'}} over={HALO} />
						</div>
					</Bubble>
				</At>
			</BG>
		);
	},
	// KROG: "Krog believe in bread saint. Bread saint never curse."
	b505_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Krog x={700} y={1110} h={860} talk p={K({right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'closed', brow: 'raised'})} />
				<Base x={1460} y={GROUND + 10}>
					<Svg w={360} h={420} vb="0 0 360 420">
						<rect x={60} y={40} width={240} height={380} fill={STONE} stroke={INK} strokeWidth={10} />
						<rect x={20} y={10} width={320} height={50} rx={8} fill={STONE} stroke={INK} strokeWidth={10} />
						<rect x={80} y={180} width={200} height={90} rx={8} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
						<text x={180} y={240} textAnchor="middle" fontFamily={HAND} fontSize={50} fill={INK}>ST BREAD</text>
					</Svg>
				</Base>
				<Base x={1460} y={GROUND - 400}>
					<Loaf w={340} />
				</Base>
				<At x={1460} y={GROUND - 640}>
					<svg width={300} height={90} style={{overflow: 'visible', display: 'block'}}>
						<ellipse cx={150} cy={45} rx={130} ry={30} fill="none" stroke={INK} strokeWidth={18} />
						<ellipse cx={150} cy={45} rx={130} ry={30} fill="none" stroke={GOLD} strokeWidth={10} />
					</svg>
				</At>
				{[[1250, 480, 0], [1690, 420, 12], [1700, 640, 24], [1230, 700, 6]].map(([x, y, sd]) => (
					<At key={x + '-' + y} x={x} y={y} rot={sway(f, 15, 30, sd)}>
						<div style={{transform: `scale(${0.8 + 0.3 * Math.abs(Math.sin((f + sd) / 10))})`}}><Sparkle s={1.1} /></div>
					</At>
				))}
			</BG>
		);
	},
	// KROG: "Bread saint just feed."
	b505_2: () => {
		const f = useCurrentFrame();
		const x = 900, y = GROUND, h = 600;
		const [mx, my] = kp(x, y, h, 440, 280);
		const chew = step(f, 5) % 2 === 0;
		return (
			<BG>
				<Krog x={x} y={y} h={h} p={K({right: 'shrug', left: 'hang', mouth: chew ? 'grin' : 'o', eyes: 'closed', brow: 'normal'})} />
				<Base x={mx + 150} y={my + 70} rot={-10}>
					<Loaf w={300} bite />
				</Base>
				<At x={mx + 170} y={my - 140} rot={-10}>
					<svg width={240} height={70} style={{overflow: 'visible', display: 'block'}}>
						<ellipse cx={120} cy={35} rx={104} ry={24} fill="none" stroke={INK} strokeWidth={16} />
						<ellipse cx={120} cy={35} rx={104} ry={24} fill="none" stroke={GOLD} strokeWidth={9} />
					</svg>
				</At>
				{Array.from({length: 12}, (_, i) => {
					const sx = 300 + ((i * 397) % 1300);
					const sy = ((i * 211 + f * 7) % 1100) - 60;
					return (
						<At key={i} x={sx} y={sy} rot={f * 3 + i * 30}>
							<Sparkle s={0.7 + (i % 3) * 0.2} />
						</At>
					);
				})}
				<At x={mx + 20} y={my + 120}><Sym kind="dots" s={0.4} /></At>
			</BG>
		);
	},
};
