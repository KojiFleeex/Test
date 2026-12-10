import React from 'react';
// Builder group C: chapters "best part" (e..), "twist" (t..), "recap" (x..), "outro" (z..). Key = shot id from shots.json.
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Label, RedX, Arrow, Krog, Word, Roman, Board, Sym, At, Stamp, Calendar, Pop, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Comb, Bowl, Longship, NAVY, ANTLER} from './props';

const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const WATER = '#9ED3EC';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// screen position of a Roman viewBox point (200x300, feet at bottom) placed with Base at (x, y)
const rp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const s = h / 300;
	return [x - 100 * s + (flip ? 200 - vx : vx) * s, y - h + vy * s];
};
// child's bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
	<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// Krog framings used in this group (clean viking Krog by default)
const VK: KrogFlatProps = {costume: 'viking'};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; alt?: {at: number; p: KrogFlatProps}}> = ({x = 960, p, alt}) => <Krog x={x} y={1110} h={860} p={{...VK, ...p}} alt={alt} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; alt?: {at: number; p: KrogFlatProps}}> = ({x = 960, p, alt}) => <Krog x={x} y={1560} h={1500} p={{...VK, ...p}} alt={alt} />;
const big = (text: string, size: number, color: string): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 16}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1});

const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={80 * s} height={80 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);
const Fly: React.FC<{s?: number; dead?: boolean}> = ({s = 1, dead}) => (
	<svg width={70 * s} height={50 * s} viewBox="0 0 70 50" style={{display: 'block', overflow: 'visible'}}>
		<ellipse cx={24} cy={14} rx={14} ry={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
		<ellipse cx={46} cy={14} rx={14} ry={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
		<ellipse cx={35} cy={30} rx={14} ry={12} fill={INK} />
		{dead && <path d="M28,28 l6,6 M34,28 l-6,6 M38,28 l6,6 M44,28 l-6,6" stroke="#fff" strokeWidth={2.5} />}
	</svg>
);
const Check: React.FC<{s?: number; color?: string}> = ({s = 1, color = GREEN}) => (
	<svg width={120 * s} height={110 * s} viewBox="0 0 120 110" style={{display: 'block', overflow: 'visible'}}>
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
const StinkLines: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={220 * s} height={200 * s} viewBox="0 0 220 200" style={{display: 'block', overflow: 'visible'}}>
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M${40 + i * 70},195 c-18,-26 18,-44 0,-70 c-18,-26 18,-44 0,-70`} fill="none" stroke="#7FA05A" strokeWidth={10} strokeLinecap="round" />
		))}
	</svg>
);
const Bubbles: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={240 * s} height={160 * s} viewBox="0 0 240 160" style={{display: 'block', overflow: 'visible'}}>
		{[[40, 110, 30], [110, 60, 40], [190, 110, 26], [170, 30, 16], [60, 30, 14]].map(([x, y, r], i) => (
			<g key={i}>
				<circle cx={x} cy={y} r={r} fill="#DDEFF8" stroke={INK} strokeWidth={5} />
				<path d={`M${x - r * 0.5},${y - r * 0.2} a${r * 0.5},${r * 0.5} 0 0 1 ${r * 0.4},${-r * 0.35}`} fill="none" stroke="#fff" strokeWidth={5} />
			</g>
		))}
	</svg>
);
const Drops: React.FC<{s?: number; color?: string}> = ({s = 1, color = '#BFE3F2'}) => (
	<svg width={160 * s} height={120 * s} viewBox="0 0 160 120" style={{display: 'block', overflow: 'visible'}}>
		{[[20, 30], [80, 70], [140, 20]].map(([x, y], i) => (
			<path key={i} d={`M${x},${y - 22} C${x + 12},${y} ${x + 14},${y + 10} ${x},${y + 18} C${x - 14},${y + 10} ${x - 12},${y} ${x},${y - 22} Z`} fill={color} stroke={INK} strokeWidth={4} />
		))}
	</svg>
);

// writing desk, top at y=0 of its box, front panel below
const Desk: React.FC<{w?: number; h?: number}> = ({w = 900, h = 360}) => (
	<Svg w={w} h={h}>
		<rect x={4} y={4} width={w - 8} height={44} rx={8} fill="#B5773E" stroke={INK} strokeWidth={LW} />
		<rect x={30} y={48} width={w - 60} height={h - 52} fill={WOOD} stroke={INK} strokeWidth={LW} />
		<path d={`M80,${h * 0.45} h${w - 160}`} stroke={INK} strokeWidth={5} opacity={0.5} />
	</Svg>
);
const Quill: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={120 * s} height={240 * s} viewBox="0 0 120 240" style={{display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)`}}>
		<path d="M20,230 C30,150 60,60 110,8 C110,80 80,170 30,232 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M24,232 C50,160 80,90 106,16" fill="none" stroke={INK} strokeWidth={4} />
		<path d="M14,236 L22,206" stroke={INK} strokeWidth={8} />
	</svg>
);
// paper sheet with optional title / lines of text
const Paper: React.FC<{w: number; h: number; rot?: number; children?: React.ReactNode; curl?: boolean}> = ({w, h, rot = 0, children, curl = true}) => (
	<div style={{position: 'relative', width: w, height: h, transform: `rotate(${rot}deg)`}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M10,14 L${w - 10},6 L${w - 4},${h - 10} L4,${h - 4} Z`} fill={F.bone} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
			{curl && <rect x={-10} y={-24} width={w + 20} height={48} rx={24} fill="#E5D9B8" stroke={INK} strokeWidth={LW} />}
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, color: INK}}>{children}</div>
	</div>
);
// wooden tub front (person stands behind it), bottom sits on the floor
const TubFront: React.FC<{w?: number}> = ({w = 760}) => {
	const h = w * 0.45;
	return (
		<Svg w={w} h={h}>
			<path d={`M10,40 L${w - 10},40 L${w - 50},${h - 4} L50,${h - 4} Z`} fill={WOOD} stroke={INK} strokeWidth={LW} />
			{[0.2, 0.35, 0.5, 0.65, 0.8].map((t) => (
				<path key={t} d={`M${w * t},48 L${w / 2 + (w * t - w / 2) * 0.88},${h - 10}`} stroke={INK} strokeWidth={4} opacity={0.45} />
			))}
			{[0.32, 0.78].map((t) => (
				<path key={t} d={`M${12 + 40 * t},${h * t} L${w - 12 - 40 * t},${h * t}`} stroke="#5E6670" strokeWidth={18} />
			))}
			{/* foam along the rim */}
			{Array.from({length: 9}, (_, i) => (
				<circle key={i} cx={30 + i * ((w - 60) / 8)} cy={34 + (i % 2) * 8} r={34 + (i % 3) * 6} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
			))}
		</Svg>
	);
};
// small calendar with a red circle around the day
const CircledCal: React.FC<{text: string; s?: number}> = ({text, s = 1}) => (
	<div style={{position: 'relative'}}>
		<Calendar text={text} s={s} />
		<svg width={200 * s} height={220 * s} viewBox="0 0 200 220" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			<ellipse cx={100} cy={136} rx={82} ry={50} fill="none" stroke={RED} strokeWidth={9} transform="rotate(-6 100 136)" />
		</svg>
	</div>
);
const Bulb: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={240 * s} height={300 * s} viewBox="0 0 240 300" style={{display: 'block', overflow: 'visible'}}>
		<path d="M30,40 L4,20 M120,8 V-24 M210,40 L236,20 M20,120 H-14 M220,120 H254" stroke={INK} strokeWidth={8} strokeLinecap="round" />
		<path d="M120,20 C60,20 30,70 34,118 C38,160 80,180 84,220 L156,220 C160,180 202,160 206,118 C210,70 180,20 120,20 Z" fill="#FFE45C" stroke={INK} strokeWidth={LW} />
		<path d="M120,150 C120,130 96,128 96,146 C96,162 120,174 120,184 C120,174 144,162 144,146 C144,128 120,130 120,150 Z" fill="#E0457B" stroke={INK} strokeWidth={5} />
		<rect x={84} y={220} width={72} height={46} rx={8} fill="#9AA3AA" stroke={INK} strokeWidth={LW} />
		<path d="M88,240 H152" stroke={INK} strokeWidth={5} />
	</svg>
);
const Tiara: React.FC<{w?: number}> = ({w = 120}) => (
	<svg width={w} height={w * 0.45} viewBox="0 0 120 54" style={{display: 'block', overflow: 'visible'}}>
		<path d="M6,50 L10,18 L32,36 L60,4 L88,36 L110,18 L114,50 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={60} cy={36} r={7} fill={RED} stroke={INK} strokeWidth={3} />
	</svg>
);
const RainCloud: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={260 * s} height={200 * s} viewBox="0 0 260 200" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,110 C10,110 10,60 50,60 C50,20 110,10 130,40 C150,10 220,20 214,64 C250,64 256,110 220,110 Z" fill="#8E949C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		{[70, 130, 190].map((x) => <path key={x} d={`M${x},128 l-10,30`} stroke="#5FA8D3" strokeWidth={9} strokeLinecap="round" />)}
	</svg>
);
const Magnifier: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={260 * s} height={260 * s} viewBox="0 0 260 260" style={{display: 'block', overflow: 'visible'}}>
		<path d="M160,160 L240,240" stroke={INK} strokeWidth={40} strokeLinecap="round" />
		<path d="M160,160 L240,240" stroke={WOOD} strokeWidth={24} strokeLinecap="round" />
		<circle cx={100} cy={100} r={84} fill="#DDEFF8" stroke={INK} strokeWidth={14} />
		<path d="M54,80 C60,60 76,48 96,44" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
	</svg>
);
// river band across the frame
const River: React.FC<{y: number; h: number}> = ({y, h}) => (
	<svg width={1920} height={h} style={{position: 'absolute', left: 0, top: y, overflow: 'visible'}}>
		<path d={`M-20,10 C400,-10 900,24 1940,4 L1940,${h - 6} C1300,${h + 10} 600,${h - 20} -20,${h - 4} Z`} fill="#7EC0E0" stroke={INK} strokeWidth={LW} />
		{[[200, 0.4], [700, 0.65], [1250, 0.35], [1650, 0.7]].map(([x, t], i) => (
			<path key={i} d={`M${x},${h * t} c30,-16 60,-16 90,0 c30,16 60,16 90,0`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
		))}
	</svg>
);
// pinching hand (skin blob) used on the traveller's nose
const PinchHand: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={200 * s} height={300 * s} viewBox="0 0 200 300" style={{display: 'block', overflow: 'visible'}}>
		<path d="M60,300 C60,220 70,170 80,140 L140,150 C140,190 150,240 160,300 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M50,140 C30,100 50,40 100,40 C150,40 170,90 160,140 C150,170 70,175 50,140 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M100,40 C110,20 140,10 150,30 C160,50 140,70 120,66" fill={F.skin} stroke={INK} strokeWidth={6} />
		<path d="M80,90 C95,96 115,96 130,90 M80,115 C95,121 115,121 130,115" fill="none" stroke={INK} strokeWidth={5} />
	</svg>
);
const DatePalm: React.FC<{h?: number}> = ({h = 860}) => (
	<svg width={h * 0.7} height={h} viewBox="0 0 420 600" style={{display: 'block', overflow: 'visible'}}>
		<path d="M196,600 C190,450 200,300 214,150 L236,150 C228,300 228,450 236,600 Z" fill="#A9764A" stroke={INK} strokeWidth={7} />
		{[230, 300, 380, 460, 540].map((y) => <path key={y} d={`M${200 + (600 - y) * 0.02},${y} h32`} stroke={INK} strokeWidth={4} />)}
		<g fill="#4E9A4A" stroke={INK} strokeWidth={7} strokeLinejoin="round">
			<path d="M224,150 C160,90 70,100 10,170 C80,140 150,140 224,150 Z" />
			<path d="M224,150 C290,90 370,100 418,170 C350,140 290,140 224,150 Z" />
			<path d="M224,150 C180,60 110,20 40,30 C120,60 170,100 224,150 Z" />
			<path d="M224,150 C270,60 340,20 400,34 C320,60 270,100 224,150 Z" />
			<path d="M224,150 C214,80 220,30 240,0 C250,50 246,100 224,150 Z" />
		</g>
		{[[200, 170], [222, 182], [246, 170], [214, 160], [236, 158]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#8B3A1E" stroke={INK} strokeWidth={4} />)}
	</svg>
);
// day strip S..S, every day a comb, Saturday = bath
const WeekStrip: React.FC<{w?: number}> = ({w = 1680}) => {
	const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
	const cw = w / 7;
	return (
		<div style={{position: 'relative', width: w, height: cw * 1.35}}>
			{days.map((d, i) => (
				<div key={i} style={{position: 'absolute', left: i * cw, top: 0, width: cw - 14, height: cw * 1.35, background: i === 6 ? '#FFE45C' : '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div style={{fontFamily: HAND, fontSize: 70, color: INK, marginTop: 6}}>{d}</div>
					<div style={{marginTop: 10, transform: 'rotate(-10deg)'}}><Comb w={cw * 0.62} /></div>
					{i === 6 && <div style={{marginTop: 4}}><Soap w={cw * 0.6} /></div>}
				</div>
			))}
		</div>
	);
};
const Soap: React.FC<{w?: number}> = ({w = 200}) => (
	<svg width={w} height={w * 0.7} viewBox="0 0 200 140" style={{display: 'block', overflow: 'visible'}}>
		<rect x={10} y={50} width={180} height={84} rx={28} fill="#F4D58D" stroke={INK} strokeWidth={LW} />
		<path d="M40,70 H100" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
		<circle cx={50} cy={26} r={20} fill="#DDEFF8" stroke={INK} strokeWidth={5} />
		<circle cx={150} cy={18} r={14} fill="#DDEFF8" stroke={INK} strokeWidth={5} />
	</svg>
);
const Tunic: React.FC<{w?: number; color?: string}> = ({w = 600, color = NAVY}) => (
	<svg width={w} height={w * 0.3} viewBox="0 0 600 180" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,40 C20,14 580,14 580,40 L586,150 C586,176 14,176 14,150 Z" fill={color} stroke={INK} strokeWidth={LW} />
		<path d="M220,24 C250,70 350,70 380,24" fill="none" stroke={GOLD} strokeWidth={14} />
		<path d="M220,24 C250,70 350,70 380,24" fill="none" stroke={INK} strokeWidth={4} />
		<path d="M60,120 H540" stroke={INK} strokeWidth={4} opacity={0.4} />
	</svg>
);
const Pouch: React.FC<{w?: number}> = ({w = 620}) => (
	<svg width={w} height={w * 1.0} viewBox="0 0 620 620" style={{display: 'block', overflow: 'visible'}}>
		{/* tools poking out: tweezers, ear spoon, pick */}
		<g stroke={INK} strokeWidth={7} strokeLinejoin="round">
			<path d="M220,320 L170,40 L196,36 L238,316 Z" fill="#C9A13B" />
			<path d="M246,316 L240,36 L266,38 L262,318 Z" fill="#C9A13B" />
			<path d="M318,320 L330,60" stroke={INK} strokeWidth={22} />
			<path d="M318,320 L330,60" stroke="#C9A13B" strokeWidth={10} />
			<ellipse cx={331} cy={50} rx={20} ry={30} fill="#C9A13B" />
			<path d="M400,320 L470,70" stroke={INK} strokeWidth={22} />
			<path d="M400,320 L470,70" stroke="#C9A13B" strokeWidth={10} />
			<path d="M462,76 L480,20 L486,82 Z" fill="#C9A13B" />
		</g>
		{/* pouch */}
		<path d="M110,300 C60,420 80,600 310,604 C540,600 560,420 510,300 Z" fill="#9C6B3E" stroke={INK} strokeWidth={LW} />
		<path d="M100,300 C200,270 420,270 520,300 C530,330 90,330 100,300 Z" fill="#7A5230" stroke={INK} strokeWidth={LW} />
		<path d="M150,360 C250,390 370,390 470,360" fill="none" stroke={INK} strokeWidth={6} strokeDasharray="18 14" />
	</svg>
);
const Gauge: React.FC<{w?: number; v: number}> = ({w = 900, v}) => {
	// v: 0..1 needle position
	const a = (-90 + 180 * v) * (Math.PI / 180);
	const arc = (from: number, to: number, r: number) => {
		const p = (t: number) => [450 + r * Math.cos(Math.PI + Math.PI * t), 470 + r * Math.sin(Math.PI + Math.PI * t)];
		const [x1, y1] = p(from);
		const [x2, y2] = p(to);
		return `M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`;
	};
	return (
		<svg width={w} height={w * 0.6} viewBox="0 0 900 540" style={{display: 'block', overflow: 'visible'}}>
			<path d="M40,470 A410,410 0 0 1 860,470 Z" fill="#FFFFFF" stroke="#2D6CC0" strokeWidth={26} strokeLinejoin="round" />
			<path d={arc(0.04, 0.36, 330)} fill="none" stroke={RED} strokeWidth={70} />
			<path d={arc(0.36, 0.64, 330)} fill="none" stroke="#FFD23F" strokeWidth={70} />
			<path d={arc(0.64, 0.96, 330)} fill="none" stroke="#84C351" strokeWidth={70} />
			<path d={`M450,470 L${450 + 300 * Math.sin(a)},${470 - 300 * Math.cos(a)}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
			<circle cx={450} cy={470} r={34} fill={INK} />
			<text x={130} y={530} textAnchor="middle" fontFamily={HAND} fontSize={62} fill={INK}>LOW</text>
			<text x={770} y={530} textAnchor="middle" fontFamily={HAND} fontSize={62} fill={INK}>HIGH</text>
		</svg>
	);
};
const Beetle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={300 * s} height={300 * s} viewBox="0 0 300 300" style={{display: 'block', overflow: 'visible'}}>
		<g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none">
			<path d="M90,130 L30,100 M90,170 L20,180 M100,210 L40,260 M210,130 L270,100 M210,170 L280,180 M200,210 L260,260 M130,70 L100,20 M170,70 L200,20" />
		</g>
		<ellipse cx={150} cy={86} rx={48} ry={36} fill={INK} />
		<ellipse cx={150} cy={175} rx={86} ry={100} fill="#3E8E3E" stroke={INK} strokeWidth={LW} />
		<path d="M150,80 V272" stroke={INK} strokeWidth={6} />
		<circle cx={134} cy={80} r={9} fill="#fff" />
		<circle cx={166} cy={80} r={9} fill="#fff" />
	</svg>
);
const StarBadge: React.FC<{w?: number; text: string}> = ({w = 520, text}) => {
	const pts = Array.from({length: 20}, (_, i) => {
		const r = i % 2 === 0 ? 250 : 200;
		const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
		return `${260 + r * Math.cos(a)},${260 + r * Math.sin(a)}`;
	}).join(' ');
	return (
		<div style={{position: 'relative', width: w, height: w}}>
			<svg width={w} height={w} viewBox="0 0 520 520" style={{position: 'absolute', overflow: 'visible'}}>
				<polygon points={pts} fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<circle cx={260} cy={260} r={170} fill="#FFE45C" stroke={INK} strokeWidth={7} />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: w * 0.16, color: INK}}>{text}</div>
		</div>
	);
};
const SubButton: React.FC<{w?: number; text?: string}> = ({w = 1000, text = 'SUBSCRIBE'}) => (
	<div style={{width: w, height: w * 0.26, background: RED, border: `12px solid ${INK}`, borderRadius: w * 0.07, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big('', w * 0.13, '#FFFFFF')}}>{text}</div>
);
const BellIcon: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={220 * s} height={240 * s} viewBox="0 0 220 240" style={{display: 'block', overflow: 'visible'}}>
		<path d="M110,20 C60,20 44,70 44,110 C44,150 30,170 14,186 L206,186 C190,170 176,150 176,110 C176,70 160,20 110,20 Z" fill="#FFD23F" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		<circle cx={110} cy={14} r={12} fill="#FFD23F" stroke={INK} strokeWidth={6} />
		<path d="M84,196 C84,232 136,232 136,196" fill="#FFD23F" stroke={INK} strokeWidth={LW} />
		<path d="M0,60 C-10,90 -6,120 6,140 M220,60 C230,90 226,120 214,140" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
	</svg>
);
const HistoryBook: React.FC<{w?: number}> = ({w = 640}) => (
	<svg width={w} height={w * 1.2} viewBox="0 0 640 770" style={{display: 'block', overflow: 'visible'}}>
		<path d="M60,40 L560,20 L590,700 L80,730 Z" fill="#F3EBD3" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		<path d="M40,50 L540,30 L560,720 L60,750 Z" fill="#7A2E2E" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		<rect x={120} y={90} width={360} height={110} rx={10} fill={GOLD} stroke={INK} strokeWidth={6} transform="rotate(-2 300 145)" />
		<text x={300} y={170} textAnchor="middle" fontFamily={HAND} fontSize={82} fill={INK} transform="rotate(-2 300 145)">HISTORY</text>
		{/* shifty face */}
		<ellipse cx={220} cy={380} rx={52} ry={40} fill="#fff" stroke={INK} strokeWidth={6} />
		<ellipse cx={390} cy={374} rx={52} ry={40} fill="#fff" stroke={INK} strokeWidth={6} />
		<circle cx={250} cy={386} r={16} fill={INK} />
		<circle cx={420} cy={380} r={16} fill={INK} />
		<path d="M168,344 L272,356 M338,350 L442,336" stroke={INK} strokeWidth={10} strokeLinecap="round" />
		<path d="M220,520 C270,550 340,550 400,500" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
	</svg>
);
const Glow: React.FC<{r?: number}> = ({r = 520}) => (
	<svg width={r * 2} height={r * 2} viewBox="-100 -100 200 200" style={{display: 'block', overflow: 'visible'}}>
		{Array.from({length: 12}, (_, i) => {
			const a = (i / 12) * Math.PI * 2;
			const b = a + Math.PI / 24;
			const c = a - Math.PI / 24;
			return <path key={i} d={`M0,0 L${100 * Math.cos(b)},${100 * Math.sin(b)} L${100 * Math.cos(c)},${100 * Math.sin(c)} Z`} fill="#FFE9A0" />;
		})}
	</svg>
);
// bowl with extra dark tint over the water (water darkens along the line)
const TintBowl: React.FC<{w: number; tint: number}> = ({w, tint}) => (
	<div style={{position: 'relative', width: w, height: w * 0.5}}>
		<Bowl w={w} dirty={tint > 0} />
		{tint > 0.3 && (
			<svg width={w} height={w * 0.5} viewBox="0 0 420 210" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<ellipse cx={210} cy={60} rx={196} ry={36} fill="#3E3522" opacity={tint * 0.55} />
			</svg>
		)}
	</div>
);
const Monk: React.FC<{h: number; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; arm?: 'up' | 'down' | 'out'; flip?: boolean}> = (p) => <Roman kind="monk" {...p} />;

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// "Now the best part. An English chronicle, attributed to John of Wallingford, ... complained about Danish men."
	e01_1: () => {
		const [hx, hy] = rp(760, 1100, 1000, 205, 190);
		return (
			<BG>
				<Base x={760} y={1100}><Monk h={1000} arm="out" eyes="angry" /></Base>
				<Base x={960} y={1090}><Desk w={1100} h={300} /></Base>
				<At x={1180} y={778}><div style={{width: 560, height: 40, background: F.bone, border: `8px solid ${INK}`, borderRadius: 10}} /></At>
				{/* scroll spills over the desk edge down to the floor */}
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d="M1150,770 L1560,770 L1560,1040 C1560,1066 1600,1070 1700,1070 L1940,1070 L1940,1110 L1150,1110 Z" fill={F.bone} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
				</svg>
				<Label text="COMPLAINTS" x={1355} y={860} size={72} />
				<Label text="1200s" x={1355} y={960} size={72} />
				<At x={hx + 20} y={hy - 120} rot={18}><Quill s={1.1} /></At>
				<T text="JOHN OF WALLINGFORD" />
			</BG>
		);
	},
	// "They combed their hair every day."
	e01_2: () => (
		<BG>
			{[420, 960, 1500].map((x, i) => {
				const [cx, cy] = rp(x, 1040, 600, 190, 180);
				return (
					<React.Fragment key={x}>
						<Base x={x} y={1040}><Roman kind="viking" h={600} arm="out" mouth="smile" /></Base>
						<At x={cx} y={cy} rot={-70 + i * 4}><Comb w={180} /></At>
						<At x={x - 130} y={360}><Sparkle s={0.7} /></At>
					</React.Fragment>
				);
			})}
			<T text="COMB: DAILY" />
		</BG>
	),
	// "They bathed every Saturday."
	e01_3: () => (
		<BG>
			<Base x={720} y={1060}><Roman kind="viking" h={700} arm="up" mouth="smile" /></Base>
			<Base x={720} y={1075}><TubFront w={820} /></Base>
			<At x={420} y={560}><Bubbles s={1.0} /></At>
			<At x={1460} y={580}><CircledCal text="SAT" s={1.9} /></At>
			<T text="BATH: SATURDAY" />
		</BG>
	),
	// KROG: "This bad? Krog confused."
	e02_1: () => (
		<BG>
			<CloseK x={760} p={{dirt: true, mouth: 'o', eyes: 'wide', brow: 'raised', left: 'scratch'}} />
			<At x={1440} y={300}><Sym kind="qq" s={1.6} /></At>
		</BG>
	),
	// KROG: "This sound like good."
	e02_2: () => (
		<BG>
			<MedK x={600} p={{dirt: true, right: 'thumb', mouth: 'grin'}} />
			<At x={1450} y={600}>
				<Paper w={560} h={640} rot={4}>
					<div style={{fontSize: 74, marginTop: 10}}>COMPLAINT</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 20}}><Comb w={150} /><Check s={0.7} /></div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14}}><Soap w={140} /><Check s={0.7} /></div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14}}><Tunic w={150} /><Check s={0.7} /></div>
				</Paper>
			</At>
			<T text="SOUNDS GOOD?" x={1450} y={110} />
		</BG>
	),
	// "The chronicler thought so too, and that was his problem."
	e03_1: () => {
		const [hx, hy] = rp(860, 1500, 1450, 100, 120);
		return (
			<BG>
				<Base x={860} y={1500}><Monk h={1450} eyes="angry" mouth="x" /></Base>
				<At x={hx + 380} y={hy - 330}><Sym kind="steam" s={1.6} /></At>
				<At x={hx - 300} y={hy - 260}><Sym kind="vein" s={1.4} /></At>
				<At x={1500} y={760} rot={-40}><Quill s={1.4} /></At>
				<At x={1720} y={800} rot={60}><Quill s={1.1} /></At>
				<At x={1610} y={690}><Sym kind="stars" s={0.8} /></At>
			</BG>
		);
	},
	// "He claimed it helped the Danes win over English noblewomen."
	e03_2: () => {
		const [tx, ty] = rp(980, 1040, 560, 100, 62);
		return (
			<BG>
				<Base x={560} y={1040}><Roman kind="viking" h={620} mouth="smile" /></Base>
				<At x={430} y={420}><Sparkle s={0.8} /></At>
				<Base x={980} y={1040}><Roman kind="vikingWoman" h={560} mouth="smile" flip /></Base>
				<At x={tx} y={ty}><Tiara w={130} /></At>
				<At x={770} y={330}><Sym kind="hearts" s={1.5} /></At>
				<Base x={1580} y={1040}><Monk h={460} mouth="x" eyes="angry" /></Base>
				<At x={1580} y={460}><RainCloud s={0.9} /></At>
				<T text="NOBLEWOMEN: WON OVER" x={770} y={110} />
			</BG>
		);
	},
	// KROG: "So wash make girl like Krog?"
	e04_1: () => (
		<BG>
			<CloseK x={700} p={{dirt: true, mouth: 'o', eyes: 'up', brow: 'raised'}} />
			<At x={1380} y={340}><Bulb s={1.3} /></At>
		</BG>
	),
	// KROG: "Krog want bath now." -> straight into the tub (last dirty moment = mud in the water)
	e04_2: () => (
		<BG>
			<MedK x={820} p={{right: 'shrug', hold: 'soap', mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
			<Base x={820} y={1080}><TubFront w={820} /></Base>
			<At x={360} y={560}><Bubbles s={1.1} /></At>
			<Base x={1600} y={1060}>
				<svg width={420} height={520} style={{display: 'block', overflow: 'visible'}}>
					<rect x={194} y={120} width={32} height={400} fill={F.club} stroke={INK} strokeWidth={LW} />
					<path d="M10,20 L410,8 L404,150 L16,160 Z" fill="#E9C98F" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
					<text x={210} y={110} textAnchor="middle" fontFamily={HAND} fontSize={76} fill={INK}>SATURDAY</text>
				</svg>
			</Base>
		</BG>
	),
	// "So an Englishman wrote down that Vikings were too clean, and it was unfair. Think about that."
	e05_1: () => {
		const [hx, hy] = rp(480, 1000, 640, 205, 190);
		return (
			<BG>
				<Base x={480} y={1000}><Monk h={640} arm="out" eyes="angry" mouth="x" /></Base>
				<Base x={1000} y={1060}><Desk w={1500} h={300} /></Base>
				<At x={1280} y={640} rot={-2}>
					<Paper w={820} h={560}>
						<div style={{fontSize: 120, lineHeight: 1.05}}>TOO CLEAN.</div>
						<div style={{fontSize: 120, lineHeight: 1.05, color: RED}}>UNFAIR.</div>
					</Paper>
				</At>
				<At x={hx + 60} y={hy - 160} rot={25}><Quill s={1.0} /></At>
				<At x={hx + 60} y={hy - 330} rot={-20}><Sym kind="motion" s={0.7} /></At>
				<At x={350} y={240}><Sym kind="steam" s={0.9} /></At>
			</BG>
		);
	},
	// "That was a complaint."
	e05_2: () => (
		<BG bg="#B5773E">
			<At x={960} y={540} rot={-3}>
				<Paper w={1000} h={960} curl={false}>
					<div style={{height: 0}} />
					<div style={{display: 'flex', alignItems: 'center', gap: 40, marginTop: -200}}><Comb w={260} /><Check s={1.0} /></div>
					<div style={{display: 'flex', alignItems: 'center', gap: 40, marginTop: 30}}><Soap w={240} /><Check s={1.0} /></div>
					<div style={{display: 'flex', alignItems: 'center', gap: 40, marginTop: 30}}><Tunic w={260} /><Check s={1.0} /></div>
				</Paper>
			</At>
			<At x={1040} y={880} rot={-8}><Stamp text="COMPLAINT" size={150} /></At>
			<At x={1360} y={230} rot={12}><Sparkle s={2.2} /></At>
		</BG>
	),
	// "Now the honest part."
	t01_1: () => (
		<BG>
			<At x={780} y={500}>
				<Board w={1180} h={700}>
					<div style={{fontFamily: HAND, fontSize: 130, color: INK}}>THE HONEST PART</div>
					<div style={{marginTop: 20}}><Magnifier s={1.1} /></div>
				</Board>
			</At>
			<Krog x={1620} y={1300} h={1000} p={{...VK, mouth: 'flat', eyes: 'side', brow: 'worried', flip: true}} />
			<At x={1500} y={300}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	// "In 922, the Arab traveller Ibn Fadlan met Scandinavian traders, called the Rus, on the Volga."
	t01_2: () => (
		<BG>
			<River y={380} h={250} />
			{[180, 720].map((vx) => <Base key={vx} x={750 + vx} y={480}><Roman kind="viking" h={270} mouth="smile" arm={vx < 400 ? 'up' : 'down'} /></Base>)}
			<Base x={1200} y={600}><Longship w={900} /></Base>
			{/* hull again on top so the crew stands inside the ship */}
			<div style={{position: 'absolute', left: 750, top: 150 + 236, width: 900, height: 230, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 0, top: -236}}><Longship w={900} /></div>
			</div>
			<Label text="VOLGA" x={380} y={520} size={90} />
			<Base x={420} y={1060}><Roman kind="traveller" h={500} arm="up" mouth="smile" flip /></Base>
			<Label text="IBN FADLAN" x={860} y={880} size={76} />
			<T text="922" size={120} y={100} />
		</BG>
	),
	// "And he called them filthy."
	t01_3: () => {
		const [nx, ny] = rp(760, 1500, 1400, 100, 128);
		return (
			<BG>
				<Base x={760} y={1500}><Roman kind="traveller" h={1400} eyes="angry" mouth="x" /></Base>
				<Base x={nx + 40} y={ny + 380}><PinchHand s={1.5} /></Base>
				<At x={1400} y={760}><StinkLines s={1.4} /></At>
				<At x={1270} y={560}><Fly s={1.3} /></At>
				<At x={1560} y={640}><Fly s={1.1} /></At>
				<Word text="FILTHY" x={1500} y={250} size={150} big color="#7FA05A" />
			</BG>
		);
	},
	// KROG: "Vikings dirty?"
	t02_1: () => (
		<BG>
			<MedK x={960} p={{right: 'shrug', left: 'shrug', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<Word text="!!" x={1460} y={300} size={200} big color={RED} />
		</BG>
	),
	// KROG: "Krog feel better. Krog not alone."
	t02_2: () => (
		<BG>
			<Krog x={640} y={1080} h={780} p={{...VK, right: 'thumb', mouth: 'grin', eyes: 'closed', brow: 'raised'}} />
			<Base x={1380} y={1080}><Roman kind="viking" h={680} mouth="smile" /></Base>
			<At x={1380} y={300}><StinkLines s={1.0} /></At>
			<At x={1600} y={520}><Fly s={1.0} /></At>
			<At x={1160} y={460}><Fly s={0.9} /></At>
			<At x={1010} y={300}><Sym kind="hearts" s={1.0} /></At>
		</BG>
	),
	// "Here is what he saw. Every morning a servant brought one big bowl of water. Each man washed his face and hair in it,"
	t03_1: () => {
		const [hx, hy] = rp(760, 1080, 720, 100, 62);
		return (
			<BG>
				<Base x={760} y={1080}><Roman kind="modern" h={720} arm="up" mouth="flat" /></Base>
				<Base x={hx - 20} y={hy + 90}><Bowl w={600} /></Base>
				<At x={1640} y={220}>
					<svg width={220} height={220} viewBox="0 0 220 220" style={{display: 'block', overflow: 'visible'}}>
						{Array.from({length: 8}, (_, i) => {
							const a = (i / 8) * Math.PI * 2;
							return <path key={i} d={`M${110 + 70 * Math.cos(a)},${110 + 70 * Math.sin(a)} L${110 + 104 * Math.cos(a)},${110 + 104 * Math.sin(a)}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
						})}
						<circle cx={110} cy={110} r={52} fill="#FFD23F" stroke={INK} strokeWidth={LW} />
					</svg>
				</At>
				<Label text="1 BIG BOWL" x={1360} y={420} size={96} />
				<At x={1020} y={450} rot={185}><Arrow w={150} /></At>
			</BG>
		);
	},
	// "blew his nose, and spat in it."
	t03_2: () => {
		const [mx, my] = rp(700, 1560, 1400, 100, 150);
		return (
			<BG>
				<Base x={700} y={1560}><Roman kind="viking" h={1400} mouth="o" /></Base>
				<At x={mx + 330} y={my + 90} rot={10}><Drops s={1.4} /></At>
				<Base x={1380} y={1140}><Bowl w={900} dirty /></Base>
				<Word text="ptui!" x={1440} y={420} size={110} />
			</BG>
		);
	},
	// "Then the bowl went to the next man."
	t03_3: () => (
		<BG>
			{[300, 740, 1180, 1620].map((x, i) => (
				<React.Fragment key={x}>
					<Base x={x} y={1050}><Roman kind="viking" h={560} mouth={i === 3 ? 'o' : 'smile'} eyes={i === 3 ? 'wide' : 'dot'} /></Base>
					<Base x={x} y={950}><TintBowl w={260} tint={i / 3} /></Base>
					{i < 3 && <At x={x + 220} y={870}><Arrow w={100} /></At>}
				</React.Fragment>
			))}
			<T text="NEXT MAN" />
		</BG>
	),
	// KROG: "Ew."
	t04_1: () => (
		<BG>
			<CloseK x={760} p={{mouth: 'frown', eyes: 'squint', brow: 'angry'}} />
			<Word text="EW" x={1480} y={380} size={260} big color="#84C351" />
		</BG>
	),
	// KROG: "Krog want own bowl. Krog want small bowl."
	t04_2: () => {
		const [px, py] = kp(720, 1110, 860, 640, 300);
		return (
			<BG>
				<MedK x={720} p={{right: 'shrug', mouth: 'open', eyes: 'wide', brow: 'worried'}} />
				<Base x={px} y={py + 30}><Bowl w={230} /></Base>
				<Label text="MY BOWL" x={px + 260} y={py - 200} size={96} />
				<At x={px + 120} y={py - 110} rot={150}><Arrow w={150} /></At>
			</BG>
		);
	},
	// "He also called them tall as date palms."
	t05_1: () => (
		<BG>
			<Base x={1300} y={1060}><DatePalm h={860} /></Base>
			<Base x={820} y={1060}><Roman kind="viking" h={840} mouth="smile" /></Base>
			<Base x={300} y={1060}><Roman kind="traveller" h={400} eyes="wide" mouth="o" /></Base>
			<T text="TALL AS DATE PALMS" y={100} size={84} />
		</BG>
	),
	// "So, gross for us, clean for the nine hundreds. Same people, different standard."
	t05_2: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute'}}><path d="M960,40 V1040" stroke={INK} strokeWidth={10} strokeDasharray="30 22" /></svg>
			{[480, 1440].map((x, i) => (
				<React.Fragment key={x}>
					<Base x={x - 110} y={1050}><Roman kind="viking" h={720} mouth="smile" /></Base>
					<Base x={x + 200} y={1060}><Bowl w={330} dirty /></Base>
					<Word text={i === 0 ? '900s: CLEAN' : 'NOW: GROSS'} x={x} y={130} size={100} color={i === 0 ? GREEN : RED} />
					<At x={x + 260} y={330}>{i === 0 ? <Check s={1.1} /> : <RedX w={130} h={130} />}</At>
				</React.Fragment>
			))}
		</BG>
	),
	// "The routine was the point."
	t05_3: () => (
		<BG>
			<At x={960} y={620}><WeekStrip w={1700} /></At>
			<T text="THE ROUTINE WAS THE POINT" y={130} />
		</BG>
	),
	// "So here is the Viking routine. Wash at least weekly."
	x01_1: () => (
		<BG>
			<Base x={960} y={1060}>
				<div style={{position: 'relative', width: 1100, height: 495}}>
					<svg width={1100} height={495} style={{position: 'absolute', overflow: 'visible'}}>
						<ellipse cx={550} cy={60} rx={500} ry={70} fill={WATER} stroke={INK} strokeWidth={LW} />
					</svg>
					<div style={{position: 'absolute', left: 0, top: 0}}><TubFront w={1100} /></div>
				</div>
			</Base>
			<At x={1480} y={470} rot={-10}><Soap w={260} /></At>
			<T text="1. WASH WEEKLY" size={110} y={150} />
		</BG>
	),
	// "Comb daily."
	x01_2: () => (
		<BG>
			<At x={900} y={640} rot={-14}><Comb w={1250} /></At>
			<At x={1700} y={220}><Check s={1.4} /></At>
			<T text="2. COMB DAILY" size={110} y={130} />
		</BG>
	),
	// "Wear clean clothes."
	x01_3: () => (
		<BG>
			<Base x={600} y={1040}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Tunic w={560} color={RED} />
					<Tunic w={600} color="#4E8A55" />
					<Tunic w={640} color={NAVY} />
				</div>
			</Base>
			<At x={330} y={500}><Sparkle s={1.2} /></At>
			<At x={900} y={440}><Sparkle s={0.9} /></At>
			<Word text={'3. CLEAN\nCLOTHES'} x={1400} y={540} size={140} />
		</BG>
	),
	// "Keep small grooming tools."
	x01_4: () => (
		<BG>
			<Base x={1260} y={1050}><Pouch w={640} /></Base>
			<Word text={'4. GROOMING\nTOOLS'} x={560} y={540} size={130} />
		</BG>
	),
	// KROG: "Krog do all."
	x02_1: () => (
		<BG>
			<At x={640} y={560}>
				<Board w={1000} h={820}>
					{['WASH WEEKLY', 'COMB DAILY', 'CLEAN CLOTHES', 'GROOMING TOOLS'].map((t) => (
						<div key={t} style={{display: 'flex', alignItems: 'center', width: 820, marginBottom: 18}}>
							<div style={{width: 96, height: 96, background: '#fff', border: `7px solid ${INK}`, borderRadius: 12, position: 'relative', flexShrink: 0}}>
								<div style={{position: 'absolute', left: -6, top: -24}}><Check s={0.9} /></div>
							</div>
							<div style={{fontFamily: HAND, fontSize: 92, color: INK, marginLeft: 40}}>{t}</div>
						</div>
					))}
				</Board>
			</At>
			<Krog x={1530} y={1110} h={860} p={{...VK, right: 'fistUp', mouth: 'grin', flip: true}} />
			<Word text="4/4" x={1560} y={150} size={140} big color={GREEN} />
		</BG>
	),
	// KROG: "Krog wash. Krog comb."
	x02_2: () => {
		const [hx, hy] = kp(760, 1560, 1500, 352, 224);
		return (
			<BG>
				<CloseK x={760} p={{right: 'shrug', hold: 'soap', mouth: 'grin', eyes: 'closed', brow: 'raised'}} alt={{at: 42, p: {hold: 'comb', eyes: 'normal', mouth: 'smirk', brow: 'raised'}}} />
				<At x={hx - 330} y={hy - 220}><Bubbles s={1.3} /></At>
				<At x={hx + 120} y={hy - 400}><Bubbles s={0.9} /></At>
			</BG>
		);
	},
	// KROG: "Krog new Krog."
	x02_3: () => (
		<BG>
			<Krog x={760} y={1020} h={620} p={{...VK, right: 'thumb', mouth: 'smirk', shades: true}} />
			{[[460, 360, 1.2], [1080, 300, 0.9], [420, 760, 0.8], [1120, 700, 1.1], [760, 200, 0.7]].map(([x, y, s], i) => <At key={i} x={x} y={y}><Sparkle s={s} /></At>)}
			<At x={1520} y={470}>
				<div style={{width: 480, padding: '20px 0', background: '#fff', border: `8px solid ${INK}`, borderRadius: 24, textAlign: 'center', fontFamily: HAND, fontSize: 104, color: INK}}>FLIES: 0</div>
			</At>
			<Base x={1520} y={1050}><Fly s={3} dead /></Base>
		</BG>
	),
	// "And notice what the English chronicler complained about."
	x03_1: () => {
		const [hx, hy] = rp(700, 1100, 820, 205, 190);
		return (
			<BG>
				<Base x={700} y={1100}><Monk h={820} arm="out" eyes="angry" mouth="x" /></Base>
				<At x={hx + 210} y={hy - 30} rot={4}>
					<Paper w={460} h={300}>
						<div style={{fontSize: 70}}>COMPLAINT</div>
						<div style={{fontSize: 56}}>too clean</div>
					</Paper>
				</At>
				<At x={980} y={300}><Sym kind="steam" s={1.2} /></At>
			</BG>
		);
	},
	// "It made them more attractive."
	x03_2: () => {
		const f = useCurrentFrame();
		const v = interpolate(f, [0, 6, 10, 16], [0.08, 0.5, 0.42, 0.93], {extrapolateRight: 'clamp'});
		return (
			<BG>
				<At x={960} y={620}><Gauge w={1250} v={v} /></At>
				<T text="ATTRACTIVE-O-METER" y={130} size={110} />
			</BG>
		);
	},
	// "That is not a bug, Krog. That is the feature."
	x03_3: () => (
		<BG>
			<At x={380} y={520}><Beetle s={1.3} /></At>
			<At x={380} y={520}><RedX w={420} h={420} /></At>
			<Label text="BUG" x={380} y={860} size={100} />
			<Krog x={960} y={1060} h={640} p={{...VK, right: 'point', mouth: 'o', eyes: 'side', brow: 'raised'}} />
			<At x={1540} y={520}><StarBadge w={560} text="FEATURE" /></At>
		</BG>
	),
	// KROG: "Krog feature now."
	x04_1: () => (
		<BG>
			<CloseK x={820} p={{right: 'point', mouth: 'smirk', shades: true}} />
			<At x={1520} y={300}><Sym kind="hearts" s={1.6} /></At>
			<At x={300} y={320}><Sparkle s={1.4} /></At>
		</BG>
	),
	// KROG: "Krog feature now."
	x04_2: () => {
		const [hx, hy] = kp(960, 1110, 860, 352, 260);
		return (
			<BG>
				<At x={hx} y={hy}><Glow r={720} /></At>
				<MedK x={960} p={{right: 'thumb', left: 'fistUp', mouth: 'grin', hat: 'viking'}} />
				<At x={500} y={420}><Sparkle s={1.2} /></At>
				<At x={1460} y={300}><Sparkle s={1.0} /></At>
			</BG>
		);
	},
	// "If you liked this, subscribe."
	z01_1: () => (
		<BG>
			<At x={860} y={540}><SubButton w={1100} /></At>
			<At x={1600} y={520}><BellIcon s={1.3} /></At>
		</BG>
	),
	// "Next time, we find out what else history lied to you about."
	z01_2: () => (
		<BG>
			<Base x={1120} y={1040}><HistoryBook w={620} /></Base>
			<At x={1400} y={360}><Sym kind="sweat" s={0.8} /></At>
			<Word text="?" x={500} y={560} size={620} big color={GOLD} />
		</BG>
	),
	// KROG: "Krog subscribe."
	z02_1: () => {
		const [fx, fy] = kp(500, 1560, 1500, 616, 356);
		return (
			<BG>
				<CloseK x={500} p={{right: 'point', mouth: 'grin', brow: 'raised', hat: 'viking', shades: true}} />
				<At x={fx + 390} y={fy}><SubButton w={540} /></At>
				<At x={fx + 150} y={fy - 150}><Sym kind="stars" s={0.6} /></At>
			</BG>
		);
	},
	// KROG: "Krog also keep bowl."
	z02_2: () => {
		const [px, py] = kp(760, 1110, 860, 640, 300);
		return (
			<BG>
				<MedK x={760} p={{right: 'shrug', mouth: 'smirk', eyes: 'side', hat: 'viking'}} />
				<Base x={px} y={py + 30}><Bowl w={230} /></Base>
				<Label text="MY BOWL" x={px + 260} y={py - 200} size={96} />
				<At x={px + 120} y={py - 110} rot={150}><Arrow w={150} /></At>
			</BG>
		);
	},
	// KROG: "Krog not share bowl."
	z02_3: () => (
		<BG>
			<Base x={960} y={1000}><Bowl w={1200} /></Base>
			<At x={960} y={780} rot={-4}>
				<div style={{position: 'relative', padding: '20px 50px', background: '#fff', border: `8px solid ${INK}`, fontFamily: HAND, fontSize: 110, color: RED, whiteSpace: 'nowrap'}}>
					DO NOT SHARE
					<div style={{position: 'absolute', left: -40, top: -24, width: 140, height: 44, background: 'rgba(240,230,170,0.9)', transform: 'rotate(-30deg)', border: `3px solid ${INK}`}} />
					<div style={{position: 'absolute', right: -40, top: -24, width: 140, height: 44, background: 'rgba(240,230,170,0.9)', transform: 'rotate(30deg)', border: `3px solid ${INK}`}} />
				</div>
			</At>
			<At x={1560} y={320}><Drops s={1.4} /></At>
			<At x={1560} y={320}><RedX w={260} h={260} /></At>
		</BG>
	),
	// KROG: "Stay Krog."
	z03_1: () => (
		<BG>
			<Krog x={960} y={1200} h={980} p={{...VK, right: 'wave', mouth: 'grin', hat: 'viking', shades: true}} />
			<At x={560} y={520}><Sparkle s={1.2} /></At>
			<At x={1420} y={560}><Sparkle s={0.9} /></At>
			<T text="STAY KROG" size={130} y={120} />
		</BG>
	),
};
export const _unusedC = [Pop, ANTLER];
