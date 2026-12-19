import React from 'react';
// Builder group C: chapters "twist" (t..), "recap" (r..), "outro" (o..). Key = shot id from shots.json.
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Label, RedX, Arrow, Krog, Word, Roman, Sym, At, Pop, Fire, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Fiddle, Drum, Stage, RedShoe, Shrine, Decree, Rye, WOOD, DARKWOOD, RED, GOLD} from './props';

const LW = 8;
const GREEN = '#3E9E4A';
const BLUE = '#2D6CC0';
const SEAT = '#8A5A34';
const CHALK = '#F3F0E6';
const BOARD = '#2F4A3A';
const SLEEVE = '#A8302A';

// ---------- Krog costume continuity ----------
// peasant + hood everywhere; red shoes from t07 on
const KP: KrogFlatProps = {costume: 'peasant', hat: 'hood'};
const KR: KrogFlatProps = {costume: 'peasant', hat: 'hood', redshoes: true};

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + vx * k, y - 665 * k + vy * k];
};
// child's bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; sx?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, sx = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s * sx},${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({w, h, vb, children, style}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible', ...style}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
const big = (size: number, color: string): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 16}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1});
const step = (f: number, n = 4) => Math.floor(f / n);

// Roman figure + overlay drawn in the Roman's own 200x300 viewBox (follows flip). sleep = closed eyes.
type PersonProps = {kind: RomanKind; h: number; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; flip?: boolean; arm?: 'up' | 'down' | 'out' | 'stab'; run?: boolean; sleep?: boolean; over?: React.ReactNode};
const Person: React.FC<PersonProps> = ({h, flip, sleep, over, ...r}) => {
	const s = h / 300;
	return (
		<div style={{position: 'relative', width: 200 * s, height: 300 * s}}>
			<Roman h={h} flip={flip} {...r} eyes={sleep ? 'dot' : r.eyes} />
			{(sleep || over) && (
				<svg width={200 * s} height={300 * s} viewBox="0 0 200 300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round" strokeLinejoin="round">
					<g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
						{sleep &&
							[80, 120].map((x) => (
								<g key={x}>
									<circle cx={x} cy={114} r={11} fill={F.skin} />
									<path d={`M${x - 10},111 Q${x},121 ${x + 10},111`} fill="none" stroke={INK} strokeWidth={5} />
								</g>
							))}
						{over}
					</g>
				</svg>
			)}
		</div>
	);
};
// person lying on the floor (head to the right). (x = centre, y = floor)
const Lying: React.FC<{x: number; y: number; h: number; children: React.ReactNode}> = ({x, y, h, children}) => {
	const s = h / 300;
	return <div style={{position: 'absolute', left: x - 100 * s, top: y - 58 * s - 150 * s, width: 200 * s, height: 300 * s, transform: 'rotate(90deg)', transformOrigin: '50% 50%'}}>{children}</div>;
};

