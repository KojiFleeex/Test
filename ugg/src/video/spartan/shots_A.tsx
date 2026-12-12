import React from 'react';
// Spartan video, builder group A: hook (h..), birth (b..) and agoge (a..). Every key = shot id from shots.json.
import {BG, T, Label, RedX, Arrow, Road, Krog, Word, Rock, Roman, Bubble, Board, Sym, At, Pop, Stamp, Column, Calendar, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Baby, Basket, Reeds, Bread, Shield, RED, BRONZE, REED, SKIN} from './props';

const LW = 8;
const GOLD = '#E8B923';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const WATER = '#9ED3EC';
const STONE = '#CFC8B8';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// same, but for a point in Krog's head drawing (head group is scaled 1.32 and moved down 50)
const hp = (x: number, y: number, h: number, lx: number, ly: number, flip = false) => kp(x, y, h, 352 + (lx - 352) * 1.32, 336 + (ly - 286) * 1.32, flip);
// bottom centre of a child placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
	<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// arrow from (x1,y1) to (x2,y2)
const Ptr: React.FC<{x1: number; y1: number; x2: number; y2: number}> = ({x1, y1, x2, y2}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	return (
		<At x={(x1 + x2) / 2} y={(y1 + y2) / 2} rot={a}>
			<Arrow w={len} />
		</At>
	);
};
// Krog framings with talk
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1110} h={860} p={p} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1720} h={1520} p={p} talk={talk} />;
// continuity: pelt in hook + birth, Spartan cloak from the agoge on
const SP: KrogFlatProps = {costume: 'spartan'};

