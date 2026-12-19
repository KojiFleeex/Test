import React from 'react';
// Shared "Dancing plague 1518" props. Flat, ink outline, sized by width w, bottom-aligned.
import {INK} from '../kit';

export const WOOD = '#A8743E';
export const DARKWOOD = '#7A5028';
export const RED = '#C8202A';
export const GOLD = '#E8B923';
export const STONE = '#D8C3A0';
export const PINK = '#C9787A'; // Strasbourg sandstone
export const RYE = '#D9B45A';

const Svg: React.FC<{w: number; vb: [number, number]; flip?: boolean; children: React.ReactNode}> = ({w, vb, flip, children}) => (
	<svg width={w} height={(w * vb[1]) / vb[0]} viewBox={`0 0 ${vb[0]} ${vb[1]}`} style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// Fiddle (medieval vielle) with bow. Upright.
export const Fiddle: React.FC<{w?: number; bow?: boolean}> = ({w = 140, bow = true}) => (
	<Svg w={w} vb={[140, 320]}>
		<rect x={60} y={10} width={20} height={110} rx={6} fill={DARKWOOD} stroke={INK} strokeWidth={6} />
		<path d="M70,110 C30,110 20,150 34,180 C16,210 22,300 70,304 C118,300 124,210 106,180 C120,150 110,110 70,110 Z" fill={WOOD} stroke={INK} strokeWidth={7} />
		<path d="M54,170 c-6,10 -6,20 0,28 M86,170 c6,10 6,20 0,28" fill="none" stroke={INK} strokeWidth={5} />
		<path d="M64,20 L64,270 M76,20 L76,270" stroke="#F3EBD3" strokeWidth={2.5} />
		<rect x={50} y={262} width={40} height={10} rx={3} fill={INK} />
		{bow && <path d="M-10,230 L150,150" stroke={INK} strokeWidth={6} />}
		{bow && <path d="M-6,238 C40,214 100,184 146,160" fill="none" stroke="#F3EBD3" strokeWidth={3} />}
	</Svg>
);

// Drum with two sticks
export const Drum: React.FC<{w?: number}> = ({w = 200}) => (
	<Svg w={w} vb={[200, 200]}>
		<path d="M20,70 L20,170 C20,196 180,196 180,170 L180,70 Z" fill={RED} stroke={INK} strokeWidth={7} />
		<path d="M20,80 L60,170 L100,80 L140,170 L180,80" fill="none" stroke={GOLD} strokeWidth={6} />
		<ellipse cx={100} cy={70} rx={80} ry={22} fill="#F3EBD3" stroke={INK} strokeWidth={7} />
		<path d="M60,40 L120,0 M140,44 L180,4" stroke={DARKWOOD} strokeWidth={9} />
		<circle cx={120} cy={0} r={8} fill="#F3EBD3" stroke={INK} strokeWidth={4} />
		<circle cx={180} cy={4} r={8} fill="#F3EBD3" stroke={INK} strokeWidth={4} />
	</Svg>
);

// Wooden stage (the council built one). sign = board on top
export const Stage: React.FC<{w?: number; sign?: string}> = ({w = 900, sign}) => (
	<Svg w={w} vb={[900, 320]}>
		{sign && (
			<g>
				<path d="M450,170 L450,60" stroke={DARKWOOD} strokeWidth={10} />
				<rect x={300} y={10} width={300} height={70} rx={8} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
				<text x={450} y={58} textAnchor="middle" fontFamily="Permanent Marker" fontSize={36} fill={INK}>{sign}</text>
			</g>
		)}
		<rect x={20} y={170} width={860} height={40} rx={6} fill={WOOD} stroke={INK} strokeWidth={8} />
		{[80, 240, 400, 560, 720].map((x) => <path key={x} d={`M${x},180 l0,24`} stroke={DARKWOOD} strokeWidth={4} />)}
		{[60, 450, 840].map((x) => <rect key={x} x={x - 20} y={210} width={40} height={104} fill={DARKWOOD} stroke={INK} strokeWidth={7} />)}
		<path d="M60,214 L430,306 M840,214 L470,306" stroke={DARKWOOD} strokeWidth={10} />
		<path d="M60,214 L430,306 M840,214 L470,306" fill="none" stroke={INK} strokeWidth={2} />
	</Svg>
);

// Red shoe with a cross (St Vitus cure). Faces right.
export const RedShoe: React.FC<{w?: number; flip?: boolean}> = ({w = 200, flip}) => (
	<Svg w={w} vb={[200, 110]} flip={flip}>
		<path d="M14,20 C10,60 10,90 24,100 C60,108 150,108 186,98 C196,86 190,70 160,64 C130,58 104,46 96,20 Z" fill={RED} stroke={INK} strokeWidth={7} />
		<path d="M14,20 C40,30 74,30 96,20" fill="none" stroke={INK} strokeWidth={5} />
		<path d="M56,48 v36 M40,64 h32" stroke="#FFFFFF" strokeWidth={8} />
		<path d="M24,100 C80,106 150,106 186,98" fill="none" stroke="#3A2A1E" strokeWidth={6} />
	</Svg>
);

// Strasbourg cathedral: pink sandstone, ONE spire (the famous missing second tower)
export const Cathedral: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} vb={[420, 600]}>
		<path d="M40,592 L40,250 L210,250 L210,592 Z" fill={PINK} stroke={INK} strokeWidth={8} />
		<path d="M210,592 L210,250 L380,250 L380,592 Z" fill={PINK} stroke={INK} strokeWidth={8} />
		<path d="M40,250 L40,190 L210,190 L210,250" fill={PINK} stroke={INK} strokeWidth={8} />
		<path d="M220,250 L220,180 L370,180 L370,250 Z" fill={PINK} stroke={INK} strokeWidth={7} />
		<path d="M240,180 L295,10 L350,180 Z" fill={PINK} stroke={INK} strokeWidth={8} />
		<path d="M262,120 L328,120 M252,150 L338,150 M272,90 L318,90" stroke={INK} strokeWidth={4} />
		<circle cx={210} cy={360} r={56} fill="#7FA7C9" stroke={INK} strokeWidth={7} />
		<path d="M210,304 L210,416 M154,360 L266,360 M170,320 L250,400 M250,320 L170,400" stroke={INK} strokeWidth={4} />
		<path d="M170,592 L170,490 C170,450 250,450 250,490 L250,592 Z" fill={DARKWOOD} stroke={INK} strokeWidth={7} />
		{[90, 330].map((x) => <path key={x} d={`M${x - 20},560 L${x - 20},300 C${x - 20},270 ${x + 20},270 ${x + 20},300 L${x + 20},560 Z`} fill="#B8686A" stroke={INK} strokeWidth={5} />)}
	</Svg>
);

