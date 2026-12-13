import React from 'react';
// Builder group B: proof 3 (Oxford vs Aztecs, b3..), proof 4 (T-rex vs Stego, b4..), proof 5 (sharks vs trees, b5..).
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Arrow, Krog, Word, Roman, Sym, At, Pop, Stamp, Boom, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Pyramid, Phone, Timeline, TRex, Stego, Shark, Tree, Oxford, AztecTemple, GOLD, BLUE, GREEN, RED} from './props';
import type {Pin} from './props';

const LW = 8;
const WOOD = '#A8743F';
const WOOD_D = '#7A4F2A';
const SEA = '#7EC8E3';
const SEA_D = '#4F9CC4';
const DIRT = '#B88A55';
const PANEL_L = '#E6EEF3';
const PANEL_R = '#F3E6CF';
const CHALK = '#2F4A3A';
const GROUND = 1000;

// ---------- local helpers ----------
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (f: number, a: number, b: number) => {
	const t = clamp((f - a) / (b - a));
	return 1 - (1 - t) * (1 - t);
};
const sway = (f: number, amp = 1, period = 40, seed = 0) => Math.sin(((f + seed) / period) * Math.PI * 2) * amp;

// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// Krog head in viewBox: centre ~ (352,200), dome top ~ (352,114), eyes ~ (323,201)/(381,201)

// rotate/scale a child around its bottom centre, bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; sx?: number; sy?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, sx = 1, sy = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s * sx},${s * sy})`, transformOrigin: '50% 100%'}}>{children}</div>
);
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
// pop-in (scale spring) without the bottom anchor: centred
const PopC: React.FC<{at?: number; x: number; y: number; children: React.ReactNode; rot?: number}> = ({at = 0, x, y, children, rot = 0}) => (
	<Pop at={at} x={x} y={y} rot={rot} origin="50% 50%">
		<div style={{transform: 'translateY(50%)'}}>{children}</div>
	</Pop>
);

// Krog in pelt (default costume) placed by feet
const K = (p: KrogFlatProps = {}): KrogFlatProps => ({...p});

// Roman-style figure placed by feet with an overlay in its 200x300 viewBox
type RP = {kind?: RomanKind; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; flip?: boolean; arm?: 'up' | 'down' | 'out' | 'stab'; run?: boolean};
const RX: React.FC<{x: number; y: number; h: number; r: RP; over?: React.ReactNode}> = ({x, y, h, r, over}) => {
	const s = h / 300;
	const box: React.CSSProperties = {position: 'absolute', left: x - 100 * s, top: y - h, width: 200 * s, height: h};
	return (
		<>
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
		</>
	);
};

// title card "PROOF n": numbered circle + prop
const Proof: React.FC<{n: number; children: React.ReactNode; px?: number}> = ({n, children, px = 1240}) => {
	const f = useCurrentFrame();
	return (
		<BG>
			<Word text={`PROOF ${n}`} y={150} size={130} big color={GOLD} at={0} />
			<PopC x={640} y={600} at={2} rot={sway(f, 3, 50)}>
				<Svg w={420} h={420} vb="0 0 420 420">
					<circle cx={210} cy={210} r={190} fill={RED} stroke={INK} strokeWidth={12} />
					<circle cx={210} cy={210} r={150} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="14 18" />
					<text x={210} y={290} textAnchor="middle" fontFamily={BIG} fontSize={240} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">{n}</text>
				</Svg>
			</PopC>
			<Pop x={px} y={GROUND - 40} at={6}>
				{children}
			</Pop>
		</BG>
	);
};

// timeline card with animated drawing; gaps appear once the bar is drawn
const TL: React.FC<{pins: Pin[]; gaps?: {a: number; b: number; label: string; up?: boolean; color?: string}[]; y?: number; w?: number; size?: number; dur?: number; children?: React.ReactNode}> = ({pins, gaps = [], y = 640, w = 1640, size = 48, dur = 22, children}) => {
	const f = useCurrentFrame();
	const grow = ease(f, 0, dur);
	return (
		<>
			{children}
			<At x={960} y={y}>
				<Timeline w={w} pins={pins} gaps={f >= dur + 2 ? gaps : []} grow={grow} size={size} />
			</At>
		</>
	);
};
// screen x of a timeline pin for TL placed at default (w, centre 960)
const pinX = (x: number, w = 1640) => 960 - w / 2 + ((60 + x * 1380) / 1500) * w;
// screen y of the bar for TL at y (svg height = w*360/1500, bar at 200/360)
const barY = (y = 640, w = 1640) => y - (w * 360) / 1500 / 2 + (200 / 1500) * w;

// panel box for split shots (children positioned inside, panel-local coordinates)
const Panel: React.FC<{x: number; y: number; w: number; h: number; bg?: string; at?: number; children?: React.ReactNode}> = ({x, y, w, h, bg = PANEL_L, at = 0, children}) => {
	const f = useCurrentFrame();
	const s = ease(f, at, at + 8);
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `${LW + 2}px solid ${INK}`, borderRadius: 28, overflow: 'hidden', boxSizing: 'border-box', transform: `scale(${0.85 + 0.15 * s})`, opacity: s}}>
			{children}
		</div>
	);
};

// toy dinosaur on a little grey toy stand
const Toy: React.FC<{kind: 'rex' | 'stego'; w: number; flip?: boolean; rot?: number}> = ({kind, w, flip, rot = 0}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
		{kind === 'rex' ? <TRex w={w} flip={flip} mouth="open" /> : <Stego w={w} flip={flip} />}
		<div style={{width: w * 0.9, height: w * 0.07, marginTop: -w * 0.02, background: '#9AA3AA', border: `${Math.max(4, w / 60)}px solid ${INK}`, borderRadius: w * 0.04}} />
	</div>
);

const Lightbulb: React.FC<{s?: number; on?: boolean}> = ({s = 1, on = true}) => (
	<Svg w={220 * s} h={300 * s} vb="0 0 220 300">
		{on && [0, 1, 2, 3, 4].map((i) => {
			const a = (-160 + i * 35) * (Math.PI / 180);
			return <path key={i} d={`M${110 + Math.cos(a) * 92},${110 + Math.sin(a) * 92} L${110 + Math.cos(a) * 128},${110 + Math.sin(a) * 128}`} stroke={INK} strokeWidth={9} />;
		})}
		<path d="M110,36 C160,36 190,74 186,116 C182,150 150,166 146,200 L74,200 C70,166 38,150 34,116 C30,74 60,36 110,36 Z" fill={on ? '#FFE15A' : '#EEE'} stroke={INK} strokeWidth={LW} />
		<path d="M90,190 C90,150 80,130 96,120 C110,112 124,130 110,150 C104,160 130,160 130,190" fill="none" stroke="#C99A1A" strokeWidth={5} />
		<rect x={72} y={200} width={76} height={44} rx={8} fill="#9AA3AA" stroke={INK} strokeWidth={7} />
		<path d="M76,214 H144 M76,230 H144" stroke={INK} strokeWidth={4} />
		<path d="M92,244 L100,262 L120,262 L128,244" fill="#55555F" stroke={INK} strokeWidth={6} />
	</Svg>
);

