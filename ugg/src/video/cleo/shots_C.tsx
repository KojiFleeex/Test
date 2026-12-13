import React from 'react';
// Builder group C: twist (t..), report card (r..), outro (o..). Key = shot id from shots.json.
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Label, Krog, Word, Roman, Sym, At, Stamp, Pop, RedX, Boom, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Pyramid, Phone, Mammoth, TRex, Stego, Shark, Tree, Oxford, AztecTemple, Fax, CalendarPage, Camera, Timeline} from './props';

const LW = 8;
const RRED = '#C8202A';
const GOLD = '#E8B923';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const STONE = '#D9B56A';
const PAINT = '#A0281E';
// era colours, same in every timeline of this group
const C_EGY = GOLD;
const C_MAM = '#8B5A2B';
const C_ROM = RRED;
const C_KNI = '#2F5FA8';
const C_NOW = '#4E8A55';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + vx * k, y - 665 * k + vy * k];
};
// screen position of a Roman viewBox point (200x300, feet at bottom)
const rp = (x: number, y: number, h: number, vx: number, vy: number): [number, number] => {
	const s = h / 300;
	return [x - 100 * s + vx * s, y - h + vy * s];
};
// child's bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
const big = (size: number, color: string): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 16}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1});
const FullSvg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round" strokeLinejoin="round">
		{children}
	</svg>
);

// Krog framings (pelt = no costume)
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1110} h={860} p={p} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1560} h={1500} p={p} talk={talk} />;
const WideK: React.FC<{x?: number; h?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, h = 560, p, talk}) => <Krog x={x} y={1040} h={h} p={p} talk={talk} />;
// Krog lying on his back (rotated -90°: head left, feet right, his right arm points up). floor = lowest screen y.
const LyingK: React.FC<{cx: number; floor: number; h: number; p?: KrogFlatProps}> = ({cx, floor, h, p}) => {
	const k = h / 700;
	const cy = floor - 250 * k;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'rotate(-90deg)', transformOrigin: `${cx}px ${cy}px`}}>
			<Krog x={cx} y={cy + 315 * k} h={h} p={p} />
		</div>
	);
};

