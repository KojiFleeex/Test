import React from 'react';
// Shared Spartan props. All flat, ink outline 8, sized by width w, drawn bottom-aligned (stand them on y).
import {INK} from '../kit';

export const RED = '#B8332B';
export const BRONZE = '#C9A13B';
export const REED = '#9DB36A';
export const FOX = '#E07A2E';
export const STONE = '#CFC8B8';
export const SKIN = '#EDA36C';

const Svg: React.FC<{w: number; vb: [number, number]; children: React.ReactNode}> = ({w, vb, children}) => (
	<svg width={w} height={(w * vb[1]) / vb[0]} viewBox={`0 0 ${vb[0]} ${vb[1]}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// swaddled round baby
export const Baby: React.FC<{w?: number; cry?: boolean}> = ({w = 200, cry}) => (
	<Svg w={w} vb={[200, 160]}>
		<path d="M20,110 C10,70 60,50 100,56 C150,50 196,80 184,120 C176,150 40,156 20,110 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />
		<path d="M70,70 C90,100 120,104 150,80" fill="none" stroke={INK} strokeWidth={5} />
		<circle cx={58} cy={64} r={44} fill={SKIN} stroke={INK} strokeWidth={8} />
		<circle cx={44} cy={58} r={5} fill={INK} />
		<circle cx={72} cy={58} r={5} fill={INK} />
		{cry ? <ellipse cx={58} cy={84} rx={10} ry={8} fill="#7A2E2E" stroke={INK} strokeWidth={4} /> : <path d="M48,80 Q58,90 68,80" fill="none" stroke={INK} strokeWidth={5} />}
		<path d="M58,20 c-8,-12 10,-16 4,-4" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);

// wicker basket (empty or with baby)
export const Basket: React.FC<{w?: number; baby?: boolean}> = ({w = 300, baby}) => (
	<Svg w={w} vb={[300, 170]}>
		{baby && <g transform="translate(60 0) scale(0.9)"><Baby w={200} /></g>}
		<path d="M20,80 L280,80 L250,164 L50,164 Z" fill="#C89B5E" stroke={INK} strokeWidth={8} />
		<path d="M40,104 L262,104 M48,130 L254,130 M100,80 L90,164 M150,80 V164 M200,80 L210,164" stroke={INK} strokeWidth={4} />
	</Svg>
);

// bundle of river reeds (bed)
export const Reeds: React.FC<{w?: number; bed?: boolean}> = ({w = 300, bed}) =>
	bed ? (
		<Svg w={w} vb={[400, 90]}>
			<path d="M10,84 C10,40 390,40 390,84 Z" fill={REED} stroke={INK} strokeWidth={8} />
			{[40, 90, 140, 190, 240, 290, 340].map((x, i) => <path key={i} d={`M${x},80 C${x + 20},56 ${x + 40},52 ${x + 60},50`} fill="none" stroke="#6E8A3E" strokeWidth={5} />)}
		</Svg>
	) : (
		<Svg w={w} vb={[200, 300]}>
			{[-30, -15, 0, 15, 30].map((a, i) => (
				<g key={i} transform={`rotate(${a} 100 300)`}>
					<path d="M100,300 L100,40" stroke={INK} strokeWidth={14} />
					<path d="M100,300 L100,40" stroke={REED} strokeWidth={7} />
					<ellipse cx={100} cy={40} rx={9} ry={26} fill="#8A5A34" stroke={INK} strokeWidth={5} />
				</g>
			))}
			<rect x={70} y={220} width={60} height={22} rx={6} fill="#C89B5E" stroke={INK} strokeWidth={6} />
		</Svg>
	);

// fox, sitting, side view
export const Fox: React.FC<{w?: number; angry?: boolean}> = ({w = 260, angry}) => (
	<Svg w={w} vb={[260, 220]}>
		<path d="M160,200 C250,200 270,120 220,96 C246,140 220,180 170,170 Z" fill={FOX} stroke={INK} strokeWidth={8} />
		<path d="M226,104 C244,130 238,160 214,176" fill="none" stroke="#FFF4E0" strokeWidth={12} />
		<path d="M70,210 C60,140 80,100 120,96 C160,96 180,140 176,210 Z" fill={FOX} stroke={INK} strokeWidth={8} />
		<path d="M100,210 C100,160 116,130 128,130 C140,130 150,160 150,210 Z" fill="#FFF4E0" stroke={INK} strokeWidth={5} />
		<path d="M60,90 C50,40 70,10 76,4 L96,40 C110,36 124,36 136,42 L160,8 C168,30 166,70 150,96 C130,124 80,124 60,90 Z" fill={FOX} stroke={INK} strokeWidth={8} />
		<path d="M60,90 C20,96 14,84 22,74 C34,70 50,70 62,74" fill="#FFF4E0" stroke={INK} strokeWidth={6} />
		<circle cx={20} cy={76} r={7} fill={INK} />
		<circle cx={86} cy={66} r={7} fill={INK} />
		{angry && <path d="M72,50 L100,60" stroke={INK} strokeWidth={7} />}
	</Svg>
);

// bowl of black broth with stink lines
export const Broth: React.FC<{w?: number; stink?: boolean}> = ({w = 300, stink = true}) => (
	<Svg w={w} vb={[300, 220]}>
		{stink && [80, 150, 220].map((x, i) => <path key={i} d={`M${x},110 c-16,-22 16,-36 0,-58 c-16,-22 16,-36 0,-52`} fill="none" stroke="#7FA05A" strokeWidth={9} />)}
		<path d="M20,120 C26,206 274,206 280,120 Z" fill="#8A5A34" stroke={INK} strokeWidth={8} />
		<ellipse cx={150} cy={120} rx={130} ry={26} fill="#2A2420" stroke={INK} strokeWidth={8} />
		<circle cx={110} cy={118} r={7} fill="#5A4A3A" />
		<circle cx={180} cy={124} r={5} fill="#5A4A3A" />
	</Svg>
);

// bread loaf
export const Bread: React.FC<{w?: number}> = ({w = 220}) => (
	<Svg w={w} vb={[220, 120]}>
		<path d="M10,90 C0,30 60,10 110,12 C170,10 222,36 210,90 C206,110 20,112 10,90 Z" fill="#D9A25A" stroke={INK} strokeWidth={8} />
		<path d="M60,40 l20,24 M100,32 l20,26 M140,36 l20,24" stroke={INK} strokeWidth={6} />
	</Svg>
);

// round hoplite shield with lambda
export const Shield: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} vb={[260, 260]}>
		<circle cx={130} cy={130} r={122} fill={BRONZE} stroke={INK} strokeWidth={8} />
		<circle cx={130} cy={130} r={96} fill="none" stroke={INK} strokeWidth={4} />
		<path d="M82,190 L130,70 L178,190" fill="none" stroke={RED} strokeWidth={26} />
	</Svg>
);

// pile of bones
export const Bones: React.FC<{w?: number; skull?: boolean}> = ({w = 300, skull = true}) => (
	<Svg w={w} vb={[300, 150]}>
		{[
			[30, 130, 200, 100],
			[80, 96, 270, 136],
			[40, 104, 180, 140],
		].map(([x1, y1, x2, y2], i) => (
			<g key={i}>
				<path d={`M${x1},${y1} L${x2},${y2}`} stroke={INK} strokeWidth={26} />
				<path d={`M${x1},${y1} L${x2},${y2}`} stroke="#F3EBD3" strokeWidth={14} />
				{[[x1, y1], [x2, y2]].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={14} fill="#F3EBD3" stroke={INK} strokeWidth={6} />)}
			</g>
		))}
		{skull && (
			<g transform="translate(150 60)">
				<path d="M-50,10 C-56,-50 56,-50 50,10 C50,30 36,34 30,44 L-30,44 C-36,34 -50,30 -50,10 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />
				<circle cx={-20} cy={4} r={12} fill={INK} />
				<circle cx={20} cy={4} r={12} fill={INK} />
				<path d="M-14,44 v-10 M0,44 v-10 M14,44 v-10" stroke={INK} strokeWidth={5} />
			</g>
		)}
	</Svg>
);

// mountain with cliff (Taygetus) and optional pit at the foot
export const Mountain: React.FC<{w?: number; pit?: boolean}> = ({w = 700, pit}) => (
	<Svg w={w} vb={[700, 460]}>
		<path d="M20,450 L250,40 L330,110 L400,60 L420,300 L470,320 L470,450 Z" fill="#9C8F7A" stroke={INK} strokeWidth={8} />
		<path d="M250,40 L290,110 L270,130 L230,90 Z M400,60 L406,130 L380,110 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		<path d="M420,300 L470,320" stroke={INK} strokeWidth={6} />
		{pit && (
			<g>
				<path d="M480,450 C500,390 640,390 670,450 Z" fill="#3A2E24" stroke={INK} strokeWidth={8} />
				<path d="M490,410 L490,370 M540,400 L540,360 M610,400 L610,360 M660,410 L660,370 M486,380 L664,380" stroke="#8A5A34" strokeWidth={7} />
			</g>
		)}
	</Svg>
);

// stone altar
export const Altar: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} vb={[300, 220]}>
		<rect x={30} y={60} width={240} height={150} fill={STONE} stroke={INK} strokeWidth={8} />
		<rect x={14} y={40} width={272} height={30} fill={STONE} stroke={INK} strokeWidth={8} />
		<path d="M60,110 h180 M60,150 h180" stroke={INK} strokeWidth={4} />
		<path d="M150,40 C120,20 140,0 150,-16 C160,0 180,20 150,40 Z" fill="#F28C28" stroke={INK} strokeWidth={6} />
	</Svg>
);

// stone amphitheatre steps (Roman)
export const Amphi: React.FC<{w?: number}> = ({w = 800}) => (
	<Svg w={w} vb={[800, 300]}>
		{[0, 1, 2, 3].map((i) => (
			<path key={i} d={`M${20 + i * 40},${60 + i * 50} C${200},${20 + i * 50} ${600},${20 + i * 50} ${780 - i * 40},${60 + i * 50} L${780 - i * 40},${110 + i * 50} C${600},${70 + i * 50} ${200},${70 + i * 50} ${20 + i * 40},${110 + i * 50} Z`} fill={STONE} stroke={INK} strokeWidth={7} />
		))}
		<ellipse cx={400} cy={280} rx={200} ry={24} fill="#D9C39A" stroke={INK} strokeWidth={7} />
	</Svg>
);
