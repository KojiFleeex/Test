import React from 'react';
// Shared "Time is fake" props. Flat, ink outline, sized by width w, bottom-aligned.
import {INK} from '../kit';

export const SAND = '#E8C987';
export const STONE = '#D9B56A';
export const GOLD = '#E8B923';
export const BLUE = '#2F5FA8';
export const GREEN = '#4E8A55';
export const RED = '#C8202A';

const Svg: React.FC<{w: number; vb: [number, number]; flip?: boolean; children: React.ReactNode}> = ({w, vb, flip, children}) => (
	<svg width={w} height={(w * vb[1]) / vb[0]} viewBox={`0 0 ${vb[0]} ${vb[1]}`} style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// Great Pyramid. old = a few chipped blocks (it was already ancient)
export const Pyramid: React.FC<{w?: number; old?: boolean}> = ({w = 500, old}) => (
	<Svg w={w} vb={[500, 300]}>
		<path d="M10,292 L250,20 L490,292 Z" fill={STONE} stroke={INK} strokeWidth={8} />
		<path d="M250,20 L330,292 Z M250,20 L330,292" fill="none" stroke={INK} strokeWidth={5} />
		<path d="M250,20 L490,292 L330,292 Z" fill="#C49A50" stroke={INK} strokeWidth={6} />
		{[80, 140, 200, 250].map((y) => {
			const t = (y - 20) / 272;
			return <path key={y} d={`M${250 - 240 * t},${y} L${250 + 80 * t},${y}`} stroke="#B48A44" strokeWidth={4} />;
		})}
		{old && <path d="M120,190 l20,-8 l8,16 Z M300,120 l18,4 l-6,14 Z M180,250 l24,0 l-10,14 Z" fill="#A67C3A" stroke={INK} strokeWidth={4} />}
	</Svg>
);

// Sphinx, lying down, faces right
export const Sphinx: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} vb={[420, 220]}>
		<path d="M20,212 L30,150 C40,120 120,110 220,120 L300,128 L310,212 Z" fill={STONE} stroke={INK} strokeWidth={8} />
		<path d="M290,212 L400,212 L396,192 L300,190 Z" fill={STONE} stroke={INK} strokeWidth={7} />
		<path d="M250,150 L246,70 C246,30 330,30 330,70 L334,150 Z" fill={GOLD} stroke={INK} strokeWidth={7} />
		<path d="M262,80 C262,52 316,52 316,80 L318,132 C300,150 276,150 262,132 Z" fill={STONE} stroke={INK} strokeWidth={6} />
		<circle cx={280} cy={96} r={5} fill={INK} />
		<circle cx={302} cy={96} r={5} fill={INK} />
		<path d="M282,124 L300,124" stroke={INK} strokeWidth={5} />
	</Svg>
);

// Smartphone. glow = screen lit with an app grid
export const Phone: React.FC<{w?: number; glow?: boolean}> = ({w = 140, glow = true}) => (
	<Svg w={w} vb={[140, 260]}>
		<rect x={6} y={6} width={128} height={248} rx={22} fill="#2A2A33" stroke={INK} strokeWidth={7} />
		<rect x={16} y={26} width={108} height={200} rx={10} fill={glow ? '#7FC4E8' : '#3A3A44'} />
		{glow && [0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={26 + c * 32} y={40 + r * 34} width={24} height={24} rx={6} fill={['#F2C14E', '#E8505B', '#4E8A55'][(r + c) % 3]} />))}
		<circle cx={70} cy={240} r={8} fill="#55555F" />
	</Svg>
);