const SpiralSym: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<Svg w={200 * s} h={200 * s} vb="-100 -100 200 200">
		<g transform={`rotate(${rot})`}>
			<path d="M0,0 a6,6 0 0 1 12,0 a18,18 0 0 1 -36,0 a30,30 0 0 1 60,0 a42,42 0 0 1 -84,0 a54,54 0 0 1 108,0 a66,66 0 0 1 -132,0" fill="none" stroke={INK} strokeWidth={10} />
		</g>
	</Svg>
);

const Tear: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={50 * s} h={70 * s} vb="0 0 50 70">
		<path d="M25,4 C34,24 44,36 44,48 C44,60 35,66 25,66 C15,66 6,60 6,48 C6,36 16,24 25,4 Z" fill={SEA} stroke={INK} strokeWidth={5} />
	</Svg>
);

const Trophy: React.FC<{w?: number}> = ({w = 220}) => (
	<Svg w={w} h={w * 1.25} vb="0 0 220 275">
		<path d="M50,30 C10,30 10,100 60,110 M170,30 C210,30 210,100 160,110" fill="none" stroke={INK} strokeWidth={22} />
		<path d="M50,30 C10,30 10,100 60,110 M170,30 C210,30 210,100 160,110" fill="none" stroke={GOLD} strokeWidth={10} />
		<path d="M40,16 H180 C180,100 150,140 110,150 C70,140 40,100 40,16 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		<rect x={96} y={148} width={28} height={50} fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={56} y={196} width={108} height={30} rx={6} fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={40} y={224} width={140} height={46} rx={8} fill={WOOD_D} stroke={INK} strokeWidth={7} />
		<text x={110} y={110} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#FFFFFF" stroke={INK} strokeWidth={5} paintOrder="stroke">1</text>
	</Svg>
);

// popcorn bucket (bottom-centre origin)
const Popcorn: React.FC<{w?: number}> = ({w = 200}) => (
	<Svg w={w} h={w * 1.2} vb="0 0 200 240">
		{[[50, 70], [80, 50], [115, 46], [148, 62], [66, 40], [100, 30], [134, 36], [160, 80], [36, 84]].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={22} fill="#FFF3C4" stroke={INK} strokeWidth={5} />
		))}
		<path d="M24,88 L176,88 L156,236 L44,236 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
		{[52, 86, 120].map((x) => <path key={x} d={`M${x},88 L${x + 6},236 L${x + 22},236 L${x + 22},88 Z`} fill={RED} />)}
		<path d="M24,88 L176,88 L156,236 L44,236 Z" fill="none" stroke={INK} strokeWidth={LW} />
	</Svg>
);
const Kernel: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={44 * s} h={44 * s} vb="0 0 44 44">
		<circle cx={22} cy={22} r={18} fill="#FFF3C4" stroke={INK} strokeWidth={5} />
	</Svg>
);

// a plain stump with rings (bottom centre origin)
const Stump: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={w * 0.62} vb="0 0 420 260">
		<path d="M30,250 C40,200 50,120 56,70 L364,70 C370,120 380,200 390,250 Z" fill={WOOD} stroke={INK} strokeWidth={LW} />
		<path d="M10,252 C30,226 60,240 80,250 M340,250 C360,236 390,230 410,252" fill={WOOD} stroke={INK} strokeWidth={7} />
		<ellipse cx={210} cy={70} rx={156} ry={40} fill="#E2B878" stroke={INK} strokeWidth={LW} />
		<ellipse cx={210} cy={70} rx={100} ry={24} fill="none" stroke={WOOD} strokeWidth={5} />
		<ellipse cx={210} cy={70} rx={48} ry={11} fill="none" stroke={WOOD} strokeWidth={5} />
		<path d="M110,120 C114,160 106,200 112,236 M200,124 C204,170 196,210 200,240 M300,118 C296,160 306,200 300,236" fill="none" stroke={WOOD_D} strokeWidth={6} />
	</Svg>
);

// sign on a post: board text (bottom centre origin = foot of post)
const PostSign: React.FC<{text: string; w?: number; size?: number; color?: string; post?: number}> = ({text, w = 520, size = 70, color = RED, post = 360}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{width: w, padding: '18px 10px', background: '#FFFDF3', border: `${LW + 2}px solid ${INK}`, borderRadius: 14, fontFamily: BIG, fontSize: size, color, textAlign: 'center', lineHeight: 1.05, boxSizing: 'border-box'}}>{text}</div>
		<div style={{width: 30, height: post, background: WOOD, border: `7px solid ${INK}`, borderTop: 'none', boxSizing: 'border-box'}} />
	</div>
);

// shark fin above a water line
const Fin: React.FC<{w?: number}> = ({w = 200}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 200 160">
		<path d="M30,150 C70,120 110,60 120,6 C150,50 170,110 176,150 Z" fill="#7F93A8" stroke={INK} strokeWidth={LW} />
	</Svg>
);
// wavy water band (svg, full width) top edge at y
const Water: React.FC<{x0: number; x1: number; y: number; y1?: number; f: number}> = ({x0, x1, y, y1 = 1100, f}) => {
	const ph = sway(f, 12, 30);
	let d = `M${x0 - 20},${y + 10}`;
	for (let x = x0; x < x1; x += 120) d += ` Q${x + 30},${y - 18 + ph * 0.3} ${x + 60},${y} T${x + 120},${y}`;
	d += ` L${x1},${y1} L${x0 + 140},${y1} Z`;
	return <path d={d} fill={SEA} stroke={INK} strokeWidth={LW} />;
};

// small sapling (bottom centre origin)
const Sapling: React.FC<{w?: number}> = ({w = 160}) => (
	<Svg w={w} h={w * 1.3} vb="0 0 160 208">
		<path d="M20,204 C30,176 130,176 140,204 Z" fill={DIRT} stroke={INK} strokeWidth={7} />
		<path d="M80,186 C80,140 84,110 80,70" fill="none" stroke={INK} strokeWidth={14} />
		<path d="M80,186 C80,140 84,110 80,70" fill="none" stroke="#7A5A2A" strokeWidth={5} />
		<path d="M80,110 C50,96 30,104 26,120 C44,130 66,126 80,110 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
		<path d="M82,80 C110,60 136,70 138,86 C120,98 96,96 82,80 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
		<path d="M80,72 C70,50 76,30 86,22 C96,36 94,56 80,72 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
	</Svg>
);

// chalkboard on two legs (bottom centre origin = floor)
const Chalkboard: React.FC<{w?: number; h?: number; children?: React.ReactNode}> = ({w = 1100, h = 560, children}) => (
	<div style={{position: 'relative', width: w, height: h + 260}}>
		<div style={{position: 'absolute', left: w * 0.12, top: h - 20, width: 26, height: 280, background: WOOD, border: `7px solid ${INK}`, boxSizing: 'border-box'}} />
		<div style={{position: 'absolute', right: w * 0.12, top: h - 20, width: 26, height: 280, background: WOOD, border: `7px solid ${INK}`, boxSizing: 'border-box'}} />
		<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: CHALK, border: `14px solid ${WOOD}`, outline: `7px solid ${INK}`, borderRadius: 10, boxSizing: 'border-box', overflow: 'hidden'}}>{children}</div>
	</div>
);

