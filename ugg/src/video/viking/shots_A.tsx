import React from 'react';
// Viking video, builder group A: chapters hook (h..), myth (m..) and Saturday (s..). Every key = shot id from shots.json.
import {BG, Med, Close, T, Label, RedX, Arrow, Krog, Word, Rock, Roman, Bubble, Board, Sym, At, Pop, Stamp, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Comb, Helmet} from './props';

const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';
const GREEN = '#7FA05A';
const BLUE = '#3F6E8C';
const WOOD = '#8A5A34';
const WATER = '#9ED3EC';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// bottom centre of a child placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
	<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// Krog continuity presets
const VK: KrogFlatProps = {costume: 'viking', dirt: true};
const VKH: KrogFlatProps = {costume: 'viking', dirt: true, hat: 'horns'};

// green stink lines
const Stink: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={260 * s} height={200 * s} viewBox="0 0 260 200" style={{display: 'block', overflow: 'visible'}}>
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M${40 + i * 90},200 c-22,-30 22,-50 0,-80 c-22,-30 22,-50 0,-80`} fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
		))}
	</svg>
);
const Fly: React.FC<{s?: number; dead?: boolean}> = ({s = 1, dead}) => (
	<svg width={80 * s} height={70 * s} viewBox="-40 -40 80 70" style={{display: 'block', overflow: 'visible'}}>
		<ellipse cx={-13} cy={-16} rx={15} ry={10} fill="#fff" stroke={INK} strokeWidth={4} />
		<ellipse cx={13} cy={-16} rx={15} ry={10} fill="#fff" stroke={INK} strokeWidth={4} />
		<circle r={14} fill={INK} />
		{dead && <path d="M-9,-5 l7,7 M-2,-5 l-7,7 M3,-5 l7,7 M10,-5 l-7,7" stroke="#fff" strokeWidth={3} />}
		{dead && <path d="M-10,14 l-6,12 M0,14 v14 M10,14 l6,12" stroke={INK} strokeWidth={4} />}
	</svg>
);
// stinky Viking stereotype = Roman 'viking' + stink + flies
const StinkViking: React.FC<{h: number; arm?: 'up' | 'down' | 'out' | 'stab'; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'}> = ({h, arm = 'down', mouth = 'smile'}) => {
	const k = h / 300;
	return (
		<div style={{position: 'relative', width: 200 * k, height: 300 * k}}>
			<div style={{position: 'absolute', left: 0, top: 0}}><Roman kind="viking" h={h} mouth={mouth} arm={arm} /></div>
			{[[70, 200], [126, 222], [96, 246]].map(([x, y], i) => (
				<div key={i} style={{position: 'absolute', left: x * k - 10 * k, top: y * k - 6 * k, width: 20 * k, height: 12 * k, borderRadius: '50%', background: '#7A5C3E', opacity: 0.75}} />
			))}
			<div style={{position: 'absolute', left: 100 * k, top: 30 * k, transform: 'translate(-50%,-100%)'}}><Stink s={k * 0.42} /></div>
			<div style={{position: 'absolute', left: 4 * k, top: 60 * k}}><Fly s={k * 0.22} /></div>
			<div style={{position: 'absolute', left: 170 * k, top: 150 * k}}><Fly s={k * 0.22} /></div>
		</div>
	);
};

const Podium: React.FC<{w: number; h: number; n: string; color?: string}> = ({w, h, n, color = GOLD}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<Svg w={w} h={h}><rect x={4} y={4} width={w - 8} height={h + 20} fill={color} stroke={INK} strokeWidth={LW} /></Svg>
		<div style={{position: 'absolute', left: 0, top: 16, width: w, textAlign: 'center', fontFamily: BIG, fontSize: Math.min(120, h * 0.6), color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>{n}</div>
	</div>
);

const SoapBar: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={240 * s} height={170 * s} viewBox="0 0 240 170" style={{display: 'block', overflow: 'visible'}}>
		<rect x={20} y={60} width={200} height={100} rx={34} fill="#F7B8D0" stroke={INK} strokeWidth={8} />
		<path d="M50,84 C90,76 150,76 190,84" fill="none" stroke="#fff" strokeWidth={8} />
		{[[50, 34, 22], [110, 20, 16], [168, 36, 24], [206, 8, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#E6F6FC" stroke={INK} strokeWidth={5} />)}
	</svg>
);

const Puddle: React.FC<{w?: number}> = ({w = 520}) => (
	<Svg w={w} h={w * 0.28}>
		<path d={`M${w * 0.06},${w * 0.16} C${w * 0.02},${w * 0.04} ${w * 0.4},${w * 0.0} ${w * 0.55},${w * 0.05} C${w * 0.8},${w * 0.01} ${w * 1.0},${w * 0.1} ${w * 0.92},${w * 0.18} C${w * 0.86},${w * 0.27} ${w * 0.2},${w * 0.28} ${w * 0.06},${w * 0.16} Z`} fill={WATER} stroke={INK} strokeWidth={LW} />
		<path d={`M${w * 0.2},${w * 0.1} l${w * 0.12},0 M${w * 0.6},${w * 0.17} l${w * 0.1},0`} stroke="#fff" strokeWidth={8} />
	</Svg>
);

// warning sign on a post
const WarnSign: React.FC<{lines: string[]; w?: number; size?: number; post?: number}> = ({lines, w = 460, size = 66, post = 200}) => {
	const bh = lines.length * size * 1.1 + 40;
	return (
		<div style={{position: 'relative', width: w, height: bh + post}}>
			<svg width={w} height={bh + post} style={{position: 'absolute', overflow: 'visible'}}>
				<rect x={w / 2 - 14} y={bh - 10} width={28} height={post + 10} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={6} y={6} width={w - 12} height={bh - 12} rx={14} fill={GOLD} stroke={INK} strokeWidth={LW} />
			</svg>
			<div style={{position: 'absolute', left: 0, top: 18, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: HAND, fontSize: size, lineHeight: 1.1, color: INK}}>
				{lines.map((l) => <div key={l}>{l}</div>)}
			</div>
		</div>
	);
};

// pointing hand coming in from the right edge (finger tip at the left end)
const EdgeHand: React.FC<{w?: number; offer?: boolean}> = ({w = 760}) => (
	<Svg w={w} h={260}>
		<path d={`M${w},90 L300,96 C260,96 250,150 270,170 L300,200 C320,230 360,240 420,236 L${w},226 Z`} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M300,96 L40,100 C10,102 10,150 40,152 L310,150" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M296,150 C270,150 266,190 296,194 L360,194" fill={F.skin} stroke={INK} strokeWidth={6} />
		<path d={`M${w - 120},84 L${w - 120},232`} stroke={INK} strokeWidth={6} />
		<rect x={w - 120} y={80} width={130} height={156} fill={BLUE} stroke={INK} strokeWidth={LW} />
	</Svg>
);

// grabbing hand from the lower-left
const GrabHand: React.FC = () => (
	<Svg w={620} h={360}>
		<rect x={-20} y={150} width={180} height={160} fill="#2A2230" stroke={INK} strokeWidth={LW} />
		<path d="M150,140 L420,120 C470,118 480,170 440,180 L330,190 L470,200 C510,204 510,250 470,252 L330,256 L440,268 C480,272 480,320 440,320 L150,320 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M260,128 C300,60 380,70 360,124" fill={F.skin} stroke={INK} strokeWidth={LW} />
	</Svg>
);

const LootBag: React.FC = () => (
	<Svg w={420} h={360}>
		<path d="M70,350 C10,330 20,210 90,150 L150,110 C140,90 150,70 210,70 C270,70 280,90 270,110 L330,150 C400,210 410,330 350,350 Z" fill="#C9A26A" stroke={INK} strokeWidth={LW} />
		<path d="M150,110 C190,124 230,124 270,110" fill="none" stroke={INK} strokeWidth={10} />
		<path d="M140,200 C200,180 240,186 290,210" fill="none" stroke={INK} strokeWidth={5} opacity={0.4} />
	</Svg>
);

const Scroll: React.FC<{w?: number; h?: number; title?: string; rows?: number; size?: number}> = ({w = 640, h = 800, title, rows = 5, size = 80}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<Svg w={w} h={h}>
			<rect x={30} y={40} width={w - 60} height={h - 80} fill={F.bone} stroke={INK} strokeWidth={LW} />
			<rect x={10} y={10} width={w - 20} height={50} rx={25} fill="#E0CFA3" stroke={INK} strokeWidth={LW} />
			<rect x={10} y={h - 60} width={w - 20} height={50} rx={25} fill="#E0CFA3" stroke={INK} strokeWidth={LW} />
			{Array.from({length: rows}, (_, i) => {
				const y = (title ? 0.32 : 0.16) * h + i * ((h * (title ? 0.56 : 0.7)) / rows);
				return (
					<g key={i}>
						<rect x={70} y={y} width={h * 0.06} height={h * 0.06} fill="#fff" stroke={INK} strokeWidth={6} />
						<path d={`M${90 + h * 0.06},${y + h * 0.03} C${w * 0.4},${y + h * 0.01} ${w * 0.6},${y + h * 0.05} ${w - 80},${y + h * 0.03}`} fill="none" stroke={INK} strokeWidth={7} />
					</g>
				);
			})}
		</Svg>
		{title && <div style={{position: 'absolute', left: 0, top: h * 0.1, width: w, textAlign: 'center', fontFamily: HAND, fontSize: size, color: INK}}>{title}</div>}
	</div>
);

const Tag: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 70, color = GOLD}) => (
	<div style={{position: 'relative', padding: `8px 30px 8px 60px`, background: color, border: `7px solid ${INK}`, borderRadius: 14, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>
		<div style={{position: 'absolute', left: 16, top: '50%', width: 22, height: 22, marginTop: -11, borderRadius: '50%', background: F.bg, border: `5px solid ${INK}`}} />
		{text}
	</div>
);

const Curtains: React.FC<{w: number; h: number}> = ({w, h}) => (
	<Svg w={w} h={h}>
		<path d={`M0,0 H${w * 0.24} C${w * 0.2},${h * 0.3} ${w * 0.08},${h * 0.5} ${w * 0.12},${h} H0 Z`} fill={RED} stroke={INK} strokeWidth={LW} />
		<path d={`M${w},0 H${w * 0.76} C${w * 0.8},${h * 0.3} ${w * 0.92},${h * 0.5} ${w * 0.88},${h} H${w} Z`} fill={RED} stroke={INK} strokeWidth={LW} />
		<path d={`M0,0 H${w} V${h * 0.1} C${w * 0.75},${h * 0.16} ${w * 0.25},${h * 0.16} 0,${h * 0.1} Z`} fill="#9E1820" stroke={INK} strokeWidth={LW} />
	</Svg>
);

// horns drawn over a Roman 'viking' head (h = figure height)
const RomanHorns: React.FC<{h: number}> = ({h}) => {
	const k = h / 300;
	return (
		<svg width={200 * k} height={300 * k} viewBox="0 0 200 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round">
			<path d="M52,90 C14,84 2,40 16,6 C26,40 44,56 62,62 Z M148,90 C186,84 198,40 184,6 C174,40 156,56 138,62 Z" fill={F.bone} stroke={INK} strokeWidth={6} />
		</svg>
	);
};

const Book: React.FC<{text: string; w?: number}> = ({text, w = 420}) => (
	<div style={{position: 'relative', width: w, height: w * 1.25}}>
		<Svg w={w} h={w * 1.25}>
			<rect x={30} y={10} width={w - 40} height={w * 1.25 - 20} rx={14} fill="#6B4A2E" stroke={INK} strokeWidth={LW} />
			<rect x={10} y={10} width={50} height={w * 1.25 - 20} rx={10} fill="#4E3420" stroke={INK} strokeWidth={LW} />
			<rect x={90} y={w * 0.3} width={w - 140} height={w * 0.3} rx={8} fill={F.bone} stroke={INK} strokeWidth={6} />
		</Svg>
		<div style={{position: 'absolute', left: 60, top: w * 0.3, width: w - 80, height: w * 0.3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: w * 0.16, color: INK}}>{text}</div>
	</div>
);

const Stage: React.FC<{w?: number}> = ({w = 640}) => (
	<div style={{position: 'relative', width: w, height: w * 0.9}}>
		<Svg w={w} h={w * 0.9}>
			<rect x={10} y={w * 0.72} width={w - 20} height={w * 0.16} fill={WOOD} stroke={INK} strokeWidth={LW} />
		</Svg>
		<div style={{position: 'absolute', left: 0, top: 0}}><Curtains w={w} h={w * 0.74} /></div>
	</div>
);

const Check: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={140 * s} height={120 * s} viewBox="0 0 140 120" style={{display: 'block', overflow: 'visible'}}>
		<path d="M14,64 L52,104 L128,14" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
		<path d="M14,64 L52,104 L128,14" fill="none" stroke="#3E9E4A" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const BinWithHelmet: React.FC = () => (
	<div style={{position: 'relative', width: 420, height: 560}}>
		<div style={{position: 'absolute', left: 60, top: 30, transform: 'rotate(-18deg)'}}><Helmet w={300} horns /></div>
		<Svg w={420} h={560}>
			<path d="M40,220 L380,220 L350,556 L70,556 Z" fill="#9AA3AA" stroke={INK} strokeWidth={LW} />
			<rect x={20} y={196} width={380} height={40} rx={10} fill="#B9C0C5" stroke={INK} strokeWidth={LW} />
			{[130, 210, 290].map((x) => <path key={x} d={`M${x},270 L${x + (x - 210) * 0.08},520`} stroke={INK} strokeWidth={6} />)}
		</Svg>
	</div>
);

// stone week tablet; cells = labels, circle = index circled in red
const WeekTablet: React.FC<{cells: string[]; w?: number; size?: number; circle?: number; head?: string}> = ({cells, w = 1300, size = 70, circle = -1, head}) => {
	const cw = (w - 60) / cells.length;
	const hh = head ? 120 : 0;
	const h = cw * 1.25 + 60 + hh;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h}>
				<path d={`M20,24 C10,6 ${w / 2},10 ${w - 20},14 C${w - 4},20 ${w - 6},${h / 2} ${w - 10},${h - 20} C${w / 2},${h - 4} 30,${h - 8} 14,${h - 22} C6,${h / 2} 8,40 20,24 Z`} fill={F.rock} stroke={INK} strokeWidth={10} />
				{cells.map((_, i) => <rect key={i} x={30 + i * cw + 6} y={30 + hh} width={cw - 12} height={cw * 1.25} rx={10} fill={F.bone} stroke={INK} strokeWidth={6} />)}
				{circle >= 0 && <ellipse cx={30 + circle * cw + cw / 2} cy={30 + hh + cw * 0.625} rx={cw * 0.62} ry={cw * 0.78} fill="none" stroke={RED} strokeWidth={14} transform={`rotate(-8 ${30 + circle * cw + cw / 2} ${30 + hh + cw * 0.625})`} />}
			</Svg>
			{head && <div style={{position: 'absolute', left: 0, top: 22, width: w, textAlign: 'center', fontFamily: HAND, fontSize: 86, color: INK}}>{head}</div>}
			{cells.map((c, i) => (
				<div key={i} style={{position: 'absolute', left: 30 + i * cw, top: 30 + hh, width: cw, height: cw * 1.25, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: size, color: INK}}>{c}</div>
			))}
		</div>
	);
};

const RuneStone: React.FC<{h?: number}> = ({h = 560}) => (
	<Svg w={h * 0.62} h={h}>
		<path d={`M${h * 0.08},${h} C${h * 0.02},${h * 0.5} ${h * 0.08},${h * 0.08} ${h * 0.3},${h * 0.02} C${h * 0.5},${h * -0.01} ${h * 0.6},${h * 0.3} ${h * 0.56},${h} Z`} fill={F.rock} stroke={INK} strokeWidth={LW} />
		<path d={`M${h * 0.14},${h * 0.9} C${h * 0.1},${h * 0.5} ${h * 0.16},${h * 0.16} ${h * 0.31},${h * 0.12} C${h * 0.46},${h * 0.1} ${h * 0.52},${h * 0.4} ${h * 0.5},${h * 0.9}`} fill="none" stroke={RED} strokeWidth={14} />
		<g stroke={INK} strokeWidth={7} fill="none">
			<path d={`M${h * 0.22},${h * 0.32} v${h * 0.14} M${h * 0.22},${h * 0.34} l${h * 0.06},${h * 0.05} M${h * 0.34},${h * 0.3} v${h * 0.16} M${h * 0.34},${h * 0.32} l${h * 0.06},${h * 0.04} l-${h * 0.06},${h * 0.04}`} />
			<path d={`M${h * 0.22},${h * 0.56} v${h * 0.14} M${h * 0.2},${h * 0.6} l${h * 0.08},${h * 0.06} M${h * 0.36},${h * 0.54} v${h * 0.16} M${h * 0.36},${h * 0.6} l${h * 0.06},-${h * 0.05}`} />
		</g>
	</Svg>
);

const Tub: React.FC<{w?: number}> = ({w = 1300}) => (
	<Svg w={w} h={w * 0.42}>
		<path d={`M20,60 L${w - 20},60 L${w - 70},${w * 0.42} L70,${w * 0.42} Z`} fill={WOOD} stroke={INK} strokeWidth={LW} />
		{[0.3, 0.5, 0.7].map((f) => <path key={f} d={`M${w * f},64 L${w * f + (f - 0.5) * 60},${w * 0.42}`} stroke={INK} strokeWidth={6} />)}
		<rect x={24} y={130} width={w - 48} height={34} fill="#6B6B6B" stroke={INK} strokeWidth={6} />
		<ellipse cx={w / 2} cy={60} rx={w / 2 - 20} ry={34} fill={WATER} stroke={INK} strokeWidth={LW} />
		{[[0.12, 40, 34], [0.22, 30, 40], [0.78, 34, 44], [0.88, 40, 30], [0.68, 26, 26]].map(([f, y, r], i) => <circle key={i} cx={w * f} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={6} />)}
	</Svg>
);

const Duck: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={200 * s} height={170 * s} viewBox="0 0 200 170" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round">
		<path d="M20,110 C20,160 180,170 180,110 C180,80 150,78 130,90 C150,60 140,20 100,20 C60,20 56,70 80,90 C50,80 20,80 20,110 Z" fill="#FFD23F" stroke={INK} strokeWidth={7} />
		<path d="M136,46 L182,50 L140,66 Z" fill="#F28C28" stroke={INK} strokeWidth={6} />
		<circle cx={116} cy={44} r={7} fill={INK} />
		<path d="M60,118 C80,130 110,130 130,116" fill="none" stroke={INK} strokeWidth={5} />
	</svg>
);

type FlagKind = 'dk' | 'no' | 'se';
const Flag: React.FC<{kind: FlagKind; w?: number}> = ({kind, w = 220}) => {
	const h = w * 0.7;
	const bg = kind === 'se' ? '#2D6CC0' : RED;
	const cx = w * 0.36;
	return (
		<Svg w={w} h={h}>
			<rect x={0} y={0} width={w} height={h} fill={bg} />
			{kind === 'no' && <path d={`M${cx},0 V${h} M0,${h / 2} H${w}`} stroke="#fff" strokeWidth={h * 0.26} />}
			<path d={`M${cx},0 V${h} M0,${h / 2} H${w}`} stroke={kind === 'se' ? '#FFD23F' : kind === 'no' ? '#1F3F8C' : '#fff'} strokeWidth={kind === 'no' ? h * 0.13 : h * 0.18} />
			<rect x={0} y={0} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
		</Svg>
	);
};
// person holding a flag on a pole
const FlagPerson: React.FC<{kind: FlagKind; h?: number; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'}> = ({kind, h = 620, mouth = 'smile'}) => {
	const k = h / 300;
	const hx = 40 * k;
	const hy = 100 * k;
	return (
		<div style={{position: 'relative', width: 200 * k, height: 300 * k}}>
			<svg width={200 * k} height={300 * k} style={{position: 'absolute', overflow: 'visible'}}>
				<path d={`M${hx},${hy + 60 * k} L${hx},${hy - 190 * k}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
				<path d={`M${hx},${hy + 60 * k} L${hx},${hy - 190 * k}`} stroke={F.club} strokeWidth={6} strokeLinecap="round" />
			</svg>
			<div style={{position: 'absolute', left: hx, top: hy - 190 * k}}><Flag kind={kind} w={130 * k} /></div>
			<div style={{position: 'absolute', left: 0, top: 0}}><Roman kind="modern" h={h} mouth={mouth} arm="up" /></div>
		</div>
	);
};