// Horizontal timeline bar with labelled pins. pins x in 0..1. gaps = bracket between two pin indices with a label.
export type Pin = {x: number; label: string; color?: string};
export const Timeline: React.FC<{w?: number; pins: Pin[]; gaps?: {a: number; b: number; label: string; up?: boolean; color?: string}[]; grow?: number; size?: number}> = ({w = 1500, pins, gaps = [], grow = 1, size = 44}) => {
	const W = 1500;
	const X = (x: number) => 60 + x * (W - 120);
	return (
		<Svg w={w} vb={[W, 360]}>
			<line x1={40} y1={200} x2={40 + (W - 80) * grow} y2={200} stroke={INK} strokeWidth={14} />
			<path d={`M${W - 40},200 l-30,-18 l0,36 Z`} fill={INK} opacity={grow >= 1 ? 1 : 0} />
			{pins.map((p, i) => (X(p.x) <= 40 + (W - 80) * grow + 1 ? (
				<g key={i}>
					<circle cx={X(p.x)} cy={200} r={20} fill={p.color ?? RED} stroke={INK} strokeWidth={6} />
					<text x={X(p.x)} y={262} textAnchor="middle" fontFamily="Permanent Marker, Comic Sans MS, sans-serif" fontSize={size} fill={INK}>{p.label}</text>
				</g>
			) : null))}
			{gaps.map((g, i) => {
				const a = X(pins[g.a].x), b = X(pins[g.b].x);
				const y = g.up === false ? 300 : 150;
				const d = g.up === false ? 1 : -1;
				return (
					<g key={i}>
						<path d={`M${a + 8},${y - 20 * d} L${a + 8},${y} L${b - 8},${y} L${b - 8},${y - 20 * d}`} fill="none" stroke={g.color ?? BLUE} strokeWidth={8} />
						<text x={(a + b) / 2} y={y + d * 22 + (d < 0 ? 0 : 26)} textAnchor="middle" fontFamily="Permanent Marker, Comic Sans MS, sans-serif" fontSize={size * 0.9} fill={g.color ?? BLUE}>{g.label}</text>
					</g>
				);
			})}
		</Svg>
	);
};

// Woolly mammoth, faces left
export const Mammoth: React.FC<{w?: number; flip?: boolean}> = ({w = 420, flip}) => (
	<Svg w={w} vb={[420, 340]} flip={flip}>
		{[150, 200, 300, 350].map((x) => <rect key={x} x={x - 24} y={220} width={48} height={110} rx={16} fill="#7A4A2A" stroke={INK} strokeWidth={7} />)}
		<path d="M130,230 C110,130 170,70 270,70 C370,70 410,150 400,230 C340,262 190,262 130,230 Z" fill="#8B5A2B" stroke={INK} strokeWidth={8} />
		<path d="M96,250 C60,250 40,300 70,320 C80,326 92,316 86,306" fill="none" stroke={INK} strokeWidth={34} />
		<path d="M96,250 C60,250 40,300 70,320 C80,326 92,316 86,306" fill="none" stroke="#8B5A2B" strokeWidth={20} />
		<path d="M150,90 C70,70 40,130 60,200 C70,240 110,260 150,240 Z" fill="#8B5A2B" stroke={INK} strokeWidth={8} />
		<path d="M110,230 C70,250 40,240 30,200" fill="none" stroke={INK} strokeWidth={22} />
		<path d="M110,230 C70,250 40,240 30,200" fill="none" stroke="#F3EBD3" strokeWidth={12} />
		<circle cx={100} cy={150} r={8} fill={INK} />
		<path d="M150,110 C180,140 180,190 150,220" fill="#7A4A2A" stroke={INK} strokeWidth={6} />
		{[200, 240, 280, 320, 360].map((x) => <path key={x} d={`M${x},244 l-6,20 M${x + 12},244 l4,20`} stroke="#5A3A1E" strokeWidth={5} />)}
	</Svg>
);

// T-rex, faces right
export const TRex: React.FC<{w?: number; flip?: boolean; mouth?: 'open' | 'closed'}> = ({w = 420, flip, mouth = 'open'}) => (
	<Svg w={w} vb={[420, 380]} flip={flip}>
		<path d="M150,260 L130,370 L170,370 L182,280 M230,260 L240,370 L280,370 L266,270" fill="#5E9A4E" stroke={INK} strokeWidth={8} />
		<path d="M20,230 C80,200 120,170 170,160 C220,150 260,170 280,200 C300,240 280,290 220,290 C160,290 100,260 20,230 Z" fill="#6FB05C" stroke={INK} strokeWidth={8} />
		<path d="M250,170 L270,60 C280,30 360,30 400,50 L404,110 C380,112 340,110 320,116 L300,180 Z" fill="#6FB05C" stroke={INK} strokeWidth={8} />
		{mouth === 'open' ? <path d="M320,116 L404,110 L396,150 L330,140 Z" fill="#B8332B" stroke={INK} strokeWidth={6} /> : <path d="M320,116 L404,110" stroke={INK} strokeWidth={6} />}
		<path d="M340,112 l6,12 l6,-12 M362,111 l6,12 l6,-12 M384,110 l6,12 l6,-12" fill="#FFFFFF" stroke={INK} strokeWidth={3} />
		<circle cx={330} cy={70} r={8} fill={INK} />
		<path d="M270,220 L296,232 L300,248" fill="none" stroke={INK} strokeWidth={16} />
		<path d="M270,220 L296,232 L300,248" fill="none" stroke="#6FB05C" strokeWidth={6} />
	</Svg>
);

