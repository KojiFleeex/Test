import React from 'react';
// Dance plague 1518, builder group A: hook (h..), proof 1 Frau Troffea (b1..), proof 2 it spreads (b2..).
// Every key = shot id from shots.json. Krog always in 1518 costume (peasant + hood), no red shoes here.
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BG, T, Arrow, RedX, Krog, Word, Roman, Bubble, Sym, At, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Cathedral, Chronicle, WOOD, DARKWOOD, RED, GOLD, PINK} from './props';
import {Bread} from '../spartan/props';
import {CalendarPage, Phone, Timeline} from '../cleo/props';

const PAPER = '#FFFDF2';
const GREEN = '#4E8A55';
const BLUE = '#2F5FA8';
const CHALK = '#2F4A3A';
const STONEW = '#CFC0A0';
const FLOOR = 980;

// ---------- motion ----------
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const rnd = (n: number) => {
	const x = Math.sin(n * 12.9898 + 7.13) * 43758.5453;
	return x - Math.floor(x);
};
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
// stepped bob for things allowed to hover (symbols, bubbles)
const Bob: React.FC<{amp?: number; seed?: number; children: React.ReactNode}> = ({amp = 6, seed = 0, children}) => {
	const f = useCurrentFrame();
	return <div style={{transform: `translateY(${Math.sin(Math.floor(f / 4) * 0.7 + seed) * amp}px)`}}>{children}</div>;
};

// ---------- geometry helpers (KrogFlat viewBox 600x700, feet at 665) ----------
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// point in Krog's head drawing (head group scaled 1.32, moved down 50); sit lowers the upper body by 56
const hp = (x: number, y: number, h: number, lx: number, ly: number, sit = false) => kp(x, y, h, 352 + (lx - 352) * 1.32, 336 + (ly - 286) * 1.32 + (sit ? 56 : 0));
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; vb?: string; flip?: boolean; children: React.ReactNode}> = ({w, h, vb, flip, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}} strokeLinejoin="round" strokeLinecap="round">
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

// ---------- Krog (1518 costume everywhere) ----------
const PK: KrogFlatProps = {costume: 'peasant', hat: 'hood'};
const MED = {y: 1110, h: 860};
const CLO = {y: 1720, h: 1520};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={MED.y} h={MED.h} p={{...PK, ...p}} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={CLO.y} h={CLO.h} p={{...PK, ...p}} talk={talk} />;
const SmallK: React.FC<{x: number; y?: number; h?: number; p?: KrogFlatProps; talk?: boolean}> = ({x, y = FLOOR, h = 540, p, talk}) => <Krog x={x} y={y} h={h} p={{...PK, ...p}} talk={talk} />;