const Trophy: React.FC<{s?: number; text?: string}> = ({s = 1, text}) => (
	<div style={{position: 'relative', width: 260 * s, height: 320 * s}}>
		<svg width={260 * s} height={320 * s} viewBox="0 0 260 320" style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
			<path d="M60,40 C10,40 10,130 80,140 M200,40 C250,40 250,130 180,140" fill="none" stroke={INK} strokeWidth={14} />
			<path d="M60,40 C10,40 10,130 80,140 M200,40 C250,40 250,130 180,140" fill="none" stroke={GOLD} strokeWidth={6} />
			<path d="M50,20 H210 C210,130 170,180 130,180 C90,180 50,130 50,20 Z" fill={GOLD} stroke={INK} strokeWidth={LW} />
			<rect x={112} y={178} width={36} height={60} fill={GOLD} stroke={INK} strokeWidth={LW} />
			<rect x={60} y={236} width={140} height={70} rx={8} fill={WOOD} stroke={INK} strokeWidth={LW} />
		</svg>
		{text && <div style={{position: 'absolute', left: 0, top: 50 * s, width: 260 * s, textAlign: 'center', fontFamily: BIG, fontSize: 56 * s, color: '#fff', WebkitTextStroke: `${3 * s}px ${INK}`, paintOrder: 'stroke fill'}}>{text}</div>}
	</div>
);

