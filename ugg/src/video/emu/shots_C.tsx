import React from 'react';
// Builder group C: chapters "twist" (x..), "report card" (c..), "outro" (o..). Key = shot id from shots.json.
import {interpolate, useCurrentFrame} from 'remotion';
import {BG, T, Label, Arrow, Sign, Krog, Word, Roman, Bubble, Sym, At, Stamp, Pop, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Emu, LewisGun, Truck, Wheat, Fence, Crate, Paper, Medal, WHEAT} from './props';

const LW = 8;
const RRED = '#C8202A';
const GOLD = '#E8B923';
const GOLD2 = '#C9961B';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const KANGA = '#C98A4A';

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
// Krog framings: digger costume + slouch hat in every shot of group C
const DK: KrogFlatProps = {costume: 'digger', hat: 'slouch'};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1110} h={860} p={{...DK, ...p}} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1560} h={1500} p={{...DK, ...p}} talk={talk} />;
const big = (size: number, color: string): React.CSSProperties => ({fontFamily: BIG, fontSize: size, color, WebkitTextStroke: `${size / 16}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2, whiteSpace: 'nowrap', lineHeight: 1});

const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={80 * s} height={80 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);
// twisted arrow = "the twist"
const TwistArrow: React.FC<{w?: number}> = ({w = 700}) => {
	const d = 'M40,300 C160,300 220,260 250,190 C280,110 220,40 160,80 C90,130 160,230 280,230 C420,230 470,150 560,120';
	return (
		<Svg w={w} h={w * 0.55} vb="0 0 700 380">
			<path d={d} fill="none" stroke={INK} strokeWidth={66} />
			<path d={d} fill="none" stroke={RRED} strokeWidth={46} />
			<path d="M540,52 L670,104 L572,196 Z" fill={RRED} stroke={INK} strokeWidth={LW} />
		</Svg>
	);
};
const GoldCoin: React.FC<{d?: number}> = ({d = 300}) => (
	<Svg w={d} h={d} vb="0 0 200 200">
		<circle cx={100} cy={100} r={92} fill={GOLD2} stroke={INK} strokeWidth={8} />
		<circle cx={94} cy={94} r={86} fill={GOLD} stroke={INK} strokeWidth={6} />
		<circle cx={94} cy={94} r={62} fill="none" stroke={GOLD2} strokeWidth={7} />
		<text x={94} y={124} textAnchor="middle" fontFamily={BIG} fontSize={88} fill={GOLD2} stroke={INK} strokeWidth={3}>£</text>
		<path d="M48,62 C58,44 74,34 90,30" fill="none" stroke="#FFF6C8" strokeWidth={10} />
	</Svg>
);
// sack of money (bottom at y=bottom)
const Sack: React.FC<{w?: number; label?: string}> = ({w = 300, label = '£'}) => (
	<div style={{position: 'relative', width: w, height: w * 1.1}}>
		<Svg w={w} h={w * 1.1} vb="0 0 300 330">
			<path d="M110,90 C40,130 10,220 24,282 C36,326 264,326 276,282 C290,220 260,130 190,90 Z" fill="#C9A66B" stroke={INK} strokeWidth={LW} />
			<path d="M110,90 C96,60 100,30 120,24 L150,44 L180,24 C200,30 204,60 190,90 Z" fill="#C9A66B" stroke={INK} strokeWidth={LW} />
			<path d="M104,92 C130,102 170,102 196,92" fill="none" stroke="#7A5230" strokeWidth={14} />
			<path d="M60,210 C60,170 80,140 100,128" fill="none" stroke="#E6CC96" strokeWidth={10} />
			{[[210, 40], [236, 20]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={12} fill={GOLD} stroke={INK} strokeWidth={5} />)}
		</Svg>
		<div style={{position: 'absolute', left: 0, top: w * 0.42, width: w, textAlign: 'center', ...big(w * 0.36, GOLD)}}>{label}</div>
	</div>
);
// rubber stamp tool
const StampTool: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={140 * s} h={200 * s} vb="0 0 140 200">
		<ellipse cx={70} cy={36} rx={38} ry={32} fill={WOOD} stroke={INK} strokeWidth={7} />
		<rect x={56} y={60} width={28} height={80} fill={WOOD} stroke={INK} strokeWidth={6} />
		<rect x={14} y={136} width={112} height={34} rx={6} fill="#6B4226" stroke={INK} strokeWidth={7} />
		<rect x={20} y={170} width={100} height={18} fill={RRED} stroke={INK} strokeWidth={5} />
	</Svg>
);
const Notebook: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={160 * s} h={200 * s} vb="0 0 160 200">
		<rect x={10} y={10} width={140} height={180} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
		<path d="M10,10 L40,10 L40,190 L10,190 Z" fill="#B8332B" stroke={INK} strokeWidth={7} />
		{[50, 80, 110, 140].map((y) => <path key={y} d={`M56,${y} H134`} stroke="#9C9C9C" strokeWidth={6} />)}
		<path d="M60,160 C70,150 80,170 90,156" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);
// ledger page with tally marks
const Tally: React.FC<{n?: number; s?: number}> = ({n = 4, s = 1}) => (
	<Svg w={n * 110 * s} h={90 * s} vb={`0 0 ${n * 110} 90`}>
		{Array.from({length: n}, (_, g) => (
			<g key={g} transform={`translate(${g * 110} 0)`}>
				{[10, 26, 42, 58].map((x) => <path key={x} d={`M${x},10 L${x},80`} stroke={INK} strokeWidth={7} />)}
				<path d="M0,64 L74,22" stroke={RRED} strokeWidth={7} />
			</g>
		))}
	</Svg>
);
// winner podium block
const Podium1: React.FC<{w?: number; h?: number}> = ({w = 420, h = 260}) => (
	<Svg w={w} h={h}>
		<rect x={4} y={4} width={w - 8} height={h - 8} fill={GOLD} stroke={INK} strokeWidth={LW} />
		<text x={w / 2} y={h * 0.72} textAnchor="middle" fontFamily={BIG} fontSize={h * 0.55} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">1</text>
	</Svg>
);
// velvet cushion with an empty medal spot and a small sad face
const Cushion: React.FC<{w?: number}> = ({w = 900}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 900 450">
		<path d="M60,150 C40,90 160,70 450,80 C740,70 860,90 840,150 C870,240 870,300 840,360 C860,420 740,430 450,420 C160,430 40,420 60,360 C30,300 30,240 60,150 Z" fill="#7B2E5A" stroke={INK} strokeWidth={LW} />
		<path d="M120,160 C300,140 600,140 780,160" fill="none" stroke="#9B4A7A" strokeWidth={14} />
		{[[60, 150], [840, 150], [60, 360], [840, 360]].map(([x, y], i) => (
			<g key={i}>
				<path d={`M${x},${y} l${x < 450 ? -40 : 40},${y < 250 ? -24 : 24}`} stroke={INK} strokeWidth={6} />
				<circle cx={x + (x < 450 ? -46 : 46)} cy={y + (y < 250 ? -28 : 28)} r={20} fill={GOLD} stroke={INK} strokeWidth={5} />
			</g>
		))}
		<circle cx={450} cy={230} r={86} fill="none" stroke="#C99AB8" strokeWidth={8} strokeDasharray="20 16" />
		<circle cx={420} cy={340} r={8} fill={INK} />
		<circle cx={480} cy={340} r={8} fill={INK} />
		<path d="M424,384 Q450,366 476,384" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);
// kangaroo, faces right, feet at bottom of 300x500
const Kangaroo: React.FC<{h?: number}> = ({h = 500}) => (
	<Svg w={h * 0.6} h={h} vb="0 0 300 500">
		<path d="M110,400 C70,440 34,470 8,492" fill="none" stroke={INK} strokeWidth={38} />
		<path d="M110,400 C70,440 34,470 8,492" fill="none" stroke={KANGA} strokeWidth={24} />
		<path d="M168,150 C110,200 84,320 96,400 C104,460 190,470 214,430 C232,380 222,280 214,210 C210,176 204,160 196,150 Z" fill={KANGA} stroke={INK} strokeWidth={LW} />
		<ellipse cx={186} cy={340} rx={20} ry={66} fill="#E6B880" />
		<path d="M200,250 C236,264 262,276 286,264" fill="none" stroke={INK} strokeWidth={20} />
		<path d="M200,250 C236,264 262,276 286,264" fill="none" stroke={KANGA} strokeWidth={9} />
		<ellipse cx={142} cy={420} rx={58} ry={66} fill={KANGA} stroke={INK} strokeWidth={LW} />
		<path d="M120,470 C150,478 230,484 270,486 C284,488 284,500 268,500 L120,500 C102,500 102,472 120,470 Z" fill={KANGA} stroke={INK} strokeWidth={LW} />
		<path d="M168,104 L156,34 L194,94 Z" fill={KANGA} stroke={INK} strokeWidth={6} />
		<path d="M188,100 L200,30 L214,100 Z" fill={KANGA} stroke={INK} strokeWidth={6} />
		<ellipse cx={190} cy={128} rx={40} ry={34} fill={KANGA} stroke={INK} strokeWidth={LW} />
		<path d="M212,110 C250,114 274,128 272,144 C264,158 232,156 208,150 Z" fill={KANGA} stroke={INK} strokeWidth={LW} />
		<circle cx={270} cy={138} r={8} fill={INK} />
		<circle cx={200} cy={120} r={7} fill={INK} />
	</Svg>
);
const Star7: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => {
	const pts = Array.from({length: 14}, (_, i) => {
		const a = (Math.PI * i) / 7 - Math.PI / 2;
		const rr = i % 2 ? r * 0.45 : r;
		return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
	}).join(' ');
	return <polygon points={pts} fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
};
// coat of arms: kangaroo (left) + emu (right) holding a shield, star crest, wattle at the feet. 1000x700 box.
const CoatOfArms: React.FC<{w?: number; medal?: boolean}> = ({w = 1200, medal}) => {
	const k = w / 1000;
	const quarters = ['#B8332B', '#2D6CC0', '#E8B923', '#3E8E3E', '#E8B923', '#B8332B'];
	return (
		<div style={{position: 'relative', width: w, height: 700 * k}}>
			<svg width={w} height={700 * k} viewBox="0 0 1000 700" style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
				<defs>
					<clipPath id="coaShield"><path d="M350,150 L650,150 L650,390 C650,480 500,530 500,530 C500,530 350,480 350,390 Z" /></clipPath>
				</defs>
				<g clipPath="url(#coaShield)">
					{quarters.map((c, i) => <rect key={i} x={350 + (i % 3) * 100} y={150 + Math.floor(i / 3) * 190} width={100} height={190} fill={c} />)}
				</g>
				<path d="M350,150 L650,150 L650,390 C650,480 500,530 500,530 C500,530 350,480 350,390 Z" fill="none" stroke={INK} strokeWidth={10} />
				<path d="M450,150 V520 M550,150 V520 M350,340 H650" stroke={INK} strokeWidth={5} />
				<rect x={410} y={118} width={180} height={30} rx={14} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
				<Star7 cx={500} cy={64} r={56} />
			</svg>
			<div style={{position: 'absolute', left: 60 * k, top: 160 * k}}><Kangaroo h={520 * k} /></div>
			<div style={{position: 'absolute', left: 630 * k, top: 172 * k}}><Emu w={330 * k} medal={medal} eyes="wide" /></div>
			<svg width={w} height={700 * k} viewBox="0 0 1000 700" style={{position: 'absolute', overflow: 'visible'}}>
				<path d="M170,676 C350,650 650,650 830,676" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
				<path d="M170,676 C350,650 650,650 830,676" fill="none" stroke="#5E8C3A" strokeWidth={8} strokeLinecap="round" />
				{[220, 300, 380, 460, 540, 620, 700, 780].map((x, i) => (
					<g key={x}>
						<ellipse cx={x} cy={656 + (i % 2) * 30} rx={34} ry={13} fill="#6FA046" stroke={INK} strokeWidth={5} transform={`rotate(${i % 2 ? 20 : -20} ${x} ${656 + (i % 2) * 30})`} />
						<circle cx={x + 26} cy={640 + (i % 2) * 44} r={12} fill="#FFD23F" stroke={INK} strokeWidth={4} />
					</g>
				))}
			</svg>
		</div>
	);
};
// gilded picture frame
const Frame: React.FC<{w?: number; h?: number; children?: React.ReactNode}> = ({w = 600, h = 700, children}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M${w / 2},-90 L${w * 0.15},4 M${w / 2},-90 L${w * 0.85},4`} stroke={INK} strokeWidth={5} />
			<circle cx={w / 2} cy={-92} r={12} fill="#9AA3AA" stroke={INK} strokeWidth={5} />
			<rect x={0} y={0} width={w} height={h} fill={GOLD} stroke={INK} strokeWidth={LW} />
			<rect x={50} y={50} width={w - 100} height={h - 100} fill="#CFE6F0" stroke={INK} strokeWidth={6} />
		</svg>
		<div style={{position: 'absolute', left: 50, top: 50, width: w - 100, height: h - 100, overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>{children}</div>
	</div>
);
// school report card
const ReportCard: React.FC<{w?: number; rows: [string, string?][]; title?: string; size?: number}> = ({w = 1300, rows, title = 'WAR REPORT CARD', size = 90}) => (
	<div style={{width: w, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 20, boxSizing: 'border-box', padding: '0 0 24px'}}>
		<div style={{background: '#2D6CC0', borderBottom: `8px solid ${INK}`, padding: '18px 0', textAlign: 'center', borderRadius: '10px 10px 0 0', ...big(size * 1.05, '#FFFFFF')}}>{title}</div>
		{rows.map(([t, g], i) => (
			<div key={i} style={{display: 'flex', alignItems: 'center', height: size * 1.6, margin: '0 50px', borderBottom: i < rows.length - 1 ? `5px solid #D8D0B8` : 'none'}}>
				<div style={{flex: 1, fontFamily: HAND, fontSize: size, color: INK}}>{t}</div>
				<div style={{width: size * 1.7, height: size * 1.25, border: `7px solid ${INK}`, borderRadius: 12, background: '#FFF9E6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, color: RRED}}>{g ?? ''}</div>
			</div>
		))}
	</div>
);
// zoomed single report-card row (insert)
const Row: React.FC<{text: string; w?: number; children?: React.ReactNode}> = ({text, w = 1760, children}) => (
	<div style={{width: w, height: 330, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 60px', boxSizing: 'border-box', gap: 40}}>
		<div style={{flex: 1, fontFamily: HAND, fontSize: 124, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
		{children}
	</div>
);
const WhiteFlag: React.FC<{h?: number}> = ({h = 300}) => (
	<Svg w={h * 0.8} h={h} vb="0 0 240 300">
		<rect x={10} y={10} width={14} height={290} rx={5} fill={WOOD} stroke={INK} strokeWidth={5} />
		<path d="M24,20 C80,4 120,40 230,24 L222,120 C130,136 80,100 24,116 Z" fill="#FFFFFF" stroke={INK} strokeWidth={7} />
	</Svg>
);
const Puff: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={160 * s} h={110 * s} vb="0 0 160 110">
		<path d="M30,90 C0,90 0,50 30,50 C30,16 80,10 90,40 C110,20 150,36 140,64 C164,74 150,100 128,94 Z" fill="#E7E3D8" stroke={INK} strokeWidth={6} />
	</Svg>
);
// news stand counter
const Newsstand: React.FC<{w?: number; head?: string}> = ({w = 760, head = 'EMU WAR'}) => (
	<div style={{position: 'relative', width: w, height: w * 1.05}}>
		<svg width={w} height={w * 1.05} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M0,${w * 0.08} L${w * 0.5},-${w * 0.04} L${w},${w * 0.08} Z`} fill={RRED} stroke={INK} strokeWidth={LW} />
			<rect x={w * 0.06} y={w * 0.08} width={18} height={w * 0.97} fill={WOOD} stroke={INK} strokeWidth={6} />
			<rect x={w * 0.94 - 18} y={w * 0.08} width={18} height={w * 0.97} fill={WOOD} stroke={INK} strokeWidth={6} />
			<rect x={0} y={w * 0.7} width={w} height={w * 0.35 - 4} fill="#B5773E" stroke={INK} strokeWidth={LW} />
			<path d={`M30,${w * 0.82} H${w - 30}`} stroke={INK} strokeWidth={5} opacity={0.4} />
			<text x={w / 2} y={w * 0.98} textAnchor="middle" fontFamily={BIG} fontSize={w * 0.09} fill="#F3EBD3" stroke={INK} strokeWidth={3}>NEWS</text>
		</svg>
		<div style={{position: 'absolute', left: w * 0.1, top: w * 0.18}}><Paper w={w * 0.8} head={head} /></div>
	</div>
);
// movie poster
const Poster: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 760, children}) => (
	<div style={{width: w, height: w * 1.35, background: '#2E2A4A', border: `12px solid ${INK}`, borderRadius: 10, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '40px 0 30px'}}>{children}</div>
);
const Clapper: React.FC<{w?: number; text?: string}> = ({w = 600, text = ''}) => (
	<div style={{position: 'relative', width: w, height: w * 0.86}}>
		<svg width={w} height={w * 0.86} viewBox="0 0 600 516" style={{position: 'absolute', overflow: 'visible'}}>
			<g transform="rotate(-14 20 130)">
				<rect x={20} y={70} width={560} height={70} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
				{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${60 + i * 110},70 L${120 + i * 110},70 L${90 + i * 110},140 L${30 + i * 110},140 Z`} fill={INK} />)}
			</g>
			<rect x={20} y={140} width={560} height={70} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
			{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${60 + i * 110},140 L${120 + i * 110},140 L${90 + i * 110},210 L${30 + i * 110},210 Z`} fill={INK} />)}
			<rect x={20} y={210} width={560} height={296} fill="#2A2A2A" stroke={INK} strokeWidth={LW} />
			<path d="M40,300 H560 M40,400 H560 M300,400 V500" stroke="#F3EBD3" strokeWidth={5} />
		</svg>
		<div style={{position: 'absolute', left: 20, top: 222, width: 560, height: 80, textAlign: 'center', fontFamily: HAND, fontSize: w * 0.11, color: '#F3EBD3', whiteSpace: 'nowrap'}}>{text}</div>
		<div style={{position: 'absolute', left: 20, top: 320, width: 280, textAlign: 'center', fontFamily: HAND, fontSize: w * 0.09, color: '#F3EBD3'}}>TAKE 1</div>
	</div>
);
const Megaphone: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={300 * s} h={200 * s} vb="0 0 300 200">
		<rect x={70} y={110} width={34} height={70} rx={8} fill="#3A3A3A" stroke={INK} strokeWidth={6} />
		<path d="M40,70 L140,60 L280,10 L280,180 L140,120 L40,110 Z" fill={RRED} stroke={INK} strokeWidth={LW} />
		<ellipse cx={280} cy={95} rx={18} ry={85} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
	</Svg>
);
// slouch hat lying flat on the ground
const FlatHat: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={w * 0.45} vb="0 0 420 190">
		<path d="M10,150 C30,110 390,110 410,150 C400,186 20,186 10,150 Z" fill="#8F7A4A" stroke={INK} strokeWidth={LW} />
		<path d="M110,140 C100,50 320,50 310,140 Z" fill="#8F7A4A" stroke={INK} strokeWidth={LW} />
		<path d="M112,120 C170,110 250,110 308,120" fill="none" stroke="#5A4A2A" strokeWidth={14} />
		<path d="M210,58 V104" stroke={INK} strokeWidth={5} />
		<path d="M300,130 C330,100 370,80 382,90 C388,110 360,140 330,150 Z" fill="#8F7A4A" stroke={INK} strokeWidth={6} />
	</Svg>
);
const SubButton: React.FC<{w?: number; text?: string}> = ({w = 900, text = 'SUBSCRIBE'}) => (
	<div style={{width: w, height: w * 0.26, background: RRED, border: `12px solid ${INK}`, borderRadius: w * 0.07, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(w * 0.13, '#FFFFFF')}}>{text}</div>
);
const Cursor: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={120 * s} h={170 * s} vb="0 0 120 170">
		<path d="M10,10 L10,140 L42,110 L66,164 L90,152 L66,100 L110,100 Z" fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
	</Svg>
);
const RedPen: React.FC<{len?: number}> = ({len = 320}) => (
	<Svg w={len} h={50} vb={`0 0 ${len} 50`}>
		<rect x={30} y={8} width={len - 40} height={34} rx={14} fill={RRED} stroke={INK} strokeWidth={6} />
		<path d={`M30,10 L4,25 L30,40 Z`} fill="#F3EBD3" stroke={INK} strokeWidth={5} />
		<rect x={len - 90} y={4} width={60} height={42} rx={10} fill="#8E1A1F" stroke={INK} strokeWidth={5} />
	</Svg>
);

// ---------------- shots ----------------
export const SHOTS_C: Record<string, React.FC> = {
	// "Now the twist."
	x01_1: () => (
		<BG>
			<At x={960} y={430}><TwistArrow w={820} /></At>
			<Pop at={2} x={960} y={1000}><div style={big(190, GOLD)}>THE TWIST</div></Pop>
		</BG>
	),
	// "The machine guns were the failure."
	x01_2: () => {
		const f = useCurrentFrame();
		const s = interpolate(f, [6, 11], [2.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<BG>
				<Base x={860} y={1000}><LewisGun w={1150} /></Base>
				{f >= 6 && (
					<At x={1480} y={250} rot={-10}>
						<div style={{transform: `scale(${s})`}}><Stamp text="FAIL" size={200} /></div>
					</At>
				)}
			</BG>
		);
	},
	// "What actually worked was the farmers' bounty. Money for every emu."
	x01_3: () => {
		const h = 760;
		const [hx, hy] = rp(700, 1050, h, 205, 190);
		return (
			<BG>
				<Base x={1440} y={1050} s={0.95}><Sign lines={['BOUNTY', '£ PER EMU']} /></Base>
				<Base x={700} y={1050}><Roman kind="farmer" h={h} arm="out" mouth="smile" /></Base>
				<Base x={hx + 40} y={hy + 210}><Sack w={250} /></Base>
			</BG>
		);
	},
	// "Reportedly, about fifty seven thousand were claimed in six months in nineteen thirty four."
	x01_4: () => (
		<BG>
			<At x={960} y={580} rot={-1.5}>
				<div style={{width: 1300, height: 860, background: '#F3EBD3', border: `10px solid ${INK}`, borderRadius: 14, boxSizing: 'border-box', padding: '30px 70px', fontFamily: HAND, color: INK, position: 'relative'}}>
					<div style={{fontSize: 86, textAlign: 'center', borderBottom: `6px solid ${INK}`, paddingBottom: 10}}>BOUNTY CLAIMS · 1934</div>
					{[5, 5, 4].map((n, i) => (
						<div key={i} style={{height: 120, display: 'flex', alignItems: 'center', borderBottom: '4px solid #B9AE92'}}><Tally n={n} s={1} /></div>
					))}
					<div style={{position: 'absolute', left: 70, right: 70, bottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
						<div style={{fontSize: 80}}>TOTAL:</div>
						<div style={big(170, GOLD)}>~57,000</div>
					</div>
				</div>
			</At>
			<Pop at={8} x={1340} y={700} rot={-8}><Stamp text="REPORTEDLY" size={90} color="#2D6CC0" /></Pop>
		</BG>
	),
	// KROG: "Bounty? Krog know bounty."
	x02_1: () => {
		const [cx, cy] = kp(760, 1560, 1500, 640, 296);
		return (
			<BG>
				<CloseK x={760} talk p={{right: 'shrug', hold: 'coin', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
				<At x={cx} y={cy}><GoldCoin d={170} /></At>
				<Pop at={4} x={cx + 150} y={cy - 90}><Sparkle s={1.3} /></Pop>
				<Pop at={7} x={cx - 40} y={cy - 150}><Sparkle s={0.9} /></Pop>
				<Pop at={10} x={cx + 170} y={cy + 140}><Sparkle s={0.8} /></Pop>
			</BG>
		);
	},
	// KROG: "Is shiny coin."
	x02_2: () => (
		<BG>
			<At x={960} y={540}><GoldCoin d={640} /></At>
			<Pop at={2} x={1400} y={330}><Sparkle s={2.2} /></Pop>
			<Pop at={5} x={560} y={420}><Sparkle s={1.5} /></Pop>
			<Pop at={8} x={1380} y={900}><Sparkle s={1.2} /></Pop>
		</BG>
	),
	// "Ornithologist Dominic Serventy wrote"
	x03_1: () => {
		const h = 780;
		const [hx, hy] = rp(640, 1060, h, 205, 190);
		return (
			<BG>
				<Base x={640} y={1060}><Roman kind="birder" h={h} arm="out" mouth="smile" /></Base>
				<At x={hx + 20} y={hy - 20} rot={8}><Notebook s={1.3} /></At>
				<Label text={'DOMINIC\nSERVENTY'} x={1420} y={330} size={110} />
				<Word text="bird scientist" x={1420} y={520} size={70} color="#6E8A4A" />
				<At x={980} y={500} rot={165}><Arrow w={200} /></At>
			</BG>
		);
	},
	// "that the machine gunners' dreams were soon dissipated. Translation: the army had the guns,"
	x03_2: () => {
		const xs = [420, 960, 1500];
		return (
			<BG>
				{xs.map((x) => (
					<Base key={x} x={x} y={1040}><Roman kind="digger" h={460} mouth="flat" /></Base>
				))}
				{/* dream 1: full bubble with a medal */}
				<At x={xs[0] + 40} y={340}>
					<Bubble text="" w={380} think>
						<Medal w={110} />
					</Bubble>
				</At>
				{/* dream 2: bubble breaking up */}
				<At x={xs[1] + 30} y={340}>
					<div style={{opacity: 0.55}}>
						<Bubble text="" w={330} think>
							<div style={{opacity: 0.5}}><Medal w={80} /></div>
						</Bubble>
					</div>
				</At>
				<At x={xs[1] - 150} y={230}><Puff s={0.6} /></At>
				<At x={xs[1] + 200} y={200}><Puff s={0.5} /></At>
				{/* dream 3: only puffs left */}
				<At x={xs[2] - 40} y={330}><Puff s={0.9} /></At>
				<At x={xs[2] + 120} y={240}><Puff s={0.6} /></At>
				<At x={xs[2] - 140} y={200}><Puff s={0.45} /></At>
				<Pop at={6} x={xs[2] + 130} y={800}><Sym kind="sweat" s={0.45} /></Pop>
			</BG>
		);
	},
	// "but the boring local method did the job."
	x03_3: () => {
		const h = 1150;
		const [hx, hy] = rp(600, 1330, h, 205, 190);
		return (
			<BG>
				<Base x={960} y={1090}><Wheat w={1920} /></Base>
				<Base x={600} y={1330}><Roman kind="farmer" h={h} arm="out" mouth="smile" /></Base>
				<At x={1440} y={760} rot={-3}>
					<div style={{width: 640, height: 420, background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>
						<div style={{fontFamily: HAND, fontSize: 64, color: INK}}>BOUNTY CLAIM</div>
						<div style={{transform: 'rotate(-10deg)'}}><Stamp text="PAID" size={130} /></div>
					</div>
				</At>
				<At x={hx + 40} y={hy - 70} rot={-10}><StampTool s={1.3} /></At>
			</BG>
		);
	},
	// KROG: "Bird win war."
	x04_1: () => (
		<BG>
			<MedK x={600} talk p={{right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<Base x={1420} y={1050}><Podium1 w={440} h={280} /></Base>
			<Base x={1440} y={776}><Emu w={300} pose="smug" /></Base>
		</BG>
	),
	// KROG: "Bird no get medal."
	x04_2: () => (
		<BG>
			<Base x={960} y={960}><div style={{width: 700, height: 70, background: WOOD, border: `8px solid ${INK}`, borderRadius: 8}} /></Base>
			<Base x={960} y={900}><Cushion w={980} /></Base>
			<T text="NO MEDAL" y={150} size={130} />
		</BG>
	),
	// "But the story has a happy ending."
	x05_1: () => {
		const w = 2200;
		const k = w / 260;
		return (
			<BG>
				<div style={{position: 'absolute', left: 1000 - 72 * k, top: 470 - 48 * k}}><Emu w={w} pose="smug" /></div>
				<Pop at={3} x={1520} y={360}><Sparkle s={2} /></Pop>
				<Pop at={6} x={1620} y={660}><Sparkle s={1.2} /></Pop>
				<Pop at={9} x={420} y={360}><Sparkle s={1.5} /></Pop>
			</BG>
		);
	},
	// "Today the emu stands on Australia's coat of arms, next to a kangaroo, holding up a shield."
	x05_2: () => (
		<BG>
			<At x={960} y={600}><CoatOfArms w={1250} /></At>
			<T text="COAT OF ARMS" y={95} size={100} />
		</BG>
	),
	// "The country lost a war to a bird, then put the bird on the wall."
	x05_3: () => (
		<BG>
			<At x={960} y={490}>
				<Frame w={560} h={620}>
					<div style={{marginBottom: -230}}><Emu w={420} pose="smug" /></div>
				</Frame>
			</At>
			<At x={960} y={930}>
				<div style={{padding: '8px 50px', background: GOLD, border: `7px solid ${INK}`, borderRadius: 10, fontFamily: BIG, fontSize: 80, color: INK}}>WINNER</div>
			</At>
		</BG>
	),
	// KROG: "Bird got medal after all."
	x06_1: () => (
		<BG>
			<MedK x={480} talk p={{right: 'point', left: 'hang', mouth: 'grin', eyes: 'wide', brow: 'raised'}} />
			<At x={1420} y={440}><CoatOfArms w={820} medal /></At>
			<Pop at={6} x={1720} y={330}><Sparkle s={0.9} /></Pop>
		</BG>
	),
	// KROG: "Krog proud."
	x06_2: () => {
		const [hx, hy] = kp(960, 1560, 1500, 352, 200);
		return (
			<BG>
				<CloseK x={960} talk p={{right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'squint'}} />
				<Pop at={2} x={hx - 520} y={hy - 60}><Sparkle s={1.6} /></Pop>
				<Pop at={5} x={hx + 560} y={hy - 120}><Sparkle s={1.3} /></Pop>
				<Pop at={8} x={hx - 600} y={hy + 300}><Sparkle s={1.0} /></Pop>
			</BG>
		);
	},
	// "War report card."
	c01_1: () => (
		<BG>
			<At x={960} y={560}><ReportCard w={1300} rows={[['ENEMY'], ['ARMY'], ['RESULT']]} size={100} /></At>
		</BG>
	),
	// "Enemy: about twenty thousand emus."
	c01_2: () => (
		<BG>
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Base key={i} x={360 + i * 240} y={560}><Emu w={170} pose={i % 2 ? 'run' : 'stand'} /></Base>
			))}
			<At x={960} y={760}><Row text="ENEMY: ~20,000 EMUS" /></At>
		</BG>
	),
	// "Army: three soldiers, two guns, ten thousand rounds."
	c01_3: () => (
		<BG>
			<At x={960} y={590}>
				<div style={{width: 1720, height: 860, background: '#FFFFFF', border: `12px solid ${INK}`, borderRadius: 30, boxSizing: 'border-box', position: 'relative'}}>
					<div style={{position: 'absolute', left: 60, top: 30, fontFamily: HAND, fontSize: 110, color: INK}}>ARMY:</div>
					<div style={{position: 'absolute', left: 60, right: 60, top: 220, height: 380, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 6}}>
							{[0, 1, 2].map((i) => <Roman key={i} kind="digger" h={330} mouth="smile" />)}
						</div>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 10}}>
							<LewisGun w={260} />
							<LewisGun w={260} />
						</div>
						<Crate w={340} label="10,000" />
					</div>
					<div style={{position: 'absolute', left: 60, right: 60, top: 640, display: 'flex', justifyContent: 'space-around', fontFamily: HAND, fontSize: 90, color: INK}}>
						<div>3 SOLDIERS</div>
						<div>2 GUNS</div>
						<div>10,000 ROUNDS</div>
					</div>
				</div>
			</At>
		</BG>
	),
	// "Result: a retreat, a truck chase,"
	c01_4: () => (
		<BG>
			<Base x={420} y={960}><Emu w={300} pose="smug" flip /></Base>
			<At x={880} y={820}><Sym kind="motion" s={1.1} /></At>
			<At x={1000} y={900}><Puff s={0.8} /></At>
			<Base x={1400} y={960}><Truck w={760} /></Base>
			<Base x={1210} y={800}><WhiteFlag h={300} /></Base>
			<T text="RESULT: RETREAT" y={150} size={120} />
		</BG>
	),
	// "and a headline nobody forgot."
	c01_5: () => {
		const h = 640;
		return (
			<BG>
				{([['modern', 220, 'up'], ['politician', 540, 'up'], ['farmer', 860, 'out']] as const).map(([k, x, a]) => (
					<Base key={k} x={x} y={1060}><Roman kind={k} h={h} arm={a} mouth="o" eyes="wide" /></Base>
				))}
				<Base x={1460} y={1070}><Newsstand w={740} head="EMU WAR" /></Base>
			</BG>
		);
	},
	// KROG: "Krog give grade. Bird A plus. Army C minus."
	c02_1: () => {
		const [px, py] = kp(560, 1560, 1500, 620, 330);
		return (
			<BG>
				<CloseK x={560} talk p={{right: 'shrug', left: 'hang', mouth: 'smirk', eyes: 'squint'}} />
				<Base x={px + 160} y={py + 10} rot={4}>
					<div style={{width: 620, background: '#FFFFFF', border: `10px solid ${INK}`, borderRadius: 16, boxSizing: 'border-box', padding: '20px 40px'}}>
						<div style={{fontFamily: HAND, fontSize: 64, color: INK, textAlign: 'center', borderBottom: `5px solid ${INK}`}}>GRADES</div>
						{[['BIRD', 'A+'], ['ARMY', 'C-']].map(([a, g]) => (
							<div key={a} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 150}}>
								<div style={{fontFamily: HAND, fontSize: 96, color: INK}}>{a}</div>
								<div style={{width: 170, height: 130, borderRadius: 65, border: `7px solid ${RRED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 100, color: RRED}}>{g}</div>
							</div>
						))}
					</div>
				</Base>
				<At x={px + 380} y={py - 560} rot={-50}><RedPen len={300} /></At>
			</BG>
		);
	},
	// "Lesson: some wars cannot be won with firepower. They are won with bounties, patience and paperwork,"
	c03_1: () => (
		<BG>
			<Base x={960} y={1000}><Fence w={1500} /></Base>
			<Base x={380} y={1040}><Roman kind="digger" h={620} mouth="flat" eyes="wide" /></Base>
			<Base x={1560} y={1040}><Emu w={380} pose="smug" /></Base>
			<Base x={960} y={1050}><Sack w={260} /></Base>
			<Pop at={150} x={1180} y={1050}>
				<div style={{position: 'relative', width: 200, height: 120}}>
					{[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: i * 4, bottom: i * 26, width: 190, height: 28, background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 4, transform: `rotate(${(i % 2 ? 3 : -3)}deg)`}} />)}
				</div>
			</Pop>
			<T text="LESSON:" y={130} size={120} />
		</BG>
	),
	// "which is why nobody makes action movies about them."
	c03_2: () => (
		<BG>
			<At x={960} y={540}>
				<Poster w={720}>
					<div style={{...big(100, GOLD), textAlign: 'center', whiteSpace: 'pre', lineHeight: 1.05}}>{'PAPERWORK:\nTHE MOVIE'}</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 20}}>
						<Sack w={240} />
						<div style={{position: 'relative', width: 170, height: 150}}>
							{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: i * 3, bottom: i * 26, width: 160, height: 28, background: '#FFFFFF', border: `5px solid ${INK}`, borderRadius: 4, transform: `rotate(${(i % 2 ? 3 : -3)}deg)`}} />)}
						</div>
					</div>
					<div style={{fontFamily: HAND, fontSize: 56, color: '#F3EBD3'}}>COMING: NEVER</div>
				</Poster>
			</At>
		</BG>
	),
	// KROG: "Krog make movie. Movie about bird. Bird is star."
	c04_1: () => {
		const [lx, ly] = kp(560, 1110, 860, 112, 540);
		return (
			<BG>
				<MedK x={560} talk p={{right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<At x={lx - 40} y={ly - 10} rot={180}><div style={{transform: 'scaleY(-1)'}}><Megaphone s={0.9} /></div></At>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d="M1500,800 V1000 M1500,1000 L1400,1070 M1500,1000 L1600,1070 M1500,1000 V1075" stroke={INK} strokeWidth={20} strokeLinecap="round" />
					<path d="M1500,800 V1000 M1500,1000 L1400,1070 M1500,1000 L1600,1070 M1500,1000 V1075" stroke="#5A5A5A" strokeWidth={8} strokeLinecap="round" />
				</svg>
				<At x={1500} y={520}><Clapper w={660} text="STARRING: EMU" /></At>
				<Pop at={95} x={1760} y={420}><Sparkle s={1.4} /></Pop>
			</BG>
		);
	},
	// "If you enjoyed watching an army lose to a bird, subscribe. There are more wars where the humans come off badly."
	o01_1: () => (
		<BG>
			<Base x={560} y={1010}><FlatHat w={460} /></Base>
			<Base x={580} y={940}><Emu w={460} pose="smug" flip /></Base>
			<At x={1380} y={520}><SubButton w={820} /></At>
			<Pop at={8} x={1660} y={790}><Cursor s={1.3} /></Pop>
		</BG>
	),
	// KROG: "Krog go home now. Krog take bird. Bird say no."
	o02_1: () => {
		const kx = 860;
		// Krog flipped: faces/points left, his left hand (vb 112,540) mirrors to vb x 488
		const [lx, ly] = kp(kx, 1110, 860, 488, 540);
		const ex = 1560;
		return (
			<BG>
				<Base x={210} y={1060} s={0.6}><Sign lines={['HOME']} /></Base>
				<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					<path d={`M${lx},${ly} L${ex - 62},${686}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
					<path d={`M${lx},${ly} L${ex - 62},${686}`} stroke={RRED} strokeWidth={5} strokeLinecap="round" />
				</svg>
				<MedK x={kx} talk p={{right: 'point', left: 'hang', mouth: 'frown', eyes: 'side', flip: true, lean: -4}} />
				<Base x={ex} y={1050}><Emu w={340} pose="smug" /></Base>
				<At x={ex - 62} y={686}><div style={{width: 46, height: 22, borderRadius: 11, background: RRED, border: `5px solid ${INK}`}} /></At>
				<Pop at={6} x={1700} y={360}><Bubble text="NO." w={300} size={90} tail="left" /></Pop>
			</BG>
		);
	},
	// "Stay Krog."
	o03_1: () => (
		<BG>
			<Krog x={1080} y={1620} h={1500} p={{...DK, right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
			<Word text={'STAY\nKROG'} x={400} y={330} size={170} big color={GOLD} />
			<Base x={380} y={1050}><Emu w={300} medal /></Base>
		</BG>
	),
};
export const _unusedC = [GREEN, WHEAT];