// ---------- townsfolk ----------
type RMouth = 'o' | 'scream' | 'flat' | 'smile' | 'x';
type REyes = 'dot' | 'x' | 'wide' | 'angry';
// dancing figure: legs swing, arm up, flips side every `rate` frames (stepped)
const Dancer: React.FC<{kind?: RomanKind; h: number; seed?: number; flip?: boolean; mouth?: RMouth; eyes?: REyes; rate?: number}> = ({kind = 'townswoman', h, seed = 0, flip = false, mouth = 'o', eyes = 'dot', rate = 7}) => {
	const f = useCurrentFrame();
	const ph = Math.floor((f + seed * 5) / rate) % 2 === 1;
	return <Roman kind={kind} h={h} mouth={mouth} eyes={eyes} arm="up" run flip={ph !== flip} />;
};
// closed sleepy eyes drawn over a Roman (same 200x300 box)
const Sleepy: React.FC<{h: number; kind?: RomanKind}> = ({h, kind = 'townswoman'}) => {
	const k = h / 300;
	return (
		<div style={{position: 'relative', width: 200 * k, height: 300 * k}}>
			<div style={{position: 'absolute', left: 0, top: 0}}>
				<Roman kind={kind} h={h} mouth="flat" />
			</div>
			<svg width={200 * k} height={300 * k} viewBox="0 0 200 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round">
				{[80, 120].map((x) => (
					<g key={x}>
						<circle cx={x} cy={114} r={11} fill={F.skin} />
						<path d={`M${x - 10},112 Q${x},122 ${x + 10},112`} fill="none" stroke={INK} strokeWidth={5} />
					</g>
				))}
				<ellipse cx={100} cy={150} rx={8} ry={6} fill={F.mouth} stroke={INK} strokeWidth={4} />
			</svg>
		</div>
	);
};
// a figure lying on its back, head left; bottom of the box = the back (touches the floor)
const Lying: React.FC<{h: number; children: React.ReactNode}> = ({h, children}) => {
	const k = h / 300;
	return (
		<div style={{position: 'relative', width: 300 * k, height: 168 * k, overflow: 'visible'}}>
			<div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(0px, ${200 * k}px) rotate(-90deg)`}}>{children}</div>
		</div>
	);
};

type Row = {y: number; h: number; n: number; x0?: number; x1?: number};
const Crowd: React.FC<{rows: Row[]; seed?: number}> = ({rows, seed = 0}) => (
	<>
		{rows.map((r, ri) => {
			const x0 = r.x0 ?? 80;
			const x1 = r.x1 ?? 1840;
			const step = (x1 - x0) / r.n;
			return Array.from({length: r.n}, (_, i) => {
				const j = rnd(seed * 97 + ri * 31 + i * 7);
				const x = x0 + (i + 0.5) * step + (j - 0.5) * step * 0.45;
				const kind: RomanKind = (i + ri + seed) % 3 === 1 ? 'townsman' : (i + ri) % 2 ? 'townsman' : 'townswoman';
				const mouth = (['o', 'smile', 'scream', 'o', 'flat'] as RMouth[])[Math.floor(rnd(i * 13 + ri + seed) * 5)];
				return (
					<Base key={`${ri}-${i}`} x={x} y={r.y}>
						<Dancer kind={kind} h={r.h * (0.92 + 0.16 * j)} seed={i * 3 + ri} mouth={mouth} eyes={j > 0.7 ? 'wide' : 'dot'} rate={6 + (i % 3)} />
					</Base>
				);
			});
		})}
	</>
);

// ---------- local props ----------
// half-timbered Strasbourg house, bottom-aligned
const House: React.FC<{w?: number; wall?: string; roof?: string}> = ({w = 320, wall = '#F3E6C4', roof = '#B8553A'}) => (
	<Svg w={w} h={(w * 420) / 300} vb="0 0 300 420">
		<path d="M0,176 L150,10 L300,176 Z" fill={roof} stroke={INK} strokeWidth={8} />
		<rect x={20} y={166} width={260} height={250} fill={wall} stroke={INK} strokeWidth={8} />
		<circle cx={150} cy={116} r={22} fill="#7FA7C9" stroke={INK} strokeWidth={6} />
		<g stroke={DARKWOOD} strokeWidth={10}>
			<path d="M20,280 H280 M110,166 V416 M190,166 V416" />
			<path d="M20,290 L110,410 M110,290 L20,410 M190,290 L280,410 M280,290 L190,410" strokeWidth={8} />
		</g>
		<rect x={40} y={196} width={50} height={60} fill="#7FA7C9" stroke={INK} strokeWidth={6} />
		<rect x={210} y={196} width={50} height={60} fill="#7FA7C9" stroke={INK} strokeWidth={6} />
		<path d="M130,416 V330 C130,306 170,306 170,330 V416 Z" fill={DARKWOOD} stroke={INK} strokeWidth={6} />
		<rect x={20} y={166} width={260} height={250} fill="none" stroke={INK} strokeWidth={8} />
	</Svg>
);
const HOUSES: [string, string][] = [
	['#F3E6C4', '#B8553A'],
	['#E9C9B0', '#8A4A3A'],
	['#F0DDA0', '#B8553A'],
	['#DCE3C8', '#7A4A3A'],
	['#F3E6C4', '#9C4636'],
];
const Street: React.FC<{y?: number; w?: number; xs?: number[]}> = ({y = 900, w = 360, xs = [200, 560, 1360, 1720]}) => (
	<>
		{xs.map((x, i) => (
			<Base key={x} x={x} y={y}>
				<House w={w} wall={HOUSES[i % 5][0]} roof={HOUSES[i % 5][1]} />
			</Base>
		))}
	</>
);

// shoe, faces right
const Shoe: React.FC<{w?: number; flip?: boolean; color?: string}> = ({w = 160, flip, color = '#6B4A2E'}) => (
	<Svg w={w} h={(w * 90) / 160} vb="0 0 160 90" flip={flip}>
		<path d="M10,26 C8,60 12,80 24,84 C60,88 120,88 150,80 C160,68 150,56 124,50 C100,44 84,34 80,14 L14,14 Z" fill={color} stroke={INK} strokeWidth={7} />
		<path d="M24,84 C70,88 120,88 150,80" stroke={INK} strokeWidth={10} fill="none" />
	</Svg>
);
// two shoes tapping in turn (bottom-aligned box w x w*0.6)
const TapShoes: React.FC<{w?: number; rate?: number}> = ({w = 420, rate = 6}) => {
	const f = useCurrentFrame();
	const ph = Math.floor(f / rate) % 2;
	const sw = w * 0.42;
	return (
		<div style={{position: 'relative', width: w, height: w * 0.6}}>
			{[0, 1].map((i) => {
				const up = ph === i;
				return (
					<div key={i} style={{position: 'absolute', left: i === 0 ? w * 0.04 : w * 0.54, bottom: up ? w * 0.12 : 0, transform: `rotate(${up ? -18 : 0}deg)`, transformOrigin: '10% 100%'}}>
						<Shoe w={sw} />
					</div>
				);
			})}
			<svg width={w} height={w * 0.6} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round">
				{[0, 1].map((i) =>
					ph === i ? (
						<g key={i} stroke={INK} strokeWidth={6}>
							<path d={`M${(i === 0 ? 0.04 : 0.54) * w + sw * 0.2},${w * 0.18} l-10,-26 M${(i === 0 ? 0.04 : 0.54) * w + sw * 0.55},${w * 0.12} l0,-30 M${(i === 0 ? 0.04 : 0.54) * w + sw * 0.9},${w * 0.18} l10,-26`} />
						</g>
					) : null,
				)}
			</svg>
		</div>
	);
};

// bare foot with bandages + plaster, side view, toes right. bottom-aligned
const BandFoot: React.FC<{w?: number; flip?: boolean}> = ({w = 300, flip}) => (
	<Svg w={w} h={(w * 220) / 300} vb="0 0 300 220" flip={flip}>
		<path d="M50,0 L130,0 L132,110 C170,124 240,130 272,150 C300,168 294,212 252,214 L80,214 C40,214 36,180 46,120 Z" fill={F.skin} stroke={INK} strokeWidth={8} />
		{[0, 1, 2, 3].map((i) => <circle key={i} cx={250 + i * 9} cy={170 + i * 8} r={14 - i * 2} fill={F.skin} stroke={INK} strokeWidth={5} />)}
		<path d="M46,40 L134,52 L134,92 L44,80 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M50,56 L130,66" stroke="#D8D2C2" strokeWidth={4} />
		<path d="M140,112 L184,124 L190,214 L146,214 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M150,140 L182,148 M150,176 L186,182" stroke="#D8D2C2" strokeWidth={4} />
		<g transform="rotate(-24 226 168)">
			<rect x={196} y={152} width={64} height={32} rx={10} fill="#E9C99A" stroke={INK} strokeWidth={5} />
			<rect x={216} y={158} width={24} height={20} rx={4} fill="#F3E2C0" />
		</g>
		<ellipse cx={98} cy={176} rx={16} ry={10} fill="#E77B7B" opacity={0.7} />
	</Svg>
);

// brown bear: run (faces right, mouth open) or sit (polite, bow tie)
const Bear: React.FC<{w?: number; pose?: 'run' | 'sit'}> = ({w = 420, pose = 'run'}) => {
	const fur = '#7A4A2A';
	const muz = '#C99A6A';
	return pose === 'run' ? (
		<Svg w={w} h={(w * 300) / 400} vb="0 0 400 300">
			<path d="M70,200 L46,292 M120,214 L120,292 M250,214 L280,292 M300,200 L340,286" stroke={INK} strokeWidth={46} />
			<path d="M70,200 L46,290 M120,214 L120,290 M250,214 L280,290 M300,200 L340,284" stroke={fur} strokeWidth={30} />
			<ellipse cx={190} cy={170} rx={150} ry={84} fill={fur} stroke={INK} strokeWidth={9} />
			<circle cx={300} cy={96} r={22} fill={fur} stroke={INK} strokeWidth={7} />
			<circle cx={326} cy={130} r={62} fill={fur} stroke={INK} strokeWidth={9} />
			<path d="M350,140 C380,124 402,130 404,150 C406,176 370,182 346,170 Z" fill={muz} stroke={INK} strokeWidth={7} />
			<circle cx={402} cy={142} r={10} fill={INK} />
			<path d="M356,170 C372,200 398,190 400,168" fill="#7A1F1F" stroke={INK} strokeWidth={6} />
			<path d="M366,172 l4,10 M384,172 l2,10" stroke="#FFFFFF" strokeWidth={5} />
			<circle cx={334} cy={112} r={8} fill={INK} />
			<path d="M318,96 L346,104" stroke={INK} strokeWidth={7} />
		</Svg>
	) : (
		<Svg w={w} h={(w * 360) / 300} vb="0 0 300 360">
			<ellipse cx={92} cy={340} rx={46} ry={20} fill={fur} stroke={INK} strokeWidth={8} />
			<ellipse cx={208} cy={340} rx={46} ry={20} fill={fur} stroke={INK} strokeWidth={8} />
			<path d="M50,330 C20,230 60,150 150,150 C240,150 280,230 250,330 Z" fill={fur} stroke={INK} strokeWidth={9} />
			<ellipse cx={150} cy={262} rx={62} ry={60} fill={muz} stroke={INK} strokeWidth={6} />
			<circle cx={92} cy={50} r={24} fill={fur} stroke={INK} strokeWidth={7} />
			<circle cx={208} cy={50} r={24} fill={fur} stroke={INK} strokeWidth={7} />
			<circle cx={150} cy={100} r={72} fill={fur} stroke={INK} strokeWidth={9} />
			<ellipse cx={150} cy={124} rx={36} ry={26} fill={muz} stroke={INK} strokeWidth={6} />
			<ellipse cx={150} cy={112} rx={12} ry={8} fill={INK} />
			<path d="M134,134 Q150,146 166,134" fill="none" stroke={INK} strokeWidth={5} />
			<path d="M114,86 q10,-10 20,0 M166,86 q10,-10 20,0" fill="none" stroke={INK} strokeWidth={6} />
			<path d="M120,178 L150,190 L120,202 Z M180,178 L150,190 L180,202 Z" fill={RED} stroke={INK} strokeWidth={5} />
			<circle cx={150} cy={190} r={8} fill={RED} stroke={INK} strokeWidth={4} />
			<path d="M96,236 C110,256 130,266 150,262 C170,266 190,256 204,236" fill="none" stroke={INK} strokeWidth={0} />
			<ellipse cx={112} cy={250} rx={24} ry={18} fill={fur} stroke={INK} strokeWidth={6} />
			<ellipse cx={188} cy={250} rx={24} ry={18} fill={fur} stroke={INK} strokeWidth={6} />
		</Svg>
	);
};

const Spark: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={80 * s} h={80 * s} vb="-40 -40 80 80">
		<path d="M0,-38 C4,-8 8,-4 38,0 C8,4 4,8 0,38 C-4,8 -8,4 -38,0 C-8,-4 -4,-8 0,-38 Z" fill="#FFF6B0" stroke={INK} strokeWidth={5} />
	</Svg>
);

const Banner: React.FC<{text: string; w?: number; size?: number; color?: string}> = ({text, w = 1000, size = 84, color = RED}) => {
	const h = size * 1.6;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h + 30} vb={`0 0 ${w} ${h + 30}`}>
				<path d={`M0,30 L80,30 L80,${h + 30} L0,${h + 30} L36,${h / 2 + 30} Z`} fill="#9A1820" stroke={INK} strokeWidth={7} />
				<path d={`M${w},30 L${w - 80},30 L${w - 80},${h + 30} L${w},${h + 30} L${w - 36},${h / 2 + 30} Z`} fill="#9A1820" stroke={INK} strokeWidth={7} />
				<rect x={50} y={4} width={w - 100} height={h} rx={8} fill={color} stroke={INK} strokeWidth={8} />
			</Svg>
			<div style={{position: 'absolute', left: 50, top: 4, width: w - 100, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, color: '#fff', WebkitTextStroke: `${size / 14}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap'}}>{text}</div>
		</div>
	);
};
const BigText: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 160, color = RED}) => (
	<div style={{fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 20}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', lineHeight: 1, letterSpacing: 2}}>{text}</div>
);
const Hand: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 80, color = INK}) => (
	<div style={{fontFamily: HAND, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1}}>{text}</div>
);

// paper sheet on a clipboard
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
// rubber stamp with several lines
const Stamp2: React.FC<{lines: string[]; size?: number; color?: string}> = ({lines, size = 80, color = RED}) => (
	<div style={{border: `10px solid ${color}`, borderRadius: 16, padding: '8px 30px', fontFamily: BIG, fontSize: size, color, background: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 1.05, whiteSpace: 'nowrap'}}>
		{lines.map((l) => <div key={l}>{l}</div>)}
	</div>
);
const Badge: React.FC<{n: string; d?: number; color?: string}> = ({n, d = 200, color = RED}) => (
	<div style={{width: d, height: d, borderRadius: '50%', background: color, border: `10px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: d * 0.62, color: '#fff', WebkitTextStroke: `${d / 30}px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{n}</div>
);

// cobweb (screen coords, inside Fx)
const Web: React.FC<{cx: number; cy: number; a0: number; a1: number; r: number; n?: number; color?: string}> = ({cx, cy, a0, a1, r, n = 5, color = '#9A9A9A'}) => {
	const ang = Array.from({length: n}, (_, i) => ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180);
	const pt = (a: number, rr: number) => `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
	return (
		<g fill="none" stroke={color} strokeWidth={4}>
			{ang.map((a, i) => <path key={i} d={`M${cx},${cy} L${pt(a, r)}`} />)}
			{[0.3, 0.55, 0.8, 1].map((q) => (
				<path key={q} d={`M${pt(ang[0], r * q)} ${ang.slice(1).map((a, i) => `Q${pt((a + ang[i]) / 2, r * q * 0.82)} ${pt(a, r * q)}`).join(' ')}`} />
			))}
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
// two framed panels side by side
const Panels: React.FC = () => (
	<>
		{[60, 990].map((x) => (
			<div key={x} style={{position: 'absolute', left: x, top: 230, width: 870, height: 790, background: '#FFFDF3', border: `9px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box'}} />
		))}
	</>
);