// continent blob (svg path in its own box)
const Land: React.FC<{w: number; d: string; vb: string; fill?: string}> = ({w, d, vb, fill = '#9CC27A'}) => {
	const [, , vw, vh] = vb.split(' ').map(Number);
	return (
		<Svg w={w} h={(w * vh) / vw} vb={vb}>
			<path d={d} fill={fill} stroke={INK} strokeWidth={LW} />
		</Svg>
	);
};

// crossed-out chat bubble
const DeadChat: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={220 * s} h={170 * s} vb="0 0 220 170">
		<path d="M20,10 H200 Q212,10 212,22 V102 Q212,114 200,114 H80 L44,150 L52,114 H20 Q8,114 8,102 V22 Q8,10 20,10 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
		{[70, 110, 150].map((x) => <circle key={x} cx={x} cy={62} r={11} fill={INK} />)}
		<path d="M24,20 L196,110 M196,20 L24,110" stroke={RED} strokeWidth={16} />
	</Svg>
);

// pelt Krog rendered sitting on a wooden stump: KrogFlat's built-in sit rock gets wood colours for this one render
const SetRock: React.FC<{c: string}> = ({c}) => {
	F.rock = c;
	return null;
};

// ---------------- shots ----------------
export const SHOTS_B: Record<string, React.FC> = {
	// "Proof three. Oxford University."
	b301_1: () => (
		<Proof n={3}>
			<Oxford w={470} />
		</Proof>
	),
	// "Teaching was happening there by ten ninety six."
	b301_2: () => {
		const f = useCurrentFrame();
		const wv = sway(f, 6, 24);
		return (
			<BG>
				<Pop x={960} y={GROUND + 40} at={0}>
					<div style={{position: 'relative'}}>
						<Oxford w={760} />
						{/* flagpole on the spire with a waving 1096 banner */}
						<div style={{position: 'absolute', left: 380 - 6, top: -150, width: 12, height: 170, background: INK}} />
						<div style={{position: 'absolute', left: 386, top: -150}}>
							<Svg w={330} h={140} vb="0 0 330 140">
								<path d={`M0,6 C80,${-6 + wv} 160,${18 - wv} 320,${4 + wv} L300,64 L320,${124 - wv} C160,${136 + wv} 80,${112 - wv} 0,126 Z`} fill={RED} stroke={INK} strokeWidth={LW} />
								<text x={150} y={92} textAnchor="middle" fontFamily={BIG} fontSize={72} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">1096</text>
							</Svg>
						</div>
					</div>
				</Pop>
				<Word text="OXFORD" x={330} y={420} size={86} rot={-6} at={6} />
				<At x={420} y={540} rot={40}><Arrow w={200} /></At>
			</BG>
		);
	},
	// "Students were already complaining about homework."
	b301_3: () => {
		const f = useCurrentFrame();
		const unroll = ease(f, 2, 18);
		const scroll = (
			<g>
				{/* huge scroll held in both hands, unrolling to the floor */}
				<rect x={176} y={176} width={110} height={10 + 104 * unroll} fill="#FFF6DA" stroke={INK} strokeWidth={5} />
				{Array.from({length: Math.floor(1 + 7 * unroll)}, (_, i) => <path key={i} d={`M190,${214 + i * 11} H${270 - (i % 3) * 14}`} stroke="#9AA3AA" strokeWidth={4} />)}
				<rect x={168} y={166} width={126} height={18} rx={9} fill="#E8D7A8" stroke={INK} strokeWidth={5} />
				<ellipse cx={231} cy={188 + 104 * unroll} rx={62} ry={10} fill="#E8D7A8" stroke={INK} strokeWidth={5} />
				<text x={231} y={204} textAnchor="middle" fontFamily={HAND} fontSize={17} fill={INK}>HOMEWORK</text>
			</g>
		);
		return (
			<BG>
				<RX x={760} y={GROUND} h={760} r={{kind: 'monk', eyes: 'angry', mouth: 'flat', arm: 'out'}} over={scroll} />
				<At x={1000} y={270} rot={sway(f, 4, 20)}><Sym kind="steam" s={1.1} /></At>
				<At x={420} y={300}><Word text="ugh." y={0} x={0} size={110} rot={-8} at={8} /></At>
			</BG>
		);
	},
	// KROG: "Krog hate homework."
	b302_1: () => {
		const f = useCurrentFrame();
		const pile: [number, number, number][] = [[1220, GROUND, -4], [1400, GROUND, 6], [1580, GROUND, -2], [1300, GROUND - 90, 8], [1490, GROUND - 90, -6], [1400, GROUND - 180, 2]];
		return (
			<BG>
				<Krog x={600} y={GROUND} h={720} talk p={K({right: 'shrug', hold: 'scroll', mouth: 'frown', eyes: 'side', brow: 'angry'})} />
				<At x={720} y={190} rot={sway(f, 3, 18)}><Sym kind="vein" s={0.9} /></At>
				{pile.map(([x, y, r], i) => (
					<Pop key={i} x={x} y={y} at={2 + i * 2} rot={r}>
						<Svg w={220} h={96} vb="0 0 220 96">
							<rect x={20} y={10} width={180} height={76} rx={10} fill="#FFF6DA" stroke={INK} strokeWidth={6} />
							<ellipse cx={20} cy={48} rx={16} ry={38} fill="#E8D7A8" stroke={INK} strokeWidth={6} />
							<ellipse cx={200} cy={48} rx={16} ry={38} fill="#E8D7A8" stroke={INK} strokeWidth={6} />
							<path d="M50,48 H170" stroke={RED} strokeWidth={8} />
						</Svg>
					</Pop>
				))}
			</BG>
		);
	},
	// KROG: "Krog invent homework hate."
	b302_2: () => {
		const f = useCurrentFrame();
		const x = 960, y = 1720, h = 1520;
		const [hx, hy] = kp(x, y, h, 352, 114);
		const on = f >= 6;
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={K({right: 'fistUp', mouth: 'smirk', brow: 'angry'})} />
				<Pop x={hx - 40} y={hy - 40 + sway(f, 6, 30)} at={3}>
					<Lightbulb s={1.05} on={on} />
				</Pop>
			</BG>
		);
	},
	// "The Aztec city of Tenochtitlan was founded in thirteen twenty five."
	b303_1: () => {
		const pins: Pin[] = [{x: 0.24, label: '1096', color: RED}, {x: 0.81, label: '1325', color: GOLD}];
		const by = barY(700);
		return (
			<BG>
				<TL pins={pins} y={700} size={60} />
				<Pop x={pinX(0.24)} y={by - 34} at={8}><Oxford w={300} /></Pop>
				<Pop x={pinX(0.81)} y={by - 34} at={16}><AztecTemple w={380} /></Pop>
				<Word text="OXFORD" x={pinX(0.24)} y={by + 170} size={84} at={8} />
				<Word text="TENOCHTITLAN" x={pinX(0.81)} y={by + 170} size={84} at={16} />
				<Word text="1000" x={pinX(0.0)} y={by + 76} size={40} color="#8A8478" at={4} />
				<Word text="1400" x={pinX(1.0) - 60} y={by + 76} size={40} color="#8A8478" at={18} />
			</BG>
		);
	},
	// "That is roughly two hundred thirty years after Oxford started."
	b303_2: () => {
		const f = useCurrentFrame();
		const br = ease(f, 12, 24);
		return (
			<BG>
				<Panel x={120} y={300} w={760} h={700} bg={PANEL_L}>
					<div style={{position: 'absolute', left: 380, top: 640, transform: 'translate(-50%,-100%)'}}><Oxford w={380} /></div>
					<Word text="1096" x={380} y={70} size={80} />
				</Panel>
				<Panel x={1040} y={300} w={760} h={700} bg={PANEL_R} at={4}>
					<div style={{position: 'absolute', left: 380, top: 650, transform: 'translate(-50%,-100%)'}}><AztecTemple w={460} /></div>
					<Word text="1325" x={380} y={70} size={80} />
				</Panel>
				<Layer>
					<path d={`M500,280 L500,230 L${500 + 920 * br},230 ${br >= 1 ? 'L1420,280' : ''}`} fill="none" stroke={BLUE} strokeWidth={14} />
				</Layer>
				<Word text="~230 YEARS" y={150} size={110} big color={BLUE} at={20} />
			</BG>
		);
	},
	// "The university is older than the Aztec Empire."
	b303_3: () => {
		const f = useCurrentFrame();
		const flick = f >= 10 && Math.floor(f / 6) % 2 === 0;
		return (
			<BG>
				<Pop x={1060} y={GROUND} at={0}>
					<div style={{position: 'relative', width: 1100, height: 760}}>
						<div style={{position: 'absolute', left: 140, top: 560, width: 34, height: 200, background: '#55555F', border: `7px solid ${INK}`, boxSizing: 'border-box'}} />
						<div style={{position: 'absolute', right: 140, top: 560, width: 34, height: 200, background: '#55555F', border: `7px solid ${INK}`, boxSizing: 'border-box'}} />
						<div style={{position: 'absolute', left: 0, top: 0, width: 1100, height: 580, background: '#2A2A33', border: `12px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box', display: 'flex'}}>
							{[['OXFORD', '1'], ['AZTECS', '0']].map(([n, s], i) => (
								<div key={n} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderLeft: i ? `8px solid #55555F` : 'none'}}>
									<div style={{fontFamily: BIG, fontSize: 90, color: '#FFFFFF'}}>{n}</div>
									<div style={{fontFamily: BIG, fontSize: 240, lineHeight: 1, color: i ? '#E8505B' : '#FFE15A', opacity: i === 0 && flick ? 0.75 : 1}}>{s}</div>
								</div>
							))}
						</div>
					</div>
				</Pop>
				<Pop x={300} y={GROUND} at={8} rot={sway(f, 3, 26)}><Trophy w={300} /></Pop>
				<At x={300} y={490}><Word text="oldest!" x={0} y={0} size={70} rot={-8} at={10} /></At>
			</BG>
		);
	},
	// KROG: "Oxford old. Aztec new."
	b304_1: () => {
		const f = useCurrentFrame();
		const flip = f >= 50;
		return (
			<BG>
				<Pop x={360} y={GROUND} at={0}>
					<div style={{position: 'relative'}}>
						<Oxford w={460} />
						<div style={{position: 'absolute', left: 12, top: 300}}>
							<Svg w={120} h={120} vb="0 0 120 120">
								<path d="M0,0 L110,0 M0,0 L0,110 M0,0 L90,90 M0,40 Q30,30 40,0 M0,75 Q55,55 75,0" fill="none" stroke="#6A6A6A" strokeWidth={4} />
							</Svg>
						</div>
					</div>
				</Pop>
				<Pop x={1560} y={GROUND} at={0}><AztecTemple w={540} /></Pop>
				<Krog x={960} y={GROUND} h={680} talk p={K({right: 'point', mouth: 'flat', eyes: 'up', flip: !flip})} />
				{!flip ? <Word text="OLD" x={360} y={220} size={110} big color={WOOD_D} at={4} /> : <Word text="NEW" x={1560} y={220} size={110} big color="#2E9C8E" at={50} />}
			</BG>
		);
	},
	// KROG: "Krog brain go squish."
	b304_2: () => {
		const f = useCurrentFrame();
		const sq = 1 - 0.08 * Math.abs(Math.sin((f / 14) * Math.PI));
		const x = 960, y = 1720, h = 1520;
		const [hx, hy] = kp(x, y, h, 352, 114);
		return (
			<BG>
				<div style={{position: 'absolute', inset: 0, transform: `scale(${2 - sq},${sq})`, transformOrigin: `${x}px ${y}px`}}>
					<Krog x={x} y={y} h={h} talk p={K({left: 'scratch', mouth: 'o', eyes: 'wide', brow: 'worried'})} />
				</div>
				<At x={hx + 20} y={hy - 150 + 1200 * (1 - sq) * 0.6}><SpiralSym s={1.3} rot={f * 12} /></At>
				<At x={hx - 300} y={hy - 60}><Sym kind="sweat" s={0.55} /></At>
			</BG>
		);
	},
	// "Medieval England and the Aztecs feel like different eras."
	b305_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<T text="DIFFERENT ERAS?" y={130} size={100} />
				<Panel x={140} y={280} w={640} h={640} bg={PANEL_L}>
					<div style={{position: 'absolute', left: 320, top: 520, transform: 'translate(-50%,-100%)'}}><Oxford w={300} /></div>
					<Word text="ENGLAND" x={320} y={580} size={70} />
				</Panel>
				<Panel x={1140} y={280} w={640} h={640} bg={PANEL_R} at={4}>
					<div style={{position: 'absolute', left: 320, top: 520, transform: 'translate(-50%,-100%)'}}><AztecTemple w={380} /></div>
					<Word text="AZTECS" x={320} y={580} size={70} />
				</Panel>
				<PopC x={960} y={560} at={10} rot={sway(f, 6, 20)}>
					<div style={{fontFamily: BIG, fontSize: 300, color: GOLD, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>?</div>
				</PopC>
			</BG>
		);
	},
	// "They are not."
	b305_2: () => {
		const f = useCurrentFrame();
		const s = interpolate(f, [0, 5], [2.2, 1], {extrapolateRight: 'clamp'});
		return (
			<BG>
				<Panel x={140} y={280} w={640} h={640} bg={PANEL_L}>
					<div style={{position: 'absolute', left: 320, top: 520, transform: 'translate(-50%,-100%)'}}><Oxford w={300} /></div>
					<Word text="ENGLAND" x={320} y={580} size={70} />
				</Panel>
				<Panel x={1140} y={280} w={640} h={640} bg={PANEL_R}>
					<div style={{position: 'absolute', left: 320, top: 520, transform: 'translate(-50%,-100%)'}}><AztecTemple w={380} /></div>
					<Word text="AZTECS" x={320} y={580} size={70} />
				</Panel>
				<div style={{position: 'absolute', left: 960, top: 150, transform: `translate(-50%,-50%) rotate(-6deg) scale(${s})`}}>
					<Stamp text="SAME ERA" size={130} />
				</div>
				<Layer>
					<path d="M800,600 H1120 M1080,570 L1120,600 L1080,630 M840,570 L800,600 L840,630" fill="none" stroke={RED} strokeWidth={12} />
				</Layer>
			</BG>
		);
	},
	// "Same era, different continents, zero group chat."
	b305_3: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Layer>
					<rect x={0} y={300} width={1920} height={780} fill={SEA} />
					{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${700 + (i % 2) * 120 + sway(f, 10, 40, i * 7)},${420 + i * 100} q20,-14 40,0 t40,0`} fill="none" stroke={SEA_D} strokeWidth={6} />)}
					<path d="M0,300 H1920" stroke={INK} strokeWidth={LW} />
				</Layer>
				{/* Americas (left), Europe (right) */}
				<At x={300} y={700}>
					<Land w={560} vb="0 0 560 700" d="M60,40 C160,10 300,30 380,90 C420,140 360,200 300,230 C260,250 240,300 270,350 C300,400 360,420 380,470 C400,540 360,620 320,680 C290,690 280,640 260,600 C220,520 160,470 120,400 C80,330 30,260 20,180 C14,110 30,60 60,40 Z" />
				</At>
				<At x={1600} y={680}>
					<Land w={520} vb="0 0 520 600" d="M120,60 C180,20 260,30 300,60 C360,40 440,60 470,120 C500,180 460,240 420,260 C440,320 420,380 380,400 C340,440 300,420 270,460 C240,520 180,560 140,520 C110,480 140,430 120,390 C80,360 40,320 50,260 C60,200 30,150 60,110 C80,80 100,70 120,60 Z" />
				</At>
				<Pop x={260} y={720} at={2} rot={sway(f, 3, 30)}><Phone w={150} glow /></Pop>
				<Pop x={1560} y={690} at={4} rot={sway(f, 3, 30, 10)}><Phone w={150} glow /></Pop>
				<Word text="AZTECS" x={330} y={850} size={56} at={2} />
				<Word text="ENGLAND" x={1590} y={775} size={56} at={4} />
				<PopC x={960} y={600} at={10}><DeadChat s={1.3} /></PopC>
				<Word text="0 MESSAGES" y={170} size={110} big color={RED} at={14} />
			</BG>
		);
	},
	// "Proof four. Stegosaurus and Tyrannosaurus rex."
	b401_1: () => (
		<Proof n={4} px={1350}>
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 20, filter: 'brightness(0)', opacity: 0.85}}>
				<Stego w={500} />
				<TRex w={470} flip />
			</div>
		</Proof>
	),
	// "Every kid puts them in the same dinosaur box."
	b401_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Panel x={100} y={180} w={830} h={820} bg={PANEL_R}>
					<div style={{position: 'absolute', left: 415, top: 720, transform: `translate(-50%,-100%) rotate(${sway(f, 1.5, 30)}deg)`, transformOrigin: '50% 100%'}}><Stego w={640} /></div>
					<Word text="STEGO" x={415} y={110} size={110} big color={GOLD} />
				</Panel>
				<Panel x={990} y={180} w={830} h={820} bg={PANEL_L} at={4}>
					<div style={{position: 'absolute', left: 415, top: 740, transform: `translate(-50%,-100%) rotate(${sway(f, 1.5, 30, 15)}deg)`, transformOrigin: '50% 100%'}}><TRex w={560} flip /></div>
					<Word text="T REX" x={415} y={110} size={110} big color={GREEN} />
				</Panel>
			</BG>
		);
	},
	// "Same movie, same toy shelf,"
	b401_3: () => {
		const f = useCurrentFrame();
		const jig = (i: number) => (f > 6 ? sway(f, 6, 16, i * 5) : 0);
		return (
			<BG>
				<Pop x={960} y={GROUND} at={0}>
					<div style={{position: 'relative', width: 1100, height: 760}}>
						{/* dinos sticking out of the box (behind the front panel) */}
						<div style={{position: 'absolute', left: 80, top: 40 + jig(1), transform: 'rotate(-12deg)'}}><Stego w={460} /></div>
						<div style={{position: 'absolute', left: 560, top: -60 + jig(2), transform: 'rotate(8deg)'}}><TRex w={460} /></div>
						<div style={{position: 'absolute', left: 380, top: 120 + jig(3), transform: 'rotate(-4deg)'}}><TRex w={300} flip /></div>
						<div style={{position: 'absolute', left: 0, top: 320, width: 1100, height: 440, background: '#C98A4A', border: `${LW + 4}px solid ${INK}`, borderRadius: 18, boxSizing: 'border-box'}}>
							{[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 130 + i * 140, height: 8, background: '#9A6433'}} />)}
							<div style={{position: 'absolute', left: '50%', top: 80, transform: 'translateX(-50%) rotate(-2deg)', background: '#FFFDF3', border: `8px solid ${INK}`, borderRadius: 12, padding: '10px 40px', fontFamily: BIG, fontSize: 120, color: RED, whiteSpace: 'nowrap'}}>DINOSAURS</div>
						</div>
					</div>
				</Pop>
			</BG>
		);
	},
	// "same fight."
	b401_4: () => {
		const f = useCurrentFrame();
		const lean = f > 8 ? sway(f, 2.5, 18) : 0;
		return (
			<BG>
				{/* poster + window on the bedroom wall */}
				<Pop x={330} y={430} at={0} rot={-3}>
					<div style={{width: 300, height: 360, background: '#FFFDF3', border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 70, color: GREEN, flexDirection: 'column'}}>
						<div>DINO</div>
						<div style={{fontSize: 140, color: RED}}>!</div>
					</div>
				</Pop>
				{/* wall shelf on brackets */}
				<Layer>
					<rect x={560} y={680} width={1100} height={40} rx={6} fill={WOOD} stroke={INK} strokeWidth={LW} />
					{[680, 1540].map((x) => <path key={x} d={`M${x},720 L${x},820 L${x + 80},720 Z`} fill={WOOD_D} stroke={INK} strokeWidth={7} />)}
				</Layer>
				<Base x={860} y={684} rot={lean}><Toy kind="stego" w={340} /></Base>
				<Base x={1370} y={684} rot={-lean}><Toy kind="rex" w={300} flip /></Base>
				<At x={1115} y={480}><Word text="VS" x={0} y={0} size={110} big color={RED} rot={sway(f, 6, 12)} at={6} /></At>
				{/* bed corner at the bottom left */}
				<Layer>
					<rect x={-40} y={880} width={600} height={240} rx={30} fill="#7FA7C9" stroke={INK} strokeWidth={LW} />
					<rect x={-40} y={850} width={260} height={90} rx={40} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
				</Layer>
			</BG>
		);
	},
	// KROG: "Rex bonk Stego."
	b402_1: () => {
		const f = useCurrentFrame();
		const cyc = f % 18;
		const hit = cyc < 4;
		const d = hit ? 0 : Math.sin((cyc / 18) * Math.PI) * 120;
		return (
			<BG>
				<Krog x={1420} y={1720} h={1520} talk p={K({right: 'club', mouth: 'grin'})} />
				<Base x={360 - d} y={GROUND + 40} rot={hit ? 8 : -4}><Toy kind="stego" w={360} /></Base>
				<Base x={700 + d} y={GROUND + 40} rot={hit ? -8 : 4}><Toy kind="rex" w={320} flip /></Base>
				{hit && f > 2 && <PopC x={540} y={560} at={0}><Boom s={0.6} text="BONK" /></PopC>}
				{f > 4 && <At x={540} y={360}><Sym kind="stars" s={0.9} /></At>}
			</BG>
		);
	},
	// KROG: "Krog see in movie."
	b402_2: () => {
		const f = useCurrentFrame();
		const kern = (i: number) => {
			const t = ((f + i * 9) % 26) / 26;
			return [1500 + i * 40 + t * 80, 560 - Math.sin(t * Math.PI) * 140] as const;
		};
		return (
			<BG>
				{/* movie screen showing the fight */}
				<Layer>
					<rect x={80} y={120} width={980} height={620} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={LW + 4} />
					<path d="M80,120 C130,300 120,560 80,740 M1060,120 C1010,300 1020,560 1060,740" fill="#B8332B" stroke={INK} strokeWidth={LW} />
					<path d="M80,120 L80,740 L40,740 L40,100 L1100,100 L1100,740 L1060,740 L1060,120 Z" fill="#B8332B" stroke={INK} strokeWidth={LW} />
				</Layer>
				<Base x={390 + sway(f, 14, 20)} y={700}><Stego w={330} /></Base>
				<Base x={780 - sway(f, 14, 20)} y={700}><TRex w={300} flip /></Base>
				<Word text="BONK!" x={600} y={220} size={80} big color={RED} rot={sway(f, 5, 10)} at={4} />
				<Krog x={1400} y={1110} h={860} talk p={K({right: 'thumb', mouth: 'smirk', eyes: 'up', flip: true})} />
				<Base x={1810} y={1070}><Popcorn w={190} /></Base>
				{[0, 1, 2].map((i) => {
					const [x, y] = kern(i);
					return <At key={i} x={x + 160} y={y + 200}><Kernel s={0.8} /></At>;
				})}
			</BG>
		);
	},
	// "Stegosaurus lived roughly one hundred fifty million years ago."
	b403_1: () => {
		const pins: Pin[] = [{x: 0.06, label: 'STEGOSAURUS', color: GOLD}, {x: 1, label: 'NOW', color: BLUE}];
		const by = barY();
		return (
			<BG>
				<T text="150 MILLION YEARS AGO" y={150} size={96} />
				<TL pins={pins} />
				<Pop x={pinX(0.06) + 60} y={by - 34} at={4}><Stego w={300} /></Pop>
				<Word text="← 150 M →" x={960} y={by - 90} size={64} color={BLUE} at={24} />
			</BG>
		);
	},
	// "T rex lived about sixty eight to sixty six million years ago."
	b403_2: () => {
		const f = useCurrentFrame();
		const step = Math.floor(f / 12) % 2;
		const thud = f % 12 < 3;
		return (
			<BG>
				<T text="68-66 MILLION YEARS AGO" y={120} size={96} />
				<Base x={900} y={GROUND + (thud ? 6 : 0)} rot={step ? 2 : -2}><TRex w={900} mouth={thud ? 'open' : 'closed'} /></Base>
				{thud && (
					<>
						<At x={560} y={GROUND - 20}><Word text="STOMP" x={0} y={0} size={70} big color={WOOD_D} rot={-10} /></At>
						<Layer>
							<path d="M620,1010 l-60,-30 M640,990 l-30,-60 M1060,1010 l60,-30 M1040,990 l30,-60" stroke={INK} strokeWidth={9} />
						</Layer>
					</>
				)}
				<Layer>
					<path d="M200,1010 H1700" stroke={INK} strokeWidth={6} strokeDasharray="40 30" opacity={0.35} />
				</Layer>
			</BG>
		);
	},
	// "The gap between them is about eighty million years."
	b403_3: () => {
		const pins: Pin[] = [{x: 0.04, label: 'STEGO', color: GOLD}, {x: 0.56, label: 'T REX', color: GREEN}];
		const by = barY();
		return (
			<BG>
				<TL pins={pins} gaps={[{a: 0, b: 1, label: '', color: RED}]} />
				<Pop x={pinX(0.04) + 40} y={by - 120} at={4}><Stego w={200} /></Pop>
				<Pop x={pinX(0.56)} y={by - 120} at={10}><TRex w={180} /></Pop>
				<Word text="~80 MILLION YEARS" y={200} size={110} big color={RED} at={24} />
			</BG>
		);
	},
	// "Now check the other side."
	b404_1: () => {
		const f = useCurrentFrame();
		const tap = f > 10 ? sway(f, 8, 14) : 0;
		return (
			<BG>
				<Base x={1220} y={GROUND + 40}>
					<Chalkboard w={1200} h={560}>
						<Svg w={1172} h={532} vb="0 0 1172 532">
							<path d="M60,300 H1080 M1050,280 L1090,300 L1050,320" fill="none" stroke="#F3F3EA" strokeWidth={10} />
							{[[110, 'STEGO'], [640, 'T REX'], [1000, 'YOU']].map(([x, l]) => (
								<g key={l as string}>
									<circle cx={x as number} cy={300} r={18} fill="none" stroke="#F3F3EA" strokeWidth={8} />
									<text x={x as number} y={370} textAnchor="middle" fontFamily={HAND} fontSize={52} fill="#F3F3EA">{l}</text>
								</g>
							))}
							<path d={`M640,230 C700,${190 + tap} 940,${190 + tap} 1000,230`} fill="none" stroke="#FFE15A" strokeWidth={9} strokeDasharray="22 14" />
							<text x={820} y={160} textAnchor="middle" fontFamily={HAND} fontSize={60} fill="#FFE15A">this side!</text>
						</Svg>
					</Chalkboard>
				</Base>
				<Krog x={360} y={1110} h={860} talk p={K({right: 'point', mouth: 'grin', brow: 'raised', glasses: true})} />
			</BG>
		);
	},
	// "T rex is only about sixty six million years from you."
	b404_2: () => {
		const pins: Pin[] = [{x: 0.04, label: 'STEGO', color: GOLD}, {x: 0.56, label: 'T REX', color: GREEN}, {x: 1, label: 'YOU', color: BLUE}];
		const by = barY();
		return (
			<BG>
				<TL pins={pins} gaps={[{a: 0, b: 1, label: '80M', color: RED}, {a: 1, b: 2, label: '66M', color: BLUE}]} />
				<Word text="66M < 80M" y={170} size={130} big color={BLUE} at={26} />
				<Pop x={pinX(0.04) + 30} y={by + 260} at={4}><Stego w={170} /></Pop>
				<Pop x={pinX(0.56)} y={by + 260} at={10}><TRex w={150} /></Pop>
				<Pop x={pinX(1) - 60} y={by + 260} at={18}><Phone w={80} /></Pop>
			</BG>
		);
	},
	// "So T rex lived closer to you than to Stegosaurus."
	b404_3: () => {
		const f = useCurrentFrame();
		const wave = sway(f, 1, 10);
		return (
			<BG>
				<T text="CLOSER TO YOU" y={110} size={100} />
				<Panel x={80} y={210} w={1080} h={800} bg={PANEL_L}>
					<div style={{position: 'absolute', left: 380, top: 740, transform: 'translate(-50%,-100%)'}}><TRex w={560} mouth="open" /></div>
					<svg width={1080} height={800} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
						<path d={`M${560 + wave * 8},${420} q24,-14 20,-40 M${580 + wave * 8},${450} q30,-6 34,-30`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
					</svg>
					<div style={{position: 'absolute', left: 860, top: 740, transform: `translate(-50%,-100%) rotate(${-4 + wave * 2}deg)`, transformOrigin: '50% 100%'}}>
						<div style={{position: 'relative'}}>
							<Phone w={220} glow={false} />
							<svg width={220} height={408} viewBox="0 0 140 260" style={{position: 'absolute', left: 0, top: 0}}>
								<circle cx={70} cy={110} r={34} fill={F.skin} stroke={INK} strokeWidth={5} />
								<circle cx={58} cy={104} r={4} fill={INK} />
								<circle cx={82} cy={104} r={4} fill={INK} />
								<path d="M56,122 Q70,134 84,122" fill="none" stroke={INK} strokeWidth={4} />
								<text x={70} y={186} textAnchor="middle" fontFamily={HAND} fontSize={26} fill="#FFFFFF">hi!</text>
							</svg>
						</div>
					</div>
				</Panel>
				<Panel x={1220} y={210} w={620} h={800} bg={PANEL_R} at={4}>
					<div style={{position: 'absolute', left: 470, top: 600, transform: 'translate(-50%,-100%)'}}><Stego w={150} flip /></div>
					<Word text="far far away..." x={310} y={700} size={52} />
					<Word text=". . ." x={200} y={540} size={70} />
				</Panel>
			</BG>
		);
	},
	// KROG: "Rex and Stego never meet? Krog sad."
	b405_1: () => {
		const f = useCurrentFrame();
		const x = 960, y = 1720, h = 1520;
		const [ex, ey] = kp(x, y, h, 323, 215);
		const t = (f % 30) / 30;
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={K({mouth: 'frown', eyes: 'up', brow: 'worried'})} />
				<At x={ex - 90} y={ey + 10 + t * 300}><Tear s={1.4} /></At>
			</BG>
		);
	},
	// KROG: "Krog cancel fight."
	b405_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Krog x={760} y={GROUND} h={720} talk p={K({right: 'shrug', mouth: 'frown', eyes: 'closed', brow: 'worried'})} />
				<Base x={1210} y={GROUND} rot={-4}><PostSign text={'FIGHT\nCANCELLED'} w={480} size={72} post={330} /></Base>
				<Base x={290} y={GROUND} rot={sway(f, 1, 40)}><Toy kind="stego" w={300} flip /></Base>
				<Base x={1620} y={GROUND} rot={sway(f, 1, 40, 20)}><Toy kind="rex" w={260} /></Base>
			</BG>
		);
	},
	// "Proof five. Trees."
	b501_1: () => (
		<Proof n={5}>
			<Tree w={400} />
		</Proof>
	),
	// "Pretty old, right?"
	b501_2: () => {
		const f = useCurrentFrame();
		const s = ease(f, 0, 6);
		return (
			<BG>
				<div style={{position: 'absolute', inset: 0, transform: `scale(${0.92 + 0.08 * s})`, transformOrigin: '50% 100%'}}>
					<Layer>
						<path d="M520,1100 C540,800 560,500 560,0 L1360,0 C1360,500 1380,800 1400,1100 Z" fill="#8A5A34" stroke={INK} strokeWidth={12} />
						{/* bark wrinkles */}
						<path d="M640,1080 C630,900 660,760 640,620 M700,300 C690,200 710,100 700,0 M1260,1080 C1270,920 1240,800 1260,680 M1220,320 C1230,220 1210,120 1230,0 M780,980 C800,940 820,940 840,980 M1080,1000 C1100,960 1120,960 1140,1000" fill="none" stroke="#5E3A1E" strokeWidth={9} />
						{/* smug face */}
						<path d="M740,420 Q820,380 880,430 M1040,430 Q1100,380 1180,420" fill="none" stroke={INK} strokeWidth={14} />
						<ellipse cx={810} cy={490} rx={50} ry={34} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
						<ellipse cx={1110} cy={490} rx={50} ry={34} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
						<circle cx={830} cy={502} r={16} fill={INK} />
						<circle cx={1130} cy={502} r={16} fill={INK} />
						<path d="M758,476 H862 M1058,476 H1162" stroke="#8A5A34" strokeWidth={26} />
						<path d="M758,488 H862 M1058,488 H1162" stroke={INK} strokeWidth={9} />
						<path d="M840,690 C920,720 1040,710 1110,640" fill="none" stroke={INK} strokeWidth={14} />
						<path d="M1100,620 l24,10" stroke={INK} strokeWidth={10} />
						{/* wrinkle lines (old!) */}
						<path d="M700,560 q20,10 40,0 M1180,560 q20,10 40,0 M880,330 q80,-20 160,0 M900,300 q60,-14 120,0" fill="none" stroke="#5E3A1E" strokeWidth={8} />
					</Layer>
				</div>
			</BG>
		);
	},
	// "The first trees showed up around three hundred eighty five million years ago."
	b501_3: () => {
		const pins: Pin[] = [{x: 0.14, label: 'TREES', color: GREEN}, {x: 1, label: 'NOW', color: BLUE}];
		const by = barY();
		return (
			<BG>
				<T text="385M YEARS AGO" y={150} size={110} />
				<TL pins={pins} />
				<Pop x={pinX(0.14)} y={by - 34} at={6}><Tree w={200} /></Pop>
				<Word text="← 385 M →" x={pinX(0.57)} y={by - 90} size={64} color={BLUE} at={24} />
			</BG>
		);
	},
	// "Hold that number."
	b501_4: () => {
		const f = useCurrentFrame();
		const up = ease(f, 0, 6);
		return (
			<BG>
				<div style={{position: 'absolute', left: 960, top: 1080 + 300 * (1 - up) + sway(f, 6, 14), transform: 'translate(-50%,-100%)'}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative'}}>
						<div style={{width: 900, height: 480, background: '#FFFDF3', border: `14px solid ${INK}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 380, color: RED, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1, boxSizing: 'border-box'}}>385</div>
						<div style={{width: 34, height: 440, background: WOOD, border: `7px solid ${INK}`, borderTop: 'none', boxSizing: 'border-box'}} />
						{/* tiny hand gripping the stick */}
						<div style={{position: 'absolute', left: 450 - 60, top: 560}}>
							<Svg w={120} h={240} vb="0 0 80 160">
								<path d="M30,60 L28,160 M50,60 L52,160" stroke={INK} strokeWidth={20} />
								<path d="M30,60 L28,160 M50,60 L52,160" stroke={F.skin} strokeWidth={8} />
								<rect x={14} y={30} width={52} height={40} rx={16} fill={F.skin} stroke={INK} strokeWidth={6} />
								<path d="M24,40 H56 M24,52 H56" stroke={INK} strokeWidth={4} />
							</Svg>
						</div>
					</div>
				</div>
			</BG>
		);
	},
	// KROG: "Tree old. Krog sit on tree."
	b502_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Pop x={1400} y={GROUND} at={0}><Tree w={560} /></Pop>
				<SetRock c={WOOD} />
				<Krog x={760} y={GROUND - 20} h={720} talk p={K({sit: true, mouth: 'grin'})} />
				<SetRock c="#A19C95" />
				{/* roots + bark lines turn the seat into a stump */}
				<Layer>
					{(() => {
						const q = (vx: number, vy: number) => kp(760, GROUND - 20, 720, vx, vy).join(',');
						return (
							<g>
								<path d={`M${q(60, 640)} C${q(30, 670)} ${q(0, 684)} ${q(-30, 686)} L${q(90, 686)} Z`} fill={WOOD} stroke={INK} strokeWidth={6} />
								<path d={`M${q(540, 640)} C${q(570, 670)} ${q(600, 684)} ${q(630, 686)} L${q(500, 686)} Z`} fill={WOOD} stroke={INK} strokeWidth={6} />
								<path d={`M${q(90, 610)} L${q(96, 676)} M${q(160, 630)} L${q(164, 680)} M${q(330, 650)} L${q(330, 682)} M${q(420, 650)} L${q(424, 682)}`} stroke={WOOD_D} strokeWidth={5} />
							</g>
						);
					})()}
				</Layer>
				<At x={1400 + sway(f, 4, 30)} y={330}><Word text="..." x={0} y={0} size={90} at={10} /></At>
			</BG>
		);
	},
	// KROG: "Tree not complain."
	b502_2: () => {
		const f = useCurrentFrame();
		const pat = f % 14 < 7 ? -10 : 10;
		return (
			<BG>
				<Layer>
					<path d="M1300,1100 C1320,800 1330,500 1320,0 L1920,0 L1920,1100 Z" fill="#8A5A34" stroke={INK} strokeWidth={12} />
					<path d="M1420,1080 C1410,900 1440,760 1420,620 M1520,400 C1510,300 1530,160 1520,0 M1700,1080 C1710,900 1690,700 1700,500" fill="none" stroke="#5E3A1E" strokeWidth={9} />
				</Layer>
				<div style={{position: 'absolute', inset: 0, transform: `translate(${pat}px, 0)`}}>
					<Krog x={760} y={1720} h={1520} talk p={K({right: 'thumb', mouth: 'smirk', eyes: 'side'})} />
				</div>
				<Word text="pat pat" x={1560} y={300} size={90} rot={-8} at={4} />
			</BG>
		);
	},
	// "Early sharks were already swimming around four hundred fifty million years ago. Sharks are older than trees."
	b503_1: () => {
		const pins: Pin[] = [{x: 0.03, label: 'SHARKS', color: SEA_D}, {x: 0.25, label: 'TREES', color: GREEN}, {x: 1, label: 'YOU', color: BLUE}];
		const by = barY();
		return (
			<BG>
				<Word text="450M > 385M" y={150} size={130} big color={SEA_D} at={20} />
				<TL pins={pins} />
				<Pop x={pinX(0.03) + 40} y={by - 34} at={2}><Fin w={170} /></Pop>
				<Pop x={pinX(0.25)} y={by - 34} at={8}><Tree w={160} /></Pop>
				<Pop x={pinX(1) - 50} y={by - 34} at={20}><Phone w={70} /></Pop>
				<Word text="450M" x={pinX(0.03) + 40} y={by + 140} size={54} color={SEA_D} at={4} />
				<Word text="385M" x={pinX(0.25)} y={by + 140} size={54} color={GREEN} at={10} />
			</BG>
		);
	},
	// "The oceans had top predators"
	b503_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<T text="SHARKS FIRST" y={110} size={100} />
				<div style={{position: 'absolute', left: -260, top: 220 + sway(f, 10, 40), transform: `rotate(${sway(f, 1.5, 40)}deg)`}}>
					<div style={{position: 'relative'}}>
						<Shark w={1700} />
						<svg width={1700} height={813} viewBox="0 0 460 220" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
							{/* smug half-lid + smirk */}
							<path d="M374,86 L406,86" stroke={INK} strokeWidth={5} />
							<path d="M376,80 Q390,74 404,82" fill="none" stroke={INK} strokeWidth={4} />
							<path d="M418,120 l14,-8" stroke={INK} strokeWidth={5} />
						</svg>
					</div>
				</div>
				<Base x={1640} y={1060} rot={sway(f, 3, 20)}><Sapling w={220} /></Base>
				<At x={1740} y={720}><Word text="eep" x={0} y={0} size={60} at={8} /></At>
			</BG>
		);
	},
	// "before the land had shade."
	b503_3: () => {
		const f = useCurrentFrame();
		const finX = 1560 + sway(f, 120, 70);
		return (
			<BG>
				<Layer>
					{/* bare brown land on the left */}
					<path d="M-20,1100 L-20,640 C200,600 400,620 600,660 C760,690 860,720 940,760 L1160,1100 Z" fill={DIRT} stroke={INK} strokeWidth={LW} />
					{[[200, 720], [460, 760], [720, 820]].map(([x, y], i) => <path key={i} d={`M${x - 40},${y} C${x - 30},${y - 40} ${x + 30},${y - 40} ${x + 40},${y} Z`} fill="#A19C95" stroke={INK} strokeWidth={6} />)}
					<path d="M120,880 l60,20 l-20,40 M500,930 l40,-30 l30,40" fill="none" stroke="#8A6238" strokeWidth={6} />
					{/* sun */}
					<circle cx={300} cy={300} r={90} fill="#FFD23F" stroke={INK} strokeWidth={LW} />
					{Array.from({length: 8}, (_, i) => {
						const a = (i * Math.PI) / 4 + f * 0.02;
						return <path key={i} d={`M${300 + Math.cos(a) * 120},${300 + Math.sin(a) * 120} L${300 + Math.cos(a) * 160},${300 + Math.sin(a) * 160}`} stroke={INK} strokeWidth={9} />;
					})}
				</Layer>
				<div style={{position: 'absolute', left: finX, top: 770, transform: 'translate(-50%,-100%)'}}><Fin w={200} /></div>
				<Layer>
					<Water x0={960} x1={1940} y={760} f={f} />
				</Layer>
				<Word text="NO SHADE YET" y={130} size={110} />
			</BG>
		);
	},
	// KROG: "Shark beat tree. Krog afraid of both."
	b504_1: () => {
		const f = useCurrentFrame();
		const finX = 1640 + sway(f, 50, 40);
		return (
			<BG>
				<Pop x={300} y={GROUND} at={0}><Tree w={420} /></Pop>
				<div style={{position: 'absolute', left: finX, top: 860, transform: 'translate(-50%,-100%)'}}><Fin w={190} /></div>
				<Layer>
					<path d="M1240,1100 C1280,980 1320,900 1380,866 L1560,1100 Z" fill={DIRT} stroke={INK} strokeWidth={LW} />
					<Water x0={1360} x1={1940} y={850} f={f} />
				</Layer>
				<Krog x={960} y={1110} h={860} talk p={K({right: 'shrug', mouth: 'o', eyes: 'wide', brow: 'raised'})} />
				<At x={960} y={170}><Sym kind="qq" s={0.9} /></At>
			</BG>
		);
	},
	// KROG: "Krog stay on rock."
	b504_2: () => {
		const f = useCurrentFrame();
		const sh = Math.floor(f / 2) % 2 ? 4 : -4;
		const x = 960, y = 1720, h = 1520;
		const [hx, hy] = kp(x, y, h, 352, 114);
		return (
			<BG>
				<div style={{position: 'absolute', inset: 0, transform: `translateX(${sh}px)`}}>
					<Krog x={x} y={y} h={h} talk p={K({right: 'shrug', hold: 'rock', mouth: 'frown', eyes: 'wide', brow: 'worried'})} />
				</div>
				<At x={hx - 330} y={hy + 60 + ((f * 4) % 80)}><Sym kind="sweat" s={0.7} /></At>
				<At x={hx + 330} y={hy + 20 + ((f * 4 + 40) % 80)}><Sym kind="sweat" s={0.6} /></At>
			</BG>
		);
	},
};