// ---------- small props ----------
const Check: React.FC<{s?: number; color?: string}> = ({s = 1, color = GREEN}) => (
	<Svg w={120 * s} h={110 * s} vb="0 0 120 110">
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={INK} strokeWidth={30} />
		<path d="M10,60 L45,95 L110,12" fill="none" stroke={color} strokeWidth={16} />
	</Svg>
);
const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={80 * s} h={80 * s} vb="0 0 80 80">
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Note: React.FC<{s?: number; double?: boolean}> = ({s = 1, double}) => (
	<Svg w={90 * s} h={120 * s} vb="0 0 90 120">
		{double ? (
			<g>
				<path d="M26,96 V24 L80,10 V82" fill="none" stroke={INK} strokeWidth={8} />
				<path d="M26,24 L80,10 L80,26 L26,40 Z" fill={INK} />
				<ellipse cx={16} cy={98} rx={16} ry={12} fill={INK} transform="rotate(-20 16 98)" />
				<ellipse cx={70} cy={84} rx={16} ry={12} fill={INK} transform="rotate(-20 70 84)" />
			</g>
		) : (
			<g>
				<path d="M40,96 V12 C56,24 70,30 72,52" fill="none" stroke={INK} strokeWidth={8} />
				<ellipse cx={28} cy={98} rx={18} ry={13} fill={INK} transform="rotate(-20 28 98)" />
			</g>
		)}
	</Svg>
);
const Spiral: React.FC<{w?: number; rot?: number}> = ({w = 520, rot = 0}) => {
	const pts: string[] = [];
	const T0 = Math.PI * 8;
	for (let i = 0; i <= 240; i++) {
		const t = (i / 240) * T0;
		const r = 6 + (t / T0) * 214;
		pts.push(`${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`);
	}
	return (
		<Svg w={w} h={w} vb="-260 -260 520 520">
			<circle r={250} fill="#FFD23F" stroke={INK} strokeWidth={12} />
			<g transform={`rotate(${rot})`}>
				<path d={`M${pts.join(' L')}`} fill="none" stroke={INK} strokeWidth={24} />
				<path d={`M${pts.join(' L')}`} fill="none" stroke="#F28C28" strokeWidth={8} />
			</g>
		</Svg>
	);
};
const Paper: React.FC<{w: number; h: number; rot?: number; children?: React.ReactNode}> = ({w, h, rot = 0, children}) => (
	<div style={{position: 'relative', width: w, height: h, transform: `rotate(${rot}deg)`}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M10,14 L${w - 10},6 L${w - 4},${h - 10} L4,${h - 4} Z`} fill={F.bone} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, color: INK}}>{children}</div>
	</div>
);
// green chalkboard with wooden frame
const Chalk: React.FC<{w: number; h: number; children?: React.ReactNode; legs?: boolean}> = ({w, h, children, legs}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		{legs && (
			<svg width={w} height={h + 400} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<path d={`M${w * 0.25},${h - 20} L${w * 0.15},${h + 400} M${w * 0.75},${h - 20} L${w * 0.85},${h + 400}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
				<path d={`M${w * 0.25},${h - 20} L${w * 0.15},${h + 400} M${w * 0.75},${h - 20} L${w * 0.85},${h + 400}`} stroke={DARKWOOD} strokeWidth={16} strokeLinecap="round" />
			</svg>
		)}
		<div style={{position: 'absolute', inset: 0, background: WOOD, border: `${LW}px solid ${INK}`, borderRadius: 18, boxSizing: 'border-box', padding: 18}}>
			<div style={{width: '100%', height: '100%', background: BOARD, border: `6px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, color: CHALK}}>
				{children}
			</div>
		</div>
	</div>
);
const Thermo: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={60 * s} h={160 * s} vb="0 0 60 160">
		<rect x={18} y={6} width={24} height={120} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<rect x={25} y={30} width={10} height={100} fill={RED} />
		<circle cx={30} cy={130} r={24} fill={RED} stroke={INK} strokeWidth={6} />
		<path d="M42,40 h10 M42,64 h10 M42,88 h10" stroke={INK} strokeWidth={4} />
	</Svg>
);
const Ghost: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={110 * s} h={130 * s} vb="0 0 110 130">
		<path d="M10,124 V56 C10,-8 100,-8 100,56 V124 L84,110 L70,124 L55,110 L40,124 L26,110 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<circle cx={40} cy={52} r={8} fill={INK} />
		<circle cx={70} cy={52} r={8} fill={INK} />
		<ellipse cx={55} cy={78} rx={8} ry={10} fill={INK} />
	</Svg>
);
const StarMoon: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={130 * s} h={120 * s} vb="0 0 130 120">
		<path d="M50,8 C20,14 6,46 16,74 C26,102 60,114 86,100 C56,98 36,74 38,48 C40,30 46,16 50,8 Z" fill="#FFD23F" stroke={INK} strokeWidth={6} />
		<path d="M96,20 L103,38 L122,40 L107,52 L112,70 L96,60 L80,70 L85,52 L70,40 L89,38 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} />
	</Svg>
);
// stack of gold coins, bottom at svg bottom
const Coins: React.FC<{n: number; w?: number}> = ({n, w = 150}) => {
	const ry = w * 0.17;
	const st = w * 0.15;
	const H = n * st + ry * 2 + 10;
	const els: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const y = H - ry - 5 - st - i * st;
		els.push(
			<g key={i}>
				<path d={`M5,${y} V${y + st} A${w / 2 - 5},${ry} 0 0 0 ${w - 5},${y + st} V${y} Z`} fill="#D9A520" stroke={INK} strokeWidth={5} />
				<ellipse cx={w / 2} cy={y} rx={w / 2 - 5} ry={ry} fill={GOLD} stroke={INK} strokeWidth={5} />
			</g>,
		);
	}
	return <Svg w={w} h={H}>{els}</Svg>;
};
// half-timbered house, vb 400x500
const House: React.FC<{w?: number; wall?: string; sign?: string; dark?: boolean}> = ({w = 420, wall = '#F3E3C0', sign, dark}) => (
	<Svg w={w} h={(w * 500) / 400} vb="0 0 400 500">
		<rect x={40} y={200} width={320} height={296} fill={wall} stroke={INK} strokeWidth={LW} />
		<path d="M40,300 H360 M40,200 L200,300 L360,200 M120,200 V496 M280,200 V496" fill="none" stroke={DARKWOOD} strokeWidth={12} />
		<rect x={40} y={200} width={320} height={296} fill="none" stroke={INK} strokeWidth={LW} />
		<path d="M14,214 L200,36 L386,214 Z" fill="#8E3B2E" stroke={INK} strokeWidth={LW} />
		<path d="M120,140 L280,140 M80,180 L320,180" stroke="#6E2A20" strokeWidth={6} />
		{[[70, 330], [290, 330]].map(([x, y]) => (
			<g key={x}>
				<rect x={x} y={y} width={44} height={56} fill={dark ? '#2A2A33' : '#7FA7C9'} stroke={INK} strokeWidth={6} />
				<path d={`M${x + 22},${y} v56 M${x},${y + 28} h44`} stroke={INK} strokeWidth={4} />
			</g>
		))}
		<path d="M168,496 V400 C168,370 232,370 232,400 V496 Z" fill={DARKWOOD} stroke={INK} strokeWidth={7} />
		<circle cx={220} cy={448} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />
		{sign && (
			<g>
				<path d="M360,236 H470 M400,236 v24 M456,236 v24" stroke={INK} strokeWidth={7} />
				<rect x={344} y={258} width={196} height={76} rx={8} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
				<text x={442} y={310} textAnchor="middle" fontFamily={HAND} fontSize={40} fill={INK}>{sign}</text>
			</g>
		)}
	</Svg>
);
const Bucket: React.FC<{w?: number}> = ({w = 150}) => (
	<Svg w={w} h={w} vb="0 0 150 150">
		<path d="M30,40 C30,-6 120,-6 120,40" fill="none" stroke={INK} strokeWidth={6} />
		<path d="M14,44 L136,44 L120,146 L30,146 Z" fill="#9AA3AA" stroke={INK} strokeWidth={7} />
		<ellipse cx={75} cy={44} rx={61} ry={12} fill="#7EC8E3" stroke={INK} strokeWidth={6} />
		<path d="M24,90 H126" stroke={INK} strokeWidth={4} />
	</Svg>
);
// cart, vb 900x420 (wheel bottoms at 420). logs = firewood pile on top
const Cart: React.FC<{w?: number; logs?: boolean; sign?: string; spin?: number}> = ({w = 900, logs, sign, spin = 0}) => (
	<Svg w={w} h={(w * 420) / 900} vb="0 0 900 420">
		{logs &&
			[0, 1, 2].map((row) =>
				[0, 1, 2, 3, 4, 5].slice(0, 6 - row).map((i) => {
					const x = 130 + row * 55 + i * 110;
					const y = 120 - row * 62;
					return (
						<g key={`${row}-${i}`}>
							<rect x={x - 70} y={y - 30} width={140} height={60} rx={28} fill="#9C6A3A" stroke={INK} strokeWidth={6} />
							<ellipse cx={x + 62} cy={y} rx={20} ry={29} fill="#E3B877" stroke={INK} strokeWidth={6} />
							<circle cx={x + 62} cy={y} r={8} fill="none" stroke="#9C6A3A" strokeWidth={4} />
						</g>
					);
				}),
			)}
		<path d="M840,250 L900,236" stroke={INK} strokeWidth={22} />
		<path d="M840,250 L900,236" stroke={DARKWOOD} strokeWidth={10} />
		<rect x={60} y={150} width={780} height={180} fill={WOOD} stroke={INK} strokeWidth={LW} />
		<path d="M60,210 H840 M60,270 H840" stroke={DARKWOOD} strokeWidth={6} />
		{[220, 680].map((cx) => (
			<g key={cx}>
				<circle cx={cx} cy={340} r={78} fill="#C9A06A" stroke={INK} strokeWidth={LW} />
				<g transform={`rotate(${spin} ${cx} 340)`}>
					<path d={`M${cx - 70},340 H${cx + 70} M${cx},270 V410 M${cx - 50},290 L${cx + 50},390 M${cx + 50},290 L${cx - 50},390`} stroke={DARKWOOD} strokeWidth={8} />
				</g>
				<circle cx={cx} cy={340} r={16} fill={DARKWOOD} stroke={INK} strokeWidth={5} />
			</g>
		))}
		{sign && (
			<g>
				<rect x={250} y={170} width={400} height={92} rx={10} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
				<text x={450} y={232} textAnchor="middle" fontFamily={HAND} fontSize={sign.length > 10 ? 46 : 60} fill={INK}>{sign}</text>
			</g>
		)}
	</Svg>
);
// lute, horizontal, neck to the right. vb 320x150
const Lute: React.FC<{w?: number}> = ({w = 260}) => (
	<Svg w={w} h={(w * 150) / 320} vb="0 0 320 150">
		<rect x={150} y={62} width={140} height={24} rx={8} fill={DARKWOOD} stroke={INK} strokeWidth={6} />
		<path d="M282,60 L316,44 L318,70 L290,86 Z" fill={DARKWOOD} stroke={INK} strokeWidth={5} />
		<ellipse cx={92} cy={76} rx={88} ry={66} fill={WOOD} stroke={INK} strokeWidth={7} />
		<circle cx={110} cy={70} r={18} fill={INK} />
		<path d="M50,64 L300,72 M50,84 L300,78" stroke="#F3EBD3" strokeWidth={2.5} />
		<rect x={40} y={60} width={14} height={34} fill={INK} />
	</Svg>
);
// fuse bomb, vb 260x300
const Bomb: React.FC<{w?: number; text?: string; f?: number}> = ({w = 260, text = 'PANIC', f = 0}) => (
	<Svg w={w} h={(w * 300) / 260} vb="0 0 260 300">
		<path d="M130,82 C134,50 160,30 190,26" fill="none" stroke={INK} strokeWidth={8} />
		<rect x={106} y={70} width={48} height={30} rx={6} fill="#4A4A55" stroke={INK} strokeWidth={6} />
		<circle cx={130} cy={192} r={104} fill="#2A2A33" stroke={INK} strokeWidth={LW} />
		<path d="M70,140 C84,118 104,108 122,106" fill="none" stroke="#6A6A78" strokeWidth={12} />
		<text x={130} y={210} textAnchor="middle" fontFamily={HAND} fontSize={60} fill="#FFFFFF">{text}</text>
		<g transform={`translate(196 22) scale(${step(f, 3) % 2 ? 1.25 : 0.9})`}>
			<path d="M0,-30 L8,-8 L30,-10 L12,4 L22,26 L0,12 L-22,26 L-12,4 L-30,-10 L-8,-8 Z" fill="#FFD23F" stroke={INK} strokeWidth={4} />
		</g>
	</Svg>
);
const Signpost: React.FC<{text: string; h?: number}> = ({text, h = 520}) => (
	<Svg w={(h * 460) / 520} h={h} vb="0 0 460 520">
		<rect x={196} y={60} width={34} height={460} fill={DARKWOOD} stroke={INK} strokeWidth={7} />
		<path d="M30,60 L370,60 L440,120 L370,180 L30,180 Z" fill="#E9C98F" stroke={INK} strokeWidth={LW} />
		<text x={220} y={140} textAnchor="middle" fontFamily={HAND} fontSize={66} fill={INK}>{text}</text>
	</Svg>
);
const OilBottle: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={120 * s} h={200 * s} vb="0 0 120 200">
		<rect x={44} y={4} width={32} height={26} rx={6} fill="#B07A45" stroke={INK} strokeWidth={6} />
		<path d="M46,30 V70 C10,84 4,120 8,150 C12,190 108,190 112,150 C116,120 110,84 74,70 V30 Z" fill="#F2D06B" stroke={INK} strokeWidth={7} />
		<path d="M60,104 V150 M44,120 H76" stroke={RED} strokeWidth={8} />
		<path d="M26,120 C24,100 34,88 44,84" fill="none" stroke="#FFFFFF" strokeWidth={6} />
	</Svg>
);
const Leaf: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={110 * s} h={80 * s} vb="0 0 110 80">
		<path d="M6,70 C10,20 60,0 104,10 C96,56 52,82 6,70 Z" fill="#E07A2E" stroke={INK} strokeWidth={6} />
		<path d="M6,70 C40,50 70,30 96,16" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);
const Purse: React.FC = () => (
	<g>
		<path d="M48,224 C34,246 38,274 64,276 C90,274 94,246 80,224 Z" fill="#8A5A34" stroke={INK} strokeWidth={5} />
		<path d="M46,224 H82" stroke={INK} strokeWidth={6} />
		<circle cx={64} cy={254} r={9} fill={GOLD} stroke={INK} strokeWidth={3} />
	</g>
);
// big U-turn road sign. vb 600x900
const UTurn: React.FC<{h?: number; turned?: boolean}> = ({h = 860, turned}) => (
	<Svg w={(h * 600) / 900} h={h} vb="0 0 600 900">
		<rect x={282} y={500} width={36} height={396} fill="#9AA3AA" stroke={INK} strokeWidth={7} />
		<rect x={40} y={20} width={520} height={520} rx={60} fill={BLUE} stroke={INK} strokeWidth={10} />
		<rect x={70} y={50} width={460} height={460} rx={40} fill="none" stroke="#FFFFFF" strokeWidth={10} />
		{turned ? (
			<g>
				<path d="M200,440 V250 C200,120 400,120 400,250 V320" fill="none" stroke="#FFFFFF" strokeWidth={56} />
				<path d="M320,310 L480,310 L400,430 Z" fill="#FFFFFF" />
			</g>
		) : (
			<g>
				<path d="M300,460 V200" fill="none" stroke="#FFFFFF" strokeWidth={56} />
				<path d="M220,210 L380,210 L300,90 Z" fill="#FFFFFF" />
			</g>
		)}
	</Svg>
);
// round "no ..." icon: children drawn in a 300x300 box
const NoIcon: React.FC<{s?: number; children: React.ReactNode}> = ({s = 1, children}) => (
	<Svg w={300 * s} h={300 * s} vb="0 0 300 300">
		<circle cx={150} cy={150} r={140} fill="#FFFFFF" />
		{children}
		<circle cx={150} cy={150} r={130} fill="none" stroke={INK} strokeWidth={40} />
		<circle cx={150} cy={150} r={130} fill="none" stroke={RED} strokeWidth={26} />
		<path d="M58,58 L242,242" stroke={INK} strokeWidth={40} />
		<path d="M58,58 L242,242" stroke={RED} strokeWidth={26} />
	</Svg>
);
const Feet: React.FC = () => (
	<g>
		{[[105, 170, -16], [190, 135, 14]].map(([x, y, r], i) => (
			<g key={i} transform={`rotate(${r} ${x} ${y})`}>
				<ellipse cx={x} cy={y} rx={30} ry={50} fill={INK} />
				{[0, 1, 2, 3].map((t) => <circle key={t} cx={x - 21 + t * 14} cy={y - 66 + Math.abs(t - 1.2) * 4} r={8} fill={INK} />)}
			</g>
		))}
	</g>
);
const Arch: React.FC<{w?: number}> = ({w = 480}) => (
	<Svg w={w} h={w * 1.05} vb="0 0 480 504">
		<path d="M40,500 V220 C40,40 440,40 440,220 V500" fill="none" stroke={INK} strokeWidth={26} />
		<path d="M40,500 V220 C40,40 440,40 440,220 V500" fill="none" stroke="#7FB069" strokeWidth={14} />
		{[[40, 380], [40, 250], [70, 140], [150, 75], [240, 58], [330, 75], [410, 140], [440, 250], [440, 380]].map(([x, y], i) => (
			<g key={i}>
				<circle cx={x} cy={y} r={20} fill={i % 2 ? '#F2A0B4' : '#FFFFFF'} stroke={INK} strokeWidth={5} />
				<circle cx={x} cy={y} r={6} fill={GOLD} />
			</g>
		))}
	</Svg>
);
const StressCloud: React.FC<{w?: number}> = ({w = 560}) => (
	<Svg w={w} h={w * 0.82} vb="0 0 560 460">
		<path d="M200,380 L170,450 L230,410 L210,460" fill="none" stroke="#FFD23F" strokeWidth={16} />
		<path d="M200,380 L170,450 L230,410 L210,460" fill="none" stroke={INK} strokeWidth={4} />
		<path d="M380,370 L350,440 L410,400 L390,455" fill="none" stroke="#FFD23F" strokeWidth={16} />
		<path d="M380,370 L350,440 L410,400 L390,455" fill="none" stroke={INK} strokeWidth={4} />
		<path d="M90,360 C20,360 10,270 80,250 C60,170 150,120 210,160 C240,70 380,70 400,160 C470,130 540,200 500,270 C560,300 530,380 460,370 Z" fill="#6E7480" stroke={INK} strokeWidth={LW} />
		<path d="M200,210 L240,226 M360,210 L320,226" stroke={INK} strokeWidth={9} />
		<circle cx={228} cy={248} r={11} fill={INK} />
		<circle cx={332} cy={248} r={11} fill={INK} />
		<path d="M230,310 C250,290 270,320 280,300 C290,280 310,320 330,300" fill="none" stroke={INK} strokeWidth={8} />
	</Svg>
);
// Krog-coloured hands (fingers up). vb 200x280
const HandUp: React.FC<{n: 1 | 3; s?: number}> = ({n, s = 1}) => (
	<Svg w={200 * s} h={280 * s} vb="0 0 200 280">
		{(n === 3 ? [44, 84, 124] : [36]).map((x) => (
			<rect key={x} x={x} y={n === 3 ? 30 - (x === 84 ? 14 : 0) : 6} width={36} height={150} rx={18} fill={F.skin} stroke={INK} strokeWidth={LW} />
		))}
		<path d="M30,140 C26,110 60,104 70,120 L170,120 C186,120 190,150 182,190 C176,250 140,276 100,276 C60,276 34,246 30,200 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		{n === 1 && <path d="M80,124 c0,22 26,22 26,0 M106,124 c0,22 26,22 26,0 M132,124 c0,22 26,22 26,0" fill="none" stroke={INK} strokeWidth={5} />}
		{n === 3 && <path d="M164,124 c0,22 14,22 14,4" fill="none" stroke={INK} strokeWidth={5} />}
		<path d="M30,180 C56,170 84,174 100,190" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);
// Krog's bare foot (seen from the front), leg runs off the top. vb 400x800. toes wiggle with f
const BareFoot: React.FC<{h?: number; f?: number}> = ({h = 1000, f = 0}) => (
	<Svg w={h * 0.5} h={h} vb="0 0 400 800">
		<path d="M130,-60 L130,380 C70,440 50,560 70,660 C90,760 330,770 350,660 C370,560 330,440 270,380 L270,-60 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		{[[96, 692, 38], [160, 716, 33], [220, 722, 30], [274, 714, 28], [322, 696, 26]].map(([x, y, r], i) => {
			const dy = (step(f, 4) + i) % 2 ? -12 : 4;
			return <circle key={i} cx={x} cy={y + dy} r={r} fill={F.skin} stroke={INK} strokeWidth={6} />;
		})}
		<path d="M150,560 C190,580 230,580 260,560" fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
	</Svg>
);
// tiny bandaged foot (side view, toes right). vb 260x200
const SmallFoot: React.FC<{w?: number}> = ({w = 240}) => (
	<Svg w={w} h={(w * 200) / 260} vb="0 0 260 200">
		<path d="M50,-10 L50,120 C40,160 60,194 110,194 L224,194 C254,194 256,160 230,150 L150,130 C126,124 120,110 120,90 L120,-10 Z" fill={F.skin} stroke={INK} strokeWidth={7} />
		<path d="M60,120 L130,128 M58,140 L140,150 M62,160 L150,170" stroke="#FFFFFF" strokeWidth={14} />
		<path d="M50,112 C80,120 110,124 150,130 L150,178 C110,176 70,170 50,160 Z" fill="none" stroke={INK} strokeWidth={4} />
		<path d="M236,120 l14,-20 M214,112 l4,-24" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Plaster: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = -30}) => (
	<Svg w={220 * s} h={90 * s} vb="0 0 220 90">
		<g transform={`rotate(${rot} 110 45)`}>
			<rect x={10} y={20} width={200} height={54} rx={27} fill="#E9C49A" stroke={INK} strokeWidth={6} />
			<rect x={80} y={20} width={60} height={54} fill="#F6E3C8" stroke={INK} strokeWidth={4} />
			{[[30, 38], [44, 56], [176, 38], [190, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#B08A60" />)}
		</g>
	</Svg>
);
const SubButton: React.FC<{w?: number}> = ({w = 1000}) => (
	<div style={{width: w, height: w * 0.26, background: RED, border: `12px solid ${INK}`, borderRadius: w * 0.07, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(w * 0.13, '#FFFFFF')}}>SUBSCRIBE</div>
);
// closed textbook, taped shut. vb 900x640
const Textbook: React.FC<{w?: number}> = ({w = 900}) => (
	<Svg w={w} h={(w * 640) / 900} vb="0 0 900 640">
		<path d="M90,40 L860,60 L860,620 L90,610 Z" fill="#F3EBD3" stroke={INK} strokeWidth={LW} />
		{[90, 120, 150].map((d) => <path key={d} d={`M840,${d} L840,${640 - d + 60}`} stroke="#C9BE9E" strokeWidth={4} />)}
		<path d="M40,20 L820,36 L820,600 L40,590 Z" fill={BLUE} stroke={INK} strokeWidth={LW} />
		<path d="M40,20 L110,22 L110,592 L40,590 Z" fill="#234F8E" stroke={INK} strokeWidth={6} />
		<rect x={210} y={150} width={520} height={130} rx={12} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
		<text x={470} y={240} textAnchor="middle" fontFamily={BIG} fontSize={84} fill={INK}>HISTORY</text>
		<g opacity={0.92}>
			<rect x={120} y={300} width={800} height={70} fill="#D8D0B8" stroke={INK} strokeWidth={5} transform="rotate(-24 520 335)" />
			<rect x={120} y={300} width={800} height={70} fill="#D8D0B8" stroke={INK} strokeWidth={5} transform="rotate(24 520 335)" />
		</g>
	</Svg>
);
const Tag: React.FC<{text: string; size?: number}> = ({text, size = 86}) => (
	<div style={{position: 'relative', padding: '24px 60px 20px 80px', background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 18, fontFamily: HAND, fontSize: size, color: INK, whiteSpace: 'nowrap'}}>
		<div style={{position: 'absolute', left: 24, top: '50%', marginTop: -13, width: 26, height: 26, borderRadius: 13, border: `6px solid ${INK}`, background: F.bg}} />
		{text}
	</div>
);
// cloth banner on two poles; pole feet at the bottom of the box
const Banner: React.FC<{w: number; pole: number; text: string; size?: number}> = ({w, pole, text, size = 96}) => (
	<div style={{position: 'relative', width: w, height: pole}}>
		{[0.06, 0.94].map((p) => <div key={p} style={{position: 'absolute', left: w * p - 12, top: 0, width: 24, height: pole, background: DARKWOOD, border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: 6}} />)}
		<div style={{position: 'absolute', left: 0, top: 10, width: w, height: size * 1.5, background: '#F3EBD3', border: `${LW}px solid ${INK}`, borderRadius: 12, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: size, color: RED}}>{text}</div>
	</div>
);
const MotionL: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => <div style={{transform: flip ? 'scaleX(-1)' : undefined}}><Sym kind="motion" s={s} /></div>;
// overlays in Roman viewBox
const FireHelmet = (
	<g>
		<path d="M30,100 C30,28 170,28 170,100 Z" fill={RED} stroke={INK} strokeWidth={6} />
		<path d="M14,98 L186,98 L180,114 L20,114 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
		<path d="M100,34 V96" stroke={GOLD} strokeWidth={10} />
		<circle cx={100} cy={70} r={14} fill={GOLD} stroke={INK} strokeWidth={4} />
	</g>
);
const HammerUp = (rot: number) => (
	<g transform={`rotate(${rot} 40 100)`}>
		<path d="M40,100 L40,30" stroke={INK} strokeWidth={16} />
		<path d="M40,100 L40,30" stroke={WOOD} strokeWidth={8} />
		<rect x={14} y={8} width={56} height={28} rx={5} fill="#7E7A73" stroke={INK} strokeWidth={5} />
	</g>
);
const Megaphone = (
	<g>
		<path d="M132,140 L132,162 L250,214 L250,96 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
		<ellipse cx={250} cy={155} rx={16} ry={59} fill="#C9961A" stroke={INK} strokeWidth={6} />
	</g>
);
const Planks = (
	<g transform="rotate(-10 100 175)">
		{[0, 1, 2].map((i) => <rect key={i} x={-230 + i * 16} y={150 + i * 22} width={400} height={24} rx={4} fill={WOOD} stroke={INK} strokeWidth={5} />)}
	</g>
);
const Pipe = (
	<g>
		<path d="M104,150 L176,236" stroke={INK} strokeWidth={18} />
		<path d="M104,150 L176,236" stroke="#E3B877" strokeWidth={9} />
		{[0, 1, 2].map((i) => <circle key={i} cx={128 + i * 14} cy={179 + i * 17} r={3} fill={INK} />)}
	</g>
);

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// "Now the twist."
	t01_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<At x={960} y={420}><Spiral w={540} rot={step(f, 4) * 20} /></At>
				<Pop at={3} x={900} y={1000}><div style={big(190, GOLD)}>THE TWIST</div></Pop>
				<Base x={1690} y={1030}><Drum w={230} /></Base>
				<Word text="drrrr" x={1700} y={740} size={64} rot={-8} />
			</BG>
		);
	},
	// "The doctors had a diagnosis."
	t01_2: () => {
		const s = 820 / 300;
		const hx = 560 - 100 * s + 205 * s;
		const hy = 1090 - 820 + 190 * s;
		return (
			<BG>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d="M1110,700 L1030,1060 M1550,700 L1630,1060 M1330,700 L1330,1060" stroke={INK} strokeWidth={30} strokeLinecap="round" />
					<path d="M1110,700 L1030,1060 M1550,700 L1630,1060 M1330,700 L1330,1060" stroke={DARKWOOD} strokeWidth={16} strokeLinecap="round" />
				</svg>
				<At x={1330} y={470}>
					<Paper w={700} h={540}>
						<div style={{fontSize: 104, marginTop: -40}}>DIAGNOSIS</div>
						<div style={{width: 520, height: 8, background: INK, borderRadius: 4, margin: '6px 0 0'}} />
						<div style={{...big(170, RED), marginTop: 20}}>?</div>
					</Paper>
				</At>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d={`M${hx - 10},${hy + 6} L1080,560`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
					<path d={`M${hx - 10},${hy + 6} L1080,560`} stroke={WOOD} strokeWidth={7} strokeLinecap="round" />
				</svg>
				<Base x={560} y={1090}><Person kind="physician" h={820} arm="out" mouth="smile" /></Base>
			</BG>
		);
	},
	// "Not astrology, not ghosts, but hot blood."
	t01_3: () => {
		const f = useCurrentFrame();
		const rows: [string, React.ReactNode, number, 'x' | 'check'][] = [
			['ASTROLOGY', <StarMoon s={0.9} />, 14, 'x'],
			['GHOSTS', <Ghost s={0.85} />, 44, 'x'],
			['HOT BLOOD', <Thermo s={0.75} />, 80, 'check'],
		];
		return (
			<BG>
				<At x={960} y={560}>
					<Paper w={1360} h={900} rot={-1}>
						{rows.map(([t, icon, at, mark]) => (
							<div key={t} style={{display: 'flex', alignItems: 'center', width: 1120, height: 230, borderBottom: t !== 'HOT BLOOD' ? '5px solid #D8D0B8' : 'none'}}>
								<div style={{width: 160, display: 'flex', justifyContent: 'center'}}>{icon}</div>
								<div style={{flex: 1, position: 'relative', fontSize: 130, color: mark === 'check' && f >= at ? RED : INK}}>
									{t}
									{mark === 'x' && f >= at && <div style={{position: 'absolute', left: -10, top: '52%', width: t.length * 62 + 20, height: 16, background: RED, borderRadius: 8, transform: 'rotate(-3deg)'}} />}
								</div>
								<div style={{width: 130, height: 130, border: `9px solid ${INK}`, borderRadius: 14, position: 'relative', background: '#FFFFFF', boxSizing: 'border-box'}}>
									{f >= at && mark === 'x' && <div style={{position: 'absolute', left: -6, top: -6}}><RedX w={120} h={120} /></div>}
									{f >= at && mark === 'check' && <div style={{position: 'absolute', left: -8, top: -46}}><Check s={1.3} /></div>}
								</div>
							</div>
						))}
					</Paper>
				</At>
			</BG>
		);
	},
	// "And the cure for hot blood? More dancing."
	t01_4: () => {
		const f = useCurrentFrame();
		const shock = f >= 90;
		return (
			<BG>
				<At x={1010} y={600} rot={-3}><Decree w={680} text="RX: DANCE MORE" /></At>
				<Base x={560} y={1000}><Person kind="physician" h={520} arm="out" mouth="smile" /></Base>
				<Base x={1500} y={1000}><Person kind="townsman" h={520} flip mouth={shock ? 'scream' : 'o'} eyes="wide" /></Base>
				{shock && <Pop at={90} x={1680} y={540}><Sym kind="sweat" s={0.8} /></Pop>}
				{shock && <Pop at={92} x={1500} y={440}><div style={big(110, RED)}>!!</div></Pop>}
			</BG>
		);
	},
	// KROG: "Krog hear wrong. Doctor say dance more?"
	t02_1: () => (
		<BG>
			<Krog x={820} y={1560} h={1500} talk p={{...KP, right: 'hang', left: 'scratch', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<Pop at={6} x={1620} y={520}><Sym kind="qq" s={1.8} /></Pop>
		</BG>
	),
	// KROG: "Krog doctor say drink water."
	t02_2: () => {
		const [bx, by] = kp(760, 1110, 860, 620, 334);
		return (
			<BG>
				<Krog x={760} y={1110} h={860} talk p={{...KP, right: 'shrug', left: 'hang', mouth: 'smirk', eyes: 'normal', brow: 'raised', hold: 'bowl', glasses: true}} />
				<Label text="WATER" x={1560} y={330} size={110} />
				<At x={1380} y={480} rot={140}><Arrow w={200} /></At>
				<Pop at={50} x={bx + 130} y={by - 90}><Sparkle s={1.1} /></Pop>
				<Pop at={56} x={bx - 110} y={by - 150}><Sparkle s={0.8} /></Pop>
			</BG>
		);
	},
	// "So the city council went all in."
	t03_1: () => {
		const f = useCurrentFrame();
		const push = interpolate(f, [24, 34], [120, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<BG>
				<div style={{position: 'absolute', left: -20, top: 700, width: 1960, height: 420, background: WOOD, borderTop: `${LW}px solid ${INK}`}} />
				<div style={{position: 'absolute', left: -20, top: 790, width: 1960, height: 6, background: DARKWOOD}} />
				<div style={{position: 'absolute', left: -20, top: 930, width: 1960, height: 6, background: DARKWOOD}} />
				{[[700 - push, 860, 6], [840 - push * 0.6, 900, 9], [980, 880, 11], [1120 + push * 0.6, 900, 8], [1260 + push, 860, 5]].map(([x, y, n], i) => (
					<Base key={i} x={x} y={y}><Coins n={n} w={150} /></Base>
				))}
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{[1, -1].map((d) => {
						const x0 = d === 1 ? -40 : 1960;
						const xh = d === 1 ? 560 - push : 1360 + push;
						return (
							<g key={d}>
								<path d={`M${x0},960 L${xh},800`} stroke={INK} strokeWidth={96} strokeLinecap="round" />
								<path d={`M${x0},960 L${xh},800`} stroke={F.skin} strokeWidth={80} strokeLinecap="round" />
								<path d={`M${x0},960 L${x0 + d * 300},880`} stroke={INK} strokeWidth={130} strokeLinecap="round" />
								<path d={`M${x0},960 L${x0 + d * 300},880`} stroke={SLEEVE} strokeWidth={114} strokeLinecap="round" />
								<circle cx={xh} cy={800} r={58} fill={F.skin} stroke={INK} strokeWidth={LW} />
							</g>
						);
					})}
				</svg>
				<At x={980} y={560} rot={-4}><Tag text="DANCING" size={70} /></At>
				<Pop at={31} x={960} y={300}><div style={big(200, GOLD)}>ALL IN</div></Pop>
			</BG>
		);
	},
	// "They cleared the guild halls and a grain market, built a wooden stage,"
	t03_2: () => {
		const f = useCurrentFrame();
		const swing = step(f, 5) % 2 ? -35 : 15;
		return (
			<BG>
				<Base x={360} y={1000}><House w={500} sign="GUILD HALL" /></Base>
				<Base x={1250} y={1000}><Stage w={1000} /></Base>
				<T text="NEW STAGE" y={130} size={120} />
				<Base x={1640} y={836}><Person kind="townsman" h={380} arm="up" mouth="smile" over={HammerUp(swing)} /></Base>
				{swing < 0 && <At x={1700} y={812}><Sym kind="stars" s={0.5} /></At>}
				<Word text="EMPTY" x={360} y={1040} size={56} />
			</BG>
		);
	},
	// "hired musicians,"
	t03_3: () => (
		<BG>
			<Base x={960} y={1180}><Stage w={1900} /></Base>
			<Base x={500} y={866}><Person kind="musician" h={560} mouth="smile" /></Base>
			<Base x={960} y={866}><Person kind="musician" h={560} mouth="flat" eyes="dot" over={Pipe} /></Base>
			<Base x={1420} y={866}><Person kind="musician" h={560} flip mouth="smile" /></Base>
			<At x={530} y={740}><Drum w={240} /></At>
			<At x={1400} y={730} rot={-28}><Lute w={300} /></At>
			<At x={720} y={380}><Note s={1.1} /></At>
			<At x={1200} y={340}><Note s={1.2} double /></At>
			<At x={1690} y={420}><Note s={0.9} /></At>
			<T text="LIVE MUSIC" y={100} size={110} />
		</BG>
	),
	// "and even paid strong men to hold the dancers up and keep them moving."
	t03_4: () => {
		const f = useCurrentFrame();
		const kick = step(f, 6) % 2 === 0;
		return (
			<BG>
				<Base x={960} y={1119}><Person kind="townswoman" h={780} run={kick} eyes="wide" mouth="o" arm="up" /></Base>
				<Base x={480} y={1150} sx={1.2}><Person kind="townsman" h={900} arm="out" mouth="smile" over={<Purse />} /></Base>
				<Base x={1440} y={1150} sx={1.2}><Person kind="townsman" h={900} arm="out" flip mouth="smile" over={<Purse />} /></Base>
				<At x={1080} y={420}><Sym kind="sweat" s={0.8} /></At>
				<At x={960} y={360}><Sym kind="stars" s={0.8} /></At>
				<T text="PAID TO HOLD" y={110} size={110} />
			</BG>
		);
	},
	// "Imagine a house on fire."
	t04_1: () => (
		<BG>
			<Base x={900} y={1000}><House w={560} dark /></Base>
			<Base x={760} y={420}><Fire s={2.1} /></Base>
			<Base x={1040} y={470}><Fire s={1.6} /></Base>
			<Base x={830} y={810}><Fire s={0.6} /></Base>
			<Base x={1040} y={810}><Fire s={0.6} /></Base>
			<Base x={1400} y={1000}><Bucket w={170} /></Base>
		</BG>
	),
	// "Now imagine the fire brigade arriving with a truckload of firewood and a band."
	t04_2: () => {
		const f = useCurrentFrame();
		const s = 620 / 300;
		return (
			<BG>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d={`M1300,895 L${1560 - 54 * s},${1060 - 620 + 268 * s}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
					<path d={`M1300,895 L${1560 - 54 * s},${1060 - 620 + 268 * s}`} stroke={DARKWOOD} strokeWidth={10} strokeLinecap="round" />
				</svg>
				<Base x={860} y={1060}><Cart w={900} logs sign="FIREWOOD DELIVERY" spin={step(f, 4) * 22} /></Base>
				<Base x={1560} y={1060}><Person kind="townsman" h={620} run mouth="smile" over={FireHelmet} /></Base>
				<Pop at={88} x={200} y={1060}><Person kind="musician" h={460} run mouth="smile" over={Pipe} /></Pop>
				<At x={170} y={420}>{f >= 88 && <Note s={1.1} />}</At>
				<At x={1240} y={640}><MotionL s={0.7} /></At>
			</BG>
		);
	},
	// "It got worse."
	t04_3: () => {
		const f = useCurrentFrame();
		const p = interpolate(f, [4, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const len = 1300;
		return (
			<BG>
				<At x={960} y={600}><Paper w={1100} h={760} rot={1} /></At>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d="M560,320 V900 H1440" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
					{[400, 520, 640, 760].map((y) => <path key={y} d={`M560,${y} H1440`} stroke="#D8D0B8" strokeWidth={4} />)}
					<path d="M580,860 L760,820 L900,760 L1040,640 L1160,460 L1260,240 L1330,60" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
					<path d="M580,860 L760,820 L900,760 L1040,640 L1160,460 L1260,240 L1330,60" fill="none" stroke={RED} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
					{p >= 1 && <path d="M1270,70 L1350,10 L1380,108 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
				</svg>
				<Word text="DANCERS" x={500} y={600} size={70} rot={-90} />
				<Pop at={36} x={830} y={470}><div style={big(150, RED)}>WORSE</div></Pop>
			</BG>
		);
	},
	// "More people joined, because a stage with live music is excellent advertising."
	t04_4: () => {
		const f = useCurrentFrame();
		const sw = step(f, 6) % 2 === 0;
		return (
			<BG>
				<Base x={1450} y={1000}><Stage w={800} /></Base>
				<Base x={1450} y={870}><Banner w={720} pole={470} text="FREE DANCE" size={100} /></Base>
				<Base x={1450} y={868}><Person kind="musician" h={330} flip mouth="smile" /></Base>
				<At x={1420} y={760} rot={sw ? -10 : 6}><Fiddle w={84} /></At>
				{(['townswoman', 'townsman', 'townswoman', 'townsman', 'townswoman'] as RomanKind[]).map((k, i) => (
					<Base key={i} x={180 + i * 205} y={1000}><Person kind={k} h={300} run arm={i % 2 ? 'down' : 'up'} mouth="smile" /></Base>
				))}
				<At x={90} y={820}><MotionL s={0.6} flip /></At>
				<At x={1180} y={400}><Note s={0.9} /></At>
				<At x={1760} y={430}><Note s={0.8} double /></At>
			</BG>
		);
	},
	// "So the council reversed course."
	t05_1: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Base x={960} y={1060}><UTurn h={880} turned={f >= 18} /></Base>
				<Word text="U-TURN" x={1560} y={380} size={120} rot={-6} />
			</BG>
		);
	},
	// "The stage went."
	t05_2: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
				<rect x={200} y={760} width={46} height={300} fill={DARKWOOD} stroke={INK} strokeWidth={7} />
				<path d="M560,1060 L560,880 L590,860 L604,890 L604,1060 Z" fill={DARKWOOD} stroke={INK} strokeWidth={7} />
				<path d="M160,740 L560,760 L566,800 L170,786 Z" fill={WOOD} stroke={INK} strokeWidth={LW} />
				<path d="M560,770 L700,1040 L730,1030 L600,760 Z" fill={WOOD} stroke={INK} strokeWidth={7} />
				<path d="M120,1050 L420,1030 L424,1056 L122,1074 Z M300,1000 L640,1046 L636,1070 L296,1026 Z" fill={WOOD} stroke={INK} strokeWidth={6} />
				<path d="M380,700 c20,-30 50,-30 60,0 M460,690 c16,-24 40,-24 48,0" fill="none" stroke="#9C9C9C" strokeWidth={8} />
			</svg>
			<Base x={1320} y={1100}><Person kind="townsman" h={720} run mouth="smile" over={Planks} /></Base>
			<At x={1620} y={680}><MotionL s={0.8} /></At>
		</BG>
	),
	// "Public music and dancing were banned,"
	t05_3: () => (
		<BG>
			<At x={960} y={620}>
				<div style={{width: 1500, height: 680, background: '#E9C98F', border: `${LW}px solid ${INK}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-around'}}>
					<NoIcon s={1.5}>
						<g transform="translate(95 60) scale(1.9)"><path d="M40,96 V12 C56,24 70,30 72,52" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /><ellipse cx={28} cy={98} rx={18} ry={13} fill={INK} transform="rotate(-20 28 98)" /></g>
					</NoIcon>
					<NoIcon s={1.5}><Feet /></NoIcon>
				</div>
			</At>
			<T text="NO MUSIC. NO DANCING." y={140} size={120} />
		</BG>
	),
	// "except for things like weddings with string instruments."
	t05_4: () => {
		const f = useCurrentFrame();
		const sw = step(f, 6) % 2 === 0;
		return (
			<BG>
				<Base x={980} y={1000}><Arch w={470} /></Base>
				<Base x={900} y={1000}><Person kind="townswoman" h={380} mouth="smile" /></Base>
				<Base x={1060} y={1000}><Person kind="townsman" h={400} flip mouth="smile" /></Base>
				<At x={980} y={470}><Sym kind="hearts" s={0.7} /></At>
				<Base x={300} y={1000}><Person kind="musician" h={380} mouth="smile" /></Base>
				<At x={316} y={870} rot={sw ? -24 : -16}><Lute w={190} /></At>
				<Base x={560} y={1000}><Person kind="musician" h={380} mouth="smile" /></Base>
				<At x={590} y={860} rot={sw ? -8 : 6}><Fiddle w={80} /></At>
				<At x={440} y={560}><Note s={0.8} /></At>
				<Base x={1600} y={1000}><Person kind="councillor" h={420} flip mouth="smile" /></Base>
				<Pop at={28} x={1600} y={560}><Check s={1.2} /></Pop>
				<T text="EXCEPT WEDDINGS" y={110} size={110} />
			</BG>
		);
	},
	// "The dancers were sent to the shrine of Saint Vitus near Saverne."
	t05_5: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Base x={400} y={880}><Person kind="townswoman" h={480} sleep mouth="o" /></Base>
				<Base x={700} y={880}><Person kind="townsman" h={500} sleep mouth="flat" /></Base>
				<Base x={1000} y={880}><Person kind="townswoman" h={470} sleep mouth="o" /></Base>
				<Base x={700} y={1080}><Cart w={1150} spin={step(f, 4) * 22} /></Base>
				<At x={1130} y={330}><Sym kind="zzz" s={1.1} /></At>
				<At x={70} y={820}><MotionL s={0.7} flip /></At>
				<Base x={1540} y={1060}><Signpost text="SAVERNE" h={480} /></Base>
				<Base x={1800} y={1060}><Shrine w={240} /></Base>
				<T text="SHRINE OF ST VITUS" y={110} size={104} />
			</BG>
		);
	},
	// "They were given red shoes, with crosses marked on them in holy oil."
	t06_1: () => {
		const f = useCurrentFrame();
		const dy = (f % 15) * 9;
		const sx = 1260 - 280 + 56 * 2.8;
		return (
			<BG>
				<Base x={640} y={960}><RedShoe w={560} /></Base>
				<Base x={1260} y={960}><RedShoe w={560} /></Base>
				{f >= 63 && (
					<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
						<path d={`M${sx},${960 - 308 + 48 * 2.8} v${36 * 2.8} M${sx - 16 * 2.8},${960 - 308 + 66 * 2.8} h${32 * 2.8}`} stroke={GOLD} strokeWidth={30} strokeLinecap="round" opacity={0.9} />
					</svg>
				)}
				{f >= 63 && <At x={sx + 120} y={700}><Sparkle s={0.9} /></At>}
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d="M2000,220 L1420,430" stroke={INK} strokeWidth={130} strokeLinecap="round" />
					<path d="M2000,220 L1420,430" stroke="#F3EBD3" strokeWidth={112} strokeLinecap="round" />
					<path d="M1500,360 L1530,470" stroke={INK} strokeWidth={6} />
					<circle cx={1370} cy={450} r={56} fill={F.skin} stroke={INK} strokeWidth={LW} />
					<ellipse cx={sx} cy={540 + dy * 0.6} rx={14} ry={20} fill={GOLD} stroke={INK} strokeWidth={5} />
				</svg>
				<At x={1290} y={420} rot={150}><OilBottle s={1.1} /></At>
				<T text="RED SHOES + HOLY OIL" y={110} size={110} />
			</BG>
		);
	},
	// "By early September, the outbreak faded."
	t06_2: () => {
		const f = useCurrentFrame();
		const ly = 220 + f * 4;
		const lx = 1120 + (step(f, 8) % 2 ? 40 : -20);
		return (
			<BG>
				<Base x={300} y={1000}><House w={440} /></Base>
				<Base x={1640} y={1000}><House w={440} wall="#EAD6C0" /></Base>
				<div style={{position: 'absolute', left: 600, top: 912, width: 600, height: 90, background: '#CFC8B8', border: `${LW}px solid ${INK}`, borderRadius: 8, boxSizing: 'border-box'}} />
				<Lying x={900} y={914} h={360}><Person kind="townsman" h={360} sleep mouth="o" /></Lying>
				<At x={1080} y={760}><Sym kind="zzz" s={0.8} /></At>
				<Base x={1340} y={1000} rot={-7}><Person kind="townswoman" h={380} sleep mouth="flat" /></Base>
				<At x={1440} y={560}><Sym kind="zzz" s={0.7} /></At>
				<At x={lx} y={ly} rot={step(f, 8) % 2 ? 20 : -15}><Leaf s={0.8} /></At>
				<T text="SEPTEMBER: QUIET" y={110} size={110} />
			</BG>
		);
	},
	// "Whether it was the shoes, the ban, or plain exhaustion, nobody can say."
	t06_3: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<path d="M960,230 C950,420 972,640 958,1010" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
			</svg>
			<Base x={300} y={900}><RedShoe w={340} /></Base>
			<Base x={700} y={900}><Decree w={340} text="NO MUSIC" /></Base>
			<Pop at={21} x={300} y={700}><div style={big(150, RED)}>?</div></Pop>
			<Pop at={42} x={700} y={620}><div style={big(150, RED)}>?</div></Pop>
			<Lying x={1440} y={900} h={460}><Person kind="townswoman" h={460} sleep mouth="o" /></Lying>
			<At x={1690} y={600}><Sym kind="zzz" s={1.0} /></At>
			<Pop at={72} x={1440} y={560}><div style={big(150, RED)}>?</div></Pop>
			<T text="SHOES? BAN? NAP?" y={120} size={120} />
		</BG>
	),
	// KROG: "Krog want red shoes. Krog want cross."
	t07_1: () => {
		const [px, py] = kp(900, 1480, 1400, 620, 334);
		return (
			<BG>
				<Krog x={900} y={1480} h={1400} talk p={{...KR, right: 'shrug', left: 'hang', mouth: 'grin', eyes: 'up', brow: 'raised'}} />
				<Base x={px - 20} y={py - 30} rot={-6}><RedShoe w={300} /></Base>
				<Base x={px + 10} y={py - 110} rot={4}><RedShoe w={300} flip /></Base>
				<At x={1500} y={330}><Sym kind="hearts" s={1.6} /></At>
				<At x={330} y={300}><Sym kind="hearts" s={1.2} /></At>
			</BG>
		);
	},
	// KROG: "Krog put on shoes. Krog now cured of everything."
	t07_2: () => {
		const f = useCurrentFrame();
		const tw = step(f, 5) % 2;
		const items: [string, number][] = [['COLD', 30], ['BACK', 60], ['TAXES', 95]];
		return (
			<BG>
				<Krog x={760} y={1000} h={580} talk p={{...KR, right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal', shades: true}} />
				<Base x={668} y={1008}><RedShoe w={190} flip /></Base>
				<Base x={866} y={1008}><RedShoe w={190} /></Base>
				<At x={500} y={900}><Sparkle s={tw ? 1.0 : 0.7} /></At>
				<At x={1020} y={880}><Sparkle s={tw ? 0.7 : 1.0} /></At>
				<At x={470} y={520}><Sparkle s={tw ? 0.8 : 0.6} /></At>
				<At x={1480} y={620}>
					<Paper w={560} h={520} rot={2}>
						{items.map(([t, at]) => (
							<div key={t} style={{display: 'flex', alignItems: 'center', width: 420, height: 130, fontSize: 92}}>
								<div style={{flex: 1}}>{t}</div>
								<div style={{width: 100}}>{f >= at && <Check s={0.85} />}</div>
							</div>
						))}
					</Paper>
				</At>
				<T text="CURED: EVERYTHING" y={110} size={110} />
			</BG>
		);
	},
	// "Time for five lessons."
	r01_1: () => (
		<BG>
			<At x={960} y={560}>
				<Chalk w={1400} h={800}>
					<div style={{fontSize: 260, lineHeight: 1}}>5 LESSONS</div>
					<div style={{width: 980, height: 12, background: CHALK, borderRadius: 6, marginTop: 20, transform: 'rotate(-1deg)'}} />
				</Chalk>
			</At>
		</BG>
	),
	// "One. One woman started it, probably."
	r01_2: () => (
		<BG>
			<At x={1420} y={430}>
				<Chalk w={860} h={560} legs>
					<div style={{fontSize: 120, lineHeight: 1}}>1: ONE WOMAN</div>
					<div style={{marginTop: 30, filter: 'invert(1) grayscale(1) brightness(1.6)'}}><Person kind="townswoman" h={220} run arm="up" /></div>
				</Chalk>
			</At>
			<Krog x={560} y={1110} h={860} p={{...KR, right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'raised', glasses: true}} />
		</BG>
	),
	// "Two. It grew from dozens to maybe four hundred."
	r01_3: () => {
		const f = useCurrentFrame();
		const hs = [70, 150, 260, 400];
		return (
			<BG>
				<At x={960} y={560}>
					<Chalk w={1560} h={900}>
						<div style={{position: 'absolute', top: 40, fontSize: 130, lineHeight: 1}}>2: DOZENS TO 400?</div>
						<svg width={1400} height={600} style={{position: 'absolute', left: 60, top: 230, overflow: 'visible'}}>
							<path d="M120,40 V560 H1300" fill="none" stroke={CHALK} strokeWidth={10} strokeLinecap="round" />
							{hs.map((h, i) => {
								const g = interpolate(f, [4 + i * 6, 14 + i * 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
								const x = 220 + i * 270;
								return <rect key={i} x={x} y={560 - h * g} width={170} height={h * g} fill="none" stroke={CHALK} strokeWidth={10} strokeDasharray={i === 3 ? '24 16' : undefined} />;
							})}
						</svg>
						<div style={{position: 'absolute', left: 250, top: 620, fontSize: 64}}>DOZENS</div>
						{f >= 6 && <div style={{position: 'absolute', left: 1080, top: 240, fontSize: 100, color: '#FFD23F'}}>400?</div>}
					</Chalk>
				</At>
			</BG>
		);
	},
	// "Three. The fifteen deaths a day is probably an exaggeration."
	r01_4: () => {
		const f = useCurrentFrame();
		const ex = interpolate(f, [48, 104], [1700, 420], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<BG>
				<At x={960} y={540}>
					<Chalk w={2040} h={1140}>
						<div style={{position: 'absolute', left: 140, top: 170, fontSize: 170}}>3:</div>
						<div style={{position: 'absolute', left: 360, top: 330, fontSize: 250, whiteSpace: 'nowrap'}}>15 / DAY?</div>
						<div style={{position: 'absolute', left: ex - 40, top: 300, width: 1720 - ex, height: 380, background: BOARD}} />
						<svg width={2000} height={1100} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
							{ex < 1660 && [0, 1, 2].map((i) => <path key={i} d={`M${ex},${380 + i * 90} C${ex + 300},${360 + i * 90} ${ex + 600},${400 + i * 90} 1700,${380 + i * 90}`} fill="none" stroke={CHALK} strokeWidth={40} opacity={0.12} strokeLinecap="round" />)}
						</svg>
					</Chalk>
				</At>
				<div style={{position: 'absolute', left: ex - 60, top: 330, width: 360, height: 190, transform: 'rotate(-8deg)'}}>
					<div style={{position: 'absolute', left: 0, top: 0, width: 360, height: 110, background: WOOD, border: `${LW}px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box'}} />
					<div style={{position: 'absolute', left: 10, top: 100, width: 340, height: 80, background: '#9AA3AA', border: `${LW}px solid ${INK}`, borderRadius: 10, boxSizing: 'border-box'}} />
				</div>
				{f >= 96 && <Word text="ERASED" x={1500} y={900} size={110} color={CHALK} rot={-6} />}
			</BG>
		);
	},
	// KROG: "Krog hold up fingers. Krog count three."
	r02_1: () => {
		const [hx, hy] = kp(760, 1110, 860, 550, 84);
		return (
			<BG>
				<Krog x={760} y={1110} h={860} talk p={{...KR, right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
				<At x={hx} y={hy + 10}><HandUp n={3} s={0.95} /></At>
				<Pop at={80} x={1480} y={620}><div style={big(300, GOLD)}>3</div></Pop>
			</BG>
		);
	},
	// KROG: "Krog run out. Krog use toes."
	r02_2: () => {
		const f = useCurrentFrame();
		return (
			<BG>
				<Base x={760} y={1060}><BareFoot h={1100} f={f} /></Base>
				<Base x={1460} y={1010} rot={14}><RedShoe w={380} /></Base>
				<Pop at={42} x={480} y={960}><div style={{fontFamily: HAND, fontSize: 130, color: RED}}>4</div></Pop>
				<Word text="TOES: 5" x={1460} y={300} size={130} />
			</BG>
		);
	},
	// "Four. Ergot is unlikely, and stress is the better suspect."
	r03_1: () => (
		<BG>
			<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<path d="M960,230 C950,420 972,640 958,1000" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
			</svg>
			<Base x={480} y={900}><Rye w={190} ergot /></Base>
			<Pop at={47} x={480} y={760}><RedX w={380} h={380} /></Pop>
			<Label text="ERGOT: NO" x={480} y={990} size={90} />
			<At x={1440} y={560}><StressCloud w={600} /></At>
			<Pop at={97} x={1660} y={430}><Check s={1.6} /></Pop>
			<Label text="STRESS: YES" x={1440} y={990} size={90} />
			<T text="4" y={130} size={150} />
		</BG>
	),
	// "Five. When you cannot fix a panic, do not give it a stage and a band."
	r03_2: () => {
		const f = useCurrentFrame();
		const sw = step(f, 6) % 2 === 0;
		return (
			<BG>
				<Base x={860} y={1000}><Stage w={900} /></Base>
				<Base x={860} y={854}><Bomb w={250} f={f} /></Base>
				<Base x={540} y={852}><Person kind="musician" h={340} mouth="smile" /></Base>
				<At x={566} y={770}><Drum w={150} /></At>
				<Base x={1180} y={852}><Person kind="musician" h={340} flip mouth="smile" /></Base>
				<At x={1150} y={764} rot={sw ? -10 : 6}><Fiddle w={76} /></At>
				<At x={700} y={480}><Note s={0.8} /></At>
				<At x={1040} y={470}><Note s={0.8} double /></At>
				<Base x={1640} y={1000}><Person kind="councillor" h={500} flip mouth="o" eyes="wide" arm="out" over={Megaphone} /></Base>
				<At x={1760} y={560}><Sym kind="sweat" s={0.8} /></At>
				<T text="5: PANIC + STAGE = BAD" y={110} size={110} />
			</BG>
		);
	},
	// KROG: "Krog add lesson six."
	r04_1: () => {
		const [hx, hy] = kp(820, 1560, 1500, 550, 84);
		return (
			<BG>
				<Krog x={820} y={1560} h={1500} talk p={{...KR, right: 'fistUp', left: 'hang', mouth: 'smirk', eyes: 'normal', brow: 'raised', glasses: true}} />
				<At x={hx + 6} y={hy - 10}><HandUp n={1} s={1.75} /></At>
				<Pop at={37} x={1680} y={760}><div style={big(320, GOLD)}>6</div></Pop>
			</BG>
		);
	},
	// KROG: "Sit down. Sitting best."
	r04_2: () => (
		<BG>
			<At x={1480} y={420}>
				<Chalk w={640} h={420} legs>
					<div style={{fontSize: 96, lineHeight: 1.1, textAlign: 'center'}}>6: SIT DOWN</div>
				</Chalk>
			</At>
			<Krog x={720} y={1080} h={800} talk p={{...KR, sit: true, seat: SEAT, right: 'hang', left: 'hang', mouth: 'smirk', eyes: 'normal', brow: 'normal', shades: true}} />
		</BG>
	),
	// "If your feet hurt just from reading this, subscribe."
	o01_1: () => (
		<BG>
			<At x={860} y={460} rot={-2}><SubButton w={1100} /></At>
			<At x={1310} y={340}><Plaster s={1.2} rot={-30} /></At>
			<At x={1310} y={340}><Plaster s={1.2} rot={30} /></At>
			<Base x={1560} y={940}><SmallFoot w={280} /></Base>
			<Pop at={19} x={1730} y={700}><Sym kind="sweat" s={0.6} /></Pop>
		</BG>
	),
	// "Next time, more history your teacher skipped because it was too weird for the test."
	o01_2: () => {
		const f = useCurrentFrame();
		const w = step(f, 5) % 2 ? 8 : -6;
		return (
			<BG>
				<Base x={1430} y={520} rot={-24 + w}><RedShoe w={230} /></Base>
				<At x={900} y={430} rot={-2}><Textbook w={980} /></At>
				<At x={960} y={930} rot={2}><Tag text="TOO WEIRD FOR THE TEST" size={92} /></At>
				{f >= 92 && <Pop at={92} x={1700} y={420}><div style={big(110, RED)}>!</div></Pop>}
			</BG>
		);
	},
	// "Thanks for watching."
	o01_3: () => (
		<BG>
			<Krog x={960} y={1110} h={860} p={{...KR, right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal'}} />
		</BG>
	),
	// KROG: "Krog go sit. Krog sit very still."
	o02_1: () => {
		const f = useCurrentFrame();
		const ph = step(f, 6) % 2 === 0;
		const xs = [220, 470, 1440, 1690, 720, 1200];
		return (
			<BG>
				{xs.map((x, i) => (
					<Base key={i} x={x} y={1000}>
						<div style={{filter: 'brightness(0)', opacity: 0.28}}>
							<Person kind={i % 2 ? 'townsman' : 'townswoman'} h={i > 3 ? 300 : 260} run={(i % 2 === 0) === ph} flip={(i % 2 === 0) !== ph} arm={(i + (ph ? 1 : 0)) % 2 ? 'up' : 'down'} />
						</div>
					</Base>
				))}
				<Krog x={960} y={985} h={600} talk p={{...KR, sit: true, seat: SEAT, right: 'hang', left: 'hang', mouth: 'smirk', eyes: 'closed', brow: 'normal'}} />
			</BG>
		);
	},
	// "Stay Krog."
	o02_2: () => (
		<BG>
			<Krog x={960} y={1500} h={1400} talk p={{...KR, sit: true, seat: SEAT, right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal', brow: 'normal', shades: true}} />
			<Word text={'STAY\nKROG'} x={360} y={430} size={170} big color={GOLD} />
			<At x={340} y={760}><Sparkle s={1.2} /></At>
		</BG>
	),
};