// Open chronicle book. head = big handwritten line on the right page
export const Chronicle: React.FC<{w?: number; head?: string; sub?: string}> = ({w = 520, head = '1518', sub}) => (
	<Svg w={w} vb={[520, 320]}>
		<path d="M20,40 C110,10 200,20 260,50 C320,20 410,10 500,40 L500,300 C410,272 320,280 260,310 C200,280 110,272 20,300 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />
		<path d="M260,50 L260,310" stroke={INK} strokeWidth={5} />
		{[90, 130, 170, 210, 250].map((y) => <path key={y} d={`M50,${y} C110,${y - 12} 190,${y - 8} 236,${y + 4}`} fill="none" stroke="#B0A588" strokeWidth={5} />)}
		<text x={382} y={150} textAnchor="middle" fontFamily="Permanent Marker" fontSize={head.length > 6 ? 40 : 64} fill={INK}>{head}</text>
		{sub && <text x={382} y={220} textAnchor="middle" fontFamily="Patrick Hand" fontSize={40} fill={RED}>{sub}</text>}
	</Svg>
);

// Ear of rye. ergot = dark purple horn-shaped kernels
export const Rye: React.FC<{w?: number; ergot?: boolean}> = ({w = 120, ergot}) => (
	<Svg w={w} vb={[120, 420]}>
		<path d="M60,420 C62,330 60,260 60,200" stroke="#9C8A3A" strokeWidth={7} fill="none" />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<g key={i}>
				<ellipse cx={42} cy={40 + i * 28} rx={16} ry={11} fill={RYE} stroke={INK} strokeWidth={4} transform={`rotate(-35 42 ${40 + i * 28})`} />
				<ellipse cx={78} cy={52 + i * 28} rx={16} ry={11} fill={RYE} stroke={INK} strokeWidth={4} transform={`rotate(35 78 ${52 + i * 28})`} />
			</g>
		))}
		{ergot && <path d="M36,92 C20,70 22,46 34,40 C40,60 44,80 42,94 Z M84,150 C104,128 104,104 92,96 C86,116 82,136 84,150 Z" fill="#3A1E3A" stroke={INK} strokeWidth={4} />}
		<path d="M60,30 L60,6" stroke={INK} strokeWidth={4} />
	</Svg>
);

