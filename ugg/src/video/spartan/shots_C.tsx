import React from 'react';
// Builder group C: chapters "twist" (t..), "scorecard" (c..), "outro" (x..). Key = shot id from shots.json.
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Label, RedX, Arrow, Sign, Krog, Word, Roman, Column, Rock, Bubble, Laurel, Calendar, Sym, At, Stamp, Pop, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Basket, Reeds, Bones, Mountain, Altar, Amphi, RED, BRONZE, REED, STONE} from './props';

const LW = 8;
const RRED = '#C8202A';
const GOLD = '#E8B923';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const DIRT = '#8B6A48';
const DIRT2 = '#6E5236';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + vx * k, y - 665 * k + vy * k];
};
// screen position of a Roman viewBox point (200x300, feet at bottom) placed with Base at (x, y)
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
// Krog framings (spartan costume always; hat only from c02 on)
const SK: KrogFlatProps = {costume: 'spartan'};
const SH: KrogFlatProps = {costume: 'spartan', hat: 'spartan'};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1110} h={860} p={{...SK, ...p}} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1560} h={1500} p={{...SK, ...p}} talk={talk} />;
const big = (size: number, color: string): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 16}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1});

const Check: React.FC<{s?: number; color?: string}> = ({s = 1, color = GREEN}) => (
	<svg width={120 * s} height={110 * s} viewBox="0 0 120 110" style={{display: 'block', overflow: 'visible'}}>
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={80 * s} height={80 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);
// twisted pretzel = "the twist"
const Pretzel: React.FC<{w?: number}> = ({w = 420}) => {
	const d = 'M200,250 C110,250 40,200 50,130 C60,60 150,40 190,110 L250,210 M210,250 C290,250 360,200 350,130 C340,60 250,40 210,110 L150,210';
	return (
		<Svg w={w} h={w * 0.72} vb="0 0 400 290">
			<path d={d} fill="none" stroke={INK} strokeWidth={62} />
			<path d={d} fill="none" stroke="#B9732F" strokeWidth={46} />
			{[[90, 80], [300, 80], [60, 170], [330, 175], [200, 240], [170, 150], [230, 150]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={4} fill="#FFFFFF" stroke={INK} strokeWidth={2} />)}
		</Svg>
	);
};
// old box TV on legs showing a picture
const TV: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 1000, children}) => {
	const h = w * 0.78;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
				<path d={`M${w * 0.38},${h * 0.1} L${w * 0.28},-${h * 0.06} M${w * 0.62},${h * 0.1} L${w * 0.74},-${h * 0.07}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
				<path d={`M${w * 0.2},${h * 0.8} L${w * 0.14},${h - 4} M${w * 0.8},${h * 0.8} L${w * 0.86},${h - 4}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
				<rect x={6} y={h * 0.1} width={w - 12} height={h * 0.72} rx={36} fill="#8A6A4A" stroke={INK} strokeWidth={LW} />
				<rect x={w * 0.06} y={h * 0.16} width={w * 0.72} height={h * 0.6} rx={30} fill="#BFE3F2" stroke={INK} strokeWidth={LW} />
				<circle cx={w * 0.88} cy={h * 0.3} r={w * 0.035} fill="#E0C080" stroke={INK} strokeWidth={6} />
				<circle cx={w * 0.88} cy={h * 0.45} r={w * 0.035} fill="#E0C080" stroke={INK} strokeWidth={6} />
				{[0, 1, 2, 3].map((i) => <path key={i} d={`M${w * 0.84},${h * 0.58 + i * 22} h${w * 0.08}`} stroke={INK} strokeWidth={5} />)}
			</svg>
			<div style={{position: 'absolute', left: w * 0.06, top: h * 0.16, width: w * 0.72, height: h * 0.6, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', borderRadius: 30}}>{children}</div>
		</div>
	);
};
const Shovel: React.FC<{len?: number}> = ({len = 700}) => (
	<Svg w={140} h={len}>
		<rect x={58} y={0} width={24} height={len - 190} rx={8} fill={F.club} stroke={INK} strokeWidth={6} />
		<rect x={40} y={-6} width={60} height={26} rx={10} fill={F.club} stroke={INK} strokeWidth={6} />
		<path d={`M20,${len - 200} L120,${len - 200} L118,${len - 70} C110,${len} 30,${len} 22,${len - 70} Z`} fill="#A7AFB6" stroke={INK} strokeWidth={LW} />
		<path d={`M44,${len - 180} L44,${len - 80}`} stroke="#fff" strokeWidth={8} />
	</Svg>
);
// heap of dirt, w wide, sits on y=bottom
const Mound: React.FC<{w?: number; h?: number}> = ({w = 900, h = 260}) => (
	<Svg w={w} h={h}>
		<path d={`M0,${h} C${w * 0.05},${h * 0.35} ${w * 0.3},${h * 0.05} ${w * 0.5},${h * 0.06} C${w * 0.72},${h * 0.05} ${w * 0.95},${h * 0.3} ${w},${h} Z`} fill={DIRT} stroke={INK} strokeWidth={LW} />
		{[[0.25, 0.5], [0.45, 0.3], [0.62, 0.62], [0.78, 0.45], [0.35, 0.75]].map(([a, b], i) => <ellipse key={i} cx={w * a} cy={h * b} rx={14} ry={8} fill={DIRT2} />)}
	</Svg>
);
const Clods: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={320 * s} h={260 * s} vb="0 0 320 260">
		{[[40, 220, 18], [90, 150, 24], [150, 90, 20], [220, 60, 26], [280, 110, 16], [190, 170, 14], [120, 230, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={DIRT} stroke={INK} strokeWidth={5} />)}
		<path d="M30,180 C80,90 160,40 250,30 M70,240 C140,170 210,140 300,150" fill="none" stroke={INK} strokeWidth={6} strokeDasharray="14 16" />
	</Svg>
);
// single cartoon bone, horizontal, w long
const Bone: React.FC<{w?: number}> = ({w = 400}) => (
	<Svg w={w} h={w * 0.3} vb="0 0 400 120">
		<path d="M60,60 H340" stroke={INK} strokeWidth={54} />
		<path d="M60,60 H340" stroke={F.bone} strokeWidth={38} />
		{[[50, 34], [50, 86], [350, 34], [350, 86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} fill={F.bone} stroke={INK} strokeWidth={8} />)}
		<path d="M60,60 H340" stroke={F.bone} strokeWidth={38} />
		<path d="M120,48 H260" stroke="#fff" strokeWidth={8} />
	</Svg>
);
const Brush: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={60 * s} h={220 * s} vb="0 0 60 220">
		<rect x={22} y={0} width={16} height={130} rx={6} fill={F.club} stroke={INK} strokeWidth={5} />
		<path d="M10,130 H50 L56,210 H4 Z" fill="#E8C35A" stroke={INK} strokeWidth={6} />
		<path d="M18,150 V205 M30,150 V205 M42,150 V205" stroke={INK} strokeWidth={3} />
	</Svg>
);
// small hard-cover book icon
const BookIcon: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={260 * s} h={200 * s} vb="0 0 260 200">
		<path d="M130,40 C90,10 40,10 10,24 V184 C40,170 90,170 130,196 C170,170 220,170 250,184 V24 C220,10 170,10 130,40 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
		<path d="M130,40 V196" stroke={INK} strokeWidth={6} />
		{[60, 90, 120].map((y) => <path key={y} d={`M36,${y} C70,${y - 10} 100,${y - 6} 112,${y + 4} M148,${y + 4} C160,${y - 6} 190,${y - 10} 224,${y}`} fill="none" stroke="#9C9C9C" strokeWidth={6} />)}
	</Svg>
);
const Tray: React.FC<{w?: number}> = ({w = 1200}) => (
	<Svg w={w} h={110}>
		<path d={`M10,20 L${w - 10},20 L${w - 50},104 L50,104 Z`} fill="#B5773E" stroke={INK} strokeWidth={LW} />
		<path d={`M40,58 H${w - 40}`} stroke={INK} strokeWidth={4} opacity={0.4} />
	</Svg>
);
// hanging label card
const Tag: React.FC<{text: string; w?: number; size?: number}> = ({text, w = 900, size = 86}) => (
	<div style={{position: 'relative', width: w, padding: '28px 0 22px', background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 18, textAlign: 'center', fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>
		<div style={{position: 'absolute', left: 26, top: 22, width: 26, height: 26, borderRadius: 13, border: `6px solid ${INK}`, background: F.bg}} />
		{text}
	</div>
);
// open cardboard box, front face carries children
const Box: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 600, children}) => {
	const h = w * 0.75;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
				<path d={`M${w * 0.08},${h * 0.22} L${w * 0.2},${-h * 0.1} L${w * 0.8},${-h * 0.1} L${w * 0.92},${h * 0.22} Z`} fill="#A57B4A" stroke={INK} strokeWidth={LW} />
				<path d={`M${w * 0.08},${h * 0.22} L${-w * 0.08},${h * 0.02} L${w * 0.04},${-h * 0.08} L${w * 0.2},${-h * 0.1} Z`} fill="#D4A86E" stroke={INK} strokeWidth={LW} />
				<path d={`M${w * 0.92},${h * 0.22} L${w * 1.08},${h * 0.02} L${w * 0.96},${-h * 0.08} L${w * 0.8},${-h * 0.1} Z`} fill="#D4A86E" stroke={INK} strokeWidth={LW} />
				<rect x={w * 0.08} y={h * 0.22} width={w * 0.84} height={h * 0.76} fill="#C89B5E" stroke={INK} strokeWidth={LW} />
			</svg>
			<div style={{position: 'absolute', left: w * 0.08, top: h * 0.22, width: w * 0.84, height: h * 0.76, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
		</div>
	);
};
// paper sheet
const Paper: React.FC<{w: number; h: number; rot?: number; children?: React.ReactNode}> = ({w, h, rot = 0, children}) => (
	<div style={{position: 'relative', width: w, height: h, transform: `rotate(${rot}deg)`}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M10,14 L${w - 10},6 L${w - 4},${h - 10} L4,${h - 4} Z`} fill={F.bone} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, color: INK}}>{children}</div>
	</div>
);
// writing desk (top at y=0)
const Desk: React.FC<{w?: number; h?: number}> = ({w = 900, h = 300}) => (
	<Svg w={w} h={h}>
		<rect x={4} y={4} width={w - 8} height={44} rx={8} fill="#B5773E" stroke={INK} strokeWidth={LW} />
		<rect x={30} y={48} width={w - 60} height={h - 52} fill={WOOD} stroke={INK} strokeWidth={LW} />
		<path d={`M80,${h * 0.45} h${w - 160}`} stroke={INK} strokeWidth={5} opacity={0.5} />
	</Svg>
);
// pile of rolled scrolls seen end-on, rows bottom→top
const ScrollPile: React.FC<{rows?: number[]; r?: number}> = ({rows = [4, 3, 2, 1], r = 46}) => {
	const W = rows[0] * r * 2 + 20;
	const H = rows.length * r * 1.75 + r * 0.4 + 10;
	return (
		<Svg w={W} h={H}>
			{rows.map((n, j) =>
				Array.from({length: n}, (_, i) => {
					const cx = W / 2 + (i - (n - 1) / 2) * r * 2;
					const cy = H - r - 6 - j * r * 1.75;
					return (
						<g key={`${j}-${i}`}>
							<circle cx={cx} cy={cy} r={r} fill="#EADBB8" stroke={INK} strokeWidth={7} />
							<path d={`M${cx},${cy} m-4,0 a6,6 0 1 1 10,4 a14,14 0 1 1 -22,-10 a24,24 0 1 1 30,26`} fill="none" stroke="#A88B5A" strokeWidth={4} />
						</g>
					);
				}),
			)}
		</Svg>
	);
};
const Eagle: React.FC<{w?: number}> = ({w = 520}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 500 400">
		<path d="M250,170 C200,120 140,60 20,40 C60,90 70,120 60,150 C100,150 110,170 100,200 C150,190 190,210 230,240 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		<path d="M250,170 C300,120 360,60 480,40 C440,90 430,120 440,150 C400,150 390,170 400,200 C350,190 310,210 270,240 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
		<path d="M60,90 L150,120 M80,140 L170,160 M440,90 L350,120 M420,140 L330,160" stroke={INK} strokeWidth={5} />
		<path d="M220,150 C210,240 220,300 250,330 C280,300 290,240 280,150 Z" fill="#B88A2A" stroke={INK} strokeWidth={LW} />
		<path d="M220,320 L200,380 L250,350 L300,380 L280,320 Z" fill="#B88A2A" stroke={INK} strokeWidth={LW} />
		<circle cx={250} cy={120} r={46} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
		<path d="M286,112 L330,126 L290,142 Z" fill="#F2A93B" stroke={INK} strokeWidth={6} />
		<circle cx={262} cy={110} r={8} fill={INK} />
	</Svg>
);
const FoamFinger: React.FC<{h?: number}> = ({h = 380}) => (
	<Svg w={h * 0.6} h={h} vb="0 0 240 400">
		<rect x={60} y={300} width={120} height={96} rx={14} fill="#2D6CC0" stroke={INK} strokeWidth={LW} />
		<path d="M30,320 C20,240 30,190 70,180 L94,180 L94,30 C94,0 146,0 146,30 L146,180 C200,180 220,220 214,320 Z" fill="#FFD23F" stroke={INK} strokeWidth={LW} />
		<path d="M70,200 C90,214 100,240 96,260 M150,210 C170,220 180,240 178,262" fill="none" stroke={INK} strokeWidth={5} />
		<text x={120} y={300} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#2D6CC0" stroke={INK} strokeWidth={3} paintOrder="stroke">#1</text>
	</Svg>
);
const Whip: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={220 * s} h={140 * s} vb="0 0 220 140">
		<rect x={10} y={90} width={70} height={24} rx={10} fill={F.club} stroke={INK} strokeWidth={6} transform="rotate(-20 45 102)" />
		<path d="M76,86 C120,40 180,30 200,70 C214,100 170,120 150,96" fill="none" stroke={INK} strokeWidth={8} />
	</Svg>
);
// paper scorecard with rows; mark per row: 'check' | 'x' | undefined
const Scorecard: React.FC<{w?: number; rows: string[]; marks?: (string | undefined)[]; size?: number}> = ({w = 1100, rows, marks = [], size = 76}) => (
	<div style={{width: w, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 24, padding: '30px 50px', boxSizing: 'border-box'}}>
		{rows.map((t, i) => (
			<div key={i} style={{display: 'flex', alignItems: 'center', height: size * 1.45, borderBottom: i < rows.length - 1 ? `5px solid #D8D0B8` : 'none'}}>
				<div style={{fontFamily: HAND, fontSize: size, color: INK, width: size * 1.2}}>{i + 1}.</div>
				<div style={{flex: 1, height: size * 0.12, background: t ? 'transparent' : '#EEE6CF', fontFamily: HAND, fontSize: size, color: INK, display: 'flex', alignItems: 'center'}}>{t}</div>
				<div style={{width: size, height: size, border: `7px solid ${INK}`, borderRadius: 10, position: 'relative', flexShrink: 0, background: '#fff'}}>
					{marks[i] === 'check' && <div style={{position: 'absolute', left: -size * 0.05, top: -size * 0.3}}><Check s={size / 110} /></div>}
				</div>
			</div>
		))}
	</div>
);
// zoomed single scorecard row (insert)
const Row: React.FC<{n: number; text: string; children?: React.ReactNode}> = ({n, text, children}) => (
	<div style={{width: 1760, height: 380, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 60px', boxSizing: 'border-box'}}>
		<div style={{fontFamily: HAND, fontSize: 150, color: INK, marginRight: 30}}>{n}.</div>
		<div style={{flex: 1, fontFamily: HAND, fontSize: 130, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
		{children}
	</div>
);
const ZipFace: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={200 * s} h={200 * s} vb="0 0 200 200">
		<circle cx={100} cy={100} r={90} fill="#FFD23F" stroke={INK} strokeWidth={LW} />
		<circle cx={68} cy={76} r={10} fill={INK} />
		<circle cx={132} cy={76} r={10} fill={INK} />
		<rect x={46} y={118} width={108} height={30} rx={8} fill="#9AA3AA" stroke={INK} strokeWidth={6} />
		<path d="M58,118 v30 M72,118 v30 M86,118 v30 M100,118 v30 M114,118 v30 M128,118 v30 M142,118 v30" stroke={INK} strokeWidth={3} />
		<rect x={150} y={124} width={26} height={18} rx={4} fill="#C9C9C9" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Bandage: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = -30}) => (
	<Svg w={220 * s} h={90 * s} vb="0 0 220 90">
		<g transform={`rotate(${rot} 110 45)`}>
			<rect x={10} y={20} width={200} height={54} rx={27} fill="#E9C49A" stroke={INK} strokeWidth={6} />
			<rect x={80} y={20} width={60} height={54} fill="#F6E3C8" stroke={INK} strokeWidth={4} />
			{[[30, 38], [44, 56], [176, 38], [190, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#B08A60" />)}
		</g>
	</Svg>
);
const Cloak: React.FC<{w?: number}> = ({w = 560}) => (
	<Svg w={w} h={w * 0.55} vb="0 0 560 308">
		<path d="M20,290 C10,200 40,120 70,100 C200,80 360,80 490,100 C520,120 550,200 540,290 Z" fill={RED} stroke={INK} strokeWidth={LW} />
		<path d="M70,100 C120,140 200,160 280,160 C360,160 440,140 490,100" fill="none" stroke="#8E2420" strokeWidth={8} />
		<path d="M150,180 C140,220 150,260 160,290 M280,190 V290 M410,180 C420,220 410,260 400,290" fill="none" stroke="#8E2420" strokeWidth={8} />
		<circle cx={120} cy={110} r={18} fill={BRONZE} stroke={INK} strokeWidth={5} />
	</Svg>
);
const Fish: React.FC<{w?: number; color?: string}> = ({w = 300, color = '#7FB3D5'}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 300 150">
		<path d="M230,75 L292,20 L286,75 L292,130 Z" fill={color} stroke={INK} strokeWidth={LW} />
		<path d="M10,75 C40,10 180,0 240,75 C180,150 40,140 10,75 Z" fill={color} stroke={INK} strokeWidth={LW} />
		<path d="M110,30 C100,60 100,90 110,120" fill="none" stroke={INK} strokeWidth={5} />
		<circle cx={60} cy={62} r={11} fill="#fff" stroke={INK} strokeWidth={4} />
		<circle cx={58} cy={62} r={5} fill={INK} />
		<path d="M20,86 L40,84" stroke={INK} strokeWidth={5} />
	</Svg>
);
// pair of bare feet (close-up), legs run off the top
const SadFoot: React.FC<{h?: number; flip?: boolean; bandage?: boolean}> = ({h = 900, flip, bandage}) => (
	<Svg w={h * 0.5} h={h} vb="0 0 400 800">
		<g transform={flip ? 'translate(400 0) scale(-1 1)' : undefined}>
			<path d="M130,-40 L130,380 C70,440 50,560 70,660 C90,760 330,770 350,660 C370,560 330,440 270,380 L270,-40 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
			{[[100, 690, 36], [160, 712, 32], [218, 718, 30], [272, 712, 28], [320, 694, 26]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={F.skin} stroke={INK} strokeWidth={6} />)}
			<circle cx={170} cy={540} r={11} fill={INK} />
			<circle cx={250} cy={540} r={11} fill={INK} />
			<path d="M170,610 Q210,580 250,610" fill="none" stroke={INK} strokeWidth={8} />
			<path d="M150,520 L188,504 M270,520 L232,504" stroke={INK} strokeWidth={7} />
		</g>
		{bandage && <g transform={flip ? 'translate(260 690)' : 'translate(140 690)'}><g transform="rotate(-20)"><rect x={-52} y={-18} width={104} height={36} rx={18} fill="#E9C49A" stroke={INK} strokeWidth={5} /><rect x={-16} y={-18} width={32} height={36} fill="#F6E3C8" stroke={INK} strokeWidth={4} /></g></g>}
	</Svg>
);
const Podium: React.FC = () => (
	<Svg w={1140} h={330}>
		{[[0, 120, 210, '2'], [380, 0, 330, '1'], [760, 180, 150, '3']].map(([x, y, hh, n]) => (
			<g key={n as string}>
				<rect x={(x as number) + 6} y={(y as number) + 4} width={368} height={(hh as number) - 8} fill={n === '1' ? GOLD : n === '2' ? '#C9C9C9' : '#C88A4A'} stroke={INK} strokeWidth={LW} />
			</g>
		))}
		<text x={190} y={250} textAnchor="middle" fontFamily={BIG} fontSize={90} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">2</text>
		<text x={950} y={290} textAnchor="middle" fontFamily={BIG} fontSize={80} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">3</text>
	</Svg>
);
const SubButton: React.FC<{w?: number; text?: string}> = ({w = 1000, text = 'SUBSCRIBE'}) => (
	<div style={{width: w, height: w * 0.26, background: RRED, border: `12px solid ${INK}`, borderRadius: w * 0.07, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(w * 0.13, '#FFFFFF')}}>{text}</div>
);
const BellIcon: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={220 * s} height={240 * s} viewBox="0 0 220 240" style={{display: 'block', overflow: 'visible'}}>
		<path d="M110,20 C60,20 44,70 44,110 C44,150 30,170 14,186 L206,186 C190,170 176,150 176,110 C176,70 160,20 110,20 Z" fill="#FFD23F" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		<circle cx={110} cy={14} r={12} fill="#FFD23F" stroke={INK} strokeWidth={6} />
		<path d="M84,196 C84,232 136,232 136,196" fill="#FFD23F" stroke={INK} strokeWidth={LW} />
		<path d="M0,60 C-10,90 -6,120 6,140 M220,60 C230,90 226,120 214,140" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
	</svg>
);
const Cursor: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={120 * s} h={170 * s} vb="0 0 120 170">
		<path d="M10,10 L10,140 L42,110 L66,164 L90,152 L66,100 L110,100 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
	</Svg>
);
// bookcase; one book from the top shelf slides off to the right (drawn by caller)
const Bookcase: React.FC<{w?: number; h?: number}> = ({w = 1100, h = 820}) => {
	const cols = ['#7A2E2E', '#2D6CC0', '#3E8E3E', GOLD, '#7B3FA0', '#C8202A', '#8A5A34', '#2E7A7A', '#D9822B'];
	const shelf = (y0: number, k: number) =>
		Array.from({length: 11}, (_, i) => {
			const bw = 62 + ((i * 7 + k) % 4) * 10;
			const bh = 250 + ((i * 5 + k) % 3) * 30;
			return {bw, bh, c: cols[(i + k) % cols.length]};
		}).reduce<{x: number; el: React.ReactNode[]}>(
			(acc, b, i) => {
				if (acc.x + b.bw > w - 70) return acc;
				acc.el.push(
					<g key={`${y0}-${i}`}>
						<rect x={acc.x} y={y0 - b.bh} width={b.bw} height={b.bh} rx={6} fill={b.c} stroke={INK} strokeWidth={6} />
						<path d={`M${acc.x + 10},${y0 - b.bh + 40} h${b.bw - 20} M${acc.x + 10},${y0 - 40} h${b.bw - 20}`} stroke={INK} strokeWidth={4} />
					</g>,
				);
				acc.x += b.bw + 4;
				return acc;
			},
			{x: 50, el: []},
		).el;
	return (
		<Svg w={w} h={h}>
			<rect x={4} y={4} width={w - 8} height={h - 8} fill="#B5773E" stroke={INK} strokeWidth={LW} />
			<rect x={34} y={34} width={w - 68} height={h - 68} fill="#7A5230" stroke={INK} strokeWidth={6} />
			{shelf(h / 2 - 10, 0)}
			{shelf(h - 40, 3)}
			<rect x={30} y={h / 2 - 14} width={w - 60} height={30} fill="#B5773E" stroke={INK} strokeWidth={6} />
		</Svg>
	);
};
const MotionL: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<div style={{transform: flip ? 'scaleX(-1)' : undefined}}><Sym kind="motion" s={s} /></div>
);

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// "Now the twist."
	t01_1: () => (
		<BG>
			<At x={960} y={420}><Pretzel w={700} /></At>
			<Pop at={3} x={960} y={1000}><div style={big(190, GOLD)}>THE TWIST</div></Pop>
		</BG>
	),
	// "Remember the weak babies?"
	t01_2: () => (
		<BG>
			<Base x={960} y={1010}><Basket w={1000} /></Base>
			<Pop at={4} x={960} y={690}><div style={big(330, RRED)}>?</div></Pop>
			<T text="WEAK BABIES?" y={110} size={110} />
		</BG>
	),
	// "The story says they were thrown off a cliff near Mount Taygetus. Every documentary shows it."
	t01_3: () => (
		<BG>
			<Base x={1240} y={1050}><Mountain w={1120} pit /></Base>
			<Base x={360} y={1050} s={0.9}><Sign lines={['TAYGETUS']} /></Base>
			<Label text="CLIFF" x={1530} y={330} size={90} />
			<At x={1490} y={430} rot={115}><Arrow w={120} /></At>
		</BG>
	),
	// "Every documentary might be wrong."
	t01_4: () => (
		<BG>
			<Base x={900} y={1050}>
				<TV w={1000}>
					<div style={{marginBottom: -6}}><Mountain w={580} pit /></div>
				</TV>
			</Base>
			<Pop at={3} x={1020} y={800} rot={12}><div style={big(360, RRED)}>?</div></Pop>
			<T text="MAYBE WRONG" y={90} size={100} />
		</BG>
	),
	// KROG: "Krog dig hole."
	t02_1: () => {
		const [hx, hy] = kp(700, 1420, 1300, 616, 356);
		return (
			<BG>
				<Base x={1640} y={1090}><Mound w={900} h={300} /></Base>
				<At x={hx + 210} y={hy + 40} rot={-38}><Shovel len={560} /></At>
				<Krog x={700} y={1420} h={1300} talk p={{...SK, right: 'point', mouth: 'open', eyes: 'squint', brow: 'normal', dirt: true}} />
				<At x={1560} y={560}><Clods s={1.3} /></At>
			</BG>
		);
	},
	// KROG: "Krog find bones."
	t02_2: () => (
		<BG>
			<Base x={960} y={1100}><Mound w={1900} h={460} /></Base>
			<At x={960} y={720} rot={-14}><Bone w={620} /></At>
			<Pop at={4} x={1000} y={520}><Sym kind="qq" s={1.7} /></Pop>
		</BG>
	),
	// "In two thousand seven,"
	t03_1: () => (
		<BG>
			<At x={720} y={560}><Calendar text="2007" s={2.5} /></At>
			<Pop at={3} x={1340} y={760}><BookIcon s={1.6} /></Pop>
			<T text="2007: PUBLISHED" y={110} size={110} />
		</BG>
	),
	// "the archaeologist Theodoros Pitsios published his study of the pit at Keadas, near Taygetus."
	t03_2: () => {
		const [hx, hy] = rp(700, 1010, 820, 205, 190);
		return (
			<BG>
				<Base x={700} y={1010}><Roman kind="archaeologist" h={820} arm="out" mouth="smile" /></Base>
				<At x={hx + 30} y={hy + 60} rot={-40}><Brush s={1.2} /></At>
				<Base x={880} y={1095}><Mound w={1500} h={260} /></Base>
				<At x={1150} y={930} rot={-10}><Bone w={220} /></At>
				<Label text={'THEODOROS\nPITSIOS'} x={1480} y={330} size={96} />
				<At x={1070} y={420} rot={165}><Arrow w={260} /></At>
			</BG>
		);
	},
	// "He found the bones of teenagers and adults, aged roughly eighteen to thirty-five."
	t03_3: () => (
		<BG>
			<Base x={960} y={1040}><Tray w={1300} /></Base>
			<Base x={960} y={960}><Bones w={1000} /></Base>
			<At x={960} y={230} rot={-2}><Tag text="AGE: ABOUT 18 TO 35" w={1120} size={96} /></At>
		</BG>
	),
	// "No infant bones were found."
	t03_4: () => (
		<BG>
			<Base x={960} y={1030}>
				<Box w={720}>
					<div style={big(300, RRED)}>0</div>
				</Box>
			</Base>
			<T text="INFANT BONES: 0" y={130} size={120} />
		</BG>
	),
	// KROG: "No baby? Krog happy."
	t04_1: () => {
		const [hx, hy] = kp(960, 1110, 860, 352, 200);
		return (
			<BG>
				<MedK x={960} talk p={{right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<Pop at={6} x={hx - 260} y={hy + 40}><Sym kind="sweat" s={0.9} /></Pop>
			</BG>
		);
	},
	// KROG: "Krog still scared."
	t04_2: () => {
		const f = useCurrentFrame();
		const dx = Math.floor(f / 2) % 2 === 0 ? -10 : 10;
		return (
			<BG>
				<CloseK x={900 + dx} talk p={{mouth: 'o', eyes: 'wide', brow: 'worried'}} />
				<At x={300} y={520}><MotionL s={1.3} flip /></At>
				<At x={1580} y={520}><MotionL s={1.3} /></At>
				<At x={1500} y={260}><Sym kind="sweat" s={0.8} /></At>
			</BG>
		);
	},
	// "So the baby story is probably wrong."
	t05_1: () => {
		const f = useCurrentFrame();
		const s = interpolate(f, [6, 11], [2.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<BG>
				<At x={960} y={500} rot={-2}>
					<Paper w={1100} h={760}>
						<div style={{marginTop: 40}}><Mountain w={820} pit /></div>
					</Paper>
				</At>
				{f >= 6 && (
					<At x={960} y={860} rot={-8}>
						<div style={{transform: `scale(${s})`}}><Stamp text="PROBABLY WRONG" size={140} /></div>
					</At>
				)}
			</BG>
		);
	},
	// "And here is the bigger problem."
	t05_2: () => (
		<BG>
			<Base x={1160} y={1050}><Rock s={6.4} /></Base>
			<Word text={'BIGGER\nPROBLEM'} x={1170} y={780} size={150} big color={F.bone} />
			<Base x={300} y={1050}><Rock s={1.1} /></Base>
			<Label text={'BABY\nSTORY'} x={300} y={830} size={66} />
		</BG>
	),
	// "Most of what we know comes from Plutarch,"
	t05_3: () => {
		const [hx, hy] = rp(720, 1060, 820, 205, 190);
		return (
			<BG>
				<Base x={720} y={1060}><Roman kind="historian" h={820} arm="out" mouth="smile" /></Base>
				<Base x={960} y={1090}><Desk w={1250} h={300} /></Base>
				<At x={hx + 40} y={hy + 20} rot={8}><div style={{width: 220, height: 60, background: '#EADBB8', border: `7px solid ${INK}`, borderRadius: 30}} /></At>
				<Base x={1350} y={800}><ScrollPile rows={[4, 3, 2, 1]} r={48} /></Base>
				<Base x={1760} y={1070}><ScrollPile rows={[2, 1]} r={48} /></Base>
				<T text="PLUTARCH" y={110} size={110} />
			</BG>
		);
	},
	// "who wrote about five hundred years after Sparta's glory days."
	t05_4: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<rect x={150} y={810} width={1620} height={40} rx={20} fill={STONE} stroke={INK} strokeWidth={LW} />
				<path d="M520,620 C800,520 1120,520 1380,610" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeDasharray="34 22" />
				<path d="M1340,570 L1392,614 L1328,640" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
			</svg>
			<Base x={360} y={812}><Column h={380} /></Base>
			<Base x={1560} y={812}><Roman kind="historian" h={380} mouth="smile" /></Base>
			<Label text="SPARTA" x={360} y={920} size={70} />
			<Label text="PLUTARCH" x={1560} y={920} size={70} />
			<Pop at={4} x={960} y={360}><div style={big(110, GOLD)}>~500 YEARS LATER</div></Pop>
		</BG>
	),
	// KROG: "Krog know. Old story grow."
	t06_1: () => (
		<BG>
			<CloseK x={620} talk p={{right: 'chin', mouth: 'smirk', eyes: 'up'}} />
			<At x={1440} y={290}>
				<Bubble text="" w={780} think>
					<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
						<Fish w={110} />
						<Arrow w={130} />
						<Fish w={330} />
					</div>
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Like fish Krog catch."
	t06_2: () => {
		const [fx, fy] = kp(480, 1020, 600, 70, 84);
		return (
			<BG>
				<Krog x={480} y={1020} h={600} talk p={{...SK, right: 'hang', left: 'fistUp', mouth: 'grin', eyes: 'normal'}} />
				<At x={fx} y={fy + 50} rot={-80}><Fish w={110} /></At>
				<Label text="REAL" x={fx} y={fy - 170} size={64} />
				<At x={fx} y={fy - 100} rot={90}><Arrow w={70} /></At>
				<At x={1300} y={420}>
					<Bubble text="" w={1000}>
						<Fish w={760} />
					</Bubble>
				</At>
				<Pop at={6} x={1300} y={1010}><div style={{fontFamily: HAND, fontSize: 96, color: INK}}>FISH: HUGE</div></Pop>
			</BG>
		);
	},
	// "Worse, by Roman times the whipping at Artemis Orthia had become a tourist show."
	t07_1: () => (
		<BG>
			<At x={960} y={560}><Laurel s={5} /></At>
			<At x={960} y={480}><Eagle w={560} /></At>
			<T text="ROMAN TIMES" y={110} size={120} />
		</BG>
	),
	// "The Romans built a stone amphitheatre,"
	t07_2: () => (
		<BG>
			<Base x={960} y={1010}><Amphi w={1700} /></Base>
			<Base x={960} y={975}><Altar w={190} /></Base>
		</BG>
	),
	// "so visitors could sit and watch."
	t07_3: () => {
		const [hx, hy] = rp(860, 1150, 880, 40, 100);
		return (
			<BG>
				<Base x={hx + 10} y={hy + 60}><FoamFinger h={400} /></Base>
				<Base x={860} y={1150}><Roman kind="senator" h={880} arm="up" mouth="smile" /></Base>
				<Label text="TOURIST" x={1480} y={420} size={110} />
				<At x={1240} y={560} rot={150}><Arrow w={200} /></At>
			</BG>
		);
	},
	// "Ancient dinner theatre, with extra whipping."
	t07_4: () => (
		<BG>
			<At x={960} y={560}>
				<Paper w={1200} h={940} rot={-2}>
					<div style={{fontFamily: BIG, fontSize: 120, color: RED, letterSpacing: 8}}>MENU</div>
					<div style={{width: 700, height: 8, background: INK, margin: '10px 0 30px'}} />
					<div style={{fontSize: 140}}>DINNER + SHOW</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 30}}>
						<div style={{fontSize: 90, color: RRED}}>+ extra whipping</div>
						<Whip s={1.1} />
					</div>
				</Paper>
			</At>
		</BG>
	),
	// "Time for the scorecard."
	c01_1: () => (
		<BG>
			<At x={960} y={610}><Scorecard w={1150} rows={['', '', '', '', '']} size={92} /></At>
			<T text="SURVIVAL SCORECARD" y={95} size={110} />
		</BG>
	),
	// "Rule one, pass the inspection."
	c01_2: () => (
		<BG>
			<At x={960} y={560}>
				<Row n={1} text="INSPECTION: PASS">
					<div style={{width: 200, height: 200, border: `10px solid ${INK}`, borderRadius: 20, position: 'relative', background: '#fff', flexShrink: 0}}>
						<Pop at={5} x={110} y={170}><Check s={2} /></Pop>
					</div>
				</Row>
			</At>
		</BG>
	),
	// "Rule two, sleep on reeds with one cloak."
	c01_3: () => (
		<BG>
			<Base x={560} y={1030}><Reeds w={440} /></Base>
			<Base x={1260} y={1030}><Cloak w={680} /></Base>
			<Pop at={6} x={1620} y={640}><Check s={1.5} /></Pop>
			<T text="2. REEDS + CLOAK" y={110} size={110} />
		</BG>
	),
	// KROG: "Rule four, say little. Krog say little."
	c02_1: () => (
		<BG>
			<CloseK x={720} talk p={{...SH, mouth: 'flat', eyes: 'normal', brow: 'normal'}} />
			<At x={1480} y={290}>
				<Bubble text="" w={560}>
					<Sym kind="dots" s={1.3} />
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Krog got four."
	c02_2: () => {
		const [hx, hy] = kp(820, 1110, 860, 550, 84);
		return (
			<BG>
				<Base x={hx} y={hy + 50}>
					<div style={{width: 300, height: 300, background: '#FFE45C', border: `8px solid ${INK}`, boxSizing: 'border-box', transform: 'rotate(4deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(230, '#FFFFFF')}}>4</div>
				</Base>
				<MedK x={820} talk p={{...SH, right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			</BG>
		);
	},
	// "Rule five, stay silent while sore."
	c03_1: () => (
		<BG>
			<At x={960} y={560}>
				<Row n={5} text="SILENT + SORE">
					<div style={{display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0}}>
						<ZipFace s={1.2} />
						<Bandage s={1.2} />
					</div>
				</Row>
			</At>
		</BG>
	),
	// "And remember the cliff story is shaky and the sources are late."
	c03_2: () => {
		const f = useCurrentFrame();
		const wob = Math.floor(f / 3) % 2 === 0 ? -2 : 2;
		const left = 560;
		const k = 900 / 700;
		const xs = [70, 190, 310, 430].map((v) => left + v * k);
		return (
			<BG>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{xs.map((x, i) => (
						<path key={i} d={`M${x},640 C${x + 30 * (i % 2 ? 1 : -1)},760 ${x - 30 * (i % 2 ? 1 : -1)},880 ${x + (i - 1.5) * 18},1040`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
					))}
					{xs.map((x, i) => (
						<path key={i} d={`M${x},640 C${x + 30 * (i % 2 ? 1 : -1)},760 ${x - 30 * (i % 2 ? 1 : -1)},880 ${x + (i - 1.5) * 18},1040`} fill="none" stroke={F.club} strokeWidth={12} strokeLinecap="round" />
					))}
				</svg>
				<div style={{position: 'absolute', left, top: 650 - 460 * k, transform: `rotate(${wob}deg)`, transformOrigin: '50% 100%'}}><Mountain w={900} /></div>
				<At x={420} y={700}><MotionL s={0.9} flip /></At>
				<Base x={1580} y={1040} s={0.9}><Sign lines={['SHAKY']} /></Base>
			</BG>
		);
	},
	// "Verdict: you would not survive."
	c03_3: () => (
		<BG>
			<Base x={960} y={1040}><Roman kind="modern" h={640} mouth="o" eyes="wide" /></Base>
			<Label text="YOU" x={1400} y={470} size={110} />
			<At x={1220} y={560} rot={160}><Arrow w={170} /></At>
			<Pop at={5} x={960} y={1060} rot={-10}><Stamp text="NOPE" size={150} /></Pop>
			<T text="VERDICT:" y={140} size={130} />
		</BG>
	),
	// "Neither would your feet."
	c03_4: () => (
		<BG>
			<Base x={720} y={1060}><SadFoot h={1080} flip bandage /></Base>
			<Base x={1200} y={1060}><SadFoot h={1080} /></Base>
			<At x={1530} y={540}><Sym kind="sweat" s={1.0} /></At>
		</BG>
	),
	// KROG: "Krog score one. Krog still alive."
	c04_1: () => (
		<BG>
			<MedK x={600} talk p={{...SH, right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<At x={1440} y={560}>
				<div style={{width: 680, padding: '30px 0 40px', background: '#2E3A2E', border: `12px solid ${INK}`, borderRadius: 24, textAlign: 'center'}}>
					<div style={{fontFamily: HAND, fontSize: 80, color: '#FFFFFF'}}>SCORE</div>
					<div style={{...big(170, GOLD), marginTop: 10}}>KROG: 1</div>
				</div>
			</At>
		</BG>
	),
	// KROG: "Krog winner."
	c04_2: () => {
		const [hx, hy] = kp(960, 720, 520, 352, 60);
		return (
			<BG>
				<Base x={960} y={1050}><Podium /></Base>
				<Krog x={960} y={724} h={520} talk p={{...SH, right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'closed'}} />
				<Word text="1ST" x={960} y={890} size={120} big color="#FFFFFF" />
				<Pop at={4} x={hx} y={hy - 30}><Sym kind="stars" s={1.4} /></Pop>
			</BG>
		);
	},
	// "If you liked this, subscribe."
	x01_1: () => (
		<BG>
			<At x={820} y={500}><SubButton w={1050} /></At>
			<At x={1620} y={480}><BellIcon s={1.3} /></At>
			<Pop at={6} x={1240} y={760}><Cursor s={1.3} /></Pop>
			<Label text="SUBSCRIBERS: 1" x={820} y={830} size={90} />
		</BG>
	),
	// "Next time, we find out what else history got wrong."
	x01_2: () => {
		const f = useCurrentFrame();
		const r = interpolate(f, [0, 20], [18, 34], {extrapolateRight: 'clamp'});
		return (
			<BG>
				<Base x={900} y={1050}><Bookcase w={1150} h={860} /></Base>
				<Base x={1500} y={612} rot={r}>
					<div style={{position: 'relative', width: 96, height: 300, background: RRED, border: `7px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box'}}>
						<div style={{position: 'absolute', left: 6, top: 40, width: 70, height: 8, background: INK}} />
						<div style={{position: 'absolute', left: 6, bottom: 40, width: 70, height: 8, background: INK}} />
					</div>
				</Base>
				<At x={1600} y={500}><RedX w={240} h={240} /></At>
			</BG>
		);
	},
	// KROG: "Krog subscribe. Krog also keep shield. Krog not share shield."
	x02_1: () => (
		<BG>
			<MedK x={720} talk p={{...SH, right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', hold: 'shield'}} />
			<At x={1480} y={540}><SubButton w={640} /></At>
		</BG>
	),
	// "Stay Krog."
	x03_1: () => (
		<BG>
			<Krog x={1080} y={1620} h={1500} p={{...SH, right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<Word text={'STAY\nKROG'} x={400} y={430} size={170} big color={GOLD} />
			<At x={360} y={760}><Sparkle s={1.2} /></At>
		</BG>
	),
};
export const _unusedC = [REED, Rock];
