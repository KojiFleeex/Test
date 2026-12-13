import React from 'react';
// Cleopatra video, builder group A: hook (h..), proof 1 pyramid/Cleopatra/iPhone (b1..), proof 2 mammoths (b2..).
// Every key = shot id from shots.json.
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BG, T, Arrow, Krog, Word, Roman, Bubble, Sym, At, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Pyramid, Phone, Timeline, Mammoth, TRex, CalendarPage, GOLD, BLUE, RED, GREEN, STONE} from './props';
import type {Pin} from './props';

const WOOD = '#8A5A34';
const CHALK = '#2F4A3A';
const PAPER = '#FFFDF2';
const MAMC = '#8B5A2B';
const SEA = '#7FB3D5';
const GROUND = 1000;

// ---------- motion ----------
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
// spring-in entrance; bottom = anchor at bottom centre (grounded things), else centre
const In: React.FC<{at?: number; x: number; y: number; rot?: number; bottom?: boolean; children: React.ReactNode}> = ({at = 0, x, y, rot = 0, bottom, children}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 320, mass: 0.5}});
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,${bottom ? '-100%' : '-50%'}) rotate(${rot}deg) scale(${s})`, transformOrigin: bottom ? '50% 100%' : '50% 50%'}}>
			{children}
		</div>
	);
};
// gentle stepped bob for things that are allowed to hover (symbols, bubbles)
const Bob: React.FC<{amp?: number; seed?: number; children: React.ReactNode}> = ({amp = 6, seed = 0, children}) => {
	const f = useCurrentFrame();
	return <div style={{transform: `translateY(${Math.sin(Math.floor(f / 4) * 0.7 + seed) * amp}px)`}}>{children}</div>;
};

// ---------- geometry helpers (KrogFlat viewBox 600x700, feet at 665) ----------
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
const hp = (x: number, y: number, h: number, lx: number, ly: number, flip = false) => kp(x, y, h, 352 + (lx - 352) * 1.32, 336 + (ly - 286) * 1.32, flip);
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// full-frame svg overlay in screen coordinates
const Fx: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
const Ptr: React.FC<{x1: number; y1: number; x2: number; y2: number}> = ({x1, y1, x2, y2}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	return (
		<At x={(x1 + x2) / 2} y={(y1 + y2) / 2} rot={a}>
			<Arrow w={len} />
		</At>
	);
};

// Krog costumes / framings
const PH: KrogFlatProps = {costume: 'pharaoh', hat: 'nemes'};
const PROF: KrogFlatProps = {glasses: true};
const MED = {y: 1110, h: 860};
const CLO = {y: 1720, h: 1520};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={MED.y} h={MED.h} p={p} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={CLO.y} h={CLO.h} p={p} talk={talk} />;

// ---------- timeline card (recurring visual) ----------
const TLW = 1700;
const TLK = TLW / 1500;
const PX = {pyr: 0.08, mam: 0.185, cleo: 0.549, iph: 0.94, you: 0.95};
const MAMPIN = '#8B5A2B';
const tlx = (x: number) => 960 - TLW / 2 + (60 + x * 1380) * TLK;
const tlBar = (cy: number) => cy - 180 * TLK + 200 * TLK;
const TL: React.FC<{pins: Pin[]; gaps?: {a: number; b: number; label: string; up?: boolean; color?: string; at?: number}[]; cy?: number; grow?: number; size?: number; pinAt?: number[]}> = ({pins, gaps = [], cy = 600, grow = 14, size = 50, pinAt}) => {
	const f = useCurrentFrame();
	const g = grow > 0 ? ease(f, 0, grow) : 1;
	const shownPins = pinAt ? pins.map((p, i) => (f >= pinAt[i] ? p : {...p, x: 5})) : pins;
	return (
		<At x={960} y={cy}>
			<Timeline w={TLW} pins={shownPins} gaps={gaps.filter((q) => f >= (q.at ?? grow + 4)).map(({at, ...q}) => q)} grow={g} size={size} />
		</At>
	);
};

// ---------- props drawn locally ----------
// baby Cleopatra in a reed basket, w = width, bottom-aligned
const BabyCleo: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} h={(w * 260) / 300} vb="0 0 300 260">
		{/* blanket + head */}
		<path d="M60,150 C70,110 230,110 240,150 Z" fill="#FFFFFF" stroke={INK} strokeWidth={7} />
		<circle cx={150} cy={104} r={58} fill={F.skin} stroke={INK} strokeWidth={8} />
		<path d="M92,112 C84,48 216,48 208,112 L210,140 L192,140 L194,86 C176,70 124,70 106,86 L108,140 L90,140 Z" fill="#1E1A24" stroke={INK} strokeWidth={5} />
		<path d="M100,76 C130,64 170,64 200,76" fill="none" stroke={GOLD} strokeWidth={9} />
		<path d="M150,46 C142,50 144,64 150,70 C156,64 158,50 150,46 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
		<circle cx={132} cy={110} r={6} fill={INK} />
		<circle cx={168} cy={110} r={6} fill={INK} />
		<path d="M138,132 Q150,142 162,132" fill="none" stroke={INK} strokeWidth={5} />
		<ellipse cx={116} cy={126} rx={9} ry={6} fill="#F2A0A0" />
		<ellipse cx={184} cy={126} rx={9} ry={6} fill="#F2A0A0" />
		{/* basket */}
		<path d="M20,150 L280,150 C276,220 240,254 150,254 C60,254 24,220 20,150 Z" fill="#C9A45C" stroke={INK} strokeWidth={8} />
		{[60, 100, 140, 180, 220].map((x) => <path key={x} d={`M${x},156 C${x + 6},190 ${x + 6},220 ${x},246`} fill="none" stroke="#9C7A3A" strokeWidth={5} />)}
		<path d="M30,190 C100,206 200,206 272,190" fill="none" stroke="#9C7A3A" strokeWidth={5} />
		<path d="M14,150 L286,150" stroke={INK} strokeWidth={14} />
		<path d="M14,150 L286,150" stroke="#D9B86C" strokeWidth={6} />
	</Svg>
);

// ribbon banner with text
const Banner: React.FC<{text: string; w?: number; size?: number; color?: string}> = ({text, w = 1000, size = 84, color = RED}) => {
	const h = size * 1.6;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h + 30} vb={`0 0 ${w} ${h + 30}`}>
				<path d={`M0,30 L80,30 L80,${h + 30} L0,${h + 30} L36,${h / 2 + 30} Z`} fill="#9A1820" stroke={INK} strokeWidth={7} />
				<path d={`M${w},30 L${w - 80},30 L${w - 80},${h + 30} L${w},${h + 30} L${w - 36},${h / 2 + 30} Z`} fill="#9A1820" stroke={INK} strokeWidth={7} />
				<rect x={50} y={4} width={w - 100} height={h} rx={8} fill={color} stroke={INK} strokeWidth={8} />
			</Svg>
			<div style={{position: 'absolute', left: 50, top: 4, width: w - 100, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, color: '#fff', WebkitTextStroke: `${size / 14}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2}}>{text}</div>
		</div>
	);
};

// chalkboard on an easel; legs = how far the legs reach below the board
const Chalkboard: React.FC<{w?: number; legs?: number; children?: React.ReactNode}> = ({w = 900, legs, children}) => {
	const bh = w * 0.6;
	const L = legs ?? w * 0.25;
	return (
		<div style={{position: 'relative', width: w, height: bh + L}}>
			<Svg w={w} h={bh + L}>
				<path d={`M${w * 0.2},${bh - 20} L${w * 0.14},${bh + L - 4} M${w * 0.8},${bh - 20} L${w * 0.86},${bh + L - 4}`} stroke={INK} strokeWidth={26} />
				<path d={`M${w * 0.2},${bh - 20} L${w * 0.14},${bh + L - 8} M${w * 0.8},${bh - 20} L${w * 0.86},${bh + L - 8}`} stroke={WOOD} strokeWidth={13} />
				<rect x={6} y={6} width={w - 12} height={bh - 12} rx={14} fill={WOOD} stroke={INK} strokeWidth={8} />
				<rect x={30} y={30} width={w - 60} height={bh - 60} rx={8} fill={CHALK} stroke={INK} strokeWidth={6} />
			</Svg>
			<div style={{position: 'absolute', left: 30, top: 30, width: w - 60, height: bh - 60}}>{children}</div>
		</div>
	);
};

// paper sheet (optionally on a clipboard)
const Sheet: React.FC<{w: number; h: number; clip?: boolean; children?: React.ReactNode}> = ({w, h, clip, children}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<Svg w={w} h={h}>
			{clip && <rect x={0} y={0} width={w} height={h} rx={24} fill={WOOD} stroke={INK} strokeWidth={8} />}
			<rect x={clip ? 40 : 6} y={clip ? 70 : 6} width={clip ? w - 80 : w - 12} height={clip ? h - 110 : h - 12} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
			{clip && <rect x={w / 2 - 110} y={14} width={220} height={80} rx={14} fill="#9AA3AA" stroke={INK} strokeWidth={8} />}
		</Svg>
		<div style={{position: 'absolute', inset: 0}}>{children}</div>
	</div>
);