const IceBlock: React.FC<{text: string[]}> = ({text}) => (
	<div style={{position: 'relative', width: 520, height: 330}}>
		<Svg w={520} h={330}>
			<path d="M20,40 L500,20 L510,300 L10,316 Z" fill="#CDEFFA" stroke={INK} strokeWidth={LW} />
			<path d="M40,60 l40,-6 M440,280 l40,-4" stroke="#fff" strokeWidth={10} />
		</Svg>
		<div style={{position: 'absolute', left: 0, top: 50, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: HAND, fontSize: 84, lineHeight: 1.08, color: INK}}>
			{text.map((l) => <div key={l}>{l}</div>)}
		</div>
	</div>
);

const IdCard: React.FC = () => (
	<div style={{position: 'relative', width: 1400, height: 820}}>
		<Svg w={1400} h={820}>
			<rect x={10} y={10} width={1380} height={800} rx={50} fill="#FFFDF2" stroke={INK} strokeWidth={12} />
			<path d="M10,190 V60 C10,30 30,10 60,10 H1340 C1370,10 1390,30 1390,60 V190 Z" fill={BLUE} stroke={INK} strokeWidth={12} />
			<rect x={70} y={250} width={480} height={500} rx={20} fill="#D6E7EE" stroke={INK} strokeWidth={10} />
		</Svg>
		<div style={{position: 'absolute', left: 0, top: 36, width: 1400, textAlign: 'center', fontFamily: BIG, fontSize: 120, color: '#fff', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 4}}>VIKING ID</div>
		<div style={{position: 'absolute', left: 75, top: 255, width: 470, height: 490, overflow: 'hidden', borderRadius: 16}}>
			<Krog x={235} y={1010} h={1040} p={{...VKH, mouth: 'grin', eyes: 'normal'}} />
		</div>
		<div style={{position: 'absolute', left: 620, top: 270, fontFamily: HAND, fontSize: 120, lineHeight: 1.3, color: INK}}>
			<div>NAME: KROG</div>
			<div>JOB: VIKING</div>
			<div style={{fontSize: 80, color: '#6B6B6B'}}>(since today)</div>
		</div>
	</div>
);