const Metronome: React.FC<{w?: number}> = ({w = 180}) => {
	const f = useCurrentFrame();
	const a = Math.floor(f / 8) % 2 ? 24 : -24;
	return (
		<Svg w={w} h={(w * 280) / 180} vb="0 0 180 280">
			<path d="M24,276 L156,276 L120,20 L60,20 Z" fill={WOOD} stroke={INK} strokeWidth={8} />
			<path d="M50,230 L130,230 L112,60 L68,60 Z" fill="#F3EBD3" stroke={INK} strokeWidth={5} />
			<g transform={`rotate(${a} 90 230)`}>
				<path d="M90,230 L90,40" stroke={INK} strokeWidth={8} />
				<rect x={76} y={96} width={28} height={24} rx={4} fill={GOLD} stroke={INK} strokeWidth={5} />
			</g>
		</Svg>
	);
};
const Trophy: React.FC<{w?: number}> = ({w = 160}) => (
	<Svg w={w} h={(w * 190) / 160} vb="0 0 160 190">
		<path d="M30,20 L130,20 C130,90 110,110 80,116 C50,110 30,90 30,20 Z" fill={GOLD} stroke={INK} strokeWidth={7} />
		<path d="M30,34 C0,34 4,80 36,80 M130,34 C160,34 156,80 124,80" fill="none" stroke={INK} strokeWidth={7} />
		<path d="M70,116 L90,116 L94,150 L66,150 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={40} y={150} width={80} height={34} rx={6} fill={DARKWOOD} stroke={INK} strokeWidth={6} />
	</Svg>
);
const Magnifier: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} h={w} vb="0 0 300 300">
		<path d="M180,180 L280,280" stroke={INK} strokeWidth={44} />
		<path d="M184,184 L276,276" stroke={DARKWOOD} strokeWidth={28} />
		<circle cx={115} cy={115} r={92} fill="rgba(190,225,250,0.35)" stroke={INK} strokeWidth={14} />
		<circle cx={115} cy={115} r={80} fill="none" stroke="#C9CDD2" strokeWidth={8} />
		<path d="M70,80 C80,62 100,52 120,50" fill="none" stroke="#FFFFFF" strokeWidth={10} />
	</Svg>
);
const Stopwatch: React.FC<{w?: number; text?: string}> = ({w = 280, text = '1:00'}) => (
	<Svg w={w} h={(w * 320) / 280} vb="0 0 280 320">
		<rect x={116} y={4} width={48} height={34} rx={6} fill="#9AA3AA" stroke={INK} strokeWidth={7} />
		<path d="M210,60 l26,-26" stroke={INK} strokeWidth={16} />
		<circle cx={140} cy={180} r={128} fill="#E3E8EC" stroke={INK} strokeWidth={9} />
		<circle cx={140} cy={180} r={104} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<text x={140} y={210} textAnchor="middle" fontFamily={BIG} fontSize={84} fill={INK}>{text}</text>
		<path d="M140,94 L140,120" stroke={RED} strokeWidth={8} />
	</Svg>
);
const Pretzel: React.FC<{w?: number}> = ({w = 110}) => (
	<Svg w={w} h={w * 0.85} vb="0 0 120 102">
		{[{c: INK, s: 28}, {c: '#B0652A', s: 16}].map(({c, s}) => (
			<path key={c} d="M60,90 C20,90 6,60 14,38 C22,14 52,14 60,40 C68,14 98,14 106,38 C114,60 100,90 60,90 M30,72 L90,30 M90,72 L30,30" fill="none" stroke={c} strokeWidth={s} />
		))}
		{[[30, 40], [94, 46], [60, 84], [22, 64]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="#FFFFFF" />)}
	</Svg>
);
// Holy Roman Empire flag: gold with a black eagle, pole on the left
const EagleFlag: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} h={(w * 320) / 260} vb="0 0 260 320">
		<path d="M20,316 L20,6" stroke={INK} strokeWidth={14} />
		<path d="M20,316 L20,6" stroke={DARKWOOD} strokeWidth={6} />
		<path d="M24,16 L250,24 C236,70 250,120 246,170 L24,164 Z" fill={GOLD} stroke={INK} strokeWidth={7} />
		<path d="M136,60 C124,60 118,76 126,86 L84,62 L96,96 L70,96 L120,120 L108,148 L136,132 L164,148 L152,120 L202,96 L176,96 L188,62 L146,86 C154,76 148,60 136,60 Z" fill={INK} />
		<circle cx={140} cy={70} r={3} fill={RED} />
	</Svg>
);
const ChatBubble: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 300 240">
		<path d="M30,10 H270 Q292,10 292,32 V150 Q292,172 270,172 H110 L50,230 L64,172 H30 Q8,172 8,150 V32 Q8,10 30,10 Z" fill="#FFFFFF" stroke={INK} strokeWidth={9} />
		{[100, 150, 200].map((x) => <circle key={x} cx={x} cy={92} r={16} fill={INK} />)}
	</Svg>
);
const Wifi: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 300 240">
		{[60, 115, 170].map((r) => (
			<g key={r}>
				<path d={`M${150 - r * 0.7},${220 - r * 0.7} A${r},${r} 0 0 1 ${150 + r * 0.7},${220 - r * 0.7}`} fill="none" stroke={INK} strokeWidth={32} />
				<path d={`M${150 - r * 0.7},${220 - r * 0.7} A${r},${r} 0 0 1 ${150 + r * 0.7},${220 - r * 0.7}`} fill="none" stroke={BLUE} strokeWidth={16} />
			</g>
		))}
		<circle cx={150} cy={212} r={22} fill={BLUE} stroke={INK} strokeWidth={8} />
	</Svg>
);
const Ear: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} h={(w * 300) / 220} vb="0 0 220 300">
		<path d="M60,40 C120,-10 210,30 204,120 C200,180 150,190 140,240 C132,290 70,300 52,256 C40,226 70,214 74,190 C80,160 40,150 40,110 C40,80 46,56 60,40 Z" fill={F.skin} stroke={INK} strokeWidth={9} />
		<path d="M90,90 C110,60 160,70 160,120 C160,160 120,160 116,196" fill="none" stroke={INK} strokeWidth={7} />
		<path d="M100,130 C110,118 126,122 124,140" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);