// Stegosaurus, faces right
export const Stego: React.FC<{w?: number; flip?: boolean}> = ({w = 440, flip}) => (
	<Svg w={w} vb={[440, 300]} flip={flip}>
		{[110, 160, 270, 320].map((x) => <rect key={x} x={x - 20} y={210} width={40} height={84} rx={12} fill="#C9A13B" stroke={INK} strokeWidth={7} />)}
		{[90, 140, 190, 240, 290, 330].map((x, i) => <path key={x} d={`M${x - 26},${150 - (i === 2 || i === 3 ? 10 : 0)} L${x},${80 - (i === 2 || i === 3 ? 30 : i === 1 || i === 4 ? 12 : 0)} L${x + 26},${150 - (i === 2 || i === 3 ? 10 : 0)} Z`} fill="#D2683A" stroke={INK} strokeWidth={6} />)}
		<path d="M20,190 C60,150 140,120 230,120 C320,120 370,160 400,200 C380,240 300,250 220,250 C140,250 60,230 20,190 Z" fill="#E0B84A" stroke={INK} strokeWidth={8} />
		<path d="M380,180 C400,170 430,180 432,196 C426,210 400,212 390,208" fill="#E0B84A" stroke={INK} strokeWidth={7} />
		<circle cx={412} cy={190} r={5} fill={INK} />
		<path d="M24,190 l-18,-14 M30,198 l-22,4" stroke={INK} strokeWidth={7} />
	</Svg>
);

// Shark, faces right
export const Shark: React.FC<{w?: number; flip?: boolean}> = ({w = 460, flip}) => (
	<Svg w={w} vb={[460, 220]} flip={flip}>
		<path d="M40,110 L0,50 L20,110 L0,170 Z" fill="#7F93A8" stroke={INK} strokeWidth={7} />
		<path d="M30,110 C90,60 220,40 330,60 C390,70 440,96 452,112 C440,130 400,150 330,156 C220,170 90,156 30,110 Z" fill="#8FA6BC" stroke={INK} strokeWidth={8} />
		<path d="M200,52 L240,0 L270,56 Z" fill="#7F93A8" stroke={INK} strokeWidth={7} />
		<path d="M220,150 L200,200 L260,154 Z" fill="#7F93A8" stroke={INK} strokeWidth={6} />
		<path d="M120,128 C200,150 340,146 420,124" fill="none" stroke="#EAF0F4" strokeWidth={14} />
		<circle cx={390} cy={92} r={8} fill={INK} />
		<path d="M380,128 C400,136 420,132 434,124" fill="none" stroke={INK} strokeWidth={5} />
		{[320, 340, 300].map((x) => <path key={x} d={`M${x},88 l0,26`} stroke={INK} strokeWidth={4} />)}
	</Svg>
);

// Simple leafy tree
export const Tree: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} vb={[260, 360]}>
		<path d="M110,356 L118,220 L142,220 L150,356 Z" fill="#7A4A2A" stroke={INK} strokeWidth={7} />
		<path d="M130,20 C200,20 250,80 240,150 C236,220 170,250 130,240 C90,250 24,220 20,150 C10,80 60,20 130,20 Z" fill={GREEN} stroke={INK} strokeWidth={8} />
		<path d="M80,110 C90,90 110,90 120,100 M150,150 C160,130 180,130 190,140" fill="none" stroke="#3E6E44" strokeWidth={6} />
	</Svg>
);