// Shrine of St Vitus near Saverne: rocky grotto with a small saint statue and candles
export const Shrine: React.FC<{w?: number}> = ({w = 560}) => (
	<Svg w={w} vb={[560, 400]}>
		<path d="M10,392 C0,250 80,40 280,30 C480,40 560,250 550,392 Z" fill="#A19C95" stroke={INK} strokeWidth={8} />
		<path d="M150,392 C150,230 200,150 280,150 C360,150 410,230 410,392 Z" fill="#3A3530" stroke={INK} strokeWidth={7} />
		<rect x={236} y={300} width={88} height={92} fill="#CFC8B8" stroke={INK} strokeWidth={6} />
		<path d="M280,200 C256,200 252,230 262,240 C246,250 244,290 250,300 L310,300 C316,290 314,250 298,240 C308,230 304,200 280,200 Z" fill="#F3EBD3" stroke={INK} strokeWidth={6} />
		<circle cx={280} cy={196} r={30} fill="none" stroke={GOLD} strokeWidth={7} />
		{[196, 364].map((x) => (
			<g key={x}>
				<rect x={x - 8} y={330} width={16} height={60} fill="#F3EBD3" stroke={INK} strokeWidth={4} />
				<path d={`M${x},328 c-10,-14 0,-26 0,-34 c0,8 10,20 0,34 Z`} fill={GOLD} stroke={INK} strokeWidth={3} />
			</g>
		))}
		<path d="M60,200 l30,-10 M470,180 l30,14 M100,320 l26,4" stroke="#7E7A73" strokeWidth={5} />
	</Svg>
);

// Decree scroll with a red wax seal
export const Decree: React.FC<{w?: number; text?: string}> = ({w = 420, text = 'NO MUSIC'}) => (
	<Svg w={w} vb={[420, 300]}>
		<path d="M40,20 L380,20 L380,250 C340,270 300,240 260,262 C220,284 140,240 40,262 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />
		<rect x={20} y={6} width={380} height={30} rx={14} fill="#E3D6B0" stroke={INK} strokeWidth={6} />
		<text x={210} y={120} textAnchor="middle" fontFamily="Permanent Marker" fontSize={text.length > 10 ? 44 : 56} fill={INK}>{text}</text>
		{[160, 190].map((y) => <path key={y} d={`M80,${y} L340,${y}`} stroke="#B0A588" strokeWidth={5} />)}
		<circle cx={320} cy={230} r={30} fill={RED} stroke={INK} strokeWidth={6} />
		<path d="M306,262 L300,296 L318,284 L326,296 L330,260" fill={RED} stroke={INK} strokeWidth={4} />
	</Svg>
);