// ---------- props ----------
// metal bucket, 400x360 vb. part: back (handle + dark inside) / front (body + front rim) so things can stick out of it
const Bucket: React.FC<{w?: number; part?: 'back' | 'front' | 'all'; label?: string}> = ({w = 400, part = 'all', label}) => {
	const h = w * 0.9;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h} vb="0 0 400 360">
				{part !== 'front' && (
					<g>
						<path d="M34,52 C40,-60 360,-60 366,52" fill="none" stroke={INK} strokeWidth={16} />
						<path d="M34,52 C40,-60 360,-60 366,52" fill="none" stroke="#9AA3AA" strokeWidth={7} />
						<ellipse cx={200} cy={52} rx={170} ry={30} fill="#5A5F66" stroke={INK} strokeWidth={LW} />
					</g>
				)}
				{part !== 'back' && (
					<g>
						<path d="M30,52 C80,84 320,84 370,52 L332,346 C290,362 110,362 68,346 Z" fill="#AEB6BD" stroke={INK} strokeWidth={LW} />
						<path d="M30,52 C80,84 320,84 370,52" fill="none" stroke="#D8DDE1" strokeWidth={12} />
						<path d="M30,52 C80,84 320,84 370,52" fill="none" stroke={INK} strokeWidth={LW} />
						<path d="M52,160 C120,184 280,184 348,160 M62,270 C130,290 270,290 338,270" fill="none" stroke="#8C949B" strokeWidth={8} />
						<path d="M90,110 C84,170 90,250 100,320" fill="none" stroke="#E3E7EA" strokeWidth={14} />
						<circle cx={34} cy={58} r={10} fill="#8C949B" stroke={INK} strokeWidth={5} />
						<circle cx={366} cy={58} r={10} fill="#8C949B" stroke={INK} strokeWidth={5} />
					</g>
				)}
			</Svg>
			{label && part !== 'back' && (
				<div style={{position: 'absolute', left: w * 0.2, top: h * 0.4, width: w * 0.6, height: h * 0.24, background: '#FFFDF3', border: `${Math.max(4, w / 80)}px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: w * 0.12, color: INK}}>{label}</div>
			)}
		</div>
	);
};
// bucket worn upside-down as a hat (opening at the bottom)
const BucketHat: React.FC<{w?: number}> = ({w = 220}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 220 176">
		<path d="M50,10 L170,10 L206,150 L14,150 Z" fill="#AEB6BD" stroke={INK} strokeWidth={7} />
		<path d="M60,20 C56,60 50,100 44,140" fill="none" stroke="#E3E7EA" strokeWidth={10} />
		<path d="M8,146 C60,170 160,170 212,146 L212,160 C160,184 60,184 8,160 Z" fill="#D8DDE1" stroke={INK} strokeWidth={6} />
		<path d="M30,90 C80,100 140,100 190,90" fill="none" stroke="#8C949B" strokeWidth={6} />
	</Svg>
);
const Sword: React.FC<{h?: number}> = ({h = 360}) => (
	<Svg w={h * 0.3} h={h} vb="0 0 90 300">
		<path d="M45,4 L60,30 L58,210 L32,210 L30,30 Z" fill="#D7DCE0" stroke={INK} strokeWidth={6} />
		<path d="M45,30 V200" stroke="#9AA3AA" strokeWidth={5} />
		<rect x={6} y={208} width={78} height={18} rx={8} fill={GOLD} stroke={INK} strokeWidth={6} />
		<rect x={36} y={226} width={18} height={50} fill={WOOD} stroke={INK} strokeWidth={5} />
		<circle cx={45} cy={284} r={13} fill={GOLD} stroke={INK} strokeWidth={5} />
	</Svg>
);
// cartoon brain with a drawer (open = 0..1)
const Brain: React.FC<{w?: number; open?: number}> = ({w = 900, open = 1}) => {
	const s = w / 600;
	const dx = 160 * open;
	return (
		<div style={{position: 'relative', width: w, height: 440 * s}}>
			<Svg w={w} h={440 * s} vb="0 0 600 440">
				<path d="M90,330 C20,320 10,220 60,180 C40,100 120,40 200,60 C240,10 360,10 400,50 C480,30 570,90 550,180 C600,240 570,330 500,340 C470,400 380,420 320,400 C260,430 160,420 130,380 C110,372 96,356 90,330 Z" fill="#F2A7B5" stroke={INK} strokeWidth={LW} />
				<path d="M120,180 C150,150 190,170 200,140 M260,90 C250,130 300,140 290,180 M380,100 C420,110 410,150 450,160 M120,280 C160,260 170,300 210,290 M470,240 C500,260 480,290 510,300 M300,60 C320,70 340,60 350,80" fill="none" stroke="#C9707F" strokeWidth={9} />
				<path d="M300,30 C300,150 300,250 310,400" fill="none" stroke="#C9707F" strokeWidth={8} />
				{/* drawer slot */}
				<rect x={200} y={230} width={220} height={120} rx={6} fill="#3A2A1E" stroke={INK} strokeWidth={7} />
				{/* drawer box (pulled out towards the viewer/right) */}
				<g transform={`translate(${dx} ${dx * 0.12})`}>
					<path d="M200,230 L420,230 L420,350 L200,350 Z" fill="#B5773E" stroke={INK} strokeWidth={7} />
					<path d="M214,236 l20,-40 l40,4 l-10,38 Z M300,232 l30,-50 l50,20 l-20,30 Z" fill="#FFFDF3" stroke={INK} strokeWidth={5} />
					<rect x={196} y={226} width={228} height={128} rx={8} fill="#C98A4A" stroke={INK} strokeWidth={7} />
					<rect x={286} y={330} width={56} height={14} rx={7} fill={GOLD} stroke={INK} strokeWidth={5} />
				</g>
			</Svg>
			<div style={{position: 'absolute', left: (196 + dx) * s, top: (226 + dx * 0.12) * s, width: 228 * s, height: 104 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: HAND, fontSize: 38 * s, lineHeight: 0.95, color: INK, whiteSpace: 'pre'}}>{'EVERYTHING\nOLD'}</div>
		</div>
	);
};
const Table: React.FC<{w?: number; h?: number}> = ({w = 900, h = 200}) => (
	<Svg w={w} h={h}>
		<rect x={4} y={4} width={w - 8} height={40} rx={6} fill="#B5773E" stroke={INK} strokeWidth={LW} />
		<rect x={50} y={44} width={34} height={h - 48} fill={WOOD} stroke={INK} strokeWidth={6} />
		<rect x={w - 84} y={44} width={34} height={h - 48} fill={WOOD} stroke={INK} strokeWidth={6} />
	</Svg>
);
// stone wall filling a box
const Wall: React.FC<{w: number; h: number}> = ({w, h}) => {
	const rows = Math.ceil(h / 130);
	return (
		<svg width={w} height={h} style={{display: 'block'}}>
			<rect x={0} y={0} width={w} height={h} fill={STONE} stroke={INK} strokeWidth={10} />
			{Array.from({length: rows}, (_, r) => (
				<g key={r}>
					<path d={`M0,${r * 130} H${w}`} stroke="#A9864A" strokeWidth={6} />
					{Array.from({length: Math.ceil(w / 260) + 1}, (_, c) => {
						const x = c * 260 + (r % 2 ? 130 : 0);
						return <path key={c} d={`M${x},${r * 130} V${r * 130 + 130}`} stroke="#A9864A" strokeWidth={6} />;
					})}
				</g>
			))}
			<rect x={0} y={0} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} />
		</svg>
	);
};
// scratched graffiti text (carved look)
const Carved: React.FC<{text: string; x: number; y: number; size: number; rot?: number; color?: string; n?: number}> = ({text, x, y, size, rot = 0, color = '#5E4B32', n}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`, fontFamily: HAND, fontSize: size, color, whiteSpace: 'pre', textAlign: 'center', lineHeight: 1, textShadow: `3px 3px 0 #F3E2B0`, letterSpacing: size * 0.04}}>
		<span>{n === undefined ? text : text.slice(0, n)}</span>
		<span style={{opacity: 0}}>{n === undefined ? '' : text.slice(n)}</span>
	</div>
);
const GiftBox: React.FC<{w?: number}> = ({w = 560}) => (
	<Svg w={w} h={w * 0.95} vb="0 0 400 380">
		<path d="M200,110 C150,20 70,30 90,80 C100,110 170,112 200,110 Z M200,110 C250,20 330,30 310,80 C300,110 230,112 200,110 Z" fill={RRED} stroke={INK} strokeWidth={LW} />
		<rect x={40} y={170} width={320} height={204} fill="#4E8AC8" stroke={INK} strokeWidth={LW} />
		<rect x={20} y={110} width={360} height={70} fill="#5E9AD8" stroke={INK} strokeWidth={LW} />
		<rect x={176} y={110} width={48} height={264} fill={RRED} stroke={INK} strokeWidth={7} />
		<circle cx={200} cy={110} r={22} fill={RRED} stroke={INK} strokeWidth={7} />
	</Svg>
);
const TopHat: React.FC<{w?: number}> = ({w = 200}) => (
	<Svg w={w} h={w * 0.9} vb="0 0 200 180">
		<rect x={44} y={4} width={112} height={150} rx={6} fill="#2A2A33" stroke={INK} strokeWidth={7} />
		<rect x={44} y={118} width={112} height={22} fill={RRED} stroke={INK} strokeWidth={5} />
		<path d="M6,160 C40,148 160,148 194,160 C190,178 10,178 6,160 Z" fill="#2A2A33" stroke={INK} strokeWidth={7} />
	</Svg>
);
const Mustache: React.FC<{w?: number}> = ({w = 90}) => (
	<Svg w={w} h={w * 0.4} vb="0 0 100 40">
		<path d="M50,12 C40,4 20,4 8,20 C4,30 14,34 20,26 C30,18 40,24 50,20 C60,24 70,18 80,26 C86,34 96,30 92,20 C80,4 60,4 50,12 Z" fill="#3A2A1E" stroke={INK} strokeWidth={4} />
	</Svg>
);
const Doc: React.FC<{w?: number; title?: string}> = ({w = 200, title = ''}) => (
	<div style={{width: w, height: w * 1.25, background: '#FFFDF3', border: `6px solid ${INK}`, borderRadius: 6, boxSizing: 'border-box', padding: 10, fontFamily: HAND, fontSize: w * 0.17, color: INK, textAlign: 'center'}}>
		{title}
		{[0, 1, 2, 3].map((i) => <div key={i} style={{height: 6, background: '#B9AE92', margin: `${w * 0.08}px 6px 0`}} />)}
	</div>
);
const Cannon: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={w * 0.6} vb="0 0 420 250">
		<path d="M60,150 L330,60 C350,54 366,80 352,98 L100,200 Z" fill="#4A4A52" stroke={INK} strokeWidth={LW} />
		<ellipse cx={346} cy={78} rx={14} ry={24} fill="#2A2A33" stroke={INK} strokeWidth={6} transform="rotate(-20 346 78)" />
		<path d="M40,240 L120,150 L200,240 Z" fill={WOOD} stroke={INK} strokeWidth={7} />
		<circle cx={150} cy={190} r={56} fill="#B5773E" stroke={INK} strokeWidth={LW} />
		{[0, 45, 90, 135].map((a) => <path key={a} d={`M${150 - 50 * Math.cos((a * Math.PI) / 180)},${190 - 50 * Math.sin((a * Math.PI) / 180)} L${150 + 50 * Math.cos((a * Math.PI) / 180)},${190 + 50 * Math.sin((a * Math.PI) / 180)}`} stroke={INK} strokeWidth={6} />)}
		<circle cx={150} cy={190} r={12} fill={INK} />
	</Svg>
);
const Cobweb: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<svg width={200 * s} height={200 * s} viewBox="0 0 200 200" style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
		<g fill="none" stroke="#7A7A80" strokeWidth={3}>
			{[0, 22, 45, 68, 90].map((a) => <path key={a} d={`M0,0 L${200 * Math.cos((a * Math.PI) / 180)},${200 * Math.sin((a * Math.PI) / 180)}`} />)}
			{[50, 95, 140, 185].map((r) => <path key={r} d={`M${r},0 Q${r * 0.78},${r * 0.2} ${r * 0.92},${r * 0.38} Q${r * 0.6},${r * 0.55} ${r * 0.7},${r * 0.7} Q${r * 0.4},${r * 0.8} ${r * 0.38},${r * 0.92} Q${r * 0.2},${r * 0.78} 0,${r}`} />)}
		</g>
	</svg>
);
const Spider: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={60 * s} h={60 * s} vb="0 0 60 60">
		<path d="M30,0 V20" stroke="#7A7A80" strokeWidth={2} />
		<path d="M14,22 L4,14 M14,30 L2,30 M14,38 L4,46 M46,22 L56,14 M46,30 L58,30 M46,38 L56,46" stroke={INK} strokeWidth={4} />
		<ellipse cx={30} cy={32} rx={14} ry={12} fill={INK} />
	</Svg>
);
const Desk: React.FC<{w?: number; h?: number}> = ({w = 760, h = 280}) => (
	<Svg w={w} h={h}>
		<rect x={4} y={4} width={w - 8} height={36} rx={4} fill="#9AA3AA" stroke={INK} strokeWidth={LW} />
		<rect x={30} y={40} width={200} height={h - 44} fill="#C2C8CC" stroke={INK} strokeWidth={6} />
		<path d={`M50,${40 + (h - 44) / 2} H210 M110,${40 + (h - 44) / 4} h40 M110,${40 + ((h - 44) * 3) / 4} h40`} stroke={INK} strokeWidth={5} />
		<rect x={w - 70} y={40} width={30} height={h - 44} fill="#C2C8CC" stroke={INK} strokeWidth={6} />
	</Svg>
);
// map pin (teardrop, point at bottom)
const MapPin: React.FC<{color: string; w?: number}> = ({color, w = 120}) => (
	<Svg w={w} h={w * 1.35} vb="0 0 120 162">
		<path d="M60,156 C40,120 8,90 8,58 C8,26 32,6 60,6 C88,6 112,26 112,58 C112,90 80,120 60,156 Z" fill={color} stroke={INK} strokeWidth={LW} />
		<circle cx={60} cy={56} r={20} fill="#FFFDF3" stroke={INK} strokeWidth={6} />
	</Svg>
);
const FlagPin: React.FC<{label: string; color: string; len?: number; rot?: number; size?: number}> = ({label, color, len = 300, rot = 0, size = 46}) => (
	<div style={{position: 'relative', width: 10, height: len, transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 10, height: len, background: WOOD, border: `4px solid ${INK}`, borderRadius: 4}} />
		<div style={{position: 'absolute', left: '50%', top: -size * 0.9, transform: `translateX(-50%) rotate(${-rot}deg)`, padding: '4px 18px', background: color, border: `6px solid ${INK}`, borderRadius: 10, fontFamily: HAND, fontSize: size, color: color === GOLD ? INK : '#FFFFFF', whiteSpace: 'nowrap', lineHeight: 1.1}}>{label}</div>
	</div>
);
const Check: React.FC<{s?: number; color?: string}> = ({s = 1, color = GREEN}) => (
	<Svg w={140 * s} h={120 * s} vb="0 0 140 120">
		<path d="M10,64 L52,106 L132,14" fill="none" stroke={INK} strokeWidth={34} />
		<path d="M10,64 L52,106 L132,14" fill="none" stroke={color} strokeWidth={20} />
	</Svg>
);
// a pair of small proof icons, all scaled to height h
const ICON_R: Record<string, number> = {pyr: 300 / 500, phone: 260 / 140, mam: 340 / 420, ox: 420 / 360, az: 340 / 420, trex: 380 / 420, stego: 300 / 440, shark: 220 / 460, tree: 360 / 260};
const icon = (n: string, h: number) => {
	const w = h / ICON_R[n];
	switch (n) {
		case 'pyr': return <Pyramid w={w} />;
		case 'phone': return <Phone w={w} />;
		case 'mam': return <Mammoth w={w} />;
		case 'ox': return <Oxford w={w} />;
		case 'az': return <AztecTemple w={w} />;
		case 'trex': return <TRex w={w} mouth="closed" />;
		case 'stego': return <Stego w={w} />;
		case 'shark': return <Shark w={w * 0.9} />;
		default: return <Tree w={w} />;
	}
};
const Icons: React.FC<{a: string; b: string; h: number}> = ({a, b, h}) => (
	<div style={{display: 'flex', alignItems: 'flex-end', gap: h * 0.15, height: h}}>
		{icon(a, h)}
		{icon(b, h)}
	</div>
);
const PROOFS: [string, string, string][] = [
	['1. CLEOPATRA', 'pyr', 'phone'],
	['2. MAMMOTHS', 'mam', 'pyr'],
	['3. OXFORD', 'ox', 'az'],
	['4. T REX', 'trex', 'stego'],
	['5. SHARKS', 'shark', 'tree'],
];
// report card. grades: per row 'check' | text | undefined
const ReportCard: React.FC<{w?: number; size?: number; grades?: (string | undefined)[]; hi?: number; icons?: boolean; title?: string; rows?: [string, string, string][]}> = ({w = 1300, size = 66, grades = [], hi = -1, icons = true, title = 'REPORT CARD', rows = PROOFS}) => (
	<div style={{width: w, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 20, boxSizing: 'border-box', padding: '0 0 20px'}}>
		<div style={{background: '#2D6CC0', borderBottom: `8px solid ${INK}`, padding: '16px 0', textAlign: 'center', borderRadius: '10px 10px 0 0', ...big(size * 1.1, '#FFFFFF')}}>{title}</div>
		{rows.map(([t, a, b], i) => (
			<div key={i} style={{display: 'flex', alignItems: 'center', gap: size * 0.4, height: size * 1.6, padding: `0 ${size * 0.6}px`, background: i === hi ? '#FFF1A8' : undefined, borderBottom: i < rows.length - 1 ? '5px solid #D8D0B8' : 'none'}}>
				{icons && <div style={{width: size * 2.6, display: 'flex', justifyContent: 'center'}}><Icons a={a} b={b} h={size * 1.05} /></div>}
				<div style={{flex: 1, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>{t}</div>
				<div style={{width: size * 1.7, height: size * 1.25, border: `7px solid ${INK}`, borderRadius: 12, background: '#FFF9E6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, color: RRED}}>
					{grades[i] === 'check' ? <Check s={size / 120} /> : grades[i] ?? ''}
				</div>
			</div>
		))}
	</div>
);
// one zoomed report-card row (insert); check pops at frame `at`
const Row: React.FC<{text: string; w?: number; at?: number}> = ({text, w = 1760, at = 10}) => {
	const f = useCurrentFrame();
	const s = interpolate(f, [at, at + 5], [2.2, 1], clamp);
	return (
		<div style={{width: w, height: 300, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 60px', boxSizing: 'border-box', gap: 40}}>
			<div style={{flex: 1, fontFamily: HAND, fontSize: 124, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
			<div style={{width: 250, height: 200, border: `10px solid ${INK}`, borderRadius: 20, background: '#FFF9E6', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				{f >= at && <div style={{transform: `scale(${s})`}}><Check s={1.3} /></div>}
			</div>
		</div>
	);
};
const RedPen: React.FC<{len?: number}> = ({len = 320}) => (
	<Svg w={len} h={50} vb={`0 0 ${len} 50`}>
		<rect x={30} y={8} width={len - 40} height={34} rx={14} fill={RRED} stroke={INK} strokeWidth={6} />
		<path d="M30,10 L4,25 L30,40 Z" fill="#F3EBD3" stroke={INK} strokeWidth={5} />
		<path d="M10,21 L4,25 L10,29 Z" fill={RRED} />
		<rect x={len - 90} y={4} width={60} height={42} rx={10} fill="#8E1A1F" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Pencil: React.FC<{len?: number}> = ({len = 300}) => (
	<Svg w={len} h={50} vb={`0 0 ${len} 50`}>
		<rect x={40} y={8} width={len - 70} height={34} fill={GOLD} stroke={INK} strokeWidth={6} />
		<path d="M40,8 L4,25 L40,42 Z" fill="#F3D9A8" stroke={INK} strokeWidth={5} />
		<path d="M14,20 L4,25 L14,30 Z" fill={RRED} />
		<rect x={len - 34} y={8} width={30} height={34} rx={6} fill="#F2A7B5" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Easel: React.FC<{w?: number; h?: number}> = ({w = 760, h = 900}) => (
	<Svg w={w} h={h}>
		<path d={`M${w / 2},10 L${w * 0.12},${h - 6} M${w / 2},10 L${w * 0.88},${h - 6} M${w / 2},10 L${w / 2},${h - 40}`} stroke={INK} strokeWidth={30} />
		<path d={`M${w / 2},10 L${w * 0.12},${h - 6} M${w / 2},10 L${w * 0.88},${h - 6} M${w / 2},10 L${w / 2},${h - 40}`} stroke={WOOD} strokeWidth={16} />
		<rect x={w * 0.08} y={h * 0.62} width={w * 0.84} height={26} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
	</Svg>
);
const SubButton: React.FC<{w?: number; text?: string}> = ({w = 900, text = 'SUBSCRIBE'}) => (
	<div style={{width: w, height: w * 0.26, background: RRED, border: `12px solid ${INK}`, borderRadius: w * 0.07, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(w * 0.13, '#FFFFFF')}}>{text}</div>
);
const Bell: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={200 * s} h={220 * s} vb="0 0 200 220">
		<path d="M100,20 C150,20 160,70 160,110 C160,150 180,160 190,176 L10,176 C20,160 40,150 40,110 C40,70 50,20 100,20 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		<circle cx={100} cy={16} r={12} fill={GOLD} stroke={INK} strokeWidth={6} />
		<circle cx={100} cy={196} r={20} fill={GOLD} stroke={INK} strokeWidth={7} />
		<path d="M64,70 C60,90 60,110 62,130" fill="none" stroke="#FFF1A8" strokeWidth={10} />
	</Svg>
);
const Cursor: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={120 * s} h={170 * s} vb="0 0 120 170">
		<path d="M10,10 L10,140 L42,110 L66,164 L90,152 L66,100 L110,100 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
	</Svg>
);
// filing cabinet, 3 drawers, top drawer pulled out by `open` px
const Cabinet: React.FC<{w?: number; labels: string[]; open?: number}> = ({w = 560, labels, open = 0}) => {
	const h = w * 1.45;
	const dh = (h - 40) / 3;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h}>
				<rect x={4} y={4} width={w - 8} height={h - 8} rx={10} fill="#8C949B" stroke={INK} strokeWidth={LW} />
				{labels.map((_, i) => (
					<g key={i}>
						<rect x={24} y={20 + i * dh} width={w - 48} height={dh - 14} rx={8} fill="#AEB6BD" stroke={INK} strokeWidth={6} />
						<rect x={w / 2 - 50} y={20 + i * dh + dh * 0.62} width={100} height={22} rx={10} fill="#5A5F66" stroke={INK} strokeWidth={5} />
					</g>
				))}
			</Svg>
			{labels.map((l, i) => (
				<div key={l} style={{position: 'absolute', left: w / 2 - w * 0.3, top: 20 + i * dh + dh * 0.14, width: w * 0.6, height: dh * 0.36, background: '#FFFDF3', border: `5px solid ${INK}`, borderRadius: 6, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: dh * 0.24, color: INK}}>{l}</div>
			))}
			{open > 0 && (
				// open drawer drawn in front, shifted down-left as if pulled towards the viewer
				<div style={{position: 'absolute', left: 24 - open * 0.35, top: 20 - open * 0.05 + open * 0.25, width: w - 48 + open * 0.7, height: dh - 14 + open * 0.2}}>
					<Svg w={w - 48 + open * 0.7} h={dh - 14 + open * 0.2}>
						<rect x={0} y={0} width={w - 48 + open * 0.7} height={dh - 14 + open * 0.2} rx={8} fill="#C2C8CC" stroke={INK} strokeWidth={6} />
						<path d={`M14,10 l30,-50 l40,10 l-10,40 Z M120,10 l20,-60 l50,14 l-14,46 Z M240,10 l40,-44 l40,24 l-20,20 Z`} fill="#FFFDF3" stroke={INK} strokeWidth={5} />
						<rect x={(w - 48 + open * 0.7) / 2 - 60} y={(dh - 14 + open * 0.2) * 0.6} width={120} height={26} rx={12} fill="#5A5F66" stroke={INK} strokeWidth={5} />
					</Svg>
					<div style={{position: 'absolute', left: '50%', top: '14%', transform: 'translateX(-50%)', padding: '6px 26px', background: '#FFFDF3', border: `5px solid ${INK}`, borderRadius: 6, fontFamily: HAND, fontSize: dh * 0.26, color: INK, whiteSpace: 'nowrap'}}>{labels[0]}</div>
				</div>
			)}
		</div>
	);
};
const FlyPaper: React.FC<{w?: number; kind: string}> = ({w = 170, kind}) => (
	<div style={{width: w, height: w * 1.25, background: '#FFFDF3', border: `6px solid ${INK}`, borderRadius: 6, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		{icon(kind, w * 0.6)}
	</div>
);
// tally marks (groups of 5)
const Tally: React.FC<{n?: number; s?: number; extra?: number}> = ({n = 4, s = 1, extra = 0}) => (
	<Svg w={(n * 110 + extra * 18 + 20) * s} h={90 * s} vb={`0 0 ${n * 110 + extra * 18 + 20} 90`}>
		{Array.from({length: n}, (_, g) => (
			<g key={g} transform={`translate(${g * 110} 0)`}>
				{[10, 26, 42, 58].map((x) => <path key={x} d={`M${x},10 L${x},80`} stroke={INK} strokeWidth={7} />)}
				<path d="M0,64 L74,22" stroke={INK} strokeWidth={7} />
			</g>
		))}
		{Array.from({length: extra}, (_, i) => <path key={i} d={`M${n * 110 + 10 + i * 16},10 L${n * 110 + 10 + i * 16},80`} stroke={RRED} strokeWidth={7} />)}
	</Svg>
);
// simple screen-space timeline: line + dots + labels (above/below)
type Dot = {x: number; c: string; label?: string; up?: boolean; anchor?: 'l' | 'c'};
const MiniLine: React.FC<{x0: number; x1: number; y: number; dots: Dot[]; size?: number; r?: number}> = ({x0, x1, y, dots, size = 44, r = 20}) => (
	<>
		<FullSvg>
			<line x1={x0} y1={y} x2={x1 - 20} y2={y} stroke={INK} strokeWidth={12} />
			<path d={`M${x1},${y} l-34,-20 l0,40 Z`} fill={INK} />
			{dots.map((d, i) => <circle key={i} cx={d.x} cy={y} r={r} fill={d.c} stroke={INK} strokeWidth={6} />)}
		</FullSvg>
		{dots.filter((d) => d.label).map((d, i) => (
			<div key={i} style={{position: 'absolute', left: d.x, top: d.up ? y - r - 14 : y + r + 14, transform: `translate(${d.anchor === 'l' ? '-20%' : '-50%'},${d.up ? '-100%' : '0'})`, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap', lineHeight: 1}}>{d.label}</div>
		))}
	</>
);
const Panel: React.FC<{x: number; w: number; children?: React.ReactNode}> = ({x, w, children}) => (
	<div style={{position: 'absolute', left: x, top: 60, width: w, height: 960, background: '#FFFDF3', border: `10px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box', overflow: 'hidden'}}>{children}</div>
);
// rubber band between two points; sag = bulge of each strand
const Band: React.FC<{x0: number; y0: number; x1: number; y1: number; gap?: number; wob?: number; color?: string; w?: number}> = ({x0, y0, x1, y1, gap = 40, wob = 0, color = '#D9583F', w = 22}) => {
	const mx = (x0 + x1) / 2;
	const my = (y0 + y1) / 2;
	const top = `M${x0},${y0 - gap / 2} Q${mx},${my - gap / 2 - wob} ${x1},${y1 - gap / 2}`;
	const bot = `M${x0},${y0 + gap / 2} Q${mx},${my + gap / 2 + wob} ${x1},${y1 + gap / 2}`;
	return (
		<FullSvg>
			{[top, bot].map((d, i) => (
				<g key={i}>
					<path d={d} fill="none" stroke={INK} strokeWidth={w + 12} />
					<path d={d} fill="none" stroke={color} strokeWidth={w} />
				</g>
			))}
		</FullSvg>
	);
};
const Peg: React.FC<{h?: number}> = ({h = 120}) => (
	<Svg w={60} h={h}>
		<rect x={18} y={20} width={24} height={h - 20} rx={6} fill="#9AA3AA" stroke={INK} strokeWidth={6} />
		<ellipse cx={30} cy={20} rx={28} ry={14} fill="#C2C8CC" stroke={INK} strokeWidth={6} />
	</Svg>
);
const Rug: React.FC<{w?: number}> = ({w = 900}) => (
	<Svg w={w} h={w * 0.12} vb="0 0 900 108">
		<ellipse cx={450} cy={54} rx={440} ry={48} fill="#C98A4A" stroke={INK} strokeWidth={LW} />
		<ellipse cx={450} cy={54} rx={360} ry={32} fill="none" stroke="#8A5A34" strokeWidth={8} strokeDasharray="30 20" />
	</Svg>
);

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// "So why does this feel so wrong?"
	t01_1: () => {
		const f = useCurrentFrame();
		const rot = Math.sin(f / 6) * 6;
		return (
			<BG>
				<Pop at={0} x={960} y={300}><div style={big(200, GOLD)}>WHY?</div></Pop>
				<MiniLine x0={160} x1={1760} y={820} size={52} dots={[
					{x: 300, c: C_EGY, label: 'PYRAMIDS'},
					{x: 1100, c: C_ROM, label: 'CLEOPATRA'},
					{x: 1600, c: C_NOW, label: 'iPHONE'},
				]} />
				<Pop at={6} x={960} y={720} rot={rot}><div style={{fontFamily: BIG, fontSize: 300, color: RRED, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>?</div></Pop>
			</BG>
		);
	},
	// "Because your brain files everything before about a thousand years ago"
	t01_2: () => {
		const f = useCurrentFrame();
		const open = interpolate(f, [8, 20], [0, 1], clamp);
		return (
			<BG>
				<T text="1000+ YEARS AGO" y={120} size={110} />
				<Base x={900} y={1080}><Table w={1100} h={210} /></Base>
				<Base x={860} y={880}><Brain w={960} open={open} /></Base>
			</BG>
		);
	},
	// "into one blurry bucket labelled ancient."
	t01_3: () => {
		const f = useCurrentFrame();
		const wob = Math.sin(f / 5) * 2;
		return (
			<BG>
				<Base x={960} y={1100}><Bucket w={1000} part="back" /></Base>
				<div style={{position: 'absolute', inset: 0, filter: 'blur(5px)'}}>
					<Base x={720} y={560} rot={-14 + wob}><Pyramid w={460} old /></Base>
					<Base x={1230} y={560} rot={12 - wob}><Mammoth w={440} /></Base>
					<Base x={980} y={520} rot={8}><Sword h={420} /></Base>
				</div>
				<Base x={960} y={1100}><Bucket w={1000} part="front" label="ANCIENT" /></Base>
			</BG>
		);
	},
	// KROG: "Krog bucket."
	t02_1: () => {
		const h = 600;
		const [hx, hy] = kp(960, 1040, h, 352, 150);
		return (
			<BG>
				<Base x={360} y={1040}><Pyramid w={520} old /></Base>
				<Base x={1560} y={1040}><Mammoth w={380} /></Base>
				<WideK x={960} h={h} talk p={{right: 'hang', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
				<Base x={hx} y={hy} rot={8}><BucketHat w={230} /></Base>
			</BG>
		);
	},
	// KROG: "Krog put everything in bucket."
	t02_2: () => {
		const f = useCurrentFrame();
		const [px, py] = kp(620, 1110, 860, 620, 334);
		const bx = 1420;
		const sink = interpolate(f, [0, 12], [-40, 0], clamp);
		return (
			<BG>
				<Base x={bx} y={1070}><Bucket w={560} part="back" /></Base>
				<Base x={bx - 90} y={780} rot={-12}><Pyramid w={300} /></Base>
				<Base x={bx + 110} y={800 + sink} rot={14}><Mammoth w={320} /></Base>
				<Base x={bx} y={1070}><Bucket w={560} part="front" label="ANCIENT" /></Base>
				<MedK x={620} talk p={{right: 'shrug', left: 'hang', mouth: 'smirk', eyes: 'side', brow: 'normal'}} />
				<Base x={px + 10} y={py - 8} rot={20}><Phone w={110} /></Base>
			</BG>
		);
	},
	// "Egypt, mammoths, Romans, knights, all in the bucket."
	t03_1: () => {
		const tags: [string, string, number, number][] = [
			['EGYPT', C_EGY, -34, 0],
			['MAMMOTHS', C_MAM, -12, 8],
			['ROMANS', C_ROM, 10, 16],
			['KNIGHTS', C_KNI, 32, 24],
		];
		const bx = 470;
		return (
			<BG>
				<T text="ONE BUCKET" y={110} size={120} />
				<MiniLine x0={120} x1={1800} y={900} size={56} dots={[{x: 1660, c: C_NOW, label: 'NOW', up: false}]} />
				<Base x={bx} y={900}><Bucket w={420} part="back" /></Base>
				{tags.map(([l, c, rot, at]) => (
					<Pop key={l} at={at} x={bx} y={860}><FlagPin label={l} color={c} rot={rot} len={330} size={48} /></Pop>
				))}
				<Base x={bx} y={900}><Bucket w={420} part="front" label="ANCIENT" /></Base>
				<Word text="empty?" x={1140} y={820} size={60} color="#9A8F70" />
			</BG>
		);
	},
	// "Inside it, everything feels equally far away."
	t03_2: () => {
		const f = useCurrentFrame();
		const pins: [string, string][] = [['EGYPT', C_EGY], ['MAMMOTHS', C_MAM], ['ROMANS', C_ROM], ['KNIGHTS', C_KNI]];
		const ph = 150 * 1.35;
		return (
			<BG>
				<T text="SAME PLACE?" y={110} size={120} />
				<FullSvg>
					<line x1={200} y1={980} x2={1700} y2={980} stroke={INK} strokeWidth={12} />
					<path d="M1740,980 l-40,-22 l0,44 Z" fill={INK} />
				</FullSvg>
				{pins.map(([l, c], i) => {
					const yb = 985 - i * (ph - 52);
					const drop = interpolate(f, [i * 5, i * 5 + 7], [-500, 0], clamp);
					if (f < i * 5) return null;
					return (
						<React.Fragment key={l}>
							<Base x={820} y={yb + drop}><MapPin color={c} w={150} /></Base>
							<div style={{position: 'absolute', left: i % 2 ? 920 : 720, top: yb + drop - ph * 0.72, transform: `translate(${i % 2 ? '0' : '-100%'},-50%)`, fontFamily: HAND, fontSize: 64, color: INK, whiteSpace: 'nowrap'}}>{l}</div>
						</React.Fragment>
					);
				})}
				<Pop at={22} x={1300} y={520}><Sym kind="qq" s={1.3} /></Pop>
			</BG>
		);
	},
	// "In real life, the gaps are enormous. That is the trick."
	t03_3: () => {
		const f = useCurrentFrame();
		const g = interpolate(f, [4, 16], [0, 1], clamp);
		const R0 = 1010;
		const span = 820 * g;
		const X = (p: number) => R0 + 30 + p * (span - 40);
		return (
			<BG>
				<Panel x={30} w={900}>
					<Word text="FEELS" x={450} y={110} size={110} big color={GOLD} />
				</Panel>
				<Panel x={990} w={900}>
					<Word text="REALLY" x={450} y={110} size={110} big color={C_NOW} />
				</Panel>
				<MiniLine x0={90} x1={880} y={560} size={50} dots={[
					{x: 300, c: C_EGY}, {x: 318, c: C_MAM}, {x: 336, c: C_ROM}, {x: 354, c: C_KNI, label: 'ALL OLD', up: false},
					{x: 800, c: C_NOW, label: 'NOW', up: false},
				]} />
				<MiniLine x0={1020} x1={1860} y={560} size={44} dots={[
					{x: X(0), c: C_EGY, label: 'PYRAMID', up: true, anchor: 'l'},
					{x: X(0.205), c: C_MAM, label: 'MAMMOTH', up: false},
					{x: X(0.556), c: C_ROM, label: 'CLEO', up: true},
					{x: X(0.8), c: C_KNI, label: 'KNIGHT', up: false},
					{x: X(1), c: C_NOW, label: 'NOW', up: true},
				]} />
				{g >= 1 && (
					<>
						<FullSvg>
							<path d={`M${X(0.21) + 10},760 H${X(0.55) - 10} M${X(0.21) + 30},740 l-20,20 l20,20 M${X(0.55) - 30},740 l20,20 l-20,20`} fill="none" stroke={RRED} strokeWidth={8} />
						</FullSvg>
						<Word text="HUGE GAP" x={(X(0.21) + X(0.55)) / 2} y={830} size={56} color={RRED} />
					</>
				)}
			</BG>
		);
	},
	// "Even the Romans did it. Roman visitors toured Egypt"
	t04_1: () => {
		const th = 440;
		const [cx, cy] = rp(380, 1040, th, 205, 190);
		return (
			<BG>
				<Base x={1340} y={1000}><Pyramid w={1000} old /></Base>
				<Base x={520} y={1000}><Pyramid w={560} old /></Base>
				<Base x={380} y={1040}><Roman kind="traveller" h={th} arm="out" mouth="smile" /></Base>
				<At x={cx + 30} y={cy - 10}><Camera w={120} /></At>
				<WideK x={960} h={600} talk p={{right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal', costume: 'toga'}} />
				<Base x={1520} y={1040}><Roman kind="traveller" h={th} arm="up" mouth="o" eyes="wide" /></Base>
				<Base x={1720} y={1040}><Roman kind="senator" h={400} mouth="smile" /></Base>
			</BG>
		);
	},
	// "and scratched their names into monuments."
	t04_2: () => {
		const f = useCurrentFrame();
		const n = Math.floor(interpolate(f, [0, 36], [0, 15], clamp));
		return (
			<BG>
				<div style={{position: 'absolute', left: -20, top: -20}}><Wall w={1960} h={1120} /></div>
				<Carved text={'MARCUS\nWAS HERE'} x={960} y={500} size={220} rot={-4} n={n} />
				<Carved text="LVCIVS" x={300} y={900} size={90} rot={6} />
				<Carved text="IIII" x={1660} y={170} size={90} rot={-8} />
			</BG>
		);
	},
	// "To them, the pyramids were ancient history, and tourist stops."
	t04_3: () => {
		const W = 1700;
		const k = W / 1500;
		const left = 960 - W / 2;
		const top = 620 - 204 * k;
		const lineY = top + 200 * k;
		const X = (p: number) => left + (60 + p * 1380) * k;
		return (
			<BG>
				<T text="ANCIENT TO THEM TOO" y={130} size={110} />
				<At x={960} y={620}>
					<Timeline w={W} size={46} pins={[
						{x: 0, label: 'PYRAMID', color: C_EGY},
						{x: 0.58, label: 'ROMAN TOURIST', color: C_ROM},
						{x: 1, label: 'NOW', color: C_NOW},
					]} gaps={[
						{a: 0, b: 1, label: '~2,600 YEARS', up: false, color: RRED},
						{a: 1, b: 2, label: '~1,900 YEARS', up: false},
					]} />
				</At>
				<Base x={X(0)} y={lineY - 30}><Pyramid w={300} old /></Base>
				<Base x={X(0.58)} y={lineY - 30}><Roman kind="traveller" h={250} arm="up" mouth="o" eyes="wide" /></Base>
				<Base x={X(1)} y={lineY - 30}><Phone w={90} /></Base>
			</BG>
		);
	},
	// KROG: "Krog also write name on wall. Krog write KROG."
	t05_1: () => {
		const f = useCurrentFrame();
		const n = f < 20 ? 0 : f < 60 ? 1 : f < 100 ? 2 : 3;
		const [fx, fy] = kp(600, 1110, 860, 550, 84);
		const scr = Math.floor(f / 3) % 2;
		return (
			<BG>
				<div style={{position: 'absolute', left: 860, top: 120}}><Wall w={1100} h={1000} /></div>
				<Carved text="MARCUS WAS HERE" x={1460} y={880} size={70} rot={-3} />
				<Carved text="KORG" x={1310} y={440} size={250} rot={-2} n={n} color={PAINT} />
				<MedK x={600} talk p={{right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'side', brow: 'normal', costume: 'toga'}} />
				<At x={fx + 6} y={fy - 40 + scr * 6} rot={scr * 8}>
					<Svg w={90} h={70} vb="0 0 90 70"><path d="M10,40 C6,14 40,2 64,10 C88,18 86,52 62,62 C36,70 12,62 10,40 Z" fill="#9C958A" stroke={INK} strokeWidth={6} /></Svg>
				</At>
				{f >= 20 && <At x={fx + 70} y={fy - 70 + scr * 10}><Svg w={60} h={40} vb="0 0 60 40"><circle cx={10} cy={30} r={5} fill="#9C958A" /><circle cx={30} cy={14} r={4} fill="#9C958A" /><circle cx={50} cy={28} r={5} fill="#9C958A" /></Svg></At>}
			</BG>
		);
	},
	// KROG: "Krog spell it wrong."
	t05_2: () => {
		const f = useCurrentFrame();
		const d = interpolate(f, [2, 40], [0, 1], clamp);
		const drips: [number, number, number][] = [[1010, 680, 120], [1160, 700, 70], [1300, 690, 150], [1470, 690, 90], [1580, 700, 60]];
		return (
			<BG>
				<div style={{position: 'absolute', left: 760, top: 200}}><Wall w={1060} h={840} /></div>
				<Carved text="MARCUS WAS HERE" x={1460} y={940} size={56} rot={-3} />
				<Carved text="KORG" x={1290} y={520} size={320} rot={-2} color={PAINT} />
				<FullSvg>
					{drips.map(([x, y, l], i) => (
						<g key={i}>
							<path d={`M${x},${y} V${y + l * d}`} stroke={PAINT} strokeWidth={14} />
							<circle cx={x} cy={y + l * d + 4} r={10} fill={PAINT} />
						</g>
					))}
				</FullSvg>
				<WideK x={420} h={600} talk p={{right: 'shrug', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised', costume: 'toga'}} />
				<Pop at={10} x={560} y={330}><Sym kind="sweat" s={0.5} /></Pop>
			</BG>
		);
	},
	// "One bonus."
	t06_1: () => (
		<BG>
			<Pop at={0} x={960} y={250}><div style={big(170, GOLD)}>BONUS</div></Pop>
			<Pop at={3} x={960} y={960} wiggle={0}><GiftBox w={560} /></Pop>
		</BG>
	),
	// "The fax machine was patented in eighteen forty three,"
	t06_2: () => {
		const h = 760;
		const mx = 620;
		const [hx, hy] = rp(mx, 1050, h, 205, 190);
		const [tx, ty] = rp(mx, 1050, h, 100, 66);
		const [mux, muy] = rp(mx, 1050, h, 100, 142);
		return (
			<BG>
				<Pop at={0} x={1380} y={280}><div style={big(170, GOLD)}>1843</div></Pop>
				<Base x={mx} y={1050}><Roman kind="politician" h={h} arm="out" mouth="smile" /></Base>
				<Base x={tx} y={ty}><TopHat w={250} /></Base>
				<At x={mux} y={muy}><Mustache w={120} /></At>
				<Base x={hx + 30} y={hy + 40} rot={6}><Doc w={170} title="PATENT" /></Base>
				<Base x={1380} y={1050}><Table w={620} h={300} /></Base>
				<Base x={1380} y={756}><Fax w={440} /></Base>
			</BG>
		);
	},
	// "long before the American Civil War."
	t06_3: () => (
		<BG>
			<Panel x={30} w={900}>
				<Word text="FAX" x={450} y={110} size={90} />
				<div style={{position: 'absolute', left: 0, top: 690, width: 900, height: 10, background: INK}} />
				<Base x={450} y={690}><Fax w={420} /></Base>
				<Word text="1843" x={450} y={820} size={130} big color={GOLD} />
			</Panel>
			<Panel x={990} w={900}>
				<Word text="CIVIL WAR" x={450} y={110} size={90} />
				<div style={{position: 'absolute', left: 0, top: 690, width: 900, height: 10, background: INK}} />
				<Base x={450} y={694}><Cannon w={460} /></Base>
				<Word text="1861" x={450} y={820} size={130} big color="#9AA3AA" />
			</Panel>
			<Pop at={8} x={960} y={600}><div style={{...big(120, RRED), background: '#FFFDF3', border: `8px solid ${INK}`, borderRadius: 60, padding: '10px 30px'}}>{'<'}</div></Pop>
		</BG>
	),
	// "Somehow, offices still use it."
	t06_4: () => {
		const f = useCurrentFrame();
		const sp = Math.sin(f / 7) * 14;
		return (
			<BG>
				<At x={1640} y={340}><div style={{position: 'relative'}}><div style={{position: 'absolute', left: '50%', top: -24, width: 20, height: 20, borderRadius: 10, background: '#5A5F66', border: `5px solid ${INK}`, transform: 'translateX(-50%)'}} /><CalendarPage w={230} text="2026" /></div></At>
				<Base x={1180} y={1040}><Desk w={800} h={300} /></Base>
				<Base x={1180} y={746}><Fax w={380} /></Base>
				<At x={1060} y={600}><Cobweb s={0.9} /></At>
				<At x={1330} y={620}><Cobweb s={0.8} flip /></At>
				<At x={1300} y={690 + sp}><Spider s={1} /></At>
				<Base x={540} y={1040}><Roman kind="modern" h={600} mouth="flat" eyes="wide" /></Base>
				<Pop at={10} x={700} y={420}><Sym kind="dots" s={0.8} /></Pop>
			</BG>
		);
	},
	// "Time is not a line you walk along."
	t07_1: () => (
		<BG>
			<T text="NOT A LINE" y={140} size={130} />
			<FullSvg>
				<line x1={140} y1={800} x2={1740} y2={800} stroke={INK} strokeWidth={14} />
				<path d="M1790,800 l-50,-28 l0,56 Z" fill={INK} />
			</FullSvg>
			<Base x={900} y={800}><Roman kind="modern" h={380} run mouth="smile" /></Base>
			<Pop at={8} x={900} y={880} origin="50% 50%"><RedX w={480} h={480} /></Pop>
		</BG>
	),
	// "It is a rubber band,"
	t07_2: () => {
		const f = useCurrentFrame();
		const wob = Math.sin(f * 1.3) * 40 * Math.exp(-f / 25);
		return (
			<BG>
				<T text="RUBBER BAND" y={130} size={120} />
				<div style={{position: 'absolute', left: -20, top: 520, width: 1960, height: 200, background: '#B5773E', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
				<Band x0={190} y0={560} x1={1730} y1={560} gap={60} wob={wob} w={26} />
				<Base x={190} y={640}><Peg h={140} /></Base>
				<Base x={1730} y={640}><Peg h={140} /></Base>
				<FullSvg>
					{([[500, C_EGY], [760, C_MAM], [1120, C_ROM], [1460, C_KNI]] as const).map(([x, c], i) => {
						const t = (x - 190) / 1540;
						const y = 530 - 4 * t * (1 - t) * wob;
						return <circle key={i} cx={x} cy={y} r={24} fill={c} stroke={INK} strokeWidth={6} />;
					})}
				</FullSvg>
			</BG>
		);
	},
	// "and your brain stretched it wrong."
	t07_3: () => {
		const f = useCurrentFrame();
		const kx = 520;
		const [fx, fy] = kp(kx, 1110, 860, 550, 84);
		const snap = 34;
		const px = 1700;
		const py = 420;
		const pull = interpolate(f, [0, snap], [0, 1], clamp);
		return (
			<BG>
				<FullSvg>
					<rect x={px - 22} y={py} width={44} height={700} fill={WOOD} stroke={INK} strokeWidth={8} />
				</FullSvg>
				{f < snap ? (
					<Band x0={fx + 10} y0={fy} x1={px} y1={py + 20} gap={30 - 18 * pull} w={16 - 6 * pull} />
				) : (
					<FullSvg>
						<path d={`M${px},${py + 10} C${px - 80},${py - 60} ${px - 160},${py + 80} ${px - 220},${py + 10} C${px - 260},${py - 40} ${px - 300},${py + 40} ${px - 320},${py}`} fill="none" stroke={INK} strokeWidth={22} />
						<path d={`M${px},${py + 10} C${px - 80},${py - 60} ${px - 160},${py + 80} ${px - 220},${py + 10} C${px - 260},${py - 40} ${px - 300},${py + 40} ${px - 320},${py}`} fill="none" stroke="#D9583F" strokeWidth={12} />
						<path d={`M${fx + 10},${fy} C${fx + 80},${fy + 60} ${fx + 140},${fy - 60} ${fx + 220},${fy + 20} C${fx + 260},${fy + 50} ${fx + 290},${fy - 10} ${fx + 320},${fy + 30}`} fill="none" stroke={INK} strokeWidth={22} />
						<path d={`M${fx + 10},${fy} C${fx + 80},${fy + 60} ${fx + 140},${fy - 60} ${fx + 220},${fy + 20} C${fx + 260},${fy + 50} ${fx + 290},${fy - 10} ${fx + 320},${fy + 30}`} fill="none" stroke="#D9583F" strokeWidth={12} />
					</FullSvg>
				)}
				<At x={px} y={py + 10}><Peg h={60} /></At>
				<MedK x={kx} p={{right: 'fistUp', left: 'hang', mouth: f < snap ? 'smirk' : 'o', eyes: f < snap ? 'side' : 'wide', brow: f < snap ? 'normal' : 'raised'}} />
				{f < snap && <Pop at={10} x={fx - 90} y={fy - 30}><Sym kind="sweat" s={0.45} /></Pop>}
				{f >= snap && <Pop at={snap} x={(fx + px) / 2 + 40} y={fy + 200}><Boom text="SNAP" s={0.9} /></Pop>}
			</BG>
		);
	},
	// "Report card."
	r01_1: () => (
		<BG>
			<Pop at={0} x={960} y={1010} origin="50% 50%"><ReportCard w={1300} size={68} /></Pop>
		</BG>
	),
	// "One: Cleopatra lived closer to the iPhone than to the pyramids."
	r01_2: () => (
		<BG>
			<Base x={380} y={672}><Pyramid w={520} /></Base>
			<Base x={1230} y={672}><Roman kind="cleopatra" h={420} mouth="smile" /></Base>
			<Base x={1520} y={672}><Phone w={150} /></Base>
			<At x={960} y={820}><Row text="1. CLEOPATRA" at={14} /></At>
		</BG>
	),
	// "Two: mammoths were still alive after the Great Pyramid was built."
	r01_3: () => (
		<BG>
			<Base x={1350} y={752}><Pyramid w={640} /></Base>
			<Base x={600} y={752}><Mammoth w={760} /></Base>
			<At x={960} y={900}><Row text="2. MAMMOTHS" at={16} /></At>
		</BG>
	),
	// "Three: Oxford is older than the Aztec Empire."
	r01_4: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<At x={620} y={540}><ReportCard w={1100} size={60} hi={2} grades={['check', 'check', f >= 10 ? 'check' : undefined]} /></At>
				<FullSvg>
					<line x1={1240} y1={760} x2={1890} y2={760} stroke={INK} strokeWidth={10} />
				</FullSvg>
				<Base x={1400} y={760}><Oxford w={280} /></Base>
				<Base x={1740} y={760}><AztecTemple w={270} /></Base>
				<Word text="1096" x={1400} y={820} size={60} />
				<Word text="1428" x={1740} y={820} size={60} />
				<Word text=">" x={1572} y={640} size={110} big color={GOLD} />
			</BG>
		);
	},
	// KROG: "Krog give all A."
	r02_1: () => {
		const [lx, ly] = kp(520, 1110, 860, 112, 540);
		return (
			<BG>
				<Base x={1380} y={1060}><Easel w={720} h={900} /></Base>
				<Base x={1380} y={760}><ReportCard w={760} size={46} icons={false} grades={['A', 'A', 'A', 'A', 'A']} title="GRADES" /></Base>
				<MedK x={520} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
				<At x={lx} y={ly + 20} rot={-70}><Pencil len={260} /></At>
			</BG>
		);
	},
	// KROG: "Krog give self A plus."
	r02_2: () => {
		const f = useCurrentFrame();
		const kx = 820;
		const [fx, fy] = kp(kx, 1560, 1500, 550, 70);
		const [ax, ay] = kp(kx, 1560, 1500, 345, 128);
		const tipX = ax + 130;
		const tipY = ay + 10;
		const len = Math.hypot(fx - tipX, fy - tipY);
		const ang = (Math.atan2(fy - tipY, fx - tipX) * 180) / Math.PI;
		return (
			<BG>
				<CloseK x={kx} p={{right: 'fistUp', left: 'hang', mouth: 'smirk', eyes: 'closed', brow: 'normal'}} />
				<div style={{position: 'absolute', left: ax - 20, top: ay, transform: 'translate(-50%,-50%) rotate(-6deg)', fontFamily: BIG, fontSize: 120, color: RRED, lineHeight: 1}}>
					{f >= 2 ? 'A' : ''}{f >= 14 ? '+' : ''}
				</div>
				<div style={{position: 'absolute', left: tipX, top: tipY - 25, transform: `rotate(${ang}deg)`, transformOrigin: '0 25px'}}><Pencil len={len + 30} /></div>
				<Pop at={18} x={1500} y={700}><Sym kind="stars" s={1.2} /></Pop>
			</BG>
		);
	},
	// "Four: T rex lived closer to you than to Stegosaurus."
	r03_1: () => (
		<BG>
			<Base x={330} y={672}><Stego w={420} /></Base>
			<Base x={1080} y={672}><TRex w={400} mouth="closed" /></Base>
			<Base x={1560} y={672}><Roman kind="modern" h={280} mouth="smile" /></Base>
			<Word text="YOU" x={1700} y={330} size={64} />
			<FullSvg>
				<path d="M450,250 H950 M470,230 l-20,20 l20,20 M930,230 l20,20 l-20,20" fill="none" stroke={RRED} strokeWidth={8} />
				<path d="M1210,250 H1490 M1230,230 l-20,20 l20,20 M1470,230 l20,20 l-20,20" fill="none" stroke={C_KNI} strokeWidth={8} />
			</FullSvg>
			<Word text="~80M YEARS" x={700} y={195} size={54} color={RRED} />
			<Word text="66M" x={1350} y={195} size={54} color={C_KNI} />
			<At x={960} y={820}><Row text="4. T REX" at={14} /></At>
		</BG>
	),
	// "Five: sharks are older than trees."
	r03_2: () => {
		const f = useCurrentFrame();
		const sw = Math.sin(f / 8) * 10;
		return (
			<BG>
				<At x={960} y={190}><div style={{transform: 'scale(0.72)'}}><Row text="5. SHARKS" at={10} /></div></At>
				<FullSvg>
					<path d="M0,760 Q60,730 120,760 T240,760 T360,760 T480,760 T600,760 T720,760 T840,760 T960,760 L960,1090 L0,1090 Z" fill="#7FB8D8" stroke={INK} strokeWidth={8} />
					<line x1={960} y1={1000} x2={1930} y2={1000} stroke={INK} strokeWidth={10} />
				</FullSvg>
				<At x={470 + sw} y={900}><Shark w={500} /></At>
				<Base x={1440} y={1000}><Tree w={330} /></Base>
				<Word text="450M YEARS" x={470} y={660} size={64} color={C_KNI} />
				<Word text="385M YEARS" x={1440} y={460} size={64} color={C_NOW} />
				<Word text=">" x={960} y={700} size={120} big color={GOLD} />
			</BG>
		);
	},
	// "Final grade for your sense of time: needs improvement."
	r03_3: () => {
		const f = useCurrentFrame();
		const p = interpolate(f, [6, 50], [0, 1], clamp);
		const W = 1300;
		return (
			<BG>
				<At x={960} y={560} rot={-1.5}>
					<div style={{width: 1600, height: 760, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 24, boxSizing: 'border-box', position: 'relative'}}>
						<div style={{position: 'absolute', left: 70, top: 40, fontFamily: HAND, fontSize: 96, color: INK}}>FINAL GRADE:</div>
						<div style={{position: 'absolute', left: 70, top: 170, fontFamily: HAND, fontSize: 80, color: '#6A6A6A'}}>your sense of time</div>
						<div style={{position: 'absolute', left: 70, right: 70, top: 300, height: 6, background: '#D8D0B8'}} />
						<div style={{position: 'absolute', left: 120, top: 380, width: W * p, overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: HAND, fontSize: 150, color: RRED, lineHeight: 1.2}}>NEEDS IMPROVEMENT</div>
						<div style={{position: 'absolute', left: 120 + W * p - 10, top: 470, transform: 'rotate(-40deg)', transformOrigin: '0 25px'}}><RedPen len={340} /></div>
					</div>
				</At>
			</BG>
		);
	},
	// KROG: "Krog fail."
	r04_1: () => {
		const kx = 560;
		const [hx, hy] = kp(kx, 1560, 1500, 440, 120);
		return (
			<BG>
				<div style={{position: 'absolute', left: 1120, top: 140, width: 720, height: 1000, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 20, boxSizing: 'border-box', transform: 'rotate(3deg)'}}>
					<div style={{position: 'absolute', left: 50, top: 40, fontFamily: HAND, fontSize: 70, color: INK}}>KROG</div>
					<div style={{position: 'absolute', left: 160, top: 160, width: 420, height: 420, borderRadius: 210, border: `16px solid ${RRED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 380, color: RRED, lineHeight: 1, paddingTop: 30, boxSizing: 'border-box'}}>F</div>
				</div>
				<CloseK x={kx} p={{right: 'hang', left: 'hang', mouth: 'frown', eyes: 'closed', brow: 'worried'}} />
				<Pop at={6} x={hx + 40} y={hy}><Sym kind="sweat" s={0.6} /></Pop>
			</BG>
		);
	},
	// KROG: "Krog okay with fail."
	r04_2: () => (
		<BG>
			<Base x={1260} y={1040}><Easel w={640} h={820} /></Base>
			<Base x={1260} y={770}>
				<div style={{width: 560, height: 560, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 400, height: 400, borderRadius: 200, border: `14px solid ${RRED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 340, color: RRED, paddingTop: 26, boxSizing: 'border-box', lineHeight: 1}}>F</div>
				</div>
			</Base>
			<WideK x={620} h={640} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
		</BG>
	),
	// "If your brain just reorganized itself, subscribe."
	o01_1: () => {
		const f = useCurrentFrame();
		const cx = interpolate(f, [6, 22], [1700, 1180], clamp);
		const cy = interpolate(f, [6, 22], [900, 640], clamp);
		const press = f >= 24 && f < 30 ? 0.94 : 1;
		const ring = f >= 30 ? Math.sin(f * 1.4) * 14 * Math.exp(-(f - 30) / 20) : 0;
		return (
			<BG>
				<At x={860} y={540}><div style={{transform: `scale(${press})`}}><SubButton w={920} /></div></At>
				<At x={1540} y={540} rot={ring}><Bell s={1.3} /></At>
				<At x={cx} y={cy}><Cursor s={1.2} /></At>
			</BG>
		);
	},
	// "Next time, more history that your teacher filed in the wrong drawer. Thanks for watching."
	o01_2: () => {
		const f = useCurrentFrame();
		const kinds = ['phone', 'pyr', 'mam', 'ox', 'trex', 'shark'];
		return (
			<BG>
				<T text="WRONG DRAWER" y={110} size={120} />
				<Base x={700} y={1060}><Cabinet w={560} labels={['ANCIENT', 'MEDIEVAL', 'MODERN']} open={140} /></Base>
				{kinds.map((k, i) => {
					const t = ((f + i * 24) % 90) / 90;
					const x = 760 + t * 1000 + i * 20;
					const y = 400 - Math.sin(t * Math.PI) * 180 + t * 260 - (i % 2) * 40;
					return (
						<At key={k} x={x} y={y} rot={t * 300 + i * 40}>
							<div style={{opacity: t < 0.08 ? t / 0.08 : 1}}><FlyPaper w={150} kind={k} /></div>
						</At>
					);
				})}
			</BG>
		);
	},
	// KROG: "Krog go lie down."
	o02_1: () => (
		<BG>
			<FullSvg>
				<line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={10} />
				<line x1={0} y1={90} x2={1920} y2={90} stroke={INK} strokeWidth={10} />
			</FullSvg>
			<At x={1500} y={160}><Tally n={3} s={0.6} /></At>
			<Base x={960} y={1010}><Rug w={1100} /></Base>
			<LyingK cx={960} floor={985} h={620} p={{right: 'hang', left: 'hang', mouth: 'flat', eyes: 'closed', brow: 'normal'}} />
		</BG>
	),
	// KROG: "Krog count ceiling."
	o02_2: () => (
		<BG>
			<FullSvg>
				<line x1={0} y1={40} x2={1920} y2={40} stroke={INK} strokeWidth={12} />
			</FullSvg>
			<At x={1000} y={140}><Tally n={4} s={1.1} extra={2} /></At>
			<LyingK cx={960} floor={1090} h={900} p={{right: 'point', left: 'hang', mouth: 'flat', eyes: 'side', brow: 'normal'}} />
		</BG>
	),
	// KROG: "Stay Krog."
	o02_3: () => (
		<BG>
			<CloseK x={1200} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
			<Word text={'STAY\nKROG'} x={440} y={420} size={200} big color={GOLD} />
		</BG>
	),
};
export const _unusedC = [Label, Stamp];