const Tear: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={40 * s} height={56 * s} viewBox="0 0 40 56" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,2 C30,22 36,32 36,40 C36,50 28,54 20,54 C12,54 4,50 4,40 C4,32 10,22 20,2 Z" fill="#7EC8E3" stroke={INK} strokeWidth={4} />
	</svg>
);

const Spiral: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={300 * s} height={300 * s} viewBox="0 0 300 300" style={{display: 'block', overflow: 'visible'}}>
		<path d="M150,150 C150,130 180,130 180,155 C180,190 130,195 120,160 C105,115 170,90 205,125 C245,170 210,240 150,240 C80,240 50,170 75,115 C100,60 170,40 230,70" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
		<path d="M150,150 C150,130 180,130 180,155 C180,190 130,195 120,160 C105,115 170,90 205,125 C245,170 210,240 150,240 C80,240 50,170 75,115 C100,60 170,40 230,70" fill="none" stroke="#B47ADB" strokeWidth={10} strokeLinecap="round" />
		<path d="M200,40 L250,74 L196,96" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const Medal: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={120 * s} height={200 * s} viewBox="0 0 120 200" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,0 L50,110 M100,0 L70,110" stroke={RED} strokeWidth={18} />
		<circle cx={60} cy={140} r={46} fill={GOLD} stroke={INK} strokeWidth={7} />
		<text x={60} y={160} textAnchor="middle" fontFamily={BIG} fontSize={56} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">1</text>
	</svg>
);

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "You think Vikings were dirty, smelly barbarians."
	h01_1: () => (
		<BG>
			<Med x={520} p={{...VK, right: 'chin', mouth: 'flat', eyes: 'up', brow: 'raised'}} />
			<At x={1360} y={560}>
				<Bubble text="" w={900} think tail="left">
					<div style={{marginTop: 60}}><StinkViking h={400} /></div>
				</Bubble>
			</At>
			<T text="VIKING = DIRTY?" x={1360} y={110} />
		</BG>
	),
	// "Wrong."
	h01_2: () => (
		<BG>
			<Base x={960} y={1060}><StinkViking h={760} mouth="o" /></Base>
			<Pop at={2} x={960} y={1010} rot={-12} origin="50% 50%"><Stamp text="WRONG" size={200} /></Pop>
		</BG>
	),
	// "By the end of this video, you will know why a Viking might beat you in a grooming contest."
	h01_3: () => (
		<BG>
			<Base x={760} y={1080}><Podium w={420} h={300} n="1" /></Base>
			<Base x={1220} y={1080}><Podium w={420} h={170} n="2" color="#C9C9C9" /></Base>
			<Base x={760} y={790}><Roman kind="viking" h={480} mouth="smile" arm="up" /></Base>
			<At x={655} y={440} rot={-75}><Comb w={170} /></At>
			<Base x={1220} y={920}><Roman kind="modern" h={480} mouth="flat" eyes="wide" /></Base>
			<At x={1360} y={560}><Sym kind="sweat" s={0.6} /></At>
			<Label text="YOU" x={1220} y={420} size={80} />
			<T text="GROOMING CONTEST" y={110} />
		</BG>
	),
	// KROG: "Krog Viking now. Krog wear big horn hat."
	h02_1: () => {
		const [hx, hy] = kp(1000, 1110, 860, 191, 30);
		return (
			<BG>
				<Med x={1000} p={{...VKH, right: 'fistUp', mouth: 'grin'}} />
				<Label text="big horn hat" x={380} y={300} size={80} />
				<At x={(hx + 520) / 2} y={(hy + 320) / 2} rot={-8}><Arrow w={hx - 560} /></At>
				<T text="KROG VIKING NOW" y={110} />
			</BG>
		);
	},
	// KROG: "Krog smell like swamp. Krog ready."
	h02_2: () => {
		const [tx, ty] = kp(860, 1720, 1520, 513, 11);
		return (
			<BG>
				<Close x={860} p={{...VKH, mouth: 'grin', eyes: 'small', brow: 'raised'}} />
				<At x={tx + 300} y={ty + 470} rot={180}><Fly s={2.6} dead /></At>
				<At x={tx + 300} y={ty + 260}><svg width={120} height={160} style={{display: 'block', overflow: 'visible'}}><path d="M20,0 V150 M60,20 V130 M100,0 V150" stroke={INK} strokeWidth={8} strokeLinecap="round" /></svg></At>
			</BG>
		);
	},
	// "Meet Krog."
	h03_1: () => (
		<BG bg="#E7D9B0">
			<At x={960} y={540} rot={-3}><IdCard /></At>
		</BG>
	),
	// "Today he dresses as a Viking, which is a bold choice, because Krog has not washed since the last ice age."
	h03_2: () => {
		const [hx, hy] = kp(700, 1110, 860, 470, 60);
		return (
			<BG>
				<Med x={700} p={{...VKH, right: 'thumb', mouth: 'smirk', eyes: 'side', brow: 'raised'}} />
				<Label text="BOLD CHOICE" x={1450} y={220} size={96} />
				<At x={(hx + 1230) / 2} y={(hy + 240) / 2} rot={170}><Arrow w={1230 - hx - 30} /></At>
				<Pop at={120} x={1450} y={1080}><IceBlock text={['last wash:', 'ICE AGE']} /></Pop>
			</BG>
		);
	},
	// "Today he learns how it is done."
	h03_3: () => (
		<BG>
			<Close x={700} p={{...VKH, right: 'chin', mouth: 'o', eyes: 'up', brow: 'raised'}} />
			<At x={1500} y={330}>
				<Bubble text="" w={600} think tail="left">
					<div style={{marginTop: 10}}><SoapBar s={1.3} /></div>
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Wash?"
	h04_1: () => (
		<BG>
			<Krog x={960} y={1030} h={600} p={{...VKH, right: 'shrug', left: 'shrug', mouth: 'o', eyes: 'wide', brow: 'worried', lean: -4}} />
			<At x={1300} y={470}><Sym kind="qq" s={1.4} /></At>
			<At x={640} y={520}><Sym kind="sweat" s={0.8} /></At>
			<T text="WASH?!" y={170} size={150} color={RED} />
		</BG>
	),
	// KROG: "Krog afraid of water. Water wet."
	h04_2: () => (
		<BG>
			<Base x={500} y={1060}><Puddle w={560} /></Base>
			<Base x={420} y={940}><WarnSign lines={['WARNING:', 'WET']} w={380} size={78} post={180} /></Base>
			<Med x={1320} p={{...VKH, right: 'hang', left: 'shrug', mouth: 'frown', eyes: 'side', brow: 'worried', flip: true, lean: 8}} />
			<At x={1000} y={380}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	// "Here is the plan. Proof from their language, their graves, their makeup,"
	h05_1: () => (
		<BG>
			<At x={740} y={560}>
				<Board w={1240} h={900}>
					<div style={{fontFamily: HAND, fontSize: 110, color: INK, marginTop: -20}}>THE PLAN</div>
					{['LANGUAGE', 'GRAVES', 'MAKEUP', '...', '...'].map((t, i) => (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, width: 640, fontFamily: HAND, fontSize: 84, color: INK, lineHeight: 1.18}}>
							<div style={{width: 66, height: 66, background: '#fff', border: `7px solid ${INK}`, borderRadius: 8}} />
							{t}
						</div>
					))}
				</Board>
			</At>
			<Krog x={1640} y={1400} h={940} p={{...VKH, right: 'point', mouth: 'grin', flip: true}} />
		</BG>
	),
	// "and one very annoyed English chronicler. Then one twist,"
	h05_2: () => (
		<BG>
			<Base x={820} y={1110}><Roman kind="monk" h={820} mouth="flat" eyes="angry" arm="out" /></Base>
			<At x={1170} y={780} rot={-8}><Scroll w={220} h={280} rows={3} /></At>
			<At x={1010} y={420}><Sym kind="vein" s={1.1} /></At>
			<At x={820} y={300}><Sym kind="steam" s={1.2} /></At>
			<T text="1 ANNOYED CHRONICLER" y={110} />
			<Pop at={80} x={1620} y={900}><Spiral s={1.1} /></Pop>
			<Word at={80} text="+1 twist" x={1620} y={950} size={84} />
		</BG>
	),
	// "and a checklist you can steal."
	h05_3: () => (
		<BG>
			<At x={1000} y={520} rot={4}><Scroll w={620} h={860} title="CHECKLIST" rows={5} size={96} /></At>
			<At x={1500} y={280} rot={8}><Tag text="FREE" size={90} /></At>
			<Base x={500} y={1100} rot={-18}><GrabHand /></Base>
		</BG>
	),
	// KROG: "Krog like steal."
	h06_1: () => {
		const [sx, sy] = kp(720, 1720, 1520, 640, 280);
		return (
			<BG>
				<Close x={720} p={{...VKH, right: 'shrug', hold: 'scroll', mouth: 'grin', eyes: 'side', brow: 'raised'}} />
				<Label text="checklist" x={sx + 40} y={sy - 260} size={84} />
				<At x={sx + 30} y={sy - 170} rot={90}><Arrow w={110} /></At>
			</BG>
		);
	},
	// KROG: "Krog good at steal."
	h06_2: () => (
		<BG>
			<Med x={700} p={{...VKH, right: 'thumb', mouth: 'smirk', eyes: 'normal'}} />
			<Base x={1420} y={1060}><LootBag /></Base>
			<Base x={1720} y={1060}><Rock s={0.9} /></Base>
			<T text="LOOT: 1 ROCK" x={1480} y={150} />
		</BG>
	),
	// "But first, Krog, take off the hat."
	m01_1: () => {
		const [hx, hy] = kp(700, 1060, 640, 513, 40);
		return (
			<BG>
				<Krog x={700} y={1060} h={640} p={{...VKH, mouth: 'o', eyes: 'side', brow: 'worried'}} />
				<At x={hx + 40 + 380} y={hy + 30}><EdgeHand w={760} /></At>
				<At x={440} y={460}><Sym kind="sweat" s={0.7} /></At>
				<T text="HAT. OFF." y={130} />
			</BG>
		);
	},
	// "Vikings did not wear horned helmets. That image comes from the nineteenth century,"
	m01_2: () => (
		<BG>
			<At x={960} y={600}><Helmet w={780} horns /></At>
			<At x={960} y={600}><RedX w={760} h={640} /></At>
			<T text="NO HORNS" y={110} size={110} />
		</BG>
	),
	// "from the costumes for Wagner's operas in 1876."
	m01_3: () => (
		<BG>
			<At x={960} y={600}>
				<div style={{position: 'relative', width: 860, height: 860}}>
					<Svg w={860} h={860}><rect x={6} y={6} width={848} height={848} rx={10} fill="#2A2230" stroke={INK} strokeWidth={12} /><rect x={30} y={30} width={800} height={800} fill="none" stroke={GOLD} strokeWidth={8} /></Svg>
					<div style={{position: 'absolute', left: 40, top: 40}}><Curtains w={780} h={600} /></div>
					<div style={{position: 'absolute', left: 430, top: 640, transform: 'translate(-50%,-100%)'}}>
						<div style={{position: 'relative'}}><Roman kind="viking" h={440} mouth="scream" arm="up" /><RomanHorns h={440} /></div>
					</div>
					<Word text="♪" x={640} y={250} size={110} color={GOLD} />
					<Word text="♫" x={700} y={400} size={90} color={GOLD} />
					<div style={{position: 'absolute', left: 0, top: 670, width: 860, textAlign: 'center', fontFamily: BIG, fontSize: 120, color: GOLD, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>OPERA</div>
				</div>
			</At>
			<T text="WAGNER, 1876" y={95} size={96} />
		</BG>
	),
	// "The horns were theatre, not history."
	m01_4: () => (
		<BG>
			<Base x={560} y={980}><Stage w={680} /></Base>
			<Base x={560} y={880}><Helmet w={280} horns /></Base>
			<Base x={1380} y={960}><Book text="" w={400} /></Base>
			<At x={1380} y={700}><RedX w={420} h={420} /></At>
			<Label text="THEATRE" x={520} y={1030} size={84} />
			<At x={760} y={1020}><Check s={0.7} /></At>
			<Label text="HISTORY" x={1380} y={1030} size={84} />
		</BG>
	),
	// KROG: "Horns not real? Krog feel lied to."
	m02_1: () => (
		<BG>
			<Close x={1000} p={{...VKH, right: 'wave', mouth: 'o', eyes: 'wide', brow: 'worried'}} />
			<At x={360} y={300}><Sym kind="qq" s={1.6} /></At>
		</BG>
	),
	// KROG: "Krog cry little."
	m02_2: () => {
		const [ex, ey] = kp(960, 1050, 700, 330, 260);
		return (
			<BG>
				<Krog x={960} y={1050} h={700} p={{...VK, sit: true, mouth: 'frown', eyes: 'closed', brow: 'worried'}} />
				<At x={ex - 20} y={ey + 50}><Tear s={1.1} /></At>
				<Base x={520} y={1082} rot={-10}><Helmet w={300} horns /></Base>
				<Base x={1400} y={1070}><Puddle w={90} /></Base>
				<Label text="1 tear" x={1460} y={880} size={80} />
				<At x={1420} y={960} rot={100}><Arrow w={90} /></At>
			</BG>
		);
	},
	// "Yes, Krog. The horns are fake. Now let us look at what is real,"
	m03_1: () => (
		<BG>
			<Base x={540} y={1070}><BinWithHelmet /></Base>
			<At x={540} y={360} rot={-6}><Tag text="FAKE" size={90} color="#F2A7A7" /></At>
			<Med x={1260} p={{...VK, right: 'shrug', mouth: 'flat', eyes: 'side', brow: 'normal', flip: true}} />
		</BG>
	),
	// "starting with the calendar."
	m03_2: () => (
		<BG>
			<At x={960} y={560}><WeekTablet cells={['M', 'T', 'W', 'T', 'F', 'S', 'S']} w={1600} size={150} head="THE WEEK" /></At>
		</BG>
	),
	// "In Old Norse, the word for Saturday"
	s01_1: () => (
		<BG>
			<Base x={500} y={1080}><Roman kind="viking" h={700} mouth="smile" /></Base>
			<Base x={960} y={1080}><RuneStone h={600} /></Base>
			<Base x={1420} y={1080}><Roman kind="vikingWoman" h={680} mouth="smile" flip /></Base>
			<T text="OLD NORSE" y={110} />
		</BG>
	),
	// "was laugardagr."
	s01_2: () => (
		<BG>
			<Word text="laugardagr" x={960} y={400} size={240} />
			<At x={960} y={620} rot={90}><Arrow w={180} /></At>
			<Word text="SATURDAY" x={960} y={850} size={170} big color={GOLD} />
		</BG>
	),
	// "It means washing day, or bath day. Seriously. The week had one day named after getting clean."
	s01_3: () => (
		<BG>
			<Base x={960} y={1150}><Roman kind="viking" h={1150} mouth="smile" /></Base>
			<Base x={960} y={1250}><Tub w={1500} /></Base>
			<Pop at={20} x={1480} y={760}><Duck s={1.3} /></Pop>
			<T text="BATH DAY" y={110} size={110} />
		</BG>
	),
	// KROG: "Krog Saturday is Sit Day. Krog sit."
	s02_1: () => (
		<BG>
			<Krog x={560} y={1090} h={820} p={{...VK, sit: true, mouth: 'flat', eyes: 'normal'}} />
			<At x={1360} y={560}><WeekTablet cells={['SIT', 'SIT', 'SIT', 'SIT', 'SIT', 'SIT', 'SIT']} w={1060} size={62} circle={5} /></At>
			<T text="SIT DAY" x={1380} y={150} />
		</BG>
	),
	// KROG: "Krog win Saturday."
	s02_2: () => {
		const [mx, my] = kp(760, 790, 560, 330, 420);
		return (
			<BG>
				<Base x={760} y={1080}><Podium w={420} h={290} n="1" /></Base>
				<Base x={1200} y={1080}><Podium w={360} h={170} n="2" color="#C9C9C9" /></Base>
				<Base x={360} y={1080}><Podium w={340} h={110} n="3" color="#C98A4E" /></Base>
				<Krog x={760} y={790} h={560} p={{...VK, right: 'fistUp', mouth: 'grin', eyes: 'normal', brow: 'raised'}} />
				<At x={mx} y={my + 40}><Medal s={0.8} /></At>
				<T text="SATURDAY WINNER" y={110} />
				<Label text="2nd: nobody" x={1200} y={830} size={70} />
			</BG>
		);
	},
	// "And the name survived. Modern Scandinavian languages still say"
	s03_1: () => (
		<BG>
			<Base x={460} y={1080}><FlagPerson kind="dk" h={600} /></Base>
			<Base x={960} y={1080}><FlagPerson kind="no" h={600} /></Base>
			<Base x={1460} y={1080}><FlagPerson kind="se" h={600} /></Base>
			<T text="STILL TODAY" y={110} />
		</BG>
	),
	// "lørdag or lördag. A thousand years later,"
	s03_2: () => (
		<BG>
			<At x={560} y={480} rot={-4}>
				<div style={{position: 'relative', width: 720, height: 460, background: '#FFFDF2', border: `10px solid ${INK}`, borderRadius: 24}}>
					<div style={{position: 'absolute', top: 120, width: 720, textAlign: 'center', fontFamily: HAND, fontSize: 170, color: INK}}>lørdag</div>
					<div style={{position: 'absolute', left: 230, top: -50, display: 'flex', gap: 30}}><Flag kind="dk" w={120} /><Flag kind="no" w={120} /></div>
				</div>
			</At>
			<At x={1360} y={480} rot={4}>
				<div style={{position: 'relative', width: 720, height: 460, background: '#FFFDF2', border: `10px solid ${INK}`, borderRadius: 24}}>
					<div style={{position: 'absolute', top: 120, width: 720, textAlign: 'center', fontFamily: HAND, fontSize: 170, color: INK}}>lördag</div>
					<div style={{position: 'absolute', left: 300, top: -50}}><Flag kind="se" w={120} /></div>
				</div>
			</At>
			<Word at={70} text="1,000 years later" x={960} y={900} size={100} />
		</BG>
	),
	// "a Swede still says bath day when he means Saturday."
	s03_3: () => (
		<BG>
			<Base x={560} y={1330}><Roman kind="modern" h={1300} mouth="o" /></Base>
			<At x={430} y={1010}><Flag kind="se" w={110} /></At>
			<At x={1420} y={360}><Bubble text="lördag!" w={720} size={150} tail="left" /></At>
			<Label text="(= bath day)" x={1420} y={720} size={100} />
		</BG>
	),
	// KROG: "Krog have bath day too. Bath day is never."
	s04_1: () => {
		const [SX, SY] = kp(860, 1110, 860, 660, 200);
		return (
		<BG>
			<Med x={860} p={{...VK, right: 'shrug', hold: 'soap', mouth: 'grin', eyes: 'normal', brow: 'raised'}} />
			<At x={SX} y={SY} rot={-8}><Tag text="NEW" size={64} color="#9ED36A" /></At>
			<T text="KROG HAVE BATH DAY" x={960} y={110} />
		</BG>
		);
	},
	// KROG: "Never is day."
	s04_2: () => (
		<BG>
			<At x={900} y={420}><WeekTablet cells={['M', 'T', 'W', 'T', 'F', 'S', 'S', 'NEVER']} w={1680} size={68} circle={7} /></At>
			<Krog x={1240} y={1100} h={470} p={{...VK, right: 'shrug', left: 'shrug', mouth: 'flat', eyes: 'up'}} />
			<At x={1520} y={700}><Sym kind="qq" s={0.9} /></At>
			<Label text="bath day" x={1608} y={110} size={80} />
			<At x={1608} y={200} rot={90}><Arrow w={80} /></At>
		</BG>
	),
};
export const _unusedA = [Pop, Close, Med, Krog];