type RMouth = 'o' | 'scream' | 'flat' | 'smile' | 'x';
type RArm = 'up' | 'down' | 'out' | 'stab';
// Spartan boy: barefoot, optionally eyes closed
const Boy: React.FC<{h: number; mouth?: RMouth; arm?: RArm; flip?: boolean; closed?: boolean; run?: boolean; kind?: 'spartanBoy' | 'spartan'}> = ({h, mouth = 'flat', arm = 'down', flip, closed, run, kind = 'spartanBoy'}) => {
	const k = h / 300;
	return (
		<div style={{position: 'relative', width: 200 * k, height: 300 * k}}>
			<div style={{position: 'absolute', left: 0, top: 0}}>
				<Roman kind={kind} h={h} mouth={mouth} arm={arm} flip={flip} run={run} />
			</div>
			<svg width={200 * k} height={300 * k} viewBox="0 0 200 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
				<g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
					{!run && kind === 'spartanBoy' && [72, 128].map((x) => <ellipse key={x} cx={x} cy={291} rx={17} ry={8} fill={F.skin} stroke={INK} strokeWidth={5} />)}
					{closed &&
						[80, 120].map((x) => (
							<g key={x}>
								<circle cx={x} cy={114} r={11} fill={F.skin} />
								<path d={`M${x - 10},112 Q${x},122 ${x + 10},112`} fill="none" stroke={INK} strokeWidth={5} />
							</g>
						))}
				</g>
			</svg>
		</div>
	);
};
// a boy lying flat on his back, head left; bottom of the box = his back (touches the floor)
const LyingBoy: React.FC<{h: number; closed?: boolean; mouth?: RMouth}> = ({h, closed, mouth = 'flat'}) => {
	const k = h / 300;
	return (
		<div style={{position: 'relative', width: 300 * k, height: 160 * k, overflow: 'visible'}}>
			<div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(0px, ${200 * k}px) rotate(-90deg)`}}>
				<Boy h={h} closed={closed} mouth={mouth} />
			</div>
		</div>
	);
};
// a plain woman (no beard): long dress, hair bun; cave = pelt dress + wild hair
const Woman: React.FC<{h: number; arm?: RArm; cave?: boolean; cloth?: boolean; mouth?: RMouth}> = ({h, arm = 'down', cave, cloth, mouth = 'smile'}) => {
	const s = h / 300;
	const dress = cave ? F.pelt : '#D9A25A';
	const hair = cave ? '#6B4226' : '#3A2A1E';
	const armPath = {down: 'M62,200 C44,230 44,250 50,268', up: 'M62,195 C38,160 32,130 40,100', out: 'M138,200 C166,200 186,195 200,190', stab: 'M138,200 C160,185 176,170 186,150'}[arm];
	const mth = {
		o: <ellipse cx={100} cy={150} rx={10} ry={13} fill={F.mouth} stroke={INK} strokeWidth={5} />,
		scream: <path d="M80,140 Q100,182 120,140 Z" fill={F.mouth} stroke={INK} strokeWidth={5} />,
		flat: <path d="M88,152 L112,152" stroke={INK} strokeWidth={6} />,
		smile: <path d="M86,146 Q100,160 114,146" fill="none" stroke={INK} strokeWidth={6} />,
		x: <path d="M88,154 Q100,146 112,154" fill="none" stroke={INK} strokeWidth={6} />,
	}[mouth];
	return (
		<svg width={200 * s} height={300 * s} viewBox="0 0 200 300" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
			{/* hair behind */}
			<path d="M44,118 C34,60 166,60 156,118 C162,160 156,190 148,200 L52,200 C44,190 38,160 44,118 Z" fill={hair} stroke={INK} strokeWidth={6} />
			{/* feet */}
			<ellipse cx={78} cy={292} rx={15} ry={7} fill={F.skin} stroke={INK} strokeWidth={5} />
			<ellipse cx={122} cy={292} rx={15} ry={7} fill={F.skin} stroke={INK} strokeWidth={5} />
			{/* dress */}
			<path d="M64,178 C52,220 48,262 44,288 L156,288 C152,262 148,220 136,178 C126,164 74,164 64,178 Z" fill={dress} stroke={INK} strokeWidth={LW} />
			{cave && [[84, 220], [118, 250], [100, 196], [76, 266]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={9} ry={7} fill={F.dot} />)}
			{!cave && <path d="M70,210 C90,220 110,220 130,210" fill="none" stroke={INK} strokeWidth={5} />}
			<path d={armPath} fill="none" stroke={INK} strokeWidth={22} />
			<path d={armPath} fill="none" stroke={F.skin} strokeWidth={10} />
			{cloth && arm === 'up' && <path d="M40,96 C20,70 -10,80 -30,60 C-20,90 -30,110 -10,130 C10,120 26,112 40,104 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />}
			<circle cx={100} cy={120} r={56} fill={F.skin} stroke={INK} strokeWidth={LW} />
			{/* fringe + bun */}
			{cave ? (
				<path d="M46,110 C40,60 160,60 154,110 L144,92 L132,104 L120,86 L106,100 L92,84 L80,102 L66,88 L56,104 Z" fill={hair} stroke={INK} strokeWidth={6} />
			) : (
				<>
					<circle cx={100} cy={52} r={22} fill={hair} stroke={INK} strokeWidth={6} />
					<path d="M46,108 C44,62 156,62 154,108 C136,84 64,84 46,108 Z" fill={hair} stroke={INK} strokeWidth={6} />
				</>
			)}
			<circle cx={80} cy={118} r={7} fill={INK} />
			<circle cx={120} cy={118} r={7} fill={INK} />
			<path d="M72,104 l-8,-6 M128,104 l8,-6" stroke={INK} strokeWidth={4} />
			<path d="M100,122 C94,134 98,140 106,137" fill="none" stroke={INK} strokeWidth={5} />
			{mth}
		</svg>
	);
};

const Check: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={140 * s} height={120 * s} viewBox="0 0 140 120" style={{display: 'block', overflow: 'visible'}}>
		<path d="M14,64 L52,104 L128,14" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
		<path d="M14,64 L52,104 L128,14" fill="none" stroke={GREEN} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);
const RedCheck: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={140 * s} height={120 * s} viewBox="0 0 140 120" style={{display: 'block', overflow: 'visible'}}>
		<path d="M14,64 L52,104 L128,14" fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const Tag: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 70, color = GOLD}) => (
	<div style={{position: 'relative', padding: `8px 30px 8px 60px`, background: color, border: `7px solid ${INK}`, borderRadius: 14, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>
		<div style={{position: 'absolute', left: 16, top: '50%', width: 22, height: 22, marginTop: -11, borderRadius: '50%', background: F.bg, border: `5px solid ${INK}`}} />
		{text}
	</div>
);

// sign board on a post
const PostSign: React.FC<{lines: string[]; w?: number; size?: number; post?: number; color?: string}> = ({lines, w = 460, size = 66, post = 200, color = GOLD}) => {
	const bh = lines.length * size * 1.1 + 40;
	return (
		<div style={{position: 'relative', width: w, height: bh + post}}>
			<svg width={w} height={bh + post} style={{position: 'absolute', overflow: 'visible'}}>
				<rect x={w / 2 - 14} y={bh - 10} width={28} height={post + 10} fill={F.club} stroke={INK} strokeWidth={LW} />
				<rect x={6} y={6} width={w - 12} height={bh - 12} rx={14} fill={color} stroke={INK} strokeWidth={LW} />
			</svg>
			<div style={{position: 'absolute', left: 0, top: 18, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: HAND, fontSize: size, lineHeight: 1.1, color: INK}}>
				{lines.map((l) => <div key={l}>{l}</div>)}
			</div>
		</div>
	);
};

// boy holding a sign on a pole (h = boy height)
const SignBoy: React.FC<{h: number}> = ({h}) => {
	const k = h / 300;
	const hx = 40 * k;
	const hy = 100 * k;
	const top = hy - 200 * k;
	return (
		<div style={{position: 'relative', width: 200 * k, height: 300 * k}}>
			<svg width={200 * k} height={300 * k} style={{position: 'absolute', overflow: 'visible'}}>
				<path d={`M${hx},${hy + 50 * k} L${hx},${top}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
				<path d={`M${hx},${hy + 50 * k} L${hx},${top}`} stroke={F.club} strokeWidth={7} strokeLinecap="round" />
			</svg>
			<div style={{position: 'absolute', left: hx, top: top + 20, transform: 'translate(-50%,-100%) rotate(-4deg)', width: 420, height: 330, background: '#FFFDF2', border: `10px solid ${INK}`, borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{fontFamily: HAND, fontSize: 90, color: INK, lineHeight: 1}}>AGE</div>
				<div style={{fontFamily: BIG, fontSize: 190, color: RED, lineHeight: 1, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill'}}>7</div>
			</div>
			<div style={{position: 'absolute', left: 0, top: 0}}><Boy h={h} arm="up" mouth="smile" /></div>
		</div>
	);
};

// spiral notebook page
const Notebook: React.FC<{w: number; h: number; children?: React.ReactNode; cover?: boolean}> = ({w, h, children, cover}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<Svg w={w} h={h}>
			<rect x={10} y={10} width={w - 20} height={h - 20} rx={16} fill={cover ? '#6B4A2E' : '#FFFDF2'} stroke={INK} strokeWidth={LW} />
			{!cover && Array.from({length: Math.floor((h - 120) / 70)}, (_, i) => <path key={i} d={`M40,${120 + i * 70} H${w - 40}`} stroke="#9ED3EC" strokeWidth={4} />)}
			{!cover && <path d={`M${w * 0.14},20 V${h - 20}`} stroke="#E88" strokeWidth={4} />}
			{Array.from({length: Math.floor((w - 80) / 70)}, (_, i) => (
				<g key={i}>
					<circle cx={60 + i * 70} cy={24} r={11} fill={F.bg} stroke={INK} strokeWidth={4} />
					<path d={`M${60 + i * 70},28 C${50 + i * 70},0 ${70 + i * 70},-14 ${66 + i * 70},6`} fill="none" stroke="#777" strokeWidth={6} />
				</g>
			))}
		</Svg>
		<div style={{position: 'absolute', inset: 0}}>{children}</div>
	</div>
);

const Magnifier: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<svg width={170 * s} height={170 * s} viewBox="0 0 170 170" style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
		<path d="M14,156 L74,96" stroke={INK} strokeWidth={26} strokeLinecap="round" />
		<path d="M14,156 L74,96" stroke={WOOD} strokeWidth={14} strokeLinecap="round" />
		<circle cx={110} cy={60} r={50} fill="#DDF3FB" stroke={INK} strokeWidth={10} />
		<path d="M86,44 C92,32 104,26 116,26" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
	</svg>
);

const House: React.FC<{w?: number}> = ({w = 320}) => (
	<Svg w={w} h={w}>
		<rect x={w * 0.12} y={w * 0.42} width={w * 0.76} height={w * 0.56} fill="#EDE3B5" stroke={INK} strokeWidth={LW} />
		<path d={`M${w * 0.02},${w * 0.46} L${w * 0.5},${w * 0.06} L${w * 0.98},${w * 0.46} Z`} fill={RED} stroke={INK} strokeWidth={LW} />
		<rect x={w * 0.4} y={w * 0.64} width={w * 0.2} height={w * 0.34} fill={WOOD} stroke={INK} strokeWidth={6} />
	</Svg>
);

const Pacifier: React.FC<{w?: number}> = ({w = 240}) => (
	<svg width={w} height={w * 0.8} viewBox="0 0 240 192" style={{display: 'block', overflow: 'visible'}}>
		<circle cx={60} cy={96} r={46} fill="none" stroke={INK} strokeWidth={22} />
		<circle cx={60} cy={96} r={46} fill="none" stroke="#7EC8E3" strokeWidth={10} />
		<path d="M100,40 C130,60 130,132 100,152 L118,160 C150,140 150,52 118,32 Z" fill="#7EC8E3" stroke={INK} strokeWidth={7} />
		<path d="M140,70 C200,50 236,80 236,96 C236,112 200,142 140,122 Z" fill="#F7D9A8" stroke={INK} strokeWidth={7} />
	</svg>
);

const Cradle: React.FC<{w?: number}> = ({w = 460}) => (
	<Svg w={w} h={w * 0.6}>
		<path d={`M${w * 0.06},${w * 0.56} C${w * 0.3},${w * 0.64} ${w * 0.7},${w * 0.64} ${w * 0.94},${w * 0.56}`} fill="none" stroke={INK} strokeWidth={22} />
		<path d={`M${w * 0.06},${w * 0.56} C${w * 0.3},${w * 0.64} ${w * 0.7},${w * 0.64} ${w * 0.94},${w * 0.56}`} fill="none" stroke={WOOD} strokeWidth={10} />
		<path d={`M${w * 0.1},${w * 0.12} L${w * 0.9},${w * 0.12} L${w * 0.82},${w * 0.5} L${w * 0.18},${w * 0.5} Z`} fill="#C89B5E" stroke={INK} strokeWidth={LW} />
		<path d={`M${w * 0.3},${w * 0.5} L${w * 0.26},${w * 0.58} M${w * 0.7},${w * 0.5} L${w * 0.74},${w * 0.58}`} stroke={INK} strokeWidth={10} />
		<ellipse cx={w * 0.5} cy={w * 0.12} rx={w * 0.4} ry={w * 0.04} fill="#5A3A22" stroke={INK} strokeWidth={6} />
	</Svg>
);

const Footprint: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<svg width={120 * s} height={260 * s} viewBox="0 0 120 260" style={{display: 'block', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
		<path d="M30,120 C20,70 40,52 70,54 C100,58 106,90 98,130 C92,170 96,210 82,236 C70,256 40,256 34,232 C28,200 40,170 30,120 Z" fill="#8A6A4A" stroke={INK} strokeWidth={6} />
		{[[38, 30, 16], [66, 18, 13], [88, 22, 11], [104, 34, 9], [112, 50, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8A6A4A" stroke={INK} strokeWidth={5} />)}
	</svg>
);

const OpenBox: React.FC<{w?: number}> = ({w = 520}) => (
	<Svg w={w} h={w * 0.9}>
		<path d={`M${w * 0.1},${w * 0.36} L${w * 0.9},${w * 0.36} L${w * 0.86},${w * 0.88} L${w * 0.14},${w * 0.88} Z`} fill="#C89B5E" stroke={INK} strokeWidth={LW} />
		<path d={`M${w * 0.1},${w * 0.36} L${w * 0.9},${w * 0.36} L${w * 0.82},${w * 0.26} L${w * 0.18},${w * 0.26} Z`} fill="#5A3A22" stroke={INK} strokeWidth={LW} />
		<path d={`M${w * 0.1},${w * 0.36} L${w * 0.0},${w * 0.16} L${w * 0.18},${w * 0.26} Z`} fill="#D9B07A" stroke={INK} strokeWidth={6} />
		<path d={`M${w * 0.9},${w * 0.36} L${w * 1.0},${w * 0.16} L${w * 0.82},${w * 0.26} Z`} fill="#D9B07A" stroke={INK} strokeWidth={6} />
		<path d={`M${w * 0.36},${w * 0.36} L${w * 0.38},${w * 0.88}`} stroke={INK} strokeWidth={4} opacity={0.5} />
	</Svg>
);

const Bed: React.FC<{w?: number}> = ({w = 360}) => (
	<Svg w={w} h={w * 0.55}>
		<rect x={w * 0.04} y={w * 0.1} width={w * 0.08} height={w * 0.44} fill={WOOD} stroke={INK} strokeWidth={6} />
		<rect x={w * 0.88} y={w * 0.22} width={w * 0.08} height={w * 0.32} fill={WOOD} stroke={INK} strokeWidth={6} />
		<rect x={w * 0.1} y={w * 0.26} width={w * 0.8} height={w * 0.14} rx={8} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
		<path d={`M${w * 0.4},${w * 0.24} L${w * 0.9},${w * 0.24} L${w * 0.9},${w * 0.42} L${w * 0.4},${w * 0.42} Z`} fill="#7FA7C9" stroke={INK} strokeWidth={6} />
		<ellipse cx={w * 0.24} cy={w * 0.22} rx={w * 0.11} ry={w * 0.06} fill="#fff" stroke={INK} strokeWidth={6} />
	</Svg>
);

const Frog: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={200 * s} height={150 * s} viewBox="0 0 200 150" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		<path d="M20,146 C10,100 40,60 100,60 C160,60 190,100 180,146 Z" fill="#6DAA45" stroke={INK} strokeWidth={7} />
		<circle cx={62} cy={58} r={26} fill="#6DAA45" stroke={INK} strokeWidth={7} />
		<circle cx={138} cy={58} r={26} fill="#6DAA45" stroke={INK} strokeWidth={7} />
		<circle cx={62} cy={58} r={14} fill="#fff" stroke={INK} strokeWidth={4} />
		<circle cx={138} cy={58} r={14} fill="#fff" stroke={INK} strokeWidth={4} />
		<circle cx={64} cy={62} r={6} fill={INK} />
		<circle cx={136} cy={62} r={6} fill={INK} />
		<path d="M40,40 L80,52 M160,40 L120,52" stroke={INK} strokeWidth={8} />
		<path d="M70,112 C90,102 110,102 130,112" fill="none" stroke={INK} strokeWidth={6} />
		<path d="M30,146 l-12,4 M170,146 l12,4" stroke={INK} strokeWidth={6} />
	</svg>
);

// growing reed clump (cattails)
const ReedClump: React.FC<{h?: number; n?: number}> = ({h = 360, n = 5}) => {
	const w = n * 40 + 40;
	return (
		<Svg w={w} h={h}>
			{Array.from({length: n}, (_, i) => {
				const x = 40 + i * 40;
				const hh = h * (0.7 + ((i * 37) % 30) / 100);
				const lean = (i - (n - 1) / 2) * 10;
				return (
					<g key={i}>
						<path d={`M${x},${h} Q${x + lean * 0.3},${h - hh / 2} ${x + lean},${h - hh + 30}`} fill="none" stroke={INK} strokeWidth={13} />
						<path d={`M${x},${h} Q${x + lean * 0.3},${h - hh / 2} ${x + lean},${h - hh + 30}`} fill="none" stroke={REED} strokeWidth={6} />
						<ellipse cx={x + lean} cy={h - hh + 30} rx={10} ry={28} fill="#8A5A34" stroke={INK} strokeWidth={5} transform={`rotate(${lean} ${x + lean} ${h - hh + 30})`} />
					</g>
				);
			})}
		</Svg>
	);
};
// one loose reed (vertical), length l
const OneReed: React.FC<{l?: number}> = ({l = 360}) => (
	<Svg w={40} h={l}>
		<path d={`M20,${l} L20,40`} stroke={INK} strokeWidth={14} />
		<path d={`M20,${l} L20,40`} stroke={REED} strokeWidth={7} />
		<ellipse cx={20} cy={40} rx={12} ry={32} fill="#8A5A34" stroke={INK} strokeWidth={5} />
	</Svg>
);

const Tear: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={40 * s} height={56 * s} viewBox="0 0 40 56" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,2 C30,22 36,32 36,40 C36,50 28,54 20,54 C12,54 4,50 4,40 C4,32 10,22 20,2 Z" fill="#7EC8E3" stroke={INK} strokeWidth={4} />
	</svg>
);

const Snowflake: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={60 * s} height={60 * s} viewBox="-30 -30 60 60" style={{display: 'block', overflow: 'visible'}}>
		{[0, 60, 120].map((a) => <path key={a} d="M0,-26 V26 M-8,-18 L0,-10 L8,-18 M-8,18 L0,10 L8,18" transform={`rotate(${a})`} fill="none" stroke="#5FA8D3" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />)}
	</svg>
);

const BoyHead: React.FC<{s?: number; mouth?: 'o' | 'flat'}> = ({s = 1, mouth = 'flat'}) => (
	<svg width={120 * s} height={120 * s} viewBox="0 0 120 120" style={{display: 'block', overflow: 'visible'}}>
		<circle cx={60} cy={60} r={52} fill={SKIN} stroke={INK} strokeWidth={7} />
		<path d="M16,48 C24,14 96,14 104,48" fill="none" stroke="#9C8A78" strokeWidth={4} strokeDasharray="2 7" strokeLinecap="round" />
		<circle cx={42} cy={58} r={6} fill={INK} />
		<circle cx={78} cy={58} r={6} fill={INK} />
		{mouth === 'o' ? <ellipse cx={60} cy={86} rx={8} ry={10} fill={F.mouth} stroke={INK} strokeWidth={4} /> : <path d="M48,88 H72" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
	</svg>
);

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "Age seven. No shoes."
	h01_1: () => (
		<BG>
			<Base x={900} y={1010}><SignBoy h={520} /></Base>
			<Label text="no shoes, no problem" x={1440} y={800} size={74} />
			<Ptr x1={1300} y1={850} x2={1010} y2={980} />
		</BG>
	),
	// "One cloak a year."
	h01_2: () => (
		<BG>
			<Base x={860} y={1070}><Boy h={780} mouth="flat" /></Base>
			<At x={860} y={860} rot={6}>
				<div style={{position: 'relative'}}>
					<Calendar text="12" s={0.85} />
					<div style={{position: 'absolute', left: 74, top: 8, width: 22, height: 22, borderRadius: '50%', background: BRONZE, border: `5px solid ${INK}`}} />
				</div>
			</At>
			<T text="ONE CLOAK" y={110} />
			<Label text="12 MONTHS" x={1500} y={700} size={90} />
			<Ptr x1={1400} y1={760} x2={1000} y2={860} />
		</BG>
	),
	// "Stealing food is homework."
	h01_3: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<Notebook w={1240} h={860}>
					<div style={{position: 'absolute', left: 230, top: 110, fontFamily: HAND, fontSize: 120, color: INK, lineHeight: 1.1}}>
						<div>HOMEWORK:</div>
						<div>STEAL BREAD</div>
					</div>
					<div style={{position: 'absolute', left: 260, top: 470}}><Bread w={420} /></div>
					<div style={{position: 'absolute', left: 820, top: 420}}><RedCheck s={2.2} /></div>
				</Notebook>
			</At>
		</BG>
	),
	// "Welcome to Sparta, where childhood was a competitive sport, and most of the kids were losing."
	h01_4: () => (
		<BG>
			<Base x={560} y={1000}><Column h={600} /></Base>
			<Base x={1360} y={1000}><Column h={600} /></Base>
			<At x={960} y={420}><Svg w={1060} h={80}><rect x={4} y={4} width={1052} height={72} rx={6} fill={F.bone} stroke={INK} strokeWidth={LW} /></Svg></At>
			<At x={960} y={590}>
				<div style={{position: 'relative', width: 460, height: 250}}>
					<Svg w={460} h={250}><path d="M10,0 H450 V200 L400,244 L350,200 L300,244 L250,200 L200,244 L150,200 L100,244 L50,200 L10,244 Z" fill={RED} stroke={INK} strokeWidth={LW} /></Svg>
					<div style={{position: 'absolute', left: 0, top: 40, width: 460, textAlign: 'center', fontFamily: BIG, fontSize: 104, color: '#fff', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>SPARTA</div>
				</div>
			</At>
			{[540, 820, 1100, 1380].map((x, i) => (
				<React.Fragment key={x}>
					<Base x={x} y={1000}><LyingBoy h={260} closed={i % 2 === 0} /></Base>
					<At x={x - 60} y={840}>{i % 2 === 0 ? <Sym kind="zzz" s={0.6} /> : <Sym kind="stars" s={0.6} />}</At>
				</React.Fragment>
			))}
			<T text="KIDS 0 : SPARTA 1" y={110} />
		</BG>
	),
	// KROG: "Krog Spartan now. Krog get red cloak."
	h02_1: () => {
		const [fx, fy] = kp(760, 1110, 860, 550, 84);
		return (
			<BG>
				<MedK x={760} talk p={{right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<Base x={fx} y={fy - 20}>
					<Svg w={300} h={150}>
						<rect x={10} y={70} width={280} height={70} rx={14} fill={RED} stroke={INK} strokeWidth={LW} />
						<rect x={24} y={14} width={252} height={64} rx={14} fill={RED} stroke={INK} strokeWidth={LW} />
						<path d="M40,46 H260 M30,106 H270" stroke="#8E2420" strokeWidth={5} />
					</Svg>
				</Base>
				<T text="KROG = SPARTAN" x={1520} y={640} size={100} />
			</BG>
		);
	},
	// KROG: "Krog love homework."
	h02_2: () => (
		<BG>
			<Krog x={760} y={1550} h={1300} talk p={{right: 'shrug', mouth: 'grin', eyes: 'closed', brow: 'normal'}} />
			<At x={1440} y={760} rot={8}>
				<Notebook w={520} h={680} cover>
					<div style={{position: 'absolute', left: 0, top: 90, width: 520, textAlign: 'center', fontFamily: HAND, fontSize: 84, color: F.bone}}>HOMEWORK</div>
					<div style={{position: 'absolute', left: 90, top: 260}}><Rock s={2.2} /></div>
				</Notebook>
			</At>
			<At x={720} y={300}><Sym kind="hearts" s={1.4} /></At>
		</BG>
	),
	// "Meet Krog."
	h03_1: () => (
		<BG bg="#E7D9B0">
			<At x={960} y={540} rot={-3}>
				<div style={{position: 'relative', width: 1400, height: 820}}>
					<Svg w={1400} h={820}>
						<rect x={10} y={10} width={1380} height={800} rx={50} fill="#FFFDF2" stroke={INK} strokeWidth={12} />
						<path d="M10,190 V60 C10,30 30,10 60,10 H1340 C1370,10 1390,30 1390,60 V190 Z" fill={RED} stroke={INK} strokeWidth={12} />
						<rect x={70} y={250} width={480} height={500} rx={20} fill="#F2D6C0" stroke={INK} strokeWidth={10} />
					</Svg>
					<div style={{position: 'absolute', left: 0, top: 36, width: 1400, textAlign: 'center', fontFamily: BIG, fontSize: 120, color: '#fff', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 4}}>SPARTA RECRUIT</div>
					<div style={{position: 'absolute', left: 75, top: 255, width: 470, height: 490, overflow: 'hidden', borderRadius: 16}}>
						<Krog x={235} y={1010} h={1040} p={{mouth: 'grin', eyes: 'normal'}} />
					</div>
					<div style={{position: 'absolute', left: 620, top: 270, fontFamily: HAND, fontSize: 104, lineHeight: 1.3, color: INK}}>
						<div>NAME: KROG</div>
						<div>EDUCATION:</div>
						<div style={{color: RED}}>LICKED ROCK</div>
					</div>
				</div>
			</At>
		</BG>
	),
	// "Today he becomes a Spartan recruit, which is bold,"
	h03_2: () => (
		<BG>
			<MedK x={470} p={{right: 'shrug', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<Base x={1420} y={1090}><Roman kind="elder" h={780} flip arm="out" mouth="flat" eyes="angry" /></Base>
			<At x={1050} y={790}>
				<Svg w={240} h={80}>
					<rect x={20} y={14} width={200} height={52} fill={F.bone} stroke={INK} strokeWidth={6} />
					<ellipse cx={20} cy={40} rx={16} ry={30} fill="#E0CFA3" stroke={INK} strokeWidth={6} />
					<ellipse cx={220} cy={40} rx={16} ry={30} fill="#E0CFA3" stroke={INK} strokeWidth={6} />
				</Svg>
			</At>
			<T text="RECRUIT" y={130} size={120} color={RED} />
		</BG>
	),
	// "because Krog's previous education was licking a rock. Today he goes to school."
	h03_3: () => {
		const [mx, my] = hp(640, 1720, 1520, 355, 262);
		return (
			<BG>
				<CloseK x={640} p={{right: 'shrug', mouth: 'open', eyes: 'squint'}} />
				<Base x={mx + 300} y={my + 110}><Rock s={2.4} /></Base>
				<At x={mx + 70} y={my + 20}>
					<Svg w={170} h={60}><path d="M0,10 C60,0 130,6 160,26 C150,50 90,56 0,44 Z" fill="#E86A7A" stroke={INK} strokeWidth={6} /></Svg>
				</At>
				<Label text="PREVIOUS EDUCATION" x={1380} y={200} size={86} />
				<Ptr x1={1330} y1={270} x2={mx + 320} y2={my - 110} />
			</BG>
		);
	},
	// KROG: "School? Krog hear school."
	h04_1: () => (
		<BG>
			<Krog x={960} y={980} h={460} talk p={{right: 'shrug', left: 'shrug', mouth: 'o', eyes: 'wide', brow: 'worried'}} />
			<At x={560} y={420}><Sym kind="qq" s={1.1} /></At>
			<At x={1380} y={380}><Sym kind="qq" s={1.3} /></At>
			<At x={1500} y={720}><Sym kind="qq" s={0.8} /></At>
			<At x={760} y={560}><Sym kind="sweat" s={0.6} /></At>
			<At x={1160} y={540}><Sym kind="sweat" s={0.5} /></At>
			<T text="SCHOOL??" y={130} size={120} />
		</BG>
	),
	// KROG: "Krog hide in bush."
	h04_2: () => (
		<BG>
			<CloseK x={900} talk p={{mouth: 'frown', eyes: 'side', brow: 'worried'}} />
			<At x={960} y={1000}>
				<Svg w={2100} h={520}>
					<path d="M40,520 C0,380 120,300 230,340 C240,200 420,180 480,270 C560,140 760,170 780,280 C860,250 900,300 920,330 C1000,300 1100,300 1160,320 C1220,200 1420,180 1460,290 C1540,170 1760,200 1760,320 C1880,270 2080,330 2060,520 Z" fill="#5E9E45" stroke={INK} strokeWidth={10} />
					{[[300, 380], [620, 330], [1000, 400], [1380, 360], [1700, 390], [820, 450], [1200, 460]].map(([x, y], i) => <path key={i} d={`M${x},${y} q20,-24 40,0`} fill="none" stroke="#3F7A2E" strokeWidth={8} />)}
				</Svg>
			</At>
			<At x={1050} y={430} rot={-30}><Svg w={90} h={50}><path d="M4,25 C30,0 70,0 86,25 C70,50 30,50 4,25 Z" fill="#5E9E45" stroke={INK} strokeWidth={6} /></Svg></At>
			<At x={420} y={560}><Sym kind="sweat" s={0.9} /></At>
		</BG>
	),
	// "Here is the plan. Five rules of survival, from the day you are born to the day they stop hitting you."
	h05_1: () => (
		<BG>
			<At x={960} y={560}>
				<Board w={1240} h={960}>
					<div style={{fontFamily: HAND, fontSize: 116, color: INK, marginTop: -10}}>THE PLAN</div>
					{['BIRTH', 'BAREFOOT', 'HUNGER', 'SILENCE', 'PAIN'].map((t, i) => (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 34, width: 600, fontFamily: HAND, fontSize: 88, color: INK, lineHeight: 1.18}}>
							<div style={{width: 70, height: 70, background: '#fff', border: `7px solid ${INK}`, borderRadius: 8}} />
							{t}
						</div>
					))}
				</Board>
			</At>
		</BG>
	),
	// "Then one twist that ruins half of what you thought you knew."
	h05_2: () => (
		<BG>
			<Base x={700} y={1090} s={1.5}><Road /></Base>
			<Base x={1260} y={1020}>
				<div style={{position: 'relative', width: 420, height: 700}}>
					<Svg w={420} h={700}>
						<rect x={196} y={300} width={28} height={400} fill={F.club} stroke={INK} strokeWidth={LW} />
						<path d="M210,20 L400,210 L210,400 L20,210 Z" fill={GOLD} stroke={INK} strokeWidth={10} />
						<path d="M210,330 L210,260 C210,220 150,190 140,230 C130,270 200,280 230,240 C260,200 290,240 270,270 C250,300 200,250 210,200 L210,120" fill="none" stroke={INK} strokeWidth={18} />
						<path d="M180,140 L210,96 L240,140" fill="none" stroke={INK} strokeWidth={18} />
					</Svg>
				</div>
			</Base>
			<T text="TWIST AHEAD" y={120} size={110} />
		</BG>
	),
	// "Rule one. Pass the inspection. According to Plutarch, a newborn Spartan was carried"
	b01_1: () => (
		<BG>
			<Word text="1" x={720} y={600} size={560} big color={RED} />
			<At x={1240} y={620} rot={-10}><Magnifier s={2.6} /></At>
			<T text="RULE 1: PASS INSPECTION" y={120} size={100} />
		</BG>
	),
	// "to a council of elders, who looked him over."
	b01_2: () => (
		<BG>
			<Base x={960} y={1030}><Roman kind="elder" h={600} arm="out" mouth="o" eyes="wide" /></Base>
			<Base x={500} y={1030}><Roman kind="elder" h={480} arm="out" mouth="flat" /></Base>
			<Base x={1420} y={1030}><Roman kind="elder" h={480} flip arm="out" mouth="flat" /></Base>
			<Base x={960} y={1030}>
				<Svg w={560} h={150}>
					<rect x={10} y={10} width={540} height={36} rx={8} fill={WOOD} stroke={INK} strokeWidth={LW} />
					<rect x={50} y={44} width={30} height={102} fill={WOOD} stroke={INK} strokeWidth={6} />
					<rect x={480} y={44} width={30} height={102} fill={WOOD} stroke={INK} strokeWidth={6} />
				</Svg>
			</Base>
			<Base x={960} y={896}><Baby w={170} /></Base>
			<At x={700} y={800}><Magnifier s={0.9} /></At>
			<At x={1240} y={800}><Magnifier s={0.9} flip /></At>
			<At x={1120} y={760}><Magnifier s={0.9} /></At>
			<T text="COUNCIL OF ELDERS" y={120} />
		</BG>
	),
	// "Healthy babies went home."
	b01_3: () => (
		<BG>
			<Base x={700} y={900}><Basket w={520} baby /></Base>
			<At x={700} y={430}><Check s={1.6} /></At>
			<Ptr x1={1010} y1={760} x2={1180} y2={760} />
			<Base x={1420} y={900}><House w={380} /></Base>
		</BG>
	),
	// "Weak ones, the story goes, did not."
	b01_4: () => (
		<BG>
			<Base x={860} y={1040}><Basket w={760} /></Base>
			<Word text="?" x={860} y={460} size={460} color={INK} />
			<At x={1500} y={330} rot={6}><Tag text="the story goes..." size={64} /></At>
			<Label text="(source: later writers)" x={1500} y={470} size={52} />
		</BG>
	),
	// KROG: "Baby Krog pass."
	b02_1: () => (
		<BG>
			<MedK x={620} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<Pop at={6} x={1420} y={520} rot={-10} origin="50% 50%"><Stamp text="PASS" size={170} color={GREEN} /></Pop>
			<Base x={1420} y={1000} rot={-8}><Pacifier w={300} /></Base>
		</BG>
	),
	// KROG: "Baby Krog very round."
	b02_2: () => {
		const [c1x, c1y] = hp(700, 1550, 1300, 300, 236);
		const [c2x, c2y] = hp(700, 1550, 1300, 410, 236);
		return (
			<BG>
				<Krog x={700} y={1550} h={1300} talk p={{mouth: 'grin', eyes: 'small', brow: 'normal'}} />
				<At x={c1x} y={c1y}><div style={{width: 70, height: 44, borderRadius: '50%', background: '#E8728A', opacity: 0.7}} /></At>
				<At x={c2x} y={c2y}><div style={{width: 70, height: 44, borderRadius: '50%', background: '#E8728A', opacity: 0.7}} /></At>
				<Base x={1700} y={1100}><Roman kind="elder" h={620} flip arm="out" mouth="o" eyes="wide" /></Base>
				{/* tape: one piece from Krog's belly, one in the elder's hand, snapped in between */}
				<div style={{position: 'absolute', left: 1120, top: 856}}>
					<Svg w={180} h={36}><path d="M0,2 H160 L172,10 L160,18 L176,26 L160,34 H0 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />{[30, 60, 90, 120].map((x) => <path key={x} d={`M${x},4 v12`} stroke={INK} strokeWidth={4} />)}</Svg>
				</div>
				<div style={{position: 'absolute', left: 1360, top: 856}}>
					<Svg w={130} h={36}><path d="M130,2 H16 L4,10 L16,18 L0,26 L16,34 H130 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />{[40, 70, 100].map((x) => <path key={x} d={`M${x},4 v12`} stroke={INK} strokeWidth={4} />)}</Svg>
				</div>
				<Word at={4} text="SNAP!" x={1340} y={760} size={110} color={RED} rot={-8} />
			</BG>
		);
	},
	// "Even if you passed, your father did not raise you."
	b03_1: () => (
		<BG>
			<Base x={680} y={1030}><Roman kind="spartan" h={640} mouth="flat" /></Base>
			<Base x={470} y={1040}><Shield w={300} /></Base>
			<Base x={1320} y={1030}><Cradle w={480} /></Base>
			<At x={1320} y={830}><RedX w={360} h={300} /></At>
		</BG>
	),
	// "At age seven, the state took you."
	b03_2: () => (
		<BG>
			<At x={840} y={470} rot={-8}><Footprint s={1.3} flip /></At>
			<At x={1080} y={430} rot={8}><Footprint s={1.3} /></At>
			<Pop at={4} x={960} y={880} rot={-8} origin="50% 50%"><Stamp text="STATE PROPERTY" size={130} /></Pop>
		</BG>
	),
	// "Your mother waved goodbye. Nobody wrote down how she felt about it."
	b03_3: () => (
		<BG>
			<At x={380} y={640}>
				<Svg w={520} h={860}>
					<rect x={10} y={10} width={500} height={840} fill="#EDE3B5" stroke={INK} strokeWidth={LW} />
					<rect x={90} y={150} width={340} height={700} fill="#3A2E24" stroke={INK} strokeWidth={LW} />
				</Svg>
			</At>
			<Base x={410} y={1070}><Woman h={660} arm="up" cloth mouth="flat" /></Base>
			<Base x={1180} y={1050}><Boy h={380} run /></Base>
			<Base x={1520} y={1050}><Roman kind="spartan" h={600} run /></Base>
			<At x={980} y={980}><Sym kind="motion" s={0.7} /></At>
		</BG>
	),
	// KROG: "Krog mama cry. Krog cry more. Krog cry in cave."
	b04_1: () => {
		const [ex, ey] = hp(560, 1720, 1520, 330, 190);
		const [fx, fy] = hp(560, 1720, 1520, 380, 190);
		return (
			<BG>
				<CloseK x={560} talk p={{mouth: 'frown', eyes: 'closed', brow: 'worried'}} />
				<At x={ex - 50} y={ey + 90}><Tear s={1.6} /></At>
				<At x={fx + 90} y={fy + 120}><Tear s={1.4} /></At>
				<At x={1420} y={360}>
					<Bubble text="" w={680} think tail="left">
						<div style={{marginTop: 40}}><Woman h={300} cave arm="up" mouth="smile" /></div>
					</Bubble>
				</At>
			</BG>
		);
	},
	// "Rule two. Learn to live with nothing."
	a01_1: () => (
		<BG>
			<Word text="2" x={660} y={600} size={560} big color={RED} />
			<Base x={1280} y={960}><OpenBox w={560} /></Base>
			<T text="RULE 2: LIVE WITH NOTHING" y={120} size={100} />
		</BG>
	),
	// "The training system was called the agoge."
	a01_2: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<div style={{position: 'relative', width: 1300, height: 620}}>
					<Svg w={1300} h={620}>
						<path d="M30,40 C20,14 650,20 1270,30 C1290,40 1284,300 1290,590 C900,604 400,600 20,596 C10,400 16,200 30,40 Z" fill={STONE} stroke={INK} strokeWidth={12} />
						<path d="M80,560 l40,-30 M1180,80 l50,30 M1200,540 l-40,-20" stroke="#9A958C" strokeWidth={8} />
					</Svg>
					<div style={{position: 'absolute', left: 0, top: 170, width: 1300, textAlign: 'center', fontFamily: BIG, fontSize: 230, color: '#9A958C', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 10}}>THE AGOGE</div>
				</div>
			</At>
		</BG>
	),
	// "Boys lived in barracks with other boys, ate with other boys, and were bossed around by slightly older boys."
	a01_3: () => {
		const doors = [300, 560, 820, 1080, 1340, 1600];
		return (
			<BG>
				<At x={960} y={720}>
					<Svg w={1700} h={560}>
						<path d="M20,110 L850,10 L1680,110 Z" fill={RED} stroke={INK} strokeWidth={LW} />
						<rect x={60} y={110} width={1580} height={440} fill={STONE} stroke={INK} strokeWidth={LW} />
						{doors.map((d) => <rect key={d} x={d - 110 - 20} y={250} width={140} height={300} fill="#3A2E24" stroke={INK} strokeWidth={LW} />)}
					</Svg>
				</At>
				{doors.map((d, i) => (
					<Pop key={d} at={i * 3} x={d + 50} y={820} origin="50% 100%">
						<BoyHead s={1.05} />
					</Pop>
				))}
			</BG>
		);
	},
	// KROG: "Krog want bed. Krog want pillow."
	a02_1: () => (
		<BG>
			<CloseK x={620} talk p={{...SP, mouth: 'frown', eyes: 'wide', brow: 'worried'}} />
			<At x={1440} y={330}>
				<Bubble text="" w={680} think tail="left">
					<div style={{marginTop: 30}}><Bed w={420} /></div>
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Krog want mama."
	a02_2: () => (
		<BG>
			<MedK x={640} talk p={{...SP, right: 'hang', left: 'scratch', mouth: 'frown', eyes: 'up', brow: 'worried'}} />
			<At x={1420} y={380}>
				<Bubble text="" w={600} think tail="left">
					<div style={{marginTop: 40}}><Woman h={270} cave arm="up" mouth="smile" /></div>
				</Bubble>
			</At>
			<At x={420} y={420}><Sym kind="sweat" s={0.7} /></At>
		</BG>
	),
	// "There is no bed."
	a03_1: () => (
		<BG>
			<At x={960} y={540}>
				<Svg w={1400} h={620}>
					<rect x={10} y={10} width={1380} height={600} fill={STONE} stroke={INK} strokeWidth={LW} />
					{[160, 310, 460].map((y, r) => [0, 1, 2, 3, 4, 5].map((c) => <path key={r + '-' + c} d={`M${10},${y} H1390 M${(c * 260 + (r % 2) * 130) % 1380 + 60},${y - 150} V${y}`} stroke="#A9A293" strokeWidth={5} />))}
					<g fill="none" stroke="#3A3A3A" strokeWidth={10}>
						<path d="M480,420 V250 M480,330 H920 M920,420 V290 M480,330 V300 C520,290 580,290 600,310 C600,330 520,340 480,330" />
						<path d="M500,360 H900" />
					</g>
				</Svg>
			</At>
			<At x={700} y={740}><RedX w={520} h={300} /></At>
			<At x={960} y={960}>
				<Svg w={1500} h={140}><path d="M20,70 C80,10 400,20 760,14 C1100,8 1400,20 1480,70 C1420,130 1000,126 760,128 C400,130 80,130 20,70 Z" fill="#B08D67" stroke={INK} strokeWidth={LW} />{[200, 500, 900, 1250].map((x) => <circle key={x} cx={x} cy={70} r={9} fill="#8A6A4A" />)}</Svg>
			</At>
			<T text="NO BED" y={130} size={120} />
		</BG>
	),
	// "Your head is shaved,"
	a03_2: () => {
		const [fx, fy] = kp(960, 1720, 1520, 550, 84);
		const [px, py] = kp(960, 1720, 1520, 0, 334);
		return (
			<BG>
				<CloseK x={960} p={{...SP, right: 'fistUp', left: 'shrug', mouth: 'flat', eyes: 'side', brow: 'normal'}} />
				<Base x={fx} y={fy - 40} rot={20}>
					<Svg w={80} h={260}>
						<rect x={26} y={150} width={28} height={110} rx={8} fill={WOOD} stroke={INK} strokeWidth={6} />
						<path d="M20,150 L60,150 L56,20 C50,4 30,4 24,20 Z" fill="#C9C9C9" stroke={INK} strokeWidth={6} />
					</Svg>
				</Base>
				<Base x={px - 10} y={py - 30}>
					<Svg w={200} h={90}>
						{[[40, 70], [70, 50], [100, 64], [130, 46], [160, 70], [90, 30], [120, 76], [60, 80]].map(([x, y], i) => (
							<path key={i} d={`M${x - 26},${y + 10} C${x - 14},${y - 24} ${x + 4},${y + 24} ${x + 26},${y - 10}`} fill="none" stroke="#3A2618" strokeWidth={9} />
						))}
					</Svg>
				</Base>
				<T text="HEAD: SHAVED" x={620} y={170} size={110} />
			</BG>
		);
	},
	// "your feet are bare, and you get one cloak for the whole year. Summer, winter, same cloak."
	a03_3: () => (
		<BG>
			<At x={960} y={540}>
				<Svg w={1920} h={1080}>
					{/* pebbles */}
					{[[300, 900, 60], [520, 960, 46], [760, 1000, 54], [1180, 990, 50], [1420, 940, 62], [1640, 990, 44], [980, 1040, 40], [200, 1020, 40], [1760, 900, 38]].map(([x, y, r], i) => (
						<ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#A19C95" stroke={INK} strokeWidth={6} />
					))}
					{/* legs + feet */}
					{[700, 1160].map((x, i) => (
						<g key={x}>
							<path d={`M${x - 70},0 L${x - 70},760 L${x + 70},760 L${x + 70},0`} fill={F.skin} stroke={INK} strokeWidth={LW} />
							<path d={`M${x - 80},780 C${x - 90},700 ${x + 40},700 ${x + 140},740 C${x + 240},760 ${x + 260},880 ${x + 160},890 L${x - 60},890 C${x - 100},880 ${x - 90},830 ${x - 80},780 Z`} fill={F.skin} stroke={INK} strokeWidth={LW} />
							{[0, 1, 2, 3].map((t) => <circle key={t} cx={x + 200 - t * 34} cy={880 - t * 4} r={18 - t * 2} fill={F.skin} stroke={INK} strokeWidth={5} />)}
							{i === 1 && <path d={`M${x + 120},900 L${x + 110},860 L${x + 100},900 Z`} fill="#6B4226" stroke={INK} strokeWidth={4} />}
						</g>
					))}
					<path d="M0,0 H1920 V120 C1500,170 400,170 0,120 Z" fill={RED} stroke={INK} strokeWidth={LW} />
				</Svg>
			</At>
			<Word text="!" x={1330} y={780} size={110} color={RED} />
			<Label text="BARE FEET" x={330} y={420} size={110} />
		</BG>
	),
	// "Fashion is not a priority."
	a03_4: () => (
		<BG>
			<MedK x={700} p={{...SP, right: 'hang', left: 'hang', mouth: 'smirk', eyes: 'normal', shades: true}} />
			<Base x={1440} y={1060}><PostSign lines={['FASHION: 0', '1 cloak,', '0 feedback']} w={520} size={76} post={300} /></Base>
		</BG>
	),
	// KROG: "Krog cloak red. Krog look good."
	a04_1: () => (
		<BG>
			<Krog x={760} y={1162} h={1300} talk p={{...SP, right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<Label text="RED CLOAK" x={1560} y={800} size={100} />
			<Ptr x1={1320} y1={800} x2={kp(760, 1162, 1300, 440, 450)[0]} y2={kp(760, 1162, 1300, 440, 450)[1]} />
		</BG>
	),
	// KROG: "Krog also cold."
	a04_2: () => {
		const [nx, ny] = hp(960, 980, 520, 384, 240);
		return (
			<BG>
				<Krog x={960} y={980} h={520} talk p={{...SP, mouth: 'frown', eyes: 'squint', brow: 'worried'}} />
				<At x={nx} y={ny + 30}><Svg w={30} h={70}><path d="M2,4 L28,4 L15,66 Z" fill="#CDEFFA" stroke={INK} strokeWidth={5} /></Svg></At>
				<At x={640} y={700} rot={90}><Sym kind="motion" s={0.5} /></At>
				<At x={1290} y={700} rot={90}><Sym kind="motion" s={0.5} /></At>
				{[[300, 220], [520, 420], [760, 180], [1180, 240], [1420, 420], [1640, 200], [380, 760], [1560, 780], [960, 140], [1720, 560]].map(([x, y], i) => (
					<At key={i} x={x} y={y}><Snowflake s={1 + (i % 3) * 0.3} /></At>
				))}
			</BG>
		);
	},
	// "At night you sleep on reeds."
	a05_1: () => (
		<BG>
			<Base x={960} y={1010}><Reeds w={1200} bed /></Base>
			<Base x={940} y={900}><LyingBoy h={640} closed /></Base>
			<At x={860} y={480}><Sym kind="zzz" s={1.1} /></At>
		</BG>
	),
	// "You pick them yourself, by hand, from the banks of the river Eurotas. Plutarch says no knife allowed. It hurts."
	a05_2: () => (
		<BG>
			<At x={960} y={640}>
				<Svg w={1920} h={300}><path d="M0,40 C400,0 700,80 1000,40 C1300,0 1600,60 1920,30 V260 C1600,300 1300,230 1000,270 C700,300 400,230 0,270 Z" fill={WATER} stroke={INK} strokeWidth={LW} /><path d="M300,140 h120 M900,180 h100 M1500,120 h140" stroke="#fff" strokeWidth={10} /></Svg>
			</At>
			<Label text="EUROTAS" x={600} y={640} size={110} />
			<Base x={1180} y={1010}><ReedClump h={420} n={6} /></Base>
			<Base x={900} y={1010}><Boy h={400} arm="out" mouth="o" /></Base>
			<At x={1150} y={760}><Sym kind="sweat" s={0.4} /></At>
		</BG>
	),
	// KROG: "Krog pick reed. Krog find frog."
	a06_1: () => {
		const [lx, ly] = kp(760, 1110, 860, 70, 84);
		return (
			<BG>
				<MedK x={760} talk p={{...SP, right: 'hang', left: 'fistUp', mouth: 'grin', eyes: 'normal'}} />
				<Base x={lx} y={ly + 160}><OneReed l={420} /></Base>
				<Base x={1460} y={1010}><ReedClump h={460} n={7} /></Base>
				<Base x={1460} y={1080}><Svg w={760} h={110}><path d="M10,100 C60,20 700,20 750,100 Z" fill={WATER} stroke={INK} strokeWidth={LW} /></Svg></Base>
			</BG>
		);
	},
	// KROG: "Krog sleep on frog."
	a06_2: () => {
		const h = 600;
		return (
			<BG>
				<Base x={960} y={1010}><Reeds w={1100} bed /></Base>
				<Krog x={960} y={900} h={h} p={{...SP, sit: true, mouth: 'flat', eyes: 'closed', brow: 'normal'}} />
				<Base x={kp(960, 900, h, 330, 560)[0]} y={kp(960, 900, h, 330, 560)[1]}><Frog s={0.9} /></Base>
				<At x={1260} y={330}><Sym kind="zzz" s={1} /></At>
			</BG>
		);
	},
};