const Box: React.FC<{tick?: boolean; s?: number}> = ({tick, s = 90}) => (
	<svg width={s} height={s} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible', flexShrink: 0}} strokeLinecap="round" strokeLinejoin="round">
		<rect x={6} y={6} width={88} height={88} rx={10} fill="#fff" stroke={INK} strokeWidth={8} />
		{tick && <path d="M14,52 L42,84 L112,-6" fill="none" stroke={INK} strokeWidth={26} />}
		{tick && <path d="M14,52 L42,84 L112,-6" fill="none" stroke={GREEN} strokeWidth={13} />}
	</svg>
);

// round number badge
const Badge: React.FC<{n: string; d?: number; color?: string}> = ({n, d = 200, color = RED}) => (
	<div style={{width: d, height: d, borderRadius: '50%', background: color, border: `10px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: d * 0.62, color: '#fff', WebkitTextStroke: `${d / 30}px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{n}</div>
);

// cobweb fanning from a centre point between two angles (deg), radius r. In screen coords (inside Fx)
const Web: React.FC<{cx: number; cy: number; a0: number; a1: number; r: number; n?: number}> = ({cx, cy, a0, a1, r, n = 5}) => {
	const ang = Array.from({length: n}, (_, i) => ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180);
	const pt = (a: number, rr: number) => `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
	return (
		<g fill="none" stroke="#FFFFFF" strokeWidth={4}>
			{ang.map((a, i) => <path key={i} d={`M${cx},${cy} L${pt(a, r)}`} />)}
			{[0.3, 0.55, 0.8, 1].map((q) => (
				<path key={q} d={`M${pt(ang[0], r * q)} ${ang.slice(1).map((a, i) => `Q${pt((a + ang[i]) / 2, r * q * 0.82)} ${pt(a, r * q)}`).join(' ')}`} />
			))}
			<g stroke="#6B6B6B" strokeWidth={2}>
				{ang.map((a, i) => <path key={i} d={`M${cx},${cy} L${pt(a, r)}`} />)}
			</g>
		</g>
	);
};
const Spider: React.FC<{x: number; y0: number; y: number}> = ({x, y0, y}) => (
	<g>
		<path d={`M${x},${y0} L${x},${y}`} stroke="#6B6B6B" strokeWidth={3} />
		<path d={`M${x - 22},${y - 12} l-14,-10 M${x - 22},${y} l-18,0 M${x - 22},${y + 10} l-14,12 M${x + 22},${y - 12} l14,-10 M${x + 22},${y} l18,0 M${x + 22},${y + 10} l14,12`} stroke={INK} strokeWidth={5} />
		<ellipse cx={x} cy={y} rx={22} ry={18} fill={INK} />
		<circle cx={x - 7} cy={y - 4} r={4} fill="#fff" />
		<circle cx={x + 7} cy={y - 4} r={4} fill="#fff" />
	</g>
);

// small gold crown
const Crown: React.FC<{w?: number}> = ({w = 120}) => (
	<Svg w={w} h={w * 0.6} vb="0 0 120 72">
		<path d="M8,66 L4,14 L32,40 L60,4 L88,40 L116,14 L112,66 Z" fill={GOLD} stroke={INK} strokeWidth={7} />
		<circle cx={60} cy={46} r={8} fill={RED} stroke={INK} strokeWidth={4} />
	</Svg>
);

// phone seen from the back (selfie), w = width
const PhoneBack: React.FC<{w?: number}> = ({w = 140}) => (
	<Svg w={w} h={(w * 260) / 140} vb="0 0 140 260">
		<rect x={6} y={6} width={128} height={248} rx={22} fill="#C9CDD2" stroke={INK} strokeWidth={8} />
		<rect x={18} y={18} width={52} height={64} rx={14} fill="#9AA3AA" stroke={INK} strokeWidth={5} />
		<circle cx={44} cy={40} r={11} fill="#2A2A33" stroke={INK} strokeWidth={3} />
		<circle cx={44} cy={66} r={9} fill="#2A2A33" stroke={INK} strokeWidth={3} />
		<circle cx={58} cy={54} r={4} fill="#F2C14E" />
	</Svg>
);

// camera flash burst
const Flash: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={220 * s} h={220 * s} vb="-110 -110 220 220">
		<path d="M0,-104 L22,-28 L96,-40 L36,8 L80,76 L8,40 L-30,100 L-28,24 L-100,12 L-36,-18 L-62,-86 L-6,-36 Z" fill="#FFF6B0" stroke={INK} strokeWidth={6} />
	</Svg>
);

// four-point sparkle
const Spark: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={80 * s} h={80 * s} vb="-40 -40 80 80">
		<path d="M0,-38 C4,-8 8,-4 38,0 C8,4 4,8 0,38 C-4,8 -8,4 -38,0 C-8,-4 -4,-8 0,-38 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
	</Svg>
);

// split card: two framed panels with a bracket over both centres
const Split: React.FC<{left: React.ReactNode; right: React.ReactNode; label: string; la: string; lb: string; ca?: string; cb?: string}> = ({left, right, label, la, lb, ca = GOLD, cb = BLUE}) => {
	const f = useCurrentFrame();
	const br = ease(f, 10, 22);
	return (
		<BG>
			{[60, 990].map((x) => (
				<div key={x} style={{position: 'absolute', left: x, top: 280, width: 870, height: 760, background: '#FFFDF3', border: `9px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box'}} />
			))}
			{left}
			{right}
			<Word text={la} x={495} y={980} size={70} color={ca === GOLD ? '#B8860B' : ca} />
			<Word text={lb} x={1425} y={980} size={70} color={cb} />
			<Fx>
				<path d={`M495,250 L495,200 L${495 + 930 * br},200`} fill="none" stroke={RED} strokeWidth={12} />
				{br >= 1 && <path d="M1425,200 L1425,250" stroke={RED} strokeWidth={12} />}
			</Fx>
			{br >= 1 && <In at={22} x={960} y={130}><div style={{fontFamily: BIG, fontSize: 100, color: RED, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{label}</div></In>}
		</BG>
	);
};

// big mammoth head (faces left), yawning optional. w = width
const MammothHead: React.FC<{w?: number; yawn?: number}> = ({w = 800, yawn = 1}) => (
	<Svg w={w} h={w} vb="0 0 600 600">
		<path d="M430,200 C520,170 590,260 570,370 C550,440 470,430 450,370 Z" fill="#7A4A2A" stroke={INK} strokeWidth={9} />
		<path d="M120,250 C110,120 220,40 340,50 C470,60 560,160 550,300 C545,420 480,520 400,540 L260,540 C170,520 130,380 120,250 Z" fill={MAMC} stroke={INK} strokeWidth={10} />
		<path d="M262,62 l-22,-44 M318,52 l0,-46 M376,60 l26,-42" stroke={INK} strokeWidth={9} />
		<path d="M300,160 l-10,24 M420,140 l12,22 M470,240 l-20,10 M380,330 l-14,18" stroke="#5A3A1E" strokeWidth={7} />
		{/* yawning mouth */}
		<ellipse cx={300} cy={430} rx={56} ry={20 + 60 * yawn} fill="#7A1F1F" stroke={INK} strokeWidth={8} />
		<ellipse cx={300} cy={430 + 40 * yawn} rx={34} ry={10 + 12 * yawn} fill="#E07A8A" />
		{/* trunk */}
		<path d="M200,300 C150,380 120,470 140,550 C150,600 210,600 214,560" fill="none" stroke={INK} strokeWidth={92} />
		<path d="M200,300 C150,380 120,470 140,550 C150,600 210,600 214,560" fill="none" stroke={MAMC} strokeWidth={74} />
		{[380, 430, 480, 520].map((y, i) => <path key={y} d={`M${150 - i * 3},${y} l40,6`} stroke="#5A3A1E" strokeWidth={5} />)}
		{/* tusk */}
		<path d="M236,450 C170,520 80,520 40,450" fill="none" stroke={INK} strokeWidth={40} />
		<path d="M236,450 C170,520 80,520 40,450" fill="none" stroke="#F3EBD3" strokeWidth={26} />
		{/* sleepy eye */}
		<ellipse cx={250} cy={220} rx={30} ry={26} fill="#fff" stroke={INK} strokeWidth={7} />
		<circle cx={244} cy={230} r={9} fill={INK} />
		<path d="M218,220 C230,196 270,196 282,220 L282,200 C270,186 230,186 218,200 Z" fill={MAMC} stroke={INK} strokeWidth={7} />
		<path d="M216,222 L284,222" stroke={INK} strokeWidth={7} />
	</Svg>
);

// map pin (teardrop), tip at bottom centre
const MapPin: React.FC<{s?: number; c?: string}> = ({s = 1, c = RED}) => (
	<Svg w={60 * s} h={90 * s} vb="0 0 60 90">
		<path d="M30,86 C18,60 4,46 4,30 C4,14 16,4 30,4 C44,4 56,14 56,30 C56,46 42,60 30,86 Z" fill={c} stroke={INK} strokeWidth={6} />
		<circle cx={30} cy={30} r={10} fill="#fff" stroke={INK} strokeWidth={4} />
	</Svg>
);

