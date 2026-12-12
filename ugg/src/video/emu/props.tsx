import React from 'react';
// Shared Emu War props. Flat, ink outline 8, sized by width w, drawn bottom-aligned (stand them on y).
import {INK} from '../kit';

export const KHAKI = '#A8925E';
export const WHEAT = '#E8C35A';
export const EMU = '#5A4A3A';
export const EMU_NECK = '#7FA7C9';

const Svg: React.FC<{w: number; vb: [number, number]; flip?: boolean; children: React.ReactNode}> = ({w, vb, flip, children}) => (
	<svg width={w} height={(w * vb[1]) / vb[0]} viewBox={`0 0 ${vb[0]} ${vb[1]}`} style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// The star. pose: stand | run | smug. Faces left by default (flip to face right).
export const Emu: React.FC<{w?: number; pose?: 'stand' | 'run' | 'smug'; flip?: boolean; medal?: boolean; eyes?: 'dot' | 'wide' | 'half'}> = ({w = 260, pose = 'stand', flip, medal, eyes}) => {
	const run = pose === 'run';
	const e = eyes ?? (pose === 'smug' ? 'half' : 'dot');
	return (
		<Svg w={w} vb={[260, 400]} flip={flip}>
			{/* legs */}
			{run ? (
				<g>
					<path d="M140,290 L100,340 L60,330 M60,330 L44,320 M60,330 L46,342" fill="none" stroke={INK} strokeWidth={14} />
					<path d="M140,290 L100,340 L60,330" fill="none" stroke="#8C8C7A" strokeWidth={6} />
					<path d="M160,290 L200,350 L190,394 M190,394 L172,398 M190,394 L210,398" fill="none" stroke={INK} strokeWidth={14} />
					<path d="M160,290 L200,350 L190,394" fill="none" stroke="#8C8C7A" strokeWidth={6} />
				</g>
			) : (
				<g>
					{[130, 170].map((x) => (
						<g key={x}>
							<path d={`M${x},290 L${x - 6},392 M${x - 6},392 l-22,6 M${x - 6},392 l0,8 M${x - 6},392 l20,6`} fill="none" stroke={INK} strokeWidth={14} />
							<path d={`M${x},290 L${x - 6},392`} fill="none" stroke="#8C8C7A" strokeWidth={6} />
						</g>
					))}
				</g>
			)}
			{/* shaggy body */}
			<path d="M70,230 C60,170 120,140 170,150 C230,156 250,210 236,250 C244,262 232,272 222,268 C214,290 196,300 170,300 C150,310 120,306 104,294 C86,296 70,284 76,270 C60,266 60,246 70,230 Z" fill={EMU} stroke={INK} strokeWidth={8} />
			<path d="M110,200 l10,22 M150,190 l8,24 M190,200 l6,24 M130,250 l8,22 M180,250 l6,22" stroke="#3A2E24" strokeWidth={5} />
			{/* neck + head */}
			<path d="M96,176 C80,130 70,90 76,60" fill="none" stroke={INK} strokeWidth={34} />
			<path d="M96,176 C80,130 70,90 76,60" fill="none" stroke={EMU_NECK} strokeWidth={20} />
			<ellipse cx={72} cy={48} rx={30} ry={26} fill={EMU} stroke={INK} strokeWidth={7} />
			<path d="M46,52 L10,60 L46,64 Z" fill="#3A3A3A" stroke={INK} strokeWidth={5} />
			{e === 'wide' ? (
				<g><circle cx={68} cy={42} r={11} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={66} cy={42} r={5} fill={INK} /></g>
			) : e === 'half' ? (
				<g><circle cx={68} cy={44} r={9} fill="#E8A030" stroke={INK} strokeWidth={4} /><path d="M56,40 L80,38" stroke={INK} strokeWidth={6} /><circle cx={66} cy={46} r={3} fill={INK} /></g>
			) : (
				<g><circle cx={68} cy={42} r={9} fill="#E8A030" stroke={INK} strokeWidth={4} /><circle cx={66} cy={42} r={4} fill={INK} /></g>
			)}
			{pose === 'smug' && <path d="M40,68 C46,74 54,74 58,68" fill="none" stroke={INK} strokeWidth={4} />}
			{medal && (
				<g>
					<path d="M84,150 L96,186 L108,150" fill="none" stroke="#B8332B" strokeWidth={8} />
					<circle cx={96} cy={196} r={16} fill="#E8B923" stroke={INK} strokeWidth={5} />
				</g>
			)}
		</Svg>
	);
};

// Lewis gun on a tripod
export const LewisGun: React.FC<{w?: number; jam?: boolean}> = ({w = 380, jam}) => (
	<Svg w={w} vb={[380, 240]}>
		<path d="M150,140 L90,236 M170,140 L170,236 M190,140 L250,236" stroke={INK} strokeWidth={10} />
		<rect x={30} y={96} width={300} height={40} rx={12} fill="#4A4A44" stroke={INK} strokeWidth={8} />
		<rect x={320} y={106} width={56} height={18} rx={6} fill="#4A4A44" stroke={INK} strokeWidth={6} />
		<ellipse cx={170} cy={86} rx={54} ry={20} fill="#5E5E56" stroke={INK} strokeWidth={7} />
		<path d="M30,116 L0,140 L10,160 L44,136" fill="#8A5A34" stroke={INK} strokeWidth={7} />
		{jam && (
			<g>
				<path d="M352,80 c-10,-20 14,-26 4,-46 M372,84 c-8,-18 14,-22 6,-40" fill="none" stroke="#9AA3AA" strokeWidth={7} />
				<text x={300} y={40} fontSize={46} fontFamily="'Permanent Marker', sans-serif" fill="#B8332B" stroke={INK} strokeWidth={1.5}>JAM</text>
			</g>
		)}
	</Svg>
);

// 1930s flatbed truck (faces right)
export const Truck: React.FC<{w?: number; gun?: boolean}> = ({w = 600, gun}) => (
	<Svg w={w} vb={[600, 300]}>
		{gun && <g transform="translate(120 20) scale(0.6)"><LewisGun w={380} /></g>}
		<rect x={40} y={160} width={340} height={60} fill="#7A5A3A" stroke={INK} strokeWidth={8} />
		<path d="M380,220 L380,110 L470,110 L520,170 L560,180 L560,220 Z" fill="#3E6E5A" stroke={INK} strokeWidth={8} />
		<path d="M400,126 L460,126 L496,168 L400,168 Z" fill="#CFE6F0" stroke={INK} strokeWidth={6} />
		{[120, 470].map((x) => (
			<g key={x}>
				<circle cx={x} cy={236} r={46} fill="#2A2A2A" stroke={INK} strokeWidth={8} />
				<circle cx={x} cy={236} r={18} fill="#9AA3AA" stroke={INK} strokeWidth={5} />
			</g>
		))}
	</Svg>
);

// strip of wheat field
export const Wheat: React.FC<{w?: number; eaten?: boolean}> = ({w = 800, eaten}) => (
	<Svg w={w} vb={[800, 200]}>
		<rect x={0} y={150} width={800} height={50} fill="#C9A05A" stroke={INK} strokeWidth={6} />
		{Array.from({length: 20}, (_, i) => 20 + i * 40).map((x, i) => {
			const short = eaten && i % 3 !== 0;
			const top = short ? 120 : 30 + (i % 2) * 14;
			return (
				<g key={x}>
					<path d={`M${x},150 L${x},${top}`} stroke={INK} strokeWidth={8} />
					<path d={`M${x},150 L${x},${top}`} stroke={WHEAT} strokeWidth={4} />
					{!short && <ellipse cx={x} cy={top} rx={9} ry={22} fill={WHEAT} stroke={INK} strokeWidth={4} />}
				</g>
			);
		})}
	</Svg>
);

// post-and-wire fence, optionally broken
export const Fence: React.FC<{w?: number; broken?: boolean}> = ({w = 700, broken}) => (
	<Svg w={w} vb={[700, 200]}>
		{[20, 190, 360, 530, 680].map((x, i) => (
			<rect key={x} x={x - 10} y={broken && i === 2 ? 110 : 40} width={20} height={broken && i === 2 ? 90 : 160} fill="#8A5A34" stroke={INK} strokeWidth={6} transform={broken && i === 2 ? `rotate(30 ${x} 200)` : undefined} />
		))}
		{[80, 130].map((y) => (broken ? <g key={y}><path d={`M20,${y} L300,${y + 10}`} stroke={INK} strokeWidth={4} /><path d={`M420,${y + 20} L680,${y}`} stroke={INK} strokeWidth={4} /></g> : <path key={y} d={`M20,${y} L680,${y}`} stroke={INK} strokeWidth={4} />))}
	</Svg>
);

// ammo crate with label
export const Crate: React.FC<{w?: number; label?: string}> = ({w = 300, label = '10,000'}) => (
	<Svg w={w} vb={[300, 200]}>
		<rect x={10} y={40} width={280} height={150} fill="#8A6A3A" stroke={INK} strokeWidth={8} />
		<path d="M10,90 L290,90 M10,140 L290,140" stroke={INK} strokeWidth={4} />
		<rect x={70} y={60} width={160} height={60} fill="#F3EBD3" stroke={INK} strokeWidth={5} />
		<text x={150} y={104} textAnchor="middle" fontSize={36} fontFamily="'Permanent Marker', sans-serif" fill={INK}>{label}</text>
		{[60, 100, 140, 180, 220].map((x) => <path key={x} d={`M${x},40 L${x},12 C${x},2 ${x + 14},2 ${x + 14},12 L${x + 14},40`} fill="#C9A13B" stroke={INK} strokeWidth={4} />)}
	</Svg>
);

// newspaper with headline
export const Paper: React.FC<{w?: number; head?: string}> = ({w = 420, head = 'EMUS WIN'}) => (
	<Svg w={w} vb={[420, 300]}>
		<rect x={10} y={10} width={400} height={280} fill="#F3EBD3" stroke={INK} strokeWidth={8} transform="rotate(-3 210 150)" />
		<g transform="rotate(-3 210 150)">
			<text x={210} y={52} textAnchor="middle" fontSize={22} fontFamily="serif" fill={INK}>THE DAILY NEWS · 1932</text>
			<path d="M30,62 L390,62" stroke={INK} strokeWidth={3} />
			<text x={210} y={124} textAnchor="middle" fontSize={56} fontFamily="'Permanent Marker', sans-serif" fill={INK}>{head}</text>
			{[160, 190, 220, 250].map((y) => <path key={y} d={`M30,${y} L200,${y} M220,${y} L390,${y}`} stroke="#9C9080" strokeWidth={6} />)}
		</g>
	</Svg>
);

// medal on ribbon
export const Medal: React.FC<{w?: number}> = ({w = 140}) => (
	<Svg w={w} vb={[140, 200]}>
		<path d="M40,0 L70,90 L100,0 Z" fill="#B8332B" stroke={INK} strokeWidth={6} />
		<circle cx={70} cy={130} r={56} fill="#E8B923" stroke={INK} strokeWidth={8} />
		<path d="M70,96 L80,120 L106,122 L86,138 L94,164 L70,150 L46,164 L54,138 L34,122 L60,120 Z" fill="#F7D96A" stroke={INK} strokeWidth={4} />
	</Svg>
);

// coat of arms: kangaroo + emu holding a shield
export const Arms: React.FC<{w?: number}> = ({w = 500}) => (
	<Svg w={w} vb={[500, 400]}>
		<path d="M170,80 L330,80 L330,240 C330,320 250,350 250,350 C250,350 170,320 170,240 Z" fill="#E8B923" stroke={INK} strokeWidth={8} />
		<path d="M250,80 L250,340 M170,160 L330,160 M170,240 L330,240" stroke={INK} strokeWidth={5} />
		<path d="M200,70 L250,30 L300,70" fill="#E8B923" stroke={INK} strokeWidth={6} />
		{/* kangaroo (left) */}
		<path d="M150,330 C110,320 90,260 110,210 C120,180 140,150 130,110 C150,120 160,150 160,180 C170,220 170,280 150,330 Z" fill="#C98A4A" stroke={INK} strokeWidth={7} />
		<path d="M130,110 L120,80 L140,100" fill="#C98A4A" stroke={INK} strokeWidth={5} />
		<path d="M110,300 C70,320 40,360 30,390" fill="none" stroke={INK} strokeWidth={16} />
		<path d="M110,300 C70,320 40,360 30,390" fill="none" stroke="#C98A4A" strokeWidth={8} />
		{/* emu (right) */}
		<g transform="translate(330 120) scale(0.7)"><Emu w={260} flip eyes="wide" /></g>
	</Svg>
);