// Oxford gothic college tower
export const Oxford: React.FC<{w?: number}> = ({w = 360}) => (
	<Svg w={w} vb={[360, 420]}>
		<rect x={20} y={230} width={320} height={184} fill="#E3CF9E" stroke={INK} strokeWidth={8} />
		<rect x={130} y={80} width={100} height={334} fill="#E3CF9E" stroke={INK} strokeWidth={8} />
		<path d="M130,80 L180,8 L230,80 Z" fill="#B9A274" stroke={INK} strokeWidth={7} />
		{[130, 160, 190, 220].map((x) => <rect key={x} x={x - 2} y={66} width={14} height={16} fill="#E3CF9E" stroke={INK} strokeWidth={4} />)}
		<circle cx={180} cy={140} r={26} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M180,140 L180,122 M180,140 L194,146" stroke={INK} strokeWidth={5} />
		{[50, 90, 250, 290].map((x) => <path key={x} d={`M${x},330 L${x},290 C${x},270 ${x + 24},270 ${x + 24},290 L${x + 24},330 Z`} fill="#5A7A9A" stroke={INK} strokeWidth={5} />)}
		<path d="M160,414 L160,350 C160,320 200,320 200,350 L200,414" fill="#6B4226" stroke={INK} strokeWidth={6} />
		{[20, 60, 100, 260, 300].map((x) => <rect key={x} x={x} y={214} width={22} height={18} fill="#E3CF9E" stroke={INK} strokeWidth={4} />)}
	</Svg>
);

// Aztec step temple (Templo Mayor style, twin shrines)
export const AztecTemple: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} vb={[420, 340]}>
		{[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 40} y={300 - i * 60} width={380 - i * 80} height={62} fill={i % 2 ? '#C9B48A' : '#D8C49A'} stroke={INK} strokeWidth={7} />)}
		<path d="M180,360 L180,60 L240,60 L240,360" fill="#B89E6E" stroke={INK} strokeWidth={6} transform="translate(0 -20)" />
		{[150, 250].map((x, i) => <g key={x}><rect x={x - 10} y={10} width={40} height={36} fill={i ? BLUE : RED} stroke={INK} strokeWidth={6} /><path d={`M${x - 14},12 L${x + 10},-10 L${x + 34},12 Z`} fill={i ? BLUE : RED} stroke={INK} strokeWidth={5} /></g>)}
	</Svg>
);

// Fax machine with a paper sliding out
export const Fax: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} vb={[300, 220]}>
		<rect x={70} y={10} width={140} height={90} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M90,36 H190 M90,56 H170 M90,76 H180" stroke="#9AA3AA" strokeWidth={6} />
		<path d="M20,100 L280,100 L290,210 L10,210 Z" fill="#D7D2C4" stroke={INK} strokeWidth={8} />
		<rect x={40} y={130} width={70} height={60} rx={6} fill="#2A2A33" stroke={INK} strokeWidth={5} />
		{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={160 + c * 34} cy={136 + r * 24} r={8} fill="#9AA3AA" stroke={INK} strokeWidth={3} />))}
	</Svg>
);

// Big wall calendar page with a year (or any text)
export const CalendarPage: React.FC<{w?: number; text: string; sub?: string; color?: string}> = ({w = 360, text, sub, color = RED}) => (
	<div style={{width: w, height: w * 1.1, background: '#FFFDF3', border: `8px solid ${INK}`, borderRadius: 18, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxSizing: 'border-box'}}>
		<div style={{background: color, height: w * 0.22, borderBottom: `8px solid ${INK}`}} />
		<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Permanent Marker, Comic Sans MS, sans-serif', color: INK}}>
			<div style={{fontSize: w * 0.26, lineHeight: 1}}>{text}</div>
			{sub && <div style={{fontSize: w * 0.1, marginTop: 10}}>{sub}</div>}
		</div>
	</div>
);

// Camera (Roman tourist gag)
export const Camera: React.FC<{w?: number}> = ({w = 160}) => (
	<Svg w={w} vb={[160, 110]}>
		<rect x={6} y={24} width={148} height={80} rx={12} fill="#3A3A44" stroke={INK} strokeWidth={6} />
		<rect x={46} y={8} width={44} height={20} rx={4} fill="#3A3A44" stroke={INK} strokeWidth={5} />
		<circle cx={80} cy={64} r={26} fill="#9AB8D0" stroke={INK} strokeWidth={6} />
		<circle cx={130} cy={40} r={6} fill="#F2C14E" />
	</Svg>
);