// simple wall clock
const Clock: React.FC<{d?: number; t?: number}> = ({d = 160, t = 0}) => (
	<Svg w={d} h={d} vb="-60 -60 120 120">
		<circle r={54} fill="#fff" stroke={INK} strokeWidth={8} />
		<path d={`M0,0 L${Math.sin(t) * 34},${-Math.cos(t) * 34}`} stroke={INK} strokeWidth={7} />
		<path d={`M0,0 L${Math.sin(t / 12) * 22},${-Math.cos(t / 12) * 22}`} stroke={RED} strokeWidth={7} />
		<circle r={6} fill={INK} />
	</Svg>
);

// simple sun with face
const Sun: React.FC<{d?: number; crayon?: boolean}> = ({d = 200, crayon}) => (
	<Svg w={d} h={d} vb="-100 -100 200 200">
		{Array.from({length: 10}, (_, i) => {
			const a = (i * Math.PI * 2) / 10;
			return <path key={i} d={`M${Math.cos(a) * 62},${Math.sin(a) * 62} L${Math.cos(a) * 94},${Math.sin(a) * 94}`} stroke={crayon ? '#F2A900' : INK} strokeWidth={crayon ? 12 : 9} />;
		})}
		<circle r={56} fill="#FFD23F" stroke={crayon ? '#F2A900' : INK} strokeWidth={crayon ? 10 : 8} />
		<circle cx={-18} cy={-10} r={7} fill={INK} />
		<circle cx={18} cy={-10} r={7} fill={INK} />
		<path d="M-22,16 Q0,36 22,16" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "When Cleopatra was born,"
	h01_1: () => {
		const f = useCurrentFrame();
		const by = tlBar(640);
		return (
			<BG>
				<TL cy={640} pins={[{x: PX.cleo, label: 'CLEOPATRA', color: GOLD}]} pinAt={[8]} />
				{f >= 12 && <In at={12} x={tlx(PX.cleo)} y={by - 200}><div style={{fontFamily: BIG, fontSize: 170, color: GOLD, WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>69 BC</div></In>}
				<In at={12} x={tlx(PX.cleo)} y={by - 60}><Svg w={40} h={60}><path d="M20,0 L20,44 M6,30 L20,50 L34,30" fill="none" stroke={INK} strokeWidth={8} /></Svg></In>
			</BG>
		);
	},
	// "the pyramids were already ancient."
	h01_2: () => {
		const f = useCurrentFrame();
		const sy = 870 + Math.sin(f / 9) * 22;
		return (
			<BG>
				<Base x={520} y={900}><Pyramid w={560} old /></Base>
				<Base x={1150} y={900}><Pyramid w={1000} old /></Base>
				<Fx>
					{/* moss patches */}
					<path d="M900,820 C930,780 990,790 1000,830 C1010,860 930,870 900,820 Z M1300,760 C1330,730 1380,740 1384,774 C1386,800 1320,800 1300,760 Z M360,840 C380,816 420,820 424,850 C420,870 370,866 360,840 Z" fill="#6E9A4E" stroke={INK} strokeWidth={5} />
					<Web cx={735} cy={815} a0={-133} a1={-49} r={210} />
					<Spider x={735} y0={815} y={sy} />
				</Fx>
				<In at={4} x={960} y={150}><Banner text="ALREADY ANCIENT" w={1040} size={86} /></In>
				<Base x={1300} y={985}><BabyCleo w={210} /></Base>
			</BG>
		);
	},
	// "Not old. Ancient."
	h01_3: () => {
		const f = useCurrentFrame();
		const st = ease(f, 3, 11);
		return (
			<BG>
				<Fx>
					<path d="M640,700 V1100 M1280,700 V1100" stroke={INK} strokeWidth={50} />
					<path d="M640,700 V1100 M1280,700 V1100" stroke={WOOD} strokeWidth={32} />
					<rect x={260} y={90} width={1400} height={830} rx={30} fill={PAPER} stroke={INK} strokeWidth={12} />
				</Fx>
				<Word text="OLD" x={960} y={300} size={260} big color="#B8AE98" />
				<Fx>
					{st > 0 && <path d={`M620,320 L${620 + 680 * st},${300 - 80 * st}`} stroke={RED} strokeWidth={36} />}
				</Fx>
				{f >= 13 && <In at={13} x={960} y={660} rot={-3}><div style={{fontFamily: BIG, fontSize: 250, color: RED, WebkitTextStroke: `11px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>ANCIENT</div></In>}
			</BG>
		);
	},
	// "To her, the pyramids were older than she is to you."
	h01_4: () => (
		<BG>
			<TL
				cy={600}
				pins={[
					{x: PX.pyr, label: 'PYRAMID', color: RED},
					{x: PX.cleo, label: 'CLEOPATRA', color: GOLD},
					{x: PX.you, label: 'YOU', color: GREEN},
				]}
				pinAt={[2, 8, 14]}
				grow={14}
				size={52}
				gaps={[
					{a: 0, b: 1, label: 'BIGGER GAP', color: RED, at: 24},
					{a: 1, b: 2, label: 'smaller', color: BLUE, at: 44},
				]}
			/>
		</BG>
	),
	// KROG: "Krog confused."
	h02_1: () => {
		const [hx, hy] = hp(820, MED.y, MED.h, 352, 118);
		return (
			<BG>
				<MedK x={820} talk p={{right: 'shrug', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
				<In at={6} x={hx + 330} y={hy - 30}><Bob><Sym kind="qq" s={2.2} /></Bob></In>
			</BG>
		);
	},
	// KROG: "Krog head hurt already."
	h02_2: () => {
		const f = useCurrentFrame();
		const [hx, hy] = hp(960, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={960} talk p={{right: 'hang', left: 'scratch', mouth: 'frown', eyes: 'squint', brow: 'worried'}} />
				<At x={hx + 120} y={hy - 210}>
					<div style={{transform: `rotate(${f * 14}deg)`}}>
						<Svg w={220} h={220} vb="-110 -110 220 220">
							<path d="M0,0 C10,-14 26,0 20,16 C12,36 -24,34 -30,8 C-38,-28 4,-50 34,-32 C66,-14 62,40 30,58 C-8,80 -64,58 -70,10 C-76,-44 -20,-86 34,-74" fill="none" stroke={INK} strokeWidth={10} />
						</Svg>
					</div>
				</At>
				<At x={hx - 330} y={hy + 40}><Sym kind="sweat" s={0.9} /></At>
			</BG>
		);
	},
	// "Welcome to history, where time is fake."
	h03_1: () => {
		const f = useCurrentFrame();
		const drip = ease(f, 0, 90);
		const t = f * 0.5;
		return (
			<BG>
				<T text="TIME IS FAKE" y={120} size={110} />
				{/* table */}
				<Fx>
					<path d="M520,640 L1400,640 L1400,690 L520,690 Z" fill="#B07A45" stroke={INK} strokeWidth={10} />
					<path d="M580,690 V1000 M1340,690 V1000" stroke={INK} strokeWidth={46} />
					<path d="M580,690 V996 M1340,690 V996" stroke="#B07A45" strokeWidth={28} />
				</Fx>
				<At x={760} y={600}>
					<Svg w={520} h={600} vb="0 0 500 580">
						<path d={`M30,250 C30,110 140,20 250,20 C360,20 470,110 470,250 C470,300 460,330 440,360 C430,${420 + 60 * drip} 440,${500 + 60 * drip} 420,${520 + 60 * drip} C400,${540 + 60 * drip} 390,${470 + 40 * drip} 380,400 C360,420 330,430 300,430 C290,${480 + 40 * drip} 300,${540 + 30 * drip} 270,${550 + 30 * drip} C240,${560 + 30 * drip} 240,${480 + 30 * drip} 240,430 C200,430 160,420 130,400 C120,${450 + 20 * drip} 110,${480 + 20 * drip} 90,${470 + 20 * drip} C70,${460 + 20 * drip} 80,400 60,360 C40,330 30,300 30,250 Z`} fill="#FFFFFF" stroke={GOLD} strokeWidth={30} />
						<path d={`M30,250 C30,110 140,20 250,20 C360,20 470,110 470,250 C470,300 460,330 440,360 C430,${420 + 60 * drip} 440,${500 + 60 * drip} 420,${520 + 60 * drip} C400,${540 + 60 * drip} 390,${470 + 40 * drip} 380,400 C360,420 330,430 300,430 C290,${480 + 40 * drip} 300,${540 + 30 * drip} 270,${550 + 30 * drip} C240,${560 + 30 * drip} 240,${480 + 30 * drip} 240,430 C200,430 160,420 130,400 C120,${450 + 20 * drip} 110,${480 + 20 * drip} 90,${470 + 20 * drip} C70,${460 + 20 * drip} 80,400 60,360 C40,330 30,300 30,250 Z`} fill="none" stroke={INK} strokeWidth={9} />
						<g fontFamily={BIG} fontSize={56} fill={INK} textAnchor="middle">
							<text x={250} y={100}>12</text>
							<text x={420} y={270} transform="rotate(12 420 270)">3</text>
							<text x={84} y={270} transform="rotate(-10 84 270)">9</text>
							<text x={262} y={420} transform="rotate(18 262 420)">6</text>
						</g>
						<path d={`M250,240 L${250 + Math.sin(t) * 140},${240 - Math.cos(t) * 140}`} stroke={INK} strokeWidth={12} />
						<path d={`M250,240 L${250 + Math.sin(-t * 0.7) * 90},${240 - Math.cos(-t * 0.7) * 90}`} stroke={RED} strokeWidth={12} />
						<circle cx={250} cy={240} r={14} fill={INK} />
					</Svg>
				</At>
				<Base x={1180} y={640}><Svg w={130} h={150} vb="0 0 130 150"><path d="M20,146 L30,40 L100,40 L110,146 Z" fill="#E3E8EC" stroke={INK} strokeWidth={7} /><path d="M40,40 C40,10 90,10 90,40" fill="none" stroke={INK} strokeWidth={7} /></Svg></Base>
			</BG>
		);
	},
	// "Today, five facts that make your school timeline look like a drawing by a toddler."
	h03_2: () => {
		const f = useCurrentFrame();
		const draw = ease(f, 6, 40);
		return (
			<BG>
				<Fx>
					<rect x={560} y={40} width={800} height={1200} rx={40} fill="#F4F6F8" stroke={INK} strokeWidth={12} />
					<path d="M560,320 H1360" stroke={INK} strokeWidth={10} />
					<rect x={604} y={140} width={30} height={130} rx={12} fill="#C9CDD2" stroke={INK} strokeWidth={7} />
					<rect x={604} y={380} width={30} height={240} rx={12} fill="#C9CDD2" stroke={INK} strokeWidth={7} />
				</Fx>
				<At x={990} y={680} rot={-3}>
					<div style={{position: 'relative', width: 620, height: 520}}>
						<Svg w={620} h={520}>
							<rect x={6} y={6} width={608} height={508} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
							{/* wobbly crayon timeline */}
							<path d="M40,330 C90,300 120,360 170,320 C220,280 260,370 320,330 C380,290 420,350 470,320 C510,300 540,340 580,320" fill="none" stroke="#2F5FA8" strokeWidth={10} strokeDasharray={`${900 * draw} 2000`} />
							{draw > 0.2 && <circle cx={110} cy={326} r={14} fill="#4E8A55" />}
							{draw > 0.5 && <circle cx={320} cy={330} r={14} fill="#C8202A" />}
							{draw > 0.85 && <circle cx={520} cy={322} r={14} fill="#E07A1F" />}
							{/* stick-figure sun */}
							<g transform="translate(520 110)">
								{Array.from({length: 8}, (_, i) => {
									const a = (i * Math.PI) / 4;
									return <path key={i} d={`M${Math.cos(a) * 46},${Math.sin(a) * 46} L${Math.cos(a) * 72},${Math.sin(a) * 72 + (i % 2) * 6}`} stroke="#F2A900" strokeWidth={8} />;
								})}
								<circle r={40} fill="#FFD23F" stroke="#F2A900" strokeWidth={8} />
								<circle cx={-12} cy={-8} r={5} fill={INK} />
								<circle cx={12} cy={-8} r={5} fill={INK} />
								<path d="M-14,12 Q0,24 14,12" fill="none" stroke={INK} strokeWidth={5} />
							</g>
							{/* stick figure */}
							<g stroke={INK} strokeWidth={6} fill="none">
								<circle cx={130} cy={420} r={20} />
								<path d="M130,440 V480 M130,452 L104,440 M130,452 L156,436 M130,480 L114,508 M130,480 L148,508" />
							</g>
						</Svg>
						<div style={{position: 'absolute', left: 30, top: 30, fontFamily: HAND, fontSize: 52, color: '#C8202A', transform: 'rotate(-4deg)'}}>SCHOOL TIMELINE</div>
						<div style={{position: 'absolute', left: 60, top: 360, fontFamily: HAND, fontSize: 34, color: '#4E8A55'}}>DINOS</div>
						<div style={{position: 'absolute', left: 260, top: 360, fontFamily: HAND, fontSize: 34, color: '#C8202A'}}>PYRAMID</div>
						<div style={{position: 'absolute', left: 490, top: 360, fontFamily: HAND, fontSize: 34, color: '#E07A1F'}}>ME!</div>
					</div>
				</At>
				{/* magnets */}
				<Fx>
					<circle cx={720} cy={440} r={26} fill="#E8505B" stroke={INK} strokeWidth={6} />
					<circle cx={1270} cy={416} r={26} fill="#4E8A55" stroke={INK} strokeWidth={6} />
				</Fx>
				<In at={4} x={960} y={190}><div style={{fontFamily: HAND, fontSize: 70, color: INK, background: '#FFE97A', border: `6px solid ${INK}`, padding: '4px 26px', transform: 'rotate(2deg)'}}>A+ GREAT JOB</div></In>
			</BG>
		);
	},
	// KROG: "Krog like drawing."
	h04_1: () => {
		const x = 1150;
		const y = 1500;
		const h = 1300;
		const [lx, ly] = kp(x, y, h, 70, 84);
		return (
			<BG>
				<In at={0} x={lx} y={ly - 200} rot={-5}>
					<div style={{width: 500, height: 380}}>
						<Svg w={500} h={380}>
							<rect x={6} y={6} width={488} height={368} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
							<path d="M50,300 L90,80 L130,290 L170,90 L210,300 L250,100 L290,280" fill="none" stroke="#C8202A" strokeWidth={12} />
							<path d="M300,120 C360,60 440,140 380,200 C330,250 300,170 360,170 C420,170 440,280 340,320" fill="none" stroke="#2F5FA8" strokeWidth={12} />
							<path d="M60,340 C140,320 260,350 440,330" fill="none" stroke="#4E8A55" strokeWidth={12} />
							<circle cx={420} cy={70} r={34} fill="#FFD23F" stroke="#F2A900" strokeWidth={8} />
						</Svg>
					</div>
				</In>
				<Krog x={x} y={y} h={h} talk p={{right: 'thumb', left: 'fistUp', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
				<At x={1640} y={250}><Bob><Spark s={1.4} /></Bob></At>
				<At x={1500} y={150}><Bob seed={2}><Spark s={0.9} /></Bob></At>
			</BG>
		);
	},
	// KROG: "Krog draw sun."
	h04_2: () => {
		const [hx, hy] = kp(420, GROUND, 560, 616, 356);
		return (
			<BG>
				<Fx>
					<path d="M760,1000 L740,140 C740,100 780,80 820,80 L1800,90 C1840,90 1860,120 1860,160 L1870,1000 Z" fill="#C8C1B3" stroke={INK} strokeWidth={12} />
					<path d="M900,820 l60,-40 l30,30 M1640,300 l-50,40 M1700,820 l-40,-30 l-30,20" fill="none" stroke="#8E877B" strokeWidth={7} />
				</Fx>
				<In at={2} x={1310} y={470}><Sun d={620} crayon /></In>
				<Fx>
					<path d={`M${hx + 10},${hy} L${hx + 70},${hy - 6}`} stroke={INK} strokeWidth={26} />
					<path d={`M${hx + 10},${hy} L${hx + 70},${hy - 6}`} stroke="#F2A900" strokeWidth={14} />
				</Fx>
				<Krog x={420} y={GROUND} h={560} talk p={{right: 'point', left: 'hang', mouth: 'grin', eyes: 'up', brow: 'normal'}} />
			</BG>
		);
	},
	// "Meet Krog."
	h05_1: () => {
		const [cx, cy] = kp(820, MED.y, MED.h, 300, 400);
		return (
			<BG>
				<MedK x={820} p={{right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<In at={3} x={cx} y={cy} rot={-6}>
					<div style={{width: 300, background: '#fff', border: `7px solid ${INK}`, borderRadius: 14, overflow: 'hidden', textAlign: 'center'}}>
						<div style={{background: RED, color: '#fff', fontFamily: HAND, fontSize: 40, padding: '4px 0', borderBottom: `6px solid ${INK}`}}>HELLO</div>
						<div style={{fontFamily: BIG, fontSize: 96, color: INK, lineHeight: 1.15}}>KROG</div>
					</div>
				</In>
			</BG>
		);
	},
	// "He lives at the very left of every timeline, and he thinks it is all one afternoon."
	h05_2: () => {
		const f = useCurrentFrame();
		const cy = 640;
		const bar = tlBar(cy);
		const kx = tlx(0.02);
		return (
			<BG>
				<TL
					cy={cy}
					grow={10}
					pins={[
						{x: 0.02, label: '', color: MAMPIN},
						{x: 0.97, label: 'NOW', color: GREEN},
					]}
					gaps={[{a: 0, b: 1, label: 'ONE AFTERNOON', up: false, color: RED, at: 70}]}
					size={54}
				/>
				<Krog x={kx + 10} y={bar - 6} h={300} p={{right: 'hang', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<In at={10} x={700} y={230}><div style={{fontFamily: HAND, fontSize: 78, color: INK, whiteSpace: 'nowrap'}}>KROG LIVES HERE</div></In>
				{f >= 14 && <Ptr x1={520} y1={290} x2={kx + 70} y2={bar - 260} />}
				<In at={60} x={1150} y={330}><Sun d={190} /></In>
				<In at={66} x={1420} y={330}><Clock d={170} t={f * 0.4} /></In>
			</BG>
		);
	},
	// "Today he is our professor. Please do not ask why."
	h05_3: () => {
		const f = useCurrentFrame();
		const [hx, hy] = kp(480, GROUND, 620, 616, 356);
		const tip: [number, number] = [930, 560 + Math.sin(Math.floor(f / 6)) * 10];
		return (
			<BG>
				<T text="PROFESSOR KROG" y={110} size={100} />
				<Base x={1340} y={GROUND}>
					<Chalkboard w={900}>
						<Svg w={840} h={480}>
							<path d="M60,300 C140,200 200,380 290,260 C360,170 420,330 520,240 C600,170 680,300 780,220" fill="none" stroke="#F3EBD3" strokeWidth={9} />
							<path d="M120,150 l30,30 M150,150 l-30,30 M600,380 C620,350 660,350 680,380" fill="none" stroke="#F3EBD3" strokeWidth={7} />
							<text x={560} y={130} fontFamily={HAND} fontSize={60} fill="#F3EBD3">??</text>
						</Svg>
					</Chalkboard>
				</Base>
				<Fx>
					<path d={`M${hx},${hy} L${tip[0]},${tip[1]}`} stroke={INK} strokeWidth={20} />
					<path d={`M${hx},${hy} L${tip[0]},${tip[1]}`} stroke="#C9A45C" strokeWidth={9} />
				</Fx>
				<Krog x={480} y={GROUND} h={620} p={{...PROF, right: 'point', left: 'hang', mouth: 'smirk', eyes: 'normal', brow: 'normal'}} />
			</BG>
		);
	},
	// KROG: "Krog professor now. Krog have glasses."
	h06_1: () => {
		const f = useCurrentFrame();
		const [gx, gy] = hp(880, MED.y, MED.h, 376, 172);
		const g = f >= 18 && f < 40 ? spring({frame: f - 18, fps: 30, config: {damping: 10}}) : 0;
		return (
			<BG>
				<MedK x={880} talk p={{...PROF, right: 'chin', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'raised'}} />
				{g > 0 && <At x={gx + 40} y={gy - 40}><div style={{transform: `scale(${g})`}}><Spark s={1.3} /></div></At>}
				<In at={8} x={1500} y={300}><Bob><Bubble text="SMART" w={380} size={80} tail="left" /></Bob></In>
			</BG>
		);
	},
	// KROG: "Krog see nothing."
	h06_2: () => {
		const f = useCurrentFrame();
		const fog = 0.92 * ease(f, 2, 14);
		const r = 24 * 1.32 * (CLO.h / 700) + 6;
		const [ax, ay] = hp(960, CLO.y, CLO.h, 330, 186);
		const [bx, by] = hp(960, CLO.y, CLO.h, 376, 186);
		const [tx, ty] = hp(960, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={960} talk p={{...PROF, right: 'hang', left: 'hang', mouth: 'flat', eyes: 'squint', brow: 'worried'}} />
				<Fx>
					<circle cx={ax} cy={ay} r={r} fill="#FFFFFF" opacity={fog} />
					<circle cx={bx} cy={by} r={r} fill="#FFFFFF" opacity={fog} />
					{fog > 0.5 && (
						<g fill="none" stroke="#C9D3DA" strokeWidth={8}>
							<path d={`M${ax - 30},${ay - 10} q15,-12 30,0 t30,0 M${bx - 30},${by + 10} q15,-12 30,0 t30,0`} />
						</g>
					)}
				</Fx>
				<At x={tx + 300} y={ty - 40}><Bob><Sym kind="qq" s={1.6} /></Bob></At>
				<At x={tx - 360} y={ty + 60}><Sym kind="sweat" s={0.9} /></At>
			</BG>
		);
	},
	// "Five proofs, one twist, one report card."
	h07_1: () => {
		const f = useCurrentFrame();
		const row = (at: number, top: number, n: number, text: string, color = INK) =>
			f >= at && (
				<div style={{position: 'absolute', left: 90, top, display: 'flex', alignItems: 'center', gap: 16}}>
					{Array.from({length: n}, (_, i) => <Box key={i} s={74} tick={f >= at + 6 + i * 3} />)}
					<div style={{fontFamily: HAND, fontSize: 80, color, marginLeft: 20, whiteSpace: 'nowrap'}}>{text}</div>
				</div>
			);
		return (
			<BG>
				<At x={960} y={560} rot={-2}>
					<Sheet w={1100} h={960} clip>
						<div style={{position: 'absolute', left: 0, top: 120, width: 1100, textAlign: 'center', fontFamily: BIG, fontSize: 100, color: INK}}>TODAY</div>
						{row(4, 320, 5, '5 PROOFS')}
						{row(40, 520, 1, '1 TWIST', BLUE)}
						{row(70, 720, 1, '1 REPORT CARD', RED)}
					</Sheet>
				</At>
			</BG>
		);
	},
	// "Let us begin with the one that gave this video its name."
	h07_2: () => (
		<BG>
			<Base x={1430} y={MED.y}>
				<Chalkboard w={860} legs={444}>
					<div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 110, color: '#F3EBD3'}}>CLEOPATRA</div>
				</Chalkboard>
			</Base>
			<MedK x={500} talk p={{...PROF, right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
		</BG>
	),
	// "Proof one."
	b101_1: () => (
		<BG>
			<In at={0} x={800} y={200}><div style={{fontFamily: BIG, fontSize: 150, color: INK}}>PROOF</div></In>
			<In at={3} x={1170} y={200}><Badge n="1" d={210} /></In>
			<In at={6} x={560} y={930} bottom><Pyramid w={560} /></In>
			<In at={9} x={960} y={720}><div style={{fontFamily: BIG, fontSize: 130, color: RED, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>VS</div></In>
			<In at={12} x={1360} y={930} bottom><Roman kind="cleopatra" h={460} mouth="smile" /></In>
		</BG>
	),
	// "The Great Pyramid of Giza was finished around twenty five sixty BC."
	b101_2: () => {
		const f = useCurrentFrame();
		const cut = f >= 22;
		const conf = cut ? f - 22 : 0;
		const workers = [380, 500, 1430, 1560];
		return (
			<BG>
				<T text="2560 BC" y={110} size={110} />
				<Base x={960} y={880}><Pyramid w={1100} /></Base>
				<Fx>
					{[600, 1320].map((x) => (
						<g key={x}>
							<path d={`M${x},1000 V760`} stroke={INK} strokeWidth={30} />
							<path d={`M${x},996 V764`} stroke={GOLD} strokeWidth={16} />
						</g>
					))}
					{!cut ? (
						<g>
							<path d="M600,790 L1320,790" stroke={INK} strokeWidth={34} />
							<path d="M600,790 L1320,790" stroke={RED} strokeWidth={22} />
							<path d="M960,790 l-60,-40 l0,80 Z M960,790 l60,-40 l0,80 Z" fill={RED} stroke={INK} strokeWidth={7} />
						</g>
					) : (
						<g>
							<path d="M600,790 C700,820 760,900 780,960" fill="none" stroke={INK} strokeWidth={34} />
							<path d="M600,790 C700,820 760,900 780,960" fill="none" stroke={RED} strokeWidth={22} />
							<path d="M1320,790 C1220,820 1160,900 1140,960" fill="none" stroke={INK} strokeWidth={34} />
							<path d="M1320,790 C1220,820 1160,900 1140,960" fill="none" stroke={RED} strokeWidth={22} />
						</g>
					)}
					{/* scissors */}
					<g transform={`translate(960 ${cut ? 720 : 790}) rotate(${cut ? -20 : 0})`}>
						<path d={`M0,0 L-90,${cut ? -20 : -40} M0,0 L-90,${cut ? 20 : 40}`} stroke={INK} strokeWidth={14} />
						<circle cx={36} cy={-26} r={24} fill="none" stroke={INK} strokeWidth={10} />
						<circle cx={36} cy={26} r={24} fill="none" stroke={INK} strokeWidth={10} />
						<path d="M0,0 L16,-16 M0,0 L16,16" stroke={INK} strokeWidth={10} />
					</g>
					{cut &&
						Array.from({length: 18}, (_, i) => {
							const x = 520 + ((i * 97) % 880);
							const y = 300 + conf * (6 + (i % 4)) + ((i * 53) % 120);
							return y < 1000 ? <rect key={i} x={x} y={y} width={22} height={12} fill={['#E8505B', GOLD, BLUE, GREEN][i % 4]} stroke={INK} strokeWidth={3} transform={`rotate(${(i * 40 + conf * 8) % 360} ${x} ${y})`} /> : null;
						})}
				</Fx>
				{workers.map((x, i) => (
					<Base key={x} x={x} y={GROUND}>
						<div style={{transform: cut ? `translateY(${-Math.abs(Math.sin((f + i * 5) / 4)) * 18}px)` : undefined}}>
							<Roman kind="egyptian" h={230} arm={cut ? 'up' : 'down'} mouth={cut ? 'scream' : 'smile'} flip={i < 2} />
						</div>
					</Base>
				))}
			</BG>
		);
	},
	// "Cleopatra was born in sixty nine BC."
	b101_3: () => (
		<BG>
			<Base x={720} y={GROUND}><BabyCleo w={600} /></Base>
			<In at={6} x={1400} y={GROUND} bottom rot={4}>
				<Sheet w={500} h={620}>
					<div style={{position: 'absolute', left: 0, top: 40, width: 500, textAlign: 'center', fontFamily: HAND, fontSize: 40, color: INK, lineHeight: 1.1}}>BIRTH<br />CERTIFICATE</div>
					<div style={{position: 'absolute', left: 0, top: 190, width: 500, textAlign: 'center', fontFamily: HAND, fontSize: 52, color: INK}}>CLEOPATRA</div>
					<div style={{position: 'absolute', left: 0, top: 270, width: 500, textAlign: 'center', fontFamily: BIG, fontSize: 130, color: RED, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>69 BC</div>
				</Sheet>
			</In>
			<In at={22} x={1530} y={900}>
				<Svg w={120} h={120} vb="-60 -60 120 120">
					<path d="M-20,30 L-34,64 L-10,52 L0,70 L4,34 Z M20,30 L34,64 L10,52 L0,70 L-4,34 Z" fill={RED} stroke={INK} strokeWidth={4} />
					<circle r={44} fill={GOLD} stroke={INK} strokeWidth={6} />
					<circle r={28} fill="none" stroke="#B8860B" strokeWidth={5} />
				</Svg>
			</In>
		</BG>
	),
	// "Do the math. That is roughly twenty five hundred years."
	b101_4: () => (
		<BG>
			<T text="DO THE MATH" y={150} size={96} />
			<TL
				cy={640}
				pins={[
					{x: PX.pyr, label: 'PYRAMID', color: RED},
					{x: PX.cleo, label: 'CLEOPATRA', color: GOLD},
				]}
				size={56}
				gaps={[{a: 0, b: 1, label: '~2,500 YEARS', color: RED, at: 20}]}
			/>
		</BG>
	),
	// KROG: "Long time."
	b102_1: () => {
		const f = useCurrentFrame();
		const n = Math.min(3, Math.floor(f / 12) + 1);
		return (
			<BG>
				<MedK x={760} talk p={{...PH, right: 'chin', left: 'hang', mouth: 'flat', eyes: 'up', brow: 'normal'}} />
				<In at={4} x={1450} y={300}>
					<Bob>
						<Bubble text="" w={560} size={76} tail="left" think>
							<span style={{fontFamily: HAND, fontSize: 70, color: INK}}>{['1...', '1, 2...', '1, 2 ... 2500?'][n - 1]}</span>
						</Bubble>
					</Bob>
				</In>
			</BG>
		);
	},
	// KROG: "Krog wait for lunch that long once."
	b102_2: () => {
		const f = useCurrentFrame();
		const sy = 850 + Math.sin(f / 8) * 18;
		return (
			<BG>
				<Krog x={640} y={GROUND} h={620} talk p={{...PH, sit: true, right: 'hang', left: 'hang', mouth: 'frown', eyes: 'side', brow: 'worried'}} />
				<Fx>
					{/* small table */}
					<rect x={1060} y={760} width={520} height={40} rx={8} fill="#B07A45" stroke={INK} strokeWidth={9} />
					<path d="M1100,800 V1000 M1540,800 V1000" stroke={INK} strokeWidth={34} />
					<path d="M1100,800 V996 M1540,800 V996" stroke="#B07A45" strokeWidth={18} />
					{/* empty plate */}
					<ellipse cx={1320} cy={748} rx={180} ry={28} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
					<ellipse cx={1320} cy={744} rx={110} ry={14} fill="none" stroke="#C9CDD2" strokeWidth={5} />
					<path d="M1520,742 L1560,742 M1530,730 V742 M1545,730 V742" stroke={INK} strokeWidth={6} />
					<Web cx={1110} cy={800} a0={20} a1={88} r={150} n={4} />
					<Web cx={1540} cy={800} a0={92} a1={160} r={150} n={4} />
					<Web cx={1320} cy={748} a0={-170} a1={-10} r={130} n={6} />
					<Spider x={1460} y0={760} y={sy} />
				</Fx>
				<Word text="LUNCH?" x={1320} y={560} size={80} color="#9AA3AA" />
			</BG>
		);
	},
	// "The iPhone came out in two thousand seven."
	b103_1: () => (
		<BG>
			<T text="iPHONE" y={120} size={110} />
			<In at={0} x={640} y={590} rot={-4}><CalendarPage w={520} text="2007" color={BLUE} /></In>
			<In at={8} x={1320} y={930} bottom>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div style={{transform: 'rotate(8deg) translateY(20px)'}}><Crown w={150} /></div>
					<Phone w={280} />
				</div>
			</In>
			<At x={1560} y={420}><Bob><Spark s={1.2} /></Bob></At>
			<At x={1100} y={480}><Bob seed={3}><Spark s={0.8} /></Bob></At>
		</BG>
	),
	// "From her birth to then is about two thousand seventy five years."
	b103_2: () => (
		<Split
			left={<Base x={495} y={920}><BabyCleo w={480} /></Base>}
			right={<Base x={1425} y={930}><Phone w={300} /></Base>}
			label="~2,075 YEARS"
			la="69 BC"
			lb="2007"
		/>
	),
	// "Cleopatra lived closer to the iPhone than to the pyramids."
	b103_3: () => (
		<BG>
			<In at={50} x={960} y={170}><div style={{fontFamily: BIG, fontSize: 120, color: BLUE, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>CLOSER TO iPHONE</div></In>
			<TL
				cy={660}
				pins={[
					{x: PX.pyr, label: 'PYRAMID', color: RED},
					{x: PX.cleo, label: 'CLEOPATRA', color: GOLD},
					{x: PX.iph, label: 'iPHONE', color: BLUE},
				]}
				size={54}
				gaps={[
					{a: 0, b: 1, label: '2,500 YRS', color: RED, at: 14},
					{a: 1, b: 2, label: '2,075 YRS', color: BLUE, at: 30},
				]}
			/>
		</BG>
	),
	// KROG: "Krog want selfie with Cleopatra."
	b104_1: () => {
		const f = useCurrentFrame();
		const [hx, hy] = kp(760, MED.y, MED.h, 550, 84);
		return (
			<BG>
				<At x={hx} y={hy - 120} rot={6}><PhoneBack w={180} /></At>
				<MedK x={760} talk p={{...PH, right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
				{f >= 70 && f < 80 && <At x={hx - 30} y={hy - 220}><Flash s={1.3} /></At>}
				<In at={6} x={1520} y={560}><Bob><Bubble text="CLEO?" w={380} size={80} tail="left" /></Bob></In>
			</BG>
		);
	},
	// "Cleopatra want selfie with pyramid."
	b104_2: () => {
		const f = useCurrentFrame();
		const cx = 1000;
		const h = 560;
		const s = h / 300;
		const hx = cx - 100 * s + 40 * s;
		const hy = GROUND - h + 100 * s;
		const peek = ease(f, 20, 30);
		return (
			<BG>
				<Base x={520} y={900}><Pyramid w={880} /></Base>
				<Base x={cx} y={GROUND}><Roman kind="cleopatra" h={h} arm="up" mouth="smile" /></Base>
				<At x={hx - 6} y={hy - 70} rot={-12}><PhoneBack w={100} /></At>
				<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${(1 - peek) * 500}px)`}}>
					<Krog x={1680} y={GROUND} h={560} p={{right: 'thumb', left: 'hang', mouth: 'smirk', eyes: 'normal', brow: 'normal', flip: true, ...PH}} />
				</div>
				{f >= 54 && f < 62 && <At x={hx - 20} y={hy - 150}><Flash s={0.9} /></At>}
			</BG>
		);
	},
	// "She was Greek, actually, from the Ptolemy family."
	b105_1: () => (
		<BG>
			<At x={960} y={470}>
				<div style={{position: 'relative', width: 780, height: 780}}>
					<Svg w={780} h={780}>
						<defs>
							<pattern id="meanderA" width={60} height={60} patternUnits="userSpaceOnUse">
								<rect width={60} height={60} fill={GOLD} />
								<path d="M0,52 H52 V8 H16 V40 H40 V20 H28" fill="none" stroke={INK} strokeWidth={6} />
							</pattern>
						</defs>
						<rect x={0} y={0} width={780} height={780} rx={10} fill="url(#meanderA)" stroke={INK} strokeWidth={12} />
					</Svg>
					<div style={{position: 'absolute', left: 66, top: 66, width: 648, height: 648, background: '#BFD6E6', border: `8px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden'}}>
						<div style={{position: 'absolute', left: -180, top: -290}}>
							<Roman kind="cleopatra" h={1500} mouth="smile" />
						</div>
					</div>
				</div>
			</At>
			<In at={8} x={960} y={950}>
				<div style={{background: GOLD, border: `8px solid ${INK}`, borderRadius: 14, padding: '6px 40px', fontFamily: BIG, fontSize: 80, color: INK, whiteSpace: 'nowrap'}}>GREEK-MACEDONIAN</div>
			</In>
		</BG>
	),
	// "And Greeks were already touring the pyramids."
	b105_2: () => {
		const f = useCurrentFrame();
		const walk = f * 2.2;
		const step = (i: number) => (Math.floor((f + i * 3) / 5) % 2) * -8;
		const gx = 1380 + walk;
		const gs = 380 / 300;
		const [fx, fy] = [gx - 100 * gs + 40 * gs, GROUND - 380 + 100 * gs];
		return (
			<BG>
				<Base x={700} y={820}><Pyramid w={520} /></Base>
				<Base x={1260} y={820}><Pyramid w={900} /></Base>
				{[560, 760, 960, 1160].map((x, i) => (
					<Base key={x} x={x + walk} y={GROUND}>
						<div style={{transform: `translateY(${step(i)}px)`}}>
							<Roman kind="traveller" h={300} mouth={i % 2 ? 'o' : 'smile'} />
						</div>
					</Base>
				))}
				<Base x={gx} y={GROUND}>
					<div style={{transform: `translateY(${step(5)}px)`}}>
						<Roman kind="athenian" h={380} arm="up" mouth="smile" />
					</div>
				</Base>
				<Fx>
					<path d={`M${fx},${fy + 30} L${fx},${fy - 300}`} stroke={INK} strokeWidth={14} />
					<path d={`M${fx},${fy - 300} L${fx + 300},${fy - 300} L${fx + 300},${fy - 150} L${fx},${fy - 150} Z`} fill={RED} stroke={INK} strokeWidth={8} />
				</Fx>
				<div style={{position: 'absolute', left: fx, top: fy - 300, width: 300, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: HAND, fontSize: 44, color: '#fff', lineHeight: 1.05}}>GUIDED<br />TOUR</div>
			</BG>
		);
	},
	// "Herodotus wrote about them around four fifty BC."
	b105_3: () => {
		const f = useCurrentFrame();
		const h = 820;
		const s = h / 300;
		const left = 620 - 100 * s;
		const top = MED.y - h;
		const [hx, hy] = [left + 205 * s, top + 190 * s];
		const wr = ease(f, 4, 60);
		return (
			<BG>
				<T text="450 BC" x={1500} y={120} size={110} />
				<Base x={620} y={MED.y}><Roman kind="athenian" h={h} arm="out" mouth="o" /></Base>
				<At x={hx + 150} y={hy + 70} rot={-4}>
					<Svg w={360} h={260} vb="0 0 360 260">
						<rect x={20} y={20} width={320} height={220} fill={PAPER} stroke={INK} strokeWidth={7} />
						<rect x={4} y={10} width={30} height={240} rx={14} fill="#D9B86C" stroke={INK} strokeWidth={6} />
						<rect x={326} y={10} width={30} height={240} rx={14} fill="#D9B86C" stroke={INK} strokeWidth={6} />
						<path d="M60,70 H300 M60,110 H260 M60,150 H290" stroke="#8E877B" strokeWidth={8} strokeDasharray={`${700 * wr} 1400`} />
						<path d="M120,220 L170,170 L220,220 Z" fill={STONE} stroke={INK} strokeWidth={5} opacity={wr > 0.8 ? 1 : 0} />
					</Svg>
				</At>
				<Fx>
					<g transform={`translate(${hx + 10} ${hy - 10}) rotate(${30 + Math.sin(f / 2) * 8})`}>
						<path d="M0,0 C20,-60 60,-120 110,-150 C90,-90 50,-40 0,0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
						<path d="M0,0 L80,-110" stroke={INK} strokeWidth={4} />
					</g>
				</Fx>
				<In at={10} x={1300} y={420}><Bob><Bubble text="WOW" w={420} size={120} tail="left" big /></Bob></In>
			</BG>
		);
	},
	// "Presumably the gift shop came later."
	b105_4: () => (
		<BG>
			<Fx>
				<path d="M960,1040 V300" stroke={INK} strokeWidth={44} />
				<path d="M960,1036 V304" stroke={WOOD} strokeWidth={26} />
				<path d="M540,300 L1300,300 L1420,420 L1300,540 L540,540 Z" fill="#E9C98F" stroke={INK} strokeWidth={12} />
				<path d="M600,330 h40 M1200,510 h60" stroke="#B48A44" strokeWidth={6} />
			</Fx>
			<Word text="GIFT SHOP" x={940} y={420} size={120} />
			<In at={14} x={1260} y={640} rot={-12}><div style={{background: '#FFE97A', border: `8px solid ${INK}`, padding: '8px 36px', fontFamily: BIG, fontSize: 96, color: RED, boxShadow: `6px 6px 0 ${INK}`}}>LATER</div></In>
			<In at={30} x={600} y={720} rot={6}><div style={{fontFamily: HAND, fontSize: 56, color: INK, whiteSpace: 'nowrap'}}>(~2000 YEARS)</div></In>
		</BG>
	),
	// KROG: "Krog buy tiny pyramid."
	b106_1: () => {
		const [px, py] = kp(760, MED.y, MED.h, 620, 334);
		return (
			<BG>
				<MedK x={760} talk p={{...PH, right: 'shrug', left: 'hang', mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
				<In at={4} x={px} y={py - 14} bottom><Pyramid w={150} /></In>
				<At x={px + 120} y={py - 160}><Bob><Spark s={1} /></Bob></At>
				<At x={px - 60} y={py - 220}><Bob seed={2}><Spark s={0.7} /></Bob></At>
			</BG>
		);
	},
	// KROG: "Krog lose tiny pyramid."
	b106_2: () => {
		const f = useCurrentFrame();
		const x = 1420 + f * 5;
		const [tx, ty] = hp(700, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={700} talk p={{...PH, right: 'hang', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'worried'}} />
				<At x={x - 230} y={960}><Sym kind="motion" s={1} /></At>
				<At x={x} y={950}><div style={{transform: `rotate(${Math.floor(f / 4) * 30}deg)`}}><Pyramid w={230} /></div></At>
				<At x={tx + 420} y={ty + 40}><Sym kind="sweat" s={1} /></At>
				<In at={6} x={1500} y={300}><Word text="NO!" y={0} x={0} size={150} color={RED} /></In>
			</BG>
		);
	},
	// "Proof two. Woolly mammoths."
	b201_1: () => (
		<BG>
			<In at={0} x={800} y={200}><div style={{fontFamily: BIG, fontSize: 150, color: INK}}>PROOF</div></In>
			<In at={3} x={1170} y={200}><Badge n="2" d={210} color={BLUE} /></In>
			<In at={8} x={960} y={980} bottom><Mammoth w={720} /></In>
			<In at={14} x={1500} y={560}><div style={{fontFamily: HAND, fontSize: 76, color: MAMC, transform: 'rotate(4deg)', whiteSpace: 'nowrap'}}>WOOLLY!</div></In>
		</BG>
	),
	// "Everyone files them next to the dinosaurs."
	b201_2: () => {
		const f = useCurrentFrame();
		const out = ease(f, 0, 10);
		const bob = Math.sin(Math.floor(f / 5)) * 4;
		return (
			<BG>
				<Fx>
					{/* cabinet body */}
					<rect x={560} y={330} width={800} height={900} rx={20} fill="#9AA3AA" stroke={INK} strokeWidth={12} />
					<rect x={620} y={640} width={680} height={190} rx={12} fill="#B8C0C6" stroke={INK} strokeWidth={8} />
					<rect x={620} y={860} width={680} height={190} rx={12} fill="#B8C0C6" stroke={INK} strokeWidth={8} />
					<rect x={900} y={720} width={120} height={28} rx={10} fill="#6B7178" stroke={INK} strokeWidth={6} />
					<rect x={900} y={940} width={120} height={28} rx={10} fill="#6B7178" stroke={INK} strokeWidth={6} />
					{/* open drawer inside */}
					<path d={`M600,${400 + 60 * out} L1320,${400 + 60 * out} L1300,350 L620,350 Z`} fill="#5A6066" stroke={INK} strokeWidth={8} />
				</Fx>
				<Base x={820} y={560 + bob}><Mammoth w={440} /></Base>
				<Base x={1110} y={570 - bob}><TRex w={400} /></Base>
				<Fx>
					<rect x={580} y={400 + 60 * out} width={760} height={210} rx={14} fill="#B8C0C6" stroke={INK} strokeWidth={10} />
					<rect x={780} y={440 + 60 * out} width={360} height={110} rx={8} fill={PAPER} stroke={INK} strokeWidth={7} />
				</Fx>
				<div style={{position: 'absolute', left: 780, top: 440 + 60 * out, width: 360, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 64, color: INK}}>OLD STUFF</div>
			</BG>
		);
	},
	// "But a small group lived on Wrangel Island, in the Arctic,"
	b201_3: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<T text="WRANGEL ISLAND" y={110} size={104} />
				<Word text="(ARCTIC)" y={210} size={60} color={BLUE} />
				<Fx>
					<path d="M0,700 Q80,680 160,700 T320,700 T480,700 T640,700 T800,700 T960,700 T1120,700 T1280,700 T1440,700 T1600,700 T1760,700 T1920,700 V1080 H0 Z" fill={SEA} stroke={INK} strokeWidth={8} />
					<path d="M200,860 q40,-20 80,0 M1500,900 q40,-20 80,0 M700,980 q40,-20 80,0" fill="none" stroke="#4F86AE" strokeWidth={6} />
					<path d="M480,730 C520,600 740,540 960,540 C1180,540 1400,600 1440,730 C1300,760 620,760 480,730 Z" fill="#FFFFFF" stroke={INK} strokeWidth={10} />
					<path d="M150,780 l60,-20 l70,10 l-30,26 Z M1640,820 l70,-24 l60,16 l-40,24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
				</Fx>
				<Base x={800} y={600}><Mammoth w={170} /></Base>
				<Base x={980} y={580}><Mammoth w={200} flip /></Base>
				<Base x={1150} y={600}><Mammoth w={150} /></Base>
				<Fx>
					<path d="M1300,640 V450" stroke={INK} strokeWidth={10} />
					<path d={`M1300,452 L${1400 + Math.sin(f / 3) * 8},470 L1300,500 Z`} fill={RED} stroke={INK} strokeWidth={6} />
					{Array.from({length: 26}, (_, i) => {
						const x = (i * 151 + f * 2) % 1920;
						const y = 280 + ((((i * 89) % 700) + f * (3 + (i % 3))) % 760);
						return <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 2} fill="#FFFFFF" stroke={INK} strokeWidth={3} />;
					})}
				</Fx>
			</BG>
		);
	},
	// "until about four thousand years ago."
	b201_4: () => (
		<BG>
			<Base x={700} y={1060}><Mammoth w={1000} flip /></Base>
			<In at={4} x={1440} y={1040} bottom rot={-6}><CalendarPage w={520} text="~4,000" sub="YEARS AGO" color={MAMC} /></In>
		</BG>
	),
	// KROG: "Mammoth! Krog know mammoth."
	b202_1: () => (
		<BG>
			<Base x={1330} y={GROUND}><Mammoth w={1000} /></Base>
			<Krog x={430} y={GROUND} h={560} talk p={{right: 'wave', left: 'hang', mouth: 'open', eyes: 'wide', brow: 'raised'}} />
			<In at={20} x={420} y={240}><Word text="!" x={0} y={0} size={160} color={RED} /></In>
		</BG>
	),
	// KROG: "Mammoth friend."
	b202_2: () => (
		<BG>
			<Base x={1500} y={1150}><Mammoth w={1100} /></Base>
			<MedK x={560} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
			<In at={3} x={1010} y={260}><Bob><Sym kind="hearts" s={1.8} /></Bob></In>
		</BG>
	),
	// "Four thousand years ago is around two thousand BC."
	b203_1: () => {
		const cy = 620;
		const by = tlBar(cy);
		return (
			<BG>
				<TL
					cy={cy}
					pins={[
						{x: 0.18, label: 'PYRAMID', color: RED},
						{x: 0.62, label: 'MAMMOTHS', color: MAMPIN},
					]}
					pinAt={[4, 14]}
					size={56}
				/>
				<In at={8} x={tlx(0.18)} y={by + 150}><div style={{fontFamily: HAND, fontSize: 60, color: RED}}>2560 BC</div></In>
				<In at={18} x={tlx(0.62)} y={by + 150}><div style={{fontFamily: HAND, fontSize: 60, color: MAMPIN}}>2000 BC</div></In>
				<In at={26} x={tlx(0.62)} y={by - 190}><div style={{fontFamily: BIG, fontSize: 130, color: MAMPIN, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>~2000 BC</div></In>
			</BG>
		);
	},
	// "The Great Pyramid was already standing."
	b203_2: () => {
		const f = useCurrentFrame();
		const x = 1560 - f * 4;
		return (
			<BG>
				<Base x={1000} y={880}><Pyramid w={1100} /></Base>
				<Base x={x} y={GROUND}>
					<div style={{transform: `translateY(${(Math.floor(f / 5) % 2) * -6}px)`}}>
						<Mammoth w={540} />
					</div>
				</Base>
			</BG>
		);
	},
	// "Mammoths were still walking around"
	b203_3: () => (
		<Split
			left={<Base x={495} y={910}><Pyramid w={640} /></Base>}
			right={<Base x={1425} y={910}><Mammoth w={560} /></Base>}
			label="500+ YEARS"
			la="2560 BC"
			lb="~2000 BC"
			ca={RED}
			cb={MAMPIN}
		/>
	),
	// KROG: "Mammoth see pyramid?"
	b204_1: () => (
		<BG>
			<Base x={1620} y={GROUND}><Pyramid w={560} /></Base>
			<Base x={1120} y={GROUND}><Mammoth w={500} flip /></Base>
			<MedK x={380} talk p={{right: 'point', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<In at={10} x={1260} y={420}><Bob><Sym kind="qq" s={1.1} /></Bob></In>
		</BG>
	),
	// KROG: "Mammoth not impressed."
	b204_2: () => {
		const f = useCurrentFrame();
		const y = ease(f, 0, 20) * (f < 45 ? 1 : 1 - ease(f, 45, 58));
		return (
			<BG>
				<Krog x={480} y={1500} h={1300} talk p={{right: 'hang', left: 'hang', mouth: 'flat', eyes: 'closed', brow: 'normal'}} />
				<Base x={1450} y={1100}><MammothHead w={820} yawn={y} /></Base>
				{y > 0.6 && <At x={1700} y={180}><Word text="YAWN" x={0} y={0} size={90} color="#9AA3AA" /></At>}
			</BG>
		);
	},
	// "Same timeline, new pins. Pyramid, then mammoth."
	b205_1: () => {
		const cy = 640;
		const by = tlBar(cy);
		return (
			<BG>
				<T text="NEW PINS" y={150} size={100} />
				<TL
					cy={cy}
					pins={[
						{x: PX.pyr, label: 'PYRAMID', color: RED},
						{x: PX.mam, label: '', color: MAMPIN},
						{x: PX.cleo, label: 'CLEOPATRA', color: GOLD},
						{x: PX.iph, label: 'iPHONE', color: BLUE},
					]}
					pinAt={[2, 40, 6, 10]}
					size={50}
				/>
				<In at={40} x={tlx(PX.mam) + 40} y={by - 90}><div style={{fontFamily: HAND, fontSize: 60, color: MAMPIN, whiteSpace: 'nowrap'}}>MAMMOTH</div></In>
			</BG>
		);
	},
	// "Your brain filed these in different museum wings,"
	b205_2: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<div style={{position: 'relative', width: 1600, height: 860}}>
					<Svg w={1600} h={860}>
						<rect x={6} y={6} width={1588} height={848} rx={12} fill="#D9E8F2" stroke={INK} strokeWidth={10} />
						<rect x={80} y={120} width={560} height={640} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
						<rect x={960} y={120} width={560} height={640} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
						<path d="M640,420 H960 M640,500 H960" stroke={INK} strokeWidth={8} strokeDasharray="30 18" />
						<rect x={200} y={300} width={320} height={60} fill="none" />
					</Svg>
					<div style={{position: 'absolute', left: 80, top: 140, width: 560, textAlign: 'center', fontFamily: BIG, fontSize: 70, color: INK}}>WING A</div>
					<div style={{position: 'absolute', left: 80, top: 230, width: 560, textAlign: 'center', fontFamily: HAND, fontSize: 64, color: MAMC}}>STONE AGE</div>
					<div style={{position: 'absolute', left: 960, top: 140, width: 560, textAlign: 'center', fontFamily: BIG, fontSize: 70, color: INK}}>WING B</div>
					<div style={{position: 'absolute', left: 960, top: 230, width: 560, textAlign: 'center', fontFamily: HAND, fontSize: 64, color: '#B8860B'}}>EGYPT</div>
					<div style={{position: 'absolute', left: 640, top: 360, width: 320, textAlign: 'center', fontFamily: HAND, fontSize: 40, color: INK}}>VERY LONG HALL</div>
					<div style={{position: 'absolute', left: 360 - 170, top: 400}}><Mammoth w={340} /></div>
					<div style={{position: 'absolute', left: 1240 - 180, top: 460}}><Pyramid w={360} /></div>
				</div>
			</At>
			<In at={10} x={420} y={590} bottom><MapPin s={1.6} c={MAMPIN} /></In>
			<In at={22} x={1500} y={640} bottom><MapPin s={1.6} c={RED} /></In>
		</BG>
	),
	// "and the museum was wrong."
	b205_3: () => {
		const h = 1500;
		const s = h / 300;
		const left = 960 - 100 * s;
		const top = -120;
		return (
			<BG>
				<Base x={960} y={top + h}>
					<div style={{position: 'relative'}}>
						<Roman kind="modern" h={h} arm="out" mouth="x" />
						<svg width={200 * s} height={300 * s} viewBox="0 0 200 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round">
							<path d="M40,90 C36,34 164,34 160,90 Z" fill="#2B3A55" stroke={INK} strokeWidth={5} />
							<path d="M34,90 C70,100 130,100 166,90 L170,100 C130,112 70,112 30,100 Z" fill="#1E2A40" stroke={INK} strokeWidth={4} />
							<path d="M92,52 L100,44 L108,52 L104,66 L96,66 Z" fill={GOLD} stroke={INK} strokeWidth={3} />
						</svg>
					</div>
				</Base>
				<At x={left + 172 * s} y={top + 90 * s}><Sym kind="sweat" s={1.4} /></At>
				<In at={4} x={left - 140} y={300}><Sym kind="qq" s={1.4} /></In>
			</BG>
		);
	},
};