const Lips: React.FC<{w?: number}> = ({w = 240}) => (
	<Svg w={w} h={w * 0.55} vb="0 0 240 132">
		<path d="M20,66 C50,20 90,16 120,36 C150,16 190,20 220,66 C180,74 60,74 20,66 Z" fill="#D9574A" stroke={INK} strokeWidth={8} />
		<path d="M20,66 C60,124 180,124 220,66 C180,74 60,74 20,66 Z" fill="#C8443A" stroke={INK} strokeWidth={8} />
		<ellipse cx={120} cy={72} rx={22} ry={8} fill="#5A1414" />
	</Svg>
);
const TicketRoll: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={(w * 600) / 420} vb="0 0 420 600">
		{[0, 1, 2, 3].map((i) => (
			<g key={i} transform={`rotate(${i % 2 ? 6 : -6} ${250} ${300 + i * 80})`}>
				<rect x={170} y={258 + i * 82} width={170} height={78} fill="#F2C14E" stroke={INK} strokeWidth={6} />
				<path d={`M170,${258 + i * 82} M200,${297 + i * 82} L310,${297 + i * 82}`} stroke="#C8902A" strokeWidth={4} strokeDasharray="6 8" />
				<text x={255} y={290 + i * 82} textAnchor="middle" fontFamily={BIG} fontSize={30} fill={INK}>TICKET</text>
			</g>
		))}
		<circle cx={180} cy={170} r={150} fill={RED} stroke={INK} strokeWidth={9} />
		<circle cx={180} cy={170} r={110} fill="none" stroke="#9A1820" strokeWidth={6} />
		<circle cx={180} cy={170} r={44} fill="#F3EBD3" stroke={INK} strokeWidth={8} />
	</Svg>
);
const Lightbulb: React.FC<{w?: number}> = ({w = 150}) => (
	<Svg w={w} h={(w * 200) / 150} vb="0 0 150 200">
		<path d="M75,10 C30,10 10,50 22,84 C30,108 50,116 52,146 L98,146 C100,116 120,108 128,84 C140,50 120,10 75,10 Z" fill="#FFE97A" stroke={INK} strokeWidth={8} />
		<rect x={50} y={146} width={50} height={36} rx={6} fill="#9AA3AA" stroke={INK} strokeWidth={7} />
		<path d="M60,120 L66,80 L75,96 L84,80 L90,120" fill="none" stroke="#C8902A" strokeWidth={5} />
	</Svg>
);
// one hand-drawn tally group (4 strokes + slash)
const Tally: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g stroke="#2A2420" strokeWidth={9}>
		{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x + i * 22},${y} l${i % 2 ? 3 : -2},70`} />)}
		<path d={`M${x - 12},${y + 56} L${x + 80},${y + 14}`} />
	</g>
);
// open hand (palm towards viewer), fingers up, bottom-aligned
const OpenHand: React.FC<{w?: number}> = ({w = 280}) => (
	<Svg w={w} h={(w * 340) / 280} vb="0 0 280 340">
		<path d="M70,330 C60,270 50,230 60,180 L60,70 C60,48 92,48 92,70 L94,160 L98,40 C98,16 132,16 132,40 L132,156 L138,48 C138,24 172,24 172,48 L170,160 L178,80 C178,58 210,58 210,82 L206,200 L238,150 C252,130 280,146 266,168 L216,270 C200,300 190,320 186,330 Z" fill={F.skin} stroke={INK} strokeWidth={9} />
	</Svg>
);
// town gate tower with an arch, bottom-aligned
const Gate: React.FC<{w?: number}> = ({w = 760}) => (
	<Svg w={w} h={(w * 700) / 700} vb="0 0 700 700">
		<path d="M60,700 L60,120 L100,120 L100,80 L160,80 L160,120 L220,120 L220,80 L280,80 L280,120 L420,120 L420,80 L480,80 L480,120 L540,120 L540,80 L600,80 L600,120 L640,120 L640,700 Z" fill={STONEW} stroke={INK} strokeWidth={9} />
		<g stroke="#A8987A" strokeWidth={5}>
			<path d="M60,260 H230 M470,260 H640 M60,400 H210 M490,400 H640 M60,540 H220 M480,540 H640 M130,260 V400 M560,260 V400 M150,400 V540 M560,540 V700" />
		</g>
		<path d="M220,700 L220,470 C220,330 480,330 480,470 L480,700 Z" fill="#4A4038" stroke={INK} strokeWidth={9} />
		{[250, 300, 350, 400, 450].map((x) => <path key={x} d={`M${x},${370 + Math.abs(x - 350) * 0.5} V430`} stroke="#2A2420" strokeWidth={6} />)}
		<rect x={140} y={170} width={40} height={60} rx={18} fill="#4A4038" stroke={INK} strokeWidth={6} />
		<rect x={520} y={170} width={40} height={60} rx={18} fill="#4A4038" stroke={INK} strokeWidth={6} />
	</Svg>
);
// ticket booth with a sign board on top, bottom-aligned
const Booth: React.FC<{w?: number; sign: string}> = ({w = 760, sign}) => (
	<Svg w={w} h={(w * 640) / 700} vb="0 0 700 640">
		<path d="M150,150 V30 M550,150 V30" stroke={INK} strokeWidth={22} />
		<path d="M150,150 V30 M550,150 V30" stroke={DARKWOOD} strokeWidth={10} />
		<rect x={30} y={0} width={640} height={110} rx={10} fill="#F3EBD3" stroke={INK} strokeWidth={8} />
		<text x={350} y={76} textAnchor="middle" fontFamily={BIG} fontSize={64} fill={INK}>{sign}</text>
		<rect x={60} y={150} width={580} height={480} fill={WOOD} stroke={INK} strokeWidth={8} />
		<path d="M20,150 L680,150 L650,240 L50,240 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} />
		{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${60 + i * 130},150 L${110 + i * 130},150 L${100 + i * 128},240 L${62 + i * 126},240 Z`} fill={RED} />)}
		<path d="M20,150 L680,150 L650,240 L50,240 Z" fill="none" stroke={INK} strokeWidth={8} />
		<rect x={120} y={270} width={460} height={170} rx={8} fill="#4A4038" stroke={INK} strokeWidth={7} />
		<rect x={40} y={440} width={620} height={40} rx={6} fill={DARKWOOD} stroke={INK} strokeWidth={7} />
		{[0, 1, 2, 3].map((i) => <path key={i} d={`M${140 + i * 140},500 V610`} stroke={DARKWOOD} strokeWidth={6} />)}
	</Svg>
);
const Lectern: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={(w * 560) / 420} vb="0 0 420 560">
		<path d="M180,140 L240,140 L236,520 L184,520 Z" fill={WOOD} stroke={INK} strokeWidth={8} />
		<path d="M90,556 L330,556 L300,516 L120,516 Z" fill={DARKWOOD} stroke={INK} strokeWidth={8} />
		<path d="M10,120 L410,60 L414,100 L20,170 Z" fill={DARKWOOD} stroke={INK} strokeWidth={8} />
	</Svg>
);
// wooden placard on a stick (stick bottom = anchor)
const Placard: React.FC<{text: string; w?: number; stick?: number; size?: number}> = ({text, w = 520, stick = 220, size = 76}) => (
	<div style={{position: 'relative', width: w, height: 170 + stick}}>
		<Svg w={w} h={170 + stick}>
			<path d={`M${w / 2},150 V${170 + stick}`} stroke={INK} strokeWidth={26} />
			<path d={`M${w / 2},150 V${168 + stick}`} stroke={WOOD} strokeWidth={12} />
			<path d={`M14,10 L${w - 10},4 L${w - 4},160 L8,166 Z`} fill="#E9C98F" stroke={INK} strokeWidth={8} />
		</Svg>
		<div style={{position: 'absolute', left: 0, top: 0, width: w, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: size, color: INK, transform: 'rotate(-1.5deg)', whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);
const StopSign: React.FC<{w?: number}> = ({w = 220}) => {
	const r = 100;
	const oct = Array.from({length: 8}, (_, i) => {
		const a = ((i * 45 + 22.5) * Math.PI) / 180;
		return `${110 + Math.cos(a) * r},${110 + Math.sin(a) * r}`;
	}).join(' ');
	return (
		<Svg w={w} h={(w * 560) / 220} vb="0 0 220 560">
			<path d="M110,200 V556" stroke={INK} strokeWidth={24} />
			<path d="M110,200 V554" stroke="#9AA3AA" strokeWidth={12} />
			<polygon points={oct} fill={RED} stroke={INK} strokeWidth={8} />
			<text x={110} y={132} textAnchor="middle" fontFamily={BIG} fontSize={62} fill="#FFFFFF" stroke={INK} strokeWidth={3} paintOrder="stroke">STOP</text>
		</Svg>
	);
};
// little hat flying through the air
const FlyHat: React.FC<{c?: string; s?: number}> = ({c = '#A8402E', s = 1}) => (
	<Svg w={90 * s} h={60 * s} vb="0 0 90 60">
		<path d="M8,52 C4,14 30,4 46,4 C66,4 86,18 82,52 Z" fill={c} stroke={INK} strokeWidth={6} />
		<path d="M4,52 L86,52" stroke={INK} strokeWidth={8} />
	</Svg>
);

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "July, fifteen eighteen."
	h01_1: () => (
		<BG>
			<In at={0} x={720} y={560} rot={-3}><CalendarPage w={520} text="JULY" sub="1518" color={RED} /></In>
			<Base x={1380} y={930}><Cathedral w={330} /></Base>
			<In at={8} x={1610} y={430} rot={8}>
				<div style={{position: 'relative'}}>
					<Svg w={330} h={110} vb="0 0 330 110">
						<path d="M40,8 L320,8 L320,102 L40,102 L6,55 Z" fill="#F3EBD3" stroke={INK} strokeWidth={7} />
						<circle cx={36} cy={55} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
					</Svg>
					<div style={{position: 'absolute', left: 50, top: 8, width: 270, height: 94, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 52, color: INK}}>STRASBOURG</div>
				</div>
			</In>
			<Fx>
				<path d="M1428,330 C1470,360 1480,410 1452,432" fill="none" stroke={INK} strokeWidth={4} />
			</Fx>
		</BG>
	),
	// "A woman in Strasbourg steps into the street and starts to dance."
	h01_2: () => (
		<BG>
			<Street y={860} w={340} xs={[190, 540, 1380, 1730]} />
			<Base x={860} y={FLOOR}><Dancer h={400} mouth="smile" rate={8} /></Base>
			{[1240, 1450, 1660].map((x, i) => (
				<Base key={x} x={x} y={FLOOR}>
					<Roman kind={i === 1 ? 'townswoman' : 'townsman'} h={360} mouth="flat" flip={i === 2} />
				</Base>
			))}
			<At x={1050} y={580}><Sym kind="motion" s={0.8} /></At>
			<At x={1450} y={540}><Sym kind="dots" s={0.8} /></At>
		</BG>
	),
	// "Nobody asked her to."
	h01_3: () => (
		<BG>
			<Base x={620} y={1050}><Dancer h={660} mouth="smile" rate={6} /></Base>
			<Fx>
				<path d="M330,520 C360,380 600,320 760,360" fill="none" stroke={INK} strokeWidth={8} />
				<path d="M300,700 C280,560 320,470 380,430" fill="none" stroke={INK} strokeWidth={8} />
			</Fx>
			<Base x={1222} y={630}><Placard text="NO ONE ASKED" w={540} stick={250} /></Base>
			<Base x={1360} y={1050}><Roman kind="townsman" h={660} mouth="o" eyes="wide" arm="up" /></Base>
			<At x={1650} y={520}><Bob><Sym kind="qq" s={1.3} /></Bob></At>
		</BG>
	),
	// "Nobody can make her stop."
	h01_4: () => {
		const f = useCurrentFrame();
		const up = Math.floor(f / 6) % 2 === 0;
		return (
			<BG>
				<Fx>
					{/* brick wall on the right with the ignored stop sign */}
					<rect x={1640} y={300} width={300} height={690} fill="#D9A07A" stroke={INK} strokeWidth={9} />
					{[380, 460, 540, 620, 700, 780, 860, 940].map((y, i) => (
						<g key={y} stroke="#A86A4A" strokeWidth={5}>
							<path d={`M1640,${y} H1930`} />
							{[0, 1, 2].map((k) => <path key={k} d={`M${1700 + k * 90 + (i % 2) * 45},${y - 80} V${y}`} />)}
						</g>
					))}
					{/* dress hem + legs */}
					<path d="M520,-20 L1300,-20 L1340,520 C1250,560 1160,520 1080,560 C980,600 880,540 780,570 C680,600 600,550 480,530 Z" fill="#5E7FA8" stroke={INK} strokeWidth={10} />
					<path d="M500,470 C620,500 700,520 800,500 C900,480 1000,510 1100,490 C1200,470 1270,480 1330,470" fill="none" stroke="#3A2A1E" strokeWidth={14} />
					<path d={up ? 'M820,560 L790,940' : 'M820,560 L840,860'} stroke={INK} strokeWidth={50} />
					<path d={up ? 'M820,560 L790,940' : 'M820,560 L840,860'} stroke={F.skin} strokeWidth={30} />
					<path d={up ? 'M1040,570 L1100,860' : 'M1040,570 L1060,940'} stroke={INK} strokeWidth={50} />
					<path d={up ? 'M1040,570 L1100,860' : 'M1040,570 L1060,940'} stroke={F.skin} strokeWidth={30} />
				</Fx>
				<Base x={up ? 830 : 870} y={up ? 985 : 905} rot={up ? 0 : -20}><Shoe w={240} /></Base>
				<Base x={up ? 1140 : 1100} y={up ? 905 : 985} rot={up ? -20 : 0}><Shoe w={240} /></Base>
				<Fx>
					<g stroke={INK} strokeWidth={8}>
						{up ? <path d="M1070,820 l-24,-30 M1150,800 l0,-40 M1230,820 l24,-30" /> : <path d="M790,820 l-24,-30 M870,800 l0,-40 M950,820 l24,-30" />}
					</g>
				</Fx>
				<Base x={1560} y={985} rot={-14}><StopSign w={240} /></Base>
			</BG>
		);
	},
	// KROG: "Krog see lady dance."
	h02_1: () => (
		<BG>
			<Base x={1560} y={880}><House w={280} wall={HOUSES[1][0]} roof={HOUSES[1][1]} /></Base>
			<Base x={1360} y={890}><Dancer h={300} mouth="smile" /></Base>
			<MedK x={640} talk p={{right: 'point', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
		</BG>
	),
	// KROG: "Krog join."
	h02_2: () => {
		const f = useCurrentFrame();
		const ph = Math.floor(f / 7) % 2;
		return (
			<BG>
				<SmallK x={720} h={560} p={{right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'closed', brow: 'normal', kick: true, lean: ph ? -6 : 4}} />
				<Base x={1280} y={FLOOR}><Dancer h={440} mouth="smile" /></Base>
				<At x={400} y={620}><Sym kind="motion" s={0.7} /></At>
			</BG>
		);
	},
	// KROG: "Krog not know why."
	h02_3: () => {
		const [hx, hy] = hp(900, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={900} talk p={{right: 'shrug', left: 'hang', mouth: 'flat', eyes: 'side', brow: 'worried'}} />
				<In at={4} x={hx + 430} y={hy - 140}><Bob><Sym kind="qq" s={2} /></Bob></In>
				<In at={10} x={hx - 560} y={hy - 80}><Bob seed={2}><Sym kind="qq" s={1.4} /></Bob></In>
			</BG>
		);
	},
	// "A month later, hundreds of people could not stop either."
	h03_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Street y={700} w={300} xs={[180, 520, 860, 1200, 1540, 1880]} />
				<Crowd rows={[{y: 760, h: 190, n: 13}, {y: 880, h: 230, n: 11, x0: 40, x1: 1880}]} seed={1} />
				<Crowd rows={[{y: 1030, h: 270, n: 9, x0: 60, x1: 1860}]} seed={4} />
				{/* baker holding his loaf up */}
				<Base x={1080} y={1060}><Roman kind="townsman" h={300} mouth="scream" arm="up" run /></Base>
				<At x={1035} y={735} rot={-20}><Bread w={150} /></At>
				{[[300, 300, '#A8402E'], [1500, 270, '#5E7FA8'], [760, 250, '#A8402E'], [1760, 360, '#3A2A1E']].map(([x, y, c], i) => (
					<At key={i} x={(x as number) + ((f * 2) % 40)} y={(y as number) - ((f * 3) % 60)} rot={f * 8 + i * 60}>
						<FlyHat c={c as string} s={0.9} />
					</At>
				))}
				<T text="HUNDREDS" y={100} size={110} />
			</BG>
		);
	},
	// "Welcome to the dance plague of fifteen eighteen,"
	h03_2: () => (
		<BG>
			<In at={0} x={960} y={420}><Banner text="DANCE PLAGUE 1518" w={1600} size={130} /></In>
			<Base x={960} y={900}><TapShoes w={440} /></Base>
		</BG>
	),
	// "where nobody signed up for cardio and everybody got a lot."
	h03_3: () => (
		<BG>
			<T text="CARDIO: MANDATORY" y={100} size={100} />
			<At x={960} y={620} rot={-2}>
				<Sheet w={780} h={820} clip>
					<div style={{position: 'absolute', left: 0, top: 120, width: 780, textAlign: 'center', fontFamily: BIG, fontSize: 70, color: INK}}>CARDIO CLUB</div>
					<div style={{position: 'absolute', left: 0, top: 220, width: 780, textAlign: 'center', fontFamily: HAND, fontSize: 64, color: INK}}>join for 1518?</div>
					<div style={{position: 'absolute', left: 140, top: 340, display: 'flex', alignItems: 'center', gap: 24, fontFamily: HAND, fontSize: 76, color: INK}}>
						<Box /> YES
					</div>
					<div style={{position: 'absolute', left: 440, top: 340, display: 'flex', alignItems: 'center', gap: 24, fontFamily: HAND, fontSize: 76, color: INK}}>
						<Box tick /> NO
					</div>
				</Sheet>
			</At>
			<In at={24} x={960} y={850} rot={-9}><Stamp2 lines={['ENROLLED', 'ANYWAY']} size={84} /></In>
		</BG>
	),
	// KROG: "Krog know cardio."
	h04_1: () => (
		<BG>
			<MedK x={960} talk p={{right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
			<At x={430} y={240}><Bob><Spark s={1.5} /></Bob></At>
			<At x={1540} y={200}><Bob seed={2}><Spark s={1.2} /></Bob></At>
			<At x={1620} y={420}><Bob seed={4}><Spark s={0.8} /></Bob></At>
		</BG>
	),
	// KROG: "Krog run from bear."
	h04_2: () => {
		const [hx, hy] = hp(1320, FLOOR, 540, 352, 118);
		return (
			<BG>
				<Base x={560} y={FLOOR}><Bear w={480} pose="run" /></Base>
				<At x={930} y={700}><Sym kind="motion" s={0.9} /></At>
				<SmallK x={1320} h={540} talk p={{right: 'hang', left: 'hang', mouth: 'open', eyes: 'wide', brow: 'worried', kick: true, lean: 12}} />
				<At x={hx - 210} y={hy + 10}><Bob><Sym kind="sweat" s={0.55} /></Bob></At>
				<At x={hx - 280} y={hy + 90}><Bob seed={3}><Sym kind="sweat" s={0.4} /></Bob></At>
				<Fx>
					{[[1080, 960, 34], [1010, 940, 24], [950, 968, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#E6DCC0" stroke={INK} strokeWidth={5} />)}
				</Fx>
			</BG>
		);
	},
	// KROG: "Krog stop when bear stop."
	h04_3: () => {
		const [hx, hy] = hp(760, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={760} talk p={{right: 'hang', left: 'scratch', mouth: 'smirk', eyes: 'closed', brow: 'normal'}} />
				<At x={hx + 380} y={hy + 60}><Bob><Sym kind="sweat" s={0.8} /></Bob></At>
				<Base x={1640} y={1075}><Bear w={340} pose="sit" /></Base>
			</BG>
		);
	},
	// "Meet Krog, our guest from the very left of the timeline."
	h05_1: () => {
		const f = useCurrentFrame();
		const g = ease(f, 0, 16);
		return (
			<BG>
				<At x={960} y={600}>
					<Timeline w={1700} grow={g} size={54} pins={[{x: 0, label: 'KROG', color: '#8B5A2B'}, {x: 0.9, label: '1518', color: RED}, {x: 1, label: 'YOU', color: GREEN}]} />
				</At>
				<SmallK x={185} y={612} h={300} p={{right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'raised'}} />
				{f >= 18 && <In at={18} x={720} y={260}><Hand text="KROG: FAR LEFT" size={100} /></In>}
				{f >= 18 && <Ptr x1={460} y1={300} x2={290} y2={420} />}
			</BG>
		);
	},
	// "Today he is the dance expert."
	h05_2: () => {
		const [tx, ty] = kp(900, MED.y, MED.h, 300, 430);
		return (
			<BG>
				<MedK x={900} p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'raised', glasses: true}} />
				<At x={tx} y={ty} rot={-4}>
					<div style={{width: 380, background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18, overflow: 'hidden', textAlign: 'center'}}>
						<div style={{background: RED, color: '#FFFFFF', fontFamily: BIG, fontSize: 40, padding: '4px 0', borderBottom: `6px solid ${INK}`}}>HELLO I AM</div>
						<div style={{fontFamily: HAND, fontSize: 60, color: INK, padding: '10px 0'}}>DANCE EXPERT</div>
					</div>
				</At>
				<At x={1520} y={260}><Bob><Spark s={1.2} /></Bob></At>
			</BG>
		);
	},
	// "He has no rhythm, but he has a lot of confidence."
	h05_3: () => {
		const f = useCurrentFrame();
		const conf = ease(f, 6, 26);
		return (
			<BG>
				<SmallK x={440} h={560} p={{right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'closed', brow: 'normal'}} />
				<Base x={790} y={FLOOR}><Metronome w={170} /></Base>
				<div style={{position: 'absolute', left: 1000, top: 250, width: 840, height: 640, background: '#FFFFFF', border: `9px solid ${INK}`, borderRadius: 30, boxSizing: 'border-box'}} />
				<Word text="RHYTHM 0%" x={1420} y={340} size={84} />
				<div style={{position: 'absolute', left: 1060, top: 400, width: 720, height: 70, border: `8px solid ${INK}`, borderRadius: 35, background: '#EEE', boxSizing: 'border-box'}} />
				<Word text="CONFIDENCE 100%" x={1420} y={570} size={72} />
				<div style={{position: 'absolute', left: 1060, top: 630, width: 720, height: 70, border: `8px solid ${INK}`, borderRadius: 35, background: '#EEE', boxSizing: 'border-box', overflow: 'hidden'}}>
					<div style={{width: `${conf * 100}%`, height: '100%', background: GREEN}} />
				</div>
				{conf >= 1 && <In at={26} x={1420} y={800}><Trophy w={110} /></In>}
			</BG>
		);
	},
	// KROG: "Krog dance expert."
	h06_1: () => (
		<BG>
			<CloseK x={900} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'raised', glasses: true, lean: -4}} />
			<At x={380} y={260}><Bob><Spark s={1.6} /></Bob></At>
			<At x={1700} y={180}><Bob seed={3}><Spark s={1.1} /></Bob></At>
		</BG>
	),
	// KROG: "Krog hips do one move."
	h06_2: () => {
		const f = useCurrentFrame();
		const ph = Math.floor(f / 9) % 2;
		return (
			<BG>
				<MedK x={900} talk p={{right: 'hang', left: 'hang', mouth: 'open', eyes: 'normal', brow: 'normal', lean: ph ? -10 : 2}} />
				<At x={ph ? 1450 : 1420} y={820}><Sym kind="motion" s={1} /></At>
				<At x={430} y={830}><Svg w={180} h={120} vb="0 0 180 120"><path d="M170,60 C120,10 60,10 10,60 M30,30 L10,60 L44,70" fill="none" stroke={INK} strokeWidth={9} /></Svg></At>
			</BG>
		);
	},
	// KROG: "Move is lean."
	h06_3: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Panels />
				<Word text="MOVE 1: LEAN" x={495} y={320} size={76} />
				<SmallK x={480} y={1000} h={560} p={{right: 'hang', left: 'hang', mouth: 'smirk', eyes: 'side', brow: 'normal', lean: 16}} />
				<Word text="MOVE 2: ---" x={1425} y={320} size={76} />
				<Fx>
					<Web cx={1912} cy={238} a0={92} a1={178} r={230} />
					<Spider x={1700} y0={250} y={560 + Math.sin(f / 8) * 30} />
				</Fx>
				<Word text="(empty)" x={1425} y={760} size={60} color="#9A9A9A" />
			</BG>
		);
	},
	// "Five proofs that this really happened, one twist that makes it worse, and one recap."
	h07_1: () => {
		const f = useCurrentFrame();
		const rows: [string, number][] = [['5 PROOFS', 0], ['1 TWIST', 60], ['1 RECAP', 118]];
		return (
			<BG>
				<Fx>
					<path d="M640,860 L560,1080 M1280,860 L1360,1080" stroke={INK} strokeWidth={30} />
					<path d="M640,860 L564,1076 M1280,860 L1356,1076" stroke={WOOD} strokeWidth={15} />
					<rect x={420} y={120} width={1080} height={780} rx={20} fill={WOOD} stroke={INK} strokeWidth={10} />
					<rect x={452} y={152} width={1016} height={716} rx={10} fill={CHALK} stroke={INK} strokeWidth={6} />
				</Fx>
				<Word text="TODAY:" x={960} y={240} size={90} color="#F3EBD3" />
				{rows.map(([t, at], i) =>
					f >= at ? (
						<In key={t} at={at} x={960} y={420 + i * 170}>
							<div style={{display: 'flex', alignItems: 'center', gap: 40, width: 640}}>
								<svg width={100} height={100} viewBox="0 0 100 100" style={{flexShrink: 0}}><rect x={8} y={8} width={84} height={84} rx={8} fill="none" stroke="#F3EBD3" strokeWidth={9} /></svg>
								<div style={{fontFamily: HAND, fontSize: 110, color: i === 1 ? '#F2C14E' : '#F3EBD3', whiteSpace: 'nowrap'}}>{t}</div>
							</div>
						</In>
					) : null,
				)}
			</BG>
		);
	},
	// "Fair warning, a five hundred year old story is probably part legend,"
	h07_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<At x={960} y={600}><Chronicle w={940} head="1518" sub="the story" /></At>
				<Fx>
					<Web cx={540} cy={390} a0={-180} a1={-90} r={170} />
					{[[300, 300], [1600, 360], [1680, 820], [240, 860]].map(([x, y], i) => (
						<g key={i} transform={`translate(${x} ${y - ((Math.floor(f / 6) * 4 + i * 20) % 50)})`}>
							<path d="M-40,0 C-50,-30 -10,-44 0,-24 C10,-50 50,-40 44,-8 C60,0 50,24 30,18 C10,30 -30,26 -40,0 Z" fill="#E6DCC0" stroke={INK} strokeWidth={5} />
						</g>
					))}
				</Fx>
				<In at={4} x={1500} y={170} rot={4}><Hand text="500 YEARS OLD" size={70} /></In>
				{f >= 70 && <In at={70} x={700} y={600} rot={-12}><Stamp2 lines={['PROBABLY', 'LEGEND']} size={70} /></In>}
			</BG>
		);
	},
	// "so we will tell you which parts."
	h07_3: () => (
		<BG>
			<MedK x={700} talk p={{right: 'chin', left: 'hang', mouth: 'smirk', eyes: 'squint', brow: 'raised', glasses: true, lean: 6}} />
			<Base x={1450} y={1090}><Lectern w={460} /></Base>
			<At x={1460} y={590} rot={-8}><Chronicle w={420} head="1518" /></At>
			<At x={1560} y={560} rot={-8}><Magnifier w={260} /></At>
		</BG>
	),
	// "Proof one."
	b101_1: () => (
		<BG>
			<In at={0} x={960} y={220}><BigText text="PROOF 1" size={190} /></In>
			<In at={4} x={960} y={390}><Hand text="ONE WOMAN" size={100} /></In>
			<Base x={960} y={FLOOR}><Dancer h={460} mouth="smile" /></Base>
		</BG>
	),
	// "One woman. The records call her Frau Troffea."
	b101_2: () => (
		<BG>
			<Fx>
				<path d="M960,60 L760,170 M960,60 L1160,170" stroke={INK} strokeWidth={5} />
				<circle cx={960} cy={60} r={12} fill="#9AA3AA" stroke={INK} strokeWidth={5} />
			</Fx>
			<div style={{position: 'absolute', left: 620, top: 150, width: 680, height: 700, background: GOLD, border: `10px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box'}} />
			<div style={{position: 'absolute', left: 676, top: 206, width: 568, height: 588, background: '#9FB8C9', border: `8px solid ${INK}`, overflow: 'hidden', boxSizing: 'border-box'}}>
				<div style={{position: 'absolute', left: 284 - 100 * 2.7, top: 300 - 120 * 2.7}}>
					<Roman kind="townswoman" h={810} mouth="smile" />
				</div>
			</div>
			<In at={6} x={960} y={930}>
				<div style={{background: '#E8D9A8', border: `8px solid ${INK}`, borderRadius: 12, padding: '6px 40px', fontFamily: BIG, fontSize: 76, color: INK, whiteSpace: 'nowrap'}}>FRAU TROFFEA</div>
			</In>
		</BG>
	),
	// "Around the fourteenth of July, she started dancing in a Strasbourg street."
	b101_3: () => {
		const f = useCurrentFrame();
		const c = ease(f, 8, 22);
		return (
			<BG>
				<Street y={880} w={360} xs={[220, 1720]} />
				<Base x={960} y={880}><House w={360} wall={HOUSES[2][0]} roof={HOUSES[2][1]} /></Base>
				<At x={220} y={745} rot={-3}>
					<div style={{position: 'relative'}}>
						<CalendarPage w={190} text="14" sub="JULY" color={RED} />
						<svg width={190} height={209} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
							<ellipse cx={95} cy={98} rx={52} ry={34} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={`${400 * c} 500`} transform="rotate(-10 95 98)" />
						</svg>
					</div>
				</At>
				<Base x={1180} y={FLOOR}><Dancer h={400} mouth="smile" /></Base>
				<T text="~14 JULY" y={100} size={100} />
			</BG>
		);
	},
	// "She did not stop for days."
	b101_4: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<div style={{position: 'absolute', left: 250, top: 140, width: 1420, height: 420, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 20, boxSizing: 'border-box', overflow: 'hidden'}}>
					<div style={{height: 70, background: RED, borderBottom: `8px solid ${INK}`}} />
				</div>
				{[0, 1, 2, 3].map((i) => (
					<React.Fragment key={i}>
						<div style={{position: 'absolute', left: 290 + i * 340, top: 250, width: 320, height: 270, border: `6px solid ${INK}`, borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 84, color: INK}}>DAY {i + 1}</div>
						{f >= 2 + i * 9 && <In at={2 + i * 9} x={450 + i * 340} y={385}><RedX w={240} h={200} /></In>}
					</React.Fragment>
				))}
				<Base x={960} y={FLOOR}><TapShoes w={440} rate={5} /></Base>
			</BG>
		);
	},
	// KROG: "Krog dance one minute. Krog need nap."
	b102_1: () => {
		const [hx, hy] = hp(1000, MED.y, MED.h, 352, 118, true);
		return (
			<BG>
				<In at={0} x={420} y={560} rot={-6}><Stopwatch w={300} text="1:00" /></In>
				<MedK x={1000} p={{right: 'hang', left: 'hang', mouth: 'flat', eyes: 'closed', brow: 'worried', sit: true, lean: -6}} />
				<At x={hx + 260} y={hy - 120}><Bob><Sym kind="zzz" s={1.4} /></Bob></At>
			</BG>
		);
	},
	// KROG: "Lady dance for days. Krog tired from watching."
	b102_2: () => {
		const x = 620;
		const y = 1020;
		const h = 620;
		const [hx, hy] = hp(x, y, h, 352, 118, true);
		const bags = [330, 374].map((ex) => hp(x, y, h, ex, 212, true));
		return (
			<BG>
				<Base x={1500} y={760}><House w={300} wall={HOUSES[3][0]} roof={HOUSES[3][1]} /></Base>
				<Base x={1300} y={790}><Dancer h={260} mouth="smile" /></Base>
				<SmallK x={x} y={y} h={h} talk p={{right: 'hang', left: 'scratch', mouth: 'frown', eyes: 'squint', brow: 'worried', sit: true}} />
				<Fx>
					{bags.map(([bx, by], i) => <path key={i} d={`M${bx - 16},${by} Q${bx},${by + 14} ${bx + 16},${by}`} fill="none" stroke="#7A5A9A" strokeWidth={6} />)}
				</Fx>
				<At x={hx + 210} y={hy - 30}><Bob><Sym kind="sweat" s={0.5} /></Bob></At>
				<At x={hx - 170} y={hy + 40}><Bob seed={2}><Sym kind="sweat" s={0.4} /></Bob></At>
			</BG>
		);
	},
	// "Chroniclers say she danced until she dropped, napped, and then started again."
	b103_1: () => {
		const f = useCurrentFrame();
		const tap = Math.floor(f / 7) % 2;
		const H = 760;
		const k = H / 300;
		const left = 960 - 150 * k;
		return (
			<BG>
				<Fx>
					{[220, 420, 620, 820, 1020, 1220, 1420, 1620].map((x, i) => <ellipse key={x} cx={x + (i % 2) * 40} cy={1010} rx={90} ry={22} fill="#D8CFC0" stroke={INK} strokeWidth={5} />)}
				</Fx>
				<Base x={960} y={996}><Lying h={H}><Sleepy h={H} /></Lying></Base>
				<At x={left + 120} y={480}><Bob><Sym kind="zzz" s={1.4} /></Bob></At>
				<Base x={left + 300 * k - 30} y={996 - 60 * k} rot={tap ? -35 : 0}>
					<Shoe w={130} flip />
				</Base>
				<Fx>
					{tap ? <path d={`M${left + 300 * k + 40},${996 - 70 * k} l30,-20 M${left + 300 * k + 50},${996 - 40 * k} l40,0`} stroke={INK} strokeWidth={7} /> : null}
				</Fx>
				<In at={6} x={1540} y={300}><Hand text="tap tap" size={70} /></In>
				<T text="NAP BREAK" y={100} size={110} />
			</BG>
		);
	},
	// "Nobody knows why."
	b103_2: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<Svg w={900} h={760} vb="0 0 900 760">
					<path d="M60,40 C300,10 600,20 850,40 C830,300 860,500 840,720 C600,700 300,740 50,720 C70,500 40,300 60,40 Z" fill="#F3E2B8" stroke={INK} strokeWidth={10} />
					<text x={450} y={180} textAnchor="middle" fontFamily={HAND} fontSize={110} fill={INK}>WHY?</text>
					<text x={450} y={530} textAnchor="middle" fontFamily={BIG} fontSize={360} fill={RED} stroke={INK} strokeWidth={12} paintOrder="stroke">?</text>
					<text x={450} y={670} textAnchor="middle" fontFamily={HAND} fontSize={100} fill={INK}>NO IDEA</text>
				</Svg>
			</At>
		</BG>
	),
	// "At first, the neighbours in Strasbourg, then part of the Holy Roman Empire, probably treated it as a free show."
	b104_1: () => {
		const f = useCurrentFrame();
		const chew = (i: number) => (Math.floor((f + i * 5) / 6) % 2 ? -6 : 4);
		const W = [
			{x: 300, kind: 'townsman' as RomanKind},
			{x: 520, kind: 'townswoman' as RomanKind},
			{x: 1460, kind: 'townswoman' as RomanKind},
			{x: 1660, kind: 'townsman' as RomanKind},
		];
		const hh = 360;
		const s = hh / 300;
		return (
			<BG>
				<Base x={170} y={880}><House w={330} wall={HOUSES[0][0]} roof={HOUSES[0][1]} /></Base>
				<Base x={1750} y={880}><House w={330} wall={HOUSES[1][0]} roof={HOUSES[1][1]} /></Base>
				<Fx>
					<path d="M170,440 C600,560 1320,560 1750,440" fill="none" stroke={INK} strokeWidth={5} />
				</Fx>
				<In at={0} x={960} y={520}><Banner text="FREE SHOW" w={640} size={74} color={GREEN} /></In>
				<Base x={1640} y={640} rot={6}><EagleFlag w={150} /></Base>
				<Base x={960} y={FLOOR}><Dancer h={380} mouth="smile" /></Base>
				{W.map((w, i) => (
					<React.Fragment key={i}>
						<Base x={w.x} y={FLOOR}><Roman kind={w.kind} h={hh} mouth="smile" flip={i < 2} /></Base>
						<At x={w.x + (i < 2 ? 34 : -34) * s} y={FLOOR - hh + 168 * s + chew(i)} rot={i % 2 ? 15 : -15}><Pretzel w={74} /></At>
					</React.Fragment>
				))}
			</BG>
		);
	},
	// KROG: "Krog sell tickets."
	b105_1: () => (
		<BG>
			<CloseK x={760} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'up', brow: 'raised'}} />
			<Base x={1590} y={1080}><TicketRoll w={480} /></Base>
		</BG>
	),
	// KROG: "Krog take payment in bread."
	b105_2: () => (
		<BG>
			<Base x={760} y={FLOOR}><Booth w={900} sign="1 TICKET = 1 BREAD" /></Base>
			{[[1400, FLOOR], [1600, FLOOR], [1800, FLOOR], [1500, FLOOR - 96], [1700, FLOOR - 96], [1600, FLOOR - 192]].map(([x, y], i) => (
				<Base key={i} x={x} y={y}><Bread w={200} /></Base>
			))}
		</BG>
	),
	// "Proof two. Dancing is contagious."
	b201_1: () => {
		const f = useCurrentFrame();
		const xs = [520, 960, 1400];
		const a1 = ease(f, 18, 32);
		const a2 = ease(f, 40, 54);
		const arc = (x1: number, x2: number, t: number) => `M${x1 + 60},620 Q${(x1 + x2) / 2},${380} ${x2 - 60},620`;
		return (
			<BG>
				<In at={0} x={960} y={150}><BigText text="PROOF 2" size={170} /></In>
				<In at={4} x={960} y={300}><Hand text="IT SPREADS" size={90} /></In>
				{xs.map((x, i) => {
					const on = i === 0 || (i === 1 && a1 >= 1) || (i === 2 && a2 >= 1);
					return (
						<Base key={x} x={x} y={FLOOR}>
							{on ? <Dancer h={340} kind={i === 1 ? 'townsman' : 'townswoman'} mouth="o" seed={i} /> : <Roman kind={i === 1 ? 'townsman' : 'townswoman'} h={340} mouth="flat" />}
						</Base>
					);
				})}
				<Fx>
					{a1 > 0 && <path d={arc(xs[0], xs[1], a1)} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={`${700 * a1} 1000`} />}
					{a2 > 0 && <path d={arc(xs[1], xs[2], a2)} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={`${700 * a2} 1000`} />}
				</Fx>
			</BG>
		);
	},
	// "Within about a week, dozens of people had joined her."
	b201_2: () => {
		const line = Array.from({length: 11}, (_, i) => 11 - i);
		return (
			<BG>
				{line.map((i) => (
					<Base key={i} x={560 + i * 112} y={1020 - i * 16}>
						<Dancer h={470 - i * 18} kind={i % 2 ? 'townsman' : 'townswoman'} seed={i} mouth={i % 3 ? 'o' : 'smile'} />
					</Base>
				))}
				<Base x={400} y={1060}><Dancer h={600} mouth="smile" /></Base>
				<T text="WEEK 1: DOZENS" x={1240} y={110} size={100} />
			</BG>
		);
	},
	// "By August, chroniclers reported up to four hundred dancers."
	b201_3: () => {
		const f = useCurrentFrame();
		const n = Math.round(ease(f, 4, 30) * 400);
		return (
			<BG>
				<Base x={1500} y={640}><Cathedral w={360} /></Base>
				<Crowd rows={[{y: 650, h: 120, n: 18}, {y: 760, h: 150, n: 15}, {y: 880, h: 185, n: 13}, {y: 1030, h: 225, n: 10}]} seed={7} />
				<div style={{position: 'absolute', left: 180, top: 150, width: 700, height: 300, background: '#2A2A33', border: `10px solid ${INK}`, borderRadius: 26, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{fontFamily: HAND, fontSize: 70, color: '#F3EBD3', lineHeight: 1}}>DANCERS: UP TO</div>
					<div style={{fontFamily: BIG, fontSize: 150, color: '#F2C14E', lineHeight: 1, letterSpacing: 8}}>{String(n).padStart(3, '0')}</div>
				</div>
			</BG>
		);
	},
	// KROG: "Krog count dancers. Krog run out of fingers."
	b202_1: () => {
		const [hx, hy] = hp(1260, MED.y, MED.h, 352, 118);
		return (
			<BG>
				<Crowd rows={[{y: 900, h: 210, n: 7, x0: 40, x1: 820}]} seed={3} />
				<MedK x={1260} talk p={{right: 'fistUp', left: 'fistUp', mouth: 'open', eyes: 'wide', brow: 'worried'}} />
				<At x={hx + 330} y={hy + 40}><Bob><Sym kind="sweat" s={0.8} /></Bob></At>
				<In at={6} x={500} y={250}><Bubble text="9... 10... ???" w={560} size={80} tail="right" /></In>
			</BG>
		);
	},
	// KROG: "Krog run out of toes."
	b202_2: () => {
		const f = useCurrentFrame();
		const wig = (i: number) => (Math.floor((f + i * 3) / 5) % 2 ? -10 : 0);
		return (
			<BG>
				<CloseK x={620} talk p={{right: 'hang', left: 'scratch', mouth: 'frown', eyes: 'small', brow: 'worried'}} />
				<div style={{position: 'absolute', left: 1160, top: 220, width: 640, height: 640, borderRadius: '50%', background: '#FFFFFF', border: `10px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden'}}>
					<svg width={620} height={620} viewBox="0 0 620 620" style={{position: 'absolute', left: 0, top: 0}}>
						{[150, 470].map((cx, k) => (
							<g key={cx}>
								<path d={`M${cx - 110},640 C${cx - 120},520 ${cx - 100},420 ${cx},410 C${cx + 100},420 ${cx + 120},520 ${cx + 110},640 Z`} fill={F.skin} stroke={INK} strokeWidth={9} />
								{[0, 1, 2, 3, 4].map((i) => {
									const tx = cx + (k === 0 ? 1 : -1) * (-80 + i * 40);
									const r = i === 0 ? 30 : 22 - i * 1.5;
									return <circle key={i} cx={tx} cy={400 - (i === 0 ? 4 : 0) + wig(i + k * 5)} r={r} fill={F.skin} stroke={INK} strokeWidth={7} />;
								})}
							</g>
						))}
						<text x={310} y={250} textAnchor="middle" fontFamily={HAND} fontSize={96} fill={INK}>11... 20?</text>
					</svg>
				</div>
			</BG>
		);
	},
	// KROG: "Krog start over."
	b202_3: () => {
		const f = useCurrentFrame();
		const hx = interpolate(f, [0, 30], [180, 1900], {extrapolateRight: 'clamp'});
		const marks: [number, number][] = [];
		for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) marks.push([300 + c * 150, 330 + r * 170]);
		return (
			<BG>
				<Fx>
					<path d="M140,220 C500,180 1300,200 1780,230 C1800,500 1790,800 1770,960 C1300,990 500,980 150,960 C120,700 130,400 140,220 Z" fill="#B9A88A" stroke={INK} strokeWidth={10} />
					<path d="M260,900 l40,-30 M1600,300 l30,40 M900,930 l50,-10" stroke="#8E7E62" strokeWidth={7} />
					{marks.map(([x, y], i) => (x > hx - 60 ? <Tally key={i} x={x} y={y} /> : <path key={i} d={`M${x - 10},${y + 36} C${x + 20},${y + 20} ${x + 60},${y + 50} ${x + 90},${y + 34}`} stroke="#A89878" strokeWidth={14} fill="none" />))}
				</Fx>
				<At x={hx} y={620} rot={-70}><OpenHand w={300} /></At>
				<T text="COUNT: RESTART" y={100} size={100} />
			</BG>
		);
	},
	// "Four hundred people in a medieval town,"
	b203_1: () => (
		<BG>
			<Base x={960} y={900}><Gate w={760} /></Base>
			<In at={0} x={960} y={300}><Banner text="400" w={520} size={120} /></In>
			<Crowd rows={[{y: 900, h: 140, n: 3, x0: 820, x1: 1100}]} seed={2} />
			<Crowd rows={[{y: 960, h: 200, n: 6, x0: 520, x1: 1400}]} seed={5} />
			<Crowd rows={[{y: 1060, h: 260, n: 8, x0: 60, x1: 1860}]} seed={8} />
		</BG>
	),
	// "no group chat, no Wi-Fi."
	b203_2: () => (
		<BG>
			<Panels />
			<Base x={495} y={880}><Phone w={240} glow={false} /></Base>
			<At x={600} y={470}><ChatBubble w={300} /></At>
			<In at={4} x={600} y={470}><RedX w={320} h={280} /></In>
			<Word text="NO CHAT" x={495} y={960} size={76} />
			<At x={1425} y={600}><Wifi w={460} /></At>
			<In at={10} x={1425} y={600}><RedX w={420} h={380} /></In>
			<Word text="NO WI-FI" x={1425} y={960} size={76} />
		</BG>
	),
	// "Just word of mouth and sore feet."
	b203_3: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<At x={330} y={560}><Lips w={260} /></At>
				<At x={820} y={560}><Ear w={260} /></At>
				<Fx>
					<g stroke={INK} strokeWidth={7} fill="none">
						{[0, 1, 2].map((i) => <path key={i} d={`M${490 + i * 40},${520 - i * 6} q14,40 0,80`} opacity={Math.floor(f / 5) % 3 >= i ? 1 : 0.2} />)}
					</g>
				</Fx>
				<In at={4} x={560} y={400}><Hand text="psst..." size={80} /></In>
				<Base x={1340} y={900}><BandFoot w={330} /></Base>
				<Base x={1660} y={900}><BandFoot w={330} /></Base>
				<T text="WORD OF MOUTH" y={110} size={100} />
			</BG>
		);
	},
	// "Reports say many danced until they could hardly stand, with feet in terrible shape."
	b204_1: () => {
		const f = useCurrentFrame();
		const th = Math.floor(f / 8) % 2;
		return (
			<BG>
				<Base x={700} y={1010} s={th ? 1.02 : 1}><BandFoot w={640} /></Base>
				<Base x={1300} y={1010} s={th ? 1 : 1.02}><BandFoot w={640} /></Base>
				<Fx>
					<g stroke={RED} strokeWidth={10}>
						{th ? <path d="M380,560 l-50,-40 M360,660 l-70,0 M1640,560 l50,-40 M1660,660 l70,0" /> : <path d="M400,540 l-40,-50 M1620,540 l40,-50 M370,620 l-70,-10 M1650,620 l70,-10" />}
					</g>
				</Fx>
				<At x={700} y={380}><Bob><Sym kind="stars" s={1.2} /></Bob></At>
				<At x={1300} y={380}><Bob seed={3}><Sym kind="stars" s={1.2} /></Bob></At>
				<T text="OUCH" y={140} size={150} color={RED} />
			</BG>
		);
	},
	// KROG: "Krog feet hurt from walking. Krog not dance."
	b205_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Crowd rows={[{y: 700, h: 170, n: 6, x0: 1200, x1: 1860}]} seed={6} />
				<SmallK x={760} y={1000} h={620} talk p={{right: 'hang', left: 'hang', mouth: 'flat', eyes: 'closed', brow: 'normal', sit: true}} />
				<Base x={820} y={1018}>
					<Svg w={420} h={200} vb="0 0 420 200">
						<path d="M20,20 L400,20 L370,196 L50,196 Z" fill="#9AA3AA" stroke={INK} strokeWidth={9} />
						<ellipse cx={210} cy={24} rx={190} ry={20} fill="#7EC8E3" stroke={INK} strokeWidth={7} />
						<path d="M40,80 L380,80 M48,150 L372,150" stroke="#7A8088" strokeWidth={6} />
					</Svg>
				</Base>
				<Fx>
					{[0, 1, 2].map((i) => (
						<circle key={i} cx={720 + i * 90} cy={800 - ((f * 2 + i * 25) % 60)} r={10 + (i % 2) * 4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
					))}
				</Fx>
			</BG>
		);
	},
	// KROG: "Krog smart."
	b205_2: () => {
		const [hx, hy] = hp(900, CLO.y, CLO.h, 352, 118);
		return (
			<BG>
				<CloseK x={900} talk p={{right: 'chin', left: 'hang', mouth: 'smirk', eyes: 'side', brow: 'raised'}} />
				<In at={4} x={hx + 470} y={hy - 60} rot={10}><Lightbulb w={170} /></In>
				<At x={hx + 620} y={hy - 200}><Bob><Spark s={1} /></Bob></At>
			</BG>
		);
	},
};
